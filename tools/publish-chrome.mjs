// Uploads the packaged extension and submits it for review through the
// Chrome Web Store API v2 using a Google Cloud service account.
// Required env: CHROME_SERVICE_ACCOUNT_JSON, CHROME_PUBLISHER_ID, CHROME_EXTENSION_ID.
// Optional env: CHROME_PUBLISH_TYPE (DEFAULT_PUBLISH | STAGED_PUBLISH),
//               CHROME_API_URL, POLL_INTERVAL_MS, POLL_MAX_ATTEMPTS.
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const api = (process.env.CHROME_API_URL || 'https://chromewebstore.googleapis.com').replace(/\/+$/, '');
const tokenUrl = 'https://oauth2.googleapis.com/token';
const scope = 'https://www.googleapis.com/auth/chromewebstore';
const serviceAccountRaw = process.env.CHROME_SERVICE_ACCOUNT_JSON;
const publisherId = process.env.CHROME_PUBLISHER_ID;
const extensionId = process.env.CHROME_EXTENSION_ID;
const publishType = (process.env.CHROME_PUBLISH_TYPE || 'DEFAULT_PUBLISH').toUpperCase();
const pollMs = Number(process.env.POLL_INTERVAL_MS || 5000);
const maxAttempts = Number(process.env.POLL_MAX_ATTEMPTS || 120);

if (!serviceAccountRaw || !publisherId || !extensionId) {
  console.error('Missing CHROME_SERVICE_ACCOUNT_JSON, CHROME_PUBLISHER_ID or CHROME_EXTENSION_ID');
  process.exit(1);
}
if (!['DEFAULT_PUBLISH', 'STAGED_PUBLISH'].includes(publishType)) {
  console.error(`Unsupported CHROME_PUBLISH_TYPE: ${publishType}`);
  process.exit(1);
}

let serviceAccount;
try {
  serviceAccount = JSON.parse(serviceAccountRaw);
} catch {
  console.error('CHROME_SERVICE_ACCOUNT_JSON is not valid JSON');
  process.exit(1);
}
if (!serviceAccount.client_email || !serviceAccount.private_key) {
  console.error('CHROME_SERVICE_ACCOUNT_JSON must contain client_email and private_key');
  process.exit(1);
}

const read = (file) => readFile(path.join(root, file));
const manifest = JSON.parse(await read('extension/manifest.json'));
const zipPath = process.argv[2] || `dist/whtv-facelift-extension-${manifest.version}.zip`;
const absoluteZip = path.isAbsolute(zipPath) ? zipPath : path.join(root, zipPath);
const zip = await readFile(absoluteZip);
const itemPath = `publishers/${encodeURIComponent(publisherId)}/items/${encodeURIComponent(extensionId)}`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function describe(body) {
  return typeof body === 'string' ? body : JSON.stringify(body);
}

async function readBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function fetchAccessToken() {
  const now = Math.floor(Date.now() / 1000);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: serviceAccount.client_email,
    scope,
    aud: tokenUrl,
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = crypto.createSign('RSA-SHA256').update(unsigned).sign(serviceAccount.private_key).toString('base64url');
  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  const body = await readBody(response);
  if (!response.ok || !body?.access_token) {
    throw new Error(`Google token exchange failed: HTTP ${response.status} ${describe(body)}`);
  }
  return body.access_token;
}

async function waitForUpload(token) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    await sleep(pollMs);
    const response = await fetch(`${api}/v2/${itemPath}:fetchStatus`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await readBody(response);
    if (!response.ok) {
      throw new Error(`Upload status failed: HTTP ${response.status} ${describe(body)}`);
    }
    const state = body?.lastAsyncUploadState;
    console.log(`Upload status: ${state || 'unknown'} (attempt ${attempt}/${maxAttempts})`);
    if (state === 'SUCCEEDED') return;
    if (state && state !== 'IN_PROGRESS') {
      throw new Error(`Upload failed with status ${state}: ${describe(body)}`);
    }
    if (!state && attempt >= 3) {
      throw new Error(`Upload status returned no state: HTTP ${response.status} ${describe(body)}`);
    }
  }
  throw new Error(`Upload did not finish after ${maxAttempts} attempts`);
}

const token = await fetchAccessToken();

async function uploadPackage() {
  console.log(`Uploading ${path.basename(absoluteZip)} (${(zip.length / 1024).toFixed(1)} KB) for item ${extensionId}`);
  const response = await fetch(`${api}/upload/v2/${itemPath}:upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Goog-Upload-Protocol': 'raw',
      'X-Goog-Upload-File-Name': path.basename(absoluteZip),
    },
    body: zip,
  });
  return { response, body: await readBody(response) };
}

async function cancelActiveSubmission(reason) {
  console.log(`The item is in review (${reason}); cancelling the active submission before uploading ${manifest.version}`);
  const response = await fetch(`${api}/v2/${itemPath}:cancelSubmission`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const body = await readBody(response);
    throw new Error(`Cancel submission failed: HTTP ${response.status} ${describe(body)}`);
  }
  console.log('Active submission cancelled.');
}

let { response: uploadResponse, body: uploadBody } = await uploadPackage();
if (!uploadResponse.ok) {
  const text = describe(uploadBody);
  // A release can supersede a still-pending review: withdraw it and upload the new package.
  if (uploadResponse.status === 400 && /in review/i.test(text)) {
    await cancelActiveSubmission(text);
    ({ response: uploadResponse, body: uploadBody } = await uploadPackage());
  }
  if (!uploadResponse.ok) {
    throw new Error(`Upload failed: HTTP ${uploadResponse.status} ${describe(uploadBody)}`);
  }
}
const uploadState = uploadBody?.uploadState;
console.log(`Upload state: ${uploadState || 'unknown'} (version ${uploadBody?.crxVersion || manifest.version})`);
if (uploadState === 'IN_PROGRESS') {
  await waitForUpload(token);
} else if (uploadState !== 'SUCCEEDED') {
  throw new Error(`Upload did not succeed: ${describe(uploadBody)}`);
}

console.log(`Submitting version ${manifest.version} with ${publishType}`);
const publishResponse = await fetch(`${api}/v2/${itemPath}:publish`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ publishType }),
});
const publishBody = await readBody(publishResponse);
if (!publishResponse.ok) {
  throw new Error(`Publish failed: HTTP ${publishResponse.status} ${describe(publishBody)}`);
}
console.log(`Publish state: ${publishBody?.state || 'unknown'}`);
if (publishBody?.warningInfo?.warnings?.length) {
  for (const warning of publishBody.warningInfo.warnings) {
    console.warn(`Warning (${warning.reason}): ${warning.description}`);
  }
}
console.log(`Version ${manifest.version} submitted to the Chrome Web Store; review is pending.`);

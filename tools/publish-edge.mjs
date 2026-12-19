// Uploads an extension package and submits it for certification through the
// Microsoft Edge Add-ons Publish API (v1.1, API key authentication).
// Required env: EDGE_CLIENT_ID, EDGE_API_KEY, EDGE_PRODUCT_ID.
// Optional env: PUBLISH_NOTES, EDGE_API_URL, POLL_INTERVAL_MS, POLL_MAX_ATTEMPTS.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const api = (process.env.EDGE_API_URL || 'https://api.addons.microsoftedge.microsoft.com').replace(/\/+$/, '');
const clientId = process.env.EDGE_CLIENT_ID;
const apiKey = process.env.EDGE_API_KEY;
const productId = process.env.EDGE_PRODUCT_ID;
const pollMs = Number(process.env.POLL_INTERVAL_MS || 5000);
const maxAttempts = Number(process.env.POLL_MAX_ATTEMPTS || 120);

if (!clientId || !apiKey || !productId) {
  console.error('Missing EDGE_CLIENT_ID, EDGE_API_KEY or EDGE_PRODUCT_ID');
  process.exit(1);
}

const read = (file) => readFile(path.join(root, file));
const manifest = JSON.parse(await read('extension/manifest.json'));
const zipPath = process.argv[2] || `dist/whtv-facelift-extension-${manifest.version}.zip`;
const absoluteZip = path.isAbsolute(zipPath) ? zipPath : path.join(root, zipPath);
const zip = await readFile(absoluteZip);
const notes = (process.env.PUBLISH_NOTES || '').trim() || `WHTV Facelift ${manifest.version} update submitted from GitHub Actions.`;

const headers = {
  Authorization: `ApiKey ${apiKey}`,
  'X-ClientID': clientId,
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function operationIdFrom(response) {
  const location = response.headers.get('location') || '';
  if (!location) return null;
  try {
    const url = new URL(location, `${api}/`);
    const parts = url.pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] || null;
  } catch {
    const parts = location.split('/').filter(Boolean);
    return parts[parts.length - 1] || null;
  }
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

function describe(body) {
  return typeof body === 'string' ? body : JSON.stringify(body);
}

async function waitForOperation(kind, operationId) {
  const operationPath =
    kind === 'upload'
      ? `/v1/products/${productId}/submissions/draft/package/operations/${operationId}`
      : `/v1/products/${productId}/submissions/operations/${operationId}`;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const response = await fetch(`${api}${operationPath}`, { headers });
    const body = await readBody(response);
    if (!response.ok) {
      throw new Error(`${kind} status failed: HTTP ${response.status} ${describe(body)}`);
    }
    const status = body && typeof body === 'object' ? String(body.status || '') : '';
    console.log(`${kind} ${operationId}: ${status || 'unknown'} (attempt ${attempt}/${maxAttempts})`);
    if (status.toLowerCase() === 'succeeded') return;
    if (status && status.toLowerCase() !== 'inprogress') {
      throw new Error(`${kind} failed with status ${status}: ${describe(body)}`);
    }
    if (!status && attempt >= 3) {
      throw new Error(`${kind} returned no status: HTTP ${response.status} ${describe(body)}`);
    }
    await sleep(pollMs);
  }
  throw new Error(`${kind} operation ${operationId} timed out after ${maxAttempts} attempts`);
}

console.log(`Uploading ${path.basename(absoluteZip)} (${(zip.length / 1024).toFixed(1)} KB) for product ${productId}`);
const uploadResponse = await fetch(`${api}/v1/products/${productId}/submissions/draft/package`, {
  method: 'POST',
  headers: {
    ...headers,
    'Content-Type': 'application/zip',
    'Content-Length': String(zip.length),
  },
  body: zip,
});
const uploadBody = await readBody(uploadResponse);
if (!uploadResponse.ok) {
  throw new Error(`Upload failed: HTTP ${uploadResponse.status} ${describe(uploadBody)}`);
}
const uploadOperation = operationIdFrom(uploadResponse);
if (!uploadOperation) throw new Error('Upload accepted but no operation ID was returned in Location');
await waitForOperation('upload', uploadOperation);

console.log(`Submitting version ${manifest.version} for certification`);
const publishResponse = await fetch(`${api}/v1/products/${productId}/submissions`, {
  method: 'POST',
  headers: {
    ...headers,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ notes }),
});
const publishBody = await readBody(publishResponse);
if (!publishResponse.ok) {
  throw new Error(`Publish failed: HTTP ${publishResponse.status} ${describe(publishBody)}`);
}
const publishOperation = operationIdFrom(publishResponse);
if (!publishOperation) throw new Error('Publish accepted but no operation ID was returned in Location');
await waitForOperation('publish', publishOperation);

console.log(`Version ${manifest.version} submitted to Microsoft Edge Add-ons; certification is pending.`);

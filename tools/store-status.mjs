// Synchronizes README and the GitHub Pages site with the versions actually
// published in the browser stores.
//
// Sources:
// - Microsoft Edge Add-ons: public product-details endpoint (live version).
// - Chrome Web Store: Chrome Web Store API v2 :fetchStatus (published version
//   and any pending submission). Requires CHROME_SERVICE_ACCOUNT_JSON,
//   CHROME_PUBLISHER_ID and CHROME_EXTENSION_ID (all GitHub Actions secrets).
//
// The script is idempotent: it only produces changes when a store version or
// review state changes. Run with STORE_STATUS_FIXTURE=/path/status.json to
// render against a fixture instead of calling the store APIs (development).
import crypto from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFile(path.join(root, file), 'utf8');
const write = (file, data) => writeFile(path.join(root, file), data, 'utf8');

const EDGE_ID = 'hfkmihajkdkoeopmojidehciihpdbnpp';
const CHROME_ID = process.env.CHROME_EXTENSION_ID || 'ilgbphnfmbodndekpkpcbnbcelkmnnhg';
const CHROME_PUBLISHER_ID = process.env.CHROME_PUBLISHER_ID || 'f6e5e409-64b0-4766-a9af-2bae7e8406e6';
const EDGE_API = (process.env.EDGE_API_URL || 'https://microsoftedge.microsoft.com').replace(/\/+$/, '');
const CHROME_API = (process.env.CHROME_API_URL || 'https://chromewebstore.googleapis.com').replace(/\/+$/, '');
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const EDGE_URL = `https://microsoftedge.microsoft.com/addons/detail/${EDGE_ID}`;
const CHROME_URL = `https://chromewebstore.google.com/detail/${CHROME_ID}`;
const LATEST_RELEASE_URL = 'https://github.com/Rassell/whtv-facelift/releases/latest';
const EDGE_PRODUCT =
  'Store ID `0RDCKCM94TFQ`, CRX ID `hfkmihajkdkoeopmojidehciihpdbnpp`, Product ID `d0acee2e-d66b-4536-8e8d-3556abb5af4b`, publisher `RassellDev`';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ------------------------------------------------------------------ */
/* Store APIs                                                          */
/* ------------------------------------------------------------------ */

async function readResponse(response) {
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

async function fetchEdgeStatus() {
  const response = await fetch(`${EDGE_API}/addons/getproductdetailsbycrxid/${EDGE_ID}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'whtv-facelift-store-status' },
  });
  const body = await readResponse(response);
  if (!response.ok) {
    throw new Error(`Edge Add-ons details failed: HTTP ${response.status} ${describe(body)}`);
  }
  const liveVersion = body && typeof body === 'object' && body.version ? String(body.version) : null;
  if (!liveVersion) throw new Error('Edge Add-ons details response has no version');
  return { liveVersion };
}

async function fetchChromeToken() {
  const raw = process.env.CHROME_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('Missing CHROME_SERVICE_ACCOUNT_JSON');
  let account;
  try {
    account = JSON.parse(raw);
  } catch {
    throw new Error('CHROME_SERVICE_ACCOUNT_JSON is not valid JSON');
  }
  if (!account.client_email || !account.private_key) {
    throw new Error('CHROME_SERVICE_ACCOUNT_JSON must contain client_email and private_key');
  }
  const now = Math.floor(Date.now() / 1000);
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: account.client_email,
    scope: 'https://www.googleapis.com/auth/chromewebstore',
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = crypto.createSign('RSA-SHA256').update(unsigned).sign(account.private_key).toString('base64url');
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  const body = await readResponse(response);
  if (!response.ok || !body?.access_token) {
    throw new Error(`Google token exchange failed: HTTP ${response.status} ${describe(body)}`);
  }
  return body.access_token;
}

function revisionInfo(revision) {
  if (!revision || typeof revision !== 'object') return null;
  const channels = Array.isArray(revision.distributionChannels) ? revision.distributionChannels : [];
  const versions = channels.map((channel) => channel && channel.crxVersion).filter(Boolean);
  return { state: revision.state || null, crxVersion: versions[0] || null };
}

async function fetchChromeStatus() {
  const token = await fetchChromeToken();
  const itemPath = `publishers/${encodeURIComponent(CHROME_PUBLISHER_ID)}/items/${encodeURIComponent(CHROME_ID)}`;
  let response;
  let body;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    response = await fetch(`${CHROME_API}/v2/${itemPath}:fetchStatus`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    body = await readResponse(response);
    if (response.ok || (response.status !== 429 && response.status < 500)) break;
    await sleep(attempt * 1000);
  }
  if (!response.ok) {
    throw new Error(`Chrome fetchStatus failed: HTTP ${response.status} ${describe(body)}`);
  }
  const published = revisionInfo(body?.publishedItemRevisionStatus);
  const submitted = revisionInfo(body?.submittedItemRevisionStatus);
  const publishedVersion = published?.crxVersion || null;
  const submittedVersion = submitted?.crxVersion || null;
  const submittedState = submitted?.state || null;
  const failedState = submittedState && /REJECT|CANCEL|REMOV|TAKEDOWN|UNSPECIFIED/i.test(submittedState);
  const pendingVersion = submittedVersion && submittedVersion !== publishedVersion && !failedState ? submittedVersion : null;
  return {
    publishedVersion,
    publishedState: published?.state || null,
    pendingVersion,
    submittedState,
    takenDown: !!body?.takenDown,
    warned: !!body?.warned,
  };
}

async function loadStatus() {
  const fixture = process.env.STORE_STATUS_FIXTURE;
  if (fixture) {
    const data = JSON.parse(await readFile(fixture, 'utf8'));
    return { edge: data.edge, chrome: data.chrome };
  }
  const [edge, chrome] = await Promise.all([fetchEdgeStatus(), fetchChromeStatus()]);
  console.log(
    `Chrome fetchStatus: published=${chrome.publishedVersion || 'none'} (${chrome.publishedState || 'unset'}), ` +
      `submitted=${chrome.submittedState || 'none'}, pending=${chrome.pendingVersion || 'none'}`,
  );
  return { edge, chrome };
}

/* ------------------------------------------------------------------ */
/* Markdown / HTML helpers                                             */
/* ------------------------------------------------------------------ */

function replaceInner(text, name, content, file) {
  const start = `<!-- store-status:${name}:start -->`;
  const end = `<!-- store-status:${name}:end -->`;
  const startAt = text.indexOf(start);
  const endAt = startAt >= 0 ? text.indexOf(end, startAt + start.length) : -1;
  if (startAt < 0 || endAt < 0) throw new Error(`Missing store-status:${name} markers in ${file}`);
  return `${text.slice(0, startAt + start.length)}${content}${text.slice(endAt)}`;
}

function replaceBlock(text, name, content, file) {
  const start = `<!-- store-status:${name}:start -->`;
  const end = `<!-- store-status:${name}:end -->`;
  const startAt = text.indexOf(start);
  const endAt = startAt >= 0 ? text.indexOf(end, startAt + start.length) : -1;
  if (startAt < 0 || endAt < 0) throw new Error(`Missing store-status:${name} markers in ${file}`);
  const lineStart = text.lastIndexOf('\n', endAt) + 1;
  const endIndent = text.slice(lineStart, endAt);
  const trimmed = content.replace(/^\n+|\n+$/g, '');
  return `${text.slice(0, startAt + start.length)}\n${trimmed}\n${endIndent}${text.slice(endAt)}`;
}

function indentLines(text, spaces) {
  const pad = ' '.repeat(spaces);
  return text
    .split('\n')
    .map((line) => (line ? pad + line : line))
    .join('\n');
}

// Split prose into words without breaking Markdown links ([label](url)) or
// inline code (`...`) across lines.
function markdownWords(text) {
  const words = [];
  let current = '';
  let brackets = 0;
  let code = false;
  for (const ch of text) {
    if (ch === '`') code = !code;
    if (!code) {
      if (ch === '[') brackets += 1;
      else if (ch === ']' && brackets > 0) brackets -= 1;
    }
    if (/\s/.test(ch) && !code && brackets === 0) {
      if (current) words.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current) words.push(current);
  return words;
}

function wrapMarkdown(text, width, firstPrefix = '', nextPrefix = '') {
  const words = markdownWords(text);
  const lines = [];
  let line = firstPrefix;
  let prefix = firstPrefix;
  for (const word of words) {
    if (line === prefix || line.length + 1 + word.length <= width) {
      line += (line === prefix ? '' : ' ') + word;
    } else {
      lines.push(line);
      prefix = nextPrefix;
      line = prefix + word;
    }
  }
  if (line.trim()) lines.push(line);
  return lines.join('\n');
}

const paragraph = (text) => wrapMarkdown(text, 100);
const bullet = (text) => wrapMarkdown(text, 100, '- ', '  ');
const blockquote = (text) => wrapMarkdown(text, 98, '> ', '> ');

function quoteJsSingle(value) {
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n')}'`;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function setI18nValue(source, lang, key, value, file) {
  const enAt = source.indexOf('\n    en: {');
  const esAt = source.indexOf('\n    es: {');
  if (enAt < 0 || esAt < 0) throw new Error(`Could not find en/es sections in ${file}`);
  let start;
  let end;
  if (lang === 'en') {
    start = enAt;
    end = esAt;
  } else {
    start = esAt;
    end = source.indexOf('\n  };\n', esAt);
    if (end < 0) throw new Error(`Could not find end of es section in ${file}`);
  }
  const section = source.slice(start, end);
  const pattern = new RegExp(`(\\n      '${escapeRegExp(key)}':\\s*)(?:'(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*")`);
  if (!pattern.test(section)) throw new Error(`Missing i18n key ${lang}.${key} in ${file}`);
  const updated = section.replace(pattern, (match, prefix) => prefix + quoteJsSingle(value));
  return source.slice(0, start) + updated + source.slice(end);
}

function bumpSiteI18nVersion(html) {
  let found = false;
  const updated = html.replace(/(assets\/site-i18n\.js\?v=)(\d+)/g, (match, prefix, version) => {
    found = true;
    return prefix + String(Number(version) + 1);
  });
  if (!found) throw new Error('site-i18n.js cache-buster version not found');
  return updated;
}

/* ------------------------------------------------------------------ */
/* Document content                                                    */
/* ------------------------------------------------------------------ */

function buildContent(status) {
  const { edge, chrome, manifestVersion: version } = status;
  const edgeLive = edge.liveVersion || null;
  const chromeLive = chrome.publishedVersion || null;
  const chromePending = chrome.pendingVersion || null;
  const releaseUrl = `https://github.com/Rassell/whtv-facelift/releases/tag/v${version}`;

  /* README ---------------------------------------------------------- */

  const storesLine = [
    `[Microsoft Edge Add-ons](${EDGE_URL}) (${edgeLive ? `available, v${edgeLive}` : 'not published yet'})`,
    `[Chrome Web Store](${CHROME_URL}) (${
      chromeLive
        ? `available, v${chromeLive}${chromePending ? `; v${chromePending} in review` : ''}`
        : chromePending
          ? `in review, v${chromePending}`
          : 'not published yet'
    })`,
    'Firefox Add-ons (planned)',
  ].join(' · ');

  const edgeRowStatus = edgeLive ? `**Available** — version \`${edgeLive}\` live on the store` : '**Not published yet**';
  const chromeRowStatus = chromeLive
    ? `**Available** — version \`${chromeLive}\` live on the store${chromePending ? `; version \`${chromePending}\` in review` : ''}`
    : chromePending
      ? `**In review** — version \`${chromePending}\` pending approval`
      : '**Not published yet**';
  const table = [
    '| Store / channel | Browsers | Status |',
    '| --- | --- | --- |',
    `| [Microsoft Edge Add-ons](${EDGE_URL}) | Microsoft Edge | ${edgeRowStatus} |`,
    `| [Chrome Web Store](${CHROME_URL}) | Chrome, Brave, Vivaldi, Arc and other Chromium | ${chromeRowStatus} |`,
    '| Firefox Add-ons (AMO) | Firefox desktop and Android | **Planned** — research done, see [`store/browsers.md`](store/browsers.md) |',
    `| [GitHub Releases](${LATEST_RELEASE_URL}) | Manual install (extension zip / userscript) | **Available now** — latest \`whtv-facelift-extension-<version>.zip\` and \`whtv-facelift.user.js\` |`,
  ].join('\n');

  const installNoteText = [
    edgeLive ? `Microsoft Edge Add-ons currently serves version \`${edgeLive}\`.` : 'Microsoft Edge Add-ons is not published yet.',
    chromeLive
      ? `Chrome Web Store serves version \`${chromeLive}\`.${chromePending ? ` Version \`${chromePending}\` is in review.` : ''}`
      : chromePending
        ? `Chrome Web Store version \`${chromePending}\` is in review.`
        : 'Chrome Web Store is not published yet.',
    'Firefox Add-ons is planned.',
  ].join(' ');
  const installNote = blockquote(installNoteText);

  const edgeStatus = edgeLive
    ? `**Status:** version \`${edgeLive}\` is **live** on Microsoft Edge Add-ons: ${EDGE_URL} (${EDGE_PRODUCT}).`
    : `**Status:** no version is published on Microsoft Edge Add-ons yet: ${EDGE_URL}.`;
  const latestRelease = `The latest GitHub release is [\`v${version}\`](${releaseUrl}) (attached: \`whtv-facelift-extension-${version}.zip\` and \`whtv-facelift.user.js\`).`;
  const edgeStatusBlock = `${paragraph(edgeStatus)}\n\n${paragraph(latestRelease)}`;

  let chromeStatus;
  if (chromeLive) {
    chromeStatus = `**Status:** **Available** — version \`${chromeLive}\` is live on the Chrome Web Store (public, free, all regions).${
      chromePending ? ` Version \`${chromePending}\` is in review.` : ''
    }`;
  } else if (chromePending) {
    chromeStatus = `**Status:** **In review** — version \`${chromePending}\` was submitted and is pending review (automatic publish on approval).`;
  } else {
    chromeStatus = '**Status:** **Not published yet**.';
  }
  const chromeExtension = `**Extension ID:** \`${CHROME_ID}\` — ${CHROME_URL} (${chromeLive ? 'public listing' : 'public once approved'}).`;
  const chromeStatusBlock = `${bullet(chromeStatus)}\n${bullet(chromeExtension)}`;

  /* Website texts (EN + ES) ----------------------------------------- */

  const i18n = {
    en: {
      'home.stores.edgeStatus': edgeLive ? 'Available' : 'Not published yet',
      'home.stores.edgeBody': edgeLive
        ? `Version ${edgeLive} is available on Microsoft Edge Add-ons for Microsoft Edge.`
        : 'Not published on Microsoft Edge Add-ons yet.',
      'home.stores.chromeStatus': chromeLive ? 'Available' : chromePending ? 'In review' : 'Not published yet',
      'home.stores.chromeBody': chromeLive
        ? `Version ${chromeLive} is available on the Chrome Web Store for Chrome, Brave, Vivaldi, Arc and other Chromium browsers.${
            chromePending ? ` Version ${chromePending} is in review.` : ''
          }`
        : chromePending
          ? `Version ${chromePending} was submitted to the Chrome Web Store and is pending review. It will cover Chrome, Brave, Vivaldi, Arc and other Chromium browsers.`
          : 'The Chrome Web Store listing is not published yet. It will cover Chrome, Brave, Vivaldi, Arc and other Chromium browsers.',
      'home.stores.chromeNote': chromeLive ? 'Available now' : chromePending ? 'Pending approval' : 'Not published yet',
      'home.install.intro': [
        `Install WHTV Facelift from Microsoft Edge Add-ons${chromeLive ? ' or the Chrome Web Store' : ''} (recommended), or choose one of the alternatives below.`,
        `${edgeLive ? `Microsoft Edge Add-ons serves version ${edgeLive}` : 'Microsoft Edge Add-ons is not published yet'}; ${
          chromeLive
            ? `Chrome Web Store serves version ${chromeLive}`
            : chromePending
              ? `Chrome Web Store version ${chromePending} is in review`
              : 'Chrome Web Store is not published yet'
        }.`,
        'Firefox Add-ons is planned. The extension and the userscript run the same code; install only one.',
      ].join(' '),
      'home.install.storeNote': edgeLive
        ? `The Microsoft Edge Add-ons listing currently serves version <code>${edgeLive}</code>.`
        : 'The Microsoft Edge Add-ons listing is not published yet.',
      'home.faq.a7': [
        edgeLive
          ? `It is available on <a href="${EDGE_URL}" rel="noopener">Microsoft Edge Add-ons</a> (version ${edgeLive}).`
          : 'It is not published on Microsoft Edge Add-ons yet.',
        chromeLive
          ? `It is also available on the <a href="${CHROME_URL}" rel="noopener">Chrome Web Store</a> (version ${chromeLive}).`
          : chromePending
            ? `The <a href="${CHROME_URL}" rel="noopener">Chrome Web Store</a> listing (version ${chromePending}) is in review.`
            : 'The Chrome Web Store listing is not published yet.',
        'Firefox Add-ons (AMO) is planned.',
        `You can also install the latest version from <a href="${LATEST_RELEASE_URL}" rel="noopener">GitHub Releases</a> as a local extension or userscript.`,
      ].join(' '),
    },
    es: {
      'home.stores.edgeStatus': edgeLive ? 'Disponible' : 'Aún no publicada',
      'home.stores.edgeBody': edgeLive
        ? `La versión ${edgeLive} está disponible en Microsoft Edge Add-ons para Microsoft Edge.`
        : 'Aún no está publicada en Microsoft Edge Add-ons.',
      'home.stores.chromeStatus': chromeLive ? 'Disponible' : chromePending ? 'En revisión' : 'Aún no publicada',
      'home.stores.chromeBody': chromeLive
        ? `La versión ${chromeLive} está disponible en Chrome Web Store para Chrome, Brave, Vivaldi, Arc y otros navegadores Chromium.${
            chromePending ? ` La versión ${chromePending} está en revisión.` : ''
          }`
        : chromePending
          ? `La versión ${chromePending} se envió a Chrome Web Store y está pendiente de revisión. Cubrirá Chrome, Brave, Vivaldi, Arc y otros navegadores Chromium.`
          : 'La ficha de Chrome Web Store aún no está publicada. Cubrirá Chrome, Brave, Vivaldi, Arc y otros navegadores Chromium.',
      'home.stores.chromeNote': chromeLive ? 'Disponible' : chromePending ? 'Pendiente de aprobación' : 'Aún no publicada',
      'home.install.intro': [
        `Instala WHTV Facelift desde Microsoft Edge Add-ons${chromeLive ? ' o Chrome Web Store' : ''} (recomendado) o elige una de las alternativas.`,
        `${edgeLive ? `Microsoft Edge Add-ons sirve la versión ${edgeLive}` : 'Microsoft Edge Add-ons aún no está publicada'}; ${
          chromeLive
            ? `Chrome Web Store sirve la versión ${chromeLive}`
            : chromePending
              ? `la versión ${chromePending} de Chrome Web Store está en revisión`
              : 'Chrome Web Store aún no está publicada'
        }.`,
        'Firefox Add-ons está planificado. La extensión y el userscript ejecutan el mismo código; instala solo uno.',
      ].join(' '),
      'home.install.storeNote': edgeLive
        ? `La ficha de Microsoft Edge Add-ons sirve actualmente la versión <code>${edgeLive}</code>.`
        : 'La ficha de Microsoft Edge Add-ons aún no está publicada.',
      'home.faq.a7': [
        edgeLive
          ? `Está disponible en <a href="${EDGE_URL}" rel="noopener">Microsoft Edge Add-ons</a> (versión ${edgeLive}).`
          : 'Aún no está publicada en Microsoft Edge Add-ons.',
        chromeLive
          ? `También está disponible en <a href="${CHROME_URL}" rel="noopener">Chrome Web Store</a> (versión ${chromeLive}).`
          : chromePending
            ? `La ficha de <a href="${CHROME_URL}" rel="noopener">Chrome Web Store</a> (versión ${chromePending}) está en revisión.`
            : 'La ficha de Chrome Web Store aún no está publicada.',
        'Firefox Add-ons (AMO) está planificado.',
        `También puedes instalar la última versión desde <a href="${LATEST_RELEASE_URL}" rel="noopener">GitHub Releases</a> como extensión local o userscript.`,
      ].join(' '),
    },
  };

  const en = i18n.en;
  const edgeCard = [
    '<article class="store-card is-available">',
    `  <span class="store-status" data-i18n="home.stores.edgeStatus">${en['home.stores.edgeStatus']}</span>`,
    '  <h3>Microsoft Edge Add-ons</h3>',
    `  <p data-i18n="home.stores.edgeBody">${en['home.stores.edgeBody']}</p>`,
    `  <a class="btn btn-primary" href="${EDGE_URL}" rel="noopener" data-i18n="home.stores.edgeCta">Get it on Edge Add-ons ↗</a>`,
    '</article>',
  ].join('\n');

  const chromeCardLines = [
    `<article class="store-card ${chromeLive ? 'is-available' : chromePending ? 'is-pending' : 'is-planned'}">`,
    `  <span class="store-status" data-i18n="home.stores.chromeStatus">${en['home.stores.chromeStatus']}</span>`,
    '  <h3>Chrome Web Store</h3>',
    `  <p data-i18n="home.stores.chromeBody">${en['home.stores.chromeBody']}</p>`,
  ];
  if (chromeLive) {
    chromeCardLines.push(
      `  <a class="btn btn-primary" href="${CHROME_URL}" rel="noopener" data-i18n="home.stores.chromeCta">Get it on Chrome Web Store ↗</a>`,
    );
  } else {
    chromeCardLines.push(`  <span class="store-note" data-i18n="home.stores.chromeNote">${en['home.stores.chromeNote']}</span>`);
  }
  chromeCardLines.push('</article>');
  const chromeCard = chromeCardLines.join('\n');

  const installIntro = `<p data-i18n="home.install.intro">\n  ${en['home.install.intro']}\n</p>`;
  const storeNote = `<p class="callout" data-i18n="home.install.storeNote">\n  ${en['home.install.storeNote']}\n</p>`;
  const faqA7 = `<p data-i18n="home.faq.a7">\n  ${en['home.faq.a7']}\n</p>`;

  return {
    storesLine,
    table,
    installNote,
    edgeStatusBlock,
    chromeStatusBlock,
    i18n,
    edgeCard: indentLines(edgeCard, 12),
    chromeCard: indentLines(chromeCard, 12),
    installIntro: indentLines(installIntro, 12),
    storeNote: indentLines(storeNote, 14),
    faqA7: indentLines(faqA7, 14),
  };
}

/* ------------------------------------------------------------------ */
/* Apply updates                                                       */
/* ------------------------------------------------------------------ */

const manifest = JSON.parse(await read('extension/manifest.json'));
const fetched = await loadStatus();
const status = {
  schemaVersion: 1,
  manifestVersion: manifest.version,
  edge: {
    extensionId: EDGE_ID,
    storeUrl: EDGE_URL,
    liveVersion: fetched.edge?.liveVersion || null,
  },
  chrome: {
    extensionId: CHROME_ID,
    storeUrl: CHROME_URL,
    publishedVersion: fetched.chrome?.publishedVersion || null,
    publishedState: fetched.chrome?.publishedState || null,
    pendingVersion: fetched.chrome?.pendingVersion || null,
    submittedState: fetched.chrome?.submittedState || null,
  },
};
if (fetched.chrome?.takenDown || fetched.chrome?.warned) {
  console.warn(`Warning: Chrome Web Store flags: takenDown=${!!fetched.chrome.takenDown}, warned=${!!fetched.chrome.warned}`);
}

const content = buildContent(status);

let readme = await read('README.md');
readme = replaceInner(readme, 'stores', content.storesLine, 'README.md');
readme = replaceBlock(readme, 'table', content.table, 'README.md');
readme = replaceBlock(readme, 'install-note', content.installNote, 'README.md');
readme = replaceBlock(readme, 'edge-status', content.edgeStatusBlock, 'README.md');
readme = replaceBlock(readme, 'chrome-status', content.chromeStatusBlock, 'README.md');

let indexHtml = await read('docs/index.html');
indexHtml = replaceBlock(indexHtml, 'edge-card', content.edgeCard, 'docs/index.html');
indexHtml = replaceBlock(indexHtml, 'chrome-card', content.chromeCard, 'docs/index.html');
indexHtml = replaceBlock(indexHtml, 'install-intro', content.installIntro, 'docs/index.html');
indexHtml = replaceBlock(indexHtml, 'store-note', content.storeNote, 'docs/index.html');
indexHtml = replaceBlock(indexHtml, 'faq-a7', content.faqA7, 'docs/index.html');

const i18nFile = 'docs/assets/site-i18n.js';
const i18nBefore = await read(i18nFile);
let i18nAfter = i18nBefore;
for (const lang of ['en', 'es']) {
  for (const [key, value] of Object.entries(content.i18n[lang])) {
    i18nAfter = setI18nValue(i18nAfter, lang, key, value, i18nFile);
  }
}

let privacyHtml = await read('docs/privacy.html');
if (i18nAfter !== i18nBefore) {
  indexHtml = bumpSiteI18nVersion(indexHtml);
  privacyHtml = bumpSiteI18nVersion(privacyHtml);
  await write(i18nFile, i18nAfter);
  await write('docs/privacy.html', privacyHtml);
}

await write('store/status.json', `${JSON.stringify(status, null, 2)}\n`);
await write('README.md', readme);
await write('docs/index.html', indexHtml);

const summary = {
  edgeLive: status.edge.liveVersion,
  chromePublished: status.chrome.publishedVersion,
  chromePending: status.chrome.pendingVersion,
  manifestVersion: status.manifestVersion,
};
console.log(`Store status synchronized: ${JSON.stringify(summary)}`);

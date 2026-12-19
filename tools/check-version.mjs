// Verifies that package.json, package-lock.json and extension/manifest.json share
// the same version, and optionally that it matches a release tag (vX.Y.Z or X.Y.Z).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (file) => readFile(path.join(root, file), 'utf8');

const pkg = JSON.parse(await read('package.json'));
const lock = JSON.parse(await read('package-lock.json'));
const manifest = JSON.parse(await read('extension/manifest.json'));

const versions = {
  'package.json': pkg.version,
  'package-lock.json': lock.version,
  'package-lock.json#packages[0]': lock.packages?.['']?.version,
  'extension/manifest.json': manifest.version,
};

const unique = new Set(Object.values(versions));
if (unique.size !== 1 || ![...unique][0]) {
  console.error(`Version mismatch: ${JSON.stringify(versions)}`);
  process.exit(1);
}

const version = [...unique][0];
const tag = process.argv[2];
if (tag) {
  const tagVersion = tag.replace(/^refs\/tags\//, '').replace(/^v/, '');
  if (tagVersion !== version) {
    console.error(`Tag ${tag} does not match project version ${version}`);
    process.exit(1);
  }
}

console.log(`Versions aligned at ${version}${tag ? ` (tag ${tag})` : ''}`);

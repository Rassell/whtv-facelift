// Prints the CHANGELOG section for a version as Markdown release notes.
// Usage: node tools/release-notes.mjs [vX.Y.Z | X.Y.Z]
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const version = (process.argv[2] || pkg.version).replace(/^v/, '');
const changelog = await readFile(path.join(root, 'CHANGELOG.md'), 'utf8');
const lines = changelog.split(/\r?\n/);
const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const start = lines.findIndex((line) => new RegExp(`^## \\[${escaped}\\]`).test(line));

if (start === -1) {
  console.error(`No CHANGELOG section found for version ${version}`);
  process.exit(1);
}

let end = lines.findIndex((line, index) => index > start && /^## \[/.test(line));
if (end === -1) end = lines.length;
const notes = lines
  .slice(start + 1, end)
  .join('\n')
  .trim();
if (!notes) {
  console.error(`CHANGELOG section for ${version} is empty`);
  process.exit(1);
}

if (process.env.GITHUB_REPOSITORY) {
  const url = `https://github.com/${process.env.GITHUB_REPOSITORY}/blob/main/CHANGELOG.md`;
  process.stdout.write(`${notes}\n\n**Full changelog:** ${url}\n`);
} else {
  process.stdout.write(`${notes}\n`);
}

#!/usr/bin/env node
/** Print SRI sha384 hashes for published CDN files. */
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const targets = ['dist/molaris.js'];

const lines = [`# SRI — @matitmui/molaris@${pkg.version}`, ''];
for (const rel of targets) {
  const abs = resolve(root, rel);
  if (!existsSync(abs)) {
    console.error(`[sri] missing ${rel}`);
    process.exit(1);
  }
  const hash = createHash('sha384').update(readFileSync(abs)).digest('base64');
  const integrity = `sha384-${hash}`;
  const cdn = `https://cdn.jsdelivr.net/npm/@matitmui/molaris@${pkg.version}/${rel}`;
  const major = `https://cdn.jsdelivr.net/npm/@matitmui/molaris@${pkg.version.split('.')[0]}/${rel}`;
  lines.push(
    `## \`${rel}\``,
    '',
    '```html',
    `<script`,
    `  src="${cdn}"`,
    `  integrity="${integrity}"`,
    `  crossorigin="anonymous"`,
    `></script>`,
    '```',
    '',
    `Major alias (after stable \`1.x\` publishes): \`${major}\``,
    '',
  );
  console.log(`${rel}: ${integrity}`);
}
writeFileSync(resolve(root, 'docs/SRI.md'), `${lines.join('\n')}\n`);
console.log('[sri] wrote docs/SRI.md');

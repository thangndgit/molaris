#!/usr/bin/env node
/** Keep src/version.ts in sync with package.json version. */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const next = `/** Keep in sync with package.json \`version\`. */\nexport const VERSION = '${pkg.version}';\n`;
writeFileSync(resolve(root, 'src/version.ts'), next);
console.log(`[sync-version] VERSION = ${pkg.version}`);

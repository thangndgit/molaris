#!/usr/bin/env node
/**
 * Keep published-version pins in README / docs / examples / docs-site in sync
 * with package.json. Run via `npm run sync-version`.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const version = pkg.version;
const pkgName = pkg.name;

const PIN_RE = new RegExp(
  `${pkgName.replace('/', '\\/')}@\\d+\\.\\d+\\.\\d+(?:-[\\w.]+)?`,
  'g',
);
const PIN_REPLACEMENT = `${pkgName}@${version}`;

/** README version table cell + optional note after the closing backtick. */
const README_VERSION_RE = /(\|\s*\*\*Version\*\*\s*\|\s*`)[^`]+(`)(?:\s*\([^)]*\))?/;

const FILES = [
  'README.md',
  'docs/THEME_INTEGRATION.md',
  'docs/MIGRATION.md',
  'docs-site/index.html',
  'docs-site/getting-started.html',
  'examples/cdn/index.html',
  'examples/react-vite/README.md',
  'examples/react-vite/package.json',
];

let changed = 0;
for (const rel of FILES) {
  const path = resolve(root, rel);
  if (!existsSync(path)) continue;
  let text = readFileSync(path, 'utf8');
  const before = text;

  text = text.replace(PIN_RE, PIN_REPLACEMENT);

  if (rel === 'README.md') {
    const note = /-\w/.test(version) ? ' (prerelease)' : '';
    text = text.replace(README_VERSION_RE, `$1${version}${note}$2`);
  }

  if (rel === 'examples/react-vite/package.json') {
    text = text.replace(
      new RegExp(`("${pkgName.replace('/', '\\/')}":\\s*")[^"]+(")`),
      `$1${version}$2`,
    );
  }

  if (rel === 'docs/MIGRATION.md') {
    text = text.replace(
      /(## Seed sync \(`molaris-seed` → library `)[^`]+(`\))/,
      `$1${version}$2`,
    );
  }

  if (text !== before) {
    writeFileSync(path, text);
    changed++;
    console.log(`[sync-docs-version] ${rel}`);
  }
}

console.log(
  `[sync-docs-version] VERSION = ${version} (${changed} file${changed === 1 ? '' : 's'} updated)`,
);

#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'docs/components');
const dest = resolve(root, 'docs-dist/api');

if (!existsSync(src)) {
  console.warn('[copy-api-docs] docs/components missing — run generate:types first');
  process.exit(0);
}

mkdirSync(dest, { recursive: true });
cpSync(src, dest, { recursive: true });

// Tiny HTML index so GitHub Pages / static hosts can browse without a MD renderer.
writeFileSync(
  resolve(dest, 'index.html'),
  `<!doctype html>
<html lang="en">
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Molaris API</title>
<body style="font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem;">
  <p><a href="../">← Home</a> · <a href="../playground/">Playground</a></p>
  <h1>Component API</h1>
  <p>Markdown sources in this folder. Open <a href="./README.md">README.md</a> or a specific <code>m-*.md</code> file.</p>
</body>
</html>
`,
);

console.log('[copy-api-docs] copied docs/components → docs-dist/api');

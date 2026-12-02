#!/usr/bin/env node
/**
 * Renders docs/CONCEPTS.md and CHANGELOG.md into static HTML pages for the docs site,
 * and copies them into docs-dist after Vite build (or writes into docs-site for dev).
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv.includes('--dist')
  ? resolve(root, 'docs-dist')
  : resolve(root, 'docs-site');

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Minimal markdown → HTML for our docs (headings, paragraphs, lists, tables, fenced code, inline code, bold). */
function mdToHtml(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  let inCode = false;
  let codeLang = '';
  let code = [];
  let inUl = false;
  let inTable = false;

  const closeUl = () => {
    if (inUl) {
      out.push('</ul>');
      inUl = false;
    }
  };
  const closeTable = () => {
    if (inTable) {
      out.push('</tbody></table>');
      inTable = false;
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('```')) {
      closeUl();
      closeTable();
      if (!inCode) {
        inCode = true;
        codeLang = line.slice(3).trim();
        code = [];
      } else {
        out.push(`<pre><code${codeLang ? ` class="language-${esc(codeLang)}"` : ''}>${esc(code.join('\n'))}</code></pre>`);
        inCode = false;
      }
      i++;
      continue;
    }
    if (inCode) {
      code.push(line);
      i++;
      continue;
    }

    if (/^\|/.test(line) && lines[i + 1] && /^\|?\s*-+/.test(lines[i + 1])) {
      closeUl();
      const header = line
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim());
      i += 2;
      out.push('<table><thead><tr>' + header.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>');
      inTable = true;
      while (i < lines.length && /^\|/.test(lines[i])) {
        const cells = lines[i]
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        out.push('<tr>' + cells.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>');
        i++;
      }
      closeTable();
      continue;
    }

    if (/^### /.test(line)) {
      closeUl();
      closeTable();
      out.push(`<h3>${inline(line.slice(4))}</h3>`);
      i++;
      continue;
    }
    if (/^## /.test(line)) {
      closeUl();
      closeTable();
      out.push(`<h2 id="${slug(line.slice(3))}">${inline(line.slice(3))}</h2>`);
      i++;
      continue;
    }
    if (/^# /.test(line)) {
      closeUl();
      closeTable();
      out.push(`<h1>${inline(line.slice(2))}</h1>`);
      i++;
      continue;
    }
    if (/^- /.test(line)) {
      closeTable();
      if (!inUl) {
        out.push('<ul>');
        inUl = true;
      }
      out.push(`<li>${inline(line.slice(2))}</li>`);
      i++;
      continue;
    }
    if (!line.trim()) {
      closeUl();
      closeTable();
      i++;
      continue;
    }
    closeUl();
    closeTable();
    out.push(`<p>${inline(line)}</p>`);
    i++;
  }
  closeUl();
  closeTable();
  return out.join('\n');
}

function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function page({ title, current, body }) {
  const nav = [
    ['Home', './'],
    ['Getting started', './getting-started.html'],
    ['Concepts', './concepts.html'],
    ['Playground', './playground/'],
    ['API', './api/'],
    ['Changelog', './changelog.html'],
  ]
    .map(([label, href]) => {
      const cur = current === label ? ' aria-current="page"' : '';
      return `<a href="${href}"${cur}>${label}</a>`;
    })
    .join('\n        ');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)} · Molaris</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;650;700&family=JetBrains+Mono:wght@400;500&display=swap"
    />
    <link rel="stylesheet" href="./site.css" />
  </head>
  <body class="docs-body">
    <header class="docs-top">
      <a class="docs-logo" href="./"><span class="docs-logo-mark" aria-hidden="true">M</span>Molaris</a>
      <nav aria-label="Docs">
        ${nav}
        <a href="https://github.com/thangndgit/molaris">GitHub</a>
      </nav>
    </header>
    <main class="docs-main">
${body}
    </main>
  </body>
</html>
`;
}

mkdirSync(outDir, { recursive: true });

const conceptsMd = readFileSync(resolve(root, 'docs/CONCEPTS.md'), 'utf8');
writeFileSync(
  resolve(outDir, 'concepts.html'),
  page({ title: 'Concepts', current: 'Concepts', body: mdToHtml(conceptsMd) }),
);

const changelogMd = existsSync(resolve(root, 'CHANGELOG.md'))
  ? readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8')
  : '# Changelog\n\nNo changelog yet.\n';
writeFileSync(
  resolve(outDir, 'changelog.html'),
  page({ title: 'Changelog', current: 'Changelog', body: mdToHtml(changelogMd) }),
);

console.log(`[build-docs-pages] wrote concepts.html + changelog.html → ${outDir}`);

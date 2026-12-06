#!/usr/bin/env node
/**
 * After `vite build` (last step of build:docs): the files AI agents and crawlers look for on the docs site.
 *   - <page>.md       a Markdown twin of every docs page (prose, tables, attributes, code; no live demos)
 *   - llms.txt        the index from llmstxt.org: summary, rules for writing Molaris code, links to the .md pages
 *   - llms-full.txt   every docs page in one Markdown file, to hand to an agent in one go
 *   - sitemap.xml     every page, for search engines and AI search
 *   - custom-elements.json, published next to /api/*.md
 *   - AGENTS.md       the project rules from the Use with AI page, to download into a repo
 * The pages point at their twin with <link rel="alternate" type="text/markdown"> (build-docs-site.mjs).
 */
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { URL, fileURLToPath } from 'node:url';
import { htmlToMarkdown, llmsTxt, parseHtml, findAll } from './docs/markdown.js';
import { agentRules } from './docs/lib.js';
import { POLARIS } from './docs/content.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, 'docs-dist');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const SITE = pkg.homepage.replace(/\/?$/, '/');
const sitePath = new URL(SITE).pathname;

if (!existsSync(dist)) {
  console.warn('[build-llms] docs-dist missing — run vite build first');
  process.exit(0);
}

const read = (name) => readFileSync(resolve(dist, name), 'utf8');
const htmlFiles = new Set(readdirSync(dist).filter((n) => n.endsWith('.html')));
const meta = (html, re) =>
  (re.exec(html)?.[1] || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .trim();

// Reading order: the order the site's own navigation (header, then sidebar) links the pages.
const navHtml = read(htmlFiles.has('getting-started.html') ? 'getting-started.html' : 'index.html');
const order = [];
for (const a of findAll(parseHtml(navHtml), (n) => n.tag === 'a' && n.attrs.href)) {
  const name = new URL(a.attrs.href, `${SITE}getting-started.html`).pathname
    .slice(sitePath.length)
    .split('#')[0];
  if (htmlFiles.has(name) && name !== 'index.html' && !order.includes(name)) order.push(name);
}
for (const name of [...htmlFiles].sort())
  if (name !== 'index.html' && !order.includes(name)) order.push(name);

// Links in the Markdown are absolute, and docs pages point at their .md twin, so a copied file still works.
const link = (pageName) => (href) => {
  if (/^(mailto:|tel:|javascript:)/.test(href)) return href;
  if (href.startsWith('#')) return href;
  const url = new URL(href, `${SITE}${pageName}`);
  if (url.origin !== new URL(SITE).origin || !url.pathname.startsWith(sitePath)) return url.href;
  const path = url.pathname.slice(sitePath.length);
  if (htmlFiles.has(path) && path !== 'index.html') {
    return `${SITE}${path.replace(/\.html$/, '.md')}${url.hash}`;
  }
  return url.href;
};

const pages = [];
for (const name of order) {
  const html = read(name);
  if (!/<article[\s>]/.test(html)) continue;
  const md = htmlToMarkdown(html, { link: link(name) });
  const mdName = name.replace(/\.html$/, '.md');
  const title = meta(html, /<title>([^<]*)<\/title>/).replace(/\s*·\s*Molaris$/, '');
  const description = meta(html, /<meta name="description" content="([^"]*)"/);
  writeFileSync(resolve(dist, mdName), `${md}\n---\n\nSource: ${SITE}${name}\n`);
  pages.push({ name, mdName, title, description, md });
}

// Elements, from the manifest (their Markdown reference is in /api/, copied by copy-api-docs.mjs).
const cem = JSON.parse(readFileSync(resolve(root, 'custom-elements.json'), 'utf8'));
const elements = cem.modules
  .flatMap((m) => m.declarations || [])
  .filter((d) => d.tagName)
  .sort((a, b) => a.tagName.localeCompare(b.tagName));
copyFileSync(resolve(root, 'custom-elements.json'), resolve(dist, 'custom-elements.json'));

const CDN = `https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}/dist/molaris.js`;
writeFileSync(resolve(dist, 'AGENTS.md'), agentRules({ VERSION: pkg.version, CDN, POLARIS, SITE }));
writeFileSync(
  resolve(dist, 'llms.txt'),
  llmsTxt({
    base: SITE,
    version: pkg.version,
    summary:
      'Molaris is a set of m-* web components for Shopify admin apps that run next to Polaris web components (s-*). Each m-* element matches its s-* twin, then adds what Polaris does not have yet: the magic (AI) tone, field indicators, loading, suggestions to accept or dismiss, popovers, select triggers and search fields with filter chips.',
    rules: [
      `Load Polaris first (\`<script src="https://cdn.shopify.com/shopifycloud/polaris-2.js"></script>\`), then Molaris: \`<script src="${CDN}" crossorigin="anonymous"></script>\`, or \`npm install ${pkg.name}\` and \`import '${pkg.name}';\` (every m-* element is defined on import).`,
      'Molaris fills gaps; it does not replace Polaris. Use s-* wherever Polaris already does what you need, and the m-* twin only for what it adds.',
      'Every m-* element takes the same props, slots and events as its s-* twin. Attributes work in camelCase, as Polaris writes them, or kebab-case.',
      `React: no wrapper components. Use the elements in JSX and add \`"types": ["${pkg.name}/jsx"]\` to tsconfig.json for typed attributes.`,
      `Exact attributes, properties, events, methods and slots of every element: ${SITE}custom-elements.json or the ${SITE}api/ pages below.`,
    ],
    sections: [
      {
        title: 'Docs',
        links: pages.map((p) => ({
          title: p.title,
          href: `${SITE}${p.mdName}`,
          note: p.description,
        })),
      },
      {
        title: 'Element reference',
        links: elements.map((d) => ({
          title: `<${d.tagName}>`,
          href: `${SITE}api/${d.tagName}.md`,
          note: (d.description || d.summary || '').split('\n')[0],
        })),
      },
      {
        title: 'Optional',
        links: [
          { title: 'All docs in one file', href: `${SITE}llms-full.txt` },
          {
            title: 'AGENTS.md',
            href: `${SITE}AGENTS.md`,
            note: 'project rules for coding agents, to save in a repo',
          },
          {
            title: 'Custom Elements Manifest',
            href: `${SITE}custom-elements.json`,
            note: 'machine-readable API of every element',
          },
          {
            title: 'Playground',
            href: `${SITE}playground/`,
            note: 'interactive, needs JavaScript',
          },
          {
            title: 'Source on GitHub',
            href: pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, ''),
          },
          { title: 'npm package', href: `https://www.npmjs.com/package/${pkg.name}` },
        ],
      },
    ],
  }),
);

writeFileSync(
  resolve(dist, 'llms-full.txt'),
  `# Molaris ${pkg.version}: full documentation\n\nEvery page of ${SITE} in one file. Index: ${SITE}llms.txt\n\n${pages
    .map((p) => `---\n\nSource: ${SITE}${p.name}\n\n${p.md}`)
    .join('\n')}`,
);

const urls = ['', ...order, 'playground/'];
writeFileSync(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`,
);

console.log(
  `[build-llms] ${pages.length} Markdown pages, llms.txt, llms-full.txt, AGENTS.md, sitemap.xml → docs-dist`,
);

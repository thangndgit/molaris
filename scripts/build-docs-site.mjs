#!/usr/bin/env node
/**
 * Generates the Molaris docs site HTML from scripts/docs/*, custom-elements.json and polaris-props.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as content from './docs/content.js';
import * as L from './docs/lib.js';
import { renderHome } from './docs/home.js';
import { renderPages } from './docs/pages.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const copyStaticOnly = process.argv.includes('--copy-static');
// Always generate into docs-site/ (Vite input). Never rewrite docs-dist HTML after Vite.
const outDir = resolve(root, 'docs-site');

const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const version = pkg.version;

/** After `vite build`, copy classic-script assets Vite does not emit. */
if (copyStaticOnly) {
  const dist = resolve(root, 'docs-dist');
  mkdirSync(dist, { recursive: true });
  for (const name of ['molaris-docs.css', 'molaris-docs.js']) {
    const src = resolve(root, 'docs-site', name);
    if (existsSync(src)) cpSync(src, resolve(dist, name));
  }
  const favicon = resolve(root, 'favicon.svg');
  if (existsSync(favicon)) cpSync(favicon, resolve(dist, 'favicon.svg'));
  const lib = resolve(root, 'dist/molaris.js');
  if (existsSync(lib)) {
    mkdirSync(resolve(dist, 'dist'), { recursive: true });
    cpSync(lib, resolve(dist, 'dist', 'molaris.js'));
    mkdirSync(resolve(dist, 'playground/dist'), { recursive: true });
    cpSync(lib, resolve(dist, 'playground/dist', 'molaris.js'));
  } else {
    console.warn('[build-docs-site] dist/molaris.js missing — live demos on Pages need npm run build:lib');
  }
  console.log('[build-docs-site] copied static assets → docs-dist/');
  process.exit(0);
}

const cem = JSON.parse(readFileSync(resolve(root, 'custom-elements.json'), 'utf8'));
const polarisProps = JSON.parse(
  readFileSync(resolve(root, 'reference/polaris/polaris-props.json'), 'utf8'),
);

const href = {
  home: './',
  gettingStarted: 'getting-started.html',
  concepts: 'concepts.html',
  components: 'components.html',
  changelog: 'changelog.html',
  playground: 'playground/',
};

const assetsRoot = { css: './molaris-docs.css', js: './molaris-docs.js' };

/** Local IIFE in docs-site/dist (and docs-dist/dist after --copy-static). Install snippets use C.CDN. */
const molarisRoot = './dist/molaris.js';

const C = {
  ...content,
  VERSION: version,
  CDN: `https://cdn.jsdelivr.net/npm/@matitmui/molaris@${version}/dist/molaris.js`,
  MOLARIS: molarisRoot,
  href,
  pg: (c, p) => `${href.playground}?c=${c}${p ? `&p=${p}` : ''}`,
};

const comps = L.componentData(cem, polarisProps, C.ABOUT, C.GROUPS);
L.setExamples(C.EXAMPLES);
const P = renderPages(L, C, comps);
const homeBody = renderHome(L, C, comps);

const searchIndex = [
  { title: 'Home', kind: 'Page', href: href.home },
  {
    title: 'Getting started',
    kind: 'Guide',
    href: href.gettingStarted,
    text: 'install cdn npm react theme',
  },
  ...P.gettingStarted.toc.map(([id, t]) => ({
    title: t,
    kind: 'Getting started',
    href: `${href.gettingStarted}#${id}`,
  })),
  { title: 'Concepts', kind: 'Guide', href: href.concepts },
  ...P.concepts.toc.map(([id, t]) => ({
    title: t,
    kind: 'Concepts',
    href: `${href.concepts}#${id}`,
  })),
  { title: 'Playground', kind: 'Tool', href: href.playground },
  { title: 'Changelog', kind: 'Releases', href: href.changelog },
  ...comps.map((c) => ({
    title: c.tag,
    code: true,
    kind: c.group,
    href: `${href.components}#${c.tag}`,
    text: `${c.twin || ''} ${c.about} ${c.attrs.map((a) => a.name).join(' ')}`,
  })),
];

function page(meta, current, body, assets = assetsRoot) {
  return `${L.head(meta, C, assets)}
<body class="docs-page">
${L.header(current, C)}
${body}
${L.footer(searchIndex, C, assets)}`;
}

function docsPage(current, p) {
  return L.docs({
    side: L.docsSide(current, comps, C),
    body: p.body,
    toc: p.toc,
  });
}

function ensureAssets() {
  const srcCss = resolve(root, 'docs-site/molaris-docs.css');
  const srcJs = resolve(root, 'docs-site/molaris-docs.js');
  const handoffCss = resolve(root, '.handoff/molaris-docs-port/assets/molaris-docs.css');
  const handoffJs = resolve(root, '.handoff/molaris-docs-port/assets/molaris-docs.js');
  for (const [src, fallback] of [
    [srcCss, handoffCss],
    [srcJs, handoffJs],
  ]) {
    if (!existsSync(src) && existsSync(fallback)) cpSync(fallback, src);
  }
  mkdirSync(outDir, { recursive: true });
  const cssSrc = existsSync(srcCss) ? srcCss : handoffCss;
  const jsSrc = existsSync(srcJs) ? srcJs : handoffJs;
  const cssDest = resolve(outDir, 'molaris-docs.css');
  const jsDest = resolve(outDir, 'molaris-docs.js');
  if (cssSrc !== cssDest) cpSync(cssSrc, cssDest);
  if (jsSrc !== jsDest) cpSync(jsSrc, jsDest);
}

function copyMolarisBuild() {
  const lib = resolve(root, 'dist/molaris.js');
  if (!existsSync(lib)) {
    console.warn('[build-docs-site] dist/molaris.js missing — run npm run build:lib for live demos');
    return;
  }
  const destDir = resolve(outDir, 'dist');
  mkdirSync(destDir, { recursive: true });
  cpSync(lib, resolve(destDir, 'molaris.js'));
}

/** Vite owns playground/index.html — update only shared data and lib copy for the playground bundle. */
function writePlaygroundAssets() {
  const playgroundDir = resolve(outDir, 'playground');
  mkdirSync(playgroundDir, { recursive: true });

  const playgroundSearch = searchIndex.map((item) => {
    const next =
      item.href === './' || item.href === href.home
        ? '../'
        : item.href === href.playground || item.href.startsWith('playground/')
          ? item.href.replace(/^playground\/?/, './')
          : `../${item.href.replace(/^\.\//, '')}`;
    return { ...item, href: next };
  });
  writeFileSync(resolve(playgroundDir, 'search-index.json'), `${JSON.stringify(playgroundSearch)}\n`);

  const siteNav = [
    ['getting-started', 'Docs', '../getting-started.html'],
    ['components', 'Components', '../components.html'],
    ['changelog', 'Changelog', '../changelog.html'],
    ['playground', 'Playground', './', false],
  ];
  const siteData = `// Generated by build-docs-site.mjs — do not edit by hand.
export const PLAYGROUND_SITE = {
  version: ${JSON.stringify(version)},
  repo: ${JSON.stringify(content.REPO)},
  nav: ${JSON.stringify(siteNav)},
};
`;
  writeFileSync(resolve(playgroundDir, 'site-data.js'), siteData);

  const pgDist = resolve(outDir, 'playground/dist');
  if (existsSync(resolve(root, 'dist/molaris.js'))) {
    mkdirSync(pgDist, { recursive: true });
    cpSync(resolve(root, 'dist/molaris.js'), resolve(pgDist, 'molaris.js'));
  }
}

ensureAssets();
copyMolarisBuild();

const pages = {
  'index.html': page(
    {
      title: 'Molaris: Polaris web components, plus the parts the admin needs',
      description:
        'Companion m-* web components for Shopify Polaris: the same look and behavior, plus an AI tone, indicators, loading states, anchored popovers and Index search filters.',
      live: true,
    },
    'home',
    homeBody,
  ),
  'getting-started.html': page(
    {
      title: 'Getting started · Molaris',
      description: 'Install Molaris from the CDN or npm and use m-* elements in HTML, React or a Shopify theme.',
      live: true,
    },
    'getting-started',
    docsPage('getting-started', P.gettingStarted),
  ),
  'concepts.html': page(
    {
      title: 'Concepts · Molaris',
      description: 'Parity with Polaris, field states, tones, tokens, search filters, popovers and scrollbars.',
      live: true,
    },
    'concepts',
    docsPage('concepts', P.concepts),
  ),
  'components.html': page(
    {
      title: 'Components · Molaris',
      description: 'Every Molaris element with a live example, attributes, events and slots.',
      live: true,
    },
    'components',
    docsPage('components', P.components),
  ),
  'changelog.html': page(
    {
      title: 'Changelog · Molaris',
      description: 'Release notes for @matitmui/molaris.',
      live: false,
    },
    'changelog',
    docsPage('changelog', P.changelog),
  ),
};

for (const [name, html] of Object.entries(pages)) {
  writeFileSync(resolve(outDir, name), html);
}

writePlaygroundAssets();

console.log(
  `[build-docs-site] wrote ${Object.keys(pages).length} pages → ${outDir} (playground assets only; ${comps.length} components)`,
);
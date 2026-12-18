// Shared helpers: escaping, highlighting, the page shell and component data from the manifest.
/** @typedef {{ css: string, js: string }} DocsAssets */

export const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Code blocks carry plain, escaped code and their language in data-lang. molaris-docs.js highlights them in
// the browser, so the templates stay small (a theme template must stay under 256 KB).
export const hl = (src) => esc(src);

/** A dark code block, with an optional file / language label. */
export const code = (src, lang = 'html', label = '') =>
  `<div class="code">${label ? `<div class="code-head">${esc(label)}</div>` : ''}<pre><code data-lang="${lang}">${hl(src)}</code></pre></div>`;

/** Tabs of code blocks: [[label, src, lang], …]. */
let tabSeq = 0;
export const tabs = (items) => {
  const id = `t${++tabSeq}`;
  return `<div class="tabs"><div class="tablist" role="tablist">${items
    .map(
      ([label], i) =>
        `<button type="button" role="tab" id="${id}-${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${esc(label)}</button>`,
    )
    .join('')}</div>${items
    .map(
      ([, src, lang], i) =>
        `<div role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-${i}"${i ? ' hidden' : ''}>${code(src, lang)}</div>`,
    )
    .join('')}</div>`;
};

const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  github:
    '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8.5v.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
  token: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M8.5 10.5h7"/>',
  check: '<path d="M4 12.5 9 17.5 20 6.5"/>',
  sparkle:
    '<path d="M12 3.5 13.8 9a2 2 0 0 0 1.2 1.2l5.5 1.8-5.5 1.8a2 2 0 0 0-1.2 1.2L12 20.5 10.2 15A2 2 0 0 0 9 13.8L3.5 12 9 10.2A2 2 0 0 0 10.2 9Z"/>',
  external: '<path d="M7 17 17 7M9 7h8v8"/>',
};
const extLink = (label) =>
  `${label}<span class="ext" aria-hidden="true">${icon('external', 12)}</span><span class="sr-only"> (opens in a new tab)</span>`;
export const icon = (name, size = 18) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

const examples = {};
/** Live examples for Concepts (set before renderPages). */
export const EX = examples;
export function setExamples(ex) {
  Object.assign(examples, ex);
}

// ---- components from the manifest ---------------------------------------------------------------------------
export function componentData(cem, polarisProps, ABOUT, GROUPS) {
  // Twins whose tone is Polaris' own list: no magic tone to mention.
  const PLAIN_TONE = new Set(['text', 'link']);
  // Same name as a Polaris element but not its twin: s-choice only works inside s-choice-list, m-choice alone.
  const NOT_TWIN = new Set(['choice']);
  const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const list = [];
  for (const mod of cem.modules)
    for (const d of mod.declarations || []) {
      if (!d.tagName) continue;
      const key = d.tagName.slice(2);
      const twin = polarisProps[`s-${key}`] && !NOT_TWIN.has(key) ? `s-${key}` : null;
      const pprops = twin ? polarisProps[twin] : {};
      const plower = new Map(Object.keys(pprops).map((k) => [k.toLowerCase(), k]));
      const attrs = (d.attributes || []).map((a) => {
        // Polaris form fields take `value` through a property the props dump doesn't list (defaultValue on
        // inputs, value on s-select), so `value` is shared whenever there is a twin.
        const pk =
          plower.get(camel(a.name).toLowerCase()) ??
          (a.name === 'value' && twin ? 'value' : undefined);
        const color = /^Sets host CSS custom property/.test(a.description || '');
        let origin = pk ? 'shared' : 'molaris';
        let note = color
          ? a.description.replace('Sets host CSS custom property', 'Sets').replace(/\.$/, '')
          : (a.description || '').replace(/\s*Accepts: [^]*$/, '');
        if (pk && a.name === 'tone' && !PLAIN_TONE.has(key) && !/magic/.test(pprops[pk]))
          note = note || '<code>magic</code> is a Molaris value';
        return {
          name: a.name,
          type: a.type?.text || '',
          def: a.default,
          origin,
          color,
          note,
          cemDesc: a.description || '',
        };
      });
      const adds = attrs.filter((a) => a.origin === 'molaris' && !a.color).map((a) => a.name);
      if (
        attrs.some(
          (a) =>
            a.name === 'tone' &&
            a.origin === 'shared' &&
            a.note.includes('magic') &&
            !PLAIN_TONE.has(key),
        )
      )
        adds.unshift('magic tone');
      // An element in no group is held back from the release (HELD_BACK in content.js): no page, no entry.
      const group = GROUPS.find(([, keys]) => keys.includes(key))?.[0];
      if (!group) continue;
      list.push({
        tag: d.tagName,
        key,
        twin,
        desc: d.description || '',
        about: ABOUT[key] || d.description,
        group,
        attrs,
        adds,
        events: (d.events || []).map((e) => ({ name: e.name, desc: e.description || '' })),
        slots: (d.slots || []).map((s) => ({
          name: s.name || '(default)',
          desc: s.description || '',
        })),
      });
    }
  const order = GROUPS.flatMap(([, keys]) => keys);
  return list.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}

// ---- AGENTS.md ---------------------------------------------------------------------------------------------------
// The project rules readers drop into their repo for coding agents. One text for the Use with AI page and the
// AGENTS.md file the docs site publishes (build-llms.mjs). Short on purpose: agents read it in every
// conversation, and it links to the docs for the details.
export function agentRules({ VERSION, CDN, POLARIS, SITE }) {
  return `# Molaris

This project uses Molaris (@matitmui/molaris ${VERSION}): m-* web components that run next to Shopify Polaris web components (s-*).
Docs for agents: ${SITE}llms.txt. All docs in one file: ${SITE}llms-full.txt. API: ${SITE}custom-elements.json

## Rules
- Load Polaris before Molaris: \`<script src="${POLARIS}"></script>\`, then \`<script src="${CDN}" crossorigin="anonymous"></script>\`, or \`import '@matitmui/molaris';\` once in the app entry.
- Use the Polaris s-* element when it does what you need. Switch to its m-* twin only for what Molaris adds: tone="magic", indicator, loading, suggested, filter chips in m-search-field, m-popover, m-select-trigger.
- For what Polaris lacks, use the Molaris-only elements: m-card (a card with header actions, footer buttons, media or a close button), m-collapsible, m-tabs with m-tab and m-tab-panel, m-sortable-list with m-sortable-item, m-choice (a radio on its own, or an item of m-choice-list), m-clickable-chip-group and m-tone-context.
- A Molaris twin takes the same attributes, slots and events as its s-* element. Never invent attributes: check ${SITE}api/<tag>.md or custom-elements.json.
- Values AI wrote: set tone="magic" and add indicator. When the user should accept or dismiss a value, set suggested, or call el.suggest(value) to keep the old value for dismiss.
- Handle suggestionaccept and suggestiondismiss. They don't fire input or change. Editing a suggested value accepts it.
- loading makes an element inert while work runs. Remove it when the work ends, also when it fails.
- React: use the elements in JSX with no wrappers, read values from event.currentTarget.value, and add "types": ["@matitmui/molaris/jsx"] to tsconfig.json.
- React 17/18 and 19: onChange={fn} and Molaris events (onRemove, onAfterHide…) work in JSX with no ref; arrays and booleans can be passed as props (values={[...]}, disabled={false}).
- Labels follow Polaris' translations (globalThis.polaris). Override them with MolarisConfig.translations, not by setting aria-label inside the element.
- Await Molaris.ready before measuring elements.
- Don't subclass, restyle or patch Polaris or Molaris internals. Use attributes and slots.
- Pin the Molaris version in production URLs.
`;
}

// ---- page shell -----------------------------------------------------------------------------------------------
function mainNav(C) {
  const h = C.href;
  return [
    ['getting-started', 'Docs', h.gettingStarted],
    ['components', 'Components', h.components],
    ['patterns', 'Patterns', h.patterns],
    ['changelog', 'Changelog', h.changelog],
  ];
}

function playgroundNavItem(C) {
  const h = C.href;
  return ['playground', 'Playground', h.playground, true];
}

export function head({ title, description, live }, C, assets) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <script>document.documentElement.classList.add('js');try{var mt=JSON.parse(localStorage.getItem('molaris-playground:v5')||'null');document.documentElement.dataset.mpgTheme=mt&&mt.theme==='dark'?'dark':'light'}catch(e){}</script>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta name="theme-color" content="#ffffff">
  <!-- Faster page changes: links the reader is about to open (hover ~200ms or press) are prerendered. -->
  <script type="speculationrules">{"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"selector_matches":"[target=_blank], [download], [href^='#']"}}]},"eagerness":"moderate"}]}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap">
  <link rel="icon" type="image/svg+xml" href="${assets.favicon ?? './molaris-favicon.svg'}">
  <link rel="stylesheet" href="${assets.css}">${(assets.extraCss || [])
    .map((href) => `\n  <link rel="stylesheet" href="${href}">`)
    .join('')}${
    live
      ? `
  <script src="${C.POLARIS}"></script>
  <script src="${C.MOLARIS}" crossorigin="anonymous"></script>`
      : ''
  }
</head>`;
}

export function header(current, C) {
  const NAV = [
    ...mainNav(C),
    ...(current === 'playground'
      ? [['playground', 'Playground', C.href.playground]]
      : [playgroundNavItem(C)]),
  ];
  const h = C.href;
  return `<header class="hd">
  <div class="wrap hd-in">
    <a class="logo" href="${h.home}"><span class="logo-mark" aria-hidden="true"></span>Molaris</a>
    <a class="ver" href="${h.changelog}" title="Changelog">v${C.VERSION}</a>
    <nav class="nav" aria-label="Main">${NAV.map(([id, label, href, external]) => {
      if (id === current)
        return `
      <a href="${href}" aria-current="page">${label}</a>`;
      return external
        ? `
      <a href="${href}" target="_blank" rel="noopener">${extLink(label)}</a>`
        : `
      <a href="${href}">${label}</a>`;
    }).join('')}
    </nav>
    <div class="hd-end">
      <button type="button" class="search-btn" aria-label="Search the docs">${icon('search', 16)}<span>Search docs</span><kbd>⌘K</kbd></button>
      <button type="button" class="icon-btn theme-btn" aria-label="Dark mode" aria-pressed="false" data-theme-toggle><span class="theme-moon">${icon('moon', 18)}</span><span class="theme-sun">${icon('sun', 18)}</span></button>
      <a class="icon-btn" href="${C.REPO}" aria-label="GitHub">${icon('github', 19)}</a>
      <button type="button" class="icon-btn menu-btn" aria-label="Menu" aria-expanded="false">${icon('menu', 20)}</button>
    </div>
  </div>
</header>`;
}

export function footer(searchIndex, C, assets) {
  const h = C.href;
  const tags = searchIndex.filter((item) => item.code).map((item) => item.title);
  const track = (reverse) =>
    `<div class="ft-track${reverse ? ' ft-track-rev' : ''}"><div>${[...tags, ...tags].map((tag) => `<span>&lt;${tag}&gt;</span>`).join('')}</div></div>`;
  return `<footer class="ft" data-spotlight>
  <div class="ft-marquee" aria-hidden="true">${track(false)}${track(true)}</div>
  <div class="wrap">
    <div class="ft-in">
      <div class="ft-brand">
        <a class="logo" href="${h.home}"><span class="logo-mark" aria-hidden="true"></span>Molaris</a>
        <p>Companion web components for Shopify Polaris. Same look and behavior, plus the parts the admin uses.</p>
        <span class="install"><b>$</b> npm i @matitmui/molaris <button type="button" data-copy="npm i @matitmui/molaris">Copy</button></span>
      </div>
      <div><h4>Docs</h4><ul>
        <li><a href="${h.gettingStarted}">Getting started</a></li>
        <li><a href="${h.ai}">Use with AI</a></li>
        <li><a href="${h.concepts}">Concepts</a></li>
        <li><a href="${h.components}">Components</a></li>
        <li><a href="${h.patterns}">Patterns</a></li>
      </ul></div>
      <div><h4>Tools</h4><ul>
        <li><a href="${h.playground}">Playground</a></li>
        <li><a href="https://www.npmjs.com/package/@matitmui/molaris">npm</a></li>
        <li><a href="${C.REPO}/blob/main/custom-elements.json">Custom Elements Manifest</a></li>
      </ul></div>
      <div><h4>Project</h4><ul>
        <li><a href="${C.REPO}">GitHub</a></li>
        <li><a href="${h.changelog}">Changelog</a></li>
        <li><a href="${C.REPO}/issues">Report an issue</a></li>
      </ul></div>
    </div>
    <div class="ft-legal"><span>v${C.VERSION} · MIT</span><p>Molaris is not made by Shopify. Polaris and <code>polaris-2.js</code> belong to Shopify; load them from Shopify's CDN and follow Shopify's terms.</p></div>
  </div>
  <div class="ft-word" aria-hidden="true">Molaris</div>
</footer>
<dialog class="sd" aria-label="Search">
  <div class="sd-input">${icon('search', 18)}<input type="search" placeholder="Search components and docs" aria-label="Search"><kbd>Esc</kbd></div>
  <ul class="sd-list" role="listbox"></ul>
</dialog>
<script type="application/json" id="search-index">${JSON.stringify(searchIndex).replace(/</g, '\\u003c')}</script>
<script src="${assets.js}" defer></script>${(assets.extraJs || [])
    .map((href) => `\n<script src="${href}" defer></script>`)
    .join('')}
</body>
</html>
`;
}

/** Section heading with an anchor link. */
export const h2 = (id, text) =>
  `<h2 id="${id}">${text}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h2>`;
export const h3 = (id, text) =>
  `<h3 id="${id}">${text}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h3>`;

/** Docs layout: sidebar, article, and an optional table of contents. */
// Reading order: Getting started, Concepts, Components, each component group, Patterns, then the Playground.
function readingOrder(C) {
  const groups = C.GROUPS.map(([name, keys]) => {
    const tags = keys.map((key) => `m-${key}`);
    const list =
      tags.length > 2
        ? `${tags.slice(0, 2).join(', ')} and ${tags.length - 2} more`
        : tags.join(' and ');
    return [`group:${groupSlug(name)}`, name, C.href.group(groupSlug(name)), list];
  });
  const order = [
    [
      'getting-started',
      'Getting started',
      C.href.gettingStarted,
      'Install Molaris and use your first element.',
    ],
    ['ai', 'Use with AI', C.href.ai, 'Give ChatGPT, Claude or your coding agent the Molaris docs.'],
    [
      'concepts',
      'Concepts',
      C.href.concepts,
      'Parity, field states, suggestions, tones and tokens.',
    ],
    [
      'components',
      'Components',
      C.href.components,
      'Every element with live examples and its API.',
    ],
    ...groups,
    ['patterns', 'Patterns', C.href.patterns, 'Whole screens built from Molaris and Polaris.'],
    [
      'playground',
      'Playground',
      C.href.playground,
      'Compare every prop with Polaris, side by side.',
    ],
  ];
  return order;
}

// The page `step` places from `current` in reading order; null past either end or outside the order.
function pageAt(current, C, step) {
  const order = readingOrder(C);
  const at = order.findIndex(([id]) => id === current);
  const page = at < 0 ? null : order[at + step];
  return page ? { title: page[1], href: page[2], text: page[3] } : null;
}
export const nextPage = (current, C) => pageAt(current, C, 1);
export const prevPage = (current, C) => pageAt(current, C, -1);

export function docs({ side, body, toc, next, prev }) {
  const link = (page, kind, kicker) =>
    page
      ? `<a class="page-nav-${kind}" href="${page.href}"><span class="page-nav-kicker">${kicker}</span><span class="page-nav-title">${kind === 'prev' ? `<span class="page-nav-arrow">${icon('arrow', 18)}</span>` : ''}${page.title}${kind === 'next' ? `<span class="page-nav-arrow">${icon('arrow', 18)}</span>` : ''}</span></a>`
      : '';
  const nextLink =
    next || prev
      ? `
<nav class="page-nav" aria-label="Previous and next pages">${link(prev, 'prev', 'Previous')}${link(next, 'next', 'Next')}</nav>`
      : '';
  return `<div class="wrap docs${toc ? '' : ' docs-nosub'}">
  <aside class="side" aria-label="Docs">${side}</aside>
  <article class="article">${body}${nextLink}</article>${
    toc
      ? `
  <nav class="toc" aria-label="On this page"><h4>On this page</h4>${toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>`
      : ''
  }
</div>`;
}

// The lines between "#region <id>" and "#endregion", without their shared indent.
export function region(text, id) {
  const lines = text.split('\n');
  const start = lines.findIndex((line) =>
    new RegExp(`^\\s*(//|/\\*) #region ${id}( \\*/)?\\s*$`).test(line),
  );
  const end = lines.findIndex((line, i) => i > start && /^\s*(\/\/|\/\*) #endregion/.test(line));
  if (start < 0 || end < 0) throw new Error(`#region ${id} is missing`);
  const body = lines.slice(start + 1, end);
  const indent = Math.min(
    ...body.filter((line) => line.trim()).map((line) => line.match(/^ */)[0].length),
  );
  return body
    .map((line) => line.slice(indent))
    .join('\n')
    .trim();
}
/** A group's page slug: "Text inputs" → "text-inputs". */
export function groupSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
/** Where a component's docs live: its group's page, at the component's anchor. */
export function compHref(C, tag) {
  const key = tag.replace(/^m-/, '');
  const group = C.GROUPS.find(([, keys]) => keys.includes(key));
  return group ? `${C.href.group(groupSlug(group[0]))}#${tag}` : `${C.href.components}#${tag}`;
}

// current is a page id; a group page is "group:<slug>".
export function docsSide(current, comps, C) {
  const h = C.href;
  const link = (href, label, id, cls = '') =>
    `<a${cls ? ` class="${cls}"` : ''} href="${href}"${id === current ? ' aria-current="page"' : ''}>${label}</a>`;
  const names = {
    'url-field': 'URL field',
    'tone-context': 'Tone context',
    choice: 'Choice item',
    tab: 'Tab item',
  };
  const label = (c) =>
    names[c.key] || c.key.charAt(0).toUpperCase() + c.key.slice(1).replace(/-/g, ' ');
  const groups = [...new Set(comps.map((c) => c.group))];
  const playground =
    current === 'playground'
      ? link(h.playground, 'Playground', 'playground', 'side-component')
      : `<a class="side-component" href="${h.playground}" target="_blank" rel="noopener">${extLink('Playground')}</a>`;
  const chevron =
    '<svg class="side-chevron" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const count = (n) => `<span class="side-count">${n}</span>`;
  // Sections fold: the one holding the current page opens, the others show one line. molaris-docs.js remembers
  // what the reader opens or closes, and opens the group of the component in view.
  const guidePages = ['getting-started', 'ai', 'concepts', 'changelog', 'playground'];
  const sectionFor = guidePages.includes(current)
    ? 'guide'
    : String(current).startsWith('group:')
      ? 'components'
      : current;
  const section = (id, title, n, body) => {
    const here = sectionFor === id;
    return `<details class="side-sec" data-sec="${id}"${here ? ' data-current open' : ''}><summary>${title}${count(n)}${chevron}</summary><div class="side-sec-body">${body}</div></details>`;
  };
  const guide = section(
    'guide',
    '<span class="side-sec-title">Guide</span>',
    5,
    // A list hanging from a guide line, as Patterns and the component groups, so the pages sit under the title.
    `<div class="side-list">${link(h.gettingStarted, 'Getting started', 'getting-started', 'side-component')}${link(h.ai, 'Use with AI', 'ai', 'side-component')}${link(h.concepts, 'Concepts', 'concepts', 'side-component')}${link(h.changelog, 'Changelog', 'changelog', 'side-component')}${playground}</div>`,
  );
  const components = section(
    'components',
    `<a class="side-sec-title" href="${h.components}"${current === 'components' ? ' aria-current="page"' : ''}>Components</a>`,
    comps.length,
    groups
      .map((group) => {
        const items = comps.filter((c) => c.group === group);
        const slug = groupSlug(group);
        const here = current === `group:${slug}`;
        return `<details class="side-group"${here ? ' open' : ''}><summary><a class="side-group-title" href="${h.group(slug)}"${here ? ' aria-current="page"' : ''}>${esc(group)}</a>${count(items.length)}${chevron}</summary><div class="side-list">${items.map((c) => `<a class="side-component" href="${compHref(C, c.tag)}" title="&lt;${c.tag}&gt;">${esc(label(c))}</a>`).join('')}</div></details>`;
      })
      .join(''),
  );
  // Patterns folds like Components: its title opens the page, its list jumps to each pattern.
  const patternList = C.PATTERNS || [];
  const patterns = section(
    'patterns',
    `<a class="side-sec-title" href="${h.patterns}"${current === 'patterns' ? ' aria-current="page"' : ''}>Patterns</a>`,
    patternList.length,
    `<div class="side-list">${patternList.map((pt) => `<a class="side-component" href="${h.patterns}#${pt.id}">${esc(pt.name)}</a>`).join('')}</div>`,
  );
  // Guide and Patterns open or close as the reader last left them (molaris-docs.js saves it), restored here
  // before the first paint so the sidebar doesn't shift when molaris-docs.js (deferred) runs. On phones the
  // sidebar is one row of the current section, so every group in it opens and nothing is restored.
  const restore = `<script>(function(){if(matchMedia('(max-width: 860px)').matches){document.querySelectorAll('.side-sec[data-current] .side-group').forEach(function(g){g.open=true});return}try{var s=JSON.parse(localStorage.getItem('molaris-docs:sec')||'{}');['guide','patterns'].forEach(function(k){var d=document.querySelector('.side-sec[data-sec="'+k+'"]');if(d&&typeof s[k]==='boolean')d.open=s[k]})}catch(e){}})()</script>`;
  return `<nav aria-label="Documentation">${guide}${components}${patterns}</nav>${restore}`;
}

export function footerTail(searchIndex) {
  const footInner = `<dialog class="sd" aria-label="Search">
  <div class="sd-input">${icon('search', 18)}<input type="search" placeholder="Search components and docs" aria-label="Search"><kbd>Esc</kbd></div>
  <ul class="sd-list" role="listbox"></ul>
</dialog>
<script type="application/json" id="search-index">${JSON.stringify(searchIndex).replace(/</g, '\\u003c')}</script>`;
  return footInner;
}

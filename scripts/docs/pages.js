import * as A from './attributes.js';

// sources.docsJs: the docs script (docs-site/molaris-docs.js); live demos that need a script show its regions.
export function renderPages(L, C, comps, sources = {}) {
  // Docs pages. Receives (L, C, comps) and returns { gettingStarted, concepts, components, changelog }, each { toc, body }.
  const { esc, code, tabs, icon, h2, h3 } = L;
  const indexFiltersJs = sources.docsJs ? L.region(sources.docsJs, 'index-filters') : '';
  const selectTriggerJs = sources.docsJs ? L.region(sources.docsJs, 'select-trigger') : '';
  const callout = (html, kind = '') =>
    `<div class="callout${kind ? ` callout-${kind}` : ''}"><span class="callout-icon">${icon(kind === 'molaris' ? 'sparkle' : 'info', 18)}</span><p>${html}</p></div>`;
  const demo = (src) =>
    `<div class="demo"><div class="demo-stage center">${src}</div>${code(src, 'html')}</div>`;
  // prose: every column holds sentences, so the columns share the width evenly and code wraps.
  const table = (head, rows, { prose = false } = {}) =>
    `<div class="table-wrap"><table${prose ? ' class="table-prose"' : ''}><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i === r.length - 1 ? ' class="desc"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  // ---- getting started ------------------------------------------------------------------------------------------
  const gettingStarted = {
    toc: [
      ['install', 'Install'],
      ['use', 'Use the elements'],
      ['react', 'React'],
      ['theme', 'Shopify theme'],
      ['config', 'Configuration'],
      ['support', 'Browser support'],
    ],
    body: `<header><h1>Getting started</h1><p class="lede">Molaris runs next to Polaris web components. Load Polaris first, then Molaris, then use <code>m-*</code> elements where you need what Polaris doesn't have.</p></header>
${callout(`Molaris fills gaps; it doesn't replace Polaris. Use <code>s-*</code> wherever Polaris already does what you need. See <a href="${C.href.concepts}#when">When to use Molaris</a>.`)}
${h2('install', 'Install')}
<ol class="steps">
  <li><h3>Load Polaris</h3><p>Molaris uses Polaris for icons, buttons and options, and doesn't bundle it.</p>${code(`<script src="${C.POLARIS}"></script>`, 'html')}</li>
  <li><h3>Add Molaris</h3><p>From the CDN, or from npm in an app with a bundler. Pin a version in production.</p>${tabs(
    [
      ['CDN', `<script src="${C.CDN}"\n  crossorigin="anonymous"></script>`, 'html'],
      ['npm', 'npm install @matitmui/molaris', 'js'],
      [
        'ESM import',
        "import '@matitmui/molaris';\n// Every m-* element is defined on import.",
        'js',
      ],
    ],
  )}<p>For subresource integrity hashes, see <a href="${C.REPO}/blob/main/docs/SRI.md">SRI.md</a>.</p></li>
  <li><h3>Use an element</h3><p>Without Molaris attributes it renders exactly like its Polaris twin.</p>${demo('<m-text-field label="Product title" value="Linen overshirt" tone="magic" indicator></m-text-field>')}</li>
</ol>
${h2('use', 'Use the elements')}
<p>Every Molaris twin takes the same props, slots and events as its <code>s-*</code> element. Molaris additions are attributes you add when you need them:</p>
${table(
  ['Attribute', 'On', 'What it does'],
  [
    [
      '<code>tone="magic"</code>',
      'Fields, checkbox, choice, banner, badge, chip, progress',
      'The AI tone, for values or messages AI wrote.',
    ],
    [
      '<code>suggested</code>',
      'Fields, selects',
      'Marks a value the user has not taken yet, such as an AI fill, with buttons to accept or dismiss it. See <a href="' +
        C.href.concepts +
        '#suggestions">Suggestions</a>.',
    ],
    [
      '<code>indicator</code>',
      'Fields',
      'A small badge that marks the field as changed. Set its text with <code>indicator-label</code>.',
    ],
    [
      '<code>loading</code>',
      'Fields, checkbox, choice, badge, chip',
      'Makes the element inert and dimmed, with a sheen, while work happens.',
    ],
    [
      '<code>slot="chips"</code>',
      '<code>m-search-field</code>',
      'Applied filters inside the search field.',
    ],
    [
      '<code>variant="list"</code>',
      '<code>m-choice-list</code>',
      'A filter menu with arrow-key navigation.',
    ],
  ],
)}
<p>Attributes work in camelCase (<code>labelAccessibilityVisibility</code>), as Polaris writes them, or kebab-case.</p>
${h2('react', 'React')}
<p>No wrapper components. Use the elements in JSX and add the types so editors autocomplete Molaris attributes:</p>
${code('{\n  "compilerOptions": { "types": ["@matitmui/molaris/jsx"] }\n}', 'js', 'tsconfig.json / jsconfig.json')}
${code(`import '@matitmui/molaris';\n\nexport function ColorField({ color, onChange }) {\n  return (\n    <m-select label="Color" tone="magic" indicator value={color}\n      onChange={(event) => onChange(event.currentTarget.value)}>\n      <s-option value="sand">Sand</s-option>\n      <s-option value="olive">Olive</s-option>\n    </m-select>\n  );\n}`, 'jsx', 'ColorField.jsx')}
<p>Props and events work as on Polaris elements, with no <code>ref</code>, in React 17 and 18 too: <code>onChange</code> and Molaris events such as <code>onRemove</code> or <code>onAfterHide</code> are called from the element, and props it has are set as properties, so <code>values={['sand']}</code>, numbers and <code>disabled={false}</code> keep their type. <code>onInput</code>, <code>onClick</code> and the other events React handles itself stay with React. React 19 does all of this on its own.</p>
${h2('theme', 'Shopify theme')}
<p>Add both scripts to your layout, then use the elements in any section or block.</p>
${code(`<script src="${C.POLARIS}"></script>\n<script src="${C.CDN}" defer></script>`, 'html', 'layout/theme.liquid')}
<p>To serve Molaris from your theme instead, see <a href="${C.REPO}/blob/main/docs/THEME_INTEGRATION.md">THEME_INTEGRATION.md</a>.</p>
${h2('config', 'Configuration')}
<p>Set <code>MolarisConfig</code> before Molaris loads to change how it starts:</p>
${code("globalThis.MolarisConfig = {\n  autoDefine: false, // define elements yourself with Molaris.define()\n  prefix: 'm',       // the tag prefix\n  currencyCode: 'VND', // default currency for m-money-field\n  locale: 'vi-VN',     // dates, times and currency symbols (default: Polaris' locale, then the browser's)\n  translations: {      // labels; unset keys use Polaris' translations, then English\n    actions: { clear: 'Xóa', dismiss: 'Bỏ qua' },\n    molaris: { searchField: { appliedFilters: 'Bộ lọc đã chọn' } },\n  },\n};", 'js')}
<p>Labels follow the admin's language next to <code>s-*</code> elements: Molaris reads Polaris' config (<code>globalThis.polaris</code>, which App Bridge fills in the admin) and uses Polaris' keys where Polaris has the same label, such as <code>actions.clear</code>, <code>actions.dismiss</code>, <code>actions.removeChip</code>, <code>passwordField.showPassword</code>, <code>passwordField.hidePassword</code>, <code>actions.acceptSuggestion</code> and <code>actions.dismissSuggestion</code> (<code>{label}</code> is the field's label). Labels only Molaris has use <code>molaris.*</code> keys: <code>molaris.searchField.appliedFilters</code>, <code>molaris.colorField.open</code>, <code>molaris.colorField.openWithColor</code>, <code>molaris.colorField.picker</code>, <code>molaris.colorField.eyeDropper</code>, <code>molaris.dateField.picker</code>, <code>molaris.timeField.picker</code>, <code>molaris.timeField.earlier</code>, <code>molaris.timeField.later</code>, <code>molaris.timeField.times</code>, <code>molaris.rangeField.minimum</code>, <code>molaris.rangeField.maximum</code>, <code>molaris.rangeField.value</code>, <code>molaris.sortableList.move</code>, <code>molaris.sortableList.locked</code>, <code>molaris.suggestion.accept</code>, <code>molaris.suggestion.dismiss</code> and <code>molaris.choice.valueMissing</code>. Labels are read when an element renders, so set the config before the elements appear.</p>
${table(
  ['Member', 'Description'],
  [
    ['<code>Molaris.version</code>', 'The package version.'],
    [
      '<code>Molaris.ready</code>',
      'A promise that resolves once Polaris parts, such as <code>s-icon</code>, are available. Await it before measuring elements.',
    ],
    [
      '<code>Molaris.define(prefix?)</code>',
      'Registers the elements, with the prefix <code>m</code> by default.',
    ],
    [
      '<code>Molaris.registerTone(name, spec)</code>',
      `Adds or replaces a tone for every Molaris element. See <a href="${C.href.concepts}#tones">Tones</a>.`,
    ],
    ['<code>Molaris.tones</code>', 'The registered tone names.'],
  ],
)}
${h2('support', 'Browser support')}
<p>Current versions of Chrome, Edge, Safari and Firefox. Molaris needs custom elements and Shadow DOM, and uses constructable stylesheets where available, with a style-tag fallback. It's tested mainly in Chromium.</p>
`,
  };

  // ---- use with AI ----------------------------------------------------------------------------------------------
  // How readers hand Molaris to ChatGPT, Claude or a coding agent: a link, project rules (AGENTS.md), an MCP
  // server, prompts that work, and the mistakes to catch. The files it names are built by build-llms.mjs.
  const ai = (() => {
    const SITE = C.SITE;
    const rules = L.agentRules({ VERSION: C.VERSION, CDN: C.CDN, POLARIS: C.POLARIS, SITE });
    const copyButton = (text, label = 'Copy') =>
      `<button type="button" class="ai-copy" data-copy="${esc(text)}">${label}</button>`;
    const chat = (prompt) => ({
      chatgpt: `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
      claude: `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
    });
    // A picker: tabs on top, the picked panel below. Every panel is in the HTML, so the Markdown version lists them
    // all (with the hidden title); molaris-docs.js switches them.
    const pickTab = (id, i, inner) =>
      `<button type="button" role="tab" class="ai-tab" id="${id}-tab-${i}" aria-controls="${id}-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${inner}</button>`;
    const pickPanel = (id, i, cls, inner) =>
      `<div class="${cls}" role="tabpanel" id="${id}-${i}" aria-labelledby="${id}-tab-${i}"${i === 0 ? '' : ' hidden'}>${inner}</div>`;
    // Quick start: three ways to choose from, each for a kind of tool.
    const WAYS = [
      {
        icon: 'chat',
        title: 'Paste a link',
        tab: 'Paste a link',
        meta: 'Any chat · 10 sec',
        text: 'For a question in ChatGPT, Claude or any chat: paste the link with your question. The file holds every docs page; the <a href="#docs">other files</a> are smaller.',
        value: `${SITE}llms-full.txt`,
        copy: `${SITE}llms-full.txt`,
        label: 'Copy link',
      },
      {
        icon: 'file',
        title: 'Add project rules',
        tab: 'Add rules',
        meta: 'Coding agents · 1 min',
        text: 'For a coding agent in your repo: save <a href="#rules">the rules</a> as <code>AGENTS.md</code> at the root of the project. The agent reads them in every conversation.',
        value: 'AGENTS.md · 10 rules',
        copy: rules,
        label: 'Copy rules',
      },
      {
        icon: 'plug',
        title: 'Connect an MCP server',
        tab: 'Connect MCP',
        meta: 'MCP clients · 2 min',
        text: 'For agents that look things up while they code: add the URL to your tool as an <a href="#mcp">MCP server</a>.',
        value: C.MCP_URL,
        copy: C.MCP_URL,
        label: 'Copy URL',
      },
    ];
    const WAY_ICONS = {
      chat: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h7A2.5 2.5 0 0 1 16 5.5v5a2.5 2.5 0 0 1-2.5 2.5H9l-3.5 3v-3A2.5 2.5 0 0 1 4 10.5z"/>',
      file: '<path d="M6 2.75h5.5L15 6.25v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-12.5a1 1 0 0 1 1-1z"/><path d="M11 2.75v4h4M7.75 10.25h4.5M7.75 13.25h4.5"/>',
      plug: '<path d="M7.5 2.75v3.5M12.5 2.75v3.5M5.5 6.25h9v3a4.5 4.5 0 0 1-9 0zM10 13.75v3.5"/>',
    };
    const wayIcon = (name) =>
      `<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${WAY_ICONS[name]}</svg>`;
    const wayTab = (w, i) =>
      pickTab(
        'ai-way',
        i,
        `<span class="ai-opt-icon">${wayIcon(w.icon)}</span><span class="ai-opt-text"><b>${w.tab}</b><span class="ai-opt-meta">${w.meta}</span></span>`,
      );
    const wayPanel = (w, i) =>
      pickPanel(
        'ai-way',
        i,
        'ai-opt-panel',
        `<h3 class="ai-vh">${w.title}</h3><p>${w.text}</p><div class="ai-bar"><code>${esc(w.value)}</code>${copyButton(w.copy, w.label)}</div>`,
      );
    const PROMPTS = [
      {
        title: 'A form AI fills in',
        text: 'Fields load while AI works, then each value waits for the user to accept or dismiss it.',
        pattern: 'ai-suggestion-form',
        prompt: `Use Molaris (docs: ${SITE}llms.txt). Build a product form with title, description and vendor fields. When the user clicks "Generate", set every field to loading, then fill each one with a suggestion (tone="magic", suggested) that the user can accept or dismiss. Follow the "AI suggestion form" pattern in the docs.`,
      },
      {
        title: 'Search with filter chips',
        text: 'An Index-style search field with applied filters as chips and a filter menu.',
        pattern: 'index-table',
        prompt: `Use Molaris (docs: ${SITE}llms.txt). Build a product list search: an m-search-field with the applied filters as removable chips in its chips slot, and a filter menu (m-choice-list variant="list") in an m-popover. Use Polaris s-* elements for everything else. Follow the "Index table" pattern in the docs.`,
      },
      {
        title: 'Mark what AI changed',
        text: 'Switch the fields AI fills in an existing form to their Molaris twins, and nothing else.',
        pattern: null,
        prompt: `Use Molaris (docs: ${SITE}llms.txt). In this file, find the Polaris fields (s-text-field, s-text-area, s-select…) whose values AI fills in, and switch only those to their m-* twins with tone="magic" and indicator. Keep every other attribute, slot and event handler exactly as it is, and leave the other s-* elements alone.`,
      },
      {
        title: 'A date range picker',
        text: 'Presets, start and end fields, times and a two-month calendar in a popover.',
        pattern: 'date-range-picker',
        prompt: `Use Molaris (docs: ${SITE}llms.txt). Build a date range picker: a button that opens a popover with presets (Today, Last 7 days, Last 30 days), start and end date fields and a two-month calendar, with Apply and Cancel. Follow the "Date range picker" pattern in the docs.`,
      },
    ];
    // Prompts: pick one on the left; the right shows it as a message ready to send, with its actions underneath.
    const promptTab = (p, i) => pickTab('ai-prompt', i, `<b>${p.title}</b><span>${p.text}</span>`);
    const promptPanel = (p, i) => {
      const links = chat(p.prompt);
      const pattern = p.pattern
        ? `<a class="ai-msg-pattern" href="${C.href.patterns}#${p.pattern}">See the pattern ${icon('arrow', 14)}</a>`
        : '';
      return pickPanel(
        'ai-prompt',
        i,
        'ai-prompt-panel',
        `<h3 class="ai-vh">${p.title}</h3><div class="ai-msg"><p class="ai-msg-text">${esc(p.prompt)}</p><div class="ai-msg-bar">${copyButton(p.prompt, 'Copy prompt')}<span class="ai-msg-open">Open in <a class="ai-chat" href="${links.chatgpt}" target="_blank" rel="noopener">ChatGPT</a><a class="ai-chat" href="${links.claude}" target="_blank" rel="noopener">Claude</a></span></div></div>${pattern}`,
      );
    };
    const FIXES = [
      [
        'Loads Molaris without Polaris, or before it. Icons and buttons are missing.',
        `Load <code>polaris-2.js</code> first. Molaris uses Polaris parts and doesn't bundle them.`,
      ],
      [
        'Invents attributes, such as <code>ai</code> or <code>variant="magic"</code>.',
        `Check the element in <code>custom-elements.json</code> or its <code>api/&lt;tag&gt;.md</code>. Magic is a tone: <code>tone="magic"</code>.`,
      ],
      [
        'Switches every <code>s-*</code> to <code>m-*</code>.',
        'Keep Polaris wherever it does the job, and use the twin only for what Molaris adds.',
      ],
      [
        'Waits for <code>change</code> after the user accepts a suggestion.',
        'Listen for <code>suggestionaccept</code> and <code>suggestiondismiss</code>; they fire instead of <code>input</code> and <code>change</code>.',
      ],
      [
        'Leaves <code>loading</code> on when a request fails.',
        'Remove it in a <code>finally</code> block, so the field works again.',
      ],
      [
        'Measures an element right after the page loads.',
        'Await <code>Molaris.ready</code>, which resolves once the Polaris parts are there.',
      ],
    ];
    const cursorJson = `{\n  "mcpServers": {\n    "molaris": {\n      "url": "${C.MCP_URL}"\n    }\n  }\n}`;
    const vscodeJson = `{\n  "servers": {\n    "molaris": {\n      "type": "http",\n      "url": "${C.MCP_URL}"\n    }\n  }\n}`;
    const claudeCmd = `claude mcp add --transport http molaris ${C.MCP_URL}`;
    return {
      toc: [
        ['quick', 'Quick start'],
        ['docs', 'Give your AI the docs'],
        ['rules', 'Project rules'],
        ['mcp', 'MCP server'],
        ['prompts', 'Prompts that work'],
        ['mistakes', 'Mistakes to catch'],
        ['review', 'Review what it wrote'],
      ],
      body: `<header><h1>Use with AI</h1><p class="lede">ChatGPT, Claude and coding agents know Polaris, but not Molaris. Give them the docs, a few rules and the right prompts, and they write Molaris code that works the first time.</p></header>
<div class="ai-run" aria-label="An agent working with Molaris">
  <div class="ai-run-head"><span class="ai-run-dot"></span>Agent</div>
  <ol>
    <li><span class="ai-run-k">You</span><span>Build a product form AI can fill. Use Molaris.</span></li>
    <li><span class="ai-run-k">Read</span><span><code>llms.txt</code>: the rules and every page</span></li>
    <li><span class="ai-run-k">Read</span><span><code>api/m-text-field.md</code>: <code>tone</code>, <code>suggested</code> and the suggestion events</span></li>
    <li><span class="ai-run-k">Write</span><span><code>ProductForm.jsx</code> with <code>&lt;m-text-field tone="magic" suggested&gt;</code></span></li>
  </ol>
</div>
${h2('quick', 'Quick start')}
<p>Three ways, from one question to every conversation. Pick the one that fits your tool; you can use them together.</p>
<div class="ai-opts" data-ai-pick>
  <div class="ai-opt-list" role="tablist" aria-label="Ways to use Molaris with AI">${WAYS.map(wayTab).join('')}</div>
  ${WAYS.map(wayPanel).join('\n  ')}
</div>
${h2('docs', 'Give your AI the docs')}
<p>The docs site publishes plain-text versions of everything for AI. Paste a link into the chat, or download the file when the chat can't open links.</p>
${table(
  ['File', "What's in it", 'Use it when'],
  [
    [
      `<a href="${SITE}llms.txt"><code>llms.txt</code></a>`,
      'A summary, the rules for writing Molaris code and a link to every page.',
      'The AI can follow links, like a coding agent.',
    ],
    [
      `<a href="${SITE}llms-full.txt"><code>llms-full.txt</code></a>`,
      'Every docs page in one Markdown file.',
      'You want one paste with everything.',
    ],
    [
      '<code>&lt;page&gt;.md</code>',
      'Any page as Markdown: add <code>.md</code> to its address on the docs site, or use <b>Copy as Markdown</b> at the top of the page.',
      'The question is about one page.',
    ],
    [
      `<a href="${SITE}api/"><code>api/&lt;tag&gt;.md</code></a>`,
      'One element: attributes with values and defaults, events, methods and slots.',
      'The AI needs the exact API of an element.',
    ],
    [
      `<a href="${SITE}custom-elements.json"><code>custom-elements.json</code></a>`,
      'The Custom Elements Manifest: the same API, as JSON.',
      'A tool reads it, such as an editor or a linter.',
    ],
    [
      '<code>@matitmui/molaris/jsx</code>',
      'TypeScript types for every element in JSX.',
      'You write React: the editor and the agent see wrong attributes.',
    ],
  ],
)}
${callout(`Every docs page has <b>Copy as Markdown</b>, <b>Open in ChatGPT</b> and <b>Open in Claude</b> under its title, to ask about that page.`)}
${h2('rules', 'Project rules')}
<p>A short file in your repo that coding agents read before they write code: how to load Molaris, when to use it instead of Polaris, and how suggestions work. Save it as <code>AGENTS.md</code> at the root of your project, or add it to the one you have.</p>
<div class="ai-file">
  <div class="ai-file-head"><span>AGENTS.md</span><span class="ai-file-actions">${copyButton(rules, 'Copy')}<a href="${SITE}AGENTS.md" download>Download</a></span></div>
  <pre><code>${esc(rules)}</code></pre>
</div>
<p>Most coding agents read <code>AGENTS.md</code>. Some read their own file; put the same text there:</p>
${table(
  ['Tool', 'File'],
  [
    ['Agents that read AGENTS.md', '<code>AGENTS.md</code> at the root of the repo'],
    ['Claude Code', '<code>CLAUDE.md</code>'],
    ['GitHub Copilot', '<code>.github/copilot-instructions.md</code>'],
    ['Any other tool', 'Its rules or custom instructions'],
  ],
)}
${callout(`Keep it short. The agent reads it in every conversation; the details stay in the docs it links to.`)}
${h2('mcp', 'MCP server')}
<p>An MCP server lets an agent search the Molaris docs on its own while it works, instead of you pasting them. <a href="https://gitmcp.io/">GitMCP</a> serves this repo's <code>llms.txt</code>, docs and README as one, for free. Add it to your tool:</p>
${tabs([
  ['Cursor', cursorJson, 'js'],
  ['VS Code', vscodeJson, 'js'],
  ['Claude Code', claudeCmd, 'text'],
])}
<p>Cursor: <code>.cursor/mcp.json</code> in the project, or <code>~/.cursor/mcp.json</code> for every project. VS Code: <code>.vscode/mcp.json</code> in the project. Claude Code: run the command in a terminal, outside a session. Other tools take the same URL as a remote (HTTP) MCP server.</p>
${callout(`GitMCP is an open-source service run by its own team, not by Molaris. It reads the public repo, so it shows the docs of the latest commit.`)}
${h2('prompts', 'Prompts that work')}
<p>Each prompt names the docs and a pattern, so the AI starts from working code. Copy one, or open it in a chat and change the details.</p>
<div class="ai-prompts" data-ai-pick>
  <div class="ai-prompt-list" role="tablist" aria-label="Prompts" aria-orientation="vertical">${PROMPTS.map(promptTab).join('')}</div>
  ${PROMPTS.map(promptPanel).join('\n  ')}
</div>
${h2('mistakes', 'Mistakes to catch')}
<p>What AI gets wrong with Molaris most often, and the fix to ask for:</p>
${table(['The AI…', 'Ask it to…'], FIXES, { prose: true })}
${h2('review', 'Review what it wrote')}
<ul class="ai-checks">
  <li>${icon('check', 16)}<span>Every <code>m-*</code> attribute exists in the element's API. In React, the JSX types underline the ones that don't.</span></li>
  <li>${icon('check', 16)}<span><code>s-*</code> is used wherever Polaris does the job.</span></li>
  <li>${icon('check', 16)}<span><code>tone="magic"</code> marks only values AI wrote.</span></li>
  <li>${icon('check', 16)}<span>Suggestions handle both accept and dismiss, and <code>loading</code> always goes away.</span></li>
  <li>${icon('check', 16)}<span>It looks right next to the Polaris twin: try the props in the <a href="${C.href.playground}">Playground</a>.</span></li>
</ul>
`,
    };
  })();

  // ---- concepts -------------------------------------------------------------------------------------------------
  const concepts = {
    toc: [
      ['when', 'When to use Molaris'],
      ['parity', 'Parity with Polaris'],
      ['fields', 'Field states'],
      ['suggestions', 'Suggestions'],
      ['line-clamp', 'Line clamp'],
      ['links', 'Links and overlays'],
      ['tones', 'Tones'],
      ['tokens', 'Tokens'],
      ['filters', 'Index search filters'],
      ['popovers', 'Popovers'],
      ['cards', 'Cards'],
      ['touch', 'Touch and keyboard'],
      ['scrollbars', 'Scrollbars'],
    ],
    body: `<header><h1>Concepts</h1><p class="lede">How Molaris stays faithful to Polaris, and the shared pieces every <code>m-*</code> element is built from. For the internals, read <a href="${C.REPO}/blob/main/docs/ARCHITECTURE.md">ARCHITECTURE.md</a>.</p></header>
${h2('when', 'When to use Molaris')}
<p>Molaris is for the UI Polaris web components don't provide yet. When Polaris already does what your app needs, use the <code>s-*</code> element: Shopify maintains it and keeps it in step with the admin, so it's always the most compatible choice.</p>
${table(
  ['What you need', 'Use'],
  [
    [
      'A component Polaris has, used the way Polaris designs it',
      '<span class="tag tag-polaris">s-*</span>',
    ],
    [
      'Mark values AI wrote, or fields that changed',
      '<code>tone="magic"</code>, <code>indicator</code> on <span class="tag tag-molaris">m-*</span>',
    ],
    [
      'Fields, badges or chips that wait on work',
      '<code>loading</code> on <span class="tag tag-molaris">m-*</span>',
    ],
    [
      "Filter chips inside a search field, like the admin's Index pages",
      '<code>m-search-field</code>',
    ],
    ['A popover anchored to another element than the one that opens it', '<code>m-popover</code>'],
    [
      'A card with footer buttons, a subdued background, an image or illustration, or a close button',
      '<code>m-card</code>',
    ],
    ['Sections that open and close, such as an FAQ', '<code>m-collapsible</code>'],
    ['Tabs that switch views or the sections of a card', '<code>m-tabs</code>'],
    ['A list the user puts in order, such as table columns', '<code>m-sortable-list</code>'],
    ['A radio button on its own, such as a choice on a tile', '<code>m-choice</code>'],
  ],
)}
<p>Most of an app stays <code>s-*</code>, with <code>m-*</code> only where it needs one of these additions. An <code>m-*</code> element without Molaris attributes is a copy of its Polaris twin, so use the <code>s-*</code> element there instead.</p>
${callout('Molaris only builds a twin when it adds something. Components without one, such as <code>s-button</code>, <code>s-option</code> and <code>s-icon</code>, already work well, so use them directly. Molaris uses them too.')}
${h2('parity', 'Parity with Polaris')}
<p>Every prop an element shares with its <code>s-*</code> twin behaves the same and looks the same. Everything else is a Molaris addition, and it's always opt-in.</p>
${table(
  ['Kind', 'Meaning', 'Example'],
  [
    [
      '<span class="tag tag-polaris">Shared</span>',
      'Polaris has the prop. Molaris matches its values, defaults and look.',
      '<code>label</code>, <code>error</code>, <code>details</code>',
    ],
    [
      '<span class="tag tag-molaris">Molaris</span>',
      "Polaris doesn't have it. Without it, the element is its Polaris twin.",
      '<code>indicator</code>, <code>loading</code>, <code>filter-overflow</code>',
    ],
    [
      '<span class="tag tag-molaris">Molaris value</span>',
      'A shared prop that takes an extra value Polaris lacks.',
      '<code>tone="magic"</code>',
    ],
  ],
)}
<p>Parity is checked two ways: a CI script compares shared props with Polaris's own, and the <a href="${C.href.playground}">playground</a> renders both libraries side by side.</p>
<p>Some elements have no twin: <code>m-card</code>, <code>m-collapsible</code>, <code>m-tabs</code>, <code>m-sortable-list</code>, <code>m-choice</code>, <code>m-select-trigger</code>, <code>m-clickable-chip-group</code> and <code>m-tone-context</code>. They carry the <span class="tag tag-molaris">Molaris only</span> label. Every prop on them is an addition, built from Polaris tokens and, where they can, from <code>s-*</code> elements inside, so they sit next to Polaris without a seam. The playground shows the closest Polaris build beside them.</p>
${h2('fields', 'Field states')}
<p>Text inputs, selects, <code>m-color-field</code>, <code>m-date-field</code>, <code>m-checkbox</code> and <code>m-choice</code> combine independent Molaris states on top of the Polaris ones: a tone, an indicator and loading, and on fields and selects a suggestion to accept or dismiss. <code>m-checkbox</code> and <code>m-choice</code> take a tone and loading, without an indicator. Errors show the same way they do in Polaris.</p>
${demo('<m-text-field label="Plain" value="Linen overshirt"></m-text-field>\n<m-text-field label="Tone and indicator" value="Linen overshirt" tone="magic" indicator></m-text-field>\n<m-color-field label="Brand color" value="#8051FF" tone="magic" indicator></m-color-field>\n<m-date-field label="Publish on" value="2025-12-24" tone="magic" indicator></m-date-field>\n<m-text-field label="Loading" tone="magic" loading></m-text-field>\n<m-text-field label="Suggested" value="Linen overshirt, relaxed fit" tone="magic" suggested></m-text-field>\n<m-text-field label="Error wins" value="Linen" tone="magic" error="Title must be at least 8 characters"></m-text-field>')}
${h2('suggestions', 'Suggestions')}
<p>A suggestion is a value the app proposes that the user hasn't taken yet, such as an AI fill. Every text input, <code>m-select</code>, <code>m-select-trigger</code>, <code>m-color-field</code> and <code>m-date-field</code> supports it; <code>m-checkbox</code> doesn't. While <code>suggested</code> is set, the border is dashed and the end of the box holds two buttons, accept and dismiss, in place of units, steppers or the chevron.</p>
${demo('<m-text-field label="Title" value="Linen overshirt, relaxed fit" tone="magic" suggested></m-text-field>\n<m-select label="Product type" tone="magic" suggested>\n  <s-option value="shirts" selected>Shirts</s-option>\n  <s-option value="outerwear">Outerwear</s-option>\n</m-select>')}
${table(
  ['The user', 'What happens', 'Event'],
  [
    [
      'Presses the check',
      '<code>suggested</code> clears and the value stays. Focus goes back to the field.',
      '<code>suggestionaccept</code>, <code>detail.edited</code> is <code>false</code>',
    ],
    [
      'Edits the value (types, picks, steps)',
      'Counts as accepting: <code>suggested</code> clears and the edit stays.',
      '<code>suggestionaccept</code>, <code>detail.edited</code> is <code>true</code>',
    ],
    [
      'Presses the ×',
      '<code>suggested</code> clears and, after <code>suggest()</code>, the earlier value comes back. Focus goes back to the field. Cancel the event to keep the suggestion.',
      '<code>suggestiondismiss</code> (cancelable)',
    ],
  ],
)}
<p>Start one in either of two ways. Call <code>suggest(value)</code> (on <code>m-select-trigger</code>, <code>suggest(value, displayValue)</code>): the field remembers the current value, so dismissing restores it. Or render the field with <code>suggested</code> when the value already came from your server: the field doesn't know the earlier value, so put it back yourself in <code>suggestiondismiss</code>.</p>
${code("const title = document.querySelector('#title');\n\n// The AI result arrives: show it as a suggestion.\ntitle.suggest('Linen overshirt, relaxed fit');\n\ntitle.addEventListener('suggestionaccept', (event) => {\n  save(title.value); // event.detail.edited: the user changed it first\n});\n\n// Rendered with suggested instead of suggest(): restore the value yourself.\ntitle.addEventListener('suggestiondismiss', () => {\n  title.value = savedTitle;\n});", 'js')}
${callout('Neither event fires <code>input</code> or <code>change</code>, the same as setting <code>value</code> from code, so save on <code>suggestionaccept</code>. The buttons hide while the field is disabled, read-only or loading. Pair <code>suggested</code> with <code>tone="magic"</code> so the field reads as AI work.')}
${h2('line-clamp', 'Line clamp')}
<p><code>m-text</code> and <code>m-link</code> add <code>line-clamp</code>, as <code>s-heading</code> and <code>s-paragraph</code> do: a long product name or summary stays on one or two lines with an ellipsis inside a table cell or flex row. Without it, the element wraps in full, like its Polaris twin.</p>
${demo(C.EXAMPLES.text)}
${h2('links', 'Links and overlays')}
<p><code>m-link</code> matches <code>s-link</code>. With an <code>href</code> it navigates; without one it behaves as a button. Set <code>command-for</code> to send a command to another element, the way Polaris opens popovers and modals.</p>
<p>Set <code>interest-for</code> to the id of an <code>m-popover</code>. Hovering or focusing the link opens it against the link after <code>show-delay</code>; leaving both closes it after <code>hide-delay</code>. Escape closes it. Hover the product name:</p>
${demo('<m-card>\n  <s-box inlineSize="260px">\n    <m-link href="#links" interest-for="size-tip" line-clamp="1">Relaxed linen overshirt with corozo buttons and a boxy fit</m-link>\n  </s-box>\n</m-card>\n<m-popover id="size-tip" placement="top-start">\n  <s-box padding="base" maxInlineSize="260px">\n    <s-paragraph>Runs slightly large; size down for a closer fit.</s-paragraph>\n  </s-box>\n</m-popover>')}
${h2('tones', 'Tones')}
<p>Built-in tones are <code>info</code>, <code>success</code>, <code>warning</code>, <code>critical</code> and <code>magic</code>. Magic marks what AI wrote or suggested, across every kind of element:</p>
${demo('<m-progress value="6" max="8" tone="magic" label="Assigning combinations" show-value accessibility-label="AI progress"></m-progress>\n<m-banner tone="magic" heading="4 fields were filled by AI">Review them before you save.</m-banner>\n<m-text-field label="Title" value="Linen overshirt" tone="magic" indicator></m-text-field>\n<m-text-field label="Meta description" tone="magic" loading></m-text-field>\n<m-text-field label="SEO title" value="Linen overshirt | Harbor & Pine" tone="magic" suggested></m-text-field>\n<m-checkbox label="Continue selling when out of stock" tone="magic" checked></m-checkbox>\n<s-stack direction="inline" gap="small-200" alignItems="center">\n  <m-badge tone="magic" icon="magic">AI</m-badge>\n  <m-clickable-chip tone="magic">Suggested tag</m-clickable-chip>\n  <m-clickable-chip tone="magic" loading>Writing alt text</m-clickable-chip>\n</s-stack>')}
<p>Register your own tone once and every element can use it:</p>
${code("Molaris.registerTone('brand', {\n  surface: '#f3e8ff',\n  accent: '#7c3aed',\n  badge: 'magic', // the indicator icon\n});", 'js')}
${code('<m-text-field label="Title" tone="brand" indicator></m-text-field>', 'html')}
<p>To give a whole form one tone, wrap it in <code>m-tone-context</code>. It adds no layout of its own.</p>
${h2('tokens', 'Tokens')}
<p>Polaris CSS custom properties carry a build suffix, such as <code>--p-color-bg-surface-6e076</code>. Molaris writes styles with a placeholder for it, finds the real suffix in the page's stylesheets at runtime and rebuilds its styles in place. Every token has a literal fallback, so elements still render if a token is renamed.</p>
${h2('filters', 'Index search filters')}
<p><code>m-search-field</code> can hold filter chips, the way the admin's Index pages do. Focus the field to pick a filter, then a value; click a chip to change it, remove it with its × or Backspace, or clear the field to drop them all.</p>
<div class="demo"><div class="demo-stage">${C.EXAMPLES['search-field']}</div>${
      indexFiltersJs
        ? tabs([
            ['HTML', C.EXAMPLES['search-field'], 'html'],
            ['JavaScript', indexFiltersJs, 'js'],
          ])
        : code(C.EXAMPLES['search-field'], 'html')
    }</div>
${table(
  ['Attribute', 'Values', 'Default', 'Notes'],
  [
    [
      '<code>filter-overflow</code>',
      '<code>scroll</code>, <code>wrap</code>',
      '<code>scroll</code>',
      'Scroll keeps filters on one line that scrolls sideways, also with a vertical mouse wheel, and returns to the first filter when the field is left. Wrap lets the field grow.',
    ],
    [
      '<code>clear-button</code>',
      '<code>auto</code>, <code>focus</code>, <code>none</code>',
      '<code>auto</code>',
      'Auto shows it while there is a query, and with filters also while the field has focus.',
    ],
    [
      '<code>controls</code>',
      'An element ID',
      '',
      'The popover the query drives. The input becomes a combobox, and arrow keys move through an <code>m-choice-list variant="list"</code> inside it.',
    ],
  ],
)}
${callout('Clearing fires a cancelable <code>clear</code> event. Unless you cancel it, the field cancels the pending filter and fires <code>remove</code> on every removable chip. Apps that render filters from state should handle <code>clear</code> and drop them all at once.')}
${h2('popovers', 'Popovers')}
<p><code>m-popover</code> opens from any element with <code>commandfor</code>, like <code>s-popover</code>. It renders in the top layer, so it escapes clipping containers. Molaris adds <code>placement</code> and <code>anchor</code>, which positions it against a different element than the one that opened it, such as the whole search field rather than a chip.</p>
${demo(C.EXAMPLES['popover'])}
${h2('cards', 'Cards')}
<p>Polaris web components have <code>s-section</code>: a white box with padding, and nothing more. Admin pages need more from a card, and <code>m-card</code> brings back what the old Polaris <code>Card</code> did. It looks and pads exactly like <code>s-section</code> (12px on phones, 16px on desktop), so the two sit side by side. 1.0.5 completes it with images and illustrations, a close button, and cards that stretch to the same height side by side:</p>
${table(
  ['You want', 'Write'],
  [
    [
      'A heading with an Edit button',
      '<code>heading="…"</code> and a button in <code>slot="actions"</code>',
    ],
    ['Save and Cancel at the bottom', 'Buttons in <code>slot="footer"</code>'],
    ['A grey, less important card', '<code>background="subdued"</code>'],
    [
      'An image or illustration (old MediaCard, CalloutCard)',
      'An image in <code>slot="media"</code>, placed with <code>media-placement</code>',
    ],
    ['A close button', '<code>dismissible</code>; cancel <code>dismiss</code> to keep it open'],
    ['Tables, tabs or rows edge to edge', '<code>padding="none"</code>'],
  ],
)}
<p>With <code>padding="none"</code> the card stops padding its content, and <code>m-tabs</code> and <code>m-collapsible</code> pad their own rows instead. Their text lines up with the heading, while the tab line, the dividers and the hover run to the card's edges:</p>
${demo('<m-card heading="Swatches" padding="none">\n  <s-button slot="actions" variant="tertiary">Preview</s-button>\n  <m-tabs variant="underline" value="sync" accessibility-label="Swatch settings">\n    <m-tab value="sync">Sync options</m-tab>\n    <m-tab value="setup">Setup guide</m-tab>\n    <m-tab-panel value="sync"><s-paragraph>Imports options and option values from your products.</s-paragraph></m-tab-panel>\n    <m-tab-panel value="setup"><s-paragraph>Three steps to show your options on the storefront.</s-paragraph></m-tab-panel>\n  </m-tabs>\n  <s-divider></s-divider>\n  <m-collapsible heading="Advanced">\n    <s-paragraph>Settings most stores never change.</s-paragraph>\n  </m-collapsible>\n</m-card>')}
${h2('touch', 'Touch and keyboard')}
<p>Molaris follows the Polaris switch between touch and desktop. On a touch screen, sortable items and tabs grow to 44px, and hover styles only apply to a pointer that can hover, so a tap never leaves a row highlighted. On desktop, or with a mouse on any screen, they are as compact as Polaris.</p>
${table(
  ['Element', 'Keys', 'Pattern'],
  [
    [
      '<code>m-collapsible</code>',
      '<kbd>Enter</kbd> <kbd>Space</kbd> open and close',
      'WAI-ARIA accordion: a button in a heading, with <code>aria-expanded</code>',
    ],
    [
      '<code>m-tabs</code>',
      '<kbd>Left</kbd> <kbd>Right</kbd> <kbd>Home</kbd> <kbd>End</kbd> move and select',
      'WAI-ARIA tabs: one tab stop, disabled tabs skipped, More as a menu button',
    ],
    [
      '<code>m-sortable-list</code>',
      '<kbd>↑</kbd> <kbd>↓</kbd> <kbd>Home</kbd> <kbd>End</kbd> on a handle move the item',
      'A list whose handles are buttons; a live region reads each new position',
    ],
    [
      '<code>m-choice-list variant="list"</code>',
      '<kbd>Tab</kbd> reaches the picked row (every row when <code>multiple</code>), <kbd>↑</kbd> <kbd>↓</kbd> move, <kbd>Space</kbd> <kbd>Enter</kbd> pick',
      'A listbox whose rows take focus, like the radios of the default variant; also driven from <code>m-search-field</code> as a combobox',
    ],
  ],
)}
${h2('scrollbars', 'Scrollbars')}
<p>Molaris reproduces Polaris's scrollbars with native scrollbars styled in CSS: a thin rounded thumb in a transparent track, colored by the <code>color-scrollbar-thumb-*</code> tokens and darker on hover. Scroll the description, then open the vendor list:</p>
${demo('<m-text-area label="Description" rows="3" value="Relaxed linen overshirt with a boxy fit and corozo buttons. Washed for a soft hand feel, with two chest pockets and a curved hem that sits well untucked. Linen breathes and softens with every wash, so it keeps cool on warm days. Size down for a closer fit; the model wears a medium and is 183 cm tall."></m-text-area>\n<s-button icon="caret-down" commandfor="vendor-list">Vendor</s-button>\n<m-popover id="vendor-list" max-block-size="200px">\n  <m-choice-list variant="list" name="vendor" label="Vendor" label-accessibility-visibility="exclusive">\n    <m-choice value="northwind">Northwind</m-choice>\n    <m-choice value="fieldhouse">Fieldhouse</m-choice>\n    <m-choice value="harbor">Harbor &amp; Pine</m-choice>\n    <m-choice value="bluebird">Bluebird Co.</m-choice>\n    <m-choice value="lumen">Lumen Goods</m-choice>\n    <m-choice value="acme">Acme Outfitters</m-choice>\n    <m-choice value="oak">Oak &amp; Thread</m-choice>\n    <m-choice value="tidal">Tidal Supply</m-choice>\n  </m-choice-list>\n</m-popover>')}
<p>It's used in <code>m-popover</code> and <code>m-text-area</code>, and you can use it in your own elements:</p>
${code("import { defineSheet, scrollbarCss } from '@matitmui/molaris';\n\ndefineSheet('my-panel', () => `\n  .panel { overflow: auto; }\n  ${scrollbarCss('.panel')}\n`);", 'js')}
${table(
  ['Size', 'Track', 'Inset', 'Used by'],
  [
    ['Base', '10px', '3px', '<code>m-text-area</code>'],
    [
      'Spacious',
      '16px',
      '6px',
      '<code>m-popover</code>, with <code>scrollbarCss(sel, { spacious: true })</code>',
    ],
  ],
)}`,
  };

  // ---- components -----------------------------------------------------------------------------------------------
  const meta = (c, a) => ({
    ...(A.ATTRS[a.name] || {}),
    ...(A.OVERRIDES[`${c.tag}:${a.name}`] || {}),
  });
  const attrRow = (c) => (a) => {
    const m = meta(c, a);
    const raw = String(a.def ?? '')
      .replace(/^"(.*)"$/, '$1')
      .replace(/^Infinity$/, '');
    const def = raw !== '' ? raw : m.def;
    const values =
      m.values ||
      (a.type === 'boolean'
        ? '<code>true</code>, <code>false</code>'
        : a.type === 'number'
          ? 'A number'
          : 'Text');
    const own = A.OVERRIDES[`${c.tag}:${a.name}`]?.desc;
    const desc = own
      ? own
      : [
          m.desc,
          // The docs' own text wins over the manifest's plain one; other notes (such as the magic tone) still add.
          a.note && !(m.desc || '').includes(a.note) && !(m.desc && a.note === a.cemDesc)
            ? a.note
            : '',
        ]
          .filter(Boolean)
          .join(' ');
    return [
      `<code>${a.name}</code>`,
      values,
      def != null && def !== '' ? `<code>${esc(def)}</code>` : '<span class="muted">none</span>',
      desc || '<span class="muted">As in Polaris.</span>',
    ];
  };
  // Attributes as two blocks: what Molaris adds (solid header, always open) and what is the same as the Polaris
  // twin (hollow header). Past SHARED_SHOWN rows the shared block folds behind a button, when that hides a few.
  // Each row: name, accepted values and default on the left; the description on the right.
  const SHARED_SHOWN = 4;
  const attrItem = (c) => (a) => {
    const [name, values, def, desc] = attrRow(c)(a);
    const hasDef = !/class="muted"/.test(def);
    return `<div class="attr-row"><div class="attr-key">${name}<div class="attr-meta"><span class="attr-values">${values}</span>${hasDef ? `<span class="attr-def">Default ${def}</span>` : ''}</div></div><div class="attr-desc">${desc}</div></div>`;
  };
  const attrTable = (c, attrs) => {
    const own = attrs.filter((a) => a.origin !== 'shared');
    const shared = attrs.filter((a) => a.origin === 'shared');
    const magic = shared.find((a) => a.name === 'tone' && /magic/.test(a.note || ''));
    const magicRow = magic
      ? `<div class="attr-row"><div class="attr-key"><code>tone="magic"</code><div class="attr-meta"><span class="attr-values">A value of the shared <code>tone</code></span></div></div><div class="attr-desc">Marks what AI made. Polaris doesn't know it and falls back to its default tone.</div></div>`
      : '';
    const blocks = [];
    if (own.length || magicRow) {
      const title = c.twin ? 'Molaris adds' : 'Attributes';
      blocks.push(
        `<section class="attr-set attr-set-molaris"><header class="attr-set-head"><h4>${title}</h4><span class="attr-set-count">${own.length + (magicRow ? 1 : 0)}</span></header>${magicRow}${own.map(attrItem(c)).join('')}</section>`,
      );
    }
    if (shared.length) {
      const fold = shared.length > SHARED_SHOWN + 2;
      const id = `attrs-${c.key}`;
      const rows = shared
        .map((a, i) => {
          const row = attrItem(c)(a);
          return fold && i >= SHARED_SHOWN
            ? row.replace('class="attr-row"', 'class="attr-row attr-more"')
            : row;
        })
        .join('');
      const button = fold
        ? `<button type="button" class="attrs-toggle" aria-controls="${id}" aria-expanded="false" data-all="Show all ${shared.length}" data-fewer="Show fewer">Show all ${shared.length}</button>`
        : '';
      blocks.push(
        `<section class="attr-set attr-set-shared attrs"${fold ? ` id="${id}" data-collapsed="true"` : ''}><header class="attr-set-head"><h4>Same as <code>${c.twin || 'Polaris'}</code></h4><span class="attr-set-count">${shared.length}</span><span class="attr-set-note">Same names and behavior, in camelCase or kebab-case.</span></header>${rows}${button}</section>`,
      );
    }
    return `<div class="attr-sets">${blocks.join('')}</div>`;
  };
  const HANDLERS = [
    ['change', 'onChange', '(event) => setValue(event.currentTarget.value)'],
    ['remove', 'onRemove', '() => removeFilter()'],
    ['dismiss', 'onDismiss', '() => setShown(false)'],
    ['clear', 'onClear', '() => clearFilters()'],
  ];
  const jsx = (c, src) => {
    const events = new Set([
      ...c.events.map((e) => e.name),
      ...(A.FIELD_KEYS.includes(c.key) ? A.FIELD_EVENTS : []),
      ...(A.EXTRA_EVENTS[c.key] || []),
    ]);
    const handler = HANDLERS.find(([name]) => events.has(name));
    let body = src.replace(/\bclass=/g, 'className=');
    if (handler)
      body = body.replace(new RegExp(`<${c.tag}\\b`), `<${c.tag} ${handler[1]}={${handler[2]}}`);
    const indented = body
      .split('\n')
      .map((line) => `    ${line}`)
      .join('\n');
    return `export function Example() {\n  return (\n    <>\n${indented}\n    </>\n  );\n}`;
  };
  const compSection = (c) => {
    const main = c.attrs.filter((a) => !a.color);
    const colors = c.attrs.filter((a) => a.color);
    const ex = C.EXAMPLES[c.key];
    const eventNames = [
      ...new Set([
        ...c.events.map((e) => e.name),
        ...(A.FIELD_KEYS.includes(c.key) ? A.FIELD_EVENTS : []),
        ...(A.EXTRA_EVENTS[c.key] || []),
      ]),
    ];
    const methods = A.METHODS[c.key] || [];
    const a11y = A.A11Y[c.key] || (A.FIELD_KEYS.includes(c.key) ? A.A11Y.field : '');
    return `<section class="comp" id="${c.tag}">
  <div class="comp-head"><h2>&lt;${c.tag}&gt;<a class="anchor" href="#${c.tag}" aria-label="Link to ${c.tag}">#</a></h2>${c.twin ? `<span class="tag tag-polaris">twin of ${c.twin}</span>` : '<span class="tag tag-molaris">Molaris only</span>'}</div>
  <p>${esc(c.about)}</p>
  ${A.USAGE[c.key] ? `<p class="comp-usage"><b>When to use.</b> ${A.USAGE[c.key]}</p>` : ''}
  ${ex ? `<div class="demo"><div class="demo-stage">${ex}</div>${tabs([['HTML', ex, 'html'], ['React', jsx(c, ex), 'jsx'], ...(c.key === 'search-field' && indexFiltersJs ? [['JavaScript', indexFiltersJs, 'js']] : []), ...(c.key === 'select-trigger' && selectTriggerJs ? [['JavaScript', selectTriggerJs, 'js']] : [])])}</div>` : ''}
  <h3>Attributes</h3>
  ${attrTable(c, main)}
  ${
    colors.length
      ? `<details class="more"><summary>Color overrides (${colors.length})</summary><p class="muted">Per-element colors for one-off cases. For a reusable color, register a tone with <code>Molaris.registerTone()</code> instead.</p>${table(
          ['Attribute', 'Values', 'Default', 'Description'],
          colors.map((a) => [
            `<code>${a.name}</code>`,
            'A CSS color',
            '<span class="muted">from the tone</span>',
            a.note,
          ]),
        )}</details>`
      : ''
  }
  ${
    eventNames.length
      ? `<h3>Events</h3>${table(
          ['Event', 'Description'],
          eventNames.map((name) => [
            `<code>${name}</code>`,
            A.EVENTS[`m-${c.key}:${name}`] ||
              A.EVENTS[name] ||
              c.events.find((e) => e.name === name)?.desc ||
              '',
          ]),
        )}`
      : ''
  }
  ${
    c.slots.length
      ? `<h3>Slots</h3>${table(
          ['Slot', 'Description'],
          c.slots.map((s) => [`<code>${esc(s.name)}</code>`, esc(s.desc)]),
        )}`
      : ''
  }
  ${
    methods.length
      ? `<h3>Methods</h3>${table(
          ['Method', 'Description'],
          methods.map(([name, desc]) => [`<code>${name}</code>`, desc]),
        )}`
      : ''
  }
  ${a11y ? `<h3>Accessibility</h3><p>${a11y}</p>` : ''}
  <p><a href="${C.href.playground}?c=${c.key}">Open in the playground →</a></p>
</section>`;
  };
  // Components: an overview of cards, then one page per group (C.href.group(slug)) so no page carries them all.
  const groupNames = C.GROUPS.map(([name]) => name).filter((name) =>
    comps.some((c) => c.group === name),
  );
  const inGroup = (name) => comps.filter((c) => c.group === name);
  const components = {
    toc: null,
    body: `<header><h1>Components</h1><p class="lede">Every Molaris element, with a live example and its attributes. Polaris components not listed here need nothing added, so use them as they are (<a href="${C.href.concepts}#when">why</a>).</p><p class="legend"><span><span class="tag tag-polaris">Shared</span> matches Polaris</span><span><span class="tag tag-molaris">Molaris</span> an addition</span></p></header>
<div class="comp-index">${groupNames
      .map(
        (group) =>
          `<section class="comp-index-group"><h2 class="comp-index-title"><a href="${C.href.group(L.groupSlug(group))}">${group}</a><small>${inGroup(group).length}</small></h2><div class="comp-grid">${inGroup(
            group,
          )
            .map(
              (c) =>
                `<a class="comp-card" href="${L.compHref(C, c.tag)}"><div class="comp-card-top"><code>&lt;${c.tag}&gt;</code></div><p>${esc(c.about)}</p></a>`,
            )
            .join('')}</div></section>`,
      )
      .join('')}</div>`,
  };
  const componentGroups = Object.fromEntries(
    groupNames.map((group) => [
      L.groupSlug(group),
      {
        name: group,
        toc: inGroup(group).map((c) => [c.tag, c.tag]),
        body: `<header><h1>${group}</h1><p class="legend"><span><span class="tag tag-polaris">Shared</span> matches Polaris</span><span><span class="tag tag-molaris">Molaris</span> an addition</span></p></header>
${inGroup(group).map(compSection).join('\n')}`,
      },
    ]),
  );

  // ---- changelog ------------------------------------------------------------------------------------------------
  // Entries are HTML (older ones use <code>) or Markdown-style `code` spans (as in CHANGELOG.md): a backtick span
  // becomes escaped <code>, so `<details name>` shows as text instead of opening a real <details>.
  const changeItem = (x) => x.replace(/`([^`]+)`/g, (_, code) => `<code>${esc(code)}</code>`);
  const changelog = {
    toc: null,
    body: `<header><h1>Changelog</h1><p class="lede">What changed in each version. Molaris follows semantic versioning; releases are published to <a href="https://www.npmjs.com/package/@matitmui/molaris">npm</a>.</p></header>
${C.CHANGELOG.map(
  (r, i) => `<section class="release" id="v${r.version.replace(/\./g, '-')}">
  <div class="release-meta"><h2>${r.version}</h2>${i === 0 ? '<span class="tag tag-molaris">Latest</span>' : ''}${r.note ? `<span>${r.note}</span>` : ''}</div>
  <div>${r.sections.map(([title, items]) => `<h3>${title}</h3><ul>${items.map((x) => `<li>${changeItem(x)}</li>`).join('')}</ul>`).join('')}</div>
</section>`,
).join('\n')}`,
  };

  return { gettingStarted, ai, concepts, components, componentGroups, changelog };
}

// <molaris-playground>: a workbench comparing Polaris s-* elements with their Molaris m-* twins.
import {
  esc,
  attr,
  setMarkup,
  appendMarkup,
  PROP_GROUPS,
  propGroup,
  TEXT_AREA_SCROLL_MAX,
} from './playground/shared.js';
import { COMPONENTS, PRESETS } from './playground/components/index.js';
import { effective, defaults, GROUPS, groupOf, ABOUT } from './playground/catalog.js';
import { PLAYGROUND_SITE } from './playground/site-data.js';

const STORAGE_KEY = 'molaris-playground:v5';
const KEPT = ['theme', 'background', 'code'];
const SIDES = { s: 'Polaris', m: 'Molaris' };

const BACKGROUNDS = [
  ['surface', 'White canvas'],
  ['admin', 'Admin background'],
  ['grid', 'Dotted grid'],
];
const HLJS = 'https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.10.0/es';
const DOC_ICON = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  github:
    '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
const docIcon = (name, size) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${DOC_ICON[name]}</svg>`;
const QR_LIB = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.4/+esm';

// Device frames, in CSS pixels. The status bar is drawn on the frame, so the page gets the rest of the height.
// iPad mini is 48rem wide: there Polaris switches to its desktop layout.
const DEVICES = {
  none: { label: 'Responsive', icon: 'responsive', hint: 'Fills the canvas' },
  'iphone-se': { label: 'iPhone SE', icon: 'phone', width: 375, height: 667, bar: 20 },
  'iphone-15': {
    label: 'iPhone 15',
    icon: 'phone',
    width: 393,
    height: 852,
    bar: 47,
    island: true,
  },
  'pixel-7': { label: 'Pixel 7', icon: 'phone', width: 412, height: 915, bar: 32 },
  'ipad-mini': { label: 'iPad mini', icon: 'tablet', width: 768, height: 1024, bar: 24 },
};
const BEZEL = 10;
const DESKTOP_MIN = 320; // the desktop column beside a device, see .mpg-canvas

// ---- shell: icons (20px, stroked) -----------------------------------------------------------------------

const ICONS = {
  info: '<rect x="3" y="4" width="14" height="12" rx="2.5"/><path d="M10 9v3.5M10 7h.01"/>',
  banner: '<rect x="3" y="4" width="14" height="12" rx="2.5"/><path d="M10 9v3.5M10 7h.01"/>',
  badge: '<rect x="3" y="6.5" width="14" height="7" rx="3.5"/><path d="M7 10h6"/>',
  progress: '<rect x="3" y="8" width="14" height="4" rx="2"/><path d="M5 10h5"/>',
  select: '<rect x="3" y="5" width="14" height="10" rx="2.5"/><path d="m11.5 9 1.5 1.5L14.5 9"/>',
  'text-field': '<rect x="2.5" y="5.5" width="15" height="9" rx="2.5"/><path d="M6 8v4"/>',
  'text-area':
    '<rect x="3" y="3.5" width="14" height="13" rx="2.5"/><path d="M6.5 7.5h7M6.5 10.5h7M6.5 13.5h4"/>',
  'number-field': '<path d="M8 4 6.5 16M13.5 4 12 16M4.5 7.5h12M3.5 12.5h12"/>',
  'money-field':
    '<circle cx="10" cy="10" r="7"/><path d="M12.2 7.8c-.4-.7-1.2-1.1-2.2-1.1-1.3 0-2.2.7-2.2 1.6 0 2.3 4.6 1.2 4.6 3.5 0 1-.9 1.6-2.4 1.6-1 0-1.9-.4-2.3-1.1M10 5.2v1.5M10 13.3v1.5"/>',
  'email-field':
    '<circle cx="10" cy="10" r="3"/><path d="M13 10v1.2a2.2 2.2 0 0 0 4.4 0V10a7.4 7.4 0 1 0-2.9 5.9"/>',
  'url-field':
    '<path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.9.9M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l.9-.9"/>',
  'password-field':
    '<rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9M10 12.5v1"/>',
  'color-field':
    '<rect x="2.5" y="5.5" width="15" height="9" rx="2.5"/><rect x="5" y="8" width="4" height="4" rx="1"/>',
  'date-field':
    '<rect x="3" y="4.5" width="14" height="12" rx="2.5"/><path d="M3 8.5h14M7 3v3M13 3v3"/>',
  checkbox: '<rect x="4" y="4" width="12" height="12" rx="3"/><path d="m7.2 10.2 2 2 3.8-4"/>',
  text: '<path d="M5 5.5h10M10 5.5v9M7.5 14.5h5"/>',
  link: '<path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.1-2.1a3 3 0 0 0-4.2-4.2l-.9.9"/><path d="M11.5 8.5a3 3 0 0 0-4.2 0l-2.1 2.1a3 3 0 0 0 4.2 4.2l.9-.9"/>',
  'search-field': '<circle cx="9" cy="9" r="5"/><path d="m16 16-3.5-3.5"/>',
  'choice-list': '<path d="m3.5 6 1.5 1.5L7.5 5M3.5 13l1.5 1.5L7.5 12M10 6.5h6.5M10 13.5h6.5"/>',
  chip: '<rect x="2.5" y="6" width="15" height="8" rx="4"/><path d="m11.8 8.8 2.4 2.4M14.2 8.8l-2.4 2.4"/>',
  'clickable-chip':
    '<rect x="2.5" y="6" width="15" height="8" rx="4"/><path d="m11.8 8.8 2.4 2.4M14.2 8.8l-2.4 2.4"/>',
  'clickable-chip-group':
    '<rect x="2" y="6" width="7.5" height="8" rx="4"/><rect x="10.5" y="6" width="7.5" height="8" rx="4"/>',
  popover: '<rect x="3" y="3" width="14" height="10" rx="2.5"/><path d="m8 13 2 3 2-3"/>',
  'tone-context': '<path d="M4 5.5h12v9H4zM16 7.5h0"/><path d="M6 9h8M6 12h5"/>',
  layers: '<path d="m10 3 7 3.5-7 3.5-7-3.5L10 3ZM3 10l7 3.5 7-3.5M3 13.5 10 17l7-3.5"/>',
  sparkle:
    '<path d="M9 3c.4 3.2 1.8 4.6 5 5-3.2.4-4.6 1.8-5 5-.4-3.2-1.8-4.6-5-5 3.2-.4 4.6-1.8 5-5ZM15 12.5c.2 1.4.8 2 2.2 2.2-1.4.2-2 .8-2.2 2.3-.2-1.5-.8-2.1-2.2-2.3 1.4-.2 2-.8 2.2-2.2Z"/>',
  search: '<circle cx="9" cy="9" r="5"/><path d="m16 16-3.5-3.5"/>',
  columns: '<rect x="3" y="4" width="14" height="12" rx="2.5"/><path d="M10 4v12"/>',
  rows: '<rect x="3" y="4" width="14" height="12" rx="2.5"/><path d="M3 10h14"/>',
  sun: '<circle cx="10" cy="10" r="3.2"/><path d="M10 2.5V4M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1 1M14.3 14.3l1 1M4.7 15.3l1-1M14.3 5.7l1-1"/>',
  moon: '<path d="M16.5 12.2A6.5 6.5 0 0 1 7.8 3.5a6.5 6.5 0 1 0 8.7 8.7Z"/>',
  phone: '<rect x="5.5" y="2.5" width="9" height="15" rx="2.2"/><path d="M9 14.5h2"/>',
  tablet: '<rect x="3.5" y="2.5" width="13" height="15" rx="2.2"/><path d="M9 14.5h2"/>',
  desktop: '<rect x="2.5" y="3.5" width="15" height="10" rx="2"/><path d="M7 17h6M10 13.5V17"/>',
  responsive:
    '<path d="M3 6.5V5a2 2 0 0 1 2-2h1.5M13.5 3H15a2 2 0 0 1 2 2v1.5M17 13.5V15a2 2 0 0 1-2 2h-1.5M6.5 17H5a2 2 0 0 1-2-2v-1.5"/>',
  rotate:
    '<path d="M15.5 8A6 6 0 0 0 4.6 6.5M4.5 3v3.5H8M4.5 12a6 6 0 0 0 10.9 1.5M15.5 17v-3.5H12"/>',
  code: '<path d="m7 6-4 4 4 4M13 6l4 4-4 4"/>',
  copy: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>',
  check: '<path d="m4.5 10.5 3.5 3.5 7.5-8"/>',
  trash:
    '<path d="M4 6h12M8 6V4.5h4V6M5.5 6l.7 9.5a1.5 1.5 0 0 0 1.5 1.5h4.6a1.5 1.5 0 0 0 1.5-1.5L14.5 6"/>',
  reset: '<path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5V7h3.5"/>',
  qr: '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="12" y="3" width="5" height="5" rx="1"/><rect x="3" y="12" width="5" height="5" rx="1"/><path d="M12 12h2v2M17 12v.01M12 17h.01M15 15h2v2h-2"/>',
  chevron: '<path d="m6 8 4 4 4-4"/>',
  bolt: '<path d="M11 2.5 4.5 11H10l-1 6.5L15.5 9H10l1-6.5Z"/>',
  sliders:
    '<path d="M4 6h6M14 6h2M4 14h2M10 14h6"/><circle cx="12" cy="6" r="2"/><circle cx="8" cy="14" r="2"/>',
  canvas: '<rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="m3 13 4-4 4 4 2-2 4 4"/>',
  touch:
    '<path d="M8 9.5V4.8a1.3 1.3 0 0 1 2.6 0V9l3.6.7a2 2 0 0 1 1.6 2.2l-.5 3.6a2 2 0 0 1-2 1.5H9.6a2 2 0 0 1-1.6-.8l-2.6-3.4a1.3 1.3 0 0 1 2-1.6L8 11.8"/>',
};
const icon = (name, cls = '') =>
  `<svg class="mpg-icon ${cls}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ICONS.layers}</svg>`;

// ---- shell: code ----------------------------------------------------------------------------------------

const VOID_TAGS = new Set([
  'area',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);
const WRAP_AT = 64;

// What the stage renders: the code, inside any preview-only frame the component defines (a width box, a popover to
// sit in, a clipping box). Frames and data-* hooks never reach the code panel; see codeMarkup().
//
// A control the inspector hides (its when() is false, e.g. Indicator label while the tone is auto) has no effect:
// its switch counts as off and its text as empty, so neither the stage nor the code carries a stale value.
function liveValues(comp, values) {
  const live = { ...values };
  for (const control of comp.controls ?? []) {
    if (!control.when || control.when(values)) continue;
    if (control.type === 'bool') live[control.key] = false;
    else if (control.type === 'text' || control.type === 'textarea') live[control.key] = '';
  }
  return live;
}
// The Molaris side is built from Molaris elements: every Polaris element with a Molaris twin (and s-choice, which
// m-choice-list takes as m-choice) is written as its m- element, and every m- element's camelCase attributes in kebab case. Component
// definitions can then share nested content between the sides; the Polaris side keeps its s- elements.
const TWINS =
  'banner|select|text-field|text-area|email-field|url-field|password-field|search-field|number-field|money-field|color-field|date-field|checkbox|text|link|badge|progress|clickable-chip|popover|choice-list|choice';
const TWIN_OPEN = new RegExp(`<s-(${TWINS})(?![\\w-])([^>]*)>`, 'g');
const TWIN_CLOSE = new RegExp(`</s-(${TWINS})>`, 'g');
const kebab = (name) => name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
function sideMarkup(comp, side, live) {
  const markup = comp.markup(side, live);
  if (side !== 'm') return markup;
  return markup
    .replace(TWIN_OPEN, '<m-$1$2>')
    .replace(TWIN_CLOSE, '</m-$1>')
    .replace(
      /<m-([a-z-]+)([^>]*)>/g,
      (_, tag, attrs) =>
        `<m-${tag}${attrs.replace(/(\s)([a-z]+(?:[A-Z][a-z0-9]*)+)=/g, (__, space, name) => space + kebab(name) + '=')}>`,
    );
}
function stageMarkup(comp, side, values) {
  const live = liveValues(comp, values);
  const markup = sideMarkup(comp, side, live);
  return comp.stage ? comp.stage(side, live, markup) : markup;
}
/** The code panel shows the component's real markup only: data-* attributes are playground wiring, not API. */
function codeMarkup(comp, side, values) {
  return sideMarkup(comp, side, liveValues(comp, values)).replace(
    /\s+data-[a-z-]+(?:="[^"]*")?/g,
    '',
  );
}

/** Pretty-prints a markup snippet: one element per line, nested by depth, attributes wrapped when long. */
function formatMarkup(markup) {
  const root = { children: [] };
  const stack = [root];
  for (const [token] of markup.matchAll(/<\/?[a-zA-Z][^>]*>|[^<]+/g)) {
    const top = stack[stack.length - 1];
    if (token.startsWith('</')) {
      if (stack.length > 1) stack.pop();
    } else if (token.startsWith('<')) {
      const [, tag, rest] = token.match(/^<([a-zA-Z][\w-]*)([\s\S]*?)\/?>$/) ?? [];
      if (!tag) continue;
      const node = { tag, attrs: rest.match(/[^\s=]+(?:="[^"]*")?/g) ?? [], children: [] };
      top.children.push(node);
      if (!VOID_TAGS.has(tag.toLowerCase()) && !token.endsWith('/>')) stack.push(node);
    } else if (token.trim()) {
      top.children.push({ text: token.trim().replace(/\s+/g, ' ') });
    }
  }
  const lines = [];
  const print = (node, depth) => {
    const pad = '  '.repeat(depth);
    if (node.text) {
      lines.push(pad + node.text);
      return;
    }
    const inline = `<${node.tag}${node.attrs.map((a) => ` ${a}`).join('')}>`;
    const close = VOID_TAGS.has(node.tag.toLowerCase()) ? '' : `</${node.tag}>`;
    // The whole line counts, closing tag included, so an empty element never runs past the panel: the same rule
    // on both sides gives Polaris and Molaris the same shape for the same attributes.
    const line = pad.length + inline.length + (node.children.length ? 0 : close.length);
    const open =
      line <= WRAP_AT || node.attrs.length < 2
        ? [pad + inline]
        : [`${pad}<${node.tag}`, ...node.attrs.map((a) => `${pad}  ${a}`), `${pad}>`];
    const onlyText = node.children.length === 1 && node.children[0].text;
    if (
      !node.children.length ||
      (onlyText && open.length === 1 && (open[0] + onlyText + close).length <= WRAP_AT + 16)
    ) {
      open[open.length - 1] += `${onlyText || ''}${close}`;
      lines.push(...open);
      return;
    }
    lines.push(...open);
    node.children.forEach((child) => print(child, depth + 1));
    if (close) lines.push(pad + close);
  };
  root.children.forEach((child) => print(child, 0));
  return lines.join('\n');
}

let highlighter = null;
/** highlight.js (core + HTML) from the CDN, once; plain text if it can't load. */
function loadHighlighter() {
  highlighter ??= Promise.all([
    import(`${HLJS}/core.min.js`),
    import(`${HLJS}/languages/xml.min.js`),
  ])
    .then(([core, xml]) => {
      const hljs = core.default;
      hljs.registerLanguage('xml', xml.default);
      return hljs;
    })
    .catch(() => null);
  return highlighter;
}

let qrLib = null;
const loadQr = () => (qrLib ??= import(QR_LIB).then((m) => m.default ?? m).catch(() => null));

/** Shell color scheme: the saved choice, else light. Canvases stay light, as the admin is. */
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.mpgTheme = dark ? 'dark' : 'light';
  return dark;
}

// ---- shell: device frames -------------------------------------------------------------------------------

/**
 * The document a device frame shows: this page's import map, styles and scripts around one side's stage.
 * It's a srcdoc, so it shares this page's origin and isn't subject to the storefront's framing rules.
 */
function frameDocument(side) {
  const importMap = document.querySelector('script[type="importmap"]')?.outerHTML ?? '';
  const styles = [...document.querySelectorAll('link[rel="stylesheet"]')]
    .filter((link) => /molaris-playground|fonts\.googleapis/.test(link.href))
    .map((link) => `<link rel="stylesheet" href="${link.href}">`);
  const scripts = [...document.querySelectorAll('script[src]')]
    .filter((script) => /polaris-2\.js|molaris-2\.js|molaris-playground\.js/.test(script.src))
    .map(
      (script) =>
        `<script${script.type ? ` type="${script.type}"` : ''} src="${script.src}"${script.defer ? ' defer' : ''}></script>`,
    );
  return `<!doctype html><html class="mpg-framed" lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${importMap}${styles.join('')}${scripts.join('')}</head><body class="mpg-body"><molaris-playground data-frame="${side}"></molaris-playground></body></html>`;
}

/** Custom element tags in a piece of markup that aren't defined yet. */
const undefinedTags = (markup) =>
  [...new Set((markup.match(/<[a-z]+-[a-z-]+/g) ?? []).map((t) => t.slice(1)))].filter(
    (tag) => !customElements.get(tag),
  );

/**
 * Resolves when every tag is defined, or after 5s so a failed script can't hold the stage. Markup must not go
 * in before: s-choice-list reads its s-choice children when it first renders, and if they aren't upgraded yet
 * every value reads undefined, so every radio shows as picked and none as disabled.
 */
const whenDefined = (tags) =>
  Promise.race([
    Promise.all(tags.map((tag) => customElements.whenDefined(tag))),
    new Promise((resolve) => setTimeout(resolve, 5000)),
  ]);

/** Frame mode: one side's stage, rendered from the parent's messages. */
class PlaygroundFrame {
  #root;
  #side;
  #wiring = null;
  #pendingRender = null;

  constructor(root, side) {
    this.#root = root;
    this.#side = side;
    root.innerHTML = '<div class="mpg-frame"><div class="mpg-stage" data-stage></div></div>';
    const stage = root.querySelector('[data-stage]');
    addEventListener('message', (e) => {
      if (e.source === parent && e.data?.mpg === 'render') this.#render(e.data);
    });
    parent.postMessage({ mpg: 'ready' }, '*');
  }

  #render(data, waited = false) {
    const { component, values, background } = data;
    const comp = COMPONENTS[component];
    if (!comp) return;
    const markup = stageMarkup(comp, this.#side, effective(comp, values));
    const pending = undefinedTags(markup);
    if (pending.length && !waited) {
      this.#pendingRender = data;
      whenDefined(pending).then(() => this.#pendingRender === data && this.#render(data, true));
      return;
    }
    this.#pendingRender = null;
    this.#root.querySelector('.mpg-frame').dataset.bg = background;
    const stage = this.#root.querySelector('[data-stage]');
    this.#wiring?.abort();
    setMarkup(stage, markup);
    if (comp.wire) {
      this.#wiring = new AbortController();
      comp.wire(stage, this.#side, this.#wiring.signal);
    }
  }
}

// ---- shell: the workbench -------------------------------------------------------------------------------

const STATUS_ICONS =
  '<svg viewBox="0 0 36 12" width="36" height="12" aria-hidden="true"><path fill="currentColor" d="M1 8.5h2.2V11H1zM5 6.5h2.2V11H5zM9 4.5h2.2V11H9z"/><rect x="16.5" y="1.5" width="17" height="9" rx="2.6" fill="none" stroke="currentColor" opacity=".5"/><rect x="18.3" y="3.3" width="12" height="5.4" rx="1.3" fill="currentColor"/></svg>';

class MolarisPlayground extends HTMLElement {
  // Properties: attributes and content, the only things the code shows. Preview: how the stage presents them.

  #state;
  #controller;
  #wiring = {};
  #pendingUpdate = null;
  #markup = { s: '', m: '' };
  #ready = { s: false, m: false };
  #resize = null;

  connectedCallback() {
    if (this.dataset.frame in SIDES && window.parent !== window) {
      new PlaygroundFrame(this, this.dataset.frame);
      return;
    }
    this.#controller = new AbortController();
    const saved = this.#load();
    const base = defaults();
    const query = new URLSearchParams(location.search).get('c');
    this.#state = {
      component: query in COMPONENTS ? query : 'search-field',
      theme: saved?.theme === 'dark' ? 'dark' : 'light',
      device: 'none',
      landscape: false,
      withDesktop: false,
      background: BACKGROUNDS.some(([v]) => v === saved?.background) ? saved.background : 'admin',
      code: typeof saved?.code === 'boolean' ? saved.code : true,
      query: '',
      values: base,
    };
    applyTheme(this.#state.theme);
    this.#renderShell();
    this.#syncChrome();
    this.#renderDevices();
    // Read the linked use case first: selecting the component rewrites the page link.
    const preset = new URLSearchParams(location.search).get('p');
    this.#select(this.#state.component);
    if (preset && PRESETS[this.#state.component]?.some((p) => p.id === preset))
      this.#applyPreset(preset);
  }

  disconnectedCallback() {
    this.#controller?.abort();
    this.#resize?.disconnect();
    for (const c of Object.values(this.#wiring)) c?.abort();
  }

  #load() {
    try {
      // Older versions kept the whole view (component, device…); carry over only the preferences.
      const saved =
        JSON.parse(localStorage.getItem(STORAGE_KEY)) ??
        JSON.parse(localStorage.getItem('molaris-playground:v4')) ??
        JSON.parse(localStorage.getItem('molaris-playground:v3'));
      localStorage.removeItem('molaris-playground:v4');
      localStorage.removeItem('molaris-playground:v3');
      return saved
        ? Object.fromEntries(KEPT.filter((k) => k in saved).map((k) => [k, saved[k]]))
        : null;
    } catch {
      return null;
    }
  }

  #save() {
    const kept = Object.fromEntries(KEPT.map((k) => [k, this.#state[k]]));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
    } catch {
      /* storage unavailable */
    }
  }

  $(selector) {
    return this.querySelector(selector);
  }

  #pane(side) {
    return this.querySelector(`.mpg-pane[data-side="${side}"]`);
  }

  // ---- layout -------------------------------------------------------------------------------------------

  #renderShell() {
    const deviceItems = Object.entries(DEVICES)
      .map(
        ([key, d]) => `
      <button type="button" class="mpg-menu-item" role="menuitemradio" data-device-option="${key}">
        ${icon(d.icon)}<span class="mpg-menu-text"><b>${d.label}</b><small>${d.width ? `${d.width} × ${d.height}` : d.hint}</small></span>${icon('check', 'mpg-menu-check')}
      </button>`,
      )
      .join('');
    const tip = (text) => `data-tip="${text}" aria-label="${text}"`;
    const site = PLAYGROUND_SITE;
    const nav = site.nav
      .map(
        ([id, label, href]) =>
          `<a href="${href}"${id === 'playground' ? ' aria-current="page"' : ''}>${label}</a>`,
      )
      .join('');
    this.innerHTML = `
      <div class="mpg-app">
        <header class="mpg-top">
          <div class="pg-start">
            <a class="logo" href="../"><span class="logo-mark" aria-hidden="true"></span>Molaris</a>
            <a class="ver" href="../changelog.html" title="Changelog" data-site-version>v${site.version}</a>
            <nav class="nav" aria-label="Main">${nav}</nav>
          </div>
          <div class="mpg-top-tools">
            <div class="pg-examples" hidden>
              <button type="button" class="mpg-tool-btn pg-examples-btn" aria-haspopup="true" aria-expanded="false">
                <span class="mpg-tool-label"><span class="pg-examples-k">Example</span> <span class="pg-examples-v"></span></span>${icon('chevron', 'mpg-chev')}
              </button>
              <div class="pg-examples-menu" hidden>
                <section class="mpg-presets" aria-label="Examples">
                  <div class="mpg-preset-list" role="radiogroup" aria-label="Examples" data-presets></div>
                  <p class="mpg-preset-about" data-preset-about></p>
                </section>
              </div>
            </div>
            <div class="mpg-pop-wrap">
              <button type="button" class="mpg-tool-btn" data-menu-button="viewport" aria-haspopup="menu" aria-expanded="false">
                <span data-viewport-icon></span><span class="mpg-tool-label" data-viewport-label></span>${icon('chevron', 'mpg-chev')}
              </button>
              <div class="mpg-menu" data-menu="viewport" role="menu" hidden>
                <p class="mpg-menu-label">Viewport</p>
                ${deviceItems}
                <hr>
                <label class="mpg-menu-item mpg-menu-toggle" data-needs-device>${icon('rotate')}<span class="mpg-menu-text"><b>Landscape</b><small>Rotate the device</small></span><input type="checkbox" class="mpg-switch" data-opt="landscape"></label>
                <label class="mpg-menu-item mpg-menu-toggle" data-needs-device>${icon('desktop')}<span class="mpg-menu-text"><b>Desktop beside device</b><small>Compare both sizes</small></span><input type="checkbox" class="mpg-switch" data-opt="withDesktop"></label>
                <hr>
                <button type="button" class="mpg-menu-item" data-open-qr>${icon('qr')}<span class="mpg-menu-text"><b>Open on your phone</b><small>Real touch sizes</small></span></button>
              </div>
            </div>
            <span class="mpg-top-sep" aria-hidden="true"></span>
            <div class="mpg-seg mpg-seg--icons" role="radiogroup" aria-label="Canvas" data-seg="background">
              ${BACKGROUNDS.map(([v, label]) => `<button type="button" role="radio" data-value="${v}" ${tip(label)}><span class="mpg-swatch mpg-swatch--${v}"></span></button>`).join('')}
            </div>
            <button type="button" class="mpg-icon-btn" data-toggle="code" ${tip('Show code')}>${icon('code')}</button>
            <span class="mpg-top-sep" aria-hidden="true"></span>
            <div class="mpg-pop-wrap">
              <button type="button" class="mpg-icon-btn" data-menu-button="qr" aria-expanded="false" ${tip('Open on your phone')}>${icon('qr')}</button>
              <div class="mpg-menu mpg-qr" data-menu="qr" hidden>
                <div class="mpg-qr-code" data-qr-code></div>
                <p><b>Open on your phone</b>Scan with the camera. Polaris uses its touch sizes only on touch screens, so this is the real mobile view.</p>
                <code data-qr-url></code>
              </div>
            </div>
            <button type="button" class="mpg-icon-btn" data-toggle="theme" ${tip('Dark mode')}></button>
          </div>
          <div class="pg-end">
            <button type="button" class="search-btn" aria-label="Search the docs">${docIcon('search', 16)}<span>Search docs</span><kbd>⌘K</kbd></button>
            <a class="icon-btn" href="${site.repo}" aria-label="GitHub">${docIcon('github', 19)}</a>
            <button type="button" class="icon-btn menu-btn" aria-label="Menu" aria-expanded="false">${docIcon('menu', 20)}</button>
          </div>
        </header>

        <nav class="mpg-side" aria-label="Components">
          <label class="mpg-search">${icon('search')}<input type="search" placeholder="Find a component" data-search aria-label="Find a component"><kbd>⌘K</kbd></label>
          <div class="mpg-nav" data-nav></div>
          <div class="mpg-side-foot"><span class="mpg-legend"><span class="mpg-lib">Polaris</span><span class="mpg-lib mpg-lib--m">Molaris</span></span><span>Mods for polaris-2.js. Shared props render on both sides, Molaris additions on Molaris only.</span></div>
        </nav>

        <main class="mpg-main">
          <div class="mpg-intro">
            <div class="mpg-head">
              <span class="mpg-hero-icon" data-hero-icon></span>
              <div class="mpg-head-text">
                <p class="mpg-crumb" data-crumb></p>
                <h1 class="mpg-title" data-title></h1>
                <p class="mpg-about" data-about></p>
              </div>
            </div>
          </div>
          <div class="mpg-device-note">${icon('touch')}<span><b>Width only.</b> Polaris switches to touch sizes on touch screens, not narrow windows.</span><button type="button" class="mpg-link" data-open-qr>Open on your phone</button></div>
          <div class="mpg-panes">
            ${Object.entries(SIDES)
              .map(
                ([side, name]) => `
              <section class="mpg-pane" data-side="${side}" aria-label="${name}">
                <header class="mpg-pane-head">
                  <span class="mpg-lib mpg-lib--${side}">${name}</span>
                  <code class="mpg-pane-tag" data-tag></code>
                  <button type="button" class="mpg-icon-btn" data-copy="${side}" ${tip(`Copy ${name} markup`)}>${icon('copy')}</button>
                </header>
                <div class="mpg-canvas" data-canvas>
                  ${side === 's' ? '<div class="mpg-unsupported" data-unsupported hidden><span class="mpg-unsupported-label"></span></div>' : ''}
                  <div class="mpg-stage" data-stage data-caption="Desktop"></div>
                  <div class="mpg-device" data-device-frame hidden>
                    <div class="mpg-device-body"><div class="mpg-device-screen">
                      <div class="mpg-statusbar"><span>9:41</span><span class="mpg-island"></span>${STATUS_ICONS}</div>
                      <iframe title="${name} on a device" data-frame></iframe>
                    </div></div>
                  </div>
                </div>
                <div class="mpg-code-wrap">
                  <p class="mpg-code-head">${icon('code')}<span>HTML</span><span class="mpg-code-lines" data-lines></span></p>
                  <pre class="mpg-code"><code class="language-xml" data-code-block></code></pre>
                </div>
              </section>`,
              )
              .join('')}
          </div>
        </main>

        <aside class="mpg-inspector" aria-label="Inspector">
          <header class="mpg-inspector-head">
            <h2 id="mpg-props-title">Properties</h2>
            <button type="button" class="mpg-ghost" data-reset>${icon('reset')}<span>Reset</span></button>
          </header>
          <form class="mpg-props" id="mpg-panel" aria-labelledby="mpg-props-title" data-controls></form>
        </aside>
      </div>`;
    this.#bind();
  }

  #bind() {
    const { signal } = this.#controller;
    const on = (target, type, fn) => target.addEventListener(type, fn, { signal });
    const s = this.#state;

    const versionEl = this.$('[data-site-version]');
    const setVersion = () => {
      const v = window.Molaris?.version ?? PLAYGROUND_SITE.version;
      if (versionEl) versionEl.textContent = `v${v}`;
    };
    setVersion();
    customElements.whenDefined('m-banner').then(setVersion);

    // Sidebar
    const search = this.$('[data-search]');
    on(search, 'input', () => {
      s.query = search.value.trim().toLowerCase();
      this.#renderNav();
    });
    on(search, 'keydown', (e) => {
      const first = this.$('[data-nav] [data-component]');
      if (e.key === 'Enter' && first) this.#select(first.dataset.component);
    });
    on(this.$('[data-nav]'), 'click', (e) => {
      const item = e.target.closest('[data-component]');
      if (item) this.#select(item.dataset.component);
    });
    // Toolbar
    this.querySelectorAll('[data-seg]').forEach((group) =>
      on(group, 'click', (e) => {
        const button = e.target.closest('[data-value]');
        if (!button) return;
        s[group.dataset.seg] = button.dataset.value;
        this.#syncChrome();
        if (group.dataset.seg === 'background') this.#postToFrames();
        this.#save();
      }),
    );
    on(this.$('[data-toggle="code"]'), 'click', () => {
      s.code = !s.code;
      this.#syncChrome();
      this.#renderCode();
      this.#save();
    });
    on(this.$('[data-toggle="theme"]'), 'click', () => {
      s.theme = document.documentElement.dataset.mpgTheme === 'dark' ? 'light' : 'dark';
      this.#syncChrome();
      this.#save();
    });

    // Menus: one open at a time; outside presses and Escape close them.
    this.querySelectorAll('[data-menu-button]').forEach((button) =>
      on(button, 'click', () => {
        const name = button.dataset.menuButton;
        this.#openMenu(this.$(`[data-menu="${name}"]`).hidden ? name : null);
      }),
    );
    on(document, 'pointerdown', (e) => {
      if (!e.target.closest?.('.mpg-pop-wrap')) this.#openMenu(null);
    });
    on(document, 'keydown', (e) => {
      if (e.key === 'Escape') {
        const exBtn = this.$('.pg-examples-btn');
        if (exBtn?.getAttribute('aria-expanded') === 'true') {
          setExamplesOpen(false);
          exBtn.focus();
          return;
        }
        this.#openMenu(null);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (e.target.closest?.('.search-btn')) return;
        e.preventDefault();
        search.focus();
        search.select();
      }
    });
    on(this.$('[data-menu="viewport"]'), 'click', (e) => {
      const option = e.target.closest('[data-device-option]');
      if (!option) return;
      s.device = option.dataset.deviceOption;
      this.#openMenu(null);
      this.#applyDevice();
    });
    this.querySelectorAll('[data-opt]').forEach((input) =>
      on(input, 'change', () => {
        s[input.dataset.opt] = input.checked;
        this.#applyDevice();
      }),
    );
    this.querySelectorAll('[data-open-qr]').forEach((button) =>
      on(button, 'click', (e) => {
        e.stopPropagation();
        this.#openMenu('qr');
      }),
    );

    // Panes
    this.querySelectorAll('[data-copy]').forEach((button) =>
      on(button, 'click', () => this.#copy(button)),
    );
    on(window, 'message', (e) => this.#onFrameMessage(e));
    this.#resize = new ResizeObserver(() => this.#fitDevices());
    this.querySelectorAll('[data-canvas]').forEach((canvas) => this.#resize.observe(canvas));

    const setExamplesOpen = (open) => {
      const menu = this.$('.pg-examples-menu');
      const btn = this.$('.pg-examples-btn');
      if (!menu || !btn) return;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    };
    on(this.$('.pg-examples-btn'), 'click', (e) => {
      e.stopPropagation();
      setExamplesOpen(this.$('.pg-examples-menu')?.hidden ?? true);
    });
    on(document, 'click', (e) => {
      if (!e.target.closest?.('.pg-examples')) setExamplesOpen(false);
    });
    on(this.$('[data-presets]'), 'click', (e) => {
      const button = e.target.closest('[data-preset]');
      if (button) {
        this.#applyPreset(button.dataset.preset);
        setExamplesOpen(false);
        this.$('.pg-examples-btn')?.focus();
      }
    });

    // Props
    on(this.$('[data-reset]'), 'click', () => {
      this.#applyPreset(PRESETS[s.component]?.[0]?.id ?? null);
    });
  }

  /** Reflects the state on the app root and the toolbar controls. */
  #syncChrome() {
    const s = this.#state;
    const app = this.$('.mpg-app');
    const device = this.#device();
    Object.assign(app.dataset, {
      layout: 'split',
      bg: s.background,
      code: String(s.code),
      device: device ? 'on' : 'none',
      withDesktop: String(Boolean(device) && s.withDesktop),
    });
    this.querySelectorAll('[data-seg]').forEach((group) =>
      group.querySelectorAll('[data-value]').forEach((b) => {
        b.setAttribute('aria-checked', String(b.dataset.value === s[group.dataset.seg]));
      }),
    );
    this.$('[data-toggle="code"]').setAttribute('aria-pressed', String(s.code));
    const dark = applyTheme(s.theme);
    const theme = this.$('[data-toggle="theme"]');
    theme.innerHTML = icon(dark ? 'sun' : 'moon');
    theme.dataset.tip = dark ? 'Light mode' : 'Dark mode';
    theme.setAttribute('aria-label', theme.dataset.tip);
    const d = DEVICES[s.device];
    this.$('[data-viewport-icon]').innerHTML = icon(d.icon);
    this.$('[data-viewport-label]').textContent = device ? `${d.label} · ${device.width}` : d.label;
    this.querySelectorAll('[data-device-option]').forEach((b) =>
      b.setAttribute('aria-checked', String(b.dataset.deviceOption === s.device)),
    );
    this.querySelectorAll('[data-opt]').forEach((input) => {
      input.checked = Boolean(s[input.dataset.opt]);
      input.disabled = !device;
    });
    this.querySelectorAll('[data-needs-device]').forEach((row) =>
      row.classList.toggle('is-disabled', !device),
    );
  }

  #openMenu(name) {
    // The toolbar's own menus only: demos on the stage use data-menu too (the search field's popover content).
    this.querySelectorAll('[data-menu]').forEach((menu) => {
      if (menu.closest('[data-stage]')) return;
      const open = menu.dataset.menu === name;
      menu.hidden = !open;
      this.$(`[data-menu-button="${menu.dataset.menu}"]`)?.setAttribute(
        'aria-expanded',
        String(open),
      );
    });
    if (name === 'qr') this.#renderQr();
  }

  async #copy(button) {
    try {
      await navigator.clipboard.writeText(formatMarkup(this.#markup[button.dataset.copy]));
      button.innerHTML = icon('check');
      button.classList.add('is-done');
      setTimeout(() => {
        button.innerHTML = icon('copy');
        button.classList.remove('is-done');
      }, 1400);
    } catch {
      /* clipboard unavailable */
    }
  }

  async #renderQr() {
    const url = new URL(location.href);
    url.searchParams.set('c', this.#state.component);
    this.$('[data-qr-url]').textContent = url.href;
    const box = this.$('[data-qr-code]');
    const QRCode = await loadQr();
    box.innerHTML = QRCode
      ? await QRCode.toString(url.href, {
          type: 'svg',
          margin: 0,
          errorCorrectionLevel: 'M',
          color: { dark: '#17171c', light: '#ffffff' },
        })
      : '<span>QR code unavailable</span>';
  }

  // ---- devices ------------------------------------------------------------------------------------------

  #device() {
    const d = DEVICES[this.#state.device];
    if (!d?.width) return null;
    return this.#state.landscape
      ? { ...d, width: d.height, height: d.width, bar: Math.min(d.bar, 20), island: false }
      : d;
  }

  #applyDevice() {
    this.#syncChrome();
    this.#renderDevices();
    this.#update();
  }

  /** Device mode renders each side in a device-sized frame; beside the desktop render when asked. */
  #renderDevices() {
    const device = this.#device();
    const both = Boolean(device) && this.#state.withDesktop;
    for (const side of Object.keys(SIDES)) {
      const pane = this.#pane(side);
      const box = pane.querySelector('[data-device-frame]');
      const frame = pane.querySelector('[data-frame]');
      pane.querySelector('[data-stage]').hidden = Boolean(device) && !both;
      box.hidden = !device;
      if (!device) continue;
      box.dataset.caption = `${device.label} · ${device.width} × ${device.height}`;
      box.classList.toggle('is-tablet', device.width >= 600 && device.height >= 600);
      box.classList.toggle('has-island', Boolean(device.island));
      box.style.setProperty('--mpg-dw', `${device.width}px`);
      box.style.setProperty('--mpg-dh', `${device.height}px`);
      box.style.setProperty('--mpg-bar', `${device.bar}px`);
      if (!frame.srcdoc) {
        this.#ready[side] = false;
        frame.srcdoc = frameDocument(side);
      }
    }
    this.#fitDevices();
  }

  /** Scales each device down to fit its canvas, keeping its CSS size. */
  #fitDevices() {
    const device = this.#device();
    if (!device) return;
    for (const side of Object.keys(SIDES)) {
      const canvas = this.#pane(side).querySelector('[data-canvas]');
      const styles = getComputedStyle(canvas);
      const besideDesktop = this.#state.withDesktop ? DESKTOP_MIN + 32 : 0;
      const room =
        canvas.clientWidth -
        parseFloat(styles.paddingLeft) -
        parseFloat(styles.paddingRight) -
        besideDesktop;
      const scale = Math.min(1, room / (device.width + BEZEL * 2));
      canvas
        .querySelector('[data-device-frame]')
        .style.setProperty('--mpg-scale', String(Math.max(0.3, scale)));
    }
  }

  #postToFrames() {
    const s = this.#state;
    if (!this.#device()) return;
    for (const side of Object.keys(SIDES)) {
      const frame = this.#pane(side).querySelector('[data-frame]');
      if (this.#ready[side])
        frame.contentWindow?.postMessage(
          {
            mpg: 'render',
            component: s.component,
            values: s.values[s.component],
            background: s.background,
          },
          '*',
        );
    }
  }

  #onFrameMessage(e) {
    if (!e.data?.mpg) return;
    const side = Object.keys(SIDES).find(
      (k) => this.#pane(k).querySelector('[data-frame]').contentWindow === e.source,
    );
    if (!side) return;
    if (e.data.mpg === 'ready') {
      this.#ready[side] = true;
      this.#postToFrames();
    }
  }

  // ---- components ---------------------------------------------------------------------------------------

  #renderNav() {
    const s = this.#state;
    const q = s.query;
    const matches = (key) =>
      !q || key.includes(q) || COMPONENTS[key].label.toLowerCase().includes(q);
    const listed = new Set(GROUPS.flatMap(([, , keys]) => keys));
    const groups = GROUPS.map(([name, , keys]) => [
      name,
      keys.filter((k) => k in COMPONENTS && matches(k)),
    ]);
    const others = Object.keys(COMPONENTS).filter((k) => !listed.has(k) && matches(k));
    if (others.length) groups.push(['Other', others]);
    const html = groups
      .filter(([, keys]) => keys.length)
      .map(
        ([name, keys]) => `
      <div class="mpg-nav-group">
        <p class="mpg-nav-label">${name}</p>
        ${keys
          .map((k) => {
            return `<button type="button" class="mpg-nav-item" data-component="${k}" aria-current="${k === s.component ? 'page' : 'false'}">${icon(k)}<span class="mpg-nav-text">${esc(COMPONENTS[k].label)}</span></button>`;
          })
          .join('')}
      </div>`,
      )
      .join('');
    this.$('[data-nav]').innerHTML =
      html || `<p class="mpg-empty">${icon('search')}No component matches “${esc(q)}”</p>`;
  }

  #select(key) {
    const s = this.#state;
    s.component = key;
    const url = new URL(location.href);
    url.searchParams.set('c', key);
    history.replaceState(null, '', url);
    this.#renderNav();
    const comp = COMPONENTS[key];
    const [group] = groupOf(key);
    this.$('[data-hero-icon]').innerHTML = icon(key);
    this.$('[data-crumb]').textContent = group;
    this.$('[data-title]').textContent = comp.label;
    this.$('[data-about]').textContent = ABOUT[key] ?? '';
    this.#applyPreset(PRESETS[key]?.[0]?.id ?? null);
  }

  // ---- presets ------------------------------------------------------------------------------------------

  #presetValues(preset) {
    return { ...defaults()[this.#state.component], ...preset.values };
  }

  /** The preset the current props match, if any. */
  #activePreset() {
    const values = this.#state.values[this.#state.component];
    return (
      (PRESETS[this.#state.component] ?? []).find((preset) => {
        const wanted = this.#presetValues(preset);
        return Object.keys(wanted).every((k) => String(wanted[k]) === String(values[k]));
      }) ?? null
    );
  }

  #applyPreset(id) {
    const s = this.#state;
    const preset = (PRESETS[s.component] ?? []).find((p) => p.id === id);
    s.values[s.component] = preset ? this.#presetValues(preset) : defaults()[s.component];
    this.#renderControls();
    this.#update();
    this.#renderPresets();
  }

  #renderPresets() {
    const presets = PRESETS[this.#state.component] ?? [];
    const active = this.#activePreset();
    const examples = this.$('.pg-examples');
    if (examples) examples.hidden = !presets.length;
    const label = this.$('.pg-examples-v');
    if (label) label.textContent = active?.label ?? 'Custom';
    this.$('[data-presets]').innerHTML =
      presets
        .map(
          (p) =>
            `<button type="button" class="mpg-preset" role="radio" aria-checked="${p === active}" data-preset="${p.id}">${esc(p.label)}</button>`,
        )
        .join('') +
      (active
        ? ''
        : '<span class="mpg-preset mpg-preset--custom" aria-current="true">Custom</span>');
    this.$('[data-preset-about]').textContent =
      active?.about ?? 'Your own combination of props. Pick a use case to start from one again.';
    // The page link carries the use case, so a shared link or the phone QR opens the same view.
    const url = new URL(location.href);
    if (active && active !== presets[0]) url.searchParams.set('p', active.id);
    else url.searchParams.delete('p');
    history.replaceState(null, '', url);
    if (!this.$('[data-menu="qr"]').hidden) this.#renderQr();
  }

  // ---- props --------------------------------------------------------------------------------------------

  #renderControls() {
    const s = this.#state;
    const comp = COMPONENTS[s.component];
    const values = s.values[s.component];
    const form = this.$('[data-controls]');
    const shown = (o) => (o === '' ? 'none' : o);
    const field = (c) => {
      const id = `mpg-${s.component}-${c.key}`;
      const note = c.note
        ? `<span class="mpg-hint" tabindex="0" role="note" aria-label="${esc(c.note)}" data-tip="${esc(c.note)}">${icon('info')}</span>`
        : '';
      if (c.type === 'bool') {
        return `<label class="mpg-prop mpg-prop--bool" for="${id}"><span class="mpg-prop-label">${esc(c.label)}${note}</span><input type="checkbox" class="mpg-switch" id="${id}" data-key="${c.key}" ${values[c.key] ? 'checked' : ''}></label>`;
      }
      let input;
      if (
        c.type === 'select' &&
        c.options.length <= 3 &&
        c.options.every((o) => String(o).length <= 9)
      ) {
        input = `<div class="mpg-seg mpg-seg--full" role="radiogroup" aria-labelledby="${id}-label" data-key="${c.key}">${c.options.map((o) => `<button type="button" role="radio" aria-checked="${String(values[c.key]) === o}" data-value="${esc(o)}">${esc(shown(o))}</button>`).join('')}</div>`;
      } else if (c.type === 'select') {
        input = `<select class="mpg-input mpg-select" id="${id}" data-key="${c.key}">${c.options.map((o) => `<option value="${esc(o)}" ${String(values[c.key]) === o ? 'selected' : ''}>${esc(shown(o))}</option>`).join('')}</select>`;
      } else if (c.type === 'textarea') {
        input = `<textarea class="mpg-input" id="${id}" data-key="${c.key}" rows="3">${esc(values[c.key])}</textarea>`;
      } else {
        input = `<input type="text" class="mpg-input" id="${id}" data-key="${c.key}" value="${esc(values[c.key])}" spellcheck="false" placeholder="Empty">`;
      }
      return `<div class="mpg-prop"><span class="mpg-prop-label"><label id="${id}-label" for="${id}">${esc(c.label)}</label>${note}</span>${input}</div>`;
    };
    const all = comp.controls.filter((c) => !c.when || c.when(values));
    const previewControls = all.filter((c) => c.preview);
    const visible = all;
    const props = all.filter((c) => !c.preview);
    const shared = props.filter((c) => !c.mOnly);
    const extras = props.filter((c) => c.mOnly);
    // Every prop is shown at once, top to bottom: Molaris additions first (in Molaris color), the shared props
    // in groups by what they do, then the preview-only settings. Sections are headings, not toggles.
    const section = (id, title, list, extra = '', intro = '') =>
      list.length
        ? `
      <section class="mpg-section${extra}" data-section="${id}" aria-labelledby="mpg-sec-${id}">
        <h3 class="mpg-section-head" id="mpg-sec-${id}"><span>${title}</span><span class="mpg-count">${list.length}</span></h3>
        ${intro ? `<p class="mpg-tab-note">${intro}</p>` : ''}
        <div class="mpg-section-body">${list.map(field).join('')}</div>
      </section>`
        : '';
    const grouped = PROP_GROUPS.map(([id, title]) => [
      id,
      title,
      shared.filter((c) => propGroup(c.key) === id),
    ]);
    form.innerHTML =
      section('molaris', 'Molaris additions', extras, ' mpg-section--m') +
      grouped.map(([id, title, list]) => section(id, title, list)).join('') +
      section(
        'preview',
        'Preview',
        previewControls,
        ' mpg-section--preview',
        'Only changes how the preview looks. Not part of the code.',
      );
    const shownKeys = () =>
      visible.length === comp.controls.filter((c) => !c.when || c.when(values)).length &&
      visible.every((c) => !c.when || c.when(values));
    const commit = (key, value) => {
      values[key] = value;
      this.#update();
      // Settings that depend on this one appear or go away.
      if (!shownKeys()) this.#renderControls();
      this.#renderPresets();
    };
    form.oninput = form.onchange = (e) => {
      const el = e.target.closest('input[data-key], select[data-key], textarea[data-key]');
      if (el) commit(el.dataset.key, el.type === 'checkbox' ? el.checked : el.value);
    };
    form.onclick = (e) => {
      const button = e.target.closest('.mpg-seg[data-key] [data-value]');
      if (!button) return;
      button.parentElement
        .querySelectorAll('[data-value]')
        .forEach((b) => b.setAttribute('aria-checked', String(b === button)));
      commit(button.parentElement.dataset.key, button.dataset.value);
    };
    form.onsubmit = (e) => e.preventDefault();
  }

  // ---- stage --------------------------------------------------------------------------------------------

  #update(waited = false) {
    const s = this.#state;
    const comp = COMPONENTS[s.component];
    const values = effective(comp, s.values[s.component]);
    const inline = !this.#device() || s.withDesktop;
    // Until Polaris and Molaris define every element the markup uses, the stages wait; see whenDefined().
    const pending =
      inline && !waited
        ? Object.keys(SIDES).flatMap((side) => undefinedTags(stageMarkup(comp, side, values)))
        : [];
    const ready = pending.length === 0;
    const token = (this.#pendingUpdate = ready ? null : Symbol('update'));
    if (!ready)
      whenDefined(pending).then(() => this.#pendingUpdate === token && this.#update(true));
    for (const side of Object.keys(SIDES)) {
      const pane = this.#pane(side);
      const markup = stageMarkup(comp, side, values);
      this.#markup[side] = codeMarkup(comp, side, values);
      pane.querySelector('[data-tag]').textContent =
        comp.tagFor?.(side) ?? `<${side}-${s.component}>`;
      const stage = pane.querySelector('[data-stage]');
      this.#wiring[side]?.abort();
      setMarkup(stage, inline && ready ? markup : '');
      if (comp.wire && inline && ready) {
        this.#wiring[side] = new AbortController();
        comp.wire(stage, side, this.#wiring[side].signal);
      }
    }
    this.#renderUnsupported(comp, values);
    this.#postToFrames();
    this.#renderCode();
    this.#save();
  }

  /** Over the Polaris side: hatching and the Molaris additions in use, which only the Molaris side shows. */
  #renderUnsupported(comp, values) {
    const used = comp.controls.filter(
      (c) =>
        !c.preview &&
        (!c.when || c.when(values)) &&
        ((c.mOnly && values[c.key] !== c.value) || c.mOnlyValues?.includes(values[c.key])),
    );
    const pane = this.#pane('s');
    const cover = pane.querySelector('[data-unsupported]');
    cover.hidden = used.length === 0;
    pane.toggleAttribute('data-unsupported', used.length > 0);
    cover.querySelector('.mpg-unsupported-label').textContent = used.length
      ? `Molaris adds: ${used.map((c) => c.label).join(', ')}`
      : '';
  }

  async #renderCode() {
    if (!this.#state.code) return;
    const texts = Object.fromEntries(
      Object.keys(SIDES).map((side) => [side, formatMarkup(this.#markup[side])]),
    );
    const hljs = await loadHighlighter();
    for (const side of Object.keys(SIDES)) {
      const pane = this.#pane(side);
      const block = pane.querySelector('[data-code-block]');
      if (hljs) block.innerHTML = hljs.highlight(texts[side], { language: 'xml' }).value;
      else block.textContent = texts[side];
      const lines = texts[side].split('\n').length;
      pane.querySelector('[data-lines]').textContent = `${lines} ${lines === 1 ? 'line' : 'lines'}`;
    }
  }
}

customElements.define('molaris-playground', MolarisPlayground);

export const PLAYGROUND_TAG = 'molaris-playground';

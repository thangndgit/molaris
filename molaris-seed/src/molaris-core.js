// molaris-core: Polaris token bridge, shared stylesheets, Polaris readiness and the tone registry.
// Other Molaris modules use only the exports below; the token detector, sheet cache and instance set stay private.
const VERSION = '0.8.0';
const HAS_DOM = typeof window !== 'undefined' && typeof customElements !== 'undefined';

/** Polaris' responsive condition: wide screen OR mouse/trackpad. */
const DESKTOP_QUERY = '(min-width: 48rem), (pointer: fine)';

// ---------------------------------------------------------------------------------------------------------
// Tokens: Polaris custom properties carry a build suffix (--p-color-bg-surface-6e076). "§" in our CSS is
// replaced with it. Detected from the page's token sheet; re-checked once Polaris has booted.
// ---------------------------------------------------------------------------------------------------------
const FALLBACK_SUFFIX = '-6e076';
const tokens = {
  suffix: FALLBACK_SUFFIX,
  found: false,
  detect() {
    if (this.found || !HAS_DOM) return this.found;
    // The suffix is a build hash: 4-8 lowercase characters with at least one digit (so -hover never matches).
    const re = /--p-color-bg-surface(-(?=[a-z]*\d)[0-9a-z]{4,8}):/;
    const sheets = [...(document.adoptedStyleSheets || []), ...Array.from(document.styleSheets)];
    for (const sheet of sheets) {
      let rules;
      try { rules = sheet.cssRules; } catch { continue; }
      for (const rule of rules) {
        const m = re.exec(rule.cssText);
        if (m) {
          this.suffix = m[1];
          this.found = true;
          return true;
        }
      }
    }
    // Sheets we can't read (cross-origin) or tokens set inline: the root's computed custom properties.
    const style = getComputedStyle(document.documentElement);
    for (let i = 0; i < style.length; i++) {
      const m = /^--p-color-bg-surface(-(?=[a-z]*\d)[0-9a-z]{4,8})$/.exec(style[i]);
      if (m) {
        this.suffix = m[1];
        this.found = true;
        return true;
      }
    }
    return false;
  },
};

/** `var(--p-<name>§, fallback)` */
const p = (name, fallback) => `var(--p-${name}§, ${fallback})`;

// ---------------------------------------------------------------------------------------------------------
// Styles: one constructed sheet per stylesheet source, shared by every instance and rebuilt in place when the
// suffix is found or tones change.
// ---------------------------------------------------------------------------------------------------------
const CAN_ADOPT = HAS_DOM && 'adoptedStyleSheets' in Document.prototype && 'replaceSync' in CSSStyleSheet.prototype;
const sheets = new Map(); // id -> { source: () => string, sheet }

function resolveCss(css) {
  return css.replaceAll('§', tokens.suffix);
}

function defineSheet(id, source) {
  const entry = { source, sheet: CAN_ADOPT ? new CSSStyleSheet() : null };
  sheets.set(id, entry);
  entry.sheet?.replaceSync(resolveCss(source()));
  return entry;
}

function rebuildSheets() {
  for (const entry of sheets.values()) entry.sheet?.replaceSync(resolveCss(entry.source()));
}

function adoptSheets(root, ids) {
  if (CAN_ADOPT) {
    root.adoptedStyleSheets = ids.map((id) => sheets.get(id).sheet);
    return;
  }
  for (const id of ids) {
    const style = document.createElement('style');
    style.textContent = resolveCss(sheets.get(id).source());
    root.append(style);
  }
}

// ---------------------------------------------------------------------------------------------------------
// Polaris readiness
// ---------------------------------------------------------------------------------------------------------
const ready = !HAS_DOM
  ? Promise.resolve(false)
  : Promise.race([
      customElements.whenDefined('s-icon').then(() => true),
      new Promise((resolve) => setTimeout(() => resolve(false), 6000)),
    ]).then((ok) => {
      if (!tokens.found && tokens.detect() && tokens.suffix !== FALLBACK_SUFFIX) rebuildSheets();
      if (!ok) console.warn('[molaris] Polaris (polaris.js) was not found: s-* parts inside m-* elements will not render.');
      return ok;
    });

// ---------------------------------------------------------------------------------------------------------
// Tones: one palette for every element. Each tone sets --m-tone-* on the host; elements read only those.
// ---------------------------------------------------------------------------------------------------------
const mix = (a, pct, b) => `color-mix(in srgb, ${a} ${pct}%, ${b})`;

const tones = new Map();

function toneVars(t) {
  const surface = t.surface;
  const accent = t.accent;
  const text = t.text ?? 'currentColor';
  const fill = t.fill ?? surface;
  const border = t.border ?? mix(accent, 75, text);
  const onAccent = t.onAccent ?? '#fff';
  const isSparkle = t.badge === 'sparkle';
  return {
    '--m-tone-surface': surface,
    '--m-tone-fill': fill,
    '--m-tone-fill-hover': t.fillHover ?? mix(fill, 85, text),
    '--m-tone-fill-active': t.fillActive ?? mix(fill, 75, text),
    '--m-tone-accent': accent,
    '--m-tone-on-accent': onAccent,
    '--m-tone-text': text,
    '--m-tone-text-secondary': t.textSecondary ?? text,
    '--m-tone-border': border,
    // Fields use a lighter wash of the surface so text stays crisp; hover deepens to the full surface.
    '--m-tone-field-bg': `color-mix(in srgb, var(--m-tone-surface) 55%, #fff)`,
    '--m-tone-field-bg-hover': 'var(--m-tone-surface)',
    // Badge: sparkle sits on the fill (like the banner's action buttons); marks sit on an accent disc.
    '--m-tone-badge-bg': isSparkle ? 'var(--m-tone-fill)' : 'var(--m-tone-accent)',
    '--m-tone-badge-fg': 'var(--m-tone-accent)',
    '--m-tone-badge-glyph': 'var(--m-tone-on-accent)',
    '--m-tone-badge-ring': isSparkle ? mix(border, 45, 'transparent') : 'transparent',
  };
}

function tonesCss() {
  let css = '';
  for (const [name, t] of tones) {
    const vars = Object.entries(toneVars(t)).map(([k, v]) => `${k}: ${v};`).join(' ');
    css += `:host([tone="${name}"]) { ${vars} }\n:host(:state(tone-${name})) { ${vars} }\n`;
  }
  return css;
}

/** Built-in tones, from Polaris' own color roles (light admin fallbacks). */
const BUILTIN_TONES = {
  info: {
    surface: p('color-bg-surface-info', '#d2f6fe'), fill: p('color-bg-fill-info', '#d2f6fe'),
    fillHover: p('color-bg-fill-info-hover', '#b2e9f6'), fillActive: p('color-bg-fill-info-active', '#a0e5f7'),
    accent: p('color-icon-info-accent', '#00b0de'), text: p('color-text-info', '#002c38'),
    textSecondary: p('color-text-info-secondary', 'rgb(1 89 111)'), onAccent: p('color-text-on-accent', '#fff'), badge: 'info',
  },
  success: {
    surface: p('color-bg-surface-success', '#e8fcd9'), fill: p('color-bg-fill-success', '#e8fcd9'),
    fillHover: p('color-bg-fill-success-hover', '#d0f3b7'), fillActive: p('color-bg-fill-success-active', '#c2f59e'),
    accent: p('color-icon-success-accent', '#5ecb10'), text: p('color-text-success', '#0f2400'),
    textSecondary: p('color-text-success-secondary', '#214b03'), onAccent: p('color-text-on-accent', '#fff'), badge: 'check',
  },
  warning: {
    surface: p('color-bg-surface-caution', '#fff5c5'), fill: p('color-bg-fill-caution', '#fff5c5'),
    fillHover: p('color-bg-fill-caution-hover', '#ffef9d'), fillActive: p('color-bg-fill-caution-active', '#ffea7f'),
    accent: p('color-icon-caution-accent', '#ffd607'), text: p('color-text-caution', '#312500'),
    textSecondary: p('color-text-caution-secondary', '#574100'), onAccent: p('color-text-caution-on-accent', '#312500'), badge: 'alert',
  },
  critical: {
    surface: p('color-bg-surface-critical', '#ffe7e6'), fill: p('color-bg-fill-critical', '#ffe7e6'),
    fillHover: p('color-bg-fill-critical-hover', '#ffd0cc'), fillActive: p('color-bg-fill-critical-active', '#fcb5b1'),
    accent: p('color-icon-critical-accent', '#e2221a'), text: p('color-text-critical', '#360200'),
    textSecondary: p('color-text-critical-secondary', 'rgb(126 16 12)'), onAccent: p('color-text-on-accent', '#fff'),
    border: p('color-border-critical', '#e2221a'), badge: 'alert',
  },
  magic: {
    surface: p('color-bg-surface-ai', '#ede6fe'), fill: p('color-bg-fill-ai', '#ede6fe'),
    fillHover: p('color-bg-fill-ai-hover', '#dacff7'), fillActive: p('color-bg-fill-ai-active', '#c9b7f9'),
    accent: p('color-icon-ai-accent', '#7854f6'), text: p('color-text-ai', '#20016f'),
    textSecondary: p('color-text-ai-secondary', '#29028d'), onAccent: p('color-text-on-accent', '#fff'),
    border: p('color-border-ai-secondary', '#9474ff'), badge: 'sparkle',
  },
};
for (const [name, t] of Object.entries(BUILTIN_TONES)) tones.set(name, t);
defineSheet('tones', tonesCss);

const SPARKLE_BIG_INNER = 'M12.004 14.777a5.34 5.34 0 0 1 2.542-2.647 5.305 5.305 0 0 1-2.628-2.548 5.262 5.262 0 0 1-2.488 2.508 5.329 5.329 0 0 1 2.574 2.687Z';
const SPARKLE = '<path d="M5.702 4.253a.625.625 0 0 1 1.096 0l.196.358c.207.378.517.688.895.895l.358.196a.625.625 0 0 1 0 1.097l-.358.196a2.25 2.25 0 0 0-.895.894l-.196.359a.625.625 0 0 1-1.096 0l-.196-.359a2.25 2.25 0 0 0-.895-.894l-.358-.196a.625.625 0 0 1 0-1.097l.358-.196a2.25 2.25 0 0 0 .895-.895l.196-.358Z"/><path fill-rule="evenodd" d="M12.948 7.89c-.18-1.167-1.852-1.19-2.064-.029l-.03.164a3.756 3.756 0 0 1-3.088 3.031c-1.15.189-1.173 1.833-.03 2.054l.105.02a3.824 3.824 0 0 1 3.029 3.029l.032.165c.233 1.208 1.963 1.208 2.196 0l.025-.129a3.836 3.836 0 0 1 3.077-3.045c1.184-.216 1.12-1.928-.071-2.107a3.789 3.789 0 0 1-3.18-3.154Zm-.944 6.887a5.34 5.34 0 0 1 2.542-2.647 5.305 5.305 0 0 1-2.628-2.548 5.262 5.262 0 0 1-2.488 2.508 5.329 5.329 0 0 1 2.574 2.687Z"/>';
const mark = (d) => `<path d="${d}" fill="none" stroke="var(--m-tone-badge-glyph)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (cy) => `<circle cx="10" cy="${cy}" r="1.4" fill="var(--m-tone-badge-glyph)"/>`;
const svg = (inner) => `<svg viewBox="0 0 20 20" aria-hidden="true">${inner}</svg>`;

/** Corner badge glyphs. The sparkle's hollow center gets a soft tint so it reads as a solid icon. */
const BADGES = {
  sparkle: svg(`<path d="${SPARKLE_BIG_INNER}" fill="color-mix(in srgb, currentColor 45%, transparent)"/><g fill="currentColor">${SPARKLE}</g>`),
  info: svg(`${mark('M10 9v5')}${dot(5.8)}`),
  check: svg(mark('m6 10.4 2.7 2.7L14 7.6')),
  alert: svg(`${mark('M10 5.5V11')}${dot(14.4)}`),
};

function badgeFor(tone) {
  const b = tones.get(tone)?.badge;
  if (!b) return BADGES.info;
  return BADGES[b] ?? b;
}

const instances = new Set();

/**
 * Add or replace a tone for every Molaris element. Values are CSS colors (tokens welcome).
 * @param {string} name
 * @param {{surface: string, accent: string, text?: string, textSecondary?: string, fill?: string,
 *          fillHover?: string, fillActive?: string, onAccent?: string, border?: string, badge?: string}} spec
 */
function registerTone(name, spec) {
  if (!name || name === 'auto' || !spec?.surface || !spec?.accent) throw new TypeError('[molaris] registerTone(name, { surface, accent, … }) needs a name, surface and accent.');
  tones.set(name, { badge: 'info', ...spec });
  rebuildSheets();
  for (const el of instances) el.requestRender();
}

// ---------------------------------------------------------------------------------------------------------
// Narrow accessors for the other modules
// ---------------------------------------------------------------------------------------------------------
/** Re-detects the Polaris token suffix (once) and rebuilds every sheet if it differs from the fallback. */
function ensureTokens() {
  if (!tokens.found && tokens.detect() && tokens.suffix !== FALLBACK_SUFFIX) rebuildSheets();
}
const hasTone = (name) => tones.has(name);
const getTone = (name) => tones.get(name);
const toneNames = () => [...tones.keys()];
/** Connected elements re-render when a tone is registered. */
const trackInstance = (el) => instances.add(el);
const untrackInstance = (el) => instances.delete(el);

// ---------------------------------------------------------------------------------------------------------
// Scrollbars: the Polaris scroll-box look (s-internal-scroll-box). A thin rounded thumb inset in a transparent
// track, colored by the color-scrollbar-thumb-* tokens: default, darker while the box is hovered or focused,
// darker again on the thumb itself and when pressed. "spacious" is the popover variant (16px track, 6px inset).
// Chrome ignores ::-webkit-scrollbar once scrollbar-color is set, so the box keeps scrollbar-color: initial and
// Firefox gets scrollbar-width / scrollbar-color instead. The thumb color is a registered property so it fades.
// ---------------------------------------------------------------------------------------------------------
if (HAS_DOM && globalThis.CSS?.registerProperty) {
  try {
    CSS.registerProperty({ name: '--m-scroll-thumb', syntax: '<color>', inherits: true, initialValue: 'transparent' });
  } catch { /* already registered (another copy of Molaris) */ }
}

/** CSS that gives `selector` the Polaris scrollbar. */
const scrollbarCss = (selector, { spacious = false } = {}) => {
  const track = spacious ? '16px' : '10px';
  const inset = spacious ? '6px' : '3px';
  const transparent = p('color-bg-surface-transparent', 'rgba(0,0,0,0)');
  const thumb = p('color-scrollbar-thumb-bg', 'rgba(181,181,181,1)');
  const thumbHover = p('color-scrollbar-thumb-bg-hover', 'rgba(138,138,138,1)');
  return `
${selector} {
  --m-scroll-thumb-default: ${thumb};
  --m-scroll-thumb-box-hover: ${thumbHover};
  --m-scroll-thumb-hover: ${p('color-scrollbar-thumb-hover', 'rgba(97,97,97,1)')};
  --m-scroll-thumb-active: ${p('color-scrollbar-thumb-active', 'rgba(74,74,74,1)')};
  --m-scroll-thumb: var(--m-scroll-thumb-default);
  transition: --m-scroll-thumb ${p('motion-duration-150', '150ms')} ${p('motion-ease-in-out', 'cubic-bezier(.42,0,.58,1)')};
  scrollbar-color: initial;
}
${selector}::-webkit-scrollbar-thumb { --m-scroll-thumb: inherit; }
@media (prefers-reduced-motion: no-preference) { ${selector} { scroll-behavior: smooth; } }
@media (pointer: fine) {
  ${selector}::-webkit-scrollbar { width: ${track}; height: ${track}; }
  ${selector}::-webkit-scrollbar-thumb {
    background: var(--m-scroll-thumb);
    border-radius: ${p('border-radius-full', '624.9375rem')};
    border: ${inset} solid ${transparent};
    background-clip: content-box;
  }
  @media (forced-colors: active) { ${selector}::-webkit-scrollbar-thumb { border-width: 5px; } }
  ${selector}:is(:hover, :focus-within, :focus-visible) { --m-scroll-thumb: var(--m-scroll-thumb-box-hover); }
  ${selector}::-webkit-scrollbar-thumb:hover { --m-scroll-thumb: var(--m-scroll-thumb-hover); }
  ${selector}::-webkit-scrollbar-thumb:active { --m-scroll-thumb: var(--m-scroll-thumb-active); }
  ${selector}::-webkit-scrollbar-corner { background: ${transparent}; }
  @supports (-moz-appearance: none) {
    ${selector} { scrollbar-width: thin; scrollbar-color: ${thumb} ${transparent}; }
    @media (hover) { ${selector}:is(:hover, :focus-within, :focus-visible) { scrollbar-color: ${thumbHover} ${transparent}; } }
  }
}`;
};

export {
  VERSION, HAS_DOM, DESKTOP_QUERY, ready, p, scrollbarCss, defineSheet, adoptSheets, ensureTokens,
  toneVars, hasTone, getTone, toneNames, registerTone, badgeFor, trackInstance, untrackInstance,
};

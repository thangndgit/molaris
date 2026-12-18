/**
 * Polaris token bridge, shared stylesheets, Polaris readiness and the tone registry.
 * Other Molaris modules use only the exports below; the token detector, sheet cache and
 * instance set stay private.
 */
import { VERSION } from '../version.js';
import { css } from './literals.js';

export { VERSION };

export const HAS_DOM = typeof window !== 'undefined' && typeof customElements !== 'undefined';

/** Polaris' responsive condition: wide screen OR mouse/trackpad. */
export const DESKTOP_QUERY = '(min-width: 48rem), (pointer: fine)';

const FALLBACK_SUFFIX = '-6e076';

const tokens = {
  suffix: FALLBACK_SUFFIX,
  found: false,
  detect(): boolean {
    if (this.found || !HAS_DOM) return this.found;
    // The suffix is a build hash: 4-8 lowercase characters with at least one digit (so -hover never matches).
    const re = /--p-color-bg-surface(-(?=[a-z]*\d)[0-9a-z]{4,8}):/;
    const sheets = [...(document.adoptedStyleSheets || []), ...Array.from(document.styleSheets)];
    for (const sheet of sheets) {
      let rules: CSSRuleList;
      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }
      for (const rule of rules) {
        const m = re.exec(rule.cssText);
        if (m?.[1]) {
          this.suffix = m[1];
          this.found = true;
          return true;
        }
      }
    }
    // Sheets we can't read (cross-origin) or tokens set inline: the root's computed custom properties.
    const style = getComputedStyle(document.documentElement);
    for (let i = 0; i < style.length; i++) {
      const m = /^--p-color-bg-surface(-(?=[a-z]*\d)[0-9a-z]{4,8})$/.exec(style[i]!);
      if (m?.[1]) {
        this.suffix = m[1];
        this.found = true;
        return true;
      }
    }
    return false;
  },
};

/** `var(--p-<name>§, fallback)` — `§` is replaced with the detected Polaris token suffix. */
export const p = (name: string, fallback: string): string => `var(--p-${name}§, ${fallback})`;

const CAN_ADOPT =
  HAS_DOM && 'adoptedStyleSheets' in Document.prototype && 'replaceSync' in CSSStyleSheet.prototype;

type SheetEntry = {
  source: () => string;
  /** The sheet for the main document. */
  sheet: CSSStyleSheet | null;
  /** Sheets built for other documents (an iframe an element moved into), one per document. */
  foreign: WeakMap<Document, CSSStyleSheet>;
};

const sheets = new Map<string, SheetEntry>();
/** Documents that got their own sheets, so a rebuild reaches them too. */
const foreignDocs = new Set<WeakRef<Document>>();
/** Shadow roots that fell back to <style> elements, by the ids they hold. */
const MARK = 'data-molaris-sheet';

function resolveCss(css: string): string {
  return css.replaceAll('§', tokens.suffix);
}

export function defineSheet(id: string, source: () => string): SheetEntry {
  const entry: SheetEntry = {
    source,
    sheet: CAN_ADOPT ? new CSSStyleSheet() : null,
    foreign: new WeakMap(),
  };
  sheets.set(id, entry);
  entry.sheet?.replaceSync(resolveCss(source()));
  return entry;
}

function rebuildSheets(): void {
  for (const entry of sheets.values()) {
    const text = resolveCss(entry.source());
    entry.sheet?.replaceSync(text);
    for (const ref of foreignDocs) {
      const doc = ref.deref();
      if (!doc) foreignDocs.delete(ref);
      else entry.foreign.get(doc)?.replaceSync(text);
    }
  }
}

/**
 * The constructed sheet for this document: a constructed sheet can only be adopted in the document
 * whose window built it, so another document (an iframe, a modal's document) gets its own copy.
 * Null when that document can't build one (no window), so the root falls back to <style>.
 */
function sheetFor(id: string, doc: Document): CSSStyleSheet | null {
  const entry = sheets.get(id)!;
  if (!CAN_ADOPT) return null;
  if (doc === document) return entry.sheet;
  let sheet = entry.foreign.get(doc);
  if (sheet) return sheet;
  const Sheet = (doc.defaultView as (Window & typeof globalThis) | null)?.CSSStyleSheet;
  if (!Sheet || !('replaceSync' in Sheet.prototype)) return null;
  try {
    sheet = new Sheet();
    sheet.replaceSync(resolveCss(entry.source()));
  } catch {
    return null;
  }
  entry.foreign.set(doc, sheet);
  foreignDocs.add(new WeakRef(doc));
  return sheet;
}

export function adoptSheets(root: ShadowRoot, ids: string[]): void {
  const doc = root.ownerDocument ?? document;
  root.querySelectorAll(`style[${MARK}]`).forEach((el) => el.remove());
  const adopted = ids.map((id) => sheetFor(id, doc));
  if (adopted.every((sheet): sheet is CSSStyleSheet => sheet !== null)) {
    root.adoptedStyleSheets = adopted;
    return;
  }
  if (CAN_ADOPT) root.adoptedStyleSheets = [];
  const styles = ids.map((id) => {
    const style = doc.createElement('style');
    style.setAttribute(MARK, id);
    style.textContent = resolveCss(sheets.get(id)!.source());
    return style;
  });
  root.prepend(...styles);
}

export const ready: Promise<boolean> = !HAS_DOM
  ? Promise.resolve(false)
  : Promise.race([
      customElements.whenDefined('s-icon').then(() => true),
      new Promise<boolean>((resolve) => {
        setTimeout(() => resolve(false), 6000);
      }),
    ]).then((ok) => {
      if (!tokens.found && tokens.detect() && tokens.suffix !== FALLBACK_SUFFIX) rebuildSheets();
      if (!ok) {
        console.warn(
          '[molaris] Polaris (polaris.js) was not found: s-* parts inside m-* elements will not render.',
        );
      }
      return ok;
    });

const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`;

export type ToneSpec = {
  surface: string;
  accent: string;
  text?: string;
  textSecondary?: string;
  fill?: string;
  fillHover?: string;
  fillActive?: string;
  onAccent?: string;
  border?: string;
  /** Built-in glyph key or raw SVG markup. */
  badge?: string;
};

const tones = new Map<string, ToneSpec>();

export function toneVars(t: ToneSpec): Record<string, string> {
  const surface = t.surface;
  const accent = t.accent;
  const text = t.text ?? 'currentColor';
  const fill = t.fill ?? surface;
  const border = t.border ?? mix(accent, 75, text);
  const onAccent = t.onAccent ?? '#fff';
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
    '--m-tone-field-bg': `color-mix(in srgb, var(--m-tone-surface) 55%, #fff)`,
    '--m-tone-field-bg-hover': 'var(--m-tone-surface)',
    '--m-tone-badge-bg': 'var(--m-tone-accent)',
    '--m-tone-badge-fg': 'var(--m-tone-accent)',
    '--m-tone-badge-glyph': 'var(--m-tone-on-accent)',
    '--m-tone-badge-ring': 'transparent',
  };
}

function tonesCss(): string {
  let css = '';
  for (const [name, t] of tones) {
    const vars = Object.entries(toneVars(t))
      .map(([k, v]) => `${k}: ${v};`)
      .join(' ');
    css += `:host([tone="${name}"]) { ${vars} }\n:host(:state(tone-${name})) { ${vars} }\n`;
  }
  return css;
}

/** Built-in tones, from Polaris' own color roles (light admin fallbacks). */
export const BUILTIN_TONES: Record<string, ToneSpec> = {
  info: {
    surface: p('color-bg-surface-info', '#d2f6fe'),
    fill: p('color-bg-fill-info', '#d2f6fe'),
    fillHover: p('color-bg-fill-info-hover', '#b2e9f6'),
    fillActive: p('color-bg-fill-info-active', '#a0e5f7'),
    accent: p('color-icon-info-accent', '#00b0de'),
    text: p('color-text-info', '#002c38'),
    textSecondary: p('color-text-info-secondary', 'rgb(1 89 111)'),
    onAccent: p('color-text-on-accent', '#fff'),
    badge: 'info',
  },
  success: {
    surface: p('color-bg-surface-success', '#e8fcd9'),
    fill: p('color-bg-fill-success', '#e8fcd9'),
    fillHover: p('color-bg-fill-success-hover', '#d0f3b7'),
    fillActive: p('color-bg-fill-success-active', '#c2f59e'),
    accent: p('color-icon-success-accent', '#5ecb10'),
    text: p('color-text-success', '#0f2400'),
    textSecondary: p('color-text-success-secondary', '#214b03'),
    onAccent: p('color-text-on-accent', '#fff'),
    badge: 'check',
  },
  warning: {
    surface: p('color-bg-surface-caution', '#fff5c5'),
    fill: p('color-bg-fill-caution', '#fff5c5'),
    fillHover: p('color-bg-fill-caution-hover', '#ffef9d'),
    fillActive: p('color-bg-fill-caution-active', '#ffea7f'),
    accent: p('color-icon-caution-accent', '#ffd607'),
    text: p('color-text-caution', '#312500'),
    textSecondary: p('color-text-caution-secondary', '#574100'),
    onAccent: p('color-text-caution-on-accent', '#312500'),
    badge: 'alert',
  },
  critical: {
    surface: p('color-bg-surface-critical', '#ffe7e6'),
    fill: p('color-bg-fill-critical', '#ffe7e6'),
    fillHover: p('color-bg-fill-critical-hover', '#ffd0cc'),
    fillActive: p('color-bg-fill-critical-active', '#fcb5b1'),
    accent: p('color-icon-critical-accent', '#e2221a'),
    text: p('color-text-critical', '#360200'),
    textSecondary: p('color-text-critical-secondary', 'rgb(126 16 12)'),
    onAccent: p('color-text-on-accent', '#fff'),
    border: p('color-border-critical', '#e2221a'),
    badge: 'alert',
  },
  magic: {
    surface: p('color-bg-surface-ai', '#ede6fe'),
    fill: p('color-bg-fill-ai', '#ede6fe'),
    fillHover: p('color-bg-fill-ai-hover', '#dacff7'),
    fillActive: p('color-bg-fill-ai-active', '#c9b7f9'),
    accent: p('color-icon-ai-accent', '#7854f6'),
    text: p('color-text-ai', '#20016f'),
    textSecondary: p('color-text-ai-secondary', '#29028d'),
    onAccent: p('color-text-on-accent', '#fff'),
    border: p('color-border-ai-secondary', '#9474ff'),
    badge: 'sparkle',
  },
};

for (const [name, t] of Object.entries(BUILTIN_TONES)) tones.set(name, t);
defineSheet('tones', tonesCss);

// The magic badge's sparkle, drawn as an outline like the other tones' marks (12 × 12, placed at 4,4).
const SPARKLE =
  'M2.011 5.701c.226-.04.474-.105.686-.177.212-.073.443-.173.639-.276.195-.103.406-.236.583-.366s.364-.292.519-.447c.154-.155.316-.342.446-.519s.262-.388.365-.583c.103-.196.203-.427.276-.639.072-.212.137-.46.177-.686.013-.074.012-.072.043-.124.028-.046.017-.034.059-.067.041-.032.033-.028.087-.046s.054-.018.113-.018.059-.001.112.016.043.012.083.043.028.017.055.062c.031.05.029.047.042.121a4.6 4.6 0 0 0 .831 1.917 4.7 4.7 0 0 0 .979.964c.179.13.392.261.59.363s.43.2.645.272c.213.071.463.133.69.171a.26.26 0 0 1 .132.045c.048.028.038.019.073.064.033.043.031.037.05.094s.019.06.02.122a.25.25 0 0 1-.017.118c-.017.056-.013.047-.044.088-.033.043-.019.031-.065.058-.052.031-.05.03-.127.043-.23.038-.481.101-.697.173a5 5 0 0 0-.65.275 5 5 0 0 0-.594.367c-.179.131-.37.294-.528.451a5 5 0 0 0-.454.525 5 5 0 0 0-.371.591 5 5 0 0 0-.279.649 5 5 0 0 0-.176.696c-.013.076-.012.072-.043.123-.026.044-.013.03-.054.061-.04.03-.03.025-.084.042s-.054.017-.114.016-.062-.001-.117-.02-.05-.016-.092-.049c-.044-.034-.035-.024-.063-.072-.032-.053-.032-.053-.045-.129a5 5 0 0 0-.174-.688 5 5 0 0 0-.273-.642 5 5 0 0 0-.364-.586 4.6 4.6 0 0 0-1.548-1.342 4.6 4.6 0 0 0-1.329-.457c-.074-.013-.071-.012-.122-.043-.045-.027-.032-.015-.064-.056-.031-.04-.026-.031-.043-.085-.017-.053-.017-.053-.017-.112s0-.059.018-.113.013-.046.045-.086c.032-.042.02-.031.066-.059.052-.031.05-.03.124-.043';
const mark = (d: string) =>
  `<path d="${d}" fill="none" stroke="var(--m-tone-badge-glyph)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (cy: number) => `<circle cx="10" cy="${cy}" r="1.4" fill="var(--m-tone-badge-glyph)"/>`;
const svg = (inner: string) => `<svg viewBox="0 0 20 20" aria-hidden="true">${inner}</svg>`;

const BADGES: Record<string, string> = {
  sparkle: svg(
    `<path transform="translate(4 4)" d="${SPARKLE}" fill="none" stroke="var(--m-tone-badge-glyph)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  ),
  info: svg(`${mark('M10 9v5')}${dot(5.8)}`),
  check: svg(mark('m6 10.4 2.7 2.7L14 7.6')),
  alert: svg(`${mark('M10 5.5V11')}${dot(14.4)}`),
};

export function badgeFor(tone: string): string {
  const b = tones.get(tone)?.badge;
  if (!b) return BADGES.info!;
  return BADGES[b] ?? b;
}

/** Minimal surface for tracked hosts that re-render when tones change. */
export type ToneHost = { requestRender(): void };

const instances = new Set<ToneHost>();

/**
 * Add or replace a tone for every Molaris element. Values are CSS colors (tokens welcome).
 */
export function registerTone(name: string, spec: ToneSpec): void {
  if (!name || name === 'auto' || !spec?.surface || !spec?.accent) {
    throw new TypeError(
      '[molaris] registerTone(name, { surface, accent, … }) needs a name, surface and accent.',
    );
  }
  tones.set(name, { badge: 'info', ...spec });
  rebuildSheets();
  for (const el of instances) el.requestRender();
}

/** Re-detects the Polaris token suffix (once) and rebuilds every sheet if it differs from the fallback. */
export function ensureTokens(): void {
  if (!tokens.found && tokens.detect() && tokens.suffix !== FALLBACK_SUFFIX) rebuildSheets();
}

export const hasTone = (name: string): boolean => tones.has(name);
export const getTone = (name: string): ToneSpec | undefined => tones.get(name);
export const toneNames = (): string[] => [...tones.keys()];
export const trackInstance = (el: ToneHost): void => {
  instances.add(el);
};
export const untrackInstance = (el: ToneHost): void => {
  instances.delete(el);
};

// ---------------------------------------------------------------------------------------------------------
// Polaris theme: Polaris components pick some icons by theme. s-banner shows info / check / alert-triangle /
// alert-circle in the admin theme and the -filled set in admin-next, where s-icon also resolves its
// experimental icon set. Outside admin-next those filled types don't resolve and s-icon renders nothing, so
// any m-* element that follows s-banner must ask which theme Polaris applied. Polaris marks admin-next with a
// class on <html>; builds that don't (app builds) are treated as the admin theme, whose icons always resolve.
// ---------------------------------------------------------------------------------------------------------
const ADMIN_NEXT_CLASS = 'p-partial-theme-admin-next';
const themeHosts = new Set<ToneHost>();
let themeObserver: MutationObserver | null = null;

/** True when Polaris applied its admin-next theme to the page. */
export const isAdminNext = (): boolean =>
  HAS_DOM && document.documentElement.classList.contains(ADMIN_NEXT_CLASS);

/** Re-renders the element when Polaris switches theme (and once Polaris has loaded). */
export const trackTheme = (el: ToneHost): void => {
  themeHosts.add(el);
  if (themeObserver || !HAS_DOM) return;
  let last = isAdminNext();
  themeObserver = new MutationObserver(() => {
    const now = isAdminNext();
    if (now === last) return;
    last = now;
    for (const host of themeHosts) host.requestRender();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  void ready.then(() => {
    last = isAdminNext();
    for (const host of themeHosts) host.requestRender();
  });
};
export const untrackTheme = (el: ToneHost): void => {
  themeHosts.delete(el);
};

// ---------------------------------------------------------------------------------------------------------
// Scrollbars: the Polaris scroll-box look (s-internal-scroll-box). A thin rounded thumb inset in a transparent
// track, colored by the color-scrollbar-thumb-* tokens: default, darker while the box is hovered or focused,
// darker again on the thumb itself and when pressed. "spacious" is the popover variant (16px track, 6px inset).
// Chrome ignores ::-webkit-scrollbar once scrollbar-color is set, so the box keeps scrollbar-color: initial and
// Firefox gets scrollbar-width / scrollbar-color instead. The thumb color is a registered property so it fades.
// ---------------------------------------------------------------------------------------------------------
if (HAS_DOM && typeof CSS !== 'undefined' && 'registerProperty' in CSS) {
  try {
    CSS.registerProperty({
      name: '--m-scroll-thumb',
      syntax: '<color>',
      inherits: true,
      initialValue: 'transparent',
    });
  } catch {
    /* already registered (another copy of Molaris) */
  }
}

export type ScrollbarCssOptions = {
  /** Popover-sized track (16px / 6px inset). Default is the text-area size (10px / 3px inset). */
  spacious?: boolean;
};

/**
 * CSS that gives `selector` the Polaris scrollbar (native `::-webkit-scrollbar` / Firefox `scrollbar-*`).
 *
 * Returns a stylesheet fragment meant for shadow-root sheets that go through Molaris's sheet pipeline
 * (`defineSheet` / `adoptSheets`): token placeholders use `§` and are resolved there via `p()`.
 *
 * @param selector - CSS selector for the scroll container (e.g. `'.scroll'`, `'textarea'`).
 * @param options.spacious - When true, use the wider popover track; otherwise the base field track.
 */
export const scrollbarCss = (
  selector: string,
  { spacious = false }: ScrollbarCssOptions = {},
): string => {
  const track = spacious ? '16px' : '10px';
  const inset = spacious ? '6px' : '3px';
  const transparent = p('color-bg-surface-transparent', 'rgba(0,0,0,0)');
  const thumb = p('color-scrollbar-thumb-bg', 'rgba(181,181,181,1)');
  const thumbHover = p('color-scrollbar-thumb-bg-hover', 'rgba(138,138,138,1)');
  return css`
    ${selector} {
      --m-scroll-thumb-default: ${thumb};
      --m-scroll-thumb-box-hover: ${thumbHover};
      --m-scroll-thumb-hover: ${p('color-scrollbar-thumb-hover', 'rgba(97,97,97,1)')};
      --m-scroll-thumb-active: ${p('color-scrollbar-thumb-active', 'rgba(74,74,74,1)')};
      --m-scroll-thumb: var(--m-scroll-thumb-default);
      transition: --m-scroll-thumb ${p('motion-duration-150', '150ms')}
        ${p('motion-ease-in-out', 'cubic-bezier(.42,0,.58,1)')};
      scrollbar-color: initial;
    }
    ${selector}::-webkit-scrollbar-thumb {
      --m-scroll-thumb: inherit;
    }
    @media (prefers-reduced-motion: no-preference) {
      ${selector} {
        scroll-behavior: smooth;
      }
    }
    @media (pointer: fine) {
      ${selector}::-webkit-scrollbar {
        width: ${track};
        height: ${track};
      }
      ${selector}::-webkit-scrollbar-thumb {
        background: var(--m-scroll-thumb);
        border-radius: ${p('border-radius-full', '624.9375rem')};
        border: ${inset} solid ${transparent};
        background-clip: content-box;
      }
      @media (forced-colors: active) {
        ${selector}::-webkit-scrollbar-thumb {
          border-width: 5px;
        }
      }
      ${selector}:is(:hover, :focus-within, :focus-visible) {
        --m-scroll-thumb: var(--m-scroll-thumb-box-hover);
      }
      ${selector}::-webkit-scrollbar-thumb:hover {
        --m-scroll-thumb: var(--m-scroll-thumb-hover);
      }
      ${selector}::-webkit-scrollbar-thumb:active {
        --m-scroll-thumb: var(--m-scroll-thumb-active);
      }
      ${selector}::-webkit-scrollbar-corner {
        background: ${transparent};
      }
      @supports (-moz-appearance: none) {
        ${selector} {
          scrollbar-width: thin;
          scrollbar-color: ${thumb} ${transparent};
        }
        @media (hover) {
          ${selector}:is(:hover, :focus-within, :focus-visible) {
            scrollbar-color: ${thumbHover} ${transparent};
          }
        }
      }
    }
  `;
};

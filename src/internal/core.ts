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
  sheet: CSSStyleSheet | null;
};

const sheets = new Map<string, SheetEntry>();

function resolveCss(css: string): string {
  return css.replaceAll('§', tokens.suffix);
}

export function defineSheet(id: string, source: () => string): SheetEntry {
  const entry: SheetEntry = { source, sheet: CAN_ADOPT ? new CSSStyleSheet() : null };
  sheets.set(id, entry);
  entry.sheet?.replaceSync(resolveCss(source()));
  return entry;
}

function rebuildSheets(): void {
  for (const entry of sheets.values()) entry.sheet?.replaceSync(resolveCss(entry.source()));
}

export function adoptSheets(root: ShadowRoot, ids: string[]): void {
  if (CAN_ADOPT) {
    root.adoptedStyleSheets = ids.map((id) => sheets.get(id)!.sheet!);
    return;
  }
  for (const id of ids) {
    const style = document.createElement('style');
    style.textContent = resolveCss(sheets.get(id)!.source());
    root.append(style);
  }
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
    '--m-tone-field-bg': `color-mix(in srgb, var(--m-tone-surface) 55%, #fff)`,
    '--m-tone-field-bg-hover': 'var(--m-tone-surface)',
    '--m-tone-badge-bg': isSparkle ? 'var(--m-tone-fill)' : 'var(--m-tone-accent)',
    '--m-tone-badge-fg': 'var(--m-tone-accent)',
    '--m-tone-badge-glyph': 'var(--m-tone-on-accent)',
    '--m-tone-badge-ring': isSparkle ? mix(border, 45, 'transparent') : 'transparent',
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

const SPARKLE_BIG_INNER =
  'M12.004 14.777a5.34 5.34 0 0 1 2.542-2.647 5.305 5.305 0 0 1-2.628-2.548 5.262 5.262 0 0 1-2.488 2.508 5.329 5.329 0 0 1 2.574 2.687Z';
const SPARKLE =
  '<path d="M5.702 4.253a.625.625 0 0 1 1.096 0l.196.358c.207.378.517.688.895.895l.358.196a.625.625 0 0 1 0 1.097l-.358.196a2.25 2.25 0 0 0-.895.894l-.196.359a.625.625 0 0 1-1.096 0l-.196-.359a2.25 2.25 0 0 0-.895-.894l-.358-.196a.625.625 0 0 1 0-1.097l.358-.196a2.25 2.25 0 0 0 .895-.895l.196-.358Z"/><path fill-rule="evenodd" d="M12.948 7.89c-.18-1.167-1.852-1.19-2.064-.029l-.03.164a3.756 3.756 0 0 1-3.088 3.031c-1.15.189-1.173 1.833-.03 2.054l.105.02a3.824 3.824 0 0 1 3.029 3.029l.032.165c.233 1.208 1.963 1.208 2.196 0l.025-.129a3.836 3.836 0 0 1 3.077-3.045c1.184-.216 1.12-1.928-.071-2.107a3.789 3.789 0 0 1-3.18-3.154Zm-.944 6.887a5.34 5.34 0 0 1 2.542-2.647 5.305 5.305 0 0 1-2.628-2.548 5.262 5.262 0 0 1-2.488 2.508 5.329 5.329 0 0 1 2.574 2.687Z"/>';
const mark = (d: string) =>
  `<path d="${d}" fill="none" stroke="var(--m-tone-badge-glyph)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (cy: number) => `<circle cx="10" cy="${cy}" r="1.4" fill="var(--m-tone-badge-glyph)"/>`;
const svg = (inner: string) => `<svg viewBox="0 0 20 20" aria-hidden="true">${inner}</svg>`;

const BADGES: Record<string, string> = {
  sparkle: svg(
    `<path d="${SPARKLE_BIG_INNER}" fill="color-mix(in srgb, currentColor 45%, transparent)"/><g fill="currentColor">${SPARKLE}</g>`,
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

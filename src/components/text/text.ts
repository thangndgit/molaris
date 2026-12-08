// molaris-text: <m-text>, the s-text twin plus line-clamp. Inline text with Polaris type (generic, strong,
// address, redundant), tone, color, font size, weight, tabular numbers, accessibility visibility, dir and
// interestFor. It reads and sets the same inherited Polaris text variables as s-text, so it takes the size
// and tone of an s-paragraph around it, and s-link / m-link inside it follow its color.
//
//   <m-text tone="critical">Out of stock</m-text>
//   <m-text line-clamp="1">A very long product title that should stay on one line</m-text>
import { p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { LINE_CLAMP_PROP, applyLineClamp } from '../../internal/clamp.js';
import { bindInterest, findCommandTarget } from '../../internal/command.js';
import { css, html } from '../../internal/literals.js';

/** type → the element s-text renders */
const TAGS: Record<string, string> = {
  generic: 'span',
  strong: 'strong',
  address: 'address',
  redundant: 's',
};
const TONES = new Set(['auto', 'neutral', 'info', 'success', 'warning', 'critical', 'caution']);
const SIZES = new Set(['small-200', 'small-100', 'small', 'base', 'large', 'large-100']);
const WEIGHTS = new Set(['base', 'medium', 'semibold', 'bold']);

const FONT = `'Inter', 'Noto Sans Arabic', 'Noto Sans Hebrew', -apple-system, BlinkMacSystemFont, 'San Francisco', 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif`;

/** A body size: the typography variables on the host (inherited by text inside) and the class on the text. */
const size = (names: string[], token: string, fs: string, lh: string): string => `
${names.map((n) => `:host([font-size='${n}'])`).join(', ')} {
  --s-typography-font-size§: ${p(`font-size-body-${token}`, fs)};
  --s-typography-line-height§: ${p(`font-line-height-body-${token}`, lh)};
  --s-typography-letter-spacing§: ${p(`font-letter-spacing-body-${token}`, '0rem')};
  --s-global-font-size§: var(--s-typography-font-size§);
  --s-global-line-height§: var(--s-typography-line-height§);
  --s-global-letter-spacing§: var(--s-typography-letter-spacing§);
}
${names.map((n) => `.text.size-${n}`).join(', ')} {
  font-size: var(--s-global-font-size§, ${p(`font-size-body-${token}`, fs)});
  line-height: var(--s-global-line-height§, ${p(`font-line-height-body-${token}`, lh)});
  letter-spacing: var(--s-global-letter-spacing§, ${p(`font-letter-spacing-body-${token}`, '0')});
}`;

const weight = (name: string, token: string, value: string): string => `
:host([font-weight='${name}']) { --s-global-font-weight§: ${p(`font-weight-${token}`, value)}; }
.text.weight-${name} { --s-global-font-weight§: ${p(`font-weight-${token}`, value)}; font-weight: var(--s-global-font-weight§); }`;

/** A tone sets the inherited text color and the colors links inside it use on hover and press. */
const tone = (name: string, text: string, hover: string, active: string): string => `
.color-base.tone-${name} {
  --s-global-color§: ${p(`color-text-${name}`, text)};
  --s-link-color-hover§: ${p(`color-text-${name}-hover`, hover)};
  --s-link-color-active§: ${p(`color-text-${name}-active`, active)};
}`;

const TEXT_CSS = css`
  :host {
    display: contents;
  }
  .text {
    /* links inside text take its color and stay underlined */
    --s-link-text-decoration§: underline;
    --s-link-color§: currentColor;
    --s-link-color-hover§: currentColor;
    --s-link-color-active§: currentColor;
    --s-icon-color§: currentColor;
    display: inline;
    font-family: var(--s-global-font-family§, ${p('font-family-sans', FONT)});
    font-size: var(--s-global-font-size§, ${p('font-size-body-medium', '.8125rem')});
    line-height: var(--s-global-line-height§, ${p('font-line-height-body-medium', '1.25rem')});
    letter-spacing: var(--s-global-letter-spacing§, ${p('font-letter-spacing-body-medium', '0')});
    font-weight: var(--s-global-font-weight§, ${p('font-weight-regular', '450')});
    font-feature-settings: ${p('font-feature-settings', "'calt' 0")}, normal;
    color: var(--s-global-color§, ${p('color-text', 'rgba(48,48,48,1)')});
    text-align: var(--s-text-align§, initial);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  /* type="strong" is semantic: like s-text, the weight still comes from font-weight (the rule above wins over
   the browser's bold), so <m-text type="strong" font-weight="semibold"> reads bold. */
  address.text {
    font-style: normal;
  }
  .text:focus-visible {
    outline: ${p('border-width-050', '.125rem')} solid
      ${p('color-border-focus', 'rgba(0,91,211,1)')};
    outline-offset: ${p('space-025', '.0625rem')};
    border-radius: ${p('border-radius-focus', '.25rem')};
  }
  ${size(['small-200'], 'x-small', '.6875rem', '.75rem')}
  ${size(['small', 'small-100'], 'small', '.75rem', '1rem')}
${size(['base'], 'medium', '.8125rem', '1.25rem')}
${size(['large', 'large-100'], 'large', '.875rem', '1.25rem')}
${weight('base', 'regular', '450')}
${weight('medium', 'medium', '550')}
${weight('semibold', 'semibold', '600')}
${weight('bold', 'bold', '650')}
${tone('info', 'rgba(0,58,90,1)', 'rgba(0,58,90,1)', 'rgba(0,33,51,1)')}
${tone('success', 'rgba(1,75,64,1)', 'rgba(7,54,48,1)', 'rgba(2,38,34,1)')}
${tone('warning', 'rgba(94,66,0,1)', 'rgba(65,45,0,1)', 'rgba(37,26,0,1)')}
${tone('critical', 'rgba(142,11,33,1)', 'rgba(95,7,22,1)', 'rgba(47,4,11,1)')}
${tone('caution', 'rgba(79,71,0,1)', 'rgba(51,46,0,1)', 'rgba(31,28,0,1)')}
.color-subdued:is(.tone-auto, .tone-neutral) {
    --s-global-color§: ${p('color-text-secondary', 'rgba(97,97,97,1)')};
  }
  .font-variant-numeric-tabular-nums {
    font-feature-settings: 'tnum';
    font-variant-numeric: tabular-nums;
  }
  .accessibility-visibility-exclusive {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* interestFor: a dotted underline when the target asks for one (textunderline), on precise pointers */
  @media (pointer: fine) {
    .interest-underline {
      border-block-end: ${p('border-width-050', '.125rem')} dotted
        ${p('color-border', 'rgba(227,227,227,1)')};
    }
  }
`;
defineSheet('text', () => TEXT_CSS);

class MText extends MolarisElement {
  static props: Record<string, PropDef> = {
    type: { type: 'string', default: 'generic' },
    tone: { type: 'string', default: 'auto' },
    color: { type: 'string', default: 'base' },
    'font-size': { type: 'string', default: 'auto' },
    'font-weight': { type: 'string', default: 'auto' },
    'font-variant-numeric': { type: 'string', default: 'auto' },
    'accessibility-visibility': { type: 'string', default: 'visible' },
    dir: { type: 'string', default: '' },
    'interest-for': 'string',
    'line-clamp': LINE_CLAMP_PROP,
  };
  static sheets = ['text', 'line-clamp'];
  static template = html`<span class="text" part="text"><slot></slot></span>`;

  declare type: string;
  declare color: string;
  declare fontSize: string;
  declare fontWeight: string;
  declare fontVariantNumeric: string;
  declare accessibilityVisibility: string;
  declare interestFor: string;
  declare lineClamp: number;

  constructor() {
    super();
    bindInterest(this, () => this.str('interest-for'));
  }

  /** The rendered text element; rebuilt only when type changes, keeping its slot. */
  #element(tag: string): HTMLElement {
    const current = qs(this, '.text');
    if (current.localName === tag) return current;
    const next = document.createElement(tag);
    next.setAttribute('part', 'text');
    next.append(...current.childNodes);
    current.replaceWith(next);
    return next;
  }

  render(): void {
    const type = TAGS[this.str('type')] ? this.str('type') : 'generic';
    const el = this.#element(TAGS[type] ?? 'span');
    const tone = TONES.has(this.str('tone')) ? this.str('tone') : 'auto';
    const color = this.str('color') === 'subdued' ? 'subdued' : 'base';
    const size = this.str('font-size');
    const weight = this.str('font-weight');
    const visibility = this.str('accessibility-visibility');
    const interestId = this.str('interest-for');

    el.className = 'text';
    el.classList.add(`tone-${tone}`, `color-${color}`);
    if (this.str('font-variant-numeric') === 'tabular-nums') {
      el.classList.add('font-variant-numeric-tabular-nums');
    }
    if (SIZES.has(size)) el.classList.add(`size-${size}`);
    if (WEIGHTS.has(weight)) el.classList.add(`weight-${weight}`);
    el.classList.toggle('accessibility-visibility-exclusive', visibility === 'exclusive');
    if (visibility === 'hidden' && !interestId) el.setAttribute('aria-hidden', 'true');
    else el.removeAttribute('aria-hidden');

    const dir = this.str('dir');
    if (['auto', 'ltr', 'rtl'].includes(dir)) el.setAttribute('dir', dir);
    else el.removeAttribute('dir');

    // interestFor makes the text focusable, so keyboard users reach the tooltip too.
    if (interestId) el.tabIndex = 0;
    else el.removeAttribute('tabindex');
    const target = interestId ? findCommandTarget(this, interestId) : null;
    el.classList.toggle('interest-underline', Boolean(target?.hasAttribute('textunderline')));

    applyLineClamp(el, this.lineClamp);
  }
}

export { MText };

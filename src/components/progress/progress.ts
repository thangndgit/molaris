// molaris-progress: <m-progress>, the s-progress twin (value/max, indeterminate without a value, tones)
// plus Molaris tones (magic and any registerTone() tone), a visible label, the value as a percentage, and
// size.
//
//   <m-progress value="0.6"></m-progress>                      determinate, max defaults to 1
//   <m-progress tone="magic" label="Magic fill" value="6" max="8" show-value></m-progress>
//   <m-progress accessibility-label="Loading products"></m-progress>   indeterminate
import { p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';

const POLARIS_TONES = new Set(['auto', 'info', 'success', 'caution', 'warning', 'critical']);

const PROGRESS_CSS = css`
  :host {
    display: block;
  }
  :host([hidden]) {
    display: none !important;
  }
  .header {
    display: flex;
    justify-content: space-between;
    gap: ${p('space-200', '.5rem')};
    margin-block-end: ${p('space-100', '.25rem')};
    font-size: ${p('font-size-body-small', '.75rem')};
    line-height: ${p('font-line-height-body-small', '1rem')};
    color: ${p('color-text-secondary', '#616161')};
  }
  .header[hidden] {
    display: none;
  }
  .label {
    color: ${p('color-text', '#303030')};
    font-weight: ${p('font-weight-medium', '550')};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .value {
    font-variant-numeric: tabular-nums;
  }
  @keyframes m-progress-sweep {
    0% {
      margin-inline-start: -40%;
    }
    to {
      margin-inline-start: 100%;
    }
  }
  @keyframes m-progress-pulse {
    50% {
      opacity: 0.4;
    }
  }
  .progress {
    display: flex;
    overflow: hidden;
    inline-size: 100%;
    block-size: ${p('height-150', '.375rem')};
    border-radius: ${p('border-radius-full', '624.9375rem')};
    background-color: ${p('color-bg-fill-transparent-secondary', 'rgba(0,0,0,.06)')};
  }
  .size-small .progress {
    block-size: ${p('height-100', '.25rem')};
  }
  .size-large .progress {
    block-size: ${p('height-200', '.5rem')};
  }
  .indicator {
    flex-shrink: 0;
    inline-size: var(--m-progress-size, 0);
    border-radius: inherit;
    background-color: ${p('color-bg-accent', '#303030')};
    transition: inline-size ${p('motion-duration-200', '200ms')}
      ${p('motion-ease', 'cubic-bezier(.25,.1,.25,1)')};
  }
  .indeterminate .indicator {
    inline-size: 40%;
    transition: none;
    animation: m-progress-sweep calc(${p('motion-duration-500', '500ms')} * 3)
      ${p('motion-ease-in-out', 'cubic-bezier(.42,0,.58,1)')} infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    .indicator {
      transition: none;
    }
    .indeterminate .indicator {
      inline-size: 100%;
      animation: m-progress-pulse calc(${p('motion-duration-500', '500ms')} * 3) ease-in-out
        infinite;
    }
  }
  .tone-info .indicator {
    background-color: ${p('color-bg-info-accent', '#91d0ff')};
  }
  .tone-success .indicator {
    background-color: ${p('color-bg-success-accent', '#047b5d')};
  }
  .tone-caution .indicator {
    background-color: ${p('color-bg-caution-accent', '#ffe600')};
  }
  .tone-warning .indicator {
    background-color: ${p('color-bg-warning-accent', '#ffb800')};
  }
  .tone-critical .indicator {
    background-color: ${p('color-bg-critical-accent', '#c70a24')};
  }
  /* Molaris tones: the accent on a wash of the tone; magic blends its secondary border into its accent */
  .tinted .progress {
    background-color: var(--m-tone-fill);
  }
  .tinted .indicator {
    background-color: var(--m-tone-accent);
  }
  :host([tone='magic']) .indicator {
    background-image: linear-gradient(
      90deg,
      ${p('color-border-ai-secondary', '#9474ff')},
      ${p('color-icon-ai-accent', '#7854f6')}
    );
  }
`;
defineSheet('progress', () => PROGRESS_CSS);

let uid = 0;

class MProgress extends MolarisElement {
  static props: Record<string, PropDef> = {
    value: 'number',
    max: { type: 'number', default: 1 },
    tone: { type: 'string', default: 'auto' },
    'accessibility-label': 'string',
    label: 'string',
    'show-value': 'boolean',
    size: { type: 'string', default: 'base' },
  };
  static sheets = ['tones', 'progress'];
  static template = html` <div class="root">
    <div class="header" hidden>
      <span class="label" id="label"></span><span class="value" aria-hidden="true"></span>
    </div>
    <div class="progress" part="track" role="progressbar">
      <div class="indicator" part="indicator"></div>
    </div>
  </div>`;

  /** `value` is undefined without a value attribute (indeterminate); reads guard with hasAttribute. */
  declare value: number;
  declare max: number;
  declare size: string;

  #labelId = `m-progress-label-${(uid += 1)}`;

  constructor() {
    super();
    qs(this, '.label').id = this.#labelId;
  }

  /** Value clamped to 0…max; null while indeterminate (no value attribute). */
  get #current(): number | null {
    if (!this.hasAttribute('value')) return null;
    const value = this.value;
    if (!Number.isFinite(value)) return 0;
    return Math.min(this.#max, Math.max(0, value));
  }

  get #max(): number {
    const max = this.max;
    return Number.isFinite(max) && max > 0 ? max : 1;
  }

  render(): void {
    // Polaris tones (caution, neutral…) aren't in the Molaris tone registry, so this.tone would turn them into auto.
    const own = this.str('tone');
    const tone = POLARIS_TONES.has(own) ? own : this.tone || 'auto';
    const size = ['small', 'large'].includes(this.size) ? this.size : 'base';
    const current = this.#current;
    const max = this.#max;
    const indeterminate = current === null;
    const percent = indeterminate ? 0 : (current / max) * 100;

    const root = qs(this, '.root');
    root.className = `root size-${size} ${POLARIS_TONES.has(tone) ? `tone-${tone}` : 'tinted'}`;
    root.classList.toggle('indeterminate', indeterminate);

    const label = this.str('label');
    const showValue = this.flag('show-value') && !indeterminate;
    qs(this, '.header').hidden = !label && !showValue;
    qs(this, '.label').textContent = label;
    qs(this, '.value').textContent = showValue ? `${Math.round(percent)}%` : '';

    const bar = qs(this, '.progress');
    bar.style.setProperty('--m-progress-size', `${percent}%`);
    for (const [name, v] of [
      ['aria-valuemin', 0],
      ['aria-valuemax', max],
      ['aria-valuenow', current],
    ] as const) {
      if (indeterminate) bar.removeAttribute(name);
      else bar.setAttribute(name, String(v));
    }
    const a11yLabel = this.str('accessibility-label');
    if (a11yLabel) bar.setAttribute('aria-label', a11yLabel);
    else bar.removeAttribute('aria-label');
    if (label && !a11yLabel) bar.setAttribute('aria-labelledby', this.#labelId);
    else bar.removeAttribute('aria-labelledby');
  }
}

export { MProgress };

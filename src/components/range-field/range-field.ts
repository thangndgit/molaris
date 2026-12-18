// molaris-range-field: <m-range-field>, a slider with a number input, for settings such as a radius or an opacity.
//
//   <m-range-field label="Corner radius" value="8" min="0" max="40" suffix="px" output></m-range-field>
//   <m-range-field label="Price" dual value="20,80" max="200" prefix="$"></m-range-field>
//
// Polaris has no slider, so this follows the admin's sliders: the label above, a dotted rail filled up to the
// value, a dark round thumb with a white ring, a focus ring when the keys move it, and a thumb that grows while
// it is dragged. A compact number input (as m-number-field) sits beside it; with dual, one at each end.
//   output   the value (with prefix and suffix) in a bubble above the thumb while it is dragged or keyed.
//   marks    "steps": a tick at every step (up to 100); "0,25,50": ticks with labels that set the value.
//   tone     fills the rail and thumb with the tone's accent and washes the number inputs.
//   dual     two thumbs; value "start,end", kept in order; a press on the rail moves the nearest thumb; the
//            thumb last at the top end stays on top so two thumbs at one value can be pulled apart.
// Native range inputs sit invisibly over the drawn slider, so keys, touch and screen readers work as for any
// slider. Dragging fires "input" as it moves and "change" on release; typing in a number input commits on Enter
// or blur, clamped and snapped (↑/↓ step, Shift ×10); text that isn't a number fires "invalid" and restores it.
//
// API: label, label-accessibility-visibility, accessibility-label, name, value, min (0), max (100), step (1),
// prefix, suffix, number-input ("visible" | "hidden"), output, dual, marks, tone, disabled, required, details,
// error; valueAsNumber, valueStart, valueEnd; events input, change, invalid; form-associated (dual: both values
// under name). Parts: label, slider, rail, fill, thumb, output, mark, mark-label, input (input-start, input-end),
// details. CSS: --m-range-field-input-inline-size (5rem).
import { defineSheet, p, DESKTOP_QUERY } from '../../internal/core.js';
import { MolarisElement, internalsOf } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { FieldController, renderLabel } from '../../internal/field.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';
import { SR_CSS } from '../button-select/button-select.js';
import { MTextField } from '../text-field/text-field.js';
import { t } from '../../internal/i18n.js';

defineSheet(
  'range-field',
  () => css`
    :host {
      display: block;
    }
    :host([hidden]) {
      display: none !important;
    }
    .sr {
      ${SR_CSS}
    }
    .field {
      --rf-fill: ${p('color-bg-fill-inverse', '#303030')};
      --rf-dot: ${p('color-icon-disabled', '#cccccc')};
      --rf-ring: ${p('color-border-focus', '#005bd3')};
      --rf-thumb: 1.5rem;
      display: flex;
      flex-direction: column;
      inline-size: 100%;
      color: ${p('color-text', '#303030')};
    }
    .field.toned {
      --rf-fill: var(--m-tone-accent);
    }
    .field.disabled {
      --rf-fill: ${p('color-icon-disabled', '#cccccc')};
      --rf-dot: ${p('color-border', '#e3e3e3')};
    }
    label.outside {
      display: inline-block;
      margin-block-end: ${p('space-150', '.375rem')};
      font-size: ${p('font-size-input-label', '.8125rem')};
      line-height: ${p('font-line-height-input-label', '1.25rem')};
      font-weight: ${p('font-weight-input-label', '450')};
    }
    label.outside.sr {
      ${SR_CSS}
    }
    label.outside[hidden] {
      display: none;
    }
    label.label-disabled {
      color: ${p('color-text-disabled', '#b5b5b5')};
    }
    .rf-row {
      display: flex;
      align-items: center;
      gap: ${p('space-300', '.75rem')};
    }
    .field.has-labels .rf-row {
      padding-block-end: 1.25rem;
    }
    .rf-slider {
      position: relative;
      flex: 1 1 auto;
      min-inline-size: 0;
      min-block-size: 2.75rem;
      touch-action: none;
    }
    /* Where it isn't filled, the rail is a row of thin upright ticks (1px wide, as tall as the rail, 3px apart), as the admin's sliders are. */
    .rf-rail {
      position: absolute;
      inset-inline: 0;
      inset-block-start: 50%;
      block-size: 0.25rem;
      margin-block-start: -0.125rem;
      border-radius: ${p('border-radius-full', '624.9375rem')};
      background-image: linear-gradient(to right, var(--rf-dot) 0 0.0625rem, transparent 0.0625rem);
      background-size: 0.1875rem 0.1875rem;
      background-repeat: repeat-x;
      background-position: 0 50%;
      pointer-events: none;
    }
    .rf-fill {
      position: absolute;
      inset-block: 0;
      inset-inline-start: calc(var(--rf-thumb) / 2 + (100% - var(--rf-thumb)) * var(--rf-a));
      inline-size: calc((100% - var(--rf-thumb)) * (var(--rf-b) - var(--rf-a)));
      border-radius: inherit;
      background: var(--rf-fill);
    }
    .field:not(.dual) .rf-fill {
      inset-inline-start: 0;
      inline-size: calc(var(--rf-thumb) / 2 + (100% - var(--rf-thumb)) * var(--rf-b));
    }
    .rf-mark {
      position: absolute;
      inset-block-start: calc(50% + 0.375rem);
      inline-size: ${p('border-width-025', '.0625rem')};
      block-size: 0.3125rem;
      margin-inline-start: -0.03125rem;
      inset-inline-start: calc(var(--rf-thumb) / 2 + (100% - var(--rf-thumb)) * var(--rf-p));
      background: ${p('color-icon-disabled', '#cccccc')};
      pointer-events: none;
    }
    .rf-label {
      all: unset;
      position: absolute;
      inset-block-start: 100%;
      inset-inline-start: calc(var(--rf-thumb) / 2 + (100% - var(--rf-thumb)) * var(--rf-p));
      translate: -50% 0;
      color: ${p('color-text-secondary', '#616161')};
      font-size: ${p('font-size-body-small', '.75rem')};
      line-height: ${p('font-line-height-body-small', '1rem')};
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      cursor: pointer;
    }
    :host(:dir(rtl)) .rf-label {
      translate: 50% 0;
    }
    /* Labels at the ends line up with the ends of the rail instead of hanging past them. */
    .rf-label.at-start {
      translate: calc(var(--rf-thumb) / -2) 0;
    }
    .rf-label.at-end {
      translate: calc(-100% + var(--rf-thumb) / 2) 0;
    }
    :host(:dir(rtl)) .rf-label.at-start {
      translate: calc(var(--rf-thumb) / 2) 0;
    }
    :host(:dir(rtl)) .rf-label.at-end {
      translate: calc(100% - var(--rf-thumb) / 2) 0;
    }
    .rf-label:hover {
      color: ${p('color-text', '#303030')};
    }
    .field.disabled .rf-label {
      color: ${p('color-text-disabled', '#b5b5b5')};
      cursor: default;
    }
    /* Native range inputs do the work (keys, touch, screen readers); they are invisible over the drawn slider. */
    .rf-range {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      margin: 0;
      padding: 0;
      opacity: 0;
      -webkit-appearance: none;
      appearance: none;
      background: transparent;
      cursor: pointer;
    }
    .field.dual .rf-range {
      pointer-events: none;
    }
    .rf-range::-webkit-slider-runnable-track {
      block-size: 100%;
      background: transparent;
    }
    .rf-range::-moz-range-track {
      block-size: 100%;
      background: transparent;
    }
    .rf-range::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      inline-size: var(--rf-thumb);
      block-size: 1.5rem;
      margin-block-start: calc((2.75rem - 1.5rem) / 2);
      pointer-events: auto;
      cursor: grab;
    }
    .rf-range::-moz-range-thumb {
      inline-size: var(--rf-thumb);
      block-size: 1.5rem;
      border: 0;
      pointer-events: auto;
      cursor: grab;
    }
    .rf-range:active::-webkit-slider-thumb {
      cursor: grabbing;
    }
    .rf-range:disabled {
      cursor: default;
    }
    .rf-thumb {
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: calc(var(--rf-thumb) / 2 + (100% - var(--rf-thumb)) * var(--rf-p));
      inline-size: var(--rf-thumb);
      block-size: var(--rf-thumb);
      margin-block-start: calc(var(--rf-thumb) / -2);
      margin-inline-start: calc(var(--rf-thumb) / -2);
      box-sizing: border-box;
      border-radius: 50%;
      background: var(--rf-fill);
      pointer-events: none;
      transition:
        scale ${p('motion-duration-100', '100ms')},
        box-shadow ${p('motion-duration-100', '100ms')};
    }
    .rf-thumb[hidden] {
      display: none;
    }
    .rf-range.start:focus-visible ~ .rf-thumb.start,
    .rf-range.end:focus-visible ~ .rf-thumb.end,
    .rf-thumb.dragging {
      box-shadow:
        0 0 0 0.125rem ${p('color-bg-surface', '#fff')},
        0 0 0 0.25rem var(--rf-ring);
    }
    /* Dragging grows the thumb, so it reads as held; scale keeps its layout size, which the pointer math reads. */
    .rf-thumb.dragging {
      scale: 1.25;
    }
    .field.disabled .rf-thumb {
      box-shadow: none;
    }
    /* output: the value above the thumb while it is dragged or moved with the keys. */
    .rf-output {
      position: absolute;
      inset-block-end: calc(100% + 0.625rem);
      left: 50%;
      translate: -50% 0;
      padding: ${p('space-050', '.125rem')} ${p('space-200', '.5rem')};
      border-radius: ${p('border-radius-200', '.5rem')};
      background: ${p('color-bg-fill-inverse', '#303030')};
      color: ${p('color-text-inverse', '#fff')};
      font-size: ${p('font-size-body-small', '.75rem')};
      line-height: ${p('font-line-height-body-small', '1rem')};
      font-weight: ${p('font-weight-semibold', '650')};
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      opacity: 0;
      transform: translateY(0.25rem);
      transition:
        opacity ${p('motion-duration-100', '100ms')},
        transform ${p('motion-duration-100', '100ms')};
      pointer-events: none;
    }
    .rf-output::after {
      content: '';
      position: absolute;
      inset-block-start: 100%;
      left: 50%;
      margin-left: -0.25rem;
      border: 0.25rem solid transparent;
      border-block-start-color: ${p('color-bg-fill-inverse', '#303030')};
    }
    :host([output]) .rf-thumb.dragging .rf-output,
    :host([output]) .rf-range.start:focus-visible ~ .rf-thumb.start .rf-output,
    :host([output]) .rf-range.end:focus-visible ~ .rf-thumb.end .rf-output {
      opacity: 1;
      transform: none;
    }
    /* The number inputs are real m-text-fields (label hidden), so they size, focus, hover and error exactly like every field, on touch screens too. The slider shows the error message once, below. */
    .rf-num {
      flex: 0 0 auto;
      inline-size: var(--m-range-field-input-inline-size, 5rem);
    }
    .rf-num[hidden],
    :host([number-input='hidden']) .rf-num {
      display: none !important;
    }
    .rf-num::part(details) {
      display: none;
    }
    .field-details {
      margin-block-start: ${p('space-150', '.375rem')};
    }
    @media ${DESKTOP_QUERY} {
      .field {
        --rf-thumb: 1rem;
      }
      .rf-slider {
        min-block-size: ${p('height-800', '2rem')};
      }
      .rf-range::-webkit-slider-thumb {
        margin-block-start: calc((2rem - 1.5rem) / 2);
      }
    }
  `,
);

const decimals = (n: number): number => {
  const text = String(n);
  const at = text.indexOf('.');
  return at < 0 ? 0 : text.length - at - 1;
};

class MRangeField extends MolarisElement {
  static formAssociated = true;
  static props: Record<string, PropDef> = {
    label: 'string',
    'label-accessibility-visibility': { type: 'string', default: 'visible' },
    'accessibility-label': 'string',
    name: 'string',
    value: 'string',
    min: { type: 'number', default: 0 },
    max: { type: 'number', default: 100 },
    step: { type: 'number', default: 1 },
    prefix: 'string',
    suffix: 'string',
    'number-input': { type: 'string', default: 'visible' },
    output: 'boolean',
    dual: 'boolean',
    marks: 'string',
    disabled: 'boolean',
    required: 'boolean',
    details: 'string',
    error: 'string',
    tone: 'string',
  };
  static inheritsTone = true;
  static events = ['input', 'change'];
  static sheets = ['tones', 'field', 'range-field'];
  static template = html`<div class="field">
    <label class="outside" for="start" id="label" part="label"></label>
    <div class="rf-row">
      <div class="rf-slider" part="slider">
        <div class="rf-rail" part="rail"><div class="rf-fill" part="fill"></div></div>
        <div class="rf-marks"></div>
        <input
          class="rf-range start"
          data-i="0"
          type="range"
          id="start"
          part="range"
          aria-describedby="details"
        />
        <input class="rf-range end" data-i="1" type="range" aria-describedby="details" hidden />
        <span class="rf-thumb start" part="thumb"
          ><span class="rf-output" part="output"></span
        ></span>
        <span class="rf-thumb end" part="thumb" hidden
          ><span class="rf-output" part="output"></span
        ></span>
      </div>
    </div>
    <div class="field-details" id="details" part="details" hidden></div>
  </div>`;

  declare min: number;
  declare max: number;
  declare step: number;

  #internals = internalsOf(this);
  #value: string | null = null;

  constructor() {
    super();
    new FieldController(this);
    const ranges = this.#ranges();
    const thumbs = this.#thumbs();
    ranges.forEach((range, k) => {
      range.addEventListener('input', (event) => {
        event.stopPropagation();
        const i = this.#index(k);
        this.#set(i, Number(range.value), { input: true });
        // A dual thumb can't pass the other one: put the input back where the value stopped.
        const now = this.#nums()[i];
        if (now !== undefined && now !== Number(range.value)) range.value = String(now);
      });
      range.addEventListener('change', (event) => {
        event.stopPropagation();
        this.dispatchEvent(new Event('change', { bubbles: true }));
      });
      range.addEventListener('pointerdown', () => this.#hold(thumbs[k]!));
    });
    // In dual mode the inputs only take presses on their thumbs; a press on the rail moves the nearest thumb.
    qs(this, '.rf-slider').addEventListener('pointerdown', (event) => {
      const target = event.target as HTMLElement;
      if (!this.flag('dual') || this.flag('disabled')) return;
      if (target.classList.contains('rf-range') || target.classList.contains('rf-label')) return;
      const n = this.#at(event.clientX);
      const i = this.#nearest(n);
      this.#set(i, n, { input: true, change: true });
      ranges[i]!.focus({ preventScroll: true });
      this.#hold(thumbs[i]!);
    });
    qs(this, '.rf-marks').addEventListener('click', (event) => {
      const label = (event.target as HTMLElement).closest<HTMLElement>('.rf-label');
      if (!label || this.flag('disabled')) return;
      const n = Number(label.dataset.value);
      const i = this.flag('dual') ? this.#nearest(n) : 0;
      this.#set(i, n, { input: true, change: true });
      ranges[i]!.focus({ preventScroll: true });
    });
    // The number inputs are real text fields (label hidden), so they size, focus and respond to touch screens
    // exactly like every other field. Their own error message is hidden; the slider shows it once, below.
    const tag = customElements.getName?.(MTextField) ?? 'm-text-field';
    const slider = qs(this, '.rf-slider');
    for (const k of [0, 1]) {
      const box = document.createElement(tag) as HTMLElement & {
        value: string;
        control?: HTMLInputElement;
      };
      box.className = `rf-num ${k ? 'end' : 'start'}`;
      box.setAttribute('part', `input ${k ? 'input-end' : 'input-start'}`);
      box.setAttribute('label-accessibility-visibility', 'exclusive');
      box.setAttribute('autocomplete', 'off');
      if (k) slider.after(box);
      else {
        box.hidden = true;
        slider.before(box);
      }
      const index = (): number => (this.flag('dual') ? k : 0);
      box.addEventListener('input', (event) => event.stopPropagation());
      box.addEventListener('change', (event) => {
        event.stopPropagation();
        this.#commitTyped(box, index());
      });
      box.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          this.#commitTyped(box, index());
          return;
        }
        const dir = ({ ArrowUp: 1, ArrowDown: -1 } as Record<string, number>)[event.key];
        if (!dir) return;
        event.preventDefault();
        const by = (this.step > 0 ? this.step : 1) * (event.shiftKey ? 10 : 1);
        this.#set(index(), (this.#nums()[index()] ?? 0) + dir * by, { input: true, change: true });
      });
      box.addEventListener(
        'beforeinput',
        (event) => {
          const data = (event as InputEvent).data;
          if (data && !/^[\d.,-]+$/.test(data)) event.preventDefault();
        },
        true,
      );
    }
  }

  connectedCallback(): void {
    if (this.#value === null && this.hasAttribute('value'))
      this.#value = this.getAttribute('value');
    super.connectedCallback();
  }
  attributeChanged(name: string, _old: string | null, value: string | null): void {
    if (name === 'value') this.#value = value;
  }
  formResetCallback(): void {
    this.#value = this.getAttribute('value');
    this.performUpdate();
  }
  formDisabledCallback(disabled: boolean): void {
    this.toggleAttribute('disabled', disabled);
  }

  /** "12", or "20,80" with dual. */
  get value(): string {
    return this.#nums().join(',');
  }
  set value(value: string | null) {
    this.#value = value == null ? null : String(value);
    this.requestRender();
  }
  get valueAsNumber(): number {
    return this.#nums()[0]!;
  }
  get valueStart(): number {
    return this.#nums()[0]!;
  }
  get valueEnd(): number {
    const nums = this.#nums();
    return nums[nums.length - 1]!;
  }
  override focus(options?: FocusOptions): void {
    qs(this, '.rf-range').focus(options);
  }

  #ranges(): HTMLInputElement[] {
    return [...this.root.querySelectorAll<HTMLInputElement>('.rf-range')];
  }
  #thumbs(): HTMLElement[] {
    return [...this.root.querySelectorAll<HTMLElement>('.rf-thumb')];
  }
  #index(k: number): number {
    return this.flag('dual') ? k : 0;
  }
  /** Marks a thumb as held until the pointer is released anywhere. */
  #hold(thumb: HTMLElement): void {
    if (this.flag('disabled')) return;
    thumb.classList.add('dragging');
    const up = (): void => {
      thumb.classList.remove('dragging');
      removeEventListener('pointerup', up, true);
      removeEventListener('pointercancel', up, true);
    };
    addEventListener('pointerup', up, true);
    addEventListener('pointercancel', up, true);
  }
  #bounds(): { min: number; max: number } {
    const min = this.min;
    return { min, max: this.max > min ? this.max : min };
  }
  #snap(n: number): number {
    const { min, max } = this.#bounds();
    const step = this.step > 0 ? this.step : 1;
    if (!Number.isFinite(n)) n = min;
    n = Math.min(max, Math.max(min, n));
    n = Math.min(max, min + Math.round((n - min) / step) * step);
    return Number(n.toFixed(Math.max(decimals(step), decimals(min))));
  }
  #nums(): number[] {
    const { min, max } = this.#bounds();
    const raw = (this.#value ?? '').split(',').map((part) => part.trim());
    const read = (text: string | undefined, fallback: number): number =>
      this.#snap(text === undefined || text === '' ? fallback : Number(text));
    if (!this.flag('dual')) return [read(raw[0], min)];
    const a = read(raw[0], min);
    const b = read(raw[1], max);
    return a > b ? [b, a] : [a, b];
  }
  #pct(n: number): number {
    const { min, max } = this.#bounds();
    return max > min ? (n - min) / (max - min) : 0;
  }
  /** The value under a pointer x. */
  #at(x: number): number {
    const rect = qs(this, '.rf-slider').getBoundingClientRect();
    // The rail's usable length starts and ends half a thumb in; the thumb is 24px on touch screens, 16px on desktop.
    const half = ((qs(this, '.rf-thumb') as HTMLElement | null)?.offsetWidth || 16) / 2;
    let f = (x - rect.left - half) / Math.max(1, rect.width - 2 * half);
    if (getComputedStyle(this).direction === 'rtl') f = 1 - f;
    const { min, max } = this.#bounds();
    return this.#snap(min + Math.min(1, Math.max(0, f)) * (max - min));
  }
  #nearest(n: number): number {
    const [a = 0, b = 0] = this.#nums();
    if (n <= a) return 0;
    if (n >= b) return 1;
    return n - a <= b - n ? 0 : 1;
  }
  #set(i: number, n: number, { input = false, change = false } = {}): void {
    const before = this.value;
    const nums = this.#nums();
    n = this.#snap(n);
    if (this.flag('dual')) {
      if (i === 0) nums[0] = Math.min(n, nums[1]!);
      else nums[1] = Math.max(n, nums[0]!);
    } else nums[0] = n;
    this.#value = nums.join(',');
    this.performUpdate();
    if (this.value === before && !input) return;
    if (input) this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    if (change) this.dispatchEvent(new Event('change', { bubbles: true }));
  }
  #commitTyped(box: { value: string }, i: number): void {
    const typed = Number(box.value.replace(',', '.').trim());
    if (box.value.trim() === '' || Number.isNaN(typed)) {
      this.dispatchEvent(new Event('invalid'));
      this.performUpdate();
      return;
    }
    const before = this.value;
    this.#set(i, typed);
    if (this.value !== before) {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    } else this.performUpdate();
  }
  #marks(): { labels: boolean; values: number[] } | null {
    const raw = this.str('marks').trim();
    const { min, max } = this.#bounds();
    if (!raw) return null;
    if (raw === 'steps') {
      const step = this.step > 0 ? this.step : 1;
      const count = Math.floor((max - min) / step);
      if (count > 100) return null;
      return {
        labels: false,
        values: Array.from({ length: count + 1 }, (_, k) => this.#snap(min + k * step)),
      };
    }
    const values = [
      ...new Set(
        raw
          .split(',')
          .map((part) => Number(part.trim()))
          .filter((n) => Number.isFinite(n) && n >= min && n <= max),
      ),
    ].sort((a, b) => a - b);
    return values.length ? { labels: true, values } : null;
  }
  /** The value as read and shown: "$20", "12px", "60%", "3 items". */
  #text(n: number): string {
    const prefix = this.str('prefix');
    const suffix = this.str('suffix');
    const glued = suffix && !/^\s/.test(suffix) && suffix.length <= 2;
    return `${prefix}${n}${glued ? suffix : suffix ? ` ${suffix}` : ''}`;
  }

  render(): void {
    const label = this.str('label');
    const disabled = this.flag('disabled');
    const error = this.str('error');
    const dual = this.flag('dual');
    const toned = this.tone !== 'auto';
    const { min, max } = this.#bounds();
    const nums = this.#nums();
    const step = String(this.step > 0 ? this.step : 1);
    const prefix = this.str('prefix');
    const suffix = this.str('suffix');
    const name = label || this.str('accessibility-label');

    const field = qs(this, '.field');
    field.classList.toggle('dual', dual);
    field.classList.toggle('disabled', disabled);
    field.classList.toggle('toned', toned && !error);

    const labelEl = qs<HTMLLabelElement>(this, 'label.outside');
    renderLabel(labelEl, label, this.flag('required'));
    labelEl.hidden = !label;
    labelEl.classList.toggle('sr', this.str('label-accessibility-visibility') === 'exclusive');
    labelEl.classList.toggle('label-disabled', disabled);

    const slider = qs(this, '.rf-slider');
    slider.style.setProperty('--rf-a', String(dual ? this.#pct(nums[0]!) : 0));
    slider.style.setProperty('--rf-b', String(this.#pct(nums[nums.length - 1]!)));

    const ranges = this.#ranges();
    const thumbs = this.#thumbs();
    ranges.forEach((range, k) => {
      const on = k === 0 || dual;
      range.hidden = !on;
      thumbs[k]!.hidden = !on;
      if (!on) return;
      const n = nums[k]!;
      range.min = String(min);
      range.max = String(max);
      range.step = step;
      range.value = String(n);
      range.disabled = disabled;
      range.setAttribute('aria-valuetext', this.#text(n));
      range.setAttribute('aria-invalid', String(Boolean(error)));
      if (dual)
        range.setAttribute(
          'aria-label',
          `${name ? `${name}, ` : ''}${k === 0 ? 'minimum' : 'maximum'}`,
        );
      else if (!label) range.setAttribute('aria-label', name);
      else range.removeAttribute('aria-label');
      thumbs[k]!.style.setProperty('--rf-p', String(this.#pct(n)));
      thumbs[k]!.querySelector('.rf-output')!.textContent = this.#text(n);
    });
    // The end thumb is on top, unless the start one is at the top end: two thumbs at one value can be pulled apart.
    if (dual) {
      const startOnTop = nums[0]! >= max;
      ranges[0]!.style.zIndex = startOnTop ? '2' : '1';
      ranges[1]!.style.zIndex = startOnTop ? '1' : '2';
    }

    const boxes = [
      ...this.root.querySelectorAll<HTMLElement & { value: string; control?: HTMLInputElement }>(
        '.rf-num',
      ),
    ];
    const show = this.str('number-input') !== 'hidden';
    boxes[0]!.hidden = !dual || !show;
    boxes[1]!.hidden = !show;
    const setAttr = (el: Element, key: string, value: string | boolean | null): void => {
      if (value === null || value === false) el.removeAttribute(key);
      else if (el.getAttribute(key) !== (value === true ? '' : value))
        el.setAttribute(key, value === true ? '' : value);
    };
    boxes.forEach((box, k) => {
      if (k === 0 && !dual) return;
      const n = dual ? nums[k]! : nums[0]!;
      const typed = Number(String(box.value).replace(',', '.'));
      if (this.root.activeElement !== box || box.value === '' || typed !== n) box.value = String(n);
      const part = !dual
        ? name
        : k === 0
          ? t('molaris.rangeField.minimum', '{label} minimum', { label: name })
          : t('molaris.rangeField.maximum', '{label} maximum', { label: name });
      setAttr(box, 'label', part.trim() || t('molaris.rangeField.value', 'Value'));
      setAttr(box, 'prefix', prefix || null);
      setAttr(box, 'suffix', suffix || null);
      setAttr(box, 'disabled', disabled);
      setAttr(box, 'error', error || null);
      setAttr(box, 'tone', toned ? this.tone : null);
      box.control?.setAttribute('inputmode', 'decimal');
    });

    const marks = this.#marks();
    const holder = qs(this, '.rf-marks');
    field.classList.toggle('has-labels', Boolean(marks?.labels));
    const key = marks ? `${marks.labels}|${marks.values.join(',')}|${prefix}|${suffix}` : '';
    if (holder.dataset.key !== key) {
      holder.dataset.key = key;
      holder.replaceChildren(
        ...(marks
          ? marks.values.flatMap((n) => {
              const tick = document.createElement('span');
              tick.className = 'rf-mark';
              tick.setAttribute('part', 'mark');
              tick.style.setProperty('--rf-p', String(this.#pct(n)));
              if (!marks.labels) return [tick];
              const text = document.createElement('span');
              text.className = 'rf-label';
              const at = this.#pct(n);
              text.classList.toggle('at-start', at === 0);
              text.classList.toggle('at-end', at === 1);
              text.setAttribute('part', 'mark-label');
              text.setAttribute('aria-hidden', 'true');
              text.dataset.value = String(n);
              text.style.setProperty('--rf-p', String(at));
              text.textContent = this.#text(n);
              return [tick, text];
            })
          : []),
      );
    }

    const formName = this.str('name');
    if (!this.#internals) return;
    if (!formName || disabled) this.#internals.setFormValue(null);
    else if (dual) {
      const data = new FormData();
      data.append(formName, String(nums[0]));
      data.append(formName, String(nums[1]));
      this.#internals.setFormValue(data);
    } else this.#internals.setFormValue(String(nums[0]));
  }
}

export { MRangeField };

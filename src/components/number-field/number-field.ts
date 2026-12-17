// molaris-number-field: <m-number-field>, the s-number-field twin: decimal keyboard, characters filtered like
// s-number-field, prefix/suffix, and step controls (chevrons with a fine pointer, +/- buttons on touch
// screens) that step within min/max and dispatch input + change.
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, type ControlElement } from '../../internal/input.js';
import { css } from '../../internal/literals.js';

const NUMBER_FIELD_CSS = css`
  .steppers button {
    all: unset;
  }
  .steppers button:not(:disabled) {
    cursor: pointer;
  }
  .chevrons {
    display: none;
    flex-direction: column;
    margin-inline-end: calc(${p('space-300', '.75rem')} * -1);
  }
  .chevrons button {
    padding-inline: ${p('space-100', '.25rem')};
  }
  .chevrons .increment {
    padding-block-start: ${p('space-100', '.25rem')};
  }
  .chevrons .decrement {
    padding-block-end: ${p('space-100', '.25rem')};
  }
  .chevrons .inner-bg {
    --s-icon-color§: ${p('color-icon-secondary', '#8a8a8a')};
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: ${p('height-300', '.75rem')};
    inline-size: ${p('width-500', '1.25rem')};
    background-color: ${p('color-bg-fill-transparent-secondary', 'rgba(0,0,0,.06)')};
  }
  .chevrons .increment .inner-bg {
    border-start-start-radius: ${p('border-radius-control-inner', '.25rem')};
    border-start-end-radius: ${p('border-radius-control-inner', '.25rem')};
  }
  .chevrons .decrement .inner-bg {
    border-end-start-radius: ${p('border-radius-control-inner', '.25rem')};
    border-end-end-radius: ${p('border-radius-control-inner', '.25rem')};
  }
  .chevrons button:not(:disabled):hover .inner-bg {
    --s-icon-color§: ${p('color-icon-secondary-hover', '#616161')};
    background-color: ${p('color-bg-fill-tertiary-hover', '#d4d4d4')};
  }
  .chevrons button:not(:disabled):active .inner-bg {
    --s-icon-color§: ${p('color-icon-secondary-active', '#4a4a4a')};
    background-color: ${p('color-bg-fill-tertiary-active', '#ccc')};
  }
  .error .chevrons button:not(:disabled):hover .inner-bg {
    background-color: ${p('color-bg-fill-transparent-secondary-hover', 'rgba(0,0,0,.08)')};
  }
  .error .chevrons button:not(:disabled):active .inner-bg {
    background-color: ${p('color-bg-fill-transparent-secondary-active', 'rgba(0,0,0,.11)')};
  }
  .plus-minus {
    display: flex;
    gap: ${p('space-100', '.25rem')};
    margin-inline-end: calc(${p('space-100', '.25rem')} * -1);
  }
  .plus-minus button {
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: ${p('height-1000', '2.5rem')};
    inline-size: ${p('width-1000', '2.5rem')};
    background-color: ${p('color-bg-fill-transparent-secondary', 'rgba(0,0,0,.06)')};
    border-radius: ${p('border-radius-control-inner', '.25rem')};
    overflow: hidden;
  }
  .plus-minus button:not(:disabled):hover {
    background-color: ${p('color-bg-fill-tertiary-hover', '#d4d4d4')};
  }
  .plus-minus button:not(:disabled):active {
    background-color: ${p('color-bg-fill-tertiary-active', '#ccc')};
  }
  .plus-minus.small {
    margin-inline-end: calc(${p('space-200', '.5rem')} * -1);
  }
  .plus-minus.small button {
    block-size: ${p('height-900', '2.25rem')};
    inline-size: ${p('width-900', '2.25rem')};
  }
  .chevrons button:disabled .inner-bg,
  .plus-minus button:disabled {
    --s-icon-color§: ${p('color-icon-disabled', '#ccc')};
    background-color: ${p('color-bg-fill-disabled', 'rgba(0,0,0,.05)')};
  }
  @media ${DESKTOP_QUERY} {
    .chevrons {
      display: flex;
    }
    .plus-minus {
      display: none;
    }
  }
`;
defineSheet('number-field', () => NUMBER_FIELD_CSS);

const NUMBER_CHARS = /^[\d.,+\-eE]+$/;

/** Decimal places of a number, so 0.1 + 0.2 steps land on 0.3. */
const decimals = (n: number): number => {
  const [, fraction = ''] = String(n).split('.');
  return fraction.length;
};

const stepButton = (direction: number, icon: string, small: boolean): HTMLButtonElement => {
  const button = document.createElement('button');
  button.type = 'button';
  button.tabIndex = -1;
  button.setAttribute('aria-hidden', 'true');
  button.className = direction > 0 ? 'increment' : 'decrement';
  button.dataset.direction = String(direction);
  button.innerHTML = small
    ? `<div class="inner-bg"><s-icon size="small" type="${icon}"></s-icon></div>`
    : `<s-icon type="${icon}"></s-icon>`;
  return button;
};

class MNumberField extends MolarisInputField {
  // As s-number-field: a value that isn't a number reads and shows as empty.
  get value(): string {
    const v = super.value;
    return Number.isNaN(Number(v)) ? '' : v;
  }
  set value(v: unknown) {
    super.value = v;
  }
  displayValue(value: string): string {
    return Number.isNaN(Number(value)) ? '' : value;
  }

  static sheets = [...MolarisInputField.sheets, 'number-field'];
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    min: { type: 'number', default: -Infinity },
    max: { type: 'number', default: Infinity },
    step: { type: 'number', default: 1, min: 0 },
    'input-mode': 'string',
    prefix: 'string',
    suffix: 'string',
  };

  declare min: number;
  declare max: number;
  declare step: number;

  #steppers = this.#createSteppers();

  #createSteppers(): HTMLDivElement {
    const wrap = document.createElement('div');
    wrap.className = 'steppers';
    const chevrons = document.createElement('div');
    chevrons.className = 'chevrons';
    chevrons.append(stepButton(1, 'chevron-up', true), stepButton(-1, 'chevron-down', true));
    const plusMinus = document.createElement('div');
    plusMinus.className = 'plus-minus';
    plusMinus.append(stepButton(-1, 'minus', false), stepButton(1, 'plus', false));
    wrap.append(chevrons, plusMinus);
    wrap.addEventListener('click', (event) => {
      const button = (event.target as Element | null)?.closest('button');
      if (!button || button.disabled) return;
      event.stopPropagation();
      this.stepBy(Number(button.dataset.direction));
    });
    return wrap;
  }

  get #bounds(): { min: number; max: number } {
    const min = Number.isFinite(this.min) ? this.min : -Infinity;
    const max = Number.isFinite(this.max) ? this.max : Infinity;
    return { min, max };
  }

  /** Steps the value by `step` in a direction (1 or -1), clamped to min/max, like the step controls. */
  stepBy(direction: number): void {
    const step = this.step > 0 ? this.step : 1;
    const { min, max } = this.#bounds;
    const current = Number.parseFloat(this.value);
    const base = Number.isFinite(current) ? current : 0;
    const places = Math.max(decimals(step), decimals(base));
    const next = Math.min(max, Math.max(min, Number((base + direction * step).toFixed(places))));
    this.commitValue(String(next), { change: true });
  }

  acceptsInput(data: string): boolean {
    return NUMBER_CHARS.test(data);
  }

  prefixContent(): { icon: string; text: string } {
    return { icon: '', text: this.str('prefix') };
  }

  configureControl(control: ControlElement): void {
    const input = control as HTMLInputElement;
    input.inputMode = this.str('input-mode') || 'decimal';
    const { min, max } = this.#bounds;
    input.setAttribute('aria-valuemin', String(min));
    input.setAttribute('aria-valuemax', String(max));
    if (min === -Infinity) input.removeAttribute('aria-valuemin');
    if (max === Infinity) input.removeAttribute('aria-valuemax');
    input.setAttribute('role', 'spinbutton');
    // Arrow keys step, like a native number input.
    if (!input.dataset.mStepKeys) {
      input.dataset.mStepKeys = '';
      input.addEventListener('keydown', (event: KeyboardEvent) => {
        if (input.readOnly || input.disabled) return;
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault();
          this.stepBy(event.key === 'ArrowUp' ? 1 : -1);
        }
      });
    }
  }

  renderTrailing(trailing: HTMLElement): void {
    if (!this.#steppers.isConnected) trailing.append(this.#steppers);
    const locked = this.flag('disabled') || this.flag('read-only');
    const value = Number.parseFloat(this.value);
    const { min, max } = this.#bounds;
    for (const button of this.#steppers.querySelectorAll('button')) {
      const up = button.dataset.direction === '1';
      button.disabled = locked || (Number.isFinite(value) && (up ? value >= max : value <= min));
    }
    const label = this.str('label');
    const small = !label || this.str('label-accessibility-visibility') === 'exclusive';
    this.#steppers.querySelector('.plus-minus')?.classList.toggle('small', small);
  }
}

export { MNumberField };

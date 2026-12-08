// molaris-money-field: <m-money-field>, the s-money-field twin: number input with the currency symbol before
// the value. currency-code "auto" (default) uses MolarisConfig.currencyCode, then the storefront's active
// currency, then USD.
import { defineSheet } from '../../internal/core.js';
import { css } from '../../internal/literals.js';
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, type ControlElement } from '../../internal/input.js';

defineSheet(
  'money-field',
  () => css`
    #control {
      text-align: start;
    }
  `,
);

const symbolCache = new Map<string, string>();

/** Narrow currency symbol for a code and locale ("₫", "$", "€"), or the code itself if unknown. */
function currencySymbol(code: string, locale: string | undefined): string {
  const key = `${code}|${locale ?? ''}`;
  if (!symbolCache.has(key)) {
    let symbol = code;
    try {
      const parts = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: code,
        currencyDisplay: 'narrowSymbol',
      }).formatToParts(0);
      symbol = parts.find((part) => part.type === 'currency')?.value ?? code;
    } catch {
      // Unknown code: show it as is.
    }
    symbolCache.set(key, symbol);
  }
  return symbolCache.get(key) ?? code;
}

// Shopify's storefront global is not typed here.
function autoCurrency(): string {
  const shopify = (globalThis as { Shopify?: { currency?: { active?: string } } }).Shopify;
  return globalThis.MolarisConfig?.currencyCode || shopify?.currency?.active || 'USD';
}

class MMoneyField extends MolarisInputField {
  static inputType = 'number';
  static sheets = [...MolarisInputField.sheets, 'money-field'];
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    min: { type: 'number', default: 0 },
    max: { type: 'number', default: Infinity },
    'currency-code': { type: 'string', default: 'auto' },
  };

  declare min: number;
  declare max: number;

  constructor() {
    super();
    // A number input changes its value on wheel scroll while focused; blur it first, as s-money-field does.
    this.control.addEventListener(
      'wheel',
      () => {
        if (this.control.matches(':focus')) this.control.blur();
      },
      { passive: true },
    );
  }

  get currencySymbol(): string {
    const attr = this.str('currency-code');
    const code = !attr || attr === 'auto' ? autoCurrency() : attr.toUpperCase();
    const locale = (this.closest('[lang]') as HTMLElement | null)?.lang || undefined;
    return currencySymbol(code, locale);
  }

  prefixContent(): { icon: string; text: string } {
    return { icon: '', text: this.currencySymbol };
  }

  configureControl(control: ControlElement): void {
    const input = control as HTMLInputElement;
    input.inputMode = 'decimal';
    if (Number.isFinite(this.min)) input.min = String(this.min);
    else input.removeAttribute('min');
    if (Number.isFinite(this.max)) input.max = String(this.max);
    else input.removeAttribute('max');
    input.step = 'any';
  }
}

export { MMoneyField };

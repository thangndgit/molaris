// Shared attributes behave as on the Polaris twin (1.0.6 parity review).
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { define } from '../index.js';

type El = HTMLElement & {
  updateComplete: Promise<boolean>;
  value?: string;
  currencySymbol?: string;
};

beforeAll(() => {
  define('m');
});

afterEach(() => {
  document.body.replaceChildren();
});

async function make(tag: string, attrs: Record<string, string>, children = ''): Promise<El> {
  const el = document.createElement(tag) as El;
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  el.innerHTML = children;
  document.body.append(el);
  await el.updateComplete;
  await new Promise((r) => setTimeout(r));
  await el.updateComplete;
  return el;
}

/** The text the shadow root shows: no style text, nothing under a hidden element. */
function shownText(el: Element): string {
  const out: string[] = [];
  const walk = (node: Node): void => {
    if (node instanceof HTMLElement && (node.hidden || node.localName === 'style')) return;
    if (node.nodeType === Node.TEXT_NODE) out.push(node.textContent ?? '');
    node.childNodes.forEach(walk);
  };
  el.shadowRoot!.childNodes.forEach(walk);
  return out.join(' ').replace(/\s+/g, ' ').trim();
}

describe('icon, prefix and suffix', () => {
  it('show on the fields whose Polaris twin has them', async () => {
    for (const tag of ['m-text-field', 'm-number-field', 'm-url-field']) {
      const el = await make(tag, { label: 'Weight', prefix: '$', suffix: 'kg' });
      expect(shownText(el), tag).toContain('kg');
      expect(shownText(el), tag).toContain('$');
    }
  });

  it('are ignored by the fields whose Polaris twin has none', async () => {
    for (const tag of [
      'm-text-area',
      'm-email-field',
      'm-password-field',
      'm-search-field',
      'm-money-field',
    ]) {
      const el = await make(tag, {
        label: 'Weight',
        prefix: '@',
        suffix: 'kg',
        'currency-code': 'XXX',
      });
      expect(shownText(el), tag).not.toContain('kg');
      expect(shownText(el), tag).not.toContain('@');
    }
  });
});

describe('max-length counter', () => {
  it('shows in m-text-field and m-text-area only', async () => {
    for (const tag of ['m-text-field', 'm-text-area'])
      expect(
        shownText(await make(tag, { label: 'Title', value: 'Linen', 'max-length': '20' })),
        tag,
      ).toContain('5/20');
    for (const tag of ['m-email-field', 'm-url-field', 'm-password-field', 'm-search-field'])
      expect(
        shownText(await make(tag, { label: 'Title', value: 'Linen', 'max-length': '20' })),
        tag,
      ).not.toContain('5/20');
  });
});

describe('m-checkbox', () => {
  it('shows no asterisk for required, as s-checkbox, and stays required', async () => {
    const el = await make('m-checkbox', { label: 'Gift wrap', required: '' });
    expect(shownText(el)).not.toContain('*');
    expect((el.shadowRoot!.querySelector('input') as HTMLInputElement).required).toBe(true);
  });
});

describe('m-choice-list variant="auto"', () => {
  it('passes label visibility and accessibility labels to Polaris under its property names', async () => {
    const el = await make(
      'm-choice-list',
      { label: 'Placement', name: 'placement', 'label-accessibility-visibility': 'exclusive' },
      '<m-choice value="page" accessibility-label="Product page">Page</m-choice><m-choice value="cart">Cart</m-choice>',
    );
    const mirror = el.shadowRoot!.querySelector('s-choice-list')!;
    expect(mirror.getAttribute('labelAccessibilityVisibility')).toBe('exclusive');
    expect(mirror.hasAttribute('label-accessibility-visibility')).toBe(false);
    expect(mirror.querySelector('s-choice')!.getAttribute('accessibilityLabel')).toBe(
      'Product page',
    );
  });
});

describe('m-money-field currency', () => {
  const symbol = (code: string): string =>
    new Intl.NumberFormat(undefined, { style: 'currency', currency: code })
      .formatToParts(0)
      .find((p) => p.type === 'currency')!.value;

  afterEach(() => {
    delete (globalThis as { polaris?: unknown }).polaris;
  });

  it('shows no symbol without a currency, as s-money-field', async () => {
    const el = await make('m-money-field', { label: 'Price' });
    expect(el.currencySymbol).toBe('');
  });

  it('takes currency-code, then Polaris config, with the symbol Polaris shows', async () => {
    expect(
      (await make('m-money-field', { label: 'Price', 'currency-code': 'usd' })).currencySymbol,
    ).toBe(symbol('USD'));
    (globalThis as { polaris?: unknown }).polaris = { currencyCode: 'CAD' };
    expect((await make('m-money-field', { label: 'Price' })).currencySymbol).toBe(symbol('CAD'));
    (globalThis as { polaris?: unknown }).polaris = { currencyCode: 'XXX' };
    expect((await make('m-money-field', { label: 'Price' })).currencySymbol).toBe('');
  });
});

describe('m-number-field', () => {
  it('reads and shows a value that is not a number as empty, as s-number-field', async () => {
    const el = await make('m-number-field', { label: 'Quantity', value: 'Linen' });
    expect(el.value).toBe('');
    expect((el.shadowRoot!.querySelector('input') as HTMLInputElement).value).toBe('');
    el.value = '12';
    await el.updateComplete;
    expect(el.value).toBe('12');
  });
});

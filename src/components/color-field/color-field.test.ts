import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };

beforeAll(() => {
  define('m');
});

async function mount(tag: string, attrs: Record<string, string> = {}): Promise<El> {
  const el = document.createElement(tag) as El;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
import { normalizeColor } from './color-field.js';

describe('normalizeColor', () => {
  it('keeps hex as uppercase #RRGGBB', () => {
    expect(normalizeColor('#8051ff', false)).toBe('#8051FF');
    expect(normalizeColor('abc', false)).toBe('#AABBCC');
    expect(normalizeColor('', false)).toBe('');
  });
  it('keeps alpha only when allowed and not opaque', () => {
    expect(normalizeColor('#8051FFB3', true)).toBe('#8051FFB3');
    expect(normalizeColor('#8051FFB3', false)).toBe('#8051FF');
    expect(normalizeColor('#8051FFFF', true)).toBe('#8051FF');
  });
  it('reads CSS colors', () => {
    expect(normalizeColor('rgb(128, 81, 255)', false)).toBe('#8051FF');
    expect(normalizeColor('not a color', false)).toBe('');
  });
});

describe('m-color-field', () => {
  it('shows the value in the swatch and a picker panel', async () => {
    const el = await mount('m-color-field', { label: 'Brand color', value: '#8051FF' });
    const swatch = el.shadowRoot!.querySelector<HTMLButtonElement>('.swatch')!;
    expect(swatch.style.getPropertyValue('--m-swatch')).toBe('#8051FF');
    expect(el.shadowRoot!.querySelector('s-color-picker')).not.toBeNull();
    swatch.click();
    expect(swatch.getAttribute('aria-expanded')).toBe('true');
    swatch.click();
    expect(swatch.getAttribute('aria-expanded')).toBe('false');
    el.remove();
  });

  it('normalizes a typed value when it is committed', async () => {
    const el = await mount('m-color-field', { label: 'Color' });
    const input = el.shadowRoot!.querySelector('input')!;
    input.value = '8051ff';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(el.value).toBe('#8051FF');
    el.remove();
  });

  it('shows the eyedropper only when asked and where the browser supports it', async () => {
    const el = await mount('m-color-field', { label: 'Color' });
    const dropper = el.shadowRoot!.querySelector<HTMLButtonElement>('.trailing .icon-button')!;
    expect(dropper.hidden).toBe(true);
    el.setAttribute('eyedropper', '');
    await el.updateComplete;
    expect(dropper.hidden).toBe(!('EyeDropper' in globalThis));
    el.setAttribute('read-only', '');
    await el.updateComplete;
    expect(dropper.hidden).toBe(true);
    el.remove();
  });

  it('does not open the picker when read-only', async () => {
    const el = await mount('m-color-field', { label: 'Color', 'read-only': '' });
    const swatch = el.shadowRoot!.querySelector<HTMLButtonElement>('.swatch')!;
    expect(swatch.disabled).toBe(true);
    el.remove();
  });

  it('opens the picker from a click in the input and closes on Escape', async () => {
    const el = await mount('m-color-field', { label: 'Color', value: '#8051FF', suggested: '' });
    const input = el.shadowRoot!.querySelector('input')!;
    input.click();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    const picker = el.shadowRoot!.querySelector('s-color-picker')!;
    picker.dispatchEvent(new Event('change', { bubbles: true }));
    expect(el.hasAttribute('suggested')).toBe(true);
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    expect(input.getAttribute('aria-expanded')).toBe('false');
    el.remove();
  });

  it('takes a whole pasted color and closes', async () => {
    const el = await mount('m-color-field', { label: 'Color', value: '#8051FF' });
    const input = el.shadowRoot!.querySelector('input')!;
    let changes = 0;
    el.addEventListener('change', () => changes++);
    input.click();
    input.dispatchEvent(new Event('paste', { bubbles: true }));
    input.value = '#00ff00';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toBe('#00FF00');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(changes).toBe(1);
    el.remove();
  });
});

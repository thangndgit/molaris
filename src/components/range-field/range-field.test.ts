import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };

beforeAll(() => {
  define('m');
});

async function mount(html: string): Promise<HTMLElement> {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  for (const el of host.querySelectorAll('*'))
    if (el.localName.startsWith('m-')) await (el as El).updateComplete;
  return host;
}
const settle = async (el: El): Promise<void> => {
  for (let i = 0; i < 3; i++) await el.updateComplete;
};
const $ = (root: ParentNode, selector: string): El => root.querySelector(selector) as El;
const part = (el: Element, selector: string): HTMLElement =>
  el.shadowRoot!.querySelector(selector) as HTMLElement;
const count = (el: Element, type: string): { n: number } => {
  const box = { n: 0 };
  el.addEventListener(type, () => box.n++);
  return box;
};
describe('m-range-field', () => {
  it('keeps the slider and the number input in step', async () => {
    const el = $(
      await mount(
        '<m-range-field label="Radius" min="0" max="100" step="5" value="20" suffix="px"></m-range-field>',
      ),
      'm-range-field',
    );
    const range = part(el, '.rf-range.start') as HTMLInputElement;
    const number = part(el, '.rf-num.end') as unknown as El & { value: string };
    expect(range.value).toBe('20');
    expect(number.value).toBe('20');
    range.value = '45';
    range.dispatchEvent(new Event('input', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('45');
    expect(number.value).toBe('45');
    expect(el.valueAsNumber).toBe(45);
  });

  it('clamps and snaps a typed value', async () => {
    const el = $(
      await mount(
        '<m-range-field label="Radius" min="0" max="100" step="5" value="20"></m-range-field>',
      ),
      'm-range-field',
    );
    const number = part(el, '.rf-num.end') as unknown as El & { value: string };
    const change = count(el, 'change');
    number.value = '142';
    number.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('100');
    number.value = '33';
    number.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('35');
    expect(change.n).toBe(2);
  });

  it('number-input="hidden" leaves only the slider', async () => {
    const el = $(
      await mount('<m-range-field label="Opacity" number-input="hidden"></m-range-field>'),
      'm-range-field',
    );
    const number = part(el, '.rf-num.end');
    expect(!number || number.closest('[hidden]') !== null || number.hidden).toBe(true);
  });

  it('dual keeps two values in order, each with its number input, and submits both', async () => {
    const host = await mount(
      '<form><m-range-field label="Price" name="price" dual value="80,20" max="200" prefix="$"></m-range-field></form>',
    );
    const el = $(host, 'm-range-field');
    expect(el.value).toBe('20,80');
    const [start, end] = [
      part(el, '.rf-range.start') as HTMLInputElement,
      part(el, '.rf-range.end') as HTMLInputElement,
    ];
    expect(end.hidden).toBe(false);
    expect(start.getAttribute('aria-label')).toBe('Price, minimum');
    start.value = '120';
    start.dispatchEvent(new Event('input', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('80,80');
    expect(start.value).toBe('80');
    expect((part(el, '.rf-num.start') as unknown as { value: string }).value).toBe('80');
    expect(new FormData(host.querySelector('form')!).getAll('price')).toEqual(['80', '80']);
    expect(el.valueStart).toBe(80);
    expect(el.valueEnd).toBe(80);
  });

  it('marks draws ticks, and labelled marks set the value', async () => {
    const steps = $(
      await mount('<m-range-field label="Gap" max="32" step="4" marks="steps"></m-range-field>'),
      'm-range-field',
    );
    expect(steps.shadowRoot!.querySelectorAll('.rf-mark')).toHaveLength(9);
    expect(steps.shadowRoot!.querySelectorAll('.rf-label')).toHaveLength(0);
    const el = $(
      await mount(
        '<m-range-field label="Columns" min="1" max="6" value="3" marks="1,2,4,6"></m-range-field>',
      ),
      'm-range-field',
    );
    const labels = el.shadowRoot!.querySelectorAll<HTMLElement>('.rf-label');
    expect([...labels].map((n) => n.textContent)).toEqual(['1', '2', '4', '6']);
    const change = count(el, 'change');
    labels[2]!.click();
    await settle(el);
    expect(el.value).toBe('4');
    expect(change.n).toBe(1);
  });

  it('output shows the value with its prefix and suffix, and the thumb grows while held', async () => {
    const el = $(
      await mount('<m-range-field label="Opacity" value="60" suffix="%" output></m-range-field>'),
      'm-range-field',
    );
    expect(part(el, '.rf-thumb.start .rf-output').textContent).toBe('60%');
    expect(part(el, '.rf-range.start').getAttribute('aria-valuetext')).toBe('60%');
    part(el, '.rf-range.start').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(part(el, '.rf-thumb.start').classList.contains('dragging')).toBe(true);
    // A pointer press need not match :focus-visible; the held state must draw its own ring.
    expect(getComputedStyle(part(el, '.rf-thumb.start')).boxShadow).not.toBe('none');
    window.dispatchEvent(new PointerEvent('pointerup'));
    expect(part(el, '.rf-thumb.start').classList.contains('dragging')).toBe(false);
    part(el, '.rf-range.start').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointercancel'));
    expect(part(el, '.rf-thumb.start').classList.contains('dragging')).toBe(false);
  });

  it('tone colors the slider', async () => {
    const el = $(
      await mount('<m-range-field label="Opacity" tone="magic"></m-range-field>'),
      'm-range-field',
    );
    expect(part(el, '.field').classList.contains('toned')).toBe(true);
  });

  it('the number inputs are text fields that carry the prefix, suffix and error', async () => {
    const el = $(
      await mount(
        '<m-range-field label="Gap" value="8" suffix="px" error="Too small"></m-range-field>',
      ),
      'm-range-field',
    );
    const box = part(el, '.rf-num.end');
    expect(box.localName).toBe('m-text-field');
    expect(box.getAttribute('suffix')).toBe('px');
    expect(box.getAttribute('error')).toBe('Too small');
    expect(box.getAttribute('label-accessibility-visibility')).toBe('exclusive');
    expect(part(el, '.rf-num.start').hidden).toBe(true);
  });
});

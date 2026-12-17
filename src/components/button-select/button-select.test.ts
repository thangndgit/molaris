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
const key = (target: Element, k: string, init: KeyboardEventInit = {}): void => {
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
};

describe('m-button-select', () => {
  const markup = (
    attrs = '',
  ) => `<m-button-select label="Alignment" name="align" value="center" ${attrs}>
    <s-option value="left">Left</s-option><s-option value="center">Center</s-option><s-option value="right" icon="text-align-right">Right</s-option>
  </m-button-select>`;

  it('draws one radio per option with the value checked', async () => {
    const el = $(await mount(markup('layout="buttons"')), 'm-button-select');
    const radios = [...el.shadowRoot!.querySelectorAll('[role="radio"]')];
    expect(radios).toHaveLength(3);
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
    expect(part(el, '[role="radiogroup"]')).toBeTruthy();
  });

  it('an icon option shows its icon, named by its text', async () => {
    const el = $(await mount(markup('layout="buttons"')), 'm-button-select');
    const last = [...el.shadowRoot!.querySelectorAll('[role="radio"]')][2]!;
    expect(last.getAttribute('aria-label')).toBe('Right');
    expect(last.querySelector('s-icon')?.getAttribute('type')).toBe('text-align-right');
  });

  it('picks with a click and with the arrow keys, firing input and change', async () => {
    const el = $(await mount(markup('layout="buttons"')), 'm-button-select');
    const change = count(el, 'change');
    const radios = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>('[role="radio"]')];
    radios()[0]!.click();
    await settle(el);
    expect(el.value).toBe('left');
    key(radios()[0]!, 'ArrowRight');
    await settle(el);
    expect(el.value).toBe('center');
    key(radios()[1]!, 'End');
    await settle(el);
    expect(el.value).toBe('right');
    expect(change.n).toBe(3);
  });

  it('layout="select" uses a native select with the same options', async () => {
    const el = $(await mount(markup('layout="select"')), 'm-button-select');
    expect(el.currentLayout).toBe('select');
    const select = part(el, 'select') as HTMLSelectElement;
    expect([...select.options].map((o) => o.value)).toEqual(['left', 'center', 'right']);
    expect(select.value).toBe('center');
    select.value = 'right';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('right');
  });

  it('submits its value', async () => {
    const host = await mount(`<form>${markup('layout="buttons"')}</form>`);
    expect(new FormData(host.querySelector('form')!).get('align')).toBe('center');
  });
});

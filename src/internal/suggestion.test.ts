import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../index.js';

type SuggestEl = HTMLElement & {
  value: string;
  updateComplete: Promise<boolean>;
  suggest(value: unknown, displayValue?: string): void;
};

beforeAll(() => {
  define('m');
});

function mount(markup: string): { wrap: HTMLDivElement; el: SuggestEl } {
  const wrap = document.createElement('div');
  wrap.innerHTML = markup;
  document.body.append(wrap);
  return { wrap, el: wrap.firstElementChild as SuggestEl };
}

const actions = (el: Element) => el.shadowRoot!.querySelector('.m-suggestion') as HTMLElement;
const press = (el: Element, label: string) =>
  (
    el.shadowRoot!.querySelector(`.m-suggestion-button[aria-label="${label}"]`) as HTMLButtonElement
  ).click();

describe('suggestions', () => {
  it('suggest() shows the value with accept and dismiss; dismiss puts the old value back', async () => {
    const { wrap, el } = mount(
      '<m-text-field label="Color" value="Red" tone="magic"></m-text-field>',
    );
    await el.updateComplete;
    expect(actions(el).hidden).toBe(true);
    let changes = 0;
    el.addEventListener('change', () => changes++);
    el.suggest('Blue');
    await el.updateComplete;
    expect(el.value).toBe('Blue');
    expect(el.hasAttribute('suggested')).toBe(true);
    expect(actions(el).hidden).toBe(false);
    expect(el.shadowRoot!.querySelector('.m-box')!.classList.contains('suggested')).toBe(true);
    let dismissed = 0;
    el.addEventListener('suggestiondismiss', () => dismissed++);
    press(el, 'Dismiss suggested Color');
    await el.updateComplete;
    expect(dismissed).toBe(1);
    expect(el.value).toBe('Red');
    expect(el.hasAttribute('suggested')).toBe(false);
    expect(actions(el).hidden).toBe(true);
    expect(changes).toBe(0);
    wrap.remove();
  });

  it('accept keeps the value; a cancelled dismiss keeps the suggestion', async () => {
    const { wrap, el } = mount(
      '<m-select label="Size"><s-option value="s">S</s-option><s-option value="m">M</s-option></m-select>',
    );
    await el.updateComplete;
    el.suggest('m');
    await el.updateComplete;
    el.addEventListener('suggestiondismiss', (e) => e.preventDefault(), { once: true });
    press(el, 'Dismiss suggested Size');
    expect(el.hasAttribute('suggested')).toBe(true);
    const accepted: boolean[] = [];
    el.addEventListener('suggestionaccept', (e) => accepted.push((e as CustomEvent).detail.edited));
    press(el, 'Accept suggested Size');
    await el.updateComplete;
    expect(el.value).toBe('m');
    expect(el.hasAttribute('suggested')).toBe(false);
    expect(accepted).toEqual([false]);
    wrap.remove();
  });

  it('typing over a suggested value accepts it as edited', async () => {
    const { wrap, el } = mount(
      '<m-text-field label="Title" suggested value="Linen shirt"></m-text-field>',
    );
    await el.updateComplete;
    const accepted: boolean[] = [];
    el.addEventListener('suggestionaccept', (e) => accepted.push((e as CustomEvent).detail.edited));
    const input = el.shadowRoot!.querySelector('input')!;
    input.value = 'Linen overshirt';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    expect(el.value).toBe('Linen overshirt');
    expect(el.hasAttribute('suggested')).toBe(false);
    expect(accepted).toEqual([true]);
    wrap.remove();
  });

  it('hides the buttons while disabled, read-only or loading', async () => {
    const { wrap, el } = mount('<m-text-field label="Title" suggested value="A"></m-text-field>');
    await el.updateComplete;
    expect(actions(el).hidden).toBe(false);
    for (const attr of ['disabled', 'read-only', 'loading']) {
      el.setAttribute(attr, '');
      await el.updateComplete;
      expect(actions(el).hidden).toBe(true);
      el.removeAttribute(attr);
      await el.updateComplete;
    }
    wrap.remove();
  });
});

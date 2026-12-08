import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };
type Detail = Record<string, unknown>;

beforeAll(() => {
  define('m');
});

/** Puts the markup in the page and waits for every Molaris element in it to render. */
async function mount(html: string): Promise<HTMLElement> {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  for (const el of host.querySelectorAll('*'))
    if (el.localName.startsWith('m-')) await (el as El).updateComplete;
  return host;
}

const $ = (root: ParentNode, selector: string): El => root.querySelector(selector) as El;
// A tuple, so destructuring the first few needs no undefined checks (noUncheckedIndexedAccess).
const all = (root: ParentNode, selector: string) =>
  [...root.querySelectorAll(selector)] as [El, El, El, El, ...El[]];
const part = (el: Element, selector: string): HTMLElement =>
  el.shadowRoot!.querySelector(selector) as HTMLElement;
const call = (el: El, name: string, ...args: unknown[]): unknown =>
  (el[name] as (...a: unknown[]) => unknown).apply(el, args);
const inputOf = (el: El): HTMLInputElement =>
  el.shadowRoot!.querySelector('input') as HTMLInputElement;
const form = (host: HTMLElement): HTMLFormElement => host.querySelector('form') as HTMLFormElement;
const formValid = (host: HTMLElement): boolean => form(host).checkValidity();
const formData = (host: HTMLElement): [string, FormDataEntryValue][] => [
  ...new FormData(form(host)).entries(),
];

/** Each event of a type: a CustomEvent's detail (the item by its value), else just the type. */
function record(el: Element, type: string): Detail[] {
  const list: Detail[] = [];
  el.addEventListener(type, (event) => {
    const detail = (event as CustomEvent).detail as Detail | null | undefined;
    list.push(
      detail && typeof detail === 'object'
        ? {
            item: (detail.item as El | undefined)?.value,
            from: detail.from,
            to: detail.to,
            values: detail.values,
          }
        : { type },
    );
  });
  return list;
}

function press(_el: El, key: string, target: HTMLElement): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
}

const PAIR = (a = '', b = '') =>
  `<form><div><m-choice name="place" value="page"${a}>Product page</m-choice></div>` +
  `<div><m-choice name="place" value="card"${b}>Product card</m-choice></div></form>`;

describe('m-choice', () => {
  it('groups by name across separate parents: checking one unchecks the other', async () => {
    const host = await mount(PAIR(' checked'));
    const [page, card] = all(host, 'm-choice');
    expect(call(page, 'group')).toHaveLength(2);
    expect(page.checked).toBe(true);
    const events = record(card, 'change');
    inputOf(card).click();
    await card.updateComplete;
    expect(card.checked).toBe(true);
    expect(page.checked).toBe(false);
    expect(inputOf(page).checked).toBe(false);
    expect(events.length).toBe(1);
    expect(inputOf(card).getAttribute('role')).toBe('radio');
    expect(inputOf(card).getAttribute('aria-checked')).toBe('true');
    expect(inputOf(card).getAttribute('aria-posinset')).toBe('2');
    expect(inputOf(card).getAttribute('aria-setsize')).toBe('2');
    host.remove();
  });

  it('cannot be unchecked by a click, like a radio', async () => {
    const host = await mount(PAIR(' checked'));
    const page = $(host, 'm-choice');
    inputOf(page).click();
    await page.updateComplete;
    expect(page.checked).toBe(true);
    host.remove();
  });

  it('has one tab stop: the checked choice, else the first enabled one', async () => {
    const host = await mount(PAIR(' disabled', ''));
    const [page, card] = all(host, 'm-choice');
    expect(inputOf(page).tabIndex).toBe(-1);
    expect(inputOf(card).tabIndex).toBe(0);
    page.removeAttribute('disabled');
    card.checked = true;
    await page.updateComplete;
    expect(inputOf(page).tabIndex).toBe(-1);
    expect(inputOf(card).tabIndex).toBe(0);
    host.remove();
  });

  it('arrow keys move and select, skipping disabled choices', async () => {
    const host = await mount(
      PAIR(' checked').replace(
        '</form>',
        '<m-choice name="place" value="off" disabled>Off</m-choice><m-choice name="place" value="list">List</m-choice></form>',
      ),
    );
    const [page, card, , list] = all(host, 'm-choice');
    press(page, 'ArrowDown', inputOf(page));
    expect(card.checked).toBe(true);
    press(card, 'ArrowDown', inputOf(card));
    expect(list.checked).toBe(true);
    press(list, 'ArrowDown', inputOf(list));
    expect(page.checked).toBe(true);
    press(page, 'ArrowUp', inputOf(page));
    expect(list.checked).toBe(true);
    host.remove();
  });

  it('submits the checked value and makes a required group invalid until one is checked', async () => {
    const host = await mount(PAIR(' required'));
    const [page, card] = all(host, 'm-choice');
    expect(formValid(host)).toBe(false);
    expect(formData(host)).toEqual([]);
    card.checked = true;
    await card.updateComplete;
    expect(formValid(host)).toBe(true);
    expect(formData(host)).toEqual([['place', 'card']]);
    expect(inputOf(page).getAttribute('aria-required')).toBe('true');
    host.remove();
  });

  it('shows selected-content only while checked', async () => {
    const host = await mount(
      '<m-choice name="s" value="a">A<span slot="selected-content">Picked</span></m-choice><m-choice name="s" value="b">B</m-choice>',
    );
    const [a, b] = all(host, 'm-choice');
    expect(part(a, '[part="selected-content"]').hidden).toBe(true);
    a.checked = true;
    await a.updateComplete;
    expect(part(a, '[part="selected-content"]').hidden).toBe(false);
    b.checked = true;
    await a.updateComplete;
    expect(part(a, '[part="selected-content"]').hidden).toBe(true);
    host.remove();
  });
});

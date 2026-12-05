import { describe, expect, it, beforeAll } from 'vitest';
import { define, MChoiceList } from '../../index.js';

type ChoiceListEl = HTMLElement & {
  values: string[];
  activeOption: Element | null;
  move(delta: number): Element | null;
  pick(): boolean;
  clearActive(): void;
  updateComplete: Promise<boolean>;
};

beforeAll(() => {
  define('m');
});

async function mount(attrs: Record<string, string>, html: string): Promise<ChoiceListEl> {
  const el = document.createElement('m-choice-list') as ChoiceListEl;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = html;
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const CHOICES =
  '<s-choice value="a">A</s-choice><s-choice value="b" disabled>B</s-choice><s-choice value="c">C</s-choice>';

describe('m-choice-list', () => {
  it('is registered and form-associated', () => {
    expect(customElements.get('m-choice-list')).toBe(MChoiceList);
    expect(MChoiceList.formAssociated).toBe(true);
  });

  it('variant=list renders a row per choice and picks a single value', async () => {
    const el = await mount({ variant: 'list', label: 'Tag' }, CHOICES);
    const rows = el.shadowRoot!.querySelectorAll('.row');
    expect(rows.length).toBe(3);
    expect(rows[1]!.classList.contains('disabled')).toBe(true);

    let changes = 0;
    el.addEventListener('change', () => changes++);

    expect(el.move(1)?.getAttribute('value')).toBe('a');
    expect(el.activeOption?.getAttribute('value')).toBe('a');
    expect(el.pick()).toBe(true);
    expect(el.values).toEqual(['a']);
    expect(changes).toBe(1);
    expect(el.shadowRoot!.querySelectorAll('.row')[0]!.classList.contains('selected')).toBe(true);

    // moving skips the disabled row
    expect(el.move(1)?.getAttribute('value')).toBe('c');
    el.pick();
    expect(el.values).toEqual(['c']);

    el.clearActive();
    expect(el.activeOption).toBeNull();
    expect(el.pick()).toBe(false);
    el.remove();
  });

  it('variant=list with multiple toggles values and responds to arrow keys', async () => {
    const el = await mount({ variant: 'list', multiple: '' }, CHOICES);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(el.values).toEqual(['a']);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(el.values).toEqual([]);
    el.remove();
  });

  it('enter-hint activation does not scroll the page', async () => {
    const spacer = document.createElement('div');
    spacer.style.height = '2000px';
    document.body.append(spacer);
    window.scrollTo(0, 0);
    const el = await mount({ variant: 'list', 'enter-hint': 'Enter', label: 'Tag' }, CHOICES);
    expect(window.scrollY).toBe(0);
    expect(el.activeOption?.getAttribute('value')).toBe('a');
    el.remove();
    spacer.remove();
  });

  it('ArrowDown reveals the active row inside a scrolling container without moving the page', async () => {
    const host = document.createElement('div');
    host.style.cssText = 'height:80px;overflow:auto;margin-top:2000px';
    document.body.append(host);
    window.scrollTo(0, 0);
    const many =
      CHOICES +
      '<s-choice value="d">D</s-choice><s-choice value="e">E</s-choice><s-choice value="f">F</s-choice><s-choice value="g">G</s-choice>';
    const el = document.createElement('m-choice-list') as ChoiceListEl;
    el.setAttribute('variant', 'list');
    el.setAttribute('label', 'Tag');
    el.innerHTML = many;
    host.append(el);
    await el.updateComplete;
    const before = window.scrollY;
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(window.scrollY).toBe(before);
    expect(el.activeOption).toBeTruthy();
    el.remove();
    host.remove();
  });

  it('keeps picks made through values or clicks when options are filtered or re-rendered', async () => {
    const el = await mount(
      { variant: 'list', multiple: '', label: 'Vendor' },
      '<s-choice value="a" selected>A</s-choice><s-choice value="b">B</s-choice><s-choice value="c">C</s-choice>',
    );
    el.values = ['a', 'b'];
    await el.updateComplete;
    const [, b, c] = Array.from(el.querySelectorAll('s-choice')) as HTMLElement[];
    b!.hidden = true;
    c!.textContent = 'C2';
    await new Promise((resolve) => setTimeout(resolve));
    await el.updateComplete;
    expect(el.values).toEqual(['a', 'b']);
    b!.hidden = false;
    await new Promise((resolve) => setTimeout(resolve));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.row.selected').length).toBe(2);
    c!.setAttribute('selected', '');
    await new Promise((resolve) => setTimeout(resolve));
    expect(el.values).toEqual(['a', 'b', 'c']);
  });
});

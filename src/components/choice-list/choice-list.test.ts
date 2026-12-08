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

const rowsOf = (el: Element) =>
  Array.from(el.shadowRoot!.querySelector('.rows')!.children) as HTMLElement[];
const focusedRow = (el: Element) => {
  const active = el.shadowRoot!.activeElement as HTMLElement | null;
  return active?.classList.contains('row') ? active : null;
};
const tabIndexes = (el: Element) =>
  rowsOf(el).map((row) => (row.hasAttribute('tabindex') ? row.tabIndex : null));
const press = (el: Element, key: string) =>
  (focusedRow(el) ?? el).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );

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

  it('variant=list with multiple toggles values from the focused row', async () => {
    const el = await mount({ variant: 'list', multiple: '' }, CHOICES);
    el.focus();
    expect(focusedRow(el)?.textContent).toContain('A');
    press(el, ' ');
    expect(el.values).toEqual(['a']);
    press(el, ' ');
    expect(el.values).toEqual([]);
    // arrows move focus past the disabled row, Enter picks
    press(el, 'ArrowDown');
    expect(focusedRow(el)?.textContent).toContain('C');
    press(el, 'Enter');
    expect(el.values).toEqual(['c']);
    el.remove();
  });

  it('variant=list tab stops: one per single list, every row of a multiple list', async () => {
    const single = await mount(
      { variant: 'list' },
      '<s-choice value="a">A</s-choice><s-choice value="b" disabled>B</s-choice><s-choice value="c" selected>C</s-choice>',
    );
    expect(tabIndexes(single)).toEqual([-1, null, 0]);
    single.focus();
    expect(focusedRow(single)?.textContent).toContain('C');
    expect(single.activeOption?.getAttribute('value')).toBe('c');
    press(single, 'ArrowDown'); // wraps to the first row
    expect(focusedRow(single)?.textContent).toContain('A');
    expect(tabIndexes(single)).toEqual([0, null, -1]);
    expect(single.values).toEqual(['c']); // moving focus does not pick
    press(single, 'End');
    expect(focusedRow(single)?.textContent).toContain('C');
    single.remove();

    const multiple = await mount({ variant: 'list', multiple: '' }, CHOICES);
    expect(tabIndexes(multiple)).toEqual([0, null, 0]);
    multiple.remove();
  });

  it('variant=list driven by a field keeps its rows out of the tab order', async () => {
    const field = document.createElement('div');
    field.setAttribute('controls', 'driven-list');
    document.body.append(field);
    const el = await mount({ variant: 'list', id: 'driven-list' }, CHOICES);
    expect(tabIndexes(el)).toEqual([-1, null, -1]);
    el.remove();
    field.remove();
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
    el.focus({ preventScroll: true });
    press(el, 'ArrowDown');
    press(el, 'ArrowDown');
    press(el, 'ArrowDown');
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
  it('takes m-choice children: checked counts as selected, and auto mirrors them as s-choice', async () => {
    const items =
      '<m-choice value="a">A</m-choice><m-choice value="b" checked>B</m-choice><m-choice value="c" label="C" disabled></m-choice>';
    const list = await mount({ variant: 'list', label: 'Status' }, items);
    expect(list.values).toEqual(['b']);
    const rows = [...list.shadowRoot!.querySelectorAll('.row')];
    expect(rows.map((r) => r.querySelector('.label')!.textContent)).toEqual(['A', 'B', 'C']);
    expect(rows[2]!.classList.contains('disabled')).toBe(true);
    list.querySelector('m-choice[value="a"]')!.setAttribute('checked', '');
    await new Promise((resolve) => setTimeout(resolve));
    await list.updateComplete;
    expect(list.values).toEqual(['a']);
    list.remove();
    const auto = await mount({ label: 'Status' }, items);
    const mirror = [...auto.shadowRoot!.querySelectorAll('.mirror s-choice')];
    expect(mirror.map((c) => c.getAttribute('value'))).toEqual(['a', 'b', 'c']);
    expect(mirror[1]!.hasAttribute('selected')).toBe(true);
    expect(mirror[2]!.hasAttribute('disabled')).toBe(true);
    auto.remove();
  });
});

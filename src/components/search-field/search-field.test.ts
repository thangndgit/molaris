import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

type SearchField = HTMLElement & {
  updateComplete: Promise<boolean>;
  controls: string;
  onpendingcancel: ((ev: Event) => void) | null;
  value: string;
};

const create = async (attrs: Record<string, string> = {}): Promise<SearchField> => {
  const el = document.createElement('m-search-field') as SearchField;
  el.setAttribute('label', 'Search');
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
};

const keydown = (target: EventTarget, key: string): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  target.dispatchEvent(event);
  return event;
};

describe('m-search-field', () => {
  it('is registered and renders a search input with a search icon', async () => {
    expect(customElements.get('m-search-field')).toBeDefined();
    const el = await create();
    const input = el.shadowRoot?.querySelector('input');
    expect(input?.type).toBe('search');
    expect(el.shadowRoot?.querySelector('.prefix-icon s-icon')?.getAttribute('type')).toBe(
      'search',
    );
    expect(input?.hasAttribute('role')).toBe(false);
    el.remove();
  });

  it('turns off browser autofill suggestions when it controls a popup, unless autocomplete is set', async () => {
    const combo = await create({ controls: 'menu' });
    expect(combo.shadowRoot!.querySelector('input')!.autocomplete).toBe('off');
    combo.remove();
    const own = await create({ controls: 'menu', autocomplete: 'on' });
    expect(own.shadowRoot!.querySelector('input')!.autocomplete).toBe('on');
    own.remove();
  });

  it('exposes the controls attribute as a property', async () => {
    const el = await create({ controls: 'menu' });
    expect(el.controls).toBe('menu');
    el.controls = 'other';
    expect(el.getAttribute('controls')).toBe('other');
    el.remove();
  });

  it('becomes a combobox that follows the controlled popover', async () => {
    const menu = document.createElement('div');
    menu.id = 'search-menu';
    document.body.append(menu);
    const el = await create({ controls: 'search-menu' });
    const input = el.shadowRoot!.querySelector('input')!;
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    // A plain element without `open` has no expanded state.
    expect(input.hasAttribute('aria-expanded')).toBe(false);

    el.removeAttribute('controls');
    await el.updateComplete;
    expect(input.hasAttribute('role')).toBe(false);
    expect(input.hasAttribute('aria-autocomplete')).toBe(false);
    el.remove();
    menu.remove();
  });

  it('tracks aria-expanded from the controlled element open state', async () => {
    const menu = document.createElement('div') as unknown as HTMLElement & { open: boolean };
    menu.id = 'search-menu-open';
    Object.defineProperty(menu, 'open', {
      get: () => menu.hasAttribute('open'),
      set: (v: boolean) => menu.toggleAttribute('open', v),
    });
    document.body.append(menu);
    const el = await create({ controls: 'search-menu-open' });
    const input = el.shadowRoot!.querySelector('input')!;
    expect(input.getAttribute('aria-expanded')).toBe('false');

    menu.setAttribute('open', '');
    menu.dispatchEvent(new Event('toggle'));
    expect(input.getAttribute('aria-expanded')).toBe('true');
    menu.removeAttribute('open');
    menu.dispatchEvent(new Event('toggle'));
    expect(input.getAttribute('aria-expanded')).toBe('false');
    el.remove();
    menu.remove();
  });

  it('clears the value with the clear button', async () => {
    const el = await create({ value: 'shirt' });
    const clear = el.shadowRoot!.querySelector<HTMLButtonElement>('.icon-button')!;
    expect(clear.hidden).toBe(false);
    clear.click();
    expect(el.value).toBe('');
    el.remove();
  });

  it('marks the field as having filters and clears the placeholder', async () => {
    const el = document.createElement('m-search-field') as SearchField;
    el.setAttribute('label', 'Search');
    el.setAttribute('placeholder', 'Search and filter');
    const chip = document.createElement('m-clickable-chip');
    chip.slot = 'chips';
    chip.textContent = 'Tag is';
    el.append(chip);
    document.body.append(el);
    await el.updateComplete;

    const wrapper = el.shadowRoot!.querySelector('.input-wrapper')!;
    expect(wrapper.classList.contains('has-filters')).toBe(true);
    expect(el.shadowRoot!.querySelector<HTMLElement>('.chips')!.hidden).toBe(false);
    expect(el.shadowRoot!.querySelector('input')!.placeholder).toBe('');
    el.remove();
  });

  it('re-renders when a pending filter is added to the light DOM', async () => {
    const el = await create();
    const wrapper = el.shadowRoot!.querySelector('.input-wrapper')!;
    expect(wrapper.classList.contains('has-filters')).toBe(false);

    const pending = document.createElement('m-clickable-chip');
    pending.slot = 'pending';
    pending.textContent = 'Vendor is';
    el.append(pending);
    // MutationObserver callback, then the render microtask.
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    expect(wrapper.classList.contains('has-filters')).toBe(true);
    expect(el.shadowRoot!.querySelector<HTMLElement>('.pending')!.hidden).toBe(false);
    el.remove();
  });

  it('dispatches pendingcancel on Backspace in an empty query with a pending filter', async () => {
    const el = document.createElement('m-search-field') as SearchField;
    el.setAttribute('label', 'Search');
    const pending = document.createElement('m-clickable-chip');
    pending.slot = 'pending';
    pending.textContent = 'Vendor is';
    el.append(pending);
    document.body.append(el);
    await el.updateComplete;

    let cancelled = 0;
    el.onpendingcancel = () => {
      cancelled += 1;
    };
    const event = keydown(el.shadowRoot!.querySelector('input')!, 'Backspace');
    expect(cancelled).toBe(1);
    expect(event.defaultPrevented).toBe(true);
    el.remove();
  });

  it('removes the last removable chip on Backspace in an empty query', async () => {
    const el = document.createElement('m-search-field') as SearchField;
    el.setAttribute('label', 'Search');
    const first = document.createElement('m-clickable-chip');
    first.slot = 'chips';
    first.textContent = 'Tag is';
    const last = document.createElement('m-clickable-chip');
    last.slot = 'chips';
    last.setAttribute('removable', '');
    last.textContent = 'VIP';
    el.append(first, last);
    document.body.append(el);
    await el.updateComplete;

    const removed: Element[] = [];
    el.addEventListener('remove', (event) => removed.push(event.target as Element));
    keydown(el.shadowRoot!.querySelector('input')!, 'Backspace');
    expect(removed).toEqual([last]);
    el.remove();
  });

  it('propagates disabled to slotted chips through OWNER_DISABLED', async () => {
    const owner = Symbol.for('molaris.owner-disabled');
    const calls: boolean[] = [];
    const el = document.createElement('m-search-field') as SearchField;
    el.setAttribute('label', 'Search');
    const group = document.createElement('div') as unknown as HTMLElement &
      Record<symbol, (d: boolean) => void>;
    group.slot = 'chips';
    group[owner] = (disabled) => {
      calls.push(disabled);
    };
    el.append(group);
    document.body.append(el);
    await el.updateComplete;
    expect(calls.at(-1)).toBe(false);

    el.setAttribute('disabled', '');
    await el.updateComplete;
    expect(calls.at(-1)).toBe(true);
    el.remove();
  });

  it('puts filters and the query on a scroll track by default', async () => {
    const el = document.createElement('m-search-field') as SearchField;
    el.setAttribute('label', 'Search');
    const chip = document.createElement('m-clickable-chip');
    chip.slot = 'chips';
    chip.textContent = 'Tag is';
    el.append(chip);
    document.body.append(el);
    await el.updateComplete;
    const track = el.shadowRoot!.querySelector('.track');
    const wrapper = el.shadowRoot!.querySelector('.input-wrapper');
    expect(track).toBeTruthy();
    expect(track!.contains(el.shadowRoot!.querySelector('input')!)).toBe(true);
    expect(wrapper!.classList.contains('has-filters')).toBe(true);
    expect(wrapper!.classList.contains('wrap')).toBe(false);
    el.setAttribute('filter-overflow', 'wrap');
    await el.updateComplete;
    expect(wrapper!.classList.contains('wrap')).toBe(true);
    el.remove();
  });

  it('fires a cancelable clear event that can drop filters in one shot', async () => {
    const el = document.createElement('m-search-field') as SearchField & {
      onclear: ((ev: Event) => void) | null;
    };
    el.setAttribute('label', 'Search');
    el.value = 'q';
    const chip = document.createElement('m-clickable-chip');
    chip.slot = 'chips';
    chip.setAttribute('removable', '');
    chip.textContent = 'Tag is';
    el.append(chip);
    document.body.append(el);
    await el.updateComplete;

    let cleared = false;
    el.addEventListener('clear', (event) => {
      cleared = true;
      event.preventDefault();
      chip.remove();
    });
    const button = el.shadowRoot!.querySelector('.icon-button') as HTMLButtonElement;
    expect(button.hidden).toBe(false);
    button.focus();
    await el.updateComplete;
    button.click();
    await el.updateComplete;
    expect(cleared).toBe(true);
    expect(el.value).toBe('');
    expect(el.querySelector('[slot="chips"]')).toBeNull();
    el.remove();
  });

  it('anchors to the whole field without filters, and from the query with filters', async () => {
    const ANCHOR = Symbol.for('molaris.anchor');
    const plain = await create();
    const plainAnchor = (plain as unknown as Record<symbol, unknown>)[ANCHOR];
    expect(plainAnchor).toBe(plain.shadowRoot!.querySelector('.input-wrapper'));
    plain.remove();

    const el = document.createElement('m-search-field') as SearchField;
    el.setAttribute('label', 'Search');
    const chip = document.createElement('m-clickable-chip');
    chip.slot = 'chips';
    chip.textContent = 'Tag is';
    el.append(chip);
    document.body.append(el);
    await el.updateComplete;
    const anchor = (el as unknown as Record<symbol, { getBoundingClientRect(): DOMRect }>)[ANCHOR]!;
    expect(anchor).not.toBeInstanceOf(Element);
    expect(anchor.getBoundingClientRect()).toBeInstanceOf(DOMRect);
    el.remove();
  });
});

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
const values = (list: El): string[] => list.values as string[];
const item = (list: El, value: string): El => $(list, `[value="${value}"]`);
const handle = (el: El): HTMLElement => part(el, '.handle');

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

function press(el: El, key: string, target: HTMLElement = handle(el)): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
}

function pointer(target: HTMLElement, type: string, clientY: number, pointerId: number): void {
  const clientX = target.getBoundingClientRect().left + 4;
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId,
      clientX,
      clientY,
      button: 0,
      isPrimary: true,
      bubbles: true,
      composed: true,
    }),
  );
}

/** Runs requestAnimationFrame callbacks by hand, so a frame loop can be stepped without waiting. */
function stubFrames(): { flush(max: number): void; restore(): void } {
  const queue: FrameRequestCallback[] = [];
  const original = window.requestAnimationFrame;
  window.requestAnimationFrame = (callback: FrameRequestCallback) => queue.push(callback);
  return {
    flush(max: number) {
      for (let i = 0; i < max && queue.length; i++) queue.shift()!(performance.now());
    },
    restore() {
      window.requestAnimationFrame = original;
    },
  };
}

const LIST = (extra = '') =>
  `<m-sortable-list label="Columns"${extra}>` +
  '<m-sortable-item value="product" locked>Product</m-sortable-item>' +
  '<m-sortable-item value="status">Status</m-sortable-item>' +
  '<m-sortable-item value="inventory">Inventory</m-sortable-item>' +
  '<m-sortable-item value="vendor">Vendor</m-sortable-item>' +
  '</m-sortable-list>';

describe('m-sortable-list', () => {
  it('is a labelled list of list items', async () => {
    const host = await mount(LIST());
    const list = $(host, 'm-sortable-list');
    expect(list.getAttribute('role')).toBe('list');
    expect(list.getAttribute('aria-label')).toBe('Columns');
    expect(all(host, 'm-sortable-item').every((el) => el.getAttribute('role') === 'listitem')).toBe(
      true,
    );
    list.removeAttribute('label');
    await list.updateComplete;
    expect(list.hasAttribute('aria-label')).toBe(false);
    host.remove();
  });

  it('names each handle and describes its keys; a locked handle is out of reach', async () => {
    const host = await mount(LIST());
    const [locked, status] = all(host, 'm-sortable-item');
    expect(handle(status).getAttribute('aria-label')).toBe('Move Status');
    expect(handle(status).getAttribute('aria-describedby')).toBe('hint');
    expect(part(status, '#hint').textContent).toContain('Arrow keys');
    expect(handle(status).tabIndex).toBe(0);
    expect(handle(locked).getAttribute('aria-label')).toBe('Product, locked');
    expect(handle(locked).tabIndex).toBe(-1);
    expect(handle(locked).getAttribute('aria-disabled')).toBe('true');
    expect(handle(locked).hasAttribute('aria-describedby')).toBe(false);
    host.remove();
  });

  it('moves with the arrow keys, Home and End, and stops at a locked item', async () => {
    const host = await mount(LIST());
    const list = $(host, 'm-sortable-list');
    const changes = record(list, 'change');
    press(item(list, 'vendor'), 'ArrowUp');
    expect(list.values).toEqual(['product', 'status', 'vendor', 'inventory']);
    expect(changes[0]).toEqual({
      item: 'vendor',
      from: 3,
      to: 2,
      values: ['product', 'status', 'vendor', 'inventory'],
    });
    expect(part(list, '.live').textContent).toBe('Vendor, position 3 of 4');
    press(item(list, 'vendor'), 'Home');
    expect(list.values).toEqual(['product', 'vendor', 'status', 'inventory']);
    press(item(list, 'vendor'), 'ArrowUp');
    expect(list.values).toEqual(['product', 'vendor', 'status', 'inventory']);
    press(item(list, 'status'), 'End');
    expect(list.values).toEqual(['product', 'vendor', 'inventory', 'status']);
    press(item(list, 'product'), 'ArrowDown');
    expect(list.values).toEqual(['product', 'vendor', 'inventory', 'status']);
    expect(changes.length).toBe(3);
    host.remove();
  });

  it('skips hidden items for keys and the announced position', async () => {
    const host = await mount(LIST());
    const list = $(host, 'm-sortable-list');
    item(list, 'inventory').hidden = true;
    const changes = record(list, 'change');
    press(item(list, 'vendor'), 'ArrowUp');
    expect(list.values).toEqual(['product', 'vendor', 'status', 'inventory']);
    expect(changes.at(0)?.from).toBe(3);
    expect(changes.at(0)?.to).toBe(1);
    expect(part(list, '.live').textContent).toBe('Vendor, position 2 of 3');
    host.remove();
  });

  it('does nothing while disabled and draws every row disabled', async () => {
    const host = await mount(LIST(' disabled'));
    const list = $(host, 'm-sortable-list');
    const status = item(list, 'status');
    await status.updateComplete;
    expect(handle(status).tabIndex).toBe(-1);
    expect(part(status, '.row').classList.contains('off')).toBe(true);
    press(status, 'ArrowDown');
    expect(list.values).toEqual(['product', 'status', 'inventory', 'vendor']);
    list.removeAttribute('disabled');
    await list.updateComplete;
    await status.updateComplete;
    expect(handle(status).tabIndex).toBe(0);
    expect(part(status, '.row').classList.contains('off')).toBe(false);
    host.remove();
  });

  it('values reorders and move() keeps locked walls without firing change', async () => {
    const host = await mount(LIST());
    const list = $(host, 'm-sortable-list');
    const changes = record(list, 'change');
    list.values = ['vendor', 'status'];
    expect(list.values).toEqual(['vendor', 'status', 'product', 'inventory']);
    list.values = ['product', 'status', 'inventory', 'vendor'];
    expect(call(list, 'move', item(list, 'vendor'), 0)).toBe(1);
    expect(list.values).toEqual(['product', 'vendor', 'status', 'inventory']);
    expect(changes.length).toBe(0);
    host.remove();
  });

  it('reorders by dragging a handle, and Escape cancels a drag', async () => {
    const host = await mount(LIST());
    const list = $(host, 'm-sortable-list');
    const changes = record(list, 'change');
    const status = item(list, 'status');
    const vendor = item(list, 'vendor');
    const start = handle(status).getBoundingClientRect();
    const end = vendor.getBoundingClientRect();
    pointer(handle(status), 'pointerdown', start.top + 4, 1);
    pointer(handle(status), 'pointermove', end.bottom - 2, 1);
    expect(status.hasAttribute('dragging')).toBe(true);
    pointer(handle(status), 'pointerup', end.bottom - 2, 1);
    expect(list.values).toEqual(['product', 'inventory', 'vendor', 'status']);
    expect(changes[0]).toEqual({
      item: 'status',
      from: 1,
      to: 3,
      values: ['product', 'inventory', 'vendor', 'status'],
    });
    expect(all(host, 'm-sortable-item').every((el) => el.style.transform === '')).toBe(true);

    const top = item(list, 'inventory').getBoundingClientRect();
    pointer(handle(vendor), 'pointerdown', vendor.getBoundingClientRect().top + 4, 2);
    pointer(handle(vendor), 'pointermove', top.top + 2, 2);
    press(vendor, 'Escape');
    expect(vendor.hasAttribute('dragging')).toBe(false);
    expect(list.values).toEqual(['product', 'inventory', 'vendor', 'status']);
    expect(changes.length).toBe(1);
    host.remove();
  });

  it('keeps other children, such as dividers, in their places', async () => {
    const host = await mount(
      '<m-sortable-list label="Options">' +
        '<m-sortable-item value="type">Type</m-sortable-item>' +
        '<s-divider></s-divider>' +
        '<m-sortable-item value="color">Color</m-sortable-item>' +
        '</m-sortable-list>',
    );
    const list = $(host, 'm-sortable-list');
    const order = () =>
      [...list.children]
        .map((el) => (el.localName === 's-divider' ? '|' : el.getAttribute('value')))
        .join(' ');
    handle(item(list, 'color')).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, composed: true }),
    );
    expect(order()).toBe('color | type');
    list.values = ['type', 'color'];
    expect(order()).toBe('type | color');
    host.remove();
  });

  it('fires activate for a click on a clickable row, but not on its handle', async () => {
    const host = await mount(
      '<m-sortable-list label="Options">' +
        '<m-sortable-item value="type" clickable>Type</m-sortable-item>' +
        '</m-sortable-list>',
    );
    const list = $(host, 'm-sortable-list');
    const row = item(list, 'type');
    let fired = 0;
    list.addEventListener('activate', () => fired++);
    handle(row).click();
    expect(fired).toBe(0);
    row.shadowRoot!.querySelector<HTMLElement>('.row')!.click();
    expect(fired).toBe(1);
    const label = row.shadowRoot!.querySelector<HTMLElement>('.label')!;
    expect(label.getAttribute('role')).toBe('button');
    label.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
    );
    expect(fired).toBe(2);
    host.remove();
  });

  it('drops a stale hover fill when a row turns clickable again', async () => {
    const host = await mount(
      '<m-sortable-list label="Options"><m-sortable-item value="type" clickable>Type</m-sortable-item></m-sortable-list>',
    );
    const row = item($(host, 'm-sortable-list'), 'type');
    const box = row.shadowRoot!.querySelector<HTMLElement>('.row')!;
    box.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse' }));
    expect(box.classList.contains('hover')).toBe(true);
    row.removeAttribute('clickable');
    await row.updateComplete;
    row.setAttribute('clickable', '');
    await row.updateComplete;
    expect(box.classList.contains('hover')).toBe(false);
    host.remove();
  });

  it('takes gap from the Polaris spacing scale', async () => {
    const host = await mount(
      '<m-sortable-list label="Values" gap="none"><m-sortable-item value="a">A</m-sortable-item></m-sortable-list>',
    );
    expect(getComputedStyle($(host, 'm-sortable-list')).rowGap).toBe('0px');
    host.remove();
  });

  it('names a row by accessibility-label when it has one', async () => {
    const host = await mount(
      '<m-sortable-list label="Values">' +
        '<m-sortable-item value="a" accessibility-label="Tank top"><input value="Tank top"></m-sortable-item>' +
        '</m-sortable-list>',
    );
    const list = $(host, 'm-sortable-list');
    await Promise.resolve();
    expect(handle(item(list, 'a')).getAttribute('aria-label')).toBe('Move Tank top');
    host.remove();
  });

  it('lets a tall row pass a short one, and follows the pointer past the list', async () => {
    const host = await mount(
      '<m-sortable-list label="Options">' +
        '<m-sortable-item value="type">Type</m-sortable-item>' +
        '<m-sortable-item value="color"><div style="height:300px">Color</div></m-sortable-item>' +
        '</m-sortable-list>',
    );
    const list = $(host, 'm-sortable-list');
    const short = item(list, 'type');
    const tall = item(list, 'color');
    const y = handle(tall).getBoundingClientRect().top + 4;
    const lift = short.getBoundingClientRect().height * 0.6;
    pointer(handle(tall), 'pointerdown', y, 5);
    pointer(handle(tall), 'pointermove', y - lift, 5);
    expect(short.style.transform).not.toBe('');
    // far above the list: the row keeps following, the place stays first
    pointer(handle(tall), 'pointermove', y - 1000, 5);
    expect(tall.style.transform).toBe(`translateY(${-1000}px)`);
    pointer(handle(tall), 'pointerup', y - 1000, 5);
    expect(list.values).toEqual(['color', 'type']);
    host.remove();
  });

  it('scrolls its scrolling container while a drag is near an edge', async () => {
    const host = await mount('<div class="box"></div>');
    const box = $(host, '.box');
    box.style.cssText = 'height:120px;overflow:auto;width:280px';
    box.innerHTML =
      '<m-sortable-list>' +
      Array.from(
        { length: 12 },
        (_, i) => `<m-sortable-item value="${i}">Item ${i}</m-sortable-item>`,
      ).join('') +
      '</m-sortable-list>';
    const list = $(box, 'm-sortable-list');
    await list.updateComplete;
    for (const el of all(box, 'm-sortable-item')) await el.updateComplete;
    const frames = stubFrames();
    try {
      const first = item(list, '0');
      const bottom = box.getBoundingClientRect().bottom;
      pointer(handle(first), 'pointerdown', handle(first).getBoundingClientRect().top + 4, 3);
      pointer(handle(first), 'pointermove', bottom - 5, 3);
      frames.flush(200);
      // Browsers can leave a few pixels of unreachable scrollHeight (subpixel layout); one SPEED is enough.
      expect(box.scrollHeight - box.clientHeight - box.scrollTop).toBeLessThan(16);
      const rect = first.getBoundingClientRect();
      expect(Math.abs(rect.top + rect.height / 2 - (bottom - 5))).toBeLessThan(24);
      pointer(handle(first), 'pointerup', bottom - 5, 3);
      expect(values(list).indexOf('0')).toBeGreaterThanOrEqual(10);
      frames.flush(10);

      const last = item(list, '11');
      const top = box.getBoundingClientRect().top;
      pointer(handle(last), 'pointerdown', handle(last).getBoundingClientRect().top + 4, 4);
      pointer(handle(last), 'pointermove', top + 3, 4);
      frames.flush(200);
      expect(box.scrollTop).toBe(0);
      pointer(handle(last), 'pointerup', top + 3, 4);
      expect(values(list)[0]).toBe('11');
    } finally {
      frames.restore();
    }
    host.remove();
  });
});

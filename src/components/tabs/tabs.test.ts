import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };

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
const all = (root: ParentNode, selector: string) =>
  [...root.querySelectorAll(selector)] as [El, El, El, El, ...El[]];
const part = (el: Element, selector: string): HTMLElement =>
  el.shadowRoot!.querySelector(selector) as HTMLElement;

function press(target: HTMLElement, key: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));
}

function changes(el: Element): unknown[] {
  const list: unknown[] = [];
  el.addEventListener('change', (event) => list.push((event as CustomEvent).detail));
  return list;
}

const PANELS = `<m-tabs accessibility-label="Settings">
  <m-tab value="a">General</m-tab>
  <m-tab value="b">Notifications <s-badge slot="end">3</s-badge></m-tab>
  <m-tab value="c" disabled>Billing</m-tab>
  <m-tab value="d">Advanced</m-tab>
  <m-tab-panel value="a"><input name="store" /></m-tab-panel>
  <m-tab-panel value="b">Notifications</m-tab-panel>
  <m-tab-panel value="c">Billing</m-tab-panel>
  <m-tab-panel value="d">Advanced</m-tab-panel>
</m-tabs>`;

describe('m-tabs', () => {
  it('selects the first enabled tab and wires the tabs pattern', async () => {
    const host = await mount(PANELS);
    const tabs = $(host, 'm-tabs');
    const [a, b, c] = all(host, 'm-tab');
    const [pa, pb] = all(host, 'm-tab-panel');
    expect(part(tabs, '.list').getAttribute('role')).toBe('tablist');
    expect(part(tabs, '.list').getAttribute('aria-label')).toBe('Settings');
    expect(a.getAttribute('role')).toBe('tab');
    expect(a.getAttribute('aria-selected')).toBe('true');
    expect(b.getAttribute('aria-selected')).toBe('false');
    expect([a.tabIndex, b.tabIndex]).toEqual([0, -1]);
    expect(c.getAttribute('aria-disabled')).toBe('true');
    expect(a.getAttribute('aria-controls')).toBe(pa.id);
    expect(pa.getAttribute('role')).toBe('tabpanel');
    expect(pa.getAttribute('aria-labelledby')).toBe(a.id);
    expect([pa.hidden, pb.hidden]).toEqual([false, true]);
    host.remove();
  });

  it('selects on click, reflects value and fires change once', async () => {
    const host = await mount(PANELS);
    const tabs = $(host, 'm-tabs');
    const log = changes(tabs);
    const [a, b, c] = all(host, 'm-tab');
    b.click();
    await tabs.updateComplete;
    expect(tabs.getAttribute('value')).toBe('b');
    expect(b.getAttribute('aria-selected')).toBe('true');
    expect(a.tabIndex).toBe(-1);
    b.click();
    c.click();
    await tabs.updateComplete;
    expect(log).toEqual([{ value: 'b', previous: 'a' }]);
    expect(tabs.getAttribute('value')).toBe('b');
    host.remove();
  });

  it('keeps hidden panels in the page, with their fields', async () => {
    const host = await mount(PANELS);
    const tabs = $(host, 'm-tabs');
    const input = host.querySelector('input')!;
    input.value = 'Linen & Co';
    (tabs as unknown as { select(v: string): void }).select('d');
    await tabs.updateComplete;
    expect(input.isConnected).toBe(true);
    expect((input.closest('m-tab-panel') as El).hidden).toBe(true);
    tabs.setAttribute('value', 'a');
    await tabs.updateComplete;
    expect(input.value).toBe('Linen & Co');
    host.remove();
  });

  it('select() and setting value fire no change', async () => {
    const host = await mount(PANELS);
    const tabs = $(host, 'm-tabs');
    const log = changes(tabs);
    (tabs as unknown as { select(v: string): void }).select('b');
    await tabs.updateComplete;
    expect($(host, 'm-tab[value="b"]').getAttribute('aria-selected')).toBe('true');
    expect(log).toEqual([]);
    host.remove();
  });

  it('moves and selects with the arrow keys, Home and End, skipping disabled tabs', async () => {
    const host = await mount(PANELS);
    const tabs = $(host, 'm-tabs');
    const log = changes(tabs);
    const [a, b, , d] = all(host, 'm-tab');
    a.focus();
    press(a, 'ArrowRight');
    await tabs.updateComplete;
    expect(document.activeElement).toBe(b);
    press(b, 'ArrowRight');
    await tabs.updateComplete;
    expect(document.activeElement).toBe(d);
    press(d, 'ArrowRight');
    await tabs.updateComplete;
    expect(document.activeElement).toBe(a);
    press(a, 'End');
    await tabs.updateComplete;
    press(d, 'Home');
    await tabs.updateComplete;
    expect(log.map((x) => (x as { value: string }).value)).toEqual(['b', 'd', 'a', 'd', 'a']);
    host.remove();
  });

  it('works as a view switcher without panels', async () => {
    const host = await mount(
      '<m-tabs value="b"><m-tab value="a">All</m-tab><m-tab value="b">Open</m-tab></m-tabs>',
    );
    const tabs = $(host, 'm-tabs');
    expect(part(tabs, '.panels').hidden).toBe(true);
    expect($(host, 'm-tab[value="b"]').getAttribute('aria-selected')).toBe('true');
    expect($(host, 'm-tab[value="b"]').hasAttribute('aria-controls')).toBe(false);
    host.remove();
  });

  it('matches tabs and panels by position when they have no value', async () => {
    const host = await mount(
      '<m-tabs value="1"><m-tab>One</m-tab><m-tab>Two</m-tab><m-tab-panel>1</m-tab-panel><m-tab-panel>2</m-tab-panel></m-tabs>',
    );
    const [p1, p2] = all(host, 'm-tab-panel');
    expect([p1.hidden, p2.hidden]).toEqual([true, false]);
    host.remove();
  });

  it('lines up with an m-card that has no padding', async () => {
    const host = await mount(
      '<m-card padding="none"><m-tabs variant="underline"><m-tab>One</m-tab><m-tab-panel>Body</m-tab-panel></m-tabs></m-card>',
    );
    const tabs = $(host, 'm-tabs');
    const root = part(tabs, '.root');
    expect(root.classList.contains('inset')).toBe(true);
    expect(root.classList.contains('underline')).toBe(true);
    expect(part(tabs, '.indicator').classList.contains('on')).toBe(true);
    host.remove();
  });

  it('puts tabs that do not fit into More and keeps the selected one in the row', async () => {
    const host = await mount(`<div style="inline-size: 260px"><m-tabs value="f">
      <m-tab value="a">All products</m-tab><m-tab value="b">Unfulfilled</m-tab><m-tab value="c">Unpaid</m-tab>
      <m-tab value="d">Open</m-tab><m-tab value="e">Archived</m-tab><m-tab value="f">Returns</m-tab>
    </m-tabs></div>`);
    const tabs = $(host, 'm-tabs');
    const more = part(tabs, '.more') as HTMLButtonElement;
    const shown = () =>
      all(host, 'm-tab')
        .filter((t) => t.style.display !== 'none')
        .map((t) => t.getAttribute('value'));
    expect(more.hidden).toBe(false);
    expect(shown()).toContain('f');
    expect(shown().length).toBeLessThan(6);
    const items = [...tabs.shadowRoot!.querySelectorAll<HTMLButtonElement>('.item')];
    expect(items.length).toBe(6 - shown().length);
    const log = changes(tabs);
    const last = items[items.length - 1]!;
    const value = all(host, 'm-tab')
      .find((t) => t.id === last.dataset.tab)!
      .getAttribute('value');
    last.click();
    await tabs.updateComplete;
    expect(tabs.getAttribute('value')).toBe(value);
    expect(shown()).toContain(value);
    expect(log).toEqual([{ value, previous: 'f' }]);
    (host.firstElementChild as HTMLElement).style.inlineSize = '800px';
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(more.hidden).toBe(true);
    expect(shown().length).toBe(6);
    host.remove();
  });
  it('opens and closes the More menu with its open attribute, even after an own open property was set', async () => {
    const host = await mount(`<div style="inline-size: 200px"><m-tabs>
      <m-tab value="a">All products</m-tab><m-tab value="b">Unfulfilled</m-tab><m-tab value="c">Unpaid</m-tab>
    </m-tabs></div>`);
    const tabs = $(host, 'm-tabs');
    const more = part(tabs, '.more') as HTMLButtonElement;
    const menu = part(tabs, '.menu');
    // What a render before m-popover upgrades would leave behind: a plain property shadowing the accessor.
    Object.defineProperty(menu, 'open', { value: false, writable: true, configurable: true });
    more.click();
    expect(menu.hasAttribute('open')).toBe(true);
    more.click();
    expect(menu.hasAttribute('open')).toBe(false);
    host.remove();
  });

  it('takes each of the four looks, and falls back to pill', async () => {
    const host = await mount('<m-tabs><m-tab>One</m-tab><m-tab>Two</m-tab></m-tabs>');
    const tabs = $(host, 'm-tabs');
    const root = part(tabs, '.root');
    for (const variant of ['pill', 'underline', 'segmented', 'outline']) {
      tabs.setAttribute('variant', variant);
      await tabs.updateComplete;
      expect(root.classList.contains(variant)).toBe(true);
      expect(
        [...root.classList].filter((c) =>
          ['pill', 'underline', 'segmented', 'outline'].includes(c),
        ),
      ).toEqual([variant]);
    }
    tabs.setAttribute('variant', 'folder');
    await tabs.updateComplete;
    expect(root.classList.contains('pill')).toBe(true);
    host.remove();
  });
});

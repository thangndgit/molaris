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

describe('m-collapsible', () => {
  it('renders the heading as a button in a heading, closed by default', async () => {
    const host = await mount('<m-collapsible heading="Shipping">Body</m-collapsible>');
    const el = $(host, 'm-collapsible');
    const head = part(el, '.head');
    expect(part(el, '.heading-text').textContent).toBe('Shipping');
    expect(head.getAttribute('aria-expanded')).toBe('false');
    expect(head.getAttribute('aria-controls')).toBe('panel');
    expect(part(el, '.heading').getAttribute('role')).toBe('heading');
    expect(part(el, '.heading').getAttribute('aria-level')).toBe('3');
    expect(el.hasAttribute('open')).toBe(false);
    host.remove();
  });

  it('clamps heading-level to 1-6', async () => {
    const host = await mount('<m-collapsible heading="A" heading-level="9">x</m-collapsible>');
    const el = $(host, 'm-collapsible');
    expect(part(el, '.heading').getAttribute('aria-level')).toBe('6');
    el.setAttribute('heading-level', '-2');
    await el.updateComplete;
    expect(part(el, '.heading').getAttribute('aria-level')).toBe('1');
    host.remove();
  });

  it('toggles on a row click and fires toggle once per change', async () => {
    const host = await mount('<m-collapsible heading="A">Body</m-collapsible>');
    const el = $(host, 'm-collapsible');
    const toggles = record(el, 'toggle');
    part(el, '.head').click();
    await el.updateComplete;
    expect(el.hasAttribute('open')).toBe(true);
    expect(part(el, '.head').getAttribute('aria-expanded')).toBe('true');
    part(el, '.row').click();
    await el.updateComplete;
    expect(el.hasAttribute('open')).toBe(false);
    expect(toggles.length).toBe(2);
    host.remove();
  });

  it('show(), hide() and toggle(force) set the state without extra events', async () => {
    const host = await mount('<m-collapsible heading="A">Body</m-collapsible>');
    const el = $(host, 'm-collapsible');
    const toggles = record(el, 'toggle');
    call(el, 'show');
    call(el, 'show');
    expect(el.hasAttribute('open')).toBe(true);
    call(el, 'toggle', true);
    expect(toggles.length).toBe(1);
    call(el, 'hide');
    expect(el.hasAttribute('open')).toBe(false);
    call(el, 'toggle');
    expect(el.hasAttribute('open')).toBe(true);
    expect(toggles.length).toBe(3);
    host.remove();
  });

  it('opens one at a time within a name group', async () => {
    const host = await mount(
      '<m-collapsible name="faq" heading="A" open>a</m-collapsible><m-collapsible name="faq" heading="B">b</m-collapsible><m-collapsible heading="C" open>c</m-collapsible>',
    );
    const [a, b, c] = all(host, 'm-collapsible');
    call(b, 'show');
    expect(a.hasAttribute('open')).toBe(false);
    expect(b.hasAttribute('open')).toBe(true);
    expect(c.hasAttribute('open')).toBe(true);
    host.remove();
  });

  it('closes itself when inserted open while another of its group is open', async () => {
    const host = await mount('<m-collapsible name="g" heading="A" open>a</m-collapsible>');
    const late = document.createElement('m-collapsible');
    late.setAttribute('name', 'g');
    late.setAttribute('open', '');
    host.append(late);
    expect(late.hasAttribute('open')).toBe(false);
    expect($(host, 'm-collapsible').hasAttribute('open')).toBe(true);
    host.remove();
  });

  it('leaves links in the end slot to themselves; other clicks on the row toggle', async () => {
    const host = await mount(
      '<m-collapsible heading="Blocks"><span slot="end">You have <a href="#x">1 block</a></span>Body</m-collapsible>',
    );
    const el = $(host, 'm-collapsible');
    expect(part(el, '.end').hidden).toBe(false);
    $(host, 'a').addEventListener('click', (event) => event.preventDefault());
    $(host, 'a').click();
    expect(el.hasAttribute('open')).toBe(false);
    $(host, '[slot="end"]').click();
    expect(el.hasAttribute('open')).toBe(true);
    host.remove();
  });

  it('does not toggle while disabled', async () => {
    const host = await mount('<m-collapsible heading="A" disabled>Body</m-collapsible>');
    const el = $(host, 'm-collapsible');
    part(el, '.row').click();
    expect(el.hasAttribute('open')).toBe(false);
    expect(part(el, '.head').hasAttribute('disabled')).toBe(true);
    host.remove();
  });

  it('has no region landmark on the panel', async () => {
    const host = await mount('<m-collapsible heading="A">Body</m-collapsible>');
    const panel = part($(host, 'm-collapsible'), '.panel');
    expect(panel.hasAttribute('role')).toBe(false);
    expect(panel.hasAttribute('aria-labelledby')).toBe(false);
    host.remove();
  });

  it('lines up a heading icon and clears it when the icon goes', async () => {
    const host = await mount(
      '<m-collapsible><span slot="heading"><s-icon type="apps" size="small"></s-icon>App</span>Body</m-collapsible>',
    );
    const el = $(host, 'm-collapsible');
    const icon = $(host, 's-icon');
    expect(part(el, '.root').classList.contains('has-icon')).toBe(true);
    expect(part(el, '.root').style.getPropertyValue('--m-collapsible-icon')).toBe('1rem');
    expect(icon.style.marginBlockStart).not.toBe('');
    $(host, '[slot="heading"]').replaceChildren('Plain');
    host.append(icon);
    call(el, 'requestRender');
    await el.updateComplete;
    expect(part(el, '.root').classList.contains('has-icon')).toBe(false);
    expect(icon.style.marginBlockStart).toBe('');
    host.remove();
  });
});

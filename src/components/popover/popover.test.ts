import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type PopoverEl = HTMLElement & {
  open: boolean;
  updateComplete: Promise<boolean>;
  showOverlay(): void;
  hideOverlay(): void;
  toggleOverlay(): void;
};

beforeAll(() => {
  define('m');
});

describe('m-popover', () => {
  it('registers and opens from the open attribute', async () => {
    expect(customElements.get('m-popover')).toBeDefined();
    const el = document.createElement('m-popover') as PopoverEl;
    el.setAttribute('open', '');
    el.textContent = 'Menu';
    document.body.append(el);
    await el.updateComplete;

    const surface = el.shadowRoot!.querySelector('.popover') as HTMLElement;
    expect(el.open).toBe(true);
    expect(surface.matches(':popover-open') || surface.classList.contains('open')).toBe(true);
    el.remove();
  });

  it('toggles open via showOverlay/hideOverlay and emits show/hide', async () => {
    const el = document.createElement('m-popover') as PopoverEl;
    document.body.append(el);
    await el.updateComplete;
    expect(el.open).toBe(false);

    const events: string[] = [];
    el.addEventListener('show', () => events.push('show'));
    el.addEventListener('hide', () => events.push('hide'));

    el.showOverlay();
    await el.updateComplete;
    expect(el.hasAttribute('open')).toBe(true);
    expect(events).toEqual(['show']);

    el.hideOverlay();
    await el.updateComplete;
    expect(el.hasAttribute('open')).toBe(false);
    expect(events).toEqual(['show', 'hide']);

    el.toggleOverlay();
    expect(el.open).toBe(true);
    el.remove();
  });
});

describe('m-popover trigger="hover"', () => {
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const pointer = (type: string, pointerType = 'mouse') =>
    typeof PointerEvent === 'function'
      ? new PointerEvent(type, { pointerType })
      : Object.assign(new Event(type), { pointerType });

  function setup(extra = '') {
    const thumb = document.createElement('div');
    thumb.innerHTML = `<span>Thumb</span><m-popover trigger="hover" show-delay="20" hide-delay="20" ${extra}>Card</m-popover>`;
    document.body.append(thumb);
    return { thumb, el: thumb.querySelector('m-popover') as PopoverEl };
  }

  it('opens after show-delay on pointerenter and closes after hide-delay on pointerleave', async () => {
    const { thumb, el } = setup();
    await el.updateComplete;
    thumb.dispatchEvent(pointer('pointerenter'));
    expect(el.open).toBe(false);
    await sleep(40);
    expect(el.open).toBe(true);
    thumb.dispatchEvent(pointer('pointerleave'));
    expect(el.open).toBe(true);
    await sleep(40);
    expect(el.open).toBe(false);
    thumb.remove();
  });

  it('keeps it open while the pointer crosses into the content (bridge)', async () => {
    const { thumb, el } = setup();
    thumb.dispatchEvent(pointer('pointerenter'));
    await sleep(40);
    thumb.dispatchEvent(pointer('pointerleave'));
    el.shadowRoot!.querySelector('.popover')!.dispatchEvent(pointer('pointerenter'));
    await sleep(40);
    expect(el.open).toBe(true);
    thumb.remove();
  });

  it('does not open on touch hover, and a pointerleave never closes a popover opened by the app', async () => {
    const { thumb, el } = setup();
    thumb.dispatchEvent(pointer('pointerenter', 'touch'));
    await sleep(40);
    expect(el.open).toBe(false);
    el.open = true;
    await el.updateComplete;
    thumb.dispatchEvent(pointer('pointerleave'));
    await sleep(40);
    expect(el.open).toBe(true);
    thumb.remove();
  });

  it('closes a hover-opened popover on Escape even with dismiss="none"', async () => {
    const { thumb, el } = setup('dismiss="none"');
    thumb.dispatchEvent(pointer('pointerenter'));
    await sleep(40);
    expect(el.open).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(false);
    thumb.remove();
  });

  it('pins on a command instead of toggling closed', async () => {
    const { thumb, el } = setup();
    thumb.dispatchEvent(pointer('pointerenter'));
    await sleep(40);
    el.dispatchEvent(Object.assign(new Event('command'), { command: '--toggle', source: thumb }));
    thumb.dispatchEvent(pointer('pointerleave'));
    await sleep(40);
    expect(el.open).toBe(true);
    thumb.remove();
  });
});

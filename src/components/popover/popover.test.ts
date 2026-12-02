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
    expect(
      surface.matches(':popover-open') || surface.classList.contains('open'),
    ).toBe(true);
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

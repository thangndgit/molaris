import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';
import { getTone } from '../../internal/core.js';

type BannerEl = HTMLElement & {
  updateComplete: Promise<boolean>;
  dismiss(): void;
};

beforeAll(() => {
  define('m');
});

describe('m-banner', () => {
  it('tone="magic" paints the magic surface on the banner', async () => {
    const el = document.createElement('m-banner') as BannerEl;
    el.setAttribute('tone', 'magic');
    el.textContent = 'AI suggestion';
    document.body.append(el);
    await el.updateComplete;

    const magicSurface = getComputedStyle(el).getPropertyValue('--m-tone-surface').trim();
    expect(magicSurface.toLowerCase()).toBe('#ede6fe');
    expect(getTone('magic')).toBeTruthy();
    el.remove();
  });

  it('removed color attributes change nothing', async () => {
    const el = document.createElement('m-banner') as BannerEl;
    el.setAttribute('tone', 'info');
    el.textContent = 'Note';
    document.body.append(el);
    await el.updateComplete;

    const textBefore = getComputedStyle(el).getPropertyValue('--m-tone-text').trim();
    const bannerBefore = getComputedStyle(
      el.shadowRoot!.querySelector('.banner') as HTMLElement,
    ).color;

    el.setAttribute('text-color', '#ff0000');
    el.setAttribute('background', '#00ff00');
    await el.updateComplete;

    expect(el.style.getPropertyValue('--m-tone-text')).toBe('');
    expect(getComputedStyle(el).getPropertyValue('--m-tone-text').trim()).toBe(textBefore);
    expect(getComputedStyle(el.shadowRoot!.querySelector('.banner') as HTMLElement).color).toBe(
      bannerBefore,
    );
    el.remove();
  });

  it('tightens its padding inside m-popover and s-popover only', async () => {
    const alone = document.createElement('m-banner') as BannerEl;
    alone.textContent = 'Standalone';
    document.body.append(alone);
    await alone.updateComplete;

    const pop = document.createElement('m-popover') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    const nested = document.createElement('m-banner') as BannerEl;
    nested.textContent = 'In menu';
    pop.append(nested);
    document.body.append(pop);
    await pop.updateComplete;
    await nested.updateComplete;

    const inPopover = (el: BannerEl) =>
      el.shadowRoot!.querySelector('.banner')!.classList.contains('in-popover');
    expect(inPopover(alone)).toBe(false);
    expect(inPopover(nested)).toBe(true);

    // Moved out of the popover, it goes back to the page padding.
    document.body.append(nested);
    expect(inPopover(nested)).toBe(false);
    pop.remove();
    alone.remove();
    nested.remove();
  });

  it('dismiss button accessibility label is always "Dismiss"', async () => {
    const el = document.createElement('m-banner') as BannerEl;
    el.setAttribute('dismissible', '');
    el.setAttribute('dismiss-label', 'Close banner');
    el.textContent = 'Alert';
    document.body.append(el);
    await el.updateComplete;

    const btn = el.shadowRoot!.querySelector('.dismiss s-button');
    const label =
      btn?.getAttribute('accessibility-label') ||
      btn?.getAttribute('accessibilityLabel') ||
      (btn as HTMLElement & { accessibilityLabel?: string })?.accessibilityLabel;
    expect(label).toBe('Dismiss');
    el.remove();
  });

  it('dismiss is cancelable and afterhide fires when hidden', async () => {
    const el = document.createElement('m-banner') as BannerEl;
    el.setAttribute('dismissible', '');
    el.textContent = 'Go away';
    document.body.append(el);
    await el.updateComplete;

    const cancel = (ev: Event) => {
      ev.preventDefault();
    };
    el.addEventListener('dismiss', cancel);
    el.dismiss();
    expect(el.hasAttribute('hidden')).toBe(false);
    el.removeEventListener('dismiss', cancel);

    let afterhide = false;
    el.addEventListener('afterhide', () => {
      afterhide = true;
    });
    el.dismiss();
    expect(el.hasAttribute('hidden')).toBe(true);
    expect(afterhide).toBe(true);
    el.remove();
  });
});

describe('m-banner icons', () => {
  const ADMIN_NEXT = 'p-partial-theme-admin-next';
  const iconOf = (el: BannerEl) => el.shadowRoot!.querySelector('.icon > *')!.getAttribute('type');
  const filled = (el: BannerEl) =>
    el.shadowRoot!.querySelector('.icon')!.classList.contains('filled');
  const make = async (tone = '') => {
    const el = document.createElement('m-banner') as BannerEl;
    if (tone) el.setAttribute('tone', tone);
    el.textContent = 'Message';
    document.body.append(el);
    await el.updateComplete;
    return el;
  };

  it('uses the admin icon set outside admin-next, which s-icon always resolves', async () => {
    document.documentElement.classList.remove(ADMIN_NEXT);
    const cases: Array<[string, string]> = [
      ['', 'info'],
      ['info', 'info'],
      ['success', 'check'],
      ['warning', 'alert-triangle'],
      ['critical', 'alert-circle'],
      ['magic', 'info'],
    ];
    for (const [tone, type] of cases) {
      const el = await make(tone);
      expect(iconOf(el)).toBe(type);
      expect(filled(el)).toBe(false);
      el.remove();
    }
  });

  it('uses the filled set in admin-next, as s-banner does, and follows a theme switch', async () => {
    document.documentElement.classList.add(ADMIN_NEXT);
    const el = await make('success');
    expect(iconOf(el)).toBe('check-circle-filled');
    expect(filled(el)).toBe(true);
    document.documentElement.classList.remove(ADMIN_NEXT);
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(iconOf(el)).toBe('check');
    expect(filled(el)).toBe(false);
    el.remove();
  });

  it('never renders an icon type outside the public s-icon set in the admin theme', async () => {
    document.documentElement.classList.remove(ADMIN_NEXT);
    const el = await make();
    expect(el.shadowRoot!.querySelector('s-internal-icon')).toBeNull();
    expect(iconOf(el)).not.toMatch(/-filled$/);
    el.remove();
  });

  it('renders s-internal-icon in admin-next when Polaris registers it, as s-banner does', async () => {
    if (!customElements.get('s-internal-icon'))
      customElements.define('s-internal-icon', class extends HTMLElement {});
    document.documentElement.classList.add(ADMIN_NEXT);
    const el = await make('warning');
    expect(el.shadowRoot!.querySelector('.icon > *')!.localName).toBe('s-internal-icon');
    expect(iconOf(el)).toBe('alert-circle-filled');
    document.documentElement.classList.remove(ADMIN_NEXT);
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.icon > *')!.localName).toBe('s-icon');
    expect(iconOf(el)).toBe('alert-triangle');
    el.remove();
  });
});

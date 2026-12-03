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

function bodyPadding(el: BannerEl): string {
  const body = el.shadowRoot!.querySelector('.body') as HTMLElement;
  return getComputedStyle(body).padding;
}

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
    expect(
      getComputedStyle(el.shadowRoot!.querySelector('.banner') as HTMLElement).color,
    ).toBe(bannerBefore);
    el.remove();
  });

  it('padding matches inside and outside m-popover', async () => {
    const alone = document.createElement('m-banner') as BannerEl;
    alone.textContent = 'Standalone';
    document.body.append(alone);
    await alone.updateComplete;
    const alonePadding = bodyPadding(alone);

    const pop = document.createElement('m-popover') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    const nested = document.createElement('m-banner') as BannerEl;
    nested.textContent = 'In menu';
    pop.append(nested);
    document.body.append(pop);
    await pop.updateComplete;
    await nested.updateComplete;

    expect(bodyPadding(nested)).toBe(alonePadding);
    expect(alone.shadowRoot!.querySelector('.banner')!.classList.contains('in-popover')).toBe(
      false,
    );
    pop.remove();
    alone.remove();
  });

  it('renders s-icon for the tone', async () => {
    const el = document.createElement('m-banner') as BannerEl;
    el.setAttribute('tone', 'warning');
    el.textContent = 'Low stock';
    document.body.append(el);
    await el.updateComplete;

    const icon = el.shadowRoot!.querySelector('s-icon');
    expect(icon).toBeTruthy();
    expect(icon!.getAttribute('type')).toBe('alert-circle-filled');
    el.remove();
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

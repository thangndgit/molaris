import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';
import { EXPANDED, OWNER_DISABLED } from '../../internal/symbols.js';

beforeAll(() => {
  define('m');
});

describe('m-clickable-chip', () => {
  it('emits remove without auto-hiding, and afterhide when hidden', async () => {
    const el = document.createElement('m-clickable-chip') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.textContent = 'Tag';
    el.setAttribute('removable', '');
    document.body.append(el);
    await el.updateComplete;

    let removed = false;
    el.addEventListener('remove', () => {
      removed = true;
    });
    const removeBtn = el.shadowRoot?.querySelector('.remove-button') as HTMLButtonElement | null;
    removeBtn!.hidden = false;
    removeBtn!.click();
    expect(removed).toBe(true);
    expect(el.hasAttribute('hidden')).toBe(false);

    let after = false;
    el.addEventListener('afterhide', () => {
      after = true;
    });
    el.setAttribute('hidden', '');
    await el.updateComplete;
    expect(after).toBe(true);
    el.remove();
  });

  type ChipEl = HTMLElement & {
    updateComplete: Promise<boolean>;
    [OWNER_DISABLED](disabled: boolean): void;
    [EXPANDED](open: boolean): void;
  };

  it('is disabled while its owner is (OWNER_DISABLED)', async () => {
    const el = document.createElement('m-clickable-chip') as ChipEl;
    el.textContent = 'Tag';
    document.body.append(el);
    await el.updateComplete;

    const chip = el.shadowRoot!.querySelector('.clickable-chip')!;
    const control = el.shadowRoot!.querySelector('.content-button') as HTMLButtonElement;
    expect(chip.classList.contains('disabled')).toBe(false);
    expect(control.disabled).toBe(false);

    el[OWNER_DISABLED](true);
    await el.updateComplete;
    expect(chip.classList.contains('disabled')).toBe(true);
    expect(chip.getAttribute('aria-disabled')).toBe('true');
    expect(control.disabled).toBe(true);
    expect(el.hasAttribute('disabled')).toBe(false);

    el[OWNER_DISABLED](false);
    await el.updateComplete;
    expect(chip.classList.contains('disabled')).toBe(false);
    expect(control.disabled).toBe(false);
    el.remove();
  });

  it('toggles .expanded and aria-expanded (EXPANDED)', async () => {
    const el = document.createElement('m-clickable-chip') as ChipEl;
    el.textContent = 'Tag';
    document.body.append(el);
    await el.updateComplete;

    const chip = el.shadowRoot!.querySelector('.clickable-chip')!;
    const control = el.shadowRoot!.querySelector('.content-button')!;
    el[EXPANDED](true);
    expect(chip.classList.contains('expanded')).toBe(true);
    expect(control.getAttribute('aria-expanded')).toBe('true');

    el[EXPANDED](false);
    expect(chip.classList.contains('expanded')).toBe(false);
    expect(control.hasAttribute('aria-expanded')).toBe(false);
    el.remove();
  });
});

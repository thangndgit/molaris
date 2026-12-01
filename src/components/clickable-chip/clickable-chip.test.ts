import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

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
});

import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

describe('m-password-field', () => {
  it('defaults autocomplete to current-password', async () => {
    const el = document.createElement('m-password-field') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('label', 'Password');
    document.body.append(el);
    await el.updateComplete;
    const input = el.shadowRoot?.querySelector('input');
    expect(input?.autocomplete).toBe('current-password');
    el.remove();
  });
});

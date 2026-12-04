import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

describe('m-password-field', () => {
  it('inherits the input default autocomplete (off) and a name no other field shares', async () => {
    const el = document.createElement('m-password-field') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('label', 'Password');
    document.body.append(el);
    await el.updateComplete;
    const input = el.shadowRoot?.querySelector('input');
    expect(input?.autocomplete).toBe('off');
    expect(input?.name).toMatch(/^m-/);
    el.remove();
  });

  it('honours an explicit autocomplete attribute', async () => {
    const el = document.createElement('m-password-field') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('label', 'Password');
    el.setAttribute('autocomplete', 'current-password');
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('input')?.autocomplete).toBe('current-password');
    el.remove();
  });
});

import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

describe('m-select', () => {
  it('sets native required and installs onchange', async () => {
    const el = document.createElement('m-select') as HTMLElement & {
      onchange: ((ev: Event) => void) | null;
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('label', 'Color');
    el.setAttribute('required', '');
    el.innerHTML = '<option value="a">A</option>';
    document.body.append(el);
    await el.updateComplete;

    const select = el.shadowRoot?.querySelector('select');
    expect(select?.required).toBe(true);
    expect(select?.getAttribute('aria-required')).toBe('true');

    let saw = false;
    el.onchange = () => {
      saw = true;
    };
    select?.dispatchEvent(new Event('change', { bubbles: true }));
    expect(saw).toBe(true);
    el.remove();
  });
});

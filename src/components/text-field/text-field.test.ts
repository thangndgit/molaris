import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

describe('m-text-field', () => {
  it('supports tone, required asterisk, loading freeze, and oninput', async () => {
    const el = document.createElement('m-text-field') as HTMLElement & {
      oninput: ((ev: Event) => void) | null;
      updateComplete: Promise<boolean>;
      value: string;
    };
    el.setAttribute('label', 'Title');
    el.setAttribute('required', '');
    el.setAttribute('tone', 'magic');
    el.setAttribute('indicator', '');
    document.body.append(el);
    await el.updateComplete;

    const label = el.shadowRoot?.querySelector(
      'label.outside .label-content, label .label-content',
    );
    expect(label?.textContent).toContain(' *');
    expect(el.shadowRoot?.querySelector('.m-box')?.classList.contains('toned')).toBe(true);
    expect((el.shadowRoot?.querySelector('.m-badge') as HTMLElement | null)?.hidden).toBe(false);

    el.setAttribute('loading', '');
    await el.updateComplete;
    const box = el.shadowRoot?.querySelector('.m-box') as HTMLElement;
    expect(box.classList.contains('loading')).toBe(true);
    expect(box.inert).toBe(true);

    el.removeAttribute('loading');
    await el.updateComplete;

    let saw = false;
    el.oninput = () => {
      saw = true;
    };
    const input = el.shadowRoot?.querySelector('input');
    if (input) {
      input.value = 'hi';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(saw).toBe(true);
    expect(el.value).toBe('hi');
    el.remove();
  });
});

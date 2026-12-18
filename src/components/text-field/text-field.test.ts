import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

describe('m-text-field', () => {
  it('shows slot face before the prefix and keeps the accessory slot live', async () => {
    const el = document.createElement('m-text-field') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('label', 'Color');
    el.setAttribute('prefix', '#');
    document.body.append(el);
    await el.updateComplete;
    const face = el.shadowRoot!.querySelector('.face') as HTMLElement;
    expect(face.hidden).toBe(true);
    const swatch = document.createElement('span');
    swatch.slot = 'face';
    el.append(swatch);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(face.hidden).toBe(false);
    // face first, then the prefix, then the value
    expect(face.nextElementSibling?.classList.contains('prefix-wrapper')).toBe(true);
    expect(face.previousElementSibling).toBe(null);
    const button = document.createElement('button');
    button.slot = 'accessory';
    el.append(button);
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect((el.shadowRoot!.querySelector('.accessory') as HTMLElement).hidden).toBe(false);
    el.remove();
  });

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
      // Browsers fire input as a composed event.
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    }
    expect(saw).toBe(true);
    expect(el.value).toBe('hi');
    el.remove();
  });
});

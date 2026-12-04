import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

describe('m-select', () => {
  it('sets aria-required only (no native required) and has no on* handler props', async () => {
    const el = document.createElement('m-select') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('label', 'Color');
    el.setAttribute('required', '');
    el.innerHTML = '<option value="a">A</option>';
    document.body.append(el);
    await el.updateComplete;

    const select = el.shadowRoot?.querySelector('select');
    expect(select?.required).toBe(false);
    expect(select?.getAttribute('aria-required')).toBe('true');
    expect('onchange' in el && (el as unknown as { onchange: unknown }).onchange).toBeFalsy();

    let saw = false;
    el.addEventListener('change', () => {
      saw = true;
    });
    select!.value = 'a';
    select?.dispatchEvent(new Event('change', { bubbles: true }));
    expect(saw).toBe(true);
    el.remove();
  });

  it('shows the face slot before the value, ignored as an option', async () => {
    const el = document.createElement('m-select') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('label', 'Color');
    el.innerHTML =
      '<span slot="face" class="swatch"></span><s-option value="blue">Blue</s-option><s-option value="red">Red</s-option>';
    document.body.append(el);
    await el.updateComplete;
    const face = el.shadowRoot!.querySelector('.face') as HTMLElement;
    expect(face.hidden).toBe(false);
    expect(el.shadowRoot!.querySelector('.value')!.textContent).toBe('Blue');
    expect(el.shadowRoot!.querySelectorAll('select option').length).toBe(2);
    el.remove();
  });

  it('hides the face box without a face', async () => {
    const el = document.createElement('m-select') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.innerHTML = '<s-option value="a">A</s-option>';
    document.body.append(el);
    await el.updateComplete;
    expect((el.shadowRoot!.querySelector('.face') as HTMLElement).hidden).toBe(true);
    el.remove();
  });
});

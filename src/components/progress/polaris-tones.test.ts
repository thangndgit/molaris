import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

describe('Polaris tones outside the Molaris registry', () => {
  it('m-progress keeps tone="caution"', async () => {
    const el = document.createElement('m-progress') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('tone', 'caution');
    el.setAttribute('value', '6');
    el.setAttribute('max', '8');
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.root')!.classList.contains('tone-caution')).toBe(true);
    el.remove();
  });

  it('m-badge keeps tone="caution"', async () => {
    const el = document.createElement('m-badge') as HTMLElement & {
      updateComplete: Promise<boolean>;
    };
    el.setAttribute('tone', 'caution');
    el.textContent = 'Pending';
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.badge')!.classList.contains('tone-caution')).toBe(true);
    el.remove();
  });
});

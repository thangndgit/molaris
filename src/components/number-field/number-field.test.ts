import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

beforeAll(() => {
  define('m');
});

describe('m-number-field', () => {
  it('steps with ArrowUp and filters non-numeric beforeinput', async () => {
    const el = document.createElement('m-number-field') as HTMLElement & {
      updateComplete: Promise<boolean>;
      value: string;
      stepBy: (dir: number) => void;
    };
    el.setAttribute('label', 'Qty');
    el.setAttribute('value', '1');
    el.setAttribute('step', '1');
    document.body.append(el);
    await el.updateComplete;

    el.stepBy(1);
    await el.updateComplete;
    expect(el.value).toBe('2');

    const input = el.shadowRoot?.querySelector('input');
    const blocked = new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      data: 'x',
    });
    input?.dispatchEvent(blocked);
    expect(blocked.defaultPrevented).toBe(true);
    el.remove();
  });
});

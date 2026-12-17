import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };

beforeAll(() => {
  define('m');
});

async function mount(tag: string, attrs: Record<string, string> = {}): Promise<El> {
  const el = document.createElement(tag) as El;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
import { formatDate, isDate } from './date-field.js';

describe('isDate', () => {
  it('accepts real YYYY-MM-DD dates only', () => {
    expect(isDate('2025-12-24')).toBe(true);
    expect(isDate('2025-02-30')).toBe(false);
    expect(isDate('2025-1-1')).toBe(false);
  });

  it('formats a date as a long date in a locale and leaves anything else', () => {
    expect(formatDate('2025-12-24', 'en-US')).toBe('December 24, 2025');
    expect(formatDate('2025-12', 'en-US')).toBe('2025-12');
    expect(formatDate('', 'en-US')).toBe('');
  });
});

describe('m-date-field', () => {
  it('leads with the calendar icon and the Polaris placeholder', async () => {
    const el = await mount('m-date-field', { label: 'Publish on' });
    const input = el.shadowRoot!.querySelector('input')!;
    expect(el.shadowRoot!.querySelector('.prefix-icon s-icon')?.getAttribute('type')).toBe(
      'calendar',
    );
    expect(input.placeholder).toBe('YYYY-MM-DD');
    expect(input.autocomplete).toBe('off');
    expect(input.getAttribute('role')).toBe('combobox');
    el.remove();
  });

  it('opens the calendar on click and closes on Escape', async () => {
    const el = await mount('m-date-field', { label: 'Publish on', value: '2025-12-24' });
    const input = el.shadowRoot!.querySelector('input')!;
    input.click();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect((el.shadowRoot!.querySelector('s-date-picker') as El).value).toBe('2025-12-24');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(input.getAttribute('aria-expanded')).toBe('false');
    el.remove();
  });

  it('keeps only date characters and fires invalid for an impossible date', async () => {
    const el = await mount('m-date-field', { label: 'Date' });
    const input = el.shadowRoot!.querySelector('input')!;
    let invalid = 0;
    el.addEventListener('invalid', () => invalid++);
    input.value = '2025/02/30x';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toBe('20250230');
    input.value = '2025-02-30';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(invalid).toBe(1);
    el.remove();
  });

  it('moves the view to a typed date', async () => {
    const el = await mount('m-date-field', { label: 'Date' });
    const input = el.shadowRoot!.querySelector('input')!;
    input.value = '2026-03-09';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.view).toBe('2026-03');
    el.remove();
  });

  it('reads as a long date while closed and as YYYY-MM-DD while editing; the value stays YYYY-MM-DD', async () => {
    const el = await mount('m-date-field', {
      label: 'Publish on',
      value: '2025-12-24',
      lang: 'en-US',
    });
    const input = el.shadowRoot!.querySelector('input')!;
    expect(input.value).toBe('December 24, 2025');
    expect(el.value).toBe('2025-12-24');
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    expect(input.value).toBe('2025-12-24');
    expect([input.selectionStart, input.selectionEnd]).toEqual([8, 10]);
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    expect(input.value).toBe('December 24, 2025');
    el.remove();
  });

  it('moves between year, month and day with ←/→ and steps the selected part with ↑/↓, as s-date-field', async () => {
    const el = await mount('m-date-field', { label: 'Date', value: '2025-12-24', lang: 'en-US' });
    const input = el.shadowRoot!.querySelector('input')!;
    const key = (k: string, init: KeyboardEventInit = {}) =>
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
      );
    const selected = () => [input.selectionStart, input.selectionEnd];
    key(' ');
    await el.updateComplete;
    expect(selected()).toEqual([8, 10]);
    key('ArrowUp');
    expect(el.value).toBe('2025-12-25');
    expect(selected()).toEqual([8, 10]);
    key('ArrowLeft');
    expect(selected()).toEqual([5, 7]);
    key('ArrowUp');
    expect(el.value).toBe('2026-01-25');
    expect(selected()).toEqual([5, 7]);
    key('ArrowLeft');
    expect(selected()).toEqual([0, 4]);
    key('ArrowLeft');
    expect(selected()).toEqual([0, 4]);
    key('ArrowDown');
    expect(el.value).toBe('2025-01-25');
    expect(selected()).toEqual([0, 4]);
    key('ArrowRight');
    key('ArrowRight');
    key('ArrowRight');
    expect(selected()).toEqual([8, 10]);
    key('ArrowDown');
    expect(el.value).toBe('2025-01-24');
    key('PageDown');
    expect(el.value).toBe('2025-02-24');
    key('PageUp', { shiftKey: true });
    expect(el.value).toBe('2024-02-24');
    key('Escape');
    await el.updateComplete;
    expect(el.value).toBe('2025-12-24');
    expect(input.value).toBe('December 24, 2025');
    el.remove();
  });

  it('keeps the day inside the month when the month steps', async () => {
    const el = await mount('m-date-field', { label: 'Date', value: '2026-01-31' });
    const input = el.shadowRoot!.querySelector('input')!;
    const key = (k: string) =>
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
      );
    key(' ');
    await el.updateComplete;
    key('ArrowLeft');
    key('ArrowUp');
    expect(el.value).toBe('2026-02-28');
    el.remove();
  });

  it('skips days that are not allowed when moving, and fires change when it closes on a moved date', async () => {
    const el = await mount('m-date-field', {
      label: 'Date',
      value: '2026-12-04',
      'allow-days': 'mon,tue,wed,thu,fri',
    });
    const input = el.shadowRoot!.querySelector('input')!;
    let changes = 0;
    el.addEventListener('change', () => changes++);
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
    );
    expect(el.value).toBe('2026-12-07'); // Friday → Monday
    input.dispatchEvent(new FocusEvent('blur'));
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(changes).toBe(1);
    el.remove();
  });

  it('keeps a suggestion and stays open when the picker reports the value the field gave it', async () => {
    const el = await mount('m-date-field', { label: 'Date', value: '2025-12-24', suggested: '' });
    const input = el.shadowRoot!.querySelector('input')!;
    input.click();
    const picker = el.shadowRoot!.querySelector('s-date-picker') as HTMLElement & {
      value?: string;
    };
    picker.value = '2025-12-24';
    picker.dispatchEvent(new Event('change', { bubbles: true }));
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(el.hasAttribute('suggested')).toBe(true);
    el.remove();
  });

  it('takes a whole pasted date and closes', async () => {
    const el = await mount('m-date-field', { label: 'Date', value: '2025-12-24' });
    const input = el.shadowRoot!.querySelector('input')!;
    let changes = 0;
    el.addEventListener('change', () => changes++);
    input.click();
    input.dispatchEvent(new Event('paste', { bubbles: true }));
    input.value = '2026/03/05';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toBe('2026-03-05');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(changes).toBe(1);
    el.remove();
  });

  it('puts typed digits in YYYY-MM-DD form on Enter and submits the raw value', async () => {
    const form = document.createElement('form');
    document.body.append(form);
    const el = document.createElement('m-date-field') as El;
    el.setAttribute('name', 'publish');
    form.append(el);
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector('input')!;
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }),
    );
    input.value = '20251224';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    expect(el.value).toBe('2025-12-24');
    if ('attachInternals' in HTMLElement.prototype) {
      expect(new FormData(form).get('publish')).toBe('2025-12-24');
    }
    form.remove();
  });
});

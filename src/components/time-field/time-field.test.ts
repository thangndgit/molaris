import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };

beforeAll(() => {
  define('m');
});

async function mount(html: string): Promise<HTMLElement> {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  for (const el of host.querySelectorAll('*'))
    if (el.localName.startsWith('m-')) await (el as El).updateComplete;
  return host;
}
const settle = async (el: El): Promise<void> => {
  for (let i = 0; i < 3; i++) await el.updateComplete;
};
const $ = (root: ParentNode, selector: string): El => root.querySelector(selector) as El;
const part = (el: Element, selector: string): HTMLElement =>
  el.shadowRoot!.querySelector(selector) as HTMLElement;
const count = (el: Element, type: string): { n: number } => {
  const box = { n: 0 };
  el.addEventListener(type, () => box.n++);
  return box;
};
const key = (target: Element, k: string, init: KeyboardEventInit = {}): void => {
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
};
import { parseTime, formatTime } from './time-field.js';

describe('parseTime', () => {
  it('reads the common ways to type a time', () => {
    expect(parseTime('930')).toBe('09:30');
    expect(parseTime('9:30')).toBe('09:30');
    expect(parseTime('9h30')).toBe('09:30');
    expect(parseTime('21')).toBe('21:00');
    expect(parseTime('9pm')).toBe('21:00');
    expect(parseTime('12am')).toBe('00:00');
    expect(parseTime('9:30 PM')).toBe('21:30');
    expect(parseTime('')).toBe('');
    expect(parseTime('25:00')).toBeNull();
    expect(parseTime('13pm')).toBeNull();
    expect(parseTime('soon')).toBeNull();
  });
  it('formats in the given language', () => {
    expect(formatTime('21:30', 'en-US')).toMatch(/9:30\s?PM/);
    expect(formatTime('21:30', 'en-GB')).toBe('21:30');
  });
});

describe('m-time-field', () => {
  it('commits a typed time on change and shows it in its language', async () => {
    const el = $(
      await mount('<m-time-field label="Opens" lang="en-US" value="09:00"></m-time-field>'),
      'm-time-field',
    );
    const input = part(el, 'input') as HTMLInputElement;
    expect(input.getAttribute('role')).toBe('combobox');
    const change = count(el, 'change');
    input.value = '2:15pm';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('14:15');
    expect(input.value).toMatch(/2:15\s?PM/);
    expect(change.n).toBe(1);
  });

  it('puts the value back and fires invalid for an out-of-range time', async () => {
    const el = $(
      await mount(
        '<m-time-field label="Opens" value="09:00" min="08:00" max="18:00"></m-time-field>',
      ),
      'm-time-field',
    );
    const input = part(el, 'input') as HTMLInputElement;
    const invalid = count(el, 'invalid');
    input.value = '23:00';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('09:00');
    expect(invalid.n).toBe(1);
  });

  it('shows a page of times like a calendar, greys out times outside min and max, and picks with the keys', async () => {
    const el = $(
      await mount(
        '<m-time-field label="Opens" lang="en-US" value="09:00" min="08:00" max="10:00"></m-time-field>',
      ),
      'm-time-field',
    );
    const input = part(el, 'input') as HTMLInputElement;
    expect(input.placeholder).toBe('HH:MM');
    input.focus();
    key(input, 'ArrowDown');
    await settle(el);
    const cells = [...el.shadowRoot!.querySelectorAll('[role="option"]')];
    expect(cells).toHaveLength(24);
    expect(part(el, '.time-title').textContent).toBe('AM');
    expect(cells[18]!.getAttribute('aria-selected')).toBe('true');
    expect(cells[18]!.textContent).toBe('9:00');
    expect(el.shadowRoot!.querySelectorAll('.time-cell.not-allowed')).toHaveLength(19);
    key(input, 'ArrowRight');
    key(input, 'Enter');
    await settle(el);
    expect(el.value).toBe('09:30');
  });

  it('pages hold at most 24 times and never cross noon', async () => {
    const el = $(
      await mount(
        '<m-time-field label="Cutoff" lang="en-US" value="14:15" step="15"></m-time-field>',
      ),
      'm-time-field',
    );
    (part(el, 'input') as HTMLInputElement).click();
    await settle(el);
    expect(el.shadowRoot!.querySelectorAll('[role="option"]')).toHaveLength(24);
    expect(part(el, '.time-title').textContent).toMatch(/12:00\s?–\s?5:45\s?PM/);
  });
  it('stays open while focus moves to its header buttons, and closes when focus leaves', async () => {
    const el = $(
      await mount('<m-time-field label="Opens" lang="en-US" value="09:00"></m-time-field>'),
      'm-time-field',
    );
    const input = part(el, 'input') as HTMLInputElement;
    input.focus();
    input.click();
    await settle(el);
    const panel = part(el, '.time-panel');
    const next = part(el, '.next') as HTMLElement;
    next.focus();
    // detail 0: keyboard activation keeps focus on the button (a mouse click would return it to the input).
    next.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 0 }));
    await settle(el);
    expect(getComputedStyle(panel).display).not.toBe('none');
    expect(part(el, '.time-title').textContent).toBe('PM');
    // Move focus outside the field and panel so focusout closes it (blur alone may leave relatedTarget null without firing).
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    await settle(el);
    expect(getComputedStyle(panel).display).toBe('none');
    outside.remove();
  });

  it('takes a whole pasted time and closes the picker', async () => {
    const el = $(
      await mount('<m-time-field label="Opens" value="09:00"></m-time-field>'),
      'm-time-field',
    );
    const input = part(el, 'input') as HTMLInputElement;
    const change = count(el, 'change');
    input.click();
    input.dispatchEvent(new Event('paste', { bubbles: true }));
    input.value = '14:30';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('14:30');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(change.n).toBe(1);
  });
});

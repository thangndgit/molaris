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

describe('m-checkbox', () => {
  it('starts from the checked attribute and toggles like s-checkbox', async () => {
    const el = await mount('m-checkbox', { label: 'Track quantity', checked: '' });
    const input = el.shadowRoot!.querySelector('input')!;
    expect(el.checked).toBe(true);
    expect(input.checked).toBe(true);
    const events: string[] = [];
    el.addEventListener('input', () => events.push('input'));
    el.addEventListener('change', () => events.push('change'));
    input.click();
    expect(el.checked).toBe(false);
    expect(events).toEqual(['input', 'change']);
    el.remove();
  });

  it('shows indeterminate as mixed until it is clicked', async () => {
    const el = await mount('m-checkbox', { label: 'All', indeterminate: '' });
    const input = el.shadowRoot!.querySelector('input')!;
    expect(input.indeterminate).toBe(true);
    expect(input.getAttribute('aria-checked')).toBe('mixed');
    input.click();
    await el.updateComplete;
    expect(el.indeterminate).toBe(false);
    expect(input.hasAttribute('aria-checked')).toBe(false);
    el.remove();
  });

  it('locks the row while loading and takes a tone', async () => {
    const el = await mount('m-checkbox', { label: 'Sync', tone: 'magic', loading: '' });
    const row = el.shadowRoot!.querySelector<HTMLElement>('.choice')!;
    expect(row.classList.contains('toned')).toBe(true);
    expect(row.inert).toBe(true);
    expect(row.getAttribute('aria-busy')).not.toBeNull();
    el.removeAttribute('loading');
    await el.updateComplete;
    expect(row.inert).toBe(false);
    el.remove();
  });

  it('submits its value while checked', async () => {
    const form = document.createElement('form');
    form.innerHTML = '<m-checkbox name="track" value="yes" checked label="Track"></m-checkbox>';
    document.body.append(form);
    const el = form.querySelector('m-checkbox') as El;
    await el.updateComplete;
    expect(new FormData(form).get('track')).toBe('yes');
    el.checked = false;
    await el.updateComplete;
    expect(new FormData(form).get('track')).toBeNull();
    form.remove();
  });

  it('shows the error under the label', async () => {
    const el = await mount('m-checkbox', { label: 'Terms', error: 'Accept the terms' });
    const details = el.shadowRoot!.querySelector<HTMLElement>('.field-details')!;
    expect(details.hidden).toBe(false);
    expect(details.textContent).toContain('Accept the terms');
    expect(el.shadowRoot!.querySelector('input')!.getAttribute('aria-invalid')).toBe('true');
    el.remove();
  });
});

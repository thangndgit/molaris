import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };

beforeAll(() => {
  define('m');
});

async function mount(tag: string, attrs: Record<string, string> = {}, text = ''): Promise<El> {
  const el = document.createElement(tag) as El;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.textContent = text;
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe('m-link', () => {
  it('is an anchor with href and a button without', async () => {
    const el = await mount('m-link', { href: '/products/1' }, 'Overshirt');
    expect(el.shadowRoot!.querySelector('.link')!.localName).toBe('a');
    el.removeAttribute('href');
    await el.updateComplete;
    const control = el.shadowRoot!.querySelector('.link')!;
    expect(control.localName).toBe('button');
    expect(control.classList.contains('button-link')).toBe(true);
    expect(el.shadowRoot!.querySelectorAll('slot').length).toBe(1);
    el.remove();
  });

  it('opens other origins in a new tab when target is auto', async () => {
    const el = await mount('m-link', { href: 'https://example.org/size-guide' }, 'Size guide');
    expect(el.shadowRoot!.querySelector('a')!.target).toBe('_blank');
    el.setAttribute('href', '/size-guide');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('a')!.target).toBe('_self');
    el.setAttribute('target', '_blank');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('a')!.target).toBe('_blank');
    el.remove();
  });

  it('sends its command to commandFor when it is a button', async () => {
    const modal = document.createElement('div');
    modal.id = 'modal-1';
    const commands: string[] = [];
    modal.addEventListener('command', (e) =>
      commands.push((e as Event & { command: string }).command),
    );
    document.body.append(modal);
    const el = await mount('m-link', { 'command-for': 'modal-1', command: '--show' }, 'Open');
    el.click();
    expect(commands).toEqual(['--show']);
    expect(el.shadowRoot!.querySelector('button')!.getAttribute('aria-haspopup')).toBe('true');
    el.remove();
    modal.remove();
  });

  it('clamps after line-clamp lines', async () => {
    const el = await mount('m-link', { href: '#', 'line-clamp': '1' }, 'A very long product name');
    const control = el.shadowRoot!.querySelector<HTMLElement>('.link')!;
    expect(control.classList.contains('line-clamp')).toBe(true);
    expect(control.style.getPropertyValue('--m-line-clamp')).toBe('1');
    el.remove();
  });

  it('unwraps white-space: nowrap from a parent when clamped', async () => {
    const parent = document.createElement('div');
    parent.style.whiteSpace = 'nowrap';
    document.body.append(parent);
    const el = document.createElement('m-link') as El;
    el.setAttribute('href', '#');
    el.setAttribute('line-clamp', '3');
    el.textContent = 'A title that should wrap inside a nowrap cell';
    parent.append(el);
    await el.updateComplete;
    const control = el.shadowRoot!.querySelector<HTMLElement>('.link')!;
    expect(getComputedStyle(control).whiteSpace).toBe('normal');
    parent.remove();
  });

  it('takes the critical tone and an accessibility label', async () => {
    const el = await mount(
      'm-link',
      { href: '#', tone: 'critical', 'accessibility-label': 'Delete product' },
      'Delete',
    );
    const control = el.shadowRoot!.querySelector('.link')!;
    expect(control.classList.contains('tone-critical')).toBe(true);
    expect(control.getAttribute('aria-label')).toBe('Delete product');
    el.remove();
  });
});

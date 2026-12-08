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

describe('m-text', () => {
  it('renders the element its type names', async () => {
    const el = await mount('m-text', { type: 'strong' }, 'Bold');
    expect(el.shadowRoot!.querySelector('.text')!.localName).toBe('strong');
    el.setAttribute('type', 'redundant');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.text')!.localName).toBe('s');
    expect(el.shadowRoot!.querySelector('.text slot')).not.toBeNull();
    el.remove();
  });

  it('maps tone, color, size and weight to classes like s-text', async () => {
    const el = await mount(
      'm-text',
      { tone: 'critical', color: 'subdued', 'font-size': 'small', 'font-weight': 'semibold' },
      'Out of stock',
    );
    const cls = el.shadowRoot!.querySelector('.text')!.classList;
    expect([...cls]).toEqual(
      expect.arrayContaining(['tone-critical', 'color-subdued', 'size-small', 'weight-semibold']),
    );
    el.remove();
  });

  it('accepts the Polaris camelCase attributes', async () => {
    const el = await mount('m-text', { fontsize: 'large' }, 'Hi');
    expect(el.getAttribute('font-size')).toBe('large');
    expect(el.shadowRoot!.querySelector('.text')!.classList.contains('size-large')).toBe(true);
    el.remove();
  });

  it('clamps after line-clamp lines and removes the clamp without it', async () => {
    const el = await mount('m-text', { 'line-clamp': '2' }, 'Long text');
    const text = el.shadowRoot!.querySelector<HTMLElement>('.text')!;
    expect(el.lineClamp).toBe(2);
    expect(text.classList.contains('line-clamp')).toBe(true);
    expect(text.style.getPropertyValue('--m-line-clamp')).toBe('2');
    el.lineClamp = 0;
    await el.updateComplete;
    expect(el.lineClamp).toBe(1);
    el.removeAttribute('line-clamp');
    await el.updateComplete;
    expect(el.lineClamp).toBe(Infinity);
    expect(text.classList.contains('line-clamp')).toBe(false);
    el.remove();
  });

  it('hides from screen readers or shows only to them', async () => {
    const el = await mount('m-text', { 'accessibility-visibility': 'hidden' }, 'Decorative');
    const text = el.shadowRoot!.querySelector('.text')!;
    expect(text.getAttribute('aria-hidden')).toBe('true');
    el.setAttribute('accessibility-visibility', 'exclusive');
    await el.updateComplete;
    expect(text.hasAttribute('aria-hidden')).toBe(false);
    expect(text.classList.contains('accessibility-visibility-exclusive')).toBe(true);
    el.remove();
  });

  it('shows its interestFor target on hover and hides it on leave', async () => {
    const tip = document.createElement('div');
    tip.id = 'tip-1';
    const commands: string[] = [];
    tip.addEventListener('command', (e) =>
      commands.push((e as Event & { command: string }).command),
    );
    document.body.append(tip);
    const el = await mount('m-text', { 'interest-for': 'tip-1' }, 'Hover me');
    expect((el.shadowRoot!.querySelector('.text') as HTMLElement).tabIndex).toBe(0);
    el.dispatchEvent(new PointerEvent('pointerenter'));
    el.dispatchEvent(new PointerEvent('pointerleave'));
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    expect(commands).toEqual(['--show', '--hide']);
    el.remove();
    tip.remove();
  });
});

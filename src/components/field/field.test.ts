import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';
import { definePreview } from '../../preview.js';

type El = HTMLElement & { updateComplete: Promise<boolean>; [key: string]: unknown };

beforeAll(() => {
  define('m');
  definePreview('m');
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
describe('m-field', () => {
  it('shows only the filled slots and labels the control', async () => {
    const el = $(
      await mount(
        '<m-field label="Border"><span slot="face">#</span><input value="303030" /><button slot="foot">Solid</button></m-field>',
      ),
      'm-field',
    );
    expect(part(el, '.face').hidden).toBe(false);
    expect(part(el, '.foot').hidden).toBe(false);
    // A control last in the foot reaches the box's end.
    expect(part(el, '.content').classList.contains('edge')).toBe(true);
    expect(part(el, '.foot').classList.contains('pad')).toBe(true);
    expect(part(el, '.toolbar').hidden).toBe(true);
    expect((el.control as HTMLElement).localName).toBe('input');
    expect((el.control as HTMLElement).getAttribute('aria-label')).toBe('Border');
  });

  it('draws focus only while the control has it', async () => {
    const el = $(
      await mount('<m-field label="Notes"><input /><button slot="foot">Go</button></m-field>'),
      'm-field',
    );
    el.querySelector('input')!.focus();
    expect(part(el, '.box').classList.contains('focused')).toBe(true);
    el.querySelector('button')!.focus();
    await Promise.resolve();
    expect(part(el, '.box').classList.contains('focused')).toBe(false);
  });

  it('marks the control invalid while there is an error', async () => {
    const el = $(
      await mount('<m-field label="Code" error="Required"><input /></m-field>'),
      'm-field',
    );
    expect(el.querySelector('input')!.getAttribute('aria-invalid')).toBe('true');
    el.removeAttribute('error');
    await settle(el);
    expect(el.querySelector('input')!.hasAttribute('aria-invalid')).toBe(false);
  });

  it('an m-select-trigger in the foot draws embedded and flush', async () => {
    const host = await mount(
      '<m-field label="Width"><input /><m-select-trigger slot="foot" label="Style" value="solid"></m-select-trigger></m-field>',
    );
    const trigger = $(host, 'm-select-trigger');
    await settle(trigger);
    expect(part(trigger, '.field').classList.contains('embedded')).toBe(true);
    expect(part($(host, 'm-field'), '.foot').classList.contains('flush')).toBe(true);
  });

  it('keeps the label above the box on desktop, whatever label-placement says', async () => {
    const el = $(
      await mount('<m-field label="Width"><input placeholder="0" /></m-field>'),
      'm-field',
    );
    await settle(el);
    expect(part(el, 'label.outside').hidden).toBe(false);
    expect(part(el, 'label.inside').hidden).toBe(true);
    expect(part(el, '.content').classList.contains('stacked')).toBe(false);
    // The placeholder is only set aside while the label stands in for it (touch screens).
    expect(el.querySelector('input')!.getAttribute('placeholder')).toBe('0');
    el.setAttribute('label-placement', 'outside');
    await settle(el);
    expect(part(el, 'label.inside').hidden).toBe(true);
  });

  it('keeps text in the foot inside the padding, beside the value', async () => {
    const el = $(
      await mount(
        '<m-field label="Width"><input value="1" /><span slot="foot">px</span></m-field>',
      ),
      'm-field',
    );
    expect(part(el, '.foot').hidden).toBe(false);
    expect(part(el, '.content').classList.contains('edge')).toBe(false);
  });

  it('renders the inside label text for touch screens', async () => {
    const el = $(await mount('<m-field label="Width" required><input /></m-field>'), 'm-field');
    await settle(el);
    expect(part(el, 'label.inside').textContent).toContain('Width');
    expect(part(el, 'label.inside').getAttribute('aria-hidden')).toBe('true');
  });
});

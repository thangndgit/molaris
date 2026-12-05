import { describe, expect, it, beforeAll } from 'vitest';
import { define } from '../../index.js';

type TriggerEl = HTMLElement & {
  value: string;
  expanded: boolean;
  updateComplete: Promise<boolean>;
  commit(value: unknown, displayValue?: string): void;
};

beforeAll(() => {
  define('m');
});

function setup(attrs: string, inner = '') {
  const wrap = document.createElement('div');
  wrap.innerHTML = `<m-select-trigger ${attrs}>${inner}</m-select-trigger>`;
  document.body.append(wrap);
  const el = wrap.querySelector('m-select-trigger') as TriggerEl;
  const button = () => el.shadowRoot!.querySelector('button.trigger') as HTMLButtonElement;
  return { wrap, el, button };
}

describe('m-select-trigger', () => {
  it('shows the placeholder, then the value, then display-value; option children are not read', async () => {
    const { wrap, el } = setup(
      'label="Appearance" placeholder="Choose"',
      '<s-option value="grid">Grid</s-option>',
    );
    await el.updateComplete;
    const text = () => el.shadowRoot!.querySelector('.value')!.textContent;
    expect(text()).toBe('Choose');
    el.setAttribute('value', 'grid');
    await el.updateComplete;
    expect(text()).toBe('grid');
    el.setAttribute('display-value', 'Grid layout');
    await el.updateComplete;
    expect(text()).toBe('Grid layout');
    wrap.remove();
  });

  it('shows the face slot before the text, which still names the button', async () => {
    const { wrap, el, button } = setup(
      'label="Color" value="blue" display-value="Blue"',
      '<span slot="face" class="swatch"></span>',
    );
    await el.updateComplete;
    expect((el.shadowRoot!.querySelector('.face') as HTMLElement).hidden).toBe(false);
    expect((el.shadowRoot!.querySelector('.value') as HTMLElement).hidden).toBe(false);
    expect(el.shadowRoot!.querySelector('.value')!.textContent).toBe('Blue');
    expect(button().getAttribute('aria-labelledby')).toBe('label value');
    wrap.remove();
  });

  it('has no native select and sets aria-haspopup / aria-expanded', async () => {
    const { wrap, el, button } = setup('label="Swatch" popup="listbox"');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('select')).toBeNull();
    expect(button().getAttribute('aria-haspopup')).toBe('listbox');
    expect(button().getAttribute('aria-expanded')).toBe('false');
    el.expanded = true;
    await el.updateComplete;
    expect(button().getAttribute('aria-expanded')).toBe('true');
    wrap.remove();
  });

  it('sends its command to the commandfor target on click and ArrowDown, and tracks show/hide', async () => {
    const { wrap, el, button } = setup('label="Filter" command-for="target-x"');
    const target = document.createElement('div');
    target.id = 'target-x';
    const commands: string[] = [];
    target.addEventListener('command', (e) =>
      commands.push((e as Event & { command: string }).command),
    );
    wrap.append(target);
    await el.updateComplete;
    button().click();
    expect(commands).toEqual(['--toggle']);
    target.dispatchEvent(new Event('show'));
    expect(el.expanded).toBe(true);
    target.dispatchEvent(new Event('hide'));
    expect(el.expanded).toBe(false);
    button().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(commands).toEqual(['--toggle', '--toggle']);
    wrap.remove();
  });

  it('fires change only on commit, not when value is set', async () => {
    const { wrap, el } = setup('label="Appearance"');
    await el.updateComplete;
    let changes = 0;
    el.addEventListener('change', () => changes++);
    el.value = 'list';
    await el.updateComplete;
    expect(changes).toBe(0);
    el.commit('grid', 'Grid');
    expect(changes).toBe(1);
    expect(el.value).toBe('grid');
    expect(el.getAttribute('display-value')).toBe('Grid');
    wrap.remove();
  });

  it('with popup="listbox", a pick in a single choice list commits its text and closes the surface', async () => {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <m-select-trigger label="Vendor" commandfor="vendor-pop" popup="listbox" value="b"></m-select-trigger>
      <div id="vendor-pop">
        <m-choice-list label="Vendor" variant="list">
          <s-choice value="a">Northwind <span slot="details">12 products</span></s-choice>
          <s-choice value="b">Fieldhouse</s-choice>
        </m-choice-list>
      </div>`;
    document.body.append(wrap);
    const el = wrap.querySelector('m-select-trigger') as TriggerEl;
    const surface = wrap.querySelector('#vendor-pop')!;
    const list = wrap.querySelector('m-choice-list') as HTMLElement & { values: string[] };
    const commands: string[] = [];
    surface.addEventListener('command', (e) =>
      commands.push((e as Event & { command: string }).command),
    );
    await el.updateComplete;
    surface.dispatchEvent(new Event('show'));
    expect(list.values).toEqual(['b']);
    let changes = 0;
    el.addEventListener('change', () => changes++);
    list.values = ['a'];
    list.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(el.value).toBe('a');
    expect(el.getAttribute('display-value')).toBe('Northwind');
    expect(changes).toBe(1);
    expect(commands.at(-1)).toBe('--hide');
    el.setAttribute('popup', 'dialog');
    await el.updateComplete;
    list.values = ['b'];
    list.dispatchEvent(new Event('change', { bubbles: true }));
    expect(el.value).toBe('a');
    wrap.remove();
  });

  it('does nothing while disabled or loading', async () => {
    const { wrap, el, button } = setup('label="X" command-for="t-y" loading');
    const target = document.createElement('div');
    target.id = 't-y';
    let count = 0;
    target.addEventListener('command', () => count++);
    wrap.append(target);
    await el.updateComplete;
    button().click();
    expect(count).toBe(0);
    wrap.remove();
  });
});

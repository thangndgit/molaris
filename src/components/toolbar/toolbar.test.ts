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

describe('m-toolbar', () => {
  const markup = `<m-toolbar accessibility-label="Formatting">
    <m-toolbar-group accessibility-label="Style">
      <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle pressed></m-toolbar-button>
      <m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle></m-toolbar-button>
      <m-toolbar-button accessibility-label="Disabled" disabled>D</m-toolbar-button>
    </m-toolbar-group>
    <m-toolbar-button slot="end" icon="undo" accessibility-label="Undo"></m-toolbar-button>
  </m-toolbar>`;
  const inner = (el: Element): HTMLButtonElement => part(el, '.tb') as HTMLButtonElement;

  it('has roles, names and one tab stop', async () => {
    const host = await mount(markup);
    const bar = $(host, 'm-toolbar');
    await settle(bar);
    expect(bar.getAttribute('role')).toBe('toolbar');
    expect(bar.getAttribute('aria-label')).toBe('Formatting');
    expect($(host, 'm-toolbar-group').getAttribute('role')).toBe('group');
    const buttons = [...host.querySelectorAll('m-toolbar-button')];
    expect(buttons.map((b) => inner(b).tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it('moves with the arrows, skipping disabled buttons, and wraps', async () => {
    const host = await mount(markup);
    await settle($(host, 'm-toolbar'));
    const [bold, italic, , undo] = [...host.querySelectorAll<El>('m-toolbar-button')];
    inner(bold!).focus();
    key(inner(bold!), 'ArrowRight');
    expect(inner(italic!).tabIndex).toBe(0);
    key(inner(italic!), 'ArrowRight');
    expect(inner(undo!).tabIndex).toBe(0);
    key(inner(undo!), 'ArrowRight');
    expect(inner(bold!).tabIndex).toBe(0);
  });

  it('toggle buttons report pressed; icon-only buttons are named', async () => {
    const host = await mount(markup);
    const [bold, italic] = [...host.querySelectorAll<El>('m-toolbar-button')];
    expect(inner(bold!).getAttribute('aria-pressed')).toBe('true');
    expect(inner(italic!).getAttribute('aria-pressed')).toBe('false');
    expect(inner(italic!).getAttribute('aria-label')).toBe('Italic');
    expect(inner(italic!).querySelector('s-icon')?.getAttribute('type')).toBe('text-italic');
  });

  const frames = async (n = 3): Promise<void> => {
    for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(() => r(null)));
  };
  const GROUPS =
    '<m-toolbar-group accessibility-label="A"><m-toolbar-button icon="text-bold" accessibility-label="Bold"></m-toolbar-button><m-toolbar-button icon="text-italic" accessibility-label="Italic"></m-toolbar-button></m-toolbar-group>' +
    '<m-toolbar-group accessibility-label="B"><m-toolbar-button icon="link" accessibility-label="Link"></m-toolbar-button><m-toolbar-button icon="image" accessibility-label="Image"></m-toolbar-button></m-toolbar-group>' +
    '<m-toolbar-group accessibility-label="C"><m-toolbar-button icon="list-bulleted" accessibility-label="List"></m-toolbar-button><m-toolbar-button icon="eraser" accessibility-label="Clear"></m-toolbar-button></m-toolbar-group>';

  it('moves buttons that do not fit into the More menu one at a time, from the last, and back as it grows', async () => {
    const host = await mount(
      '<div style="inline-size: 160px"><m-toolbar accessibility-label="Format">' +
        GROUPS +
        '</m-toolbar></div>',
    );
    const toolbar = $(host, 'm-toolbar');
    await frames();
    const more = part(toolbar, '[part="more"]');
    const moved = [...toolbar.querySelectorAll('m-toolbar-button[data-m-overflow]')];
    expect(more.hidden).toBe(false);
    expect(moved.length).toBeGreaterThan(0);
    // The last button goes first, and buttons still in the row keep their group.
    expect(moved.at(-1)!.getAttribute('accessibility-label')).toBe('Clear');
    expect(moved[0]!.closest('[slot="overflow"]')).not.toBeNull();
    expect(
      toolbar
        .querySelector('[accessibility-label="Bold"]')!
        .closest('m-toolbar-group')!
        .getAttribute('accessibility-label'),
    ).toBe('A');
    // In the menu a group's buttons stay together, in a copy of the group with its name.
    expect(moved.at(-1)!.parentElement!.getAttribute('accessibility-label')).toBe('C');
    expect(toolbar.scrollWidth).toBeLessThanOrEqual(toolbar.clientWidth + 1);
    (host.firstElementChild as HTMLElement).style.inlineSize = '800px';
    await frames();
    expect(toolbar.querySelectorAll('[data-m-overflow]').length).toBe(0);
    expect(more.hidden).toBe(true);
    // Every button is back in its group, in order.
    expect([...toolbar.querySelectorAll('m-toolbar-group')].map((g) => g.children.length)).toEqual([
      2, 2, 2,
    ]);
    expect(
      [...toolbar.querySelectorAll('m-toolbar-button')].map((b) =>
        b.getAttribute('accessibility-label'),
      ),
    ).toEqual(['Bold', 'Italic', 'Link', 'Image', 'List', 'Clear']);
  });

  it('a toggle flips pressed on click, before click listeners; a press keeps focus where it was', async () => {
    const host = await mount(
      '<input id="caret" /><m-toolbar accessibility-label="Format">' + GROUPS + '</m-toolbar>',
    );
    const bold = host.querySelector<El>('[accessibility-label="Bold"]')!;
    bold.setAttribute('toggle', '');
    let seen: boolean | undefined;
    bold.addEventListener('click', () => (seen = Boolean(bold.pressed)));
    inner(bold).click();
    expect(seen).toBe(true);
    inner(bold).click();
    expect(bold.pressed).toBe(false);
    const input = host.querySelector('input')!;
    input.focus();
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true, composed: true });
    inner(bold).dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
  });

  it('opens the More menu from its button', async () => {
    const host = await mount(
      '<div style="inline-size: 120px"><m-toolbar accessibility-label="Format">' +
        GROUPS +
        '</m-toolbar></div>',
    );
    const toolbar = $(host, 'm-toolbar');
    await frames();
    const more = part(toolbar, '[part="more"]') as El;
    (more.shadowRoot!.querySelector('button') as HTMLButtonElement).click();
    expect(part(toolbar, '.menu').matches(':popover-open')).toBe(true);
    (part(toolbar, '.menu') as HTMLElement).hidePopover();
  });

  it('wraps instead with overflow="wrap"', async () => {
    const host = await mount(
      '<div style="inline-size: 120px"><m-toolbar overflow="wrap" accessibility-label="Format">' +
        GROUPS +
        '</m-toolbar></div>',
    );
    const toolbar = $(host, 'm-toolbar');
    await frames();
    expect(toolbar.querySelectorAll('[data-m-overflow]').length).toBe(0);
    expect(part(toolbar, '[part="more"]').hidden).toBe(true);
  });
});

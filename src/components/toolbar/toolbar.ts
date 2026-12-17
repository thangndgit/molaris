// molaris-toolbar: <m-toolbar>, a row of toolbar buttons and groups with one tab stop (role="toolbar").
//
//   <m-toolbar accessibility-label="Formatting">
//     <m-toolbar-group accessibility-label="Text style">
//       <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle></m-toolbar-button>
//       <m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle></m-toolbar-button>
//     </m-toolbar-group>
//     <m-toolbar-button slot="end" icon="undo" accessibility-label="Undo"></m-toolbar-button>
//   </m-toolbar>
//
//   keys      Tab enters and leaves the toolbar once; ←/→ move between items (wrapping, mirrored in RTL),
//             Home/End jump to the ends. Hidden and disabled items are skipped.
//   groups    m-toolbar-group children are set apart by the toolbar's gap.
//   slot="end"   pushed to the inline end (undo/redo, a code view switch).
//   accessibility-label   the toolbar's name.
//   overflow  "menu" (default): one row; the buttons that don't fit, from the last, move one at a time into a
//             More (…) button's menu (a group keeps its buttons together there), and come back as the row grows.
//             "wrap": the row wraps instead. While in the menu an item carries data-m-overflow and sits in a
//             holder inside the toolbar (slot="overflow"), so root.querySelector still finds it and its
//             listeners keep working; closest('m-toolbar-group') does not reach its group until it is back.
//   pressing  a toolbar button doesn't take focus from the pointer, so an editor keeps its caret and
//             selection (and m-field its focus ring); the keyboard still reaches every button.
// Put it in m-field's slot="toolbar" for an editor. Groups and top-level buttons are spaced by the toolbar's
// gap, so a wrapped row starts at the edge.
import { defineSheet, p, DESKTOP_QUERY } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { css } from '../../internal/literals.js';
import { ROVE, MToolbarButton } from '../toolbar-button/toolbar-button.js';
import { qs } from '../../internal/dom.js';

type RovingItem = HTMLElement & { [ROVE]: (on: boolean) => void; disabled?: boolean };
/** Where a button moved into the menu came from, so it goes back to the same place. */
type Moved = { node: Element; parent: Node; next: Node | null; group: Element | null };
const isGroup = (n: Element): boolean => n.localName.endsWith('-toolbar-group');

defineSheet(
  'm-toolbar',
  () => css`
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      /* Groups are set apart by space, as in the admin's editor toolbar; a wrapped row starts at the edge. */
      column-gap: var(--m-toolbar-gap, ${p('space-300', '.75rem')});
      row-gap: ${p('space-100', '.25rem')};
      min-inline-size: 0;
    }
    /* Touch screens: bigger buttons, so the groups sit a little closer. */
    @media not all and ${DESKTOP_QUERY} {
      :host {
        --m-toolbar-gap: ${p('space-200', '.5rem')};
      }
    }
    :host(:not([overflow='wrap'])) {
      flex-wrap: nowrap;
      overflow: hidden;
    }
    :host([hidden]) {
      display: none !important;
    }
    ::slotted(*) {
      flex: 0 0 auto;
    }
    /* A group whose buttons are all in the menu takes no room (and no gap) in the row. */
    ::slotted([data-m-empty]) {
      display: none !important;
    }
    .more-slot {
      display: contents;
    }
    .end {
      display: flex;
      align-items: center;
      gap: ${p('space-050', '.125rem')};
      flex: 0 0 auto;
      margin-inline-start: auto;
    }
    .menu {
      position: fixed;
      inset: auto;
      margin: 0;
      box-sizing: border-box;
      max-inline-size: min(20rem, calc(100vw - 2rem));
      padding: ${p('space-150', '.375rem')};
      border: 0;
      border-radius: ${p('border-radius-300', '.75rem')};
      background: ${p('color-bg-surface', '#ffffff')};
      color: ${p('color-text', '#303030')};
      box-shadow: ${p('shadow-500', '0 .5rem 1rem -.25rem rgba(26,26,26,.22)')};
      overflow: visible;
    }
    .menu:popover-open {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      column-gap: var(--m-toolbar-gap, ${p('space-300', '.75rem')});
      row-gap: ${p('space-100', '.25rem')};
    }
  `,
);

class MToolbar extends MolarisElement {
  static props: Record<string, PropDef> = {
    'accessibility-label': 'string',
    overflow: { type: 'string', default: 'menu' },
  };
  static sheets = ['m-toolbar'];
  static template =
    '<slot></slot><span class="more-slot"></span><div class="end" part="end"><slot name="end"></slot></div>' +
    '<div class="menu" part="menu" popover="auto" role="group" aria-label="More"><slot name="overflow"></slot></div>';

  #more: RovingItem & { expanded?: boolean };
  #menu: HTMLElement;
  #width = -1;
  #frame = 0;
  /** Light-DOM holder for the buttons in the menu (slot="overflow"); made on first use. */
  #bin: HTMLElement | null = null;
  #moved: Moved[] = [];
  // The row lays out again when the toolbar's width changes or an item's size does (a label that changes).
  #resize = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target !== this) {
        this.#schedule();
        return;
      }
      const width = entry.contentRect.width;
      if (width === this.#width) continue;
      this.#width = width;
      this.#schedule();
    }
  });
  // Children added or removed lay the row out again; the slot changes the layout makes itself don't.
  #children = new MutationObserver((records) => {
    if (records.some((r) => [...r.addedNodes, ...r.removedNodes].some((n) => n !== this.#bin)))
      this.#schedule();
  });

  constructor() {
    super();
    // The More button is a toolbar button too, so it looks and roves like the others.
    const tag = customElements.getName(MToolbarButton) ?? 'm-toolbar-button';
    this.#more = document.createElement(tag) as RovingItem;
    this.#more.className = 'more';
    this.#more.setAttribute('icon', 'menu-horizontal');
    this.#more.setAttribute('accessibility-label', 'More');
    this.#more.setAttribute('part', 'more');
    this.#more.hidden = true;
    qs(this, '.more-slot').append(this.#more);
    this.#menu = qs(this, '.menu');
    this.#more.addEventListener('click', () => this.#toggleMenu());
    this.#menu.addEventListener('toggle', (event) => {
      const open = (event as ToggleEvent).newState === 'open';
      this.#more.expanded = open;
      if (!open && this.#menu.contains(this.#deepActive())) this.#more.focus();
    });
    this.addEventListener('keydown', (event) => this.#onKey(event));
    // A pressed button doesn't take focus (see toolbar-button), so the click moves the roving tab stop.
    this.addEventListener('click', (event) => {
      const item = this.#itemOf(event);
      if (item) this.#rove(item);
    });
    this.addEventListener('focusin', (event) => {
      const item = this.#itemOf(event);
      if (item) this.#rove(item);
    });
    for (const slot of this.root.querySelectorAll('slot'))
      slot.addEventListener('slotchange', () => this.requestRender());
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.#resize.observe(this);
    this.#children.observe(this, { childList: true });
    this.#schedule();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize.disconnect();
    this.#children.disconnect();
    cancelAnimationFrame(this.#frame);
  }

  #deepActive(): Element | null {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return active;
  }

  #schedule(): void {
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(() => this.#layout());
  }

  /** Puts every button from the menu back where it was, last moved first. */
  #restore(): void {
    for (let i = this.#moved.length - 1; i >= 0; i--) {
      const { node, parent, next, group } = this.#moved[i]!;
      node.removeAttribute('data-m-overflow');
      group?.removeAttribute('data-m-empty');
      // The page may have changed the row meanwhile: a node whose place is gone stays out.
      if (!this.contains(parent) && parent !== this) continue;
      parent.insertBefore(node, next && next.parentNode === parent ? next : null);
    }
    this.#moved = [];
    this.#bin?.replaceChildren();
  }

  /** Moves one button (or a top-level item) into the menu, its group's copy there keeping the buttons together. */
  #moveOut(node: Element, group: Element | null, copies: Map<Element, Element>): void {
    this.#moved.push({ node, parent: node.parentNode!, next: node.nextSibling, group });
    node.setAttribute('data-m-overflow', '');
    let into: Element = this.#bin!;
    if (group) {
      let copy = copies.get(group);
      if (!copy) {
        copy = document.createElement(group.localName);
        const label = group.getAttribute('accessibility-label');
        if (label) copy.setAttribute('accessibility-label', label);
        copy.setAttribute('data-m-overflow', '');
        this.#bin!.prepend(copy);
        copies.set(group, copy);
      }
      into = copy;
      if (
        !Array.from(group.children).some(
          (c) => !c.hasAttribute('data-m-overflow') && !(c as HTMLElement).hidden,
        )
      )
        group.setAttribute('data-m-empty', '');
    }
    into.prepend(node);
  }

  /** One row: puts every button back, then moves buttons into the menu from the last until the row fits. */
  #layout(): void {
    this.#restore();
    this.#more.hidden = true;
    if (this.str('overflow') !== 'wrap' && this.isConnected) {
      const fits = (): boolean => this.scrollWidth <= this.clientWidth + 1;
      if (!fits()) {
        this.#more.hidden = false;
        if (!this.#bin) {
          this.#bin = document.createElement('span');
          this.#bin.slot = 'overflow';
          this.#bin.style.display = 'contents';
          this.#bin.setAttribute('data-m-overflow-holder', '');
        }
        if (this.#bin.parentNode !== this) this.append(this.#bin);
        // Buttons one at a time from the end: a group gives up its last buttons first.
        const units: { node: Element; group: Element | null }[] = [];
        for (const top of (qs(this, 'slot:not([name])') as HTMLSlotElement).assignedElements()) {
          if (isGroup(top))
            for (const child of Array.from(top.children)) units.push({ node: child, group: top });
          else units.push({ node: top, group: null });
        }
        const copies = new Map<Element, Element>();
        for (let i = units.length - 1; i >= 0 && !fits(); i--) {
          const unit = units[i]!;
          if ((unit.node as HTMLElement).hidden) continue;
          this.#moveOut(unit.node, unit.group, copies);
        }
      }
    }
    if (this.#more.hidden && this.#menu.matches(':popover-open')) this.#menu.hidePopover();
    for (const item of this.children)
      if (!item.hasAttribute('data-m-overflow-holder')) this.#resize.observe(item);
    // The moves above are this element's own: they don't start another layout.
    this.#children.takeRecords();
    this.requestRender();
  }

  #toggleMenu(): void {
    if (this.#menu.matches(':popover-open')) {
      this.#menu.hidePopover();
      return;
    }
    this.#menu.showPopover();
    // Under the More button, its end edge lined up with the button's, kept 1rem inside the viewport.
    const button = this.#more.getBoundingClientRect();
    const width = this.#menu.offsetWidth;
    const height = this.#menu.offsetHeight;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const left = rtl ? button.left : button.right - width;
    this.#menu.style.left = `${Math.max(16, Math.min(left, innerWidth - width - 16))}px`;
    const below = button.bottom + 4;
    this.#menu.style.top = `${below + height > innerHeight - 16 ? Math.max(16, button.top - 4 - height) : below}px`;
  }

  /** The row's items in order (the row, More, then the end slot); items in the menu are tabbable there. */
  #items(): RovingItem[] {
    const all = Array.from(this.querySelectorAll('*')).filter(
      (n): n is RovingItem =>
        typeof (n as Partial<RovingItem>)[ROVE] === 'function' &&
        !(n as HTMLElement).hidden &&
        !(n as RovingItem).disabled &&
        !n.closest('[hidden]') &&
        !n.closest('[data-m-overflow]'),
    );
    const row = all.filter((n) => !n.closest('[slot="end"]'));
    const end = all.filter((n) => n.closest('[slot="end"]'));
    return [...row, ...(this.#more.hidden ? [] : [this.#more]), ...end];
  }

  /** Match a composed event target to a roving item; contains() does not cross shadow roots. */
  #itemOf(event: Event): RovingItem | undefined {
    const path = event.composedPath();
    return this.#items().find((n) => path.includes(n));
  }

  #rove(on: RovingItem): void {
    const enabled = new Set(this.#items());
    // Disabled and hidden hosts keep a native tab stop of 0 unless we clear them.
    for (const node of this.querySelectorAll('*')) {
      const item = node as Partial<RovingItem>;
      if (typeof item[ROVE] !== 'function') continue;
      item[ROVE]!(enabled.has(node as RovingItem) && node === on);
    }
    // In the menu every item is a tab stop.
    for (const item of this.querySelectorAll('[data-m-overflow] *, [data-m-overflow]'))
      (item as Partial<RovingItem>)[ROVE]?.(true);
  }

  #onKey(event: KeyboardEvent): void {
    const items = this.#items();
    const at = items.findIndex((n) => event.composedPath().includes(n));
    if (at < 0) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const steps: Record<string, number> = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    const step = steps[event.key];
    let next = -1;
    if (step !== undefined) next = (at + step + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    const item = items[next];
    if (!item) return;
    event.preventDefault();
    this.#rove(item);
    item.focus();
  }

  render(): void {
    this.setAttribute('role', 'toolbar');
    const label = this.str('accessibility-label');
    if (label) this.setAttribute('aria-label', label);
    else this.removeAttribute('aria-label');
    const items = this.#items();
    const current = items.find((n) => n.matches(':focus-within')) ?? items[0];
    if (current) this.#rove(current);
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === 'overflow') this.#schedule();
  }
}

export { MToolbar };

// molaris-sortable-list: <m-sortable-list> and <m-sortable-item>, a list the user reorders by dragging a handle
// or with the arrow keys. Molaris only: Polaris has no sortable list.
//
//   <m-sortable-list label="Columns">
//     <m-sortable-item value="product" locked>Product<s-box slot="end" padding="small-300"><s-icon type="lock"></s-icon></s-box></m-sortable-item>
//     <m-sortable-item value="status">Status<s-button slot="end" variant="tertiary" icon="view"></s-button></m-sortable-item>
//   </m-sortable-list>
//
// Dragging uses pointer events, so it works with a mouse, a pen and touch (the handle sets touch-action: none;
// the rest of the row still scrolls). The dragged row follows the pointer, also past the list's ends, and a row
// slides out of its way once the dragged row's leading edge covers half of the shorter of the two;
// the DOM order changes once, on release, and the list fires `change`. Escape or a cancelled pointer puts it
// back. Dragging near the top or bottom edge of a scrolling container (a popover, a modal, the page) scrolls it.
// On the focused handle, ArrowUp/ArrowDown move the row one place and Home/End to the ends; a live region says
// the new position. A locked item can't be moved, and no other item moves past it, so it keeps its place.
// Hidden items are skipped: drags, keys and the announced position only count the items the user sees.
// Other children, such as an s-divider between items, keep their place: a move only swaps the items around them.
// For rows that are blocks (an editor with fields), padding="base" pads the row like a card section and
// handle-placement="top" lines the handle up with the first line of the row; both can be set on the list for
// every item, or on one item.
import { p, defineSheet, DESKTOP_QUERY } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';
import { t } from '../../internal/i18n.js';

const EASE = p('motion-ease', 'cubic-bezier(.25,.1,.25,1)');
const SLIDE = `transform ${p('motion-duration-150', '150ms')} ${EASE}`;

// A drag this close to a scrolling edge scrolls, up to SPEED px a frame, faster nearer the edge.
const EDGE = 40;
const SPEED = 16;

/** The nearest ancestor that scrolls vertically, through slots and shadow roots (a popover's body); else the page. */
function scrollerOf(el: Element): Element {
  const page = document.scrollingElement ?? document.documentElement;
  let node: Node | null = el.assignedSlot ?? el.parentNode;
  while (node) {
    if (node instanceof ShadowRoot) {
      node = node.host;
      continue;
    }
    if (!(node instanceof Element) || node === document.body || node === document.documentElement)
      break;
    const { overflowY } = getComputedStyle(node);
    if (/auto|scroll|overlay/.test(overflowY) && node.scrollHeight > node.clientHeight) return node;
    node = node.assignedSlot ?? node.parentNode;
  }
  return page;
}

/** A scroller's visible top and bottom, in viewport coordinates. */
function edgesOf(scroller: Element): [number, number] {
  if (scroller === document.scrollingElement || scroller === document.documentElement)
    return [0, innerHeight];
  const { top, bottom } = scroller.getBoundingClientRect();
  return [Math.max(0, top), Math.min(innerHeight, bottom)];
}

// gap takes the Polaris spacing scale, as s-stack does.
const GAPS: Record<string, string> = {
  none: '0',
  'small-500': p('space-050', '.125rem'),
  'small-400': p('space-100', '.25rem'),
  'small-300': p('space-150', '.375rem'),
  'small-200': p('space-200', '.5rem'),
  'small-100': p('space-300', '.75rem'),
  small: p('space-300', '.75rem'),
  base: p('space-400', '1rem'),
  large: p('space-500', '1.25rem'),
  'large-100': p('space-500', '1.25rem'),
  'large-200': p('space-600', '1.5rem'),
  'large-300': p('space-800', '2rem'),
  'large-400': p('space-1000', '2.5rem'),
  'large-500': p('space-1200', '3rem'),
};

// Controls inside a clickable row keep their own clicks.
const CONTROLS =
  'a[href], button, input, select, textarea, s-button, s-link, s-clickable, s-clickable-chip, m-clickable-chip, s-checkbox, m-checkbox, s-switch';

const LIST_CSS = css`
  :host {
    display: grid;
    gap: ${p('space-050', '.125rem')};
    min-inline-size: 0;
  }
  ${Object.entries(GAPS)
    .map(([name, value]) => `:host([gap="${name}"]) { gap: ${value}; }`)
    .join('\n')}
  :host([hidden]) {
    display: none !important;
  }
  .live {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

const ITEM_CSS = css`
  :host {
    display: block;
    position: relative;
    min-inline-size: 0;
    border-radius: ${p('border-radius-200', '.5rem')};
  }
  :host([hidden]) {
    display: none !important;
  }
  .row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: ${p('space-150', '.375rem')};
    /* 44px rows on touch phones, as s-menu items and s-choice-list choices grow there; 32px on desktop. */
    min-block-size: calc(${p('height-1000', '2.5rem')} + ${p('height-100', '.25rem')});
    padding-inline-start: ${p('space-100', '.25rem')};
    border-radius: inherit;
    color: ${p('color-text', 'rgba(48,48,48,1)')};
  }
  @media ${DESKTOP_QUERY} {
    .row {
      min-block-size: ${p('height-800', '2rem')};
    }
  }
  @media (hover: hover) {
    :host(:not([locked])) .row:not(.off, .pad-small, .pad-base):hover {
      background-color: ${p('color-bg-surface-hover', 'rgba(247,247,247,1)')};
    }
  }
  /* clickable: the whole row is one target, as s-clickable: the pointer, the hover and pressed fills, and a focus
     ring around the row while its label has keyboard focus. The hover fill follows .hover, set by pointer moves, not
     :hover: a row that turns clickable under a still pointer (an editor closed with its own Done button) would keep
     a stale :hover until the pointer moves. */
  :host([clickable]) .row:not(.off) {
    cursor: pointer;
  }
  @media (hover: hover) {
    :host([clickable]) .row.hover:not(.off) {
      background-color: ${p('color-bg-surface-hover', 'rgba(247,247,247,1)')};
    }
  }
  :host([clickable]) .row:not(.off):active {
    background-color: ${p('color-bg-surface-active', 'rgba(243,243,243,1)')};
  }
  .label:focus-visible {
    outline: none;
  }
  .row:has(.label:focus-visible) {
    outline: ${p('border-width-050', '.125rem')} solid
      ${p('color-border-focus', 'rgba(0,91,211,1)')};
    outline-offset: calc(${p('border-width-050', '.125rem')} * -1);
  }
  .handle {
    display: inline-flex;
    align-items: center;
    border-radius: ${p('border-radius-150', '.375rem')};
    cursor: grab;
    touch-action: none;
  }
  /* handle-placement="top": the handle, the label and the end slot share the first baseline, so the handle sits on
     the row's first line of text. The handle carries a zero-width line of body text to give it that baseline. */
  .row.handle-top {
    align-items: first baseline;
  }
  .row.handle-top .handle::before {
    content: '\\200b';
    inline-size: 0;
    font-size: ${p('font-size-body-medium', '.8125rem')};
    line-height: ${p('font-line-height-body-medium', '1.25rem')};
  }
  /* padding: the row is a block, padded like a card section (the handle included). Blocks don't take the hover fill. */
  .row.pad-small {
    padding: ${p('space-300', '.75rem')};
  }
  .row.pad-base {
    padding: ${p('space-400', '1rem')};
  }
  /* Padded rows fill the width of their card, edge to edge, so they are square; a dragged one is rounded again. */
  .row:is(.pad-small, .pad-base) {
    gap: ${p('space-200', '.5rem')};
    border-radius: 0;
  }
  .handle:focus-visible {
    outline: ${p('border-width-050', '.125rem')} solid
      ${p('color-border-focus', 'rgba(0,91,211,1)')};
    outline-offset: ${p('space-025', '.0625rem')};
  }
  :host([locked]) .handle,
  .off .handle {
    cursor: default;
  }
  /* A locked item keeps its handle, greyed out, so the column of handles stays even and the row still reads as
     an active item that just can't move. */
  :host([locked]) .handle {
    --s-icon-color§: ${p('color-icon-disabled', 'rgba(204,204,204,1)')};
  }
  /* In a disabled list every row is drawn disabled, as Polaris draws disabled fields. */
  .off {
    color: ${p('color-text-disabled', 'rgba(181,181,181,1)')};
    --s-icon-color§: ${p('color-icon-disabled', 'rgba(204,204,204,1)')};
  }
  .label {
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }
  /* The end slot is at least as wide as an icon button, so an icon in one row lines up with a button in the next. */
  .end {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    min-inline-size: ${p('height-800', '2rem')};
  }
  .end:not(.filled) {
    display: none;
  }
  :host([dragging]) {
    z-index: 1;
  }
  :host([dragging]) .row {
    border-radius: inherit;
    background-color: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    box-shadow: ${p('shadow-300', '0 .25rem .375rem -.125rem rgba(26,26,26,.2)')};
  }
  /* A row with no padding hugs its content (a text field fills it), so its lifted surface is drawn a step outside
     it, behind the row: the content keeps clear of the surface's edges, and the row neither moves nor grows. */
  :host([dragging]) .row:not(.pad-small, .pad-base) {
    position: relative;
    isolation: isolate;
    background-color: transparent;
    box-shadow: none;
  }
  :host([dragging]) .row:not(.pad-small, .pad-base)::after {
    content: '';
    position: absolute;
    inset: calc(-1 * ${p('space-100', '.25rem')});
    z-index: -1;
    border-radius: ${p('border-radius-300', '.75rem')};
    background-color: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    box-shadow: ${p('shadow-300', '0 .25rem .375rem -.125rem rgba(26,26,26,.2)')};
  }
  :host([dragging]) .handle {
    cursor: grabbing;
  }
  @media (forced-colors: active) {
    :host([dragging]) .row {
      outline: 1px solid CanvasText;
    }
  }
`;

defineSheet('sortable-list', () => LIST_CSS);
defineSheet('sortable-item', () => ITEM_CSS);

/** One row of an m-sortable-list: a drag handle, the slotted label and an optional end slot. */
export class MSortableItem extends MolarisElement {
  static override props: Record<string, PropDef> = {
    value: 'string',
    locked: 'boolean',
    'handle-placement': 'string',
    padding: 'string',
    'accessibility-label': 'string',
    clickable: 'boolean',
  };
  static override events = ['activate'];
  static override sheets = ['tones', 'sortable-item'];
  static override template = html`<div class="row" part="row">
    <span class="handle" part="handle" role="button" tabindex="0"
      ><s-icon type="drag-handle"></s-icon
    ></span>
    <span class="label" part="label"><slot></slot></span>
    <span class="end" part="end"><slot name="end"></slot></span>
    <span id="hint" hidden>Arrow keys move it one place, Home and End to the ends.</span>
  </div>`;

  declare value: string;
  declare locked: boolean;

  constructor() {
    super();
    for (const slot of this.shadowRoot!.querySelectorAll('slot'))
      slot.addEventListener('slotchange', () => this.requestRender());
    // clickable: a click anywhere on the row but the handle, the end slot and controls in the label, or Enter or
    // Space on the label, fires activate.
    const row = qs(this, '.row');
    row.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'touch') row.classList.add('hover');
    });
    row.addEventListener('pointerleave', () => row.classList.remove('hover'));
    row.addEventListener('click', (event) => {
      if (!this.#clickable()) return;
      const path = event.composedPath();
      if (path.includes(this.handle) || path.includes(qs(this, '.end'))) return;
      const control = path.find(
        (el) => el instanceof Element && el !== this && this.contains(el) && el.matches(CONTROLS),
      );
      if (!control) this.#activate();
    });
    qs(this, '.label').addEventListener('keydown', (event) => {
      if (!this.#clickable() || event.composedPath()[0] !== qs(this, '.label')) return;
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      this.#activate();
    });
  }

  #clickable(): boolean {
    const list = this.parentElement;
    return this.flag('clickable') && !(list instanceof MSortableList && list.flag('disabled'));
  }

  #activate(): void {
    this.dispatchEvent(new Event('activate', { bubbles: true }));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
  }

  /** The drag handle: the list listens on it for pointers and keys. */
  get handle(): HTMLElement {
    return qs<HTMLElement>(this, '.handle');
  }

  /** accessibility-label, else the visible label without the end slot: names the handle and the announced position. */
  get label(): string {
    const named = this.str('accessibility-label');
    if (named) return named;
    return qs<HTMLSlotElement>(this, 'slot:not([name])')
      .assignedNodes({ flatten: true })
      .map((node) => node.textContent ?? '')
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
  }

  override render(): void {
    const locked = this.flag('locked');
    const list = this.parentElement;
    const off = list instanceof MSortableList && list.flag('disabled');
    const handle = this.handle;
    handle.setAttribute(
      'aria-label',
      locked
        ? t('molaris.sortableList.locked', '{label}, locked', { label: this.label })
        : t('molaris.sortableList.move', 'Move {label}', { label: this.label }),
    );
    handle.tabIndex = locked || off ? -1 : 0;
    if (locked || off) {
      handle.setAttribute('aria-disabled', 'true');
      handle.removeAttribute('aria-describedby');
    } else {
      handle.removeAttribute('aria-disabled');
      handle.setAttribute('aria-describedby', 'hint');
    }
    const row = qs(this, '.row');
    row.classList.toggle('off', off);
    // Its own attribute wins, else the list's, so a list can set them for every item.
    const own = (name: string) =>
      this.str(name) || (list instanceof MSortableList ? list.str(name) : '');
    row.classList.toggle('handle-top', own('handle-placement') === 'top');
    const padding = own('padding');
    row.classList.toggle('pad-small', padding === 'small');
    row.classList.toggle('pad-base', padding === 'base');
    // A clickable row's label is its button, after the handle in the tab order.
    const label = qs(this, '.label');
    const clickable = this.flag('clickable') && !off;
    // Just turned clickable: no hover fill until the pointer moves over it.
    if (clickable && !row.classList.contains('clickable')) row.classList.remove('hover');
    row.classList.toggle('clickable', clickable);
    if (clickable) {
      label.setAttribute('role', 'button');
      label.tabIndex = 0;
    } else {
      label.removeAttribute('role');
      label.removeAttribute('tabindex');
    }
    const end = qs<HTMLSlotElement>(this, 'slot[name="end"]').assignedNodes().length > 0;
    qs(this, '.end').classList.toggle('filled', end);
  }
}

interface Drag {
  item: MSortableItem;
  pointer: number;
  /** Its index among all the items, for change. from, to, lo, hi and rects count the shown items only. */
  origin: number;
  from: number;
  to: number;
  startY: number;
  /** The pointer's latest clientY. */
  y: number;
  /** The list's top when the drag started: how far it has scrolled since shifts the pointer. */
  listTop: number;
  scroller: Element;
  /** The pending auto-scroll frame, or 0. */
  frame: number;
  lo: number;
  hi: number;
  rects: DOMRect[];
  items: MSortableItem[];
}

/** A list the user reorders: drag an item's handle, or press the arrow keys on it. Fires `change` after a move. */
export class MSortableList extends MolarisElement {
  static override props: Record<string, PropDef> = {
    label: 'string',
    disabled: 'boolean',
    'handle-placement': 'string',
    padding: 'string',
    gap: 'string',
  };
  static override events = ['change'];
  static override sheets = ['tones', 'sortable-list'];
  static override template = html`<slot></slot>
    <div class="live" aria-live="assertive"></div>`;

  declare label: string;
  declare disabled: boolean;

  #drag: Drag | null = null;
  #labelled = false;

  constructor() {
    super();
    this.addEventListener('pointerdown', (event) => this.#down(event));
    this.addEventListener('pointermove', (event) => this.#move(event));
    this.addEventListener('pointerup', (event) => this.#up(event, true));
    this.addEventListener('pointercancel', (event) => this.#up(event, false));
    this.addEventListener('keydown', (event) => this.#key(event));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'list');
  }

  /** The items, in order. */
  get items(): MSortableItem[] {
    return [...this.children].filter((el): el is MSortableItem => el instanceof MSortableItem);
  }

  /** The items' values, in order. Setting it reorders the items to match; unknown values are skipped. */
  get values(): string[] {
    return this.items.map((item) => item.value);
  }
  set values(order: string[]) {
    const items = this.items;
    const sorted: MSortableItem[] = [];
    for (const value of order) {
      const item = items.find((el) => el.value === value);
      if (item && !sorted.includes(item)) sorted.push(item);
    }
    for (const item of items) if (!sorted.includes(item)) sorted.push(item);
    this.#arrange(sorted);
  }

  /** Puts the items in this order, each into the place an item held, so other children keep theirs. */
  #arrange(order: MSortableItem[]): void {
    const places = this.items;
    if (places.every((el, i) => el === order[i])) return;
    const marks = places.map((el) => {
      const mark = document.createComment('');
      this.insertBefore(mark, el);
      return mark;
    });
    order.forEach((el, i) => marks[i]!.after(el));
    for (const mark of marks) mark.remove();
  }

  /**
   * Moves an item to an index, within the run of unlocked items around it. Returns the index it landed at.
   * It doesn't fire change: that is for the user's moves.
   */
  move(item: MSortableItem, index: number): number {
    return this.#place(this.items, item, index);
  }

  /** The items the user sees: drags, keys and the announced position skip hidden ones. */
  #shown(): MSortableItem[] {
    return this.items.filter((el) => !el.hidden);
  }

  /** Moves item to index in items (all of them, or the shown ones), within its unlocked run. */
  #place(items: MSortableItem[], item: MSortableItem, index: number): number {
    const from = items.indexOf(item);
    if (from < 0 || item.flag('locked')) return from;
    const [lo, hi] = this.#bounds(items, from);
    const to = Math.min(hi, Math.max(lo, index));
    if (to !== from) {
      const target = items[to]!;
      const order = this.items.filter((el) => el !== item);
      const at = order.indexOf(target);
      order.splice(to > from ? at + 1 : at, 0, item);
      this.#arrange(order);
    }
    return to;
  }

  override render(): void {
    const label = this.str('label');
    if (label) this.setAttribute('aria-label', label);
    else if (this.#labelled) this.removeAttribute('aria-label');
    this.#labelled = !!label;
    // Items draw the list's disabled state, handle placement and padding, so they render again when those change.
    for (const item of this.items) item.requestRender();
  }

  // The unlocked run around `from`: locked items are walls.
  #bounds(items: MSortableItem[], from: number): [number, number] {
    let lo = from;
    let hi = from;
    while (lo > 0 && !items[lo - 1]!.flag('locked')) lo--;
    while (hi < items.length - 1 && !items[hi + 1]!.flag('locked')) hi++;
    return [lo, hi];
  }

  #itemOf(event: Event): MSortableItem | null {
    const path = event.composedPath();
    const item = path.find((el): el is MSortableItem => el instanceof MSortableItem);
    if (!item || item.parentElement !== this || !path.includes(item.handle)) return null;
    return item;
  }

  #announce(item: MSortableItem): void {
    const shown = this.#shown();
    qs(this, '.live').textContent =
      `${item.label}, position ${shown.indexOf(item) + 1} of ${shown.length}`;
  }

  /** from is the item's index among all the items before the move; to is where it is now. */
  #commit(item: MSortableItem, from: number): void {
    const to = this.items.indexOf(item);
    this.dispatchEvent(
      new CustomEvent('change', { bubbles: true, detail: { item, from, to, values: this.values } }),
    );
    this.#announce(item);
  }

  #down(event: PointerEvent): void {
    if (this.#drag || event.button !== 0 || this.flag('disabled')) return;
    const item = this.#itemOf(event);
    if (!item || item.flag('locked')) return;
    event.preventDefault();
    const items = this.#shown();
    const from = items.indexOf(item);
    const [lo, hi] = this.#bounds(items, from);
    // Capture keeps the moves coming when the pointer leaves the list; a pointer that is already gone throws.
    try {
      item.handle.setPointerCapture(event.pointerId);
    } catch {
      /* the drag still works while the pointer stays over the list */
    }
    item.handle.focus({ preventScroll: true });
    item.setAttribute('dragging', '');
    for (const el of items) if (el !== item) el.style.transition = SLIDE;
    this.#drag = {
      item,
      pointer: event.pointerId,
      origin: this.items.indexOf(item),
      from,
      to: from,
      startY: event.clientY,
      y: event.clientY,
      listTop: this.getBoundingClientRect().top,
      scroller: scrollerOf(this),
      frame: 0,
      lo,
      hi,
      rects: items.map((el) => el.getBoundingClientRect()),
      items,
    };
  }

  #move(event: PointerEvent): void {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    drag.y = event.clientY;
    this.#update();
    if (!drag.frame) drag.frame = requestAnimationFrame(() => this.#scroll());
  }

  /** Places the dragged row under the pointer and slides the others, from the rects taken when the drag began. */
  #update(): void {
    const drag = this.#drag;
    if (!drag) return;
    const { rects, from, lo, hi, items } = drag;
    const own = rects[from]!;
    // Scrolling moves the list, and the rows with it, under a still pointer: add the distance it moved.
    const scrolled = drag.listTop - this.getBoundingClientRect().top;
    // The row follows the pointer freely, also past the list's ends; only the place it drops at is bounded.
    const dy = drag.y - drag.startY + scrolled;
    drag.item.style.transform = `translateY(${dy}px)`;
    // A row makes way once the dragged row's leading edge covers half of the shorter of the two, so a tall row
    // (a block of fields) passes a short one as easily as rows of the same height pass each other.
    const top = own.top + dy;
    const bottom = own.bottom + dy;
    let to = from;
    for (let i = lo; i <= hi; i++) {
      const rect = rects[i]!;
      const half = Math.min(rect.height, own.height) / 2;
      if (i < from && dy < 0 && rect.bottom - top >= half) to = Math.min(to, i);
      if (i > from && dy > 0 && bottom - rect.top >= half) to = Math.max(to, i);
    }
    drag.to = to;
    // The others slide by the dragged row's height plus the gap.
    const next = rects[from + 1] ?? rects[from - 1];
    const gap = next
      ? Math.abs(next.top > own.top ? next.top - own.bottom : own.top - next.bottom)
      : 0;
    const step = own.height + gap;
    for (let i = lo; i <= hi; i++) {
      if (i === from) continue;
      const shift =
        from < to && i > from && i <= to ? -step : to < from && i >= to && i < from ? step : 0;
      items[i]!.style.transform = shift ? `translateY(${shift}px)` : '';
    }
  }

  /** While the pointer is near a scrolling edge, scrolls a step each frame, until it leaves or the end is hit. */
  #scroll(): void {
    const drag = this.#drag;
    if (!drag) return;
    drag.frame = 0;
    const [top, bottom] = edgesOf(drag.scroller);
    const into =
      drag.y < top + EDGE
        ? drag.y - (top + EDGE)
        : drag.y > bottom - EDGE
          ? drag.y - (bottom - EDGE)
          : 0;
    if (!into) return;
    const step =
      Math.max(-SPEED, Math.min(SPEED, Math.round((into / EDGE) * SPEED))) || Math.sign(into);
    const before = drag.scroller.scrollTop;
    drag.scroller.scrollTop = before + step;
    if (drag.scroller.scrollTop === before) return;
    this.#update();
    drag.frame = requestAnimationFrame(() => this.#scroll());
  }

  #up(event: PointerEvent | null, keep: boolean): void {
    const drag = this.#drag;
    if (!drag || (event && event.pointerId !== drag.pointer)) return;
    this.#drag = null;
    if (drag.frame) cancelAnimationFrame(drag.frame);
    for (const el of drag.items) {
      el.style.transition = 'none';
      el.style.transform = '';
    }
    drag.item.removeAttribute('dragging');
    const moved = keep && drag.to !== drag.from;
    if (moved) this.#place(drag.items, drag.item, drag.to);
    requestAnimationFrame(() => {
      for (const el of drag.items) el.style.transition = '';
    });
    drag.item.handle.focus({ preventScroll: true });
    if (moved) this.#commit(drag.item, drag.origin);
  }

  #key(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.#drag) {
      event.preventDefault();
      event.stopPropagation();
      this.#up(null, false);
      return;
    }
    if (this.#drag || this.flag('disabled')) return;
    const item = this.#itemOf(event);
    if (!item || item.flag('locked')) return;
    const items = this.#shown();
    const from = items.indexOf(item);
    const [lo, hi] = this.#bounds(items, from);
    const target = { ArrowUp: from - 1, ArrowDown: from + 1, Home: lo, End: hi }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const origin = this.items.indexOf(item);
    const to = this.#place(items, item, target);
    item.handle.focus();
    if (to !== from) this.#commit(item, origin);
  }
}

// molaris-sortable-list: <m-sortable-list> and <m-sortable-item>, a list the user reorders by dragging a handle
// or with the arrow keys. Molaris only: Polaris has no sortable list.
//
//   <m-sortable-list label="Columns">
//     <m-sortable-item value="product" locked>Product<s-box slot="end" padding="small-300"><s-icon type="lock"></s-icon></s-box></m-sortable-item>
//     <m-sortable-item value="status">Status<s-button slot="end" variant="tertiary" icon="view"></s-button></m-sortable-item>
//   </m-sortable-list>
//
// Dragging uses pointer events, so it works with a mouse, a pen and touch (the handle sets touch-action: none;
// the rest of the row still scrolls). The dragged row follows the pointer and the others slide out of its way;
// the DOM order changes once, on release, and the list fires `change`. Escape or a cancelled pointer puts it
// back. Dragging near the top or bottom edge of a scrolling container (a popover, a modal, the page) scrolls it.
// On the focused handle, ArrowUp/ArrowDown move the row one place and Home/End to the ends; a live region says
// the new position. A locked item can't be moved, and no other item moves past it, so it keeps its place.
// Hidden items are skipped: drags, keys and the announced position only count the items the user sees.
import { p, defineSheet, DESKTOP_QUERY } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';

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

const LIST_CSS = css`
  :host {
    display: grid;
    gap: ${p('space-050', '.125rem')};
    min-inline-size: 0;
  }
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
    :host(:not([locked])) .row:not(.off):hover {
      background-color: ${p('color-bg-surface-hover', 'rgba(247,247,247,1)')};
    }
  }
  .handle {
    display: inline-flex;
    border-radius: ${p('border-radius-150', '.375rem')};
    cursor: grab;
    touch-action: none;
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
  };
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
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
  }

  /** The drag handle: the list listens on it for pointers and keys. */
  get handle(): HTMLElement {
    return qs<HTMLElement>(this, '.handle');
  }

  /** The visible label, without the end slot. */
  get label(): string {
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
    handle.setAttribute('aria-label', locked ? `${this.label}, locked` : `Move ${this.label}`);
    handle.tabIndex = locked || off ? -1 : 0;
    if (locked || off) {
      handle.setAttribute('aria-disabled', 'true');
      handle.removeAttribute('aria-describedby');
    } else {
      handle.removeAttribute('aria-disabled');
      handle.setAttribute('aria-describedby', 'hint');
    }
    qs(this, '.row').classList.toggle('off', off);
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
    for (const value of order) {
      const item = items.find((el) => el.value === value);
      if (item) this.append(item);
    }
    for (const item of items) if (!order.includes(item.value)) this.append(item);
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
    if (to !== from) this.insertBefore(item, to > from ? items[to]!.nextSibling : items[to]!);
    return to;
  }

  override render(): void {
    const label = this.str('label');
    if (label) this.setAttribute('aria-label', label);
    else if (this.#labelled) this.removeAttribute('aria-label');
    this.#labelled = !!label;
    // Items draw the list's disabled state, so they render again when it changes.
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
    const dy = Math.min(
      rects[hi]!.bottom - own.bottom,
      Math.max(rects[lo]!.top - own.top, drag.y - drag.startY + scrolled),
    );
    drag.item.style.transform = `translateY(${dy}px)`;
    const center = own.top + own.height / 2 + dy;
    let to = from;
    for (let i = lo; i <= hi; i++) {
      const mid = rects[i]!.top + rects[i]!.height / 2;
      // <= and >=: the drag stops at the run's end, right on the last item's middle.
      if (i < from && center <= mid) to = Math.min(to, i);
      if (i > from && center >= mid) to = Math.max(to, i);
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

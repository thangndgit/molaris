// molaris-search-field: <m-search-field>, the s-search-field twin: search icon (or `icon`) before the value and
// a clear button while it has a value. Molaris adds what the admin's Index search-and-filter field needs, all
// optional, so without them it is s-search-field:
//
//   <m-search-field id="search" label="Search and filter" label-accessibility-visibility="exclusive"
//                   placeholder="Search and filter" controls="search-menu">
//     <m-clickable-chip-group slot="chips" gap="none" accessibility-label="Filter: Tag is VIP">
//       <m-clickable-chip>Tag is</m-clickable-chip>
//       <m-clickable-chip tone="info" removable>VIP</m-clickable-chip>
//     </m-clickable-chip-group>
//     <m-clickable-chip slot="pending">Vendor is</m-clickable-chip>
//   </m-search-field>
//   <m-popover id="search-menu" anchor="search">
//     <m-choice-list variant="list" enter-hint="Enter" label="Filter by" label-accessibility-visibility="exclusive">…</m-choice-list>
//   </m-popover>
//
// slot="chips"    applied filters: m-clickable-chip or m-clickable-chip-group tokens, before the query
// slot="pending"  a filter being built ("Vendor is"), right before the query
// filterOverflow  "scroll" (default, as in the admin): filters and the query stay on one line that scrolls
//                 sideways (a vertical mouse wheel scrolls it too), faded at the clipped edge, at the query while it
//                 has focus and back at the first filter once the field is left.
//                 "wrap": filters wrap onto more lines and the field grows.
// clearButton     "auto" (default): shown while there is a query, as s-search-field does, and with filters
//                 also while the field is focused (or its popover is open), as the admin does.
//                 "focus": only while focused or its popover is open, when there is a query or filters.
//                 "none": never. Clearing empties the query, then dispatches a cancelable "clear" event; unless
//                 it is canceled the field cancels the pending filter and dispatches remove on every removable
//                 chip. Apps that re-render filters should handle "clear" (preventDefault, drop them all at once).
// controls        id of the popover (or list) the query drives. The input becomes a combobox; aria-expanded
//                 follows the popover's open; with an m-choice-list variant="list" inside, ArrowDown / ArrowUp
//                 move its active option (opening the popover first) and Enter picks it.
// Keyboard with filters, as in the admin:
//   Backspace in an empty query  cancels the pending filter (pendingcancel event), else removes the last
//                                removable chip (dispatches that chip's remove event)
//   ArrowLeft at the start       moves to the last chip; ArrowLeft / ArrowRight move between chips and back
//   Backspace / Delete on a chip removes it and keeps focus in the field
import { p, defineSheet } from '../../internal/core.js';
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, lengthProps, type ControlElement } from '../../internal/input.js';
import { OWNER_DISABLED } from '../../internal/symbols.js';
import type { AnchorTarget } from '../../internal/symbols.js';
import { qs } from '../../internal/dom.js';
import { findById } from '../popover/popover.js';
import { css } from '../../internal/literals.js';
import { t } from '../../internal/i18n.js';

const FILTERS_CSS = css`
  /* the query and, with filters, the filters before it */
  .track {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: ${p('space-100', '.25rem')};
    min-inline-size: 0;
  }
  .track > input {
    flex: 1 1 auto;
  }
  .has-filters .prefix-wrapper {
    flex: none;
  }
  .has-filters .track > input {
    flex: 1 0 8rem;
    inline-size: auto;
    min-inline-size: 6rem;
  }
  /* A token keeps its own width: a chip group caps itself at 100% of its container, and in the one-line track
     that let a long group shrink its box while its chips overflowed it, so the next token drew on top. */
  .chips slot::slotted(*),
  .pending slot::slotted(*) {
    flex: none;
    max-inline-size: none;
  }

  /* scroll (default): one line that scrolls sideways, no scrollbar, faded where it's clipped */
  .has-filters:not(.wrap) .track {
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-inline: contain;
    scrollbar-width: none;
    white-space: nowrap;
    /* Its content doesn't size the field: without this, the one-line row of filters becomes the field's minimum
     width and stretches it out of any grid or flex parent instead of scrolling. */
    contain: inline-size;
    /* room for focus rings of chips at the clipped edges */
    padding: ${p('space-050', '.125rem')};
    margin: calc(${p('space-050', '.125rem')} * -1);
    --m-fade: ${p('space-600', '1.5rem')};
  }
  .has-filters:not(.wrap) .track::-webkit-scrollbar {
    display: none;
  }
  .track.fade-start {
    mask-image: linear-gradient(to right, transparent, #000 var(--m-fade));
  }
  .track.fade-end {
    mask-image: linear-gradient(to left, transparent, #000 var(--m-fade));
  }
  .track.fade-start.fade-end {
    mask-image: linear-gradient(
      to right,
      transparent,
      #000 var(--m-fade),
      #000 calc(100% - var(--m-fade)),
      transparent
    );
  }
  :host(:dir(rtl)) .track.fade-start {
    mask-image: linear-gradient(to left, transparent, #000 var(--m-fade));
  }
  :host(:dir(rtl)) .track.fade-end {
    mask-image: linear-gradient(to right, transparent, #000 var(--m-fade));
  }

  /* wrap: filters wrap onto more lines and the field grows */
  .input-wrapper.has-filters.wrap {
    white-space: normal;
    padding-block: ${p('space-100', '.25rem')};
  }
  @media (min-width: 48rem), (pointer: fine) {
    .input-wrapper.has-filters.wrap {
      padding-block: ${p('space-150', '.375rem')};
    }
  }
  .has-filters.wrap .track {
    flex-wrap: wrap;
  }
  .chips {
    display: contents;
  }
  .pending {
    display: inline-flex;
    align-items: center;
    flex: none;
    white-space: nowrap;
  }
  .chips[hidden],
  .pending[hidden] {
    display: none;
  }
`;
defineSheet('search-field-filters', () => FILTERS_CSS);

const CHIP = 'm-clickable-chip';
/** The narrowest box a menu anchored at the query gets, in px (15rem). */
const MIN_QUERY_ANCHOR = 240;
const LIST = 'm-choice-list';

/** What the field needs from an m-choice-list variant="list" (the list the query drives). */
type ChoiceListLike = HTMLElement & {
  activeOption?: unknown;
  move(step: number): void;
  pick(): void;
};

/** The element named by `controls`: an m-popover (has `open`), or a list / other element. */
type ControlledElement = HTMLElement & { open?: boolean };

/** Set by an owner (search field, chip group) on its nested chips. */
type OwnerDisabledTarget = Element & { [OWNER_DISABLED]?: (disabled: boolean) => void };

type ClearMode = 'auto' | 'focus' | 'none';

const isRemovable = (chip: HTMLElement): boolean =>
  chip.hasAttribute('removable') && !chip.hasAttribute('disabled') && !chip.hidden;

const hasContent = (node: Node): boolean =>
  node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim() !== '';

class MSearchField extends MolarisInputField {
  static inputType = 'search';
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    icon: 'string',
    controls: 'string',
    'filter-overflow': 'string',
    'clear-button': 'string',
    ...lengthProps,
  };
  static events = ['pendingcancel', 'clear'];
  static sheets = [...MolarisInputField.sheets, 'search-field-filters'];

  /** Reflected props installed by `installProperties()`. */
  declare icon: string;
  declare controls: string;
  declare filterOverflow: string;
  declare clearButton: string;

  #clear = this.createIconButton('x-circle', 'Clear', () => this.#clearAll());
  #track: HTMLDivElement | null = null;
  #trackObserver: ResizeObserver | null = null;
  #hasFilters = false;
  #wasActive = false;
  #observer: MutationObserver | null = null;
  #controlled: ControlledElement | null = null;
  #controlledListener: AbortController | null = null;

  constructor() {
    super();
    // Keep focus in the field when the clear button is pressed.
    this.#clear.addEventListener('mousedown', (event) => event.preventDefault());

    const chips = Object.assign(document.createElement('span'), {
      className: 'chips',
      hidden: true,
    });
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', t('molaris.searchField.appliedFilters', 'Applied filters'));
    chips.append(Object.assign(document.createElement('slot'), { name: 'chips' }));
    const pending = Object.assign(document.createElement('span'), {
      className: 'pending',
      hidden: true,
    });
    pending.append(Object.assign(document.createElement('slot'), { name: 'pending' }));
    // Filters and the query share one track, so they scroll (or wrap) together while the icon stays put.
    // Take the input before moving it: the control getter looks it up in the shadow tree, where it briefly isn't.
    const control = this.control;
    const track = Object.assign(document.createElement('div'), { className: 'track' });
    control.replaceWith(track);
    track.append(chips, pending, control);
    this.#track = track;

    this.control.addEventListener('keydown', (event) => this.#onInputKey(event as KeyboardEvent));
    chips.addEventListener('keydown', (event) => this.#onChipKey(event));
    // Typing or focusing the query brings it into view; the clear button follows focus.
    this.control.addEventListener('focus', () => this.#revealQuery());
    this.control.addEventListener('input', () => this.#revealQuery());
    track.addEventListener('scroll', () => this.#updateFade(), { passive: true });
    track.addEventListener('wheel', (event) => this.#onWheel(event as WheelEvent), {
      passive: false,
    });
    this.addEventListener('focusin', () => this.requestRender());
    // After a frame, so focus moving between the query and a chip doesn't count as leaving the field.
    this.addEventListener('focusout', () => requestAnimationFrame(() => this.requestRender()));
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Filters come and go as light-DOM children (and chips inside groups hide): re-render on any of it.
    this.#observer ??= new MutationObserver(() => this.requestRender());
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['slot', 'hidden'],
    });
    this.#trackObserver ??= new ResizeObserver(() => this.#updateFade());
    if (this.#track) this.#trackObserver.observe(this.#track);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#trackObserver?.disconnect();
    this.#watchControlled(null);
  }

  /**
   * With filters, a popover anchored to the field lines up with where the next value goes: the start of the
   * query, right after the applied filters and the pending one, at the field's own top and bottom. A popover
   * about one filter anchors to that filter's chip instead (anchorElement), as the admin does.
   */
  anchorBox(): AnchorTarget {
    const wrapper = super.anchorBox();
    if (!(wrapper instanceof Element) || !wrapper.classList.contains('has-filters')) return wrapper;
    const control = this.control;
    return {
      contextElement: wrapper,
      trackedElements: [control],
      getBoundingClientRect: () => {
        const box = wrapper.getBoundingClientRect();
        const at = control.getBoundingClientRect();
        const rtl = getComputedStyle(wrapper).direction === 'rtl';
        // Clamped to the field: in a scrolled track the query can sit partly outside it.
        const clamp = (x: number) => Math.min(Math.max(x, box.left), box.right);
        let left = rtl ? box.left : clamp(at.left);
        let right = rtl ? clamp(at.right) : box.right;
        // Too little room after the filters for a menu: line it up with the field's end instead, as wide as
        // MIN_QUERY_ANCHOR (or the whole field when that is narrower), so it never shrinks to a sliver.
        const min = Math.min(box.width, MIN_QUERY_ANCHOR);
        if (right - left < min) {
          if (rtl) right = left + min;
          else left = right - min;
        }
        return new DOMRect(left, box.top, Math.max(0, right - left), box.height);
      },
    };
  }

  prefixContent(): { icon: string; text: string } {
    return { icon: this.str('icon') || 'search', text: '' };
  }

  renderTrailing(trailing: HTMLElement): void {
    if (!this.#clear.isConnected) trailing.append(this.#clear);
    this.#clear.hidden = !this.#showsClear();
    this.#clear.setAttribute('aria-label', t('actions.clear', 'Clear'));
  }

  // ---- clear and scroll ------------------------------------------------------------------------------------

  #clearMode(): ClearMode {
    const mode = this.str('clear-button');
    return mode === 'focus' || mode === 'none' ? mode : 'auto';
  }

  /** Focus is in the field, or in the popover it drives (picking a filter there keeps the field active). */
  #isActive(): boolean {
    return this.matches(':focus-within') || Boolean(this.#controlled?.hasAttribute?.('open'));
  }

  #showsClear(): boolean {
    if (this.flag('read-only') || this.flag('disabled')) return false;
    const mode = this.#clearMode();
    if (mode === 'none') return false;
    const query = Boolean(this.value);
    const filters = this.#hasFilters;
    if (mode === 'focus') return (query || filters) && this.#isActive();
    return query || (filters && this.#isActive());
  }

  #clearAll(): void {
    if (this.value) this.commitValue('');
    const filters = this.#hasFilters;
    if (filters && this.dispatchEvent(new Event('clear', { bubbles: true, cancelable: true }))) {
      if (this.#hasPending()) this.dispatchEvent(new Event('pendingcancel', { bubbles: true }));
      for (const chip of this.#chips().filter(isRemovable).reverse()) {
        chip.dispatchEvent(new Event('remove', { bubbles: true }));
      }
    } else if (!filters) {
      this.dispatchEvent(new Event('clear', { bubbles: true }));
    }
    this.control.focus();
  }

  #scrolls(): boolean {
    return this.#hasFilters && this.str('filter-overflow') !== 'wrap';
  }

  /** Scroll the track to its end, where the query is. */
  #revealQuery(): void {
    if (!this.#scrolls() || !this.#track) return;
    requestAnimationFrame(() => {
      const track = this.#track;
      if (!track) return;
      const rtl = getComputedStyle(track).direction === 'rtl';
      track.scrollLeft = rtl ? -track.scrollWidth : track.scrollWidth;
      this.#updateFade();
    });
  }

  /**
   * A vertical mouse wheel over the one-line filters scrolls them sideways, no Shift needed. Trackpads that
   * already scroll sideways, Shift / Ctrl wheels and wrapped filters are left alone, and once the row reaches
   * its end the wheel scrolls the page again.
   */
  #onWheel(event: WheelEvent): void {
    if (!this.#scrolls() || !this.#track || event.shiftKey || event.ctrlKey || event.metaKey)
      return;
    if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const track = this.#track;
    const max = track.scrollWidth - track.clientWidth;
    if (max <= 0) return;
    const unit =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? track.clientWidth
          : 1;
    const delta = event.deltaY * unit;
    const rtl = getComputedStyle(track).direction === 'rtl';
    // In RTL scrollLeft runs from 0 (start, right) to -max (end, left).
    const offset = Math.abs(track.scrollLeft);
    const canMove = delta > 0 ? offset < max - 1 : offset > 1;
    if (!canMove) return;
    event.preventDefault();
    track.scrollLeft += rtl ? -delta : delta;
  }

  /** Back to the first filter. */
  #scrollToStart(): void {
    const track = this.#track;
    if (!track) return;
    track.scrollLeft = 0;
    this.#updateFade();
  }

  /** Fade the edges where filters are clipped. */
  #updateFade(): void {
    const track = this.#track;
    if (!track) return;
    const scrolls = this.#scrolls();
    const max = track.scrollWidth - track.clientWidth;
    const offset = Math.abs(track.scrollLeft);
    track.classList.toggle('fade-start', scrolls && offset > 1);
    track.classList.toggle('fade-end', scrolls && max - offset > 1);
  }

  // ---- filters (read from light DOM, so they are right before slot assignment settles) -------------------

  #slotted(name: string): HTMLElement[] {
    return Array.from(this.children).filter(
      (el): el is HTMLElement => el.slot === name && !(el as HTMLElement).hidden,
    );
  }

  /** Every visible chip in order, chips inside groups included. */
  #chips(): HTMLElement[] {
    return this.#slotted('chips').flatMap((el) => {
      if (el.localName === CHIP) return [el];
      return Array.from(el.querySelectorAll<HTMLElement>(CHIP)).filter((chip) => !chip.hidden);
    });
  }

  #hasPending(): boolean {
    return Array.from(this.childNodes).some((n) => {
      const el = n as Partial<HTMLElement>;
      return el.slot === 'pending' && !el.hidden && hasContent(n);
    });
  }

  #removeChip(chip: HTMLElement, { refocus }: { refocus: boolean }): void {
    const index = this.#chips().indexOf(chip);
    chip.dispatchEvent(new Event('remove', { bubbles: true }));
    if (!refocus) return;
    // After the app removes it (on its remove event), focus the chip before it, or the query.
    requestAnimationFrame(() => {
      const after = this.#chips();
      const previous = index > 0 ? after[Math.min(index - 1, after.length - 1)] : null;
      (previous ?? this.control).focus();
    });
  }

  /** The m-choice-list the query drives: the controlled element itself, or the first one inside it. */
  #list(): ChoiceListLike | null {
    const el = this.#controlled;
    if (!el) return null;
    return el.localName === LIST
      ? (el as ChoiceListLike)
      : el.querySelector<ChoiceListLike>(`${LIST}[variant="list"]`);
  }

  #onInputKey(event: KeyboardEvent): void {
    const control = this.control;
    if (this.flag('disabled') || this.flag('read-only')) return;
    const controlled = this.#controlled;
    const list = this.#list();
    if (list && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      if (controlled && 'open' in controlled && !controlled.open) controlled.open = true;
      else list.move(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }
    const open = !controlled || !('open' in controlled) || Boolean(controlled.open);
    if (list && event.key === 'Enter' && list.activeOption && open) {
      event.preventDefault();
      list.pick();
      return;
    }
    const atStart = control.selectionStart === 0 && control.selectionEnd === 0;
    if (event.key === 'Backspace' && control.value === '') {
      if (this.#hasPending()) {
        event.preventDefault();
        this.dispatchEvent(new Event('pendingcancel', { bubbles: true }));
        return;
      }
      const last = this.#chips().filter(isRemovable).at(-1);
      if (last) {
        event.preventDefault();
        this.#removeChip(last, { refocus: false });
      }
    } else if (event.key === 'ArrowLeft' && atStart) {
      const last = this.#chips().at(-1);
      if (last) {
        event.preventDefault();
        last.focus();
      }
    }
  }

  #onChipKey(event: KeyboardEvent): void {
    const chip = event
      .composedPath()
      .find((n): n is HTMLElement => (n as Element).localName === CHIP);
    if (!chip) return;
    const chips = this.#chips();
    const index = chips.indexOf(chip);
    if (index < 0) return;
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      chips[index - 1]!.focus();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      (chips[index + 1] ?? this.control).focus();
    } else if ((event.key === 'Backspace' || event.key === 'Delete') && isRemovable(chip)) {
      event.preventDefault();
      this.#removeChip(chip, { refocus: true });
    }
  }

  // ---- combobox ------------------------------------------------------------------------------------------

  #watchControlled(el: ControlledElement | null): void {
    if (el === this.#controlled) return;
    this.#controlledListener?.abort();
    this.#controlledListener = null;
    this.#controlled = el;
    if (!el) return;
    this.#controlledListener = new AbortController();
    el.addEventListener(
      'toggle',
      () => {
        this.#syncExpanded();
        this.requestRender();
      },
      { signal: this.#controlledListener.signal },
    );
  }

  #syncExpanded(): void {
    const control = this.control;
    const controlled = this.#controlled;
    if (!controlled || !('open' in controlled)) control.removeAttribute('aria-expanded');
    else control.setAttribute('aria-expanded', String(controlled.hasAttribute('open')));
  }

  configureControl(control: ControlElement): void {
    super.configureControl(control);
    const id = this.str('controls');
    const target = id ? findById(this, id) : null;
    this.#watchControlled(target);
    if (id) {
      control.setAttribute('role', 'combobox');
      control.setAttribute('aria-autocomplete', 'list');
      // A combobox shows its own list: the browser's saved-entry suggestions would cover it.
      if (!this.str('autocomplete')) control.autocomplete = 'off';
    } else {
      control.removeAttribute('role');
      control.removeAttribute('aria-autocomplete');
    }
    // Element reflection (ariaControlsElements) is not in every lib.dom / engine.
    if ('ariaControlsElements' in control) {
      (
        control as ControlElement & { ariaControlsElements: Element[] | null }
      ).ariaControlsElements = target ? [target] : null;
    }
    this.#syncExpanded();
  }

  render(): void {
    const hasChips = this.#slotted('chips').length > 0;
    const hasPending = this.#hasPending();
    const hadFilters = this.#hasFilters;
    this.#hasFilters = hasChips || hasPending;
    super.render();
    qs(this, '.chips').hidden = !hasChips;
    qs(this, '.pending').hidden = !hasPending;
    const wrapper = qs(this, '.input-wrapper');
    wrapper.classList.toggle('has-filters', this.#hasFilters);
    wrapper.classList.toggle('wrap', this.str('filter-overflow') === 'wrap');
    // As in the admin: while the query has focus the row shows its end (where you type); once the field is left
    // (focus gone and its popover closed) it goes back to the first filter. A chip with focus stays in view.
    const active = this.#isActive();
    if (this.shadowRoot?.activeElement === this.control) this.#revealQuery();
    else if (!active && (this.#wasActive || this.#hasFilters !== hadFilters)) this.#scrollToStart();
    else this.#updateFade();
    this.#wasActive = active;
    // Applied filters fill the field as a value does, so the placeholder steps aside (it stays the accessible name).
    if (hasChips || hasPending) this.control.placeholder = '';
    // A disabled field disables its filters too, hidden ones included so they come back disabled.
    const disabled = this.flag('disabled');
    for (const el of this.children) {
      if (el.slot === 'chips' || el.slot === 'pending')
        (el as OwnerDisabledTarget)[OWNER_DISABLED]?.(disabled);
    }
  }
}

export { MSearchField };

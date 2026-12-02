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

const FILTERS_CSS = `
.input-wrapper.has-filters { white-space: normal; padding-block: ${p('space-100', '.25rem')}; }
@media (min-width: 48rem), (pointer: fine) {
  .input-wrapper.has-filters { padding-block: ${p('space-150', '.375rem')}; }
}
.has-filters .prefix-suffix-wrapper { flex-wrap: wrap; align-items: center; gap: ${p('space-100', '.25rem')}; }
.has-filters .prefix-wrapper { flex: none; }
.has-filters .prefix-suffix-wrapper > input { flex: 1 1 8rem; inline-size: auto; min-inline-size: 6rem; }
.chips { display: contents; }
.pending { display: inline-flex; align-items: center; flex: none; white-space: nowrap; }
.chips[hidden], .pending[hidden] { display: none; }
`;
defineSheet('search-field-filters', () => FILTERS_CSS);

const CHIP = 'm-clickable-chip';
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
    ...lengthProps,
  };
  static events = ['pendingcancel'];
  static sheets = [...MolarisInputField.sheets, 'search-field-filters'];

  /** Reflected props installed by `installProperties()`. */
  declare icon: string;
  declare controls: string;

  #clear = this.createIconButton('x-circle', 'Clear', () => {
    this.commitValue('');
    this.control.focus();
  });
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
    chips.setAttribute('aria-label', 'Applied filters');
    chips.append(Object.assign(document.createElement('slot'), { name: 'chips' }));
    const pending = Object.assign(document.createElement('span'), {
      className: 'pending',
      hidden: true,
    });
    pending.append(Object.assign(document.createElement('slot'), { name: 'pending' }));
    qs(this, '.prefix-wrapper').after(chips);
    this.control.before(pending);

    this.control.addEventListener('keydown', (event) => this.#onInputKey(event as KeyboardEvent));
    chips.addEventListener('keydown', (event) => this.#onChipKey(event));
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
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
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
        const left = rtl ? box.left : at.left;
        const right = rtl ? at.right : box.right;
        return new DOMRect(left, box.top, Math.max(0, right - left), box.height);
      },
    };
  }

  prefixContent(): { icon: string; text: string } {
    return { icon: this.str('icon') || 'search', text: '' };
  }

  renderTrailing(trailing: HTMLElement): void {
    if (!this.#clear.isConnected) trailing.append(this.#clear);
    this.#clear.hidden = !this.value || this.flag('read-only') || this.flag('disabled');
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
    el.addEventListener('toggle', () => this.#syncExpanded(), {
      signal: this.#controlledListener.signal,
    });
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
    super.render();
    const hasChips = this.#slotted('chips').length > 0;
    const hasPending = this.#hasPending();
    qs(this, '.chips').hidden = !hasChips;
    qs(this, '.pending').hidden = !hasPending;
    qs(this, '.input-wrapper').classList.toggle('has-filters', hasChips || hasPending);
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

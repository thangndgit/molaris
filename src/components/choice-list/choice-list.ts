// molaris-choice-list: <m-choice-list>, the s-choice-list twin.
import { p, defineSheet } from '../../internal/core.js';
import { MolarisElement, internalsOf } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';

// =========================================================================================================
// <m-choice-list> ~ <s-choice-list>: same markup and API as s-choice-list:
//
//   <m-choice-list label="Tag" multiple>
//     <s-choice value="vip" selected>VIP</s-choice>
//     <s-choice value="ss24" disabled>SS24</s-choice>
//   </m-choice-list>
//
//   label, label-accessibility-visibility, multiple, disabled, name, details, error; values (array);
//   events input and change; form-associated (submits each picked value under name). Children are s-choice
//   or m-choice (its checked counts as selected, its label attribute as the label), in any mix:
//   elements (value, selected, disabled, accessibility-label, slot="details"), read like m-select reads s-option.
//
// variant="auto" (default) renders s-choice-list itself with those choices, so it looks and behaves exactly
// like Polaris. Molaris adds variant="list": the choices as rows of the admin's filter and picker popovers.
// One choice shows a check before the picked row, multiple a checkbox per row; the active row is tinted and,
// with enter-hint, shows that key hint ("Enter"). Keyboard on the focused list: ArrowUp / ArrowDown / Home /
// End move the active row, Enter / Space pick it. An m-search-field whose `controls` holds the list drives it
// from the query instead. Methods for drivers: move(delta), pick(), clearActive(); activeOption is the s-choice
// of the active row; "activechange" fires when it changes. With enter-hint the first row is active from the
// start, as in the admin, so Enter picks.
// A choice's slot="secondary-content" shows only in variant="auto": a slot can't reach an s-choice's children,
// so in a list put that content after the list instead (as the admin's filter popovers do).
// =========================================================================================================
const RETURN_ICON = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12.5 3.5v4a2 2 0 0 1-2 2h-7m2.5-2.5-2.5 2.5 2.5 2.5"/></svg>`;

/** Keeps a row visible inside the list's own scroll container (the rows, or a popover); never scrolls the page. */
function revealRow(row: HTMLElement): void {
  const parentOf = (node: Element): Element | null =>
    node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
  for (
    let node = parentOf(row);
    node && node !== document.body && node !== document.documentElement;
    node = parentOf(node)
  ) {
    const { overflowY } = getComputedStyle(node);
    if (!/(auto|scroll)/.test(overflowY) || node.scrollHeight <= node.clientHeight) continue;
    const box = node.getBoundingClientRect();
    const rect = row.getBoundingClientRect();
    if (rect.top < box.top) node.scrollTop -= box.top - rect.top;
    else if (rect.bottom > box.bottom) node.scrollTop += rect.bottom - box.bottom;
    return;
  }
}

const LIST_CSS = css`
  /* The rows take focus, never the list, so the list draws no ring even when a page gives it a tabindex. !important,
   because a page's own :focus-visible outline would beat :host. */
  :host {
    display: block;
    outline: none !important;
  }
  /* variant="list" is laid out like s-menu: the list keeps a 4px inset from its container (a popover edge), rows
   sit 2px apart with 8px corners, so the hover and selected fills never touch the edge. */
  :host([variant='list']) {
    padding: ${p('space-100', '.25rem')};
  }
  :host([hidden]) {
    display: none !important;
  }
  .list-label {
    /* As s-choice-list's own label, so both variants label the same way. */
    /* Out of the list's 4px inset, so it lines up where s-choice-list's label does. */
    margin: calc(-1 * ${p('space-100', '.25rem')}) calc(-1 * ${p('space-100', '.25rem')})
      ${p('space-100', '.25rem')};
    padding: 0;
    color: ${p('color-text', 'rgba(48,48,48,1)')};
    font-size: ${p('font-size-input-label', '.8125rem')};
    line-height: ${p('font-line-height-input-label', '1.25rem')};
    font-weight: ${p('font-weight-input-label', '450')};
  }
  .list-label[hidden],
  .rows[hidden],
  .mirror[hidden],
  .list-details[hidden],
  .list-error[hidden] {
    display: none;
  }
  /* details and error: one line, as s-choice-list's field details; an error takes the details' place */
  .list-details,
  .list-error {
    display: flex;
    align-items: flex-start;
    gap: ${p('space-050', '.125rem')};
    padding: ${p('space-100', '.25rem')} ${p('space-200', '.5rem')} 0;
    font-size: ${p('font-size-details-text', '.75rem')};
    line-height: ${p('font-line-height-body-small', '1rem')};
    letter-spacing: ${p('font-letter-spacing-body-small', '0')};
  }
  .list-details {
    color: ${p('color-text-secondary', 'rgba(97,97,97,1)')};
  }
  .list-error {
    --s-icon-color§: ${p('color-details-text-critical', 'rgba(142,11,33,1)')};
    color: ${p('color-details-text-critical', 'rgba(142,11,33,1)')};
  }
  .list-error s-icon {
    flex-shrink: 0;
    display: inline-flex;
  }
  .rows {
    display: flex;
    flex-direction: column;
    gap: ${p('space-050', '.125rem')};
  }
  .row {
    --s-icon-color§: ${p('color-icon', '#4a4a4a')};
    display: flex;
    align-items: center;
    gap: ${p('space-200', '.5rem')};
    min-block-size: ${p('height-800', '2rem')};
    padding-block: ${p('space-150', '.375rem')};
    padding-inline: ${p('space-200', '.5rem')};
    border-radius: ${p('border-radius-option-item', '.5rem')};
    corner-shape: ${p('border-radius-corner-shape', 'normal')};
    box-sizing: border-box;
    color: ${p('color-text', '#303030')};
    font-size: ${p('font-size-body-medium', '.8125rem')};
    line-height: ${p('font-line-height-body-medium', '1.25rem')};
    font-weight: ${p('font-weight-regular', '450')};
    cursor: pointer;
    user-select: none;
  }
  @media (min-width: 48rem), (pointer: fine) {
    .row {
      min-block-size: ${p('height-700', '1.75rem')};
      padding-block: ${p('space-100', '.25rem')};
    }
  }
  /* As s-menu items: a translucent fill on the active (hovered or arrowed-to) row, darker while pressed. The picked
   row of a single list keeps a selected fill, as the admin's status picker does. */
  .row.active {
    background-color: ${p('color-bg-fill-transparent-hover', 'rgba(0,0,0,.05)')};
  }
  .row.selected:not(.multiple) {
    background-color: ${p('color-bg-surface-selected', '#f1f1f1')};
  }
  .row.active.selected:not(.multiple),
  .row.active:active {
    background-color: ${p('color-bg-fill-transparent-active', 'rgba(0,0,0,.08)')};
  }
  /* Rows take focus, as the radios and checkboxes of s-choice-list do; the keyboard ring sits inside the focused
   row, as on s-menu items. */
  .row:focus {
    outline: none;
  }
  .row:focus-visible {
    outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
    outline-offset: calc(-1 * ${p('border-width-050', '.125rem')});
  }
  /* A row with a description: the check lines up with the first line, the description wraps under the label. */
  .row.has-details {
    align-items: flex-start;
    padding-block: ${p('space-150', '.375rem')};
  }
  .row.has-details .lead {
    block-size: ${p('font-line-height-body-medium', '1.25rem')};
    align-items: center;
  }
  /* Groups (an s-divider between choices): space above the group's first row, a hairline across the middle of it,
     as between the preset groups of the admin's date picker. */
  .row.group-start {
    position: relative;
    margin-block-start: ${p('space-200', '.5rem')};
  }
  .row.group-start::before {
    content: '';
    position: absolute;
    inset-inline: 0;
    inset-block-start: calc((${p('space-200', '.5rem')} + ${p('space-050', '.125rem')}) / -2);
    border-block-start: ${p('border-width-025', '.0625rem')} solid ${p('color-border', '#e3e3e3')};
    pointer-events: none;
  }
  .row.disabled {
    --s-icon-color§: ${p('color-icon-disabled', '#cccccc')};
    color: ${p('color-text-disabled', '#b5b5b5')};
    background-color: transparent;
    cursor: default;
  }
  .lead {
    display: inline-flex;
    flex: none;
    inline-size: 1.25rem;
    justify-content: center;
  }
  .lead[hidden] {
    display: none;
  }
  .row.check-end .lead {
    order: 1;
  }
  .row.check-end .hint {
    order: 2;
  }
  .check {
    visibility: hidden;
    display: inline-flex;
  }
  .selected .check {
    visibility: visible;
  }
  .selected:not(.multiple) .label {
    font-weight: ${p('font-weight-medium', '550')};
  }
  .box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1rem;
    block-size: 1rem;
    box-sizing: border-box;
    border-radius: ${p('border-radius-100', '.25rem')};
    background-color: ${p('color-input-bg-surface', '#fdfdfd')};
    box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')}
      ${p('color-input-border', '#8a8a8a')};
  }
  .box s-icon {
    visibility: hidden;
  }
  /* Checked like s-checkbox: the choice tokens, not the brand fill. */
  .selected .box {
    background-color: ${p('color-choice-bg-checked', '#303030')};
    box-shadow: ${p('shadow-choice-checked', 'none')};
    border-radius: ${p('border-radius-checkbox-checked', '.25rem')};
  }
  .selected .box s-icon {
    --s-icon-color§: ${p('color-checkbox-icon', '#ffffff')};
  }
  .selected .box s-icon {
    visibility: visible;
  }
  .disabled .box {
    background-color: ${p('color-bg-fill-disabled', '#0000000d')};
    box-shadow: none;
  }
  .text {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-inline-size: 0;
  }
  .text > .label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .details {
    color: ${p('color-text-secondary', '#616161')};
    font-size: ${p('font-size-body-medium', '.8125rem')};
    line-height: ${p('font-line-height-body-medium', '1.25rem')};
  }
  .details[hidden] {
    display: none;
  }
  .disabled .details {
    color: inherit;
  }
  /* The key hint keeps its room on every row, so moving the active row never changes the list's width. */
  .hint {
    display: none;
    align-items: center;
    gap: ${p('space-100', '.25rem')};
    flex: none;
    min-block-size: 1.25rem;
    padding-block: ${p('space-025', '.0625rem')};
    padding-inline: ${p('space-150', '.375rem')};
    box-sizing: border-box;
    border-radius: ${p('border-radius-200', '.5rem')};
    corner-shape: ${p('border-radius-corner-shape', 'normal')};
    box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border', '#e3e3e3')};
    background-color: transparent;
    color: ${p('color-text-secondary', '#616161')};
    font-size: ${p('font-size-body-small', '.75rem')};
    line-height: ${p('font-line-height-body-small', '1rem')};
    font-weight: ${p('font-weight-medium', '550')};
    visibility: hidden;
  }
  .hint.on {
    display: inline-flex;
  }
  .active .hint.on {
    visibility: visible;
  }
  /* Touch screens have no arrow keys and no hover: no key hint and no active fill, which a tap leaves on the row it
   started from. Only the picked row's fill and the pressed fill show. */
  @media (hover: none) {
    .hint.on {
      display: none;
    }
    .row.active {
      background-color: transparent;
    }
    .row.active.selected:not(.multiple) {
      background-color: ${p('color-bg-surface-selected', '#f1f1f1')};
    }
    .row:active,
    .row.active:active {
      background-color: ${p('color-bg-fill-transparent-active', 'rgba(0,0,0,.08)')};
    }
  }
`;
defineSheet('choice-list', () => LIST_CSS);

let uid = 0;
const CHOICES = ':scope > :is(s-choice, m-choice)';

/** variant="list": an s-divider (or hr) before a choice starts a new group of rows, drawn as a line between them. */
function startsGroup(choice: Element): boolean {
  let prev = choice.previousElementSibling;
  while (prev && (prev as HTMLElement).hidden) prev = prev.previousElementSibling;
  return !!prev && prev.matches('s-divider, hr');
}
const isPicked = (choice: Element): boolean =>
  choice.hasAttribute('selected') || choice.hasAttribute('checked');
const choiceValue = (choice: Element): string =>
  choice.getAttribute('value') ?? (choice.textContent ?? '').trim();
/** The choice's own text, without its slot="details" children. */
const choiceText = (choice: Element): string =>
  Array.from(choice.childNodes)
    .filter(
      (n) =>
        !(
          n.nodeType === Node.ELEMENT_NODE &&
          ['details', 'selected-content'].includes((n as Element).getAttribute('slot') ?? '')
        ),
    )
    .map((n) => n.textContent ?? '')
    .join('')
    .trim() ||
  (choice.getAttribute('label') ?? '');
const choiceDetails = (choice: Element): string =>
  Array.from(choice.children)
    .filter((n) => n.getAttribute('slot') === 'details')
    .map((n) => n.textContent ?? '')
    .join(' ')
    .trim();

/** A clone for Polaris' s-choice-list: s-choice as is, m-choice as an s-choice with its value, label and details. */
const asPolarisChoice = (choice: Element): Node => {
  if (choice.localName === 's-choice') return choice.cloneNode(true);
  const clone = document.createElement('s-choice');
  clone.setAttribute('value', choiceValue(choice));
  // Polaris reads its attributes by the property name (accessibilityLabel), not in kebab case.
  for (const [name, polaris] of [
    ['disabled', 'disabled'],
    ['accessibility-label', 'accessibilityLabel'],
  ] as const)
    if (choice.hasAttribute(name)) clone.setAttribute(polaris, choice.getAttribute(name) ?? '');
  clone.append(choiceText(choice));
  for (const details of Array.from(choice.children).filter(
    (n) => n.getAttribute('slot') === 'details',
  ))
    clone.append(details.cloneNode(true));
  return clone;
};

class MChoiceList extends MolarisElement {
  static formAssociated = true;
  static props: Record<string, PropDef> = {
    label: 'string',
    'label-accessibility-visibility': { type: 'string', default: 'visible' },
    multiple: 'boolean',
    disabled: 'boolean',
    name: 'string',
    details: 'string',
    error: 'string',
    variant: { type: 'string', default: 'auto' },
    'enter-hint': 'string',
    'check-placement': { type: 'string', default: 'start' },
  };
  // Seed has no static events (events still dispatch; no on* props).
  static sheets = ['choice-list'];
  static template = html`<div class="list-label" hidden></div>
    <div class="rows" part="rows" hidden></div>
    <div class="list-error" hidden aria-live="polite">
      <s-icon type="alert-circle" size="small" tone="auto"></s-icon><span></span>
    </div>
    <div class="list-details" hidden></div>
    <div class="mirror" hidden></div>`;

  /** Reflected from the `variant` attribute: "auto" (default) or "list". */
  declare variant: string;

  #internals = internalsOf(this);
  #id = `m-choice-list-${++uid}`;
  #values: string[] = [];
  #rowsDirty = true;
  #mirrorDirty = true;
  #observer: MutationObserver | undefined;
  #mirror: (HTMLElement & { values?: unknown }) | null = null;
  #activeIndex = -1;

  constructor() {
    super();
    const rows = qs(this, '.rows');
    this.addEventListener('keydown', (event) => this.#onKey(event));
    rows.addEventListener('click', (event) => {
      const index = this.#rowIndex(event);
      if (index < 0) return;
      // A tap fires no pointermove, so the active row follows the pick.
      this.#setActive(index);
      this.#pickIndex(index);
    });
    rows.addEventListener('pointermove', (event) => {
      const index = this.#rowIndex(event);
      if (index >= 0) this.#setActive(index);
    });
    rows.addEventListener('pointerleave', () => {
      const focused = this.#focusedRow();
      if (focused) this.#setActive(Number(focused.dataset.index));
      else if (!this.str('enter-hint')) this.clearActive();
    });
    // A press on a row keeps focus on the field driving the list. With no such field the row takes focus, as a
    // radio does; a disabled row takes none.
    rows.addEventListener('mousedown', (event) => {
      if (this.#driver() || this.#rowIndex(event) < 0) event.preventDefault();
    });
    // The focused row is the active row, and in a single list it becomes the tab stop.
    rows.addEventListener('focusin', (event) => {
      const index = this.#rowIndex(event);
      if (index >= 0) this.#setActive(index);
      this.#syncTabStops();
    });
    rows.addEventListener('focusout', (event) => {
      const to = event.relatedTarget;
      if (to instanceof Node && rows.contains(to)) return;
      if (!this.str('enter-hint')) this.clearActive();
      this.#syncTabStops();
    });
  }

  connectedCallback(): void {
    this.#readValues();
    super.connectedCallback();
    // Options can change without changing the picks (filtering toggles `hidden`, apps re-render labels),
    // so only a `selected` change, a new selected option or a changed value updates the values.
    this.#observer ??= new MutationObserver((records) => {
      this.#rowsDirty = true;
      this.#mirrorDirty = true;
      this.#applySelection(records);
      this.requestRender();
    });
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value', 'selected', 'checked', 'disabled', 'hidden', 'slot', 'label'],
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  formResetCallback(): void {
    this.#readValues();
    this.performUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.toggleAttribute('disabled', disabled);
  }

  /** The picked values, as on s-choice-list. Children's `selected` set it again when they change. */
  get values(): string[] {
    return [...this.#values];
  }
  set values(list: unknown) {
    this.#values = Array.isArray(list) ? list.map(String) : [];
    this.requestRender();
  }

  /** The s-choice of the active row (variant="list"), or null. */
  get activeOption(): Element | null {
    return this.#choices()[this.#activeIndex] ?? null;
  }

  /**
   * Moves the active row by delta (wrapping), skipping disabled rows; returns its s-choice.
   * Pass `{ reveal: false }` for the initial enter-hint activation so the page never jumps.
   */
  move(delta: number, opts: { reveal?: boolean } = {}): Element | null {
    const choices = this.#choices();
    const enabled = choices.map((c, i) => (this.#isDisabled(c) ? -1 : i)).filter((i) => i >= 0);
    if (!enabled.length) return null;
    const at = enabled.indexOf(this.#activeIndex);
    const next =
      at < 0
        ? enabled[delta > 0 ? 0 : enabled.length - 1]
        : enabled[(at + delta + enabled.length) % enabled.length];
    if (next === undefined) return null;
    this.#setActive(next);
    if (opts.reveal !== false) {
      const row = qs(this, '.rows').children[next];
      if (row instanceof HTMLElement) revealRow(row);
    }
    return choices[next] ?? null;
  }

  /** Picks the active row; returns whether one was picked. */
  pick(): boolean {
    if (this.#activeIndex < 0) return false;
    this.#pickIndex(this.#activeIndex);
    return true;
  }

  clearActive(): void {
    this.#setActive(-1);
  }

  // ---- choices -------------------------------------------------------------------------------------------

  #choices(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(CHOICES)).filter((c) => !c.hidden);
  }

  #isDisabled(choice: Element): boolean {
    return this.flag('disabled') || choice.hasAttribute('disabled');
  }

  /** Every s-choice child, hidden ones included: hiding an option filters it, it never unpicks it. */
  #allChoices(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(CHOICES));
  }

  #readValues(): void {
    const values = this.#allChoices().filter(isPicked).map(choiceValue);
    this.#values = this.flag('multiple') ? values : values.slice(0, 1);
  }

  #setPicked(value: string, picked: boolean): void {
    const has = this.#values.includes(value);
    if (picked && !has) this.#values = this.flag('multiple') ? [...this.#values, value] : [value];
    else if (!picked && has) this.#values = this.#values.filter((v) => v !== value);
  }

  #applySelection(records: MutationRecord[]): void {
    const isChoice = (node: Node): node is HTMLElement =>
      node instanceof HTMLElement &&
      (node.localName === 's-choice' || node.localName === 'm-choice') &&
      node.parentElement === this;
    for (const record of records) {
      if (record.type === 'attributes' && isChoice(record.target)) {
        if (record.attributeName === 'value') return this.#readValues();
        if (record.attributeName === 'selected' || record.attributeName === 'checked')
          this.#setPicked(choiceValue(record.target), isPicked(record.target));
      } else if (record.type === 'childList' && record.target === this) {
        for (const node of record.addedNodes)
          if (isChoice(node) && isPicked(node)) this.#setPicked(choiceValue(node), true);
      }
    }
  }

  #emit(): void {
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #pickIndex(index: number): void {
    const choice = this.#choices()[index];
    if (!choice || this.#isDisabled(choice)) return;
    const value = choiceValue(choice);
    if (this.flag('multiple')) {
      this.#values = this.#values.includes(value)
        ? this.#values.filter((v) => v !== value)
        : [...this.#values, value];
    } else {
      this.#values = [value];
    }
    this.performUpdate();
    this.#emit();
  }

  #rowIndex(event: Event): number {
    const row = event
      .composedPath()
      .find((n): n is HTMLElement => (n as HTMLElement).classList?.contains('row'));
    if (!row || row.classList.contains('disabled')) return -1;
    return Number(row.dataset.index);
  }

  #setActive(index: number): void {
    if (index === this.#activeIndex) return;
    this.#activeIndex = index;
    const rows = qs(this, '.rows');
    for (const row of Array.from(rows.children) as HTMLElement[])
      row.classList.toggle('active', Number(row.dataset.index) === index);
    rows.setAttribute('aria-activedescendant', index >= 0 ? `${this.#id}-${index}` : '');
    this.dispatchEvent(new Event('activechange', { bubbles: true }));
  }

  /** The focused field whose `controls` names this list or the popover around it, if any. */
  #driver(): Element | null {
    let active: Element | null = document.activeElement;
    while (active?.shadowRoot?.activeElement) {
      if (active.hasAttribute('controls')) break;
      active = active.shadowRoot.activeElement;
    }
    const id = active?.getAttribute?.('controls');
    if (!id) return null;
    return this.id === id || this.closest(`#${CSS.escape(id)}`) ? active : null;
  }

  #focusedRow(): HTMLElement | null {
    const active = this.shadowRoot?.activeElement;
    return active instanceof HTMLElement && active.classList.contains('row') ? active : null;
  }

  /** Whether a field (m-search-field) names this list, or a popover around it, in `controls`. */
  #isDriven(): boolean {
    if (this.id && document.querySelector(`[controls="${CSS.escape(this.id)}"]`)) return true;
    for (let el = this.parentElement; el; el = el.parentElement) {
      if (el.id && document.querySelector(`[controls="${CSS.escape(el.id)}"]`)) return true;
    }
    return false;
  }

  /**
   * Tab stops, as the admin's radio groups and checkbox lists have them: a single list is one stop (the focused
   * row, else the picked one, else the first enabled one) and the arrow keys move inside it; a multiple list
   * stops on every row, as checkboxes do. Disabled rows take no focus. A list a field drives stays out of the tab
   * order: focus stays in the field, which moves the active row with move() and pick().
   */
  #syncTabStops(): void {
    const rows = Array.from(qs(this, '.rows').children) as HTMLElement[];
    const enabled = rows.filter((row) => !row.classList.contains('disabled'));
    const driven = this.#isDriven();
    const multiple = this.flag('multiple');
    const stop =
      this.#focusedRow() ?? enabled.find((row) => row.classList.contains('selected')) ?? enabled[0];
    for (const row of rows) {
      if (row.classList.contains('disabled')) row.removeAttribute('tabindex');
      else row.tabIndex = !driven && (multiple || row === stop) ? 0 : -1;
    }
  }

  /** variant="list" focuses its tab stop, as focusing into a radio group lands on the checked radio. */
  override focus(options?: FocusOptions): void {
    if (this.variant !== 'list') return super.focus(options);
    const rows = Array.from(qs(this, '.rows').children) as HTMLElement[];
    const row =
      rows.find((r) => r.tabIndex === 0) ?? rows.find((r) => !r.classList.contains('disabled'));
    row?.focus(options);
  }

  /** Keys on a focused row: arrows (wrapping) and Home/End move focus, Space and Enter pick, Tab leaves. */
  #onKey(event: KeyboardEvent): void {
    if (this.variant !== 'list') return;
    const focused = this.#focusedRow();
    if (!focused) return;
    const keys: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
    };
    const step = keys[event.key];
    if (step !== undefined || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      if (step === undefined) this.#activeIndex = -1;
      this.move(step ?? (event.key === 'Home' ? 1 : -1));
      const row = qs(this, '.rows').children[this.#activeIndex];
      if (row instanceof HTMLElement) row.focus({ preventScroll: true });
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.#pickIndex(Number(focused.dataset.index));
    }
  }

  // ---- rendering -----------------------------------------------------------------------------------------

  /** variant="auto": Polaris' own s-choice-list, fed clones of the choices. */
  #renderMirror(): void {
    if (!this.#mirror) {
      const mirror = document.createElement('s-choice-list') as HTMLElement & { values?: unknown };
      mirror.addEventListener('change', (event) => {
        event.stopPropagation();
        this.#values = [...((mirror.values as Iterable<unknown> | undefined) ?? [])].map(String);
        this.#syncForm();
        this.#emit();
      });
      mirror.addEventListener('input', (event) => event.stopPropagation());
      this.#mirror = mirror;
    }
    const mirror = this.#mirror;
    // Polaris reads its attributes by the property name: labelAccessibilityVisibility, not kebab case.
    for (const [name, polaris] of [
      ['label', 'label'],
      ['label-accessibility-visibility', 'labelAccessibilityVisibility'],
      ['name', 'name'],
      ['details', 'details'],
      ['error', 'error'],
    ] as const) {
      const value = this.str(name);
      if (value) mirror.setAttribute(polaris, value);
      else mirror.removeAttribute(polaris);
    }
    mirror.toggleAttribute('multiple', this.flag('multiple'));
    mirror.toggleAttribute('disabled', this.flag('disabled'));
    if (this.#mirrorDirty) mirror.replaceChildren(...this.#choices().map(asPolarisChoice));
    for (const clone of Array.from(mirror.children))
      clone.toggleAttribute('selected', this.#values.includes(choiceValue(clone)));
    if ('values' in mirror) mirror.values = [...this.#values];
    this.#mirrorDirty = false;
    // Connected only once its label, name and choices are set: s-choice-list renders on connect and warns
    // "ChoiceList should have a name / a label" when they come after.
    if (!mirror.parentNode) qs(this, '.mirror').append(mirror);
  }

  #renderRows(): void {
    const rows = qs(this, '.rows');
    const choices = this.#choices();
    const multiple = this.flag('multiple');
    const hint = this.str('enter-hint');
    if (this.#rowsDirty) {
      rows.replaceChildren(
        ...choices.map((choice, index) => {
          const row = document.createElement('div');
          row.className = 'row';
          row.id = `${this.#id}-${index}`;
          row.dataset.index = String(index);
          row.setAttribute('role', 'option');
          row.setAttribute('part', 'row');
          row.innerHTML = `<span class="lead"></span><span class="text"><span class="label"></span><span class="details"></span></span><span class="hint">${RETURN_ICON}<span class="hint-text"></span></span>`;
          row.querySelector('.label')!.textContent = choiceText(choice);
          const accessibilityLabel =
            (choice as HTMLElement & { accessibilityLabel?: string }).accessibilityLabel ||
            choice.getAttribute('accessibility-label');
          if (accessibilityLabel) row.setAttribute('aria-label', accessibilityLabel);
          const details = choiceDetails(choice);
          const detailsEl = row.querySelector<HTMLElement>('.details')!;
          detailsEl.textContent = details;
          detailsEl.hidden = !details;
          row.classList.toggle('has-details', Boolean(details));
          return row;
        }),
      );
      if (this.#activeIndex >= choices.length) this.#activeIndex = -1;
      this.#rowsDirty = false;
    }
    const anySelected = choices.some((c) => this.#values.includes(choiceValue(c)));
    (Array.from(rows.children) as HTMLElement[]).forEach((row, index) => {
      const choice = choices[index];
      if (!choice) return;
      const selected = this.#values.includes(choiceValue(choice));
      const disabled = this.#isDisabled(choice);
      row.classList.toggle('selected', selected);
      row.classList.toggle('disabled', disabled);
      row.classList.toggle('multiple', multiple);
      row.classList.toggle('active', index === this.#activeIndex);
      row.classList.toggle('group-start', index > 0 && startsGroup(choice));
      row.setAttribute('aria-selected', String(selected));
      row.setAttribute('aria-disabled', String(disabled));
      const lead = row.querySelector<HTMLElement>('.lead')!;
      const kind = multiple ? 'box' : 'check';
      if (lead.dataset.kind !== kind) {
        lead.dataset.kind = kind;
        lead.innerHTML = multiple
          ? '<span class="box"><s-icon type="check" size="small"></s-icon></span>'
          : '<span class="check"><s-icon type="check"></s-icon></span>';
      }
      // A single list reserves the check column only once something is picked (as the admin does). Molaris:
      // check-placement="end" puts the check after the text, its column always kept so nothing shifts, and "none"
      // leaves it out, the picked row showing by its fill and weight.
      const placement = multiple ? 'start' : this.str('check-placement');
      row.classList.toggle('check-end', placement === 'end');
      lead.hidden = !multiple && (placement === 'none' || (placement !== 'end' && !anySelected));
      const hintEl = row.querySelector<HTMLElement>('.hint')!;
      hintEl.classList.toggle('on', Boolean(hint));
      hintEl.querySelector('.hint-text')!.textContent = hint;
    });
    rows.setAttribute('role', 'listbox');
    rows.setAttribute('aria-multiselectable', String(multiple));
    rows.setAttribute('aria-label', this.str('label'));
    // With a key hint the first row starts active, so Enter picks it (no page scroll on connect).
    if (hint && this.#activeIndex < 0) this.move(1, { reveal: false });
    this.#syncTabStops();
  }

  #syncForm(): void {
    const internals = this.#internals;
    if (!internals?.setFormValue) return;
    const name = this.str('name');
    if (!name || !this.#values.length || this.flag('disabled')) {
      internals.setFormValue(null);
      return;
    }
    const data = new FormData();
    for (const value of this.#values) data.append(name, value);
    internals.setFormValue(data);
  }

  /** variant="list": the details under the rows, or the error in their place, as s-choice-list shows them. */
  #renderMessages(): void {
    const details = qs(this, '.list-details');
    const error = qs(this, '.list-error');
    details.id = `${this.#id}-details`;
    error.id = `${this.#id}-error`;
    details.textContent = this.str('details');
    qs(this, '.list-error span').textContent = this.str('error');
    error.hidden = !this.str('error');
    details.hidden = !this.str('details') || !error.hidden;
    const rows = qs(this, '.rows');
    const describedBy = [!error.hidden && error.id, !details.hidden && details.id]
      .filter(Boolean)
      .join(' ');
    if (describedBy) rows.setAttribute('aria-describedby', describedBy);
    else rows.removeAttribute('aria-describedby');
    rows.setAttribute('aria-invalid', String(!error.hidden));
  }

  render(): void {
    const list = this.variant === 'list';
    qs(this, '.list-details').hidden = true;
    qs(this, '.list-error').hidden = true;
    qs(this, '.rows').hidden = !list;
    qs(this, '.mirror').hidden = list;
    const label = qs(this, '.list-label');
    label.textContent = this.str('label');
    label.hidden =
      !list || !this.str('label') || this.str('label-accessibility-visibility') === 'exclusive';
    if (list) {
      this.#renderRows();
      this.#renderMessages();
    } else {
      this.#renderMirror();
    }
    this.#syncForm();
  }
}

export { MChoiceList };

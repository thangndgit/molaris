// molaris-select-trigger: <m-select-trigger>, a field that looks like m-select but opens a surface you build
// (s-modal, m-popover, s-popover) instead of the native list. Molaris only.
//
//   <m-select-trigger label="Appearance" value="grid" display-value="Grid" commandfor="appearance-modal"
//                     popup="dialog"></m-select-trigger>
//   <s-modal id="appearance-modal" heading="Appearance">…</s-modal>
//
//   <m-select-trigger label="Color" value="blue" display-value="Blue" commandfor="color-popover" popup="listbox">
//     <span slot="face" class="swatch" style="background:#2c6ecb"></span>
//   </m-select-trigger>
//
// Looks: m-select's box, label, value or placeholder, chevron, details, error, icon, tone, indicator and loading.
// It holds no options: the surface it opens has them. The text is display-value, else the value, else the
// placeholder. The `face` slot is a small visual before that text, such as a color swatch or a thumbnail.
// For a trigger that is only a swatch or an icon with no field around it, use s-button or s-clickable with
// commandfor: that is a button, not a field.
// Opening: a click, Enter, Space, ArrowDown, ArrowUp or Alt+ArrowDown sends `command` (default "--toggle") to
// the element `commandfor` names, as s-button and m-clickable-chip do. Without commandfor it only fires "click",
// so an app can open anything itself. Focus returns here when the surface closes (s-modal and m-popover do it).
// State: `expanded` reflects while the surface is open: set from the surface's show/hide events, from m-popover
// hanging from the trigger, or by the app for surfaces it opens itself. aria-expanded follows it.
// Value: display only. Setting value never fires events; call commit(value, displayValue?) when the user
// confirms a choice in the surface, which fires "input" and "change" like a select. Form-associated.
// Suggestions: `suggested` / suggest(value, displayValue?) add accept and dismiss before the chevron.
// Lists: with popup="listbox", a single-pick m-choice-list or s-choice-list inside the surface needs no glue.
// A pick commits its value and the choice's text and closes the surface; each open marks the current value.
// In m-field: in a field's slot="foot" the trigger draws flat and as tall as the field's box, its label kept for
// assistive tech only (a border style menu next to a width input).
import { defineSheet, p } from '../../internal/core.js';
import { MolarisElement, internalsOf } from '../../internal/element.js';
import { FIELD_COLOR_PROPS, FieldController, renderLabel } from '../../internal/field.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { CommandEventClass, findCommandTarget } from '../../internal/command.js';
import { ANCHOR, EXPANDED } from '../../internal/symbols.js';
import type { AnchorTarget } from '../../internal/symbols.js';
import { css, html } from '../../internal/literals.js';

type ChoiceListEl = HTMLElement & { values?: string[]; multiple?: boolean };
const LISTS = 'm-choice-list, s-choice-list';

/** A choice's text without its details slot. */
function choiceText(choice: Element): string {
  let text = '';
  for (const node of choice.childNodes) {
    if (node instanceof Element && node.hasAttribute('slot')) continue;
    text += node.textContent ?? '';
  }
  return text.replace(/\s+/g, ' ').trim();
}

const POPUPS: ReadonlySet<string> = new Set(['dialog', 'listbox', 'menu', 'grid', 'tree']);
const OPEN_KEYS: ReadonlySet<string> = new Set(['ArrowDown', 'ArrowUp']);

// Only what m-select's sheet doesn't cover: the button overlay (m-select's is a native <select>).
const TRIGGER_CSS = css`
  .trigger {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: inherit;
    background: none;
    opacity: 0;
    cursor: pointer;
    font: inherit;
  }
  .trigger:disabled {
    cursor: default;
  }
  .trigger:focus {
    outline: 0;
  }
  /* The face slot and the one-line row come from m-select's sheet. */
  /* text-align (Molaris): "center" centers the text between the box's own edges, as if the face, the icon and the
     arrow weren't there; the element pads the value on one side to make up for them. */
  .align-center .value {
    text-align: center;
  }
  .align-end .value {
    text-align: end;
  }
`;
const EMBEDDED_CSS = css`
  .field.embedded {
    align-self: stretch;
    block-size: 100%;
  }
  .field.embedded label.outside {
    position: absolute !important;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
  .field.embedded label.inside {
    display: none !important;
  }
  .field.embedded .select {
    block-size: 100%;
    min-block-size: 0 !important;
    padding-inline: ${p('space-300', '.75rem')} ${p('space-200', '.5rem')};
    border-radius: 0 !important;
    background-color: transparent !important;
    box-shadow: none !important;
    outline: 0 !important;
  }
  @media (hover: hover) {
    .field.embedded .select:not(.disabled):hover {
      background-color: ${p('color-bg-fill-transparent-hover', 'rgba(0,0,0,.05)')} !important;
    }
  }
  .field.embedded .select:has(.trigger:focus-visible) {
    outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')} !important;
    outline-offset: calc(-1 * ${p('border-width-050', '.125rem')}) !important;
  }
`;
defineSheet(
  'select-trigger',
  () => css`
    ${TRIGGER_CSS}${EMBEDDED_CSS}
  `,
);

class MSelectTrigger extends MolarisElement {
  /** @fires input - after commit(), when the app confirms a value */
  /** @fires change - after commit(), when the app confirms a value */
  /** @fires suggestionaccept - the user kept a suggested value (detail.edited: by committing another) */
  /** @fires suggestiondismiss - the user turned a suggested value down; cancelable */
  static events = ['input', 'change', 'focus', 'blur', 'suggestionaccept', 'suggestiondismiss'];
  static formAssociated = true;
  static delegatesFocus = true;
  static props: Record<string, PropDef> = {
    label: 'string',
    'label-accessibility-visibility': 'string',
    name: 'string',
    value: 'string',
    'display-value': 'string',
    placeholder: 'string',
    disabled: 'boolean',
    required: 'boolean',
    details: 'string',
    error: 'string',
    icon: 'string',
    tone: 'string',
    indicator: 'boolean',
    'indicator-label': 'string',
    loading: 'boolean',
    'command-for': 'string',
    command: { type: 'string', default: '--toggle' },
    popup: { type: 'string', default: 'dialog' },
    expanded: 'boolean',
    suggested: 'boolean',
    'text-align': { type: 'string', default: 'start' },
  };
  static colorProps = FIELD_COLOR_PROPS;
  static inheritsTone = true;
  static sheets = ['tones', 'field', 'select', 'select-trigger', 'suggestion'];
  #centerObserver: ResizeObserver | null = null;

  /** text-align="center": pads the value on one side so its text centers on the whole box. */
  #centerText(on: boolean): void {
    const valueEl = qs(this, '.value');
    if (!on) {
      this.#centerObserver?.disconnect();
      this.#centerObserver = null;
      valueEl.style.paddingLeft = valueEl.style.paddingRight = '';
      return;
    }
    if (!this.#centerObserver && typeof ResizeObserver !== 'undefined') {
      this.#centerObserver = new ResizeObserver(() => this.#measureCenter());
      // Border boxes: the padding this sets doesn't change them, so it can't loop.
      this.#centerObserver.observe(qs(this, '.select'), { box: 'border-box' });
      this.#centerObserver.observe(valueEl, { box: 'border-box' });
    }
    this.#measureCenter();
  }

  #measureCenter(): void {
    const valueEl = qs(this, '.value');
    const v = valueEl.getBoundingClientRect();
    const b = qs(this, '.select').getBoundingClientRect();
    if (!v.width || !b.width) return;
    // How far the value's box sits right of the box's center; pad the other side twice that.
    const offset = (v.left + v.right) / 2 - (b.left + b.right) / 2;
    const pad = Math.min(Math.abs(offset) * 2, v.width / 2);
    valueEl.style.paddingRight = offset > 0 ? `${pad}px` : '';
    valueEl.style.paddingLeft = offset < 0 ? `${pad}px` : '';
  }

  static template = html` <div class="field">
    <label class="outside" id="label" part="label"></label>
    <div class="select m-box" part="field">
      <div class="inner">
        <label class="inside" aria-hidden="true"></label>
        <div class="row">
          <span class="face" part="face" hidden><slot name="face"></slot></span>
          <span class="prefix" hidden></span>
          <span class="value" id="value" part="value"></span>
        </div>
      </div>
      <span class="m-suggestion" hidden></span>
      <span class="select-arrow"><s-icon type="select" aria-hidden="true"></s-icon></span>
      <button
        class="trigger"
        id="trigger"
        type="button"
        aria-labelledby="label value"
        aria-describedby="details"
      ></button>
      <span class="m-badge" part="indicator" role="img" hidden></span>
    </div>
    <div class="field-details" id="details" part="details" hidden></div>
  </div>`;

  declare value: string;
  declare expanded: boolean;

  #internals = internalsOf(this);
  #watched: Element | null = null;
  #watch: AbortController | null = null;

  readonly #field: FieldController;

  constructor() {
    super();
    this.#field = new FieldController(this);
    const button = this.#button();
    button.addEventListener('click', () => this.#open());
    button.addEventListener('keydown', (event) => {
      if (!OPEN_KEYS.has(event.key) || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      // Not expanded yet: open, as a select does. Already open: the surface owns the arrows.
      if (!this.expanded) button.click();
    });
    // The label has no for= (it names a button, not a form control); a click on it still focuses the trigger.
    qs(this, 'label.outside').addEventListener('click', () => button.focus());
    qs<HTMLSlotElement>(this, 'slot[name="face"]').addEventListener('slotchange', () =>
      this.requestRender(),
    );
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#unwatch();
  }

  formResetCallback(): void {
    this.performUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.toggleAttribute('disabled', disabled);
  }

  get form(): HTMLFormElement | null {
    return this.#internals?.form ?? null;
  }

  focus(options?: FocusOptions): void {
    this.#button().focus(options);
  }

  blur(): void {
    this.#button().blur();
  }

  /** Sets the value (and its text) the user confirmed in the surface, then fires input and change. */
  commit(value: unknown, displayValue?: string): void {
    this.value = value == null ? '' : String(value);
    if (displayValue !== undefined) this.setAttribute('display-value', displayValue);
    this.performUpdate();
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
    // Committing a value makes a suggested one the user's own.
    if (this.flag('suggested')) this.#field.suggestion.accept(true);
  }

  /** Shows a suggested value and its text with accept and dismiss; a dismiss puts back the current ones. */
  suggest(value: unknown, displayValue?: string): void {
    this.#field.suggestion.suggest(value, displayValue);
  }

  /** The box m-popover lines up with, not the label above it. */
  get [ANCHOR](): AnchorTarget {
    return qs(this, '.select');
  }

  /** m-popover calls this while it hangs from the trigger. */
  [EXPANDED](open: boolean): void {
    this.expanded = Boolean(open);
  }

  #button(): HTMLButtonElement {
    return qs<HTMLButtonElement>(this, '#trigger');
  }

  #open(): void {
    if (this.flag('disabled') || this.flag('loading')) return;
    const id = this.str('command-for');
    if (!id) return; // the click itself reaches the app
    const target = findCommandTarget(this, id);
    if (!target) return;
    this.#watchTarget(target);
    target.dispatchEvent(
      new CommandEventClass('command', {
        source: this,
        command: this.str('command') || '--toggle',
      }),
    );
  }

  // s-modal, s-popover and m-popover fire show and hide; follow them so expanded is right whatever closed it.
  #watchTarget(target: Element): void {
    if (this.#watched === target) return;
    this.#unwatch();
    this.#watched = target;
    this.#watch = new AbortController();
    const { signal } = this.#watch;
    target.addEventListener(
      'show',
      () => {
        this.expanded = true;
        this.#markList(target);
      },
      { signal },
    );
    // Capture: the list's change reaches the surface whether or not it bubbles.
    target.addEventListener('change', (event) => this.#listChange(target, event), {
      signal,
      capture: true,
    });
    target.addEventListener('hide', () => (this.expanded = false), { signal });
    target.addEventListener('afterhide', () => (this.expanded = false), { signal });
  }

  /** The single-pick list a popup="listbox" surface holds, if any. */
  #list(target: Element, from?: EventTarget | null): ChoiceListEl | null {
    if (this.str('popup') !== 'listbox') return null;
    const list = (from ?? target.querySelector(LISTS)) as ChoiceListEl | null;
    if (!(list instanceof Element) || !list.matches(LISTS) || !target.contains(list)) return null;
    if (list.hasAttribute('multiple') || list.multiple) return null;
    return list;
  }

  // Opening marks the current value, so the list shows what the field shows.
  #markList(target: Element): void {
    const list = this.#list(target);
    if (!list) return;
    const value = this.str('value');
    list.values = value ? [value] : [];
  }

  // A pick in the list commits it and closes the surface, as a select's list does.
  #listChange(target: Element, event: Event): void {
    const list = this.#list(target, event.target);
    if (!list) return;
    const value = list.values?.[0];
    if (value == null) return;
    const choice = [...list.querySelectorAll('s-choice, m-choice')].find(
      (c) => c.getAttribute('value') === value,
    );
    this.commit(value, choice ? choiceText(choice) : undefined);
    target.dispatchEvent(new CommandEventClass('command', { source: this, command: '--hide' }));
  }

  #unwatch(): void {
    this.#watch?.abort();
    this.#watch = null;
    this.#watched = null;
  }

  /** The field's text: display-value, else the value, else the placeholder. */
  #text(): { text: string; placeholder: boolean } {
    const text = this.str('display-value') || this.str('value');
    return text
      ? { text, placeholder: false }
      : { text: this.str('placeholder'), placeholder: true };
  }

  render(): void {
    // In the foot slot of an m-field (or any *-field host): flat, full height, label for assistive tech only.
    const embedded = this.slot === 'foot' && /-field$/.test(this.parentElement?.localName ?? '');
    qs(this, '.field').classList.toggle('embedded', embedded);
    const label = this.str('label');
    const hiddenLabel = this.str('label-accessibility-visibility') === 'exclusive';
    const disabled = this.flag('disabled');
    const loading = this.flag('loading');
    const error = this.str('error');
    const icon = this.str('icon');
    this.applyColorProps();

    for (const el of [qs(this, 'label.outside'), qs(this, 'label.inside')]) {
      renderLabel(el, label, this.flag('required'));
      el.hidden = !label;
      el.classList.toggle('sr', hiddenLabel);
      el.classList.toggle('label-disabled', disabled);
    }

    const box = qs(this, '.select');
    box.classList.toggle('disabled', disabled);
    box.classList.toggle('error', Boolean(error));
    box.classList.toggle('label-hidden', hiddenLabel);
    box.classList.toggle('has-icon', Boolean(icon));

    const prefix = qs(this, '.prefix');
    prefix.hidden = !icon;
    prefix.innerHTML = icon
      ? `<span class="prefix-icon"><s-icon type="${icon.replace(/"/g, '')}" aria-hidden="true"></s-icon></span>`
      : '';

    const slotted = qs<HTMLSlotElement>(this, 'slot[name="face"]').assignedNodes({ flatten: true });
    const hasFace = slotted.some(
      (n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '',
    );
    const { text, placeholder } = this.#text();
    qs(this, '.face').hidden = !hasFace;
    const valueEl = qs(this, '.value');
    valueEl.textContent = text;
    valueEl.classList.toggle('placeholder', placeholder);
    const align = this.str('text-align');
    box.classList.toggle('align-center', align === 'center');
    box.classList.toggle('align-end', align === 'end');
    this.#centerText(align === 'center');

    const button = this.#button();
    button.disabled = disabled;
    const popup = this.str('popup');
    button.setAttribute('aria-haspopup', POPUPS.has(popup) ? popup : 'dialog');
    button.setAttribute('aria-expanded', String(this.flag('expanded')));
    button.setAttribute('aria-required', String(this.flag('required')));
    button.setAttribute('aria-invalid', String(Boolean(error)));
    button.toggleAttribute('aria-busy', loading);
    // Named by the label and the value text; the face is decoration next to that text.
    button.setAttribute('aria-labelledby', label ? 'label value' : 'value');
    // Where the engine supports it, point aria-controls at the surface across the shadow boundary.
    const target = findCommandTarget(this, this.str('command-for'));
    if ('ariaControlsElements' in button) {
      (button as unknown as { ariaControlsElements: Element[] | null }).ariaControlsElements =
        target ? [target] : null;
    }
    if (target) this.#watchTarget(target);

    this.#internals?.setFormValue(this.str('value'));
  }
}

export { MSelectTrigger };

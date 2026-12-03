// molaris-select-trigger: <m-select-trigger>, a field that looks like m-select but opens a surface you build
// (s-modal, m-popover, s-popover) instead of the native list. Molaris only.
//
//   <m-select-trigger label="Appearance" value="grid" display-value="Grid" commandfor="appearance-modal"
//                     popup="dialog"></m-select-trigger>
//   <s-modal id="appearance-modal" heading="Appearance">…</s-modal>
//
//   <m-select-trigger label="Swatch" appearance="bare" commandfor="swatch-popover" popup="dialog">
//     <span slot="face" class="swatch" style="background:#8051ff"></span>
//   </m-select-trigger>
//
// Looks: m-select's box, label, value or placeholder, chevron, details, error, icon, tone, indicator and loading.
// appearance="bare" drops the select chrome and keeps only a focusable button around the face slot.
// Face: the `face` slot, else display-value, else the text of the <s-option> child whose value matches, else the
// value itself, else the placeholder.
// Opening: a click, Enter, Space, ArrowDown, ArrowUp or Alt+ArrowDown sends `command` (default "--toggle") to
// the element `commandfor` names, as s-button and m-clickable-chip do. Without commandfor it only fires "click",
// so an app can open anything itself. Focus returns here when the surface closes (s-modal and m-popover do it).
// State: `expanded` reflects while the surface is open: set from the surface's show/hide events, from m-popover
// hanging from the trigger, or by the app for surfaces it opens itself. aria-expanded follows it.
// Value: display only. Setting value never fires events; call commit(value, displayValue?) when the user
// confirms a choice in the surface, which fires "input" and "change" like a select. Form-associated.
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement, internalsOf } from '../../internal/element.js';
import { FIELD_COLOR_PROPS, FieldController, renderLabel } from '../../internal/field.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { CommandEventClass, findCommandTarget } from '../../internal/command.js';
import { ANCHOR, EXPANDED } from '../../internal/symbols.js';
import type { AnchorTarget } from '../../internal/symbols.js';
import { css, html } from '../../internal/literals.js';

const POPUPS: ReadonlySet<string> = new Set(['dialog', 'listbox', 'menu', 'grid', 'tree']);
const OPEN_KEYS: ReadonlySet<string> = new Set(['ArrowDown', 'ArrowUp']);

// Only what m-select's sheet doesn't cover: the button overlay (m-select's is a native <select>), the face slot
// and the bare appearance.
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
  .face {
    display: flex;
    align-items: center;
    gap: ${p('space-150', '.375rem')};
    min-inline-size: 0;
  }
  .face[hidden] {
    display: none;
  }
  ::slotted([slot='face']) {
    min-inline-size: 0;
  }

  /* bare: no select chrome, just the face in a button-sized focus ring */
  :host([appearance='bare']) {
    display: inline-block;
  }
  .select.bare {
    display: inline-grid;
    grid-template-columns: auto;
    min-block-size: 0;
    padding: 0;
    background: none;
    box-shadow: none;
    border-radius: ${p('border-radius-control', '.5rem')};
  }
  @media ${DESKTOP_QUERY} {
    .select.bare {
      padding: 0;
      min-block-size: 0;
      box-shadow: none;
    }
  }
  .select.bare:hover:not(.disabled, .loading) {
    background: none;
    box-shadow: none;
  }
  .select.bare:focus-within {
    background: none;
    box-shadow: none;
    outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
    outline-offset: ${p('border-width-025', '.0625rem')};
  }
  .select.bare.error {
    background: none;
    box-shadow: none;
  }
  .select.bare .select-arrow,
  .select.bare label.inside {
    display: none;
  }
  .select.bare.disabled {
    opacity: 0.5;
  }
`;
defineSheet('select-trigger', () => TRIGGER_CSS);

const optionValue = (el: Element): string =>
  el.getAttribute('value') ?? (el.textContent ?? '').trim();

class MSelectTrigger extends MolarisElement {
  /** @fires input - after commit(), when the app confirms a value */
  /** @fires change - after commit(), when the app confirms a value */
  static events = ['input', 'change', 'focus', 'blur'];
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
    appearance: { type: 'string', default: 'select' },
    expanded: 'boolean',
  };
  static colorProps = FIELD_COLOR_PROPS;
  static inheritsTone = true;
  static sheets = ['tones', 'field', 'select', 'select-trigger'];
  static template = html` <div class="field">
    <label class="outside" id="label" part="label"></label>
    <div class="select m-box" part="field">
      <div class="inner">
        <label class="inside" aria-hidden="true"></label>
        <div class="row">
          <span class="prefix" hidden></span>
          <span class="face" part="face" hidden><slot name="face"></slot></span>
          <span class="value" id="value" part="value"></span>
        </div>
      </div>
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
  #observer: MutationObserver | undefined;
  #watched: Element | null = null;
  #watch: AbortController | null = null;

  constructor() {
    super();
    new FieldController(this);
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

  connectedCallback(): void {
    super.connectedCallback();
    // <s-option> children map a value to its text, as in m-select.
    this.#observer = new MutationObserver(() => this.requestRender());
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value'],
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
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
    target.addEventListener('show', () => (this.expanded = true), { signal });
    target.addEventListener('hide', () => (this.expanded = false), { signal });
    target.addEventListener('afterhide', () => (this.expanded = false), { signal });
  }

  #unwatch(): void {
    this.#watch?.abort();
    this.#watch = null;
    this.#watched = null;
  }

  /** The text the face shows when no face is slotted. */
  #text(): { text: string; placeholder: boolean } {
    const value = this.str('value');
    const display = this.str('display-value');
    if (display) return { text: display, placeholder: false };
    if (value) {
      const option = Array.from(this.querySelectorAll('s-option, option')).find(
        (o) => optionValue(o) === value,
      );
      return { text: option ? (option.textContent ?? '').trim() : value, placeholder: false };
    }
    return { text: this.str('placeholder'), placeholder: true };
  }

  render(): void {
    const label = this.str('label');
    const bare = this.str('appearance') === 'bare';
    const hiddenLabel = bare || this.str('label-accessibility-visibility') === 'exclusive';
    const disabled = this.flag('disabled');
    const loading = this.flag('loading');
    const error = this.str('error');
    const icon = bare ? '' : this.str('icon');
    this.applyColorProps();

    for (const el of [qs(this, 'label.outside'), qs(this, 'label.inside')]) {
      renderLabel(el, label, this.flag('required'));
      el.hidden = !label;
      el.classList.toggle('sr', hiddenLabel);
      el.classList.toggle('label-disabled', disabled);
    }

    const box = qs(this, '.select');
    box.classList.toggle('bare', bare);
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
    valueEl.hidden = hasFace;
    valueEl.textContent = text;
    valueEl.classList.toggle('placeholder', placeholder);

    const button = this.#button();
    button.disabled = disabled;
    const popup = this.str('popup');
    button.setAttribute('aria-haspopup', POPUPS.has(popup) ? popup : 'dialog');
    button.setAttribute('aria-expanded', String(this.flag('expanded')));
    button.setAttribute('aria-required', String(this.flag('required')));
    button.setAttribute('aria-invalid', String(Boolean(error)));
    button.toggleAttribute('aria-busy', loading);
    // Named by the label and the value text. A custom face has no text, so the label alone names it then
    // (pass a label for bare faces, hidden or not).
    if (label) {
      button.setAttribute('aria-labelledby', hasFace ? 'label' : 'label value');
      button.removeAttribute('aria-label');
    } else if (hasFace) {
      button.removeAttribute('aria-labelledby');
      button.setAttribute('aria-label', this.str('indicator-label') || this.str('placeholder'));
    } else {
      button.setAttribute('aria-labelledby', 'value');
      button.removeAttribute('aria-label');
    }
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

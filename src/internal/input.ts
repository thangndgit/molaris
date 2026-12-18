// molaris-input: MolarisInputField, the shared core of every text-like Molaris field (m-text-field, m-text-area,
// m-email-field, m-url-field, m-password-field, m-search-field, m-number-field, m-money-field), the way
// Polaris builds all of its text-like fields on one field core.
//
// The core renders: label (outside on desktop, inside and floating on touch screens), prefix (icon + text),
// slot "face" (a small visual before the prefix), the control (<input> or <textarea>), suffix, trailing controls, accessory slot, counter, details/error, and
// through FieldController the tone highlight, corner badge, loading freeze and suggestion actions
// (`suggested`, suggest(): accept and dismiss buttons before the trailing controls; see molaris-suggestion).
//
// Subclasses describe only what differs:
//   static control           'input' (default) | 'textarea'
//   static inputType         type of the <input> ('text', 'email', 'search', 'number'…)
//   static floatingLabel     false keeps the touch-screen label at rest (multiline)
//   static counter           'end' | 'bottom' | 'none' (default)
//   static defaultAutocomplete  autocomplete when the attribute is not set
//   static props             { ...MolarisInputField.props, …their own attributes }
//   prefixContent()          { icon, text } before the value (default: icon + prefix attributes)
//   prefixNode()             an element placed first in the prefix (m-color-field's swatch); null for none
//   suffixContent()          text after the value (default: suffix attribute)
//   configureControl(el)     type-specific attributes on the control (min, max, step, rows, inputMode…)
//   renderTrailing(el)       build / update controls after the value (reveal, clear, steppers); el persists
//   acceptsInput(data)       false blocks typed or pasted text (beforeinput)
//   displayValue(value)      the text the control shows for a value (default: the value; m-date-field formats it)
//   commitValue(v, options)  set the value as if typed and dispatch 'input' (and 'change')
import { DESKTOP_QUERY, p, defineSheet, scrollbarCss } from './core.js';
import type { PropDef } from './props.js';
import { MolarisElement, internalsOf } from './element.js';
import { qs } from './dom.js';
import { FIELD_COLOR_PROPS, FieldController, renderLabel } from './field.js';
import { suggestionShown } from './suggestion.js';
import { ANCHOR } from './symbols.js';
import { css, html } from './literals.js';
import type { AnchorTarget } from './symbols.js';

const INPUT_FIELD_CSS = css`
  .input-field {
    display: flex;
    flex-direction: column;
    gap: ${p('space-150', '.375rem')};
    position: relative;
    inline-size: 100%;
    color: ${p('color-text', '#303030')};
  }
  .box {
    position: relative;
  }
  .input-wrapper {
    --s-icon-color§: ${p('color-icon-secondary', '#8a8a8a')};
    --bw: ${p('border-width-025', '.0625rem')};
    position: relative;
    display: flex;
    gap: ${p('space-200', '.5rem')};
    align-items: center;
    background-color: ${p('color-input-bg-surface', '#fdfdfd')};
    box-shadow: ${p('shadow-input', `inset 0 0 0 var(--bw) ${p('color-input-border', '#8a8a8a')}`)};
    border-radius: ${p('border-radius-control', '.5rem')};
    corner-shape: ${p('border-radius-corner-shape', 'normal')};
    padding-inline: ${p('space-300', '.75rem')};
    min-block-size: calc(${p('height-1600', '4rem')} - ${p('height-050', '.125rem')});
    white-space: nowrap;
    overflow: hidden;
    cursor: text;
  }
  .input-wrapper.no-label {
    min-block-size: calc(${p('height-1000', '2.5rem')} + ${p('height-100', '.25rem')});
  }
  .input-wrapper.read-only {
    background-color: ${p('color-bg-surface-disabled', 'rgba(0,0,0,.05)')};
    box-shadow: none;
    color: ${p('color-text-secondary', '#616161')};
  }
  .input-wrapper.disabled {
    --s-icon-color§: ${p('color-icon-disabled', '#ccc')};
    color: ${p('color-text-disabled', '#b5b5b5')};
    background-color: ${p('color-input-bg-surface', '#fdfdfd')};
    box-shadow: ${p('shadow-input-disabled', 'none')};
    cursor: default;
  }
  .input-wrapper.error {
    box-shadow: ${p('shadow-input-critical', `inset 0 0 0 ${p('border-width-050', '.125rem')} ${p('color-border-critical-secondary', '#8e0b21')}`)};
  }
  @media ${DESKTOP_QUERY} {
    .input-wrapper {
      --bw: ${p('border-width-0165', '.04125rem')};
      font-size: ${p('font-size-body-medium', '.8125rem')};
      line-height: ${p('font-line-height-body-medium', '1.25rem')};
      min-block-size: ${p('height-field-min-block-size', p('height-800', '2rem'))};
    }
    .input-wrapper.no-label {
      min-block-size: ${p('height-field-min-block-size', p('height-800', '2rem'))};
    }
    .input-wrapper.error {
      background-color: ${p('color-input-bg-surface-error', '#fee8eb')};
      box-shadow: ${p('shadow-input-critical', `inset 0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border-critical-secondary', '#8e0b21')}`)};
    }
    /* Polaris keeps the focus look while a focused field is hovered: hover never applies to it. */
    .input-wrapper:hover:not(
        .disabled,
        .error,
        .read-only,
        .loading,
        :has(input:focus, textarea:focus)
      ) {
      --s-icon-color§: ${p('color-icon-secondary-hover', '#616161')};
      background-color: ${p('color-input-bg-surface-hover', '#fafafa')};
      box-shadow: ${p('shadow-input', `inset 0 0 0 var(--bw) ${p('color-input-border-hover', '#616161')}`)};
    }
  }
  /* Focus follows Polaris: the field looks focused while its own input has focus, not while a button
     inside it (accept, dismiss, reveal, clear, steppers) does. */
  .input-wrapper:has(input:focus, textarea:focus) {
    --s-icon-color§: ${p('color-icon-secondary-active', '#4a4a4a')};
    background-color: ${p('color-input-bg-surface-active', '#f7f7f7')};
    box-shadow: ${p('shadow-input-focus', `inset 0 0 0 ${p('border-width-050', '.125rem')} ${p('color-border-focus', '#005bd3')}`)};
    outline: 0;
  }
  .input-wrapper.read-only:has(input:focus, textarea:focus) {
    background-color: ${p('color-bg-surface-disabled', 'rgba(0,0,0,.05)')};
    box-shadow: none;
  }
  @media ${DESKTOP_QUERY} {
    .input-wrapper:has(input:focus, textarea:focus) {
      --bw: ${p('border-width-025', '.0625rem')};
      box-shadow: ${p('shadow-input-focus', `inset 0 0 0 var(--bw) ${p('color-input-border-active', '#1a1a1a')}`)};
      outline: ${p('border-width-outline-input-focus', `${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')}`)};
      outline-offset: ${p('border-width-025', '.0625rem')};
    }
    .input-wrapper.error:has(input:focus, textarea:focus) {
      background-color: ${p('color-input-bg-surface-error', '#fee8eb')};
      box-shadow: ${p('shadow-input-critical-focus', p('shadow-input-critical', `inset 0 0 0 var(--bw) ${p('color-border-critical-secondary', '#8e0b21')}`))};
    }
  }
  .input-wrapper.error:hover:not(
      .disabled,
      .read-only,
      .loading,
      :has(input:focus, textarea:focus)
    ) {
    background-color: ${p('color-input-bg-surface-hover', '#fafafa')};
  }
  /* outline sits outside the wrapper, which clips; keep it visible */
  .box:has(.input-wrapper :is(input, textarea):focus) {
    z-index: 1;
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-inline-size: 0;
  }
  .prefix-suffix-wrapper,
  .prefix-wrapper,
  .suffix-wrapper,
  .connected-right,
  .icon-wrapper {
    display: flex;
    flex-direction: row;
    gap: ${p('space-100', '.25rem')};
    align-items: center;
  }
  .prefix-wrapper,
  .suffix-wrapper,
  .connected-right {
    color: ${p('color-text-secondary', '#616161')};
  }
  .disabled .prefix-wrapper,
  .disabled .suffix-wrapper,
  .disabled .connected-right {
    color: ${p('color-text-disabled', '#b5b5b5')};
  }
  /* Slot "face" (Molaris): a swatch, icon or thumbnail up to 20px tall, first in the box, before the prefix,
     8px before what follows with the row gap, as in m-select. In a text area it sits on the first line. */
  .face {
    display: inline-flex;
    flex: none;
    align-items: center;
    margin-inline-end: ${p('space-100', '.25rem')};
  }
  .face[hidden] {
    display: none;
  }
  ::slotted([slot='face']) {
    display: block;
    max-block-size: 1.25rem;
  }
  .multiline .face {
    margin-block-start: var(--m-textarea-pad-block, ${p('space-150', '.375rem')});
  }
  @media ${DESKTOP_QUERY} {
    /* First in the box, the face sits as far from the start edge as from the top and bottom, like the swatch
       of m-color-field. */
    .face {
      margin-inline-start: calc(${p('space-300', '.75rem')} / -2);
    }
    .face[hidden] + .prefix-wrapper .icon-wrapper:first-child {
      margin-inline-start: calc(${p('space-100', '.25rem')} * -1);
    }
    .connected-right > .accessory:not(:has(~ :not([hidden]))) {
      margin-inline: 0 calc(${p('space-100', '.25rem')} * -1);
    }
  }

  input {
    all: unset;
    display: block;
    inline-size: 100%;
    min-block-size: ${p('width-600', '1.5rem')};
    min-inline-size: ${p('width-800', '2rem')};
    padding: 0;
    font-size: ${p('font-size-input-value', '.8125rem')};
    line-height: ${p('font-line-height-input-value', '1.25rem')};
    color: inherit;
  }
  @media ${DESKTOP_QUERY} {
    input {
      min-block-size: ${p('height-500', '1.25rem')};
    }
  }
  input:not(:placeholder-shown) {
    font-weight: ${p('font-weight-regular', '450')};
  }
  input::placeholder {
    color: ${p('color-text-secondary', '#616161')};
    opacity: 1;
  }
  input:disabled,
  input:disabled::placeholder {
    color: ${p('color-text-disabled', '#b5b5b5')};
  }

  .label {
    --s-icon-display§: inline-flex;
    --s-icon-vertical-align§: middle;
    display: block;
    position: relative;
    block-size: ${p('height-400', '1rem')};
    font-size: ${p('font-size-input-label-small', '.75rem')};
    font-weight: ${p('font-weight-regular', '450')};
    line-height: ${p('font-line-height-input-label-small', '1rem')};
    color: ${p('color-text-secondary', '#616161')};
  }
  .label-content {
    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    overflow: clip;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .label.label-disabled {
    color: ${p('color-text-disabled', '#b5b5b5')};
  }
  @media ${DESKTOP_QUERY} {
    .label {
      block-size: auto;
    }
    .label-content {
      position: relative;
      overflow: visible;
      white-space: normal;
    }
    .label.outside {
      font-size: ${p('font-size-input-label', '.8125rem')};
      line-height: ${p('font-line-height-input-label', '1.25rem')};
      font-weight: ${p('font-weight-input-label', '450')};
      color: ${p('color-text', '#303030')};
    }
  }
  .transform-label .label.inside {
    font-size: ${p('font-size-input-label', '.8125rem')};
    line-height: ${p('font-line-height-input-label', '1.25rem')};
    transform: translateY(66%);
    transition: all ${p('motion-duration-150', '150ms')}
      ${p('motion-ease-in-out', 'cubic-bezier(.42,0,.58,1)')};
  }
  .transform-label:focus-within .label.inside {
    font-size: ${p('font-size-input-label-small', '.75rem')};
    line-height: ${p('font-line-height-input-label-small', '1rem')};
    transform: none;
  }

  /* trailing controls (password reveal, search clear, number steppers) */
  .trailing {
    display: flex;
    align-items: center;
    gap: ${p('space-100', '.25rem')};
  }
  .trailing:empty {
    display: none;
  }
  /* In-field buttons (reveal, clear, eyedropper) are built like the AI suggestion buttons and m-number-field's
     +/- buttons, so every button inside a box looks the same: on touch screens 40px squares on a gray fill, the
     last one reaching 4px into the box's end padding; with a fine pointer round 20px buttons that fill on hover. */
  .icon-button {
    all: unset;
    box-sizing: border-box;
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    inline-size: ${p('width-1000', '2.5rem')};
    block-size: ${p('height-1000', '2.5rem')};
    border-radius: ${p('border-radius-control-inner', '.25rem')};
    corner-shape: ${p('border-radius-corner-shape', 'normal')};
    background-color: ${p('color-bg-fill-transparent-secondary', 'rgba(0,0,0,.06)')};
    overflow: hidden;
    cursor: pointer;
    --s-icon-color§: ${p('color-icon', '#4a4a4a')};
  }
  .icon-button:last-child {
    margin-inline-end: calc(${p('space-100', '.25rem')}*-1);
  }
  .icon-button:not(:disabled):hover {
    background-color: ${p('color-bg-fill-tertiary-hover', '#d4d4d4')};
  }
  .icon-button:not(:disabled):active {
    background-color: ${p('color-bg-fill-tertiary-active', '#ccc')};
  }
  .icon-button:focus-visible {
    outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
    outline-offset: ${p('space-025', '.0625rem')};
  }
  .icon-button:disabled {
    --s-icon-color§: ${p('color-icon-disabled', '#ccc')};
    background-color: ${p('color-bg-fill-disabled', 'rgba(0,0,0,.05)')};
    cursor: default;
  }
  @media ${DESKTOP_QUERY} {
    .icon-button {
      inline-size: ${p('space-500', '1.25rem')};
      block-size: ${p('space-500', '1.25rem')};
      border-radius: ${p('border-radius-full', '9999px')};
      background-color: transparent;
    }
    .icon-button:not(:disabled):hover {
      --s-icon-color§: ${p('color-icon-hover', '#303030')};
      background-color: ${p('color-bg-fill-transparent-hover', 'rgba(0, 0, 0, .05)')};
    }
    .icon-button:not(:disabled):active {
      background-color: ${p('color-bg-fill-transparent-active', 'rgba(0, 0, 0, .08)')};
    }
    .icon-button:disabled {
      background-color: transparent;
    }
  }
  input[type='search']::-webkit-search-cancel-button,
  input[type='search']::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
  }
  input[type='number'] {
    -moz-appearance: textfield;
  }
  input[type='number']::-webkit-inner-spin-button,
  input[type='number']::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  /* multiline (m-text-area): grows with its content from "rows" lines; the label never floats */
  /* s-text-area parity: the box has no block padding; the textarea carries it, so its scrollbar runs the full
     height. The value area reaches 10px into the end padding and keeps 8px for the text, so the scrollbar sits
     against the border, not floating inside the padding. Not while something shows at the end of the box. */
  .input-wrapper.multiline {
    align-items: stretch;
    padding-block: 0;
    --m-textarea-pad-block: ${p('space-200', '.5rem')};
  }
  @media ${DESKTOP_QUERY} {
    .input-wrapper.multiline {
      --m-textarea-pad-block: ${p('space-150', '.375rem')};
    }
  }
  .input-wrapper.multiline:not(:has(> .connected-right:not([hidden]))) .prefix-suffix-wrapper {
    margin-inline-end: calc(${p('space-250', '.625rem')} * -1);
  }
  .input-wrapper.multiline:not(:has(> .connected-right:not([hidden]))) textarea {
    padding-inline-end: ${p('space-200', '.5rem')};
  }
  .input-wrapper.multiline .counter-bottom {
    padding-block-end: var(--m-textarea-pad-block);
  }
  .input-wrapper.multiline > .connected-right {
    padding-block: var(--m-textarea-pad-block);
  }
  textarea {
    all: unset;
    display: block;
    inline-size: 100%;
    /* s-text-area parity: show rows lines and scroll inside instead of growing with the value */
    block-size: calc(var(--m-rows, 2) * ${p('font-line-height-input-value', '1.25rem')});
    padding-block: var(--m-textarea-pad-block, 0);
    overflow-x: hidden;
    overflow-y: auto;
    resize: none;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-size: ${p('font-size-input-value', '.8125rem')};
    line-height: ${p('font-line-height-input-value', '1.25rem')};
    color: inherit;
  }
  /* s-text-area's textarea uses the scroll-box scrollbar, its track kept off the rounded corners */
  ${scrollbarCss('textarea')}
  textarea::-webkit-scrollbar-track {
    margin-block: ${p('space-050', '.125rem')};
  }
  textarea:not(:placeholder-shown) {
    font-weight: ${p('font-weight-regular', '450')};
  }
  textarea::placeholder {
    color: ${p('color-text-secondary', '#616161')};
    opacity: 1;
  }
  textarea:disabled,
  textarea:disabled::placeholder {
    color: ${p('color-text-disabled', '#b5b5b5')};
  }
  .multiline .prefix-suffix-wrapper {
    align-items: flex-start;
  }
  /* Touch screens put the label inside the box. The box has no block padding (the textarea carries it), so the
     label brings its own top space, as far from the edge as m-text-field's, and the text starts right under it.
     Empty, without a placeholder and unfocused, the label drops as far as m-text-field's (s-text-area shares
     s-text-field's translateY(66%)). */
  .input-wrapper.multiline .label.inside:not([hidden]) {
    margin-block-start: ${p('space-300', '.75rem')};
  }
  .input-wrapper.multiline .content:has(> .label.inside:not([hidden])) textarea {
    padding-block: 0 ${p('space-300', '.75rem')};
  }
  .counter-bottom {
    align-self: flex-end;
    color: ${p('color-text-secondary', '#616161')};
    font-size: ${p('font-size-details-text', '.75rem')};
    line-height: ${p('font-line-height-body-small', '1rem')};
  }
  .disabled .counter-bottom {
    color: ${p('color-text-disabled', '#b5b5b5')};
  }
  /* Windows high contrast: box-shadow borders vanish there, so the box gets a transparent border the system paints,
     and focus a Highlight outline, as in s-text-field. */
  @media (forced-colors: active) {
    .input-wrapper,
    .input-wrapper.error {
      border: ${p('border-width-050', '.125rem')} solid transparent;
    }
    .input-wrapper:has(input:focus, textarea:focus) {
      outline: ${p('border-width-050', '.125rem')} solid Highlight;
    }
  }
`;
defineSheet('input-field', () => INPUT_FIELD_CSS);

/** Which native control a field renders. */
type ControlKind = 'input' | 'textarea';
export type ControlElement = HTMLInputElement | HTMLTextAreaElement;

const template = (control: ControlKind): string =>
  html` <div class="input-field">
    <label class="label outside" for="control" part="label"
      ><span class="label-content"></span
    ></label>
    <div class="box">
      <div class="input-wrapper m-box${control === 'textarea' ? ' multiline' : ''}" part="field">
        <div class="content">
          <label class="label inside" for="control"><span class="label-content"></span></label>
          <div class="prefix-suffix-wrapper">
            <span class="face" part="face" hidden><slot name="face"></slot></span>
            <div class="prefix-wrapper" hidden></div>
            ${
              control === 'textarea'
                ? '<textarea id="control" aria-describedby="details"></textarea>'
                : '<input id="control" type="text" size="1" aria-describedby="details">'
            }
            <div class="suffix-wrapper" hidden></div>
          </div>
          <span class="counter-bottom" hidden></span>
        </div>
        <div class="connected-right" hidden>
          <span class="m-suggestion" hidden></span>
          <div class="trailing"></div>
          <span class="accessory" hidden><slot name="accessory"></slot></span>
          <span class="counter" hidden></span>
        </div>
      </div>
      <span class="m-badge" part="indicator" role="img" hidden></span>
    </div>
    <div class="field-details" id="details" part="details" hidden></div>
  </div>`;

const hasLimit = (n: number): boolean => n > 0 && n !== Infinity;

/** max-length / min-length with the s-* defaults (Infinity / 0), never negative, whole numbers. */
const lengthProps: Record<string, PropDef> = {
  'max-length': { type: 'number', default: Infinity, min: 0, floor: true },
  'min-length': { type: 'number', default: 0, min: 0, floor: true },
};

class MolarisInputField extends MolarisElement {
  /** @fires input - each change to the value as the user types */
  /** @fires change - value committed on blur after typing */
  /** @fires focus */
  /** @fires blur */
  /** @fires suggestionaccept - the user kept a suggested value (detail.edited: by changing it) */
  /** @fires suggestiondismiss - the user turned a suggested value down; cancelable */
  static events = ['input', 'change', 'focus', 'blur', 'suggestionaccept', 'suggestiondismiss'];
  static formAssociated = true;
  static delegatesFocus = true;
  static inheritsTone = true;
  static control: ControlKind = 'input';
  static inputType = 'text';
  static floatingLabel = true;
  // Polaris counts characters only in s-text-field (after the value) and s-text-area (under it).
  static counter: 'end' | 'bottom' | 'none' = 'none';
  // Off: the inner input is not a form field (the host submits through ElementInternals), and browser
  // suggestions would cover the admin's own menus. Set the autocomplete attribute to opt back in.
  static defaultAutocomplete = 'off';
  readonly #noHistoryName = `m-${Math.random().toString(36).slice(2, 10)}`;
  static colorProps = FIELD_COLOR_PROPS;
  static sheets = ['tones', 'field', 'input-field', 'suggestion'];
  /** Attributes every text-like field has (the s-* base field props + Molaris tone and loading). */
  static props: Record<string, PropDef> = {
    label: 'string',
    'label-accessibility-visibility': 'string',
    name: 'string',
    value: 'string',
    'default-value': 'string',
    placeholder: 'string',
    disabled: 'boolean',
    'read-only': 'boolean',
    required: 'boolean',
    details: 'string',
    error: 'string',
    autocomplete: 'string',
    tone: 'string',
    indicator: 'boolean',
    'indicator-label': 'string',
    loading: 'boolean',
    suggested: 'boolean',
  };

  // Built per class from static control, so subclasses never write markup.
  static get template(): string {
    return template(this.control);
  }

  /** Reflected props installed by `installProperties()`; subclasses that have these attributes read them. */
  declare maxLength: number;
  declare minLength: number;

  #internals = internalsOf(this);
  #value: string | null = null;
  readonly #field: FieldController;

  constructor() {
    super();
    this.#field = new FieldController(this);
    const control = this.control;
    const ctor = this.constructor as typeof MolarisInputField;
    if (ctor.control === 'input') (control as HTMLInputElement).type = ctor.inputType;
    // Clicking anywhere in the box focuses the control, except on trailing controls and slotted content
    // (the accessory, m-search-field filter chips), which handle their own clicks and focus.
    qs(this, '.input-wrapper').addEventListener('click', (event) => {
      if (this.flag('disabled') || event.target === control) return;
      const path = event.composedPath() as (EventTarget & {
        slot?: string;
        classList?: DOMTokenList;
      })[];
      if (
        path.some(
          (node) =>
            node.slot ||
            node.classList?.contains('trailing') ||
            node.classList?.contains('m-suggestion'),
        )
      )
        return;
      control.focus();
    });
    control.addEventListener('beforeinput', (event) => {
      const data = (event as InputEvent).data;
      if (data && !this.acceptsInput(data)) event.preventDefault();
    });
    // The native input event is composed: let it cross to the host (as Polaris does), so listeners get the
    // real InputEvent (inputType, data, isTrusted). The host value is updated first, at the target.
    control.addEventListener('input', () => {
      this.commitValue(control.value, { fromControl: true, input: false });
    });
    control.addEventListener('change', (event) => {
      event.stopPropagation();
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });
    // Every slot (face, accessory) re-renders: face shows or hides, accessory changes the end of the box.
    for (const slot of this.root.querySelectorAll('slot'))
      slot.addEventListener('slotchange', () => this.requestRender());
  }

  connectedCallback(): void {
    if (this.#value === null)
      this.#value = this.getAttribute('value') ?? this.getAttribute('default-value') ?? '';
    super.connectedCallback();
  }

  attributeChanged(name: string, _oldValue: string | null, value: string | null): void {
    if (name === 'value') this.#value = value ?? '';
  }

  formResetCallback(): void {
    this.#value = this.getAttribute('default-value') ?? this.getAttribute('value') ?? '';
    this.performUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.toggleAttribute('disabled', disabled);
  }

  // ---- public API (same as the s-* fields) -------------------------------------------------------------

  get value(): string {
    return this.#value ?? '';
  }
  set value(v: unknown) {
    this.#value = v == null ? '' : String(v);
    this.requestRender();
  }
  get form(): HTMLFormElement | null {
    return this.#internals?.form ?? null;
  }
  focus(options?: FocusOptions): void {
    this.control.focus(options);
  }
  /** Shows a suggested value with accept and dismiss; a dismiss puts back the current value. */
  suggest(value: unknown): void {
    this.#field.suggestion.suggest(value);
  }
  blur(): void {
    this.control.blur();
  }
  select(): void {
    this.control.select();
  }

  // ---- hooks for subclasses ----------------------------------------------------------------------------

  /** The <input> or <textarea>. */
  get control(): ControlElement {
    return this.$('#control') as ControlElement;
  }

  /** The box that m-popover lines up with (fields with more inside it, like filters, narrow it). */
  get [ANCHOR](): AnchorTarget {
    return this.anchorBox();
  }

  anchorBox(): AnchorTarget {
    return qs(this, '.input-wrapper');
  }

  // Only a field that declares icon, prefix or suffix shows them, as its Polaris twin: s-email-field, s-text-area
  // and the others ignore these attributes.
  prefixContent(): { icon: string; text: string } {
    const props = (this.constructor as typeof MolarisInputField).props;
    return {
      icon: 'icon' in props ? this.str('icon') : '',
      text: 'prefix' in props ? this.str('prefix') : '',
    };
  }

  /** An element shown first in the prefix, kept across renders (the swatch of m-color-field). */
  prefixNode(): HTMLElement | null {
    return null;
  }

  suffixContent(): string {
    return 'suffix' in (this.constructor as typeof MolarisInputField).props
      ? this.str('suffix')
      : '';
  }

  configureControl(_control: ControlElement): void {}

  renderTrailing(_trailing: HTMLElement): void {}

  acceptsInput(_data: string): boolean {
    return true;
  }

  /** The text the control shows for a value. The value itself (form data, the value property) never changes. */
  displayValue(value: string): string {
    return value;
  }

  /**
   * Sets the value as if the user entered it: updates the control and dependent UI, then dispatches
   * 'input' (and 'change' when asked). fromControl: the control already holds the value.
   */
  commitValue(
    value: unknown,
    {
      input = true,
      change = false,
      fromControl = false,
    }: { input?: boolean; change?: boolean; fromControl?: boolean } = {},
  ): void {
    this.#value = value == null ? '' : String(value);
    const control = this.control;
    const shown = this.displayValue(this.#value);
    if (!fromControl && control.value !== shown) control.value = shown;
    this.#sync();
    this.#layoutEnd();
    if (input) this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    if (change) this.dispatchEvent(new Event('change', { bubbles: true }));
    // An edit makes a suggested value the user's own.
    if (this.flag('suggested')) this.#field.suggestion.accept(true);
  }

  /** A Polaris-styled icon button for trailing controls. */
  createIconButton(
    icon: string,
    label: string,
    onClick: (event: MouseEvent) => void,
  ): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'icon-button';
    button.setAttribute('aria-label', label);
    const sIcon = document.createElement('s-icon');
    sIcon.setAttribute('type', icon);
    button.append(sIcon);
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      onClick(event);
    });
    return button;
  }

  // ---- rendering ---------------------------------------------------------------------------------------

  // What changes while typing: counter, floating label, form value.
  #sync(): void {
    const ctor = this.constructor as typeof MolarisInputField;
    const control = this.control;
    const max = this.maxLength;
    if (hasLimit(max))
      qs(this, ctor.counter === 'bottom' ? '.counter-bottom' : '.counter').textContent =
        `${control.value.length}/${max}`;
    const label = this.str('label');
    const hidden = this.str('label-accessibility-visibility') === 'exclusive';
    const { icon, text } = this.prefixContent();
    const float =
      ctor.floatingLabel &&
      label &&
      !hidden &&
      !control.value &&
      !this.str('placeholder') &&
      !icon &&
      !text &&
      !this.prefixNode() &&
      !this.suffixContent() &&
      !(qs(this, 'slot[name="face"]') as HTMLSlotElement).assignedElements({ flatten: true })
        .length;
    qs(this, '.input-field').classList.toggle('transform-label', Boolean(float));
    this.#internals?.setFormValue(this.#value);
  }

  render(): void {
    const ctor = this.constructor as typeof MolarisInputField;
    const label = this.str('label');
    const hiddenLabel = this.str('label-accessibility-visibility') === 'exclusive';
    const disabled = this.flag('disabled');
    const readOnly = this.flag('read-only');
    const error = this.str('error');
    const max = this.maxLength;
    const min = this.minLength;
    const desktop = this.watchBreakpoint();
    this.applyColorProps();

    // Label outside on desktop, inside the box on touch screens.
    const outside = qs(this, 'label.outside');
    const inside = qs(this, 'label.inside');
    for (const el of [outside, inside]) {
      renderLabel(el.firstElementChild as HTMLElement, label, this.flag('required'));
      el.classList.toggle('sr', hiddenLabel);
      el.classList.toggle('label-disabled', disabled);
    }
    outside.hidden = !label || !desktop;
    inside.hidden = !label || desktop;

    const box = qs(this, '.input-wrapper');
    box.classList.toggle('disabled', disabled);
    box.classList.toggle('error', Boolean(error));
    box.classList.toggle('read-only', readOnly);
    box.classList.toggle('no-label', !label || hiddenLabel);

    const { icon, text } = this.prefixContent();
    const prefix = qs(this, '.prefix-wrapper');
    const node = this.prefixNode();
    prefix.replaceChildren(...(node ? [node] : []));
    if (icon) {
      const wrap = document.createElement('span');
      wrap.className = 'icon-wrapper prefix-icon';
      const sIcon = document.createElement('s-icon');
      sIcon.setAttribute('type', icon);
      wrap.append(sIcon);
      prefix.append(wrap);
    }
    if (text) prefix.append(Object.assign(document.createElement('span'), { textContent: text }));
    prefix.hidden = !icon && !text && !node;
    // Slot "face" (Molaris): a small visual first in the box, before the prefix (icon, prefix text, a color field's swatch).
    qs(this, '.face').hidden = !(qs(this, 'slot[name="face"]') as HTMLSlotElement)
      .assignedNodes({ flatten: true })
      .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
    const suffixText = this.suffixContent();
    const suffix = qs(this, '.suffix-wrapper');
    suffix.textContent = suffixText;
    suffix.hidden = !suffixText;

    const control = this.control;
    const shown = this.displayValue(this.value);
    if (control.value !== shown) control.value = shown;
    const autocomplete = this.str('autocomplete') || ctor.defaultAutocomplete;
    // Every inner input has the id "control", and Chrome keys its typing history by name, then id, so one
    // field's history showed up in every other, even with autocomplete off. With suggestions off, the inner
    // input gets a name no other field shares, so there is no history to match.
    control.name = autocomplete === 'off' ? this.#noHistoryName : this.str('name');
    control.placeholder = this.str('placeholder');
    control.disabled = disabled;
    control.readOnly = readOnly;
    control.required = this.flag('required');
    control.autocomplete = autocomplete as AutoFill; // free-form token list
    if (hasLimit(max)) control.maxLength = max;
    else control.removeAttribute('maxlength');
    if (min > 0) control.minLength = min;
    else control.removeAttribute('minlength');
    control.setAttribute('aria-invalid', String(Boolean(error)));
    if (label) control.removeAttribute('aria-label');
    else control.setAttribute('aria-label', this.str('placeholder'));
    this.configureControl(control);

    this.#layoutEnd();
    this.#sync();
  }

  // Trailing controls, accessory and counter, and whether the area after the value shows at all. Runs on
  // render and while typing (a search clear button appears with the first character).
  #layoutEnd(): void {
    const ctor = this.constructor as typeof MolarisInputField;
    const trailing = qs(this, '.trailing');
    this.renderTrailing(trailing);
    const counterOn = ctor.counter !== 'none' && hasLimit(this.maxLength);
    const hasAccessory =
      qs<HTMLSlotElement>(this, 'slot[name="accessory"]').assignedElements().length > 0;
    const hasTrailing =
      suggestionShown(this) ||
      Array.from(trailing.children).some((c) => !(c as HTMLElement).hidden);
    qs(this, '.accessory').hidden = !hasAccessory;
    qs(this, '.counter').hidden = !(counterOn && ctor.counter === 'end');
    qs(this, '.counter-bottom').hidden = !(counterOn && ctor.counter === 'bottom');
    qs(this, '.connected-right').hidden =
      !hasAccessory && !hasTrailing && !(counterOn && ctor.counter === 'end');
  }
}

export { MolarisInputField, lengthProps };

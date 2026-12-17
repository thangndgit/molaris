// molaris-checkbox: <m-checkbox>, the s-checkbox twin with Molaris tone and loading.
//
//   <m-checkbox label="Track quantity" checked></m-checkbox>
//   <m-checkbox label="Sync with AI suggestions" tone="magic" checked loading></m-checkbox>
//
// s-checkbox API: label, label-accessibility-visibility, accessibility-label, details, error, required,
// disabled, name, value, checked (initial state, like the native attribute) and default-checked, indeterminate
// and default-indeterminate; the checked and indeterminate properties hold the live state; events input and
// change; form-associated (submits value, "on" by default, while checked).
// Molaris adds:
//   tone      the checked fill takes the tone's accent and the empty box its wash (magic, info, success…);
//             without the attribute it follows the nearest <m-tone-context>. Error and disabled win over it.
//   loading   the box becomes a small spinner (tone accent when toned), the label goes secondary and the
//             row can't be toggled until it ends (aria-busy).
import {
  DESKTOP_QUERY,
  p,
  defineSheet,
  isAdminNext,
  trackTheme,
  untrackTheme,
} from '../../internal/core.js';
import { MolarisElement, internalsOf } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { FieldController, renderLabel } from '../../internal/field.js';
import { css, html } from '../../internal/literals.js';

const CHECKBOX_CSS = css`
  :host {
    display: block;
  }
  .checkbox-field {
    display: flex;
    flex-direction: column;
    color: ${p('color-text', '#303030')};
  }
  .choice {
    position: relative;
    display: inline-flex;
    align-items: flex-start;
    gap: ${p('space-200', '.5rem')};
    max-inline-size: fit-content;
    padding-block: ${p('space-300', '.75rem')};
    border-radius: ${p('border-radius-100', '.25rem')};
    font-size: ${p('font-size-body-medium', '.8125rem')};
    line-height: ${p('font-line-height-body-medium', '1.25rem')};
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  @media ${DESKTOP_QUERY} {
    .choice {
      padding-block: ${p('space-100', '.25rem')};
    }
  }
  .choice.has-details {
    padding-block-end: ${p('space-100', '.25rem')};
  }
  .choice.disabled {
    cursor: default;
    color: ${p('color-text-disabled', '#b5b5b5')};
  }

  .control {
    position: relative;
    display: flex;
    align-items: center;
    flex: none;
    min-block-size: ${p('font-line-height-body-medium', '1.25rem')};
  }
  /* The native input stays the real control (focus, keyboard, forms, assistive tech); the box draws it. */
  input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  .box {
    --c-border: ${p('color-input-border', '#8a8a8a')};
    --c-bg: ${p('color-bg-surface', '#ffffff')};
    --c-icon: ${p('color-choice-icon', '#ffffff')};
    --c-bw: ${p('border-width-0165', '.04125rem')};
    --s-icon-color§: var(--c-icon);
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: ${p('space-500', '1.25rem')};
    block-size: ${p('space-500', '1.25rem')};
    background-color: var(--c-bg);
    /* As Polaris: the shadow-input-strong token when the theme has one (admin-next: a 1px ring outside the box
       and a soft drop shadow, so the box reads 16px), else an inset border in --c-border. */
    box-shadow: ${p('shadow-input-strong', 'inset 0 0 0 var(--c-bw) var(--c-border)')};
    border-radius: ${p('border-radius-checkbox', '.25rem')};
    pointer-events: none;
    transition:
      background-color ${p('motion-duration-100', '100ms')}
        ${p('motion-ease-out', 'cubic-bezier(.19,.91,.38,1)')},
      box-shadow ${p('motion-duration-100', '100ms')}
        ${p('motion-ease-out', 'cubic-bezier(.19,.91,.38,1)')};
  }
  /* As Polaris: 14px with a 1px margin at rest in admin-next (the space-choice-* tokens), 16px once checked */
  @media ${DESKTOP_QUERY} {
    .box {
      inline-size: ${p('space-choice-size', '1rem')};
      block-size: ${p('space-choice-size', '1rem')};
      margin: ${p('space-choice-margin', '0')};
    }
    input:is(:checked, :indeterminate):not(:disabled) + .box {
      inline-size: ${p('space-400', '1rem')};
      block-size: ${p('space-400', '1rem')};
      margin: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .box {
      transition: none;
    }
  }

  /* states, in Polaris' order: rest, hover, active, checked, error, disabled */
  .choice:not(.disabled, .error):hover input:not(:checked, :indeterminate) + .box,
  input:not(:checked, :indeterminate, :disabled):focus-visible + .box {
    --c-border: ${p('color-input-border-hover', '#616161')};
    --c-bg: ${p('color-input-bg-surface-hover', '#fafafa')};
  }
  input:not(:checked, :indeterminate, :disabled):active + .box {
    --c-border: ${p('color-choice-bg-checked', '#303030')};
    --c-bw: ${p('border-width-050', '.125rem')};
  }
  input:is(:checked, :indeterminate):not(:disabled) + .box {
    --c-border: ${p('color-choice-bg-checked', '#303030')};
    --c-bg: ${p('color-choice-bg-checked', '#303030')};
    box-shadow: ${p('shadow-choice-checked', 'inset 0 0 0 var(--c-bw) var(--c-border)')};
    border-radius: ${p('border-radius-checkbox-checked', '.25rem')};
  }
  .choice:not(.disabled, .error):hover input:is(:checked, :indeterminate) + .box {
    --c-border: ${p('color-choice-bg-checked-hover', '#1a1a1a')};
    --c-bg: ${p('color-choice-bg-checked-hover', '#1a1a1a')};
  }

  /* Molaris tone: the empty box takes the tone's wash and border, the checked fill its accent. */
  .choice.toned:not(.error, .disabled) input:not(:checked, :indeterminate) + .box {
    --c-border: var(--m-tone-border);
    --c-bg: var(--m-tone-field-bg);
  }
  .choice.toned:not(.error, .disabled, .loading):hover input:not(:checked, :indeterminate) + .box {
    --c-bg: var(--m-tone-field-bg-hover);
  }
  /* admin-next draws the ring outside the box; a toned box keeps that ring and shadow, in the tone's border */
  .choice.admin-next.toned:not(.error, .disabled) input:not(:checked, :indeterminate) + .box {
    box-shadow:
      0 0.125rem 0.1875rem -0.0625rem rgba(0, 0, 0, 0.04),
      0 0.1875rem 0.25rem -0.09375rem rgba(0, 0, 0, 0.04),
      0 0 0 ${p('border-width-025', '.0625rem')} var(--c-border);
  }
  .choice.toned:not(.error, .disabled) input:not(:checked, :indeterminate):active + .box {
    --c-border: var(--m-tone-accent);
  }
  .choice.toned:not(.error, .disabled) input:is(:checked, :indeterminate) + .box {
    --c-border: var(--m-tone-accent);
    --c-bg: var(--m-tone-accent);
    --c-icon: var(--m-tone-on-accent);
  }
  .choice.toned:not(.error, .disabled, .loading):hover input:is(:checked, :indeterminate) + .box {
    --c-border: color-mix(in srgb, var(--m-tone-accent) 85%, #000);
    --c-bg: color-mix(in srgb, var(--m-tone-accent) 85%, #000);
  }

  .error input:not(:checked, :indeterminate) + .box {
    --c-border: ${p('color-border-critical-secondary', '#8e0b21')};
    --c-bg: ${p('color-input-bg-surface-error', '#fee8eb')};
    box-shadow: ${p('shadow-input-critical', 'inset 0 0 0 var(--c-bw) var(--c-border)')};
  }
  .error:hover input:not(:checked, :indeterminate) + .box {
    --c-bg: ${p('color-bg-surface-critical-hover', '#fee1e6')};
  }
  .error input:is(:checked, :indeterminate) + .box {
    --c-border: ${p('color-choice-bg-checked-critical-active', '#8e0b21')};
    --c-bg: ${p('color-choice-bg-checked-critical-active', '#8e0b21')};
    --c-icon: ${p('color-choice-icon-critical', '#fffafb')};
    box-shadow: ${p('shadow-choice-critical-checked', 'inset 0 0 0 var(--c-bw) var(--c-border)')};
  }
  input:disabled + .box {
    --c-border: transparent;
    --c-bg: ${p('color-choice-bg-surface-disabled', 'rgba(0,0,0,.08)')};
    --c-icon: ${p('color-choice-icon-disabled', '#ffffff')};
    transition: none;
  }

  input:focus-visible + .box {
    outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
    outline-offset: ${p('space-050', '.125rem')};
  }
  input:is(:checked, :indeterminate):focus-visible + .box {
    outline-offset: ${p('space-025', '.0625rem')};
  }

  /* the check draws itself in when it turns on */
  .check {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }
  .check path {
    fill: none;
    stroke: var(--c-icon);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 12;
    stroke-dashoffset: 12;
  }
  input:checked:not(:indeterminate) + .box .check path {
    stroke-dashoffset: 0;
    transition: stroke-dashoffset ${p('motion-duration-150', '150ms')} linear;
  }
  .minus {
    display: none;
  }
  input:indeterminate + .box .check {
    display: none;
  }
  input:indeterminate + .box .minus {
    display: inline-flex;
  }
  @media (prefers-reduced-motion: reduce) {
    input:checked + .box .check path {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    .box {
      border: ${p('border-width-050', '.125rem')} solid transparent;
    }
    .check path {
      stroke: CanvasText;
    }
  }

  .label-text {
    overflow-wrap: anywhere;
  }
  /* details and error line up with the label, not the box */
  .field-details {
    padding-inline-start: calc(${p('space-500', '1.25rem')} + ${p('space-200', '.5rem')});
  }
  @media ${DESKTOP_QUERY} {
    .field-details {
      padding-inline-start: calc(${p('space-choice-size', '1rem')} + ${p('space-200', '.5rem')});
    }
  }
  /* The row is the field's m-box so the shared field code can lock it while loading. The tone shows on the box,
   never as a field wash or border around the row (the shared field sheet paints those on text fields). */
  .choice.m-box.toned {
    background-color: transparent !important;
    box-shadow: none !important;
  }

  /* Loading: no sheen over the row (it reads as a broken highlight on a small control). The box turns into a small
   spinner, in the tone's accent when toned, and the label goes secondary. The row stays inert (aria-busy). */
  .choice.m-box.loading::after {
    content: none;
  }
  .choice.m-box.loading > .label-text {
    opacity: 1;
    color: ${p('color-text-secondary', 'rgba(97,97,97,1)')};
  }
  .choice.m-box.loading > .control {
    opacity: 1;
  }
  .choice.loading .box,
  .choice.loading input:is(:checked, :indeterminate) + .box {
    position: relative;
    background-color: transparent;
    box-shadow: none;
  }
  .choice.loading .box > * {
    visibility: hidden;
  }
  .choice.loading .box::before {
    content: '';
    position: absolute;
    inset: 1px;
    border-radius: 50%;
    border: 2px solid ${p('color-border', 'rgba(227,227,227,1)')};
    border-block-start-color: ${p('color-icon', 'rgba(74,74,74,1)')};
    animation: m-checkbox-spin 0.7s linear infinite;
  }
  .choice.loading.toned .box::before {
    border-block-start-color: var(--m-tone-accent);
  }
  @keyframes m-checkbox-spin {
    to {
      transform: rotate(1turn);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .choice.loading .box::before {
      animation: m-checkbox-pulse 1.4s ease-in-out infinite alternate;
    }
  }
  @keyframes m-checkbox-pulse {
    from {
      opacity: 0.35;
    }
    to {
      opacity: 1;
    }
  }
`;
defineSheet('checkbox', () => CHECKBOX_CSS);

// A check of our own drawing (16-unit box), stroked so it can draw itself in.
const CHECK_SVG =
  '<svg class="check" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 8.25 6.75 10.5 11.5 5.5"/></svg>';

const template = html` <div class="checkbox-field">
  <label class="choice m-box" part="choice">
    <span class="control">
      <input id="control" type="checkbox" aria-describedby="details" />
      <span class="box" part="box"
        >${CHECK_SVG}<s-icon class="minus" type="minus" size="small"></s-icon
      ></span>
    </span>
    <span class="label-text" part="label"></span>
  </label>
  <div class="field-details" id="details" part="details" hidden></div>
</div>`;

class MCheckbox extends MolarisElement {
  static formAssociated = true;
  static delegatesFocus = true;
  static inheritsTone = true;
  static sheets = ['tones', 'field', 'checkbox'];
  static template = template;
  static props: Record<string, PropDef> = {
    label: 'string',
    'label-accessibility-visibility': 'string',
    'accessibility-label': 'string',
    details: 'string',
    error: 'string',
    required: 'boolean',
    disabled: 'boolean',
    name: 'string',
    value: 'string',
    checked: 'boolean',
    'default-checked': 'boolean',
    indeterminate: 'boolean',
    'default-indeterminate': 'boolean',
    tone: 'string',
    loading: 'boolean',
  };

  #internals = internalsOf(this);
  /** Live state; null follows the attributes (until the user or a property set it). */
  #checked: boolean | null = null;
  #indeterminate: boolean | null = null;

  constructor() {
    super();
    new FieldController(this);
    const input = this.#input;
    input.addEventListener('input', (event) => {
      event.stopPropagation();
      this.#checked = input.checked;
      this.#indeterminate = false;
      this.#sync();
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    });
    input.addEventListener('change', (event) => {
      event.stopPropagation();
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  get #input(): HTMLInputElement {
    return this.$('#control') as HTMLInputElement;
  }

  attributeChanged(name: string): void {
    if (name === 'checked' || name === 'default-checked') this.#checked = null;
    if (name === 'indeterminate' || name === 'default-indeterminate') this.#indeterminate = null;
  }

  formResetCallback(): void {
    this.#checked = null;
    this.#indeterminate = null;
    this.performUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.toggleAttribute('disabled', disabled);
  }

  // ---- public API (same as s-checkbox) -----------------------------------------------------------------

  get checked(): boolean {
    return this.#checked ?? (this.hasAttribute('checked') || this.hasAttribute('default-checked'));
  }
  set checked(v: unknown) {
    this.#checked = Boolean(v) && v !== 'false';
    this.requestRender();
  }
  get defaultChecked(): boolean {
    return this.hasAttribute('default-checked') || this.hasAttribute('checked');
  }
  set defaultChecked(v: unknown) {
    this.toggleAttribute('default-checked', Boolean(v) && v !== 'false');
  }
  get indeterminate(): boolean {
    return (
      this.#indeterminate ??
      (this.hasAttribute('indeterminate') || this.hasAttribute('default-indeterminate'))
    );
  }
  set indeterminate(v: unknown) {
    this.#indeterminate = Boolean(v) && v !== 'false';
    this.requestRender();
  }
  get defaultIndeterminate(): boolean {
    return this.hasAttribute('default-indeterminate') || this.hasAttribute('indeterminate');
  }
  set defaultIndeterminate(v: unknown) {
    this.toggleAttribute('default-indeterminate', Boolean(v) && v !== 'false');
  }
  get value(): string {
    return this.getAttribute('value') ?? 'on';
  }
  set value(v: unknown) {
    if (v == null || v === '') this.removeAttribute('value');
    else this.setAttribute('value', String(v));
  }
  get form(): HTMLFormElement | null {
    return this.#internals?.form ?? null;
  }
  focus(options?: FocusOptions): void {
    this.#input.focus(options);
  }
  blur(): void {
    this.#input.blur();
  }
  click(): void {
    this.#input.click();
  }

  // ---- rendering ---------------------------------------------------------------------------------------

  #sync(): void {
    const input = this.#input;
    if (input.checked !== this.checked) input.checked = this.checked;
    input.indeterminate = this.indeterminate;
    if (this.indeterminate) input.setAttribute('aria-checked', 'mixed');
    else input.removeAttribute('aria-checked');
    this.#internals?.setFormValue(this.checked ? this.value : null);
  }

  connectedCallback(): void {
    super.connectedCallback();
    trackTheme(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    untrackTheme(this);
  }

  render(): void {
    const label = this.str('label');
    const disabled = this.flag('disabled');
    const error = this.str('error');
    const details = this.str('details');
    this.watchBreakpoint();
    this.applyColorProps();

    const text = qs(this, '.label-text');
    // s-checkbox shows no asterisk for required; the control is still required.
    renderLabel(text, label, false);
    text.hidden = !label;
    text.classList.toggle('sr', this.str('label-accessibility-visibility') === 'exclusive');

    const choice = qs(this, '.choice');
    choice.classList.toggle('disabled', disabled);
    choice.classList.toggle('error', Boolean(error));
    choice.classList.toggle('admin-next', isAdminNext());
    choice.classList.toggle('has-details', Boolean(error || details));

    const input = this.#input;
    input.name = this.str('name');
    input.value = this.value;
    input.disabled = disabled;
    input.required = this.flag('required');
    input.setAttribute('aria-invalid', String(Boolean(error)));
    const accessibilityLabel = this.str('accessibility-label');
    if (accessibilityLabel) input.setAttribute('aria-label', accessibilityLabel);
    else input.removeAttribute('aria-label');
    this.#sync();
  }
}

export { MCheckbox };

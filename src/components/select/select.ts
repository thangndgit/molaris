// molaris-select: <m-select>, the s-select twin with tone, indicator and loading.
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement, internalsOf } from '../../internal/element.js';
import { FIELD_COLOR_PROPS, FieldController, renderLabel } from '../../internal/field.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';

// =========================================================================================================
// <m-select> ~ <s-select> (admin-next): native <select> stretched invisibly over a styled box; label inside
// the box on touch screens and above it on desktop; s-icon prefix, arrow and error icon.
//   Same attributes as s-select: label, label-accessibility-visibility, name, value, placeholder, disabled,
//   required, details, error, icon; children <s-option>/<s-option-group> (or <option>/<optgroup>).
//   Added: tone, indicator, indicator-label, loading; colors background, border-color, indicator-color.
//   Slot "face" (Molaris): a small visual before the value, such as a color swatch or a thumbnail. The
//   value text always shows; the face is decoration next to it.
//   Form-associated. Events: "input", "change".
// =========================================================================================================
const SELECT_CSS = css`
  .field {
    display: flex;
    flex-direction: column;
    inline-size: 100%;
  }
  .select {
    --s-icon-color§: ${p('color-icon-secondary', '#8a8a8a')};
    position: relative;
    display: grid;
    align-items: center;
    grid-template-columns: 1fr min-content;
    background-color: ${p('color-input-bg-surface', '#fdfdfd')};
    min-block-size: 62px;
    padding-inline: ${p('space-300', '.75rem')};
    border-radius: ${p('border-radius-control', '.5rem')};
    corner-shape: ${p('border-radius-corner-shape', 'normal')};
    box-shadow: ${p('shadow-input', `inset 0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-input-border', '#8a8a8a')}`)};
    color: ${p('color-text', '#303030')};
    font-size: ${p('font-size-input-value', '.8125rem')};
    line-height: ${p('font-line-height-input-value', '1.25rem')};
  }
  .inner {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
  }
  .row {
    display: flex;
    column-gap: ${p('space-100', '.25rem')};
    align-items: center;
    min-inline-size: 0;
  }
  .value {
    flex: 1 1 auto;
    min-inline-size: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* the face slot (Molaris): a swatch or thumbnail a small step before the text, 8px with the row gap */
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
  .placeholder {
    color: ${p('color-text-secondary', '#616161')};
  }
  /* Suggestion actions take the chevron's place, above the invisible native select. */
  .select:has(> .m-suggestion:not([hidden])) {
    grid-template-columns: 1fr auto;
    column-gap: ${p('space-100', '.25rem')};
  }
  .select-arrow {
    display: contents;
    --s-icon-color§: ${p('color-icon-tertiary', '#8a8a8a')};
  }
  .prefix-icon {
    --s-icon-color§: ${p('color-icon', '#4a4a4a')};
  }
  select {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    opacity: 0;
    cursor: pointer;
    font: inherit;
  }
  select:disabled {
    cursor: default;
  }

  @media ${DESKTOP_QUERY} {
    .select {
      padding: ${p('space-150', '.375rem')} ${p('space-200', '.5rem')} ${p('space-150', '.375rem')}
        ${p('space-300', '.75rem')};
      padding-block: calc(
        (
            ${p('height-field-min-block-size', p('height-800', '2rem'))} -
              ${p('font-line-height-body-medium', '1.25rem')}
          ) /
          2
      );
      box-shadow: ${p('shadow-input', `inset 0 0 0 ${p('border-width-0165', '.04125rem')} ${p('color-input-border', '#8a8a8a')}`)};
      min-block-size: ${p('height-field-min-block-size', p('height-800', '2rem'))};
    }
    .select.has-icon {
      padding-inline-start: ${p('space-200', '.5rem')};
    }
    /* As m-color-field's swatch: a 20px face, first in the row before any icon, sits as far from the start
       edge as from the top and bottom of the 32px row. */
    .select:not(.has-icon) .face {
      margin-inline-start: calc(${p('space-300', '.75rem')} / -2);
    }
  }
  .select.label-hidden {
    min-block-size: 44px;
  }
  @media ${DESKTOP_QUERY} {
    .select.label-hidden {
      min-block-size: initial;
    }
  }

  .select:hover:not(.disabled, .error, .loading, :focus-within) {
    --s-icon-color§: ${p('color-icon-secondary-hover', '#616161')};
    background-color: ${p('color-input-bg-surface-hover', '#fafafa')};
    box-shadow: ${p('shadow-input', `inset 0 0 0 ${p('border-width-0165', '.04125rem')} ${p('color-input-border-hover', '#616161')}`)};
  }
  .select:focus-within:not(.error) {
    --s-icon-color§: ${p('color-icon-secondary-active', '#4a4a4a')};
    box-shadow: ${p('shadow-input-focus', `inset 0 0 0 ${p('border-width-050', '.125rem')} ${p('color-border-focus', '#005bd3')}`)};
    outline: 0;
    outline-offset: ${p('border-width-025', '.0625rem')};
    background-color: ${p('color-input-bg-surface-active', '#f7f7f7')};
  }
  @media ${DESKTOP_QUERY} {
    .select:focus-within:not(.error) {
      box-shadow: ${p('shadow-input-focus', `inset 0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-input-border-active', '#1a1a1a')}`)};
      outline: ${p('border-width-outline-input-focus', `${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')}`)};
    }
  }

  .disabled {
    --s-icon-color§: ${p('color-icon-disabled', '#ccc')};
    color: ${p('color-text-disabled', '#b5b5b5')};
    background-color: ${p('color-input-bg-surface', '#fdfdfd')};
    box-shadow: ${p('shadow-input-disabled', 'none')};
    cursor: default;
  }
  .disabled .placeholder {
    color: ${p('color-text-disabled', '#b5b5b5')};
  }
  .disabled .select-arrow,
  .disabled .prefix-icon {
    --s-icon-color§: ${p('color-icon-disabled', '#ccc')};
  }
  .error {
    box-shadow: ${p('shadow-input-critical', `inset 0 0 0 ${p('border-width-050', '.125rem')} ${p('color-border-critical-secondary', '#8e0b21')}`)};
    background-color: ${p('color-bg-surface', '#fff')};
  }
  @media ${DESKTOP_QUERY} {
    .error {
      box-shadow: ${p('shadow-input-critical', `inset 0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border-critical-secondary', '#8e0b21')}`)};
      background-color: ${p('color-input-bg-surface-error', '#fee8eb')};
    }
    .error:focus-within {
      box-shadow: ${p('shadow-input-critical-focus', `inset 0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border-critical-secondary', '#8e0b21')}`)};
      outline: ${p('border-width-outline-input-focus', `${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')}`)};
    }
  }
  .error:hover:not(.disabled, .loading, :focus-within) {
    background-color: ${p('color-input-bg-surface-hover', '#fafafa')};
  }

  label {
    --s-icon-display§: inline-flex;
    --s-icon-vertical-align§: middle;
    font-size: ${p('font-size-input-label-small', '.75rem')};
    font-weight: ${p('font-weight-regular', '450')};
    line-height: ${p('font-line-height-input-label-small', '1rem')};
    color: ${p('color-text-secondary', '#616161')};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-inline-size: 100%;
  }
  label.outside {
    display: none;
  }
  label.inside {
    display: block;
  }
  @media ${DESKTOP_QUERY} {
    label {
      white-space: normal;
      color: ${p('color-text', '#303030')};
    }
    label.outside {
      display: inline-block;
      font-size: ${p('font-size-input-label', '.8125rem')};
      line-height: ${p('font-line-height-input-label', '1.25rem')};
      font-weight: ${p('font-weight-input-label', '450')};
    }
    label.outside:not(.sr) {
      margin-block-end: ${p('space-150', '.375rem')};
    }
    label.inside {
      display: none;
    }
  }
  label.inside.sr {
    display: none !important;
  }
  label.label-disabled {
    color: ${p('color-text-disabled', '#b5b5b5')};
  }
  .field-details {
    margin-block: ${p('space-150', '.375rem')};
  }
  /* Windows high contrast: a transparent border the system paints, and a Highlight ring on focus, as in s-select. */
  @media (forced-colors: active) {
    .select,
    .select.error {
      border: ${p('border-width-050', '.125rem')} solid transparent;
    }
    .select:focus-within {
      border-color: Highlight;
      outline: ${p('border-width-050', '.125rem')} solid Highlight;
    }
  }
`;
defineSheet('select', () => SELECT_CSS);

/** An <s-option> / <option> / group child of the select. */
type OptionSource = Element;

type Resolved = { value: string; text: string; placeholder: boolean };

const optionValue = (el: Element): string =>
  el.getAttribute('value') ?? (el.textContent ?? '').trim();
const optionText = (el: Element): string => (el.textContent ?? '').trim();

class MSelect extends MolarisElement {
  /** @fires input - each change when the user picks an option */
  /** @fires change - when the selection is committed */
  /** @fires suggestionaccept - the user kept a suggested value (detail.edited: by picking another) */
  /** @fires suggestiondismiss - the user turned a suggested value down; cancelable */
  static events = ['input', 'change', 'focus', 'blur', 'suggestionaccept', 'suggestiondismiss'];
  static formAssociated = true;
  static delegatesFocus = true;
  static props: Record<string, PropDef> = {
    label: 'string',
    'label-accessibility-visibility': 'string',
    name: 'string',
    value: 'string',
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
    suggested: 'boolean',
  };
  static colorProps = FIELD_COLOR_PROPS;
  static inheritsTone = true;
  static sheets = ['tones', 'field', 'select', 'suggestion'];
  static template = html` <div class="field">
    <label class="outside" for="select" part="label"></label>
    <div class="select m-box" part="field">
      <div class="inner">
        <label class="inside" for="select"></label>
        <div class="row">
          <span class="face" part="face" hidden><slot name="face"></slot></span
          ><span class="prefix" hidden></span><span class="value" part="value"></span>
        </div>
      </div>
      <span class="m-suggestion" hidden></span>
      <span class="select-arrow"><s-icon type="select" aria-hidden="true"></s-icon></span>
      <select id="select" aria-describedby="details"></select>
      <span class="m-badge" part="indicator" role="img" hidden></span>
    </div>
    <div class="field-details" id="details" part="details" hidden></div>
  </div>`;

  #internals = internalsOf(this);
  #value: string | null = null; // explicit value; null = derive from the options, like s-select
  #observer: MutationObserver | undefined;

  readonly #field: FieldController;

  constructor() {
    super();
    this.#field = new FieldController(this);
    const select = qs<HTMLSelectElement>(this, 'select');
    select.addEventListener('change', (e) => {
      e.stopPropagation();
      this.#value = select.value;
      this.performUpdate();
      this.dispatchEvent(new Event('change', { bubbles: true }));
      // Picking another option makes a suggested value the user's own.
      if (this.flag('suggested')) this.#field.suggestion.accept(true);
    });
    // The native input event is composed: it reaches the host by itself (as in Polaris), value already set.
    select.addEventListener('input', () => {
      this.#value = select.value;
    });
    qs<HTMLSlotElement>(this, 'slot[name="face"]').addEventListener('slotchange', () =>
      this.requestRender(),
    );
  }

  connectedCallback(): void {
    if (this.#value === null && this.hasAttribute('value'))
      this.#value = this.getAttribute('value');
    super.connectedCallback();
    this.#observer = new MutationObserver(() => this.requestRender());
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value', 'selected', 'disabled', 'label'],
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
  }

  attributeChanged(name: string, _oldValue: string | null, value: string | null): void {
    if (name === 'value') this.#value = value;
  }

  formResetCallback(): void {
    this.#value = this.getAttribute('value');
    this.performUpdate();
  }

  formDisabledCallback(disabled: boolean): void {
    this.toggleAttribute('disabled', disabled);
  }

  get value(): string {
    return this.#resolve().value;
  }
  set value(v: unknown) {
    this.#value = v == null ? '' : String(v);
    this.requestRender();
  }
  get form(): HTMLFormElement | null {
    return this.#internals?.form ?? null;
  }
  /** Shows a suggested value with accept and dismiss; a dismiss puts back the current value. */
  suggest(value: unknown): void {
    this.#field.suggestion.suggest(value);
  }

  focus(options?: FocusOptions): void {
    qs<HTMLSelectElement>(this, 'select').focus(options);
  }
  blur(): void {
    qs<HTMLSelectElement>(this, 'select').blur();
  }

  #options(): OptionSource[] {
    // Options that belong to this element, not to a nested select of the same kind.
    return Array.from(this.querySelectorAll('s-option, option')).filter((o) => {
      let n = o.parentElement;
      while (n && n !== this) {
        if (n.localName === this.localName) return false;
        n = n.parentElement;
      }
      return n === this;
    });
  }

  // Same order as s-select: explicit value that matches, [selected], placeholder, first enabled option.
  #resolve(): Resolved {
    const options = this.#options();
    if (this.#value) {
      const match = options.find((o) => optionValue(o) === this.#value);
      if (match) return { value: this.#value, text: optionText(match), placeholder: false };
    }
    if (this.#value === null) {
      const selected = options.find((o) => o.hasAttribute('selected'));
      if (selected)
        return { value: optionValue(selected), text: optionText(selected), placeholder: false };
    }
    const placeholder = this.str('placeholder');
    if (placeholder) return { value: '', text: placeholder, placeholder: true };
    const first = options.find(
      (o) =>
        !o.hasAttribute('disabled') && !o.closest('s-option-group[disabled], optgroup[disabled]'),
    );
    return first
      ? { value: optionValue(first), text: optionText(first), placeholder: false }
      : { value: '', text: '', placeholder: false };
  }

  #buildNative(current: Resolved): void {
    const select = qs<HTMLSelectElement>(this, 'select');
    const out: (HTMLOptionElement | HTMLOptGroupElement)[] = [];
    if (current.placeholder) {
      const o = document.createElement('option');
      o.value = '';
      o.disabled = true;
      o.hidden = true;
      o.textContent = current.text;
      out.push(o);
    }
    const walk = (parent: Element, into: (HTMLOptionElement | HTMLOptGroupElement)[]): void => {
      for (const child of parent.children) {
        const tag = child.localName;
        if (tag === 's-option' || tag === 'option') {
          const o = document.createElement('option');
          o.value = optionValue(child);
          o.textContent = optionText(child);
          o.disabled = child.hasAttribute('disabled');
          into.push(o);
        } else if (tag === 's-option-group' || tag === 'optgroup') {
          const g = document.createElement('optgroup');
          g.label = child.getAttribute('label') || '';
          g.disabled = child.hasAttribute('disabled');
          const kids: (HTMLOptionElement | HTMLOptGroupElement)[] = [];
          walk(child, kids);
          g.append(...kids);
          into.push(g);
        }
      }
    };
    walk(this, out);
    select.replaceChildren(...out);
    select.value = current.value;
  }

  render(): void {
    const label = this.str('label');
    const hiddenLabel = this.str('label-accessibility-visibility') === 'exclusive';
    const disabled = this.flag('disabled');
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
    qs(this, '.face').hidden = !slotted.some(
      (n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '',
    );

    const current = this.#resolve();
    const value = qs(this, '.value');
    value.textContent = current.text;
    value.classList.toggle('placeholder', current.placeholder);
    this.#buildNative(current);

    const select = qs<HTMLSelectElement>(this, 'select');
    select.disabled = disabled;
    select.name = this.str('name') || label;
    select.setAttribute('aria-required', String(this.flag('required')));
    select.setAttribute('aria-invalid', String(Boolean(error)));
    if (label) select.removeAttribute('aria-label');
    else select.setAttribute('aria-label', this.str('indicator-label') || this.str('placeholder'));

    this.#internals?.setFormValue(current.value);
  }
}

export { MSelect };

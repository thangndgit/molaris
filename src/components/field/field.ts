// molaris-field: <m-field>, the box of a text field around any control, to build inputs Polaris doesn't have.
//
//   <m-field label="Border" details="Width and style">
//     <span slot="face" class="swatch"></span>
//     <input value="303030" />
//     <span slot="foot">px</span>
//     <m-select-trigger slot="foot" label="Style">…</m-select-trigger>
//   </m-field>
//
//   default slot   the control: an input, textarea, select, contenteditable or any focusable element (a native
//                  input, textarea or select is drawn flat by the field). The first focusable element is the
//                  `control`: the label and clicks on the empty box focus it, and it gets the label as
//                  aria-label (unless it has one) and aria-invalid while there is an error.
//   slot="face"     a small visual before the control (a swatch, an icon, a thumbnail, up to 20px tall), as in
//                  m-select and m-select-trigger. On desktop it sits as far from the start edge as from the
//                  top and bottom, like m-color-field's swatch.
//   slot="foot"     after the control, in order: text or icons (a unit such as "px", in the secondary text
//                  color, beside the value) and controls (a button, a toolbar, an m-select-trigger drawn flat),
//                  which stand as tall as the box. When the last item is a control it reaches the box's end.
//   slot="toolbar" a bar along the top of the box, behind a divider: an m-toolbar for an editor.
//   label, label-accessibility-visibility, details, error, required, disabled, read-only, tone, indicator,
//   indicator-label, loading   as in m-text-field.
//   padding        "base" (default) or "none", for controls that pad themselves (an editor surface).
//   name / value   the field submits `value` under `name`; set them from the control's events. A control with its
//                  own name submits itself instead.
// The box shows focus while focus is inside the default slot, not when it's in the toolbar or the foot.
import { defineSheet, p, DESKTOP_QUERY } from '../../internal/core.js';
import { MolarisElement, internalsOf } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { FIELD_COLOR_PROPS, FieldController, renderLabel } from '../../internal/field.js';
import { qs } from '../../internal/dom.js';
import { css } from '../../internal/literals.js';
import { SR_CSS } from '../button-select/button-select.js';

defineSheet(
  'm-field',
  () => css`
    :host {
      display: block;
    }
    :host([hidden]) {
      display: none !important;
    }
    .sr {
      ${SR_CSS}
    }
    .field {
      display: flex;
      flex-direction: column;
      inline-size: 100%;
      color: ${p('color-text', '#303030')};
    }
    label.outside {
      display: inline-block;
      margin-block-end: ${p('space-150', '.375rem')};
      font-size: ${p('font-size-input-label', '.8125rem')};
      line-height: ${p('font-line-height-input-label', '1.25rem')};
      font-weight: ${p('font-weight-input-label', '450')};
    }
    label.outside.sr {
      ${SR_CSS}
    }
    label.outside[hidden] {
      display: none;
    }
    label.label-disabled {
      color: ${p('color-text-disabled', '#b5b5b5')};
    }
    .boxwrap {
      position: relative;
    }
    .box {
      --bw: ${p('border-width-025', '.0625rem')};
      --s-icon-color§: ${p('color-icon-secondary', '#8a8a8a')};
      position: relative;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      background-color: ${p('color-input-bg-surface', '#fdfdfd')};
      box-shadow: ${p('shadow-input', `inset 0 0 0 var(--bw) ${p('color-input-border', '#8a8a8a')}`)};
      border-radius: ${p('border-radius-control', '.5rem')};
      corner-shape: ${p('border-radius-corner-shape', 'normal')};
      overflow: hidden;
      font-size: ${p('font-size-input-value', '.8125rem')};
      line-height: ${p('font-line-height-input-value', '1.25rem')};
      cursor: text;
    }
    .toolbar {
      display: flex;
      align-items: center;
      min-block-size: 0;
      /* Inside the box, above the control, as in the admin's rich text editor: no band, no divider. */
      padding: ${p('space-200', '.5rem')} ${p('space-300', '.75rem')} 0;
      cursor: default;
    }
    .toolbar[hidden] {
      display: none;
    }
    /* The toolbar spans the box, so its end items reach the inline end. */
    .toolbar ::slotted(*) {
      flex: 1 1 auto;
      min-inline-size: 0;
    }
    .main {
      display: flex;
      align-items: stretch;
      flex: 1 1 auto;
      min-block-size: 2.75rem;
    }
    .content {
      display: flex;
      align-items: center;
      gap: ${p('space-200', '.5rem')};
      flex: 1 1 auto;
      min-inline-size: 0;
      padding-inline: ${p('space-300', '.75rem')};
    }
    :host([padding='none']) .content {
      padding: 0;
    }
    :host([padding='none']) .face {
      padding-inline-start: ${p('space-300', '.75rem')};
    }
    :host([padding='none']) .foot {
      padding-inline-end: ${p('space-300', '.75rem')};
    }
    .face,
    .foot {
      display: inline-flex;
      align-items: center;
      gap: ${p('space-100', '.25rem')};
      flex: 0 0 auto;
      color: ${p('color-text-secondary', '#616161')};
      white-space: nowrap;
    }
    .face[hidden],
    .foot[hidden] {
      display: none;
    }
    /* The face holds a small visual, up to 20px tall, as in m-select. */
    ::slotted([slot='face']) {
      display: block;
      max-block-size: 1.25rem;
    }
    .control {
      display: flex;
      align-items: center;
      flex: 1 1 auto;
      min-inline-size: 0;
      align-self: stretch;
    }
    ::slotted(:not([slot])) {
      flex: 1 1 auto;
      min-inline-size: 0;
    }
    /* The field draws the box, so the control inside is flat. !important: page and theme styles for inputs
       (borders, focus rings, heights) would otherwise win over ::slotted. */
    ::slotted(:is(input, textarea, select, [contenteditable])) {
      -webkit-appearance: none !important;
      appearance: none !important;
      box-sizing: border-box !important;
      inline-size: 100% !important;
      min-inline-size: 0 !important;
      block-size: auto !important;
      max-inline-size: none !important;
      margin: 0 !important;
      border: 0 !important;
      border-radius: 0 !important;
      outline: 0 !important;
      box-shadow: none !important;
      background: transparent !important;
      color: inherit !important;
      font: inherit !important;
      letter-spacing: inherit !important;
      line-height: inherit !important;
      text-align: start;
    }
    ::slotted(:is(input, select)) {
      padding: 0 !important;
    }
    /* An editor keeps its own inline padding (padding="none" fields). */
    ::slotted(:is(textarea, [contenteditable])) {
      padding-block: ${p('space-150', '.375rem')};
      white-space: pre-wrap;
      resize: none !important;
      cursor: text;
    }
    /* The foot also takes controls (a select, a toolbar, buttons): they stand as tall as the box at its end,
       nothing dividing them from the value. When the last one is a control the content drops its end padding,
       so a select reaches the edge. */
    .foot {
      align-self: stretch;
    }
    ::slotted([slot='foot']) {
      flex: 0 0 auto;
      box-sizing: border-box;
    }
    ::slotted(:is(m-select-trigger, m-select, s-select, select)[slot='foot']) {
      align-self: stretch;
    }
    ::slotted(:is(m-toolbar, m-toolbar-button, s-button, button, s-clickable)[slot='foot']) {
      align-self: center;
      cursor: default;
    }
    .content.edge {
      padding-inline-end: 0;
    }
    :host([padding='none']) .foot.flush {
      padding-inline-end: 0;
    }
    .foot.pad,
    :host([padding='none']) .foot.pad {
      padding-inline-end: ${p('space-100', '.25rem')};
    }
    /* Every state uses the same tokens and fallbacks as m-text-field (shadow-input, shadow-input-focus, the focus
       outline), so the field rests, hovers, focuses and errors exactly like one. .focused stands in for
       :has(input:focus), which can't see the slotted control. */
    .box.disabled {
      --s-icon-color§: ${p('color-icon-disabled', '#ccc')};
      color: ${p('color-text-disabled', '#b5b5b5')};
      background-color: ${p('color-input-bg-surface', '#fdfdfd')};
      box-shadow: ${p('shadow-input-disabled', 'none')};
      cursor: default;
    }
    .box.read-only {
      background-color: ${p('color-bg-surface-disabled', 'rgba(0,0,0,.05)')};
      box-shadow: none;
      color: ${p('color-text-secondary', '#616161')};
    }
    .box.error {
      box-shadow: ${p('shadow-input-critical', `inset 0 0 0 ${p('border-width-050', '.125rem')} ${p('color-border-critical-secondary', '#8e0b21')}`)};
    }
    .box.focused {
      --s-icon-color§: ${p('color-icon-secondary-active', '#4a4a4a')};
      background-color: ${p('color-input-bg-surface-active', '#f7f7f7')};
      box-shadow: ${p('shadow-input-focus', `inset 0 0 0 ${p('border-width-050', '.125rem')} ${p('color-border-focus', '#005bd3')}`)};
      outline: 0;
    }
    .box.read-only.focused {
      background-color: ${p('color-bg-surface-disabled', 'rgba(0,0,0,.05)')};
      box-shadow: none;
    }
    .box.error:hover:not(.disabled, .read-only, .focused) {
      background-color: ${p('color-input-bg-surface-hover', '#fafafa')};
    }
    /* Touch screens: the label sits inside the box, above the value, as in m-text-field; an empty input drops it
       onto the value line. The label keeps its 1rem height, so nothing moves. */
    label.inside {
      display: block;
      position: relative;
      grid-column: 1 / -1;
      grid-row: 1;
      block-size: ${p('height-400', '1rem')};
      font-size: ${p('font-size-input-label-small', '.75rem')};
      line-height: ${p('font-line-height-input-label-small', '1rem')};
      color: ${p('color-text-secondary', '#616161')};
      pointer-events: none;
      transition-property: font-size, line-height, transform;
      transition-duration: ${p('motion-duration-150', '150ms')};
      transition-timing-function: ${p('motion-ease-in-out', 'cubic-bezier(.42,0,.58,1)')};
    }
    label.inside[hidden] {
      display: none;
    }
    label.inside > span {
      position: absolute;
      inset-block-start: 0;
      inset-inline: 0;
      overflow: clip;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .content.stacked {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-content: center;
      gap: 0;
    }
    .content.stacked .face {
      grid-column: 1;
      grid-row: 2;
      margin-inline-end: ${p('space-200', '.5rem')};
    }
    .content.stacked .control {
      grid-column: 2;
      grid-row: 2;
    }
    .content.stacked .foot {
      grid-column: 3;
      grid-row: 2;
      margin-inline-start: ${p('space-200', '.5rem')};
    }
    /* A control at the end of the foot stands as tall as the box: the label and value lines sit in the middle rows. */
    .content.stacked.edge {
      grid-template-rows: 1fr auto auto 1fr;
      align-content: stretch;
    }
    .content.stacked.edge label.inside {
      grid-column: 1 / 3;
      grid-row: 2;
    }
    .content.stacked.edge .face,
    .content.stacked.edge .control {
      grid-row: 3;
    }
    .content.stacked.edge .foot {
      grid-row: 1 / -1;
    }
    .box.inside .main {
      min-block-size: calc(${p('height-1600', '4rem')} - ${p('height-050', '.125rem')});
    }
    .content.float label.inside {
      font-size: ${p('font-size-input-label', '.8125rem')};
      line-height: ${p('font-line-height-input-label', '1.25rem')};
      transform: translateY(66%);
    }
    @media (prefers-reduced-motion: reduce) {
      label.inside {
        transition: none;
      }
    }
    .field-details {
      margin-block-start: ${p('space-150', '.375rem')};
    }
    @media ${DESKTOP_QUERY} {
      /* As m-color-field's swatch: a 20px face in the 32px row sits as far from the start edge as from the top and bottom. */
      .face {
        margin-inline-start: calc(${p('space-300', '.75rem')} / -2);
      }
      .box {
        --bw: ${p('border-width-0165', '.04125rem')};
        font-size: ${p('font-size-body-medium', '.8125rem')};
        line-height: ${p('font-line-height-body-medium', '1.25rem')};
      }
      .main {
        min-block-size: ${p('height-field-min-block-size', p('height-800', '2rem'))};
      }
      .box.error {
        background-color: ${p('color-input-bg-surface-error', '#fee8eb')};
        box-shadow: ${p('shadow-input-critical', `inset 0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border-critical-secondary', '#8e0b21')}`)};
      }
      .box:hover:not(.disabled, .error, .read-only, .loading, .focused) {
        --s-icon-color§: ${p('color-icon-secondary-hover', '#616161')};
        background-color: ${p('color-input-bg-surface-hover', '#fafafa')};
        box-shadow: ${p('shadow-input', `inset 0 0 0 var(--bw) ${p('color-input-border-hover', '#616161')}`)};
      }
      .box.focused {
        --bw: ${p('border-width-025', '.0625rem')};
        box-shadow: ${p('shadow-input-focus', `inset 0 0 0 var(--bw) ${p('color-input-border-active', '#1a1a1a')}`)};
        outline: ${p('border-width-outline-input-focus', `${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')}`)};
        outline-offset: ${p('border-width-025', '.0625rem')};
      }
      .box.error.focused {
        background-color: ${p('color-input-bg-surface-error', '#fee8eb')};
        box-shadow: ${p('shadow-input-critical-focus', p('shadow-input-critical', `inset 0 0 0 var(--bw) ${p('color-border-critical-secondary', '#8e0b21')}`))};
      }
    }
  `,
);

export const FOCUSABLE =
  'input,textarea,select,button,[contenteditable]:not([contenteditable="false"]),[tabindex]:not([tabindex="-1"])';
/** Controls in the foot: they stand as tall as the box and don't take clicks meant for the control. */
const SELECTS = 'm-select-trigger, m-select, s-select, select';
const EDGE = `${SELECTS}, m-toolbar, m-toolbar-button, s-button, button, s-clickable`;

const template = `<div class="field"><label class="outside" id="label" part="label"></label><div class="boxwrap"><div class="box m-box" part="field"><div class="toolbar" part="toolbar" hidden><slot name="toolbar"></slot></div><div class="main"><div class="content" part="content"><label class="inside" part="label-inside" aria-hidden="true" hidden><span></span></label><span class="face" part="face" hidden><slot name="face"></slot></span><div class="control"><slot></slot></div><span class="foot" part="foot" hidden><slot name="foot"></slot></span></div></div></div><span class="m-badge" part="indicator" role="img" hidden></span></div><div class="field-details" id="details" part="details" hidden></div></div>`;

class MField extends MolarisElement {
  static formAssociated = true;
  static props: Record<string, PropDef> = {
    label: 'string',
    'label-accessibility-visibility': { type: 'string', default: 'visible' },
    name: 'string',
    value: 'string',
    disabled: 'boolean',
    'read-only': 'boolean',
    required: 'boolean',
    details: 'string',
    error: 'string',
    padding: { type: 'string', default: 'base' },
    'label-placement': { type: 'string', default: 'auto' },
    tone: 'string',
    indicator: 'boolean',
    'indicator-label': 'string',
    loading: 'boolean',
  };
  static inheritsTone = true;
  static colorProps = FIELD_COLOR_PROPS;
  static sheets = ['tones', 'field', 'm-field'];
  static template = template;

  declare value: string;

  #internals = internalsOf(this);

  constructor() {
    super();
    // Details, error, indicator and loading, as every Molaris field.
    new FieldController(this);
    for (const slot of this.root.querySelectorAll('slot')) {
      slot.addEventListener('slotchange', () => {
        this.#wire();
        this.requestRender();
      });
    }
    qs(this, 'label.outside').addEventListener('click', () => this.focus());
    // A click on the empty part of the box focuses the control, as on a text field.
    qs(this, '.content').addEventListener('click', (event) => {
      if (this.flag('disabled')) return;
      const path = event.composedPath();
      const control = this.#control();
      if (
        control &&
        !path.includes(control) &&
        !path.some((n) => n instanceof Element && n.matches(FOCUSABLE)) &&
        !path.some((n) => n instanceof Element && n.slot === 'foot' && n.matches(EDGE))
      )
        control.focus();
    });
    this.addEventListener('focusin', () => this.#syncFocus());
    this.addEventListener('focusout', () => queueMicrotask(() => this.#syncFocus()));
    this.addEventListener('input', () => this.#syncLabel());
    this.addEventListener('change', () => this.#syncLabel());
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.#wire();
  }

  formResetCallback(): void {
    this.requestRender();
  }

  formDisabledCallback(disabled: boolean): void {
    this.toggleAttribute('disabled', disabled);
  }

  /** The first focusable element of the default slot: the control the label and the box focus. */
  get control(): HTMLElement | null {
    return this.#control();
  }

  focus(options?: FocusOptions): void {
    this.#control()?.focus(options);
  }

  #controlNodes(): Element[] {
    return (qs(this, '.control slot') as HTMLSlotElement).assignedElements({ flatten: true });
  }

  #control(): HTMLElement | null {
    for (const node of this.#controlNodes()) {
      if (node.matches(FOCUSABLE)) return node as HTMLElement;
      const inner = node.querySelector<HTMLElement>(FOCUSABLE);
      if (inner) return inner;
      if (node.shadowRoot?.delegatesFocus) return node as HTMLElement;
    }
    return null;
  }

  /** Focus inside the control (through shadow roots) draws the focused box. */
  #syncFocus(): void {
    const active = document.activeElement;
    const on = this.#controlNodes().some((node) => {
      let el: Element | null = active;
      while (el) {
        if (node === el || node.contains(el)) return true;
        el = ((el.getRootNode() as ShadowRoot).host as Element | undefined) ?? null;
      }
      return false;
    });
    qs(this, '.box').classList.toggle('focused', on && !this.flag('disabled'));
    this.#syncLabel();
  }

  /**
   * Touch screens, label inside: an empty, unfocused input shows the label on its line instead of the
   * placeholder, which is kept aside and put back on focus. Not with a face or foot, as with a prefix or suffix in m-text-field.
   */
  #syncLabel(): void {
    const content = qs(this, '.content');
    const control = this.#control();
    const input = control instanceof HTMLInputElement ? control : null;
    // Controls in the foot don't count: only text or icons there keep the label above the value.
    const affix =
      !qs(this, '.face').hidden ||
      (qs(this, '.foot slot') as HTMLSlotElement)
        .assignedNodes({ flatten: true })
        .some((n) =>
          n instanceof Element ? !n.matches(EDGE) : (n.textContent ?? '').trim() !== '',
        );
    const float = Boolean(
      content.classList.contains('stacked') &&
      input &&
      !input.value &&
      !affix &&
      !qs(this, '.box').classList.contains('focused'),
    );
    content.classList.toggle('float', float);
    if (!input) return;
    if (float && input.hasAttribute('placeholder')) {
      input.dataset.mPlaceholder = input.getAttribute('placeholder')!;
      input.removeAttribute('placeholder');
    } else if (!float && input.dataset.mPlaceholder !== undefined) {
      input.setAttribute('placeholder', input.dataset.mPlaceholder);
      delete input.dataset.mPlaceholder;
    }
  }

  #wire(): void {
    const control = this.#control();
    if (!control) return;
    const label = this.str('label');
    if (label && !control.hasAttribute('aria-label') && !control.hasAttribute('aria-labelledby'))
      control.setAttribute('aria-label', label);
  }

  render(): void {
    const label = this.str('label');
    const disabled = this.flag('disabled');
    this.applyColorProps();
    const labelEl = qs(this, 'label.outside') as HTMLLabelElement;
    renderLabel(labelEl, label, this.flag('required'));
    labelEl.hidden = !label;
    labelEl.classList.toggle('sr', this.str('label-accessibility-visibility') === 'exclusive');
    labelEl.classList.toggle('label-disabled', disabled);
    const filled = (name: string): boolean =>
      (qs(this, `slot[name="${name}"]`) as HTMLSlotElement)
        .assignedNodes({ flatten: true })
        .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
    qs(this, '.toolbar').hidden = !filled('toolbar');
    qs(this, '.face').hidden = !filled('face');
    qs(this, '.foot').hidden = !filled('foot');
    // A control last in the foot reaches the box's end: flush for a select, a small step for a button or toolbar.
    const feet = (qs(this, '.foot slot') as HTMLSlotElement).assignedElements({ flatten: true });
    const last = feet[feet.length - 1];
    const edge = Boolean(last?.matches(EDGE));
    const flush = edge && Boolean(last?.matches(SELECTS));
    qs(this, '.content').classList.toggle('edge', edge);
    qs(this, '.foot').classList.toggle('flush', flush);
    qs(this, '.foot').classList.toggle('pad', edge && !flush);
    const box = qs(this, '.box');
    box.classList.toggle('disabled', disabled);
    // Touch screens put the label inside the box, as m-text-field; label-placement="outside" keeps it above.
    // Editors (a toolbar, padding="none") keep it above.
    const inside =
      !this.watchBreakpoint() &&
      Boolean(label) &&
      this.str('label-accessibility-visibility') !== 'exclusive' &&
      this.str('label-placement') !== 'outside' &&
      this.str('padding') !== 'none' &&
      qs(this, '.toolbar').hidden;
    const insideLabel = qs(this, 'label.inside');
    renderLabel(insideLabel.firstElementChild as HTMLElement, label, this.flag('required'));
    insideLabel.hidden = !inside;
    insideLabel.classList.toggle('label-disabled', disabled);
    if (inside) labelEl.hidden = true;
    qs(this, '.content').classList.toggle('stacked', inside);
    box.classList.toggle('inside', inside);
    box.classList.toggle('read-only', this.flag('read-only'));
    box.classList.toggle('error', Boolean(this.str('error')));
    const control = this.#control();
    if (control) {
      if (this.str('error')) control.setAttribute('aria-invalid', 'true');
      else if (control.getAttribute('aria-invalid') === 'true')
        control.removeAttribute('aria-invalid');
    }
    this.#internals?.setFormValue(this.str('name') && !disabled ? this.str('value') : null);
    this.#syncFocus();
  }
}

export { MField };

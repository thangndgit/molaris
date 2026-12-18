// molaris-choice: <m-choice>, a radio that works on its own, without an s-choice-list around it.
// It is also the item of m-choice-list, beside s-choice: the list reads its value, checked, disabled and label.
//
//   <m-choice name="placement" value="product" checked>Product page swatches</m-choice>
//   <m-choice name="placement" value="card">Product card swatches</m-choice>
//
// s-choice only works inside s-choice-list. m-choice is for hand-built forms where the options sit in
// different places: a setup guide whose options each show a preview, a choice inside each card of a grid,
// options split by a heading or other content.
//
// m-choice is m-checkbox drawn and behaving as a radio, so it shares its API and look (label, details, error,
// required, disabled, name, value, checked and default-checked, tone, loading, form-associated) and adds:
//   children        the label, like s-choice (or use the label attribute)
//   slot="details"           help text under the label
//   slot="selected-content"  shown under the label only while the choice is checked
//   grouping        (the inner control is a checkbox with role="radio")
//                   choices with the same name in the same document or shadow root, and the same form, are one
//                   group: checking one unchecks the others; the input and change events fire on the choice that
//                   became checked; the arrow keys move and select within the group (wrapping, skipping
//                   disabled ones) and only one choice of the group is in the tab order; each input reports its
//                   position in the group (aria-posinset/aria-setsize). Without a name a choice is a group of one.
//   required        on any choice of a group makes the group invalid (valueMissing) until one is checked.
//   selected        property alias of checked, for code written for s-choice.
// For an independent on/off option, use m-checkbox.
import { p, defineSheet } from '../../internal/core.js';
import { internalsOf } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { css, html } from '../../internal/literals.js';
import { MCheckbox } from '../checkbox/checkbox.js';
import { t } from '../../internal/i18n.js';

const CHOICE_CSS = css`
  /* Polaris' radio: 14px with a 1px margin at rest, 16px once checked, and a white center that shrinks from
   93.75% to 50%, so the dark ring grows in. */
  .box,
  input:is(:checked, :indeterminate):not(:disabled) + .box {
    border-radius: 50%;
  }
  .box {
    transition-property: background-color, box-shadow, inline-size, block-size, margin;
  }
  /* As s-choice's radio: the box itself is clear and the center (its ::after there) paints the fill at 93.75%,
     shrinking to 75% while pressed; once checked the box takes the fill and the center the icon color. */
  input:not(:checked, :disabled) + .box {
    background-color: transparent;
  }
  .dot {
    inline-size: 100%;
    block-size: 100%;
    border-radius: 50%;
    background: var(--c-bg);
    transform: scale(0.9375);
    transition: transform ${p('motion-duration-150', '150ms')}
      ${p('motion-ease-out', 'cubic-bezier(.19,.91,.38,1)')};
  }
  .choice:not(.disabled, .loading):active input:not(:checked) + .box .dot {
    transform: scale(0.75);
  }
  input:checked + .box .dot {
    background: var(--c-icon);
    transform: scale(0.5);
  }
  input:disabled + .box {
    box-shadow: ${p('shadow-input-disabled', 'none')};
  }
  input:disabled + .box .dot {
    background: transparent;
  }
  @media (prefers-reduced-motion: reduce) {
    .dot,
    .box {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    input:checked + .box .dot {
      background: Canvas;
    }
  }

  .extra {
    display: flex;
    flex-direction: column;
  }

  /* help text sits under the label like Polaris' choice details: 12/16, aligned with the label */
  .slot-box {
    padding-inline-start: calc(${p('space-500', '1.25rem')} + ${p('space-200', '.5rem')});
    padding-block-end: ${p('space-100', '.25rem')};
    color: ${p('color-text-secondary', 'rgba(97,97,97,1)')};
    font-size: ${p('font-size-275', '.75rem')};
    line-height: ${p('font-line-height-300', '1rem')};
  }
  .slot-box.selected {
    color: inherit;
    font-size: ${p('font-size-body-medium', '.8125rem')};
    line-height: ${p('font-line-height-body-medium', '1.25rem')};
    padding-block: ${p('space-100', '.25rem')} ${p('space-200', '.5rem')};
  }
  @media (min-width: 48rem), (pointer: fine) {
    .slot-box {
      padding-inline-start: calc(${p('space-400', '1rem')} + ${p('space-200', '.5rem')});
    }
  }
`;
defineSheet('choice', () => CHOICE_CSS);

const template = html` <div class="checkbox-field">
  <label class="choice m-box" part="choice">
    <span class="control">
      <input id="control" type="checkbox" role="radio" aria-describedby="details slotted-details" />
      <span class="box" part="box"><span class="dot"></span></span>
    </span>
    <span class="label-text" part="label"></span>
    <span class="label-content" part="label-content"><slot></slot></span>
  </label>
  <div class="field-details" id="details" part="details" hidden></div>
  <div class="extra">
    <div class="slot-box" id="slotted-details" part="slotted-details" hidden>
      <slot name="details"></slot>
    </div>
    <div class="slot-box selected" part="selected-content" hidden>
      <slot name="selected-content"></slot>
    </div>
  </div>
</div>`;

const NEXT_KEYS = new Set(['ArrowDown', 'ArrowRight']);
const PREV_KEYS = new Set(['ArrowUp', 'ArrowLeft']);

class MChoice extends MCheckbox {
  static sheets = [...MCheckbox.sheets, 'choice'];
  static template = template;
  // A radio has no indeterminate state.
  static props: Record<string, PropDef> = Object.fromEntries(
    Object.entries(MCheckbox.props).filter(([name]) => !name.includes('indeterminate')),
  );

  #internals = internalsOf(this);

  constructor() {
    super();
    const input = this.#input;
    // The inner control is a checkbox with role="radio": a lone native radio in its own shadow root matches
    // :indeterminate while unchecked, and it can't group with radios in other shadow roots anyway. A checked
    // choice can't be unchecked by the user, like a radio.
    input.addEventListener('click', (event) => {
      if (!input.checked) event.preventDefault();
    });
    // Capture runs before m-checkbox's own listener: the others are unchecked before the input event goes out.
    input.addEventListener('input', () => this.#claim(), { capture: true });
    // After m-checkbox's listener has stored the new state.
    input.addEventListener('input', () => {
      this.#syncGroup();
      this.requestRender();
    });
    input.addEventListener('keydown', (event) => this.#onKeydown(event));
    for (const slot of this.root.querySelectorAll('slot')) {
      slot.addEventListener('slotchange', () => this.requestRender());
    }
  }

  get #input(): HTMLInputElement {
    return this.$('#control') as HTMLInputElement;
  }

  #lastRoot: Document | ShadowRoot | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    // A choice that joins a group changes who is tabbable and the group's size.
    for (const other of this.group()) if (other !== this) other.requestRender();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    const name = this.str('name');
    const root = this.#lastRoot;
    if (!name || !root) return;
    for (const other of MChoice.#query(root, this.localName, name)) other.requestRender();
  }

  static #query(root: Document | ShadowRoot, tag: string, name: string): MChoice[] {
    return [...root.querySelectorAll(`${tag}[name="${CSS.escape(name)}"]`)].filter(
      (el): el is MChoice => el instanceof MChoice,
    );
  }

  /** The choices this one is grouped with, itself included, in document order. */
  group(): MChoice[] {
    const name = this.str('name');
    if (!name || !this.isConnected) return [this];
    const root = this.getRootNode() as Document | ShadowRoot;
    this.#lastRoot = root;
    const form = this.form;
    return MChoice.#query(root, this.localName, name).filter((el) => el.form === form);
  }

  get checked(): boolean {
    return super.checked;
  }
  set checked(v: unknown) {
    super.checked = v;
    if (this.checked) this.#uncheckOthers();
    this.#syncGroup();
  }
  get selected(): boolean {
    return this.checked;
  }
  set selected(v: unknown) {
    this.checked = v;
  }

  /** A user check: take the state before the group syncs, so the sync doesn't undo the click. */
  #claim(): void {
    if (this.#input.checked) super.checked = true;
    this.#uncheckOthers();
  }

  #uncheckOthers(): void {
    for (const other of this.group()) {
      if (other !== this && other.checked) other.checked = false;
    }
  }

  /** Tab stop, position, checked state and validity of every choice in the group, right away. */
  #syncGroup(): void {
    const group = this.group();
    for (const el of group) el.#syncState(group);
  }

  #syncState(group: MChoice[]): void {
    const input = this.#input;
    const checked = group.find((el) => el.checked);
    // Roving tab stop: the checked choice, else the first enabled one.
    const tabStop =
      checked && !checked.flag('disabled') ? checked : group.find((el) => !el.flag('disabled'));
    input.tabIndex = tabStop === this ? 0 : -1;
    // The control and the submitted value follow at once, so a form read right after a change is current.
    if (input.checked !== this.checked) input.checked = this.checked;
    this.#internals?.setFormValue(this.checked ? this.value : null);
    input.setAttribute('aria-checked', String(this.checked));
    if (group.length > 1) {
      input.setAttribute('aria-posinset', String(group.indexOf(this) + 1));
      input.setAttribute('aria-setsize', String(group.length));
    } else {
      input.removeAttribute('aria-posinset');
      input.removeAttribute('aria-setsize');
    }
    // required on the inner control would make every choice demand to be checked; the group decides instead.
    input.required = false;
    const required = group.some((el) => el.flag('required'));
    if (required) input.setAttribute('aria-required', 'true');
    else input.removeAttribute('aria-required');
    if (required && !checked) {
      this.#internals?.setValidity(
        { valueMissing: true },
        t('molaris.choice.valueMissing', 'Select one of these options.'),
        input,
      );
    } else {
      this.#internals?.setValidity({});
    }
    input.setAttribute('role', 'radio');
  }

  #onKeydown(event: KeyboardEvent): void {
    const step = NEXT_KEYS.has(event.key) ? 1 : PREV_KEYS.has(event.key) ? -1 : 0;
    if (!step) return;
    const group = this.group();
    if (group.length < 2) return;
    event.preventDefault();
    const rtl = getComputedStyle(this).direction === 'rtl';
    const dir = rtl && (event.key === 'ArrowLeft' || event.key === 'ArrowRight') ? -step : step;
    const start = group.indexOf(this);
    for (let i = 1; i < group.length; i++) {
      const next = group[(start + dir * i + group.length * i) % group.length]!;
      if (next.flag('disabled') || next.flag('loading')) continue;
      next.focus();
      if (!next.checked) {
        next.checked = true;
        next.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        next.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return;
    }
  }

  render(): void {
    super.render();
    const filled = (name: string): boolean =>
      [...this.children].some((el) => el.getAttribute('slot') === name);
    const labelled = [...this.childNodes].some(
      (n) =>
        (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) ||
        (n.nodeType === Node.ELEMENT_NODE && !(n as Element).hasAttribute('slot')),
    );
    (this.$('.label-content') as HTMLElement).hidden = !labelled;
    (this.$('#slotted-details') as HTMLElement).hidden = !filled('details');
    (this.$('[part="selected-content"]') as HTMLElement).hidden =
      !filled('selected-content') || !this.checked;
    this.#syncState(this.group());
  }
}

export { MChoice };

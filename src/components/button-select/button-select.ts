// molaris-button-select: <m-button-select>, a select that shows its options as a segmented control when they fit.
//
//   <m-button-select label="Alignment" name="align" value="center">
//     <s-option value="left">Left</s-option>
//     <s-option value="center">Center</s-option>
//     <s-option value="right">Right</s-option>
//   </m-button-select>
//
// Children are s-option (or option) elements, as in m-select: value, selected, disabled, accessibility-label; the
// text is the label. Molaris reads an `icon` attribute too: that option shows the icon only, with its text as the
// accessible name and tooltip.
//
// layout="auto" (default) measures the options on every resize (never on scroll): when they fit the width, they
// show as a segmented control (role radiogroup; ←/→/↑/↓, Home and End pick, as radios do); when they don't, the
// field turns into m-select's own box with a native select, so both looks share the label, details and error.
// layout="buttons" or "select" fixes the look. inline-size="fill" stretches the segments to equal widths across
// the field (and measures them that way). currentLayout says which look shows; "layoutchange" fires on a switch.
//
// API: label, label-accessibility-visibility, name, value, disabled, required, details, error, layout,
// inline-size; events input and change; form-associated.
import { defineSheet, p, DESKTOP_QUERY } from '../../internal/core.js';
import { MolarisElement, internalsOf } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { FieldController, renderLabel } from '../../internal/field.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';

export const SR_CSS =
  'position:absolute!important;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0';
export const FONT = p(
  'font-family-sans',
  "Inter,-apple-system,BlinkMacSystemFont,'San Francisco','Segoe UI',Roboto,'Helvetica Neue',sans-serif",
);

defineSheet(
  'button-select',
  () => css`
    :host {
      display: block;
      position: relative;
    }
    .sr {
      ${SR_CSS}
    }
    .field.buttons .select {
      display: none;
    }
    /* The segmented look keeps its label above on every screen (m-select floats it inside on phones). */
    .field.buttons label.outside {
      display: inline-block;
      margin-block-end: ${p('space-150', '.375rem')};
      color: ${p('color-text', '#303030')};
      font-size: ${p('font-size-input-label', '.8125rem')};
      line-height: ${p('font-line-height-input-label', '1.25rem')};
      font-weight: ${p('font-weight-input-label', '450')};
    }
    .field.buttons label.outside.sr {
      ${SR_CSS}
    }
    .field label.outside[hidden] {
      display: none;
    }
    /* A field-height track (32px on desktop, 44px on touch), as the admin's segmented settings. */
    .track {
      display: flex;
      box-sizing: border-box;
      inline-size: fit-content;
      max-inline-size: 100%;
      padding: ${p('space-050', '.125rem')};
      gap: ${p('space-050', '.125rem')};
      border-radius: ${p('border-radius-control', '.5rem')};
      corner-shape: ${p('border-radius-corner-shape', 'normal')};
      background: ${p('color-bg-fill-secondary', 'rgba(241,241,241,1)')};
    }
    /* Out of view (still measurable) while the select shows, and while measuring. */
    .field:not(.buttons) .track,
    .track.measure {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 0;
      visibility: hidden;
      pointer-events: none;
    }
    .track.measure {
      inline-size: max-content;
      max-inline-size: none;
    }
    .track.measure .seg {
      flex: 0 0 auto;
    }
    :host([inline-size='fill']) .track:not(.measure) {
      inline-size: 100%;
    }
    :host([inline-size='fill']) .track:not(.measure) .seg {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    /* An error keeps the track and adds the field's critical border; the message says the rest. */
    .track.error {
      box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')}
        ${p('color-border-critical-secondary', '#8e0b21')};
    }
    .seg {
      all: unset;
      box-sizing: border-box;
      --s-icon-color§: ${p('color-icon', '#4a4a4a')};
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: ${p('space-100', '.25rem')};
      min-block-size: 2.5rem;
      min-inline-size: 2.5rem;
      padding-inline: ${p('space-300', '.75rem')};
      /* Nested in the track: the field radius less the track's padding, so the corners run parallel. */
      border-radius: calc(${p('border-radius-control', '.5rem')} - ${p('space-050', '.125rem')});
      corner-shape: ${p('border-radius-corner-shape', 'normal')};
      color: ${p('color-text', '#303030')};
      font-family: ${FONT};
      font-size: ${p('font-size-body-medium', '.8125rem')};
      line-height: ${p('font-line-height-body-medium', '1.25rem')};
      font-weight: ${p('font-weight-medium', '550')};
      white-space: nowrap;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color ${p('motion-duration-100', '100ms')},
        box-shadow ${p('motion-duration-100', '100ms')};
    }
    .seg .text {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .seg.icon-only {
      padding-inline: 0;
    }
    @media ${DESKTOP_QUERY} {
      .seg {
        min-block-size: ${p('height-700', '1.75rem')};
        min-inline-size: ${p('height-700', '1.75rem')};
        padding-inline: ${p('space-200', '.5rem')};
      }
      .seg.icon-only {
        padding-inline: 0;
      }
    }
    @media (hover: hover) {
      .seg:not([aria-checked='true']):not(:disabled):hover {
        background-color: ${p('color-bg-fill-transparent-hover', 'rgba(0,0,0,.05)')};
      }
    }
    .seg:not([aria-checked='true']):not(:disabled):active {
      background-color: ${p('color-bg-fill-transparent-active', 'rgba(0,0,0,.08)')};
    }
    /* The picked option is raised in white, as m-tabs' segmented look. */
    .seg[aria-checked='true'] {
      background-color: ${p('color-bg-surface', '#fff')};
      box-shadow:
        0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border', '#e3e3e3')},
        ${p('shadow-100', '0 .0625rem 0 0 rgba(26,26,26,.07)')};
    }
    .seg:focus-visible {
      outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
      outline-offset: 0;
    }
    .seg:disabled {
      color: ${p('color-text-disabled', '#b5b5b5')};
      --s-icon-color§: ${p('color-icon-disabled', '#cccccc')};
      cursor: default;
    }
    .track.disabled .seg[aria-checked='true'] {
      box-shadow: none;
      background-color: ${p('color-bg-fill-transparent-selected', 'rgba(0,0,0,.08)')};
    }
    /* The white raise is a thumb (the track's ::before) that slides to the picked segment, as in m-tabs; the
       picked segment itself stays clear while it shows. */
    .track {
      position: relative;
    }
    .track::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      inline-size: var(--m-thumb-w, 0);
      block-size: var(--m-thumb-h, 0);
      transform: translate(var(--m-thumb-x, 0), var(--m-thumb-y, 0));
      border-radius: calc(${p('border-radius-control', '.5rem')} - ${p('space-050', '.125rem')});
      corner-shape: ${p('border-radius-corner-shape', 'normal')};
      background-color: ${p('color-bg-surface', '#fff')};
      box-shadow:
        0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border', '#e3e3e3')},
        ${p('shadow-100', '0 .0625rem 0 0 rgba(26,26,26,.07)')};
      visibility: hidden;
      pointer-events: none;
    }
    .track.thumb:not(.measure)::before {
      visibility: visible;
    }
    .track.ready::before {
      transition:
        transform ${p('motion-duration-250', '250ms')}
          ${p('motion-ease', 'cubic-bezier(.25,.1,.25,1)')},
        inline-size ${p('motion-duration-250', '250ms')}
          ${p('motion-ease', 'cubic-bezier(.25,.1,.25,1)')},
        block-size ${p('motion-duration-250', '250ms')}
          ${p('motion-ease', 'cubic-bezier(.25,.1,.25,1)')};
    }
    @media (prefers-reduced-motion: reduce) {
      .track.ready::before {
        transition: none;
      }
    }
    .track.disabled::before {
      box-shadow: none;
      background-color: ${p('color-bg-fill-transparent-selected', 'rgba(0,0,0,.08)')};
    }
    .seg {
      position: relative;
      z-index: 1;
    }
    .track.thumb:not(.measure) .seg[aria-checked='true'] {
      background-color: transparent;
      box-shadow: none;
    }
  `,
);

const OPTIONS = ':scope > :is(s-option, option)';
const optionValue = (o: Element): string => o.getAttribute('value') ?? (o.textContent ?? '').trim();
const optionText = (o: Element): string =>
  (o.textContent ?? '').trim() || o.getAttribute('label') || optionValue(o);
const segOf = (event: Event): HTMLButtonElement | undefined =>
  event
    .composedPath()
    .find((n): n is HTMLButtonElement => (n as Element).classList?.contains('seg') ?? false);

class MButtonSelect extends MolarisElement {
  static formAssociated = true;
  static props: Record<string, PropDef> = {
    label: 'string',
    'label-accessibility-visibility': { type: 'string', default: 'visible' },
    name: 'string',
    value: 'string',
    disabled: 'boolean',
    required: 'boolean',
    details: 'string',
    error: 'string',
    layout: { type: 'string', default: 'auto' },
    'inline-size': { type: 'string', default: 'auto' },
  };
  static events = ['input', 'change'];
  static sheets = ['tones', 'field', 'select', 'button-select'];
  static template = html`<div class="field">
    <label class="outside" for="select" id="label" part="label"></label>
    <div
      class="track"
      part="track"
      role="radiogroup"
      aria-labelledby="label"
      aria-describedby="details"
    ></div>
    <div class="select m-box" part="field">
      <div class="inner">
        <label class="inside" for="select"></label>
        <div class="row"><span class="value" part="value"></span></div>
      </div>
      <span class="select-arrow"><s-icon type="select" aria-hidden="true"></s-icon></span>
      <select id="select" aria-describedby="details"></select>
    </div>
    <div class="field-details" id="details" part="details" hidden></div>
  </div>`;

  #internals = internalsOf(this);
  #value: string | null = null; // explicit value; null = derive from the options, as m-select does
  #observer: MutationObserver | undefined;
  #resize: ResizeObserver | undefined;
  #fits = true;
  #dirty = true;

  constructor() {
    super();
    new FieldController(this);
    const select = qs<HTMLSelectElement>(this, 'select');
    select.addEventListener('change', (event) => {
      event.stopPropagation();
      this.#pick(select.value);
    });
    select.addEventListener('input', (event) => event.stopPropagation());
    const track = qs(this, '.track');
    track.addEventListener('click', (event) => {
      const seg = segOf(event);
      if (seg && !seg.disabled) this.#pick(seg.dataset.value);
    });
    track.addEventListener('keydown', (event) => this.#onKey(event));
    // The label's `for` names the native select, which is hidden in the segmented look.
    qs(this, 'label.outside').addEventListener('click', (event) => {
      if (!this.#fits) return;
      event.preventDefault();
      this.focus();
    });
  }

  connectedCallback(): void {
    if (this.#value === null && this.hasAttribute('value'))
      this.#value = this.getAttribute('value');
    super.connectedCallback();
    this.#observer ??= new MutationObserver(() => {
      this.#dirty = true;
      this.requestRender();
    });
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value', 'selected', 'disabled', 'label', 'icon'],
    });
    this.#resize ??= new ResizeObserver(() => {
      this.#fit();
      this.#placeThumb();
    });
    this.#resize.observe(this);
    void document.fonts?.ready.then(() => this.#fit());
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#resize?.disconnect();
  }

  attributeChanged(name: string, _old: string | null, value: string | null): void {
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
    return this.#current();
  }
  set value(v: unknown) {
    this.#value = v == null ? '' : String(v);
    this.requestRender();
  }

  /** The look showing now: "buttons" or "select". */
  get currentLayout(): 'buttons' | 'select' {
    return this.#fits ? 'buttons' : 'select';
  }

  override focus(options?: FocusOptions): void {
    if (!this.#fits) return qs(this, 'select').focus(options);
    const segs = Array.from(qs(this, '.track').children) as HTMLElement[];
    (segs.find((s) => s.tabIndex === 0) ?? segs[0])?.focus(options);
  }

  #options(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>(OPTIONS)).filter((o) => !o.hidden);
  }

  #current(): string {
    const options = this.#options();
    if (this.#value !== null && options.some((o) => optionValue(o) === this.#value))
      return this.#value;
    const picked = options.find((o) => o.hasAttribute('selected'));
    if (picked) return optionValue(picked);
    return options[0] ? optionValue(options[0]) : '';
  }

  #pick(value: string | undefined): void {
    if (this.flag('disabled') || value === undefined) return;
    const changed = value !== this.#current();
    this.#value = value;
    this.performUpdate();
    if (!changed) return;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /** Radio keys: arrows (wrapping) and Home/End move and pick. */
  #onKey(event: KeyboardEvent): void {
    const segs = (Array.from(qs(this, '.track').children) as HTMLButtonElement[]).filter(
      (s) => !s.disabled,
    );
    const seg = segOf(event);
    const at = seg ? segs.indexOf(seg) : -1;
    if (at < 0) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const steps: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowDown: 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowUp: -1,
    };
    const step = steps[event.key];
    let next = -1;
    if (step !== undefined) next = (at + step + segs.length) % segs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = segs.length - 1;
    const target = segs[next];
    if (!target) return;
    event.preventDefault();
    this.#pick(target.dataset.value);
    target.focus();
  }

  #build(): void {
    const options = this.#options();
    qs(this, '.track').replaceChildren(
      ...options.map((o) => {
        const seg = document.createElement('button');
        seg.type = 'button';
        seg.className = 'seg';
        seg.setAttribute('role', 'radio');
        seg.setAttribute('part', 'segment');
        seg.dataset.value = optionValue(o);
        const icon = o.getAttribute('icon');
        const text = optionText(o);
        const accessibilityLabel = o.getAttribute('accessibility-label');
        if (icon) {
          const sIcon = document.createElement('s-icon');
          sIcon.setAttribute('type', icon);
          seg.append(sIcon);
          seg.classList.add('icon-only');
          seg.setAttribute('aria-label', accessibilityLabel || text);
          seg.title = text;
        } else {
          const span = document.createElement('span');
          span.className = 'text';
          span.textContent = text;
          seg.append(span);
          if (accessibilityLabel) seg.setAttribute('aria-label', accessibilityLabel);
        }
        seg.disabled = o.hasAttribute('disabled');
        return seg;
      }),
    );
    qs(this, 'select').replaceChildren(
      ...options.map((o) => {
        const option = document.createElement('option');
        option.value = optionValue(o);
        option.textContent = optionText(o);
        option.disabled = o.hasAttribute('disabled');
        return option;
      }),
    );
    this.#dirty = false;
  }

  /** Measures the segments at their natural width (or equal widths with inline-size="fill"). */
  #fit(): void {
    if (!this.isConnected) return;
    const layout = this.str('layout') || 'auto';
    let fits = layout !== 'select';
    if (layout === 'auto') {
      const track = qs(this, '.track');
      track.classList.add('measure');
      const available = this.clientWidth;
      let needed = track.getBoundingClientRect().width;
      if (this.str('inline-size') === 'fill') {
        const segs = Array.from(track.children);
        const widest = Math.max(0, ...segs.map((s) => s.getBoundingClientRect().width));
        const style = getComputedStyle(track);
        needed =
          widest * segs.length +
          (parseFloat(style.columnGap) || 0) * Math.max(0, segs.length - 1) +
          (parseFloat(style.paddingLeft) || 0) +
          (parseFloat(style.paddingRight) || 0);
      }
      track.classList.remove('measure');
      fits = available <= 0 || needed <= available + 0.5;
    }
    if (fits === this.#fits) return;
    this.#fits = fits;
    this.performUpdate();
    this.dispatchEvent(new Event('layoutchange', { bubbles: true }));
  }

  render(): void {
    if (this.#dirty) this.#build();
    const label = this.str('label');
    const hidden = this.str('label-accessibility-visibility') === 'exclusive';
    const disabled = this.flag('disabled');
    const error = this.str('error');
    const current = this.#current();
    qs(this, '.field').classList.toggle('buttons', this.#fits);

    for (const el of [qs(this, 'label.outside'), qs(this, 'label.inside')]) {
      renderLabel(el, label, this.flag('required'));
      el.hidden = !label;
      el.classList.toggle('sr', hidden);
      el.classList.toggle('label-disabled', disabled);
    }

    const track = qs(this, '.track');
    track.classList.toggle('error', Boolean(error));
    track.classList.toggle('disabled', disabled);
    track.setAttribute('aria-invalid', String(Boolean(error)));
    track.setAttribute('aria-required', String(this.flag('required')));
    if (!label) track.setAttribute('aria-label', this.getAttribute('accessibility-label') || '');
    const segs = Array.from(track.children) as HTMLButtonElement[];
    const live = this.#fits;
    for (const seg of segs) {
      const on = seg.dataset.value === current;
      seg.setAttribute('aria-checked', String(on));
      if (disabled) seg.disabled = true;
      seg.tabIndex = live && on ? 0 : -1;
    }
    // One tab stop, as a radio group: the picked segment, else the first enabled one.
    if (live && !segs.some((s) => s.tabIndex === 0)) {
      const first = segs.find((s) => !s.disabled);
      if (first) first.tabIndex = 0;
    }

    const box = qs(this, '.select');
    box.classList.toggle('disabled', disabled);
    box.classList.toggle('error', Boolean(error));
    box.classList.toggle('label-hidden', hidden);
    const option = this.#options().find((o) => optionValue(o) === current);
    qs(this, '.value').textContent = option ? optionText(option) : '';
    const select = qs<HTMLSelectElement>(this, 'select');
    select.value = current;
    select.disabled = disabled;
    select.tabIndex = live ? -1 : 0;
    select.setAttribute('aria-invalid', String(Boolean(error)));
    if (label) select.removeAttribute('aria-label');

    this.#internals?.setFormValue(this.str('name') && !disabled ? current : null);
    queueMicrotask(() => {
      this.#fit();
      this.#placeThumb();
    });
  }

  /** Moves the sliding thumb under the picked segment; hides it in the select look or with no pick. */
  #placeThumb(): void {
    const track = qs(this, '.track');
    const seg = (Array.from(track.children) as HTMLElement[]).find(
      (s) => s.getAttribute('aria-checked') === 'true',
    );
    const t = track.getBoundingClientRect();
    const r = seg?.getBoundingClientRect();
    if (!this.#fits || !seg || !r || !r.width || track.classList.contains('measure')) {
      track.classList.remove('thumb');
      return;
    }
    track.style.setProperty('--m-thumb-x', `${r.left - t.left}px`);
    track.style.setProperty('--m-thumb-y', `${r.top - t.top}px`);
    track.style.setProperty('--m-thumb-w', `${r.width}px`);
    track.style.setProperty('--m-thumb-h', `${r.height}px`);
    track.classList.add('thumb');
    if (!track.classList.contains('ready'))
      requestAnimationFrame(() => track.classList.add('ready'));
  }
}

export { MButtonSelect };

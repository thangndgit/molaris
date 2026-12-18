// molaris-color-field: <m-color-field>, the s-color-field twin with Molaris tone, indicator, loading and an
// optional eyedropper.
//
//   <m-color-field label="Brand color" value="#8051FF"></m-color-field>
//   <m-color-field label="Accent" tone="magic" indicator alpha value="#8051FFCC"></m-color-field>
//
// s-color-field API: label, label-accessibility-visibility, name, value, default-value, placeholder, alpha,
// disabled, read-only, required, details, error, autocomplete; events input, change, focus, blur;
// form-associated. As in Polaris the swatch before the value opens a color picker (Polaris' own s-color-picker)
// and the value is kept as a hex color (#RRGGBB, or #RRGGBBAA with alpha) when it is committed.
// Like m-date-field and m-time-field, a click in the input (or ArrowDown) opens the picker too; Enter commits
// what was typed and closes, Escape closes, leaving the field closes. A whole color pasted in (Ctrl+A, Ctrl+V)
// is taken and closes the picker. The picker's own reports while the field sets it are skipped, so opening
// never takes a suggestion as edited.
// Molaris adds:
//   eyedropper button at the end: picks a color from anywhere on the screen. It shows only where the browser
//               can do that (the EyeDropper API: Chrome and Edge on desktop); opt in with the eyedropper attribute.
//   tone / indicator / indicator-label / loading, as on every Molaris field.
import { p, defineSheet, DESKTOP_QUERY } from '../../internal/core.js';
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, type ControlElement } from '../../internal/input.js';
import { AnchoredPanel } from '../../internal/overlay.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';
import { t } from '../../internal/i18n.js';

defineSheet(
  'color-field',
  () => css`
    .swatch {
      all: unset;
      position: relative;
      display: block;
      flex: none;
      inline-size: ${p('width-500', '1.25rem')};
      block-size: ${p('height-500', '1.25rem')};
      border-radius: ${p('border-radius-preview', '.25rem')};
      /* a checkerboard under the color, so transparency reads as transparency */
      background:
        linear-gradient(var(--m-swatch, #fff), var(--m-swatch, #fff)),
        repeating-conic-gradient(#e3e3e3 0 25%, #fff 0 50%) 0 0 / 0.5rem 0.5rem;
      box-shadow: ${p('shadow-border-inset', 'inset 0 0 0 .0625rem rgba(0,0,0,.08)')};
      cursor: pointer;
    }
    @media ${DESKTOP_QUERY} {
      .swatch {
        margin-inline-start: calc(${p('space-300', '.75rem')} / -2);
      }
    }
    .swatch:focus-visible {
      outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
      outline-offset: ${p('space-025', '.0625rem')};
    }
    .swatch:disabled {
      cursor: default;
    }
    @media print {
      .swatch {
        print-color-adjust: exact;
      }
    }
    .color-panel {
      padding: ${p('space-200', '.5rem')};
    }
  `,
);

const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

let probe: CanvasRenderingContext2D | null | undefined;

/**
 * A color as Polaris keeps it: uppercase #RRGGBB, or #RRGGBBAA when alpha is on and the color isn't opaque.
 * Accepts hex (3, 4, 6, 8 digits, # optional) and any CSS color the browser knows (rgb(), hsl(), names).
 * Returns '' for an empty or unreadable value.
 */
export function normalizeColor(raw: string, alpha: boolean): string {
  const value = raw.trim();
  if (!value) return '';
  let hex = '';
  const match = HEX.exec(value);
  if (match?.[1]) {
    const digits = match[1];
    hex = digits.length <= 4 ? [...digits].map((d) => d + d).join('') : digits;
  } else if (typeof document !== 'undefined') {
    if (probe === undefined) probe = document.createElement('canvas').getContext('2d');
    if (!probe || !CSS.supports('color', value)) return '';
    probe.fillStyle = '#000';
    probe.fillStyle = value;
    const parsed = String(probe.fillStyle);
    if (parsed.startsWith('#')) hex = parsed.slice(1);
    else {
      const channelText = /rgba?\(([^)]+)\)/.exec(parsed)?.[1];
      const parts = channelText?.split(',').map((s) => parseFloat(s));
      if (!parts || parts.length < 3) return '';
      const [r = 0, g = 0, b = 0, a = 1] = parts;
      const byte = (n: number): string => Math.round(n).toString(16).padStart(2, '0');
      hex = byte(r) + byte(g) + byte(b) + (a < 1 ? byte(a * 255) : '');
    }
  }
  if (!hex) return '';
  hex = hex.toUpperCase();
  if (!alpha || hex.slice(6) === 'FF') hex = hex.slice(0, 6);
  return `#${hex}`;
}

type EyeDropperResult = { sRGBHex: string };
type EyeDropperCtor = new () => {
  open: (options?: { signal?: AbortSignal }) => Promise<EyeDropperResult>;
};
const eyeDropper = (): EyeDropperCtor | undefined =>
  (globalThis as { EyeDropper?: EyeDropperCtor }).EyeDropper;

class MColorField extends MolarisInputField {
  static sheets = [...MolarisInputField.sheets, 'overlay', 'color-field'];
  static defaultAutocomplete = 'off';
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    alpha: 'boolean',
    eyedropper: 'boolean',
  };

  static get template(): string {
    return `${super.template}${html`<div class="m-panel color-panel" part="picker" role="dialog" aria-label="Color picker"><s-color-picker></s-color-picker></div>`}`;
  }

  #swatch: HTMLButtonElement;
  #dropper: HTMLButtonElement;
  #panel: AnchoredPanel;
  #picking: AbortController | null = null;
  /** While the field sets the picker: its input and change are not the user's. */
  #syncing = false;
  /** The next input comes from a paste. */
  #pasted = false;
  /** The value of the last change, so a drag that ends where it began fires none. */
  #settled = '';

  constructor() {
    super();
    this.#swatch = document.createElement('button');
    this.#swatch.type = 'button';
    this.#swatch.className = 'swatch';
    this.#swatch.setAttribute('aria-haspopup', 'dialog');
    this.#swatch.setAttribute('aria-expanded', 'false');
    this.#swatch.addEventListener('click', (event) => {
      event.stopPropagation();
      this.#panel.toggle();
    });

    this.#dropper = this.createIconButton('eye-dropper', 'Pick a color from the screen', () => {
      void this.#pickFromScreen();
    });

    const control = this.control;
    const panelEl = qs(this, '.color-panel');
    this.#panel = new AnchoredPanel(this, panelEl, () => this.anchorBox(), {
      onToggle: (open) => {
        this.#swatch.setAttribute('aria-expanded', String(open));
        control.setAttribute('aria-expanded', String(open));
        if (open) {
          this.#settled = this.value;
          this.#syncPicker();
        }
      },
    });
    control.setAttribute('aria-haspopup', 'dialog');
    control.setAttribute('aria-expanded', 'false');
    // Pressing in the picker keeps focus in the input, so leaving the field (Tab, a press elsewhere) closes it.
    // The hue and alpha sliders are native range inputs, which a prevented mousedown can't drag: they take focus
    // instead, which stays inside the panel.
    panelEl.addEventListener(
      'mousedown',
      (event) => {
        const onSlider = event
          .composedPath()
          .some((node) => node instanceof HTMLInputElement && node.type === 'range');
        if (!onSlider) event.preventDefault();
      },
      { capture: true },
    );
    const inside = (next: EventTarget | null): boolean =>
      next instanceof Node && (panelEl.contains(next) || this.root.contains(next));
    const leave = (event: FocusEvent): void => {
      if (!inside(event.relatedTarget)) this.#panel.hide();
    };
    control.addEventListener('blur', (event) => leave(event as FocusEvent));
    panelEl.addEventListener('focusout', (event) => leave(event as FocusEvent));
    control.addEventListener('click', () => {
      if (!this.#locked() && !this.#panel.open) this.#panel.show();
    });
    control.addEventListener('keydown', (event) => {
      const key = event as KeyboardEvent;
      if (key.isComposing || key.metaKey || key.ctrlKey || key.altKey || this.#locked()) return;
      const open = this.#panel.open;
      if (!open && key.key === 'ArrowDown') {
        key.preventDefault();
        this.#panel.show();
      } else if (open && key.key === 'Escape') {
        key.preventDefault();
        key.stopPropagation();
        this.#panel.hide();
      } else if (open && key.key === 'Enter') {
        key.preventDefault();
        const next = normalizeColor(control.value, this.flag('alpha'));
        if (next && next !== this.#settled)
          this.commitValue(next, { input: next !== this.value, change: true });
        else if (!next && control.value) control.value = this.displayValue(this.value);
        this.#panel.hide();
      }
    });
    control.addEventListener('paste', () => {
      if (this.#locked()) return;
      this.#pasted = true;
      setTimeout(() => (this.#pasted = false));
    });
    // The picker reports while dragging (input) and when it settles (change), and also when the field sets it.
    const picker = this.#picker;
    picker.addEventListener('input', (event) => {
      event.stopPropagation();
      if (this.#syncing) return;
      const next = this.#pickerValue();
      if (next && next !== this.value) this.commitValue(next);
    });
    picker.addEventListener('change', (event) => {
      event.stopPropagation();
      if (this.#syncing) return;
      const next = this.#pickerValue();
      if (!next) return;
      if (next !== this.value) this.commitValue(next, { input: false, change: true });
      else if (next !== this.#settled) {
        this.#settled = next;
        this.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    // Normalize what was typed when it is committed, as s-color-field does.
    control.addEventListener(
      'change',
      () => {
        const next = normalizeColor(control.value, this.flag('alpha'));
        if (next && next !== control.value) this.commitValue(next, { input: false });
        if (next) this.#settled = next;
      },
      { capture: true },
    );
  }

  #locked(): boolean {
    return this.flag('read-only') || this.flag('disabled');
  }

  disconnectedCallback(): void {
    this.#panel.hide();
    this.#picking?.abort();
    super.disconnectedCallback();
  }

  get #picker(): HTMLElement & { value?: string; alpha?: boolean } {
    return qs(this, 's-color-picker');
  }

  #pickerValue(): string {
    return normalizeColor(String(this.#picker.value ?? ''), this.flag('alpha'));
  }

  #syncPicker(): void {
    const picker = this.#picker;
    this.#syncing = true;
    try {
      picker.toggleAttribute('alpha', this.flag('alpha'));
      const value = normalizeColor(this.value, this.flag('alpha'));
      if (value && picker.value !== value) picker.value = value;
    } finally {
      this.#syncing = false;
    }
  }

  async #pickFromScreen(): Promise<void> {
    const Ctor = eyeDropper();
    if (!Ctor) return;
    this.#panel.hide();
    this.#picking?.abort();
    this.#picking = new AbortController();
    try {
      const { sRGBHex } = await new Ctor().open({ signal: this.#picking.signal });
      const value = normalizeColor(sRGBHex, this.flag('alpha'));
      if (value) this.commitValue(value, { change: true });
    } catch {
      // Escape or a click elsewhere cancels the pick; nothing changes.
    } finally {
      this.#picking = null;
    }
  }

  // ---- MolarisInputField hooks -------------------------------------------------------------------------

  prefixNode(): HTMLElement {
    return this.#swatch;
  }

  prefixContent(): { icon: string; text: string } {
    return { icon: '', text: '' };
  }

  suffixContent(): string {
    return '';
  }

  configureControl(control: ControlElement): void {
    control.spellcheck = false;
    if (!control.placeholder) control.placeholder = this.flag('alpha') ? '#RRGGBBAA' : '#RRGGBB';
    const color = normalizeColor(control.value, true);
    this.#swatch.style.setProperty('--m-swatch', color || '#ffffff');
    const inactive = this.flag('disabled') || this.flag('read-only');
    this.#swatch.disabled = inactive;
    this.#swatch.setAttribute(
      'aria-label',
      color
        ? t('molaris.colorField.openWithColor', 'Color {color}. Open color picker', { color })
        : t('molaris.colorField.open', 'Open color picker'),
    );
    if (inactive) this.#panel.hide();
    if (this.#panel.open) this.#syncPicker();
  }

  commitValue(
    value: unknown,
    options?: { input?: boolean; change?: boolean; fromControl?: boolean },
  ): void {
    const pasted = Boolean(options?.fromControl && #pasted in this && this.#pasted);
    if (pasted) this.#pasted = false;
    super.commitValue(value, options);
    const color = normalizeColor(this.value, true);
    this.#swatch.style.setProperty('--m-swatch', color || '#ffffff');
    if (!options?.fromControl && this.#panel.open) this.#syncPicker();
    if (options?.change) this.#settled = this.value;
    // A whole color pasted in (Ctrl+A, Ctrl+V) is taken as it is, and the picker closes.
    if (pasted) {
      const next = normalizeColor(this.control.value, this.flag('alpha'));
      if (next) {
        this.commitValue(next, { input: next !== this.value, change: next !== this.#settled });
        this.#settled = next;
        this.#panel.hide();
      }
    }
  }

  renderTrailing(trailing: HTMLElement): void {
    if (!this.#dropper.isConnected) trailing.append(this.#dropper);
    this.#dropper.hidden = !this.flag('eyedropper') || !eyeDropper() || this.flag('read-only');
    this.#dropper.disabled = this.flag('disabled');
    this.#dropper.setAttribute(
      'aria-label',
      t('molaris.colorField.eyeDropper', 'Pick a color from the screen'),
    );
    this.$('.color-panel')?.setAttribute(
      'aria-label',
      t('molaris.colorField.picker', 'Color picker'),
    );
  }
}

export { MColorField };

// molaris-date-field: <m-date-field>, the s-date-field twin with Molaris tone, indicator and loading.
//
//   <m-date-field label="Publish on" value="2025-12-24"></m-date-field>
//   <m-date-field label="Launch date" tone="magic" indicator allow-days="mon,tue,wed,thu,fri"></m-date-field>
//
// s-date-field API: label, label-accessibility-visibility, name, value, default-value, placeholder
// ("YYYY-MM-DD"), disabled, read-only, required, details, error, autocomplete ("off"), allow, disallow,
// allow-days, disallow-days, view, default-view; events input, change, focus, blur, invalid, viewchange;
// form-associated. The calendar icon leads the value, as in Polaris.
//
// Display and editing follow s-date-field:
//   closed   a valid value reads as a long date in the user's language ("24 tháng 12, 2025", "December 24, 2025"):
//            the element's own lang attribute, else the browser language. The value itself stays YYYY-MM-DD.
//   open     a click, Space, ArrowDown or a typed digit opens the calendar (Polaris' own s-date-picker) and the
//            input shows YYYY-MM-DD with the day selected; a click while open selects the part under it.
//            ←/→ and Tab/Shift+Tab move between year, month and day (Tab leaves the field past either end);
//            ↑/↓ step the selected part, skipping dates that aren't allowed, and the calendar follows.
//            Enter commits what was typed (digits are put in YYYY-MM-DD form) and closes; Escape restores;
//            closing (any way) checks "invalid" and goes back to the long date. Picking a day commits and closes.
// Molaris adds tone / indicator / indicator-label / loading, as on every Molaris field.
import { defineSheet, p } from '../../internal/core.js';
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, type ControlElement } from '../../internal/input.js';
import { AnchoredPanel } from '../../internal/overlay.js';
import { qs } from '../../internal/dom.js';
import { html } from '../../internal/literals.js';

defineSheet(
  'date-field',
  () => html`
    .date-panel { padding-block: ${p('space-250', '.625rem')}; max-inline-size: 276px; } @media
    (min-width: 48rem), (pointer: fine) { .date-panel { max-inline-size: 248px; } }
  `,
);

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Character ranges of the parts of YYYY-MM-DD. */
const PARTS = { year: [0, 4], month: [5, 7], day: [8, 10] } as const;
type Part = keyof typeof PARTS;
const partAt = (caret: number): Part => (caret <= 4 ? 'year' : caret <= 7 ? 'month' : 'day');

const pad = (n: number, size = 2): string => String(n).padStart(size, '0');
const iso = (d: Date): string =>
  `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = (value: string): Date => {
  const [y = 0, m = 1, d = 1] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** The browser language, as s-date-field reads dates in outside the admin. */
function browserLocale(): string | undefined {
  return typeof navigator === 'undefined' ? undefined : navigator.language;
}

/** A YYYY-MM-DD value as a long date ("December 24, 2025"); anything else as it is. */
export function formatDate(value: string, locale = browserLocale()): string {
  if (!isDate(value)) return value;
  const options = { year: 'numeric', month: 'long', day: 'numeric' } as const;
  try {
    return new Intl.DateTimeFormat(locale, options).format(toDate(value));
  } catch {
    return new Intl.DateTimeFormat('en-US', options).format(toDate(value));
  }
}

/** Typed digits in YYYY-MM-DD form: "20251224" → "2025-12-24". */
function normalize(text: string): string {
  let out = text.replace(/[^\d-]/g, '').slice(0, 10);
  if (out.length > 4 && out[4] !== '-') out = `${out.slice(0, 4)}-${out.slice(4)}`;
  if (out.length > 7 && out[7] !== '-') out = `${out.slice(0, 7)}-${out.slice(7)}`;
  return out.slice(0, 10);
}

const WEEKDAYS: Record<string, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
const daySet = (list: string): Set<number> =>
  new Set(
    list
      .split(',')
      .map((d) => WEEKDAYS[d.trim().toLowerCase()])
      .filter((d) => d !== undefined),
  );
/** "2026-12-01", "2026-12-01--2026-12-24", "--2026-12-24", "2026-12-01--" as [start, end] (inclusive, null = open). */
const ranges = (list: string): Array<[string | null, string | null]> =>
  list
    .split(',')
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => {
      if (!r.includes('--')) return [r, r];
      const [a = '', b = ''] = r.split('--');
      return [a || null, b || null];
    });
const inRange = (value: string, [a, b]: [string | null, string | null]): boolean =>
  (a === null || value >= a.padEnd(10, a.length === 7 ? '-01' : '')) &&
  (b === null || value <= (b.length === 7 ? `${b}-31` : b));

/** A real calendar date in YYYY-MM-DD form. */
export function isDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const [y = 0, m = 0, d = 0] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

type DatePicker = HTMLElement & Record<string, unknown> & { value?: string; view?: string };

/** Attributes passed on to s-date-picker, with its property names (Polaris props are set as properties). */
const PICKER_PROPS = {
  allow: 'allow',
  disallow: 'disallow',
  'allow-days': 'allowDays',
  'disallow-days': 'disallowDays',
} as const;

class MDateField extends MolarisInputField {
  static sheets = [...MolarisInputField.sheets, 'overlay', 'date-field'];
  static defaultAutocomplete = 'off';
  static events = ['viewchange', 'invalid'];
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    allow: 'string',
    disallow: 'string',
    'allow-days': 'string',
    'disallow-days': 'string',
    'default-view': 'string',
  };

  static get template(): string {
    return `${super.template}${html`<div class="m-panel date-panel" part="picker" role="dialog" aria-label="Choose a date"><s-date-picker></s-date-picker></div>`}`;
  }

  #panel: AnchoredPanel;
  #view: string | null = null;

  constructor() {
    super();
    const control = this.control;
    control.setAttribute('role', 'combobox');
    control.setAttribute('aria-haspopup', 'dialog');
    control.setAttribute('aria-expanded', 'false');

    this.#panel = new AnchoredPanel(this, qs(this, '.date-panel'), () => this.anchorBox(), {
      onToggle: (open) => {
        control.setAttribute('aria-expanded', String(open));
        if (open) {
          this.#syncPicker();
          return;
        }
        // However it closed (Enter, a pick, Escape, a press outside, leaving): check, then show the long date.
        if (this.#checkOnClose && this.value && !isDate(this.value))
          this.dispatchEvent(new Event('invalid'));
        this.#checkOnClose = true;
        this.requestRender();
      },
    });
    const panelEl = this.#panel.el;
    // Pressing inside the calendar keeps focus (and the caret) in the input, as in s-date-field.
    panelEl.addEventListener('mousedown', (event) => event.preventDefault(), { capture: true });

    control.addEventListener('click', () => {
      if (this.#locked()) return;
      // The caret in the long date doesn't map to YYYY-MM-DD, so opening selects the day, as in Polaris.
      if (!this.#panel.open) this.#open('day');
      else this.#selectPart(partAt(control.selectionStart ?? 10));
    });
    control.addEventListener('keydown', (event) => this.#onKeydown(event as KeyboardEvent));
    // Pasting while closed opens the editor first, so the text goes into YYYY-MM-DD, not the long date.
    control.addEventListener('paste', () => {
      if (!this.#panel.open && !this.#locked()) this.#open('day', true);
    });
    control.addEventListener('blur', (event) => {
      const next = (event as FocusEvent).relatedTarget as Node | null;
      if (next && (panelEl.contains(next) || this.root.contains(next))) return;
      this.#close();
    });

    const picker = this.#picker;
    picker.addEventListener('input', (event) => event.stopPropagation());
    picker.addEventListener('change', (event) => {
      event.stopPropagation();
      const value = String(picker.value ?? '');
      if (!isDate(value)) return;
      this.commitValue(value, { change: true });
      this.#close({ check: false });
      control.focus();
    });
    picker.addEventListener('viewchange', (event) => {
      event.stopPropagation();
      this.#view = String(picker.view ?? '');
      this.dispatchEvent(new Event('viewchange', { bubbles: true }));
    });
  }

  /** The value when the calendar opened, for Escape. */
  #original = '';

  #locked(): boolean {
    return this.flag('read-only') || this.flag('disabled');
  }

  #open(part: Part, keepText = false): void {
    this.#original = this.value;
    this.#panel.show();
    this.requestRender(); // shows YYYY-MM-DD
    const control = this.control as HTMLInputElement;
    const show = this.displayValue(this.value);
    if (control.value !== show) control.value = show;
    if (!keepText) this.#selectPart(part);
  }

  /** Whether closing fires "invalid" for a value that isn't a date (not after Escape or a pick). */
  #checkOnClose = true;

  #close({ check = true }: { check?: boolean } = {}): void {
    if (!this.#panel.open) return;
    this.#checkOnClose = check;
    this.#panel.hide();
  }

  #selectPart(part: Part): void {
    const control = this.control as HTMLInputElement;
    if (!isDate(control.value)) return;
    const [start, end] = PARTS[part];
    control.setSelectionRange(start, end);
  }

  #allowed(value: string): boolean {
    const date = toDate(value);
    const day = date.getDay();
    const allowDays = this.str('allow-days');
    if (allowDays && !daySet(allowDays).has(day)) return false;
    if (daySet(this.str('disallow-days')).has(day)) return false;
    const allow = ranges(this.str('allow'));
    if (allow.length && !allow.some((r) => inRange(value, r))) return false;
    return !ranges(this.str('disallow')).some((r) => inRange(value, r));
  }

  /** ↑/↓: the selected part one step up or down, then on to the nearest allowed date in that direction. */
  #step(part: Part, delta: 1 | -1): void {
    const date = isDate(this.value) ? toDate(this.value) : new Date();
    if (part === 'year') date.setFullYear(date.getFullYear() + delta);
    else if (part === 'month') date.setMonth(date.getMonth() + delta);
    else date.setDate(date.getDate() + delta);
    let next = iso(date);
    for (let i = 0; i < 366 * 2 && !this.#allowed(next); i += 1) {
      date.setDate(date.getDate() + delta);
      next = iso(date);
    }
    this.commitValue(next);
    this.control.value = next;
    this.#selectPart(part);
  }

  #onKeydown(event: KeyboardEvent): void {
    const control = this.control as HTMLInputElement;
    if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return;
    const open = this.#panel.open;
    if (!open) {
      if (this.#locked()) return;
      if (event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault();
        this.#open('day');
      } else if (/^\d$/.test(event.key)) {
        // A digit starts editing: the selected day is replaced by it.
        this.#open('day');
      } else if (event.key.length === 1) {
        event.preventDefault();
      }
      return;
    }
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        if (this.value !== this.#original) this.commitValue(this.#original);
        this.#close({ check: false });
        return;
      case 'Enter': {
        event.preventDefault();
        const typed = normalize(control.value);
        this.commitValue(typed, { change: true });
        this.#close();
        return;
      }
      case 'ArrowUp':
      case 'ArrowDown':
        event.preventDefault();
        this.#step(partAt(control.selectionStart ?? 10), event.key === 'ArrowUp' ? 1 : -1);
        return;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'Tab': {
        if (!isDate(control.value)) return;
        const back = event.key === 'ArrowLeft' || (event.key === 'Tab' && event.shiftKey);
        const part = partAt(control.selectionStart ?? 10);
        // Tab past the day, or Shift+Tab past the year, leaves the field as usual.
        if (event.key === 'Tab' && ((back && part === 'year') || (!back && part === 'day'))) return;
        event.preventDefault();
        const order: Part[] = ['year', 'month', 'day'];
        const next = order[Math.min(2, Math.max(0, order.indexOf(part) + (back ? -1 : 1)))]!;
        this.#selectPart(next);
        return;
      }
      default:
        if (event.key.length === 1 && !/[\d-]/.test(event.key)) event.preventDefault();
    }
  }

  disconnectedCallback(): void {
    this.#panel.hide();
    super.disconnectedCallback();
  }

  /** The month the calendar shows (YYYY-MM), as s-date-field's view. */
  get view(): string {
    return this.#view ?? this.getAttribute('default-view') ?? (this.value.slice(0, 7) || '');
  }
  set view(v: unknown) {
    this.#view = v == null ? null : String(v);
    if (this.#panel.open) this.#syncPicker();
  }

  get #picker(): DatePicker {
    return qs(this, 's-date-picker');
  }

  #syncPicker(): void {
    const picker = this.#picker;
    for (const [attr, prop] of Object.entries(PICKER_PROPS)) {
      const value = this.str(attr);
      if (picker[prop] !== value) picker[prop] = value;
    }
    const value = isDate(this.value) ? this.value : '';
    if (picker.value !== value) picker.value = value;
    const view = this.view;
    if (view && picker.view !== view) picker.view = view;
  }

  // ---- MolarisInputField hooks -------------------------------------------------------------------------

  prefixContent(): { icon: string; text: string } {
    return { icon: 'calendar', text: '' };
  }

  suffixContent(): string {
    return '';
  }

  /** Closed: the long date in the user's locale. Open (editing) or not a full date: the value as typed. */
  displayValue(value: string): string {
    // Runs from the base constructor too, before this class's fields exist.
    const open = #panel in this && this.#panel.open;
    return open ? value : formatDate(value, this.getAttribute('lang') || undefined);
  }

  acceptsInput(data: string): boolean {
    return /^[\d-]+$/.test(data);
  }

  configureControl(control: ControlElement): void {
    if (!this.str('placeholder')) control.placeholder = 'YYYY-MM-DD';
    (control as HTMLInputElement).inputMode = 'numeric';
    if (this.flag('disabled') || this.flag('read-only')) this.#panel.hide();
    if (this.#panel.open) this.#syncPicker();
  }

  commitValue(
    value: unknown,
    options?: { input?: boolean; change?: boolean; fromControl?: boolean },
  ): void {
    let next = value == null ? '' : String(value);
    if (options?.fromControl) {
      // Pasted text can still hold other characters; keep the date's characters, at most 10.
      const cleaned = next.replace(/[^\d-]/g, '').slice(0, 10);
      if (cleaned !== next) {
        next = cleaned;
        this.control.value = cleaned;
      }
    }
    super.commitValue(next, options);
    if (isDate(next)) {
      this.#view = next.slice(0, 7);
      if (this.#panel.open) this.#syncPicker();
    } else if (options?.fromControl && next.length === 10) {
      this.dispatchEvent(new Event('invalid'));
    }
  }
}

export { MDateField };

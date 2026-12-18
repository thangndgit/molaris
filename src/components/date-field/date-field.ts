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
//            As in s-date-field, ←/→ select year, month or day, and so do Tab/Shift+Tab (Tab leaves the field
//            past either end); ↑/↓ step the selected part by one and keep it selected, skipping dates that aren't
//            allowed, with the calendar following. PageUp/PageDown step a month (Shift: a year).
//            Enter commits what was typed (digits are put in YYYY-MM-DD form) and closes; Escape restores;
//            closing (any way) checks "invalid" and goes back to the long date; leaving with a date the keys
//            moved fires change. Picking a day commits and closes. A whole date pasted in (Ctrl+A, Ctrl+V, also
//            2026/03/05) is taken and closes the calendar.
//   The picker also reports a change when the field sets its value; those are skipped, so opening never takes
//   a suggestion as edited or closes the calendar again.
// Molaris adds tone / indicator / indicator-label / loading, as on every Molaris field.
import { defineSheet, p } from '../../internal/core.js';
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, type ControlElement } from '../../internal/input.js';
import { AnchoredPanel } from '../../internal/overlay.js';
import { qs } from '../../internal/dom.js';
import { html } from '../../internal/literals.js';
import { localeOf, t } from '../../internal/i18n.js';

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
          this.#changed = false;
          this.#syncPicker();
          return;
        }
        // However it closed (Enter, a pick, Escape, a press outside, leaving): check, then show the long date.
        if (this.#checkOnClose && this.value && !isDate(this.value))
          this.dispatchEvent(new Event('invalid'));
        // Keys move the value as they go, so leaving with a moved date is a change, as Enter would be.
        if (!this.#changed && this.value !== this.#original && isDate(this.value))
          this.dispatchEvent(new Event('change', { bubbles: true }));
        this.#checkOnClose = true;
        this.requestRender();
      },
    });
    const panelEl = this.#panel.el;
    // Pressing inside the calendar keeps focus (and the caret) in the input, as in s-date-field.
    panelEl.addEventListener('mousedown', (event) => event.preventDefault(), { capture: true });
    // A press marks the next picker change as a pick (a press on the selected day closes too).
    panelEl.addEventListener(
      'pointerdown',
      () => {
        this.#pressed = true;
        setTimeout(() => (this.#pressed = false), 400);
      },
      { capture: true },
    );

    control.addEventListener('click', () => {
      if (this.#locked()) return;
      // The caret in the long date doesn't map to YYYY-MM-DD, so opening selects the day, as in Polaris.
      if (!this.#panel.open) this.#open('day');
      else this.#selectPart(partAt(control.selectionStart ?? 10));
    });
    control.addEventListener('keydown', (event) => this.#onKeydown(event as KeyboardEvent));
    // Pasting while closed opens the editor first, so the text goes into YYYY-MM-DD, not the long date; a whole
    // date pasted is then taken and closes the calendar (commitValue).
    control.addEventListener('paste', () => {
      if (this.#locked()) return;
      this.#pasted = true;
      setTimeout(() => (this.#pasted = false));
      if (!this.#panel.open) this.#open('day', true);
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
      // Setting the picker's value from the field (opening, typing, keys) makes it report a change too.
      if (this.#syncing) return;
      const value = String(picker.value ?? '');
      if (!isDate(value)) return;
      if (value === this.value && !this.#pressed) return;
      this.#pressed = false;
      if (value !== this.value) this.commitValue(value, { change: true });
      else this.#changed = this.value === this.#original;
      this.#close({ check: false });
      control.focus();
    });
    picker.addEventListener('viewchange', (event) => {
      event.stopPropagation();
      if (this.#syncing) return;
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
  /** While the field sets the picker: its change and viewchange are not the user's. */
  #syncing = false;
  /** A press in the calendar just happened. */
  #pressed = false;
  /** The next input comes from a paste. */
  #pasted = false;
  /** A change already fired since the calendar opened. */
  #changed = false;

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

  /**
   * Keys, as in s-date-field: the part being edited (year, month or day) steps by one, on to the nearest allowed
   * date in that direction, and stays selected; the calendar follows. A month or year step keeps the day where
   * the month has it (Jan 31 + 1 month is Feb 28/29).
   */
  #move(unit: 'day' | 'month' | 'year', delta: number): void {
    const base = isDate(this.value)
      ? this.value
      : isDate(this.#original)
        ? this.#original
        : iso(new Date());
    const date = toDate(base);
    if (unit === 'day') date.setDate(date.getDate() + delta);
    else {
      const day = date.getDate();
      date.setDate(1);
      date.setMonth(date.getMonth() + (unit === 'year' ? 12 * delta : delta));
      date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
    }
    let next = iso(date);
    const dir = delta > 0 ? 1 : -1;
    for (let i = 0; i < 366 * 2 && !this.#allowed(next); i += 1) {
      date.setDate(date.getDate() + dir);
      next = iso(date);
    }
    if (!this.#allowed(next)) return;
    this.commitValue(next);
    this.control.value = next;
    this.#selectPart(unit);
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
        this.#changed = true;
        this.#close({ check: false });
        return;
      case 'Enter': {
        event.preventDefault();
        const typed = normalize(control.value);
        this.commitValue(typed, { change: true });
        this.#close();
        return;
      }
      // ↑/↓ step the part the caret is in (↑ up, ↓ down); ←/→ and Tab inside the date select another part.
      case 'ArrowUp':
      case 'ArrowDown': {
        event.preventDefault();
        const part: Part = isDate(control.value) ? partAt(control.selectionStart ?? 10) : 'day';
        this.#move(part, event.key === 'ArrowUp' ? 1 : -1);
        return;
      }
      case 'PageUp':
      case 'PageDown':
        event.preventDefault();
        this.#move(event.shiftKey ? 'year' : 'month', event.key === 'PageUp' ? -1 : 1);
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
    this.#syncing = true;
    try {
      this.#applyPicker(picker);
    } finally {
      this.#syncing = false;
    }
  }

  #applyPicker(picker: DatePicker): void {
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

  renderTrailing(trailing: HTMLElement): void {
    super.renderTrailing(trailing);
    this.$('.date-panel')?.setAttribute(
      'aria-label',
      t('molaris.dateField.picker', 'Choose a date'),
    );
  }

  /** Closed: the long date in the user's locale. Open (editing) or not a full date: the value as typed. */
  displayValue(value: string): string {
    // Runs from the base constructor too, before this class's fields exist.
    const open = #panel in this && this.#panel.open;
    return open ? value : formatDate(value, localeOf(this));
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
    const pasted = Boolean(options?.fromControl && #pasted in this && this.#pasted);
    if (options?.fromControl) {
      this.#pasted = false;
      // Pasted text can hold other characters: a paste is put in YYYY-MM-DD form (2026/03/05 too); typing keeps
      // the date's characters, at most 10.
      const cleaned = pasted ? normalize(next) : next.replace(/[^\d-]/g, '').slice(0, 10);
      if (cleaned !== next) {
        next = cleaned;
        this.control.value = cleaned;
      }
    }
    super.commitValue(next, options);
    if (options?.change) this.#changed = true;
    if (isDate(next)) {
      this.#view = next.slice(0, 7);
      if (this.#panel.open) this.#syncPicker();
      // A whole date pasted in (Ctrl+A, Ctrl+V) is taken as it is, and the calendar closes.
      if (pasted && this.#panel.open && this.#allowed(next)) {
        if (next !== this.#original) this.dispatchEvent(new Event('change', { bubbles: true }));
        this.#changed = true;
        this.#close({ check: false });
      }
    } else if (options?.fromControl && next.length === 10) {
      this.dispatchEvent(new Event('invalid'));
    }
  }
}

export { MDateField };

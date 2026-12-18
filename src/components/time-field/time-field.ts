// molaris-time-field: <m-time-field>, a time input with a list of times, in the look of s-text-field.
//
//   <m-time-field label="Opens at" name="opens" value="09:00" min="08:00" max="20:00" step="15"></m-time-field>
//
// Polaris has no time field; this one follows s-date-field, and its picker is drawn like s-date-picker: a header
// with earlier and later buttons, and a grid of times, 4 across.
//   value        "HH:mm" (24h) or "", whatever the display language.
//   step         minutes between the times in the grid (default 30); any time in range can still be typed.
//   pages        at most 24 times a page, so the grid keeps the calendar's shape: a page per half day at 30
//                minutes (titled AM and PM, or the locale's own names), 6 hours at 15, and so on. A page never
//                crosses noon, so the times drop AM and PM and the title carries it.
//   min / max    bound typing; times outside them stay in the grid, greyed out, like days outside a range.
//   look         the picked time filled (color-bg-brand-accent), the current time outlined, as today is.
//   typing       free form: "930", "9:30", "9.30", "9h30", "21", "9pm", "9:30 PM". The text shows the time in the
//                element's lang, else the browser's (Intl), as s-date-field does. A time that can't be read, or is
//                out of range, puts the last value back and fires invalid. Placeholder "HH:MM" by default.
//   keys         ↓ opens the picker; then the arrow keys move through the grid (↑/↓ by a row, across pages),
//                Page Up/Page Down turn the page, Enter picks, Escape closes and keeps the value. The control is
//                a combobox with a listbox (aria-activedescendant); the active time shows a focus ring only
//                while the keys drive it.
//   events       input and change when a time is picked, change when a typed time is committed (blur or Enter),
//                invalid for a bad one.
// Everything else (label, details, error, placeholder, disabled, read-only, required, icon, prefix, tone,
// loading, form value) is MolarisInputField's.
import { defineSheet, p } from '../../internal/core.js';
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField } from '../../internal/input.js';
import { AnchoredPanel } from '../../internal/overlay.js';
import { qs } from '../../internal/dom.js';
import { css } from '../../internal/literals.js';
import { localeOf, t } from '../../internal/i18n.js';

const FINE = '(min-width: 48rem), (pointer: fine)';
const EASE = `${p('motion-duration-100', '100ms')} ${p('motion-ease-out', 'cubic-bezier(.19,.91,.38,1)')}`;

defineSheet(
  'time-field',
  () => css`
    /* The panel, header and cells use s-date-picker's sizes and tokens, so the two pickers read as one family. */
    .time-panel {
      box-sizing: border-box;
      inline-size: 276px;
      max-inline-size: calc(100vw - 2rem);
      padding: ${p('space-250', '.625rem')} ${p('space-300', '.75rem')};
    }
    @media ${FINE} {
      .time-panel {
        inline-size: 248px;
      }
    }
    .time-head {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      align-items: center;
      padding-block-end: ${p('space-150', '.375rem')};
      --s-button-color§: ${p('color-icon-secondary', '#8a8a8a')};
    }
    .time-head .prev {
      grid-column: 1;
      justify-self: center;
    }
    .time-head .next {
      grid-column: 7;
      justify-self: center;
    }
    .time-title {
      grid-column: 2 / 7;
      text-align: center;
      font-size: ${p('font-size-body-medium', '.8125rem')};
      line-height: ${p('font-line-height-body-medium', '1.25rem')};
      font-weight: ${p('font-weight-semibold', '650')};
      color: ${p('color-text', '#303030')};
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .time-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      outline: 0;
      font-size: ${p('font-size-body-medium', '.8125rem')};
      line-height: ${p('font-line-height-body-medium', '1.25rem')};
      font-variant-numeric: tabular-nums;
      color: ${p('color-text', '#303030')};
    }
    .time-cell {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      block-size: ${p('height-900', '2.25rem')};
      border-radius: ${p('border-radius-element', '.5rem')};
      corner-shape: ${p('border-radius-corner-shape', 'normal')};
      cursor: pointer;
      user-select: none;
      white-space: nowrap;
      transition:
        background-color ${EASE},
        color ${EASE};
    }
    @media ${FINE} {
      .time-cell {
        block-size: ${p('height-800', '2rem')};
      }
    }
    .time-cell.now {
      box-shadow: ${p('shadow-border-inset', '0 0 0 .0625rem rgba(0,0,0,.08) inset')};
    }
    .time-cell:not(.not-allowed, .selected):hover {
      background-color: ${p('color-bg-surface-hover', '#f7f7f7')};
    }
    .time-cell.selected {
      background-color: ${p('color-bg-brand-accent', '#303030')};
      color: ${p('color-text-on-accent', '#fff')};
      font-weight: ${p('font-weight-semibold', '650')};
      box-shadow: none;
    }
    .time-cell.not-allowed {
      color: ${p('color-text-disabled', '#b5b5b5')};
      cursor: default;
    }
    .time-panel.keys .time-cell.active {
      outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
      outline-offset: ${p('space-025', '.0625rem')};
      z-index: 1;
    }
  `,
);

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const pad = (n: number): string => String(n).padStart(2, '0');
export const toMinutes = (value: string | null | undefined): number | null => {
  const match = TIME.exec(value ?? '');
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};
const fromMinutes = (n: number): string => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

/** "930", "9:30", "9.30", "9h30", "21", "9pm", "9:30 PM" → "HH:mm"; "" for empty; null when it isn't a time. */
export function parseTime(text: unknown): string | null {
  const str = String(text ?? '')
    .toLowerCase()
    .replace(/\s+/g, '');
  if (!str) return '';
  const match = /^(\d{1,2})(?:[:.h]?(\d{2}))?(a|am|p|pm)?$/.exec(str);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const meridiem = match[3];
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    hours = (hours % 12) + (meridiem[0] === 'p' ? 12 : 0);
  }
  if (hours > 23 || minutes > 59) return null;
  return `${pad(hours)}:${pad(minutes)}`;
}

const toDate = (n: number): Date => new Date(2000, 0, 1, Math.floor(n / 60), n % 60);

function timeFormat(lang?: string): Intl.DateTimeFormat {
  const options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' };
  try {
    return new Intl.DateTimeFormat(
      lang || (typeof navigator === 'undefined' ? undefined : navigator.language),
      options,
    );
  } catch {
    return new Intl.DateTimeFormat(undefined, options);
  }
}

export function formatTime(value: string, lang?: string): string {
  const n = toMinutes(value);
  return n === null ? (value ?? '') : timeFormat(lang).format(toDate(n));
}

let uid = 0;
const nowMinutes = (): number => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
/** The element's own lang, else the browser's language (as s-date-field formats dates). */
const langOf = (el: Element): string | undefined => localeOf(el);

class MTimeField extends MolarisInputField {
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    min: 'string',
    max: 'string',
    step: { type: 'number', default: 30 },
  };
  static sheets = [...MolarisInputField.sheets, 'overlay', 'time-field'];
  static get template(): string {
    return `${super.template}<div class="m-panel time-panel" part="picker" role="dialog" aria-label="Choose a time"><div class="time-head"><s-button class="prev" variant="tertiary" icon="chevron-left" accessibilityLabel="Earlier times"></s-button><div class="time-title" aria-live="polite"></div><s-button class="next" variant="tertiary" icon="chevron-right" accessibilityLabel="Later times"></s-button></div><div class="time-grid" role="listbox" aria-label="Times"></div></div>`;
  }

  declare min: string;
  declare max: string;
  declare step: number;

  #panel: AnchoredPanel;
  #uid = `m-time-field-${++uid}`;
  #active = -1;
  #typed = false;
  /** The next input comes from a paste. */
  #pasted = false;
  #page = 0;
  /** The times (minutes after midnight) of the page shown. */
  #cells: number[] = [];

  constructor() {
    super();
    const control = this.control;
    control.setAttribute('role', 'combobox');
    control.setAttribute('aria-haspopup', 'listbox');
    control.setAttribute('aria-expanded', 'false');
    control.setAttribute('aria-autocomplete', 'list');
    const grid = qs(this, '.time-grid');
    grid.id = `${this.#uid}-grid`;
    control.setAttribute('aria-controls', grid.id);
    this.#panel = new AnchoredPanel(this, qs(this, '.time-panel'), () => this.anchorBox(), {
      onToggle: (open: boolean) => {
        control.setAttribute('aria-expanded', String(open));
        if (open) {
          qs(this, '.time-panel').classList.remove('keys');
          const n = toMinutes(this.value) ?? nowMinutes();
          this.#page = this.#pageOf(n);
          this.#build();
          this.#setActive(this.#indexOf(n));
          this.#panel.position();
        } else {
          this.#setActive(-1);
        }
      },
    });
    // The picker never takes focus: the control keeps it while the pointer picks.
    this.#panel.el.addEventListener('mousedown', (event) => event.preventDefault(), {
      capture: true,
    });
    // A press on the header buttons turns the page and gives focus back to the input, as the calendar does;
    // from the keyboard (detail 0) focus stays on the button.
    qs(this, '.prev').addEventListener('click', (event) => {
      this.#turn(-1);
      if ((event as MouseEvent).detail) control.focus({ preventScroll: true });
    });
    qs(this, '.next').addEventListener('click', (event) => {
      this.#turn(1);
      if ((event as MouseEvent).detail) control.focus({ preventScroll: true });
    });
    grid.addEventListener('click', (event) => {
      const cell = event
        .composedPath()
        .find(
          (n): n is HTMLElement => n instanceof HTMLElement && n.classList.contains('time-cell'),
        );
      if (!cell || cell.classList.contains('not-allowed')) return;
      this.#choose(this.#cells[Number(cell.dataset.index)]);
      this.#panel.hide();
      control.focus();
    });
    grid.addEventListener('pointermove', () => qs(this, '.time-panel').classList.remove('keys'));
    // Typing only moves the picker; the value changes on commit (blur, Enter) or a pick.
    // A whole time pasted in (Ctrl+A, Ctrl+V) is taken as it is and closes the picker, as in m-date-field;
    // other pasted text is typing.
    control.addEventListener('paste', () => {
      if (this.#locked()) return;
      this.#pasted = true;
      setTimeout(() => (this.#pasted = false));
    });
    control.addEventListener(
      'input',
      (event) => {
        event.stopImmediatePropagation();
        this.#typed = true;
        const pasted = this.#pasted;
        this.#pasted = false;
        if (pasted) {
          const parsed = parseTime(control.value);
          const n = toMinutes(parsed);
          const { min, max } = this.#bounds();
          if (parsed && n !== null && n >= min && n <= max) {
            this.#commitTyped();
            this.#panel.hide();
            return;
          }
        }
        if (!this.#locked() && !this.#panel.open) this.#panel.show();
        this.#matchTyped();
      },
      { capture: true },
    );
    control.addEventListener(
      'change',
      (event) => {
        event.stopImmediatePropagation();
        this.#commitTyped();
      },
      { capture: true },
    );
    control.addEventListener('click', () => {
      if (!this.#locked() && !this.#panel.open) this.#panel.show();
    });
    control.addEventListener('keydown', (event) => this.#onKey(event as KeyboardEvent));
    // Focus moving into the picker (its header buttons) keeps it open, as in m-date-field; leaving both closes it.
    const inside = (next: EventTarget | null): boolean =>
      next instanceof Node && (this.#panel.el.contains(next) || this.root.contains(next));
    const leave = (event: FocusEvent): void => {
      if (inside(event.relatedTarget)) return;
      this.#commitTyped();
      this.#panel.hide();
    };
    control.addEventListener('blur', (event) => leave(event as FocusEvent));
    this.#panel.el.addEventListener('focusout', (event) => leave(event as FocusEvent));
  }

  #locked(): boolean {
    return this.flag('disabled') || this.flag('read-only');
  }

  prefixContent(): { icon: string; text: string } {
    return { icon: this.str('icon') || 'clock', text: this.str('prefix') };
  }
  suffixContent(): string {
    return '';
  }
  // A plain function of the element, not a private method: the base class calls it while constructing.
  displayValue(value: string): string {
    return formatTime(value, langOf(this));
  }
  acceptsInput(data: string): boolean {
    return /^[\d:.\shapmAPM]+$/.test(data);
  }

  render(): void {
    super.render();
    if (!this.str('placeholder')) this.control.placeholder = 'HH:MM';
    this.$('.time-panel')?.setAttribute(
      'aria-label',
      t('molaris.timeField.picker', 'Choose a time'),
    );
    this.$('.time-head .prev')?.setAttribute(
      'accessibilityLabel',
      t('molaris.timeField.earlier', 'Earlier times'),
    );
    this.$('.time-head .next')?.setAttribute(
      'accessibilityLabel',
      t('molaris.timeField.later', 'Later times'),
    );
    this.$('.time-grid')?.setAttribute('aria-label', t('molaris.timeField.times', 'Times'));
  }

  #step(): number {
    return Math.min(720, Math.max(1, Math.round(this.step || 30)));
  }
  /** Hours a page: the most that keeps it to 24 times, and a divisor of 12 so no page crosses noon. */
  #span(): number {
    const fit = Math.floor((24 * this.#step()) / 60);
    return [12, 6, 4, 3, 2, 1].find((h) => h <= fit) ?? 1;
  }
  #pages(): number {
    return Math.ceil(24 / this.#span());
  }
  #pageOf(n: number): number {
    return Math.min(this.#pages() - 1, Math.floor(n / (this.#span() * 60)));
  }
  #bounds(): { min: number; max: number } {
    const min = toMinutes(this.str('min')) ?? 0;
    const max = toMinutes(this.str('max')) ?? 1439;
    return { min, max: Math.max(min, max) };
  }
  /** The cell of a time on this page: itself, else the closest. */
  #indexOf(n: number | null): number {
    if (n === null) return -1;
    const exact = this.#cells.indexOf(n);
    if (exact >= 0) return exact;
    const at = this.#cells.findIndex((c) => c >= n);
    if (at < 0) return this.#cells.length - 1;
    const before = this.#cells[at - 1];
    return at > 0 && before !== undefined && n - before < (this.#cells[at] ?? 0) - n ? at - 1 : at;
  }

  #build(): void {
    const step = this.#step();
    const start = this.#page * this.#span() * 60;
    const end = Math.min(1440, start + this.#span() * 60);
    const cells: number[] = [];
    for (let n = start; n < end; n += step) cells.push(n);
    this.#cells = cells;
    const format = timeFormat(langOf(this));
    const h12 = /h1[12]/.test(format.resolvedOptions().hourCycle ?? '');
    const label = (n: number): string =>
      h12
        ? format
            .formatToParts(toDate(n))
            .filter((part) => part.type !== 'dayPeriod')
            .map((part) => part.value)
            .join('')
            .trim()
        : format.format(toDate(n));
    const first = cells[0];
    const last = cells[cells.length - 1];
    let title = '';
    if (first !== undefined && last !== undefined) {
      if (this.#span() === 12 && h12)
        title =
          format.formatToParts(toDate(first)).find((part) => part.type === 'dayPeriod')?.value ??
          '';
      else if (typeof format.formatRange === 'function')
        title = format.formatRange(toDate(first), toDate(last));
      else title = `${format.format(toDate(first))} – ${format.format(toDate(last))}`;
    }
    qs(this, '.time-title').textContent = title;
    (qs(this, '.prev') as HTMLElement & { disabled: boolean }).disabled = this.#page === 0;
    (qs(this, '.next') as HTMLElement & { disabled: boolean }).disabled =
      this.#page >= this.#pages() - 1;
    const { min, max } = this.#bounds();
    const selected = toMinutes(this.value);
    const now = nowMinutes();
    const nowCell = now - (now % step);
    qs(this, '.time-grid').replaceChildren(
      ...cells.map((n, i) => {
        const cell = document.createElement('div');
        cell.className = 'time-cell';
        cell.id = `${this.#uid}-${i}`;
        cell.dataset.index = String(i);
        cell.setAttribute('role', 'option');
        cell.setAttribute('part', 'option');
        cell.textContent = label(n);
        cell.setAttribute('aria-label', format.format(toDate(n)));
        const off = n < min || n > max;
        cell.classList.toggle('not-allowed', off);
        if (off) cell.setAttribute('aria-disabled', 'true');
        cell.classList.toggle('selected', n === selected);
        cell.setAttribute('aria-selected', String(n === selected));
        cell.classList.toggle('now', n === nowCell);
        return cell;
      }),
    );
  }

  #turn(dir: number): void {
    const next = Math.min(this.#pages() - 1, Math.max(0, this.#page + dir));
    if (next === this.#page) return;
    const keep = this.#active >= 0 ? this.#active : 0;
    this.#page = next;
    this.#build();
    this.#setActive(Math.min(keep, this.#cells.length - 1));
  }

  #setActive(i: number): void {
    this.#active = i;
    const cells = Array.from(qs(this, '.time-grid').children);
    cells.forEach((cell, k) => cell.classList.toggle('active', k === i));
    const cell = cells[i];
    if (i >= 0 && cell) this.control.setAttribute('aria-activedescendant', cell.id);
    else this.control.removeAttribute('aria-activedescendant');
  }

  /** Moves the active time by delta steps, across pages, skipping times outside min and max. */
  #move(delta: number): void {
    const { min, max } = this.#bounds();
    const step = this.#step();
    let n = (this.#cells[this.#active] ?? this.#cells[0] ?? 0) + delta * step;
    while (n >= 0 && n < 1440 && (n < min || n > max)) n += Math.sign(delta) * step;
    if (n < 0 || n >= 1440) return;
    const page = this.#pageOf(n);
    if (page !== this.#page) {
      this.#page = page;
      this.#build();
    }
    this.#setActive(this.#indexOf(n));
  }

  #matchTyped(): void {
    const n = toMinutes(parseTime(this.control.value));
    if (n === null) return;
    const page = this.#pageOf(n);
    if (page !== this.#page) {
      this.#page = page;
      this.#build();
    }
    this.#setActive(this.#indexOf(n));
  }

  #choose(n: number | undefined): void {
    this.#typed = false;
    if (n === undefined) return;
    const time = fromMinutes(n);
    const changed = time !== this.value;
    this.commitValue(time, { input: changed, change: changed });
    this.control.value = this.displayValue(time);
  }

  #commitTyped(): void {
    if (!this.#typed) return;
    this.#typed = false;
    const parsed = parseTime(this.control.value);
    const n = toMinutes(parsed);
    const { min, max } = this.#bounds();
    if (parsed === null || (parsed !== '' && (n === null || n < min || n > max))) {
      this.control.value = this.displayValue(this.value);
      this.dispatchEvent(new Event('invalid'));
      return;
    }
    if (parsed !== this.value) this.commitValue(parsed, { change: true });
    else this.control.value = this.displayValue(this.value);
  }

  #onKey(event: KeyboardEvent): void {
    if (this.#locked()) return;
    const open = this.#panel.open;
    const panel = qs(this, '.time-panel');
    const keys = open && panel.classList.contains('keys');
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      panel.classList.add('keys');
      if (!open) {
        this.#panel.show();
        panel.classList.add('keys');
        return;
      }
      this.#typed = false;
      // The first press shows where the keys are; the next ones move a row.
      if (!keys && this.#active >= 0) return;
      this.#move(event.key === 'ArrowDown' ? 4 : -4);
      return;
    }
    if (keys && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      const rtl = getComputedStyle(this).direction === 'rtl';
      this.#move((event.key === 'ArrowRight') !== rtl ? 1 : -1);
      return;
    }
    if (open && (event.key === 'PageUp' || event.key === 'PageDown')) {
      event.preventDefault();
      panel.classList.add('keys');
      this.#turn(event.key === 'PageDown' ? 1 : -1);
      return;
    }
    if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (this.#typed) this.#commitTyped();
      else {
        const n = this.#cells[this.#active];
        const { min, max } = this.#bounds();
        if (n !== undefined && n >= min && n <= max) this.#choose(n);
      }
      this.#panel.hide();
      return;
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      this.#typed = false;
      this.control.value = this.displayValue(this.value);
      this.#panel.hide();
    }
  }
}

export { MTimeField };

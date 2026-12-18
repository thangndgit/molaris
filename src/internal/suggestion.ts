// molaris-suggestion: accept and dismiss for a value the app suggested (AI fill, a smart default), shared by
// every field through FieldController. Molaris only.
//
//   field.suggest('Blue');            // remembers the current value, shows "Blue" as a suggestion
//   <m-text-field tone="magic" indicator suggested value="Blue">   // or mark one the app already filled
//
// While `suggested` is set (and the field is not disabled, read-only or loading), two icon buttons sit at the
// end of the box, a check ("Accept suggestion") and an x ("Dismiss suggestion"), and the border is dashed, as
// the admin draws suggested values. The icons keep their standard size; only the spacing is tight. Everything
// else at the end of the box (suffix such as a unit, steppers, eyedropper, reveal, clear, accessory, counter,
// a select's chevron) steps aside meanwhile, so the end of the box holds one group. Pair it with tone="magic" so the field reads as AI work.
//   Accept: clears `suggested`, keeps the value, fires "suggestionaccept".
//   Dismiss: fires a cancelable "suggestiondismiss"; unless cancelled, clears `suggested` and, after suggest(),
//            puts back the value from before the suggestion. Without suggest() the app restores it.
//   Editing the value (typing, picking, a stepper) takes the suggestion as the user's own: `suggested` clears
//   and "suggestionaccept" fires with detail.edited true.
// Neither fires input or change, the same as setting value from code.
import { p, defineSheet, DESKTOP_QUERY } from './core.js';
import type { MolarisElement } from './element.js';
import { css } from './literals.js';
import { t } from './i18n.js';

const SUGGESTION_CSS = css`
  /* Touch screens: the buttons are built like m-number-field's +/- buttons there, 40px squares on a gray fill,
     4px apart, reaching 4px into the box's end padding. With a fine pointer (desktop): standard 20px icons in
     round 20px buttons with no gap, the icons' own inner space keeping them apart, as an accessory sits. */
  .m-suggestion {
    position: relative;
    z-index: 1;
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: ${p('space-100', '.25rem')};
    margin-inline-end: calc(${p('space-100', '.25rem')} * -1);
  }
  /* One group at the end of the box: the controls there (steppers, chevron, eyedropper, reveal, clear, accessory,
     counter) step aside while it shows. A suffix such as a unit stays next to the value. */
  .m-box:has(.m-suggestion:not([hidden])) :is(.trailing, .accessory, .counter, .counter-bottom),
  .m-suggestion:not([hidden]) ~ .select-arrow {
    display: none !important;
  }
  .m-suggestion[hidden] {
    display: none;
  }
  .m-suggestion-button {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: ${p('width-1000', '2.5rem')};
    block-size: ${p('height-1000', '2.5rem')};
    border-radius: ${p('border-radius-control-inner', '.25rem')};
    background-color: ${p('color-bg-fill-transparent-secondary', 'rgba(0,0,0,.06)')};
    overflow: hidden;
    cursor: pointer;
    --s-icon-color§: ${p('color-icon', '#4a4a4a')};
  }
  .m-suggestion-button:hover {
    background-color: ${p('color-bg-fill-tertiary-hover', '#d4d4d4')};
  }
  .m-suggestion-button:active {
    background-color: ${p('color-bg-fill-tertiary-active', '#ccc')};
  }
  /* Optical centering: Polaris draws the check half a unit lower than the x in its 16-unit box (center 8.5
     against 8), so side by side the check looks low. Lift it by that half unit. */
  .m-suggestion-button:first-child s-icon {
    translate: 0 calc(${p('space-025', '.0625rem')} / -2);
  }
  @media ${DESKTOP_QUERY} {
    .m-suggestion {
      gap: 0;
    }
    .m-suggestion-button {
      inline-size: ${p('space-500', '1.25rem')};
      block-size: ${p('space-500', '1.25rem')};
      border-radius: ${p('border-radius-full', '9999px')};
      background-color: transparent;
    }
    .m-suggestion-button:hover {
      --s-icon-color§: ${p('color-icon-hover', '#303030')};
      background-color: ${p('color-bg-fill-transparent-hover', 'rgba(0, 0, 0, .05)')};
    }
    .m-suggestion-button:active {
      background-color: ${p('color-bg-fill-transparent-active', 'rgba(0, 0, 0, .08)')};
    }
  }
  .m-suggestion-button:focus-visible {
    outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
    outline-offset: ${p('space-025', '.0625rem')};
  }
  /* The dashed border of a suggested value, drawn on its own layer so it stays while the field has focus:
     the solid inner border goes and the focus ring (an outline) keeps working around it. Error and disabled
     keep their own looks. */
  :host .m-box.suggested.suggested:not(.error, .disabled, .read-only) {
    position: relative;
    box-shadow: none;
  }
  :host .m-box.suggested.suggested:not(.error, .disabled, .read-only)::before {
    content: '';
    position: absolute;
    inset: 0;
    border: ${p('border-width-025', '.0625rem')} dashed
      var(--m-tone-accent, ${p('color-icon-ai', '#8051ff')});
    border-radius: inherit;
    pointer-events: none;
  }
  /* Focus looks like any focused field: Polaris' focus outline stays, and the dashes take the color and
     width of its inner border (a 2px blue inset ring on touch screens, a 1px dark border with a fine pointer). */
  :host
    .m-box.suggested.suggested:is(:has(input:focus, textarea:focus), .select:focus-within):not(
      .error,
      .disabled,
      .read-only
    )::before {
    border-width: ${p('border-width-050', '.125rem')};
    border-color: ${p('color-border-focus', '#005bd3')};
  }
  @media ${DESKTOP_QUERY} {
    :host
      .m-box.suggested.suggested:is(:has(input:focus, textarea:focus), .select:focus-within):not(
        .error,
        .disabled,
        .read-only
      )::before {
      border-width: ${p('border-width-025', '.0625rem')};
      border-color: ${p('color-input-border-active', '#1a1a1a')};
    }
  }
`;
defineSheet('suggestion', () => SUGGESTION_CSS);

type SuggestionHost = MolarisElement & { value: unknown };
type Snapshot = { value: string; display: string | null };

/** Whether the accept and dismiss buttons show: suggested, and not disabled, read-only or loading. */
export function suggestionShown(host: MolarisElement): boolean {
  return (
    host.flag('suggested') &&
    !host.flag('disabled') &&
    !host.flag('read-only') &&
    !host.flag('loading')
  );
}

export class SuggestionController {
  readonly host: SuggestionHost;
  #previous: Snapshot | null = null;

  constructor(host: MolarisElement) {
    this.host = host as SuggestionHost;
  }

  /** Shows `value` as a suggestion; dismissing it puts back the value (and display-value) it replaces. */
  suggest(value: unknown, displayValue?: string): void {
    const host = this.host;
    this.#previous = {
      value: String(host.value ?? ''),
      display: host.getAttribute('display-value'),
    };
    host.value = value == null ? '' : String(value);
    if (displayValue !== undefined) host.setAttribute('display-value', displayValue);
    host.setAttribute('suggested', '');
  }

  /** Fills `container` with the two buttons once, shows or hides it, and marks `box` for the dashed border. */
  render(container: HTMLElement | null, box: HTMLElement | null): void {
    const shown = suggestionShown(this.host);
    if (container) {
      if (!container.firstChild) {
        container.append(
          this.#button('check', '', () => this.accept()),
          this.#button('x', '', () => this.dismiss()),
        );
      }
      if (shown) this.#label(container);
      container.hidden = !shown;
    }
    box?.classList.toggle('suggested', shown);
  }

  /** The user keeps the suggestion. edited: they changed the value rather than pressing accept. */
  accept(edited = false): void {
    const host = this.host;
    if (!host.flag('suggested')) return;
    this.#previous = null;
    const hadFocus = this.#focusInside();
    host.removeAttribute('suggested');
    if (hadFocus) host.focus();
    host.dispatchEvent(new CustomEvent('suggestionaccept', { bubbles: true, detail: { edited } }));
  }

  /** The user turns the suggestion down. Cancel the event to keep it, or to restore the value yourself. */
  dismiss(): void {
    const host = this.host;
    if (!host.flag('suggested')) return;
    const event = new CustomEvent('suggestiondismiss', { bubbles: true, cancelable: true });
    if (!host.dispatchEvent(event)) return;
    const previous = this.#previous;
    this.#previous = null;
    const hadFocus = this.#focusInside();
    if (previous) {
      host.value = previous.value;
      if (previous.display === null) host.removeAttribute('display-value');
      else host.setAttribute('display-value', previous.display);
    }
    host.removeAttribute('suggested');
    if (hadFocus) host.focus();
  }

  // The buttons vanish once the suggestion is settled, so focus goes back to the field instead of the page.
  #focusInside(): boolean {
    return Boolean(this.host.shadowRoot?.activeElement?.closest?.('.m-suggestion'));
  }

  /** Accept / dismiss labels in the admin's language: "Accept suggested {label}" as in Polaris. */
  #label(container: HTMLElement): void {
    const label = this.host.getAttribute('label')?.trim() ?? '';
    const [accept, dismiss] = Array.from(container.children) as HTMLElement[];
    const set = (button: HTMLElement | undefined, text: string): void => {
      if (!button) return;
      button.setAttribute('aria-label', text);
      button.title = text;
    };
    set(
      accept,
      label
        ? t('actions.acceptSuggestion', 'Accept suggested {label}', { label })
        : t('molaris.suggestion.accept', 'Accept suggestion'),
    );
    set(
      dismiss,
      label
        ? t('actions.dismissSuggestion', 'Dismiss suggested {label}', { label })
        : t('molaris.suggestion.dismiss', 'Dismiss suggestion'),
    );
  }

  #button(icon: string, label: string, onClick: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'm-suggestion-button';
    button.setAttribute('aria-label', label);
    button.title = label;
    const sIcon = document.createElement('s-icon');
    sIcon.setAttribute('type', icon);
    button.append(sIcon);
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      onClick();
    });
    return button;
  }
}

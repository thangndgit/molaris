// molaris-field: what m-select and m-text-field share (details/error line, tone highlight, corner badge,
// loading sheen). Elements create a FieldController and adopt the "field" sheet.
import { DESKTOP_QUERY, p, defineSheet, badgeFor } from './core.js';
import type { ReactiveController } from './context.js';
import type { MolarisElement } from './element.js';
import { LOADING_CSS, setLoading } from './loading.js';
import { SuggestionController } from './suggestion.js';
import { css } from './literals.js';

// ---------------------------------------------------------------------------------------------------------
// Shared field behavior (m-select, m-text-field): details/error line, tone highlight, corner badge, loading.
// The field box carries class "m-box"; the badge is ".m-badge"; the details line is ".field-details".
// ---------------------------------------------------------------------------------------------------------
const FIELD_CSS = css`
  /* details / error (Polaris field details) */
  .field-details {
    --s-icon-display§: inline-flex;
    --s-icon-vertical-align§: middle;
    display: flex;
    align-items: flex-start;
    gap: ${p('space-050', '.125rem')};
    font-size: ${p('font-size-details-text', '.75rem')};
    line-height: ${p('font-line-height-body-small', '1rem')};
    color: ${p('color-text-secondary', '#616161')};
  }
  .field-details.is-error {
    --s-icon-color§: ${p('color-details-text-critical', '#8e0b21')};
    color: ${p('color-details-text-critical', '#8e0b21')};
  }
  .field-details.is-disabled {
    --s-icon-color§: ${p('color-icon-disabled', '#ccc')};
    color: ${p('color-text-disabled', '#b5b5b5')};
  }
  .field-details-icon {
    flex-shrink: 0;
    display: inline-flex;
  }

  /* tone highlight: never replaces the focus ring, error or disabled states */
  .m-box.toned:not(.error, .disabled, .read-only) {
    background-color: var(--m-tone-field-bg);
  }
  .m-box.toned:not(
      .error,
      .disabled,
      .read-only,
      :has(input:focus, textarea:focus),
      .select:focus-within
    ) {
    box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')} var(--m-tone-border);
  }
  .m-box.toned:hover:not(
      .error,
      .disabled,
      .read-only,
      .loading,
      :has(input:focus, textarea:focus),
      .select:focus-within
    ) {
    background-color: var(--m-tone-field-bg-hover);
  }
  /* Focus looks exactly like Polaris' (inner border, focus outline, touch inset ring); only the tone's wash
     stays. :host raises specificity above the element's own focus background. */
  :host
    .m-box.toned:is(:has(input:focus, textarea:focus), .select:focus-within):not(
      .error,
      .disabled,
      .read-only,
      .loading
    ) {
    background-color: var(--m-tone-field-bg);
  }
  :host([tone='magic']) .m-box.toned:not(.error, .disabled) .prefix-icon {
    --s-icon-color§: ${p('color-icon-ai', '#8051ff')};
  }
  :host(:state(tone-magic)) .m-box.toned:not(.error, .disabled) .prefix-icon {
    --s-icon-color§: ${p('color-icon-ai', '#8051ff')};
  }

  /* corner badge */
  /* Touch screens draw fields taller, so the corner badge grows with them (20px, 16px with a fine pointer). */
  .m-badge {
    position: absolute;
    inset-block-start: -0.4375rem;
    inset-inline-end: -0.4375rem;
    z-index: 1;
    display: grid;
    place-items: center;
    inline-size: 1.25rem;
    block-size: 1.25rem;
    border-radius: 50%;
    color: var(--m-tone-badge-fg);
    background: var(--m-tone-badge-bg);
    box-shadow:
      0 0 0 ${p('border-width-025', '.0625rem')} var(--m-tone-badge-ring),
      0 0 0 0.125rem ${p('color-bg-surface', '#fff')};
  }
  .m-badge svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }
  @media ${DESKTOP_QUERY} {
    .m-badge {
      inset-block-start: -0.375rem;
      inset-inline-end: -0.375rem;
      inline-size: 1rem;
      block-size: 1rem;
    }
  }

  /* required: " *" after the label, as s-* fields render it */
  .required-asterisk {
    color: ${p('color-text-critical', '#8e0b21')};
  }
  ${LOADING_CSS}
`;
defineSheet('field', () => FIELD_CSS);

const FIELD_COLOR_PROPS: Record<string, string> = {
  background: '--m-tone-field-bg',
  'border-color': '--m-tone-border',
  'indicator-color': '--m-tone-badge-fg',
};

/**
 * FieldController: what every Molaris field shares, driven by the host's attributes after each render.
 *   details / error line (".field-details"), tone highlight and loading on the box (".m-box"),
 *   corner badge (".m-badge") with indicator / indicator-label, aria-busy while loading.
 * The element renders its own control and toggles .disabled / .error / .read-only on the box; this
 * controller reads the same attributes, so elements don't pass anything in.
 *
 *   constructor() { super(); new FieldController(this); }
 */
class FieldController implements ReactiveController {
  readonly host: MolarisElement;
  /** Accept and dismiss for a suggested value (the `suggested` attribute, suggest()); see molaris-suggestion. */
  readonly suggestion: SuggestionController;

  constructor(host: MolarisElement) {
    this.host = host;
    this.suggestion = new SuggestionController(host);
    host.addController(this);
  }

  hostUpdated(): void {
    const host = this.host;
    const disabled = host.flag('disabled');
    const error = host.str('error');
    const details = host.$('.field-details') as HTMLElement | null;
    const box = host.$('.m-box') as HTMLElement | null;
    const badge = host.$('.m-badge') as HTMLElement | null;
    if (details) this.#renderDetails(details, { error, text: host.str('details'), disabled });
    // m-checkbox has no badge: it takes a tone and loading, never an indicator.
    if (box) this.#renderTone(box, badge, { disabled, error });
    this.suggestion.render(host.$('.m-suggestion') as HTMLElement | null, box);
  }

  #renderDetails(
    details: HTMLElement,
    { error, text, disabled }: { error: string; text: string; disabled: boolean },
  ): void {
    details.hidden = !error && !text;
    details.classList.toggle('is-error', Boolean(error));
    details.classList.toggle('is-disabled', disabled);
    details.setAttribute('aria-live', error ? 'polite' : 'off');
    details.replaceChildren();
    if (error) {
      const icon = document.createElement('span');
      icon.className = 'field-details-icon';
      icon.innerHTML = '<s-icon type="alert-circle" size="small" tone="auto"></s-icon>';
      details.append(icon, document.createTextNode(error));
    } else {
      details.textContent = text;
    }
  }

  #renderTone(
    box: HTMLElement,
    badge: HTMLElement | null,
    { disabled, error }: { disabled: boolean; error: string },
  ): void {
    const host = this.host;
    const tone = host.tone;
    const loading = host.flag('loading');
    box.classList.toggle('toned', tone !== 'auto');
    // Loading freezes the field (see molaris-loading): no hover state, caret or Tab stop until it ends.
    setLoading(box, loading);
    if (!badge) return;
    const show = tone !== 'auto' && host.flag('indicator') && !disabled && !error;
    badge.hidden = !show;
    badge.innerHTML = show ? badgeFor(tone) : '';
    const label = host.str('indicator-label');
    if (show && label) {
      badge.setAttribute('aria-label', label);
      badge.title = label;
    } else {
      badge.removeAttribute('aria-label');
      badge.removeAttribute('title');
    }
  }
}

/** Writes a field label: its text and, for required fields, the " *" Polaris adds (hidden from assistive tech,
 *  which reads the control's required state instead). */
function renderLabel(target: Element, text: string, required: boolean): void {
  target.replaceChildren(text);
  if (!required || !text) return;
  const asterisk = document.createElement('span');
  asterisk.className = 'required-asterisk';
  asterisk.setAttribute('aria-hidden', 'true');
  asterisk.textContent = ' *';
  target.append(asterisk);
}

export { FIELD_COLOR_PROPS, FieldController, renderLabel };

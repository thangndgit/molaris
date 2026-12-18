// molaris-card: <m-card>, a card with the look of s-section (admin-next light) and the API of the old Polaris
// Card: a heading, a header slot for actions, a footer slot for right-aligned buttons, a subdued background and
// padding="none" for edge-to-edge content such as tables. One element, always drawn as a card.
//
//   <m-card heading="Variants">
//     <s-button slot="actions" variant="tertiary">Edit</s-button>
//     …
//     <s-button slot="footer">Cancel</s-button>
//     <s-button slot="footer" variant="primary">Save</s-button>
//   </m-card>
//
// Always a card, wherever it sits: the s-section surface (container shadow and radius, padded 12px on mobile and
// 16px on desktop) with the header (heading + actions, medium heading) inside it at the top. Nested in another
// card or in s-page's aside it stays a full card; for the flat sub-section and aside look, use s-section.
// Next to an s-section in a page or aside it uses the same tokens and padding.
//
// Media: one slot, placed by media-placement. "start" and "top" put it edge to edge (the old MediaCard, landscape
// and portrait); "end" puts it inside the padding after the content (the old CalloutCard illustration). Images
// anywhere else in the card stay ordinary content. dismissible adds a close button on the corner, as m-banner.
//
//   <m-card heading="Get started" media-placement="start" dismissible>
//     <s-image slot="media" src="…" alt=""></s-image>
//     <s-paragraph>…</s-paragraph>
//   </m-card>
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';
import { t } from '../../internal/i18n.js';

const SHADOW_CONTAINER =
  '0 .3125rem .3125rem -.15625rem rgba(0,0,0,.03),0 .1875rem .1875rem -.09375rem #00000005,0 .125rem .125rem -.0625rem #00000005,0 .0625rem .0625rem -.03125rem #00000008,0 .03125rem .03125rem 0 #0000000a,0 0 0 .0625rem #0000000f';

const CARD_CSS = css`
  :host {
    display: block;
    min-inline-size: 0;
  }
  :host([hidden]) {
    display: none !important;
  }
  .section {
    --m-card-padding: ${p('space-300', '.75rem')};
    position: relative;
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
    /* Stretched by a grid or flex parent (cards side by side), the card fills the height. */
    block-size: 100%;
  }
  .section > .card {
    flex: auto;
  }
  @media ${DESKTOP_QUERY} {
    .section {
      --m-card-padding: ${p('space-400', '1rem')};
    }
  }

  /* dismiss: placed as m-banner's: a small close button on the top end corner, out of the card's clip, shown on hover
   or focus (always on touch screens). A banner's tone sets its chip apart; a card is the same white as the chip, so
   the chip gets a raised shadow (with its hairline) instead of the banner's white ring. It sits past the corner, so the header keeps its full width. */
  .dismiss {
    position: absolute;
    inset-block-start: calc(-1 * ${p('space-150', '.375rem')});
    inset-inline-end: 0;
    z-index: ${p('z-index-1', '100')};
    display: flex;
    justify-content: center;
    align-items: center;
    background: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    border-radius: ${p('border-radius-action', '.5rem')};
    box-shadow: ${p('shadow-300', '0 .5rem 1rem -.25rem rgba(0,0,0,.05), 0 .125rem .25rem rgba(0,0,0,.05), 0 0 0 .0625rem rgba(0,0,0,.06)')};
    opacity: 0;
    transition: opacity ${p('motion-duration-100', '100ms')}
      ${p('motion-ease', 'cubic-bezier(.25, .1, .25, 1)')};
  }
  .subdued .dismiss {
    background: ${p('color-bg-surface-secondary', 'rgba(247,247,247,1)')};
  }
  .section:where(:hover, :focus-within) .dismiss {
    opacity: 1;
  }
  @media (pointer: coarse) {
    .dismiss {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .dismiss {
      transition: none;
    }
  }
  @media ${DESKTOP_QUERY} {
    .dismiss {
      inset-inline-end: calc(
        -1 * ${p('space-100', '.25rem')} - ${p('border-width-025', '.0625rem')}
      );
    }
  }

  /* header: heading at the start, actions at the end; wraps under the heading when there is no room */
  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${p('space-200', '.5rem')} ${p('space-400', '1rem')};
  }
  .header[hidden],
  .heading[hidden],
  .actions[hidden],
  .footer[hidden] {
    display: none;
  }
  .heading {
    flex: 1 1 0;
    min-inline-size: auto;
    margin: 0;
    overflow-wrap: anywhere;
    text-wrap: pretty;
    color: ${p('color-text', 'rgba(48,48,48,1)')};
    font-size: ${p('font-size-heading-medium', '.8125rem')};
    line-height: ${p('font-line-height-heading-medium', '1.25rem')};
    letter-spacing: ${p('font-letter-spacing-heading-medium', '0')};
    font-weight: ${p('font-weight-heading-medium', '600')};
  }
  .actions {
    display: flex;
    flex: 0 1 auto;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: ${p('space-200', '.5rem')};
    min-inline-size: 0;
    margin-inline-start: auto;
  }

  /* header, at the top of the content: actions don't make the row taller */
  .body > .header {
    margin-block-end: ${p('space-200', '.5rem')};
  }
  .body > .header .actions {
    margin-block: calc(-1 * ${p('space-100', '.25rem')});
  }

  /* the card */
  .card {
    flex-grow: 1;
    min-inline-size: 0;
    box-sizing: border-box;
    padding: var(--m-card-padding);
    background: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    border-radius: ${p('border-radius-container', '.75rem')};
    corner-shape: ${p('border-radius-corner-shape', 'normal')};
    box-shadow: ${p('shadow-container', SHADOW_CONTAINER)};
    overflow: clip;
  }
  .subdued .card {
    background: ${p('color-bg-surface-secondary', 'rgba(247,247,247,1)')};
  }
  .pad-none .card {
    padding: 0;
  }
  /* edge to edge: the header and footer keep the padding */
  .pad-none .body > .header {
    padding-inline: var(--m-card-padding);
    padding-block-start: var(--m-card-padding);
  }
  .pad-none .footer {
    padding: 0 var(--m-card-padding) var(--m-card-padding);
  }

  /* footer: buttons at the end, under the content */
  .footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: ${p('space-200', '.5rem')};
    margin-block-start: ${p('space-400', '1rem')};
  }

  /* media: one slot, three placements. Fill placements (start, top) put the media edge to edge and pad the content
   instead of the card; the media box has no height of its own (the slot sits in an absolutely placed box), so a
   tall photo never makes the card taller: s-image's img is 100% of that box, and it is cropped to cover. */
  .body {
    min-inline-size: 0;
  }
  .media {
    position: relative;
    min-inline-size: 0;
    overflow: clip;
  }
  .media[hidden],
  .dismiss[hidden] {
    display: none;
  }
  .fill {
    position: absolute;
    inset: 0;
  }
  slot[name='media']::slotted(:is(img, video, picture)) {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
  .media-start .card,
  .media-top .card {
    padding: 0;
  }
  .media-start .body,
  .media-top .body {
    box-sizing: border-box;
    padding: var(--m-card-padding);
  }
  .pad-none.media-start .body,
  .pad-none.media-top .body {
    padding: 0;
  }
  /* start: media 40% at the start, content beside it. The content needs 18.375rem, so the row wraps and the media goes
   on top, full width, when the card itself is narrower than 30.625rem: Polaris' sm breakpoint, measured on the card
   rather than the window, so a card in a narrow column stacks too. */
  .media-start .card {
    display: flex;
    flex-wrap: wrap;
  }
  .media-start .media {
    flex: 1 1 var(--m-card-media-inline-size, 40%);
    min-inline-size: min(10rem, 100%);
    min-block-size: var(--m-card-media-block-size, 10rem);
  }
  .media-start .body {
    flex: 999 1 0;
    min-inline-size: min(18.375rem, 100%);
  }
  /* top: media across the top at a fixed ratio */
  .media-top .media {
    aspect-ratio: var(--m-card-media-aspect-ratio, 16 / 9);
  }
  /* end: an illustration inside the padding at the end, as the old Polaris CalloutCard; shown at its own ratio */
  .media-end .card {
    display: flex;
    align-items: center;
    gap: var(--m-card-padding);
  }
  .media-end .body {
    flex: 1 1 0;
  }
  .media-end .media {
    order: 1;
    flex: 0 1 var(--m-card-media-inline-size, 6.25rem);
    max-inline-size: 30%;
    overflow: visible;
  }
  .media-end .fill {
    position: static;
  }
  .media-end slot[name='media']::slotted(:is(img, video, picture)) {
    block-size: auto;
  }

  @media print {
    .card {
      box-shadow: none;
      border: ${p('border-width-025', '.0625rem')} solid ${p('color-border', 'rgba(227,227,227,1)')};
    }
  }
`;
defineSheet('card', () => CARD_CSS);

let headingIds = 0;

/**
 * A card with the look of s-section and the API of the old Polaris Card: a heading, header actions, footer
 * buttons and a subdued background.
 *
 * @slot - The card content.
 * @slot media - An image (s-image, img) or video placed by media-placement. Images elsewhere in the card are content.
 * @slot actions - Buttons or a menu at the end of the header, such as an Edit button.
 * @slot footer - Buttons at the end, under the content, such as Cancel and Save.
 * @csspart section - The outer section wrapper.
 * @csspart header - The header row (heading + actions).
 * @csspart heading - The visible heading.
 * @csspart actions - The header actions slot wrapper.
 * @csspart card - The card surface.
 * @csspart media - The box around the media slot.
 * @csspart body - The header, content and footer, beside or under the media.
 * @csspart footer - The footer slot wrapper.
 * @cssprop --m-card-media-inline-size - Media width: 40% for start, 6.25rem for end.
 * @cssprop --m-card-media-block-size - Least media height for start, also when it wraps on top. Default 10rem.
 * @cssprop --m-card-media-aspect-ratio - Media ratio for top. Default 16 / 9.
 */
class MCard extends MolarisElement {
  static props: Record<string, PropDef> = {
    /** The card heading. The heading, inside the card at the top of it. */
    heading: 'string',
    /** "base" pads the card 12px on mobile and 16px on desktop; "none" lets content such as a table reach the edges (the header and footer keep their padding). */
    padding: { type: 'string', default: 'base' },
    /** "subdued" uses the secondary surface, for less important content. */
    background: { type: 'string', default: 'base' },
    /** Names the region for screen readers instead of the heading. */
    'accessibility-label': 'string',
    /** Where the media slot goes: "start" (edge to edge, beside the content; on top when the card is narrower than 490px, the Polaris sm breakpoint), "top" (edge to edge, above the content) or "end" (inside the padding, after the content, as the old CalloutCard illustration). */
    'media-placement': { type: 'string', default: 'start' },
    /** Shows a close button on the top end corner, placed as m-banner's. It fires dismiss, then hides the card unless that was cancelled. */
    dismissible: 'boolean',
  };
  static events = ['dismiss', 'afterhide'];
  static sheets = ['card'];
  static template = html` <section class="section" part="section">
    <div class="card" part="card">
      <div class="media" part="media" hidden>
        <div class="fill"><slot name="media"></slot></div>
      </div>
      <div class="body" part="body">
        <div class="header" part="header" hidden>
          <div class="heading" part="heading" role="heading" hidden></div>
          <div class="actions" part="actions" hidden><slot name="actions"></slot></div>
        </div>
        <slot></slot>
        <div class="footer" part="footer" hidden><slot name="footer"></slot></div>
      </div>
    </div>
    <div class="dismiss" hidden>
      <s-button-context size="small"
        ><s-button icon="x" variant="tertiary" accessibilitylabel="Dismiss"></s-button
      ></s-button-context>
    </div>
  </section>`;

  declare heading: string;
  declare padding: string;
  declare background: string;

  #headingId = `m-card-heading-${++headingIds}`;
  /** s-image elements this card set objectFit="cover" on, so it can take it back when they stop filling. */
  #fitted = new WeakSet<Element>();

  constructor() {
    super();
    for (const slot of this.root.querySelectorAll('slot')) {
      slot.addEventListener('slotchange', () => this.requestRender());
    }
    qs(this, '.heading').id = this.#headingId;
    qs(this, '.dismiss s-button').addEventListener('click', () => this.dismiss());
  }

  /** Fires a cancelable "dismiss"; hides unless a listener called preventDefault(). As m-banner. */
  dismiss(): void {
    if (!this.dispatchEvent(new Event('dismiss', { cancelable: true }))) return;
    this.hidden = true;
    this.dispatchEvent(new Event('afterhide'));
  }

  /** The closest card-like ancestor (another card of this tag, or an s-section), across shadow roots: it only
   *  sets the heading level (3 inside another card, else 2); the look never changes. */
  #parentCard(): Element | null {
    let node: Node | null = this.parentNode;
    while (node) {
      if (
        node instanceof Element &&
        (node.localName === this.localName || node.localName === 's-section')
      )
        return node;
      node = node instanceof ShadowRoot ? node.host : node.parentNode;
    }
    return null;
  }

  #filled(name: string): boolean {
    const slot = qs<HTMLSlotElement>(this, `slot[name="${name}"]`);
    return slot
      .assignedNodes({ flatten: true })
      .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
  }

  // The heading level comes from where the card sits; connecting (also after a move) renders again.
  render(): void {
    const nested = this.#parentCard() !== null;
    const heading = this.str('heading').trim();
    const label = this.str('accessibility-label').trim();
    const hasActions = this.#filled('actions');
    const hasFooter = this.#filled('footer');

    const section = qs(this, '.section');
    section.className = 'section';
    section.classList.add(
      this.padding === 'none' ? 'pad-none' : 'pad-base',
      this.background === 'subdued' ? 'subdued' : 'base',
    );

    const header = qs(this, '.header');
    header.hidden = !heading && !hasActions;

    const headingEl = qs(this, '.heading');
    headingEl.textContent = heading;
    headingEl.hidden = !heading;
    headingEl.setAttribute('aria-level', nested ? '3' : '2');
    // As s-section: an accessibility label names the region and replaces the visible heading for screen readers.
    headingEl.toggleAttribute('aria-hidden', Boolean(label && heading));
    if (label) {
      section.setAttribute('aria-label', label);
      section.removeAttribute('aria-labelledby');
    } else if (heading) {
      section.setAttribute('aria-labelledby', this.#headingId);
      section.removeAttribute('aria-label');
    } else {
      section.removeAttribute('aria-label');
      section.removeAttribute('aria-labelledby');
    }

    const dismissible = this.flag('dismissible');
    qs(this, '.dismiss').hidden = !dismissible;
    qs(this, '.dismiss s-button').setAttribute(
      'accessibilityLabel',
      t('actions.dismiss', 'Dismiss'),
    );
    section.classList.toggle('dismissible', dismissible);
    qs(this, '.actions').hidden = !hasActions;
    qs(this, '.footer').hidden = !hasFooter;
    this.#media(section);
  }

  #media(section: HTMLElement): void {
    const has = this.#filled('media');
    const value = this.str('media-placement');
    const placement = ['start', 'top', 'end'].includes(value) ? value : 'start';
    const fills = has && placement !== 'end';
    qs(this, '.media').hidden = !has;
    if (has) section.classList.add('has-media', `media-${placement}`);
    // s-image draws its img with object-fit: contain unless told otherwise, which letterboxes a filled box.
    for (const el of qs<HTMLSlotElement>(this, 'slot[name="media"]').assignedElements({
      flatten: true,
    })) {
      if (el.localName !== 's-image') continue;
      if (fills && !el.hasAttribute('objectfit')) {
        el.setAttribute('objectfit', 'cover');
        this.#fitted.add(el);
      } else if (!fills && this.#fitted.has(el)) {
        el.removeAttribute('objectfit');
        this.#fitted.delete(el);
      }
    }
  }
}

export { MCard };

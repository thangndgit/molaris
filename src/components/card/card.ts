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
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';

const SHADOW_CONTAINER =
  '0 .3125rem .3125rem -.15625rem rgba(0,0,0,.03),0 .1875rem .1875rem -.09375rem #00000005,0 .125rem .125rem -.0625rem #00000005,0 .0625rem .0625rem -.03125rem #00000008,0 .03125rem .03125rem 0 #0000000a,0 0 0 .0625rem #0000000f';

const CARD_CSS = css`
:host { display: block; min-inline-size: 0; }
:host([hidden]) { display: none !important; }
.section {
  --m-card-padding: ${p('space-300', '.75rem')};
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
}
@media ${DESKTOP_QUERY} { .section { --m-card-padding: ${p('space-400', '1rem')}; } }

/* header: heading at the start, actions at the end; wraps under the heading when there is no room */
.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${p('space-200', '.5rem')} ${p('space-400', '1rem')};
}
.header[hidden], .heading[hidden], .actions[hidden], .footer[hidden] { display: none; }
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

/* header, inside the card: actions don't make the row taller */
.card > .header { margin-block-end: ${p('space-200', '.5rem')}; }
.card > .header .actions { margin-block: calc(-1 * ${p('space-100', '.25rem')}); }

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
.subdued .card { background: ${p('color-bg-surface-secondary', 'rgba(247,247,247,1)')}; }
.pad-none .card { padding: 0; }
/* edge to edge: the header and footer keep the padding */
.pad-none .card > .header { padding-inline: var(--m-card-padding); padding-block-start: var(--m-card-padding); }
.pad-none .footer { padding: 0 var(--m-card-padding) var(--m-card-padding); }

/* footer: buttons at the end, under the content */
.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: ${p('space-200', '.5rem')};
  margin-block-start: ${p('space-400', '1rem')};
}

@media print {
  .card { box-shadow: none; border: ${p('border-width-025', '.0625rem')} solid ${p('color-border', 'rgba(227,227,227,1)')}; }
}
`;
defineSheet('card', () => CARD_CSS);

let headingIds = 0;

/**
 * A card with the look of s-section and the API of the old Polaris Card: a heading, header actions, footer
 * buttons and a subdued background.
 *
 * @slot - The card content.
 * @slot actions - Buttons or a menu at the end of the header, such as an Edit button.
 * @slot footer - Buttons at the end, under the content, such as Cancel and Save.
 * @csspart section - The outer section wrapper.
 * @csspart header - The header row (heading + actions).
 * @csspart heading - The visible heading.
 * @csspart actions - The header actions slot wrapper.
 * @csspart card - The padded surface.
 * @csspart footer - The footer slot wrapper.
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
  };
  static sheets = ['card'];
  static template = html`
    <section class="section" part="section">
      <div class="card" part="card">
        <div class="header" part="header" hidden>
          <div class="heading" part="heading" role="heading" hidden></div>
          <div class="actions" part="actions" hidden><slot name="actions"></slot></div>
        </div>
        <slot></slot>
        <div class="footer" part="footer" hidden><slot name="footer"></slot></div>
      </div>
    </section>`;

  declare heading: string;
  declare padding: string;
  declare background: string;

  #headingId = `m-card-heading-${++headingIds}`;

  constructor() {
    super();
    for (const slot of this.root.querySelectorAll('slot')) {
      slot.addEventListener('slotchange', () => this.requestRender());
    }
    qs(this, '.heading').id = this.#headingId;
  }

  /** The closest card-like ancestor (another card of this tag, or an s-section), across shadow roots: it only
   *  sets the heading level (3 inside another card, else 2); the look never changes. */
  #parentCard(): Element | null {
    let node: Node | null = this.parentNode;
    while (node) {
      if (node instanceof Element && (node.localName === this.localName || node.localName === 's-section')) return node;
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

    qs(this, '.actions').hidden = !hasActions;
    qs(this, '.footer').hidden = !hasFooter;
  }
}

export { MCard };
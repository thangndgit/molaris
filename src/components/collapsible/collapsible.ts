// molaris-collapsible: <m-collapsible>, a heading row that shows and hides the content under it. Molaris only:
// Polaris has no disclosure, and s-clickable has no expanded state for screen readers.
//
//   <m-card padding="none">
//     <m-collapsible heading="How long does shipping take?" name="faq" open>
//       <s-paragraph>Orders leave within 1 to 2 business days.</s-paragraph>
//     </m-collapsible>
//     <s-divider></s-divider>
//     <m-collapsible heading="Can I return an item?" name="faq">…</m-collapsible>
//   </m-card>
//
// The title is a button inside a heading, with aria-expanded and aria-controls, as the WAI-ARIA accordion
// pattern asks. The end slot sits beside it, outside the button, for a badge, a summary or a link: links and
// buttons there work as themselves, and a click anywhere else on the row toggles. The whole row grays on hover
// like s-clickable and shows the focus ring; the content starts a little below it, so the hover never runs
// into the text. Collapsibles with the same name (in the same document or shadow root) open one at a time,
// like <details name>. Closed content is hidden from screen readers and the tab order. The height animates
// unless the reader prefers reduced motion.
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';

const DURATION = p('motion-duration-200', '200ms');
const EASE = p('motion-ease', 'cubic-bezier(.25,.1,.25,1)');

const COLLAPSIBLE_CSS = css`
  :host {
    /* As s-section: 12px on mobile, 16px on desktop. */
    --m-collapsible-padding: ${p('space-300', '.75rem')};
    display: block;
    min-inline-size: 0;
  }
  :host([hidden]) {
    display: none !important;
  }
  @media ${DESKTOP_QUERY} {
    :host {
      --m-collapsible-padding: ${p('space-400', '1rem')};
    }
  }
  .row {
    display: flex;
    align-items: center;
    gap: ${p('space-200', '.5rem')};
    padding-inline: var(--m-collapsible-padding);
    cursor: pointer;
    color: ${p('color-text', 'rgba(48,48,48,1)')};
    font-family: ${p('font-family-sans', "Inter, -apple-system, BlinkMacSystemFont, 'San Francisco', 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif")};
    transition: background-color ${p('motion-duration-100', '100ms')} ${EASE};
  }
  /* No grey tap flash on iOS (Polaris clears it on its hosts too), and no hover left stuck after a tap on touch screens. */
  .row {
    -webkit-tap-highlight-color: transparent;
  }
  @media (hover: hover) {
    .row:hover {
      background-color: ${p('color-bg-surface-hover', 'rgba(247,247,247,1)')};
    }
  }
  .row:active {
    background-color: ${p('color-bg-surface-active', 'rgba(243,243,243,1)')};
  }
  /* The ring goes round the whole row, end slot included, though only the title button takes focus. */
  .row:has(.head:focus-visible) {
    outline: ${p('border-width-050', '.125rem')} solid
      ${p('color-border-focus', 'rgba(0,91,211,1)')};
    outline-offset: calc(-1 * ${p('border-width-050', '.125rem')});
  }
  /* Heading and end slot share one wrapping line: the end slot sits beside the heading while it fits and wraps
     under it when it doesn't, with no breakpoint, so a short badge stays inline and a long summary drops.
     space-between pushes it to the end beside the heading and leaves it at the start once wrapped. */
  .main {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    column-gap: ${p('space-300', '.75rem')};
    row-gap: ${p('space-050', '.125rem')};
    flex: 1 1 auto;
    min-inline-size: 0;
    padding-block: ${p('space-300', '.75rem')};
  }
  .heading {
    margin: 0;
    flex: 0 1 auto;
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  .head {
    all: unset;
    box-sizing: border-box;
    display: block;
    inline-size: 100%;
    cursor: pointer;
    font-size: ${p('font-size-heading-medium', '.8125rem')};
    line-height: ${p('font-line-height-heading-medium', '1.25rem')};
    font-weight: ${p('font-weight-heading-medium', '600')};
    text-align: start;
    overflow-wrap: anywhere;
  }
  .head:focus-visible {
    outline: none;
  }
  .end {
    display: flex;
    align-items: center;
    gap: ${p('space-200', '.5rem')};
    flex: 0 1 auto;
    min-inline-size: 0;
    text-align: start;
  }
  .end[hidden] {
    display: none;
  }
  /* With an icon first in the heading, the line starts past the icon and the heading reaches back over it, so a
     wrapped end slot lines up with the heading text. */
  .has-end.has-icon .main {
    padding-inline-start: calc(var(--m-collapsible-icon, 1.25rem) + ${p('space-200', '.5rem')});
  }
  .has-end.has-icon .heading {
    margin-inline-start: calc(
      -1 * (var(--m-collapsible-icon, 1.25rem) + ${p('space-200', '.5rem')})
    );
  }
  .disabled .row,
  .disabled .head {
    cursor: default;
  }
  .disabled .row {
    color: ${p('color-text-disabled', 'rgba(181,181,181,1)')};
    background-color: transparent;
  }
  .title {
    display: block;
    min-inline-size: 0;
  }
  /* An icon and text in the heading slot sit in a row and keep the heading's font. The icon sits on the first line,
     so it doesn't float between lines when the heading wraps (larger mobile type makes that common); render() centres
     it on that line. */
  ::slotted([slot='heading']) {
    display: flex;
    align-items: flex-start;
    gap: ${p('space-200', '.5rem')};
  }
  .chevron {
    display: inline-flex;
    flex: none;
    transition: transform ${DURATION} ${EASE};
  }
  .open .chevron {
    transform: rotate(180deg);
  }
  /* Rows 0fr → 1fr animate the height without measuring. visibility hides closed content from screen readers
     and the tab order, switching after the close animation and before the open one. */
  .panel {
    display: grid;
    grid-template-rows: 0fr;
    visibility: hidden;
    transition:
      grid-template-rows ${DURATION} ${EASE},
      visibility 0s linear ${DURATION};
  }
  .open .panel {
    grid-template-rows: 1fr;
    visibility: visible;
    transition:
      grid-template-rows ${DURATION} ${EASE},
      visibility 0s;
  }
  .clip {
    min-block-size: 0;
    overflow: hidden;
  }
  .content {
    padding-block: ${p('space-100', '.25rem')} var(--m-collapsible-padding);
    padding-inline: var(--m-collapsible-padding);
  }
  @media (prefers-reduced-motion: reduce) {
    .row,
    .chevron,
    .panel,
    .open .panel {
      transition: none;
    }
  }
`;
defineSheet('collapsible', () => COLLAPSIBLE_CSS);

// No role="region" on the panel: a page of FAQs would become a dozen landmarks (the ARIA accordion pattern
// keeps regions to about six). The button's aria-expanded and aria-controls carry the relationship.
// Clicks on these, inside the end slot or shadow roots, are theirs; a click anywhere else on the row toggles.
const INTERACTIVE =
  'a[href],button,input,select,textarea,label,summary,[tabindex],[contenteditable],s-button,s-link,s-clickable,s-checkbox,s-switch,s-select,s-text-field,s-clickable-chip';

class MCollapsible extends MolarisElement {
  static props: Record<string, PropDef> = {
    /** The row's text. For richer content, use the heading slot. */
    heading: 'string',
    /** Shows the content. Reflects, and toggles when the row is clicked. */
    open: 'boolean',
    /** Collapsibles with the same name open one at a time. */
    name: 'string',
    /** The heading level announced to screen readers, 1 to 6. */
    'heading-level': { type: 'number', default: 3 },
    disabled: 'boolean',
  };
  static delegatesFocus = true;
  static events = ['toggle'];
  static sheets = ['collapsible'];
  static template = html`<div class="root">
    <div class="row" part="row">
      <div class="main">
        <div class="heading" role="heading" part="heading">
          <button
            class="head"
            type="button"
            part="head"
            aria-expanded="false"
            aria-controls="panel"
          >
            <span class="title" part="title"
              ><slot name="heading"></slot><span class="heading-text"></span
            ></span>
          </button>
        </div>
        <span class="end" part="end" hidden><slot name="end"></slot></span>
      </div>
      <span class="chevron" aria-hidden="true"><s-icon type="chevron-down"></s-icon></span>
    </div>
    <div class="panel" id="panel" part="panel">
      <div class="clip">
        <div class="content" part="content"><slot></slot></div>
      </div>
    </div>
  </div>`;

  // The icon whose margin render() set, to clear it when the heading changes.
  #icon: HTMLElement | null = null;

  constructor() {
    super();
    const head = qs(this, '.head');
    const row = qs(this, '.row');
    row.addEventListener('click', (event) => {
      if (this.flag('disabled')) return;
      for (const node of event.composedPath()) {
        if (node === row) break;
        if (node !== head && node instanceof Element && node.matches(INTERACTIVE)) return;
      }
      this.toggle();
    });
    for (const name of ['heading', 'end'])
      qs(this, `slot[name="${name}"]`).addEventListener('slotchange', () => this.requestRender());
  }

  connectedCallback(): void {
    super.connectedCallback();
    // As <details name>: one inserted open while another of its group is open closes itself.
    if (this.flag('open') && this.#group().some((other) => other !== this && other.flag('open')))
      this.removeAttribute('open');
  }

  /** Opens the content (and closes the others with the same name). */
  show(): void {
    this.toggle(true);
  }

  /** Closes the content. */
  hide(): void {
    this.toggle(false);
  }

  /** Opens or closes the content; with force, sets it. Fires toggle when the state changes. */
  toggle(force?: boolean): void {
    const next = force ?? !this.flag('open');
    if (next === this.flag('open')) return;
    this.toggleAttribute('open', next);
  }

  attributeChanged(name: string, before: string | null, after: string | null): void {
    if (name !== 'open' || (before === null) === (after === null)) return;
    if (after !== null)
      for (const other of this.#group()) if (other !== this) other.removeAttribute('open');
    this.dispatchEvent(new Event('toggle'));
  }

  #group(): MCollapsible[] {
    const name = this.str('name');
    if (!name || !this.isConnected) return [this];
    const root = this.getRootNode() as Document | ShadowRoot;
    return [...root.querySelectorAll(`${this.localName}[name="${CSS.escape(name)}"]`)].filter(
      (el): el is MCollapsible => el instanceof MCollapsible,
    );
  }

  render(): void {
    const open = this.flag('open');
    const disabled = this.flag('disabled');
    const root = qs(this, '.root');
    root.classList.toggle('open', open);
    root.classList.toggle('disabled', disabled);

    const head = qs(this, '.head') as HTMLButtonElement;
    head.setAttribute('aria-expanded', String(open));
    head.disabled = disabled;

    const level = Math.min(6, Math.max(1, Math.round(Number(this.str('heading-level'))) || 3));
    qs(this, '.heading').setAttribute('aria-level', String(level));

    const slotted =
      (qs(this, 'slot[name="heading"]') as HTMLSlotElement).assignedNodes().length > 0;
    qs(this, '.heading-text').textContent = slotted ? '' : this.str('heading');
    const hasEnd = (qs(this, 'slot[name="end"]') as HTMLSlotElement).assignedNodes().length > 0;
    (qs(this, '.end') as HTMLElement).hidden = !hasEnd;
    root.classList.toggle('has-end', hasEnd);
    // An icon first in the heading slot: a wrapped end slot lines up past it, with the heading text. Its width
    // follows the icon's size (small is 16px, base 20px).
    const headingEls = (qs(this, 'slot[name="heading"]') as HTMLSlotElement).assignedElements();
    const icon = headingEls
      .map((el) =>
        el.localName === 's-icon'
          ? el
          : el.firstElementChild?.localName === 's-icon'
            ? el.firstElementChild
            : null,
      )
      .find(Boolean);
    const iconSize = icon?.getAttribute('size') === 'small' ? '1rem' : '1.25rem';
    root.classList.toggle('has-icon', !!icon);
    root.style.setProperty('--m-collapsible-icon', iconSize);
    // Centre the icon on the first line, whatever its size and the line height (20px desktop, 22-24px mobile).
    // ::slotted can't reach it, so it is set on the icon; browsers without the lh unit leave it at the top.
    if (this.#icon && this.#icon !== icon) this.#icon.style.removeProperty('margin-block-start');
    this.#icon = (icon as HTMLElement | null) ?? null;
    if (this.#icon) this.#icon.style.marginBlockStart = `calc((1lh - ${iconSize}) / 2)`;
  }
}

export { MCollapsible };

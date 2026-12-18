// molaris-tabs: <m-tabs>, <m-tab> and <m-tab-panel>, new in Molaris (Polaris has no tabs).
//
//   <m-tabs value="sync" variant="underline" accessibility-label="Settings">
//     <m-tab value="sync">Sync options</m-tab>
//     <m-tab value="setup">Setup guide <s-badge slot="end">2</s-badge></m-tab>
//     <m-tab-panel value="sync">…</m-tab-panel>
//     <m-tab-panel value="setup">…</m-tab-panel>
//   </m-tabs>
//
// Four looks, all on Polaris tokens: pill (default) fills the selected tab, as the views above admin index tables;
// underline draws a hairline under the row and a bar under the selected tab, which slides to the next one;
// segmented sets the tabs in a rounded track and raises the selected one; outline gives each tab a border and
// fills the selected one dark, like chips.
// As Polaris actions, tabs are 44px tall on phones and compact on desktop (the (min-width: 48rem), (pointer:
// fine) switch), and pill, segmented and outline tabs are fully rounded. Panels are optional: without them the
// tabs switch views and the app listens to change (detail.value), as the old Polaris Tabs. With them, the
// selected tab's panel shows and the others are hidden, not removed, so fields keep their values. Tabs that don't
// fit go into a More menu (measured on resize, never on scroll); the selected tab stays out. Inside
// <m-card padding="none"> the row lines up with the card and the panels take the card's padding.
// WAI-ARIA tabs: tablist, tab and tabpanel roles, aria-selected and aria-controls, one tab stop; arrow keys,
// Home and End move and select (automatic activation), skipping disabled tabs.
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';

const EASE = p('motion-ease', 'cubic-bezier(.25,.1,.25,1)');

const TAB_CSS = css`
  :host {
    display: inline-flex;
    flex: none;
    min-inline-size: 0;
    outline: none;
  }
  :host([hidden]) {
    display: none !important;
  }
  .tab {
    display: inline-flex;
    align-items: center;
    gap: ${p('space-150', '.375rem')};
    white-space: nowrap;
  }
  .start,
  .end {
    display: inline-flex;
    align-items: center;
  }
  /* A badge is see-through grey; on a filled selected tab it gets a white backing, set by m-tabs. */
  .end {
    border-radius: ${p('border-radius-200', '.5rem')};
    background: var(--m-tab-end-background, transparent);
  }
  .start[hidden],
  .end[hidden] {
    display: none;
  }
`;
defineSheet('tab', () => TAB_CSS);

const PANEL_CSS = css`
  :host {
    display: block;
    min-inline-size: 0;
    border-radius: ${p('border-radius-200', '.5rem')};
  }
  :host([hidden]) {
    display: none !important;
  }
  /* The panel a tab shows comes in with a short fade and rise. */
  :host(:not([hidden])) {
    animation: m-tab-panel-in ${p('motion-duration-200', '200ms')} ${EASE};
  }
  @keyframes m-tab-panel-in {
    from {
      opacity: 0;
      translate: 0 ${p('space-100', '.25rem')};
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([hidden])) {
      animation: none;
    }
  }
  :host(:focus-visible) {
    outline: ${p('border-width-050', '.125rem')} solid
      ${p('color-border-focus', 'rgba(0,91,211,1)')};
    outline-offset: ${p('space-050', '.125rem')};
  }
`;
defineSheet('tab-panel', () => PANEL_CSS);

const TABS_CSS = css`
  :host {
    /* As s-section: 12px on mobile, 16px on desktop, used for panels inside a card with no padding. */
    --m-tabs-padding: ${p('space-300', '.75rem')};
    display: block;
    min-inline-size: 0;
  }
  :host([hidden]) {
    display: none !important;
  }
  @media ${DESKTOP_QUERY} {
    :host {
      --m-tabs-padding: ${p('space-400', '1rem')};
    }
  }
  .bar {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: ${p('space-100', '.25rem')};
    min-inline-size: 0;
  }
  .list {
    position: relative;
    display: flex;
    align-items: center;
    gap: ${p('space-100', '.25rem')};
    /* Sized to its tabs, so More follows the last one; it shrinks when they don't fit. */
    flex: 0 1 auto;
    min-inline-size: 0;
    overflow: hidden;
  }

  /* Tabs and the More button share one look. Phones first: 44px, as Polaris buttons on touch; compact on desktop. */
  ::slotted(m-tab),
  .more {
    all: unset;
    box-sizing: border-box;
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: ${p('space-100', '.25rem')};
    min-block-size: 2.75rem;
    padding-inline: ${p('space-400', '1rem')};
    border-radius: ${p('border-radius-full', '624.9375rem')};
    color: ${p('color-text', 'rgba(48,48,48,1)')};
    font-family: ${p('font-family-sans', "Inter, -apple-system, BlinkMacSystemFont, 'San Francisco', 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif")};
    font-size: ${p('font-size-body-medium', '.8125rem')};
    line-height: ${p('font-line-height-body-medium', '1.25rem')};
    font-weight: ${p('font-weight-medium', '550')};
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    z-index: 2;
    transition:
      background-color ${p('motion-duration-150', '150ms')} ${EASE},
      color ${p('motion-duration-150', '150ms')} ${EASE},
      box-shadow ${p('motion-duration-150', '150ms')} ${EASE};
  }
  @media ${DESKTOP_QUERY} {
    ::slotted(m-tab),
    .more {
      min-block-size: ${p('height-700', '1.75rem')};
      padding-inline: ${p('space-300', '.75rem')};
    }
  }
  .more[hidden] {
    display: none;
  }
  ::slotted(m-tab:focus-visible),
  .more:focus-visible {
    outline: ${p('border-width-050', '.125rem')} solid
      ${p('color-border-focus', 'rgba(0,91,211,1)')};
    outline-offset: calc(-1 * ${p('border-width-050', '.125rem')});
  }
  ::slotted(m-tab[aria-disabled='true']) {
    color: ${p('color-text-disabled', 'rgba(181,181,181,1)')};
    cursor: default;
  }

  /* Hover and press for the tabs that aren't selected, in the looks that fill on hover. */
  @media (hover: hover) {
    :is(.pill, .segmented)
      ::slotted(m-tab:not([aria-selected='true']):not([aria-disabled='true']):hover),
    :is(.pill, .segmented) .more:hover {
      background-color: ${p('color-bg-fill-transparent-hover', 'rgba(0,0,0,.05)')};
    }
  }
  :is(.pill, .segmented)
    ::slotted(m-tab:not([aria-selected='true']):not([aria-disabled='true']):active),
  :is(.pill, .segmented) .more:active {
    background-color: ${p('color-bg-fill-transparent-active', 'rgba(0,0,0,.08)')};
  }

  /* pill: the selected tab is filled grey */
  .pill ::slotted(m-tab[aria-selected='true']) {
    --m-tab-end-background: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    background-color: ${p('color-bg-fill-transparent-selected', 'rgba(0,0,0,.08)')};
  }

  /* segmented: a rounded track; the selected tab is raised in white, as a segmented control */
  .segmented .bar {
    inline-size: fit-content;
    max-inline-size: 100%;
    padding: ${p('space-100', '.25rem')};
    border-radius: ${p('border-radius-full', '624.9375rem')};
    background: ${p('color-bg-fill-secondary', 'rgba(241,241,241,1)')};
  }
  .segmented .list {
    gap: ${p('space-050', '.125rem')};
  }
  .segmented ::slotted(m-tab),
  .segmented .more {
    min-block-size: ${p('height-900', '2.25rem')};
  }
  @media ${DESKTOP_QUERY} {
    .segmented .bar {
      padding: ${p('space-050', '.125rem')};
    }
    .segmented ::slotted(m-tab),
    .segmented .more {
      min-block-size: ${p('height-700', '1.75rem')};
    }
  }
  .segmented ::slotted(m-tab[aria-selected='true']) {
    background-color: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    box-shadow:
      0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border', 'rgba(227,227,227,1)')},
      ${p('shadow-100', '0rem .0625rem 0rem 0rem rgba(26,26,26,.07)')};
  }

  /* outline: every tab has a border, as a chip; the selected one is filled dark */
  .outline ::slotted(m-tab),
  .outline .more {
    background-color: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')}
      ${p('color-border', 'rgba(227,227,227,1)')};
  }
  @media (hover: hover) {
    .outline ::slotted(m-tab:not([aria-selected='true']):not([aria-disabled='true']):hover),
    .outline .more:hover {
      background-color: ${p('color-bg-surface-hover', 'rgba(247,247,247,1)')};
      box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')}
        ${p('color-border-hover', 'rgba(204,204,204,1)')};
    }
  }
  .outline ::slotted(m-tab:not([aria-selected='true']):not([aria-disabled='true']):active),
  .outline .more:active {
    background-color: ${p('color-bg-surface-active', 'rgba(241,241,241,1)')};
  }
  .outline ::slotted(m-tab[aria-disabled='true']) {
    box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')}
      ${p('color-border-disabled', 'rgba(235,235,235,1)')};
  }
  .outline ::slotted(m-tab[aria-selected='true']) {
    --m-tab-end-background: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    background-color: ${p('color-bg-fill-inverse', 'rgba(48,48,48,1)')};
    color: ${p('color-text-inverse', 'rgba(227,227,227,1)')};
    box-shadow: none;
  }

  /* underline: a hairline under the row, a bar under the selected tab, a grey one under a hovered tab */
  .underline .bar {
    box-shadow: inset 0 calc(-1 * ${p('border-width-025', '.0625rem')}) 0
      ${p('color-border', 'rgba(227,227,227,1)')};
  }
  .underline .list {
    gap: 0;
  }
  .underline ::slotted(m-tab),
  .underline .more {
    min-block-size: 3rem;
    border-radius: ${p('border-radius-200', '.5rem')} ${p('border-radius-200', '.5rem')} 0 0;
  }
  @media ${DESKTOP_QUERY} {
    .underline ::slotted(m-tab),
    .underline .more {
      min-block-size: ${p('height-1000', '2.5rem')};
    }
  }
  .underline ::slotted(m-tab:not([aria-selected='true'])),
  .underline .more {
    color: ${p('color-text-secondary', 'rgba(97,97,97,1)')};
  }
  .underline ::slotted(m-tab[aria-disabled='true']) {
    color: ${p('color-text-disabled', 'rgba(181,181,181,1)')};
  }
  @media (hover: hover) {
    .underline ::slotted(m-tab:not([aria-selected='true']):not([aria-disabled='true']):hover),
    .underline .more:hover {
      color: ${p('color-text', 'rgba(48,48,48,1)')};
      box-shadow: inset 0 calc(-1 * ${p('border-width-050', '.125rem')}) 0
        ${p('color-border-hover', 'rgba(204,204,204,1)')};
    }
  }
  .indicator {
    position: absolute;
    inset-block-end: 0;
    left: 0;
    inline-size: 0;
    block-size: ${p('border-width-050', '.125rem')};
    border-radius: ${p('border-radius-full', '624.9375rem')};
    background: ${p('color-text', 'rgba(48,48,48,1)')};
    pointer-events: none;
    visibility: hidden;
  }
  .underline .indicator.on {
    visibility: visible;
  }
  /* pill and segmented: the indicator is the selected tab's fill, a thumb under the tabs that slides to the next
     one; the selected tab itself stays clear while it shows. */
  :is(.pill, .segmented) .indicator {
    inset-block-end: auto;
    top: 0;
    z-index: 0;
    border-radius: ${p('border-radius-full', '624.9375rem')};
  }
  :is(.pill, .segmented) .indicator.on {
    visibility: visible;
  }
  .pill .indicator {
    background: ${p('color-bg-fill-transparent-selected', 'rgba(0,0,0,.08)')};
  }
  .segmented .indicator {
    background: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    box-shadow:
      0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border', 'rgba(227,227,227,1)')},
      ${p('shadow-100', '0rem .0625rem 0rem 0rem rgba(26,26,26,.07)')};
  }
  :is(.pill, .segmented).thumb ::slotted(m-tab[aria-selected='true']) {
    background-color: transparent;
    box-shadow: none;
  }
  /* outline: the dark fill slides too. The tabs' white chips and borders move to a layer under it (.chips, one
     box per tab), so the fill passing a tab isn't hidden by that tab's own white background. */
  .chips {
    display: none;
    position: absolute;
    inset: 0;
    z-index: 0;
    pointer-events: none;
  }
  .outline.thumb .chips {
    display: block;
  }
  .chip {
    position: absolute;
    top: 0;
    left: 0;
    border-radius: ${p('border-radius-full', '624.9375rem')};
    background: ${p('color-bg-surface', 'rgba(255,255,255,1)')};
    box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')}
      ${p('color-border', 'rgba(227,227,227,1)')};
  }
  .chip.disabled {
    box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')}
      ${p('color-border-disabled', 'rgba(235,235,235,1)')};
  }
  .outline .indicator {
    inset-block-end: auto;
    top: 0;
    z-index: 1;
    border-radius: ${p('border-radius-full', '624.9375rem')};
    background: ${p('color-bg-fill-inverse', 'rgba(48,48,48,1)')};
  }
  .outline .indicator.on {
    visibility: visible;
  }
  .outline.thumb ::slotted(m-tab) {
    background-color: transparent;
    box-shadow: none;
  }
  @media (hover: hover) {
    .outline.thumb ::slotted(m-tab:not([aria-selected='true']):not([aria-disabled='true']):hover) {
      background-color: ${p('color-bg-fill-transparent-hover', 'rgba(0,0,0,.05)')};
      box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')}
        ${p('color-border-hover', 'rgba(204,204,204,1)')};
    }
  }
  .outline.thumb ::slotted(m-tab:not([aria-selected='true']):not([aria-disabled='true']):active) {
    background-color: ${p('color-bg-fill-transparent-active', 'rgba(0,0,0,.08)')};
  }
  .outline.thumb ::slotted(m-tab[aria-selected='true']) {
    background-color: transparent;
    box-shadow: none;
  }
  .indicator.ready {
    transition:
      transform ${p('motion-duration-250', '250ms')} ${EASE},
      inline-size ${p('motion-duration-250', '250ms')} ${EASE},
      block-size ${p('motion-duration-250', '250ms')} ${EASE};
  }
  @media (prefers-reduced-motion: reduce) {
    .indicator.ready {
      transition: none;
    }
  }

  .panels {
    padding-block-start: ${p('space-300', '.75rem')};
    min-inline-size: 0;
  }
  .panels[hidden] {
    display: none;
  }

  /* Inside <m-card padding="none">: the row sits a little in from the card's edges (a hairline still runs edge
     to edge) and the panels take the card's padding. */
  .inset .bar {
    padding-inline: ${p('space-200', '.5rem')};
  }
  .inset:is(.pill, .outline) .bar {
    padding-block: ${p('space-200', '.5rem')};
  }
  .inset.segmented .bar {
    margin: ${p('space-200', '.5rem')};
    max-inline-size: calc(100% - 2 * ${p('space-200', '.5rem')});
    padding-inline: ${p('space-100', '.25rem')};
  }
  @media ${DESKTOP_QUERY} {
    .inset.segmented .bar {
      padding-inline: ${p('space-050', '.125rem')};
    }
  }
  .inset .panels {
    padding: var(--m-tabs-padding);
  }

  /* More menu */
  .items {
    display: grid;
    gap: ${p('space-050', '.125rem')};
    padding: ${p('space-150', '.375rem')};
    min-inline-size: 10rem;
  }
  .item {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    min-block-size: 2.75rem;
    padding: ${p('space-150', '.375rem')} ${p('space-300', '.75rem')};
    border-radius: ${p('border-radius-200', '.5rem')};
    color: ${p('color-text', 'rgba(48,48,48,1)')};
    font-family: ${p('font-family-sans', "Inter, -apple-system, BlinkMacSystemFont, 'San Francisco', 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif")};
    font-size: ${p('font-size-body-medium', '.8125rem')};
    line-height: ${p('font-line-height-body-medium', '1.25rem')};
    font-weight: ${p('font-weight-medium', '550')};
    cursor: pointer;
  }
  @media ${DESKTOP_QUERY} {
    .item {
      min-block-size: 0;
      padding-inline: ${p('space-200', '.5rem')};
    }
  }
  @media (hover: hover) {
    .item:not(:disabled):hover {
      background-color: ${p('color-bg-surface-hover', 'rgba(247,247,247,1)')};
    }
  }
  .item:focus-visible {
    outline: ${p('border-width-050', '.125rem')} solid
      ${p('color-border-focus', 'rgba(0,91,211,1)')};
    outline-offset: calc(-1 * ${p('border-width-050', '.125rem')});
  }
  .item:disabled {
    color: ${p('color-text-disabled', 'rgba(181,181,181,1)')};
    cursor: default;
  }
  @media (prefers-reduced-motion: reduce) {
    ::slotted(m-tab),
    .more,
    .indicator.ready {
      transition: none;
    }
  }
`;
defineSheet('tabs', () => TABS_CSS);

let ids = 0;
const VARIANTS = ['pill', 'underline', 'segmented', 'outline'];

class MTab extends MolarisElement {
  static props: Record<string, PropDef> = {
    /** Matches the panel with the same value, and is the tabs' value when selected. */
    value: 'string',
    /** Can't be selected; skipped by the arrow keys. */
    disabled: 'boolean',
  };
  static sheets = ['tab'];
  declare value: string;
  declare disabled: boolean;
  static template = html`<span class="tab" part="tab"
    ><span class="start" part="start" hidden><slot name="start"></slot></span
    ><span class="label" part="label"><slot></slot></span
    ><span class="end" part="end" hidden><slot name="end"></slot></span
  ></span>`;

  constructor() {
    super();
    for (const name of ['start', 'end'])
      qs(this, `slot[name="${name}"]`).addEventListener('slotchange', () => this.requestRender());
  }

  /** The tab's text, for the More menu: its own content, without the start and end slots. */
  get label(): string {
    return [...this.childNodes]
      .filter((node) => !(node instanceof Element && node.slot))
      .map((node) => node.textContent ?? '')
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
  }

  render(): void {
    for (const name of ['start', 'end']) {
      const filled = qs<HTMLSlotElement>(this, `slot[name="${name}"]`).assignedNodes().length > 0;
      qs(this, `.${name}`).hidden = !filled;
    }
  }
}

class MTabPanel extends MolarisElement {
  static props: Record<string, PropDef> = {
    /** Shows when the tab with the same value is selected. */
    value: 'string',
  };
  static sheets = ['tab-panel'];
  static template = html`<slot></slot>`;
  declare value: string;
}

class MTabs extends MolarisElement {
  static props: Record<string, PropDef> = {
    /** The selected tab's value; reflects when the user picks a tab. With none, the first enabled tab is selected. A tab with no value is known by its position, from "0". */
    value: 'string',
    /** The look: "pill" (default) fills the selected tab; "underline" draws a bar under it; "segmented" raises it in a rounded track; "outline" borders every tab and fills the selected one dark. */
    variant: { type: 'string', default: 'pill' },
    /** Names the row of tabs for screen readers. */
    'accessibility-label': 'string',
  };
  // change is dispatched, not listed in static events, which would add an onchange that shadows the native one.
  static sheets = ['tabs'];
  static template = html`<div class="root pill" part="root">
    <div class="bar" part="bar">
      <div class="list" role="tablist" part="list">
        <span class="chips" aria-hidden="true"></span><slot name="tab"></slot
        ><span class="indicator" aria-hidden="true"></span>
      </div>
      <button
        class="more"
        type="button"
        part="more"
        aria-haspopup="menu"
        aria-expanded="false"
        hidden
      >
        More<s-icon type="chevron-down" size="small"></s-icon>
      </button>
    </div>
    <m-popover class="menu" placement="bottom-end"><div class="items" role="menu"></div></m-popover>
    <div class="panels" part="panels" hidden><slot></slot></div>
  </div>`;

  declare value: string;
  declare variant: string;

  #resize: ResizeObserver | null = null;
  #mutations: MutationObserver | null = null;
  #selected: MTab | null = null;

  constructor() {
    super();
    const list = qs(this, '.list');
    list.addEventListener('click', (event) => {
      const tab = this.#tabs().find((t) => event.composedPath().includes(t));
      if (tab) this.#pick(tab, false);
    });
    list.addEventListener('keydown', (event) => this.#key(event as KeyboardEvent));
    qs(this, 'slot[name="tab"]').addEventListener('slotchange', () => this.requestRender());
    qs(this, 'slot:not([name])').addEventListener('slotchange', () => this.requestRender());

    const more = qs<HTMLButtonElement>(this, '.more');
    const menu = qs(this, '.menu') as HTMLElement & { anchorElement: Element | null };
    // The menu is driven by its open attribute, never its property: the first render can run before m-popover is
    // defined, and a property set then would shadow the element's own once it upgrades.
    more.addEventListener('click', () => {
      const open = !menu.hasAttribute('open');
      menu.anchorElement = more;
      menu.toggleAttribute('open', open);
      if (open) requestAnimationFrame(() => qs<HTMLElement>(this, '.item:not(:disabled)')?.focus());
    });
    menu.addEventListener('show', () => more.setAttribute('aria-expanded', 'true'));
    menu.addEventListener('hide', () => {
      more.setAttribute('aria-expanded', 'false');
      if (menu.contains(this.root.activeElement)) more.focus();
    });
    qs(this, '.items').addEventListener('click', (event) => {
      const item = (event.target as Element).closest<HTMLButtonElement>('.item');
      const tab = this.#tabs().find((t) => t.id === item?.dataset.tab);
      if (!tab || item?.disabled) return;
      menu.removeAttribute('open');
      this.#pick(tab, true);
    });
    qs(this, '.items').addEventListener('keydown', (event) => {
      const e = event as KeyboardEvent;
      const items = [...this.root.querySelectorAll<HTMLButtonElement>('.item:not(:disabled)')];
      const at = items.indexOf(this.root.activeElement as HTMLButtonElement);
      const next =
        e.key === 'ArrowDown'
          ? items[(at + 1) % items.length]
          : e.key === 'ArrowUp'
            ? items[(at - 1 + items.length) % items.length]
            : e.key === 'Home'
              ? items[0]
              : e.key === 'End'
                ? items[items.length - 1]
                : null;
      if (!next) return;
      e.preventDefault();
      next.focus();
    });
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.#resize ??= new ResizeObserver(() => this.#fit());
    this.#resize.observe(this);
    // Tabs and panels added, renamed, disabled or hidden; panels' own hidden is ours, so it is ignored.
    this.#mutations ??= new MutationObserver((records) => {
      if (
        records.some(
          (r) =>
            !(
              r.type === 'attributes' &&
              r.attributeName === 'hidden' &&
              r.target instanceof MTabPanel
            ),
        )
      )
        this.requestRender();
    });
    this.#mutations.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value', 'disabled', 'hidden'],
    });
    document.fonts?.ready.then(() => this.#fit());
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#resize?.disconnect();
    this.#mutations?.disconnect();
  }

  /** Selects the tab with this value, as setting value does; fires no change. */
  select(value: string): void {
    this.value = value;
  }

  #tabs(): MTab[] {
    return [...this.children].filter((el): el is MTab => el instanceof MTab && !el.hidden);
  }

  #panels(): MTabPanel[] {
    return [...this.children].filter((el): el is MTabPanel => el instanceof MTabPanel);
  }

  #valueOf(tab: MTab, index: number): string {
    return tab.value || String(index);
  }

  #pick(tab: MTab, focus: boolean): void {
    if (tab.disabled) return;
    const tabs = this.#tabs();
    const value = this.#valueOf(tab, tabs.indexOf(tab));
    const previous = this.#selected
      ? this.#valueOf(this.#selected, tabs.indexOf(this.#selected))
      : '';
    if (focus) {
      // From the More menu: the tab comes out of the menu first, then takes focus.
      this.value = value;
      this.performUpdate();
      tab.focus();
    }
    if (value === previous) return;
    this.value = value;
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value, previous } }));
  }

  #key(event: KeyboardEvent): void {
    const tabs = this.#tabs().filter((t) => !t.disabled && t.style.display !== 'none');
    const at = tabs.findIndex((t) => t === event.target || t.contains(event.target as Node));
    if (at < 0) return;
    const rtl = getComputedStyle(this).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const next =
      event.key === forward
        ? tabs[(at + 1) % tabs.length]
        : event.key === back
          ? tabs[(at - 1 + tabs.length) % tabs.length]
          : event.key === 'Home'
            ? tabs[0]
            : event.key === 'End'
              ? tabs[tabs.length - 1]
              : event.key === 'Enter' || event.key === ' '
                ? tabs[at]
                : null;
    if (!next) return;
    event.preventDefault();
    next.focus();
    this.#pick(next, false);
  }

  render(): void {
    const variant = VARIANTS.includes(this.variant) ? this.variant : 'pill';
    const root = qs(this, '.root');
    for (const v of VARIANTS) root.classList.toggle(v, v === variant);
    const parent = this.parentElement;
    root.classList.toggle(
      'inset',
      parent?.localName === 'm-card' && parent.getAttribute('padding') === 'none',
    );

    const list = qs(this, '.list');
    const label = this.str('accessibility-label');
    if (label) list.setAttribute('aria-label', label);
    else list.removeAttribute('aria-label');

    const tabs = this.#tabs();
    const panels = this.#panels();
    const enabled = tabs.filter((t) => !t.disabled);
    const wanted = this.str('value');
    const selected =
      enabled.find((t) => this.#valueOf(t, tabs.indexOf(t)) === wanted) ??
      (wanted ? null : enabled[0]) ??
      null;
    this.#selected = selected;

    tabs.forEach((tab, index) => {
      if (tab.slot !== 'tab') tab.slot = 'tab';
      if (!tab.id) tab.id = `m-tab-${++ids}`;
      const on = tab === selected;
      const value = this.#valueOf(tab, index);
      const panel = panels.find((pn, i) => (pn.value || String(i)) === value);
      if (panel && !panel.id) panel.id = `m-tab-panel-${++ids}`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(on));
      tab.setAttribute('tabindex', on || (!selected && tab === enabled[0]) ? '0' : '-1');
      if (tab.disabled) tab.setAttribute('aria-disabled', 'true');
      else tab.removeAttribute('aria-disabled');
      if (panel) tab.setAttribute('aria-controls', panel.id);
      else tab.removeAttribute('aria-controls');
    });
    // Tabs hidden by the page leave the row; make sure the ones we moved to the slot don't keep a stale state.
    for (const el of this.children)
      if (el instanceof MTab && el.hidden) el.removeAttribute('tabindex');

    panels.forEach((panel, i) => {
      const value = panel.value || String(i);
      const tab = tabs.find((t, index) => this.#valueOf(t, index) === value);
      const show = !!tab && tab === selected;
      if (panel.hidden === show) panel.hidden = !show;
      panel.setAttribute('role', 'tabpanel');
      if (!panel.hasAttribute('tabindex')) panel.setAttribute('tabindex', '0');
      if (tab) panel.setAttribute('aria-labelledby', tab.id);
    });
    const hasContent = qs<HTMLSlotElement>(this, 'slot:not([name])')
      .assignedNodes()
      .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
    qs(this, '.panels').hidden = !hasContent;
    this.#fit();
  }

  /** Puts the tabs that don't fit into the More menu (keeping the selected one out), then places the indicator. */
  #fit(): void {
    const list = qs(this, '.list');
    const more = qs<HTMLButtonElement>(this, '.more');
    const tabs = this.#tabs();
    for (const tab of tabs) tab.style.removeProperty('display');
    more.hidden = true;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const widths = tabs.map((t) => t.getBoundingClientRect().width);
    const total = widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, tabs.length - 1);
    const hidden: MTab[] = [];
    if (list.clientWidth > 0 && total > list.clientWidth + 0.5) {
      more.hidden = false;
      const room = list.clientWidth;
      const selected = this.#selected;
      let used = selected ? (widths[tabs.indexOf(selected)] ?? 0) : 0;
      let full = false;
      tabs.forEach((tab, i) => {
        if (tab === selected) return;
        const w = (widths[i] ?? 0) + (used > 0 ? gap : 0);
        if (!full && used + w <= room + 0.5) used += w;
        else {
          full = true;
          hidden.push(tab);
        }
      });
      for (const tab of hidden) tab.style.display = 'none';
    }
    if (hidden.length === 0) more.hidden = true;
    this.#renderMenu(hidden);
    this.#place();
  }

  #renderMenu(hidden: MTab[]): void {
    const items = qs(this, '.items');
    items.replaceChildren(
      ...hidden.map((tab) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'item';
        item.setAttribute('role', 'menuitem');
        item.dataset.tab = tab.id;
        item.disabled = tab.disabled;
        item.textContent = tab.label;
        return item;
      }),
    );
    if (hidden.length === 0) qs(this, '.menu').removeAttribute('open');
  }

  /** outline: a white, bordered box under each shown tab, below the sliding fill. */
  #placeChips(list: DOMRect): void {
    const layer = qs(this, '.chips');
    const tabs = this.#tabs().filter((t) => t.style.display !== 'none');
    while (layer.children.length > tabs.length) layer.lastElementChild!.remove();
    while (layer.children.length < tabs.length)
      layer.append(Object.assign(document.createElement('span'), { className: 'chip' }));
    tabs.forEach((tab, i) => {
      const chip = layer.children[i] as HTMLElement;
      const r = tab.getBoundingClientRect();
      chip.style.transform = `translate(${r.left - list.left}px, ${r.top - list.top}px)`;
      chip.style.inlineSize = `${r.width}px`;
      chip.style.blockSize = `${r.height}px`;
      chip.classList.toggle('disabled', tab.getAttribute('aria-disabled') === 'true');
    });
  }

  #place(): void {
    const indicator = qs(this, '.indicator');
    const root = qs(this, '.root');
    const selected = this.#selected;
    const variant = VARIANTS.includes(this.variant) ? this.variant : 'pill';
    if (!selected || selected.style.display === 'none') {
      indicator.classList.remove('on');
      root.classList.remove('thumb');
      return;
    }
    const list = qs(this, '.list').getBoundingClientRect();
    const box = selected.getBoundingClientRect();
    if (box.width === 0) return;
    if (variant === 'outline') this.#placeChips(list);
    const x = box.left - list.left;
    if (variant === 'underline') {
      indicator.style.transform = `translateX(${x}px)`;
      indicator.style.blockSize = '';
    } else {
      indicator.style.transform = `translate(${x}px, ${box.top - list.top}px)`;
      indicator.style.blockSize = `${box.height}px`;
    }
    indicator.style.inlineSize = `${box.width}px`;
    indicator.classList.add('on');
    root.classList.add('thumb');
    // Slide only from the second placement on, so the first one doesn't animate in from the start.
    if (!indicator.classList.contains('ready'))
      requestAnimationFrame(() => indicator.classList.add('ready'));
  }
}

export { MTabs, MTab, MTabPanel };

// molaris-overlay: AnchoredPanel, the picker panel of fields that open one (m-color-field, m-date-field).
// Like the panels of s-color-field and s-date-field it renders in the top layer (popover="manual") with fixed
// coordinates under the field box, so it is never clipped by scroll containers, cards or table cells.
//
//   const panel = new AnchoredPanel(host, qs(host, '.m-panel'), () => host.anchorBox(), { onToggle });
//   panel.show(); panel.hide(); panel.toggle(); panel.open
//
// Placement: below the anchor, start-aligned; above when it fits better; always 1rem inside the viewport.
// Light dismissal: Escape, or a press that starts outside the panel and the host. The panel follows the anchor
// while the page scrolls or resizes. The host decides what focus does (fields keep focus in their input).
import { p, defineSheet } from './core.js';
import { css } from './literals.js';
import type { MolarisElement } from './element.js';
import type { AnchorTarget } from './symbols.js';

const VIEWPORT_MARGIN = 16;
const ANCHOR_GAP = 4;

defineSheet(
  'overlay',
  () => css`
    .m-panel {
      position: fixed;
      inset: auto;
      margin: 0;
      border: 0;
      padding: 0;
      inline-size: max-content;
      block-size: auto;
      max-block-size: none;
      overflow: visible;
      color: ${p('color-text', '#303030')};
      background-color: ${p('color-bg-surface', '#ffffff')};
      box-shadow: ${p('shadow-popover', '0 .5rem 1.5rem -.5rem rgba(0,0,0,.28), 0 0 0 .0625rem rgba(0,0,0,.06)')};
      border-radius: ${p('border-radius-popover', '.75rem')};
      corner-shape: ${p('border-radius-corner-shape', 'normal')};
      z-index: ${p('z-index-12', '520')};
      outline: 0;
    }
    .m-panel:not(.is-open) {
      display: none;
    }
    .m-panel.is-open {
      animation: m-panel-in ${p('motion-duration-100', '100ms')}
        ${p('motion-ease-out', 'cubic-bezier(.19,.91,.38,1)')};
    }
    @keyframes m-panel-in {
      from {
        opacity: 0;
        transform: translateY(-0.25rem);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .m-panel.is-open {
        animation: none;
      }
    }
  `,
);

const SUPPORTS_POPOVER =
  typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

export type PanelOptions = {
  /** Called after the panel opens or closes. */
  onToggle?: (open: boolean) => void;
};

export class AnchoredPanel {
  readonly host: MolarisElement;
  readonly el: HTMLElement;
  #anchor: () => AnchorTarget;
  #options: PanelOptions;
  #open = false;
  #abort: AbortController | null = null;
  #frame = 0;

  constructor(
    host: MolarisElement,
    el: HTMLElement,
    anchor: () => AnchorTarget,
    options: PanelOptions = {},
  ) {
    this.host = host;
    this.el = el;
    this.#anchor = anchor;
    this.#options = options;
    if (SUPPORTS_POPOVER) el.setAttribute('popover', 'manual');
  }

  get open(): boolean {
    return this.#open;
  }

  show(): void {
    if (this.#open || !this.host.isConnected) return;
    this.#open = true;
    if (SUPPORTS_POPOVER && !this.el.matches(':popover-open')) this.el.showPopover();
    this.el.classList.add('is-open');
    this.position();
    this.#listen();
    this.#options.onToggle?.(true);
  }

  hide(): void {
    if (!this.#open) return;
    this.#open = false;
    this.#abort?.abort();
    this.#abort = null;
    cancelAnimationFrame(this.#frame);
    this.el.classList.remove('is-open');
    if (SUPPORTS_POPOVER && this.el.matches(':popover-open')) this.el.hidePopover();
    this.#options.onToggle?.(false);
  }

  toggle(): void {
    if (this.#open) this.hide();
    else this.show();
  }

  /** Places the panel under (or over) the anchor, inside the viewport. */
  position(): void {
    if (!this.#open) return;
    const rect = this.#anchor().getBoundingClientRect();
    const panel = this.el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const below = vh - rect.bottom - ANCHOR_GAP - VIEWPORT_MARGIN;
    const above = rect.top - ANCHOR_GAP - VIEWPORT_MARGIN;
    const top =
      panel.height <= below || below >= above
        ? rect.bottom + ANCHOR_GAP
        : rect.top - ANCHOR_GAP - panel.height;
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    let left = rtl ? rect.right - panel.width : rect.left;
    left = Math.min(left, vw - VIEWPORT_MARGIN - panel.width);
    left = Math.max(left, VIEWPORT_MARGIN);
    this.el.style.top = `${Math.round(top)}px`;
    this.el.style.left = `${Math.round(left)}px`;
  }

  #listen(): void {
    this.#abort = new AbortController();
    const { signal } = this.#abort;
    const follow = (): void => {
      cancelAnimationFrame(this.#frame);
      this.#frame = requestAnimationFrame(() => this.position());
    };
    window.addEventListener('scroll', follow, { capture: true, passive: true, signal });
    window.addEventListener('resize', follow, { passive: true, signal });
    let startedOutside = false;
    const outside = (event: Event): boolean => {
      const path = event.composedPath();
      return !path.includes(this.el) && !path.includes(this.host);
    };
    document.addEventListener(
      'pointerdown',
      (event) => {
        startedOutside = outside(event);
      },
      { capture: true, signal },
    );
    document.addEventListener(
      'click',
      (event) => {
        if (startedOutside && outside(event)) this.hide();
        startedOutside = false;
      },
      { capture: true, signal },
    );
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        event.preventDefault();
        this.hide();
      },
      { signal },
    );
  }
}

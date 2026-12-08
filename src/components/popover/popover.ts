// molaris-popover: <m-popover>, a popover for what s-popover can't do: it opens from an `open` attribute or
// property (controlled, e.g. on focus of a search field), anchors to any element, and stays put inside
// containers that clip or transform (s-table filters), because it renders in the top layer with fixed
// coordinates. It also speaks s-popover's protocol, so m-clickable-chip and other commandfor sources open it.
//
//   <m-popover anchor="search" open placement="bottom-start" inline-size="anchor">…</m-popover>   controlled
//   <m-clickable-chip commandfor="status-menu">Status</m-clickable-chip>
//   <m-popover id="status-menu">…</m-popover>                                                   command target
//
// Anchor: the anchorElement property (a React ref works), else the element with the `anchor` id, else the
// command source that opened it, else the parent element. Molaris fields anchor to their box, not their label.
// Placement flips to the other side when it fits better, and the popover stays 1rem from the viewport edges.
// Dismissal (dismiss="auto"), as s-popover's light dismissal: Escape, or a press that starts and ends outside the
// popover, its anchor and its source, sets open to false; so does opening an unrelated popover. Controlled apps
// sync their state from the hide event.
// Opened by a command, it behaves as s-popover: focus stays on the source while it opens, returns to the source
// whenever it closes, and the popover closes without moving focus once the source scrolls out of view.
// Hover (trigger="hover", Molaris only): the pointer resting on the activator (the anchor element, else the parent
// element) or focus inside it opens the popover after show-delay ms; leaving both the activator and the popover
// closes it after hide-delay ms, so the pointer can cross the gap into the content. Escape closes it. Touch
// screens don't hover: a tap on the activator toggles it. Hover owns a hover-opened popover: a click, or a
// command other than hide, changes nothing, so it still closes when the pointer leaves. A popover opened by
// `open` or a command is never closed by hover. m-link and other interest-for sources that name an m-popover use the same delays and bridge.
// Events: show, aftershow, hide, afterhide, toggle (ToggleEvent with oldState/newState where supported).
// Methods (Molaris additions; s-popover is driven by commands only): showOverlay(), hideOverlay(), toggleOverlay().
import { p, defineSheet, scrollbarCss } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { ANCHOR, EXPANDED, INTEREST } from '../../internal/symbols.js';
import type { AnchorTarget } from '../../internal/symbols.js';
import { css, html } from '../../internal/literals.js';

type Placement = 'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'top-end';
type PopoverState = 'open' | 'closed';

/** An element that may name a popover anchor and may want to know it has an open popover. */
type AnchorOwner = Element & {
  [ANCHOR]?: AnchorTarget;
  [EXPANDED]?: (expanded: boolean) => void;
};

type CommandEvent = Event & { command?: string; source?: EventTarget | null };

const PLACEMENTS: ReadonlySet<string> = new Set<Placement>([
  'bottom-start',
  'bottom',
  'bottom-end',
  'top-start',
  'top',
  'top-end',
]);
const VIEWPORT_MARGIN = 16; // Polaris keeps overlays 1rem inside the viewport.
const ANCHOR_GAP = 4; // space-100 between the anchor and the popover
const MIN_BLOCK_SIZE = 96; // below this, a popover flips to the other side rather than shrink

const SIZE_PROPS = [
  'inline-size',
  'min-inline-size',
  'max-inline-size',
  'block-size',
  'min-block-size',
  'max-block-size',
] as const;

const SUPPORTS_POPOVER =
  typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

const POPOVER_CSS = (): string => css`
  :host {
    display: contents;
  }
  .popover {
    position: fixed;
    inset: auto;
    margin: 0;
    padding: 0;
    border: 0;
    box-sizing: border-box;
    display: grid;
    grid-template: minmax(0, 1fr) / 1fr;
    overflow: hidden;
    outline: 0;
    color: ${p('color-text', '#303030')};
    font-family: ${p('font-family-sans', "Inter, -apple-system, BlinkMacSystemFont, 'San Francisco', 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif")};
    font-size: ${p('font-size-body-medium', '.8125rem')};
    line-height: ${p('font-line-height-body-medium', '1.25rem')};
    background-color: ${p('color-bg-surface', '#fff')};
    border-radius: ${p('border-radius-popover', '.75rem')};
    corner-shape: ${p('border-radius-corner-shape', 'normal')};
    box-shadow: ${p('shadow-popover', '0 .5rem 1.5rem -.5rem rgba(0,0,0,.28), 0 .5rem 1rem -.25rem rgba(0,0,0,.05), 0 .1875rem .375rem 0 rgba(0,0,0,.05), 0 .125rem .25rem 0 rgba(0,0,0,.05), 0 .0625rem .125rem 0 rgba(0,0,0,.05), 0 0 0 .0625rem rgba(0,0,0,.06)')};
    z-index: ${p('z-index-12', '520')};
    transform-origin: var(--m-popover-origin, top left);
    opacity: 1;
    transition:
      opacity ${p('motion-duration-250', '250ms')}
        ${p('motion-ease-out', 'cubic-bezier(.19,.91,.38,1)')},
      transform ${p('motion-duration-250', '250ms')}
        ${p('motion-ease-out', 'cubic-bezier(.19,.91,.38,1)')};
  }
  .popover:not(:popover-open):not(.open) {
    display: none;
  }
  @starting-style {
    .popover:popover-open,
    .popover.open {
      opacity: 0;
      transform: scale(0.95);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .popover {
      transition: opacity ${p('motion-duration-250', '250ms')}
        ${p('motion-ease-out', 'cubic-bezier(.19,.91,.38,1)')};
      transform: none;
    }
    @starting-style {
      .popover:popover-open,
      .popover.open {
        transform: none;
      }
    }
  }
  .scroll {
    min-block-size: 0;
    overflow: auto;
    overscroll-behavior: contain;
  }
  /* s-popover scrolls in a spacious s-internal-scroll-box */
  ${scrollbarCss('.scroll', { spacious: true })}
`;
defineSheet('popover', POPOVER_CSS);

/** The element with this id in the host's tree, walking out through shadow roots. */
function findById(host: Element, id: string | null | undefined): HTMLElement | null {
  if (!id || !host.isConnected) return null;
  for (
    let root: Node | null = host.getRootNode();
    root;
    root = (root as Partial<ShadowRoot>).host?.getRootNode() ?? null
  ) {
    const found = (root as Partial<Document>).getElementById?.(id);
    if (found) return found;
    if (!(root instanceof ShadowRoot)) break;
  }
  return host.ownerDocument.getElementById(id);
}

/**
 * The box an anchor occupies on screen. Elements drawn with display: contents (s-button is one) have an empty
 * box, so measure what they render instead: their shadow content, else their children.
 */
function rectOf(el: AnchorTarget): DOMRectReadOnly {
  if (!(el instanceof Element)) return el.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  if (rect.width > 0 || rect.height > 0) return rect;
  const parts = [...(el.shadowRoot?.children ?? []), ...el.children]
    .flatMap((c) =>
      c.localName === 'slot' ? (c as HTMLSlotElement).assignedElements({ flatten: true }) : [c],
    )
    .filter((c) => !['style', 'script', 'template', 'link'].includes(c.localName));
  const boxes = parts.map(rectOf).filter((r) => r.width > 0 || r.height > 0);
  if (!boxes.length) return rect;
  const left = Math.min(...boxes.map((r) => r.left));
  const top = Math.min(...boxes.map((r) => r.top));
  const right = Math.max(...boxes.map((r) => r.right));
  const bottom = Math.max(...boxes.map((r) => r.bottom));
  return new DOMRect(left, top, right - left, bottom - top);
}

/** Open popovers, most recent last: Escape closes only the top one. */
const openStack: MPopover[] = [];

function toggleEvent(oldState: PopoverState, newState: PopoverState): Event {
  if (typeof ToggleEvent === 'function') return new ToggleEvent('toggle', { oldState, newState });
  return Object.assign(new Event('toggle'), { oldState, newState });
}

class MPopover extends MolarisElement {
  static props: Record<string, PropDef> = {
    open: 'boolean',
    anchor: 'string',
    placement: { type: 'string', default: 'bottom-start' },
    dismiss: { type: 'string', default: 'auto' },
    'inline-size': { type: 'string', default: 'auto' },
    'min-inline-size': 'string',
    'max-inline-size': 'string',
    'block-size': 'string',
    'min-block-size': 'string',
    'max-block-size': 'string',
    trigger: { type: 'string', default: 'click' },
    'show-delay': { type: 'number', default: 120, min: 0 },
    'hide-delay': { type: 'number', default: 160, min: 0 },
  };
  static events = ['show', 'aftershow', 'hide', 'afterhide', 'toggle'];
  static sheets = ['popover'];
  static template = html` <div
    class="popover"
    part="popover"
    tabindex="-1"
    ${SUPPORTS_POPOVER ? ' popover="manual"' : ''}
  >
    <div class="scroll" part="content"><slot></slot></div>
  </div>`;

  /** Reflected by `installProperties()` from the `open` prop. */
  declare open: boolean;

  #anchorElement: Element | null = null;
  #source: Element | null = null;
  #shown = false;
  #scrolledAway = false;
  #pressedOutside = false;
  #listeners: AbortController | null = null;
  #resizeObserver: ResizeObserver | null = null;
  #frame = 0;
  #expandedOn: AnchorOwner | null = null;
  // hover / interest
  #hoverOpen = false; // open because of hover or focus, so leaving closes it
  #showTimer = 0;
  #hideTimer = 0;
  #interestSource: Element | null = null; // an interest-for source (m-link…) that last reported in
  #activator: Element | null = null; // the element trigger="hover" listens on
  #activatorListeners: AbortController | null = null;
  #lastPointer = '';

  constructor() {
    super();
    this.addEventListener('command', (event) => this.#onCommand(event as CommandEvent));
    // Pointer bridge: the content counts as part of the activator while it is open.
    const surface = qs(this, '.popover');
    surface.addEventListener('pointerenter', (e) => {
      if ((e as PointerEvent).pointerType !== 'touch') this.#interestEnter(false);
    });
    surface.addEventListener('pointerleave', (e) => {
      if ((e as PointerEvent).pointerType !== 'touch') this.#interestLeave();
    });
    this.addEventListener('focusin', () => this.#interestEnter(true));
    this.addEventListener('focusout', (e) => this.#focusLeave(e as FocusEvent));
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.#bindActivator();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#unbindActivator();
    this.#clearTimers();
    // Leaves `open` as it is, so a moved popover opens again where it lands.
    if (this.#shown) this.#close({ silent: true });
  }

  // ---- public API --------------------------------------------------------------------------------------

  /** The element to anchor to; beats the anchor attribute. */
  get anchorElement(): Element | null {
    return this.#anchorElement;
  }
  set anchorElement(el: Element | null) {
    this.#anchorElement = el instanceof Element ? el : null;
    this.requestRender();
  }

  showOverlay(): void {
    this.open = true;
  }
  hideOverlay(): void {
    this.open = false;
  }
  toggleOverlay(): void {
    this.open = !this.open;
  }

  /** Re-measure, e.g. after the content changed size in a way no observer sees. */
  reposition(): void {
    if (this.#shown) this.#position();
  }

  /** interest-for sources (bindInterest) report pointer and focus here. */
  [INTEREST](kind: 'enter' | 'leave', source: Element): void {
    this.#interestSource = source;
    if (kind === 'enter') this.#interestEnter(source.matches(':focus-within'));
    else this.#interestLeave();
  }

  // ---- hover / interest ------------------------------------------------------------------------------------

  #delay(attr: 'show-delay' | 'hide-delay'): number {
    const n = Number(this.getAttribute(attr));
    if (
      this.getAttribute(attr) === null ||
      this.getAttribute(attr)!.trim() === '' ||
      Number.isNaN(n)
    ) {
      return attr === 'show-delay' ? 120 : 160;
    }
    return Math.max(0, n);
  }

  #clearTimers(): void {
    clearTimeout(this.#showTimer);
    clearTimeout(this.#hideTimer);
    this.#showTimer = 0;
    this.#hideTimer = 0;
  }

  /** Pointer or focus arrived on the activator or the content: cancel a pending close, schedule an open. */
  #interestEnter(byFocus: boolean): void {
    clearTimeout(this.#hideTimer);
    this.#hideTimer = 0;
    if (!this.#hoverEnabled() || this.#shown || this.#showTimer) return;
    const open = (): void => {
      this.#showTimer = 0;
      if (this.#shown || !this.isConnected) return;
      this.#hoverOpen = true;
      this.open = true;
      this.performUpdate();
    };
    const wait = byFocus ? 0 : this.#delay('show-delay');
    if (wait === 0) open();
    else this.#showTimer = window.setTimeout(open, wait);
  }

  /** Pointer or focus left: cancel a pending open, and close after hide-delay unless it comes back. */
  #interestLeave(): void {
    clearTimeout(this.#showTimer);
    this.#showTimer = 0;
    if (!this.#hoverOpen || this.#hideTimer) return;
    this.#hideTimer = window.setTimeout(() => {
      this.#hideTimer = 0;
      if (!this.#hoverOpen || this.#stillInterested()) return;
      this.open = false;
      this.performUpdate();
    }, this.#delay('hide-delay'));
  }

  #focusLeave(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.#activator?.contains(next))) return;
    this.#interestLeave();
  }

  /** At close time: the pointer or focus is still on the activator or the content. */
  #stillInterested(): boolean {
    const parts = [this.#activator, this.#interestSource, qs(this, '.popover')].filter(
      (el): el is Element => Boolean(el?.isConnected),
    );
    if (parts.some((el) => el.matches(':hover'))) return true;
    let active: Element | null = this.ownerDocument.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    if (!active || active === this.ownerDocument.body) return false;
    // Only keyboard focus keeps it open; a mouse click leaves focus behind on the activator.
    if (!active.matches(':focus-visible')) return false;
    const host = (active.getRootNode() as Partial<ShadowRoot>).host ?? active;
    return this.contains(host) || parts.some((el) => el.contains(host));
  }

  /** Hover applies with trigger="hover", or for interest-for sources that reported in. */
  #hoverEnabled(): boolean {
    return this.str('trigger') === 'hover' || this.#interestSource !== null;
  }

  #activatorFor(): Element | null {
    if (this.str('trigger') !== 'hover') return null;
    const candidates = [
      this.#anchorElement,
      findById(this, this.str('anchor')),
      this.parentElement,
    ];
    return candidates.find((c) => c?.isConnected) ?? null;
  }

  #bindActivator(): void {
    const activator = this.isConnected ? this.#activatorFor() : null;
    if (activator === this.#activator) return;
    this.#unbindActivator();
    this.#activator = activator;
    if (!activator) return;
    this.#activatorListeners = new AbortController();
    const { signal } = this.#activatorListeners;
    const notTouch = (e: Event): boolean => (e as PointerEvent).pointerType !== 'touch';
    activator.addEventListener(
      'pointerdown',
      (e) => (this.#lastPointer = (e as PointerEvent).pointerType),
      { signal },
    );
    activator.addEventListener('pointerenter', (e) => notTouch(e) && this.#interestEnter(false), {
      signal,
    });
    activator.addEventListener('pointerleave', (e) => notTouch(e) && this.#interestLeave(), {
      signal,
    });
    activator.addEventListener(
      'focusin',
      (e) => {
        // A press focuses too; only keyboard focus opens it. A tap can still match :focus-visible on an
        // element with tabindex; the click below toggles it then, so focus must not open it first.
        if (this.#lastPointer === 'touch') return;
        const target = e.composedPath()[0];
        if (target instanceof Element && target.matches(':focus-visible'))
          this.#interestEnter(true);
      },
      { signal },
    );
    activator.addEventListener('focusout', (e) => this.#focusLeave(e as FocusEvent), { signal });
    // Touch: tap to toggle, unless the activator already sends this popover a command.
    activator.addEventListener(
      'click',
      (e) => {
        if (this.#lastPointer !== 'touch') return;
        this.#lastPointer = '';
        if (this.contains(e.target as Node)) return;
        const sends = ['commandfor', 'command-for', 'interestfor', 'interest-for'].some(
          (a) => this.id && activator.getAttribute(a) === this.id,
        );
        if (sends) return;
        this.#hoverOpen = !this.#shown;
        this.open = !this.#shown;
        this.performUpdate();
      },
      { signal },
    );
  }

  #unbindActivator(): void {
    this.#activatorListeners?.abort();
    this.#activatorListeners = null;
    this.#activator = null;
  }

  // ---- command target (s-popover protocol) ---------------------------------------------------------------

  #onCommand(event: CommandEvent): void {
    const command = event.command ?? '';
    // Hover owns a hover-opened popover: a click that sends it a command neither closes nor pins it, so it
    // still closes when the pointer leaves.
    if (this.#hoverOpen && this.#shown && command !== '--hide' && command !== 'hide-popover')
      return;
    if (event.source instanceof Element) this.#source = event.source;
    const show = (): void => {
      this.open = true;
    };
    if (command === '--show' || command === 'show-popover') show();
    else if (command === '--hide' || command === 'hide-popover') this.open = false;
    else if (
      command === '--toggle' ||
      command === '--auto' ||
      command === 'toggle-popover' ||
      command === ''
    ) {
      if (this.open) this.open = false;
      else show();
    }
  }

  // ---- rendering -----------------------------------------------------------------------------------------

  render(): void {
    this.#bindActivator();
    const surface = qs(this, '.popover');
    for (const prop of SIZE_PROPS) {
      const v = this.str(prop);
      if (v && v !== 'anchor' && v !== 'auto') surface.style.setProperty(`--m-${prop}`, v);
      else surface.style.removeProperty(`--m-${prop}`);
    }
    if (this.flag('open') && !this.#shown) this.#openNow();
    else if (!this.flag('open') && this.#shown) this.#close();
    else if (this.#shown) {
      this.#position();
      this.#syncExpanded();
    }
  }

  // Where focus returns after Escape in a controlled popover: the source, else the anchor element itself.
  #focusTarget(): Element | null {
    const candidates = [this.#source, this.#anchorElement, findById(this, this.str('anchor'))];
    return candidates.find((c) => c?.isConnected) ?? null;
  }

  /** The element the popover hangs from, before it names a part of itself. */
  #anchorOwner(): AnchorOwner | null {
    const candidates = [
      this.#anchorElement,
      findById(this, this.str('anchor')),
      this.#source,
      this.#interestSource,
      this.parentElement,
    ];
    return candidates.find((c) => c?.isConnected) ?? null;
  }

  #anchor(): AnchorTarget | null {
    const el = this.#anchorOwner();
    return el ? (el[ANCHOR] ?? el) : null;
  }

  /** Tells the anchor owner it has an open popover, and the previous one that it no longer has. */
  #syncExpanded(): void {
    const owner = this.#shown ? this.#anchorOwner() : null;
    if (owner === this.#expandedOn) return;
    this.#expandedOn?.[EXPANDED]?.(false);
    this.#expandedOn = owner;
    owner?.[EXPANDED]?.(true);
  }

  /** The element behind the anchor (a virtual anchor's contextElement). */
  #anchorNode(): Element | null {
    const anchor = this.#anchor();
    return anchor instanceof Element ? anchor : (anchor?.contextElement ?? null);
  }

  #openNow(): void {
    const surface = qs(this, '.popover');
    this.#shown = true;
    if (SUPPORTS_POPOVER) {
      try {
        surface.showPopover();
      } catch {
        /* already open */
      }
    } else {
      surface.classList.add('open');
    }
    this.#position();
    this.#listen();
    this.#syncExpanded();
    // As auto popovers do, opening closes every open popover this one is not nested in. A hover-opened one
    // doesn't, as hint popovers don't: resting on a thumbnail must not close an open menu.
    for (const other of this.#hoverOpen ? [] : [...openStack]) {
      if (!other.contains(this) && other.str('dismiss') !== 'none') {
        other.#dismiss({ restoreFocus: false });
      }
    }
    openStack.push(this);
    this.dispatchEvent(new Event('show'));
    this.dispatchEvent(toggleEvent('closed', 'open'));
    requestAnimationFrame(() => {
      const running = surface.getAnimations?.() ?? [];
      void Promise.all(running.map((a) => a.finished.catch(() => {}))).then(() => {
        if (this.#shown) this.dispatchEvent(new Event('aftershow'));
      });
    });
  }

  #close({ silent = false }: { silent?: boolean } = {}): void {
    const surface = qs(this, '.popover');
    this.#shown = false;
    this.#hoverOpen = false;
    this.#clearTimers();
    this.#unlisten();
    this.#syncExpanded();
    const index = openStack.indexOf(this);
    if (index >= 0) openStack.splice(index, 1);
    if (SUPPORTS_POPOVER) {
      try {
        surface.hidePopover();
      } catch {
        /* already closed */
      }
    } else {
      surface.classList.remove('open');
    }
    if (silent) return;
    // s-popover returns focus to the source on every close, except when the source scrolled out of view.
    const source = this.#source as HTMLElement | null;
    if (source?.isConnected && !this.#scrolledAway && typeof source.focus === 'function') {
      setTimeout(() => source.focus({ preventScroll: true }), 0);
    }
    this.#scrolledAway = false;
    this.dispatchEvent(new Event('hide'));
    this.dispatchEvent(toggleEvent('open', 'closed'));
    queueMicrotask(() => this.dispatchEvent(new Event('afterhide')));
  }

  // Called by light dismissal; open is the single source of truth, so render() does the hiding.
  #dismiss({ restoreFocus }: { restoreFocus: boolean }): void {
    if (this.str('dismiss') === 'none') return;
    this.removeAttribute('open');
    this.performUpdate();
    // A command-opened popover already sends focus back to its source on close.
    if (restoreFocus && !this.#source) {
      (this.#focusTarget() as HTMLElement | null)?.focus?.({ preventScroll: true });
    }
  }

  /** Whether an event's path is inside the popover, its source, its focus target or its anchor. */
  #isInside(event: Event): boolean {
    const path = event.composedPath();
    // The hover activator counts as inside: a click on it never dismisses a popover it hovers open.
    const inside = [this, this.#source, this.#focusTarget(), this.#anchorNode(), this.#activator];
    return inside.some((el) => el && path.includes(el));
  }

  /** Command-opened: once the source leaves the viewport, close and drop focus that was inside. */
  #closeIfSourceGone(): boolean {
    const source = this.#source;
    if (!source?.isConnected) return false;
    // Sources such as s-button draw no box of their own (display: contents); measure what they draw.
    const r = rectOf(source);
    if (r.width === 0 && r.height === 0) return false;
    if (r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth) {
      return false;
    }
    let active: Element | null = this.ownerDocument.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    if (
      active instanceof HTMLElement &&
      this.contains((active.getRootNode() as Partial<ShadowRoot>).host ?? active)
    ) {
      active.blur();
    }
    this.#scrolledAway = true;
    this.#dismiss({ restoreFocus: false });
    return true;
  }

  #listen(): void {
    // Only a press made while open counts: one left over from before (it closed mid-press) must not dismiss it.
    this.#pressedOutside = false;
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;
    const doc = this.ownerDocument;
    // A nested popover's content is inside this one's light DOM, so it never counts as outside.
    doc.addEventListener(
      'pointerdown',
      (event) => {
        this.#pressedOutside = !this.#isInside(event);
      },
      { signal, capture: true },
    );
    doc.addEventListener(
      'pointerup',
      (event) => {
        const outside = this.#pressedOutside && !this.#isInside(event);
        this.#pressedOutside = false;
        if (outside) this.#dismiss({ restoreFocus: false });
      },
      { signal, capture: true },
    );
    doc.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || openStack.at(-1) !== this) return;
        const focusInside = event.composedPath().includes(this);
        event.preventDefault();
        // Escape closes a hover-opened popover even with dismiss="none".
        if (this.#hoverOpen && this.str('dismiss') === 'none') {
          this.open = false;
          this.performUpdate();
          return;
        }
        this.#dismiss({ restoreFocus: focusInside });
      },
      { signal },
    );
    const schedule = (): void => {
      if (this.#frame) return;
      this.#frame = requestAnimationFrame(() => {
        this.#frame = 0;
        if (this.#shown && !this.#closeIfSourceGone()) this.#position();
      });
    };
    window.addEventListener('resize', schedule, { signal, passive: true });
    doc.addEventListener('scroll', schedule, { signal, capture: true, passive: true });
    if (typeof ResizeObserver === 'function') {
      this.#resizeObserver = new ResizeObserver(schedule);
      this.#resizeObserver.observe(qs(this, '.scroll'));
      const anchor = this.#anchor();
      const tracked = [
        this.#anchorNode(),
        ...(anchor instanceof Element ? [] : (anchor?.trackedElements ?? [])),
      ];
      for (const el of tracked) if (el instanceof Element) this.#resizeObserver.observe(el);
    }
  }

  #unlisten(): void {
    this.#listeners?.abort();
    this.#listeners = null;
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    if (this.#frame) cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }

  // Fixed coordinates from the anchor's box: flip to the side with more room when the preferred side is too
  // small, flip to the anchor's other edge when the preferred alignment runs off the viewport, cap the height to
  // the room left, and clamp inside the viewport margins.
  #position(): void {
    const surface = qs(this, '.popover');
    const anchor = this.#anchor();
    if (!anchor) return;
    const rect = rectOf(anchor);
    const viewportWidth = this.ownerDocument.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const rtl =
      getComputedStyle(this.parentElement ?? this.ownerDocument.documentElement).direction ===
      'rtl';
    const requested = this.str('placement');
    const placement = PLACEMENTS.has(requested) ? requested : 'bottom-start';
    const [side, align = 'center'] = placement.split('-');
    const style = surface.style;

    const sized = (prop: (typeof SIZE_PROPS)[number], fallback: string): string => {
      const v = this.str(prop);
      if (v === 'anchor') return `${rect.width}px`;
      return v && v !== 'auto' ? `var(--m-${prop})` : fallback;
    };
    const edge = `${viewportWidth - VIEWPORT_MARGIN * 2}px`;
    style.inlineSize = sized('inline-size', 'max-content');
    style.minInlineSize = sized('min-inline-size', '0');
    style.maxInlineSize = `min(${sized('max-inline-size', edge)}, ${edge})`;
    style.blockSize = sized('block-size', 'auto');
    style.minBlockSize = sized('min-block-size', '0');
    style.maxBlockSize = sized('max-block-size', 'none');
    style.top = '0px';
    style.left = '0px';

    const naturalHeight = surface.offsetHeight;
    const below = viewportHeight - rect.bottom - ANCHOR_GAP - VIEWPORT_MARGIN;
    const above = rect.top - ANCHOR_GAP - VIEWPORT_MARGIN;
    let placeBelow = side !== 'top';
    if (placeBelow && naturalHeight > below && above > below) placeBelow = false;
    else if (!placeBelow && naturalHeight > above && below > above) placeBelow = true;
    const room = Math.max(MIN_BLOCK_SIZE, placeBelow ? below : above);
    const userMax = this.str('max-block-size');
    style.maxBlockSize =
      userMax && userMax !== 'auto' ? `min(var(--m-max-block-size), ${room}px)` : `${room}px`;

    const width = surface.offsetWidth;
    const height = surface.offsetHeight;
    const start = rtl ? rect.right - width : rect.left;
    const end = rtl ? rect.left : rect.right - width;
    let left =
      align === 'start' ? start : align === 'end' ? end : rect.left + (rect.width - width) / 2;
    // Flip sideways like the block axis does: a start- or end-aligned surface that would run past the viewport
    // lines up with the anchor's other edge when that fits, instead of being pushed off its anchor by the clamp.
    const maxLeft = viewportWidth - VIEWPORT_MARGIN - width;
    const fits = (x: number): boolean => x >= VIEWPORT_MARGIN && x <= maxLeft;
    if (align !== 'center' && !fits(left)) {
      const other = left === start ? end : start;
      if (fits(other)) left = other;
    }
    left = Math.min(
      Math.max(left, VIEWPORT_MARGIN),
      Math.max(VIEWPORT_MARGIN, viewportWidth - VIEWPORT_MARGIN - width),
    );
    const top = placeBelow ? rect.bottom + ANCHOR_GAP : rect.top - ANCHOR_GAP - height;

    style.top = `${Math.round(top)}px`;
    style.left = `${Math.round(left)}px`;
    const originX = align === 'center' ? 'center' : (align === 'start') !== rtl ? 'left' : 'right';
    style.setProperty('--m-popover-origin', `${placeBelow ? 'top' : 'bottom'} ${originX}`);
    surface.dataset.side = placeBelow ? 'bottom' : 'top';
  }
}

export { MPopover, findById };

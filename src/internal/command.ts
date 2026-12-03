// molaris-command: how Molaris activators talk to the elements they control, the way s-* activators do.
// An activator names its target by id (commandFor / interestFor) and sends it a CommandEvent: "--show",
// "--hide", "--toggle" or the activator's own command. Targets are found by id in the activator's tree,
// walking out through shadow roots, so an m-* element inside another component still reaches its popover.

import { INTEREST, type InterestHandler } from './symbols.js';

type CommandEventInit = EventInit & { source?: Element | null; command?: string };
type CommandEventCtor = new (type: string, init?: CommandEventInit) => Event;

/** CommandEvent is not in every lib.dom or browser; fall back to a minimal event with the same fields. */
export const CommandEventClass: CommandEventCtor =
  (globalThis as unknown as { CommandEvent?: CommandEventCtor }).CommandEvent ??
  class CommandEvent extends Event {
    readonly source: Element | null;
    readonly command: string;
    constructor(type: string, init: CommandEventInit = {}) {
      super(type, init);
      this.source = init.source ?? null;
      this.command = init.command ?? '';
    }
  };

/** The element with this id in the host's tree, walking out through shadow roots like s-* activators do. */
export function findCommandTarget(host: HTMLElement, id: string): Element | null {
  if (!id || !host.isConnected) return null;
  for (
    let root: Node | undefined = host.getRootNode();
    root;
    root = (root as ShadowRoot).host?.getRootNode()
  ) {
    const found = (root as Document | ShadowRoot).getElementById?.(id);
    if (found) return found;
    if (!(root instanceof ShadowRoot)) break;
  }
  return host.ownerDocument.getElementById(id);
}

/** Sends `command` to the element `id` names; returns that element, or null when there is none. */
export function sendCommand(host: HTMLElement, id: string, command: string): Element | null {
  const target = findCommandTarget(host, id);
  target?.dispatchEvent(new CommandEventClass('command', { source: host, command }));
  return target;
}

/**
 * While `id()` names a target, a click outside the host and the target, or Escape, asks the target to
 * hide (Escape returns focus to the host when it was inside the target). Abort the returned controller to
 * stop watching.
 */
export function watchDismiss(host: HTMLElement, id: () => string): AbortController {
  const controller = new AbortController();
  const { signal } = controller;
  window.addEventListener(
    'click',
    (event) => {
      const target = findCommandTarget(host, id());
      if (!target) return;
      const path = event.composedPath();
      if (path.includes(host) || path.includes(target)) return;
      sendCommand(host, id(), '--hide');
    },
    { signal },
  );
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      const target = findCommandTarget(host, id());
      if (!target) return;
      const focusInside = event.composedPath().includes(target);
      sendCommand(host, id(), '--hide');
      if (focusInside) host.focus();
    },
    { signal },
  );
  return controller;
}

/**
 * interestFor: hovering or focusing the host shows the target it names (usually an s-tooltip) and leaving
 * hides it a frame later, so moving between the host and the target doesn't flicker. Escape hides it.
 * Bind once per host; `id()` is read on every event, so the attribute can change freely.
 */
export function bindInterest(host: HTMLElement, id: () => string): void {
  let pendingHide = 0;
  let escape: AbortController | null = null;

  const hide = () => {
    pendingHide = 0;
    escape?.abort();
    escape = null;
    sendCommand(host, id(), '--hide');
  };
  const show = () => {
    if (!id()) return;
    if (pendingHide) cancelAnimationFrame(pendingHide);
    pendingHide = 0;
    if (!sendCommand(host, id(), '--show') || escape) return;
    escape = new AbortController();
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') hide();
      },
      { signal: escape.signal },
    );
  };
  const scheduleHide = () => {
    if (!id() || pendingHide) return;
    pendingHide = requestAnimationFrame(hide);
  };

  // m-popover (and anything with [INTEREST]) runs its own delays, pointer bridge and Escape.
  const handler = (): InterestHandler | null => {
    const target = findCommandTarget(host, id()) as
      (Element & { [INTEREST]?: InterestHandler }) | null;
    if (!target) return null;
    const fn = target[INTEREST];
    return typeof fn === 'function' ? fn.bind(target) : null;
  };
  // Touch screens don't hover; an m-popover target toggles on tap instead. Other targets keep their behavior.
  const isTouch = (event: Event): boolean => (event as PointerEvent).pointerType === 'touch';
  const enter = (event: Event) => {
    const h = handler();
    if (!h) show();
    else if (!isTouch(event)) h('enter', host);
  };
  const leave = (event: Event) => {
    const h = handler();
    if (!h) scheduleHide();
    else if (!isTouch(event)) h('leave', host);
  };

  host.addEventListener('pointerenter', enter);
  host.addEventListener('focusin', enter);
  host.addEventListener('pointerleave', leave);
  host.addEventListener('focusout', leave);
}

/** What `target="auto"` resolves to for an href: a new tab for another origin, this tab otherwise. */
export function resolveLinkTarget(target: string, href: string): string {
  if (target !== 'auto') return target;
  if (!href || typeof location === 'undefined') return '';
  try {
    return new URL(href).origin !== location.origin ? '_blank' : '_self';
  } catch {
    // relative URLs stay in this tab
    return '_self';
  }
}

// molaris-clickable-chip: <m-clickable-chip>, the s-clickable-chip twin (admin-next look: color, removable,
// disabled, hidden, href, graphic slot, accessibility-label, commandfor/command to open s-popover and other
// command targets, remove and afterhide events) plus Molaris tone, icon, remove-on-hover and loading.
// Like s-clickable-chip it has no disclosure chevron: a chip that opens a menu reads as a filter already.
//
//   <m-clickable-chip commandfor="tag-menu">Tag is</m-clickable-chip>
//   <m-clickable-chip tone="info" removable>VIP</m-clickable-chip>
//   <m-clickable-chip removable remove-on-hover>SS24</m-clickable-chip>   grows to show × on hover (fine pointers)
//   <s-popover id="tag-menu">…</s-popover>
//
// Inside <m-clickable-chip-group gap="none"> chips join into one segmented token.
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { setLoading } from '../../internal/loading.js';
import { EXPANDED, OWNER_DISABLED, SEGMENT } from '../../internal/symbols.js';

/** Set by <m-clickable-chip-group>: where the chip sits in a segmented group, or null. */
export type SegmentPosition = 'only' | 'first' | 'middle' | 'last' | null;

const CHIP_CSS = `
:host { display: inline-flex; max-inline-size: 100%; vertical-align: middle; }
:host([hidden]) { display: none !important; }
a { text-decoration: none; color: inherit; }
.clickable-chip {
  display: inline-flex;
  align-items: center;
  gap: ${p('space-100', '.25rem')};
  padding-inline: ${p('space-200', '.5rem')};
  padding-block: ${p('space-050', '.125rem')};
  block-size: ${p('height-600', '1.5rem')};
  box-sizing: border-box;
  border-radius: ${p('border-radius-tag', '.5rem')};
  corner-shape: ${p('border-radius-corner-shape', 'normal')};
  font-size: ${p('font-size-body-small', '.75rem')};
  line-height: ${p('font-line-height-body-small', '1rem')};
  letter-spacing: ${p('font-letter-spacing-body-small', '0')};
  max-inline-size: fit-content;
  overflow: hidden;
  cursor: pointer;
  background-color: var(--s-chip-bg);
}
@media ${DESKTOP_QUERY} { .clickable-chip { gap: ${p('space-050', '.125rem')}; block-size: ${p('height-500', '1.25rem')}; } }
.clickable-chip:hover, .clickable-chip:has(.content-button:focus) { background-color: var(--s-chip-bg-hover); }
.clickable-chip:has(.content-button:active) { background-color: var(--s-chip-bg-active); }
/* While a popover hangs from the chip (its menu is open), it stays pressed. */
.clickable-chip.expanded, .clickable-chip.expanded:hover { background-color: var(--s-chip-bg-active); }
.clickable-chip:has(.content-button:focus-visible) {
  background-color: var(--s-chip-bg-hover);
  outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
  outline-offset: ${p('space-025', '.0625rem')};
}
.clickable-chip:has(.remove-button:hover) { background-color: var(--s-chip-bg); }
.clickable-chip.has-remove-button { padding-inline-end: ${p('space-100', '.25rem')}; }
@media ${DESKTOP_QUERY} { .clickable-chip.has-remove-button { padding-inline-end: ${p('space-050', '.125rem')}; } }
.clickable-chip.has-graphic { padding-inline-start: ${p('space-150', '.375rem')}; }
@media ${DESKTOP_QUERY} { .clickable-chip.has-graphic { padding-inline-start: ${p('space-100', '.25rem')}; } }
.clickable-chip.icon-only { gap: 0; justify-content: center; padding-inline: 0; min-inline-size: ${p('height-600', '1.5rem')}; }
@media ${DESKTOP_QUERY} { .clickable-chip.icon-only { min-inline-size: ${p('height-500', '1.25rem')}; } }
.clickable-chip.disabled {
  --s-icon-color§: ${p('color-icon-disabled', '#ccc')};
  cursor: default;
  color: ${p('color-text-disabled', '#b5b5b5')};
  font-weight: ${p('font-weight-regular', '450')};
  box-shadow: none;
}
.clickable-chip.disabled, .clickable-chip.disabled:hover, .clickable-chip.disabled:active { background-color: ${p('color-bg-fill-disabled', 'rgba(0,0,0,.05)')}; }
.content { white-space: nowrap; text-overflow: ellipsis; overflow: hidden; color: inherit; }
.graphic { display: inline-flex; align-items: center; }
.graphic[hidden], .remove-button[hidden] { display: none; }
.content-button {
  all: unset;
  flex: 1;
  display: inline-flex;
  align-items: center;
  gap: inherit;
  min-inline-size: 0;
  cursor: pointer;
  color: inherit;
  font: inherit;
}
.disabled .content-button { cursor: default; }
.icon-only .content-button { gap: 0; justify-content: center; }
.remove-button {
  all: unset;
  --s-icon-color§: ${p('color-icon-secondary', '#8a8a8a')};
  display: inline-flex;
  align-items: center;
  border-radius: ${p('border-radius-tag-inner', '.375rem')};
  cursor: pointer;
}
.remove-button:hover, .remove-button:active { --s-icon-color§: ${p('color-icon-hover', '#303030')}; }
.remove-button:focus-visible {
  --s-icon-color§: ${p('color-icon-hover', '#303030')};
  z-index: 1;
  outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
  outline-offset: calc(${p('space-025', '.0625rem')} * -1);
}
.remove-button:disabled { --s-icon-color§: ${p('color-icon-disabled', '#ccc')}; cursor: default; }

/* colors (admin-next: strong paints like base) */
.color-base, .color-strong {
  --s-icon-color§: ${p('color-text-secondary', '#616161')};
  --s-chip-bg: ${p('color-bg-fill-transparent-secondary', 'rgba(0,0,0,.06)')};
  --s-chip-bg-hover: ${p('color-bg-fill-transparent-secondary-hover', 'rgba(0,0,0,.08)')};
  --s-chip-bg-active: ${p('color-bg-fill-transparent-secondary-active', 'rgba(0,0,0,.11)')};
  color: ${p('color-text-secondary', '#616161')};
  font-weight: ${p('font-weight-medium', '550')};
}
.color-subdued {
  --s-icon-color§: ${p('color-icon-secondary', '#8a8a8a')};
  --s-chip-bg: ${p('color-bg-surface', '#fff')};
  --s-chip-bg-hover: ${p('color-bg-fill-hover', '#fafafa')};
  --s-chip-bg-active: ${p('color-bg-fill-active', '#f7f7f7')};
  color: ${p('color-text-secondary', '#616161')};
  font-weight: ${p('font-weight-regular', '450')};
  box-shadow: inset 0 0 0 ${p('border-width-025', '.0625rem')} ${p('color-border', '#e3e3e3')};
}
/* Molaris tone: the tone's fills and text (e.g. the selected value of a filter token) */
.clickable-chip.tinted:not(.disabled) {
  --s-icon-color§: var(--m-tone-text-secondary, var(--m-tone-text));
  --s-chip-bg: var(--m-tone-fill);
  --s-chip-bg-hover: var(--m-tone-fill-hover);
  --s-chip-bg-active: var(--m-tone-fill-active);
  color: var(--m-tone-text);
  box-shadow: none;
}
.tinted .remove-button:not(:disabled) { --s-icon-color§: var(--m-tone-text-secondary, var(--m-tone-text)); }
.tinted .remove-button:not(:disabled):hover { --s-icon-color§: var(--m-tone-text); }

/* remove-on-hover (with removable), on fine pointers: the chip looks like a plain chip until it is hovered or
   its remove button is keyboard-focused; then it grows to show the remove button, without covering the label.
   The button is an ordinary part of the chip there: same icon color, and the chip keeps its hover fill. */
@media (pointer: fine) {
  .remove-on-hover.has-remove-button {
    padding-inline-end: ${p('space-200', '.5rem')};
    transition: padding-inline-end ${p('motion-duration-150', '150ms')} ${p('motion-ease', 'ease')};
  }
  .remove-on-hover .remove-button {
    display: inline-grid;
    grid-template-columns: 0fr;
    margin-inline-start: calc(${p('space-050', '.125rem')} * -1);
    opacity: 0;
    transition:
      grid-template-columns ${p('motion-duration-150', '150ms')} ${p('motion-ease', 'ease')},
      margin-inline-start ${p('motion-duration-150', '150ms')} ${p('motion-ease', 'ease')},
      opacity ${p('motion-duration-150', '150ms')} ${p('motion-ease', 'ease')};
  }
  .remove-on-hover .remove-button > s-icon { min-inline-size: 0; overflow: hidden; }
  .remove-on-hover:not(.disabled):is(:hover, :has(.remove-button:focus-visible)).has-remove-button { padding-inline-end: ${p('space-050', '.125rem')}; }
  .remove-on-hover:not(.disabled):is(:hover, :has(.remove-button:focus-visible)) .remove-button { grid-template-columns: 1fr; margin-inline-start: 0; opacity: 1; }
  .clickable-chip.remove-on-hover .remove-button:not(:disabled),
  .clickable-chip.remove-on-hover .remove-button:not(:disabled):hover { --s-icon-color§: inherit; }
  .clickable-chip.remove-on-hover:not(.disabled):has(.remove-button:hover) { background-color: var(--s-chip-bg-hover); }
  /* Disabled (by its attribute or its owner): a plain chip that doesn't react to hover; no reveal, no resize. */
  .remove-on-hover.disabled .remove-button { display: none; }
  .remove-on-hover.disabled.has-remove-button { transition: none; }
}
@media (pointer: fine) and (prefers-reduced-motion: reduce) {
  .remove-on-hover.has-remove-button, .remove-on-hover .remove-button { transition: none; }
}

/* segments of <m-clickable-chip-group gap="none">: outer corners stay round, joined corners tighten */
.segment-first, .segment-middle { border-start-end-radius: ${p('border-radius-050', '.125rem')}; border-end-end-radius: ${p('border-radius-050', '.125rem')}; }
.segment-last, .segment-middle { border-start-start-radius: ${p('border-radius-050', '.125rem')}; border-end-start-radius: ${p('border-radius-050', '.125rem')}; }
`;
defineSheet('clickable-chip', () => CHIP_CSS);

type CommandEventInit = EventInit & { source?: Element | null; command?: string };
type CommandEventCtor = new (type: string, init?: CommandEventInit) => Event;

// CommandEvent is not in every lib.dom; fall back to a minimal polyfill with the same fields.
const CommandEventClass: CommandEventCtor =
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

/** The element with this id in the chip's tree, walking out through shadow roots like s-* activators do. */
function findCommandTarget(host: HTMLElement, id: string): Element | null {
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

class MClickableChip extends MolarisElement {
  static props: Record<string, PropDef> = {
    color: { type: 'string', default: 'base' },
    removable: 'boolean',
    disabled: 'boolean',
    hidden: 'boolean',
    href: 'string',
    'accessibility-label': 'string',
    'command-for': 'string',
    command: { type: 'string', default: '--auto' },
    tone: { type: 'string', default: 'auto' },
    icon: 'string',
    'remove-label': { type: 'string', default: 'Remove' },
    'remove-on-hover': 'boolean',
    loading: 'boolean',
  };
  static delegatesFocus = true;
  static events = ['remove', 'afterhide'];
  static sheets = ['tones', 'loading', 'clickable-chip'];
  static template = `
    <div class="clickable-chip m-box" part="chip" role="group">
      <span class="graphic" hidden><span class="icon"></span><slot name="graphic"></slot></span>
      <span class="content"><slot></slot></span>
      <button class="remove-button" type="button" hidden><s-icon type="x" size="small"></s-icon></button>
    </div>`;

  declare color: string;

  #segment: SegmentPosition = null;
  #ownerDisabled = false;
  #expanded = false;
  #control: HTMLButtonElement | HTMLAnchorElement | null = null;
  #dismiss: AbortController | null = null;

  constructor() {
    super();
    for (const slot of this.root.querySelectorAll('slot'))
      slot.addEventListener('slotchange', () => this.requestRender());
    qs(this, '.remove-button').addEventListener('click', (event) => {
      event.stopPropagation();
      (event.currentTarget as HTMLElement).blur();
      if (this.#isDisabled()) return;
      this.dispatchEvent(new Event('remove', { bubbles: true }));
    });
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.#syncDismiss();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#dismiss?.abort();
    this.#dismiss = null;
  }

  attributeChanged(name: string, oldValue: string | null, value: string | null): void {
    if (name === 'hidden' && value !== null && oldValue === null) {
      this.updateComplete.then(() => this.dispatchEvent(new Event('afterhide')));
    }
    if (name === 'command-for') this.#syncDismiss();
  }

  focus(options?: FocusOptions): void {
    this.#control?.focus(options);
  }
  blur(): void {
    this.#control?.blur();
  }

  /** m-popover calls this while it hangs from the chip: pressed look and aria-expanded on the button. */
  [EXPANDED](open: boolean): void {
    this.#expanded = Boolean(open);
    this.#syncExpandedState();
  }

  #syncExpandedState(): void {
    qs(this, '.clickable-chip').classList.toggle('expanded', this.#expanded);
    if (this.#expanded) this.#control?.setAttribute('aria-expanded', 'true');
    else this.#control?.removeAttribute('aria-expanded');
  }

  /**
   * Called by an owner such as a disabled m-search-field, directly or through m-clickable-chip-group: the chip
   * is disabled while its owner is, as a disabled <fieldset> disables its controls. Its own attribute stays.
   */
  [OWNER_DISABLED](disabled: boolean): void {
    if (this.#ownerDisabled === Boolean(disabled)) return;
    this.#ownerDisabled = Boolean(disabled);
    this.requestRender();
  }

  /** Disabled by its own attribute or by its owner. */
  #isDisabled(): boolean {
    return this.flag('disabled') || this.#ownerDisabled;
  }

  /** Called by <m-clickable-chip-group>. */
  [SEGMENT](position: SegmentPosition): void {
    if (this.#segment === position) return;
    this.#segment = position;
    this.requestRender();
  }

  // Sends this chip's command to its commandfor target, as s-clickable-chip does for s-popover and friends.
  #invoke(): void {
    const target = findCommandTarget(this, this.str('command-for'));
    if (!target) return;
    target.dispatchEvent(
      new CommandEventClass('command', { source: this, command: this.str('command') || '--auto' }),
    );
  }

  // While the chip controls a target, a click outside both, or Escape, asks the target to hide.
  #syncDismiss(): void {
    this.#dismiss?.abort();
    this.#dismiss = null;
    if (!this.isConnected || !this.str('command-for')) return;
    this.#dismiss = new AbortController();
    const { signal } = this.#dismiss;
    const hide = () => {
      const target = findCommandTarget(this, this.str('command-for'));
      target?.dispatchEvent(new CommandEventClass('command', { source: this, command: '--hide' }));
      return target;
    };
    window.addEventListener(
      'click',
      (event) => {
        const target = findCommandTarget(this, this.str('command-for'));
        const path = event.composedPath();
        if (path.includes(this) || (target && path.includes(target))) return;
        hide();
      },
      { signal },
    );
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape') return;
        const target = findCommandTarget(this, this.str('command-for'));
        if (!target) return;
        const focusInside = event.composedPath().includes(target);
        hide();
        if (focusInside) this.focus();
      },
      { signal },
    );
  }

  // <button> normally, <a> with href; rebuilt only when that changes. Graphic and content move in.
  #ensureControl(href: string, disabled: boolean): HTMLButtonElement | HTMLAnchorElement {
    const tag = href ? 'a' : 'button';
    if (this.#control?.localName !== tag) {
      const control = document.createElement(tag);
      control.className = 'content-button';
      if (control instanceof HTMLButtonElement) control.type = 'button';
      control.addEventListener('click', (event) => {
        if (this.#isDisabled() || this.flag('loading')) {
          event.preventDefault();
          return;
        }
        this.#invoke();
      });
      control.append(qs(this, '.graphic'), qs(this, '.content'));
      if (this.#control) this.#control.replaceWith(control);
      else qs(this, '.clickable-chip').prepend(control);
      this.#control = control;
      this.#syncExpandedState();
    }
    const control = this.#control!;
    if (control instanceof HTMLButtonElement) {
      control.disabled = disabled;
    } else if (disabled) {
      control.removeAttribute('href');
      control.setAttribute('role', 'link');
      control.setAttribute('aria-disabled', 'true');
    } else {
      control.href = href;
      control.removeAttribute('role');
      control.removeAttribute('aria-disabled');
    }
    return control;
  }

  render(): void {
    const disabled = this.#isDisabled();
    const removable = this.flag('removable');
    const icon = this.str('icon');
    const label = this.str('accessibility-label');
    const tone = this.tone || 'auto';
    const color = ['strong', 'subdued'].includes(this.color) ? this.color : 'base';
    const control = this.#ensureControl(this.str('href'), disabled);

    const hasSlottedGraphic =
      qs<HTMLSlotElement>(this, 'slot[name="graphic"]').assignedElements().length > 0;
    const hasGraphic = Boolean(icon) || hasSlottedGraphic;
    const hasText = qs<HTMLSlotElement>(this, 'slot:not([name])')
      .assignedNodes()
      .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
    const iconOnly = hasGraphic && !hasText && !removable;

    const iconHolder = qs(this, '.icon');
    if (icon && !hasSlottedGraphic) {
      let sIcon = iconHolder.firstElementChild;
      if (!sIcon) iconHolder.append((sIcon = document.createElement('s-icon')));
      sIcon.setAttribute('type', icon);
    } else {
      iconHolder.replaceChildren();
    }
    qs(this, '.graphic').hidden = !hasGraphic;

    const chip = qs(this, '.clickable-chip');
    chip.className = `clickable-chip m-box color-${color}`;
    chip.classList.toggle('tinted', tone !== 'auto');
    chip.classList.toggle('has-graphic', hasGraphic);
    chip.classList.toggle('icon-only', iconOnly);
    chip.classList.toggle('has-remove-button', removable);
    chip.classList.toggle('remove-on-hover', removable && this.flag('remove-on-hover'));
    chip.classList.toggle('disabled', disabled);
    if (this.#segment) chip.classList.add(`segment-${this.#segment}`);
    chip.setAttribute('aria-disabled', String(disabled));
    if (label) chip.setAttribute('aria-label', label);
    else chip.removeAttribute('aria-label');

    if (label) control.setAttribute('aria-label', label);
    else control.removeAttribute('aria-label');
    if (this.str('command-for')) control.setAttribute('aria-haspopup', 'true');
    else control.removeAttribute('aria-haspopup');

    const remove = qs<HTMLButtonElement>(this, '.remove-button');
    remove.hidden = !removable;
    remove.disabled = disabled;
    remove.setAttribute('aria-label', this.str('remove-label') || 'Remove');

    setLoading(chip, this.flag('loading'));
  }
}

export { MClickableChip, SEGMENT, OWNER_DISABLED };

// molaris-toolbar-button: <m-toolbar-button>, a compact button for toolbars (an editor's bold, italic, align…).
//
//   <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle pressed></m-toolbar-button>
//   <m-toolbar-button accessibility-label="Strikethrough" toggle><s>S</s></m-toolbar-button>
//   <m-toolbar-button icon="list-bulleted" accessibility-label="Lists" disclosure command-for="lists-menu"></m-toolbar-button>
//
//   icon                 an s-icon type; with no text the button is square.
//   children             text or markup (S, x², x₂, H1…) for marks Polaris has no icon for.
//   accessibility-label  the name (and tooltip) of an icon-only button.
//   toggle / pressed     toggle makes it a toggle button (aria-pressed); a click flips pressed before your click
//                        listener runs, like a checkbox, so read button.pressed there. An editor sets pressed
//                        from its selection afterwards, which wins.
//   disclosure           a chevron after the icon, for buttons that open a menu.
//   command-for / command   opens or toggles a popover or menu like s-button (aria-expanded follows it).
//   disabled
// A pointer press doesn't move focus to the button, so an editor keeps its caret, selection and focus ring
// while its toolbar is used; Tab and the arrow keys still focus it.
// Inside m-toolbar it takes part in the toolbar's arrow-key navigation (one tab stop for the whole toolbar).
import { defineSheet, p, DESKTOP_QUERY } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { sendCommand } from '../../internal/command.js';
import { qs } from '../../internal/dom.js';
import { css } from '../../internal/literals.js';
import { FONT } from '../button-select/button-select.js';

/** m-toolbar moves its single tab stop through the items that have this. */
export const ROVE = Symbol.for('molaris.toolbar.rove');

defineSheet(
  'm-toolbar-button',
  () => css`
    :host {
      display: inline-flex;
      vertical-align: middle;
    }
    :host([hidden]) {
      display: none !important;
    }
    .tb {
      all: unset;
      box-sizing: border-box;
      --s-icon-color§: ${p('color-icon', '#4a4a4a')};
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: ${p('space-050', '.125rem')};
      min-inline-size: 2.25rem;
      block-size: 2.25rem;
      padding-inline: ${p('space-150', '.375rem')};
      border-radius: ${p('border-radius-200', '.5rem')};
      corner-shape: ${p('border-radius-corner-shape', 'normal')};
      color: ${p('color-text', '#303030')};
      font-family: ${FONT};
      font-size: ${p('font-size-body-medium', '.8125rem')};
      line-height: ${p('font-line-height-body-medium', '1.25rem')};
      font-weight: ${p('font-weight-medium', '550')};
      white-space: nowrap;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: background-color ${p('motion-duration-100', '100ms')};
    }
    .tb.icon-only {
      padding-inline: 0;
    }
    @media ${DESKTOP_QUERY} {
      .tb {
        min-inline-size: ${p('height-700', '1.75rem')};
        block-size: ${p('height-700', '1.75rem')};
        padding-inline: ${p('space-100', '.25rem')};
      }
      .tb.icon-only {
        padding-inline: 0;
      }
    }
    .tb.has-text {
      padding-inline: ${p('space-200', '.5rem')};
    }
    @media (hover: hover) {
      .tb:not(:disabled):hover {
        --s-icon-color§: ${p('color-icon-hover', '#303030')};
        background-color: ${p('color-bg-fill-transparent-hover', 'rgba(0,0,0,.05)')};
      }
    }
    .tb:not(:disabled):active,
    .tb[aria-expanded='true'] {
      background-color: ${p('color-bg-fill-transparent-active', 'rgba(0,0,0,.08)')};
    }
    .tb[aria-pressed='true'] {
      --s-icon-color§: ${p('color-icon-emphasis', '#1a1a1a')};
      background-color: ${p('color-bg-fill-transparent-selected', 'rgba(0,0,0,.08)')};
    }
    .tb:focus-visible {
      outline: ${p('border-width-050', '.125rem')} solid ${p('color-border-focus', '#005bd3')};
      outline-offset: calc(-1 * ${p('border-width-050', '.125rem')});
    }
    .tb:disabled {
      --s-icon-color§: ${p('color-icon-disabled', '#cccccc')};
      color: ${p('color-text-disabled', '#b5b5b5')};
      cursor: default;
    }
    .icon[hidden],
    .chev[hidden],
    .label[hidden] {
      display: none;
    }
    .icon,
    .chev {
      display: inline-flex;
    }
    .chev {
      --s-icon-color§: ${p('color-icon-secondary', '#8a8a8a')};
    }
  `,
);

const template = `<button type="button" class="tb" part="button"><span class="icon" hidden></span><span class="label" part="label"><slot></slot></span><span class="chev" hidden><s-icon type="chevron-down" size="small"></s-icon></span></button>`;

class MToolbarButton extends MolarisElement {
  static props: Record<string, PropDef> = {
    icon: 'string',
    'accessibility-label': 'string',
    pressed: 'boolean',
    toggle: 'boolean',
    disabled: 'boolean',
    disclosure: 'boolean',
    'command-for': 'string',
    command: 'string',
    expanded: 'boolean',
  };
  static events = ['click'];
  static delegatesFocus = true;
  static sheets = ['m-toolbar-button'];
  static template = template;

  declare pressed: boolean;
  declare expanded: boolean;

  constructor() {
    super();
    const button = qs(this, '.tb');
    button.addEventListener('mousedown', (event) => event.preventDefault());
    button.addEventListener('click', (event) => {
      if (this.flag('disabled')) {
        event.stopPropagation();
        return;
      }
      if (this.flag('toggle')) this.pressed = !this.flag('pressed');
      const id = this.str('command-for');
      if (id) sendCommand(this, id, this.str('command') || '--auto');
    });
    qs(this, 'slot').addEventListener('slotchange', () => this.requestRender());
  }

  /** Popovers anchor to the inner button. */
  get [Symbol.for('molaris.anchor')](): HTMLElement {
    return qs(this, '.tb');
  }

  /** Popovers report open and closed here. */
  [Symbol.for('molaris.expanded')](open: boolean): void {
    this.expanded = Boolean(open);
  }

  [ROVE](on: boolean): void {
    qs(this, '.tb').tabIndex = on ? 0 : -1;
  }

  focus(options?: FocusOptions): void {
    qs(this, '.tb').focus(options);
  }

  render(): void {
    const button = qs(this, '.tb') as HTMLButtonElement;
    const icon = this.str('icon');
    const label = this.str('accessibility-label');
    const iconBox = qs(this, '.icon');
    // The icon gets its type before it connects, so it never renders without one.
    if (icon && iconBox.firstElementChild?.getAttribute('type') !== icon) {
      const el = document.createElement('s-icon');
      el.setAttribute('type', icon);
      iconBox.replaceChildren(el);
    }
    iconBox.hidden = !icon;
    const hasText = (qs(this, 'slot') as HTMLSlotElement)
      .assignedNodes({ flatten: true })
      .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
    qs(this, '.label').hidden = !hasText;
    button.classList.toggle('icon-only', Boolean(icon) && !hasText && !this.flag('disclosure'));
    button.classList.toggle('has-text', hasText);
    qs(this, '.chev').hidden = !this.flag('disclosure');
    if (label) {
      button.setAttribute('aria-label', label);
      button.title = label;
    } else {
      button.removeAttribute('aria-label');
      button.removeAttribute('title');
    }
    button.disabled = this.flag('disabled');
    // Native <button> defaults to tabIndex 0; a disabled one must leave the toolbar's single tab stop.
    if (this.flag('disabled')) button.tabIndex = -1;
    if (this.flag('toggle') || this.flag('pressed'))
      button.setAttribute('aria-pressed', String(this.flag('pressed')));
    else button.removeAttribute('aria-pressed');
    if (this.flag('disclosure') || this.str('command-for')) {
      button.setAttribute('aria-haspopup', 'true');
      button.setAttribute('aria-expanded', String(this.flag('expanded')));
    } else {
      button.removeAttribute('aria-haspopup');
      button.removeAttribute('aria-expanded');
    }
  }
}

export { MToolbarButton };

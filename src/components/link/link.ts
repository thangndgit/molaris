// molaris-link: <m-link>, the s-link twin plus line-clamp. An <a> with href (target="auto" opens other
// origins in a new tab), otherwise a <button> that sends its command to commandFor. tone auto, neutral or
// critical; inside text it takes the text's color and underline through the inherited Polaris link
// variables, as s-link does.
//
//   <m-link href="/products/42">Linen overshirt</m-link>
//   <m-link href="/products/42" line-clamp="2">A long product title cut after two lines</m-link>
//   <m-link command-for="details-modal">View details</m-link>
import { p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { LINE_CLAMP_PROP, applyLineClamp } from '../../internal/clamp.js';
import {
  bindInterest,
  resolveLinkTarget,
  sendCommand,
  watchDismiss,
} from '../../internal/command.js';
import { css } from '../../internal/literals.js';

const LINK_CSS = css`
  :host {
    display: contents;
  }
  a,
  button {
    all: unset;
  }
  .link {
    color: var(--s-link-color§, ${p('color-text-link', 'rgba(0,91,211,1)')});
    cursor: pointer;
    padding: ${p('space-0', '0')};
    border-radius: ${p('border-radius-focus', '.25rem')};
    text-decoration: var(--s-link-text-decoration§, none);
    font-family: var(
      --s-global-font-family§,
      ${p('font-family-sans', "'Inter', -apple-system, BlinkMacSystemFont, 'San Francisco', 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif")}
    );
    font-size: var(--s-global-font-size§, ${p('font-size-body-medium', '.8125rem')});
    line-height: var(--s-global-line-height§, ${p('font-line-height-body-medium', '1.25rem')});
    letter-spacing: var(--s-global-letter-spacing§, ${p('font-letter-spacing-body-medium', '0')});
    font-weight: var(--s-global-font-weight§, ${p('font-weight-regular', '450')});
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  .link:hover {
    color: var(--s-link-color-hover§, ${p('color-text-link-hover', 'rgba(0,66,153,1)')});
    text-decoration: underline;
  }
  .link:active {
    color: var(--s-link-color-active§, ${p('color-text-link-active', 'rgba(0,46,106,1)')});
  }
  .link:focus-visible {
    outline: ${p('border-width-050', '.125rem')} solid
      ${p('color-border-focus', 'rgba(0,91,211,1)')};
    outline-offset: ${p('space-050', '.125rem')};
    text-decoration: none;
  }
  .tone-critical {
    color: ${p('color-text-critical', 'rgba(142,11,33,1)')};
  }
  .tone-critical:hover {
    color: ${p('color-text-critical-hover', 'rgba(95,7,22,1)')};
  }
  .tone-critical:active {
    color: ${p('color-text-critical-active', 'rgba(47,4,11,1)')};
  }
  .button-link {
    border: 0;
    background-color: transparent;
  }
  @media print {
    .link {
      color: var(--s-link-color§, ${p('color-text', 'rgba(48,48,48,1)')});
    }
  }
`;
defineSheet('link', () => LINK_CSS);

const TONES = new Set(['auto', 'neutral', 'critical']);

class MLink extends MolarisElement {
  static props: Record<string, PropDef> = {
    href: 'string',
    target: { type: 'string', default: 'auto' },
    download: 'string',
    lang: 'string',
    tone: { type: 'string', default: 'auto' },
    'accessibility-label': 'string',
    'command-for': 'string',
    command: { type: 'string', default: '--auto' },
    'interest-for': 'string',
    'line-clamp': LINE_CLAMP_PROP,
  };
  static sheets = ['link', 'line-clamp'];
  static delegatesFocus = true;

  declare href: string;
  declare target: string;
  declare download: string;
  declare accessibilityLabel: string;
  declare commandFor: string;
  declare command: string;
  declare interestFor: string;
  declare lineClamp: number;

  #control: HTMLAnchorElement | HTMLButtonElement | null = null;
  #dismiss: AbortController | null = null;

  constructor() {
    super();
    bindInterest(this, () => this.str('interest-for'));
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

  attributeChanged(name: string): void {
    if (name === 'command-for' || name === 'href') this.#syncDismiss();
  }

  /** Like s-link, a script's link.click() activates the link or sends the command. */
  click(): void {
    if (this.#control) this.#control.click();
    else super.click();
  }

  // A button that controls a target hides it on a click outside both, or on Escape.
  #syncDismiss(): void {
    this.#dismiss?.abort();
    this.#dismiss = null;
    if (!this.isConnected || this.str('href') || !this.str('command-for')) return;
    this.#dismiss = watchDismiss(this, () => this.str('command-for'));
  }

  /** <a> with an href, <button> without; rebuilt only when that changes, keeping the slot. */
  #ensureControl(isLink: boolean): HTMLAnchorElement | HTMLButtonElement {
    const tag = isLink ? 'a' : 'button';
    if (this.#control?.localName === tag) return this.#control;
    const control = document.createElement(tag);
    control.setAttribute('part', 'link');
    if (control instanceof HTMLButtonElement) {
      control.type = 'button';
      control.addEventListener('click', () => {
        const id = this.str('command-for');
        if (id) sendCommand(this, id, this.str('command') || '--auto');
      });
    } else {
      control.setAttribute('role', 'link');
    }
    control.append(this.#control?.querySelector('slot') ?? document.createElement('slot'));
    this.#control?.remove();
    this.root.append(control);
    this.#control = control;
    return control;
  }

  render(): void {
    const href = this.str('href');
    const control = this.#ensureControl(Boolean(href));
    const tone = TONES.has(this.str('tone')) ? this.str('tone') : 'auto';

    control.className = 'link';
    control.classList.add(`tone-${tone}`);
    control.classList.toggle('button-link', !href);

    const label = this.str('accessibility-label');
    if (label) control.setAttribute('aria-label', label);
    else control.removeAttribute('aria-label');
    const lang = this.str('lang');
    if (lang) control.setAttribute('lang', lang);
    else control.removeAttribute('lang');

    if (control instanceof HTMLAnchorElement) {
      control.href = href;
      const target = resolveLinkTarget(this.str('target') || 'auto', href);
      if (target) control.target = target;
      else control.removeAttribute('target');
      const download = this.getAttribute('download');
      if (download !== null) control.setAttribute('download', download);
      else control.removeAttribute('download');
      control.removeAttribute('aria-haspopup');
    } else if (this.str('command-for')) {
      control.setAttribute('aria-haspopup', 'true');
    } else {
      control.removeAttribute('aria-haspopup');
    }

    applyLineClamp(control, this.lineClamp);
  }
}

export { MLink };

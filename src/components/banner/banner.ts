// molaris-banner: <m-banner>, the s-banner twin. Molaris adds the magic tone and any tone from registerTone().
import {
  DESKTOP_QUERY,
  p,
  defineSheet,
  toneVars,
  getTone,
  isAdminNext,
  trackTheme,
  untrackTheme,
} from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { css, html } from '../../internal/literals.js';
import { t } from '../../internal/i18n.js';

// =========================================================================================================
// <m-banner> ~ <s-banner> (admin-next): same structure (.lead = icon + s-heading, s-paragraph, actions,
// dismiss s-button), same responsive rules, plus any registered tone (magic included).
//   Attributes: tone, heading, dismissible, hidden
//   Molaris: inside m-popover or s-popover the padding tightens from 16px to 12px.
//   Slots:      default (message), "secondary-actions" (s-button variant="secondary")
//   Events:     "dismiss" (cancelable, before hiding), "afterhide"
// =========================================================================================================
// The icons s-banner shows, per theme. Tones it doesn't know (magic, registered tones) take the info icon.
// As s-banner does: in admin-next an s-internal-icon with the filled type (Polaris resolves those from its
// experimental set there), otherwise an s-icon with the admin type. Builds without s-internal-icon (app builds)
// use s-icon for both; in admin-next it resolves the same filled types.
const BANNER_ICONS: Record<string, { base: string; next: string }> = {
  info: { base: 'info', next: 'info-filled' },
  success: { base: 'check', next: 'check-circle-filled' },
  warning: { base: 'alert-triangle', next: 'alert-circle-filled' },
  critical: { base: 'alert-circle', next: 'alert-circle-filled' },
};
const INLINE_TAGS = new Set([
  'A',
  'ABBR',
  'B',
  'BR',
  'CITE',
  'CODE',
  'EM',
  'I',
  'KBD',
  'MARK',
  'Q',
  'S',
  'SAMP',
  'SMALL',
  'SPAN',
  'STRONG',
  'SUB',
  'SUP',
  'TIME',
  'U',
  'VAR',
  'WBR',
  'S-LINK',
  'S-TEXT',
]);

const BANNER_CSS = (): string => css`
  :host {
    display: block;
    /* auto = info palette */
    ${Object.entries(toneVars(getTone('info')!))
      .map(([k, v]) => `${k}: ${v};`)
      .join('\n  ')}
    --m-banner-button-flex: 1 1 calc(50% - ${p('space-250', '.625rem')} / 2);
  }
  :host([hidden]) {
    display: none;
  }
  [hidden] {
    display: none !important;
  }

  .banner {
    position: relative;
    isolation: isolate;
    border-radius: ${p('border-radius-container', '.75rem')};
    corner-shape: ${p('border-radius-corner-shape', 'normal')};
    background: var(--m-tone-surface);
    color: var(--m-tone-text);
    --s-global-color§: currentColor;
    --s-link-color§: currentColor;
  }
  .body {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${p('space-300', '.75rem')} ${p('space-400', '1rem')};
    padding: ${p('space-400', '1rem')};
  }
  /* Molaris: inside a popover the banner is one part of a small surface, so it tightens to 12px (Polaris keeps 16px). */
  .banner.in-popover .body {
    gap: ${p('space-200', '.5rem')} ${p('space-300', '.75rem')};
    padding: ${p('space-300', '.75rem')};
  }
  .content {
    display: block;
    flex: 1 1 min-content;
    align-self: center;
    max-inline-size: 100%;
    min-inline-size: 0;
    margin-inline-end: auto;
    overflow-wrap: anywhere;
  }
  .lead {
    display: inline-flex;
    align-items: baseline;
    gap: ${p('space-150', '.375rem')};
    margin-inline-end: ${p('space-150', '.375rem')};
  }
  .banner:not(.has-heading) .lead {
    vertical-align: top;
  }
  .lead,
  s-paragraph {
    vertical-align: baseline;
    inline-size: max-content;
    max-inline-size: 100%;
  }
  s-paragraph {
    display: inline-block;
    color: var(--m-tone-text-secondary);
  }
  .banner:not(.has-heading) s-paragraph {
    max-inline-size: calc(100% - (${p('width-500', '1.25rem')} + ${p('space-150', '.375rem')}));
  }
  .title {
    margin: 0;
  }
  .body.stacked-lead .lead {
    display: flex;
    margin-inline-end: 0;
    margin-block-end: ${p('space-100', '.25rem')};
  }
  .body.stacked-lead s-paragraph {
    display: block;
    inline-size: auto;
  }

  /* The icon: s-internal-icon in admin-next, else s-icon (both take --s-icon-*), in the tone accent. */
  .icon {
    --s-icon-color§: currentColor;
    display: flex;
    align-self: flex-start;
    line-height: 0;
    color: var(--m-tone-accent);
    border-radius: ${p('border-radius-banner-inner', '.5rem')};
    /* holds the icon's 20px from the first paint, so nothing shifts or shows a stray shape while it loads */
    flex: none;
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
  /* admin-next filled icons have a transparent glyph; the box paints the glyph color behind it, only once
   the glyph has rendered (before that there is nothing to cut it out of, and it would show as a dot). */
  .icon.filled {
    background-image: radial-gradient(
      circle at 50% 50%,
      var(--m-tone-on-accent) 0 43.4%,
      #0000 43.4%
    );
  }
  .icon.filled:not(.ready) {
    background-image: none;
  }

  .actions {
    display: flex;
    flex: 1 1 100%;
    flex-wrap: wrap;
    align-items: start;
    gap: ${p('space-250', '.625rem')};
    --s-button-inline-size§: fit-content;
    --s-button-flex§: var(--m-banner-button-flex);
    --s-button-color§: var(--m-tone-text);
    --s-button-fill-blend-mode§: multiply;
    --s-button-variant-secondary-background§: var(--m-tone-fill);
    --s-button-variant-secondary-background-hover§: var(--m-tone-fill-hover);
    --s-button-variant-secondary-background-active§: var(--m-tone-fill-active);
  }

  .dismiss {
    --s-button-color§: currentColor;
    --s-button-color-hover§: currentColor;
    --s-button-color-active§: currentColor;
    position: absolute;
    inset-block-start: calc(-1 * ${p('space-150', '.375rem')});
    inset-inline-end: 0;
    z-index: ${p('z-index-1', '100')};
    display: flex;
    justify-content: center;
    align-items: center;
    background: var(--m-tone-surface);
    border-radius: ${p('border-radius-action', '.5rem')};
    opacity: 0;
    transition: opacity ${p('motion-duration-100', '100ms')}
      ${p('motion-ease', 'cubic-bezier(.25, .1, .25, 1)')};
  }
  .dismiss::after {
    content: '';
    position: absolute;
    inset: 0;
    border: ${p('border-width-050', '.125rem')} solid ${p('color-bg-surface', '#fff')};
    border-radius: inherit;
    pointer-events: none;
  }
  .banner:where(:hover, :focus-within) .dismiss {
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
    :host {
      --m-banner-button-flex: initial;
    }
    .actions {
      flex: 0 0 auto;
    }
    .dismiss {
      inset-inline-end: calc(
        -1 * ${p('space-100', '.25rem')} - ${p('border-width-025', '.0625rem')}
      );
    }
  }
  .body.stacked-actions .actions {
    flex-basis: 100%;
  }
`;
defineSheet('banner', BANNER_CSS);

class MBanner extends MolarisElement {
  static props: Record<string, PropDef> = {
    tone: 'string',
    heading: 'string',
    dismissible: 'boolean',
  };
  static events = ['dismiss', 'afterhide'];
  static sheets = ['tones', 'banner'];
  // .lead and s-paragraph flow inline, as in Polaris: keep them adjacent, a space between them would wrap the text.
  static template = html` <div class="banner" part="banner">
    <div class="body" part="body">
      <div class="content">
        <div class="lead">
          <div class="icon"><s-icon type="info"></s-icon></div>
          <div class="title" hidden><s-heading></s-heading></div>
        </div>
        <s-paragraph hidden><slot></slot></s-paragraph>
      </div>
      <div class="actions" hidden><slot name="secondary-actions"></slot></div>
      <div class="dismiss" hidden>
        <s-button-context size="small"
          ><s-button icon="x" tone="auto" variant="tertiary"></s-button
        ></s-button-context>
      </div>
    </div>
  </div>`;

  #observer: MutationObserver | undefined;

  constructor() {
    super();
    qs(this, '.dismiss s-button').addEventListener('click', () => this.dismiss());
    qs(this, 'slot:not([name])').addEventListener('slotchange', () => this.#syncContent());
    qs(this, 'slot[name="secondary-actions"]').addEventListener('slotchange', () =>
      this.#syncContent(),
    );
  }

  connectedCallback(): void {
    super.connectedCallback();
    // Text-only edits inside the default slot don't fire slotchange.
    this.#observer = new MutationObserver(() => this.#syncContent());
    this.#observer.observe(this, { childList: true, characterData: true, subtree: true });
    trackTheme(this);
    this.#syncContainer();
  }

  // Inside m-popover or s-popover the banner tightens its padding. Checked on connect, so moving it updates it.
  #syncContainer(): void {
    qs(this, '.banner').classList.toggle(
      'in-popover',
      Boolean(this.parentElement?.closest('m-popover, s-popover')),
    );
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
    this.#glyphObserver?.disconnect();
    untrackTheme(this);
  }

  /** The tone's icon for the theme Polaris applied, as s-banner picks it. */
  #renderIcon(tone: string): void {
    const icons = BANNER_ICONS[tone] ?? BANNER_ICONS.info!;
    const adminNext = isAdminNext();
    const tag = adminNext && customElements.get('s-internal-icon') ? 's-internal-icon' : 's-icon';
    const type = adminNext ? icons.next : icons.base;
    const box = qs(this, '.icon');
    box.classList.toggle('filled', adminNext);
    let icon = box.firstElementChild as HTMLElement | null;
    if (!icon || icon.localName !== tag) {
      // The type goes on before the icon is connected: Polaris renders on connect and warns about an empty type.
      icon = document.createElement(tag);
      icon.setAttribute('type', type);
      box.replaceChildren(icon);
    } else if (icon.getAttribute('type') === type) {
      return;
    }
    icon.setAttribute('type', type);
    this.#watchGlyph(icon, type);
  }

  #glyphObserver: MutationObserver | undefined;

  /** Marks the icon box ready once s-icon has drawn its glyph; until then the box stays an empty 20px. */
  #watchGlyph(icon: HTMLElement, type: string): void {
    const box = qs(this, '.icon');
    box.classList.remove('ready');
    this.#glyphObserver?.disconnect();
    void customElements.whenDefined('s-icon').then(() => {
      const root = icon.shadowRoot;
      // Without an open shadow root there is no way to tell; treat it as drawn.
      if (!root) {
        box.classList.add('ready');
        return;
      }
      const drawn = (): boolean => {
        if (icon.getAttribute('type') !== type || !root.querySelector('.icon')?.firstElementChild)
          return false;
        box.classList.add('ready');
        this.#glyphObserver?.disconnect();
        return true;
      };
      if (drawn()) return;
      this.#glyphObserver = new MutationObserver(drawn);
      this.#glyphObserver.observe(root, { childList: true, subtree: true });
    });
  }

  /** Fires a cancelable "dismiss"; hides unless a listener called preventDefault(). */
  dismiss(): void {
    if (!this.dispatchEvent(new Event('dismiss', { cancelable: true }))) return;
    this.hidden = true;
    this.dispatchEvent(new Event('afterhide'));
  }

  render(): void {
    const tone = this.tone;
    const heading = this.str('heading');
    this.#renderIcon(tone);
    const banner = qs(this, '.banner');
    banner.setAttribute('role', tone === 'critical' ? 'alert' : 'status');
    banner.classList.toggle('has-heading', Boolean(heading));
    qs(this, 's-heading').textContent = heading;
    qs(this, '.title').hidden = !heading;
    qs(this, '.dismiss').hidden = !this.flag('dismissible');
    qs(this, '.dismiss s-button').setAttribute(
      'accessibilityLabel',
      t('actions.dismiss', 'Dismiss'),
    );
    this.#syncContent();
  }

  #syncContent(): void {
    const nodes = qs<HTMLSlotElement>(this, 'slot:not([name])').assignedNodes();
    const hasContent = nodes.some((n) =>
      n.nodeType === Node.TEXT_NODE
        ? (n as Text).data.trim() !== ''
        : n.nodeType === Node.ELEMENT_NODE,
    );
    const hasBlock = nodes.some(
      (n) => n.nodeType === Node.ELEMENT_NODE && !INLINE_TAGS.has((n as Element).tagName),
    );
    const hasActions =
      qs<HTMLSlotElement>(this, 'slot[name="secondary-actions"]').assignedElements().length > 0;
    const heading = Boolean(this.str('heading'));
    qs(this, 's-paragraph').hidden = !hasContent;
    qs(this, '.actions').hidden = !hasActions;
    const body = qs(this, '.body');
    body.classList.toggle('stacked-actions', hasBlock);
    body.classList.toggle('stacked-lead', hasBlock && heading);
  }
}

export { MBanner };

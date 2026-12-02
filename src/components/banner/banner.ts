// molaris-banner: <m-banner>, the s-banner twin with any registered tone (magic included).
import { DESKTOP_QUERY, p, defineSheet, toneVars, getTone } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';

// =========================================================================================================
// <m-banner> ~ <s-banner> (admin-next): same structure (.lead = icon + s-heading, s-paragraph, actions,
// dismiss s-button), same responsive rules, plus any registered tone (magic included).
//   Attributes: tone, heading, dismissible, dismiss-label
//   Colors:     background, text-color, secondary-text-color, icon-color, glyph-color,
//               action-background, action-background-hover, action-background-active, dismiss-background
//   Slots:      default (message), "secondary-actions" (s-button variant="secondary")
//   Events:     "dismiss" (cancelable, before hiding), "afterhide"
//   Context:    inside an s-popover or m-popover (through shadow roots too) the padding drops from 16px to
//               12px, so it sits in a menu without looking like a page banner. Molaris only.
// =========================================================================================================
const BANNER_ICONS: Record<string, string> = {
  success: 'check-circle-filled',
  warning: 'alert-circle-filled',
  critical: 'alert-circle-filled',
};
const POPOVER_TAGS = new Set(['m-popover', 's-popover']);
/** Whether el sits in a popover, walking out through slots' hosts and shadow roots. */
const inPopover = (el: Element & { host?: Element }): boolean => {
  for (
    let node: Node | Element | null | undefined = el.parentNode ?? (el as { host?: Node }).host;
    node;
    node = (node as ParentNode).parentNode ?? (node as { host?: Node }).host
  ) {
    if (POPOVER_TAGS.has((node as Element).localName)) return true;
  }
  return false;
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

const BANNER_CSS = (): string => `
:host {
  display: block;
  /* auto = info palette */
  ${Object.entries(toneVars(getTone('info')!))
    .map(([k, v]) => `${k}: ${v};`)
    .join('\n  ')}
  --m-banner-button-flex: 1 1 calc(50% - ${p('space-250', '.625rem')} / 2);
}
:host([hidden]) { display: none; }
[hidden] { display: none !important; }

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
.banner:not(.has-heading) .lead { vertical-align: top; }
.lead, s-paragraph { vertical-align: baseline; inline-size: max-content; max-inline-size: 100%; }
s-paragraph { display: inline-block; color: var(--m-tone-text-secondary); }
.banner:not(.has-heading) s-paragraph { max-inline-size: calc(100% - (${p('width-500', '1.25rem')} + ${p('space-150', '.375rem')})); }
.title { margin: 0; }
.body.stacked-lead .lead { display: flex; margin-inline-end: 0; margin-block-end: ${p('space-100', '.25rem')}; }
.body.stacked-lead s-paragraph { display: block; inline-size: auto; }

/* Polaris filled icons have a transparent glyph; the box paints the glyph color behind it. */
.icon {
  --s-icon-color§: currentColor;
  display: flex;
  align-self: flex-start;
  line-height: 0;
  color: var(--m-tone-accent);
  border-radius: ${p('border-radius-banner-inner', '.5rem')};
  background-image: radial-gradient(circle at 50% 50%, var(--m-tone-on-accent) 0 43.4%, #0000 43.4%);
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
  background: var(--m-banner-dismiss-bg, var(--m-tone-surface));
  border-radius: ${p('border-radius-action', '.5rem')};
  opacity: 0;
  transition: opacity ${p('motion-duration-100', '100ms')} ${p('motion-ease', 'cubic-bezier(.25, .1, .25, 1)')};
}
.dismiss::after {
  content: "";
  position: absolute;
  inset: 0;
  border: ${p('border-width-050', '.125rem')} solid ${p('color-bg-surface', '#fff')};
  border-radius: inherit;
  pointer-events: none;
}
.banner:where(:hover, :focus-within) .dismiss { opacity: 1; }
@media (pointer: coarse) { .dismiss { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .dismiss { transition: none; } }

@media ${DESKTOP_QUERY} {
  :host { --m-banner-button-flex: initial; }
  .actions { flex: 0 0 auto; }
  .dismiss { inset-inline-end: calc(-1 * ${p('space-100', '.25rem')} - ${p('border-width-025', '.0625rem')}); }
}
.body.stacked-actions .actions { flex-basis: 100%; }

/* In a popover: the same banner with less padding; gaps and radius stay. */
.in-popover .body { padding: ${p('space-300', '.75rem')}; }
`;
defineSheet('banner', BANNER_CSS);

class MBanner extends MolarisElement {
  static props: Record<string, PropDef> = {
    tone: 'string',
    heading: 'string',
    dismissible: 'boolean',
    'dismiss-label': 'string',
  };
  static colorProps = {
    background: '--m-tone-surface',
    'text-color': '--m-tone-text',
    'secondary-text-color': '--m-tone-text-secondary',
    'icon-color': '--m-tone-accent',
    'glyph-color': '--m-tone-on-accent',
    'action-background': '--m-tone-fill',
    'action-background-hover': '--m-tone-fill-hover',
    'action-background-active': '--m-tone-fill-active',
    'dismiss-background': '--m-banner-dismiss-bg',
  };
  static events = ['dismiss', 'afterhide'];
  static sheets = ['tones', 'banner'];
  // .lead and s-paragraph flow inline, as in Polaris: keep them adjacent, a space between them would wrap the text.
  static template = `
    <div class="banner" part="banner">
      <div class="body" part="body">
        <div class="content">
          <div class="lead"><div class="icon"><s-internal-icon type="info-filled"></s-internal-icon></div><div class="title" hidden><s-heading></s-heading></div></div><s-paragraph hidden><slot></slot></s-paragraph>
        </div>
        <div class="actions" hidden><slot name="secondary-actions"></slot></div>
        <div class="dismiss" hidden><s-button-context size="small"><s-button icon="x" tone="auto" variant="tertiary"></s-button></s-button-context></div>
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
    qs(this, '.banner').classList.toggle('in-popover', inPopover(this));
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#observer?.disconnect();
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
    this.applyColorProps();
    const icon = qs(this, 's-internal-icon');
    const type = BANNER_ICONS[tone] || 'info-filled';
    if (icon.getAttribute('type') !== type) icon.setAttribute('type', type);
    const banner = qs(this, '.banner');
    banner.setAttribute('role', tone === 'critical' ? 'alert' : 'status');
    banner.classList.toggle('has-heading', Boolean(heading));
    banner.classList.toggle('in-popover', inPopover(this));
    qs(this, 's-heading').textContent = heading;
    qs(this, '.title').hidden = !heading;
    qs(this, '.dismiss').hidden = !this.flag('dismissible');
    qs(this, '.dismiss s-button').setAttribute(
      'accessibilityLabel',
      this.str('dismiss-label') || 'Dismiss',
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

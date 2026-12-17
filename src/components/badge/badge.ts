// molaris-badge: <m-badge>, the s-badge twin in the admin-next light theme (tone, icon, icon-only) plus
// Molaris tones (magic and any registerTone() tone), loading and color="strong". In admin-next s-badge has one
// fill per tone and ignores color; m-badge keeps strong as an addition, the tone's accent fill with on-accent text.
// size is accepted and ignored, as s-badge does in admin-next.
//
//   <m-badge tone="success">Active</m-badge>
//   <m-badge tone="magic" icon="magic">Suggested</m-badge>
//   <m-badge loading>Generating</m-badge>
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { setLoading } from '../../internal/loading.js';
import { css, html } from '../../internal/literals.js';

/** Tones s-badge styles itself; any other tone comes from the Molaris tone registry. */
const POLARIS_TONES = new Set([
  'auto',
  'neutral',
  'info',
  'success',
  'warning',
  'critical',
  'caution',
]);

const polarisTone = (
  tone: string,
  bg: string,
  text: string,
  strongBg: string,
  strongText: string,
): string => `
.tone-${tone} { background-color: ${bg}; color: ${text}; }
.color-strong.tone-${tone} { background-color: ${strongBg}; color: ${strongText}; }`;

const BADGE_CSS = css`
  :host {
    display: inline-flex;
    max-inline-size: 100%;
    vertical-align: middle;
  }
  :host([hidden]) {
    display: none !important;
  }
  .badge {
    --s-icon-color§: currentColor;
    display: flex;
    align-items: center;
    gap: ${p('space-badge-icon-padding-inline-start', '.25rem')};
    max-inline-size: fit-content;
    min-inline-size: 0;
    block-size: ${p('height-600', '1.5rem')};
    padding-block: ${p('space-025', '.0625rem')};
    padding-inline: ${p('space-badge-padding-inline', '.5rem')};
    box-sizing: border-box;
    border-radius: ${p('border-radius-full', '624.9375rem')};
    font-size: ${p('font-size-body-small', '.75rem')};
    line-height: ${p('font-line-height-body-small', '1rem')};
    font-weight: ${p('font-weight-medium', '550')};
    background: ${p('color-bg-fill-transparent-secondary', 'rgba(0,0,0,.06)')};
    color: ${p('color-text-secondary', '#616161')};
  }
  @media ${DESKTOP_QUERY} {
    .badge {
      block-size: ${p('height-500', '1.25rem')};
      border-radius: ${p('border-radius-tag', '.5rem')};
    }
  }
  .content {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .graphic {
    display: inline-flex;
  }
  .graphic[hidden],
  .content[hidden] {
    display: none;
  }
  .with-icon:not(.icon-only) {
    padding-inline: ${p('space-badge-icon-padding-inline-start', '.25rem')}
      ${p('space-badge-padding-inline', '.5rem')};
  }
  .icon-only {
    justify-content: center;
    gap: 0;
    padding-inline: 0;
    min-inline-size: ${p('height-600', '1.5rem')};
  }
  @media ${DESKTOP_QUERY} {
    .icon-only {
      min-inline-size: ${p('height-500', '1.25rem')};
    }
  }
  /* auto and neutral: the admin-next light fill, fainter than the base fill */
  .tone-auto,
  .tone-neutral {
    background-color: ${p('color-bg-fill-transparent', 'rgba(0,0,0,.02)')};
  }
  ${polarisTone('info', p('color-badge-bg-fill-info', 'rgba(213,235,255,1)'), p('color-badge-text-info', 'rgba(0,58,90,1)'), p('color-bg-info-accent', 'rgba(145,208,255,1)'), p('color-text-info-on-accent', 'rgba(0,33,51,1)'))}
  ${polarisTone('success', p('color-badge-bg-fill-success', 'rgba(175,254,191,1)'), p('color-badge-text-success', 'rgba(1,75,64,1)'), p('color-bg-success-accent', 'rgba(4,123,93,1)'), p('color-text-success-on-accent', 'rgba(250,255,251,1)'))}
${polarisTone('warning', p('color-badge-bg-fill-warning', 'rgba(255,214,164,1)'), p('color-badge-text-warning', 'rgba(94,66,0,1)'), p('color-bg-warning-accent', 'rgba(255,184,0,1)'), p('color-text-warning-on-accent', 'rgba(37,26,0,1)'))}
${polarisTone('critical', p('color-badge-bg-fill-critical', 'rgba(254,209,215,1)'), p('color-badge-text-critical', 'rgba(142,11,33,1)'), p('color-bg-critical-accent', 'rgba(199,10,36,1)'), p('color-text-critical-on-accent', 'rgba(255,250,251,1)'))}
${polarisTone('caution', p('color-badge-bg-fill-caution', 'rgba(255,235,120,1)'), p('color-badge-text-caution', 'rgba(79,71,0,1)'), p('color-bg-caution-accent', 'rgba(255,230,0,1)'), p('color-text-caution-on-accent', 'rgba(51,46,0,1)'))}
/* Molaris tones (magic, registerTone()): the tone's fill and text, or accent and on-accent when strong */
.tinted {
    background-color: var(--m-tone-fill);
    color: var(--m-tone-text);
  }
  .tinted.color-strong {
    background-color: var(--m-tone-accent);
    color: var(--m-tone-on-accent);
  }
  /* magic strong takes Polaris' AI accent pair, as the Polaris tones take color-bg-*-accent and color-text-*-on-accent */
  :host([tone='magic']) .tinted.color-strong,
  :host(:state(tone-magic)) .tinted.color-strong {
    background-color: ${p('color-bg-ai-accent', '#8051ff')};
    color: ${p('color-text-ai-on-accent', '#fdfdff')};
  }
`;
defineSheet('badge', () => BADGE_CSS);

class MBadge extends MolarisElement {
  static props: Record<string, PropDef> = {
    tone: { type: 'string', default: 'auto' },
    color: { type: 'string', default: 'base' },
    size: { type: 'string', default: 'base' },
    icon: 'string',
    loading: 'boolean',
  };
  static sheets = ['tones', 'loading', 'badge'];
  static template = html` <span class="badge m-box" part="badge">
    <span class="graphic" hidden></span>
    <span class="content"><slot></slot></span>
  </span>`;

  declare color: string;
  declare size: string;

  constructor() {
    super();
    qs<HTMLSlotElement>(this, 'slot').addEventListener('slotchange', () => this.requestRender());
  }

  #hasText(): boolean {
    return qs<HTMLSlotElement>(this, 'slot')
      .assignedNodes()
      .some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
  }

  render(): void {
    // Polaris tones (caution, neutral…) aren't in the Molaris tone registry, so this.tone would turn them into auto.
    const own = this.str('tone');
    const tone = POLARIS_TONES.has(own) ? own : this.tone || 'auto';
    // strong is a Molaris addition; size only names a class, as in admin-next it changes nothing.
    const color = this.color === 'strong' ? 'strong' : 'base';
    const size = ['large', 'large-100'].includes(this.size) ? this.size : 'base';
    const icon = this.str('icon');
    const iconOnly = Boolean(icon) && !this.#hasText();
    const polaris = POLARIS_TONES.has(tone);

    const badge = qs(this, '.badge');
    badge.className = 'badge m-box';
    badge.classList.add(`size-${size}`, `color-${color}`, polaris ? `tone-${tone}` : 'tinted');
    badge.classList.toggle('with-icon', Boolean(icon));
    badge.classList.toggle('icon-only', iconOnly);

    const graphic = qs(this, '.graphic');
    graphic.hidden = !icon;
    if (icon) {
      let sIcon = graphic.firstElementChild;
      if (!sIcon) {
        // Attributes before connecting: Polaris renders on connect and warns about an empty type.
        sIcon = document.createElement('s-icon');
        sIcon.setAttribute('type', icon);
        sIcon.setAttribute('size', 'small');
        graphic.append(sIcon);
      }
      sIcon.setAttribute('type', icon);
      sIcon.setAttribute('size', 'small');
    } else {
      graphic.replaceChildren();
    }
    qs(this, '.content').hidden = iconOnly;
    setLoading(badge, this.flag('loading'));
  }
}

export { MBadge };

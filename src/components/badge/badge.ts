// molaris-badge: <m-badge>, the s-badge twin (admin-next look: tone, color, size, icon, icon-only) plus
// Molaris tones (magic and any registerTone() tone) and loading.
//
//   <m-badge tone="success">Active</m-badge>
//   <m-badge tone="magic" icon="sparkle">Suggested</m-badge>
//   <m-badge loading>Generating</m-badge>
import { DESKTOP_QUERY, p, defineSheet } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { qs } from '../../internal/dom.js';
import { setLoading } from '../../internal/loading.js';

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

const BADGE_CSS = `
:host { display: inline-flex; max-inline-size: 100%; vertical-align: middle; }
:host([hidden]) { display: none !important; }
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
  .badge { block-size: ${p('height-500', '1.25rem')}; border-radius: ${p('border-radius-tag', '.5rem')}; }
}
.content { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.graphic { display: inline-flex; }
.graphic[hidden], .content[hidden] { display: none; }
.with-icon:not(.icon-only) { padding-inline: ${p('space-badge-icon-padding-inline-start', '.25rem')} ${p('space-badge-padding-inline', '.5rem')}; }
.icon-only { justify-content: center; gap: 0; padding-inline: 0; min-inline-size: ${p('height-600', '1.5rem')}; }
@media ${DESKTOP_QUERY} { .icon-only { min-inline-size: ${p('height-500', '1.25rem')}; } }
.size-large, .size-large-100 { block-size: ${p('height-800', '2rem')}; padding-block: ${p('space-100', '.25rem')}; padding-inline: ${p('space-badge-padding-inline-large', '.5rem')}; }
@media ${DESKTOP_QUERY} { .size-large, .size-large-100 { block-size: ${p('height-700', '1.75rem')}; } }
.with-icon.size-large:not(.icon-only), .with-icon.size-large-100:not(.icon-only) { padding-inline: ${p('space-badge-icon-padding-inline-start-large', '.375rem')} ${p('space-badge-padding-inline-large', '.5rem')}; }
.icon-only.size-large, .icon-only.size-large-100 { padding-inline: 0; min-inline-size: ${p('height-800', '2rem')}; }
${polarisTone('info', p('color-badge-bg-fill-info', '#d5ebff'), p('color-badge-text-info', '#003a5a'), p('color-bg-info-accent', '#91d0ff'), p('color-text-info-on-accent', '#002133'))}
${polarisTone('success', p('color-badge-bg-fill-success', '#affebf'), p('color-badge-text-success', '#014b40'), p('color-bg-success-accent', '#047b5d'), p('color-text-success-on-accent', '#fafffb'))}
${polarisTone('warning', p('color-badge-bg-fill-warning', '#ffd6a4'), p('color-badge-text-warning', '#5e4200'), p('color-bg-warning-accent', '#ffb800'), p('color-text-warning-on-accent', '#251a00'))}
${polarisTone('critical', p('color-badge-bg-fill-critical', '#fed1d7'), p('color-badge-text-critical', '#8e0b21'), p('color-bg-critical-accent', '#c70a24'), p('color-text-critical-on-accent', '#fffafb'))}
${polarisTone('caution', p('color-badge-bg-fill-caution', '#ffeb78'), p('color-badge-text-caution', '#4f4700'), p('color-bg-caution-accent', '#ffe600'), p('color-text-caution-on-accent', '#332e00'))}
/* Molaris tones (magic, registerTone()): the tone's fill and text, or accent and on-accent when strong */
.tinted { background-color: var(--m-tone-fill); color: var(--m-tone-text); }
.tinted.color-strong { background-color: var(--m-tone-accent); color: var(--m-tone-on-accent); }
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
  static template = `
    <span class="badge m-box" part="badge">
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
    const tone = this.tone || 'auto';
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
      if (!sIcon) graphic.append((sIcon = document.createElement('s-icon')));
      sIcon.setAttribute('type', icon);
      sIcon.setAttribute('size', size === 'base' ? 'small' : 'base');
    } else {
      graphic.replaceChildren();
    }
    qs(this, '.content').hidden = iconOnly;
    setLoading(badge, this.flag('loading'));
  }
}

export { MBadge };

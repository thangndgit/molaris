// molaris-clickable-chip-group: <m-clickable-chip-group>, new in Molaris. Lays out m-clickable-chips the way
// s-button-group lays out buttons (s-button-group only accepts s-button). gap="base" spaces the chips;
// gap="none" joins them into one segmented token, e.g. a table filter where each part opens its own menu:
//
//   <m-clickable-chip-group gap="none" accessibility-label="Filter: Tag is VIP">
//     <m-clickable-chip commandfor="filter-by">Tag is</m-clickable-chip>
//     <m-clickable-chip commandfor="filter-value" tone="info" removable>VIP</m-clickable-chip>
//   </m-clickable-chip-group>
//
// Segment corners follow the visible chips, so hiding one re-joins the rest.
import { p, defineSheet } from './molaris-core.js';
import { MolarisElement } from './molaris-element.js';
import { MClickableChip, SEGMENT, OWNER_DISABLED } from './molaris-clickable-chip.js';

const GROUP_CSS = `
:host { display: inline-flex; max-inline-size: 100%; vertical-align: middle; }
:host([hidden]) { display: none !important; }
.group { display: inline-flex; flex-wrap: wrap; align-items: center; gap: ${p('space-200', '.5rem')}; min-inline-size: 0; }
.gap-none { flex-wrap: nowrap; gap: ${p('space-025', '.0625rem')}; }
`;
defineSheet('clickable-chip-group', () => GROUP_CSS);

const position = (index, count) => {
  if (count === 1) return 'only';
  if (index === 0) return 'first';
  return index === count - 1 ? 'last' : 'middle';
};

class MClickableChipGroup extends MolarisElement {
  static props = {
    gap: { type: 'string', default: 'base' },
    'accessibility-label': 'string',
  };
  static sheets = ['clickable-chip-group'];
  static template = `<div class="group" part="group" role="group"><slot></slot></div>`;

  #observer = null;
  #ownerDisabled = false;

  /** A disabled owner (m-search-field) disables the group's chips; see m-clickable-chip. */
  [OWNER_DISABLED](disabled) {
    if (this.#ownerDisabled === Boolean(disabled)) return;
    this.#ownerDisabled = Boolean(disabled);
    this.requestRender();
  }

  constructor() {
    super();
    this.$('slot').addEventListener('slotchange', () => this.requestRender());
  }

  connectedCallback() {
    super.connectedCallback();
    // A chip hidden or shown changes which corners join.
    this.#observer ??= new MutationObserver(() => this.requestRender());
    this.#observer.observe(this, { subtree: false, childList: true, attributes: true, attributeFilter: ['hidden'], attributeOldValue: false });
    for (const child of this.children) this.#observer.observe(child, { attributes: true, attributeFilter: ['hidden'] });
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    this.#observer?.disconnect();
  }

  #chips() {
    return this.$('slot').assignedElements().filter((el) => el instanceof MClickableChip);
  }

  render() {
    const segmented = this.gap === 'none';
    const group = this.$('.group');
    group.classList.toggle('gap-none', segmented);
    const label = this.str('accessibility-label');
    if (label) group.setAttribute('aria-label', label);
    else group.removeAttribute('aria-label');

    const chips = this.#chips();
    for (const child of this.children) this.#observer?.observe(child, { attributes: true, attributeFilter: ['hidden'] });
    const visible = chips.filter((chip) => !chip.hidden);
    for (const chip of chips) {
      const index = visible.indexOf(chip);
      chip[SEGMENT](segmented && index >= 0 ? position(index, visible.length) : null);
      chip[OWNER_DISABLED](this.#ownerDisabled);
    }
  }
}

export { MClickableChipGroup };

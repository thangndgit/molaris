/**
 * Cross-component protocols. `Symbol.for` keeps one identity even if two copies of Molaris load.
 *
 * - ANCHOR: fields (and others) expose a box for popover alignment via `el[ANCHOR]`.
 * - EXPANDED: popover tells its anchor owner open/closed (e.g. chip pressed look).
 * - OWNER_DISABLED: a disabled owner (search field / chip group) disables nested chips.
 * - SEGMENT: chip group tells each chip its segmented position.
 */

export const ANCHOR = Symbol.for('molaris.anchor');
export const EXPANDED = Symbol.for('molaris.expanded');
export const OWNER_DISABLED = Symbol.for('molaris.owner-disabled');
export const SEGMENT = Symbol.for('molaris.chip.segment');

/** Virtual anchor returned by `el[ANCHOR]` when no single element draws the box. */
export type VirtualAnchor = {
  getBoundingClientRect: () => DOMRect;
  contextElement?: Element | null;
  trackedElements?: Element[];
};

export type AnchorTarget = Element | VirtualAnchor;

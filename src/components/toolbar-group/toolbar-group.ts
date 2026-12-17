// molaris-toolbar-group: <m-toolbar-group>, a labelled run of toolbar buttons (role="group"). In m-toolbar,
// groups after the first get a divider before them.
//   accessibility-label   the group's name ("Text style", "Alignment").
import { defineSheet, p } from '../../internal/core.js';
import { MolarisElement } from '../../internal/element.js';
import type { PropDef } from '../../internal/props.js';
import { css } from '../../internal/literals.js';

defineSheet(
  'm-toolbar-group',
  () => css`
    :host {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: ${p('space-050', '.125rem')};
    }
    :host([hidden]) {
      display: none !important;
    }
  `,
);

class MToolbarGroup extends MolarisElement {
  static props: Record<string, PropDef> = { 'accessibility-label': 'string' };
  static sheets = ['m-toolbar-group'];
  static template = '<slot></slot>';

  render(): void {
    this.setAttribute('role', 'group');
    const label = this.str('accessibility-label');
    if (label) this.setAttribute('aria-label', label);
    else this.removeAttribute('aria-label');
  }
}

export { MToolbarGroup };

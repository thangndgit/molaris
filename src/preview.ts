// molaris-preview: elements held back from the current release (not imported by index.ts, so not in the
// package, the script build or its exports). The source and tests stay, and the docs keep their pages switched
// off (HELD_BACK in the docs build).
//
// Held back from 1.0.6: m-field, m-toolbar, m-toolbar-group, m-toolbar-button.
//
// To release them: move the imports and the PREVIEW_ELEMENTS entries below into index.ts (ELEMENTS, after
// 'time-field', with the toolbar buttons and groups before m-toolbar) and add the classes to its exports; add their
// changelog lines back from HELD-BACK.md; empty HELD_BACK in the docs build; delete this file.
import { MolarisElement } from './internal/element.js';
import { MField } from './components/field/field.js';
import { MToolbar } from './components/toolbar/toolbar.js';
import { MToolbarGroup } from './components/toolbar-group/toolbar-group.js';
import { MToolbarButton } from './components/toolbar-button/toolbar-button.js';

// buttons and groups before their toolbar, as with chips
const PREVIEW_ELEMENTS: Record<string, typeof MolarisElement> = {
  field: MField,
  'toolbar-button': MToolbarButton,
  'toolbar-group': MToolbarGroup,
  toolbar: MToolbar,
};
for (const cls of Object.values(PREVIEW_ELEMENTS)) cls.installProperties();

/** Registers the held-back elements as `${prefix}-field`, `${prefix}-toolbar`, … (tests and previews only). */
function definePreview(prefix = 'm'): void {
  if (typeof customElements === 'undefined') return;
  for (const [name, cls] of Object.entries(PREVIEW_ELEMENTS)) {
    const tag = `${prefix}-${name}`;
    if (customElements.get(tag)) continue;
    customElements.define(tag, prefix === 'm' ? cls : class extends cls {});
  }
}

export { definePreview, MField, MToolbar, MToolbarGroup, MToolbarButton };

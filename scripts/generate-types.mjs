#!/usr/bin/env node
/**
 * Builds custom-elements.json (CEM 2.1), jsx.d.ts, and docs/components/*.md
 * from the compiled ESM classes' static props / events / colorProps.
 *
 * Run after `vite build --config vite.esm.config.ts` (or full build:lib).
 */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ATTRS, OVERRIDES } from './docs/attributes.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// The docs site's attribute text (scripts/docs/attributes.js) is the one source: the manifest, jsx.d.ts and
// docs/components/*.md take each attribute's description, accepted values and default from it, in the same
// way the site's tables do (an element's own entry wins over the shared one). Values there are HTML.
const htmlToMd = (html) =>
  String(html)
    .replace(/<code>(.*?)<\/code>/g, '`$1`')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
function siteAttrDoc(tag, name) {
  const shared = ATTRS[name] || {};
  const own = OVERRIDES[`${tag}:${name}`] || {};
  const doc = { ...shared, ...own };
  return {
    description: doc.desc ? htmlToMd(doc.desc) : undefined,
    values: doc.values ? htmlToMd(doc.values) : undefined,
    default: doc.def,
  };
}

/** @type {{ tag: string, path: string, className: string, summary: string, slots?: { name: string, description: string }[], behavior?: string[] }[]} */
const ELEMENTS = [
  {
    tag: 'm-tone-context',
    path: 'components/tone-context/tone-context.js',
    className: 'MToneContext',
    summary: 'Layout-free tone provider for descendant Molaris fields.',
    slots: [{ name: '', description: 'Descendants that may inherit tone.' }],
  },
  {
    tag: 'm-banner',
    path: 'components/banner/banner.js',
    className: 'MBanner',
    summary: 'Status banner with optional dismiss and secondary actions.',
    slots: [
      { name: '', description: 'Message body.' },
      { name: 'secondary-actions', description: 'Action buttons.' },
    ],
  },
  {
    tag: 'm-select',
    path: 'components/select/select.js',
    className: 'MSelect',
    summary: 'Select field with tone, indicator badge, and loading.',
    slots: [{ name: '', description: 's-option / option children.' }],
  },
  {
    tag: 'm-select-trigger',
    path: 'components/select-trigger/select-trigger.js',
    className: 'MSelectTrigger',
    summary:
      'A field that looks like m-select but opens a surface you build (s-modal, m-popover) with commandfor. Molaris only.',
    slots: [
      {
        name: '',
        description: 'Optional s-option / option children that map a value to its text.',
      },
      {
        name: 'face',
        description: 'A custom face (swatch, thumbnail, chip) shown instead of the value text.',
      },
    ],
    behavior: [
      'Never opens a native list. Click, Enter, Space, ArrowDown or ArrowUp send `command` (default --toggle) to the `commandfor` element; without commandfor only the click event fires.',
      "aria-haspopup comes from `popup` (dialog, listbox, menu, grid, tree); aria-expanded follows `expanded`, which tracks the surface's show and hide events or m-popover hanging from the trigger.",
      'Setting value fires nothing; commit(value, displayValue?) sets it and fires input and change. Form-associated.',
    ],
  },
  {
    tag: 'm-text-field',
    path: 'components/text-field/text-field.js',
    className: 'MTextField',
    summary: 'Single-line text field.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
      { name: 'accessory', description: 'Trailing accessory controls.' },
    ],
  },
  {
    tag: 'm-text-area',
    path: 'components/text-area/text-area.js',
    className: 'MTextArea',
    summary: 'Multiline text field.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
    ],
    behavior: [
      'Scrollbar matches Polaris (`s-text-area`): thin rounded thumb with token colors and hover states on the textarea (base size). This is parity, not a Molaris addition.',
    ],
  },
  {
    tag: 'm-email-field',
    path: 'components/email-field/email-field.js',
    className: 'MEmailField',
    summary: 'Email input field.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
    ],
  },
  {
    tag: 'm-url-field',
    path: 'components/url-field/url-field.js',
    className: 'MUrlField',
    summary: 'URL input field.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
    ],
  },
  {
    tag: 'm-password-field',
    path: 'components/password-field/password-field.js',
    className: 'MPasswordField',
    summary: 'Password field with show/hide.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
    ],
  },
  {
    tag: 'm-search-field',
    path: 'components/search-field/search-field.js',
    className: 'MSearchField',
    summary: 'Search field with clear, optional filter chips, and combobox controls.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
      { name: 'accessory', description: 'Trailing accessory controls.' },
      { name: 'chips', description: 'Applied filter chips / chip groups.' },
      { name: 'pending', description: 'Filter being built (e.g. Vendor is).' },
    ],
    behavior: [
      'filterOverflow (Molaris): `scroll` (default) keeps filters + query on one sideways-scrolling line with faded edges; `wrap` grows the field.',
      'clearButton (Molaris): `auto` | `focus` | `none`. Clearing fires cancelable `clear`, then pendingcancel / chip remove unless prevented.',
    ],
  },
  {
    tag: 'm-number-field',
    path: 'components/number-field/number-field.js',
    className: 'MNumberField',
    summary: 'Number field with steppers.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
    ],
  },
  {
    tag: 'm-money-field',
    path: 'components/money-field/money-field.js',
    className: 'MMoneyField',
    summary: 'Money field with currency symbol.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
    ],
  },
  {
    tag: 'm-color-field',
    path: 'components/color-field/color-field.js',
    className: 'MColorField',
    summary: 'Color field with picker and optional eyedropper.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
    ],
    behavior: [
      'Eyedropper (Molaris): opt-in trailing EyeDropper control when the API is available (eyedropper attribute).',
    ],
  },
  {
    tag: 'm-date-field',
    path: 'components/date-field/date-field.js',
    className: 'MDateField',
    summary: 'Date field with calendar picker.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.',
      },
    ],
  },
  {
    tag: 'm-checkbox',
    path: 'components/checkbox/checkbox.js',
    className: 'MCheckbox',
    summary: 'Checkbox with tone and loading.',
  },
  {
    tag: 'm-choice',
    path: 'components/choice/choice.js',
    className: 'MChoice',
    summary:
      'A radio that works on its own, without a list around it, and the item of m-choice-list. Choices with the same name group together wherever they sit. Molaris only.',
    slots: [
      { name: '', description: 'The label, like s-choice. Use it or the label attribute.' },
      { name: 'details', description: 'Help text under the label.' },
      {
        name: 'selected-content',
        description: 'Shown under the label only while the choice is checked.',
      },
    ],
    behavior: [
      'Choices with the same name (and form) are one group: only one is checked, a checked one cannot be unchecked by a click, the arrow keys move and select (skipping disabled and loading ones) and the group has one tab stop.',
      'required on any choice makes the group invalid until one is checked.',
    ],
  },
  {
    tag: 'm-text',
    path: 'components/text/text.js',
    className: 'MText',
    summary: 'Inline text twin; Molaris adds line-clamp.',
    slots: [{ name: '', description: 'Text content.' }],
    behavior: ['lineClamp (Molaris): whole-line clamp via -webkit-line-clamp on an inline box.'],
  },
  {
    tag: 'm-link',
    path: 'components/link/link.js',
    className: 'MLink',
    summary: 'Link or command button; Molaris adds line-clamp.',
    slots: [{ name: '', description: 'Link label.' }],
    behavior: ['lineClamp (Molaris): whole-line clamp via -webkit-line-clamp on an inline box.'],
  },
  {
    tag: 'm-badge',
    path: 'components/badge/badge.js',
    className: 'MBadge',
    summary: 'Status badge with optional icon and loading.',
    slots: [{ name: '', description: 'Label text.' }],
  },
  {
    tag: 'm-progress',
    path: 'components/progress/progress.js',
    className: 'MProgress',
    summary: 'Progress bar (determinate or indeterminate).',
  },
  {
    tag: 'm-clickable-chip',
    path: 'components/clickable-chip/clickable-chip.js',
    className: 'MClickableChip',
    summary: 'Clickable chip with optional remove and command targets.',
    slots: [
      { name: '', description: 'Chip label.' },
      { name: 'graphic', description: 'Leading graphic (e.g. s-icon).' },
    ],
  },
  {
    tag: 'm-clickable-chip-group',
    path: 'components/clickable-chip-group/clickable-chip-group.js',
    className: 'MClickableChipGroup',
    summary: 'Groups clickable chips; gap=none joins segments.',
    slots: [{ name: '', description: 'm-clickable-chip children.' }],
  },
  {
    tag: 'm-popover',
    path: 'components/popover/popover.js',
    className: 'MPopover',
    summary: 'Anchored top-layer popover with controlled open and s-popover command protocol.',
    slots: [{ name: '', description: 'Popover content.' }],
    behavior: [
      'Scrollbar matches Polaris (`s-popover`): spacious thin rounded thumb with token colors and hover states on the content scroll area. This is parity, not a Molaris addition.',
      'trigger="hover" opens it when the pointer rests on the activator (anchor element, else parent) for show-delay ms or keyboard focus lands there, and closes it hide-delay ms after both the activator and the content are left. Escape closes it; a tap toggles it on touch screens; a mouse click or a command changes nothing while it is hover-opened.',
    ],
  },
  {
    tag: 'm-choice-list',
    path: 'components/choice-list/choice-list.js',
    className: 'MChoiceList',
    summary: 'Choice list twin; variant=list is the Index filter menu.',
    behavior: [
      'Takes s-choice or m-choice children; checked counts as selected. Give it a name: like s-choice-list, its radios form one group (one tab stop) only when the list has a name.',
      'variant=list: rows take focus. A single list is one tab stop (the picked row, else the first) and a multiple list stops on every row; the arrow keys, Home and End move between rows, and Space or Enter picks. A list an m-search-field drives (controls) stays out of the tab order and follows the field with move() and pick().',
    ],
  },
  {
    tag: 'm-card',
    path: 'components/card/card.js',
    className: 'MCard',
    summary:
      'A card with the look of s-section and the API of the old Polaris Card: a heading, header actions, footer buttons, a subdued background, a close button and a media slot (the old MediaCard and CalloutCard layouts).',
    slots: [
      { name: '', description: 'The card content.' },
      {
        name: 'media',
        description:
          'An image (s-image, img) or video, placed by media-placement. Images anywhere else in the card are content.',
      },
      {
        name: 'actions',
        description: 'Buttons or a menu at the end of the header, such as an Edit button.',
      },
      {
        name: 'footer',
        description: 'Buttons at the end, under the content, such as Cancel and Save.',
      },
    ],
  },
  {
    tag: 'm-collapsible',
    path: 'components/collapsible/collapsible.js',
    className: 'MCollapsible',
    summary:
      'A heading row that shows and hides the content under it. Collapsibles with the same name open one at a time. Molaris only.',
    slots: [
      { name: '', description: 'The content, shown when open.' },
      {
        name: 'heading',
        description:
          'Rich heading content instead of the heading attribute, such as an s-icon and text in a span: its children sit in a row, 8px apart, in the heading font. It is the button, so keep links out of it.',
      },
      {
        name: 'end',
        description:
          'Beside the heading, before the chevron and outside the button: a badge, a short summary or a link. Links and buttons here work as themselves; a click anywhere else on the row toggles. It stays beside the heading while it fits and wraps under it, lined up with the heading text, when it does not.',
      },
    ],
    behavior: [
      'Like <details name>: opening one closes the others with the same name, and one inserted open while another of its group is open closes itself.',
      'A button inside a heading (heading-level, default 3) with aria-expanded and aria-controls. The height animates without measuring and closed content is hidden from screen readers and the tab order.',
    ],
  },
  {
    tag: 'm-tabs',
    path: 'components/tabs/tabs.js',
    className: 'MTabs',
    summary:
      'A row of tabs that switches between views or sections, in four looks: pill (default), outline, segmented or underline, with optional panels and a More menu for tabs that do not fit. Molaris only.',
    slots: [
      { name: '', description: 'The m-tab-panel elements, one per tab, shown under the row.' },
      { name: 'tab', description: 'Filled by the m-tab children; no need to set it.' },
    ],
    behavior: [
      'Without panels the tabs only switch views: listen to change. With m-tab-panel children, the selected tab shows its panel and the others are hidden, not removed, so fields keep their values.',
      'Tabs that do not fit go into a More menu, measured when the row is resized; the selected tab always stays in the row. Inside m-card padding="none" the row lines up with the card and the panels take its padding.',
      'WAI-ARIA tabs: a tablist with aria-selected tabs that control their panels and one tab stop. ArrowLeft and ArrowRight (mirrored right to left), Home and End move and select, skipping disabled tabs.',
    ],
  },
  {
    tag: 'm-tab',
    path: 'components/tabs/tabs.js',
    className: 'MTab',
    summary:
      'One tab of an m-tabs: its label, an icon before it and a badge after it. Molaris only.',
    slots: [
      { name: '', description: 'The label.' },
      { name: 'start', description: 'Before the label: an s-icon.' },
      {
        name: 'end',
        description: 'After the label: an s-badge or m-badge count, read with the tab name.',
      },
    ],
  },
  {
    tag: 'm-tab-panel',
    path: 'components/tabs/tabs.js',
    className: 'MTabPanel',
    summary:
      'The content of one tab, shown while the tab with the same value is selected. Molaris only.',
    slots: [{ name: '', description: 'The content.' }],
  },
  {
    tag: 'm-sortable-list',
    path: 'components/sortable-list/sortable-list.js',
    className: 'MSortableList',
    summary:
      'A list the user reorders by dragging a handle, with a mouse, a pen or a finger, or with the arrow keys. Molaris only.',
    slots: [{ name: '', description: 'The m-sortable-item elements.' }],
    behavior: [
      'Drag a handle (pointer events, so touch works) or focus it and press ArrowUp, ArrowDown, Home or End. The other rows slide out of the way; the order changes once, on release, and change fires. Escape cancels a drag.',
      'Dragging near the top or bottom edge of a scrolling container scrolls it. Hidden items are skipped.',
      'Locked items are walls: they cannot move and nothing moves past them. A disabled list draws every row disabled and takes the handles out of the tab order.',
      'A live region announces each new position.',
    ],
  },
  {
    tag: 'm-sortable-item',
    path: 'components/sortable-list/sortable-list.js',
    className: 'MSortableItem',
    summary:
      'One row of an m-sortable-list: a drag handle, its label and an optional end slot. Molaris only.',
    slots: [
      { name: '', description: 'The label.' },
      {
        name: 'end',
        description:
          'An icon or icon button at the end of the row, at least as wide as an icon button so icons and buttons line up.',
      },
    ],
  },
  {
    tag: 'm-button-select',
    path: 'components/button-select/button-select.js',
    className: 'MButtonSelect',
    summary:
      'Pick one option from a few: a row of segmented buttons while they fit, a select when they do not. Options are s-option or option children, like s-select. Molaris only.',
    slots: [
      {
        name: '',
        description:
          "The options: `s-option` or `option`, each with a `value`. An `icon` attribute on an option shows only its icon, and its text becomes the button's name and tooltip.",
      },
    ],
    behavior: [
      '`layout` (`auto`, `buttons`, `select`) picks the look; `auto` switches when the buttons no longer fit. `currentLayout` and `layoutchange` report the switch.',
      'The buttons are a radio group (arrow keys, Home, End). The select uses the Molaris select box.',
    ],
  },
  {
    tag: 'm-range-field',
    path: 'components/range-field/range-field.js',
    className: 'MRangeField',
    summary:
      "A slider with a number input beside it, in the look of the admin's sliders: a dotted rail filled up to the value, a round thumb that grows while it is dragged. One value, or a range with `dual`.",
    behavior: [
      '`min`, `max`, `step`, `prefix`, `suffix`, `number-input="hidden"`, `tone`, `output` (value above the thumb while dragging), `marks` and `dual` (two thumbs, value "start,end").',
      'Typed values stay in range and snap to the step; ↑/↓ step (Shift for ten). `valueAsNumber`, `valueStart` and `valueEnd` read it as numbers.',
    ],
  },
  {
    tag: 'm-time-field',
    path: 'components/time-field/time-field.js',
    className: 'MTimeField',
    summary:
      'A time input with a list of times to pick from, in the look of s-text-field. Typing is free form and the value is always HH:mm. Molaris only.',
    slots: [
      {
        name: 'face',
        description:
          'A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall.',
      },
    ],
    behavior: [
      'Type free form (`930`, `9:30`, `9pm`); the value is always `HH:mm`. Out of range or unreadable input fires `invalid` and restores the last value.',
      'Tones, indicator, loading and suggestions as on the other fields.',
    ],
  },
];

// Descriptions the static props / events can't carry. Shared by every element that has the attribute or event.
const ATTR_DOCS = {
  suggested: {
    default: 'false',
    description:
      'Marks the value as a suggestion the user has not taken yet, such as an AI fill. The border turns dashed and two buttons replace the end of the box: accept (keeps the value, fires suggestionaccept) and dismiss (fires suggestiondismiss, then puts back the earlier value after suggest()). Editing the value also accepts it. Both clear the attribute. Hidden while disabled, read-only or loading.',
  },
};

const EVENT_DOCS = {
  suggestionaccept: {
    type: 'CustomEvent<{ edited: boolean }>',
    description:
      'The suggestion was taken: the accept button was pressed, or the user edited the value (detail.edited is true). Fires no input or change.',
  },
  suggestiondismiss: {
    type: 'CustomEvent',
    description:
      'The dismiss button was pressed. Cancelable: unless cancelled, suggested clears and, after suggest(), the earlier value comes back. Without suggest(), restore the value in this handler.',
  },
  activechange: {
    type: 'Event',
    description:
      'List variant: the active row changed, from the arrow keys or the pointer. Read activeOption.',
  },
  input: { description: 'Each change to the value as the user types or picks.' },
  change: { description: 'The value was committed: on blur after typing, or right after a pick.' },
  focus: { description: 'The field got focus.' },
  blur: { description: 'The field lost focus.' },
  invalid: { description: "The typed value isn't a valid date, or isn't allowed." },
  viewchange: { description: 'The calendar moved to another month.' },
  dismiss: {
    description:
      'The close button was pressed. Cancelable: preventDefault() keeps the banner open.',
  },
  afterhide: { description: 'It finished hiding, after its exit animation.' },
  'm-card:dismiss': {
    description: 'The close button was pressed. Cancelable: preventDefault() keeps the card.',
  },
  'm-card:afterhide': { description: 'The card was hidden, after dismiss.' },
  pendingcancel: { description: 'A half-typed filter (a key without a value) was dropped.' },
  clear: {
    description:
      'The clear button was pressed. Cancelable: cancel it to keep the query and filters; otherwise every removable chip fires remove.',
  },
  remove: { description: 'The remove button was pressed. Drop the chip from your state.' },
  show: { description: 'It is about to open.' },
  aftershow: { description: 'It finished opening.' },
  hide: { description: 'It is about to close.' },
  toggle: { description: 'It opened or closed.' },
  // An element's own entry, `tag:event`, wins over the shared one.
  'm-choice:change': { description: 'The user checked this choice.' },
  'm-choice:input': { description: 'The user checked this choice.' },
  'm-tabs:change': {
    type: 'CustomEvent<{ value: string; previous: string }>',
    description:
      'The user picked a tab, by click, keys or the More menu. select() and setting value do not fire it.',
  },
  'm-sortable-list:change': {
    type: 'CustomEvent',
    description:
      'The user moved an item, by drag or keys. detail: { item, from, to, values }. move() does not fire it.',
  },
  'm-button-select:input': { description: 'The user picked an option.' },
  'm-button-select:change': { description: 'The user picked an option.' },
  'm-button-select:layoutchange': {
    description: 'The look switched between buttons and select. Read `currentLayout`.',
  },
  'm-range-field:input': { description: 'The value changed while dragging or typing.' },
  'm-range-field:change': {
    description: 'The value was committed: the slider was released or the typed number confirmed.',
  },
  'm-range-field:invalid': {
    description: 'A typed value could not be read; the last value came back.',
  },
  'm-time-field:input': { description: 'A time was picked from the list.' },
  'm-time-field:change': { description: 'A time was picked, or a typed time was committed.' },
  'm-time-field:invalid': {
    description: 'A typed time could not be read or is out of range; the last value came back.',
  },
};

// Events an element dispatches without listing them in static events (which would also add on* properties
// that shadow the native handlers). Documented only.
const EXTRA_EVENTS = {
  'm-checkbox': ['input', 'change'],
  'm-choice': ['input', 'change'],
  'm-choice-list': ['input', 'change', 'activechange'],
  'm-tabs': ['change'],
  'm-button-select': ['input', 'change', 'layoutchange'],
  'm-range-field': ['input', 'change', 'invalid'],
  'm-time-field': ['input', 'change', 'invalid'],
};

// Public methods, beyond the attributes. [name, parameters, description, return type?]
const SUGGEST = [
  'suggest',
  [{ name: 'value', type: { text: 'unknown' } }],
  'Shows value as a suggestion: remembers the current value, sets the new one and sets suggested. Dismissing puts the remembered value back. Fires no input or change.',
];
const INPUT_METHODS = [
  [
    'focus',
    [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
    'Focuses the input.',
  ],
  ['blur', [], 'Removes focus.'],
  ['select', [], 'Selects the text in the input.'],
  SUGGEST,
];
const METHOD_DOCS = {
  'm-text-field': INPUT_METHODS,
  'm-text-area': INPUT_METHODS,
  'm-email-field': INPUT_METHODS,
  'm-url-field': INPUT_METHODS,
  'm-password-field': INPUT_METHODS,
  'm-search-field': INPUT_METHODS,
  'm-money-field': INPUT_METHODS,
  'm-color-field': INPUT_METHODS,
  'm-date-field': INPUT_METHODS,
  'm-time-field': INPUT_METHODS,
  'm-number-field': [
    ...INPUT_METHODS,
    [
      'stepBy',
      [{ name: 'direction', type: { text: 'number' } }],
      'Steps the value by step up (1) or down (-1), kept within min and max, as the step buttons do. Fires input and change.',
    ],
  ],
  'm-select': [
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the select.',
    ],
    ['blur', [], 'Removes focus.'],
    SUGGEST,
  ],
  'm-select-trigger': [
    [
      'commit',
      [
        { name: 'value', type: { text: 'unknown' } },
        { name: 'displayValue', optional: true, type: { text: 'string' } },
      ],
      'Sets the value the user confirmed (and its text), then fires input and change.',
    ],
    [
      'suggest',
      [
        { name: 'value', type: { text: 'unknown' } },
        { name: 'displayValue', optional: true, type: { text: 'string' } },
      ],
      'Shows value (and its text) as a suggestion: remembers the current value and text, sets the new ones and sets suggested. Dismissing puts the remembered ones back. Fires no input or change.',
    ],
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the trigger.',
    ],
    ['blur', [], 'Removes focus.'],
  ],
  'm-checkbox': [
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the checkbox.',
    ],
    ['blur', [], 'Removes focus.'],
  ],
  'm-clickable-chip': [
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the chip.',
    ],
    ['blur', [], 'Removes focus.'],
  ],
  'm-choice': [
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the choice.',
    ],
    ['blur', [], 'Removes focus.'],
    [
      'group',
      [],
      'The choices grouped with this one, itself included, in document order.',
      'MChoice[]',
    ],
  ],
  'm-collapsible': [
    ['show', [], 'Opens the content and closes the others with the same name.'],
    ['hide', [], 'Closes the content.'],
    [
      'toggle',
      [{ name: 'force', optional: true, type: { text: 'boolean' } }],
      'Opens or closes the content; with force, sets it. Fires toggle when the state changes.',
    ],
  ],
  'm-tabs': [
    [
      'select',
      [{ name: 'value', type: { text: 'string' } }],
      'Selects the tab with this value, as setting value does. It does not fire change.',
    ],
  ],
  'm-sortable-list': [
    [
      'move',
      [
        { name: 'item', type: { text: 'MSortableItem' } },
        { name: 'index', type: { text: 'number' } },
      ],
      'Moves an item to an index, kept between the locked items around it, and returns where it landed. It does not fire change.',
      'number',
    ],
  ],
  'm-banner': [
    ['dismiss', [], 'Closes the banner, as the close button does. Fires dismiss and afterhide.'],
  ],
  'm-card': [
    ['dismiss', [], 'Closes the card, as the close button does. Fires dismiss and afterhide.'],
  ],
  'm-popover': [
    ['showOverlay', [], 'Opens it.'],
    ['hideOverlay', [], 'Closes it.'],
    ['toggleOverlay', [], 'Opens or closes it.'],
    ['reposition', [], 'Positions it again, after its anchor moves.'],
  ],
  'm-choice-list': [
    [
      'move',
      [{ name: 'delta', type: { text: 'number' } }],
      'List variant: moves the active row by delta, wrapping and skipping disabled rows. Returns its s-choice.',
      'Element | null',
    ],
    [
      'pick',
      [],
      'List variant: picks the active row, as Enter does. Returns whether one was picked.',
      'boolean',
    ],
    ['clearActive', [], 'List variant: leaves no row active.'],
  ],
};

function propType(def) {
  if (typeof def === 'string') return def;
  return def?.type ?? 'string';
}

function propDefault(def) {
  if (typeof def === 'string') return undefined;
  return def?.default;
}

function toCamel(s) {
  return s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function eventPropName(type) {
  return `on${type}`;
}

async function loadClass(rel) {
  const abs = resolve(root, 'dist/esm', rel);
  if (!existsSync(abs)) {
    throw new Error(`[generate-types] missing ${abs} — run build:lib first`);
  }
  const mod = await import(pathToFileURL(abs).href);
  return mod;
}

function inheritedEvents(ctor) {
  const names = new Set();
  for (let C = ctor; C?.name && C.name !== 'Function'; C = Object.getPrototypeOf(C)) {
    for (const e of C.events ?? []) names.add(e);
  }
  return [...names];
}

function buildDeclaration(entry, ctor) {
  const props = { ...(ctor.props ?? {}) };
  const colorProps = ctor.colorProps ?? {};
  const events = inheritedEvents(ctor);

  const attributes = [
    ...Object.entries(props).map(([name, def]) => ({
      name,
      type: { text: propType(def) },
      default: propDefault(def) !== undefined ? String(propDefault(def)) : undefined,
      fieldName: toCamel(name),
    })),
    ...Object.keys(colorProps).map((name) => ({
      name,
      type: { text: 'string' },
      fieldName: toCamel(name),
      description: `Sets host CSS custom property ${colorProps[name]}.`,
    })),
  ].map((a) => {
    // Color props keep their "Sets host CSS custom property" text: the docs site recognizes them by it.
    const site = /^Sets host CSS custom property/.test(a.description || '')
      ? {}
      : siteAttrDoc(entry.tag, a.name);
    if (site.description) a.description = site.description;
    if (site.values)
      a.description = [a.description, `Accepts: ${site.values}.`].filter(Boolean).join(' ');
    if (a.default === undefined && site.default !== undefined) a.default = String(site.default);
    const doc = ATTR_DOCS[a.name];
    if (doc) {
      if (a.default === undefined && doc.default !== undefined) a.default = doc.default;
      a.description ??= doc.description;
    }
    if (a.default === undefined) delete a.default;
    if (entry.tag === 'm-color-field' && a.name === 'eyedropper') {
      a.default = 'false';
      a.description =
        'Adds an eyedropper button that picks a color from the screen. It shows only where the browser supports the EyeDropper API (Chrome and Edge on desktop).';
    }
    return a;
  });

  const members = [
    ...attributes.map((a) => ({
      kind: 'field',
      name: a.fieldName,
      type: a.type,
      attribute: a.name,
      description: a.description,
    })),
    ...events.map((type) => ({
      kind: 'field',
      name: eventPropName(type),
      type: { text: `((event: Event) => void) | null` },
      description: `Handler property for the \`${type}\` event.`,
    })),
    ...(METHOD_DOCS[entry.tag] ?? []).map(([name, parameters, description, ret]) => ({
      kind: 'method',
      name,
      ...(parameters.length ? { parameters } : {}),
      ...(ret ? { return: { type: { text: ret } } } : {}),
      description,
    })),
  ];

  return {
    kind: 'class',
    description: entry.summary,
    name: entry.className,
    tagName: entry.tag,
    customElement: true,
    attributes,
    members,
    events: [...new Set([...events, ...(EXTRA_EVENTS[entry.tag] ?? [])])].map((type) => ({
      name: type,
      type: { text: (EVENT_DOCS[`${entry.tag}:${type}`] ?? EVENT_DOCS[type])?.type ?? 'Event' },
      ...((EVENT_DOCS[`${entry.tag}:${type}`] ?? EVENT_DOCS[type])
        ? { description: (EVENT_DOCS[`${entry.tag}:${type}`] ?? EVENT_DOCS[type]).description }
        : {}),
    })),
    slots: entry.slots ?? [],
    superclass: {
      name: 'MolarisElement',
      module: 'src/internal/element.ts',
    },
  };
}

function cemFromDeclarations(modules) {
  return {
    schemaVersion: '2.1.0',
    readme: '',
    modules,
  };
}

function jsxFromCem(cem) {
  const lines = [
    '/**',
    ' * JSX IntrinsicElements for Molaris custom elements.',
    ' * Generated by scripts/generate-types.mjs — do not edit by hand.',
    ' *',
    ' * Plain-JS React apps: add `"types": ["@matitmui/molaris/jsx"]` to jsconfig',
    ' * or `/// <reference types="@matitmui/molaris/jsx" />` / `// @ts-check`.',
    ' */',
    '',
    'export {};',
    '',
    'type MolarisBooleanish = boolean | `${boolean}` | "";',
    '',
    'type MolarisDOMAttributes = {',
    '  children?: unknown;',
    '  className?: string;',
    '  class?: string;',
    '  style?: unknown;',
    '  slot?: string;',
    '  ref?: unknown;',
    '  key?: string | number | null;',
    '};',
    '',
  ];

  const decls = [];
  for (const mod of cem.modules) {
    for (const d of mod.declarations ?? []) {
      if (d.tagName) decls.push(d);
    }
  }

  for (const d of decls) {
    const propsName = `${d.name}JSXProps`;
    const attrs = (d.attributes ?? [])
      .map((a) => {
        const t =
          a.type?.text === 'boolean'
            ? 'MolarisBooleanish'
            : a.type?.text === 'number'
              ? 'number | string'
              : 'string';
        return `  "${a.name}"?: ${t};`;
      })
      .join('\n');
    const camel = (d.attributes ?? [])
      .map((a) => {
        const t =
          a.type?.text === 'boolean' ? 'boolean' : a.type?.text === 'number' ? 'number' : 'string';
        return `  ${a.fieldName}?: ${t};`;
      })
      .join('\n');
    const events = (d.events ?? [])
      .map((e) => `  on${e.name}?: (event: Event) => void;`)
      .join('\n');

    lines.push(`export type ${propsName} = MolarisDOMAttributes & {`);
    if (attrs) lines.push(attrs);
    if (camel) lines.push(camel);
    if (events) lines.push(events);
    lines.push('};', '');
  }

  lines.push('declare module "react" {', '  namespace JSX {', '    interface IntrinsicElements {');
  for (const d of decls) {
    lines.push(`      "${d.tagName}": import("@matitmui/molaris/jsx").${d.name}JSXProps;`);
  }
  lines.push('    }', '  }', '}', '');

  lines.push('declare namespace JSX {', '  interface IntrinsicElements {');
  for (const d of decls) {
    lines.push(`    "${d.tagName}": import("@matitmui/molaris/jsx").${d.name}JSXProps;`);
  }
  lines.push('  }', '}', '');

  return `${lines.join('\n')}\n`;
}

function mdForDeclaration(d, behavior = []) {
  const rows = (d.attributes ?? [])
    .map(
      (a) =>
        `| \`${a.name}\` | \`${a.fieldName}\` | \`${a.type?.text ?? 'string'}\` | ${a.default !== undefined ? `\`${a.default}\`` : '—'} | ${(a.description ?? '').replace(/\|/g, '\\|')} |`,
    )
    .join('\n');
  const events =
    (d.events ?? [])
      .map((e) => `- \`${e.name}\`${e.description ? `: ${e.description}` : ''}`)
      .join('\n') || '_None_';
  const methods =
    (d.members ?? [])
      .filter((m) => m.kind === 'method')
      .map((m) => {
        const params = (m.parameters ?? [])
          .map((p) => `${p.name}${p.optional ? '?' : ''}`)
          .join(', ');
        return `- \`${m.name}(${params})\`: ${m.description}`;
      })
      .join('\n') || '_None_';
  const slots =
    (d.slots ?? []).map((s) => `- \`${s.name || '(default)'}\`: ${s.description}`).join('\n') ||
    '_None_';
  const behaviorSection = behavior.length
    ? `\n## Behavior\n\n${behavior.map((line) => `- ${line}`).join('\n')}\n`
    : '';

  return `# \`<${d.tagName}>\`

${d.description}

**Class:** \`${d.name}\`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
${rows || '| — | — | — | — | — |'}

## Events

${events}

## Methods

${methods}

## Slots

${slots}
${behaviorSection}`;
}

async function maybeRunAnalyzer() {
  // Keep the official analyzer in the toolchain. Authoritative CEM still comes from
  // runtime static props below (our classes declare props via static fields, not Lit).
  try {
    const { execFileSync } = await import('node:child_process');
    const bin = resolve(root, 'node_modules/.bin/cem');
    execFileSync(
      bin,
      ['analyze', '--globs', 'src/components/**/*.ts', '--outdir', 'dist/cem-analyzer'],
      { cwd: root, stdio: 'pipe' },
    );
  } catch {
    // Optional; static-props CEM is the published custom-elements.json.
  }
}

async function main() {
  await maybeRunAnalyzer();

  const modules = [];
  for (const entry of ELEMENTS) {
    const mod = await loadClass(entry.path);
    const ctor = mod[entry.className];
    if (!ctor) throw new Error(`[generate-types] ${entry.className} missing from ${entry.path}`);
    modules.push({
      kind: 'javascript-module',
      path: `src/${entry.path.replace(/\.js$/, '.ts')}`,
      declarations: [buildDeclaration(entry, ctor)],
      exports: [
        {
          kind: 'js',
          name: entry.className,
          declaration: {
            name: entry.className,
            module: `src/${entry.path.replace(/\.js$/, '.ts')}`,
          },
        },
      ],
    });
  }

  const cem = cemFromDeclarations(modules);
  const cemPath = resolve(root, 'custom-elements.json');
  writeFileSync(cemPath, `${JSON.stringify(cem, null, 2)}\n`);
  writeFileSync(resolve(root, 'dist/custom-elements.json'), `${JSON.stringify(cem, null, 2)}\n`);

  const jsx = jsxFromCem(cem);
  writeFileSync(resolve(root, 'jsx.d.ts'), jsx);
  writeFileSync(resolve(root, 'dist/jsx.d.ts'), jsx);

  const docsDir = resolve(root, 'docs/components');
  mkdirSync(docsDir, { recursive: true });
  const indexLines = ['# Component API', '', 'Generated from `custom-elements.json`.', ''];
  const behaviorByTag = Object.fromEntries(
    ELEMENTS.filter((e) => e.behavior?.length).map((e) => [e.tag, e.behavior]),
  );
  for (const mod of modules) {
    const d = mod.declarations[0];
    const file = `${d.tagName}.md`;
    writeFileSync(resolve(docsDir, file), mdForDeclaration(d, behaviorByTag[d.tagName] ?? []));
    indexLines.push(`- [\`<${d.tagName}>\`](./${file}) — ${d.description}`);
  }
  writeFileSync(resolve(docsDir, 'README.md'), `${indexLines.join('\n')}\n`);

  console.log(
    `[generate-types] ${ELEMENTS.length} elements → custom-elements.json, jsx.d.ts, docs/components/`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

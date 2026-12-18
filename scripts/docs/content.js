// Content for the Molaris docs site. VERSION and CDN install URL are set in build-docs-site.mjs.
export const REPO = 'https://github.com/thangndgit/molaris';
export const POLARIS = 'https://cdn.shopify.com/shopifycloud/polaris-2.js';
// The GitHub Pages docs site: where llms.txt, the Markdown pages and AGENTS.md live (scripts/build-llms.mjs).
export const SITE = 'https://thangndgit.github.io/molaris/';
// A free MCP server over this repo's docs, run by GitMCP (gitmcp.io), not by Molaris.
export const MCP_URL = 'https://gitmcp.io/thangndgit/molaris';

export const ABOUT = {
  banner: 'Prominent messages about a task or the page. Molaris adds the magic tone for AI work.',
  badge: 'Short status labels. Molaris adds the magic tone and a locked loading state.',
  progress: 'Progress of a long task. Molaris adds a visible label, the value and sizes.',
  select:
    'Pick one option from a list. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  'select-trigger':
    "Looks like a select, opens what you build: a modal, a popover or a picker. For choices a native list can't show, such as swatches, layouts or filters. Molaris only.",
  'text-field':
    'Single-line text input. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  'text-area':
    'Multi-line text input. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  'number-field':
    'Numeric input with steppers. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  'money-field':
    'Amount input in a currency. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  'email-field':
    'Email input. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  'url-field':
    'URL input. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  'password-field':
    'Password input. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  'color-field':
    'Hex color input with a picker. Molaris adds tones, an indicator, loading, suggestions to accept or dismiss and an optional eyedropper.',
  'date-field':
    'Date input with a calendar. Molaris adds tones, an indicator, loading and suggestions to accept or dismiss.',
  checkbox: 'A single on/off choice. Molaris adds tones and loading.',
  choice:
    'A radio that works on its own, for forms you lay out by hand. Choices with the same name group wherever they sit. Molaris only.',
  text: 'Inline text with Polaris type, tone and size. Molaris adds line-clamp.',
  link: 'A link, or a button that controls an overlay. Molaris adds line-clamp.',
  collapsible:
    'A heading row that shows and hides what is under it, for FAQs and long settings. An end slot holds a badge, a summary or a link beside the heading, and wraps under it when it does not fit. One open at a time by name. Molaris only.',
  'sortable-list':
    'A list the user reorders by dragging a handle, with a mouse or a finger, or with the arrow keys. Locked items keep their place. Molaris only.',
  'sortable-item':
    'One row of m-sortable-list: a drag handle, the label and an end slot for an icon or icon button. Molaris only.',
  tabs: 'A row of tabs that switches between views or sections, in four looks: pill, segmented, outline and underline. Panels are optional, and tabs that do not fit go into a More menu.',
  tab: 'One tab of m-tabs: its label, with a start slot for an icon and an end slot for a badge.',
  'tab-panel':
    'The content of one tab, shown while that tab is selected and hidden, not removed, otherwise.',
  card: 'A card with the look of s-section and the API of the old Polaris Card: heading, header actions, footer buttons, a subdued background, a close button, and a media slot for the old MediaCard and CalloutCard layouts. Molaris only.',
  'search-field':
    'Search input. Molaris adds the admin Index filters: chips, a pending key and a suggestion list.',
  'choice-list':
    'Single or multiple choice. Molaris adds the admin filter-list variant with keyboard support.',
  'clickable-chip': 'Compact, removable token. Molaris adds tones, remove on hover and loading.',
  'clickable-chip-group':
    'Joined chips that read as one token, such as "Tag is | VIP". Molaris only.',
  popover:
    'Floating content anchored to an activator. Molaris adds placement, an anchor separate from the activator and opening on hover.',
  'button-select':
    'Pick one of a few options: segmented buttons while they fit, a select when they do not. Options can be icons. Molaris only.',
  'range-field':
    "A slider with a number input, in the look of the admin's sliders: tones, the value above the thumb while dragging, marks, and a range with two thumbs. Molaris only.",
  'time-field':
    'A time input with a picker in the look of the date picker: a grid of times, a page per half day. Type it any way, such as 930 or 9pm; the value is HH:mm. Molaris only.',
  field:
    'The box of a text field around any control, with face, foot and toolbar slots, to build inputs Polaris does not have. Molaris only.',
  toolbar:
    'A row of toolbar buttons and groups with one tab stop and arrow-key navigation, such as the formatting bar of an editor. Molaris only.',
  'toolbar-group':
    'A labelled run of toolbar buttons, set apart from the next group in m-toolbar. Molaris only.',
  'toolbar-button':
    'A compact icon or text button for toolbars: toggle buttons for bold or italic, and buttons that open a menu. Molaris only.',
  'tone-context':
    'A layout-free wrapper that gives every Molaris field inside it the same tone. Molaris only.',
};

// Each group is its own Components page (C.href.group(slug)); the overview links to all of them.
export const GROUPS = [
  [
    'Text inputs',
    [
      'text-field',
      'text-area',
      'url-field',
      'email-field',
      'money-field',
      'number-field',
      'password-field',
      'range-field',
      'field',
      'tone-context',
    ],
  ],
  [
    'Choices and pickers',
    [
      'select',
      'select-trigger',
      'button-select',
      'checkbox',
      'date-field',
      'time-field',
      'color-field',
    ],
  ],
  [
    'Search and filters',
    ['choice-list', 'choice', 'clickable-chip', 'clickable-chip-group', 'search-field'],
  ],
  ['Feedback and overlays', ['badge', 'banner', 'popover', 'progress']],
  [
    'Typography and layout',
    [
      'text',
      'link',
      'card',
      'tabs',
      'tab',
      'tab-panel',
      'sortable-list',
      'sortable-item',
      'collapsible',
      'toolbar',
      'toolbar-group',
      'toolbar-button',
    ],
  ],
];

/** Patterns: UI built from Polaris s-* and Molaris m-* elements. Each has a live demo and copyable code. */
export const PATTERNS = [
  {
    id: 'accordion',
    name: 'Accordion',
    about:
      'Questions that expand to show their answer, as on an FAQ page. One open at a time, or several.',
    uses: [
      'm-card',
      'm-collapsible',
      's-divider',
      's-paragraph',
      's-unordered-list',
      's-stack',
      's-switch',
    ],
  },
  {
    id: 'index-table',
    name: 'Index table',
    about:
      'A resource list with views, search and filters, sorting, column settings, bulk actions and paging. Becomes a list on phones.',
    uses: [
      'm-card',
      's-table',
      's-button',
      's-button-group',
      'm-search-field',
      'm-popover',
      'm-choice-list',
      'm-clickable-chip-group',
      'm-sortable-list',
      'm-choice',
      'm-checkbox',
      'm-badge',
      'm-link',
      'm-text',
      's-clickable',
      's-menu',
      's-query-container',
      's-grid',
      's-stack',
      's-box',
      's-modal',
    ],
  },
  {
    id: 'setup-guide',
    name: 'Setup guide',
    about:
      'A card that walks merchants through setup: pick a path, then finish its steps. Progress counts what is done, and the next step opens by itself.',
    uses: [
      'm-card',
      'm-choice',
      'm-progress',
      'm-text',
      's-box',
      's-grid',
      's-image',
      's-clickable',
      's-button',
      's-menu',
      's-query-container',
      's-heading',
    ],
  },
  {
    id: 'autocomplete',
    name: 'Autocomplete',
    about:
      'A search field that suggests options as you type. Pick one, or pick many and show them as chips.',
    uses: [
      'm-search-field',
      'm-popover',
      'm-choice-list',
      'm-choice',
      'm-clickable-chip',
      'm-text',
      's-stack',
      's-box',
    ],
  },
  {
    id: 'date-range-picker',
    name: 'Date range picker',
    about:
      'A button that opens presets, start and end fields, times and a two-month calendar. Apply is on whenever the range is valid.',
    uses: [
      's-button',
      'm-popover',
      'm-choice-list',
      'm-choice',
      'm-text-field',
      's-press-button',
      's-date-picker',
      'm-select',
      'm-time-field',
      's-grid',
      's-stack',
      's-box',
    ],
  },
  {
    id: 'ai-suggestion-form',
    name: 'AI suggestion form',
    about:
      'A banner offers to fill the form. The fields load, fill with suggestions, and each one can be accepted or rejected.',
    uses: [
      'm-card',
      'm-banner',
      'm-progress',
      's-button',
      'm-text-field',
      'm-text-area',
      'm-money-field',
      'm-number-field',
      's-stack',
      's-grid',
    ],
  },
  {
    id: 'rich-text-editor',
    name: 'Rich text editor',
    about:
      "A formatted text field, such as a product description, with a toolbar laid out like the admin's: text format, style and color, alignment, links and lists, and an HTML view. It keeps to one row and moves what doesn't fit into a More menu. Runs on Tiptap.",
    uses: [
      'm-field',
      'm-toolbar',
      'm-toolbar-group',
      'm-toolbar-button',
      'm-popover',
      'm-choice-list',
      'm-choice',
      'm-text-field',
      's-button',
      's-box',
      's-stack',
    ],
  },
  {
    id: 'code-editor',
    name: 'Code editor',
    about:
      'A code field for custom CSS, scripts or JSON: light and dark themes, full screen, find and replace, formatting, a minimap and shortcuts. Runs on CodeMirror, with Prettier for formatting.',
    uses: [
      'm-field',
      'm-toolbar',
      'm-toolbar-group',
      'm-toolbar-button',
      'm-popover',
      'm-choice-list',
      'm-choice',
      's-box',
      's-stack',
      's-text',
    ],
  },
];

export const EXAMPLES = {
  'button-select':
    '<m-button-select label="Alignment" name="align" value="center" inline-size="fill">\n  <s-option value="left">Left</s-option>\n  <s-option value="center">Center</s-option>\n  <s-option value="right">Right</s-option>\n</m-button-select>\n<m-button-select label="Text align" name="text-align" value="left" inline-size="fill">\n  <s-option value="left" icon="text-align-left">Align left</s-option>\n  <s-option value="center" icon="text-align-center">Align center</s-option>\n  <s-option value="right" icon="text-align-right">Align right</s-option>\n</m-button-select>\n<m-button-select label="Unit" name="unit" value="kg" inline-size="fill" error="Pick the unit your carrier uses.">\n  <s-option value="kg">Kilograms</s-option>\n  <s-option value="lb">Pounds</s-option>\n</m-button-select>\n<!-- Adapts to its space: buttons while they fit, a select when they don\'t. The box below grows and shrinks on a loop to show it (hover to pause). -->\n<style>\n  .adapt-demo { box-sizing: border-box; inline-size: 100%; padding: 8px; border: 1px dashed #b5b5b5; border-radius: 12px; animation: adapt-demo 9s ease-in-out infinite; }\n  .adapt-demo:hover, .adapt-demo:focus-within { animation-play-state: paused; }\n  @keyframes adapt-demo { 0%, 22% { inline-size: 100%; } 42%, 64% { inline-size: 16rem; } 84%, 100% { inline-size: 100%; } }\n  @media (prefers-reduced-motion: reduce) { .adapt-demo { animation: none; resize: horizontal; overflow: hidden; } }\n</style>\n<div class="adapt-demo">\n  <m-button-select label="Size (adapts to its space)" name="size" value="medium" inline-size="fill" details="Buttons while the options fit, a select when they don\'t">\n    <s-option value="small">Small</s-option>\n    <s-option value="medium">Medium</s-option>\n    <s-option value="large">Large</s-option>\n    <s-option value="x-large">Extra large</s-option>\n  </m-button-select>\n</div>',
  'range-field':
    '<m-range-field label="Corner radius" name="radius" value="12" max="40" suffix="px" output></m-range-field>\n<m-range-field label="Overlay opacity" name="opacity" value="60" step="5" suffix="%" tone="magic" output></m-range-field>\n<m-range-field label="Columns" name="columns" value="3" min="1" max="6" marks="1,2,3,4,5,6" number-input="hidden"></m-range-field>\n<m-range-field label="Price" name="price" dual value="20,80" max="200" prefix="$" output></m-range-field>\n<m-range-field label="Gap" name="gap" value="8" max="32" step="4" marks="steps" suffix="px"\n  error="Too small a gap for this layout"></m-range-field>',
  'time-field':
    '<m-time-field label="Opens at" value="09:00"></m-time-field>\n<m-time-field label="Closes at" value="18:00" tone="magic" indicator></m-time-field>\n<m-time-field label="Pickup from" tone="magic" loading></m-time-field>\n<m-time-field label="Pickup until" value="17:30" tone="magic" suggested></m-time-field>\n<m-time-field label="Order cutoff" min="08:00" max="20:00" step="15" error="Pick a time"></m-time-field>',
  field:
    '<!-- Border: color, width and line style in one field. The swatch draws the border as it is set; click it for the color. -->\n<m-field label="Border" name="border" value="1px solid #303030" details="border: 1px solid #303030" data-demo-border>\n  <button slot="face" type="button" class="field-swatch is-border" data-color="#303030" data-color-for="border-color" aria-label="Border color: #303030"></button>\n  <input value="1" inputmode="decimal" aria-label="Border width" data-border-width />\n  <span slot="foot">px</span>\n  <m-select-trigger slot="foot" label="Style" value="solid" display-value="Solid" command-for="border-line" popup="listbox"></m-select-trigger>\n</m-field>\n<m-popover id="border-color" placement="bottom-start">\n  <s-box padding="base">\n    <s-stack gap="base">\n      <s-color-picker value="#303030"></s-color-picker>\n      <div class="field-presets" role="group" aria-label="Border colors">\n      <button type="button" class="field-preset" style="--swatch-color: #303030" data-color="#303030" aria-label="#303030"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #616161" data-color="#616161" aria-label="#616161"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #8a8a8a" data-color="#8a8a8a" aria-label="#8a8a8a"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #e51c00" data-color="#e51c00" aria-label="#e51c00"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #e8a200" data-color="#e8a200" aria-label="#e8a200"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #29845a" data-color="#29845a" aria-label="#29845a"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #005bd3" data-color="#005bd3" aria-label="#005bd3"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #8051ff" data-color="#8051ff" aria-label="#8051ff"></button>\n      </div>\n    </s-stack>\n  </s-box>\n</m-popover>\n<m-popover id="border-line" placement="bottom-end" data-demo-select>\n  <s-box padding="small-200">\n    <m-choice-list variant="list" name="border-line" label="Style" label-accessibility-visibility="exclusive">\n      <m-choice value="solid" selected><span class="field-line" style="border-block-start-style: solid"></span>Solid</m-choice>\n      <m-choice value="dashed"><span class="field-line" style="border-block-start-style: dashed"></span>Dashed</m-choice>\n      <m-choice value="dotted"><span class="field-line" style="border-block-start-style: dotted"></span>Dotted</m-choice>\n      <m-choice value="double"><span class="field-line" style="border-block-start-style: double"></span>Double</m-choice>\n      <m-choice value="none"><span class="field-line" style="border-block-start-style: none"></span>None</m-choice>\n    </m-choice-list>\n  </s-box>\n</m-popover>\n\n<!-- Text style: color, bold, italic, underline, strikethrough and letter case in one field. The text in it takes the style (its wrapper keeps the field from resetting the font and color). -->\n<m-field label="Heading style" name="heading-style" data-demo-text-style>\n  <button slot="face" type="button" class="field-swatch is-text" data-color="#303030" data-color-for="text-color" aria-label="Text color: #303030">A</button>\n  <span class="field-sample"><input value="Linen camp shirt" aria-label="Sample text" /></span>\n  <m-toolbar slot="foot" accessibility-label="Text style">\n    <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle pressed data-style="bold"></m-toolbar-button>\n    <m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle data-style="italic"></m-toolbar-button>\n    <m-toolbar-button icon="text-underline" accessibility-label="Underline" toggle data-style="underline"></m-toolbar-button>\n    <m-toolbar-button accessibility-label="Strikethrough" toggle data-style="strike"><s>S</s></m-toolbar-button>\n  </m-toolbar>\n  <m-select-trigger slot="foot" label="Letter case" value="none" display-value="Aa" command-for="text-case" popup="listbox"></m-select-trigger>\n</m-field>\n<m-popover id="text-color" placement="bottom-start">\n  <s-box padding="base">\n    <s-stack gap="base">\n      <s-color-picker value="#303030"></s-color-picker>\n      <div class="field-presets" role="group" aria-label="Text colors">\n      <button type="button" class="field-preset" style="--swatch-color: #303030" data-color="#303030" aria-label="#303030"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #616161" data-color="#616161" aria-label="#616161"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #8a8a8a" data-color="#8a8a8a" aria-label="#8a8a8a"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #e51c00" data-color="#e51c00" aria-label="#e51c00"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #e8a200" data-color="#e8a200" aria-label="#e8a200"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #29845a" data-color="#29845a" aria-label="#29845a"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #005bd3" data-color="#005bd3" aria-label="#005bd3"></button>\n      <button type="button" class="field-preset" style="--swatch-color: #8051ff" data-color="#8051ff" aria-label="#8051ff"></button>\n      </div>\n    </s-stack>\n  </s-box>\n</m-popover>\n<m-popover id="text-case" placement="bottom-end">\n  <s-box padding="small-200">\n    <m-choice-list variant="list" name="text-case" label="Letter case" label-accessibility-visibility="exclusive">\n      <m-choice value="none" data-short="Aa" selected>As typed</m-choice>\n      <m-choice value="uppercase" data-short="AA">UPPERCASE</m-choice>\n      <m-choice value="lowercase" data-short="aa">lowercase</m-choice>\n      <m-choice value="capitalize" data-short="Ab">Title Case</m-choice>\n    </m-choice-list>\n  </s-box>\n</m-popover>\n\n<!-- Buttons in the foot. -->\n<m-field label="Discount code">\n  <input value="SPRING-24" />\n  <s-button slot="foot" variant="tertiary" icon="duplicate" accessibilityLabel="Copy code" data-demo-copy></s-button>\n  <s-button slot="foot" variant="tertiary" icon="refresh" accessibilityLabel="Generate a new code" data-demo-generate></s-button>\n</m-field>\n\n<!-- A toolbar slot over an editor. -->\n<m-field label="Notes" padding="none">\n  <m-toolbar slot="toolbar" accessibility-label="Formatting" data-demo-format>\n    <m-toolbar-group accessibility-label="Text style">\n      <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle data-command="bold"></m-toolbar-button>\n      <m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle data-command="italic"></m-toolbar-button>\n      <m-toolbar-button icon="text-underline" accessibility-label="Underline" toggle data-command="underline"></m-toolbar-button>\n    </m-toolbar-group>\n    <m-toolbar-group accessibility-label="Lists">\n      <m-toolbar-button icon="list-bulleted" accessibility-label="Bulleted list" toggle data-command="insertUnorderedList"></m-toolbar-button>\n      <m-toolbar-button icon="list-numbered" accessibility-label="Numbered list" toggle data-command="insertOrderedList"></m-toolbar-button>\n    </m-toolbar-group>\n  </m-toolbar>\n  <div contenteditable="true" style="min-block-size: 5rem; padding: 6px 12px">Ships in a recycled mailer.</div>\n</m-field>\n\n<!-- An error that clears once there is text. -->\n<m-field label="Order note" error="Write a note for the courier" data-demo-required>\n  <input placeholder="Leave at the door" />\n</m-field>',
  toolbar:
    '<m-toolbar accessibility-label="Formatting" data-demo-format="toolbar-text">\n  <m-toolbar-group accessibility-label="Text style">\n    <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle data-command="bold"></m-toolbar-button>\n    <m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle data-command="italic"></m-toolbar-button>\n    <m-toolbar-button accessibility-label="Strikethrough" toggle data-command="strikeThrough"><s>S</s></m-toolbar-button>\n    <m-toolbar-button accessibility-label="Superscript" toggle data-command="superscript">x²</m-toolbar-button>\n  </m-toolbar-group>\n  <m-toolbar-group accessibility-label="Lists">\n    <m-toolbar-button icon="list-bulleted" accessibility-label="Bulleted list" toggle data-command="insertUnorderedList"></m-toolbar-button>\n    <m-toolbar-button icon="list-numbered" accessibility-label="Numbered list" toggle data-command="insertOrderedList"></m-toolbar-button>\n  </m-toolbar-group>\n  <m-toolbar-button slot="end" icon="undo" accessibility-label="Undo" data-command="undo"></m-toolbar-button>\n  <m-toolbar-button slot="end" icon="redo" accessibility-label="Redo" data-command="redo"></m-toolbar-button>\n</m-toolbar>\n<div id="toolbar-text" class="demo-editable" contenteditable="true">Select some text, then format it. Bold, italic and the rest follow the caret.</div>',
  'toolbar-group':
    '<m-toolbar accessibility-label="Alignment" data-demo-format="align-text">\n  <m-toolbar-group accessibility-label="Align">\n    <m-toolbar-button icon="text-align-left" accessibility-label="Align left" toggle pressed data-command="justifyLeft"></m-toolbar-button>\n    <m-toolbar-button icon="text-align-center" accessibility-label="Align center" toggle data-command="justifyCenter"></m-toolbar-button>\n    <m-toolbar-button icon="text-align-right" accessibility-label="Align right" toggle data-command="justifyRight"></m-toolbar-button>\n  </m-toolbar-group>\n</m-toolbar>\n<div id="align-text" class="demo-editable" contenteditable="true">Click in this line, then align it.</div>',
  'toolbar-button':
    '<m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle pressed></m-toolbar-button>\n<m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle></m-toolbar-button>\n<m-toolbar-button accessibility-label="Heading">H1</m-toolbar-button>\n<m-toolbar-button icon="list-bulleted" accessibility-label="Lists" disclosure command-for="list-menu"></m-toolbar-button>\n<m-toolbar-button icon="image" accessibility-label="Image" disabled></m-toolbar-button>\n<m-popover id="list-menu" placement="bottom-start">\n  <s-box padding="small-200">\n    <m-choice-list variant="list" name="list-type" label="List" label-accessibility-visibility="exclusive" data-demo-close>\n      <m-choice value="bulleted" selected>Bulleted list</m-choice>\n      <m-choice value="numbered">Numbered list</m-choice>\n      <m-choice value="checklist">Checklist</m-choice>\n    </m-choice-list>\n  </s-box>\n</m-popover>',
  choice:
    '<m-choice name="rate" value="standard">Standard shipping</m-choice>\n<m-choice name="rate" value="express" tone="magic" checked>Express shipping</m-choice>\n<m-choice name="rate" value="pickup" tone="magic" loading>Local pickup</m-choice>\n<m-choice name="refund" value="original" error="Choose how to refund">Refund to the original payment</m-choice>',
  'text-field':
    '<m-text-field label="Handle" value="linen-overshirt"></m-text-field>\n<m-text-field label="Product title" value="Linen overshirt" tone="magic" indicator></m-text-field>\n<m-text-field label="SEO title" tone="magic" loading></m-text-field>\n<m-text-field label="Meta description" value="Linen overshirt, relaxed fit" tone="magic" suggested></m-text-field>\n<m-text-field label="Vendor" value="N" error="Vendor must be at least 2 characters"></m-text-field>',
  'text-area':
    '<m-text-area label="Notes" rows="3" value="Ships in a recycled mailer."></m-text-area>\n<m-text-area label="Description" rows="3"\n  value="Relaxed linen overshirt with a boxy fit and corozo buttons." tone="magic" indicator></m-text-area>\n<m-text-area label="Care instructions" rows="3" tone="magic" loading></m-text-area>\n<m-text-area label="Summary" rows="3" value="A breathable linen overshirt, cut loose to layer over a tee." tone="magic" suggested></m-text-area>\n<m-text-area label="Fit notes" rows="3" error="Add fit notes"></m-text-area>',
  select:
    '<m-select label="Size">\n  <s-option value="s">Small</s-option>\n  <s-option value="m" selected>Medium</s-option>\n  <s-option value="l">Large</s-option>\n</m-select>\n<m-select label="Color" tone="magic" indicator>\n  <s-option value="black">Black</s-option>\n  <s-option value="sand" selected>Sand</s-option>\n  <s-option value="olive">Olive</s-option>\n</m-select>\n<m-select label="Material" tone="magic" loading>\n  <s-option value="linen">Linen</s-option>\n  <s-option value="cotton">Cotton</s-option>\n</m-select>\n<m-select label="Fit" tone="magic" suggested>\n  <s-option value="slim">Slim</s-option>\n  <s-option value="relaxed" selected>Relaxed</s-option>\n</m-select>\n<m-select label="Season" error="Pick a season">\n  <s-option value="" selected>Select</s-option>\n  <s-option value="spring">Spring</s-option>\n  <s-option value="fall">Fall</s-option>\n</m-select>',
  'select-trigger':
    '<m-select-trigger id="brand-trigger" label="Brand color" value="purple" display-value="Purple" command-for="brand-modal">\n  <span slot="face" class="demo-swatch" style="--color: #8051FF"></span>\n</m-select-trigger>\n<s-modal id="brand-modal" heading="Brand color">\n  <s-stack gap="base" data-demo-palette="brand-trigger">\n    <s-stack gap="small-200">\n      <s-stack direction="inline" gap="small-200" alignItems="center">\n        <m-text type="strong">From your logo</m-text>\n        <m-badge tone="magic">Suggested by AI</m-badge>\n      </s-stack>\n      <s-grid gridTemplateColumns="repeat(auto-fill, minmax(140px, 1fr))" gap="small-200">\n        <s-clickable data-color="#8051FF" data-value="purple" data-name="Purple" accessibilityLabel="Purple, #8051FF" border="large-100 strong" borderRadius="large" padding="small-100 small" data-selected>\n          <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-200" alignItems="center">\n            <span class="demo-swatch is-large" style="--color: #8051FF"></span>\n            <s-stack gap="none"><m-text type="strong">Purple</m-text><m-text color="subdued">#8051FF</m-text></s-stack>\n          </s-grid>\n        </s-clickable>\n        <s-clickable data-color="#C9B48F" data-value="sand" data-name="Sand" accessibilityLabel="Sand, #C9B48F" border="base" borderRadius="large" padding="small-100 small">\n          <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-200" alignItems="center">\n            <span class="demo-swatch is-large" style="--color: #C9B48F"></span>\n            <s-stack gap="none"><m-text type="strong">Sand</m-text><m-text color="subdued">#C9B48F</m-text></s-stack>\n          </s-grid>\n        </s-clickable>\n      </s-grid>\n    </s-stack>\n    <s-stack gap="small-200">\n      <m-text type="strong">More colors</m-text>\n      <s-grid gridTemplateColumns="repeat(auto-fill, minmax(140px, 1fr))" gap="small-200">\n        <s-clickable data-color="#2C6ECB" data-value="ocean" data-name="Ocean" accessibilityLabel="Ocean, #2C6ECB" border="base" borderRadius="large" padding="small-100 small">\n          <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-200" alignItems="center">\n            <span class="demo-swatch is-large" style="--color: #2C6ECB"></span>\n            <s-stack gap="none"><m-text type="strong">Ocean</m-text><m-text color="subdued">#2C6ECB</m-text></s-stack>\n          </s-grid>\n        </s-clickable>\n        <s-clickable data-color="#29845A" data-value="forest" data-name="Forest" accessibilityLabel="Forest, #29845A" border="base" borderRadius="large" padding="small-100 small">\n          <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-200" alignItems="center">\n            <span class="demo-swatch is-large" style="--color: #29845A"></span>\n            <s-stack gap="none"><m-text type="strong">Forest</m-text><m-text color="subdued">#29845A</m-text></s-stack>\n          </s-grid>\n        </s-clickable>\n        <s-clickable data-color="#E8604C" data-value="coral" data-name="Coral" accessibilityLabel="Coral, #E8604C" border="base" borderRadius="large" padding="small-100 small">\n          <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-200" alignItems="center">\n            <span class="demo-swatch is-large" style="--color: #E8604C"></span>\n            <s-stack gap="none"><m-text type="strong">Coral</m-text><m-text color="subdued">#E8604C</m-text></s-stack>\n          </s-grid>\n        </s-clickable>\n        <s-clickable data-color="#303030" data-value="ink" data-name="Ink" accessibilityLabel="Ink, #303030" border="base" borderRadius="large" padding="small-100 small">\n          <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-200" alignItems="center">\n            <span class="demo-swatch is-large" style="--color: #303030"></span>\n            <s-stack gap="none"><m-text type="strong">Ink</m-text><m-text color="subdued">#303030</m-text></s-stack>\n          </s-grid>\n        </s-clickable>\n      </s-grid>\n    </s-stack>\n    <s-divider></s-divider>\n    <s-stack gap="small-200">\n      <m-text type="strong">Preview</m-text>\n      <s-box padding="base" borderRadius="large" background="subdued"><s-stack gap="base">\n        <s-stack direction="inline" gap="small-200" alignItems="center" justifyContent="space-between">\n          <m-text type="strong">Spring drop</m-text>\n          <m-badge tone="brand">Scheduled</m-badge>\n        </s-stack>\n        <m-progress tone="brand" value="5" max="8" label="Launch checklist" show-value></m-progress>\n      </s-stack></s-box>\n    </s-stack>\n  </s-stack>\n  <s-button slot="secondary-actions" commandfor="brand-modal" command="--hide">Cancel</s-button>\n  <s-button slot="primary-action" variant="primary" data-demo-commit commandfor="brand-modal" command="--hide">Use color</s-button>\n</s-modal>\n\n<m-select-trigger id="vendor-trigger" label="Vendor" value="northwind" display-value="Northwind" placeholder="Any vendor" popup="listbox" command-for="vendor-menu" tone="magic" indicator></m-select-trigger>\n<m-popover id="vendor-menu" inline-size="anchor" max-block-size="300px" data-autocomplete="vendor-trigger">\n  <s-box padding="small-200">\n    <m-search-field controls="vendor-menu" label="Search vendors" label-accessibility-visibility="exclusive" placeholder="Search vendors"></m-search-field>\n  </s-box>\n  <m-choice-list variant="list" name="vendor" label="Vendor" label-accessibility-visibility="exclusive">\n    <m-choice value="northwind" selected>Northwind</m-choice>\n    <m-choice value="fieldhouse">Fieldhouse</m-choice>\n    <m-choice value="harbor">Harbor &amp; Pine</m-choice>\n    <m-choice value="bluebird">Bluebird Co.</m-choice>\n    <m-choice value="lumen">Lumen Goods</m-choice>\n    <m-choice value="acme">Acme Outfitters</m-choice>\n    <m-choice value="oak">Oak &amp; Thread</m-choice>\n    <m-choice value="tidal">Tidal Supply</m-choice>\n  </m-choice-list>\n  <div data-empty hidden>\n    <s-box padding="base">\n      <m-text color="subdued">No vendors match</m-text>\n    </s-box>\n  </div>\n</m-popover>\n\n<m-select-trigger label="Collection" placeholder="Choose a collection" tone="magic" loading></m-select-trigger>\n<m-select-trigger label="Size" value="m" display-value="Medium" tone="magic" suggested></m-select-trigger>\n<m-select-trigger label="Category" placeholder="Choose a category" error="Choose a category"></m-select-trigger>',
  'number-field':
    '<m-number-field label="Quantity" value="12"></m-number-field>\n<m-number-field label="Weight (g)" value="320" tone="magic" indicator></m-number-field>\n<m-number-field label="Stock" tone="magic" loading></m-number-field>\n<m-number-field label="Weight (kg)" value="0.4" suffix="kg" step="0.1" tone="magic" suggested></m-number-field>\n<m-number-field label="Minimum order" value="-1" error="Enter 0 or more"></m-number-field>',
  'money-field':
    '<m-money-field currency-code="USD" label="Shipping fee" value="5.00"></m-money-field>\n<m-money-field currency-code="USD" label="Price" value="49.00" tone="magic" indicator></m-money-field>\n<m-money-field currency-code="USD" label="Compare-at price" tone="magic" loading></m-money-field>\n<m-money-field currency-code="USD" label="Cost per item" value="21.00" tone="magic" suggested></m-money-field>\n<m-money-field currency-code="USD" label="Gift card value" error="Enter an amount"></m-money-field>',
  'email-field':
    '<m-email-field label="Sender email" value="shop@example.com"></m-email-field>\n<m-email-field label="Support email" value="hello@example.com" tone="magic" indicator></m-email-field>\n<m-email-field label="Contact email" tone="magic" loading></m-email-field>\n<m-email-field label="Reply-to email" value="orders@example.com" tone="magic" suggested></m-email-field>\n<m-email-field label="Billing email" value="billing@" error="Enter a valid email"></m-email-field>',
  'url-field':
    '<m-url-field label="Website" value="https://example.com"></m-url-field>\n<m-url-field label="Size guide" value="https://example.com/size-guide" tone="magic" indicator></m-url-field>\n<m-url-field label="Product video" tone="magic" loading></m-url-field>\n<m-url-field label="Product page" value="https://example.com/linen-overshirt" tone="magic" suggested></m-url-field>\n<m-url-field label="Return policy" value="example" error="Enter a valid URL"></m-url-field>',
  'password-field':
    '<m-password-field label="Current password" value="spring-sale-26"></m-password-field>\n<m-password-field label="API secret" value="hunter2hunter2" tone="magic" indicator></m-password-field>\n<m-password-field label="Webhook secret" tone="magic" loading></m-password-field>\n<m-password-field label="Store password" value="linen-spring-26" tone="magic" suggested></m-password-field>\n<m-password-field label="New password" value="abc" error="Use 8 characters or more"></m-password-field>',
  'color-field':
    '<m-color-field label="Text color" value="#303030"></m-color-field>\n<m-color-field label="Brand color" value="#8051FF" tone="magic" indicator eyedropper></m-color-field>\n<m-color-field label="Accent color" tone="magic" loading></m-color-field>\n<m-color-field label="Button color" value="#C9B48F" tone="magic" suggested eyedropper></m-color-field>\n<m-color-field label="Border color" value="#12" error="Enter a hex color"></m-color-field>',
  'date-field':
    '<m-date-field label="Launch date" value="2025-11-03"></m-date-field>\n<m-date-field label="Publish on" value="2025-12-24" tone="magic" indicator></m-date-field>\n<m-date-field label="Sale ends" tone="magic" loading></m-date-field>\n<m-date-field label="Restock on" value="2026-01-12" tone="magic" suggested></m-date-field>\n<m-date-field label="Ship by" error="Pick a date"></m-date-field>',
  checkbox:
    '<m-checkbox label="Charge tax on this product" checked></m-checkbox>\n<m-checkbox label="Sync with AI suggestions" tone="magic" checked></m-checkbox>\n<m-checkbox label="Track quantity" tone="magic" checked loading></m-checkbox>\n<m-checkbox label="I agree to the terms" error="Accept the terms to continue"></m-checkbox>',
  text: '<m-card>\n  <s-stack gap="base">\n    <s-box inlineSize="260px">\n      <m-text line-clamp="1">Relaxed linen overshirt with corozo buttons and a boxy fit</m-text>\n    </s-box>\n    <s-box inlineSize="260px">\n      <m-text color="subdued" line-clamp="2">Washed for a soft hand feel, with two chest pockets and a curved hem that sits well untucked.</m-text>\n    </s-box>\n  </s-stack>\n</m-card>',
  link: '<m-card>\n  <s-box inlineSize="260px">\n    <m-link href="#overshirt" line-clamp="1">Relaxed linen overshirt with corozo buttons and a boxy fit</m-link>\n  </s-box>\n</m-card>',
  collapsible:
    '<m-card padding=\"none\">\n  <m-collapsible heading=\"How long does shipping take?\" name=\"faq\" open>\n    <s-paragraph>Orders leave our warehouse within 1 to 2 business days.</s-paragraph>\n  </m-collapsible>\n  <s-divider></s-divider>\n  <m-collapsible heading=\"Can I return an item?\" name=\"faq\">\n    <s-paragraph>Yes, within 30 days of delivery.</s-paragraph>\n  </m-collapsible>\n</m-card>',
  'sortable-list':
    '<s-box maxInlineSize="280px">\n  <m-sortable-list label="Columns">\n    <m-sortable-item value="product" locked>\n      Product\n      <s-box slot="end" padding="small-300"><s-icon type="lock"></s-icon></s-box>\n    </m-sortable-item>\n    <m-sortable-item value="status">\n      Status\n      <s-clickable slot="end" padding="small-300" borderRadius="base" accessibilityLabel="Hide Status"><s-icon type="view"></s-icon></s-clickable>\n    </m-sortable-item>\n    <m-sortable-item value="inventory">\n      Inventory\n      <s-clickable slot="end" padding="small-300" borderRadius="base" accessibilityLabel="Hide Inventory"><s-icon type="view"></s-icon></s-clickable>\n    </m-sortable-item>\n    <m-sortable-item value="vendor">\n      Vendor\n      <s-clickable slot="end" padding="small-300" borderRadius="base" accessibilityLabel="Hide Vendor"><s-icon type="view"></s-icon></s-clickable>\n    </m-sortable-item>\n  </m-sortable-list>\n</s-box>',
  'sortable-item':
    '<s-box maxInlineSize="280px">\n  <m-sortable-list label="Steps">\n    <m-sortable-item value="pack">Pack the order</m-sortable-item>\n    <m-sortable-item value="label">Print the label</m-sortable-item>\n    <m-sortable-item value="ship" locked>Hand to the carrier</m-sortable-item>\n  </m-sortable-list>\n</s-box>',
  tabs: '<s-stack gap="large">\n  <m-tabs value="all" accessibility-label="Product views">\n    <m-tab value="all">All</m-tab>\n    <m-tab value="active">Active <m-badge slot="end">12</m-badge></m-tab>\n    <m-tab value="draft">Draft</m-tab>\n    <m-tab value="archived">Archived</m-tab>\n  </m-tabs>\n  <m-tabs variant="segmented" value="all" accessibility-label="Product views">\n    <m-tab value="all">All</m-tab>\n    <m-tab value="active">Active <m-badge slot="end">12</m-badge></m-tab>\n    <m-tab value="draft">Draft</m-tab>\n    <m-tab value="archived">Archived</m-tab>\n  </m-tabs>\n  <m-tabs variant="outline" value="all" accessibility-label="Product views">\n    <m-tab value="all">All</m-tab>\n    <m-tab value="active">Active <m-badge slot="end">12</m-badge></m-tab>\n    <m-tab value="draft">Draft</m-tab>\n    <m-tab value="archived">Archived</m-tab>\n  </m-tabs>\n  <m-tabs variant="underline" value="all" accessibility-label="Product views">\n    <m-tab value="all">All</m-tab>\n    <m-tab value="active">Active <m-badge slot="end">12</m-badge></m-tab>\n    <m-tab value="draft">Draft</m-tab>\n    <m-tab value="archived">Archived</m-tab>\n  </m-tabs>\n</s-stack>',
  tab: '<m-tabs accessibility-label="Order views">\n  <m-tab value="all">All</m-tab>\n  <m-tab value="unfulfilled">Unfulfilled <m-badge slot="end">12</m-badge></m-tab>\n  <m-tab value="unpaid">Unpaid <m-badge slot="end">3</m-badge></m-tab>\n  <m-tab value="archived" disabled>Archived</m-tab>\n</m-tabs>',
  'tab-panel':
    '<m-card padding="none">\n  <m-tabs variant="underline" value="sync" accessibility-label="Settings">\n    <m-tab value="sync">Sync options</m-tab>\n    <m-tab value="setup">Setup guide</m-tab>\n    <m-tab value="style">Style configuration</m-tab>\n    <m-tab-panel value="sync">\n      <s-paragraph>Imports options and option values from your products. Sync again after you add new ones.</s-paragraph>\n    </m-tab-panel>\n    <m-tab-panel value="setup">\n      <s-paragraph>Three steps to show your options on the storefront.</s-paragraph>\n    </m-tab-panel>\n    <m-tab-panel value="style">\n      <s-paragraph>Colors, corner radius and spacing for the option buttons.</s-paragraph>\n    </m-tab-panel>\n  </m-tabs>\n</m-card>',
  card: '<s-stack gap="base">\n  <m-card heading="Get started with your store" media-placement="start" dismissible>\n    <s-image slot="media" src="https://burst.shopifycdn.com/photos/business-woman-smiling-in-office.jpg?width=800" alt=""></s-image>\n    <s-stack gap="base">\n      <s-paragraph>Learn how to add products, set up payments and take your first order.</s-paragraph>\n      <s-stack direction="inline"><s-button>Learn more</s-button></s-stack>\n    </s-stack>\n  </m-card>\n  <m-card heading="Customize the style of your checkout" media-placement="end">\n    <s-image slot="media" src="https://cdn.shopify.com/s/assets/admin/checkout/settings-customizecart-705f57c725ac05be5a34ec20c05b94298cb8afd10aac7bd9c7ad02030f48cfa0.svg" alt=""></s-image>\n    <s-stack gap="base">\n      <s-paragraph>Upload your logo, change colors and fonts, and more.</s-paragraph>\n      <s-stack direction="inline"><s-button>Customize checkout</s-button></s-stack>\n    </s-stack>\n  </m-card>\n  <m-card heading="Variants">\n    <s-button slot="actions" variant="tertiary">Edit</s-button>\n    <s-paragraph>3 sizes, 2 colors, 6 variants.</s-paragraph>\n    <s-button slot="footer">Discard</s-button>\n    <s-button slot="footer" variant="primary">Save</s-button>\n  </m-card>\n</s-stack>',
  'search-field':
    '<m-search-field id="product-search" controls="product-filter-menu" data-token-menu="product-token-menu"\n  label="Search and filter" label-accessibility-visibility="exclusive" placeholder="Search and filter"></m-search-field>\n<m-popover id="product-filter-menu" anchor="product-search" max-block-size="320px"><div data-menu></div></m-popover>\n<m-popover id="product-token-menu" max-block-size="320px"><div data-menu></div></m-popover>',
  'choice-list':
    '<s-grid gridTemplateColumns="repeat(auto-fit, minmax(220px, 1fr))" gap="base">\n  <m-card>\n    <m-choice-list name="shipping-speed" label="Shipping speed">\n      <m-choice value="standard" checked>Standard</m-choice>\n      <m-choice value="express">Express</m-choice>\n      <m-choice value="overnight">Overnight</m-choice>\n    </m-choice-list>\n  </m-card>\n  <m-card>\n    <m-choice-list variant="list" name="status" label="Status">\n      <m-choice value="active" checked>Active</m-choice>\n      <m-choice value="draft">Draft</m-choice>\n      <m-choice value="archived">Archived</m-choice>\n    </m-choice-list>\n  </m-card>\n</s-grid>',
  'clickable-chip':
    '<m-clickable-chip tone="magic">AI suggestion</m-clickable-chip>\n<m-clickable-chip tone="info" removable remove-on-hover>VIP</m-clickable-chip>\n<m-clickable-chip loading>Syncing</m-clickable-chip>',
  'clickable-chip-group':
    '<m-clickable-chip-group gap="none" accessibility-label="Filter: Tag is VIP">\n  <m-clickable-chip>Tag is</m-clickable-chip>\n  <m-clickable-chip tone="info" removable>VIP</m-clickable-chip>\n</m-clickable-chip-group>',
  popover:
    '<m-card>\n  <s-stack direction="inline" gap="large-300" alignItems="start">\n    <s-stack gap="small-200">\n      <m-text color="subdued">Click</m-text>\n      <s-button icon="filter" commandfor="status-menu">Status</s-button>\n    </s-stack>\n    <s-stack gap="small-200">\n      <m-text color="subdued">Hover or focus</m-text>\n      <span style="display:inline-block">\n        <s-button icon="product">Linen overshirt</s-button>\n        <m-popover trigger="hover" show-delay="120" hide-delay="160" placement="top-start">\n          <s-box padding="base">\n            <m-text type="strong">Linen overshirt</m-text>\n            <s-paragraph color="subdued">Sand · 3 sizes</s-paragraph>\n          </s-box>\n        </m-popover>\n      </span>\n    </s-stack>\n  </s-stack>\n</m-card>\n<m-popover id="status-menu">\n  <s-box padding="small">\n    <m-choice-list name="status" label="Status" label-accessibility-visibility="exclusive">\n      <m-choice value="active" selected>Active</m-choice>\n      <m-choice value="draft">Draft</m-choice>\n    </m-choice-list>\n  </s-box>\n</m-popover>',
  banner:
    '<m-banner tone="magic" heading="3 fields were filled by AI">\n  Review them before you save.\n</m-banner>',
  badge:
    '<m-badge tone="magic" icon="magic">AI</m-badge>\n<m-badge tone="success">Active</m-badge>\n<m-badge loading>Syncing</m-badge>',
  progress:
    '<m-progress value="6" max="8" tone="magic" label="Assigning combinations" show-value\n  accessibility-label="Magic fill progress"></m-progress>',
  'tone-context':
    '<m-card heading="Product details">\n  <s-stack gap="base">\n    <m-tone-context tone="magic">\n      <s-stack gap="base">\n        <m-text-field label="Title" value="Linen overshirt" indicator></m-text-field>\n        <s-query-container>\n          <s-grid gridTemplateColumns="@container (inline-size > 420px) 1fr 1fr, 1fr" gap="base">\n            <m-select label="Color" indicator>\n              <s-option value="sand" selected>Sand</s-option>\n              <s-option value="olive">Olive</s-option>\n            </m-select>\n            <m-text-field label="Material" value="100% linen" indicator></m-text-field>\n            <m-money-field currency-code="USD" label="Price" value="49.00" indicator></m-money-field>\n            <m-number-field label="Weight (g)" value="320" indicator></m-number-field>\n          </s-grid>\n        </s-query-container>\n        <m-text-area label="Description" rows="3" indicator\n          value="Relaxed linen overshirt with a boxy fit and corozo buttons."></m-text-area>\n        <m-checkbox label="Continue selling when out of stock" checked></m-checkbox>\n      </s-stack>\n    </m-tone-context>\n  </s-stack>\n</m-card>',
};

const filterChip = (k, v) =>
  `<m-clickable-chip-group slot="chips" gap="none" accessibility-label="Filter: ${k} ${v}"><m-clickable-chip>${k}</m-clickable-chip><m-clickable-chip tone="info" removable>${v}</m-clickable-chip></m-clickable-chip-group>`;
const opts3 =
  '<s-option value="black">Black</s-option><s-option value="sand" selected>Sand</s-option>';

export const PREVIEW = {
  'button-select':
    '<m-button-select label="Alignment" name="pv-align" value="center"><s-option value="left">Left</s-option><s-option value="center">Center</s-option><s-option value="right">Right</s-option></m-button-select>',
  'range-field':
    '<m-range-field label="Corner radius" name="pv-radius" value="12" max="40" suffix="px"></m-range-field>',
  'time-field': '<m-time-field label="Opens at" name="pv-opens" value="09:00"></m-time-field>',
  field:
    '<m-field label="Border"><span slot="face" class="field-swatch is-border"></span><input value="303030" /><m-select-trigger slot="foot" label="Style" value="solid" display-value="Solid"></m-select-trigger></m-field>',
  toolbar:
    '<m-toolbar accessibility-label="Formatting"><m-toolbar-group accessibility-label="Style"><m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle pressed></m-toolbar-button><m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle></m-toolbar-button></m-toolbar-group><m-toolbar-group accessibility-label="Insert"><m-toolbar-button icon="link" accessibility-label="Link"></m-toolbar-button></m-toolbar-group></m-toolbar>',
  'toolbar-group':
    '<m-toolbar accessibility-label="Align"><m-toolbar-group accessibility-label="Align"><m-toolbar-button icon="text-align-left" accessibility-label="Left" toggle pressed></m-toolbar-button><m-toolbar-button icon="text-align-center" accessibility-label="Center" toggle></m-toolbar-button></m-toolbar-group></m-toolbar>',
  'toolbar-button':
    '<m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle pressed></m-toolbar-button>',
  'text-field':
    '<m-text-field label="Title" value="Linen overshirt" tone="magic" indicator></m-text-field>',
  'text-area':
    '<m-text-area label="Description" rows="2" value="Relaxed fit with corozo buttons." tone="magic" indicator></m-text-area>',
  select: `<m-select label="Color" tone="magic" indicator>${opts3}</m-select>`,
  'number-field':
    '<m-number-field label="Weight (g)" value="320" tone="magic" indicator></m-number-field>',
  'money-field':
    '<m-money-field currency-code="USD" label="Price" value="49.00" tone="magic" indicator></m-money-field>',
  'email-field':
    '<m-email-field label="Email" value="hello@example.com" tone="magic" indicator></m-email-field>',
  'url-field':
    '<m-url-field label="Website" value="https://example.com" tone="magic" indicator></m-url-field>',
  'password-field':
    '<m-password-field label="Password" value="linen-2026" tone="magic" indicator></m-password-field>',
  'color-field':
    '<m-color-field label="Brand color" value="#8051FF" tone="magic" indicator></m-color-field>',
  'date-field':
    '<m-date-field label="Publish on" value="2025-12-24" tone="magic" indicator></m-date-field>',
  text: '<s-stack gap="small-300" inlineSize="220px"><m-text font-weight="semibold" line-clamp="1">Relaxed linen overshirt with corozo buttons</m-text><m-text color="subdued" line-clamp="2">Washed for a soft hand feel, with two chest pockets and a curved hem.</m-text></s-stack>',
  link: '<s-stack gap="small-300" inlineSize="220px"><m-link href="#" line-clamp="1">Relaxed linen overshirt with corozo buttons</m-link><m-link href="#" line-clamp="1">Heavyweight cotton tee, garment dyed</m-link></s-stack>',
  checkbox:
    '<s-stack alignItems="start"><m-checkbox label="Sync with AI" tone="magic" checked></m-checkbox><m-checkbox label="Track quantity" checked loading></m-checkbox></s-stack>',
  'tone-context':
    '<m-tone-context tone="magic"><m-text-field label="Title" value="Overshirt"></m-text-field><m-text-field label="Material" value="Linen"></m-text-field></m-tone-context>',
  'search-field': `<m-search-field label="Search" label-accessibility-visibility="exclusive" placeholder="Search">${filterChip('Status is', 'Active')}${filterChip('Vendor is', 'Northwind')}</m-search-field>`,
  'choice-list':
    '<m-choice-list variant="list" name="vendor" label="Vendor" label-accessibility-visibility="exclusive"><m-choice value="a" checked>Northwind</m-choice><m-choice value="b">Fieldhouse</m-choice><m-choice value="c">Other</m-choice></m-choice-list>',
  'clickable-chip':
    '<s-stack direction="inline" gap="small-200" alignItems="center"><m-clickable-chip tone="info" removable>Active</m-clickable-chip><m-clickable-chip tone="magic">Suggested</m-clickable-chip><m-clickable-chip loading>Draft</m-clickable-chip></s-stack>',
  'clickable-chip-group':
    '<s-stack direction="inline" gap="small-200" alignItems="center"><m-clickable-chip-group gap="none" accessibility-label="Filter: Tag is VIP"><m-clickable-chip>Tag is</m-clickable-chip><m-clickable-chip tone="info" removable>VIP</m-clickable-chip></m-clickable-chip-group></s-stack>',
  banner:
    '<m-banner tone="magic" heading="3 fields were filled by AI">Review them before you save.</m-banner>',
  badge:
    '<s-stack direction="inline" gap="small-200" alignItems="center"><m-badge tone="magic" icon="magic">AI</m-badge><m-badge tone="success">Active</m-badge><m-badge loading>Syncing</m-badge></s-stack>',
  progress:
    '<m-progress value="6" max="8" tone="magic" label="Assigning combinations" show-value accessibility-label="Progress"></m-progress>',
  popover:
    '<s-stack gap="small-300" alignItems="start"><s-button icon="filter">Add filter</s-button><s-box inlineSize="190px" background="base" border="base" borderRadius="large"><m-choice-list variant="list" name="filter-by" label="Filter by" label-accessibility-visibility="exclusive"><m-choice value="s">Status</m-choice><m-choice value="v">Vendor</m-choice><m-choice value="t">Tag</m-choice></m-choice-list></s-box></s-stack>',
  collapsible:
    '<m-card padding="none"><m-collapsible heading="Shipping" open><s-paragraph>Ships in 2–3 days.</s-paragraph></m-collapsible><s-divider></s-divider><m-collapsible heading="Returns"><s-paragraph>Within 30 days.</s-paragraph></m-collapsible></m-card>',
  'sortable-list':
    '<m-sortable-list label="Columns"><m-sortable-item value="a" locked>Product<s-box slot="end" padding="small-300"><s-icon type="lock"></s-icon></s-box></m-sortable-item><m-sortable-item value="b">Status</m-sortable-item><m-sortable-item value="c">Vendor</m-sortable-item></m-sortable-list>',
  'sortable-item':
    '<m-sortable-list label="Steps"><m-sortable-item value="a">Pack</m-sortable-item><m-sortable-item value="b">Ship</m-sortable-item></m-sortable-list>',
  tabs: '<m-tabs value="a"><m-tab value="a">All</m-tab><m-tab value="b">Open</m-tab><m-tab value="c">Closed</m-tab></m-tabs>',
  tab: '<m-tabs variant="underline" value="a"><m-tab value="a">All</m-tab><m-tab value="b">Unpaid <m-badge slot="end">3</m-badge></m-tab></m-tabs>',
  'tab-panel':
    '<m-tabs variant="underline" value="a"><m-tab value="a">Details</m-tab><m-tab value="b">Notes</m-tab><m-tab-panel value="a"><s-paragraph>Shown with Details.</s-paragraph></m-tab-panel><m-tab-panel value="b"><s-paragraph>Shown with Notes.</s-paragraph></m-tab-panel></m-tabs>',
  card: '<m-card heading="Shipping">\n  <s-button slot="actions" variant="tertiary">Edit</s-button>\n  <s-paragraph>Ships in 2–3 days from Hanoi.</s-paragraph>\n</m-card>',
  'select-trigger':
    '<m-select-trigger label="Appearance" value="grid" display-value="Grid" tone="magic" indicator></m-select-trigger>',
  choice:
    '<s-stack alignItems="start"><m-choice name="preview-placement" value="page" tone="magic" checked>Product page</m-choice><m-choice name="preview-placement" value="card">Product cards</m-choice></s-stack>',
};

// Changelog lines of elements held back from a release (src/preview.ts, HELD-BACK.md). Not rendered; move them
// into the release's sections when the elements ship.
export const CHANGELOG_HELD_BACK = {
  '1.0.6': [
    '`m-field`: the box of a text field around any control, to build the inputs Polaris doesn\'t have. The default slot takes an input, a textarea, a select or any focusable element; `face` (a small visual such as a swatch, which on desktop sits as far from the edge as from the top and bottom, like the swatch of `m-color-field`; the same slot name as on `m-select` and `m-select-trigger`) and `foot` sit inside the box. `foot` takes text such as a unit, beside the value, and controls such as buttons, an `m-toolbar` or an `m-select-trigger` (drawn flat there), which stand as tall as the box; when the last one is a control it reaches the end of the box. `toolbar` puts a bar along the top for an editor. On touch screens the label sits inside the box as on `m-text-field`, and an empty input shows it on the value line instead of the placeholder; `label-placement="outside"` keeps it above. Label, details, error, tones, indicator, loading, `read-only` and `padding="none"` as on the other fields.',
    "`m-toolbar`, `m-toolbar-group` and `m-toolbar-button`: a toolbar with one tab stop and arrow-key navigation, groups set apart by space and an `end` slot. It keeps to one row: buttons that don't fit move into a More (…) menu one at a time from the end, a group's buttons together there (`overflow=\"wrap\"` wraps instead). Buttons take an icon or text (for marks Polaris has no icon for, such as S or x²), `toggle` (a click flips `pressed`, like a checkbox; an editor sets it from its selection) for bold or italic, `disclosure` for a menu, and `command-for` to open a popover. A press doesn't take focus, so an editor keeps its caret, selection and focus ring; buttons grow to touch size on phones.",
    'Patterns: Rich text editor and Code editor, built from `m-field` and the toolbar, with Tiptap, CodeMirror and Prettier behind them.',
    'Playground: pages for `m-field` (Border, Text style, an editor and AI states) and the toolbar (formatting, More menu, wrap), each with its examples.',
  ],
};

export const CHANGELOG = [
  {
    version: '1.0.7',
    sections: [
      [
        'Added',
        [
          "Translations: m-* labels follow the admin's language next to s-* ones. They come from Polaris' config (`globalThis.polaris.translations`, which App Bridge fills in the admin) under Polaris' own keys, such as `actions.clear`, `actions.dismiss`, `actions.removeChip`, `passwordField.showPassword` and `actions.acceptSuggestion`; labels only Molaris has use `molaris.*` keys (`molaris.searchField.appliedFilters`, `molaris.timeField.earlier`, `molaris.sortableList.move`…). `MolarisConfig.translations` overrides either, nested or as flat dotted keys; without either, labels stay in English.",
          "`MolarisConfig.locale`: the locale for dates, times and currency symbols, when the page should use one other than Polaris' or the browser's.",
          '`m-select-trigger`: `text-align` (`start`, `center`, `end`) lines up the value text. `center` centers it on the whole box, not on the space the face, the icon, the prefix and the arrow leave.',
          '`m-choice-list` with `variant="list"`: `check-placement` puts the check of a single list\'s picked row before the text (`start`), after it (`end`, its column kept so rows don\'t shift) or nowhere (`none`, the row keeps its fill).',
          '`m-choice-list` with `variant="list"`: an `s-divider` between choices starts a new group, with space and a line above it.',
          'Docs: light and dark mode on every page, one setting shared with the playground.',
          'Playground: a Text align control for `m-select-trigger`; a Check placement control with Check at the end and No check examples for `m-choice-list`.',
        ],
      ],
      [
        'Changed',
        [
          "`m-date-field`, `m-time-field` and the `m-money-field` symbol format in the element's `lang`, then `MolarisConfig.locale`, then the locale the host gave Polaris, then the browser's, as s-* elements do. Before, they used `lang` or the browser's language (`m-money-field`: the nearest `lang` on the page).",
          "The `input` event of a text-like field, `m-select` and `m-checkbox` is the browser's own event, which reaches the host as it does from an s-* element, so listeners get its `inputType`, `data` and `isTrusted`. The host's value is already updated when it arrives. `change`, which doesn't leave the shadow root by itself, is still dispatched from the host, once.",
          'AI suggestion buttons are named for the field, "Accept suggested Title" and "Dismiss suggested Title", as in Polaris; a field without a label keeps "Accept suggestion" and "Dismiss suggestion".',
          'The `face` slot comes first in the box, before the icon, the prefix and the color swatch. In 1.0.6 it came after them.',
          'The buttons inside a field (password reveal, search clear, eyedropper) share the look of the number steppers and AI suggestion buttons: 40px targets with a fill on touch screens, round 20px buttons on desktop. The eyedropper now looks like a button.',
          '`m-tabs`: in `pill`, `segmented` and `outline` tabs the selected fill slides to the new tab, the `underline` slides a little slower, and the panel fades in. With reduced motion, nothing moves.',
          '`m-button-select`: the white raise slides to the picked option, as in `m-tabs`.',
          "Patterns: the Date range picker's presets show no checks and have lines between groups, as in the admin.",
        ],
      ],
      [
        'Fixed',
        [
          "React 17 and 18: `onChange` on an m-* element never fired, and props arrived as strings, so `values={[...]}` on `m-choice-list` or `m-sortable-list` didn't apply. m-* elements now take JSX props the way Polaris elements do, with no `ref`: `onChange` and every Molaris event (`onRemove`, `onAfterHide`, `onToggle`, `onSuggestionAccept`…) are called from the host, and other props the element has are set as properties, so arrays, numbers and booleans keep their type. Events React delivers itself (`onInput`, `onClick`, `onFocus`…) stay with React, and React 19, which handles custom elements on its own, is left alone.",
          "An m-* element moved into another document, such as an iframe or a modal's document, lost its styles. It now takes that document's own copy of its stylesheets, and the page's shared ones again when it comes back.",
          "`m-choice-list`: its `input` event is composed like every other field's, so it reaches listeners outside a shadow root it sits in.",
          "`m-color-field`: the picker's sliders, such as hue, couldn't be dragged with a mouse on desktop.",
          'Windows high contrast: text-like fields, `m-select` and `m-select-trigger` keep a visible border and a Highlight ring on focus, as s-* fields do. Their borders were drawn as shadows, which that mode hides.',
        ],
      ],
    ],
  },
  {
    version: '1.0.6',
    sections: [
      [
        'Added',
        [
          '`m-button-select`: pick one of a few options, as a row of segmented buttons while they fit and as a select when they don\'t, so a settings column never overflows. Options are `s-option` or `option` children, like `s-select`; an `icon` on an option shows only the icon, with its text as the name and tooltip. `layout` (`auto`, `buttons`, `select`) and `inline-size="fill"`, `currentLayout` and a `layoutchange` event; the buttons are a radio group (arrow keys, Home, End), and the select is the Molaris select box.',
          '`m-range-field`: a slider with a number input beside it (a real `m-text-field`, so it focuses and resizes like every field), in the look of the admin\'s sliders: a rail of thin ticks filled up to the value and a round thumb with a focus ring that grows while it is dragged. `min`, `max`, `step`, `prefix`, `suffix`, `number-input="hidden"`, `tone`, `output` (the value above the thumb while dragging), `marks` (a tick at every step, or labelled values that can be clicked) and `dual` (a range with two thumbs and two number inputs, value "start,end"). Typed values are kept in range and snapped to the step, ↑ and ↓ step (Shift for ten steps); `valueAsNumber`, `valueStart` and `valueEnd` read it as numbers.',
          "`m-time-field`: a time input in the look of `s-date-field`, with a picker drawn like `s-date-picker`: a grid of times with earlier and later pages (a page per half day at the default 30-minute `step`, AM and PM or the locale's own names), the picked time filled, the current time outlined and times outside `min` and `max` greyed out. Type it any way (`930`, `9:30`, `9h30`, `9pm`, `9:30 PM`); it shows in the visitor's language and the value is always `HH:mm`. A time that can't be read or is out of range fires `invalid` and puts the last value back. Tones, indicator, loading and suggestions as on the other fields.",
          'A `face` slot on every text-like field (`m-text-field`, `m-text-area`, `m-email-field`, `m-url-field`, `m-password-field`, `m-search-field`, `m-number-field`, `m-money-field`, `m-color-field`, `m-date-field`, `m-time-field`), as on `m-select`: a small visual such as a swatch, an icon or a thumbnail, up to 20px tall, after the icon, the prefix or the color swatch and 8px before the value. First in the box, on desktop it sits as far from the start edge as from the top and bottom, like the swatch of `m-color-field`; in `m-text-area` it sits on the first line.',
          "Patterns: the Date range picker's start and end times are `m-time-field`s, so a time can be typed or picked.",
          '`m-sortable-list` and `m-sortable-item`: `padding` (`none`, `small`, `base`) pads each row, the handle included, like a card section, and `handle-placement="top"` lines the handle up with the row\'s first line of text, for rows that are blocks, such as an option with fields under its name. Set them on the list for every item, or on one item. Padded rows don\'t take the hover fill.',
          '`m-sortable-item`: `accessibility-label` names the item for its handle and the announced position, for a row that holds a text field or an editor rather than its name.',
          "`m-sortable-item`: `clickable` makes the whole row one target, as `s-clickable`: the hover and pressed fills, and a click anywhere but the handle, the end slot and controls inside it (or Enter and Space on its label, a button after the handle) fires `activate`. The hover fill follows pointer moves, so a row that turns clickable under a still pointer, such as an editor closed with its own Done button, doesn't look hovered.",
          '`m-sortable-list`: `gap` takes the Polaris spacing scale, as `s-stack` does, such as `small-200` for rows of text fields.',
          'Playground: pages for `m-button-select`, `m-range-field` and `m-time-field`, each with its examples.',
          'Playground: an Option editor example for `m-sortable-list`, and controls for `padding`, `handle-placement`, `gap` and `clickable`. Options sit in an `m-card` with an `s-divider` between them; a click anywhere on one opens its editor, with its own sortable list of values.',
        ],
      ],
      [
        'Changed',
        [
          "`m-date-field`: the keys work as in `s-date-field`: ←/→ select year, month or day, and ↑/↓ step the selected part by one and keep it selected, with the calendar following and dates that aren't allowed skipped. A month step keeps the day inside the month (Jan 31 → Feb 28). PageUp/PageDown step a month, with Shift a year. Leaving with a date the keys moved fires `change`.",
          '`m-date-field`, `m-time-field` and `m-color-field`: a whole value pasted in (Ctrl+A, Ctrl+V) is taken as it is and closes the picker; `m-date-field` also reads 2026/03/05 as 2026-03-05.',
          '`m-color-field`: a click in the input opens the color picker, as in the date and time fields; ArrowDown opens it too, Enter commits what was typed and closes, Escape closes, and leaving the field closes it.',
          "Children of `m-sortable-list` that aren't items, such as an `s-divider` between rows, keep their places: a drag, the keys and `values` only swap the items around them. Before, a move pushed them to the end.",
          "A dragged `m-sortable-item` without `padding` lifts on a surface a step larger than the row, so a text field or button in it keeps clear of the surface's edges; the row itself doesn't move or grow.",
          "`m-sortable-list`: the dragged row follows the pointer freely, also past the ends of the list, and a row makes way once the dragged row's leading edge covers half of the shorter of the two. Rows of the same height swap at the middle as before, and a tall row, such as a block of fields, now passes a short one instead of getting stuck.",
        ],
      ],
      [
        'Fixed',
        [
          '`m-date-field`: the first click in the field opens the calendar (it sometimes took two), and opening keeps a suggested value: the calendar reported the value the field had just given it as a pick, which accepted the suggestion and closed the calendar again. The same report no longer accepts a suggestion in `m-color-field`.',
          'The warning "Another Molaris (vundefined) is already loaded" no longer shows on every page that loads the script build: it only appears when another copy of Molaris with a different version really is loaded.',
          "`m-checkbox` and `m-choice` are drawn with Polaris' own choice shadows, as `s-checkbox` and `s-choice`: in admin-next a 1px ring outside the 14px box with a soft drop shadow and a 1px margin, 16px once checked, and the checked, error and disabled shadows. They no longer look smaller than the Polaris controls at rest. A toned box keeps the same ring in the tone's border color. The radio's center shrinks while pressed, and a disabled checked radio is a plain gray dot, as in `s-choice`.",
          '`m-progress` with `tone="magic"` (or a registered tone) keeps the same gray track as every other tone; only the bar takes the tone.',
          'Fields with `tone="magic"` no longer color their prefix icon; no tone does, as with the other tones.',
          '`m-select` and `m-select-trigger`: on desktop a `face` (with no icon before it) sits as far from the start edge as from the top and bottom, like the swatch of `m-color-field`.',
          '`m-badge tone="magic" color="strong"` takes Polaris\' AI accent pair (`color-bg-ai-accent` and `color-text-ai-on-accent`), as the Polaris tones take their accent pair.',
          'No more Polaris console warnings from Molaris\' own Polaris elements: `m-banner`, `m-badge` and `m-clickable-chip` set their icon\'s `type` before they connect it ("Icon component rendered with no type"), and `m-choice-list variant="auto"` connects its `s-choice-list` once its label, name and choices are set ("ChoiceList should have a name" and "should have a label").',
          '`m-choice-list variant="auto"` hides its label with `label-accessibility-visibility="exclusive"`, as `s-choice-list`, and an `m-choice`\'s `accessibility-label` reaches its choice: both are now passed to Polaris under the names it reads.',
          'Shared field attributes behave as in Polaris: `icon`, `prefix` and `suffix` show only on the fields that have them (`m-text-field` and `m-number-field` as in Polaris, and `m-url-field`), so `m-text-area`, `m-email-field`, `m-password-field`, `m-search-field` and `m-money-field` ignore them as their Polaris twins do. The `max-length` character counter shows only in `m-text-field` and `m-text-area`, as in Polaris.',
          '`m-checkbox required` shows no asterisk after its label, as `s-checkbox`; the checkbox is still required.',
          '`m-money-field`: `currency-code="auto"` also reads Polaris\' own currency (the one App Bridge sets in the admin), and with no currency at all it shows no symbol, as `s-money-field`, instead of `$`. The symbol is the one Polaris shows, such as `CA$` for Canadian dollars in English.',
          "`m-number-field`: a value that isn't a number reads and shows as empty, as in `s-number-field`.",
        ],
      ],
    ],
  },
  {
    version: '1.0.5',
    sections: [
      [
        'Added',
        [
          '`m-collapsible`: a heading row that shows and hides the content under it, for FAQs and long settings. Collapsibles with the same `name` open one at a time, like `<details name>`. It has `open`, `heading` (or a `heading` slot), an `end` slot for a badge, summary or link beside the heading (links there stay links; the rest of the row toggles; it wraps under the heading only when it does not fit beside it), `heading-level`, `disabled`, a `toggle` event and `show()`, `hide()` and `toggle(force)`, and is a button in a heading with `aria-expanded` for screen readers.',
          "`m-sortable-list` and `m-sortable-item`: a list the user reorders by dragging a handle, with a mouse, a pen or a finger (pointer events, so touch works), or with the arrow keys, Home and End on the focused handle. The other rows slide out of the way and the order changes once, on release, with a `change` event (`detail.item`, `from`, `to`, `values`); Escape cancels a drag. Dragging near the edge of a scrolling container (a popover, a modal, the page) scrolls it, and hidden items are skipped. A `locked` item has a greyed-out handle, can't be moved and nothing moves past it; in a `disabled` list every row is drawn disabled. Items have a `value` and an `end` slot as wide as an icon button, so icons and buttons line up; the list has `label`, `disabled`, `values` and `move(item, index)`, and a live region announces each new position.",
          "`m-choice`: a radio that works on its own, for forms laid out by hand, and the item of `m-choice-list` beside `s-choice` (its `checked` counts as selected). Choices with the same `name` form one group wherever they sit, also in separate blocks: only one is checked, a checked one can't be unchecked by a click, arrow keys move and select (skipping disabled and loading ones) and the group has one tab stop. It is drawn like Polaris' radio (14px at rest, 16px once checked, with a 50% white center), takes `m-checkbox`'s label, details, error, required, disabled, tone, loading and form props, and adds the `details` and `selected-content` slots, `group()` and a `selected` alias. `required` on any choice makes the group invalid until one is checked. `m-select-trigger popup=\"listbox\"` shows a picked `m-choice`'s text, as it does for `s-choice`.",
          '`m-tabs`, `m-tab` and `m-tab-panel`: tabs, which Polaris lacks. `variant` picks one of four looks: `pill` (the default) fills the selected tab, as the views above admin tables; `underline` draws a line under the row and a bar under the selected tab that slides to the next one; `segmented` raises it in a rounded track; `outline` borders every tab and fills the selected one dark. A badge in a filled selected tab gets a white backing, so see-through tones still read. Tabs are 44px tall on phones and compact on desktop, as Polaris buttons, and pill, segmented and outline tabs are fully rounded. Panels are optional: without them the tabs switch views and fire `change` (`detail.value`, `detail.previous`); with them the selected tab shows its panel and the others stay in the page, hidden, so fields keep their values. Tabs that do not fit go into a More menu, and the selected tab stays out. Inside `m-card padding="none"` the row lines up with the card and the panels take its padding. Tabs take an icon in `start`, a badge in `end` and `disabled`; the row is one tab stop, and the arrow keys, Home and End move and select.',
          '`m-card`: a `media` slot, placed by `media-placement`: `start` (edge to edge beside the content, and on top when the card is narrower than 490px, the Polaris sm breakpoint, as the old MediaCard), `top` (edge to edge above the content) or `end` (inside the padding after the content, as the old CalloutCard illustration). An `s-image` in a filled box is cropped to cover it; images anywhere else in the card stay content. `dismissible` adds a close button on the top end corner, placed as on `m-banner`, with `dismiss` and `afterhide` as there.',
        ],
      ],
      [
        'Changed',
        [
          '`m-card` fills the height of its grid or flex cell, so cards side by side end on the same line.',
          '`m-choice-list variant="list"`: the label is drawn and placed like the default variant\'s: 13px in the regular text color, lined up with the content around the list. Rows take focus like the radios and checkboxes of the default variant: Tab reaches the picked row of a single list (every row of a multiple one), the arrow keys move focus between rows, Space or Enter picks, and the focus ring is on the focused row, never around the whole list. A list an `m-search-field` drives keeps focus in the field.',
          'Docs: a Setup guide pattern: two paths built from `m-choice` in separate blocks, steps per path, progress, collapse and dismiss.',
          'Docs: the page navigation marks the section you are reading once its heading passes about a third of the screen, and keeps the section you picked.',
          'Docs: the Accordion pattern is an FAQ built from `m-collapsible`, with no CSS; "Allow several open" removes the shared `name`.',
          'Docs: the `m-choice-list` example shows the default choices next to `variant="list"`.',
          'Docs: the Index table column list is an `m-sortable-list`, so columns reorder by touch too.',
          'Docs: Concepts covers the Molaris-only elements, what `m-card` adds over `s-section`, and touch and keyboard; components are regrouped (`m-tone-context` with the text inputs, `m-choice-list` and `m-choice` with search and filters) and the `m-choice-list` examples use `m-choice`.',
          "Docs: every example, pattern and home page demo is built from Molaris twins (`m-text`, `m-badge`, `m-link`, `m-checkbox`, `m-select`, `m-text-field`, `m-choice`…) wherever one exists, and from `s-*` (`s-stack`, `s-grid`, `s-box`, `s-clickable`, `s-image`, `s-thumbnail`) otherwise, instead of plain HTML and custom CSS. A pattern shows a CSS tab only for a piece Polaris doesn't have yet.",
          'Docs: every choice list in the examples, patterns and playground has a `name`, so its radios are one group with one tab stop, as Polaris expects.',
          'Playground: `m-collapsible` and `m-sortable-list`.',
          'Playground: `m-tabs`, with a preset for each look and presets for a settings card, badges and overflow into More.',
          'Playground: `m-card` presets for a media card, media on top and a callout card, with Media and Dismissible controls.',
          'Playground: `m-choice`, next to `s-choice` inside `s-choice-list`.',
          'Playground: the hover card and brand color examples are built from `s-*` the same way.',
          'Playground: the Molaris side writes every element that has a Molaris twin as its `m-*` element, also inside other components, with kebab-case attributes; the Polaris side stays `s-*`.',
        ],
      ],
      [
        'Fixed',
        [
          '`m-search-field`: a long chip group no longer draws over the next one; chips keep their own width.',
          "`m-search-field`: a popover anchored to the query gets at least 240px (or the field's width if smaller), lined up with the field's end when the query has no room.",
          "`m-popover`: a start- or end-aligned surface that would run off the screen flips to the anchor's other edge before it is clamped.",
        ],
      ],
    ],
  },
  {
    version: '1.0.4',
    sections: [
      [
        'Changed',
        [
          'The magic indicator is an outlined sparkle on the tone color. Corner badges are 20px on touch screens and 16px with a fine pointer.',
          "Suggestion buttons on touch screens are built like the number field's +/- buttons; with a fine pointer they stay round icon buttons. A unit suffix stays next to a suggested value.",
          '<code>m-text-area</code> floats its label on touch screens, as <code>m-text-field</code> does, with the same top space.',
          '<code>m-checkbox</code> draws no corner badge, even with <code>indicator</code> set.',
          'Playground: <code>m-color-field</code> has an example with the eyedropper.',
          'The Custom Elements Manifest, the JSX types and the API pages describe every attribute with its accepted values and default, from the same text as the docs.',
          'Docs: links to the previous and next page at the end of every page, tables that stack on phones, and smoother, faster page changes (pages cross-fade, and a link is prerendered as soon as you hover or press it). For AI: a Use with AI page (project rules to save as AGENTS.md, MCP setup, prompts and mistakes to catch), a Markdown version of every page with Copy as Markdown and Open in ChatGPT or Claude at the top, and llms.txt, llms-full.txt, AGENTS.md, a sitemap and the Custom Elements Manifest on the site.',
        ],
      ],
      [
        'Fixed',
        [
          '<code>m-choice-list</code> on touch screens: no Enter hint, and only the picked row looks selected after a tap.',
          '<code>m-popover trigger="hover"</code> opens on a tap even when its activator takes focus.',
        ],
      ],
    ],
  },
  {
    version: '1.0.3',
    sections: [
      [
        'Added',
        [
          'Suggestions on every field (<code>m-select</code> and <code>m-select-trigger</code> included): a <code>suggested</code> attribute shows round accept and dismiss icon buttons and dashes the border, also while focused. <code>suggest(value)</code> remembers the current value; accept fires <code>suggestionaccept</code>, dismiss fires cancelable <code>suggestiondismiss</code> and puts the old value back. Neither fires <code>input</code> or <code>change</code>. While suggested, everything else at the end of the box hides. Pair with <code>tone="magic"</code>.',
          '<code>m-select-trigger</code> with <code>popup="listbox"</code> commits a single-pick choice list in its surface on its own.',
          'Docs: a Patterns page (autocomplete, date range, index table, accordion, AI suggestion form) and Components split into one page per group.',
        ],
      ],
      [
        'Changed',
        [
          'Toned fields focus like plain ones; only the tone wash stays.',
          '<code>m-text-area</code> keeps the height of <code>rows</code> and scrolls longer text inside, with its scrollbar against the border, like <code>s-text-area</code>.',
          'Playground: examples follow one order (Polaris parity, AI-filled, loading, AI suggestion, validation error, then the component\'s own). Every field, <code>m-select</code> and <code>m-select-trigger</code> has an "AI suggestion" example, and <code>m-select-trigger</code> has a loading one.',
          "<code>custom-elements.json</code> (and the generated <code>docs/components/*.md</code>) describes <code>suggested</code>, every event (<code>suggestionaccept</code> is typed <code>CustomEvent&lt;{ edited: boolean }&gt;</code>), the events <code>m-checkbox</code> and <code>m-choice-list</code> dispatch, and each element's public methods, such as <code>suggest()</code>, <code>commit()</code>, <code>stepBy()</code> and <code>move()</code>/<code>pick()</code>.",
        ],
      ],
      [
        'Fixed',
        [
          '<code>m-choice-list</code> picks survive when options change (for example filtering with <code>hidden</code>).',
          'Fields keep their focus look while hovered, and look focused only while their own input has focus, not while a button inside does.',
        ],
      ],
    ],
  },
  {
    version: '1.0.2',
    sections: [
      [
        'Added',
        [
          '<code>m-select-trigger</code>: a field that looks like <code>m-select</code> but opens a surface you build (<code>s-modal</code>, <code>m-popover</code>) with <code>command-for</code>. It never opens a native list. It holds no options: it shows <code>display-value</code>, with an optional <code>face</code> slot for a swatch or thumbnail before it. It takes <code>popup</code> for <code>aria-haspopup</code>, an <code>expanded</code> state that follows the surface, and <code>commit()</code> to fire <code>change</code> when the user confirms. Molaris only.',
          '<code>m-popover</code> opens on hover and keyboard focus with <code>trigger="hover"</code>, after <code>show-delay</code> (120 ms) and until <code>hide-delay</code> (160 ms) after the pointer leaves both the activator and the content. Escape closes it, a tap toggles it on touch screens, and a mouse click changes nothing. <code>m-link</code> and <code>m-text</code> with <code>interest-for</code> on an <code>m-popover</code> use the same delays.',
          '<code>m-select</code> takes a <code>face</code> slot: a small visual before the value, such as a color swatch or a thumbnail, inside the same field. The value text still shows. <code>m-select-trigger</code> has the same slot.',
        ],
      ],
      [
        'Changed',
        [
          "Every field's <code>autocomplete</code> defaults to <code>off</code>, so browser suggestions never cover the admin's menus. Set it to opt back in.",
          '<code>m-banner</code> inside <code>m-popover</code> or <code>s-popover</code> tightens its padding to 12px again, so it fits the small surface. 1.0.1 had dropped this.',
          '<code>m-choice-list variant="list"</code> is laid out like <code>s-menu</code>: a small inset from its container, rows close together with rounded corners, a light fill on the hovered row and on the picked row. A list in a popover needs no extra padding box.',
          'Playground: no more Properties and Preview tabs. Every property shows at once, in stacked sections from top to bottom.',
        ],
      ],
      [
        'Fixed',
        [
          '<code>m-popover</code>: a press that started before it opened no longer dismisses it on release.',
          '<code>m-banner</code> icons no longer go blank or flash a dot: like <code>s-banner</code>, it shows the outline icons in the admin theme and the filled ones in admin-next, and follows theme switches.',
          'Icons inside Molaris elements take Polaris colors and sizes again: the build had escaped the token placeholder, so <code>--s-icon-*</code> properties stayed unresolved.',
          '<code>m-progress</code> and <code>m-badge</code> show <code>tone="caution"</code> in the caution color again instead of the default.',
          '<code>line-clamp</code> on <code>m-text</code> and <code>m-link</code> wraps inside <code>white-space: nowrap</code> parents and shrinks in flex rows.',
        ],
      ],
    ],
  },
  {
    version: '1.0.1',
    sections: [
      [
        'Breaking',
        [
          '<code>m-banner</code> now matches <code>s-banner</code> and only adds the magic tone. The color attributes (<code>background</code>, <code>text-color</code>, <code>secondary-text-color</code>, <code>icon-color</code>, <code>glyph-color</code>, <code>action-background</code>, <code>action-background-hover</code>, <code>action-background-active</code>, <code>dismiss-background</code>) are gone: use <code>Molaris.registerTone()</code> for custom colors.',
          'Removed <code>dismiss-label</code> from <code>m-banner</code>; the dismiss button is labeled "Dismiss", as in Polaris.',
          'A banner inside a popover no longer reduces its padding.',
        ],
      ],
      [
        'Added',
        [
          '<code>m-color-field</code>: the <code>s-color-field</code> twin with tones, an indicator, loading and an optional <code>eyedropper</code> that picks a color from the screen (where the browser supports it).',
          '<code>m-date-field</code>: the <code>s-date-field</code> twin with tones, an indicator and loading. Like Polaris it shows the date in the user\'s language ("24 tháng 12, 2025") and switches to YYYY-MM-DD while editing, part by part with the arrow keys.',
          '<code>m-card</code>: a card with the look of <code>s-section</code> and the API of the old Polaris Card: a heading, a header slot for actions, a footer slot for buttons and a subdued background. It lines up with <code>s-section</code> in a page or aside, and stays a full card wherever it sits.',
          '<code>m-checkbox</code>: the <code>s-checkbox</code> twin with tones and loading.',
          '<code>m-text</code> and <code>m-link</code>: the <code>s-text</code> and <code>s-link</code> twins with <code>line-clamp</code>, as <code>s-heading</code> and <code>s-paragraph</code> have, so a long product name stays on one line in a table cell.',
        ],
      ],
      [
        'Changed',
        [
          'The playground remembers only light or dark, the canvas background and whether code shows. The component and device start fresh, or from the link.',
        ],
      ],
      [
        'Fixed',
        [
          'The Enter hint of <code>m-choice-list</code> no longer scrolls the page when the list appears.',
        ],
      ],
    ],
  },
  {
    version: '1.0.0',
    note: 'First stable release',
    sections: [
      [
        'Added',
        [
          'Companion <code>m-*</code> elements for 16 Polaris components, plus <code>m-tone-context</code>.',
          'Opt-in additions: the <code>magic</code> tone, change indicators, a loading state, anchored <code>m-popover</code>, the <code>m-choice-list</code> list variant and Index-style filters in <code>m-search-field</code>.',
          'Search filters stay on one scrolling line (<code>filter-overflow</code>), with a configurable clear button (<code>clear-button</code>) and a cancelable <code>clear</code> event.',
          'Polaris scrollbars in <code>m-popover</code> and <code>m-text-area</code>, through the shared <code>scrollbarCss()</code> helper.',
          'CDN build, ESM package, Custom Elements Manifest and JSX types.',
          'Docs site and a side-by-side playground.',
        ],
      ],
    ],
  },
  {
    version: '1.0.0-rc.3',
    sections: [
      [
        'Changed',
        [
          'Chips no longer take <code>disclosure</code>. Banners inside a popover use tighter padding, as Polaris does.',
        ],
      ],
    ],
  },
  {
    version: '1.0.0-rc.2',
    sections: [
      [
        'Added',
        [
          '<code>m-popover</code> and <code>m-choice-list</code>.',
          '<code>m-search-field</code> filter chips, a pending filter, <code>controls</code> and <code>pendingcancel</code>.',
          '<code>scrollbarCss()</code>, <code>filter-overflow</code> and <code>clear-button</code>.',
        ],
      ],
      [
        'Fixed',
        ['A long row of filters no longer widens the search field inside grid and flex layouts.'],
      ],
    ],
  },
  {
    version: '1.0.0-rc.1',
    sections: [
      [
        'Changed',
        ['Package links point at the GitHub repository. Added a Shopify theme integration guide.'],
      ],
    ],
  },
  {
    version: '1.0.0-rc.0',
    sections: [
      [
        'Added',
        [
          'First release candidate: TypeScript library, CDN and ESM builds, types and the playground.',
        ],
      ],
    ],
  },
];

// ---------------------------------------------------------------------------------------------------------
// Held back from the release (src/preview.ts): their entries stay above, but every page, the playground
// catalog, the search index and the llms files leave them out. Empty the list when they ship.
// ---------------------------------------------------------------------------------------------------------
export const HELD_BACK = ['field', 'toolbar', 'toolbar-group', 'toolbar-button'];
(function applyHeldBack() {
  const held = new Set(HELD_BACK);
  const tags = new Set(HELD_BACK.map((n) => `m-${n}`));
  for (const g of GROUPS) {
    const kept = g[1].filter((n) => !held.has(n));
    g[1].splice(0, g[1].length, ...kept);
  }
  for (let i = PATTERNS.length - 1; i >= 0; i--) {
    if ((PATTERNS[i].uses || []).some((t) => tags.has(t))) PATTERNS.splice(i, 1);
  }
  for (const n of HELD_BACK) {
    delete ABOUT[n];
    delete EXAMPLES[n];
    delete PREVIEW[n];
  }
})();

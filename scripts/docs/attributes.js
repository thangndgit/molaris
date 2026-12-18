// Docs metadata the manifest doesn't carry: what each attribute does, the values it takes and its default.
// ATTRS holds the shared meaning; `tag:attr` keys override it for one element. Values are HTML-ready.
// The generator fills Description / Values / Default from here, so the API tables are never empty.

const FIELD_TONES =
  '<code>auto</code>, <code>info</code>, <code>success</code>, <code>warning</code>, <code>critical</code>, <code>magic</code>, or a tone from <code>Molaris.registerTone()</code>';
const TEXT_TONES =
  '<code>auto</code>, <code>neutral</code>, <code>info</code>, <code>success</code>, <code>caution</code>, <code>warning</code>, <code>critical</code>';
const SIZE =
  'A length (<code>240px</code>, <code>20rem</code>, <code>100%</code>) or <code>auto</code>';

export const ATTRS = {
  // ---- shared field attributes (Polaris) ----
  label: { desc: 'The visible label. Also the accessible name, so set it even when you hide it.' },
  'label-accessibility-visibility': {
    values: '<code>visible</code>, <code>exclusive</code>',
    def: 'visible',
    desc: '<code>exclusive</code> hides the label visually and keeps it for screen readers.',
  },
  name: { desc: 'The name the value is submitted under in a form.' },
  value: { desc: 'The current value. Setting it replaces what the user typed.' },
  'default-value': { desc: 'The starting value, restored when the form resets.' },
  placeholder: { desc: "Hint text while empty. Don't use it instead of a label." },
  disabled: { def: 'false', desc: 'Not editable, not focusable and not submitted.' },
  'read-only': { def: 'false', desc: 'Not editable, but focusable and submitted.' },
  required: { def: 'false', desc: "The form doesn't submit while it is empty." },
  details: { desc: 'Help text below the field, linked with <code>aria-describedby</code>.' },
  error: {
    desc: 'An error message below the field. It also marks the field invalid and replaces <code>details</code>.',
  },
  icon: { values: 'A Polaris icon name', desc: 'An icon at the start of the field.' },
  autocomplete: {
    values:
      '<code>on</code>, <code>off</code> or an autofill token (<code>email</code>, <code>name</code>…)',
    desc: "Browser autofill, as on a native input. Off by default on every field, so suggestions never cover the admin's own menus.",
  },
  prefix: { desc: 'Text before the value inside the field, such as a unit.' },
  suffix: { desc: 'Text after the value inside the field, such as a unit.' },
  'max-length': { values: 'A number', desc: 'The most characters the field takes.' },
  'min-length': { values: 'A number', desc: 'The fewest characters the form accepts.' },
  min: { values: 'A number', desc: 'The lowest value the form accepts.' },
  max: { values: 'A number', desc: 'The highest value the form accepts.' },
  step: {
    values: 'A number',
    def: '1',
    desc: 'How much the arrow keys and step buttons change the value.',
  },
  'input-mode': {
    values: '<code>decimal</code>, <code>numeric</code>',
    def: 'decimal',
    desc: 'Which on-screen keyboard touch devices show.',
  },
  'currency-code': {
    values: 'An ISO 4217 code (<code>VND</code>, <code>USD</code>…)',
    desc: 'The currency shown next to the amount.',
  },
  rows: { values: 'A number', def: '2', desc: 'The visible lines before the area grows.' },
  'accessibility-label': {
    desc: 'An accessible name when there is no visible text, or to replace it for screen readers.',
  },

  // ---- Molaris field additions ----
  tone: {
    values: FIELD_TONES,
    def: 'auto',
    desc: 'Washes the field in a tone. Use <code>magic</code> for values AI filled in.',
  },
  indicator: {
    def: 'false',
    desc: 'A small badge in the corner that marks the value as changed or AI-filled. Shows only with a tone.',
  },
  'indicator-label': {
    desc: 'What the indicator says to screen readers and in its tooltip, such as "Filled by AI".',
  },
  suggested: {
    def: 'false',
    desc: 'Marks the value as a suggestion the user has not taken yet, such as an AI fill. The border turns dashed and two buttons replace the end of the box: a check accepts it (keeps the value, fires <code>suggestionaccept</code>) and an × dismisses it (fires <code>suggestiondismiss</code>, then puts back the earlier value if you used <code>suggest()</code>). Editing the value also accepts it. Both clear the attribute. Hidden while the field is disabled, read-only or loading. Pair it with <code>tone="magic"</code>.',
  },
  loading: {
    def: 'false',
    desc: 'Freezes the element while work runs: it dims under a sheen, ignores input and sets <code>aria-busy</code>.',
  },

  // ---- choice ----
  checked: { def: 'false', desc: 'Whether it is checked.' },
  'default-checked': {
    def: 'false',
    desc: 'The starting checked state, restored when the form resets.',
  },
  indeterminate: {
    def: 'false',
    desc: 'Shows a dash for a mixed state, such as a "select all" with some rows picked.',
  },
  'default-indeterminate': {
    def: 'false',
    desc: 'The starting mixed state, restored when the form resets.',
  },
  multiple: {
    def: 'false',
    desc: 'Checkboxes instead of radio buttons, so several values can be picked.',
  },

  // ---- color and date ----
  alpha: { def: 'false', desc: 'Adds transparency: the value becomes <code>#RRGGBBAA</code>.' },
  eyedropper: {
    def: 'false',
    desc: 'Adds a button that picks a color from anywhere on the screen. It shows only where the browser supports it (Chrome and Edge on desktop).',
  },
  allow: {
    values:
      'Dates or ranges: <code>2026-12-01</code>, <code>2026-12-01--2026-12-24</code>, comma separated',
    desc: 'Only these dates can be picked.',
  },
  disallow: {
    values: 'Dates or ranges, as <code>allow</code>',
    desc: "These dates can't be picked.",
  },
  'allow-days': {
    values: 'Weekdays: <code>mon</code> … <code>sun</code>, comma separated',
    desc: 'Only these weekdays can be picked.',
  },
  'disallow-days': {
    values: 'Weekdays, as <code>allow-days</code>',
    desc: "These weekdays can't be picked.",
  },
  'default-view': {
    values: 'A month: <code>2026-12</code>',
    desc: 'The month the calendar opens on when there is no value.',
  },

  // ---- banner ----
  heading: { desc: 'The bold first line.' },
  dismissible: {
    def: 'false',
    desc: 'Adds a close button. Closing fires <code>dismiss</code>, which you can cancel.',
  },
  hidden: { def: 'false', desc: 'Hides the element.' },

  // ---- badge, progress ----
  size: { desc: 'The size.' },
  'show-value': { def: 'false', desc: 'Shows the percentage next to the label.' },

  // ---- search ----
  controls: {
    values: 'An element ID',
    desc: 'The popover the query drives. The input becomes a combobox and arrow keys move through an <code>m-choice-list variant="list"</code> inside it.',
  },
  'filter-overflow': {
    values: '<code>scroll</code>, <code>wrap</code>',
    def: 'scroll',
    desc: 'With filter chips: <code>scroll</code> keeps them on one line that scrolls sideways, <code>wrap</code> lets the field grow.',
  },
  'clear-button': {
    values: '<code>auto</code>, <code>focus</code>, <code>none</code>',
    def: 'auto',
    desc: '<code>auto</code> shows it while there is a query, and with filters also while focused.',
  },

  // ---- choice list ----
  variant: {
    values: '<code>auto</code>, <code>list</code>',
    def: 'auto',
    desc: '<code>list</code> is the admin filter list. Its rows take focus like the radios and checkboxes of the default variant: Tab reaches the picked row of a single list (every row of a multiple one), the arrow keys move between rows, and Space or Enter picks. A list a search field drives stays out of the tab order.',
  },
  'enter-hint': { desc: 'The key hint shown on the active row in the list variant.' },

  // ---- chips ----
  removable: { def: 'false', desc: 'Adds a remove button. Removing fires <code>remove</code>.' },
  'remove-label': { def: 'Remove', desc: 'The accessible name of the remove button.' },
  'remove-on-hover': { def: 'false', desc: 'The remove button shows only on hover and focus.' },
  gap: {
    values: '<code>base</code>, <code>none</code>',
    def: 'base',
    desc: '<code>none</code> joins the chips into one token, such as "Status is" + "Active".',
  },

  // ---- popover ----
  open: {
    def: 'false',
    desc: 'Whether it is open. It is the source of truth: commands, light dismissal and methods all set it.',
  },
  anchor: {
    values: 'An element ID',
    desc: 'Positions the popover against this element instead of the one that opened it.',
  },
  placement: {
    values:
      '<code>bottom-start</code>, <code>bottom</code>, <code>bottom-end</code>, <code>top-start</code>, <code>top</code>, <code>top-end</code>',
    def: 'bottom-start',
    desc: 'Where it opens. It flips when there is no room.',
  },
  dismiss: {
    values: '<code>auto</code>, <code>none</code>',
    def: 'auto',
    desc: '<code>auto</code> closes on Escape or a press outside; <code>none</code> closes only by command.',
  },
  'inline-size': {
    values: `${SIZE}, or <code>anchor</code>`,
    def: 'auto',
    desc: "The width. <code>anchor</code> matches the anchor's width.",
  },
  'min-inline-size': { values: SIZE, desc: 'The narrowest it gets.' },
  'max-inline-size': { values: SIZE, desc: 'The widest it gets.' },
  'block-size': { values: SIZE, def: 'auto', desc: 'The height.' },
  'min-block-size': { values: SIZE, desc: 'The shortest it gets.' },
  'max-block-size': { values: SIZE, desc: 'The tallest it gets before it scrolls.' },

  // ---- text, link ----
  type: {
    values:
      '<code>generic</code>, <code>strong</code>, <code>address</code>, <code>redundant</code>',
    def: 'generic',
    desc: 'The meaning, which picks the HTML element. <code>strong</code> marks importance without adding weight, as in Polaris.',
  },
  color: {
    values: '<code>base</code>, <code>subdued</code>',
    def: 'base',
    desc: 'The text color within the tone.',
  },
  'font-size': {
    values:
      '<code>auto</code>, <code>small-200</code>, <code>small</code>, <code>base</code>, <code>large</code>',
    def: 'auto',
    desc: 'The size; <code>auto</code> inherits it.',
  },
  'font-weight': {
    values:
      '<code>auto</code>, <code>base</code>, <code>medium</code>, <code>semibold</code>, <code>bold</code>',
    def: 'auto',
    desc: 'The weight; <code>auto</code> inherits it.',
  },
  'font-variant-numeric': {
    values: '<code>auto</code>, <code>normal</code>, <code>tabular-nums</code>',
    def: 'auto',
    desc: '<code>tabular-nums</code> lines digits up in columns.',
  },
  'accessibility-visibility': {
    values: '<code>visible</code>, <code>hidden</code>, <code>exclusive</code>',
    def: 'visible',
    desc: '<code>hidden</code> hides it from screen readers; <code>exclusive</code> shows it only to them.',
  },
  dir: {
    values: '<code>ltr</code>, <code>rtl</code>, <code>auto</code>',
    desc: 'The text direction, for text in another script.',
  },
  lang: {
    values: 'A language tag',
    desc: 'The language of the text, so screen readers pronounce it right.',
  },
  'line-clamp': {
    values: 'A number',
    desc: 'Cuts the text after this many lines with an ellipsis, as <code>s-heading</code> and <code>s-paragraph</code> do. Polaris <code>s-text</code> and <code>s-link</code> have no clamp.',
  },
  'interest-for': {
    values: 'An element ID',
    desc: 'Shows that element, such as a tooltip, on hover and focus.',
  },
  href: { desc: 'Where it goes. Without it, a link renders a button.' },
  target: {
    values: '<code>auto</code>, <code>_blank</code>, <code>_self</code>…',
    def: 'auto',
    desc: 'Where the link opens. <code>auto</code> opens other sites in a new tab.',
  },
  download: { desc: 'Downloads the target instead of opening it, under this file name.' },
  'command-for': {
    values: 'An element ID',
    desc: 'The element the command acts on, such as a popover or modal.',
  },
  command: {
    values: '<code>--toggle</code>, <code>--show</code>, <code>--hide</code>, <code>--auto</code>…',
    def: '--auto',
    desc: 'What happens to <code>command-for</code> when pressed.',
  },
};

export const OVERRIDES = {
  'm-choice-list:variant': {
    values: '<code>auto</code>, <code>list</code>',
    def: 'auto',
    desc: '<code>list</code> is the admin filter list. An <code>s-divider</code> between choices starts a new group, with a line above it.',
  },
  'm-choice-list:check-placement': {
    values: '<code>start</code>, <code>end</code>, <code>none</code>',
    def: 'start',
    desc: 'Single lists in the <code>list</code> variant: where the check of the picked row goes. <code>end</code> puts it after the text, <code>none</code> hides it and the picked row keeps its fill, as in the date picker presets. Multiple lists always show checkboxes at the start.',
  },
  'm-select-trigger:text-align': {
    values: '<code>start</code>, <code>center</code>, <code>end</code>',
    def: 'start',
    desc: 'How the value text lines up. <code>center</code> centers it on the whole box, not on the space left by the face, the icon, the prefix and the arrow.',
  },
  'm-select-trigger:value': {
    desc: 'The chosen value, submitted with the form. Setting it fires no events; call <code>commit()</code> when the user confirms a choice.',
  },
  'm-select-trigger:display-value': {
    desc: 'The text the field shows for the value, such as the name of the picked choice. Without it, the value itself. The field holds no options, so pass it, or call <code>commit(value, displayValue)</code>.',
  },
  'm-select-trigger:command-for': {
    desc: 'The surface to open: an <code>s-modal</code>, <code>m-popover</code> or <code>s-popover</code> ID. Without it, handle <code>click</code> yourself.',
  },
  'm-select-trigger:command': {
    def: '--toggle',
    desc: 'The command sent to <code>command-for</code> on click, Enter, Space and the arrow keys.',
  },
  'm-select-trigger:popup': {
    values:
      '<code>dialog</code>, <code>listbox</code>, <code>menu</code>, <code>grid</code>, <code>tree</code>',
    def: 'dialog',
    desc: 'What the surface is, for <code>aria-haspopup</code>. Use <code>listbox</code> for a list of options in a popover.',
  },
  'm-select-trigger:expanded': {
    def: 'false',
    desc: "Set while the surface is open. It follows the surface's show and hide events; set it yourself for a surface you open from <code>click</code>.",
  },
  'm-popover:trigger': {
    values: '<code>click</code>, <code>hover</code>',
    def: 'click',
    desc: '<code>hover</code> also opens it while the pointer rests on the activator (the <code>anchor</code> element, else the parent) or keyboard focus is inside it.',
  },
  'm-popover:show-delay': {
    def: '120',
    desc: 'Milliseconds the pointer rests before it opens on hover.',
  },
  'm-popover:hide-delay': {
    def: '160',
    desc: 'Milliseconds after the pointer leaves both the activator and the popover before it closes, so the pointer can cross the gap.',
  },
  'm-badge:size': {
    values: '<code>base</code>, <code>large</code>, <code>large-100</code>',
    def: 'base',
  },
  'm-badge:tone': {
    values:
      '<code>auto</code>, <code>neutral</code>, <code>info</code>, <code>success</code>, <code>caution</code>, <code>warning</code>, <code>critical</code>, <code>magic</code>',
    desc: 'The color. <code>magic</code> marks something AI made.',
  },
  'm-badge:icon': { desc: 'An icon before the text.' },
  'm-progress:size': {
    values: '<code>small</code>, <code>base</code>, <code>large</code>',
    def: 'base',
    desc: "The bar's thickness.",
  },
  'm-progress:tone': {
    values:
      '<code>auto</code>, <code>info</code>, <code>success</code>, <code>critical</code>, <code>magic</code>',
    desc: 'The bar color.',
  },
  'm-progress:label': { desc: 'A visible label above the bar.' },
  'm-banner:tone': {
    values:
      '<code>auto</code>, <code>info</code>, <code>success</code>, <code>warning</code>, <code>critical</code>, <code>magic</code>, or a registered tone',
    desc: 'The color and icon. <code>critical</code> also makes it an alert.',
  },
  'm-text:tone': { values: TEXT_TONES, desc: 'The text color.' },
  'm-text:color': { values: '<code>base</code>, <code>subdued</code>' },
  'm-link:tone': {
    values: '<code>auto</code>, <code>neutral</code>, <code>critical</code>',
    desc: 'The link color.',
  },
  'm-tone-context:tone': {
    desc: 'The tone every Molaris element inside takes, unless it sets its own.',
  },
  'm-clickable-chip:tone': { desc: 'The chip color. Filter values use <code>info</code>.' },
  'm-clickable-chip:icon': { desc: 'An icon before the text.' },
  'm-clickable-chip:loading': { desc: 'Shows a spinner instead of the icon and ignores presses.' },
  'm-checkbox:tone': {
    desc: 'Colors the box when checked, and on hover. Use <code>magic</code> for boxes AI ticked.',
  },
  'm-checkbox:loading': {
    desc: 'The box becomes a small spinner while work runs, and the row ignores presses (<code>aria-busy</code>).',
  },
  'm-checkbox:value': { def: 'on', desc: 'The value submitted while checked.' },
  'm-choice:tone': {
    desc: 'Colors the circle when checked, and on hover. Use <code>magic</code> for an option AI picked.',
  },
  'm-choice:loading': {
    desc: 'The circle becomes a small spinner while work runs, and the row ignores presses (<code>aria-busy</code>). The arrow keys skip it.',
  },
  'm-choice:value': { def: 'on', desc: 'The value submitted while checked.' },
  'm-choice:name': {
    desc: 'Groups choices: the same name in the same document or shadow root, and the same form, is one group. Without it a choice stands alone.',
  },
  'm-choice:checked': {
    desc: 'Checked at first. Checking a choice, by click, keys or the property, unchecks the others in its group.',
  },
  'm-choice:required': {
    desc: 'On any choice of a group: the group is invalid (<code>valueMissing</code>) until one is checked.',
  },
  'm-choice:error': {
    desc: 'An error under the choice, and a red circle. For a group, set it on the last choice.',
  },
  'm-search-field:icon': {
    desc: 'Replaces the search icon. <code>s-search-field</code> has no icon prop.',
  },
  'm-choice-list:label': { desc: 'The group label (a legend).' },
  'm-choice-list:tone': { desc: 'Colors checked choices.' },
  'm-text-area:rows': { def: '2' },
  'm-color-field:value': {
    desc: 'A hex color: <code>#RRGGBB</code>, or <code>#RRGGBBAA</code> with <code>alpha</code>.',
  },
  'm-date-field:value': {
    desc: 'A date: <code>YYYY-MM-DD</code>. That is what forms submit; the field shows it as a long date in the user\'s language ("December 24, 2025") until it is edited.',
  },
  'm-card:heading': {
    desc: 'The heading, inside the card at the top of it, with the actions at the end of the same row.',
  },
  'm-card:padding': {
    values: '<code>base</code>, <code>none</code>',
    def: 'base',
    desc: '<code>base</code> pads 12px on mobile and 16px on desktop. <code>none</code> lets content such as a table reach the edges; the header and footer keep their padding.',
  },
  'm-card:background': {
    values: '<code>base</code>, <code>subdued</code>',
    def: 'base',
    desc: '<code>subdued</code> uses the secondary surface, for less important content.',
  },
  'm-card:accessibility-label': {
    desc: 'Names the region for screen readers instead of the heading.',
  },
  'm-card:media-placement': {
    values: '<code>start</code>, <code>top</code>, <code>end</code>',
    def: 'start',
    desc: 'Where the <code>media</code> slot goes. <code>start</code>: edge to edge beside the content, 40% of the card, as the old MediaCard; when the card itself is narrower than 490px (the Polaris sm breakpoint) it goes on top. <code>top</code>: edge to edge above the content, at 16:9. <code>end</code>: inside the padding after the content, 100px wide, as the old CalloutCard illustration. Change the size with <code>--m-card-media-inline-size</code>, <code>--m-card-media-block-size</code> (the least height for <code>start</code>) and <code>--m-card-media-aspect-ratio</code> (for <code>top</code>). An <code>s-image</code> in a filled box (<code>start</code>, <code>top</code>) is cropped to cover it unless it sets <code>objectFit</code>.',
  },
  'm-card:dismissible': {
    def: 'false',
    desc: 'Adds a close button on the top end corner, placed as on <code>m-banner</code>: a small raised chip that shows on hover or focus, and always on touch screens. Closing fires <code>dismiss</code>, which you can cancel; otherwise the card hides and fires <code>afterhide</code>.',
  },
  'm-sortable-list:label': {
    desc: 'Names the list for screen readers, such as "Columns".',
  },
  'm-sortable-list:disabled': {
    desc: 'Nothing can be dragged or moved with the keys, the handles leave the tab order and every row is drawn disabled, as Polaris draws disabled fields. Buttons in the end slots keep working, so disable them too when they should not.',
  },
  'm-sortable-list:handle-placement': {
    values: '<code>center</code>, <code>top</code>',
    def: 'center',
    desc: 'Where every item puts its drag handle. <code>top</code> lines the handle up with the first line of the row, for rows that are blocks, such as an option with fields under its name. An item can set its own.',
  },
  'm-sortable-list:padding': {
    values: '<code>none</code>, <code>small</code>, <code>base</code>',
    def: 'none',
    desc: 'Pads every row, the handle included, like a card section: for a list that fills an <code>m-card padding=\"none\"</code>, with an <code>s-divider</code> between the rows (add <code>gap="none"</code>, so the rows meet the dividers and no strip is left outside the hover fill). Padded rows are blocks, so they don\'t take the hover fill. An item can set its own.',
  },
  'm-sortable-list:gap': {
    values: 'The Polaris spacing scale',
    def: 'small-500',
    desc: 'Space between the rows, on the Polaris spacing scale as <code>s-stack</code> takes it: <code>none</code>, <code>small-500</code> to <code>small-100</code>, <code>small</code>, <code>base</code>, <code>large</code> to <code>large-500</code>. For rows of text fields, <code>small-200</code> keeps them apart.',
  },
  'm-sortable-item:value': {
    desc: "Identifies the item in the list's <code>values</code> and in the <code>change</code> event.",
  },
  'm-sortable-item:locked': {
    desc: "The item can't be moved, and no other item moves past it, so it keeps its place, such as a first column that always stays first. Its handle is greyed out, so it reads as fixed before anyone tries to move it.",
  },
  'm-sortable-item:clickable': {
    def: 'false',
    desc: 'The whole row is one target, as <code>s-clickable</code>: it takes the hover and pressed fills, and a click anywhere on it but the handle, the end slot and controls inside it fires <code>activate</code>. Its label becomes a button after the handle in the tab order, so Enter and Space fire it too. Use it for a row that opens, such as an option that opens into its editor; remove it while the row is open.',
  },
  'm-sortable-item:accessibility-label': {
    desc: "Names the item for screen readers, in its handle and in the announced position, when the row holds more than its name, such as a text field or an editor. Without it, the row's text is used.",
  },
  'm-sortable-item:handle-placement': {
    values: '<code>center</code>, <code>top</code>',
    def: "the list's",
    desc: 'Where the drag handle sits: in the middle of the row, or on its first line of text. Overrides the list.',
  },
  'm-sortable-item:padding': {
    values: '<code>none</code>, <code>small</code>, <code>base</code>',
    def: "the list's",
    desc: 'Pads the row, the handle included. Overrides the list.',
  },
  'm-collapsible:heading': {
    desc: 'The text of the row. For richer content, put it in the <code>heading</code> slot.',
  },
  'm-collapsible:open': {
    desc: 'Shows the content. It reflects, so read or set it like <code>&lt;details open&gt;</code>.',
  },
  'm-collapsible:name': {
    desc: 'Collapsibles with the same name, in the same document or shadow root, open one at a time.',
  },
  'm-collapsible:heading-level': {
    values: '<code>1</code> to <code>6</code>',
    def: '3',
    desc: 'The heading level screen readers announce for the row.',
  },
  'm-collapsible:disabled': {
    desc: "The row can't be opened or closed.",
  },
  'm-tabs:value': {
    desc: 'The value of the selected tab. It reflects when the user picks a tab, and setting it selects that tab without firing <code>change</code>. With no value, the first enabled tab is selected. A tab with no value is known by its position, from <code>0</code>.',
  },
  'm-tabs:variant': {
    values:
      '<code>pill</code>, <code>segmented</code>, <code>outline</code>, <code>underline</code>',
    def: 'pill',
    desc: '<code>pill</code> fills the selected tab, as the views above admin tables. <code>underline</code> draws a hairline under the row and a bar under the selected tab, which slides to the next one; it suits tabs at the top of a card. <code>segmented</code> sets the tabs in a rounded track and raises the selected one, for a few short views. <code>outline</code> borders every tab and fills the selected one dark, like chips. Tabs are 44px tall on phones and compact on desktop, as Polaris buttons.',
  },
  'm-tabs:accessibility-label': {
    desc: 'Names the row of tabs for screen readers, such as "Customer views".',
  },
  'm-tab:value': {
    desc: 'Matches the <code>m-tab-panel</code> with the same value, and becomes the value of <code>m-tabs</code> when the tab is selected.',
  },
  'm-tab:disabled': {
    desc: 'The tab can not be selected and the arrow keys skip it. In the More menu it shows greyed out.',
  },
  'm-tab-panel:value': {
    desc: 'Shows while the tab with the same value is selected. Without one, panels match tabs by position.',
  },
};

// One line on when to reach for the element, shown under its description.
export const USAGE = {
  'button-select':
    'For a short list of options in a settings column, such as alignment or size, where buttons read faster than a select but may not always fit. For a long list, use <code>m-select</code>; for a choice with descriptions, use <code>m-choice-list</code>.',
  'range-field':
    'For a value in a known range that people tune by eye, such as a corner radius, a font size or an opacity. For any number, use <code>m-number-field</code>.',
  'time-field':
    'For a time of day, such as opening hours or a pickup slot. For a date, use <code>m-date-field</code>; for both, put the two side by side.',
  field:
    'For an input Polaris has no field for: a value with a unit menu, a code with copy and refresh buttons, or an editor with a toolbar. For plain text, use <code>m-text-field</code>.',
  toolbar:
    'For the formatting bar of an editor, or a row of tools above a canvas. For page actions, use buttons.',
  'toolbar-group':
    'To group related toolbar buttons, such as text styles or alignment, and set them apart from the next group.',
  'toolbar-button':
    "Inside <code>m-toolbar</code>. Use <code>toggle</code> for marks that are on or off (a click flips <code>pressed</code>; set it from your editor's selection to keep it in step), and <code>disclosure</code> with <code>command-for</code> for a menu.",
  'text-field':
    'Use it wherever you would use <code>s-text-field</code> and need to show which values AI filled in, which changed, or that a value is loading.',
  'text-area': 'For longer copy AI writes or edits, such as descriptions and SEO text.',
  select:
    'For a choice AI suggests, such as a category or product type, while it is being worked out or once it is set.',
  'number-field': 'For quantities and measurements AI suggests.',
  'money-field': 'For prices AI suggests, or that a bulk edit changes.',
  'email-field': 'For an email address filled in from elsewhere.',
  'url-field': 'For a link or handle that is generated or changed.',
  'password-field':
    'Matches <code>s-password-field</code>, with loading and a tone for consistency inside a form.',
  'color-field':
    'For colors AI picks, such as a swatch, or that the merchant picks from the screen.',
  'date-field': 'For dates AI suggests, such as a publish or sale date.',
  checkbox: 'For options AI ticked, or that save as soon as they change.',
  choice:
    "When the options of one choice sit apart, each with its own preview or content, such as a setup guide, so <code>s-choice-list</code> can't hold them. For a single on/off option, use <code>m-checkbox</code>.",
  'tone-context':
    'When a whole group of fields was filled the same way: set the tone once on the wrapper.',
  'search-field': 'For Index-page search with filter chips, as in the admin product list.',
  'choice-list':
    'For filter menus: the list variant gives rows you move through with the arrow keys.',
  'clickable-chip': 'For filter values and tokens, alone or inside a search field.',
  'clickable-chip-group': 'To join a filter key and its values into one token.',
  banner:
    'Use it to tell merchants what AI did. For other banners, <code>s-banner</code> is enough.',
  badge: 'For a status AI set, or a status that is still loading.',
  progress: 'For progress of a long job, such as a bulk fill, with a label and value.',
  popover:
    'When the popover has to line up with an element other than the one that opened it, open above it, or open on hover, such as a product card over a thumbnail.',
  'select-trigger':
    'When a choice needs more than a native list, such as swatches, layouts with previews or a filter, but should still look like a select in the form.',
  text: 'When a long name has to stay on one line, such as in a table cell.',
  link: 'When a long link text has to stay on one line, such as a product name in a table.',
  'sortable-list':
    "When the order is the user's to set, such as table columns, steps or menu items. For a short list in a popover or a card.",
  'sortable-item':
    "Always inside <code>m-sortable-list</code>, one per row. Put an <code>s-clickable</code> with an <code>s-icon</code> in the <code>end</code> slot, or an <code>s-icon</code> in an <code>s-box</code> with the same padding, so every row's end is the same width.",
  collapsible:
    'For FAQs and long settings: questions or sections that open to show their content, with a status or summary beside the heading in the end slot. Polaris has no disclosure element.',
  tabs: 'To switch between views of one page, such as saved filters above a table, or between sections of a settings card. Without panels the tabs only switch: listen to <code>change</code> and render the view. With <code>m-tab-panel</code> children the content needs no script, and hidden panels keep their fields. To pick one value or filter for the same content, use a segmented <code>s-button-group</code>; to go to other pages, use links.',
  tab: 'Always a direct child of <code>m-tabs</code>. Put an <code>s-icon</code> in the <code>start</code> slot or an <code>s-badge</code> count in the <code>end</code> slot.',
  'tab-panel':
    'A direct child of <code>m-tabs</code>, one per tab, matched by <code>value</code>. Leave panels out when the app renders the view itself, such as a table that loads its rows.',
  card: 'When a section needs a footer with buttons, an Edit action in its header, or a subdued background. It lines up with <code>s-section</code>, so the two can sit side by side. It is always a full card, also nested or in the aside; for flat sub-sections, or the aside look with dividers, use <code>s-section</code>. With the <code>media</code> slot it is also the old MediaCard (an image beside or above the content) and CalloutCard (an illustration at the end); add <code>dismissible</code> for a close button.',
};

// What screen readers and keyboards get. Kept short; the element does the work.
export const A11Y = {
  'button-select':
    'The buttons are a <code>radiogroup</code> named by the label: one tab stop, <kbd>←</kbd> <kbd>→</kbd> move and pick, <kbd>Home</kbd> and <kbd>End</kbd> go to the ends. Icon-only options are named by their text. When it becomes a select, it is a native select with the same label.',
  'range-field':
    'Native range inputs do the work under the drawn slider, so the keys, touch and screen readers behave as they do for any slider: <kbd>←</kbd> <kbd>→</kbd> step, <kbd>Page Up</kbd> <kbd>Page Down</kbd> and <kbd>Home</kbd> <kbd>End</kbd> jump. Each thumb and number input is named by the label (with minimum and maximum for <code>dual</code>), and the value is read with its prefix and suffix. In the number inputs <kbd>↑</kbd> <kbd>↓</kbd> step, with <kbd>Shift</kbd> for ten steps.',
  'date-field':
    "The input is a <code>combobox</code> that opens a calendar dialog; focus stays in the input, which shows YYYY-MM-DD while it is open. As in <code>s-date-field</code>, <kbd>←</kbd> <kbd>→</kbd> select year, month or day, and <kbd>↑</kbd> <kbd>↓</kbd> step the selected part by one, skipping dates that aren't allowed, with the calendar following. <kbd>Page Up</kbd> and <kbd>Page Down</kbd> step a month (with <kbd>Shift</kbd> a year). <kbd>Tab</kbd> moves to the next part until the day. <kbd>Enter</kbd> commits and <kbd>Esc</kbd> restores. A whole date pasted in is taken and closes the calendar.",
  'color-field':
    'The swatch is a button that opens the color picker dialog, and so do a click in the input and <kbd>↓</kbd>. <kbd>Enter</kbd> commits what was typed, <kbd>Esc</kbd> closes, and leaving the field closes the picker. A whole color pasted in is taken and closes it.',
  'time-field':
    'The input is a <code>combobox</code> with a <code>listbox</code> of times: <kbd>↓</kbd> opens the picker, the arrow keys move through the grid (<kbd>↑</kbd> <kbd>↓</kbd> by a row), <kbd>Page Up</kbd> and <kbd>Page Down</kbd> turn the page, <kbd>Enter</kbd> picks and <kbd>Esc</kbd> closes it and keeps the value. Focus stays in the input while the picker is open.',
  field:
    'The label names the control: the field sets <code>aria-label</code> on it unless it has one, and <code>aria-invalid</code> while there is an error. Clicking the label or the empty box focuses the control. Give buttons in the end slot their own names.',
  toolbar:
    'A <code>toolbar</code> named by <code>accessibility-label</code>, with one tab stop: <kbd>←</kbd> <kbd>→</kbd> move between buttons (mirrored right to left), <kbd>Home</kbd> and <kbd>End</kbd> go to the ends, and disabled buttons are skipped.',
  'toolbar-group': 'A <code>group</code> named by <code>accessibility-label</code>.',
  'toolbar-button':
    'A button named by <code>accessibility-label</code> (also its tooltip). <code>toggle</code> adds <code>aria-pressed</code>; a menu button has <code>aria-haspopup</code> and <code>aria-expanded</code>.',
  field:
    'The label is the accessible name; <code>details</code> and <code>error</code> are linked with <code>aria-describedby</code>. The indicator\'s label is read with the field. While loading, the field is inert and <code>aria-busy</code>. While <code>suggested</code> is set, the end of the box holds two buttons labeled "Accept suggestion" and "Dismiss suggestion"; after either, focus goes back to the field.',
  'search-field':
    "With <code>controls</code>, the input is a combobox: arrow keys move the active row, Enter picks it, Escape closes. Each chip's remove button is labeled with the chip's text.",
  'choice-list':
    'Give it a <code>name</code>: as with <code>s-choice-list</code>, its radios are one group with one tab stop only when the list has one. In the list variant the rows are options that take focus: a single list is one tab stop, a multiple list stops on every row. Driven from <code>m-search-field</code>, focus stays in the input and the active row follows <code>aria-activedescendant</code>.',
  banner:
    'A <code>critical</code> banner is an alert; the others are status messages. The close button is labeled "Dismiss".',
  popover:
    'It renders in the top layer. Escape closes it and returns focus to what opened it. With <code>trigger="hover"</code>, keyboard focus opens it too, and the activator should be focusable.',
  'select-trigger':
    'A button with <code>aria-haspopup</code> from <code>popup</code> and <code>aria-expanded</code>, named by the label and the value. Enter, Space, ArrowDown and ArrowUp open the surface, and <code>s-modal</code> and <code>m-popover</code> return focus to it when they close. With <code>appearance="bare"</code>, set a <code>label</code>: it names the button.',
  progress:
    'A progressbar with its value; set <code>accessibility-label</code> when there is no visible label.',
  badge: 'Read as text. A loading badge is <code>aria-busy</code>.',
  choice:
    'A radio (<code>role="radio"</code>) with <code>aria-posinset</code> and <code>aria-setsize</code> for its group. Only one choice of a group is in the tab order: the checked one, else the first. The arrow keys move and select, wrapping and skipping disabled ones; Space selects. A checked choice can\'t be unchecked by the user.',
  checkbox:
    'A native checkbox inside: Space toggles it. While loading, the row is inert and <code>aria-busy</code>.',
  text: 'The clamp hides text visually only; screen readers read all of it.',
  link: 'The clamp hides text visually only; screen readers read all of it. Without <code>href</code> it is a button.',
  'sortable-list':
    'A list, named by <code>label</code>. After a move, a live region says the item\'s new position among the items shown, such as "Status, position 2 of 7".',
  'sortable-item':
    'A list item. The handle is a button named "Move <em>label</em>", described by the keys it takes: <kbd>↑</kbd> <kbd>↓</kbd> move the item one place, <kbd>Home</kbd> <kbd>End</kbd> to the ends of its run, and <kbd>Escape</kbd> cancels a drag. A locked handle is out of the tab order.',
  collapsible:
    'The row is a button inside a heading, with <code>aria-expanded</code> and <code>aria-controls</code>, as in the WAI-ARIA accordion pattern. Closed content is hidden from screen readers and the tab order.',
  tabs: 'The WAI-ARIA tabs pattern: the row is a <code>tablist</code> named by <code>accessibility-label</code>, and each tab has <code>aria-selected</code> and <code>aria-controls</code> pointing at its panel. The row is one tab stop: <kbd>←</kbd> <kbd>→</kbd> move and select (mirrored right to left), <kbd>Home</kbd> and <kbd>End</kbd> go to the first and last tab, and disabled tabs are skipped. More is a menu button: <kbd>↑</kbd> <kbd>↓</kbd> move through its items and <kbd>Esc</kbd> closes it.',
  tab: 'A <code>tab</code>, focusable only while selected. Its name is its text, badge included, so a count is read as part of it.',
  'tab-panel':
    'A <code>tabpanel</code> labelled by its tab, in the tab order, so keyboard and screen reader users reach its content right after the row.',
  card: 'A <code>section</code> named by its heading: level 2 at the top, level 3 nested. <code>accessibility-label</code> names it instead. The close button is labeled "Dismiss". Give an image in the <code>media</code> slot an empty <code>alt</code> when it only decorates.',
};

// Public methods, beyond the attributes.
const INPUT_METHODS = [
  ['focus()', 'Focuses the input.'],
  ['blur()', 'Removes focus.'],
  ['select()', 'Selects the text in the input.'],
  [
    'suggest(value)',
    'Shows <code>value</code> as a suggestion: remembers the current value, sets the new one and sets <code>suggested</code>. Dismissing then puts the remembered value back. Fires no <code>input</code> or <code>change</code>.',
  ],
];
export const METHODS = {
  'button-select': [
    ['currentLayout', 'The look in use: <code>buttons</code> or <code>select</code>.'],
  ],
  'range-field': [
    ['valueAsNumber', 'The value as a number (the start with <code>dual</code>).'],
    ['valueStart', 'With <code>dual</code>, the start of the range.'],
    ['valueEnd', 'With <code>dual</code>, the end of the range.'],
  ],
  'time-field': INPUT_METHODS,
  field: [
    [
      'control',
      'The first focusable element of the default slot: the control the label and the box focus.',
    ],
    ['focus()', 'Focuses the control.'],
  ],
  'text-field': INPUT_METHODS,
  'text-area': INPUT_METHODS,
  'number-field': [
    ...INPUT_METHODS,
    [
      'stepBy(direction)',
      'Steps the value by <code>step</code> up (<code>1</code>) or down (<code>-1</code>), kept within <code>min</code> and <code>max</code>, as the step buttons do. Fires <code>input</code> and <code>change</code>.',
    ],
  ],
  'money-field': INPUT_METHODS,
  'email-field': INPUT_METHODS,
  'url-field': INPUT_METHODS,
  'password-field': INPUT_METHODS,
  'search-field': INPUT_METHODS,
  'color-field': INPUT_METHODS,
  'date-field': INPUT_METHODS,
  select: [
    ['focus()', 'Focuses the select.'],
    ['blur()', 'Removes focus.'],
    [
      'suggest(value)',
      'Picks <code>value</code> as a suggestion: remembers the current choice, picks the new one and sets <code>suggested</code>. Dismissing puts the remembered choice back. Fires no <code>input</code> or <code>change</code>.',
    ],
  ],
  'select-trigger': [
    [
      'commit(value, displayValue?)',
      'Sets the value the user confirmed (and its text), then fires <code>input</code> and <code>change</code>.',
    ],
    [
      'suggest(value, displayValue?)',
      'Shows <code>value</code> (and its text) as a suggestion: remembers the current value and text, sets the new ones and sets <code>suggested</code>. Dismissing puts the remembered ones back. Fires no <code>input</code> or <code>change</code>.',
    ],
    ['focus()', 'Focuses the trigger.'],
    ['blur()', 'Removes focus.'],
  ],
  'choice-list': [
    [
      'move(delta)',
      'List variant: moves the active row by <code>delta</code> rows, wrapping and skipping disabled ones. Returns its <code>s-choice</code>. For an input that drives the list, as <code>m-search-field</code> does with <code>controls</code>.',
    ],
    [
      'pick()',
      'List variant: picks the active row, as Enter does. Returns whether a row was picked.',
    ],
    ['clearActive()', 'List variant: leaves no row active.'],
    [
      'activeOption',
      'List variant: the <code>s-choice</code> of the active row, or <code>null</code>. Read-only.',
    ],
  ],
  choice: [
    ['group()', 'The choices it is grouped with, itself included, in document order.'],
    ['selected', 'Alias of <code>checked</code>, for code written for <code>s-choice</code>.'],
    ['focus()', 'Focuses the choice.'],
    ['blur()', 'Removes focus.'],
  ],
  checkbox: [
    ['focus()', 'Focuses the checkbox.'],
    ['blur()', 'Removes focus.'],
  ],
  'clickable-chip': [
    ['focus()', 'Focuses the chip.'],
    ['blur()', 'Removes focus.'],
  ],
  banner: [
    [
      'dismiss()',
      'Closes the banner, as the close button does. Fires <code>dismiss</code> and <code>afterhide</code>.',
    ],
  ],
  card: [
    [
      'dismiss()',
      'Closes the card, as the close button does. Fires <code>dismiss</code> and <code>afterhide</code>.',
    ],
  ],
  'sortable-list': [
    [
      'move(item, index)',
      "Moves an item to an index, kept between the locked items around it, and returns where it landed. It doesn't fire <code>change</code>.",
    ],
    ['values', "The items' values in order. Set it to reorder the items."],
  ],
  collapsible: [
    ['show()', 'Opens it, and closes the others with the same name.'],
    ['hide()', 'Closes it.'],
    [
      'toggle(force?)',
      'Opens or closes it; with <code>force</code>, sets it. Fires <code>toggle</code> when the state changes.',
    ],
  ],
  tabs: [
    [
      'select(value)',
      'Selects the tab with this value, as setting <code>value</code> does. It does not fire <code>change</code>.',
    ],
  ],
  popover: [
    ['showOverlay()', 'Opens it.'],
    ['hideOverlay()', 'Closes it.'],
    ['toggleOverlay()', 'Opens or closes it.'],
    ['reposition()', 'Positions it again, after its anchor moves.'],
  ],
};

export const FIELD_KEYS = [
  'text-field',
  'text-area',
  'select',
  'select-trigger',
  'number-field',
  'money-field',
  'email-field',
  'url-field',
  'password-field',
  'color-field',
  'date-field',
];

// What each event means. The manifest lists event names; these explain them.
export const EVENTS = {
  input: 'Each change to the value as the user types or picks.',
  change: 'The value was committed: on blur after typing, or right after a pick.',
  focus: 'The field got focus.',
  blur: 'The field lost focus.',
  invalid: "The typed value isn't a valid date, or isn't allowed.",
  viewchange: 'The calendar moved to another month.',
  dismiss:
    'The close button was pressed. Cancel it (<code>preventDefault()</code>) to keep the banner open.',
  afterhide: 'It finished hiding, after its exit animation.',
  pendingcancel: 'A half-typed filter (a key without a value) was dropped.',
  clear:
    'The clear button was pressed. Cancel it to keep the query and filters; otherwise every removable chip fires <code>remove</code>.',
  click: 'The link or button was pressed.',
  remove: 'The remove button was pressed. Drop the chip from your state.',
  show: 'It is about to open.',
  aftershow: 'It finished opening.',
  hide: 'It is about to close.',
  toggle: 'It opened or closed.',
  'm-card:dismiss':
    'The close button was pressed. Cancel it (<code>preventDefault()</code>) to keep the card.',
  'm-card:afterhide': 'The card was hidden, after <code>dismiss</code>.',
  'm-tabs:change':
    'The user picked a tab, by click, keys or the More menu. <code>detail.value</code> is the new value and <code>detail.previous</code> the old one.',
  'm-sortable-item:activate':
    'A <code>clickable</code> row was clicked, or Enter or Space was pressed on it. It bubbles, so the list or a parent can listen once.',
  'm-sortable-list:change':
    'The user moved an item, by dragging or with the keys. <code>detail</code> has the <code>item</code>, its <code>from</code> and <code>to</code> index and the new <code>values</code>.',
  suggestionaccept:
    "The suggestion was taken: the check button was pressed, or the user edited the value. <code>detail.edited</code> is <code>true</code> when it was an edit. The value stays. Save it as the user's own.",
  suggestiondismiss:
    'The × button was pressed. Unless you cancel it (<code>preventDefault()</code>), <code>suggested</code> clears and, after <code>suggest()</code>, the earlier value comes back. Without <code>suggest()</code>, restore the value yourself here.',
  activechange:
    'List variant: the active row changed, from the arrow keys or the pointer. Read <code>activeOption</code>.',
};
// Fields that forward their inner input's events (the manifest leaves them out).
export const FIELD_EVENTS = ['input', 'change'];
// Other elements that fire events the manifest leaves out.
export const EXTRA_EVENTS = {
  checkbox: ['input', 'change'],
  choice: ['input', 'change'],
  'choice-list': ['input', 'change', 'activechange'],
  'button-select': ['input', 'change', 'layoutchange'],
  'range-field': ['input', 'change', 'invalid'],
  'time-field': ['input', 'change', 'invalid'],
};

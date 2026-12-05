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
    desc: '<code>list</code> is the admin filter list: rows you move through with the arrow keys and pick with Enter.',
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
};

// One line on when to reach for the element, shown under its description.
export const USAGE = {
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
  card: 'When a section needs a footer with buttons, an Edit action in its header, or a subdued background. It lines up with <code>s-section</code>, so the two can sit side by side. It is always a full card, also nested or in the aside; for flat sub-sections, or the aside look with dividers, use <code>s-section</code>.',
};

// What screen readers and keyboards get. Kept short; the element does the work.
export const A11Y = {
  field:
    'The label is the accessible name; <code>details</code> and <code>error</code> are linked with <code>aria-describedby</code>. The indicator\'s label is read with the field. While loading, the field is inert and <code>aria-busy</code>. While <code>suggested</code> is set, the end of the box holds two buttons labeled "Accept suggestion" and "Dismiss suggestion"; after either, focus goes back to the field.',
  'search-field':
    "With <code>controls</code>, the input is a combobox: arrow keys move the active row, Enter picks it, Escape closes. Each chip's remove button is labeled with the chip's text.",
  'choice-list':
    'The list variant keeps focus in the input or the list and moves the active row with <code>aria-activedescendant</code>.',
  banner:
    'A <code>critical</code> banner is an alert; the others are status messages. The close button is labeled "Dismiss".',
  popover:
    'It renders in the top layer. Escape closes it and returns focus to what opened it. With <code>trigger="hover"</code>, keyboard focus opens it too, and the activator should be focusable.',
  'select-trigger':
    'A button with <code>aria-haspopup</code> from <code>popup</code> and <code>aria-expanded</code>, named by the label and the value. Enter, Space, ArrowDown and ArrowUp open the surface, and <code>s-modal</code> and <code>m-popover</code> return focus to it when they close. With <code>appearance="bare"</code>, set a <code>label</code>: it names the button.',
  progress:
    'A progressbar with its value; set <code>accessibility-label</code> when there is no visible label.',
  badge: 'Read as text. A loading badge is <code>aria-busy</code>.',
  checkbox:
    'A native checkbox inside: Space toggles it. While loading, the row is inert and <code>aria-busy</code>.',
  text: 'The clamp hides text visually only; screen readers read all of it.',
  link: 'The clamp hides text visually only; screen readers read all of it. Without <code>href</code> it is a button.',
  card: 'A <code>section</code> named by its heading: level 2 at the top, level 3 nested. <code>accessibility-label</code> names it instead.',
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
  'choice-list': ['input', 'change', 'activechange'],
};

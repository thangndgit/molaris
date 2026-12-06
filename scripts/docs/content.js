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
  text: 'Inline text with Polaris type, tone and size. Molaris adds line-clamp.',
  link: 'A link, or a button that controls an overlay. Molaris adds line-clamp.',
  card: 'A card with the look of s-section and the API of the old Polaris Card: heading, header actions, footer buttons and a subdued background. Molaris only.',
  'search-field':
    'Search input. Molaris adds the admin Index filters: chips, a pending key and a suggestion list.',
  'choice-list':
    'Single or multiple choice. Molaris adds the admin filter-list variant with keyboard support.',
  'clickable-chip': 'Compact, removable token. Molaris adds tones, remove on hover and loading.',
  'clickable-chip-group':
    'Joined chips that read as one token, such as "Tag is | VIP". Molaris only.',
  popover:
    'Floating content anchored to an activator. Molaris adds placement, an anchor separate from the activator and opening on hover.',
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
      'number-field',
      'money-field',
      'email-field',
      'url-field',
      'password-field',
    ],
  ],
  [
    'Choices and pickers',
    ['select', 'select-trigger', 'color-field', 'date-field', 'checkbox', 'tone-context'],
  ],
  ['Search and filters', ['search-field', 'choice-list', 'clickable-chip', 'clickable-chip-group']],
  ['Feedback and overlays', ['banner', 'badge', 'progress', 'popover']],
  ['Typography and layout', ['text', 'link', 'card']],
];

/** Patterns: UI built from Polaris s-* and Molaris m-* elements. Each has a live demo and copyable code. */
export const PATTERNS = [
  {
    id: 'autocomplete',
    name: 'Autocomplete',
    about:
      'A search field that suggests options as you type. Pick one, or pick many and show them as chips.',
    uses: ['m-search-field', 'm-popover', 'm-choice-list', 's-choice', 's-clickable-chip'],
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
      's-text-field',
      's-press-button',
      's-date-picker',
      's-select',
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
      's-checkbox',
      's-menu',
      's-modal',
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
    ],
  },
  {
    id: 'accordion',
    name: 'Accordion',
    about: 'Sections that expand and collapse. One open at a time, or several.',
    uses: ['m-card', 's-text', 's-icon', 's-paragraph', 's-switch'],
  },
];

export const EXAMPLES = {
  'text-field':
    '<m-text-field label="Handle" value="linen-overshirt"></m-text-field>\n<m-text-field label="Product title" value="Linen overshirt" tone="magic" indicator></m-text-field>\n<m-text-field label="SEO title" tone="magic" loading></m-text-field>\n<m-text-field label="Meta description" value="Linen overshirt, relaxed fit" tone="magic" suggested></m-text-field>\n<m-text-field label="Vendor" value="N" error="Vendor must be at least 2 characters"></m-text-field>',
  'text-area':
    '<m-text-area label="Notes" rows="3" value="Ships in a recycled mailer."></m-text-area>\n<m-text-area label="Description" rows="3"\n  value="Relaxed linen overshirt with a boxy fit and corozo buttons." tone="magic" indicator></m-text-area>\n<m-text-area label="Care instructions" rows="3" tone="magic" loading></m-text-area>\n<m-text-area label="Summary" rows="3" value="A breathable linen overshirt, cut loose to layer over a tee." tone="magic" suggested></m-text-area>\n<m-text-area label="Fit notes" rows="3" error="Add fit notes"></m-text-area>',
  select:
    '<m-select label="Size">\n  <s-option value="s">Small</s-option>\n  <s-option value="m" selected>Medium</s-option>\n  <s-option value="l">Large</s-option>\n</m-select>\n<m-select label="Color" tone="magic" indicator>\n  <s-option value="black">Black</s-option>\n  <s-option value="sand" selected>Sand</s-option>\n  <s-option value="olive">Olive</s-option>\n</m-select>\n<m-select label="Material" tone="magic" loading>\n  <s-option value="linen">Linen</s-option>\n  <s-option value="cotton">Cotton</s-option>\n</m-select>\n<m-select label="Fit" tone="magic" suggested>\n  <s-option value="slim">Slim</s-option>\n  <s-option value="relaxed" selected>Relaxed</s-option>\n</m-select>\n<m-select label="Season" error="Pick a season">\n  <s-option value="" selected>Select</s-option>\n  <s-option value="spring">Spring</s-option>\n  <s-option value="fall">Fall</s-option>\n</m-select>',
  'select-trigger':
    '<m-select-trigger id="brand-trigger" label="Brand color" value="purple" display-value="Purple" command-for="brand-modal">\n  <span slot="face" class="demo-swatch" style="background:#8051FF"></span>\n</m-select-trigger>\n<s-modal id="brand-modal" heading="Brand color">\n  <s-stack gap="base" data-demo-palette="brand-trigger">\n    <s-stack gap="small-200">\n      <s-stack direction="inline" gap="small-200" alignItems="center">\n        <s-text type="strong">From your logo</s-text>\n        <m-badge tone="magic">Suggested by AI</m-badge>\n      </s-stack>\n      <div class="demo-palette">\n        <button type="button" class="demo-palette-tile" data-color="#8051FF" data-value="purple" data-name="Purple" aria-label="Purple, #8051FF" data-selected>\n          <span class="demo-palette-dot" style="background:#8051FF"></span>\n          <s-text type="strong">Purple</s-text>\n          <s-text color="subdued">#8051FF</s-text>\n        </button>\n        <button type="button" class="demo-palette-tile" data-color="#C9B48F" data-value="sand" data-name="Sand" aria-label="Sand, #C9B48F">\n          <span class="demo-palette-dot" style="background:#C9B48F"></span>\n          <s-text type="strong">Sand</s-text>\n          <s-text color="subdued">#C9B48F</s-text>\n        </button>\n      </div>\n    </s-stack>\n    <s-stack gap="small-200">\n      <s-text type="strong">More colors</s-text>\n      <div class="demo-palette">\n        <button type="button" class="demo-palette-tile" data-color="#2C6ECB" data-value="ocean" data-name="Ocean" aria-label="Ocean, #2C6ECB">\n          <span class="demo-palette-dot" style="background:#2C6ECB"></span>\n          <s-text type="strong">Ocean</s-text>\n          <s-text color="subdued">#2C6ECB</s-text>\n        </button>\n        <button type="button" class="demo-palette-tile" data-color="#29845A" data-value="forest" data-name="Forest" aria-label="Forest, #29845A">\n          <span class="demo-palette-dot" style="background:#29845A"></span>\n          <s-text type="strong">Forest</s-text>\n          <s-text color="subdued">#29845A</s-text>\n        </button>\n        <button type="button" class="demo-palette-tile" data-color="#E8604C" data-value="coral" data-name="Coral" aria-label="Coral, #E8604C">\n          <span class="demo-palette-dot" style="background:#E8604C"></span>\n          <s-text type="strong">Coral</s-text>\n          <s-text color="subdued">#E8604C</s-text>\n        </button>\n        <button type="button" class="demo-palette-tile" data-color="#303030" data-value="ink" data-name="Ink" aria-label="Ink, #303030">\n          <span class="demo-palette-dot" style="background:#303030"></span>\n          <s-text type="strong">Ink</s-text>\n          <s-text color="subdued">#303030</s-text>\n        </button>\n      </div>\n    </s-stack>\n    <s-divider></s-divider>\n    <s-stack gap="small-200">\n      <s-text type="strong">Preview</s-text>\n      <div class="demo-brand-preview">\n        <s-stack direction="inline" gap="small-200" alignItems="center" justifyContent="space-between">\n          <s-text type="strong">Spring drop</s-text>\n          <m-badge tone="brand">Scheduled</m-badge>\n        </s-stack>\n        <m-progress tone="brand" value="5" max="8" label="Launch checklist" show-value></m-progress>\n      </div>\n    </s-stack>\n  </s-stack>\n  <s-button slot="secondary-actions" commandfor="brand-modal" command="--hide">Cancel</s-button>\n  <s-button slot="primary-action" variant="primary" data-demo-commit commandfor="brand-modal" command="--hide">Use color</s-button>\n</s-modal>\n\n<m-select-trigger id="vendor-trigger" label="Vendor" value="northwind" display-value="Northwind" placeholder="Any vendor" popup="listbox" command-for="vendor-menu" tone="magic" indicator></m-select-trigger>\n<m-popover id="vendor-menu" inline-size="anchor" max-block-size="300px" data-autocomplete="vendor-trigger">\n  <s-box padding="small-200">\n    <m-search-field controls="vendor-menu" label="Search vendors" label-accessibility-visibility="exclusive" placeholder="Search vendors"></m-search-field>\n  </s-box>\n  <m-choice-list variant="list" label="Vendor" label-accessibility-visibility="exclusive">\n    <s-choice value="northwind" selected>Northwind</s-choice>\n    <s-choice value="fieldhouse">Fieldhouse</s-choice>\n    <s-choice value="harbor">Harbor &amp; Pine</s-choice>\n    <s-choice value="bluebird">Bluebird Co.</s-choice>\n    <s-choice value="lumen">Lumen Goods</s-choice>\n    <s-choice value="acme">Acme Outfitters</s-choice>\n    <s-choice value="oak">Oak &amp; Thread</s-choice>\n    <s-choice value="tidal">Tidal Supply</s-choice>\n  </m-choice-list>\n  <div data-empty hidden>\n    <s-box padding="base">\n      <s-text color="subdued">No vendors match</s-text>\n    </s-box>\n  </div>\n</m-popover>\n\n<m-select-trigger label="Collection" placeholder="Choose a collection" tone="magic" loading></m-select-trigger>\n<m-select-trigger label="Size" value="m" display-value="Medium" tone="magic" suggested></m-select-trigger>\n<m-select-trigger label="Category" placeholder="Choose a category" error="Choose a category"></m-select-trigger>',
  'number-field':
    '<m-number-field label="Quantity" value="12"></m-number-field>\n<m-number-field label="Weight (g)" value="320" tone="magic" indicator></m-number-field>\n<m-number-field label="Stock" tone="magic" loading></m-number-field>\n<m-number-field label="Weight (kg)" value="0.4" suffix="kg" step="0.1" tone="magic" suggested></m-number-field>\n<m-number-field label="Minimum order" value="-1" error="Enter 0 or more"></m-number-field>',
  'money-field':
    '<m-money-field label="Shipping fee" value="5.00"></m-money-field>\n<m-money-field label="Price" value="49.00" tone="magic" indicator></m-money-field>\n<m-money-field label="Compare-at price" tone="magic" loading></m-money-field>\n<m-money-field label="Cost per item" value="21.00" tone="magic" suggested></m-money-field>\n<m-money-field label="Gift card value" error="Enter an amount"></m-money-field>',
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
  card: '<m-card heading="Variants">\n  <s-button slot="actions" variant="tertiary">Edit</s-button>\n  <s-paragraph>3 sizes, 2 colors, 6 variants.</s-paragraph>\n  <s-button slot="footer">Discard</s-button>\n  <s-button slot="footer" variant="primary">Save</s-button>\n</m-card>',
  'search-field':
    '<m-search-field id="product-search" controls="product-filter-menu" data-token-menu="product-token-menu"\n  label="Search and filter" label-accessibility-visibility="exclusive" placeholder="Search and filter"></m-search-field>\n<m-popover id="product-filter-menu" anchor="product-search" max-block-size="320px"><div data-menu></div></m-popover>\n<m-popover id="product-token-menu" max-block-size="320px"><div data-menu></div></m-popover>',
  'choice-list':
    '<m-choice-list variant="list" label="Status" label-accessibility-visibility="exclusive">\n  <s-choice value="active" selected>Active</s-choice>\n  <s-choice value="draft">Draft</s-choice>\n  <s-choice value="archived">Archived</s-choice>\n</m-choice-list>',
  'clickable-chip':
    '<m-clickable-chip tone="magic">AI suggestion</m-clickable-chip>\n<m-clickable-chip tone="info" removable remove-on-hover>VIP</m-clickable-chip>\n<m-clickable-chip loading>Syncing</m-clickable-chip>',
  'clickable-chip-group':
    '<m-clickable-chip-group gap="none" accessibility-label="Filter: Tag is VIP">\n  <m-clickable-chip>Tag is</m-clickable-chip>\n  <m-clickable-chip tone="info" removable>VIP</m-clickable-chip>\n</m-clickable-chip-group>',
  popover:
    '<m-card>\n  <s-stack direction="inline" gap="large-300" alignItems="start">\n    <s-stack gap="small-200">\n      <s-text color="subdued">Click</s-text>\n      <s-button icon="filter" commandfor="status-menu">Status</s-button>\n    </s-stack>\n    <s-stack gap="small-200">\n      <s-text color="subdued">Hover or focus</s-text>\n      <span style="display:inline-block">\n        <s-button icon="product">Linen overshirt</s-button>\n        <m-popover trigger="hover" show-delay="120" hide-delay="160" placement="top-start">\n          <s-box padding="base">\n            <s-text type="strong">Linen overshirt</s-text>\n            <s-paragraph color="subdued">Sand · 3 sizes</s-paragraph>\n          </s-box>\n        </m-popover>\n      </span>\n    </s-stack>\n  </s-stack>\n</m-card>\n<m-popover id="status-menu">\n  <s-box padding="small">\n    <s-choice-list label="Status" label-accessibility-visibility="exclusive">\n      <s-choice value="active" selected>Active</s-choice>\n      <s-choice value="draft">Draft</s-choice>\n    </s-choice-list>\n  </s-box>\n</m-popover>',
  banner:
    '<m-banner tone="magic" heading="3 fields were filled by AI">\n  Review them before you save.\n</m-banner>',
  badge:
    '<m-badge tone="magic" icon="magic">AI</m-badge>\n<m-badge tone="success">Active</m-badge>\n<m-badge loading>Syncing</m-badge>',
  progress:
    '<m-progress value="6" max="8" tone="magic" label="Assigning combinations" show-value\n  accessibility-label="Magic fill progress"></m-progress>',
  'tone-context':
    '<m-card heading="Product details">\n  <s-stack gap="base">\n    <m-tone-context tone="magic">\n      <s-stack gap="base">\n        <m-text-field label="Title" value="Linen overshirt" indicator></m-text-field>\n        <s-query-container>\n          <s-grid gridTemplateColumns="@container (inline-size > 420px) 1fr 1fr, 1fr" gap="base">\n            <m-select label="Color" indicator>\n              <s-option value="sand" selected>Sand</s-option>\n              <s-option value="olive">Olive</s-option>\n            </m-select>\n            <m-text-field label="Material" value="100% linen" indicator></m-text-field>\n            <m-money-field label="Price" value="49.00" indicator></m-money-field>\n            <m-number-field label="Weight (g)" value="320" indicator></m-number-field>\n          </s-grid>\n        </s-query-container>\n        <m-text-area label="Description" rows="3" indicator\n          value="Relaxed linen overshirt with a boxy fit and corozo buttons."></m-text-area>\n        <m-checkbox label="Continue selling when out of stock" checked></m-checkbox>\n      </s-stack>\n    </m-tone-context>\n  </s-stack>\n</m-card>',
};

const filterChip = (k, v) =>
  `<m-clickable-chip-group slot="chips" gap="none" accessibility-label="Filter: ${k} ${v}"><m-clickable-chip>${k}</m-clickable-chip><m-clickable-chip tone="info" removable>${v}</m-clickable-chip></m-clickable-chip-group>`;
const opts3 =
  '<s-option value="black">Black</s-option><s-option value="sand" selected>Sand</s-option>';

export const PREVIEW = {
  'text-field':
    '<m-text-field label="Title" value="Linen overshirt" tone="magic" indicator></m-text-field>',
  'text-area':
    '<m-text-area label="Description" rows="2" value="Relaxed fit with corozo buttons." tone="magic" indicator></m-text-area>',
  select: `<m-select label="Color" tone="magic" indicator>${opts3}</m-select>`,
  'number-field':
    '<m-number-field label="Weight (g)" value="320" tone="magic" indicator></m-number-field>',
  'money-field':
    '<m-money-field label="Price" value="49.00" tone="magic" indicator></m-money-field>',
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
  text: '<div class="demo-clamp"><m-text font-weight="semibold" line-clamp="1">Relaxed linen overshirt with corozo buttons</m-text><m-text color="subdued" line-clamp="2">Washed for a soft hand feel, with two chest pockets and a curved hem.</m-text></div>',
  link: '<div class="demo-clamp"><m-link href="#" line-clamp="1">Relaxed linen overshirt with corozo buttons</m-link><m-link href="#" line-clamp="1">Heavyweight cotton tee, garment dyed</m-link></div>',
  checkbox:
    '<div class="demo-col"><m-checkbox label="Sync with AI" tone="magic" checked></m-checkbox><m-checkbox label="Track quantity" checked loading></m-checkbox></div>',
  'tone-context':
    '<m-tone-context tone="magic"><m-text-field label="Title" value="Overshirt"></m-text-field><m-text-field label="Material" value="Linen"></m-text-field></m-tone-context>',
  'search-field': `<m-search-field label="Search" label-accessibility-visibility="exclusive" placeholder="Search">${filterChip('Status is', 'Active')}${filterChip('Vendor is', 'Northwind')}</m-search-field>`,
  'choice-list':
    '<m-choice-list variant="list" label="Vendor" label-accessibility-visibility="exclusive"><s-choice value="a" selected>Northwind</s-choice><s-choice value="b">Fieldhouse</s-choice><s-choice value="c">Other</s-choice></m-choice-list>',
  'clickable-chip':
    '<div class="demo-row"><m-clickable-chip tone="info" removable>Active</m-clickable-chip><m-clickable-chip tone="magic">Suggested</m-clickable-chip><m-clickable-chip loading>Draft</m-clickable-chip></div>',
  'clickable-chip-group':
    '<div class="demo-row"><m-clickable-chip-group gap="none" accessibility-label="Filter: Tag is VIP"><m-clickable-chip>Tag is</m-clickable-chip><m-clickable-chip tone="info" removable>VIP</m-clickable-chip></m-clickable-chip-group></div>',
  banner:
    '<m-banner tone="magic" heading="3 fields were filled by AI">Review them before you save.</m-banner>',
  badge:
    '<div class="demo-row"><m-badge tone="magic" icon="magic">AI</m-badge><m-badge tone="success">Active</m-badge><m-badge loading>Syncing</m-badge></div>',
  progress:
    '<m-progress value="6" max="8" tone="magic" label="Assigning combinations" show-value accessibility-label="Progress"></m-progress>',
  popover:
    '<div class="g-pop"><s-button icon="filter">Add filter</s-button><div class="g-pop-card"><m-choice-list variant="list" label="Filter by" label-accessibility-visibility="exclusive"><s-choice value="s">Status</s-choice><s-choice value="v">Vendor</s-choice><s-choice value="t">Tag</s-choice></m-choice-list></div></div>',
  card: '<m-card heading="Shipping">\n  <s-button slot="actions" variant="tertiary">Edit</s-button>\n  <s-paragraph>Ships in 2–3 days from Hanoi.</s-paragraph>\n</m-card>',
  'select-trigger':
    '<m-select-trigger label="Appearance" value="grid" display-value="Grid"></m-select-trigger>',
};

export const CHANGELOG = [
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

// Content for the Molaris docs site. VERSION and CDN install URL are set in build-docs-site.mjs.
export const REPO = 'https://github.com/thangndgit/molaris';
export const POLARIS = 'https://cdn.shopify.com/shopifycloud/polaris-2.js';

export const ABOUT = {
  banner: 'Prominent messages about a task or the page. Molaris adds the magic tone for AI work.',
  badge: 'Short status labels. Molaris adds the magic tone and a locked loading state.',
  progress: 'Progress of a long task. Molaris adds a visible label, the value and sizes.',
  select: 'Pick one option from a list. Molaris adds tones, an indicator and loading.',
  'select-trigger':
    "Looks like a select, opens what you build: a modal, a popover or a picker. For choices a native list can't show, such as swatches, layouts or filters. Molaris only.",
  'text-field': 'Single-line text input. Molaris adds tones, an indicator and loading.',
  'text-area': 'Multi-line text input. Molaris adds tones, an indicator and loading.',
  'number-field': 'Numeric input with steppers. Molaris adds tones, an indicator and loading.',
  'money-field': 'Amount input in a currency. Molaris adds tones, an indicator and loading.',
  'email-field': 'Email input. Molaris adds tones, an indicator and loading.',
  'url-field': 'URL input. Molaris adds tones, an indicator and loading.',
  'password-field': 'Password input. Molaris adds tones, an indicator and loading.',
  'color-field':
    'Hex color input with a picker. Molaris adds tones, an indicator, loading and an optional eyedropper.',
  'date-field': 'Date input with a calendar. Molaris adds tones, an indicator and loading.',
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

export const GROUPS = [
  [
    'Fields',
    [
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
      'checkbox',
      'tone-context',
    ],
  ],
  ['Search and filters', ['search-field', 'choice-list', 'clickable-chip', 'clickable-chip-group']],
  ['Feedback and overlays', ['banner', 'badge', 'progress', 'popover']],
  ['Typography', ['text', 'link']],
  ['Layout', ['card']],
];

export const EXAMPLES = {
  'text-field':
    '<m-text-field label="Product title" value="Linen overshirt" tone="magic" indicator></m-text-field>\n<m-text-field label="SEO title" tone="magic" loading></m-text-field>',
  'text-area':
    '<m-text-area label="Description" rows="3"\n  value="Relaxed linen overshirt with a boxy fit and corozo buttons." tone="magic" indicator></m-text-area>\n<m-text-area label="Care instructions" rows="3" tone="magic" loading></m-text-area>',
  select:
    '<m-select label="Color" tone="magic" indicator>\n  <s-option value="black">Black</s-option>\n  <s-option value="sand" selected>Sand</s-option>\n  <s-option value="olive">Olive</s-option>\n</m-select>\n<m-select label="Material" tone="magic" loading>\n  <s-option value="linen">Linen</s-option>\n  <s-option value="cotton">Cotton</s-option>\n</m-select>',
  'select-trigger':
    '<m-select-trigger label="Appearance" value="grid" display-value="Grid" command-for="appearance-modal"></m-select-trigger>\n<s-modal id="appearance-modal" heading="Appearance">\n  <s-choice-list label="Layout" label-accessibility-visibility="exclusive">\n    <s-choice value="grid" selected>Grid</s-choice>\n    <s-choice value="list">List</s-choice>\n  </s-choice-list>\n  <s-button slot="primary-action" variant="primary" commandfor="appearance-modal" command="--hide">Done</s-button>\n</s-modal>\n\n<m-select-trigger label="Swatch" value="#8051ff" display-value="Purple" command-for="swatch-modal">\n  <span slot="face" style="display:block;inline-size:16px;block-size:16px;border-radius:50%;background:#8051ff"></span>\n</m-select-trigger>\n<s-modal id="swatch-modal" heading="Swatch">\n  <s-paragraph>Your swatch picker goes here.</s-paragraph>\n</s-modal>\n\n<m-select-trigger label="Vendor" placeholder="Any vendor" popup="listbox" command-for="vendor-menu"></m-select-trigger>\n<m-popover id="vendor-menu" inline-size="anchor">\n  <m-choice-list variant="list" label="Vendor" label-accessibility-visibility="exclusive">\n    <s-choice value="northwind">Northwind</s-choice>\n    <s-choice value="fieldhouse">Fieldhouse</s-choice>\n  </m-choice-list>\n</m-popover>',
  'number-field':
    '<m-number-field label="Weight (g)" value="320" tone="magic" indicator></m-number-field>\n<m-number-field label="Stock" tone="magic" loading></m-number-field>',
  'money-field':
    '<m-money-field label="Price" value="890000" tone="magic" indicator></m-money-field>\n<m-money-field label="Compare-at price" tone="magic" loading></m-money-field>',
  'email-field':
    '<m-email-field label="Support email" value="hello@example.com" tone="magic" indicator></m-email-field>\n<m-email-field label="Contact email" tone="magic" loading></m-email-field>',
  'url-field':
    '<m-url-field label="Size guide" value="https://example.com/size-guide" tone="magic" indicator></m-url-field>\n<m-url-field label="Product video" tone="magic" loading></m-url-field>',
  'password-field':
    '<m-password-field label="API secret" value="hunter2hunter2" tone="magic" indicator></m-password-field>\n<m-password-field label="Webhook secret" tone="magic" loading></m-password-field>',
  'color-field':
    '<m-color-field label="Brand color" value="#8051FF" tone="magic" indicator eyedropper></m-color-field>\n<m-color-field label="Accent color" tone="magic" loading></m-color-field>',
  'date-field':
    '<m-date-field label="Publish on" value="2025-12-24" tone="magic" indicator></m-date-field>\n<m-date-field label="Sale ends" tone="magic" loading></m-date-field>',
  checkbox:
    '<m-checkbox label="Sync with AI suggestions" tone="magic" checked></m-checkbox>\n<m-checkbox label="Track quantity" tone="magic" checked loading></m-checkbox>',
  text: '<s-box inlineSize="260px">\n  <m-text line-clamp="1">Relaxed linen overshirt with corozo buttons and a boxy fit</m-text>\n</s-box>\n<s-box inlineSize="260px">\n  <m-text color="subdued" line-clamp="2">Washed for a soft hand feel, with two chest pockets and a curved hem that sits well untucked.</m-text>\n</s-box>',
  link: '<s-box inlineSize="260px">\n  <m-link href="#overshirt" line-clamp="1">Relaxed linen overshirt with corozo buttons and a boxy fit</m-link>\n</s-box>',
  card: '<m-card heading="Variants">\n  <s-button slot="actions" variant="tertiary">Edit</s-button>\n  <s-paragraph>3 sizes, 2 colors, 6 variants.</s-paragraph>\n  <s-button slot="footer">Discard</s-button>\n  <s-button slot="footer" variant="primary">Save</s-button>\n</m-card>',
  'search-field': `<m-search-field label="Search and filter" label-accessibility-visibility="exclusive"
  placeholder="Search and filter">
  <m-clickable-chip-group slot="chips" gap="none" accessibility-label="Filter: Status is Active, Draft">
    <m-clickable-chip>Status is</m-clickable-chip>
    <m-clickable-chip tone="info" removable>Active, Draft</m-clickable-chip>
  </m-clickable-chip-group>
  <m-clickable-chip-group slot="chips" gap="none" accessibility-label="Filter: Vendor is Northwind">
    <m-clickable-chip>Vendor is</m-clickable-chip>
    <m-clickable-chip tone="info" removable>Northwind</m-clickable-chip>
  </m-clickable-chip-group>
  <m-clickable-chip-group slot="chips" gap="none" accessibility-label="Filter: Tag is Summer">
    <m-clickable-chip>Tag is</m-clickable-chip>
    <m-clickable-chip tone="info" removable>Summer</m-clickable-chip>
  </m-clickable-chip-group>
</m-search-field>`,
  'choice-list':
    '<m-choice-list variant="list" label="Status" label-accessibility-visibility="exclusive">\n  <s-choice value="active" selected>Active</s-choice>\n  <s-choice value="draft">Draft</s-choice>\n  <s-choice value="archived">Archived</s-choice>\n</m-choice-list>',
  'clickable-chip':
    '<m-clickable-chip tone="magic">AI suggestion</m-clickable-chip>\n<m-clickable-chip tone="info" removable remove-on-hover>VIP</m-clickable-chip>\n<m-clickable-chip loading>Syncing</m-clickable-chip>',
  'clickable-chip-group':
    '<m-clickable-chip-group gap="none" accessibility-label="Filter: Tag is VIP">\n  <m-clickable-chip>Tag is</m-clickable-chip>\n  <m-clickable-chip tone="info" removable>VIP</m-clickable-chip>\n</m-clickable-chip-group>',
  popover:
    '<s-button commandfor="status-menu">Status</s-button>\n<m-popover id="status-menu">\n  <s-box padding="small">\n    <s-choice-list label="Status" label-accessibility-visibility="exclusive">\n      <s-choice value="active" selected>Active</s-choice>\n      <s-choice value="draft">Draft</s-choice>\n    </s-choice-list>\n  </s-box>\n</m-popover>\n\n<span class=\"thumb\" tabindex=\"0\" style=\"display:inline-block;inline-size:40px;block-size:40px;border-radius:8px;background:#e3e3e3\">\n  <m-popover trigger=\"hover\" show-delay=\"120\" hide-delay=\"160\" placement=\"top-start\">\n    <s-box padding=\"base\"><s-text type=\"strong\">Linen overshirt</s-text><br><s-text color=\"subdued\">Sand · 3 sizes</s-text></s-box>\n  </m-popover>\n</span>',
  banner:
    '<m-banner tone="magic" heading="3 fields were filled by AI">\n  Review them before you save.\n</m-banner>',
  badge:
    '<m-badge tone="magic" icon="magic">AI</m-badge>\n<m-badge tone="success">Active</m-badge>\n<m-badge loading>Syncing</m-badge>',
  progress:
    '<m-progress value="6" max="8" tone="magic" label="Assigning combinations" show-value\n  accessibility-label="Magic fill progress"></m-progress>',
  'tone-context':
    '<m-tone-context tone="magic">\n  <m-text-field label="Title" value="Linen overshirt" indicator></m-text-field>\n  <m-text-field label="Handle" value="linen-overshirt" indicator></m-text-field>\n</m-tone-context>',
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
    '<div class="demo-col"><m-select-trigger label="Appearance" value="grid" display-value="Grid"></m-select-trigger></div>',
};

export const CHANGELOG = [
  {
    version: '1.0.2',
    sections: [
      [
        'Added',
        [
          '<code>m-select-trigger</code>: a field that looks like <code>m-select</code> but opens a surface you build (<code>s-modal</code>, <code>m-popover</code>) with <code>command-for</code>. It never opens a native list. It holds no options: it shows <code>display-value</code>, with an optional <code>face</code> slot for a swatch or thumbnail before it. It takes <code>popup</code> for <code>aria-haspopup</code>, an <code>expanded</code> state that follows the surface, and <code>commit()</code> to fire <code>change</code> when the user confirms. Molaris only.',
          '<code>m-popover</code> opens on hover and keyboard focus with <code>trigger="hover"</code>, after <code>show-delay</code> (120 ms) and until <code>hide-delay</code> (160 ms) after the pointer leaves both the activator and the content. Escape closes it, a tap toggles it on touch screens, and a mouse click changes nothing. <code>m-link</code> and <code>m-text</code> with <code>interest-for</code> on an <code>m-popover</code> use the same delays.',
          '<code>m-select</code> takes a <code>face</code> slot: a small visual before the value, such as a color swatch or a thumbnail, inside the same field. The value text still shows. <code>m-select-trigger</code> has the same slot.',
          '<code>m-banner</code> inside <code>m-popover</code> or <code>s-popover</code> tightens its padding to 12px again, so it fits the small surface.',
          "Every field's <code>autocomplete</code> defaults to <code>off</code>, so browser suggestions never cover the admin's menus. Set it to opt back in.",
        ],
      ],
      [
        'Changed',
        [
          '<code>m-choice-list variant="list"</code> is laid out like <code>s-menu</code>: a small inset from its container, rows close together with rounded corners, a light fill on the hovered row and on the picked row. A list in a popover needs no extra padding box.',
          'Playground: no more Properties and Preview tabs. Every property shows at once, in stacked sections from top to bottom.',
        ],
      ],
      [
        'Fixed',
        [
          'Icons inside Molaris elements take Polaris colors and sizes again: the build had escaped the token placeholder, so <code>--s-icon-*</code> properties stayed unresolved.',
          '<code>m-banner</code> icons no longer go blank: like <code>s-banner</code>, it shows the outline icons in the admin theme and the filled ones only in admin-next, where Polaris can load them.',
          '<code>m-banner</code> icons show right away and from the right set: in admin-next it renders <code>s-internal-icon</code> with the filled type, as <code>s-banner</code> does. A 4-second check that misfired and switched every banner to the outline set is gone.',
          "<code>m-search-field</code> with <code>controls</code> turns off the browser's saved-entry suggestions, which covered its list. Set <code>autocomplete</code> to keep them.",
          '<code>m-popover trigger="hover"</code>: a click on the activator never closes a popover the pointer opened.',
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

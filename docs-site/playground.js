// <molaris-playground>: a workbench comparing Polaris s-* elements with their Molaris m-* twins. Components are
// listed by group in the sidebar, both sides render on canvases in the middle (with highlighted markup), and
// the inspector edits props: shared props apply to both sides, Molaris additions to m-* only.
// Device frames are srcdoc iframes of the same scripts in frame mode (<molaris-playground data-frame>).
// Polaris and Molaris are loaded by the block; highlight.js and qrcode load from jsDelivr when needed.

const STORAGE_KEY = 'molaris-playground:v4';
const SIDES = { s: 'Polaris', m: 'Molaris' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Polaris attributes are its property names (labelAccessibilityVisibility, readOnly, maxLength); a kebab-case
// name such as read-only is ignored by Polaris. Molaris accepts both, so the playground writes the Polaris form.
const camel = (name) => (/^(data|aria)-/.test(name) ? name : name.replace(/-([a-z])/g, (_, c) => c.toUpperCase()));
const attr = (name, v) => (v === true ? ` ${camel(name)}` : v || v === 0 ? ` ${camel(name)}="${esc(v)}"` : '');

/** Markup as a fragment of this document, with its custom elements upgraded (as createElement does). */
function fragment(markup) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  return document.importNode(template.content, true);
}
/**
 * Polaris lists read their children when their light DOM changes. Children inserted together with the list
 * only take their attributes once connected, after the list's first render; putting them back once
 * everything is connected is the light-DOM change that makes the list read them again.
 */
const POLARIS_LISTS = 's-choice-list, s-select, s-option-group';
function settle(root) {
  for (const list of root.querySelectorAll(POLARIS_LISTS)) list.replaceChildren(...list.childNodes);
}
const setMarkup = (target, markup) => {
  target.replaceChildren(fragment(markup));
  settle(target);
};
const appendMarkup = (target, markup) => {
  const nodes = fragment(markup);
  const added = [...nodes.children];
  target.append(nodes);
  for (const el of added) {
    if (el.matches(POLARIS_LISTS)) el.replaceChildren(...el.childNodes);
    settle(el);
  }
};

// Inspector groups for shared props. Anything not listed is Content.
const PROP_GROUPS = [['content', 'Content'], ['state', 'State'], ['layout', 'Layout'], ['form', 'Form and accessibility']];
const STATE_KEYS = new Set(['tone', 'color', 'variant', 'disabled', 'error', 'required', 'readOnly', 'loading', 'hidden', 'dismissible', 'removable', 'removeOnHover', 'multiple', 'showValue', 'indicator', 'indicatorLabel', 'clipped']);
const LAYOUT_KEYS = new Set(['size', 'rows', 'gap', 'by', 'placement', 'inlineSize', 'minInlineSize', 'maxInlineSize', 'blockSize', 'minBlockSize', 'maxBlockSize', 'labelVisibility', 'overflow']);
const FORM_KEYS = new Set(['name', 'autocomplete', 'minLength', 'maxLength', 'min', 'max', 'step', 'inputMode', 'href', 'a11yLabel', 'enterHint']);
const propGroup = (key) => (STATE_KEYS.has(key) ? 'state' : LAYOUT_KEYS.has(key) ? 'layout' : FORM_KEYS.has(key) ? 'form' : 'content');
/** Caps the native textarea inside s-/m-text-area so overflow shows the Polaris scrollbar. */
const TEXT_AREA_SCROLL_MAX = '6.25rem';
// Icon types both libraries render: checked against s-icon's public icon list in polaris-2.js.
const ICON_TYPES = ['', 'search', 'product', 'collection', 'color', 'magic', 'calendar', 'email', 'globe', 'person', 'star', 'wand'];
const iconControl = (value = '') => ({ key: 'icon', label: 'Icon', type: 'select', options: ICON_TYPES, value });
const FIELD_TONES = ['auto', 'magic', 'info', 'success', 'warning', 'critical'];

const COLORS = [['black', 'Black'], ['white', 'White'], ['blue', 'Blue'], ['pink', 'Pink'], ['gray', 'Gray']];
// Control types: text, textarea, select (options), bool. mOnly: applies to the Molaris side only.
const COMPONENTS = {
  banner: {
    label: 'Banner',
    controls: [
      { key: 'tone', label: 'Tone', type: 'select', options: ['auto', 'info', 'success', 'warning', 'critical', 'magic'], value: 'info', mOnlyValues: ['magic'], note: 'magic is Molaris only' },
      { key: 'heading', label: 'Heading', type: 'text', value: '' },
      { key: 'message', label: 'Message', type: 'textarea', value: '8 products need a combination' },
      { key: 'actions', label: 'Secondary actions', type: 'select', options: ['0', '1', '2'], value: '1' },
      { key: 'dismissible', label: 'Dismissible', type: 'bool', value: true },
      { key: 'list', label: 'Block content (list)', type: 'bool', value: false },
      { key: 'hidden', label: 'Hidden', type: 'bool', value: false, note: 'hides the banner, as after dismissing' },
      { key: 'container', label: 'Container', type: 'select', options: ['page', 'popover'], value: 'page', note: 'Molaris uses 12px padding in a popover' },
    ],
    markup(side, v) {
      const tag = `${side}-banner`;
      const actions = ['Assign with AI', 'Review'].slice(0, Number(v.actions)).map((t) => `\n  <s-button slot="secondary-actions" variant="secondary">${t}</s-button>`).join('');
      const list = v.list ? '\n  <s-unordered-list><s-list-item>Black polo</s-list-item><s-list-item>White shirt</s-list-item></s-unordered-list>' : '';
      const banner = `<${tag}${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('heading', v.heading)}${attr('dismissible', v.dismissible)}${attr('hidden', v.hidden)}>\n  ${esc(v.message)}${list}${actions}\n</${tag}>`;
      if (v.container !== 'popover') return banner;
      const id = `${side}-banner-popover`;
      const indented = banner.replace(/\n/g, '\n    ');
      return `<s-button commandfor="${id}">Group status</s-button>\n<${side}-popover id="${id}" inlineSize="320px">\n  <s-box padding="small-200">\n    ${indented}\n  </s-box>\n</${side}-popover>`;
    },
  },
  select: {
    label: 'Select',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Color' },
      { key: 'labelVisibility', label: 'Label visibility', type: 'select', options: ['visible', 'exclusive'], value: 'visible' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Select' },
      { key: 'value', label: 'Value', type: 'select', options: ['', ...COLORS.map(([v]) => v)], value: '' },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      iconControl(),
      { key: 'groups', label: 'Option groups', type: 'bool', value: false },
      { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'required', label: 'Required', type: 'bool', value: false, note: 'form validation only; no visual change' },
      { key: 'tone', label: 'Tone', type: 'select', options: FIELD_TONES, value: 'auto', mOnly: true },
      { key: 'indicator', label: 'Indicator', type: 'bool', value: false, mOnly: true, when: (v) => v.tone !== 'auto' && !v.disabled && !v.error, note: 'shows with a tone, hidden on disabled or error' },
      { key: 'indicatorLabel', label: 'Indicator label', type: 'text', value: 'Suggested by AI', mOnly: true, when: (v) => v.tone !== 'auto' && v.indicator && !v.disabled && !v.error },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = `${side}-select`;
      const m = side === 'm';
      const opt = ([val, text]) => `<s-option value="${val}">${esc(text)}</s-option>`;
      const options = v.groups
        ? `\n  <s-option-group label="Neutrals">${COLORS.filter(([c]) => ['black', 'white', 'gray'].includes(c)).map(opt).join('')}</s-option-group>\n  <s-option-group label="Colors">${COLORS.filter(([c]) => ['blue', 'pink'].includes(c)).map(opt).join('')}</s-option-group>`
        : COLORS.map((c) => `\n  ${opt(c)}`).join('');
      const extras = m ? `${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('indicator', v.indicator)}${attr('indicator-label', v.indicatorLabel)}${attr('loading', v.loading)}` : '';
      return `<${tag}${attr('label', v.label)}${attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)}${attr('placeholder', v.placeholder)}${attr('value', v.value)}${attr('details', v.details)}${attr('error', v.error)}${attr('disabled', v.disabled)}${attr('required', v.required)}${attr('name', v.name)}${attr('icon', v.icon)}${extras}>${options}\n</${tag}>`;
    },
  },
  'text-field': {
    label: 'Text field',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Option value' },
      { key: 'labelVisibility', label: 'Label visibility', type: 'select', options: ['visible', 'exclusive'], value: 'visible' },
      { key: 'value', label: 'Value', type: 'text', value: 'Blue' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: '' },
      { key: 'prefix', label: 'Prefix', type: 'text', value: '' },
      { key: 'suffix', label: 'Suffix', type: 'text', value: '' },
      { key: 'maxLength', label: 'Max length', type: 'text', value: '' },
      { key: 'minLength', label: 'Min length', type: 'text', value: '', note: 'form validation only' },
      { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
      { key: 'autocomplete', label: 'Autocomplete', type: 'select', options: ['', 'off', 'on', 'email', 'url', 'name'], value: '', note: 'browser autofill only' },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      iconControl(),
      { key: 'accessory', label: 'Accessory (clear button)', type: 'bool', value: false },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'readOnly', label: 'Read only', type: 'bool', value: false },
      { key: 'required', label: 'Required', type: 'bool', value: false, note: 'form validation only; no visual change' },
      { key: 'tone', label: 'Tone', type: 'select', options: FIELD_TONES, value: 'auto', mOnly: true },
      { key: 'indicator', label: 'Indicator', type: 'bool', value: false, mOnly: true, when: (v) => v.tone !== 'auto' && !v.disabled && !v.error, note: 'shows with a tone, hidden on disabled or error' },
      { key: 'indicatorLabel', label: 'Indicator label', type: 'text', value: 'Added by Magic fill', mOnly: true, when: (v) => v.tone !== 'auto' && v.indicator && !v.disabled && !v.error },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = `${side}-text-field`;
      const m = side === 'm';
      const extras = m ? `${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('indicator', v.indicator)}${attr('indicator-label', v.indicatorLabel)}${attr('loading', v.loading)}` : '';
      const accessory = v.accessory ? '\n  <s-button slot="accessory" variant="tertiary" icon="x-circle" accessibilityLabel="Clear"></s-button>\n' : '';
      return `<${tag}${attr('label', v.label)}${attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)}${attr('value', v.value)}${attr('placeholder', v.placeholder)}${attr('icon', v.icon)}${attr('prefix', v.prefix)}${attr('suffix', v.suffix)}${attr('max-length', v.maxLength)}${attr('min-length', v.minLength)}${attr('name', v.name)}${attr('autocomplete', v.autocomplete)}${attr('details', v.details)}${attr('error', v.error)}${attr('disabled', v.disabled)}${attr('read-only', v.readOnly)}${attr('required', v.required)}${extras}>${accessory}</${tag}>`;
    },
  },
};

// Text-like fields share one shape: common controls, their own controls, Molaris extras.
const fieldExtras = (indicatorLabel) => [
  { key: 'tone', label: 'Tone', type: 'select', options: FIELD_TONES, value: 'auto', mOnly: true },
  { key: 'indicator', label: 'Indicator', type: 'bool', value: false, mOnly: true, when: (v) => v.tone !== 'auto' && !v.disabled && !v.error, note: 'shows with a tone, hidden on disabled or error' },
  { key: 'indicatorLabel', label: 'Indicator label', type: 'text', value: indicatorLabel, mOnly: true, when: (v) => v.tone !== 'auto' && v.indicator && !v.disabled && !v.error },
  { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
];
const fieldState = [
  { key: 'details', label: 'Details', type: 'text', value: '' },
  { key: 'error', label: 'Error', type: 'text', value: '' },
  { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
  { key: 'readOnly', label: 'Read only', type: 'bool', value: false },
  { key: 'required', label: 'Required', type: 'bool', value: false, note: 'form validation only; no visual change' },
];
/** own: [{ key, label, type, value, options?, attribute }] — attribute is the element attribute it writes. */
function textLike({ label, tag, fieldLabel, value, placeholder = '', own = [], indicatorLabel = 'Added by Magic fill' }) {
  const controls = [
    { key: 'label', label: 'Label', type: 'text', value: fieldLabel },
    { key: 'labelVisibility', label: 'Label visibility', type: 'select', options: ['visible', 'exclusive'], value: 'visible' },
    { key: 'value', label: 'Value', type: tag === 'text-area' ? 'textarea' : 'text', value },
    { key: 'placeholder', label: 'Placeholder', type: 'text', value: placeholder },
    ...own,
    { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
    { key: 'autocomplete', label: 'Autocomplete', type: 'select', options: ['', 'off', 'on', 'email', 'url', 'name'], value: '', note: 'browser autofill only' },
    ...fieldState,
    ...fieldExtras(indicatorLabel),
  ];
  return {
    label,
    controls,
    markup(side, v) {
      const name = side + '-' + tag;
      const extras = side === 'm'
        ? attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('indicator', v.indicator) + attr('indicator-label', v.indicatorLabel) + attr('loading', v.loading)
        : '';
      const ownAttrs = own.filter((c) => c.attribute && (side === 'm' || !c.mOnly)).map((c) => attr(c.attribute, v[c.key])).join('');
      return '<' + name + attr('label', v.label) + attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)
        + attr('value', v.value) + attr('placeholder', v.placeholder) + ownAttrs + attr('name', v.name) + attr('autocomplete', v.autocomplete)
        + attr('details', v.details) + attr('error', v.error) + attr('disabled', v.disabled) + attr('read-only', v.readOnly) + attr('required', v.required)
        + extras + '></' + name + '>';
    },
  };
}
const lengthControls = [
  { key: 'maxLength', label: 'Max length', type: 'text', value: '', attribute: 'max-length' },
  { key: 'minLength', label: 'Min length', type: 'text', value: '', attribute: 'min-length', note: 'form validation only' },
];
Object.assign(COMPONENTS, {
  'text-area': textLike({
    label: 'Text area', tag: 'text-area', fieldLabel: 'Description', value: 'Cotton polo, regular fit.',
    own: [
      { key: 'rows', label: 'Rows', type: 'select', options: ['2', '3', '4', '6'], value: '3', attribute: 'rows' },
      { key: 'maxLength', label: 'Max length', type: 'text', value: '160', attribute: 'max-length' },
      { key: 'minLength', label: 'Min length', type: 'text', value: '', attribute: 'min-length', note: 'form validation only' },
      { key: 'overflow', label: 'Capped height', type: 'bool', value: false, note: 'wrapper max-height so both textareas scroll' },
    ],
    indicatorLabel: 'Written by AI',
  }),
  'number-field': textLike({
    label: 'Number', tag: 'number-field', fieldLabel: 'Quantity', value: '12',
    own: [
      { key: 'min', label: 'Min', type: 'text', value: '0', attribute: 'min' },
      { key: 'max', label: 'Max', type: 'text', value: '', attribute: 'max' },
      { key: 'step', label: 'Step', type: 'text', value: '1', attribute: 'step', note: 'used by the arrow keys and steppers' },
      { key: 'prefix', label: 'Prefix', type: 'text', value: '', attribute: 'prefix' },
      { key: 'suffix', label: 'Suffix', type: 'text', value: 'pcs', attribute: 'suffix' },
      { key: 'inputMode', label: 'Input mode', type: 'select', options: ['decimal', 'numeric'], value: 'decimal', attribute: 'input-mode', note: 'the touch keyboard: numeric has no decimal point' },
    ],
  }),
  'money-field': textLike({
    label: 'Money', tag: 'money-field', fieldLabel: 'Price', value: '250000',
    own: [
      { key: 'currencyCode', label: 'Currency', type: 'select', options: ['', 'VND', 'USD', 'EUR', 'JPY'], value: 'VND', attribute: 'currency-code' },
      { key: 'min', label: 'Min', type: 'text', value: '0', attribute: 'min' },
      { key: 'max', label: 'Max', type: 'text', value: '', attribute: 'max' },
    ],
    indicatorLabel: 'Suggested by AI',
  }),
  'email-field': textLike({ label: 'Email', tag: 'email-field', fieldLabel: 'Email', value: 'hello@example.com', own: lengthControls }),
  'url-field': textLike({ label: 'URL', tag: 'url-field', fieldLabel: 'Website', value: 'https://example.com', own: lengthControls }),
  'password-field': textLike({ label: 'Password', tag: 'password-field', fieldLabel: 'Password', value: 'secret123', own: lengthControls }),
});

{
  // Overflow preset: wrap the field and cap the native textarea so both libraries show a Polaris scrollbar.
  const base = COMPONENTS['text-area'];
  const baseMarkup = base.markup.bind(base);
  COMPONENTS['text-area'] = {
    ...base,
    markup(side, v) {
      const el = baseMarkup(side, v);
      return v.overflow
        ? `<div class="mpg-textarea-scroll">\n${el}\n</div>`
        : el;
    },
    wire(stage, side, signal) {
      const wrap = stage.querySelector('.mpg-textarea-scroll');
      const host = stage.querySelector(`${side}-text-area`);
      if (!wrap || !host) return;
      const apply = () => {
        if (signal.aborted) return;
        const ta = host.shadowRoot?.querySelector('textarea');
        if (!ta) return;
        ta.style.maxBlockSize = TEXT_AREA_SCROLL_MAX;
        ta.style.overflow = 'auto';
        ta.style.setProperty('field-sizing', 'fixed');
      };
      customElements.whenDefined(host.localName).then(() => {
        apply();
        requestAnimationFrame(apply);
      });
    },
  };
}

// ---- badge, progress, chips ---------------------------------------------------------------------------
const BADGE_TONES = ['auto', 'neutral', 'info', 'success', 'warning', 'critical', 'caution', 'magic'];
const PROGRESS_TONES = ['auto', 'neutral', 'info', 'success', 'caution', 'warning', 'critical', 'magic'];
const CHIP_TONES = ['auto', 'info', 'success', 'warning', 'critical', 'magic'];
const FILTER_BY = [['tag-is', 'Tag is'], ['tag-is-not', 'Tag is not']];
const FILTER_VALUES = [['vip', 'VIP'], ['image-done', 'Image_Done'], ['ss24', 'SS24'], ['new', 'New']];

Object.assign(COMPONENTS, {
  badge: {
    label: 'Badge',
    controls: [
      { key: 'text', label: 'Text', type: 'text', value: 'Suggested' },
      { key: 'tone', label: 'Tone', type: 'select', options: BADGE_TONES, value: 'info', mOnlyValues: ['magic'], note: 'magic is Molaris only' },
      iconControl(),
      { key: 'size', label: 'Size', type: 'select', options: ['base', 'large', 'large-100'], value: 'base', note: 'admin-next keeps one size' },
      { key: 'color', label: 'Color', type: 'select', options: ['base', 'strong'], value: 'base', mOnly: true, note: 'Polaris has one fill per tone in admin-next' },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = side + '-badge';
      const extras = side === 'm' ? attr('color', v.color === 'base' ? '' : v.color) + attr('loading', v.loading) : '';
      return '<' + tag + attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('icon', v.icon) + attr('size', v.size === 'base' ? '' : v.size) + extras + '>' + esc(v.text) + '</' + tag + '>';
    },
  },
  progress: {
    label: 'Progress',
    controls: [
      { key: 'value', label: 'Value (empty = indeterminate)', type: 'text', value: '6' },
      { key: 'max', label: 'Max', type: 'text', value: '8' },
      { key: 'tone', label: 'Tone', type: 'select', options: PROGRESS_TONES, value: 'auto', mOnlyValues: ['magic'], note: 'magic is Molaris only' },
      { key: 'a11yLabel', label: 'Accessibility label', type: 'text', value: 'Magic fill progress', note: 'read by screen readers; not shown' },
      { key: 'label', label: 'Label', type: 'text', value: 'Assigning combinations', mOnly: true },
      { key: 'showValue', label: 'Show value', type: 'bool', value: true, mOnly: true },
      { key: 'size', label: 'Size', type: 'select', options: ['small', 'base', 'large'], value: 'base', mOnly: true },
    ],
    markup(side, v) {
      const tag = side + '-progress';
      const extras = side === 'm' ? attr('label', v.label) + attr('show-value', v.showValue) + attr('size', v.size === 'base' ? '' : v.size) : '';
      return '<' + tag + attr('value', v.value) + attr('max', v.max) + attr('tone', v.tone === 'auto' ? '' : v.tone)
        + attr('accessibility-label', v.a11yLabel) + extras + '></' + tag + '>';
    },
  },
  'clickable-chip': {
    label: 'Chip',
    controls: [
      { key: 'text', label: 'Text', type: 'text', value: 'VIP' },
      { key: 'color', label: 'Color', type: 'select', options: ['base', 'strong', 'subdued'], value: 'base', note: 'strong looks like base in admin-next' },
      { key: 'removable', label: 'Removable', type: 'bool', value: true },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'href', label: 'Href', type: 'text', value: '', note: 'makes the chip a link; looks the same' },
      { key: 'a11yLabel', label: 'Accessibility label', type: 'text', value: '', note: 'read by screen readers; not shown' },
      { key: 'hidden', label: 'Hidden', type: 'bool', value: false },
      { key: 'tone', label: 'Tone', type: 'select', options: CHIP_TONES, value: 'auto', mOnly: true },
      { key: 'removeOnHover', label: 'Remove on hover', type: 'bool', value: false, mOnly: true, when: (v) => v.removable && !v.disabled },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = side + '-clickable-chip';
      const extras = side === 'm' ? attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('remove-on-hover', v.removeOnHover) + attr('loading', v.loading) : '';
      return '<' + tag + attr('color', v.color === 'base' ? '' : v.color) + attr('removable', v.removable) + attr('disabled', v.disabled)
        + attr('href', v.href) + attr('accessibility-label', v.a11yLabel) + attr('hidden', v.hidden) + extras + '>' + esc(v.text) + '</' + tag + '>';
    },
  },
  'clickable-chip-group': {
    label: 'Chip group',
    tagFor: (side) => (side === 'm' ? '<m-clickable-chip-group>' : 'no s- twin (s-button-group takes s-button only)'),
    controls: [
      { key: 'by', label: 'Filter by', type: 'select', options: FILTER_BY.map(([v]) => v), value: 'tag-is' },
      { key: 'value', label: 'Filter value', type: 'select', options: FILTER_VALUES.map(([v]) => v), value: 'vip' },
      { key: 'gap', label: 'Gap', type: 'select', options: ['none', 'base'], value: 'none', mOnly: true, note: 'none joins the chips into one token' },
      { key: 'tone', label: 'Value chip tone', type: 'select', options: CHIP_TONES, value: 'info', mOnly: true },
      { key: 'removeOnHover', label: 'Value chip: remove on hover', type: 'bool', value: false, mOnly: true },
      { key: 'loading', label: 'Value chip loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const chip = side + '-clickable-chip';
      const byLabel = FILTER_BY.find(([k]) => k === v.by)?.[1] ?? '';
      const valueLabel = FILTER_VALUES.find(([k]) => k === v.value)?.[1] ?? '';
      const menu = (id, items, current) => '\n<s-popover id="' + id + '">\n  <s-box padding="small"><s-choice-list label="' + id + '" labelAccessibilityVisibility="exclusive" data-filter="' + id + '">'
        + items.map(([k, t]) => '<s-choice value="' + k + '"' + (k === current ? ' selected' : '') + '>' + esc(t) + '</s-choice>').join('') + '</s-choice-list></s-box>\n</s-popover>';
      const byId = side + '-filter-by';
      const valueId = side + '-filter-value';
      const menus = menu(byId, FILTER_BY, v.by) + menu(valueId, FILTER_VALUES, v.value);
      if (side === 's') {
        return '<s-stack direction="inline" gap="small-200">\n  <s-clickable-chip commandfor="' + byId + '" data-part="by">' + esc(byLabel) + '</s-clickable-chip>\n  <s-clickable-chip commandfor="' + valueId + '" removable data-part="value">' + esc(valueLabel) + '</s-clickable-chip>\n</s-stack>' + menus;
      }
      return '<m-clickable-chip-group gap="' + v.gap + '" accessibilityLabel="Filter: ' + esc(byLabel + ' ' + valueLabel) + '">\n  <m-clickable-chip commandfor="' + byId + '" data-part="by">' + esc(byLabel) + '</m-clickable-chip>\n  <m-clickable-chip commandfor="' + valueId + '"' + attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('remove-on-hover', v.removeOnHover) + attr('loading', v.loading) + ' removable data-part="value">' + esc(valueLabel) + '</m-clickable-chip>\n</m-clickable-chip-group>' + menus;
    },
    // Picking in a menu renames its chip; the menu stays open, as s-popover keeps it. Removing the value chip
    // removes the filter.
    wire(stage, side, signal) {
      stage.addEventListener('change', (event) => {
        const list = event.target.closest?.('[data-filter]');
        if (!list) return;
        const picked = Array.isArray(list.values) ? list.values[0] : list.value;
        const text = list.querySelector('s-choice[value="' + picked + '"]')?.textContent ?? '';
        const part = list.dataset.filter.endsWith('-by') ? 'by' : 'value';
        const chip = stage.querySelector('[data-part="' + part + '"]');
        if (chip && text) chip.textContent = text;
      }, { signal });
      stage.addEventListener('remove', (event) => {
        if (event.target.dataset?.part !== 'value') return;
        const token = event.target.closest('m-clickable-chip-group, s-stack');
        if (token) token.hidden = true;
      }, { signal });
    },
  },
  popover: {
    label: 'Popover',
    controls: [
      { key: 'trigger', label: 'Activator', type: 'select', options: ['button', 'chip'], value: 'button', mOnly: true, note: 'Polaris opens from a button here' },
      { key: 'placement', label: 'Placement', type: 'select', options: ['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'top-end'], value: 'bottom-start', mOnly: true },
      { key: 'inlineSize', label: 'Inline size', type: 'select', options: ['auto', '256px', 'anchor'], value: 'auto', mOnlyValues: ['anchor'], note: 'Polaris sizes take px or %; anchor (the activator\'s width) is Molaris only' },
      { key: 'minInlineSize', label: 'Min inline size', type: 'select', options: ['0', '192px', '320px'], value: '0' },
      { key: 'maxInlineSize', label: 'Max inline size', type: 'select', options: ['none', '160px', '384px'], value: 'none' },
      { key: 'blockSize', label: 'Block size', type: 'select', options: ['auto', '96px', '192px'], value: 'auto' },
      { key: 'minBlockSize', label: 'Min block size', type: 'select', options: ['0', '160px'], value: '0' },
      { key: 'maxBlockSize', label: 'Max block size', type: 'select', options: ['none', '80px', '160px'], value: 'none', note: 'a shorter popover scrolls' },
      { key: 'clipped', label: 'Inside a clipping box', type: 'bool', value: true, note: 'overflow: hidden; both popovers should escape it' },
    ],
    markup(side, v) {
      const id = `${side}-status-menu`;
      // A popover as wide as its activator needs an activator wider than the menu.
      const label = v.inlineSize === 'anchor' ? 'Filter by product status' : 'Status';
      // Extra choices when height is capped so both sides scroll and the Polaris scrollbars can be compared.
      const items = v.maxBlockSize === 'none'
        ? [['active', 'Active', true], ['draft', 'Draft', false], ['archived', 'Archived', false]]
        : [
          ['active', 'Active', true], ['draft', 'Draft', false], ['archived', 'Archived', false],
          ['scheduled', 'Scheduled', false], ['hidden', 'Hidden', false], ['unlisted', 'Unlisted', false],
          ['pending', 'Pending review', false], ['rejected', 'Rejected', false],
        ];
      const choices = `<s-box padding="small"><s-choice-list label="Status" labelAccessibilityVisibility="exclusive" data-menu>${
        items.map(([value, text, selected]) => `<s-choice value="${value}"${selected ? ' selected' : ''}>${text}</s-choice>`).join('')
      }</s-choice-list></s-box>`;
      const activator = v.trigger === 'chip' && side === 'm'
        ? `<m-clickable-chip commandfor="${id}">${label}</m-clickable-chip>`
        : `<s-button commandfor="${id}">${label}</s-button>`;
      const sizes = (s) => attr('inline-size', v.inlineSize === 'auto' || (s && v.inlineSize === 'anchor') ? '' : v.inlineSize)
        + attr('min-inline-size', v.minInlineSize === '0' ? '' : v.minInlineSize) + attr('max-inline-size', v.maxInlineSize === 'none' ? '' : v.maxInlineSize)
        + attr('block-size', v.blockSize === 'auto' ? '' : v.blockSize) + attr('min-block-size', v.minBlockSize === '0' ? '' : v.minBlockSize)
        + attr('max-block-size', v.maxBlockSize === 'none' ? '' : v.maxBlockSize);
      const popover = side === 's'
        ? `<s-popover id="${id}"${sizes(true)}>\n  ${choices}\n</s-popover>`
        : `<m-popover id="${id}"${attr('placement', v.placement === 'bottom-start' ? '' : v.placement)}${sizes(false)}${v.maxBlockSize !== 'none' ? ' open' : ''}>\n  ${choices}\n</m-popover>`;
      const body = `${activator}\n${popover}`;
      return v.clipped ? `<div class="mpg-clip">\n${body}\n</div>` : body;
    },
    wire(stage, side, signal) {
      // Open the Polaris popover when capped so both sides show scrollbars without an extra click.
      if (side !== 's') return;
      const pop = stage.querySelector('s-popover');
      if (!pop?.hasAttribute('maxBlockSize') && !pop?.hasAttribute('max-block-size')) return;
      const open = () => {
        if (signal.aborted) return;
        stage.querySelector('s-button[commandfor], s-button[commandFor]')?.click();
      };
      customElements.whenDefined('s-popover').then(() => requestAnimationFrame(open));
    },
  },
  'search-field': {
    label: 'Search',
    tagFor: (side) => (side === 'm' ? '<m-search-field> + <m-popover> + <m-choice-list variant="list">' : '<s-search-field>'),
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Search and filter' },
      { key: 'labelVisibility', label: 'Label visibility', type: 'select', options: ['visible', 'exclusive'], value: 'exclusive' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Search and filter' },
      { key: 'value', label: 'Value', type: 'text', value: '' },
      { ...iconControl(), mOnly: true, note: 'empty shows the search icon; s-search-field has no icon prop' },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'readOnly', label: 'Read only', type: 'bool', value: false },
      { key: 'required', label: 'Required', type: 'bool', value: false, note: 'form validation only; no visual change' },
      { key: 'maxLength', label: 'Max length', type: 'text', value: '' },
      { key: 'minLength', label: 'Min length', type: 'text', value: '', note: 'form validation only' },
      { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
      { key: 'autocomplete', label: 'Autocomplete', type: 'select', options: ['', 'off', 'on'], value: '', note: 'browser autofill only' },
      { key: 'filters', label: 'Index filters', type: 'bool', value: false, mOnly: true, note: 'chips, a pending key and the suggestion list' },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'removeOnHover', label: 'Value chip: remove on hover', type: 'bool', value: false, mOnly: true, when: (v) => v.filters },
      { key: 'manyFilters', label: 'Start with many filters', type: 'bool', value: false, mOnly: true, when: (v) => v.filters },
      { key: 'filterOverflow', label: 'Filter overflow', type: 'select', options: ['scroll', 'wrap'], value: 'scroll', mOnly: true, when: (v) => v.filters, note: 'scroll: one line that scrolls sideways, as in the admin; wrap: the field grows' },
      { key: 'clearButton', label: 'Clear button', type: 'select', options: ['auto', 'focus', 'none'], value: 'auto', mOnly: true, note: 'auto: while there is a query, and with filters while focused; focus: only while focused' },
    ],
    markup(side, v) {
      let common = attr('label', v.label) + attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)
        + attr('placeholder', v.placeholder) + attr('value', v.value) + attr('details', v.details) + attr('error', v.error)
        + attr('disabled', v.disabled) + attr('read-only', v.readOnly) + attr('required', v.required) + attr('max-length', v.maxLength)
        + attr('min-length', v.minLength) + attr('name', v.name) + attr('autocomplete', v.autocomplete);
      if (side === 's') return `<s-search-field${common}></s-search-field>`;
      common += attr('icon', v.icon) + attr('clear-button', v.clearButton === 'auto' ? '' : v.clearButton);
      if (!v.filters) return `<m-search-field${common}></m-search-field>`;
      return `<m-search-field id="m-search" controls="m-search-menu"${common}${attr('filter-overflow', v.filterOverflow === 'scroll' ? '' : v.filterOverflow)} data-remove-on-hover="${v.removeOnHover ? 'on' : ''}" data-seed="${v.manyFilters ? 'many' : 'one'}"></m-search-field>
<m-popover id="m-search-menu" anchor="m-search" maxBlockSize="320px"><s-box padding="small-200" data-menu></s-box></m-popover>
<m-popover id="m-token-menu" maxBlockSize="320px"><s-box padding="small-200" data-menu></s-box></m-popover>`;
    },
    // The admin's Index filter flow, on one search field and two popovers:
    //   focus            → the field's popover lists the filters (Enter picks the active one)
    //   pick a filter    → "Vendor is" waits in the field; the popover shows its values and operators
    //   pick a value     → a "Vendor is | COLUMBIA" token; the popover goes back to the filters for the next one
    //                      (multiple-value filters stay on their values and update the token as you check)
    //   "Tag is" chip    → its own popover with the operators
    //   value chip       → its own popover with the values and operators
    //   × / Backspace    → removes a token; Backspace first cancels a waiting filter
    wire(stage, side, signal) {
      const field = stage.querySelector('m-search-field[controls]');
      if (side !== 'm' || !field) return;
      const removeOnHover = field.dataset.removeOnHover === 'on';
      const fieldMenu = stage.querySelector('#m-search-menu');
      const tokenMenu = stage.querySelector('#m-token-menu');
      const seed = field.dataset.seed === 'many' ? SEARCH_SEED_MANY : SEARCH_SEED;
      const tokens = seed.map((t) => ({ ...t, values: [...t.values] }));
      let pending = null; // { key, op, token: index of the token it is filling, or null }
      let editing = null; // { index, part } while the token menu is open

      const list = (role, label, items, selected, { multiple = false, hint = true } = {}) => `<m-choice-list variant="list" data-role="${role}"${attr('multiple', multiple)}${attr('enter-hint', hint ? 'Enter' : '')} label="${esc(label)}" labelAccessibilityVisibility="exclusive">${items.map(([value, text]) => `<s-choice value="${esc(value)}"${attr('selected', selected.includes(value))}>${esc(text)}</s-choice>`).join('')}</m-choice-list>`;
      const keysList = () => list('keys', 'Filter by', Object.entries(SEARCH_FILTERS).map(([k, f]) => [k, f.label]), []);
      const valuesList = (key, values) => list('values', SEARCH_FILTERS[key].label, SEARCH_FILTERS[key].values.map((x) => [x, x]), values, { multiple: SEARCH_FILTERS[key].multiple });
      const opsList = (key, op, hint) => list('ops', 'Condition', SEARCH_FILTERS[key].ops.map((o) => [o, o[0].toUpperCase() + o.slice(1)]), [op], { hint });
      // Assembled from small parts: values, a divider and the operators, spaced by s-stack.
      const valuesAndOps = (key, values, op) => `<s-stack gap="small-200">${valuesList(key, values)}<s-divider></s-divider>${opsList(key, op, false)}</s-stack>`;

      const renderField = () => {
        for (const el of field.querySelectorAll('[data-token], [slot="pending"]')) el.remove();
        tokens.forEach((t, index) => appendMarkup(field, searchToken(t, index, removeOnHover)));
        if (pending && pending.token === null) {
          appendMarkup(field, `<m-clickable-chip slot="pending">${esc(SEARCH_FILTERS[pending.key].label)} ${esc(pending.op)}</m-clickable-chip>`);
        }
        if (editing && tokenMenu.open) {
          const chip = field.querySelector(`[data-token="${editing.index}"] [data-part="${editing.part}"]`);
          if (chip) tokenMenu.anchorElement = chip;
          else tokenMenu.open = false;
        }
        // Where the field's popover hangs: under the value chip of the filter being filled (multiple values),
        // else at the field, which lines it up with where the next value goes.
        const building = pending && pending.token !== null
          ? field.querySelector(`[data-token="${pending.token}"] [data-part="value"]`)
          : null;
        fieldMenu.anchorElement = building;
      };
      const renderFieldMenu = () => {
        const box = fieldMenu.querySelector('[data-menu]');
        setMarkup(box, pending
          ? valuesAndOps(pending.key, pending.token === null ? [] : tokens[pending.token].values, pending.op)
          : keysList());
      };
      const openFieldMenu = () => {
        if (field.disabled) return;
        tokenMenu.open = false;
        renderFieldMenu();
        fieldMenu.open = true;
      };
      const endPending = () => {
        pending = null;
        renderField();
        renderFieldMenu();
      };
      renderField();
      renderFieldMenu();

      field.addEventListener('focus', openFieldMenu, { signal });
      field.addEventListener('pendingcancel', endPending, { signal });
      // The clear button: drop every filter at once (instead of a remove event per chip).
      field.addEventListener('clear', (event) => {
        event.preventDefault();
        tokens.length = 0;
        pending = null;
        tokenMenu.open = false;
        renderField();
        renderFieldMenu();
      }, { signal });
      field.addEventListener('remove', (event) => {
        const index = Number(event.target.closest('[data-token]')?.dataset.token);
        if (Number.isNaN(index)) return;
        tokens.splice(index, 1);
        if (pending?.token === index) pending = null;
        else if (pending?.token > index) pending.token -= 1;
        tokenMenu.open = false;
        renderField();
        renderFieldMenu();
      }, { signal });
      // Closing the popover ends the filter being built: a multi-value one keeps its token, one with no value
      // yet ("Vendor is") is dropped, as in the admin.
      fieldMenu.addEventListener('hide', () => { if (pending) endPending(); }, { signal });

      field.addEventListener('click', (event) => {
        if (field.disabled) return;
        const chip = event.target.closest?.('m-clickable-chip[data-part]');
        const token = chip?.closest('[data-token]');
        if (!chip || !token) {
          if (!event.target.closest?.('m-clickable-chip')) openFieldMenu();
          return;
        }
        const index = Number(token.dataset.token);
        const t = tokens[index];
        editing = { index, part: chip.dataset.part };
        setMarkup(tokenMenu.querySelector('[data-menu]'), editing.part === 'key' ? opsList(t.key, t.op, true) : valuesAndOps(t.key, t.values, t.op));
        fieldMenu.open = false;
        tokenMenu.anchorElement = chip;
        tokenMenu.open = true;
      }, { signal });

      fieldMenu.addEventListener('change', (event) => {
        const picked = event.target.closest?.('m-choice-list');
        if (!picked) return;
        const values = picked.values;
        const role = picked.dataset.role;
        // A menu built for a filter that has since ended: show what the field is on now.
        if (role !== 'keys' && !pending) {
          renderFieldMenu();
          return;
        }
        if (role === 'keys') {
          pending = { key: values[0], op: SEARCH_FILTERS[values[0]].ops[0], token: null };
        } else if (role === 'ops') {
          pending.op = values[0];
          if (pending.token !== null) tokens[pending.token].op = values[0];
        } else if (SEARCH_FILTERS[pending.key].multiple) {
          if (pending.token === null && values.length) {
            tokens.push({ key: pending.key, op: pending.op, values });
            pending.token = tokens.length - 1;
          } else if (pending.token !== null && values.length) {
            tokens[pending.token].values = values;
          } else if (pending.token !== null) {
            tokens.splice(pending.token, 1);
            pending.token = null;
          }
          renderField();
          return; // keep the checkbox list as it is
        } else {
          tokens.push({ key: pending.key, op: pending.op, values });
          pending = null;
        }
        renderField();
        renderFieldMenu();
        field.focus();
      }, { signal });

      tokenMenu.addEventListener('change', (event) => {
        const picked = event.target.closest?.('m-choice-list');
        if (!picked || !editing) return;
        const t = tokens[editing.index];
        const values = picked.values;
        if (picked.dataset.role === 'ops') {
          t.op = values[0];
        } else if (values.length) {
          t.values = values;
        } else {
          tokens.splice(editing.index, 1);
          editing = null;
        }
        const keepOpen = editing && picked.dataset.role === 'values' && SEARCH_FILTERS[t.key].multiple;
        if (!keepOpen) tokenMenu.open = false;
        renderField();
      }, { signal });
    },
  },
  'choice-list': {
    label: 'Choice list',
    tagFor: (side) => `<${side}-choice-list>`,
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Tag' },
      { key: 'labelVisibility', label: 'Label visibility', type: 'select', options: ['visible', 'exclusive'], value: 'visible' },
      { key: 'multiple', label: 'Multiple', type: 'bool', value: false },
      { key: 'picked', label: 'Selected', type: 'select', options: ['Apparel', 'Apparel, SS24', 'None'], value: 'Apparel', note: 'one choice keeps only the first' },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
      { key: 'variant', label: 'Variant', type: 'select', options: ['auto', 'list'], value: 'auto', mOnly: true, note: 'list: the admin filter list, as in a search popover' },
      { key: 'enterHint', label: 'Enter hint', type: 'text', value: '', mOnly: true, when: (v) => v.variant === 'list', note: 'shown on the active row' },
    ],
    markup(side, v) {
      const tag = side + '-choice-list';
      const list = v.variant === 'list';
      const extras = side === 'm' ? attr('variant', list ? v.variant : '') + attr('enter-hint', list ? v.enterHint : '') : '';
      // A single choice list holds one pick at most.
      const picked = v.picked === 'None' ? [] : v.picked.split(', ').slice(0, v.multiple ? undefined : 1);
      const choices = [['Apparel'], ['Image_Done'], ['SS24'], ['Content_Done', true]]
        .map(([c, disabled]) => `\n  <s-choice value="${esc(c)}"${attr('selected', picked.includes(c))}${attr('disabled', disabled)}>${esc(c)}</s-choice>`).join('');
      return '<' + tag + attr('label', v.label) + attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)
        + attr('multiple', v.multiple) + attr('disabled', v.disabled) + attr('details', v.details) + attr('error', v.error) + attr('name', v.name) + extras + '>'
        + choices + '\n</' + tag + '>';
    },
  },
});

// Search demo: the filters, their values and operators, and the tokens the field starts with.
const SEARCH_FILTERS = {
  vendor: { label: 'Vendor', multiple: true, values: ['COLUMBIA', 'MATITMUI', 'matitmui-checkout-extensibility', 'SSP Twins Matitmui', 'UNDER ARMOUR'], ops: ['is', 'is not'] },
  tag: { label: 'Tag', values: ['Apparel', 'Image_Done', 'SS24', 'Content_Done', 'New'], ops: ['is', 'is not'] },
  status: { label: 'Status', values: ['Active', 'Draft', 'Archived'], ops: ['is', 'is not'] },
  type: { label: 'Product type', values: ['Shirts', 'Polos', 'Bras'], ops: ['is', 'is not', 'contains', 'does not contain'] },
};
const SEARCH_SEED = [{ key: 'tag', op: 'is', values: ['Image_Done'] }];
const SEARCH_SEED_MANY = [
  { key: 'vendor', op: 'is', values: ['COLUMBIA', 'MATITMUI', 'matitmui-checkout-extensibility'] },
  { key: 'status', op: 'is', values: ['Active', 'Draft', 'Archived'] },
  { key: 'tag', op: 'is', values: ['Image_Done'] },
];

/** A "Tag is | Image_Done" token: a segmented chip group; the value chip is info-toned and removable. */
function searchToken({ key, op, values }, index, removeOnHover) {
  const label = SEARCH_FILTERS[key].label;
  // As in the admin: the first three values, then how many more.
  const value = values.length > 3 ? `${values.slice(0, 3).join(', ')} + ${values.length - 3} more` : values.join(', ');
  return `<m-clickable-chip-group slot="chips" gap="none" data-token="${index}" accessibilityLabel="Filter: ${esc(label)} ${esc(op)} ${esc(values.join(', '))}">`
    + `<m-clickable-chip data-part="key">${esc(label)} ${esc(op)}</m-clickable-chip>`
    + `<m-clickable-chip data-part="value" tone="info"${attr('remove-on-hover', removeOnHover)} removable>${esc(value)}</m-clickable-chip>`
    + `</m-clickable-chip-group>`;
}

// ---- presets: use cases per component -------------------------------------------------------------------
// Each preset sets some props over the component's defaults. `about` says what the use case shows: what
// Polaris does on its own and what Molaris adds. The first preset is the defaults, where both sides match.

const fieldPresets = (error, written = 'Written by AI') => [
  { id: 'default', label: 'Polaris parity', about: 'No Molaris additions: both sides should look and behave the same.', values: {} },
  { id: 'magic', label: 'Filled by AI', about: 'Molaris adds the magic tone and an indicator, so merchants see which values AI wrote. Polaris has no way to mark them.', values: { tone: 'magic', indicator: true, indicatorLabel: written } },
  { id: 'loading', label: 'AI is writing', about: 'Molaris locks the field while AI works: inert, dimmed, with a sheen. Polaris fields have no loading state.', values: { tone: 'magic', loading: true } },
  { id: 'error', label: 'Validation error', about: 'Shared behavior: both libraries show the error the same way.', values: { error, required: true } },
];

const PRESETS = {
  banner: [
    { id: 'default', label: 'Polaris parity', about: 'An info banner: both sides should match.', values: {} },
    { id: 'magic', label: 'AI suggestion', about: 'Molaris adds the magic tone for AI work. Polaris doesn\'t know it and falls back to its default tone.', values: { tone: 'magic', actions: '1' } },
    { id: 'critical', label: 'Critical with a list', about: 'Shared behavior: heading, block content and actions lay out the same on both sides.', values: { tone: 'critical', heading: '2 products couldn\'t be grouped', message: 'They use the same option values:', list: true, actions: '2', dismissible: false } },
    { id: 'success', label: 'Done', about: 'Shared behavior: a short, dismissible success message.', values: { tone: 'success', message: 'Group created', actions: '0' } },
    { id: 'popover', label: 'In a popover', about: 'Molaris drops a banner\'s padding from 16px to 12px inside a popover. Polaris keeps its page padding. Open each popover to compare; only one stays open at a time.', values: { container: 'popover', tone: 'warning', message: '3 products have no color yet', actions: '1', dismissible: false } },
  ],
  select: [
    { id: 'default', label: 'Polaris parity', about: 'No Molaris additions: both sides should look and behave the same.', values: {} },
    { id: 'magic', label: 'Suggested by AI', about: 'Molaris marks a value AI picked with the magic tone and an indicator. Polaris shows it as any other value.', values: { value: 'blue', tone: 'magic', indicator: true } },
    { id: 'loading', label: 'AI is choosing', about: 'Molaris locks the select while AI works. Polaris has no loading state.', values: { tone: 'magic', loading: true, value: 'black' } },
    { id: 'groups', label: 'Option groups', about: 'Shared behavior: grouped options and an error render the same.', values: { groups: true, error: 'Pick a color', required: true } },
  ],
  'text-field': fieldPresets('This value is already used', 'Added by Magic fill'),
  'text-area': [
    ...fieldPresets('Add a description'),
    {
      id: 'scroll',
      label: 'Overflow',
      about: 'Shared behavior: a long value under a capped wrapper makes both textareas scroll so the Polaris scrollbars can be compared.',
      values: {
        overflow: true,
        rows: '3',
        maxLength: '',
        value: [
          'Cotton polo with a regular fit and a soft collar that holds its shape.',
          '',
          'Fabric: 100% organic cotton jersey, mid-weight, pre-washed so it will not shrink in the dryer.',
          '',
          'Care: machine wash cold with like colors, tumble dry low, warm iron if needed. Do not bleach.',
          '',
          'Fit notes: true to size through the chest; size up for a relaxed streetwear look. Sleeve length hits mid-bicep.',
          '',
          'Ships from the Toronto warehouse in 2–4 business days. Returns accepted within 30 days if unworn with tags attached.',
        ].join('\n'),
      },
    },
  ],
  'number-field': fieldPresets('Enter a quantity', 'Suggested by AI'),
  'money-field': fieldPresets('Enter a price', 'Suggested by AI'),
  'email-field': fieldPresets('Enter a valid email', 'Found by AI'),
  'url-field': fieldPresets('Enter a valid URL', 'Found by AI'),
  'password-field': fieldPresets('Use 8 characters or more', 'Generated'),
  badge: [
    { id: 'default', label: 'Polaris parity', about: 'An info badge: both sides should match.', values: {} },
    { id: 'magic', label: 'AI suggested', about: 'Molaris adds the magic tone. Polaris falls back to its default tone.', values: { tone: 'magic', text: 'Suggested' } },
    { id: 'loading', label: 'Syncing', about: 'Molaris adds a locked loading state with a sheen. Polaris badges are static.', values: { tone: 'auto', loading: true, text: 'Syncing' } },
    { id: 'status', label: 'Strong status', about: 'Molaris adds color="strong": the tone\'s accent fill. In admin-next Polaris keeps one fill per tone.', values: { tone: 'success', color: 'strong', text: 'Active' } },
  ],
  progress: [
    { id: 'default', label: 'Polaris parity', about: 'A plain bar: both sides should match.', values: {} },
    { id: 'magic', label: 'Magic fill running', about: 'Molaris adds the magic tone, a visible label and the value. Polaris shows the bar only.', values: { tone: 'magic', label: 'Assigning combinations', showValue: true } },
    { id: 'indeterminate', label: 'Preparing', about: 'Without a value both libraries show an indeterminate bar; Molaris can label it.', values: { value: '', tone: 'magic', label: 'Preparing products', showValue: false } },
    { id: 'small', label: 'Compact', about: 'Molaris adds sizes, for a bar inside a table row or a card header.', values: { size: 'small', label: '', showValue: false } },
  ],
  'clickable-chip': [
    { id: 'default', label: 'Polaris parity', about: 'A removable chip: both sides should match.', values: {} },
    { id: 'filter', label: 'Filter value', about: 'Molaris adds tones: the admin shows applied filter values in info.', values: { tone: 'info', text: 'VIP' } },
    { id: 'hover', label: 'Remove on hover', about: 'Molaris reveals the remove button on hover, growing the chip so the label never clips.', values: { tone: 'info', removeOnHover: true } },
    { id: 'loading', label: 'Applying', about: 'Molaris locks the chip while a filter applies. Polaris chips have no loading state.', values: { tone: 'info', loading: true } },
  ],
  'clickable-chip-group': [
    { id: 'default', label: 'Tag is | VIP', about: 'Polaris has no joined chips, so its side uses two separate chips. Molaris joins them into one token, as the admin does.', values: {} },
    { id: 'hover', label: 'Remove on hover', about: 'The value chip reveals its remove button on hover.', values: { removeOnHover: true } },
    { id: 'loading', label: 'Applying', about: 'The value chip stays locked while the filter applies.', values: { loading: true } },
    { id: 'spaced', label: 'Separate chips', about: 'With a gap the group reads as separate chips, like the Polaris side.', values: { gap: 'base' } },
  ],
  popover: [
    { id: 'default', label: 'Polaris parity', about: 'A menu from a button inside a clipping box: both popovers should escape it.', values: {} },
    { id: 'chip', label: 'From a chip', about: 'Molaris chips open popovers and stay pressed while they are open. Polaris uses a button here.', values: { trigger: 'chip' } },
    { id: 'anchor', label: 'Anchor width', about: 'Molaris can match the activator\'s width and center under it. Polaris sizes to its content.', values: { inlineSize: 'anchor', placement: 'bottom' } },
    { id: 'above', label: 'Above', about: 'Molaris takes a placement; Polaris picks one itself.', values: { placement: 'top-start' } },
    { id: 'capped', label: 'Capped height', about: 'Shared behavior: a max block size makes both popovers scroll their content.', values: { maxBlockSize: '80px' } },
  ],
  'search-field': [
    { id: 'default', label: 'Polaris parity', about: 'A plain search field: both sides should match.', values: {} },
    { id: 'filters', label: 'Admin index filters', about: 'Molaris turns the field into the admin\'s search and filter: tokens such as "Tag is | Image_Done", a pending key and a suggestion list. Polaris can\'t hold chips in a field.', values: { filters: true } },
    { id: 'hover', label: 'Filters, remove on hover', about: 'The same filters, with remove buttons that appear on hover.', values: { filters: true, removeOnHover: true } },
    { id: 'many', label: 'Many filters', about: 'As in the admin, filters and the query stay on one line that scrolls sideways, faded where it is clipped. Focus the field to see the clear button, which drops the query and every filter.', values: { filters: true, manyFilters: true } },
    { id: 'wrap', label: 'Many filters, wrapped', about: 'filterOverflow="wrap": the filters wrap onto more lines and the field grows instead of scrolling.', values: { filters: true, manyFilters: true, filterOverflow: 'wrap' } },
    { id: 'disabled', label: 'Disabled with filters', about: 'Both fields lock the same way; on the Molaris side the filter chips lock with the field, as fieldset controls do.', values: { disabled: true, filters: true } },
  ],
  'choice-list': [
    { id: 'default', label: 'Polaris parity', about: 'Radio buttons: Molaris mirrors s-choice-list exactly.', values: {} },
    { id: 'filter', label: 'Filter menu', about: 'Molaris adds the admin\'s filter list: a check for the picked value and an active row.', values: { variant: 'list' } },
    { id: 'keyboard', label: 'Keyboard', about: 'Click a row or Tab to the list, then ↑ ↓ move the active row, Home and End jump, Enter or Space picks. The Enter hint marks the row Enter picks; a search field drives the same keys while focus stays in it.', values: { variant: 'list', enterHint: 'Enter' } },
    { id: 'multi', label: 'Multi-select filter', about: 'The filter list with a checkbox per row, as the admin shows for vendors.', values: { variant: 'list', multiple: true, picked: 'Apparel, SS24' } },
    { id: 'error', label: 'Nothing picked', about: 'Shared behavior: a multiple list with no pick shows its error in place of the details, on both sides.', values: { multiple: true, picked: 'None', error: 'Pick at least one tag', details: 'Used to group products' } },
  ],
};

/** Values with every hidden control (when() false) back at its default: a setting you can't see changes nothing. */
function effective(comp, values) {
  const out = { ...values };
  for (const c of comp.controls) if (c.when && !c.when(values)) out[c.key] = c.value;
  return out;
}

const defaults = () => Object.fromEntries(Object.entries(COMPONENTS).map(([k, c]) => [k, Object.fromEntries(c.controls.map((x) => [x.key, x.value]))]));

// ---- shell: catalogue -----------------------------------------------------------------------------------

const GROUPS = [
  ['Feedback', 'info', ['banner', 'badge', 'progress']],
  ['Forms', 'text-field', ['select', 'text-field', 'text-area', 'number-field', 'money-field', 'email-field', 'url-field', 'password-field', 'search-field', 'choice-list']],
  ['Actions', 'chip', ['clickable-chip', 'clickable-chip-group']],
  ['Overlays', 'popover', ['popover']],
];
const groupOf = (key) => GROUPS.find(([, , keys]) => keys.includes(key)) ?? ['Other', 'layers', []];

/** One line per component: what it is, then what Molaris adds. */
const ABOUT = {
  banner: 'Prominent messages about a task or the page. Molaris adds the magic tone for AI work.',
  badge: 'Short status labels. Molaris adds the magic tone and a locked loading state.',
  progress: 'Progress of a long task. Molaris adds a visible label, the value and sizes.',
  select: 'Pick one option from a list. Molaris adds tones, an indicator and loading.',
  'text-field': 'Single-line text input. Molaris adds tones, an indicator and loading.',
  'text-area': 'Multi-line text input. Molaris adds tones, an indicator and loading.',
  'number-field': 'Numeric input with steppers. Molaris adds tones, an indicator and loading.',
  'money-field': 'Amount input in a currency. Molaris adds tones, an indicator and loading.',
  'email-field': 'Email input. Molaris adds tones, an indicator and loading.',
  'url-field': 'URL input. Molaris adds tones, an indicator and loading.',
  'password-field': 'Password input. Molaris adds tones, an indicator and loading.',
  'search-field': 'Search input. Molaris adds the admin index filters: chips, a pending key and a suggestion list.',
  'choice-list': 'Single or multiple choice. Molaris adds the admin filter list variant with keyboard support.',
  'clickable-chip': 'Compact, removable token. Molaris adds tones, remove on hover and loading.',
  'clickable-chip-group': 'Joined chips that read as one token, such as "Tag is | VIP". Molaris only.',
  popover: 'Floating content anchored to an activator. Molaris adds placement and inline size.',
};

const BACKGROUNDS = [['surface', 'White canvas'], ['admin', 'Admin background'], ['grid', 'Dotted grid']];
const LAYOUTS = [['split', 'Side by side', 'columns'], ['stack', 'Stacked', 'rows']];
const HLJS = 'https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.10.0/es';
const QR_LIB = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.4/+esm';

// Device frames, in CSS pixels. The status bar is drawn on the frame, so the page gets the rest of the height.
// iPad mini is 48rem wide: there Polaris switches to its desktop layout.
const DEVICES = {
  none: { label: 'Responsive', icon: 'responsive', hint: 'Fills the canvas' },
  'iphone-se': { label: 'iPhone SE', icon: 'phone', width: 375, height: 667, bar: 20 },
  'iphone-15': { label: 'iPhone 15', icon: 'phone', width: 393, height: 852, bar: 47, island: true },
  'pixel-7': { label: 'Pixel 7', icon: 'phone', width: 412, height: 915, bar: 32 },
  'ipad-mini': { label: 'iPad mini', icon: 'tablet', width: 768, height: 1024, bar: 24 },
};
const BEZEL = 10;
const DESKTOP_MIN = 320; // the desktop column beside a device, see .mpg-canvas

// ---- shell: icons (20px, stroked) -----------------------------------------------------------------------

const ICONS = {
  info: '<rect x="3" y="4" width="14" height="12" rx="2.5"/><path d="M10 9v3.5M10 7h.01"/>',
  banner: '<rect x="3" y="4" width="14" height="12" rx="2.5"/><path d="M10 9v3.5M10 7h.01"/>',
  badge: '<rect x="3" y="6.5" width="14" height="7" rx="3.5"/><path d="M7 10h6"/>',
  progress: '<rect x="3" y="8" width="14" height="4" rx="2"/><path d="M5 10h5"/>',
  select: '<rect x="3" y="5" width="14" height="10" rx="2.5"/><path d="m11.5 9 1.5 1.5L14.5 9"/>',
  'text-field': '<rect x="2.5" y="5.5" width="15" height="9" rx="2.5"/><path d="M6 8v4"/>',
  'text-area': '<rect x="3" y="3.5" width="14" height="13" rx="2.5"/><path d="M6.5 7.5h7M6.5 10.5h7M6.5 13.5h4"/>',
  'number-field': '<path d="M8 4 6.5 16M13.5 4 12 16M4.5 7.5h12M3.5 12.5h12"/>',
  'money-field': '<circle cx="10" cy="10" r="7"/><path d="M12.2 7.8c-.4-.7-1.2-1.1-2.2-1.1-1.3 0-2.2.7-2.2 1.6 0 2.3 4.6 1.2 4.6 3.5 0 1-.9 1.6-2.4 1.6-1 0-1.9-.4-2.3-1.1M10 5.2v1.5M10 13.3v1.5"/>',
  'email-field': '<circle cx="10" cy="10" r="3"/><path d="M13 10v1.2a2.2 2.2 0 0 0 4.4 0V10a7.4 7.4 0 1 0-2.9 5.9"/>',
  'url-field': '<path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.9.9M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l.9-.9"/>',
  'password-field': '<rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9M10 12.5v1"/>',
  'search-field': '<circle cx="9" cy="9" r="5"/><path d="m16 16-3.5-3.5"/>',
  'choice-list': '<path d="m3.5 6 1.5 1.5L7.5 5M3.5 13l1.5 1.5L7.5 12M10 6.5h6.5M10 13.5h6.5"/>',
  chip: '<rect x="2.5" y="6" width="15" height="8" rx="4"/><path d="m11.8 8.8 2.4 2.4M14.2 8.8l-2.4 2.4"/>',
  'clickable-chip': '<rect x="2.5" y="6" width="15" height="8" rx="4"/><path d="m11.8 8.8 2.4 2.4M14.2 8.8l-2.4 2.4"/>',
  'clickable-chip-group': '<rect x="2" y="6" width="7.5" height="8" rx="4"/><rect x="10.5" y="6" width="7.5" height="8" rx="4"/>',
  popover: '<rect x="3" y="3" width="14" height="10" rx="2.5"/><path d="m8 13 2 3 2-3"/>',
  layers: '<path d="m10 3 7 3.5-7 3.5-7-3.5L10 3ZM3 10l7 3.5 7-3.5M3 13.5 10 17l7-3.5"/>',
  sparkle: '<path d="M9 3c.4 3.2 1.8 4.6 5 5-3.2.4-4.6 1.8-5 5-.4-3.2-1.8-4.6-5-5 3.2-.4 4.6-1.8 5-5ZM15 12.5c.2 1.4.8 2 2.2 2.2-1.4.2-2 .8-2.2 2.3-.2-1.5-.8-2.1-2.2-2.3 1.4-.2 2-.8 2.2-2.2Z"/>',
  search: '<circle cx="9" cy="9" r="5"/><path d="m16 16-3.5-3.5"/>',
  columns: '<rect x="3" y="4" width="14" height="12" rx="2.5"/><path d="M10 4v12"/>',
  rows: '<rect x="3" y="4" width="14" height="12" rx="2.5"/><path d="M3 10h14"/>',
  sun: '<circle cx="10" cy="10" r="3.2"/><path d="M10 2.5V4M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1 1M14.3 14.3l1 1M4.7 15.3l1-1M14.3 5.7l1-1"/>',
  moon: '<path d="M16.5 12.2A6.5 6.5 0 0 1 7.8 3.5a6.5 6.5 0 1 0 8.7 8.7Z"/>',
  phone: '<rect x="5.5" y="2.5" width="9" height="15" rx="2.2"/><path d="M9 14.5h2"/>',
  tablet: '<rect x="3.5" y="2.5" width="13" height="15" rx="2.2"/><path d="M9 14.5h2"/>',
  desktop: '<rect x="2.5" y="3.5" width="15" height="10" rx="2"/><path d="M7 17h6M10 13.5V17"/>',
  responsive: '<path d="M3 6.5V5a2 2 0 0 1 2-2h1.5M13.5 3H15a2 2 0 0 1 2 2v1.5M17 13.5V15a2 2 0 0 1-2 2h-1.5M6.5 17H5a2 2 0 0 1-2-2v-1.5"/>',
  rotate: '<path d="M15.5 8A6 6 0 0 0 4.6 6.5M4.5 3v3.5H8M4.5 12a6 6 0 0 0 10.9 1.5M15.5 17v-3.5H12"/>',
  code: '<path d="m7 6-4 4 4 4M13 6l4 4-4 4"/>',
  copy: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>',
  check: '<path d="m4.5 10.5 3.5 3.5 7.5-8"/>',
  trash: '<path d="M4 6h12M8 6V4.5h4V6M5.5 6l.7 9.5a1.5 1.5 0 0 0 1.5 1.5h4.6a1.5 1.5 0 0 0 1.5-1.5L14.5 6"/>',
  reset: '<path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5V7h3.5"/>',
  qr: '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="12" y="3" width="5" height="5" rx="1"/><rect x="3" y="12" width="5" height="5" rx="1"/><path d="M12 12h2v2M17 12v.01M12 17h.01M15 15h2v2h-2"/>',
  chevron: '<path d="m6 8 4 4 4-4"/>',
  bolt: '<path d="M11 2.5 4.5 11H10l-1 6.5L15.5 9H10l1-6.5Z"/>',
  sliders: '<path d="M4 6h6M14 6h2M4 14h2M10 14h6"/><circle cx="12" cy="6" r="2"/><circle cx="8" cy="14" r="2"/>',
  canvas: '<rect x="3" y="3" width="14" height="14" rx="2.5"/><path d="m3 13 4-4 4 4 2-2 4 4"/>',
  touch: '<path d="M8 9.5V4.8a1.3 1.3 0 0 1 2.6 0V9l3.6.7a2 2 0 0 1 1.6 2.2l-.5 3.6a2 2 0 0 1-2 1.5H9.6a2 2 0 0 1-1.6-.8l-2.6-3.4a1.3 1.3 0 0 1 2-1.6L8 11.8"/>',
};
const icon = (name, cls = '') => `<svg class="mpg-icon ${cls}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] ?? ICONS.layers}</svg>`;

// ---- shell: code ----------------------------------------------------------------------------------------

const VOID_TAGS = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const WRAP_AT = 64;

/** Pretty-prints a markup snippet: one element per line, nested by depth, attributes wrapped when long. */
function formatMarkup(markup) {
  const root = { children: [] };
  const stack = [root];
  for (const [token] of markup.matchAll(/<\/?[a-zA-Z][^>]*>|[^<]+/g)) {
    const top = stack[stack.length - 1];
    if (token.startsWith('</')) {
      if (stack.length > 1) stack.pop();
    } else if (token.startsWith('<')) {
      const [, tag, rest] = token.match(/^<([a-zA-Z][\w-]*)([\s\S]*?)\/?>$/) ?? [];
      if (!tag) continue;
      const node = { tag, attrs: rest.match(/[^\s=]+(?:="[^"]*")?/g) ?? [], children: [] };
      top.children.push(node);
      if (!VOID_TAGS.has(tag.toLowerCase()) && !token.endsWith('/>')) stack.push(node);
    } else if (token.trim()) {
      top.children.push({ text: token.trim().replace(/\s+/g, ' ') });
    }
  }
  const lines = [];
  const print = (node, depth) => {
    const pad = '  '.repeat(depth);
    if (node.text) {
      lines.push(pad + node.text);
      return;
    }
    const inline = `<${node.tag}${node.attrs.map((a) => ` ${a}`).join('')}>`;
    const open = inline.length + pad.length <= WRAP_AT || node.attrs.length < 2
      ? [pad + inline]
      : [`${pad}<${node.tag}`, ...node.attrs.map((a) => `${pad}  ${a}`), `${pad}>`];
    const close = VOID_TAGS.has(node.tag.toLowerCase()) ? '' : `</${node.tag}>`;
    const onlyText = node.children.length === 1 && node.children[0].text;
    if (!node.children.length || (onlyText && open.length === 1 && (open[0] + onlyText + close).length <= WRAP_AT + 16)) {
      open[open.length - 1] += `${onlyText || ''}${close}`;
      lines.push(...open);
      return;
    }
    lines.push(...open);
    node.children.forEach((child) => print(child, depth + 1));
    if (close) lines.push(pad + close);
  };
  root.children.forEach((child) => print(child, 0));
  return lines.join('\n');
}

let highlighter = null;
/** highlight.js (core + HTML) from the CDN, once; plain text if it can't load. */
function loadHighlighter() {
  highlighter ??= Promise.all([import(`${HLJS}/core.min.js`), import(`${HLJS}/languages/xml.min.js`)])
    .then(([core, xml]) => {
      const hljs = core.default;
      hljs.registerLanguage('xml', xml.default);
      return hljs;
    })
    .catch(() => null);
  return highlighter;
}

let qrLib = null;
const loadQr = () => (qrLib ??= import(QR_LIB).then((m) => m.default ?? m).catch(() => null));

/** Shell color scheme: the saved choice, else light. Canvases stay light, as the admin is. */
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.mpgTheme = dark ? 'dark' : 'light';
  return dark;
}

// ---- shell: device frames -------------------------------------------------------------------------------

/**
 * The document a device frame shows: this page's import map, styles and scripts around one side's stage.
 * It's a srcdoc, so it shares this page's origin and isn't subject to the storefront's framing rules.
 */
function frameDocument(side) {
  const importMap = document.querySelector('script[type="importmap"]')?.outerHTML ?? '';
  const styles = [...document.querySelectorAll('link[rel="stylesheet"]')]
    .filter((link) => /molaris-playground|fonts\.googleapis/.test(link.href))
    .map((link) => `<link rel="stylesheet" href="${link.href}">`);
  const scripts = [...document.querySelectorAll('script[src]')]
    .filter((script) => /polaris-2\.js|molaris-2\.js|molaris-playground\.js/.test(script.src))
    .map((script) => `<script${script.type ? ` type="${script.type}"` : ''} src="${script.src}"${script.defer ? ' defer' : ''}></script>`);
  return `<!doctype html><html class="mpg-framed" lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${importMap}${styles.join('')}${scripts.join('')}</head><body class="mpg-body"><molaris-playground data-frame="${side}"></molaris-playground></body></html>`;
}

/** Custom element tags in a piece of markup that aren't defined yet. */
const undefinedTags = (markup) => [...new Set((markup.match(/<[a-z]+-[a-z-]+/g) ?? []).map((t) => t.slice(1)))]
  .filter((tag) => !customElements.get(tag));

/**
 * Resolves when every tag is defined, or after 5s so a failed script can't hold the stage. Markup must not go
 * in before: s-choice-list reads its s-choice children when it first renders, and if they aren't upgraded yet
 * every value reads undefined, so every radio shows as picked and none as disabled.
 */
const whenDefined = (tags) => Promise.race([
  Promise.all(tags.map((tag) => customElements.whenDefined(tag))),
  new Promise((resolve) => setTimeout(resolve, 5000)),
]);

/** Frame mode: one side's stage, rendered from the parent's messages. */
class PlaygroundFrame {
  #root;
  #side;
  #wiring = null;
  #pendingRender = null;

  constructor(root, side) {
    this.#root = root;
    this.#side = side;
    root.innerHTML = '<div class="mpg-frame"><div class="mpg-stage" data-stage></div></div>';
    const stage = root.querySelector('[data-stage]');
    addEventListener('message', (e) => {
      if (e.source === parent && e.data?.mpg === 'render') this.#render(e.data);
    });
    parent.postMessage({ mpg: 'ready' }, '*');
  }

  #render(data, waited = false) {
    const { component, values, background } = data;
    const comp = COMPONENTS[component];
    if (!comp) return;
    const markup = comp.markup(this.#side, effective(comp, values));
    const pending = undefinedTags(markup);
    if (pending.length && !waited) {
      this.#pendingRender = data;
      whenDefined(pending).then(() => this.#pendingRender === data && this.#render(data, true));
      return;
    }
    this.#pendingRender = null;
    this.#root.querySelector('.mpg-frame').dataset.bg = background;
    const stage = this.#root.querySelector('[data-stage]');
    this.#wiring?.abort();
    setMarkup(stage, markup);
    if (comp.wire) {
      this.#wiring = new AbortController();
      comp.wire(stage, this.#side, this.#wiring.signal);
    }
  }
}

// ---- shell: the workbench -------------------------------------------------------------------------------

const STATUS_ICONS = '<svg viewBox="0 0 36 12" width="36" height="12" aria-hidden="true"><path fill="currentColor" d="M1 8.5h2.2V11H1zM5 6.5h2.2V11H5zM9 4.5h2.2V11H9z"/><rect x="16.5" y="1.5" width="17" height="9" rx="2.6" fill="none" stroke="currentColor" opacity=".5"/><rect x="18.3" y="3.3" width="12" height="5.4" rx="1.3" fill="currentColor"/></svg>';

class MolarisPlayground extends HTMLElement {
  /** Prop sections the user collapsed, kept across components. */
  #closedSections = new Set();

  #state;
  #controller;
  #wiring = {};
  #pendingUpdate = null;
  #markup = { s: '', m: '' };
  #ready = { s: false, m: false };
  #resize = null;

  connectedCallback() {
    if (this.dataset.frame in SIDES && window.parent !== window) {
      new PlaygroundFrame(this, this.dataset.frame);
      return;
    }
    this.#controller = new AbortController();
    const saved = this.#load();
    const base = defaults();
    const query = new URLSearchParams(location.search).get('c');
    const narrow = matchMedia('(max-width: 760px)').matches;
    this.#state = {
      component: query in COMPONENTS ? query : saved?.component in COMPONENTS ? saved.component : 'search-field',
      theme: saved?.theme === 'dark' ? 'dark' : 'light',
      device: saved?.device in DEVICES && !narrow ? saved.device : 'none',
      landscape: Boolean(saved?.landscape),
      withDesktop: Boolean(saved?.withDesktop),
      background: BACKGROUNDS.some(([v]) => v === saved?.background) ? saved.background : 'surface',
      layout: saved?.layout === 'stack' ? 'stack' : 'split',
      code: saved?.code ?? true,
      query: '',
      values: base,
    };
    applyTheme(this.#state.theme);
    this.#renderShell();
    this.#syncChrome();
    this.#renderDevices();
    // Read the linked use case first: selecting the component rewrites the page link.
    const preset = new URLSearchParams(location.search).get('p');
    this.#select(this.#state.component);
    if (preset && PRESETS[this.#state.component]?.some((p) => p.id === preset)) this.#applyPreset(preset);
  }

  disconnectedCallback() {
    this.#controller?.abort();
    this.#resize?.disconnect();
    for (const c of Object.values(this.#wiring)) c?.abort();
  }

  #load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
      // v3 values predate the neutral defaults: keep its view settings only.
      const { values, ...view } = JSON.parse(localStorage.getItem('molaris-playground:v3')) ?? {};
      return view;
    } catch {
      return null;
    }
  }

  #save() {
    // Props aren't kept: every component opens on its first use case.
    const { query, values, ...kept } = this.#state;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(kept)); } catch { /* storage unavailable */ }
  }

  $(selector) { return this.querySelector(selector); }

  #pane(side) { return this.querySelector(`.mpg-pane[data-side="${side}"]`); }

  // ---- layout -------------------------------------------------------------------------------------------

  #renderShell() {
    const deviceItems = Object.entries(DEVICES).map(([key, d]) => `
      <button type="button" class="mpg-menu-item" role="menuitemradio" data-device-option="${key}">
        ${icon(d.icon)}<span class="mpg-menu-text"><b>${d.label}</b><small>${d.width ? `${d.width} × ${d.height}` : d.hint}</small></span>${icon('check', 'mpg-menu-check')}
      </button>`).join('');
    const tip = (text) => `data-tip="${text}" aria-label="${text}"`;
    this.innerHTML = `
      <div class="mpg-app">
        <header class="mpg-top">
          <a class="mpg-brand" href="?" data-home><span class="mpg-logo" aria-hidden="true">M</span><span>Molaris</span><span class="mpg-version" data-version></span></a>
          <span class="mpg-top-sub">Playground</span>
          <div class="mpg-top-tools">
            <div class="mpg-pop-wrap">
              <button type="button" class="mpg-tool-btn" data-menu-button="viewport" aria-haspopup="menu" aria-expanded="false">
                <span data-viewport-icon></span><span class="mpg-tool-label" data-viewport-label></span>${icon('chevron', 'mpg-chev')}
              </button>
              <div class="mpg-menu" data-menu="viewport" role="menu" hidden>
                <p class="mpg-menu-label">Viewport</p>
                ${deviceItems}
                <hr>
                <label class="mpg-menu-item mpg-menu-toggle" data-needs-device>${icon('rotate')}<span class="mpg-menu-text"><b>Landscape</b><small>Rotate the device</small></span><input type="checkbox" class="mpg-switch" data-opt="landscape"></label>
                <label class="mpg-menu-item mpg-menu-toggle" data-needs-device>${icon('desktop')}<span class="mpg-menu-text"><b>Desktop beside device</b><small>Compare both sizes</small></span><input type="checkbox" class="mpg-switch" data-opt="withDesktop"></label>
                <hr>
                <button type="button" class="mpg-menu-item" data-open-qr>${icon('qr')}<span class="mpg-menu-text"><b>Open on your phone</b><small>Real touch sizes</small></span></button>
              </div>
            </div>
            <span class="mpg-top-sep" aria-hidden="true"></span>
            <div class="mpg-seg mpg-seg--icons" role="radiogroup" aria-label="Layout" data-seg="layout">
              ${LAYOUTS.map(([v, label, ic]) => `<button type="button" role="radio" data-value="${v}" ${tip(label)}>${icon(ic)}</button>`).join('')}
            </div>
            <div class="mpg-seg mpg-seg--icons" role="radiogroup" aria-label="Canvas" data-seg="background">
              ${BACKGROUNDS.map(([v, label]) => `<button type="button" role="radio" data-value="${v}" ${tip(label)}><span class="mpg-swatch mpg-swatch--${v}"></span></button>`).join('')}
            </div>
            <button type="button" class="mpg-icon-btn" data-toggle="code" ${tip('Show code')}>${icon('code')}</button>
            <span class="mpg-top-sep" aria-hidden="true"></span>
            <div class="mpg-pop-wrap">
              <button type="button" class="mpg-icon-btn" data-menu-button="qr" aria-expanded="false" ${tip('Open on your phone')}>${icon('qr')}</button>
              <div class="mpg-menu mpg-qr" data-menu="qr" hidden>
                <div class="mpg-qr-code" data-qr-code></div>
                <p><b>Open on your phone</b>Scan with the camera. Polaris uses its touch sizes only on touch screens, so this is the real mobile view.</p>
                <code data-qr-url></code>
              </div>
            </div>
            <button type="button" class="mpg-icon-btn" data-toggle="theme" ${tip('Dark mode')}></button>
          </div>
        </header>

        <nav class="mpg-side" aria-label="Components">
          <label class="mpg-search">${icon('search')}<input type="search" placeholder="Find a component" data-search aria-label="Find a component"><kbd>⌘K</kbd></label>
          <div class="mpg-nav" data-nav></div>
          <div class="mpg-side-foot"><span class="mpg-legend"><span class="mpg-lib">Polaris</span><span class="mpg-lib mpg-lib--m">Molaris</span></span><span>Mods for polaris-2.js. Shared props render on both sides, Molaris additions on Molaris only.</span></div>
        </nav>

        <main class="mpg-main">
          <div class="mpg-intro">
            <div class="mpg-head">
              <span class="mpg-hero-icon" data-hero-icon></span>
              <div class="mpg-head-text">
                <p class="mpg-crumb" data-crumb></p>
                <h1 class="mpg-title" data-title></h1>
                <p class="mpg-about" data-about></p>
              </div>
            </div>
            <section class="mpg-presets" aria-label="Use cases">
              <div class="mpg-preset-list" role="radiogroup" aria-label="Use cases" data-presets></div>
              <p class="mpg-preset-about" data-preset-about></p>
            </section>
          </div>
          <div class="mpg-device-note">${icon('touch')}<span><b>Width only.</b> Polaris switches to touch sizes on touch screens, not narrow windows.</span><button type="button" class="mpg-link" data-open-qr>Open on your phone</button></div>
          <div class="mpg-panes">
            ${Object.entries(SIDES).map(([side, name]) => `
              <section class="mpg-pane" data-side="${side}" aria-label="${name}">
                <header class="mpg-pane-head">
                  <span class="mpg-lib mpg-lib--${side}">${name}</span>
                  <code class="mpg-pane-tag" data-tag></code>
                  <button type="button" class="mpg-icon-btn" data-copy="${side}" ${tip(`Copy ${name} markup`)}>${icon('copy')}</button>
                </header>
                <div class="mpg-canvas" data-canvas>
                  ${side === 's' ? '<div class="mpg-unsupported" data-unsupported hidden><span class="mpg-unsupported-label"></span></div>' : ''}
                  <div class="mpg-stage" data-stage data-caption="Desktop"></div>
                  <div class="mpg-device" data-device-frame hidden>
                    <div class="mpg-device-body"><div class="mpg-device-screen">
                      <div class="mpg-statusbar"><span>9:41</span><span class="mpg-island"></span>${STATUS_ICONS}</div>
                      <iframe title="${name} on a device" data-frame></iframe>
                    </div></div>
                  </div>
                </div>
                <div class="mpg-code-wrap">
                  <p class="mpg-code-head">${icon('code')}<span>HTML</span><span class="mpg-code-lines" data-lines></span></p>
                  <pre class="mpg-code"><code class="language-xml" data-code-block></code></pre>
                </div>
              </section>`).join('')}
          </div>
        </main>

        <aside class="mpg-inspector" aria-label="Props">
          <header class="mpg-inspector-head"><h2>${icon('sliders')}Props</h2><button type="button" class="mpg-ghost" data-reset>${icon('reset')}<span>Reset</span></button></header>
          <form class="mpg-props" data-controls></form>
        </aside>
      </div>`;
    this.#bind();
  }

  #bind() {
    const { signal } = this.#controller;
    const on = (target, type, fn) => target.addEventListener(type, fn, { signal });
    const s = this.#state;

    const version = () => window.Molaris?.version;
    this.$('[data-version]').textContent = version() ? `v${version()}` : '';
    customElements.whenDefined('m-banner').then(() => {
      if (version()) this.$('[data-version]').textContent = `v${version()}`;
    });

    // Sidebar
    const search = this.$('[data-search]');
    on(search, 'input', () => {
      s.query = search.value.trim().toLowerCase();
      this.#renderNav();
    });
    on(search, 'keydown', (e) => {
      const first = this.$('[data-nav] [data-component]');
      if (e.key === 'Enter' && first) this.#select(first.dataset.component);
    });
    on(this.$('[data-nav]'), 'click', (e) => {
      const item = e.target.closest('[data-component]');
      if (item) this.#select(item.dataset.component);
    });
    on(this.$('[data-home]'), 'click', (e) => {
      e.preventDefault();
      search.focus();
    });

    // Toolbar
    this.querySelectorAll('[data-seg]').forEach((group) => on(group, 'click', (e) => {
      const button = e.target.closest('[data-value]');
      if (!button) return;
      s[group.dataset.seg] = button.dataset.value;
      this.#syncChrome();
      if (group.dataset.seg === 'background') this.#postToFrames();
      this.#save();
    }));
    on(this.$('[data-toggle="code"]'), 'click', () => {
      s.code = !s.code;
      this.#syncChrome();
      this.#renderCode();
      this.#save();
    });
    on(this.$('[data-toggle="theme"]'), 'click', () => {
      s.theme = document.documentElement.dataset.mpgTheme === 'dark' ? 'light' : 'dark';
      this.#syncChrome();
      this.#save();
    });

    // Menus: one open at a time; outside presses and Escape close them.
    this.querySelectorAll('[data-menu-button]').forEach((button) => on(button, 'click', () => {
      const name = button.dataset.menuButton;
      this.#openMenu(this.$(`[data-menu="${name}"]`).hidden ? name : null);
    }));
    on(document, 'pointerdown', (e) => {
      if (!e.target.closest?.('.mpg-pop-wrap')) this.#openMenu(null);
    });
    on(document, 'keydown', (e) => {
      if (e.key === 'Escape') this.#openMenu(null);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        search.focus();
        search.select();
      }
    });
    on(this.$('[data-menu="viewport"]'), 'click', (e) => {
      const option = e.target.closest('[data-device-option]');
      if (!option) return;
      s.device = option.dataset.deviceOption;
      this.#openMenu(null);
      this.#applyDevice();
    });
    this.querySelectorAll('[data-opt]').forEach((input) => on(input, 'change', () => {
      s[input.dataset.opt] = input.checked;
      this.#applyDevice();
    }));
    this.querySelectorAll('[data-open-qr]').forEach((button) => on(button, 'click', (e) => {
      e.stopPropagation();
      this.#openMenu('qr');
    }));

    // Panes
    this.querySelectorAll('[data-copy]').forEach((button) => on(button, 'click', () => this.#copy(button)));
    on(window, 'message', (e) => this.#onFrameMessage(e));
    this.#resize = new ResizeObserver(() => this.#fitDevices());
    this.querySelectorAll('[data-canvas]').forEach((canvas) => this.#resize.observe(canvas));

    on(this.$('[data-presets]'), 'click', (e) => {
      const button = e.target.closest('[data-preset]');
      if (button) this.#applyPreset(button.dataset.preset);
    });

    // Props
    on(this.$('[data-reset]'), 'click', () => {
      this.#applyPreset(PRESETS[s.component]?.[0]?.id ?? null);
    });
  }

  /** Reflects the state on the app root and the toolbar controls. */
  #syncChrome() {
    const s = this.#state;
    const app = this.$('.mpg-app');
    const device = this.#device();
    Object.assign(app.dataset, { layout: s.layout, bg: s.background, code: String(s.code), device: device ? 'on' : 'none', withDesktop: String(Boolean(device) && s.withDesktop) });
    this.querySelectorAll('[data-seg]').forEach((group) => group.querySelectorAll('[data-value]').forEach((b) => {
      b.setAttribute('aria-checked', String(b.dataset.value === s[group.dataset.seg]));
    }));
    this.$('[data-toggle="code"]').setAttribute('aria-pressed', String(s.code));
    const dark = applyTheme(s.theme);
    const theme = this.$('[data-toggle="theme"]');
    theme.innerHTML = icon(dark ? 'sun' : 'moon');
    theme.dataset.tip = dark ? 'Light mode' : 'Dark mode';
    theme.setAttribute('aria-label', theme.dataset.tip);
    const d = DEVICES[s.device];
    this.$('[data-viewport-icon]').innerHTML = icon(d.icon);
    this.$('[data-viewport-label]').textContent = device ? `${d.label} · ${device.width}` : d.label;
    this.querySelectorAll('[data-device-option]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.deviceOption === s.device)));
    this.querySelectorAll('[data-opt]').forEach((input) => {
      input.checked = Boolean(s[input.dataset.opt]);
      input.disabled = !device;
    });
    this.querySelectorAll('[data-needs-device]').forEach((row) => row.classList.toggle('is-disabled', !device));
  }

  #openMenu(name) {
    this.querySelectorAll('[data-menu]').forEach((menu) => {
      const open = menu.dataset.menu === name;
      menu.hidden = !open;
      this.$(`[data-menu-button="${menu.dataset.menu}"]`)?.setAttribute('aria-expanded', String(open));
    });
    if (name === 'qr') this.#renderQr();
  }

  async #copy(button) {
    try {
      await navigator.clipboard.writeText(formatMarkup(this.#markup[button.dataset.copy]));
      button.innerHTML = icon('check');
      button.classList.add('is-done');
      setTimeout(() => {
        button.innerHTML = icon('copy');
        button.classList.remove('is-done');
      }, 1400);
    } catch { /* clipboard unavailable */ }
  }

  async #renderQr() {
    const url = new URL(location.href);
    url.searchParams.set('c', this.#state.component);
    this.$('[data-qr-url]').textContent = url.href;
    const box = this.$('[data-qr-code]');
    const QRCode = await loadQr();
    box.innerHTML = QRCode
      ? await QRCode.toString(url.href, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#17171c', light: '#ffffff' } })
      : '<span>QR code unavailable</span>';
  }

  // ---- devices ------------------------------------------------------------------------------------------

  #device() {
    const d = DEVICES[this.#state.device];
    if (!d?.width) return null;
    return this.#state.landscape ? { ...d, width: d.height, height: d.width, bar: Math.min(d.bar, 20), island: false } : d;
  }

  #applyDevice() {
    this.#syncChrome();
    this.#renderDevices();
    this.#update();
  }

  /** Device mode renders each side in a device-sized frame; beside the desktop render when asked. */
  #renderDevices() {
    const device = this.#device();
    const both = Boolean(device) && this.#state.withDesktop;
    for (const side of Object.keys(SIDES)) {
      const pane = this.#pane(side);
      const box = pane.querySelector('[data-device-frame]');
      const frame = pane.querySelector('[data-frame]');
      pane.querySelector('[data-stage]').hidden = Boolean(device) && !both;
      box.hidden = !device;
      if (!device) continue;
      box.dataset.caption = `${device.label} · ${device.width} × ${device.height}`;
      box.classList.toggle('is-tablet', device.width >= 600 && device.height >= 600);
      box.classList.toggle('has-island', Boolean(device.island));
      box.style.setProperty('--mpg-dw', `${device.width}px`);
      box.style.setProperty('--mpg-dh', `${device.height}px`);
      box.style.setProperty('--mpg-bar', `${device.bar}px`);
      if (!frame.srcdoc) {
        this.#ready[side] = false;
        frame.srcdoc = frameDocument(side);
      }
    }
    this.#fitDevices();
  }

  /** Scales each device down to fit its canvas, keeping its CSS size. */
  #fitDevices() {
    const device = this.#device();
    if (!device) return;
    for (const side of Object.keys(SIDES)) {
      const canvas = this.#pane(side).querySelector('[data-canvas]');
      const styles = getComputedStyle(canvas);
      const besideDesktop = this.#state.withDesktop ? DESKTOP_MIN + 32 : 0;
      const room = canvas.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight) - besideDesktop;
      const scale = Math.min(1, room / (device.width + BEZEL * 2));
      canvas.querySelector('[data-device-frame]').style.setProperty('--mpg-scale', String(Math.max(0.3, scale)));
    }
  }

  #postToFrames() {
    const s = this.#state;
    if (!this.#device()) return;
    for (const side of Object.keys(SIDES)) {
      const frame = this.#pane(side).querySelector('[data-frame]');
      if (this.#ready[side]) frame.contentWindow?.postMessage({ mpg: 'render', component: s.component, values: s.values[s.component], background: s.background }, '*');
    }
  }

  #onFrameMessage(e) {
    if (!e.data?.mpg) return;
    const side = Object.keys(SIDES).find((k) => this.#pane(k).querySelector('[data-frame]').contentWindow === e.source);
    if (!side) return;
    if (e.data.mpg === 'ready') {
      this.#ready[side] = true;
      this.#postToFrames();
    }
  }

  // ---- components ---------------------------------------------------------------------------------------

  #renderNav() {
    const s = this.#state;
    const q = s.query;
    const matches = (key) => !q || key.includes(q) || COMPONENTS[key].label.toLowerCase().includes(q);
    const listed = new Set(GROUPS.flatMap(([, , keys]) => keys));
    const groups = GROUPS.map(([name, , keys]) => [name, keys.filter((k) => k in COMPONENTS && matches(k))]);
    const others = Object.keys(COMPONENTS).filter((k) => !listed.has(k) && matches(k));
    if (others.length) groups.push(['Other', others]);
    const html = groups.filter(([, keys]) => keys.length).map(([name, keys]) => `
      <div class="mpg-nav-group">
        <p class="mpg-nav-label">${name}</p>
        ${keys.map((k) => {
          return `<button type="button" class="mpg-nav-item" data-component="${k}" aria-current="${k === s.component ? 'page' : 'false'}">${icon(k)}<span class="mpg-nav-text">${esc(COMPONENTS[k].label)}</span></button>`;
        }).join('')}
      </div>`).join('');
    this.$('[data-nav]').innerHTML = html || `<p class="mpg-empty">${icon('search')}No component matches “${esc(q)}”</p>`;
  }

  #select(key) {
    const s = this.#state;
    s.component = key;
    const url = new URL(location.href);
    url.searchParams.set('c', key);
    history.replaceState(null, '', url);
    this.#renderNav();
    const comp = COMPONENTS[key];
    const [group] = groupOf(key);
    this.$('[data-hero-icon]').innerHTML = icon(key);
    this.$('[data-crumb]').textContent = group;
    this.$('[data-title]').textContent = comp.label;
    this.$('[data-about]').textContent = ABOUT[key] ?? '';
    this.#applyPreset(PRESETS[key]?.[0]?.id ?? null);
  }

  // ---- presets ------------------------------------------------------------------------------------------

  #presetValues(preset) {
    return { ...defaults()[this.#state.component], ...preset.values };
  }

  /** The preset the current props match, if any. */
  #activePreset() {
    const values = this.#state.values[this.#state.component];
    return (PRESETS[this.#state.component] ?? []).find((preset) => {
      const wanted = this.#presetValues(preset);
      return Object.keys(wanted).every((k) => String(wanted[k]) === String(values[k]));
    }) ?? null;
  }

  #applyPreset(id) {
    const s = this.#state;
    const preset = (PRESETS[s.component] ?? []).find((p) => p.id === id);
    s.values[s.component] = preset ? this.#presetValues(preset) : defaults()[s.component];
    this.#renderControls();
    this.#update();
    this.#renderPresets();
  }

  #renderPresets() {
    const presets = PRESETS[this.#state.component] ?? [];
    const active = this.#activePreset();
    this.$('.mpg-presets').hidden = !presets.length;
    this.$('[data-presets]').innerHTML = presets.map((p) => `<button type="button" class="mpg-preset" role="radio" aria-checked="${p === active}" data-preset="${p.id}">${esc(p.label)}</button>`).join('')
      + (active ? '' : '<span class="mpg-preset mpg-preset--custom" aria-current="true">Custom</span>');
    this.$('[data-preset-about]').textContent = active?.about ?? 'Your own combination of props. Pick a use case to start from one again.';
    // The page link carries the use case, so a shared link or the phone QR opens the same view.
    const url = new URL(location.href);
    if (active && active !== presets[0]) url.searchParams.set('p', active.id);
    else url.searchParams.delete('p');
    history.replaceState(null, '', url);
    if (!this.$('[data-menu="qr"]').hidden) this.#renderQr();
  }

  // ---- props --------------------------------------------------------------------------------------------

  #renderControls() {
    const s = this.#state;
    const comp = COMPONENTS[s.component];
    const values = s.values[s.component];
    const form = this.$('[data-controls]');
    const shown = (o) => (o === '' ? 'none' : o);
    const field = (c) => {
      const id = `mpg-${s.component}-${c.key}`;
      const note = c.note ? `<span class="mpg-hint" tabindex="0" role="note" aria-label="${esc(c.note)}" data-tip="${esc(c.note)}">${icon('info')}</span>` : '';
      if (c.type === 'bool') {
        return `<label class="mpg-prop mpg-prop--bool" for="${id}"><span class="mpg-prop-label">${esc(c.label)}${note}</span><input type="checkbox" class="mpg-switch" id="${id}" data-key="${c.key}" ${values[c.key] ? 'checked' : ''}></label>`;
      }
      let input;
      if (c.type === 'select' && c.options.length <= 3 && c.options.every((o) => String(o).length <= 9)) {
        input = `<div class="mpg-seg mpg-seg--full" role="radiogroup" aria-labelledby="${id}-label" data-key="${c.key}">${c.options.map((o) => `<button type="button" role="radio" aria-checked="${String(values[c.key]) === o}" data-value="${esc(o)}">${esc(shown(o))}</button>`).join('')}</div>`;
      } else if (c.type === 'select') {
        input = `<select class="mpg-input mpg-select" id="${id}" data-key="${c.key}">${c.options.map((o) => `<option value="${esc(o)}" ${String(values[c.key]) === o ? 'selected' : ''}>${esc(shown(o))}</option>`).join('')}</select>`;
      } else if (c.type === 'textarea') {
        input = `<textarea class="mpg-input" id="${id}" data-key="${c.key}" rows="3">${esc(values[c.key])}</textarea>`;
      } else {
        input = `<input type="text" class="mpg-input" id="${id}" data-key="${c.key}" value="${esc(values[c.key])}" spellcheck="false" placeholder="Empty">`;
      }
      return `<div class="mpg-prop"><span class="mpg-prop-label"><label id="${id}-label" for="${id}">${esc(c.label)}</label>${note}</span>${input}</div>`;
    };
    const visible = comp.controls.filter((c) => !c.when || c.when(values));
    const shared = visible.filter((c) => !c.mOnly);
    const extras = visible.filter((c) => c.mOnly);
    // Shared props in groups by what they do; Molaris additions in their own section, in Molaris color.
    const closed = this.#closedSections;
    const section = (id, title, list, extra = '') => list.length ? `
      <details class="mpg-section${extra}" data-section="${id}" ${closed.has(id) ? '' : 'open'}>
        <summary><span>${title}</span><span class="mpg-count">${list.length}</span>${icon('chevron', 'mpg-chev')}</summary>
        <div class="mpg-section-body">${list.map(field).join('')}</div>
      </details>` : '';
    const grouped = PROP_GROUPS.map(([id, title]) => [id, title, shared.filter((c) => propGroup(c.key) === id)]);
    form.innerHTML = grouped.map(([id, title, list]) => section(id, title, list)).join('')
      + section('molaris', 'Molaris additions', extras, ' mpg-section--m')
      + (shared.length ? '' : '<p class="mpg-note" style="padding:16px">No shared props</p>');
    form.querySelectorAll('details[data-section]').forEach((d) => d.addEventListener('toggle', () => {
      if (d.open) closed.delete(d.dataset.section);
      else closed.add(d.dataset.section);
    }));
    const shownKeys = () => visible.length === comp.controls.filter((c) => !c.when || c.when(values)).length
      && visible.every((c) => !c.when || c.when(values));
    const commit = (key, value) => {
      values[key] = value;
      this.#update();
      // Settings that depend on this one appear or go away.
      if (!shownKeys()) this.#renderControls();
      this.#renderPresets();
    };
    form.oninput = form.onchange = (e) => {
      const el = e.target.closest('input[data-key], select[data-key], textarea[data-key]');
      if (el) commit(el.dataset.key, el.type === 'checkbox' ? el.checked : el.value);
    };
    form.onclick = (e) => {
      const button = e.target.closest('.mpg-seg[data-key] [data-value]');
      if (!button) return;
      button.parentElement.querySelectorAll('[data-value]').forEach((b) => b.setAttribute('aria-checked', String(b === button)));
      commit(button.parentElement.dataset.key, button.dataset.value);
    };
    form.onsubmit = (e) => e.preventDefault();
  }

  // ---- stage --------------------------------------------------------------------------------------------

  #update(waited = false) {
    const s = this.#state;
    const comp = COMPONENTS[s.component];
    const values = effective(comp, s.values[s.component]);
    const inline = !this.#device() || s.withDesktop;
    // Until Polaris and Molaris define every element the markup uses, the stages wait; see whenDefined().
    const pending = inline && !waited ? Object.keys(SIDES).flatMap((side) => undefinedTags(comp.markup(side, values))) : [];
    const ready = pending.length === 0;
    const token = (this.#pendingUpdate = ready ? null : Symbol('update'));
    if (!ready) whenDefined(pending).then(() => this.#pendingUpdate === token && this.#update(true));
    for (const side of Object.keys(SIDES)) {
      const pane = this.#pane(side);
      const markup = comp.markup(side, values);
      this.#markup[side] = markup;
      pane.querySelector('[data-tag]').textContent = comp.tagFor?.(side) ?? `<${side}-${s.component}>`;
      const stage = pane.querySelector('[data-stage]');
      this.#wiring[side]?.abort();
      setMarkup(stage, inline && ready ? markup : '');
      if (comp.wire && inline && ready) {
        this.#wiring[side] = new AbortController();
        comp.wire(stage, side, this.#wiring[side].signal);
      }
    }
    this.#renderUnsupported(comp, values);
    this.#postToFrames();
    this.#renderCode();
    this.#save();
  }

  /** Over the Polaris side: hatching and the Molaris additions in use, which only the Molaris side shows. */
  #renderUnsupported(comp, values) {
    const used = comp.controls.filter((c) => (!c.when || c.when(values))
      && ((c.mOnly && values[c.key] !== c.value) || c.mOnlyValues?.includes(values[c.key])));
    const pane = this.#pane('s');
    const cover = pane.querySelector('[data-unsupported]');
    cover.hidden = used.length === 0;
    pane.toggleAttribute('data-unsupported', used.length > 0);
    cover.querySelector('.mpg-unsupported-label').textContent = used.length
      ? `Molaris adds: ${used.map((c) => c.label).join(', ')}`
      : '';
  }

  async #renderCode() {
    if (!this.#state.code) return;
    const texts = Object.fromEntries(Object.keys(SIDES).map((side) => [side, formatMarkup(this.#markup[side])]));
    const hljs = await loadHighlighter();
    for (const side of Object.keys(SIDES)) {
      const pane = this.#pane(side);
      const block = pane.querySelector('[data-code-block]');
      if (hljs) block.innerHTML = hljs.highlight(texts[side], { language: 'xml' }).value;
      else block.textContent = texts[side];
      const lines = texts[side].split('\n').length;
      pane.querySelector('[data-lines]').textContent = `${lines} ${lines === 1 ? 'line' : 'lines'}`;
    }
  }
}

customElements.define('molaris-playground', MolarisPlayground);

export const PLAYGROUND_TAG = 'molaris-playground';

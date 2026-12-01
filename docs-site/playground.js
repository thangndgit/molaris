// <molaris-playground>: side-by-side test bench for Polaris s-* elements and their Molaris m-* twins.
// Both sides render on this page (Polaris and Molaris are loaded by the block). Settings shared by both
// libraries apply to both sides; "m only" settings apply to the Molaris side.

const STORAGE_KEY = 'molaris-playground:v2';
const EVENTS = ['input', 'change', 'dismiss', 'afterhide', 'remove', 'focus', 'blur'];
const SIDES = { s: 'Polaris', m: 'Molaris' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const attr = (name, v) => (v === true ? ` ${name}` : v || v === 0 ? ` ${name}="${esc(v)}"` : '');

const FIELD_TONES = ['auto', 'magic', 'info', 'success', 'warning', 'critical'];

const COLORS = [['den', 'Đen'], ['trang', 'Trắng'], ['xanh-duong', 'Xanh Dương'], ['hong', 'Hồng'], ['xam', 'Xám']];
// Control types: text, textarea, select (options), bool. mOnly: applies to the Molaris side only.
const COMPONENTS = {
  banner: {
    label: 'Banner',
    controls: [
      { key: 'tone', label: 'Tone', type: 'select', options: ['auto', 'info', 'success', 'warning', 'critical', 'magic'], value: 'magic', note: 'magic is Molaris only' },
      { key: 'heading', label: 'Heading', type: 'text', value: '' },
      { key: 'message', label: 'Message', type: 'textarea', value: '8 products need a combination' },
      { key: 'actions', label: 'Secondary actions', type: 'select', options: ['0', '1', '2'], value: '1' },
      { key: 'dismissible', label: 'Dismissible', type: 'bool', value: true },
      { key: 'list', label: 'Block content (list)', type: 'bool', value: false },
    ],
    markup(side, v) {
      const tag = `${side}-banner`;
      const actions = ['Assign with AI', 'Review'].slice(0, Number(v.actions)).map((t) => `\n  <s-button slot="secondary-actions" variant="secondary">${t}</s-button>`).join('');
      const list = v.list ? '\n  <s-unordered-list><s-list-item>Polo Đen</s-list-item><s-list-item>Sơ mi Trắng</s-list-item></s-unordered-list>' : '';
      return `<${tag}${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('heading', v.heading)}${attr('dismissible', v.dismissible)}>\n  ${esc(v.message)}${list}${actions}\n</${tag}>`;
    },
  },
  select: {
    label: 'Select',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Color' },
      { key: 'labelVisibility', label: 'Label visibility', type: 'select', options: ['visible', 'exclusive'], value: 'visible' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Select' },
      { key: 'value', label: 'Value', type: 'select', options: ['', ...COLORS.map(([v]) => v)], value: '' },
      { key: 'icon', label: 'Icon', type: 'select', options: ['', 'color', 'search', 'product', 'filter'], value: '' },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'groups', label: 'Option groups', type: 'bool', value: false },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'required', label: 'Required', type: 'bool', value: false },
      { key: 'tone', label: 'Tone', type: 'select', options: FIELD_TONES, value: 'magic', mOnly: true },
      { key: 'indicator', label: 'Indicator', type: 'bool', value: true, mOnly: true },
      { key: 'indicatorLabel', label: 'Indicator label', type: 'text', value: 'Suggested by AI', mOnly: true },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = `${side}-select`;
      const m = side === 'm';
      const opt = ([val, text]) => `<s-option value="${val}">${esc(text)}</s-option>`;
      const options = v.groups
        ? `\n  <s-option-group label="Neutrals">${COLORS.filter(([c]) => ['den', 'trang', 'xam'].includes(c)).map(opt).join('')}</s-option-group>\n  <s-option-group label="Colors">${COLORS.filter(([c]) => ['xanh-duong', 'hong'].includes(c)).map(opt).join('')}</s-option-group>`
        : COLORS.map((c) => `\n  ${opt(c)}`).join('');
      const extras = m ? `${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('indicator', v.indicator)}${attr('indicator-label', v.indicatorLabel)}${attr('loading', v.loading)}` : '';
      return `<${tag}${attr('label', v.label)}${attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)}${attr('placeholder', v.placeholder)}${attr('value', v.value)}${attr('icon', v.icon)}${attr('details', v.details)}${attr('error', v.error)}${attr('disabled', v.disabled)}${attr('required', v.required)}${extras}>${options}\n</${tag}>`;
    },
  },
  'text-field': {
    label: 'Text field',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Option value' },
      { key: 'labelVisibility', label: 'Label visibility', type: 'select', options: ['visible', 'exclusive'], value: 'visible' },
      { key: 'value', label: 'Value', type: 'text', value: 'Xanh Dương' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: '' },
      { key: 'icon', label: 'Icon', type: 'select', options: ['', 'search', 'color', 'product', 'email'], value: '' },
      { key: 'prefix', label: 'Prefix', type: 'text', value: '' },
      { key: 'suffix', label: 'Suffix', type: 'text', value: '' },
      { key: 'maxLength', label: 'Max length', type: 'text', value: '' },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'accessory', label: 'Accessory (clear button)', type: 'bool', value: false },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'readOnly', label: 'Read only', type: 'bool', value: false },
      { key: 'required', label: 'Required', type: 'bool', value: false },
      { key: 'tone', label: 'Tone', type: 'select', options: FIELD_TONES, value: 'magic', mOnly: true },
      { key: 'indicator', label: 'Indicator', type: 'bool', value: true, mOnly: true },
      { key: 'indicatorLabel', label: 'Indicator label', type: 'text', value: 'Added by Magic fill', mOnly: true },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = `${side}-text-field`;
      const m = side === 'm';
      const extras = m ? `${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('indicator', v.indicator)}${attr('indicator-label', v.indicatorLabel)}${attr('loading', v.loading)}` : '';
      const accessory = v.accessory ? '\n  <s-button slot="accessory" variant="tertiary" icon="x-circle" accessibilityLabel="Clear"></s-button>\n' : '';
      return `<${tag}${attr('label', v.label)}${attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)}${attr('value', v.value)}${attr('placeholder', v.placeholder)}${attr('icon', v.icon)}${attr('prefix', v.prefix)}${attr('suffix', v.suffix)}${attr('max-length', v.maxLength)}${attr('details', v.details)}${attr('error', v.error)}${attr('disabled', v.disabled)}${attr('read-only', v.readOnly)}${attr('required', v.required)}${extras}>${accessory}</${tag}>`;
    },
  },
};

// Text-like fields share one shape: common controls, their own controls, Molaris extras.
const fieldExtras = (indicatorLabel) => [
  { key: 'tone', label: 'Tone', type: 'select', options: FIELD_TONES, value: 'magic', mOnly: true },
  { key: 'indicator', label: 'Indicator', type: 'bool', value: true, mOnly: true },
  { key: 'indicatorLabel', label: 'Indicator label', type: 'text', value: indicatorLabel, mOnly: true },
  { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
];
const fieldState = [
  { key: 'details', label: 'Details', type: 'text', value: '' },
  { key: 'error', label: 'Error', type: 'text', value: '' },
  { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
  { key: 'readOnly', label: 'Read only', type: 'bool', value: false },
  { key: 'required', label: 'Required', type: 'bool', value: false },
];
/** own: [{ key, label, type, value, options?, attribute }] — attribute is the element attribute it writes. */
function textLike({ label, tag, fieldLabel, value, placeholder = '', own = [], indicatorLabel = 'Added by Magic fill' }) {
  const controls = [
    { key: 'label', label: 'Label', type: 'text', value: fieldLabel },
    { key: 'labelVisibility', label: 'Label visibility', type: 'select', options: ['visible', 'exclusive'], value: 'visible' },
    { key: 'value', label: 'Value', type: tag === 'text-area' ? 'textarea' : 'text', value },
    { key: 'placeholder', label: 'Placeholder', type: 'text', value: placeholder },
    ...own,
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
      const ownAttrs = own.map((c) => attr(c.attribute, v[c.key])).join('');
      return '<' + name + attr('label', v.label) + attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)
        + attr('value', v.value) + attr('placeholder', v.placeholder) + ownAttrs
        + attr('details', v.details) + attr('error', v.error) + attr('disabled', v.disabled) + attr('read-only', v.readOnly) + attr('required', v.required)
        + extras + '></' + name + '>';
    },
  };
}
const lengthControls = [
  { key: 'maxLength', label: 'Max length', type: 'text', value: '', attribute: 'max-length' },
];
Object.assign(COMPONENTS, {
  'text-area': textLike({
    label: 'Text area', tag: 'text-area', fieldLabel: 'Description', value: 'Áo polo cotton, form regular.',
    own: [{ key: 'rows', label: 'Rows', type: 'select', options: ['2', '3', '4', '6'], value: '3', attribute: 'rows' }, { key: 'maxLength', label: 'Max length', type: 'text', value: '160', attribute: 'max-length' }],
    indicatorLabel: 'Written by AI',
  }),
  'number-field': textLike({
    label: 'Number', tag: 'number-field', fieldLabel: 'Quantity', value: '12',
    own: [
      { key: 'min', label: 'Min', type: 'text', value: '0', attribute: 'min' },
      { key: 'max', label: 'Max', type: 'text', value: '', attribute: 'max' },
      { key: 'step', label: 'Step', type: 'text', value: '1', attribute: 'step' },
      { key: 'prefix', label: 'Prefix', type: 'text', value: '', attribute: 'prefix' },
      { key: 'suffix', label: 'Suffix', type: 'text', value: 'pcs', attribute: 'suffix' },
    ],
  }),
  'money-field': textLike({
    label: 'Money', tag: 'money-field', fieldLabel: 'Price', value: '250000',
    own: [
      { key: 'currencyCode', label: 'Currency', type: 'select', options: ['', 'VND', 'USD', 'EUR', 'JPY'], value: 'VND', attribute: 'currency-code' },
      { key: 'min', label: 'Min', type: 'text', value: '0', attribute: 'min' },
    ],
    indicatorLabel: 'Suggested by AI',
  }),
  'search-field': textLike({ label: 'Search', tag: 'search-field', fieldLabel: 'Search products', value: '', placeholder: 'Search products', own: lengthControls }),
  'email-field': textLike({ label: 'Email', tag: 'email-field', fieldLabel: 'Email', value: 'hello@example.com', own: lengthControls }),
  'url-field': textLike({ label: 'URL', tag: 'url-field', fieldLabel: 'Website', value: 'https://example.com', own: lengthControls }),
  'password-field': textLike({ label: 'Password', tag: 'password-field', fieldLabel: 'Password', value: 'secret123', own: lengthControls }),
});

// ---- badge, progress, chips ---------------------------------------------------------------------------
const BADGE_TONES = ['auto', 'neutral', 'info', 'success', 'warning', 'critical', 'caution', 'magic'];
const PROGRESS_TONES = ['auto', 'info', 'success', 'caution', 'warning', 'critical', 'magic'];
const CHIP_TONES = ['auto', 'info', 'success', 'warning', 'critical', 'magic'];
const FILTER_BY = [['tag-is', 'Tag is'], ['tag-is-not', 'Tag is not']];
const FILTER_VALUES = [['vip', 'VIP'], ['image-done', 'Image_Done'], ['ss24', 'SS24'], ['new', 'New']];

Object.assign(COMPONENTS, {
  badge: {
    label: 'Badge',
    controls: [
      { key: 'text', label: 'Text', type: 'text', value: 'Suggested' },
      { key: 'tone', label: 'Tone', type: 'select', options: BADGE_TONES, value: 'magic', note: 'magic is Molaris only' },
      { key: 'color', label: 'Color', type: 'select', options: ['base', 'strong'], value: 'base' },
      { key: 'size', label: 'Size', type: 'select', options: ['base', 'large', 'large-100'], value: 'base' },
      { key: 'icon', label: 'Icon', type: 'select', options: ['', 'sparkle', 'check', 'alert-circle', 'info', 'clock'], value: '' },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = side + '-badge';
      const extras = side === 'm' ? attr('loading', v.loading) : '';
      return '<' + tag + attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('color', v.color === 'base' ? '' : v.color)
        + attr('size', v.size === 'base' ? '' : v.size) + attr('icon', v.icon) + extras + '>' + esc(v.text) + '</' + tag + '>';
    },
  },
  progress: {
    label: 'Progress',
    controls: [
      { key: 'value', label: 'Value (empty = indeterminate)', type: 'text', value: '6' },
      { key: 'max', label: 'Max', type: 'text', value: '8' },
      { key: 'tone', label: 'Tone', type: 'select', options: PROGRESS_TONES, value: 'magic', note: 'magic is Molaris only' },
      { key: 'a11yLabel', label: 'Accessibility label', type: 'text', value: 'Magic fill progress' },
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
      { key: 'color', label: 'Color', type: 'select', options: ['base', 'strong', 'subdued'], value: 'base' },
      { key: 'icon', label: 'Graphic icon', type: 'select', options: ['', 'filter', 'calendar', 'person', 'sparkle'], value: '' },
      { key: 'removable', label: 'Removable', type: 'bool', value: true },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'href', label: 'Href', type: 'text', value: '' },
      { key: 'tone', label: 'Tone', type: 'select', options: CHIP_TONES, value: 'info', mOnly: true },
      { key: 'disclosure', label: 'Disclosure (menu)', type: 'bool', value: false, mOnly: true },
      { key: 'removeOnHover', label: 'Remove on hover', type: 'bool', value: false, mOnly: true },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = side + '-clickable-chip';
      const graphic = v.icon ? '<s-icon slot="graphic" type="' + esc(v.icon) + '"></s-icon>' : '';
      const extras = side === 'm' ? attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('disclosure', v.disclosure) + attr('remove-on-hover', v.removeOnHover) + attr('loading', v.loading) : '';
      return '<' + tag + attr('color', v.color === 'base' ? '' : v.color) + attr('removable', v.removable) + attr('disabled', v.disabled)
        + attr('href', v.href) + extras + '>' + graphic + esc(v.text) + '</' + tag + '>';
    },
  },
  'clickable-chip-group': {
    label: 'Chip group',
    tagFor: (side) => (side === 'm' ? '<m-clickable-chip-group>' : 'no s- twin (s-button-group takes s-button only)'),
    controls: [
      { key: 'gap', label: 'Gap', type: 'select', options: ['none', 'base'], value: 'none' },
      { key: 'by', label: 'Filter by', type: 'select', options: FILTER_BY.map(([v]) => v), value: 'tag-is' },
      { key: 'value', label: 'Filter value', type: 'select', options: FILTER_VALUES.map(([v]) => v), value: 'vip' },
      { key: 'tone', label: 'Value chip tone', type: 'select', options: CHIP_TONES, value: 'info' },
      { key: 'removeOnHover', label: 'Value chip: remove on hover', type: 'bool', value: false },
      { key: 'loading', label: 'Value chip loading', type: 'bool', value: false },
    ],
    markup(side, v) {
      const byLabel = FILTER_BY.find(([k]) => k === v.by)?.[1] ?? '';
      const valueLabel = FILTER_VALUES.find(([k]) => k === v.value)?.[1] ?? '';
      const menu = (id, items, current) => '\n<s-popover id="' + id + '">\n  <s-box padding="small"><s-choice-list label="' + id + '" label-accessibility-visibility="exclusive" data-filter="' + id + '">'
        + items.map(([k, t]) => '<s-choice value="' + k + '"' + (k === current ? ' selected' : '') + '>' + esc(t) + '</s-choice>').join('') + '</s-choice-list></s-box>\n</s-popover>';
      const byId = side + '-filter-by';
      const valueId = side + '-filter-value';
      const menus = menu(byId, FILTER_BY, v.by) + menu(valueId, FILTER_VALUES, v.value);
      if (side === 's') {
        return '<s-stack direction="inline" gap="small-200">\n  <s-clickable-chip commandfor="' + byId + '" data-part="by">' + esc(byLabel) + '</s-clickable-chip>\n  <s-clickable-chip commandfor="' + valueId + '" removable data-part="value">' + esc(valueLabel) + '</s-clickable-chip>\n</s-stack>' + menus;
      }
      return '<m-clickable-chip-group gap="' + v.gap + '" accessibility-label="Filter: ' + esc(byLabel + ' ' + valueLabel) + '">\n  <m-clickable-chip commandfor="' + byId + '" data-part="by">' + esc(byLabel) + '</m-clickable-chip>\n  <m-clickable-chip commandfor="' + valueId + '"' + attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('remove-on-hover', v.removeOnHover) + attr('loading', v.loading) + ' removable data-part="value">' + esc(valueLabel) + '</m-clickable-chip>\n</m-clickable-chip-group>' + menus;
    },
    // Picking in a menu renames its chip and closes the menu; removing the value chip removes the filter.
    wire(stage, side, signal) {
      stage.addEventListener('change', (event) => {
        const list = event.target.closest?.('[data-filter]');
        if (!list) return;
        const picked = Array.isArray(list.values) ? list.values[0] : list.value;
        const text = list.querySelector('s-choice[value="' + picked + '"]')?.textContent ?? '';
        const part = list.dataset.filter.endsWith('-by') ? 'by' : 'value';
        const chip = stage.querySelector('[data-part="' + part + '"]');
        if (chip && text) chip.textContent = text;
        const popover = list.closest('s-popover');
        popover?.hideOverlay?.();
      }, { signal });
      stage.addEventListener('remove', (event) => {
        if (event.target.dataset?.part !== 'value') return;
        const token = event.target.closest('m-clickable-chip-group, s-stack');
        if (token) token.hidden = true;
      }, { signal });
    },
  },
});

const defaults = () => Object.fromEntries(Object.entries(COMPONENTS).map(([k, c]) => [k, Object.fromEntries(c.controls.map((x) => [x.key, x.value]))]));

class MolarisPlayground extends HTMLElement {
  #state;
  #logs = { s: [], m: [] };
  #controller;
  #wiring = null;

  connectedCallback() {
    this.#controller = new AbortController();
    const saved = this.#load();
    const base = defaults();
    this.#state = {
      component: saved?.component in COMPONENTS ? saved.component : 'select',
      background: saved?.background === 'admin' ? 'admin' : 'surface',
      layout: saved?.layout === 'stack' ? 'stack' : 'split',
      markup: Boolean(saved?.markup),
      values: Object.fromEntries(Object.keys(base).map((k) => [k, { ...base[k], ...(saved?.values?.[k] || {}) }])),
    };
    this.#renderShell();
    this.#renderControls();
    this.#update();
  }

  disconnectedCallback() {
    this.#controller?.abort();
  }

  #load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
  }

  #save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.#state)); } catch { /* storage unavailable */ }
  }

  #renderShell() {
    const s = this.#state;
    const { signal } = this.#controller;
    const option = (value, label, current) => `<option value="${value}" ${value === current ? 'selected' : ''}>${label}</option>`;
    this.innerHTML = `
      <div class="mpg" data-layout="${s.layout}" data-bg="${s.background}">
        <header class="mpg-bar">
          <div class="mpg-title"><strong>Molaris playground</strong><span class="mpg-muted">s-* vs m-*</span></div>
          <div class="mpg-tabs" role="tablist" aria-label="Component">
            ${Object.entries(COMPONENTS).map(([k, c]) => `<button type="button" role="tab" class="mpg-tab" data-component="${k}" aria-selected="${k === s.component}">${c.label}</button>`).join('')}
          </div>
          <div class="mpg-tools">
            <label class="mpg-inline"><span>Background</span><select data-tool="background">${option('surface', 'Card (white)', s.background)}${option('admin', 'Admin page (gray)', s.background)}</select></label>
            <label class="mpg-inline"><span>Layout</span><select data-tool="layout">${option('split', 'Side by side', s.layout)}${option('stack', 'Stacked', s.layout)}</select></label>
            <label class="mpg-check"><input type="checkbox" data-tool="markup" ${s.markup ? 'checked' : ''}><span>Markup</span></label>
            <button type="button" class="mpg-btn" data-tool="reset">Reset</button>
          </div>
        </header>
        <div class="mpg-main">
          <form class="mpg-panel" data-controls aria-label="Settings"></form>
          <div class="mpg-panes">
            ${Object.entries(SIDES).map(([side, name]) => `
              <section class="mpg-pane" data-side="${side}" aria-label="${name}">
                <div class="mpg-pane-head"><span class="mpg-lib mpg-lib--${side}">${name}</span><code data-tag></code></div>
                <div class="mpg-stage" data-stage></div>
                <pre class="mpg-code" data-code hidden></pre>
                <ol class="mpg-log" data-log aria-label="Events"></ol>
              </section>`).join('')}
          </div>
        </div>
      </div>`;

    this.querySelectorAll('[data-component]').forEach((button) => button.addEventListener('click', () => {
      this.#state.component = button.dataset.component;
      this.querySelectorAll('[data-component]').forEach((x) => x.setAttribute('aria-selected', String(x === button)));
      this.#renderControls();
      this.#update();
    }, { signal }));
    this.querySelectorAll('[data-tool]').forEach((el) => el.addEventListener(el.type === 'button' ? 'click' : 'change', () => this.#onTool(el), { signal }));
    for (const side of Object.keys(SIDES)) {
      const stage = this.#pane(side).querySelector('[data-stage]');
      EVENTS.forEach((type) => stage.addEventListener(type, (e) => this.#log(side, e), { capture: true, signal }));
    }
  }

  #pane(side) {
    return this.querySelector(`[data-side="${side}"]`);
  }

  #onTool(el) {
    const s = this.#state;
    const tool = el.dataset.tool;
    if (tool === 'reset') {
      s.values[s.component] = defaults()[s.component];
      this.#renderControls();
    } else if (tool === 'markup') {
      s.markup = el.checked;
    } else {
      s[tool] = el.value;
    }
    const root = this.querySelector('.mpg');
    root.dataset.layout = s.layout;
    root.dataset.bg = s.background;
    this.#update();
  }

  #renderControls() {
    const s = this.#state;
    const comp = COMPONENTS[s.component];
    const values = s.values[s.component];
    const form = this.querySelector('[data-controls]');
    const field = (c) => {
      const id = `mpg-${s.component}-${c.key}`;
      const tag = c.mOnly ? '<span class="mpg-only">m only</span>' : '';
      const note = c.note ? `<span class="mpg-note">${esc(c.note)}</span>` : '';
      if (c.type === 'bool') return `<label class="mpg-check mpg-row"><input type="checkbox" id="${id}" data-key="${c.key}" ${values[c.key] ? 'checked' : ''}><span>${esc(c.label)}</span>${tag}</label>`;
      const input = c.type === 'select'
        ? `<select id="${id}" data-key="${c.key}">${c.options.map((o) => `<option value="${esc(o)}" ${String(values[c.key]) === o ? 'selected' : ''}>${o === '' ? '—' : o === 'auto' ? 'auto (no tone)' : esc(o)}</option>`).join('')}</select>`
        : c.type === 'textarea'
          ? `<textarea id="${id}" data-key="${c.key}" rows="2">${esc(values[c.key])}</textarea>`
          : `<input type="text" id="${id}" data-key="${c.key}" value="${esc(values[c.key])}">`;
      return `<div class="mpg-row mpg-field"><label for="${id}">${esc(c.label)} ${tag}</label>${input}${note}</div>`;
    };
    const shared = comp.controls.filter((c) => !c.mOnly);
    const mOnly = comp.controls.filter((c) => c.mOnly);
    form.innerHTML = `
      <fieldset><legend>Both</legend>${shared.map(field).join('')}</fieldset>
      ${mOnly.length ? `<fieldset><legend>Molaris additions</legend>${mOnly.map(field).join('')}</fieldset>` : ''}`;
    form.oninput = form.onchange = (e) => {
      const el = e.target.closest('[data-key]');
      if (!el) return;
      values[el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value;
      this.#update();
    };
  }

  #update() {
    const s = this.#state;
    const comp = COMPONENTS[s.component];
    const values = s.values[s.component];
    for (const side of Object.keys(SIDES)) {
      const pane = this.#pane(side);
      const markup = comp.markup(side, values);
      pane.querySelector('[data-tag]').textContent = comp.tagFor?.(side) ?? `<${side}-${s.component}>`;
      const stage = pane.querySelector('[data-stage]');
      stage.innerHTML = markup;
      this.#wiring?.[side]?.abort();
      if (comp.wire) {
        this.#wiring ??= {};
        this.#wiring[side] = new AbortController();
        comp.wire(stage, side, this.#wiring[side].signal);
      }
      const code = pane.querySelector('[data-code]');
      code.hidden = !s.markup;
      code.textContent = markup;
      this.#logs[side] = [];
      this.#renderLog(side);
    }
    this.#save();
  }

  #log(side, e) {
    const el = e.target;
    if (!el?.localName?.includes('-')) return;
    const value = typeof el.value === 'string' ? ` value="${el.value}"` : '';
    const time = new Date().toLocaleTimeString([], { hour12: false });
    this.#logs[side] = [`${time}  ${el.localName} · ${e.type}${value}`, ...this.#logs[side]].slice(0, 5);
    this.#renderLog(side);
  }

  #renderLog(side) {
    const list = this.#pane(side).querySelector('[data-log]');
    list.innerHTML = this.#logs[side].length
      ? this.#logs[side].map((line) => `<li>${esc(line)}</li>`).join('')
      : '<li class="mpg-muted">Interact with the component to see its events</li>';
  }
}

export const PLAYGROUND_TAG = 'molaris-playground';

customElements.define(PLAYGROUND_TAG, MolarisPlayground);

import {
  esc,
  attr,
  setMarkup,
  appendMarkup,
  iconControl,
  FIELD_TONES,
  COLORS,
  TEXT_AREA_SCROLL_MAX,
} from '../shared.js';
import { toneContext, toneContextPresets } from './tone-context.js';

const CARD_PHOTO =
  'https://burst.shopifycdn.com/photos/business-woman-smiling-in-office.jpg?width=800';
const CARD_ART =
  'https://cdn.shopify.com/s/assets/admin/checkout/settings-customizecart-705f57c725ac05be5a34ec20c05b94298cb8afd10aac7bd9c7ad02030f48cfa0.svg';
const CARD_TEXT = {
  start: ['Learn how to add products, set up payments and take your first order.', 'Learn more'],
  end: ["Upload your store's logo, change colors and fonts, and more.", 'Customize checkout'],
};

// Select trigger, "palette" surface: a brand color modal. A swatch previews its color live through
// Molaris.registerTone('brand'), which repaints the brand-toned badge, progress bar and chips; "Use color" commits
// it to the trigger, and closing the modal any other way goes back to the committed color.
const BRAND_SUGGESTED = [
  ['purple', 'Purple', '#8051FF'],
  ['sand', 'Sand', '#C9B48F'],
];
const BRAND_MORE = [
  ['ocean', 'Ocean', '#2C6ECB'],
  ['forest', 'Forest', '#29845A'],
  ['coral', 'Coral', '#E8604C'],
  ['ink', 'Ink', '#303030'],
];

function brandPalette(v) {
  const tile = ([value, name, hex]) =>
    `\n        <button type="button" class="demo-palette-tile" data-color="${hex}" data-value="${value}" data-name="${name}" aria-label="${name}, ${hex}"${value === 'purple' ? ' data-selected' : ''}><span class="demo-palette-dot" style="background:${hex}"></span><s-text type="strong">${name}</s-text><s-text color="subdued">${hex}</s-text></button>`;
  const grid = (colors) => `<div class="demo-palette">${colors.map(tile).join('')}\n      </div>`;
  const label = v.label || 'Brand color';
  return `<m-select-trigger label="${esc(label)}" value="purple" display-value="Purple" command-for="m-brand-modal"${attr('details', v.details)}${attr('error', v.error)}${attr('disabled', v.disabled)}${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('indicator', v.indicator)}${attr('loading', v.loading)}>
  <span slot="face" class="demo-swatch" data-swatch style="background:#8051FF"></span>
</m-select-trigger>
<s-modal id="m-brand-modal" heading="${esc(label)}">
  <s-stack gap="base" data-palette>
    <s-stack gap="small-200">
      <s-stack direction="inline" gap="small-200" alignItems="center"><s-text type="strong">From your logo</s-text><m-badge tone="magic">Suggested by AI</m-badge></s-stack>
      ${grid(BRAND_SUGGESTED)}
    </s-stack>
    <s-stack gap="small-200">
      <s-text type="strong">More colors</s-text>
      ${grid(BRAND_MORE)}
    </s-stack>
    <s-divider></s-divider>
    <s-stack gap="small-200">
      <s-stack direction="inline" gap="small-200" alignItems="center" justifyContent="space-between"><s-text type="strong">Preview</s-text><s-text color="subdued">Painted live by Molaris.registerTone()</s-text></s-stack>
      <div class="demo-brand-preview">
        <s-stack direction="inline" gap="small-200" alignItems="center" justifyContent="space-between"><s-text type="strong">Spring drop</s-text><m-badge tone="brand">Scheduled</m-badge></s-stack>
        <m-progress tone="brand" value="5" max="8" label="Launch checklist" show-value></m-progress>
        <s-stack direction="inline" gap="small-200"><m-clickable-chip tone="brand">New arrivals</m-clickable-chip><m-clickable-chip tone="brand">Linen</m-clickable-chip></s-stack>
      </div>
    </s-stack>
  </s-stack>
  <s-button slot="secondary-actions" commandfor="m-brand-modal" command="--hide">Cancel</s-button>
  <s-button slot="primary-action" variant="primary" data-commit commandfor="m-brand-modal" command="--hide">Use color</s-button>
</s-modal>`;
}

const brandTone = (hex) => ({
  surface: `color-mix(in srgb, ${hex} 14%, #fff)`,
  fill: `color-mix(in srgb, ${hex} 14%, #fff)`,
  fillHover: `color-mix(in srgb, ${hex} 22%, #fff)`,
  fillActive: `color-mix(in srgb, ${hex} 30%, #fff)`,
  accent: hex,
  text: `color-mix(in srgb, ${hex} 45%, #000)`,
  textSecondary: `color-mix(in srgb, ${hex} 60%, #000)`,
  onAccent: '#fff',
  border: hex,
});

function wireBrandPalette(stage, signal) {
  const palette = stage.querySelector('[data-palette]');
  const modal = palette?.closest('s-modal');
  const trigger = stage.querySelector('m-select-trigger');
  if (!palette || !modal || !trigger) return;
  const tiles = [...palette.querySelectorAll('button[data-color]')];
  let committed = tiles.find((t) => t.dataset.value === 'purple') ?? tiles[0];
  let picked = committed;
  const paint = (tile) => {
    picked = tile;
    for (const t of tiles) t.toggleAttribute('data-selected', t === tile);
    globalThis.Molaris?.registerTone('brand', brandTone(tile.dataset.color));
  };
  paint(committed);
  palette.addEventListener(
    'click',
    (event) => {
      const tile = event.target.closest?.('button[data-color]');
      if (tile) paint(tile);
    },
    { signal },
  );
  // Captured on the modal: the button's own --hide runs first, and the hide would restore the old color.
  modal.addEventListener(
    'click',
    (event) => {
      if (!event.composedPath().some((node) => node.hasAttribute?.('data-commit'))) return;
      committed = picked;
      trigger.commit?.(picked.dataset.value, picked.dataset.name);
      const swatch = trigger.querySelector('[data-swatch]');
      if (swatch) swatch.style.background = picked.dataset.color;
    },
    { capture: true, signal },
  );
  const restore = () => {
    if (picked !== committed) paint(committed);
  };
  modal.addEventListener('hide', restore, { signal });
  modal.addEventListener('afterhide', restore, { signal });
}

export const COMPONENTS = {
  banner: {
    label: 'Banner',
    controls: [
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: ['auto', 'info', 'success', 'warning', 'critical', 'magic'],
        value: 'info',
        mOnlyValues: ['magic'],
        note: 'magic is Molaris only',
      },
      { key: 'heading', label: 'Heading', type: 'text', value: '' },
      {
        key: 'message',
        label: 'Message',
        type: 'textarea',
        value: '8 products need a combination',
      },
      {
        key: 'actions',
        label: 'Secondary actions',
        type: 'select',
        options: ['0', '1', '2'],
        value: '1',
      },
      { key: 'dismissible', label: 'Dismissible', type: 'bool', value: true },
      { key: 'list', label: 'Block content (list)', type: 'bool', value: false },
      {
        key: 'hidden',
        label: 'Hidden',
        type: 'bool',
        value: false,
        note: 'hides the banner, as after dismissing',
      },
      {
        key: 'container',
        label: 'Container',
        type: 'select',
        options: ['page', 'popover'],
        value: 'page',
        preview: true,
        note: 'm-banner tightens to 12px padding in a popover',
      },
    ],
    markup(side, v) {
      const tag = `${side}-banner`;
      const actions = ['Assign with AI', 'Review']
        .slice(0, Number(v.actions))
        .map((t) => `\n  <s-button slot="secondary-actions" variant="secondary">${t}</s-button>`)
        .join('');
      const list = v.list
        ? '\n  <s-unordered-list><s-list-item>Black polo</s-list-item><s-list-item>White shirt</s-list-item></s-unordered-list>'
        : '';
      return `<${tag}${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('heading', v.heading)}${attr('dismissible', v.dismissible)}${attr('hidden', v.hidden)}>\n  ${esc(v.message)}${list}${actions}\n</${tag}>`;
    },
    // Preview only: the banner inside a popover, to compare both there.
    stage(side, v, banner) {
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
      {
        key: 'labelVisibility',
        label: 'Label visibility',
        type: 'select',
        options: ['visible', 'exclusive'],
        value: 'visible',
      },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Select' },
      {
        key: 'value',
        label: 'Value',
        type: 'select',
        options: ['', ...COLORS.map(([v]) => v)],
        value: '',
      },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      iconControl(),
      { key: 'groups', label: 'Option groups', type: 'bool', value: false },
      { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      {
        key: 'required',
        label: 'Required',
        type: 'bool',
        value: false,
        note: 'form validation only; no visual change',
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: FIELD_TONES,
        value: 'auto',
        mOnly: true,
      },
      {
        key: 'indicator',
        label: 'Indicator',
        type: 'bool',
        value: false,
        mOnly: true,
        when: (v) => v.tone !== 'auto' && !v.disabled && !v.error,
        note: 'shows with a tone, hidden on disabled or error',
      },
      {
        key: 'indicatorLabel',
        label: 'Indicator label',
        type: 'text',
        value: 'Suggested by AI',
        mOnly: true,
        when: (v) => v.tone !== 'auto' && v.indicator && !v.disabled && !v.error,
      },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
      {
        key: 'suggested',
        label: 'Suggested',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'accept and dismiss before the chevron',
      },
      {
        key: 'face',
        label: 'Swatch face',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'a swatch before the value, in the face slot',
      },
    ],
    markup(side, v) {
      const tag = `${side}-select`;
      const m = side === 'm';
      const opt = ([val, text]) => `<s-option value="${val}">${esc(text)}</s-option>`;
      const options = v.groups
        ? `\n  <s-option-group label="Neutrals">${COLORS.filter(([c]) =>
            ['black', 'white', 'gray'].includes(c),
          )
            .map(opt)
            .join('')}</s-option-group>\n  <s-option-group label="Colors">${COLORS.filter(([c]) =>
            ['blue', 'pink'].includes(c),
          )
            .map(opt)
            .join('')}</s-option-group>`
        : COLORS.map((c) => `\n  ${opt(c)}`).join('');
      const extras = m
        ? `${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('indicator', v.indicator)}${attr('indicator-label', v.indicatorLabel)}${attr('loading', v.loading)}${attr('suggested', v.suggested)}`
        : '';
      // The face slot: a swatch in the picked color (the first color until one is picked), before the value.
      const swatch = v.value || COLORS[0][0];
      const face =
        m && v.face
          ? `\n  <span slot="face" data-swatch style="display:block;inline-size:16px;block-size:16px;border-radius:50%;background:${swatch};box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)"></span>`
          : '';
      return `<${tag}${attr('label', v.label)}${attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)}${attr('placeholder', v.placeholder)}${attr('value', v.value)}${attr('details', v.details)}${attr('error', v.error)}${attr('disabled', v.disabled)}${attr('required', v.required)}${attr('name', v.name)}${attr('icon', v.icon)}${extras}>${face}${options}\n</${tag}>`;
    },
    // Preview only: the swatch follows the picked color, as an app would update it.
    wire(stage, side, signal) {
      if (side !== 'm') return;
      stage.addEventListener(
        'change',
        (event) => {
          const select = event.target.closest?.('m-select');
          const swatch = select?.querySelector('[data-swatch]');
          if (swatch && select.value) swatch.style.background = select.value;
        },
        { signal },
      );
    },
  },
  'select-trigger': {
    label: 'Select trigger',
    tagFor: (side) => (side === 's' ? '<s-select>' : '<m-select-trigger>'),
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Color' },
      {
        key: 'labelVisibility',
        label: 'Label visibility',
        type: 'select',
        options: ['visible', 'exclusive'],
        value: 'visible',
      },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Select' },
      {
        key: 'value',
        label: 'Value',
        type: 'select',
        options: ['', ...COLORS.map(([v]) => v)],
        value: '',
      },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      iconControl(),
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      {
        key: 'surface',
        label: 'Opens',
        type: 'select',
        options: ['popover', 'modal'],
        value: 'popover',
        mOnly: true,
        note: 'popover: a list under the field. modal: a brand color picker with swatches, an AI suggestion and a live preview. s-select opens its own list',
      },
      {
        key: 'face',
        label: 'Swatch face',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'a swatch before the value, in the face slot',
      },
      {
        key: 'textAlign',
        label: 'Text align',
        type: 'select',
        options: ['start', 'center', 'end'],
        value: 'start',
        mOnly: true,
        note: 'center: on the whole box, whatever sits at its start and end',
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: FIELD_TONES,
        value: 'auto',
        mOnly: true,
      },
      {
        key: 'indicator',
        label: 'Indicator',
        type: 'bool',
        value: false,
        mOnly: true,
        when: (v) => v.tone !== 'auto' && !v.disabled && !v.error,
      },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
      {
        key: 'suggested',
        label: 'Suggested',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'accept and dismiss before the chevron',
      },
    ],
    markup(side, v) {
      if (side === 'm' && v.surface === 'modal') return brandPalette(v);
      const shared =
        attr('label', v.label) +
        attr(
          'label-accessibility-visibility',
          v.labelVisibility === 'visible' ? '' : v.labelVisibility,
        ) +
        attr('placeholder', v.placeholder) +
        attr('value', v.value);
      const common =
        attr('details', v.details) +
        attr('error', v.error) +
        attr('disabled', v.disabled) +
        attr('icon', v.icon);
      if (side === 's') {
        const options = COLORS.map(
          ([val, text]) => `\n  <s-option value="${val}">${esc(text)}</s-option>`,
        ).join('');
        return `<s-select${shared}${common}>${options}\n</s-select>`;
      }
      // The trigger holds no options: the surface has them. It shows display-value, and the face slot a swatch.
      const id = 'm-color-menu';
      const picked = COLORS.find(([c]) => c === v.value);
      const extras =
        attr('display-value', picked?.[1] ?? '') +
        common +
        attr('text-align', v.textAlign === 'start' ? '' : v.textAlign) +
        attr('popup', 'listbox') +
        attr('command-for', id) +
        attr('tone', v.tone === 'auto' ? '' : v.tone) +
        attr('indicator', v.indicator) +
        attr('loading', v.loading) +
        attr('suggested', v.suggested);
      const face =
        v.face && picked
          ? `\n  <span slot="face" data-swatch style="display:block;inline-size:16px;block-size:16px;border-radius:50%;background:${picked[0]};box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)"></span>`
          : '';
      const choices = COLORS.map(
        ([val, text]) =>
          `\n    <s-choice value="${val}"${val === v.value ? ' selected' : ''}>${esc(text)}</s-choice>`,
      ).join('');
      const surface = `<m-popover id="${id}" inline-size="anchor">\n  <m-choice-list variant="list" name="color" label="${esc(v.label || 'Color')}" label-accessibility-visibility="exclusive" data-pick>${choices}\n  </m-choice-list>\n</m-popover>`;
      return `<m-select-trigger${shared}${extras}>${face}${face ? '\n' : ''}</m-select-trigger>\n${surface}`;
    },
    // Preview only: picking a choice commits it to the trigger and closes the surface, as an app would.
    wire(stage, side, signal) {
      if (side !== 'm') return;
      wireBrandPalette(stage, signal);
      stage.addEventListener(
        'change',
        (event) => {
          const list = event.target.closest?.('[data-pick]');
          const trigger = stage.querySelector('m-select-trigger');
          if (!list || !trigger) return;
          const value =
            list.values?.[0] ??
            list.value ??
            list.querySelector(':is(s-choice, m-choice)[selected]')?.getAttribute('value') ??
            '';
          if (!value) return;
          const text =
            list
              .querySelector(`:is(s-choice, m-choice)[value="${CSS.escape(value)}"]`)
              ?.textContent?.trim() || value;
          trigger.commit?.(value, text);
          // The swatch follows the picked color.
          const swatch = trigger.querySelector('[data-swatch]');
          if (swatch) swatch.style.background = value;
          const surface = list.closest('s-modal, m-popover');
          surface?.dispatchEvent(
            Object.assign(new Event('command'), { command: '--hide', source: trigger }),
          );
          if (surface?.localName === 's-modal') surface.hideOverlay?.();
        },
        { signal },
      );
    },
  },
  'text-field': {
    label: 'Text field',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Option value' },
      {
        key: 'labelVisibility',
        label: 'Label visibility',
        type: 'select',
        options: ['visible', 'exclusive'],
        value: 'visible',
      },
      { key: 'value', label: 'Value', type: 'text', value: 'Blue' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: '' },
      { key: 'prefix', label: 'Prefix', type: 'text', value: '' },
      { key: 'suffix', label: 'Suffix', type: 'text', value: '' },
      { key: 'maxLength', label: 'Max length', type: 'text', value: '' },
      {
        key: 'minLength',
        label: 'Min length',
        type: 'text',
        value: '',
        note: 'form validation only',
      },
      { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
      {
        key: 'autocomplete',
        label: 'Autocomplete',
        type: 'select',
        options: ['', 'off', 'on', 'email', 'url', 'name'],
        value: '',
        note: 'browser autofill only',
      },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      iconControl(),
      { key: 'accessory', label: 'Accessory (clear button)', type: 'bool', value: false },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'readOnly', label: 'Read only', type: 'bool', value: false },
      {
        key: 'required',
        label: 'Required',
        type: 'bool',
        value: false,
        note: 'form validation only; no visual change',
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: FIELD_TONES,
        value: 'auto',
        mOnly: true,
      },
      {
        key: 'indicator',
        label: 'Indicator',
        type: 'bool',
        value: false,
        mOnly: true,
        when: (v) => v.tone !== 'auto' && !v.disabled && !v.error,
        note: 'shows with a tone, hidden on disabled or error',
      },
      {
        key: 'indicatorLabel',
        label: 'Indicator label',
        type: 'text',
        value: 'Added by Magic fill',
        mOnly: true,
        when: (v) => v.tone !== 'auto' && v.indicator && !v.disabled && !v.error,
      },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
      {
        key: 'suggested',
        label: 'Suggested',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'accept and dismiss at the end of the box',
      },
    ],
    markup(side, v) {
      const tag = `${side}-text-field`;
      const m = side === 'm';
      const extras = m
        ? `${attr('tone', v.tone === 'auto' ? '' : v.tone)}${attr('indicator', v.indicator)}${attr('indicator-label', v.indicatorLabel)}${attr('loading', v.loading)}${attr('suggested', v.suggested)}`
        : '';
      const accessory = v.accessory
        ? '\n  <s-button slot="accessory" variant="tertiary" icon="x-circle" accessibilityLabel="Clear"></s-button>\n'
        : '';
      return `<${tag}${attr('label', v.label)}${attr('label-accessibility-visibility', v.labelVisibility === 'visible' ? '' : v.labelVisibility)}${attr('value', v.value)}${attr('placeholder', v.placeholder)}${attr('icon', v.icon)}${attr('prefix', v.prefix)}${attr('suffix', v.suffix)}${attr('max-length', v.maxLength)}${attr('min-length', v.minLength)}${attr('name', v.name)}${attr('autocomplete', v.autocomplete)}${attr('details', v.details)}${attr('error', v.error)}${attr('disabled', v.disabled)}${attr('read-only', v.readOnly)}${attr('required', v.required)}${extras}>${accessory}</${tag}>`;
    },
  },
};

// Text-like fields share one shape: common controls, their own controls, Molaris extras.
const fieldExtras = (indicatorLabel) => [
  { key: 'tone', label: 'Tone', type: 'select', options: FIELD_TONES, value: 'auto', mOnly: true },
  {
    key: 'indicator',
    label: 'Indicator',
    type: 'bool',
    value: false,
    mOnly: true,
    when: (v) => v.tone !== 'auto' && !v.disabled && !v.error,
    note: 'shows with a tone, hidden on disabled or error',
  },
  {
    key: 'indicatorLabel',
    label: 'Indicator label',
    type: 'text',
    value: indicatorLabel,
    mOnly: true,
    when: (v) => v.tone !== 'auto' && v.indicator && !v.disabled && !v.error,
  },
  { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
  {
    key: 'suggested',
    label: 'Suggested',
    type: 'bool',
    value: false,
    mOnly: true,
    note: 'accept and dismiss at the end of the box',
  },
];
const fieldState = [
  { key: 'details', label: 'Details', type: 'text', value: '' },
  { key: 'error', label: 'Error', type: 'text', value: '' },
  { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
  { key: 'readOnly', label: 'Read only', type: 'bool', value: false },
  {
    key: 'required',
    label: 'Required',
    type: 'bool',
    value: false,
    note: 'form validation only; no visual change',
  },
];
/** own: [{ key, label, type, value, options?, attribute }] — attribute is the element attribute it writes. */
function textLike({
  label,
  tag,
  fieldLabel,
  value,
  placeholder = '',
  own = [],
  indicatorLabel = 'Added by Magic fill',
}) {
  const controls = [
    { key: 'label', label: 'Label', type: 'text', value: fieldLabel },
    {
      key: 'labelVisibility',
      label: 'Label visibility',
      type: 'select',
      options: ['visible', 'exclusive'],
      value: 'visible',
    },
    { key: 'value', label: 'Value', type: tag === 'text-area' ? 'textarea' : 'text', value },
    { key: 'placeholder', label: 'Placeholder', type: 'text', value: placeholder },
    ...own,
    { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
    {
      key: 'autocomplete',
      label: 'Autocomplete',
      type: 'select',
      options: ['', 'off', 'on', 'email', 'url', 'name'],
      value: '',
      note: 'browser autofill only',
    },
    ...fieldState,
    ...fieldExtras(indicatorLabel),
  ];
  return {
    label,
    controls,
    markup(side, v) {
      const name = side + '-' + tag;
      const extras =
        side === 'm'
          ? attr('tone', v.tone === 'auto' ? '' : v.tone) +
            attr('indicator', v.indicator) +
            attr('indicator-label', v.indicatorLabel) +
            attr('loading', v.loading) +
            attr('suggested', v.suggested)
          : '';
      const ownAttrs = own
        .filter((c) => c.attribute && (side === 'm' || !c.mOnly))
        .map((c) => attr(c.attribute, v[c.key]))
        .join('');
      return (
        '<' +
        name +
        attr('label', v.label) +
        attr(
          'label-accessibility-visibility',
          v.labelVisibility === 'visible' ? '' : v.labelVisibility,
        ) +
        attr('value', v.value) +
        attr('placeholder', v.placeholder) +
        ownAttrs +
        attr('name', v.name) +
        attr('autocomplete', v.autocomplete) +
        attr('details', v.details) +
        attr('error', v.error) +
        attr('disabled', v.disabled) +
        attr('read-only', v.readOnly) +
        attr('required', v.required) +
        extras +
        '></' +
        name +
        '>'
      );
    },
  };
}
const lengthControls = [
  { key: 'maxLength', label: 'Max length', type: 'text', value: '', attribute: 'max-length' },
  {
    key: 'minLength',
    label: 'Min length',
    type: 'text',
    value: '',
    attribute: 'min-length',
    note: 'form validation only',
  },
];
Object.assign(COMPONENTS, {
  'text-area': textLike({
    label: 'Text area',
    tag: 'text-area',
    fieldLabel: 'Description',
    value: 'Cotton polo, regular fit.',
    own: [
      {
        key: 'rows',
        label: 'Rows',
        type: 'select',
        options: ['2', '3', '4', '6'],
        value: '3',
        attribute: 'rows',
      },
      {
        key: 'maxLength',
        label: 'Max length',
        type: 'text',
        value: '160',
        attribute: 'max-length',
      },
      {
        key: 'minLength',
        label: 'Min length',
        type: 'text',
        value: '',
        attribute: 'min-length',
        note: 'form validation only',
      },
      {
        key: 'overflow',
        label: 'Capped height',
        type: 'bool',
        value: false,
        note: 'wrapper max-height so both textareas scroll',
      },
    ],
    indicatorLabel: 'Written by AI',
  }),
  'number-field': textLike({
    label: 'Number',
    tag: 'number-field',
    fieldLabel: 'Quantity',
    value: '12',
    own: [
      { key: 'min', label: 'Min', type: 'text', value: '0', attribute: 'min' },
      { key: 'max', label: 'Max', type: 'text', value: '', attribute: 'max' },
      {
        key: 'step',
        label: 'Step',
        type: 'text',
        value: '1',
        attribute: 'step',
        note: 'used by the arrow keys and steppers',
      },
      { key: 'prefix', label: 'Prefix', type: 'text', value: '', attribute: 'prefix' },
      { key: 'suffix', label: 'Suffix', type: 'text', value: 'pcs', attribute: 'suffix' },
      {
        key: 'inputMode',
        label: 'Input mode',
        type: 'select',
        options: ['decimal', 'numeric'],
        value: 'decimal',
        attribute: 'input-mode',
        note: 'the touch keyboard: numeric has no decimal point',
      },
    ],
  }),
  'money-field': textLike({
    label: 'Money',
    tag: 'money-field',
    fieldLabel: 'Price',
    value: '250000',
    own: [
      {
        key: 'currencyCode',
        label: 'Currency',
        type: 'select',
        options: ['', 'VND', 'USD', 'EUR', 'JPY'],
        value: 'VND',
        attribute: 'currency-code',
      },
      { key: 'min', label: 'Min', type: 'text', value: '0', attribute: 'min' },
      { key: 'max', label: 'Max', type: 'text', value: '', attribute: 'max' },
    ],
    indicatorLabel: 'Suggested by AI',
  }),
  'email-field': textLike({
    label: 'Email',
    tag: 'email-field',
    fieldLabel: 'Email',
    value: 'hello@example.com',
    own: lengthControls,
  }),
  'url-field': textLike({
    label: 'URL',
    tag: 'url-field',
    fieldLabel: 'Website',
    value: 'https://example.com',
    own: lengthControls,
  }),
  'password-field': textLike({
    label: 'Password',
    tag: 'password-field',
    fieldLabel: 'Password',
    value: 'secret123',
    own: lengthControls,
  }),
  'color-field': textLike({
    label: 'Color',
    tag: 'color-field',
    fieldLabel: 'Brand color',
    value: '#8051FF',
    own: [
      {
        key: 'alpha',
        label: 'Alpha',
        type: 'bool',
        value: false,
        attribute: 'alpha',
        note: 'adds transparency: #RRGGBBAA',
      },
      {
        key: 'eyedropper',
        label: 'Eyedropper',
        type: 'bool',
        value: false,
        attribute: 'eyedropper',
        mOnly: true,
        note: 'picks a color from the screen; Chrome and Edge on desktop',
      },
    ],
    indicatorLabel: 'Picked by AI',
  }),
  'date-field': textLike({
    label: 'Date',
    tag: 'date-field',
    fieldLabel: 'Publish on',
    value: '2025-12-24',
    own: [
      {
        key: 'allowDays',
        label: 'Allowed days',
        type: 'select',
        options: ['', 'mon,tue,wed,thu,fri', 'sat,sun'],
        value: '',
        attribute: 'allow-days',
      },
      {
        key: 'disallow',
        label: 'Disallowed dates',
        type: 'text',
        value: '',
        attribute: 'disallow',
        note: 'comma-separated, ranges with "--"',
      },
    ],
    indicatorLabel: 'Scheduled by AI',
  }),
});

COMPONENTS.checkbox = {
  label: 'Checkbox',
  controls: [
    { key: 'label', label: 'Label', type: 'text', value: 'Track quantity' },
    {
      key: 'labelVisibility',
      label: 'Label visibility',
      type: 'select',
      options: ['visible', 'exclusive'],
      value: 'visible',
    },
    { key: 'checked', label: 'Checked', type: 'bool', value: true },
    { key: 'indeterminate', label: 'Indeterminate', type: 'bool', value: false },
    { key: 'details', label: 'Details', type: 'text', value: '' },
    { key: 'error', label: 'Error', type: 'text', value: '' },
    { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
    { key: 'value', label: 'Value', type: 'text', value: '', note: 'form data only' },
    { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
    {
      key: 'required',
      label: 'Required',
      type: 'bool',
      value: false,
      note: 'form validation only; no visual change',
    },
    {
      key: 'tone',
      label: 'Tone',
      type: 'select',
      options: FIELD_TONES,
      value: 'auto',
      mOnly: true,
    },
    { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
  ],
  markup(side, v) {
    const tag = side + '-checkbox';
    const extras =
      side === 'm'
        ? attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('loading', v.loading)
        : '';
    return (
      '<' +
      tag +
      attr('label', v.label) +
      attr(
        'label-accessibility-visibility',
        v.labelVisibility === 'visible' ? '' : v.labelVisibility,
      ) +
      attr('checked', v.checked) +
      attr('indeterminate', v.indeterminate) +
      attr('details', v.details) +
      attr('error', v.error) +
      attr('name', v.name) +
      attr('value', v.value) +
      attr('disabled', v.disabled) +
      attr('required', v.required) +
      extras +
      '></' +
      tag +
      '>'
    );
  },
};

{
  // Overflow preset: wrap the field and cap the native textarea so both libraries show a Polaris scrollbar.
  const base = COMPONENTS['text-area'];
  const baseMarkup = base.markup.bind(base);
  COMPONENTS['text-area'] = {
    ...base,
    markup(side, v) {
      const el = baseMarkup(side, v);
      return v.overflow ? `<div class="mpg-textarea-scroll">\n${el}\n</div>` : el;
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
const BADGE_TONES = [
  'auto',
  'neutral',
  'info',
  'success',
  'warning',
  'critical',
  'caution',
  'magic',
];
const PROGRESS_TONES = [
  'auto',
  'neutral',
  'info',
  'success',
  'caution',
  'warning',
  'critical',
  'magic',
];
const CHIP_TONES = ['auto', 'info', 'success', 'warning', 'critical', 'magic'];
const FILTER_BY = [
  ['tag-is', 'Tag is'],
  ['tag-is-not', 'Tag is not'],
];
const FILTER_VALUES = [
  ['vip', 'VIP'],
  ['summer', 'Summer'],
  ['ss24', 'SS24'],
  ['new', 'New'],
];

Object.assign(COMPONENTS, {
  badge: {
    label: 'Badge',
    controls: [
      { key: 'text', label: 'Text', type: 'text', value: 'Suggested' },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: BADGE_TONES,
        value: 'info',
        mOnlyValues: ['magic'],
        note: 'magic is Molaris only',
      },
      iconControl(),
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: ['base', 'large', 'large-100'],
        value: 'base',
        note: 'admin-next keeps one size',
      },
      {
        key: 'color',
        label: 'Color',
        type: 'select',
        options: ['base', 'strong'],
        value: 'base',
        mOnly: true,
        note: 'Polaris has one fill per tone in admin-next',
      },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = side + '-badge';
      const extras =
        side === 'm'
          ? attr('color', v.color === 'base' ? '' : v.color) + attr('loading', v.loading)
          : '';
      return (
        '<' +
        tag +
        attr('tone', v.tone === 'auto' ? '' : v.tone) +
        attr('icon', v.icon) +
        attr('size', v.size === 'base' ? '' : v.size) +
        extras +
        '>' +
        esc(v.text) +
        '</' +
        tag +
        '>'
      );
    },
  },
  progress: {
    label: 'Progress',
    controls: [
      { key: 'value', label: 'Value (empty = indeterminate)', type: 'text', value: '6' },
      { key: 'max', label: 'Max', type: 'text', value: '8' },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: PROGRESS_TONES,
        value: 'auto',
        mOnlyValues: ['magic'],
        note: 'magic is Molaris only',
      },
      {
        key: 'a11yLabel',
        label: 'Accessibility label',
        type: 'text',
        value: 'Magic fill progress',
        note: 'read by screen readers; not shown',
      },
      { key: 'label', label: 'Label', type: 'text', value: 'Assigning combinations', mOnly: true },
      { key: 'showValue', label: 'Show value', type: 'bool', value: true, mOnly: true },
      {
        key: 'size',
        label: 'Size',
        type: 'select',
        options: ['small', 'base', 'large'],
        value: 'base',
        mOnly: true,
      },
    ],
    markup(side, v) {
      const tag = side + '-progress';
      const extras =
        side === 'm'
          ? attr('label', v.label) +
            attr('show-value', v.showValue) +
            attr('size', v.size === 'base' ? '' : v.size)
          : '';
      return (
        '<' +
        tag +
        attr('value', v.value) +
        attr('max', v.max) +
        attr('tone', v.tone === 'auto' ? '' : v.tone) +
        attr('accessibility-label', v.a11yLabel) +
        extras +
        '></' +
        tag +
        '>'
      );
    },
  },
  'clickable-chip': {
    label: 'Chip',
    controls: [
      { key: 'text', label: 'Text', type: 'text', value: 'VIP' },
      {
        key: 'color',
        label: 'Color',
        type: 'select',
        options: ['base', 'strong', 'subdued'],
        value: 'base',
        note: 'strong looks like base in admin-next',
      },
      { key: 'removable', label: 'Removable', type: 'bool', value: true },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      {
        key: 'href',
        label: 'Href',
        type: 'text',
        value: '',
        note: 'makes the chip a link; looks the same',
      },
      {
        key: 'a11yLabel',
        label: 'Accessibility label',
        type: 'text',
        value: '',
        note: 'read by screen readers; not shown',
      },
      { key: 'hidden', label: 'Hidden', type: 'bool', value: false },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: CHIP_TONES,
        value: 'auto',
        mOnly: true,
      },
      {
        key: 'removeOnHover',
        label: 'Remove on hover',
        type: 'bool',
        value: false,
        mOnly: true,
        when: (v) => v.removable && !v.disabled,
      },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = side + '-clickable-chip';
      const extras =
        side === 'm'
          ? attr('tone', v.tone === 'auto' ? '' : v.tone) +
            attr('remove-on-hover', v.removeOnHover) +
            attr('loading', v.loading)
          : '';
      return (
        '<' +
        tag +
        attr('color', v.color === 'base' ? '' : v.color) +
        attr('removable', v.removable) +
        attr('disabled', v.disabled) +
        attr('href', v.href) +
        attr('accessibility-label', v.a11yLabel) +
        attr('hidden', v.hidden) +
        extras +
        '>' +
        esc(v.text) +
        '</' +
        tag +
        '>'
      );
    },
  },
  'clickable-chip-group': {
    label: 'Chip group',
    tagFor: (side) =>
      side === 'm' ? '<m-clickable-chip-group>' : 'no s- twin (s-button-group takes s-button only)',
    controls: [
      {
        key: 'by',
        label: 'Filter by',
        type: 'select',
        options: FILTER_BY.map(([v]) => v),
        value: 'tag-is',
      },
      {
        key: 'value',
        label: 'Filter value',
        type: 'select',
        options: FILTER_VALUES.map(([v]) => v),
        value: 'vip',
      },
      {
        key: 'gap',
        label: 'Gap',
        type: 'select',
        options: ['none', 'base'],
        value: 'none',
        mOnly: true,
        note: 'none joins the chips into one token',
      },
      {
        key: 'tone',
        label: 'Value chip tone',
        type: 'select',
        options: CHIP_TONES,
        value: 'info',
        mOnly: true,
      },
      {
        key: 'removeOnHover',
        label: 'Value chip: remove on hover',
        type: 'bool',
        value: false,
        mOnly: true,
      },
      { key: 'loading', label: 'Value chip loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const byLabel = FILTER_BY.find(([k]) => k === v.by)?.[1] ?? '';
      const valueLabel = FILTER_VALUES.find(([k]) => k === v.value)?.[1] ?? '';
      const menu = (id, items, current) =>
        '\n<s-popover id="' +
        id +
        '">\n  <s-box padding="small"><s-choice-list name="' +
        id +
        '" label="' +
        id +
        '" labelAccessibilityVisibility="exclusive" data-filter="' +
        id +
        '">' +
        items
          .map(
            ([k, t]) =>
              '<s-choice value="' +
              k +
              '"' +
              (k === current ? ' selected' : '') +
              '>' +
              esc(t) +
              '</s-choice>',
          )
          .join('') +
        '</s-choice-list></s-box>\n</s-popover>';
      const byId = side + '-filter-by';
      const valueId = side + '-filter-value';
      const menus = menu(byId, FILTER_BY, v.by) + menu(valueId, FILTER_VALUES, v.value);
      if (side === 's') {
        return (
          '<s-stack direction="inline" gap="small-200">\n  <s-clickable-chip commandfor="' +
          byId +
          '" data-part="by">' +
          esc(byLabel) +
          '</s-clickable-chip>\n  <s-clickable-chip commandfor="' +
          valueId +
          '" removable data-part="value">' +
          esc(valueLabel) +
          '</s-clickable-chip>\n</s-stack>' +
          menus
        );
      }
      return (
        '<m-clickable-chip-group gap="' +
        v.gap +
        '" accessibilityLabel="Filter: ' +
        esc(byLabel + ' ' + valueLabel) +
        '">\n  <m-clickable-chip commandfor="' +
        byId +
        '" data-part="by">' +
        esc(byLabel) +
        '</m-clickable-chip>\n  <m-clickable-chip commandfor="' +
        valueId +
        '"' +
        attr('tone', v.tone === 'auto' ? '' : v.tone) +
        attr('remove-on-hover', v.removeOnHover) +
        attr('loading', v.loading) +
        ' removable data-part="value">' +
        esc(valueLabel) +
        '</m-clickable-chip>\n</m-clickable-chip-group>' +
        menus
      );
    },
    // Picking in a menu renames its chip; the menu stays open, as s-popover keeps it. The remove button only
    // shows the look: the token stays, so the demo never empties itself (s-clickable-chip hides itself, so it's
    // shown again).
    wire(stage, side, signal) {
      stage.addEventListener(
        'change',
        (event) => {
          const list = event.target.closest?.('[data-filter]');
          if (!list) return;
          const picked = Array.isArray(list.values) ? list.values[0] : list.value;
          const text =
            list.querySelector(':is(s-choice, m-choice)[value="' + picked + '"]')?.textContent ??
            '';
          const part = list.dataset.filter.endsWith('-by') ? 'by' : 'value';
          const chip = stage.querySelector('[data-part="' + part + '"]');
          if (chip && text) chip.textContent = text;
        },
        { signal },
      );
      for (const chip of stage.querySelectorAll('[data-part="value"]')) {
        chip.addEventListener(
          'remove',
          () =>
            requestAnimationFrame(() => {
              chip.hidden = false;
            }),
          { signal },
        );
      }
    },
  },
  popover: {
    label: 'Popover',
    controls: [
      {
        key: 'trigger',
        label: 'Activator',
        type: 'select',
        options: ['button', 'chip', 'custom'],
        value: 'button',
        mOnly: true,
        note: 'custom: a product thumbnail that previews the product, as in an index table. Polaris opens from a button; with custom, from the same thumbnail on click',
      },
      {
        key: 'placement',
        label: 'Placement',
        type: 'select',
        options: ['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'top-end'],
        value: 'bottom-start',
        mOnly: true,
      },
      {
        key: 'inlineSize',
        label: 'Inline size',
        type: 'select',
        options: ['auto', '256px', 'anchor'],
        value: 'auto',
        mOnlyValues: ['anchor'],
        note: "Polaris sizes take px or %; anchor (the activator's width) is Molaris only",
      },
      {
        key: 'minInlineSize',
        label: 'Min inline size',
        type: 'select',
        options: ['0', '192px', '320px'],
        value: '0',
      },
      {
        key: 'maxInlineSize',
        label: 'Max inline size',
        type: 'select',
        options: ['none', '160px', '384px'],
        value: 'none',
      },
      {
        key: 'blockSize',
        label: 'Block size',
        type: 'select',
        options: ['auto', '96px', '192px'],
        value: 'auto',
      },
      {
        key: 'minBlockSize',
        label: 'Min block size',
        type: 'select',
        options: ['0', '160px'],
        value: '0',
      },
      {
        key: 'maxBlockSize',
        label: 'Max block size',
        type: 'select',
        options: ['none', '80px', '160px'],
        value: 'none',
        note: 'a shorter popover scrolls',
      },
      {
        key: 'clipped',
        label: 'Inside a clipping box',
        type: 'bool',
        value: true,
        preview: true,
        note: 'overflow: hidden; both popovers should escape it',
      },
      {
        key: 'hover',
        label: 'Open on hover',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'trigger="hover": follows the pointer and keyboard focus only, a click changes nothing',
      },
      {
        key: 'showDelay',
        label: 'Show delay',
        type: 'select',
        options: ['0', '120', '400'],
        value: '120',
        mOnly: true,
        when: (v) => v.hover,
        note: 'ms',
      },
      {
        key: 'hideDelay',
        label: 'Hide delay',
        type: 'select',
        options: ['0', '160', '600'],
        value: '160',
        mOnly: true,
        when: (v) => v.hover,
        note: 'ms; time to cross into the popover',
      },
    ],
    markup(side, v) {
      const id = `${side}-status-menu`;
      const hover = side === 'm' && v.hover;
      const activatorId = hover ? ` id="${side}-status-activator"` : '';
      // A popover as wide as its activator needs an activator wider than the menu.
      const label = v.inlineSize === 'anchor' ? 'Filter by product status' : 'Status';
      // Extra choices when height is capped so both sides scroll and the Polaris scrollbars can be compared.
      const items =
        v.maxBlockSize === 'none'
          ? [
              ['active', 'Active', true],
              ['draft', 'Draft', false],
              ['archived', 'Archived', false],
            ]
          : [
              ['active', 'Active', true],
              ['draft', 'Draft', false],
              ['archived', 'Archived', false],
              ['scheduled', 'Scheduled', false],
              ['hidden', 'Hidden', false],
              ['unlisted', 'Unlisted', false],
              ['pending', 'Pending review', false],
              ['rejected', 'Rejected', false],
            ];
      const custom = v.trigger === 'custom';
      const choices = custom
        ? // A product preview card: what an index table shows when the pointer rests on a row's thumbnail.
          `<div class="demo-hover-card"><span class="demo-thumb is-lg" aria-hidden="true"></span><span class="demo-hover-text"><s-text type="strong">Linen overshirt</s-text><s-text color="subdued">Sand · 3 sizes · 12 in stock</s-text><s-badge tone="success">Active</s-badge></span></div>`
        : `<s-box padding="small"><s-choice-list name="status" label="Status" labelAccessibilityVisibility="exclusive" data-menu>${items
            .map(
              ([value, text, selected]) =>
                `<s-choice value="${value}"${selected ? ' selected' : ''}>${text}</s-choice>`,
            )
            .join('')}</s-choice-list></s-box>`;
      // On hover the activator only anchors the popover: it sends no command, so a click changes nothing.
      const command = hover ? '' : ` commandfor="${id}"`;
      const activator = custom
        ? `<div class="demo-hover">\n  <button type="button" class="demo-thumb" id="${side}-status-activator"${command} aria-label="Linen overshirt, sand"></button>\n  <span class="demo-hover-text"><s-text type="strong">Linen overshirt</s-text><s-text color="subdued">${hover ? 'Hover the photo' : 'Click the photo'}</s-text></span>\n</div>`
        : v.trigger === 'chip' && side === 'm'
          ? `<m-clickable-chip${activatorId}${command}>${label}</m-clickable-chip>`
          : `<s-button${activatorId}${command}>${label}</s-button>`;
      const hoverAttrs = hover
        ? attr('trigger', 'hover') +
          attr('anchor', `${side}-status-activator`) +
          attr('show-delay', v.showDelay === '120' ? '' : v.showDelay) +
          attr('hide-delay', v.hideDelay === '160' ? '' : v.hideDelay)
        : '';
      const sizes = (s) =>
        attr(
          'inline-size',
          v.inlineSize === 'auto' || (s && v.inlineSize === 'anchor') ? '' : v.inlineSize,
        ) +
        attr('min-inline-size', v.minInlineSize === '0' ? '' : v.minInlineSize) +
        attr('max-inline-size', v.maxInlineSize === 'none' ? '' : v.maxInlineSize) +
        attr('block-size', v.blockSize === 'auto' ? '' : v.blockSize) +
        attr('min-block-size', v.minBlockSize === '0' ? '' : v.minBlockSize) +
        attr('max-block-size', v.maxBlockSize === 'none' ? '' : v.maxBlockSize);
      const popover =
        side === 's'
          ? `<s-popover id="${id}"${sizes(true)}>\n  ${choices}\n</s-popover>`
          : `<m-popover id="${id}"${hoverAttrs}${attr('placement', v.placement === 'bottom-start' ? '' : v.placement)}${sizes(false)}>\n  ${choices}\n</m-popover>`;
      return `${activator}\n${popover}`;
    },
    // Preview only: a clipping box both popovers should escape, and a capped popover opens by itself so the
    // scrollbars can be compared without a click.
    stage(side, v, markup) {
      const body =
        side === 'm' && v.maxBlockSize !== 'none'
          ? markup.replace('<m-popover id=', '<m-popover open id=')
          : markup;
      return v.clipped ? `<div class="mpg-clip">\n${body}\n</div>` : body;
    },
    wire(stage, side, signal) {
      // Open the Polaris popover when capped so both sides show scrollbars without an extra click.
      if (side !== 's') return;
      const pop = stage.querySelector('s-popover');
      if (!pop?.hasAttribute('maxBlockSize') && !pop?.hasAttribute('max-block-size')) return;
      const open = () => {
        if (signal.aborted) return;
        stage.querySelector('[commandfor], [commandFor]')?.click();
      };
      customElements.whenDefined('s-popover').then(() => requestAnimationFrame(open));
    },
  },
  'search-field': {
    label: 'Search',
    tagFor: (side) =>
      side === 'm'
        ? '<m-search-field> + <m-popover> + <m-choice-list variant="list">'
        : '<s-search-field>',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Search and filter' },
      {
        key: 'labelVisibility',
        label: 'Label visibility',
        type: 'select',
        options: ['visible', 'exclusive'],
        value: 'exclusive',
      },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: 'Search and filter' },
      { key: 'value', label: 'Value', type: 'text', value: '' },
      {
        ...iconControl(),
        mOnly: true,
        note: 'empty shows the search icon; s-search-field has no icon prop',
      },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'readOnly', label: 'Read only', type: 'bool', value: false },
      {
        key: 'required',
        label: 'Required',
        type: 'bool',
        value: false,
        note: 'form validation only; no visual change',
      },
      { key: 'maxLength', label: 'Max length', type: 'text', value: '' },
      {
        key: 'minLength',
        label: 'Min length',
        type: 'text',
        value: '',
        note: 'form validation only',
      },
      { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
      {
        key: 'autocomplete',
        label: 'Autocomplete',
        type: 'select',
        options: ['', 'off', 'on'],
        value: '',
        note: 'browser autofill only',
      },
      {
        key: 'filters',
        label: 'Index filters',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'chips, a pending key and the suggestion list',
      },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      {
        key: 'removeOnHover',
        label: 'Demo chips: remove on hover',
        type: 'bool',
        value: false,
        preview: true,
        when: (v) => v.filters,
        note: 'sets remove-on-hover on the demo value chips',
      },
      {
        key: 'manyFilters',
        label: 'Demo chips: start with many',
        type: 'bool',
        value: false,
        preview: true,
        when: (v) => v.filters,
        note: 'to see the field overflow',
      },
      {
        key: 'filterOverflow',
        label: 'Filter overflow',
        type: 'select',
        options: ['scroll', 'wrap'],
        value: 'scroll',
        mOnly: true,
        when: (v) => v.filters,
        note: 'scroll: one line that scrolls sideways, as in the admin; wrap: the field grows',
      },
      {
        key: 'clearButton',
        label: 'Clear button',
        type: 'select',
        options: ['auto', 'focus', 'none'],
        value: 'auto',
        mOnly: true,
        note: 'auto: while there is a query, and with filters while focused; focus: only while focused',
      },
    ],
    markup(side, v) {
      let common =
        attr('label', v.label) +
        attr(
          'label-accessibility-visibility',
          v.labelVisibility === 'visible' ? '' : v.labelVisibility,
        ) +
        attr('placeholder', v.placeholder) +
        attr('value', v.value) +
        attr('details', v.details) +
        attr('error', v.error) +
        attr('disabled', v.disabled) +
        attr('read-only', v.readOnly) +
        attr('required', v.required) +
        attr('max-length', v.maxLength) +
        attr('min-length', v.minLength) +
        attr('name', v.name) +
        attr('autocomplete', v.autocomplete);
      if (side === 's') return `<s-search-field${common}></s-search-field>`;
      common +=
        attr('icon', v.icon) + attr('clear-button', v.clearButton === 'auto' ? '' : v.clearButton);
      if (!v.filters) return `<m-search-field${common}></m-search-field>`;
      return `<m-search-field id="m-search" controls="m-search-menu"${common}${attr('filter-overflow', v.filterOverflow === 'scroll' ? '' : v.filterOverflow)} data-remove-on-hover="${v.removeOnHover ? 'on' : ''}" data-seed="${v.manyFilters ? 'many' : 'one'}"></m-search-field>
<m-popover id="m-search-menu" anchor="m-search" maxBlockSize="320px"><div data-menu></div></m-popover>
<m-popover id="m-token-menu" maxBlockSize="320px"><div data-menu></div></m-popover>`;
    },
    // The admin's Index filter flow, on one search field and two popovers:
    //   focus            → the field's popover lists the filters (Enter picks the active one)
    //   pick a filter    → "Vendor is" waits in the field; the popover shows its values and operators
    //   pick a value     → a "Vendor is | Northwind" token; the popover goes back to the filters for the next one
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

      const list = (role, label, items, selected, { multiple = false, hint = true } = {}) =>
        `<m-choice-list variant="list" name="${role}" data-role="${role}"${attr('multiple', multiple)}${attr('enter-hint', hint ? 'Enter' : '')} label="${esc(label)}" labelAccessibilityVisibility="exclusive">${items.map(([value, text]) => `<s-choice value="${esc(value)}"${attr('selected', selected.includes(value))}>${esc(text)}</s-choice>`).join('')}</m-choice-list>`;
      const keysList = () =>
        list(
          'keys',
          'Filter by',
          Object.entries(SEARCH_FILTERS).map(([k, f]) => [k, f.label]),
          [],
        );
      const valuesList = (key, values) =>
        list(
          'values',
          SEARCH_FILTERS[key].label,
          SEARCH_FILTERS[key].values.map((x) => [x, x]),
          values,
          { multiple: SEARCH_FILTERS[key].multiple },
        );
      const opsList = (key, op, hint) =>
        list(
          'ops',
          'Condition',
          SEARCH_FILTERS[key].ops.map((o) => [o, o[0].toUpperCase() + o.slice(1)]),
          [op],
          { hint },
        );
      // Assembled from small parts: values, a divider and the operators, spaced by s-stack.
      const valuesAndOps = (key, values, op) =>
        `<s-stack gap="none">${valuesList(key, values)}<s-divider></s-divider>${opsList(key, op, false)}</s-stack>`;

      const renderField = () => {
        for (const el of field.querySelectorAll('[data-token], [slot="pending"]')) el.remove();
        tokens.forEach((t, index) => appendMarkup(field, searchToken(t, index, removeOnHover)));
        if (pending && pending.token === null) {
          appendMarkup(
            field,
            `<m-clickable-chip slot="pending">${esc(SEARCH_FILTERS[pending.key].label)} ${esc(pending.op)}</m-clickable-chip>`,
          );
        }
        if (editing && tokenMenu.open) {
          const chip = field.querySelector(
            `[data-token="${editing.index}"] [data-part="${editing.part}"]`,
          );
          if (chip) tokenMenu.anchorElement = chip;
          else tokenMenu.open = false;
        }
        // Where the field's popover hangs: under the value chip of the filter being filled (multiple values),
        // else at the field, which lines it up with where the next value goes.
        const building =
          pending && pending.token !== null
            ? field.querySelector(`[data-token="${pending.token}"] [data-part="value"]`)
            : null;
        fieldMenu.anchorElement = building;
      };
      const renderFieldMenu = () => {
        const box = fieldMenu.querySelector('[data-menu]');
        setMarkup(
          box,
          pending
            ? valuesAndOps(
                pending.key,
                pending.token === null ? [] : tokens[pending.token].values,
                pending.op,
              )
            : keysList(),
        );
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
      field.addEventListener(
        'clear',
        (event) => {
          event.preventDefault();
          tokens.length = 0;
          pending = null;
          tokenMenu.open = false;
          renderField();
          renderFieldMenu();
        },
        { signal },
      );
      field.addEventListener(
        'remove',
        (event) => {
          const index = Number(event.target.closest('[data-token]')?.dataset.token);
          if (Number.isNaN(index)) return;
          tokens.splice(index, 1);
          if (pending?.token === index) pending = null;
          else if (pending?.token > index) pending.token -= 1;
          tokenMenu.open = false;
          renderField();
          renderFieldMenu();
        },
        { signal },
      );
      // Closing the popover ends the filter being built: a multi-value one keeps its token, one with no value
      // yet ("Vendor is") is dropped, as in the admin.
      fieldMenu.addEventListener(
        'hide',
        () => {
          if (pending) endPending();
        },
        { signal },
      );

      field.addEventListener(
        'click',
        (event) => {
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
          setMarkup(
            tokenMenu.querySelector('[data-menu]'),
            editing.part === 'key'
              ? opsList(t.key, t.op, true)
              : valuesAndOps(t.key, t.values, t.op),
          );
          fieldMenu.open = false;
          tokenMenu.anchorElement = chip;
          tokenMenu.open = true;
        },
        { signal },
      );

      fieldMenu.addEventListener(
        'change',
        (event) => {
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
        },
        { signal },
      );

      tokenMenu.addEventListener(
        'change',
        (event) => {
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
          const keepOpen =
            editing && picked.dataset.role === 'values' && SEARCH_FILTERS[t.key].multiple;
          if (!keepOpen) tokenMenu.open = false;
          renderField();
        },
        { signal },
      );
    },
  },
  'choice-list': {
    label: 'Choice list',
    tagFor: (side) => `<${side}-choice-list>`,
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Tag' },
      {
        key: 'labelVisibility',
        label: 'Label visibility',
        type: 'select',
        options: ['visible', 'exclusive'],
        value: 'visible',
      },
      { key: 'multiple', label: 'Multiple', type: 'bool', value: false },
      {
        key: 'picked',
        label: 'Selected',
        type: 'select',
        options: ['Apparel', 'Apparel, SS24', 'None'],
        value: 'Apparel',
        note: 'one choice keeps only the first',
      },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'name', label: 'Name', type: 'text', value: '', note: 'form data only' },
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: ['auto', 'list'],
        value: 'auto',
        mOnly: true,
        note: 'list: the admin filter list, as in a search popover',
      },
      {
        key: 'enterHint',
        label: 'Enter hint',
        type: 'text',
        value: '',
        mOnly: true,
        when: (v) => v.variant === 'list',
        note: 'shown on the active row',
      },
      {
        key: 'checkPlacement',
        label: 'Check placement',
        type: 'select',
        options: ['start', 'end', 'none'],
        value: 'start',
        mOnly: true,
        when: (v) => v.variant === 'list' && !v.multiple,
        note: 'single lists: the check before or after the text, or none',
      },
    ],
    markup(side, v) {
      const tag = side + '-choice-list';
      const list = v.variant === 'list';
      const extras =
        side === 'm'
          ? attr('variant', list ? v.variant : '') +
            attr(
              'check-placement',
              list && !v.multiple && v.checkPlacement !== 'start' ? v.checkPlacement : '',
            ) +
            attr('enter-hint', list ? v.enterHint : '')
          : '';
      // A single choice list holds one pick at most.
      const picked =
        v.picked === 'None' ? [] : v.picked.split(', ').slice(0, v.multiple ? undefined : 1);
      const choices = [['Apparel'], ['Summer'], ['SS24'], ['Clearance', true]]
        .map(([c, disabled]) =>
          side === 'm'
            ? `\n  <m-choice value="${esc(c)}"${attr('checked', picked.includes(c))}${attr('disabled', disabled)}>${esc(c)}</m-choice>`
            : `\n  <s-choice value="${esc(c)}"${attr('selected', picked.includes(c))}${attr('disabled', disabled)}>${esc(c)}</s-choice>`,
        )
        .join('');
      return (
        '<' +
        tag +
        ' name="tags"' +
        attr('label', v.label) +
        attr(
          'label-accessibility-visibility',
          v.labelVisibility === 'visible' ? '' : v.labelVisibility,
        ) +
        attr('multiple', v.multiple) +
        attr('disabled', v.disabled) +
        attr('details', v.details) +
        attr('error', v.error) +
        attr('name', v.name) +
        extras +
        '>' +
        choices +
        '\n</' +
        tag +
        '>'
      );
    },
  },
});

// Search demo: the filters, their values and operators, and the tokens the field starts with.
export const SEARCH_FILTERS = {
  vendor: {
    label: 'Vendor',
    multiple: true,
    values: ['Northwind', 'Fieldhouse', 'Bluebird Co.', 'Lumen Goods', 'Acme Outfitters'],
    ops: ['is', 'is not'],
  },
  tag: {
    label: 'Tag',
    values: ['Apparel', 'Summer', 'SS24', 'Clearance', 'New'],
    ops: ['is', 'is not'],
  },
  status: { label: 'Status', values: ['Active', 'Draft', 'Archived'], ops: ['is', 'is not'] },
  type: {
    label: 'Product type',
    values: ['Shirts', 'Jackets', 'Accessories'],
    ops: ['is', 'is not', 'contains', 'does not contain'],
  },
};
export const SEARCH_SEED = [{ key: 'tag', op: 'is', values: ['Summer'] }];
export const SEARCH_SEED_MANY = [
  { key: 'vendor', op: 'is', values: ['Northwind', 'Fieldhouse'] },
  { key: 'status', op: 'is', values: ['Active', 'Draft', 'Archived'] },
  { key: 'tag', op: 'is', values: ['Summer'] },
];

/** A "Tag is | Summer" token: a segmented chip group; the value chip is info-toned and removable. */
export function searchToken({ key, op, values }, index, removeOnHover) {
  const label = SEARCH_FILTERS[key].label;
  // As in the admin: the first three values, then how many more.
  const value =
    values.length > 3
      ? `${values.slice(0, 3).join(', ')} + ${values.length - 3} more`
      : values.join(', ');
  return (
    `<m-clickable-chip-group slot="chips" gap="none" data-token="${index}" accessibilityLabel="Filter: ${esc(label)} ${esc(op)} ${esc(values.join(', '))}">` +
    `<m-clickable-chip data-part="key">${esc(label)} ${esc(op)}</m-clickable-chip>` +
    `<m-clickable-chip data-part="value" tone="info"${attr('remove-on-hover', removeOnHover)} removable>${esc(value)}</m-clickable-chip>` +
    `</m-clickable-chip-group>`
  );
}

// ---- presets: use cases per component -------------------------------------------------------------------
// Each preset sets some props over the component's defaults. `about` says what the use case shows: what
// Polaris does on its own and what Molaris adds. The first preset is the defaults, where both sides match.

export const fieldPresets = (error, written = 'Written by AI') => [
  {
    id: 'default',
    label: 'Polaris parity',
    about: 'No Molaris additions: both sides should look and behave the same.',
    values: {},
  },
  {
    id: 'magic',
    label: 'Filled by AI',
    about:
      'Molaris adds the magic tone and an indicator, so merchants see which values AI wrote. Polaris has no way to mark them.',
    values: { tone: 'magic', indicator: true, indicatorLabel: written },
  },
  {
    id: 'loading',
    label: 'AI is writing',
    about:
      'Molaris locks the field while AI works: inert, dimmed, with a sheen. Polaris fields have no loading state.',
    values: { tone: 'magic', loading: true },
  },
  {
    id: 'suggested',
    label: 'AI suggestion',
    about:
      'Molaris shows a suggested value with accept and dismiss buttons and a dashed border, hiding whatever else sits at the end of the field until it is settled. Polaris has no suggestion state.',
    values: { tone: 'magic', suggested: true },
  },
  {
    id: 'error',
    label: 'Validation error',
    about: 'Shared behavior: both libraries show the error the same way.',
    values: { error, required: true },
  },
];

// ---- text and link ------------------------------------------------------------------------------------
const TEXT_TONES = ['auto', 'neutral', 'info', 'success', 'warning', 'critical', 'caution'];
const LONG_TITLE =
  'Relaxed linen overshirt with corozo buttons, a boxy fit and two chest pockets, washed for a soft hand feel';
const clampControl = {
  key: 'lineClamp',
  label: 'Line clamp',
  type: 'select',
  options: ['', '1', '2', '3'],
  value: '',
  mOnly: true,
  note: 'cuts the text after this many lines',
};
const widthControl = {
  key: 'width',
  label: 'Container width',
  type: 'select',
  options: ['240px', '360px', 'none'],
  value: '240px',
  preview: true,
  note: 'the box around the preview, to see clamping',
};
const inBox = (width, inner) =>
  width === 'none' ? inner : '<s-box inlineSize="' + width + '">\n  ' + inner + '\n</s-box>';

// ---- card -------------------------------------------------------------------------------------------
// The Polaris side is s-section: it has a heading, padding and (in this Polaris build) a secondary-actions slot,
// but no footer or subdued background.
Object.assign(COMPONENTS, {
  card: {
    label: 'Card',
    tagFor: (side) => (side === 's' ? '<s-section>' : '<m-card>'),
    controls: [
      { key: 'heading', label: 'Heading', type: 'text', value: 'Variants' },
      {
        key: 'actions',
        label: 'Header action',
        type: 'bool',
        value: true,
        note: 's-section takes it in its secondary-actions slot',
      },
      {
        key: 'padding',
        label: 'Padding',
        type: 'select',
        options: ['base', 'none'],
        value: 'base',
      },
      {
        key: 'nested',
        label: 'Nested section',
        type: 'bool',
        value: false,
        note: 'a section inside: s-section turns flat, m-card stays a full card',
      },
      {
        key: 'a11yLabel',
        label: 'Accessibility label',
        type: 'text',
        value: '',
        note: 'read by screen readers; not shown',
      },
      {
        key: 'footer',
        label: 'Footer buttons',
        type: 'select',
        options: ['0', '1', '2'],
        // The default is the Polaris-neutral value: the Polaris side is covered only when it differs.
        value: '0',
        mOnly: true,
      },
      {
        key: 'background',
        label: 'Background',
        type: 'select',
        options: ['base', 'subdued'],
        value: 'base',
        mOnly: true,
      },
      {
        key: 'media',
        label: 'Media',
        type: 'select',
        options: ['none', 'start', 'top', 'end'],
        value: 'none',
        mOnly: true,
        note: 'the media slot; s-section has none',
      },
      { key: 'dismissible', label: 'Dismissible', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      const tag = side === 's' ? 's-section' : 'm-card';
      const media = side === 'm' && v.media !== 'none' ? v.media : '';
      const image = media
        ? `\n  <s-image slot="media" src="${media === 'end' ? CARD_ART : CARD_PHOTO}" alt=""></s-image>`
        : '';
      const [text, button] = CARD_TEXT[media === 'end' ? 'end' : 'start'];
      // No name: both previews share the document, and a shared name would close one side's row from the other.
      const rows =
        '\n  <m-collapsible heading="How long does shipping take?" open>\n    <s-paragraph>Orders leave our warehouse within 1 to 2 business days.</s-paragraph>\n  </m-collapsible>\n  <s-divider></s-divider>\n  <m-collapsible heading="Can I return an item?">\n    <s-paragraph>Yes, within 30 days of delivery.</s-paragraph>\n  </m-collapsible>\n  <s-divider></s-divider>\n  <m-collapsible heading="Do you ship internationally?">\n    <s-paragraph>Yes, to over 40 countries. Rates show at checkout.</s-paragraph>\n  </m-collapsible>';
      // Edge to edge is for content that pads itself, such as rows: they reach the edges, their dividers too.
      const body = media
        ? `\n  <s-stack gap="base">\n    <s-paragraph>${text}</s-paragraph>\n    <s-stack direction="inline"><s-button>${button}</s-button></s-stack>\n  </s-stack>`
        : v.padding === 'none'
          ? rows
          : '\n  <s-paragraph>3 sizes, 2 colors, 6 variants.</s-paragraph>';
      const actionSlot = side === 's' ? 'secondary-actions' : 'actions';
      const action = v.actions
        ? `\n  <s-button slot="${actionSlot}" variant="tertiary">Edit</s-button>`
        : '';
      const nested = v.nested
        ? `\n  <${tag} heading="Inventory">\n    <s-paragraph>Tracked at 2 locations.</s-paragraph>\n  </${tag}>`
        : '';
      const footer =
        side === 'm'
          ? ['Discard', 'Save']
              .slice(2 - Number(v.footer))
              .map(
                (t) =>
                  `\n  <s-button slot="footer"${t === 'Save' ? ' variant="primary"' : ''}>${t}</s-button>`,
              )
              .join('')
          : '';
      const attrs =
        attr('heading', v.heading) +
        attr('padding', v.padding === 'base' ? '' : v.padding) +
        (side === 'm' ? attr('background', v.background === 'base' ? '' : v.background) : '') +
        // Written out: attr() camel-cases names, and m-card's attributes are kebab-case.
        (media ? ` media-placement="${media}"` : '') +
        (side === 'm' && v.dismissible ? ' dismissible' : '') +
        attr('accessibilityLabel', v.a11yLabel);
      // A card's content has no gap of its own (as in s-section): a stack spaces the text and the inner card.
      const content = nested
        ? `\n  <s-stack gap="base">${(body + nested).replace(/\n/g, '\n  ')}\n  </s-stack>`
        : body;
      return `<${tag}${attrs}>${image}${action}${content}${footer}\n</${tag}>`;
    },
  },
});

Object.assign(COMPONENTS, {
  text: {
    label: 'Text',
    controls: [
      { key: 'text', label: 'Text', type: 'textarea', value: LONG_TITLE },
      {
        key: 'type',
        label: 'Type',
        type: 'select',
        options: ['generic', 'strong', 'address', 'redundant'],
        value: 'generic',
      },
      { key: 'tone', label: 'Tone', type: 'select', options: TEXT_TONES, value: 'auto' },
      { key: 'color', label: 'Color', type: 'select', options: ['base', 'subdued'], value: 'base' },
      {
        key: 'fontSize',
        label: 'Font size',
        type: 'select',
        options: ['auto', 'small-200', 'small', 'base', 'large'],
        value: 'auto',
      },
      {
        key: 'fontWeight',
        label: 'Font weight',
        type: 'select',
        options: ['auto', 'base', 'medium', 'semibold', 'bold'],
        value: 'auto',
      },
      { key: 'numeric', label: 'Tabular numbers', type: 'bool', value: false },
      clampControl,
      widthControl,
    ],
    markup(side, v) {
      const tag = side + '-text';
      const clamp = side === 'm' ? attr('line-clamp', v.lineClamp) : '';
      const el =
        '<' +
        tag +
        attr('type', v.type === 'generic' ? '' : v.type) +
        attr('tone', v.tone === 'auto' ? '' : v.tone) +
        attr('color', v.color === 'base' ? '' : v.color) +
        attr('fontSize', v.fontSize === 'auto' ? '' : v.fontSize) +
        attr('fontWeight', v.fontWeight === 'auto' ? '' : v.fontWeight) +
        attr('fontVariantNumeric', v.numeric ? 'tabular-nums' : '') +
        clamp +
        '>' +
        esc(v.text) +
        '</' +
        tag +
        '>';
      return el;
    },
    stage: (side, v, markup) => inBox(v.width, markup),
  },
  link: {
    label: 'Link',
    controls: [
      { key: 'text', label: 'Text', type: 'textarea', value: LONG_TITLE },
      {
        key: 'href',
        label: 'Href',
        type: 'text',
        value: '#linen-overshirt',
        note: 'empty renders a button',
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: ['auto', 'neutral', 'critical'],
        value: 'auto',
      },
      {
        key: 'target',
        label: 'Target',
        type: 'select',
        options: ['auto', '_blank', '_self'],
        value: 'auto',
      },
      {
        key: 'a11yLabel',
        label: 'Accessibility label',
        type: 'text',
        value: '',
        note: 'read by screen readers; not shown',
      },
      clampControl,
      widthControl,
    ],
    markup(side, v) {
      const tag = side + '-link';
      const clamp = side === 'm' ? attr('line-clamp', v.lineClamp) : '';
      const el =
        '<' +
        tag +
        attr('href', v.href) +
        attr('tone', v.tone === 'auto' ? '' : v.tone) +
        attr('target', v.target === 'auto' ? '' : v.target) +
        attr('accessibilityLabel', v.a11yLabel) +
        clamp +
        '>' +
        esc(v.text) +
        '</' +
        tag +
        '>';
      return el;
    },
    stage: (side, v, markup) => inBox(v.width, markup),
  },
});

COMPONENTS['tone-context'] = toneContext;

// ---- choice, collapsible, sortable list (1.0.5) -----------------------------------------------------------
// m-choice is a standalone radio: the Molaris side puts each choice in its own box and they still group by name;
// Polaris needs them inside one s-choice-list. m-collapsible and m-sortable-list have no s- twin, so the Polaris
// side shows the closest build by hand, without the behaviour.
Object.assign(COMPONENTS, {
  choice: {
    label: 'Choice item',
    tagFor: (side) => (side === 'm' ? '<m-choice>' : '<s-choice> in <s-choice-list>'),
    controls: [
      { key: 'first', label: 'First label', type: 'text', value: 'Product page swatches' },
      { key: 'second', label: 'Second label', type: 'text', value: 'Product card swatches' },
      {
        key: 'checked',
        label: 'Checked',
        type: 'select',
        options: ['first', 'second', 'none'],
        value: 'first',
      },
      { key: 'details', label: 'Details', type: 'text', value: 'Next to the variant picker' },
      {
        key: 'selectedContent',
        label: 'Selected content',
        type: 'text',
        value: '',
        mOnly: true,
        note: 'shows under the checked choice',
      },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'disabled', label: 'Disable second', type: 'bool', value: false },
      {
        key: 'required',
        label: 'Required',
        type: 'bool',
        value: false,
        note: 'form validation only; no visual change',
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: FIELD_TONES,
        value: 'auto',
        mOnly: true,
      },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, v) {
      if (side === 's') {
        const choice = (value, label, on, disabled) =>
          `  <s-choice value="${value}"${on ? ' selected' : ''}${disabled ? ' disabled' : ''}>${esc(label)}${
            value === 'first' && v.details
              ? `\n    <s-text slot="details">${esc(v.details)}</s-text>\n  `
              : ''
          }</s-choice>`;
        return `<s-choice-list name="swatches" label="Where swatches show" labelAccessibilityVisibility="exclusive"${attr('error', v.error)}>\n${choice('first', v.first, v.checked === 'first', false)}\n${choice('second', v.second, v.checked === 'second', v.disabled)}\n</s-choice-list>`;
      }
      const extra = attr('tone', v.tone === 'auto' ? '' : v.tone) + attr('loading', v.loading);
      const choice = (value, label, on, disabled, last) =>
        `<s-box padding="base" border="base" borderRadius="base">\n  <m-choice name="placement" value="${value}"${on ? ' checked' : ''}${disabled ? ' disabled' : ''}${v.required ? ' required' : ''}${last ? attr('error', v.error) : ''}${extra}>\n    ${esc(label)}${
          value === 'first' && v.details
            ? `\n    <span slot="details">${esc(v.details)}</span>`
            : ''
        }${v.selectedContent ? `\n    <span slot="selected-content">${esc(v.selectedContent)}</span>` : ''}\n  </m-choice>\n</s-box>`;
      return (
        choice('first', v.first, v.checked === 'first', false, false) +
        '\n' +
        choice('second', v.second, v.checked === 'second', v.disabled, true)
      );
    },
  },
  collapsible: {
    label: 'Collapsible',
    tagFor: (side) =>
      side === 'm' ? '<m-collapsible>' : 'no s- twin (closest: s-clickable + s-box, wired by hand)',
    controls: [
      {
        key: 'content',
        label: 'Content',
        type: 'select',
        options: ['FAQ', 'App status'],
        value: 'FAQ',
      },
      {
        key: 'heading',
        label: 'First heading',
        type: 'text',
        value: 'How long does shipping take?',
        when: (v) => v.content !== 'App status',
      },
      { key: 'open', label: 'First open', type: 'bool', value: true },
      {
        key: 'count',
        label: 'Items',
        type: 'select',
        options: ['1', '3'],
        value: '3',
        when: (v) => v.content !== 'App status',
      },
      {
        key: 'group',
        label: 'One open at a time',
        type: 'bool',
        value: true,
        mOnly: true,
        note: 'same name on each',
      },
      { key: 'disabled', label: 'Disable last', type: 'bool', value: false, mOnly: true },
      {
        key: 'end',
        label: 'End slot (first item)',
        type: 'select',
        options: ['none', 'badge', 'link'],
        value: 'none',
        mOnly: true,
        when: (v) => v.content !== 'App status',
        note: 'outside the button',
      },
    ],
    markup(side, v) {
      if (v.content === 'App status' && side === 's') {
        // s-grid columns: icon, heading, summary, chevron, as m-collapsible lays them out.
        const row = (icon, title, end, open) =>
          '  <s-clickable padding="small base">\n    <s-grid gridTemplateColumns="auto 1fr auto auto" gap="small-200" alignItems="center"><s-icon type="' +
          icon +
          '"></s-icon><s-heading>' +
          title +
          '</s-heading>' +
          end +
          '<s-icon type="' +
          (open ? 'chevron-up' : 'chevron-down') +
          '"></s-icon></s-grid>\n  </s-clickable>\n';
        return (
          '<s-section padding="none">\n' +
          row('apps', 'App embed status', '<s-badge tone="success">Active</s-badge>', v.open) +
          (v.open
            ? '  <s-box padding="none base base"><s-paragraph>Swatches are live. The app embed is running on your theme.</s-paragraph></s-box>\n'
            : '') +
          '  <s-divider></s-divider>\n' +
          row(
            'layout-block',
            'Active app blocks',
            '<s-text color="subdued">You have <s-link href="#">1 active block</s-link> on your store</s-text>',
            false,
          ) +
          '</s-section>'
        );
      }
      if (v.content === 'App status') {
        const name = v.group ? ' name="app"' : '';
        return (
          '<m-card padding="none">\n  <m-collapsible' +
          name +
          (v.open ? ' open' : '') +
          '>\n    <span slot="heading"><s-icon type="apps"></s-icon>App embed status</span>\n    <s-badge slot="end" tone="success">Active</s-badge>\n    <s-stack gap="small-200" alignItems="start">\n      <s-paragraph>Swatches are live. The app embed is running on your theme.</s-paragraph>\n      <s-button icon="edit">Configure</s-button>\n    </s-stack>\n  </m-collapsible>\n  <s-divider></s-divider>\n  <m-collapsible' +
          name +
          (v.disabled ? ' disabled' : '') +
          '>\n    <span slot="heading"><s-icon type="layout-block"></s-icon>Active app blocks</span>\n    <s-text slot="end" color="subdued">You have <s-link href="#">1 active block</s-link> on your store</s-text>\n    <s-paragraph>Add the block to your product template so options load faster.</s-paragraph>\n  </m-collapsible>\n</m-card>'
        );
      }
      const faq = [
        [v.heading, 'Orders leave our warehouse within 1 to 2 business days.'],
        ['Can I return an item?', 'Yes, within 30 days of delivery.'],
        ['Do you ship internationally?', 'We ship to most countries.'],
      ].slice(0, Number(v.count));
      if (side === 's')
        return (
          '<s-section padding="none">\n' +
          faq
            .map(([title, answer], i) => {
              const open = i === 0 && v.open;
              return (
                (i ? '  <s-divider></s-divider>\n' : '') +
                '  <s-clickable padding="small base">\n    <s-stack direction="inline" justifyContent="space-between" alignItems="center"><s-heading>' +
                esc(title) +
                '</s-heading><s-icon type="' +
                (open ? 'chevron-up' : 'chevron-down') +
                '"></s-icon></s-stack>\n  </s-clickable>' +
                (open
                  ? '\n  <s-box padding="none base base"><s-paragraph>' +
                    esc(answer) +
                    '</s-paragraph></s-box>'
                  : '') +
                '\n'
              );
            })
            .join('') +
          '</s-section>'
        );
      return (
        '<m-card padding="none">\n' +
        faq
          .map(
            ([title, answer], i) =>
              (i ? '  <s-divider></s-divider>\n' : '') +
              '  <m-collapsible' +
              attr('heading', title) +
              (v.group ? ' name="faq"' : '') +
              (i === 0 && v.open ? ' open' : '') +
              (v.disabled && i === faq.length - 1 && i > 0 ? ' disabled' : '') +
              '>\n' +
              (i === 0 && v.end === 'badge'
                ? '    <s-badge slot="end" tone="success">Active</s-badge>\n'
                : i === 0 && v.end === 'link'
                  ? '    <s-text slot="end" color="subdued">You have <s-link href="#">1 active block</s-link></s-text>\n'
                  : '') +
              '    <s-paragraph>' +
              esc(answer) +
              '</s-paragraph>\n  </m-collapsible>\n',
          )
          .join('') +
        '</m-card>'
      );
    },
  },
  tabs: {
    label: 'Tabs',
    tagFor: (side) =>
      side === 'm'
        ? '<m-tabs>'
        : 'no s- twin (closest: a segmented s-button-group, which picks a value instead of switching content)',
    controls: [
      {
        key: 'content',
        label: 'Content',
        type: 'select',
        options: ['Views', 'Settings'],
        value: 'Views',
      },
      {
        key: 'variant',
        label: 'Variant',
        type: 'select',
        options: ['pill', 'outline', 'segmented', 'underline'],
        value: 'pill',
        mOnly: true,
      },
      { key: 'count', label: 'Tabs', type: 'select', options: ['3', '4', '6'], value: '4' },
      {
        key: 'panels',
        label: 'Panels',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'an m-tab-panel per tab',
      },
      {
        key: 'card',
        label: 'In a card',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'm-card padding="none"',
      },
      {
        key: 'badges',
        label: 'Badge counts',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'm-badge in the end slot',
      },
      {
        key: 'badgeTone',
        label: 'Badge tone',
        type: 'select',
        options: ['auto', 'neutral', 'info', 'success', 'caution', 'warning', 'critical'],
        value: 'auto',
        mOnly: true,
        when: (v) => v.badges,
        note: 'on a filled selected tab every tone gets a white backing; it shows on the see-through ones (auto, neutral)',
      },
      { key: 'disabled', label: 'Disable last', type: 'bool', value: false, mOnly: true },
      {
        key: 'narrow',
        label: 'Narrow (320px)',
        type: 'bool',
        value: false,
        note: 'tabs that do not fit go into More',
      },
    ],
    markup(side, v) {
      const settings = v.content === 'Settings';
      const all = settings
        ? [
            ['General', 'Store name, sender email and contact details.'],
            ['Notifications', 'Order, shipping and checkout emails.'],
            ['Inventory', 'Low stock threshold and weight unit.'],
            ['Shipping', 'Rates, zones and packaging.'],
            ['Taxes', 'Regions and tax-inclusive prices.'],
            ['Checkout', 'Customer contact and tipping.'],
          ]
        : [
            ['All', 'Every product in the store.'],
            ['Active', 'Products on sale.'],
            ['Draft', 'Products that are not published yet.'],
            ['Archived', 'Products hidden from the store.'],
            ['Low stock', 'Active products with fewer than 10 left.'],
            ['Gift cards', 'Gift card products.'],
          ];
      const tabs = all.slice(0, Number(v.count));
      const value = (title) => title.toLowerCase().replace(/\s+/g, '-');
      const indent = (text) =>
        text
          .split('\n')
          .map((line) => '  ' + line)
          .join('\n');
      const badge = (i) =>
        v.badges && (i === 1 || i === 2)
          ? ' <s-badge slot="end"' +
            attr('tone', v.badgeTone && v.badgeTone !== 'auto' ? v.badgeTone : '') +
            '>' +
            (i === 1 ? '3' : '12') +
            '</s-badge>'
          : '';
      const narrow = (text) =>
        v.narrow ? '<s-box maxInlineSize="320px">\n' + indent(text) + '\n</s-box>' : text;
      const label = settings ? 'Settings' : 'Product views';
      // Polaris has no tabs: the closest is a segmented button group, which picks a value instead.
      if (side === 's')
        return narrow(
          '<s-button-group gap="none"' +
            attr('accessibilityLabel', label) +
            '>\n' +
            tabs
              .map(
                ([title]) => '  <s-button slot="secondary-actions">' + esc(title) + '</s-button>',
              )
              .join('\n') +
            '\n</s-button-group>',
        );
      let markup =
        '<m-tabs' +
        (v.variant && v.variant !== 'pill' ? ' variant="' + v.variant + '"' : '') +
        attr('value', value(tabs[0][0])) +
        attr('accessibility-label', label) +
        '>\n' +
        tabs
          .map(
            ([title], i) =>
              '  <m-tab' +
              attr('value', value(title)) +
              (v.disabled && i === tabs.length - 1 && i > 0 ? ' disabled' : '') +
              '>' +
              esc(title) +
              badge(i) +
              '</m-tab>',
          )
          .join('\n') +
        (v.panels
          ? '\n' +
            tabs
              .map(
                ([title, text]) =>
                  '  <m-tab-panel' +
                  attr('value', value(title)) +
                  '>\n    <s-paragraph>' +
                  esc(text) +
                  '</s-paragraph>\n  </m-tab-panel>',
              )
              .join('\n')
          : '') +
        '\n</m-tabs>';
      if (v.card) markup = '<m-card padding="none">\n' + indent(markup) + '\n</m-card>';
      return narrow(markup);
    },
  },
  'sortable-list': {
    label: 'Sortable list',
    tagFor: (side) =>
      side === 'm' ? '<m-sortable-list>' : 'no s- twin (static rows, no reordering)',
    controls: [
      {
        key: 'content',
        label: 'Rows',
        type: 'select',
        options: ['columns', 'options'],
        value: 'columns',
        note: 'options: an option editor; a row opens into an editor with its own sortable list of values',
      },
      {
        key: 'label',
        label: 'Label',
        type: 'text',
        value: 'Columns',
        note: 'read by screen readers; not shown',
      },
      {
        key: 'lock',
        label: 'Lock the first item',
        type: 'bool',
        value: true,
        when: (vals) => vals.content !== 'options',
      },
      {
        key: 'buttons',
        label: 'Show/hide buttons',
        type: 'bool',
        value: true,
        when: (vals) => vals.content !== 'options',
      },
      {
        key: 'clickable',
        label: 'Clickable rows',
        type: 'bool',
        value: false,
        mOnly: true,
        when: (vals) => vals.content !== 'options',
        note: 'the whole row is one target: it takes the hover fill, and a click or Enter fires activate',
      },
      {
        key: 'padding',
        label: 'Padding',
        type: 'select',
        options: ['none', 'small', 'base'],
        value: 'none',
        mOnly: true,
      },
      {
        key: 'handlePlacement',
        label: 'Handle placement',
        type: 'select',
        options: ['center', 'top'],
        value: 'center',
        mOnly: true,
        note: 'top: on the first line of a tall row',
      },
      {
        key: 'gap',
        label: 'Gap',
        type: 'select',
        options: ['small-500', 'none', 'small-400', 'small-200', 'base'],
        value: 'small-500',
        mOnly: true,
        note: 'the Polaris spacing scale; small-500 (2px) is the default',
      },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, vals) {
      const listAttrs =
        attr('label', vals.label) +
        (vals.padding && vals.padding !== 'none' ? ` padding="${vals.padding}"` : '') +
        (vals.handlePlacement === 'top' ? ' handle-placement="top"' : '') +
        (vals.gap && vals.gap !== 'small-500' ? ` gap="${vals.gap}"` : '') +
        attr('disabled', vals.disabled);
      if (vals.content === 'options') {
        const options = [
          ['type', 'Type', ['Tank top', 'Sport bra']],
          ['color', 'Color', ['Blue', 'Light blue', 'Black']],
        ];
        const chips = (values) => values.map((value) => `<s-chip>${esc(value)}</s-chip>`).join('');
        if (side === 's')
          return (
            '<s-box maxInlineSize="520px" background="base" border="base" borderRadius="large">\n' +
            options
              .map(
                ([, name, values], i) =>
                  (i ? '  <s-divider></s-divider>\n' : '') +
                  `  <s-box padding="base">\n    <s-grid gridTemplateColumns="auto 1fr" gap="small-200">\n      <s-icon type="drag-handle"></s-icon>\n      <s-stack gap="small-200">\n        <s-text type="strong">${esc(name)}</s-text>\n        <s-stack direction="inline" gap="small-200">${chips(values)}</s-stack>\n      </s-stack>\n    </s-grid>\n  </s-box>\n`,
              )
              .join('') +
            '</s-box>'
          );
        return (
          '<s-box maxInlineSize="520px">\n<m-card padding="none">\n  <m-sortable-list' +
          listAttrs +
          ' data-option-editor>\n' +
          options
            .map(
              ([value, name, values], i) =>
                (i ? '    <s-divider></s-divider>\n' : '') +
                `    <m-sortable-item value="${value}" accessibility-label="${esc(name)}" clickable>\n      <s-stack gap="small-200" data-summary>\n        <s-text type="strong" data-name>${esc(name)}</s-text>\n        <s-stack direction="inline" gap="small-200" data-chips>${chips(values)}</s-stack>\n      </s-stack>\n    </m-sortable-item>\n`,
            )
            .join('') +
          '  </m-sortable-list>\n  <s-divider></s-divider>\n  <s-box padding="small-200 base">\n    <s-button variant="tertiary" icon="plus-circle" data-add-option>Add another option</s-button>\n  </s-box>\n</m-card>\n</s-box>'
        );
      }
      const rows = ['Product', 'Status', 'Inventory', 'Vendor', 'Updated'];
      // A locked row shows a lock where the others have their show/hide button.
      const end = (title, i) =>
        i === 0 && vals.lock
          ? '<s-box slot="end" padding="small-300"><s-icon type="lock"></s-icon></s-box>'
          : vals.buttons
            ? '<s-clickable slot="end" padding="small-300" borderRadius="base" accessibilityLabel="Hide ' +
              title +
              '"><s-icon type="view"></s-icon></s-clickable>'
            : '';
      if (side === 's')
        return (
          '<s-stack gap="small-500" maxInlineSize="280px">\n' +
          rows
            .map(
              (title, i) =>
                '  <s-grid gridTemplateColumns="auto 1fr auto" gap="small-300" alignItems="center" minBlockSize="32px">\n    <s-icon type="drag-handle"' +
                (i === 0 && vals.lock ? ' color="subdued"' : '') +
                '></s-icon><s-text>' +
                title +
                '</s-text>' +
                end(title, i).replace(' slot="end"', '') +
                '\n  </s-grid>\n',
            )
            .join('') +
          '</s-stack>'
        );
      return (
        '<s-box maxInlineSize="280px">\n<m-sortable-list' +
        listAttrs +
        '>\n' +
        rows
          .map(
            (title, i) =>
              '  <m-sortable-item' +
              attr('value', title.toLowerCase()) +
              (i === 0 && vals.lock ? ' locked' : '') +
              (vals.clickable ? ' clickable' : '') +
              '>' +
              title +
              end(title, i) +
              '</m-sortable-item>\n',
          )
          .join('') +
        '</m-sortable-list>\n</s-box>'
      );
    },
    // Preview only: an option opens into an editor and Done writes it back, as an app would.
    wire(stage, side, signal) {
      const list = side === 'm' && stage.querySelector('[data-option-editor]');
      if (!list) return;
      let seq = 0;
      const STYLES = [
        ['button', 'Button'],
        ['dropdown', 'Dropdown'],
        ['swatch', 'Swatch'],
      ];
      const valueItem = (text) =>
        `<m-sortable-item value="value-${++seq}" accessibility-label="${esc(text)}"><m-text-field label="Value" label-accessibility-visibility="exclusive" value="${esc(text)}"></m-text-field><s-button slot="end" variant="tertiary" tone="critical" icon="delete" accessibilityLabel="Delete ${esc(text)}" data-delete-value></s-button></m-sortable-item>`;
      const select = (label, picked) =>
        `<m-select label="${label}" value="${picked}">${STYLES.map(([key, text]) => `<s-option value="${key}">${text}</s-option>`).join('')}</m-select>`;
      const summaryOf = (item) => item.querySelector(':scope > [data-summary]');
      const editorOf = (item) => item.querySelector(':scope > [data-editor]');
      const editor = (item) => {
        const name = item.querySelector('[data-name]').textContent;
        const values = [...item.querySelectorAll('[data-chips] s-chip')].map(
          (chip) => chip.textContent,
        );
        const page = item.dataset.page || 'button';
        return `<s-stack gap="base" data-editor><m-text-field label="Option name" value="${esc(name)}" max-length="255"></m-text-field><s-grid gridTemplateColumns="1fr 1fr" gap="base">${select('Product page style', page)}${select('Product card style', item.dataset.card || page)}</s-grid><s-stack gap="small-200"><m-sortable-list label="${esc(name || 'Option')} values" gap="small-200">${values.map(valueItem).join('')}</m-sortable-list><s-grid gridTemplateColumns="1.875rem 1fr 2.375rem"><s-box></s-box><m-text-field label="New value" label-accessibility-visibility="exclusive" placeholder="Add another value" data-new-value></m-text-field></s-grid></s-stack><s-stack direction="inline" justifyContent="space-between"><s-button tone="critical" data-delete>Delete</s-button><s-button variant="primary" data-done>Done</s-button></s-stack></s-stack>`;
      };
      const close = (item) => {
        const box = editorOf(item);
        if (!box) return;
        const name = box.querySelector('m-text-field').value.trim() || 'Untitled option';
        const [page, card] = box.querySelectorAll(':scope > s-grid > m-select');
        item.dataset.page = page.value;
        item.dataset.card = card.value;
        const values = [...box.querySelectorAll(':scope m-sortable-list m-text-field')]
          .map((field) => field.value.trim())
          .filter(Boolean);
        const summary = summaryOf(item);
        summary.querySelector('[data-name]').textContent = name;
        summary.querySelector('[data-chips]').innerHTML = values
          .map((value) => `<s-chip>${esc(value)}</s-chip>`)
          .join('');
        summary.removeAttribute('display');
        box.remove();
        item.setAttribute('accessibility-label', name);
        item.setAttribute('clickable', '');
      };
      const open = (item) => {
        for (const other of list.items) if (other !== item) close(other);
        if (editorOf(item)) return;
        item.removeAttribute('clickable');
        summaryOf(item).setAttribute('display', 'none');
        summaryOf(item).insertAdjacentHTML('afterend', editor(item));
        requestAnimationFrame(() => editorOf(item)?.querySelector('m-text-field')?.focus?.());
      };
      // A clickable row fires activate wherever it is clicked, or on Enter.
      list.addEventListener(
        'activate',
        (event) => {
          if (event.target.parentElement === list) open(event.target);
        },
        { signal },
      );
      stage.addEventListener(
        'click',
        (event) => {
          const target = event.target.closest?.(
            '[data-done], [data-delete], [data-delete-value], [data-add-option]',
          );
          if (!target) return;
          const item = target.closest('m-sortable-item');
          if (target.matches('[data-delete-value]')) item.remove();
          else if (target.matches('[data-done]')) close(item);
          else if (target.matches('[data-delete]')) {
            // The list keeps a divider between rows: take one with the row.
            const before = item.previousElementSibling;
            const after = item.nextElementSibling;
            if (before?.localName === 's-divider') before.remove();
            else if (after?.localName === 's-divider') after.remove();
            item.remove();
          } else {
            if (list.items.length) list.insertAdjacentHTML('beforeend', '<s-divider></s-divider>');
            list.insertAdjacentHTML(
              'beforeend',
              `<m-sortable-item value="option-${++seq}" accessibility-label="New option"><s-stack gap="small-200" data-summary><s-text type="strong" data-name></s-text><s-stack direction="inline" gap="small-200" data-chips></s-stack></s-stack></m-sortable-item>`,
            );
            open(list.lastElementChild);
          }
        },
        { signal },
      );
      // "Add another value" adds a row once its text is committed (Enter, or leaving the field).
      stage.addEventListener(
        'change',
        (event) => {
          const field = event.target.closest?.('[data-new-value]');
          const text = field?.value.trim();
          if (!text) return;
          field
            .closest('[data-editor]')
            .querySelector('m-sortable-list')
            .insertAdjacentHTML('beforeend', valueItem(text));
          field.value = '';
        },
        { signal },
      );
      // A value row is named by its text, for its handle and its delete button.
      stage.addEventListener(
        'input',
        (event) => {
          const field = event.target;
          const item = field.closest?.('m-sortable-item');
          if (field.localName !== 'm-text-field' || !item || item.parentElement === list) return;
          const text = field.value.trim() || 'Empty value';
          item.setAttribute('accessibility-label', text);
          item
            .querySelector('[data-delete-value]')
            ?.setAttribute('accessibilityLabel', `Delete ${text}`);
        },
        { signal },
      );
    },
  },
});

export const PRESETS = {
  card: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'A heading, an Edit action and content, no footer: both sides should look the same.',
      values: { footer: '0' },
    },
    {
      id: 'footer',
      label: 'Save and discard',
      about:
        'Molaris adds a footer: buttons at the end, under the content. s-section has no place for them.',
      values: { footer: '2' },
    },
    {
      id: 'subdued',
      label: 'Subdued',
      about:
        'Molaris adds a subdued background for less important content. s-section is always white.',
      values: { heading: 'Shipping tips', actions: false, footer: '0', background: 'subdued' },
    },
    {
      id: 'edge',
      label: 'Edge to edge',
      about:
        'Shared behavior: padding="none" is for content that pads itself, such as a list of rows or a table. Here an FAQ: each m-collapsible row has its own padding, so the rows, their hover and the dividers between them reach the edges. With no heading, accessibilityLabel names the card. A heading or footer keeps its padding on m-card.',
      values: {
        heading: '',
        actions: false,
        padding: 'none',
        footer: '0',
        a11yLabel: 'Frequently asked questions',
      },
    },
    {
      id: 'nested',
      label: 'Nested',
      about:
        'A section inside a section: s-section turns the inner one flat, m-card keeps it a full card.',
      values: { nested: true, footer: '0' },
    },
    {
      id: 'media',
      label: 'Media card',
      about:
        'The media slot at the start, edge to edge, as the old Polaris MediaCard, with a close button. When the card itself is narrower than 490px (Polaris’ sm breakpoint) the media goes on top. s-section has no media slot.',
      values: {
        heading: 'Get started with your store',
        actions: false,
        footer: '0',
        media: 'start',
        dismissible: true,
      },
    },
    {
      id: 'top',
      label: 'Media on top',
      about:
        'media-placement="top": edge to edge across the top at 16:9. Set --m-card-media-aspect-ratio for another ratio.',
      values: { heading: 'Get started with your store', actions: false, footer: '0', media: 'top' },
    },
    {
      id: 'callout',
      label: 'Callout card',
      about:
        'media-placement="end": an illustration inside the padding after the content, as the old Polaris CalloutCard.',
      values: {
        heading: 'Customize the style of your checkout',
        actions: false,
        footer: '0',
        media: 'end',
      },
    },
  ],
  banner: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'An info banner: both sides should match.',
      values: {},
    },
    {
      id: 'magic',
      label: 'AI suggestion',
      about:
        "Molaris adds the magic tone for AI work. Polaris doesn't know it and falls back to its default tone.",
      values: { tone: 'magic', actions: '1' },
    },
    {
      id: 'critical',
      label: 'Critical with a list',
      about: 'Shared behavior: heading, block content and actions lay out the same on both sides.',
      values: {
        tone: 'critical',
        heading: "2 products couldn't be grouped",
        message: 'They use the same option values:',
        list: true,
        actions: '2',
        dismissible: false,
      },
    },
    {
      id: 'success',
      label: 'Done',
      about: 'Shared behavior: a short, dismissible success message.',
      values: { tone: 'success', message: 'Group created', actions: '0' },
    },
    {
      id: 'popover',
      label: 'In a popover',
      about:
        'Molaris tightens a banner inside a popover to 12px padding, so it fits the small surface. s-banner keeps its 16px page padding. Open each popover to compare; only one stays open at a time.',
      values: {
        container: 'popover',
        tone: 'warning',
        message: '3 products have no color yet',
        actions: '1',
        dismissible: false,
      },
    },
  ],
  select: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'No Molaris additions: both sides should look and behave the same.',
      values: {},
    },
    {
      id: 'magic',
      label: 'Picked by AI',
      about:
        'Molaris marks a value AI picked with the magic tone and an indicator. Polaris shows it as any other value.',
      values: { value: 'blue', tone: 'magic', indicator: true },
    },
    {
      id: 'loading',
      label: 'AI is choosing',
      about: 'Molaris locks the select while AI works. Polaris has no loading state.',
      values: { tone: 'magic', loading: true, value: 'black' },
    },
    {
      id: 'suggested',
      label: 'AI suggestion',
      about:
        "AI picked Pink. The border turns dashed and accept and dismiss take the chevron's place: accept keeps Pink, dismiss goes back to the color from before. Polaris has no suggestion state.",
      values: { tone: 'magic', suggested: true, value: 'pink', face: true },
    },
    {
      id: 'error',
      label: 'Validation error',
      about: 'Shared behavior: both libraries show the error the same way.',
      values: { error: 'Pick a color', required: true },
    },
    {
      id: 'swatch',
      label: 'Swatch face',
      about:
        'Molaris adds a face slot: a swatch or thumbnail before the value, inside the same field. Polaris shows the text only.',
      values: { face: true, value: 'blue' },
    },
    {
      id: 'groups',
      label: 'Option groups',
      about: 'Shared behavior: grouped options render the same.',
      values: { groups: true },
    },
  ],
  'select-trigger': [
    {
      id: 'default',
      label: 'Polaris parity',
      about:
        'Same label, value, details and chevron as s-select. Open each one: Polaris shows the native list, Molaris opens a popover you build.',
      values: { value: 'blue' },
    },
    {
      id: 'magic',
      label: 'Picked by AI',
      about:
        'Molaris marks a value AI picked with the magic tone and an indicator, as on m-select. Polaris shows it as any other value.',
      values: { value: 'blue', tone: 'magic', indicator: true },
    },
    {
      id: 'loading',
      label: 'AI is choosing',
      about:
        'Molaris locks the trigger while AI works, as on m-select. Polaris has no loading state.',
      values: { tone: 'magic', loading: true, value: 'black' },
    },
    {
      id: 'suggested',
      label: 'AI suggestion',
      about:
        "AI picked Pink. The border turns dashed and accept and dismiss take the chevron's place: accept keeps Pink, dismiss goes back to the color from before. Polaris has no suggestion state.",
      values: { tone: 'magic', suggested: true, value: 'pink', face: true },
    },
    {
      id: 'error',
      label: 'Validation error',
      about: 'Shared look: details and error render as on s-select.',
      values: { error: 'Pick a color' },
    },
    {
      id: 'swatch',
      label: 'Swatch face',
      about:
        'Molaris adds a face slot: a swatch or thumbnail before the value, inside the same field.',
      values: { face: true, value: 'blue' },
    },
    {
      id: 'brand-color',
      label: 'Brand color modal',
      about:
        'A select whose choices need room: swatches, an AI suggestion and a live preview repainted by Molaris.registerTone(). "Use color" commits to the trigger; Cancel goes back. Polaris can only show the native list.',
      values: { surface: 'modal', label: 'Brand color' },
    },
  ],
  'text-field': fieldPresets('This value is already used', 'Added by Magic fill'),
  'text-area': [
    ...fieldPresets('Add a description'),
    {
      id: 'scroll',
      label: 'Overflow',
      about:
        'Shared behavior: a long value under a capped wrapper makes both textareas scroll so the Polaris scrollbars can be compared.',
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
  'color-field': [
    ...fieldPresets('Enter a hex color', 'Picked by AI'),
    {
      id: 'alpha',
      label: 'With transparency',
      about:
        'Shared behavior: alpha adds a transparency slider to the picker and keeps 8-digit hex values. Molaris shows the checkerboard under a see-through swatch.',
      values: { alpha: true, value: '#8051FFB3' },
    },
    {
      id: 'eyedropper',
      label: 'With eyedropper',
      about:
        'Molaris only: eyedropper adds a button that picks a color from anywhere on the screen. It needs the EyeDropper API (Chrome and Edge on desktop) and stays hidden elsewhere. Polaris color fields have no eyedropper.',
      values: { eyedropper: true },
    },
  ],
  'date-field': [
    ...fieldPresets('Enter a date', 'Scheduled by AI'),
    {
      id: 'weekdays',
      label: 'Weekdays only',
      about: 'Shared behavior: allowed days limit what the calendar lets you pick, on both sides.',
      values: { allowDays: 'mon,tue,wed,thu,fri' },
    },
  ],
  text: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'No line clamp: both sides wrap the whole title the same way.',
      values: { lineClamp: '' },
    },
    {
      id: 'clamp-1',
      label: 'One-line title',
      about:
        'Molaris adds line-clamp, as s-heading and s-paragraph have: a long product name stays on one line with an ellipsis, as in a table cell.',
      values: { lineClamp: '1' },
    },
    {
      id: 'clamp-2',
      label: 'Two-line summary',
      about:
        'Molaris cuts the text after two lines. s-text has no line clamp, so Polaris shows the whole text.',
      values: { lineClamp: '2', color: 'subdued' },
    },
    {
      id: 'tone',
      label: 'Critical, clamped',
      about: 'Shared tone and size, plus the Molaris clamp: a long warning stays inside its row.',
      values: {
        tone: 'critical',
        fontWeight: 'semibold',
        lineClamp: '1',
        text: 'Out of stock at Hanoi warehouse, Saigon warehouse and the Da Nang pop-up',
      },
    },
  ],
  link: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'No line clamp: both links wrap the whole text the same way.',
      values: { lineClamp: '' },
    },
    {
      id: 'clamp-1',
      label: 'Product name in a table',
      about:
        'Molaris adds line-clamp: the link keeps to one line with an ellipsis, and the whole name is still the click target.',
      values: { lineClamp: '1' },
    },
    {
      id: 'clamp-2',
      label: 'Two lines',
      about: 'Molaris cuts the link after two lines. s-link has no line clamp.',
      values: { lineClamp: '2' },
    },
    {
      id: 'button',
      label: 'Button link',
      about:
        'Shared behavior: without href the link renders a button, for actions like opening a modal.',
      values: { href: '', lineClamp: '1', text: 'View all 24 variants of the linen overshirt' },
    },
  ],
  checkbox: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'No Molaris additions: both sides should look and behave the same.',
      values: {},
    },
    {
      id: 'magic',
      label: 'Picked by AI',
      about:
        'Molaris fills the checked box with the magic tone, so merchants see which settings AI turned on. Polaris has no way to mark them.',
      values: { tone: 'magic', label: 'Sync with AI suggestions' },
    },
    {
      id: 'loading',
      label: 'AI is deciding',
      about:
        'Molaris locks the checkbox while AI works: the box becomes a spinner and the label goes secondary. Polaris checkboxes have no loading state.',
      values: { tone: 'magic', loading: true, label: 'Sync with AI suggestions' },
    },
    {
      id: 'error',
      label: 'Validation error',
      about: 'Shared behavior: both libraries show the error the same way.',
      values: {
        checked: false,
        required: true,
        error: 'Accept the terms to continue',
        label: 'I accept the terms',
      },
    },
    {
      id: 'indeterminate',
      label: 'Some selected',
      about:
        'Shared behavior: the indeterminate state shows a dash, as for a partly selected list.',
      values: { indeterminate: true, label: 'Select all products' },
    },
  ],
  badge: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'An info badge: both sides should match.',
      values: {},
    },
    {
      id: 'magic',
      label: 'AI suggested',
      about: 'Molaris adds the magic tone. Polaris falls back to its default tone.',
      values: { tone: 'magic', text: 'Suggested' },
    },
    {
      id: 'loading',
      label: 'Syncing',
      about: 'Molaris adds a locked loading state with a sheen. Polaris badges are static.',
      values: { tone: 'auto', loading: true, text: 'Syncing' },
    },
    {
      id: 'status',
      label: 'Strong status',
      about:
        'Molaris adds color="strong": the tone\'s accent fill. In admin-next Polaris keeps one fill per tone.',
      values: { tone: 'success', color: 'strong', text: 'Active' },
    },
  ],
  progress: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'A plain bar: both sides should match.',
      values: {},
    },
    {
      id: 'magic',
      label: 'Magic fill running',
      about:
        'Molaris adds the magic tone, a visible label and the value. Polaris shows the bar only.',
      values: { tone: 'magic', label: 'Assigning combinations', showValue: true },
    },
    {
      id: 'indeterminate',
      label: 'Preparing',
      about: 'Without a value both libraries show an indeterminate bar; Molaris can label it.',
      values: { value: '', tone: 'magic', label: 'Preparing products', showValue: false },
    },
    {
      id: 'small',
      label: 'Compact',
      about: 'Molaris adds sizes, for a bar inside a table row or a card header.',
      values: { size: 'small', label: '', showValue: false },
    },
  ],
  'clickable-chip': [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'A removable chip: both sides should match.',
      values: {},
    },
    {
      id: 'loading',
      label: 'Applying',
      about: 'Molaris locks the chip while a filter applies. Polaris chips have no loading state.',
      values: { tone: 'info', loading: true },
    },
    {
      id: 'filter',
      label: 'Filter value',
      about: 'Molaris adds tones: the admin shows applied filter values in info.',
      values: { tone: 'info', text: 'VIP' },
    },
    {
      id: 'hover',
      label: 'Remove on hover',
      about:
        'Molaris reveals the remove button on hover, growing the chip so the label never clips.',
      values: { tone: 'info', removeOnHover: true },
    },
  ],
  'clickable-chip-group': [
    {
      id: 'default',
      label: 'Tag is | VIP',
      about:
        'Polaris has no joined chips, so its side uses two separate chips. Molaris joins them into one token, as the admin does.',
      values: {},
    },
    {
      id: 'loading',
      label: 'Applying',
      about: 'The value chip stays locked while the filter applies.',
      values: { loading: true },
    },
    {
      id: 'hover',
      label: 'Remove on hover',
      about: 'The value chip reveals its remove button on hover.',
      values: { removeOnHover: true },
    },
    {
      id: 'spaced',
      label: 'Separate chips',
      about: 'With a gap the group reads as separate chips, like the Polaris side.',
      values: { gap: 'base' },
    },
  ],
  popover: [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'A menu from a button inside a clipping box: both popovers should escape it.',
      values: {},
    },
    {
      id: 'chip',
      label: 'From a chip',
      about:
        'Molaris chips open popovers and stay pressed while they are open. Polaris uses a button here.',
      values: { trigger: 'chip' },
    },
    {
      id: 'anchor',
      label: 'Anchor width',
      about:
        "Molaris can match the activator's width and center under it. Polaris sizes to its content.",
      values: { inlineSize: 'anchor', placement: 'bottom' },
    },
    {
      id: 'above',
      label: 'Above',
      about: 'Molaris takes a placement; Polaris picks one itself.',
      values: { placement: 'top-start' },
    },
    {
      id: 'capped',
      label: 'Capped height',
      about: 'Shared behavior: a max block size makes both popovers scroll their content.',
      values: { maxBlockSize: '80px' },
    },
    {
      id: 'hover',
      label: 'Open on hover',
      about:
        'Molaris opens on hover or keyboard focus after a short delay, stays open while the pointer crosses into it, and closes once both are left. Clicks change nothing. Polaris opens on click only.',
      values: { hover: true },
    },
    {
      id: 'hover-card',
      label: 'Hover card',
      about:
        'A product thumbnail that previews the product on hover, as index tables do. Polaris has no hover popover, so its side opens on click.',
      values: { trigger: 'custom', hover: true },
    },
  ],
  'search-field': [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'A plain search field: both sides should match.',
      values: {},
    },
    {
      id: 'filters',
      label: 'Admin index filters',
      about:
        'Molaris turns the field into the admin\'s search and filter: tokens such as "Tag is | Summer", a pending key and a suggestion list. Polaris can\'t hold chips in a field.',
      values: { filters: true },
    },
    {
      id: 'hover',
      label: 'Filters, remove on hover',
      about: 'The same filters, with remove buttons that appear on hover.',
      values: { filters: true, removeOnHover: true },
    },
    {
      id: 'many',
      label: 'Many filters',
      about:
        'As in the admin, filters and the query stay on one line that scrolls sideways, faded where it is clipped. Focus the field to see the clear button, which drops the query and every filter.',
      values: { filters: true, manyFilters: true },
    },
    {
      id: 'wrap',
      label: 'Many filters, wrapped',
      about:
        'filterOverflow="wrap": the filters wrap onto more lines and the field grows instead of scrolling.',
      values: { filters: true, manyFilters: true, filterOverflow: 'wrap' },
    },
    {
      id: 'disabled',
      label: 'Disabled with filters',
      about:
        'Both fields lock the same way; on the Molaris side the filter chips lock with the field, as fieldset controls do.',
      values: { disabled: true, filters: true },
    },
  ],
  'tone-context': toneContextPresets,
  'choice-list': [
    {
      id: 'default',
      label: 'Polaris parity',
      about: 'Radio buttons: Molaris mirrors s-choice-list exactly.',
      values: {},
    },
    {
      id: 'error',
      label: 'Validation error',
      about:
        'Shared behavior: a multiple list with no pick shows its error in place of the details, on both sides.',
      values: {
        multiple: true,
        picked: 'None',
        error: 'Pick at least one tag',
        details: 'Used to group products',
      },
    },
    {
      id: 'filter',
      label: 'Filter menu',
      about:
        "Molaris adds the admin's filter list: a check for the picked value and an active row.",
      values: { variant: 'list' },
    },
    {
      id: 'keyboard',
      label: 'Keyboard',
      about:
        'Click a row or Tab to the list, then ↑ ↓ move the active row, Home and End jump, Enter or Space picks. The Enter hint marks the row Enter picks; a search field drives the same keys while focus stays in it.',
      values: { variant: 'list', enterHint: 'Enter' },
    },
    {
      id: 'check-end',
      label: 'Check at the end',
      about:
        "Molaris adds check-placement: on a single list, the check after the text, its column kept so rows don't shift.",
      values: { variant: 'list', checkPlacement: 'end' },
    },
    {
      id: 'no-check',
      label: 'No check',
      about:
        'check-placement="none": the picked row keeps only its fill, as the presets of the admin\'s date picker.',
      values: { variant: 'list', checkPlacement: 'none' },
    },
    {
      id: 'multi',
      label: 'Multi-select filter',
      about: 'The filter list with a checkbox per row, as the admin shows for vendors.',
      values: { variant: 'list', multiple: true, picked: 'Apparel, SS24' },
    },
  ],
};

Object.assign(PRESETS, {
  choice: [
    {
      id: 'default',
      label: 'Two blocks, one group',
      about:
        'Each m-choice sits in its own box and they still form one group by name. Polaris needs them inside s-choice-list.',
      values: {},
    },
    {
      id: 'magic',
      label: 'Picked by AI',
      about: 'The magic tone on the choice AI picked, with text under it while it is checked.',
      values: { tone: 'magic', selectedContent: 'Suggested from your theme' },
    },
  ],
  collapsible: [
    {
      id: 'default',
      label: 'FAQ',
      about:
        'One answer open at a time. The Polaris side shows the closest build by hand: rows without an expanded state.',
      values: {},
    },
    {
      id: 'single',
      label: 'One section',
      about: 'A single collapsible, closed.',
      values: { count: '1', open: false },
    },
    {
      id: 'end',
      label: 'Status rows',
      about:
        'Settings rows with an icon in the heading and a badge or a summary in the end slot. The summary stays beside the heading while it fits and wraps under it, lined up with the heading text, when it does not. The link opens on its own; a click anywhere else on the row toggles.',
      values: { content: 'App status' },
    },
  ],
  tabs: [
    {
      id: 'default',
      label: 'Pill',
      about:
        'Views above a table, as on admin index pages. The tabs only switch: listen to change and show the view. Polaris has no tabs; its side shows the closest, a segmented button group, which picks a value instead.',
      values: {},
    },
    {
      id: 'outline',
      label: 'Outline',
      about:
        'Every tab has a border, as a chip, and the selected one is filled dark. Badges get a white backing so they still read.',
      values: { variant: 'outline', badges: true },
    },
    {
      id: 'segmented',
      label: 'Segmented',
      about:
        'The tabs sit in a rounded track and the selected one is raised in white, as a segmented control. Suits two to four short views.',
      values: { variant: 'segmented', count: '3' },
    },
    {
      id: 'underline',
      label: 'Underline',
      about:
        'A line under the row and a bar under the selected tab, which slides to the next one. Each tab has a panel, shown while it is selected; the hidden ones stay in the page.',
      values: { variant: 'underline', panels: true, content: 'Settings', count: '3' },
    },
    {
      id: 'badge-tones',
      label: 'Badge tones',
      about:
        'Badges keep their tone on the selected tab. On a filled one (pill, outline) every badge gets a white backing; it only shows on the see-through tones, auto and neutral. Pick another tone under Badge tone.',
      values: { variant: 'outline', badges: true, badgeTone: 'success' },
    },
    {
      id: 'card',
      label: 'In a card',
      about:
        'Inside m-card padding="none": the row lines up with the card, the hairline runs edge to edge and the panels take the card padding.',
      values: { variant: 'underline', panels: true, card: true, content: 'Settings', count: '3' },
    },
    {
      id: 'overflow',
      label: 'Overflow',
      about:
        'Six views in 320px: the ones that do not fit go into More, and picking one brings it into the row. The selected tab always stays out of the menu.',
      values: { count: '6', narrow: true },
    },
    {
      id: 'badges',
      label: 'With badges',
      about:
        'A count goes in the end slot as an s-badge and is read with the tab name. On a filled selected tab the badge gets a white backing, so it still reads. The last tab is disabled, so the arrow keys skip it.',
      values: { badges: true, disabled: true },
    },
  ],
  'sortable-list': [
    {
      id: 'default',
      label: 'Columns',
      about:
        'Drag a handle, or focus it and press the arrow keys. Product is locked, so it stays first. Polaris has no sortable list.',
      values: {},
    },
    {
      id: 'plain',
      label: 'Plain rows',
      about: 'No end buttons and nothing locked.',
      values: { lock: false, buttons: false },
    },
    {
      id: 'options',
      label: 'Option editor',
      about:
        'Options in a card with a divider between them. Click anywhere on a row to edit it: the whole row takes the hover fill. Its values are a sortable list of their own; Done writes the editor back. padding, handle-placement and clickable make the rows blocks; gap="none" lets the hover fill meet the dividers.',
      values: {
        content: 'options',
        label: 'Options',
        padding: 'base',
        handlePlacement: 'top',
        gap: 'none',
      },
    },
  ],
});

// ---- 1.0.6 ------------------------------------------------------------------------------------------------
// New pages: m-button-select, m-range-field (Range slider), m-time-field (Time), and m-field and the toolbar,
// which are held back below. `at` in their markup keeps attribute names as written (kebab-case) for m-*.
Object.assign(COMPONENTS, {
  'button-select': {
    label: 'Button select',
    tagFor: (side) =>
      side === 'm' ? '<m-button-select>' : '<s-select> (Polaris has no segmented buttons)',
    controls: [
      {
        key: 'set',
        label: 'Options',
        type: 'select',
        options: ['alignment', 'icons', 'sizes'],
        value: 'alignment',
        note: 'sizes: four longer names, so a narrow column turns them into a select',
      },
      { key: 'label', label: 'Label', type: 'text', value: 'Alignment' },
      {
        key: 'labelVisibility',
        label: 'Label visibility',
        type: 'select',
        options: ['visible', 'exclusive'],
        value: 'visible',
      },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      {
        key: 'layout',
        label: 'Layout',
        type: 'select',
        options: ['auto', 'buttons', 'select'],
        value: 'auto',
        mOnly: true,
        note: 'auto: buttons while the options fit, a select when they don\u2019t',
      },
      {
        key: 'inlineSize',
        label: 'Inline size',
        type: 'select',
        options: ['auto', 'fill'],
        value: 'fill',
        mOnly: true,
      },
      {
        key: 'resize',
        label: 'Resize loop',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'the preview box grows and shrinks on a loop, so auto switches between buttons and a select; hover to pause',
      },
    ],
    markup(side, vals) {
      const at = (n, val) =>
        val === true ? ' ' + n : val || val === 0 ? ` ${n}="${esc(val)}"` : '';
      const sets = {
        alignment: [
          ['left', 'Left'],
          ['center', 'Center'],
          ['right', 'Right'],
        ],
        icons: [
          ['left', 'Align left', 'text-align-left'],
          ['center', 'Align center', 'text-align-center'],
          ['right', 'Align right', 'text-align-right'],
        ],
        sizes: [
          ['small', 'Small'],
          ['medium', 'Medium'],
          ['large', 'Large'],
          ['x-large', 'Extra large'],
        ],
      };
      const options = sets[vals.set] ?? sets.alignment;
      const value = vals.set === 'sizes' ? 'medium' : 'center';
      const name =
        (vals.label || 'option')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'option';
      const items = options
        .map(
          ([val, text, icon]) =>
            `\n  <s-option value="${val}"${icon && side === 'm' ? ` icon="${icon}"` : ''}>${esc(text)}</s-option>`,
        )
        .join('');
      const common =
        at('details', vals.details) + at('error', vals.error) + at('disabled', vals.disabled);
      if (side === 's')
        return `<s-select${attr('label', vals.label)}${attr('label-accessibility-visibility', vals.labelVisibility === 'visible' ? '' : vals.labelVisibility)} name="${name}" value="${value}"${attr('details', vals.details)}${attr('error', vals.error)}${attr('disabled', vals.disabled)}>${items}\n</s-select>`;
      const el = `<m-button-select${at('label', vals.label)}${at('label-accessibility-visibility', vals.labelVisibility === 'visible' ? '' : vals.labelVisibility)} name="${name}" value="${value}"${common}${at('layout', vals.layout === 'auto' ? '' : vals.layout)}${at('inline-size', vals.inlineSize === 'auto' ? '' : vals.inlineSize)}>${items}\n</m-button-select>`;
      if (!vals.resize) return el;
      // The same loop as the docs demo: the box grows and shrinks, and the element switches by itself.
      const css = [
        '  .adapt-demo { box-sizing: border-box; inline-size: 100%; padding: 8px; border: 1px dashed #b5b5b5; border-radius: 12px; animation: adapt-demo 9s ease-in-out infinite; }',
        '  .adapt-demo:hover, .adapt-demo:focus-within { animation-play-state: paused; }',
        '  @keyframes adapt-demo { 0%, 22% { inline-size: 100%; } 42%, 64% { inline-size: 16rem; } 84%, 100% { inline-size: 100%; } }',
        '  @media (prefers-reduced-motion: reduce) { .adapt-demo { animation: none; resize: horizontal; overflow: hidden; } }',
      ].join('\n');
      return `<style>\n${css}\n</style>\n<div class="adapt-demo">\n  ${el.split('\n').join('\n  ')}\n</div>`;
    },
  },
  'range-field': {
    label: 'Range slider',
    tagFor: (side) =>
      side === 'm' ? '<m-range-field>' : '<s-number-field> (Polaris has no slider)',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Corner radius' },
      { key: 'dual', label: 'Two thumbs (a range)', type: 'bool', value: false, mOnly: true },
      { key: 'value', label: 'Value', type: 'text', value: '12', when: (vals) => !vals.dual },
      {
        key: 'range',
        label: 'Values',
        type: 'text',
        value: '10,30',
        when: (vals) => vals.dual,
        note: 'from,to',
      },
      { key: 'min', label: 'Min', type: 'text', value: '0' },
      { key: 'max', label: 'Max', type: 'text', value: '40' },
      { key: 'step', label: 'Step', type: 'text', value: '1' },
      { key: 'prefix', label: 'Prefix', type: 'text', value: '' },
      { key: 'suffix', label: 'Suffix', type: 'text', value: 'px' },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      {
        key: 'numberInput',
        label: 'Number input',
        type: 'select',
        options: ['visible', 'hidden'],
        value: 'visible',
        mOnly: true,
      },
      {
        key: 'output',
        label: 'Value over the thumb',
        type: 'bool',
        value: false,
        mOnly: true,
        note: 'shows while the thumb is held',
      },
      {
        key: 'marks',
        label: 'Marks',
        type: 'select',
        options: ['', 'steps', '0,10,20,30,40'],
        value: '',
        mOnly: true,
        note: 'steps: a mark at every step',
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: ['auto', 'magic'],
        value: 'auto',
        mOnly: true,
        note: 'magic: a value AI set',
      },
    ],
    markup(side, vals) {
      const at = (n, val) =>
        val === true ? ' ' + n : val || val === 0 ? ` ${n}="${esc(val)}"` : '';
      const name =
        (vals.label || 'range')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'range';
      if (side === 's') {
        const value = vals.dual ? String(vals.range).split(',')[0] : vals.value;
        return `<s-number-field${attr('label', vals.label)} name="${name}"${attr('value', value)}${attr('min', vals.min)}${attr('max', vals.max)}${attr('step', vals.step)}${attr('prefix', vals.prefix)}${attr('suffix', vals.suffix)}${attr('details', vals.details)}${attr('error', vals.error)}${attr('disabled', vals.disabled)}></s-number-field>`;
      }
      return (
        `<m-range-field${at('label', vals.label)} name="${name}"${at('dual', vals.dual)}${at('value', vals.dual ? vals.range : vals.value)}` +
        `${at('min', vals.min === '0' ? '' : vals.min)}${at('max', vals.max === '100' ? '' : vals.max)}${at('step', vals.step === '1' ? '' : vals.step)}` +
        `${at('prefix', vals.prefix)}${at('suffix', vals.suffix)}${at('details', vals.details)}${at('error', vals.error)}${at('disabled', vals.disabled)}` +
        `${at('number-input', vals.numberInput === 'hidden' ? 'hidden' : '')}${at('output', vals.output)}${at('marks', vals.marks)}${at('tone', vals.tone === 'auto' ? '' : vals.tone)}></m-range-field>`
      );
    },
  },
  'time-field': {
    label: 'Time',
    tagFor: (side) =>
      side === 'm' ? '<m-time-field>' : '<s-text-field> (Polaris has no time field)',
    controls: [
      { key: 'label', label: 'Label', type: 'text', value: 'Opens at' },
      { key: 'value', label: 'Value', type: 'text', value: '09:00', note: 'HH:mm' },
      { key: 'placeholder', label: 'Placeholder', type: 'text', value: '' },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      { key: 'min', label: 'Earliest', type: 'text', value: '', mOnly: true, note: 'HH:mm' },
      { key: 'max', label: 'Latest', type: 'text', value: '', mOnly: true, note: 'HH:mm' },
      {
        key: 'step',
        label: 'Step (minutes)',
        type: 'select',
        options: ['15', '30', '60'],
        value: '30',
        mOnly: true,
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: ['auto', 'magic'],
        value: 'auto',
        mOnly: true,
      },
      {
        key: 'indicator',
        label: 'Indicator',
        type: 'bool',
        value: false,
        mOnly: true,
        when: (vals) => vals.tone !== 'auto',
      },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
      { key: 'suggested', label: 'Suggested', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, vals) {
      const at = (n, val) =>
        val === true ? ' ' + n : val || val === 0 ? ` ${n}="${esc(val)}"` : '';
      const name =
        (vals.label || 'time')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'time';
      if (side === 's')
        return `<s-text-field${attr('label', vals.label)} name="${name}"${attr('value', vals.value)}${attr('placeholder', vals.placeholder || 'HH:mm')} icon="clock"${attr('details', vals.details)}${attr('error', vals.error)}${attr('disabled', vals.disabled)}></s-text-field>`;
      return (
        `<m-time-field${at('label', vals.label)} name="${name}"${at('value', vals.loading ? '' : vals.value)}${at('placeholder', vals.placeholder)}${at('details', vals.details)}${at('error', vals.error)}${at('disabled', vals.disabled)}` +
        `${at('min', vals.min)}${at('max', vals.max)}${at('step', vals.step === '30' ? '' : vals.step)}${at('tone', vals.tone === 'auto' ? '' : vals.tone)}${at('indicator', vals.indicator)}${at('loading', vals.loading)}${at('suggested', vals.suggested)}></m-time-field>`
      );
    },
  },
  field: {
    label: 'Field',
    tagFor: (side) =>
      side === 'm' ? '<m-field>' : '<s-text-field> (Polaris has no field box for other controls)',
    controls: [
      {
        key: 'content',
        label: 'Content',
        type: 'select',
        options: ['border', 'text-style', 'code', 'editor'],
        value: 'border',
        note: 'border: color, width and style in one field. text-style: color, B I U S and letter case. code: buttons in the end slot. editor: a toolbar over an editor',
      },
      { key: 'label', label: 'Label', type: 'text', value: 'Border' },
      { key: 'details', label: 'Details', type: 'text', value: '' },
      { key: 'error', label: 'Error', type: 'text', value: '' },
      { key: 'disabled', label: 'Disabled', type: 'bool', value: false },
      {
        key: 'labelPlacement',
        label: 'Label placement',
        type: 'select',
        options: ['auto', 'outside'],
        value: 'auto',
        mOnly: true,
        note: 'auto: inside the box on touch screens, above it otherwise',
      },
      {
        key: 'tone',
        label: 'Tone',
        type: 'select',
        options: ['auto', 'magic'],
        value: 'auto',
        mOnly: true,
      },
      {
        key: 'indicator',
        label: 'Indicator',
        type: 'bool',
        value: false,
        mOnly: true,
        when: (vals) => vals.tone !== 'auto',
      },
      { key: 'loading', label: 'Loading', type: 'bool', value: false, mOnly: true },
    ],
    markup(side, vals) {
      const at = (n, val) =>
        val === true ? ' ' + n : val || val === 0 ? ` ${n}="${esc(val)}"` : '';
      if (side === 's') {
        const text =
          {
            border: '1px solid #303030',
            'text-style': 'Linen camp shirt',
            code: 'SPRING-24',
            editor: 'Ships in a recycled mailer.',
          }[vals.content] ?? '';
        const tag = vals.content === 'editor' ? 's-text-area' : 's-text-field';
        return `<${tag}${attr('label', vals.label)}${attr('value', text)}${attr('details', vals.details)}${attr('error', vals.error)}${attr('disabled', vals.disabled)}></${tag}>`;
      }
      const field = (extra, inner) =>
        `<m-field${at('label', vals.label)}${extra}${at('details', vals.details)}${at('error', vals.error)}${at('disabled', vals.disabled)}${at('label-placement', vals.labelPlacement === 'auto' ? '' : vals.labelPlacement)}${at('tone', vals.tone === 'auto' ? '' : vals.tone)}${at('indicator', vals.indicator)}${at('loading', vals.loading)}>\n${inner}\n</m-field>`;
      const presets = (label) =>
        `<m-popover data-pg-color placement="bottom-start">\n  <s-box padding="base">\n    <div class="pg-presets" role="group" aria-label="${label}">` +
        ['#303030', '#616161', '#e51c00', '#e8a200', '#29845a', '#005bd3', '#8051ff']
          .map(
            (c) =>
              `\n      <button type="button" class="pg-preset" style="background: ${c}" data-color="${c}" aria-label="${c}"></button>`,
          )
          .join('') +
        `\n    </div>\n  </s-box>\n</m-popover>`;
      if (vals.content === 'text-style')
        return (
          field(
            ' name="heading-style" data-pg-text-style',
            `  <button slot="face" type="button" class="pg-swatch is-text" data-pg-swatch aria-label="Text color">A</button>\n  <span class="pg-sample"><input value="Linen camp shirt" aria-label="Sample text" /></span>\n  <m-toolbar slot="foot" accessibility-label="Text style">\n    <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle pressed data-style="bold"></m-toolbar-button>\n    <m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle data-style="italic"></m-toolbar-button>\n    <m-toolbar-button icon="text-underline" accessibility-label="Underline" toggle data-style="underline"></m-toolbar-button>\n    <m-toolbar-button accessibility-label="Strikethrough" toggle data-style="strike"><s>S</s></m-toolbar-button>\n  </m-toolbar>\n  <m-select-trigger slot="foot" label="Letter case" value="none" display-value="Aa" command-for="pg-case" popup="listbox"></m-select-trigger>`,
          ) +
          '\n' +
          presets('Text colors') +
          `\n<m-popover id="pg-case" placement="bottom-end">\n  <s-box padding="small-200">\n    <m-choice-list variant="list" name="letter-case" label="Letter case" label-accessibility-visibility="exclusive" data-pg-case>\n      <m-choice value="none" data-short="Aa" selected>As typed</m-choice>\n      <m-choice value="uppercase" data-short="AA">UPPERCASE</m-choice>\n      <m-choice value="lowercase" data-short="aa">lowercase</m-choice>\n      <m-choice value="capitalize" data-short="Ab">Title Case</m-choice>\n    </m-choice-list>\n  </s-box>\n</m-popover>`
        );
      if (vals.content === 'code')
        return field(
          ' name="discount-code"',
          `  <input value="SPRING-24" />\n  <s-button slot="foot" variant="tertiary" icon="duplicate" accessibilityLabel="Copy code" data-pg-copy></s-button>\n  <s-button slot="foot" variant="tertiary" icon="refresh" accessibilityLabel="Generate a new code" data-pg-generate></s-button>`,
        );
      if (vals.content === 'editor')
        return field(
          ' name="notes" padding="none"',
          `  <m-toolbar slot="toolbar" accessibility-label="Formatting" data-pg-format>\n    <m-toolbar-group accessibility-label="Text style">\n      <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle data-command="bold"></m-toolbar-button>\n      <m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle data-command="italic"></m-toolbar-button>\n      <m-toolbar-button icon="text-underline" accessibility-label="Underline" toggle data-command="underline"></m-toolbar-button>\n    </m-toolbar-group>\n    <m-toolbar-group accessibility-label="Lists">\n      <m-toolbar-button icon="list-bulleted" accessibility-label="Bulleted list" toggle data-command="insertUnorderedList"></m-toolbar-button>\n      <m-toolbar-button icon="list-numbered" accessibility-label="Numbered list" toggle data-command="insertOrderedList"></m-toolbar-button>\n    </m-toolbar-group>\n  </m-toolbar>\n  <div contenteditable="true" style="min-block-size: 5rem; padding: 6px 12px">Ships in a recycled mailer.</div>`,
        );
      return (
        field(
          ' name="border" value="1px solid #303030" data-pg-border',
          `  <button slot="face" type="button" class="pg-swatch is-border" data-pg-swatch aria-label="Border color"></button>\n  <input value="1" inputmode="decimal" aria-label="Border width" data-pg-width />\n  <span slot="foot">px</span>\n  <m-select-trigger slot="foot" label="Style" value="solid" display-value="Solid" command-for="pg-line" popup="listbox"></m-select-trigger>`,
        ) +
        '\n' +
        presets('Border colors') +
        `\n<m-popover id="pg-line" placement="bottom-end">\n  <s-box padding="small-200">\n    <m-choice-list variant="list" name="border-style" label="Style" label-accessibility-visibility="exclusive" data-pg-line>\n      <m-choice value="solid" selected>Solid</m-choice>\n      <m-choice value="dashed">Dashed</m-choice>\n      <m-choice value="dotted">Dotted</m-choice>\n      <m-choice value="double">Double</m-choice>\n      <m-choice value="none">None</m-choice>\n    </m-choice-list>\n  </s-box>\n</m-popover>`
      );
    },
    wire(stage, side, signal) {
      if (side !== 'm') return;
      const field = stage.querySelector('m-field');
      if (!field) return;
      const on = (el, type, fn) => el?.addEventListener(type, fn, { signal });
      const swatch = stage.querySelector('[data-pg-swatch]');
      const colors = stage.querySelector('[data-pg-color]');
      let color = '#303030';
      let render = () => {};
      on(swatch, 'click', () => {
        colors.anchorElement = swatch;
        colors.open = !colors.open;
      });
      for (const b of stage.querySelectorAll('[data-color]'))
        on(b, 'click', () => {
          color = b.dataset.color;
          colors.open = false;
          render();
        });
      const pickFrom = (list, trigger, short, after) =>
        on(list, 'change', () => {
          const value = list.values?.[0];
          const choice = [...list.querySelectorAll('m-choice')].find(
            (c) => c.getAttribute('value') === value,
          );
          if (!choice) return;
          trigger.commit(value, short ? choice.dataset.short : choice.textContent.trim());
          list.closest('m-popover').open = false;
          after();
        });
      if (field.hasAttribute('data-pg-border')) {
        const width = stage.querySelector('[data-pg-width]');
        const line = field.querySelector('m-select-trigger');
        let w = 1;
        const userDetails = field.getAttribute('details');
        render = () => {
          const style = line.value || 'solid';
          const css = style === 'none' ? 'none' : `${w}px ${style} ${color}`;
          swatch.style.border =
            style === 'none' || !w
              ? '1px solid #e3e3e3'
              : `${Math.min(4, Math.max(style === 'double' ? 3 : 1, w))}px ${style} ${color}`;
          if (!userDetails) field.setAttribute('details', 'border: ' + css);
          field.setAttribute('value', css);
          width.disabled = style === 'none';
        };
        on(width, 'input', () => {
          const n = Number(width.value);
          if (width.value.trim() !== '' && Number.isFinite(n)) {
            w = Math.min(20, Math.max(0, n));
            render();
          }
        });
        on(width, 'keydown', (event) => {
          const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
          if (!step) return;
          event.preventDefault();
          w = Math.min(20, Math.max(0, w + step * (event.shiftKey ? 10 : 1)));
          width.value = String(w);
          render();
        });
        pickFrom(stage.querySelector('[data-pg-line]'), line, false, render);
        render();
      } else if (field.hasAttribute('data-pg-text-style')) {
        const input = field.querySelector('input');
        const buttons = [...field.querySelectorAll('m-toolbar-button[data-style]')];
        const letterCase = field.querySelector('m-select-trigger');
        const pressed = (k) => Boolean(buttons.find((b) => b.dataset.style === k)?.pressed);
        render = () => {
          const deco = [pressed('underline') && 'underline', pressed('strike') && 'line-through']
            .filter(Boolean)
            .join(' ');
          const rules = {
            color,
            'font-weight': pressed('bold') ? '700' : '',
            'font-style': pressed('italic') ? 'italic' : '',
            'text-decoration': deco,
            'text-transform':
              letterCase.value && letterCase.value !== 'none' ? letterCase.value : '',
          };
          input.removeAttribute('style');
          const css = [];
          for (const [k, val] of Object.entries(rules))
            if (val) {
              input.style.setProperty(k, val);
              css.push(k + ': ' + val);
            }
          swatch.style.setProperty('--pg-color', color);
          field.setAttribute('value', css.join('; '));
        };
        for (const b of buttons) on(b, 'click', render);
        pickFrom(stage.querySelector('[data-pg-case]'), letterCase, true, render);
        render();
      }
      for (const b of stage.querySelectorAll('[data-pg-copy]'))
        on(b, 'click', () =>
          navigator.clipboard?.writeText(field.querySelector('input').value).catch(() => {}),
        );
      for (const b of stage.querySelectorAll('[data-pg-generate]'))
        on(b, 'click', () => {
          const words = ['SPRING', 'SUMMER', 'WELCOME', 'THANKS', 'VIP'];
          field.querySelector('input').value =
            words[Math.floor(Math.random() * words.length)] +
            '-' +
            Math.floor(10 + Math.random() * 90);
        });
      const toolbar = stage.querySelector('[data-pg-format]');
      const editor = field.querySelector('[contenteditable]');
      if (toolbar && editor) {
        const buttons = [...toolbar.querySelectorAll('m-toolbar-button[data-command]')];
        const sync = () => {
          if (!editor.contains(document.getSelection()?.anchorNode ?? null)) return;
          for (const b of buttons) {
            let state = false;
            try {
              state = document.queryCommandState(b.dataset.command);
            } catch {}
            b.toggleAttribute('pressed', state);
          }
        };
        for (const b of buttons)
          on(b, 'click', () => {
            editor.focus();
            document.execCommand(b.dataset.command);
            sync();
          });
        on(document, 'selectionchange', sync);
      }
    },
  },
  toolbar: {
    label: 'Toolbar',
    tagFor: (side) =>
      side === 'm'
        ? '<m-toolbar>, <m-toolbar-group>, <m-toolbar-button>'
        : 'tertiary s-button in s-stack (Polaris has no toolbar)',
    controls: [
      {
        key: 'groups',
        label: 'Groups',
        type: 'select',
        options: ['format', 'format and insert'],
        value: 'format and insert',
      },
      { key: 'end', label: 'Undo and redo at the end', type: 'bool', value: true },
      { key: 'disabled', label: 'Disabled buttons', type: 'bool', value: false },
      {
        key: 'overflow',
        label: 'Overflow',
        type: 'select',
        options: ['menu', 'wrap'],
        value: 'menu',
        mOnly: true,
        note: 'menu: what doesn\u2019t fit moves into More (\u2026) one button at a time. Narrow the preview to see it',
      },
      {
        key: 'width',
        label: 'Width',
        type: 'select',
        options: ['full', '240px'],
        value: 'full',
        mOnly: true,
        note: '240px shows the More menu',
      },
    ],
    markup(side, vals) {
      const at = (n, val) =>
        val === true ? ' ' + n : val || val === 0 ? ` ${n}="${esc(val)}"` : '';
      const format = [
        ['text-bold', 'Bold', 'bold'],
        ['text-italic', 'Italic', 'italic'],
        ['text-underline', 'Underline', 'underline'],
        ['', 'Strikethrough', 'strikeThrough', '<s>S</s>'],
      ];
      const insert = [
        ['list-bulleted', 'Bulleted list', 'insertUnorderedList'],
        ['list-numbered', 'Numbered list', 'insertOrderedList'],
      ];
      const disabled = vals.disabled;
      if (side === 's') {
        const btn = ([icon, label, , text]) =>
          `\n    <s-button variant="tertiary"${icon ? ` icon="${icon}"` : ''} accessibilityLabel="${label}"${disabled ? ' disabled' : ''}>${text ? 'S' : ''}</s-button>`;
        const groups = [format, ...(vals.groups === 'format' ? [] : [insert])];
        return (
          `<s-stack direction="inline" gap="base">\n  ` +
          groups
            .map(
              (g) =>
                `<s-stack direction="inline" gap="small-500">${g.map(btn).join('')}\n  </s-stack>`,
            )
            .join('\n  ') +
          (vals.end
            ? `\n  <s-button variant="tertiary" icon="undo" accessibilityLabel="Undo"></s-button>`
            : '') +
          `\n</s-stack>\n<s-paragraph>Select some text, then format it.</s-paragraph>`
        );
      }
      const btn = ([icon, label, cmd, text]) =>
        `\n    <m-toolbar-button${at('icon', icon)} accessibility-label="${label}" toggle data-command="${cmd}"${at('disabled', disabled)}>${text ?? ''}</m-toolbar-button>`;
      const group = (name, list) =>
        `\n  <m-toolbar-group accessibility-label="${name}">${list.map(btn).join('')}\n  </m-toolbar-group>`;
      return (
        `<m-toolbar accessibility-label="Formatting"${at('overflow', vals.overflow === 'menu' ? '' : vals.overflow)} data-pg-toolbar${vals.width === 'full' ? '' : ` style="max-inline-size: ${vals.width}"`}>` +
        group('Text style', format) +
        (vals.groups === 'format' ? '' : group('Lists', insert)) +
        (vals.end
          ? `\n  <m-toolbar-button slot="end" icon="undo" accessibility-label="Undo" data-command="undo"></m-toolbar-button>\n  <m-toolbar-button slot="end" icon="redo" accessibility-label="Redo" data-command="redo"></m-toolbar-button>`
          : '') +
        `\n</m-toolbar>\n<div contenteditable="true" class="pg-editable" data-pg-editable>Select some text, then format it. The buttons follow the caret.</div>`
      );
    },
    wire(stage, side, signal) {
      const toolbar = side === 'm' && stage.querySelector('[data-pg-toolbar]');
      const editor = toolbar && stage.querySelector('[data-pg-editable]');
      if (!editor) return;
      const buttons = [...stage.querySelectorAll('m-toolbar-button[data-command]')];
      const sync = () => {
        if (!editor.contains(document.getSelection()?.anchorNode ?? null)) return;
        for (const b of buttons) {
          if (!b.hasAttribute('toggle')) continue;
          let state = false;
          try {
            state = document.queryCommandState(b.dataset.command);
          } catch {}
          b.toggleAttribute('pressed', state);
        }
      };
      for (const b of buttons)
        b.addEventListener(
          'click',
          () => {
            editor.focus();
            document.execCommand(b.dataset.command);
            sync();
          },
          { signal },
        );
      document.addEventListener('selectionchange', sync, { signal });
    },
  },
});

// Held back from 1.0.6: m-field and the toolbar (src/preview.ts). Delete this line to show their pages again.
for (const k of ['field', 'toolbar']) delete COMPONENTS[k];

// The face slot on every text-like field (Molaris only): a swatch or an icon after the icon or prefix.
for (const k of [
  'text-field',
  'text-area',
  'email-field',
  'url-field',
  'password-field',
  'search-field',
  'number-field',
  'money-field',
  'color-field',
  'date-field',
  'time-field',
]) {
  const def = COMPONENTS[k];
  if (!def) continue;
  const markup = def.markup.bind(def);
  COMPONENTS[k] = {
    ...def,
    controls: [
      ...def.controls,
      {
        key: 'face',
        label: 'Face',
        type: 'select',
        options: ['none', 'swatch', 'icon'],
        value: 'none',
        mOnly: true,
        note: 'slot face: a small visual after the icon or prefix, up to 20px tall',
      },
    ],
    markup(side, vals) {
      const out = markup(side, vals);
      if (side !== 'm' || !vals.face || vals.face === 'none') return out;
      const face =
        vals.face === 'icon'
          ? '<s-icon slot="face" type="product"></s-icon>'
          : '<span slot="face" style="inline-size:20px;block-size:20px;border-radius:6px;background:#2c6ecb"></span>';
      const close = `</m-${k}>`;
      const at = out.lastIndexOf(close);
      if (at < 0) return out;
      return (
        out.slice(0, at) + (out[at - 1] === '\n' ? `  ${face}\n` : `\n  ${face}\n`) + out.slice(at)
      );
    },
  };
}

// Examples of the 1.0.6 pages (in the order Polaris parity, magic, loading, AI suggestion, Validation error, extras).
Object.assign(PRESETS, {
  'button-select': [
    {
      id: 'default',
      label: 'Polaris parity',
      about:
        'The same label, options and value as s-select. Molaris shows them as segmented buttons while they fit.',
      values: {},
    },
    {
      id: 'icons',
      label: 'Icon buttons',
      about:
        'Options with an icon show as icon buttons, named by their text for screen readers and tooltips.',
      values: { set: 'icons', label: 'Text align' },
    },
    {
      id: 'adapts',
      label: 'Adapts to its space',
      about:
        'Four longer names in a box that grows and shrinks on a loop (hover to pause): the buttons turn into a select once they no longer fit and come back when there is room, so a settings column never overflows.',
      values: { set: 'sizes', label: 'Size', resize: !0 },
    },
    {
      id: 'error',
      label: 'Validation error',
      about: 'Shared behavior: the error shows under the field the same way.',
      values: { error: 'Pick an alignment' },
    },
  ],
  'range-field': [
    {
      id: 'default',
      label: 'Polaris parity',
      about:
        'A number with min, max, step and a suffix, as s-number-field. Molaris adds the slider beside a real text field.',
      values: {},
    },
    {
      id: 'magic',
      label: 'Set by AI',
      about: 'The magic tone: the fill and the thumb in the AI color, for a value AI set.',
      values: {
        tone: 'magic',
        label: 'Overlay opacity',
        value: '60',
        max: '100',
        step: '5',
        suffix: '%',
      },
    },
    {
      id: 'dual',
      label: 'Price range',
      about: 'Two thumbs pick a range; each has its own number input.',
      values: {
        dual: !0,
        label: 'Price',
        range: '20,80',
        max: '200',
        prefix: '$',
        suffix: '',
        output: !0,
      },
    },
    {
      id: 'marks',
      label: 'Marks, no number input',
      about: 'A mark at every step and the number input hidden, for a small whole-number setting.',
      values: {
        label: 'Columns',
        value: '3',
        min: '1',
        max: '6',
        suffix: '',
        marks: 'steps',
        numberInput: 'hidden',
      },
    },
    {
      id: 'error',
      label: 'Validation error',
      about: 'Shared behavior: the error shows under the field the same way.',
      values: { error: 'Too small a radius for this layout' },
    },
  ],
  'time-field': [
    {
      id: 'default',
      label: 'Polaris parity',
      about:
        'Polaris has no time field: the left side is a text field. Molaris opens a grid of times, like the date picker, and reads 930 or 9pm.',
      values: {},
    },
    {
      id: 'magic',
      label: 'Filled by AI',
      about: 'The magic tone with the indicator.',
      values: { tone: 'magic', indicator: !0, label: 'Closes at', value: '18:00' },
    },
    {
      id: 'loading',
      label: 'AI is choosing',
      about: 'Loading: the field waits for a time AI is picking.',
      values: { tone: 'magic', loading: !0, label: 'Pickup from' },
    },
    {
      id: 'suggested',
      label: 'AI suggestion',
      about: 'Accept and dismiss buttons for a time AI suggests.',
      values: { tone: 'magic', suggested: !0, label: 'Pickup until', value: '17:30' },
    },
    {
      id: 'error',
      label: 'Validation error',
      about: 'Shared behavior: the error shows under the field the same way.',
      values: {
        error: 'Pick a time',
        label: 'Order cutoff',
        value: '',
        min: '08:00',
        max: '20:00',
        step: '15',
      },
    },
  ],
  field: [
    {
      id: 'default',
      label: 'Border',
      about:
        'One field for a whole border: the swatch draws the border and opens the color, the input is the width, the end slot picks the line style.',
      values: {},
    },
    {
      id: 'text-style',
      label: 'Text style',
      about:
        'Color, bold, italic, underline, strikethrough and letter case in one field; the text in it takes the style.',
      values: { content: 'text-style', label: 'Heading style' },
    },
    {
      id: 'magic',
      label: 'Filled by AI',
      about: 'The magic tone with the indicator, as on every Molaris field.',
      values: { content: 'code', label: 'Discount code', tone: 'magic', indicator: !0 },
    },
    {
      id: 'loading',
      label: 'AI is writing',
      about: 'Loading on the field box.',
      values: { content: 'code', label: 'Discount code', tone: 'magic', loading: !0 },
    },
    {
      id: 'error',
      label: 'Validation error',
      about: 'The error and its icon under the box, as on s-text-field.',
      values: { content: 'code', label: 'Discount code', error: 'This code is already in use' },
    },
    {
      id: 'editor',
      label: 'Editor with a toolbar',
      about:
        'padding="none" and a toolbar slot over a contenteditable: the box, focus ring and error come from the field.',
      values: { content: 'editor', label: 'Notes' },
    },
  ],
  toolbar: [
    {
      id: 'default',
      label: 'Formatting',
      about:
        'Buttons that format the text under them; toggle buttons follow the caret. One tab stop, arrow keys between buttons.',
      values: {},
    },
    {
      id: 'narrow',
      label: 'More menu',
      about: 'A narrow toolbar: buttons move into More (\u2026) one at a time from the end.',
      values: { width: '240px' },
    },
    {
      id: 'wrap',
      label: 'Wraps',
      about: 'overflow="wrap" wraps the row instead of a More menu.',
      values: { overflow: 'wrap', width: '240px' },
    },
  ],
});

// A Face example (extras, last) on the text field and the color field.
for (const [k, face, about] of [
  [
    'text-field',
    'swatch',
    'Molaris adds slot face: a small visual after the icon or prefix. First in the box, it sits as far from the start edge as from the top and bottom.',
  ],
  ['color-field', 'icon', 'The face sits after the color swatch, 8px before the value.'],
])
  (PRESETS[k] ??= []).push({ id: 'face', label: 'Face', about, values: { face } });

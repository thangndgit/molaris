// Shared playground helpers (markup insertion, attr writers, inspector grouping).
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
// Polaris attributes are its property names (labelAccessibilityVisibility, readOnly, maxLength); a kebab-case
// name such as read-only is ignored by Polaris. Molaris accepts both, so the playground writes the Polaris form.
const camel = (name) =>
  /^(data|aria)-/.test(name) ? name : name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const attr = (name, v) =>
  v === true ? ` ${camel(name)}` : v || v === 0 ? ` ${camel(name)}="${esc(v)}"` : '';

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
const PROP_GROUPS = [
  ['content', 'Content'],
  ['state', 'State'],
  ['layout', 'Layout'],
  ['form', 'Form and accessibility'],
];
const STATE_KEYS = new Set([
  'tone',
  'color',
  'variant',
  'disabled',
  'error',
  'required',
  'readOnly',
  'loading',
  'hidden',
  'dismissible',
  'removable',
  'removeOnHover',
  'multiple',
  'showValue',
  'indicator',
  'indicatorLabel',
  'clipped',
]);
const LAYOUT_KEYS = new Set([
  'size',
  'rows',
  'gap',
  'by',
  'placement',
  'inlineSize',
  'minInlineSize',
  'maxInlineSize',
  'blockSize',
  'minBlockSize',
  'maxBlockSize',
  'labelVisibility',
  'overflow',
]);
const FORM_KEYS = new Set([
  'name',
  'autocomplete',
  'minLength',
  'maxLength',
  'min',
  'max',
  'step',
  'inputMode',
  'href',
  'a11yLabel',
  'enterHint',
]);
const propGroup = (key) =>
  STATE_KEYS.has(key)
    ? 'state'
    : LAYOUT_KEYS.has(key)
      ? 'layout'
      : FORM_KEYS.has(key)
        ? 'form'
        : 'content';
/** Caps the native textarea inside s-/m-text-area so overflow shows the Polaris scrollbar. */
const TEXT_AREA_SCROLL_MAX = '6.25rem';
// Icon types both libraries render: checked against s-icon's public icon list in polaris-2.js.
const ICON_TYPES = [
  '',
  'search',
  'product',
  'collection',
  'color',
  'magic',
  'calendar',
  'email',
  'globe',
  'person',
  'star',
  'wand',
];
const iconControl = (value = '') => ({
  key: 'icon',
  label: 'Icon',
  type: 'select',
  options: ICON_TYPES,
  value,
});
const FIELD_TONES = ['auto', 'magic', 'info', 'success', 'warning', 'critical'];

const COLORS = [
  ['black', 'Black'],
  ['white', 'White'],
  ['blue', 'Blue'],
  ['pink', 'Pink'],
  ['gray', 'Gray'],
];
// Control types: text, textarea, select (options), bool. mOnly: applies to the Molaris side only.

export {
  esc,
  camel,
  attr,
  fragment,
  settle,
  setMarkup,
  appendMarkup,
  POLARIS_LISTS,
  PROP_GROUPS,
  STATE_KEYS,
  LAYOUT_KEYS,
  FORM_KEYS,
  propGroup,
  TEXT_AREA_SCROLL_MAX,
  ICON_TYPES,
  iconControl,
  FIELD_TONES,
  COLORS,
};

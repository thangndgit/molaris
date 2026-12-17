import { COMPONENTS } from './components/definitions.js';

/** Values with every hidden control (when() false) back at its default: a setting you can't see changes nothing. */
export function effective(comp, values) {
  const out = { ...values };
  for (const c of comp.controls) if (c.when && !c.when(values)) out[c.key] = c.value;
  return out;
}

export const defaults = () =>
  Object.fromEntries(
    Object.entries(COMPONENTS).map(([k, c]) => [
      k,
      Object.fromEntries(c.controls.map((x) => [x.key, x.value])),
    ]),
  );

// ---- shell: catalogue -----------------------------------------------------------------------------------

// The same groups, in the same order, as the docs' Components pages.
export const GROUPS = [
  [
    'Text inputs',
    'text-field',
    [
      'text-field',
      'text-area',
      'url-field',
      'email-field',
      'money-field',
      'number-field',
      'password-field',
      'range-field',
      'tone-context',
    ],
  ],
  [
    'Choices and pickers',
    'select',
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
    'search-field',
    ['choice-list', 'choice', 'clickable-chip', 'clickable-chip-group', 'search-field'],
  ],
  ['Feedback and overlays', 'info', ['badge', 'banner', 'popover', 'progress']],
  [
    'Typography and layout',
    'text',
    ['text', 'link', 'card', 'tabs', 'sortable-list', 'collapsible'],
  ],
];
export const groupOf = (key) =>
  GROUPS.find(([, , keys]) => keys.includes(key)) ?? ['Other', 'layers', []];

/** One line per component: what it is, then what Molaris adds. */
export const ABOUT = {
  banner: 'Prominent messages about a task or the page. Molaris adds the magic tone for AI work.',
  badge: 'Short status labels. Molaris adds the magic tone and a locked loading state.',
  progress: 'Progress of a long task. Molaris adds a visible label, the value and sizes.',
  select: 'Pick one option from a list. Molaris adds tones, an indicator and loading.',
  'select-trigger':
    'Looks like a select, opens what you build: a popover, a modal or a picker. Molaris only.',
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
  choice:
    'A radio that works on its own: choices with the same name group wherever they sit. Molaris only.',
  'tone-context':
    'A layout-free wrapper that gives every Molaris field inside it the same tone. Molaris only.',
  text: 'Inline text with Polaris type, tone and size. Molaris adds line-clamp.',
  link: 'A link, or a button that controls an overlay. Molaris adds line-clamp.',
  card: 'A card with the look of s-section. Molaris adds a footer for buttons, a subdued background, a close button and a media slot (the old MediaCard and CalloutCard).',
  collapsible: 'A heading row that shows and hides what is under it. Molaris only.',
  tabs: 'A row of tabs that switches views or sections, in four looks (pill, outline, segmented, underline), with optional panels and a More menu. Molaris only.',
  'sortable-list': 'A list the user reorders by dragging or with the arrow keys. Molaris only.',
  'search-field':
    'Search input. Molaris adds the admin index filters: chips, a pending key and a suggestion list.',
  'choice-list':
    'Single or multiple choice. Molaris adds the admin filter list variant with keyboard support.',
  'clickable-chip': 'Compact, removable token. Molaris adds tones, remove on hover and loading.',
  'clickable-chip-group':
    'Joined chips that read as one token, such as "Tag is | VIP". Molaris only.',
  'button-select':
    "Pick one of a few options: segmented buttons while they fit, a select when they don't. Molaris only.",
  'range-field':
    "A slider with a number input beside it, in the look of the admin's sliders. Molaris only.",
  'time-field': 'A time input with a picker of times, in the look of the date field. Molaris only.',
  popover:
    'Floating content anchored to an activator. Molaris adds placement, inline size and opening on hover.',
};

#!/usr/bin/env node
/**
 * Builds custom-elements.json (CEM 2.1), jsx.d.ts, and docs/components/*.md
 * from the compiled ESM classes' static props / events / colorProps.
 *
 * Run after `vite build --config vite.esm.config.ts` (or full build:lib).
 */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ATTRS, OVERRIDES } from './docs/attributes.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// The docs site's attribute text (scripts/docs/attributes.js) is the one source: the manifest, jsx.d.ts and
// docs/components/*.md take each attribute's description, accepted values and default from it, in the same
// way the site's tables do (an element's own entry wins over the shared one). Values there are HTML.
const htmlToMd = (html) =>
  String(html)
    .replace(/<code>(.*?)<\/code>/g, '`$1`')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
function siteAttrDoc(tag, name) {
  const shared = ATTRS[name] || {};
  const own = OVERRIDES[`${tag}:${name}`] || {};
  const doc = { ...shared, ...own };
  return {
    description: doc.desc ? htmlToMd(doc.desc) : undefined,
    values: doc.values ? htmlToMd(doc.values) : undefined,
    default: doc.def,
  };
}

/** @type {{ tag: string, path: string, className: string, summary: string, slots?: { name: string, description: string }[], behavior?: string[] }[]} */
const ELEMENTS = [
  {
    tag: 'm-tone-context',
    path: 'components/tone-context/tone-context.js',
    className: 'MToneContext',
    summary: 'Layout-free tone provider for descendant Molaris fields.',
    slots: [{ name: '', description: 'Descendants that may inherit tone.' }],
  },
  {
    tag: 'm-banner',
    path: 'components/banner/banner.js',
    className: 'MBanner',
    summary: 'Status banner with optional dismiss and secondary actions.',
    slots: [
      { name: '', description: 'Message body.' },
      { name: 'secondary-actions', description: 'Action buttons.' },
    ],
  },
  {
    tag: 'm-select',
    path: 'components/select/select.js',
    className: 'MSelect',
    summary: 'Select field with tone, indicator badge, and loading.',
    slots: [{ name: '', description: 's-option / option children.' }],
  },
  {
    tag: 'm-select-trigger',
    path: 'components/select-trigger/select-trigger.js',
    className: 'MSelectTrigger',
    summary:
      'A field that looks like m-select but opens a surface you build (s-modal, m-popover) with commandfor. Molaris only.',
    slots: [
      {
        name: '',
        description: 'Optional s-option / option children that map a value to its text.',
      },
      {
        name: 'face',
        description: 'A custom face (swatch, thumbnail, chip) shown instead of the value text.',
      },
    ],
    behavior: [
      'Never opens a native list. Click, Enter, Space, ArrowDown or ArrowUp send `command` (default --toggle) to the `commandfor` element; without commandfor only the click event fires.',
      "aria-haspopup comes from `popup` (dialog, listbox, menu, grid, tree); aria-expanded follows `expanded`, which tracks the surface's show and hide events or m-popover hanging from the trigger.",
      'Setting value fires nothing; commit(value, displayValue?) sets it and fires input and change. Form-associated.',
    ],
  },
  {
    tag: 'm-text-field',
    path: 'components/text-field/text-field.js',
    className: 'MTextField',
    summary: 'Single-line text field.',
    slots: [{ name: 'accessory', description: 'Trailing accessory controls.' }],
  },
  {
    tag: 'm-text-area',
    path: 'components/text-area/text-area.js',
    className: 'MTextArea',
    summary: 'Multiline text field.',
    behavior: [
      'Scrollbar matches Polaris (`s-text-area`): thin rounded thumb with token colors and hover states on the textarea (base size). This is parity, not a Molaris addition.',
    ],
  },
  {
    tag: 'm-email-field',
    path: 'components/email-field/email-field.js',
    className: 'MEmailField',
    summary: 'Email input field.',
  },
  {
    tag: 'm-url-field',
    path: 'components/url-field/url-field.js',
    className: 'MUrlField',
    summary: 'URL input field.',
  },
  {
    tag: 'm-password-field',
    path: 'components/password-field/password-field.js',
    className: 'MPasswordField',
    summary: 'Password field with show/hide.',
  },
  {
    tag: 'm-search-field',
    path: 'components/search-field/search-field.js',
    className: 'MSearchField',
    summary: 'Search field with clear, optional filter chips, and combobox controls.',
    slots: [
      { name: 'accessory', description: 'Trailing accessory controls.' },
      { name: 'chips', description: 'Applied filter chips / chip groups.' },
      { name: 'pending', description: 'Filter being built (e.g. Vendor is).' },
    ],
    behavior: [
      'filterOverflow (Molaris): `scroll` (default) keeps filters + query on one sideways-scrolling line with faded edges; `wrap` grows the field.',
      'clearButton (Molaris): `auto` | `focus` | `none`. Clearing fires cancelable `clear`, then pendingcancel / chip remove unless prevented.',
    ],
  },
  {
    tag: 'm-number-field',
    path: 'components/number-field/number-field.js',
    className: 'MNumberField',
    summary: 'Number field with steppers.',
  },
  {
    tag: 'm-money-field',
    path: 'components/money-field/money-field.js',
    className: 'MMoneyField',
    summary: 'Money field with currency symbol.',
  },
  {
    tag: 'm-color-field',
    path: 'components/color-field/color-field.js',
    className: 'MColorField',
    summary: 'Color field with picker and optional eyedropper.',
    behavior: [
      'Eyedropper (Molaris): opt-in trailing EyeDropper control when the API is available (eyedropper attribute).',
    ],
  },
  {
    tag: 'm-date-field',
    path: 'components/date-field/date-field.js',
    className: 'MDateField',
    summary: 'Date field with calendar picker.',
  },
  {
    tag: 'm-checkbox',
    path: 'components/checkbox/checkbox.js',
    className: 'MCheckbox',
    summary: 'Checkbox with tone and loading.',
  },
  {
    tag: 'm-text',
    path: 'components/text/text.js',
    className: 'MText',
    summary: 'Inline text twin; Molaris adds line-clamp.',
    slots: [{ name: '', description: 'Text content.' }],
    behavior: ['lineClamp (Molaris): whole-line clamp via -webkit-line-clamp on an inline box.'],
  },
  {
    tag: 'm-link',
    path: 'components/link/link.js',
    className: 'MLink',
    summary: 'Link or command button; Molaris adds line-clamp.',
    slots: [{ name: '', description: 'Link label.' }],
    behavior: ['lineClamp (Molaris): whole-line clamp via -webkit-line-clamp on an inline box.'],
  },
  {
    tag: 'm-badge',
    path: 'components/badge/badge.js',
    className: 'MBadge',
    summary: 'Status badge with optional icon and loading.',
    slots: [{ name: '', description: 'Label text.' }],
  },
  {
    tag: 'm-progress',
    path: 'components/progress/progress.js',
    className: 'MProgress',
    summary: 'Progress bar (determinate or indeterminate).',
  },
  {
    tag: 'm-clickable-chip',
    path: 'components/clickable-chip/clickable-chip.js',
    className: 'MClickableChip',
    summary: 'Clickable chip with optional remove and command targets.',
    slots: [
      { name: '', description: 'Chip label.' },
      { name: 'graphic', description: 'Leading graphic (e.g. s-icon).' },
    ],
  },
  {
    tag: 'm-clickable-chip-group',
    path: 'components/clickable-chip-group/clickable-chip-group.js',
    className: 'MClickableChipGroup',
    summary: 'Groups clickable chips; gap=none joins segments.',
    slots: [{ name: '', description: 'm-clickable-chip children.' }],
  },
  {
    tag: 'm-popover',
    path: 'components/popover/popover.js',
    className: 'MPopover',
    summary: 'Anchored top-layer popover with controlled open and s-popover command protocol.',
    slots: [{ name: '', description: 'Popover content.' }],
    behavior: [
      'Scrollbar matches Polaris (`s-popover`): spacious thin rounded thumb with token colors and hover states on the content scroll area. This is parity, not a Molaris addition.',
      'trigger="hover" opens it when the pointer rests on the activator (anchor element, else parent) for show-delay ms or keyboard focus lands there, and closes it hide-delay ms after both the activator and the content are left. Escape closes it; a tap toggles it on touch screens; a mouse click or a command changes nothing while it is hover-opened.',
    ],
  },
  {
    tag: 'm-choice-list',
    path: 'components/choice-list/choice-list.js',
    className: 'MChoiceList',
    summary: 'Choice list twin; variant=list is the Index filter menu.',
  },
  {
    tag: 'm-card',
    path: 'components/card/card.js',
    className: 'MCard',
    summary:
      'A card with the look of s-section and the API of the old Polaris Card: a heading, header actions, footer buttons and a subdued background.',
    slots: [
      { name: '', description: 'The card content.' },
      {
        name: 'actions',
        description: 'Buttons or a menu at the end of the header, such as an Edit button.',
      },
      {
        name: 'footer',
        description: 'Buttons at the end, under the content, such as Cancel and Save.',
      },
    ],
  },
];

// Descriptions the static props / events can't carry. Shared by every element that has the attribute or event.
const ATTR_DOCS = {
  suggested: {
    default: 'false',
    description:
      'Marks the value as a suggestion the user has not taken yet, such as an AI fill. The border turns dashed and two buttons replace the end of the box: accept (keeps the value, fires suggestionaccept) and dismiss (fires suggestiondismiss, then puts back the earlier value after suggest()). Editing the value also accepts it. Both clear the attribute. Hidden while disabled, read-only or loading.',
  },
};

const EVENT_DOCS = {
  suggestionaccept: {
    type: 'CustomEvent<{ edited: boolean }>',
    description:
      'The suggestion was taken: the accept button was pressed, or the user edited the value (detail.edited is true). Fires no input or change.',
  },
  suggestiondismiss: {
    type: 'CustomEvent',
    description:
      'The dismiss button was pressed. Cancelable: unless cancelled, suggested clears and, after suggest(), the earlier value comes back. Without suggest(), restore the value in this handler.',
  },
  activechange: {
    type: 'Event',
    description:
      'List variant: the active row changed, from the arrow keys or the pointer. Read activeOption.',
  },
  input: { description: 'Each change to the value as the user types or picks.' },
  change: { description: 'The value was committed: on blur after typing, or right after a pick.' },
  focus: { description: 'The field got focus.' },
  blur: { description: 'The field lost focus.' },
  invalid: { description: "The typed value isn't a valid date, or isn't allowed." },
  viewchange: { description: 'The calendar moved to another month.' },
  dismiss: {
    description:
      'The close button was pressed. Cancelable: preventDefault() keeps the banner open.',
  },
  afterhide: { description: 'It finished hiding, after its exit animation.' },
  pendingcancel: { description: 'A half-typed filter (a key without a value) was dropped.' },
  clear: {
    description:
      'The clear button was pressed. Cancelable: cancel it to keep the query and filters; otherwise every removable chip fires remove.',
  },
  remove: { description: 'The remove button was pressed. Drop the chip from your state.' },
  show: { description: 'It is about to open.' },
  aftershow: { description: 'It finished opening.' },
  hide: { description: 'It is about to close.' },
  toggle: { description: 'It opened or closed.' },
};

// Events an element dispatches without listing them in static events (which would also add on* properties
// that shadow the native handlers). Documented only.
const EXTRA_EVENTS = {
  'm-checkbox': ['input', 'change'],
  'm-choice-list': ['input', 'change', 'activechange'],
};

// Public methods, beyond the attributes. [name, parameters, description, return type?]
const SUGGEST = [
  'suggest',
  [{ name: 'value', type: { text: 'unknown' } }],
  'Shows value as a suggestion: remembers the current value, sets the new one and sets suggested. Dismissing puts the remembered value back. Fires no input or change.',
];
const INPUT_METHODS = [
  [
    'focus',
    [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
    'Focuses the input.',
  ],
  ['blur', [], 'Removes focus.'],
  ['select', [], 'Selects the text in the input.'],
  SUGGEST,
];
const METHOD_DOCS = {
  'm-text-field': INPUT_METHODS,
  'm-text-area': INPUT_METHODS,
  'm-email-field': INPUT_METHODS,
  'm-url-field': INPUT_METHODS,
  'm-password-field': INPUT_METHODS,
  'm-search-field': INPUT_METHODS,
  'm-money-field': INPUT_METHODS,
  'm-color-field': INPUT_METHODS,
  'm-date-field': INPUT_METHODS,
  'm-number-field': [
    ...INPUT_METHODS,
    [
      'stepBy',
      [{ name: 'direction', type: { text: 'number' } }],
      'Steps the value by step up (1) or down (-1), kept within min and max, as the step buttons do. Fires input and change.',
    ],
  ],
  'm-select': [
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the select.',
    ],
    ['blur', [], 'Removes focus.'],
    SUGGEST,
  ],
  'm-select-trigger': [
    [
      'commit',
      [
        { name: 'value', type: { text: 'unknown' } },
        { name: 'displayValue', optional: true, type: { text: 'string' } },
      ],
      'Sets the value the user confirmed (and its text), then fires input and change.',
    ],
    [
      'suggest',
      [
        { name: 'value', type: { text: 'unknown' } },
        { name: 'displayValue', optional: true, type: { text: 'string' } },
      ],
      'Shows value (and its text) as a suggestion: remembers the current value and text, sets the new ones and sets suggested. Dismissing puts the remembered ones back. Fires no input or change.',
    ],
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the trigger.',
    ],
    ['blur', [], 'Removes focus.'],
  ],
  'm-checkbox': [
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the checkbox.',
    ],
    ['blur', [], 'Removes focus.'],
  ],
  'm-clickable-chip': [
    [
      'focus',
      [{ name: 'options', optional: true, type: { text: 'FocusOptions' } }],
      'Focuses the chip.',
    ],
    ['blur', [], 'Removes focus.'],
  ],
  'm-banner': [
    ['dismiss', [], 'Closes the banner, as the close button does. Fires dismiss and afterhide.'],
  ],
  'm-popover': [
    ['showOverlay', [], 'Opens it.'],
    ['hideOverlay', [], 'Closes it.'],
    ['toggleOverlay', [], 'Opens or closes it.'],
    ['reposition', [], 'Positions it again, after its anchor moves.'],
  ],
  'm-choice-list': [
    [
      'move',
      [{ name: 'delta', type: { text: 'number' } }],
      'List variant: moves the active row by delta, wrapping and skipping disabled rows. Returns its s-choice.',
      'Element | null',
    ],
    [
      'pick',
      [],
      'List variant: picks the active row, as Enter does. Returns whether one was picked.',
      'boolean',
    ],
    ['clearActive', [], 'List variant: leaves no row active.'],
  ],
};

function propType(def) {
  if (typeof def === 'string') return def;
  return def?.type ?? 'string';
}

function propDefault(def) {
  if (typeof def === 'string') return undefined;
  return def?.default;
}

function toCamel(s) {
  return s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function eventPropName(type) {
  return `on${type}`;
}

async function loadClass(rel) {
  const abs = resolve(root, 'dist/esm', rel);
  if (!existsSync(abs)) {
    throw new Error(`[generate-types] missing ${abs} — run build:lib first`);
  }
  const mod = await import(pathToFileURL(abs).href);
  return mod;
}

function inheritedEvents(ctor) {
  const names = new Set();
  for (let C = ctor; C?.name && C.name !== 'Function'; C = Object.getPrototypeOf(C)) {
    for (const e of C.events ?? []) names.add(e);
  }
  return [...names];
}

function buildDeclaration(entry, ctor) {
  const props = { ...(ctor.props ?? {}) };
  const colorProps = ctor.colorProps ?? {};
  const events = inheritedEvents(ctor);

  const attributes = [
    ...Object.entries(props).map(([name, def]) => ({
      name,
      type: { text: propType(def) },
      default: propDefault(def) !== undefined ? String(propDefault(def)) : undefined,
      fieldName: toCamel(name),
    })),
    ...Object.keys(colorProps).map((name) => ({
      name,
      type: { text: 'string' },
      fieldName: toCamel(name),
      description: `Sets host CSS custom property ${colorProps[name]}.`,
    })),
  ].map((a) => {
    // Color props keep their "Sets host CSS custom property" text: the docs site recognizes them by it.
    const site = /^Sets host CSS custom property/.test(a.description || '')
      ? {}
      : siteAttrDoc(entry.tag, a.name);
    if (site.description) a.description = site.description;
    if (site.values)
      a.description = [a.description, `Accepts: ${site.values}.`].filter(Boolean).join(' ');
    if (a.default === undefined && site.default !== undefined) a.default = String(site.default);
    const doc = ATTR_DOCS[a.name];
    if (doc) {
      if (a.default === undefined && doc.default !== undefined) a.default = doc.default;
      a.description ??= doc.description;
    }
    if (a.default === undefined) delete a.default;
    if (entry.tag === 'm-color-field' && a.name === 'eyedropper') {
      a.default = 'false';
      a.description =
        'Adds an eyedropper button that picks a color from the screen. It shows only where the browser supports the EyeDropper API (Chrome and Edge on desktop).';
    }
    return a;
  });

  const members = [
    ...attributes.map((a) => ({
      kind: 'field',
      name: a.fieldName,
      type: a.type,
      attribute: a.name,
      description: a.description,
    })),
    ...events.map((type) => ({
      kind: 'field',
      name: eventPropName(type),
      type: { text: `((event: Event) => void) | null` },
      description: `Handler property for the \`${type}\` event.`,
    })),
    ...(METHOD_DOCS[entry.tag] ?? []).map(([name, parameters, description, ret]) => ({
      kind: 'method',
      name,
      ...(parameters.length ? { parameters } : {}),
      ...(ret ? { return: { type: { text: ret } } } : {}),
      description,
    })),
  ];

  return {
    kind: 'class',
    description: entry.summary,
    name: entry.className,
    tagName: entry.tag,
    customElement: true,
    attributes,
    members,
    events: [...new Set([...events, ...(EXTRA_EVENTS[entry.tag] ?? [])])].map((type) => ({
      name: type,
      type: { text: EVENT_DOCS[type]?.type ?? 'Event' },
      ...(EVENT_DOCS[type] ? { description: EVENT_DOCS[type].description } : {}),
    })),
    slots: entry.slots ?? [],
    superclass: {
      name: 'MolarisElement',
      module: 'src/internal/element.ts',
    },
  };
}

function cemFromDeclarations(modules) {
  return {
    schemaVersion: '2.1.0',
    readme: '',
    modules,
  };
}

function jsxFromCem(cem) {
  const lines = [
    '/**',
    ' * JSX IntrinsicElements for Molaris custom elements.',
    ' * Generated by scripts/generate-types.mjs — do not edit by hand.',
    ' *',
    ' * Plain-JS React apps: add `"types": ["@matitmui/molaris/jsx"]` to jsconfig',
    ' * or `/// <reference types="@matitmui/molaris/jsx" />` / `// @ts-check`.',
    ' */',
    '',
    'export {};',
    '',
    'type MolarisBooleanish = boolean | `${boolean}` | "";',
    '',
    'type MolarisDOMAttributes = {',
    '  children?: unknown;',
    '  className?: string;',
    '  class?: string;',
    '  style?: unknown;',
    '  slot?: string;',
    '  ref?: unknown;',
    '  key?: string | number | null;',
    '};',
    '',
  ];

  const decls = [];
  for (const mod of cem.modules) {
    for (const d of mod.declarations ?? []) {
      if (d.tagName) decls.push(d);
    }
  }

  for (const d of decls) {
    const propsName = `${d.name}JSXProps`;
    const attrs = (d.attributes ?? [])
      .map((a) => {
        const t =
          a.type?.text === 'boolean'
            ? 'MolarisBooleanish'
            : a.type?.text === 'number'
              ? 'number | string'
              : 'string';
        return `  "${a.name}"?: ${t};`;
      })
      .join('\n');
    const camel = (d.attributes ?? [])
      .map((a) => {
        const t =
          a.type?.text === 'boolean' ? 'boolean' : a.type?.text === 'number' ? 'number' : 'string';
        return `  ${a.fieldName}?: ${t};`;
      })
      .join('\n');
    const events = (d.events ?? [])
      .map((e) => `  on${e.name}?: (event: Event) => void;`)
      .join('\n');

    lines.push(`export type ${propsName} = MolarisDOMAttributes & {`);
    if (attrs) lines.push(attrs);
    if (camel) lines.push(camel);
    if (events) lines.push(events);
    lines.push('};', '');
  }

  lines.push('declare module "react" {', '  namespace JSX {', '    interface IntrinsicElements {');
  for (const d of decls) {
    lines.push(`      "${d.tagName}": import("@matitmui/molaris/jsx").${d.name}JSXProps;`);
  }
  lines.push('    }', '  }', '}', '');

  lines.push('declare namespace JSX {', '  interface IntrinsicElements {');
  for (const d of decls) {
    lines.push(`    "${d.tagName}": import("@matitmui/molaris/jsx").${d.name}JSXProps;`);
  }
  lines.push('  }', '}', '');

  return `${lines.join('\n')}\n`;
}

function mdForDeclaration(d, behavior = []) {
  const rows = (d.attributes ?? [])
    .map(
      (a) =>
        `| \`${a.name}\` | \`${a.fieldName}\` | \`${a.type?.text ?? 'string'}\` | ${a.default !== undefined ? `\`${a.default}\`` : '—'} | ${(a.description ?? '').replace(/\|/g, '\\|')} |`,
    )
    .join('\n');
  const events =
    (d.events ?? [])
      .map((e) => `- \`${e.name}\`${e.description ? `: ${e.description}` : ''}`)
      .join('\n') || '_None_';
  const methods =
    (d.members ?? [])
      .filter((m) => m.kind === 'method')
      .map((m) => {
        const params = (m.parameters ?? [])
          .map((p) => `${p.name}${p.optional ? '?' : ''}`)
          .join(', ');
        return `- \`${m.name}(${params})\`: ${m.description}`;
      })
      .join('\n') || '_None_';
  const slots =
    (d.slots ?? []).map((s) => `- \`${s.name || '(default)'}\`: ${s.description}`).join('\n') ||
    '_None_';
  const behaviorSection = behavior.length
    ? `\n## Behavior\n\n${behavior.map((line) => `- ${line}`).join('\n')}\n`
    : '';

  return `# \`<${d.tagName}>\`

${d.description}

**Class:** \`${d.name}\`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
${rows || '| — | — | — | — | — |'}

## Events

${events}

## Methods

${methods}

## Slots

${slots}
${behaviorSection}`;
}

async function maybeRunAnalyzer() {
  // Keep the official analyzer in the toolchain. Authoritative CEM still comes from
  // runtime static props below (our classes declare props via static fields, not Lit).
  try {
    const { execFileSync } = await import('node:child_process');
    const bin = resolve(root, 'node_modules/.bin/cem');
    execFileSync(
      bin,
      ['analyze', '--globs', 'src/components/**/*.ts', '--outdir', 'dist/cem-analyzer'],
      { cwd: root, stdio: 'pipe' },
    );
  } catch {
    // Optional; static-props CEM is the published custom-elements.json.
  }
}

async function main() {
  await maybeRunAnalyzer();

  const modules = [];
  for (const entry of ELEMENTS) {
    const mod = await loadClass(entry.path);
    const ctor = mod[entry.className];
    if (!ctor) throw new Error(`[generate-types] ${entry.className} missing from ${entry.path}`);
    modules.push({
      kind: 'javascript-module',
      path: `src/${entry.path.replace(/\.js$/, '.ts')}`,
      declarations: [buildDeclaration(entry, ctor)],
      exports: [
        {
          kind: 'js',
          name: entry.className,
          declaration: {
            name: entry.className,
            module: `src/${entry.path.replace(/\.js$/, '.ts')}`,
          },
        },
      ],
    });
  }

  const cem = cemFromDeclarations(modules);
  const cemPath = resolve(root, 'custom-elements.json');
  writeFileSync(cemPath, `${JSON.stringify(cem, null, 2)}\n`);
  writeFileSync(resolve(root, 'dist/custom-elements.json'), `${JSON.stringify(cem, null, 2)}\n`);

  const jsx = jsxFromCem(cem);
  writeFileSync(resolve(root, 'jsx.d.ts'), jsx);
  writeFileSync(resolve(root, 'dist/jsx.d.ts'), jsx);

  const docsDir = resolve(root, 'docs/components');
  mkdirSync(docsDir, { recursive: true });
  const indexLines = ['# Component API', '', 'Generated from `custom-elements.json`.', ''];
  const behaviorByTag = Object.fromEntries(
    ELEMENTS.filter((e) => e.behavior?.length).map((e) => [e.tag, e.behavior]),
  );
  for (const mod of modules) {
    const d = mod.declarations[0];
    const file = `${d.tagName}.md`;
    writeFileSync(resolve(docsDir, file), mdForDeclaration(d, behaviorByTag[d.tagName] ?? []));
    indexLines.push(`- [\`<${d.tagName}>\`](./${file}) — ${d.description}`);
  }
  writeFileSync(resolve(docsDir, 'README.md'), `${indexLines.join('\n')}\n`);

  console.log(
    `[generate-types] ${ELEMENTS.length} elements → custom-elements.json, jsx.d.ts, docs/components/`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

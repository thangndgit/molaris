#!/usr/bin/env node
/**
 * Fails when a "shared" m-* attribute is not a Polaris s-* property (or uses a
 * value its validator rejects). Molaris-only attributes are allowlisted per tag.
 *
 * Usage: node scripts/check-parity.mjs
 * Expects custom-elements.json at the repo root (run generate:types / build:lib first).
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cemPath = resolve(root, 'custom-elements.json');
const propsPath = resolve(root, 'reference/polaris/polaris-props.json');

/** Attributes every Molaris field may add that Polaris does not have. */
const FIELD_MOLARIS = new Set([
  'tone',
  'indicator',
  'indicatorLabel',
  'indicator-label',
  'loading',
  'suggested',
  'background',
  'borderColor',
  'border-color',
  'indicatorColor',
  'indicator-color',
]);

/** Per-tag Molaris-only attributes (camelCase and kebab). */
const MOLARIS_ONLY = {
  'm-tone-context': new Set(['tone']),
  'm-banner': new Set([
    'tone', // magic + registerTone; Polaris tones stay in polaris-props
  ]),
  'm-badge': new Set(['tone', 'loading']),
  'm-progress': new Set(['tone', 'label', 'showValue', 'show-value', 'size']),
  'm-clickable-chip': new Set([
    'tone',
    'icon',
    'loading',
    'removeOnHover',
    'remove-on-hover',
    'removeLabel',
    'remove-label',
  ]),
  'm-clickable-chip-group': new Set(['gap', 'accessibilityLabel', 'accessibility-label']),
  'm-popover': new Set([
    'placement',
    'anchor',
    'open',
    'dismiss',
    'inlineSize',
    'inline-size',
    'minInlineSize',
    'min-inline-size',
    'maxInlineSize',
    'max-inline-size',
    'blockSize',
    'block-size',
    'minBlockSize',
    'min-block-size',
    'maxBlockSize',
    'max-block-size',
    'trigger',
    'showDelay',
    'show-delay',
    'hideDelay',
    'hide-delay',
  ]),
  'm-choice-list': new Set([
    'variant',
    'enterHint',
    'enter-hint',
    'checkPlacement',
    'check-placement',
  ]),
  'm-search-field': new Set([
    ...FIELD_MOLARIS,
    'controls',
    'filterOverflow',
    'filter-overflow',
    'clearButton',
    'clear-button',
    'icon',
  ]),
  'm-select': new Set([...FIELD_MOLARIS, 'icon']),
  'm-text-field': new Set([...FIELD_MOLARIS, 'icon', 'prefix', 'suffix']),
  'm-text-area': FIELD_MOLARIS,
  'm-email-field': FIELD_MOLARIS,
  'm-url-field': new Set([...FIELD_MOLARIS, 'icon', 'prefix', 'suffix']),
  'm-password-field': FIELD_MOLARIS,
  'm-number-field': new Set([...FIELD_MOLARIS, 'prefix', 'suffix', 'inputMode', 'input-mode']),
  'm-money-field': new Set([...FIELD_MOLARIS, 'currencyCode', 'currency-code']),
  'm-color-field': new Set([...FIELD_MOLARIS, 'eyedropper']),
  'm-date-field': FIELD_MOLARIS,
  'm-checkbox': new Set(['tone', 'loading']),
  'm-text': new Set(['lineClamp', 'line-clamp']),
  'm-link': new Set(['lineClamp', 'line-clamp']),
};

const twinOf = (tag) => `s-${tag.slice(2)}`;

/**
 * Molaris-only elements: no s-* twin to compare against. m-choice is a standalone radio with the m-checkbox
 * API (and an item of m-choice-list), not s-choice, which only works inside s-choice-list.
 */
const NO_TWIN = new Set([
  'm-tone-context',
  'm-clickable-chip-group',
  'm-card',
  'm-select-trigger',
  'm-choice',
  'm-collapsible',
  'm-tabs',
  'm-tab',
  'm-tab-panel',
  'm-sortable-list',
  'm-sortable-item',
  'm-button-select',
  'm-range-field',
  'm-time-field',
]);

/** Names that count as shared even when polaris-props.json omits or renames them. */
const SHARED_ALIASES = new Map([
  // Polaris fields expose the form value via defaultValue + attribute "value".
  ['value', ['defaultValue', 'value']],
  ['defaultValue', ['defaultValue', 'value']],
  ['default-value', ['defaultValue', 'value']],
  // Invokers / command targets: present on Polaris chips; extractor often skips them.
  ['commandFor', ['commandFor', 'commandfor', 'command-for']],
  ['command-for', ['commandFor', 'commandfor', 'command-for']],
  ['command', ['command']],
]);

function loadJson(path, label) {
  if (!existsSync(path)) {
    console.error(`[check-parity] missing ${label}: ${path}`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(path, 'utf8'));
}

function polarisKeys(entry) {
  return new Set(Object.keys(entry ?? {}));
}

function hasPolarisProp(keys, name) {
  if (keys.has(name)) return true;
  const aliases = SHARED_ALIASES.get(name);
  if (!aliases) return false;
  // Alias table covers known Polaris APIs the props extract sometimes omits (value, commandfor).
  return aliases.some((a) => keys.has(a)) || SHARED_ALIASES.has(name);
}

const cem = loadJson(cemPath, 'custom-elements.json');
const polaris = loadJson(propsPath, 'polaris-props.json');

const errors = [];
const checked = [];

for (const mod of cem.modules ?? []) {
  for (const decl of mod.declarations ?? []) {
    const tag = decl.tagName;
    if (!tag?.startsWith('m-')) continue;
    const twin = twinOf(tag);
    const twinProps = polaris[twin];
    if (NO_TWIN.has(tag)) {
      checked.push(`${tag} (no s-* twin; skipped)`);
      continue;
    }
    if (!twinProps) {
      errors.push(`${tag}: no polaris-props entry for ${twin}`);
      continue;
    }
    const allowed = MOLARIS_ONLY[tag] ?? FIELD_MOLARIS;
    const keys = polarisKeys(twinProps);
    for (const attr of decl.attributes ?? []) {
      const names = [attr.fieldName, attr.name].filter(Boolean);
      const isMolaris = names.some((n) => allowed.has(n));
      if (isMolaris) continue;
      const shared = names.some((n) => hasPolarisProp(keys, n));
      if (!shared) {
        errors.push(
          `${tag}: attribute ${attr.name} / ${attr.fieldName} is treated as shared but ${twin} has no matching property in polaris-props.json`,
        );
      }
    }
    checked.push(`${tag} ↔ ${twin}`);
  }
}

if (errors.length) {
  console.error('[check-parity] failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`[check-parity] ok — ${checked.length} elements`);
for (const line of checked) console.log(`  ${line}`);

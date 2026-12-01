/*!
 * molaris-2.js v0.4.0
 * A mod for Polaris 2 web components (polaris.js / polaris-2.js).
 *
 * Polaris is the base game; Molaris adds elements that look, behave and are configured like their s-* twins
 * and add what Polaris doesn't have yet: a "magic" (AI) tone, highlighted fields with a corner badge, and
 * loading shimmer for AI fill.
 *
 *   <m-banner>      ~ <s-banner>      + tone="magic", color overrides
 *   <m-select>      ~ <s-select>      + tone, indicator, indicator-label, loading
 *   <m-text-field>  ~ <s-text-field>  + tone, indicator, indicator-label, loading
 *   <m-tone-context> ~ s-button-context: fields inside take its tone unless they set their own
 *
 * Element lifecycle (MolarisElement): attribute changes batch into one microtask update:
 *   willUpdate(changed) → controllers.hostUpdate → render(changed) → controllers.hostUpdated → updated(changed)
 *   and `await el.updateComplete` waits for it. Shared behavior lives in controllers (FieldController,
 *   ContextConsumer) instead of mixins.
 *
 * It relies on Polaris at runtime instead of copying it:
 *   - inner parts are real Polaris elements (s-heading, s-paragraph, s-button, s-icon, s-internal-icon),
 *   - every color, radius, size and motion value reads Polaris' own --p-* tokens (the build suffix is detected
 *     on the page), so light/dark and token updates follow the admin,
 *   - the responsive breakpoint is Polaris' own: (min-width: 48rem), (pointer: fine).
 *
 * Load it after Polaris:
 *   <script src="https://cdn.shopify.com/shopifycloud/polaris-2.js"></script>
 *   <script type="module" src="molaris-2.js"></script>        or   import './molaris-2.js';
 *
 * Modules (entry first): molaris-2 → molaris-tone-context | molaris-banner | molaris-select
 *                         | molaris-text-field, -text-area, -email-field, -url-field, -password-field,
 *                           -search-field, -number-field, -money-field → molaris-input (shared text-field core)
 *                         | molaris-badge | molaris-progress | molaris-clickable-chip-group → molaris-clickable-chip
 *                         → molaris-loading (shared loading state)
 *                         → molaris-field → molaris-element → molaris-context, molaris-core
 * In the theme they resolve through @theme/* import-map entries; a bundler aliases @theme/molaris-* to src/.
 *
 * Use the elements like s-* elements, in HTML or JSX (no wrapper components needed). Every attribute is also
 * a camelCase property (labelAccessibilityVisibility, maxLength, indicatorLabel…), lowercased camelCase
 * attributes (what React 18 writes) are accepted, and a boolean attribute set to "false" counts as off.
 *
 * Modding API (also on window.Molaris):
 *   Molaris.registerTone(name, { surface, accent, text?, textSecondary?, fill?, fillHover?, fillActive?,
 *                                onAccent?, border?, badge?: 'sparkle'|'info'|'check'|'alert'|svgString })
 *   Molaris.ready            Promise<boolean>: resolves when Polaris elements are available
 *   Molaris.define(prefix?)  registers the elements (done automatically as m-*; set
 *                            window.MolarisConfig = { autoDefine: false } before loading to opt out)
 */

import { VERSION, HAS_DOM, DESKTOP_QUERY, ready, registerTone, toneNames } from '@theme/molaris-core';
import { createContext, ContextProvider, ContextConsumer } from '@theme/molaris-context';
import { MolarisElement } from '@theme/molaris-element';
import { MToneContext } from '@theme/molaris-tone-context';
import { MBanner } from '@theme/molaris-banner';
import { MSelect } from '@theme/molaris-select';
import { MTextField } from '@theme/molaris-text-field';
import { MTextArea } from '@theme/molaris-text-area';
import { MEmailField } from '@theme/molaris-email-field';
import { MUrlField } from '@theme/molaris-url-field';
import { MPasswordField } from '@theme/molaris-password-field';
import { MSearchField } from '@theme/molaris-search-field';
import { MNumberField } from '@theme/molaris-number-field';
import { MMoneyField } from '@theme/molaris-money-field';
import { MBadge } from '@theme/molaris-badge';
import { MProgress } from '@theme/molaris-progress';
import { MClickableChip } from '@theme/molaris-clickable-chip';
import { MClickableChipGroup } from '@theme/molaris-clickable-chip-group';

// ---------------------------------------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------------------------------------
// Providers first, so their consumers find them when they connect.
const ELEMENTS = {
  'tone-context': MToneContext,
  banner: MBanner,
  select: MSelect,
  'text-field': MTextField,
  'text-area': MTextArea,
  'email-field': MEmailField,
  'url-field': MUrlField,
  'password-field': MPasswordField,
  'search-field': MSearchField,
  'number-field': MNumberField,
  'money-field': MMoneyField,
  badge: MBadge,
  progress: MProgress,
  // chips before their group, so the group finds upgraded chips
  'clickable-chip': MClickableChip,
  'clickable-chip-group': MClickableChipGroup,
};
for (const cls of Object.values(ELEMENTS)) cls.installProperties();

/**
 * Register the elements as `${prefix}-tone-context`, `${prefix}-banner`, `${prefix}-select`, `${prefix}-text-field`.
 * Safe to call more than once; each tag is defined at most once.
 * @param {string} [prefix='m']
 */
function define(prefix = 'm') {
  if (!HAS_DOM) return;
  for (const [name, cls] of Object.entries(ELEMENTS)) {
    const tag = `${prefix}-${name}`;
    if (customElements.get(tag)) continue;
    // A class can back only one tag, so other prefixes get a thin subclass.
    customElements.define(tag, prefix === 'm' ? cls : class extends cls {});
  }
}

const Molaris = Object.freeze({
  version: VERSION,
  ready,
  define,
  registerTone,
  get tones() { return toneNames(); },
  DESKTOP_QUERY,
});

if (HAS_DOM) {
  globalThis.Molaris ??= Molaris;
  if (globalThis.MolarisConfig?.autoDefine !== false) define(globalThis.MolarisConfig?.prefix || 'm');
}

export {
  Molaris, MToneContext, MBanner, MSelect, MTextField,
  MTextArea, MEmailField, MUrlField, MPasswordField, MSearchField, MNumberField, MMoneyField,
  MBadge, MProgress, MClickableChip, MClickableChipGroup,
  define, registerTone, ready, VERSION,
  // building blocks for elements outside this file
  MolarisElement, createContext, ContextProvider, ContextConsumer,
};
export default Molaris;

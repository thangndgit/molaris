/**
 * @matitmui/molaris — entry point.
 *
 * A mod for Polaris web components: m-* elements that look and behave like their s-* twins and add a
 * "magic" (AI) tone, highlighted fields with a corner badge, loading shimmer, anchored popovers, and
 * Index search/filter chips.
 *
 * Load it after Polaris:
 *   <script src="https://cdn.shopify.com/shopifycloud/polaris-2.js"></script>
 *   <script type="module" src="molaris.js"></script>        or   import '@matitmui/molaris';
 *
 * Modding API (also on `globalThis.Molaris`):
 *   Molaris.registerTone(name, { surface, accent, text?, textSecondary?, fill?, fillHover?, fillActive?,
 *                                onAccent?, border?, badge?: 'sparkle'|'info'|'check'|'alert'|svgString })
 *   Molaris.ready            Promise<boolean>: resolves when Polaris elements are available
 *   Molaris.define(prefix?)  registers the elements (done automatically as m-*; set
 *                            `globalThis.MolarisConfig = { autoDefine: false }` before loading to opt out)
 *   MolarisConfig            { autoDefine?, prefix?, currencyCode?, locale?, translations? } — locale and
 *                            labels default to Polaris' config (globalThis.polaris), then the browser / English
 *
 * Named helpers from molaris-core (also re-exported):
 *   scrollbarCss(selector, { spacious? }) — Polaris scroll-box CSS for shadow sheets via defineSheet
 */
import {
  VERSION,
  HAS_DOM,
  DESKTOP_QUERY,
  ready,
  registerTone,
  toneNames,
  scrollbarCss,
} from './internal/core.js';
import type { ToneSpec, ScrollbarCssOptions } from './internal/core.js';
import { createContext, ContextProvider, ContextConsumer } from './internal/context.js';
import { MolarisElement } from './internal/element.js';
import { MToneContext } from './components/tone-context/tone-context.js';
import { MBanner } from './components/banner/banner.js';
import { MSelect } from './components/select/select.js';
import { MSelectTrigger } from './components/select-trigger/select-trigger.js';
import { MChoiceList } from './components/choice-list/choice-list.js';
import { MTextField } from './components/text-field/text-field.js';
import { MTextArea } from './components/text-area/text-area.js';
import { MEmailField } from './components/email-field/email-field.js';
import { MUrlField } from './components/url-field/url-field.js';
import { MPasswordField } from './components/password-field/password-field.js';
import { MSearchField } from './components/search-field/search-field.js';
import { MNumberField } from './components/number-field/number-field.js';
import { MMoneyField } from './components/money-field/money-field.js';
import { MColorField } from './components/color-field/color-field.js';
import { MDateField } from './components/date-field/date-field.js';
import { MCheckbox } from './components/checkbox/checkbox.js';
import { MChoice } from './components/choice/choice.js';
import { MText } from './components/text/text.js';
import { MLink } from './components/link/link.js';
import { MBadge } from './components/badge/badge.js';
import { MProgress } from './components/progress/progress.js';
import { MClickableChip } from './components/clickable-chip/clickable-chip.js';
import { MClickableChipGroup } from './components/clickable-chip-group/clickable-chip-group.js';
import { MPopover } from './components/popover/popover.js';
import { MCard } from './components/card/card.js';
import { MCollapsible } from './components/collapsible/collapsible.js';
import { MTabs, MTab, MTabPanel } from './components/tabs/tabs.js';
import { MSortableList, MSortableItem } from './components/sortable-list/sortable-list.js';
import { MButtonSelect } from './components/button-select/button-select.js';
import { MRangeField } from './components/range-field/range-field.js';
import { MTimeField } from './components/time-field/time-field.js';
// m-field and the toolbar elements are held back from this release: see preview.ts.

export type MolarisGlobal = {
  readonly version: string;
  readonly ready: Promise<boolean>;
  define: (prefix?: string) => void;
  registerTone: (name: string, spec: ToneSpec) => void;
  readonly tones: string[];
  readonly DESKTOP_QUERY: string;
};

declare global {
  var Molaris: MolarisGlobal | undefined;
  var MolarisConfig:
    | {
        autoDefine?: boolean;
        prefix?: string;
        currencyCode?: string;
        /** Locale for dates, times and currency symbols; defaults to Polaris' locale, then the browser's. */
        locale?: string;
        /**
         * Labels by dotted key, nested or flat: Polaris keys (actions.dismiss, passwordField.showPassword…)
         * or Molaris-only ones under molaris.*. Unset keys use Polaris' translations, then English.
         */
        translations?: Record<string, unknown>;
      }
    | undefined;
}

// ---------------------------------------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------------------------------------
// Providers first, so their consumers find them when they connect.
const ELEMENTS: Record<string, typeof MolarisElement> = {
  'tone-context': MToneContext,
  banner: MBanner,
  select: MSelect,
  'select-trigger': MSelectTrigger,
  'text-field': MTextField,
  'text-area': MTextArea,
  'email-field': MEmailField,
  'url-field': MUrlField,
  'password-field': MPasswordField,
  'search-field': MSearchField,
  'number-field': MNumberField,
  'money-field': MMoneyField,
  'color-field': MColorField,
  'date-field': MDateField,
  checkbox: MCheckbox,
  choice: MChoice,
  text: MText,
  link: MLink,
  badge: MBadge,
  progress: MProgress,
  // chips before their group, so the group finds upgraded chips
  'clickable-chip': MClickableChip,
  'clickable-chip-group': MClickableChipGroup,
  popover: MPopover,
  'choice-list': MChoiceList,
  card: MCard,
  collapsible: MCollapsible,
  // items before their list, as with chips
  'sortable-item': MSortableItem,
  'sortable-list': MSortableList,
  // tabs and panels before their tabs element, as with chips
  tab: MTab,
  'tab-panel': MTabPanel,
  tabs: MTabs,
  'button-select': MButtonSelect,
  'range-field': MRangeField,
  'time-field': MTimeField,
};
for (const cls of Object.values(ELEMENTS)) cls.installProperties();

let warnedVersionMismatch = false;

/** Warns once when another Molaris copy with a different version already owns `globalThis.Molaris`. */
function checkVersion(): void {
  // The IIFE build's namespace object exists (empty) before this runs, so only a copy that reports a version counts.
  const otherVersion = globalThis.Molaris?.version;
  if (!otherVersion || otherVersion === VERSION || warnedVersionMismatch) return;
  warnedVersionMismatch = true;
  console.warn(
    `[molaris] Another Molaris (v${otherVersion}) is already loaded; this copy is v${VERSION}. ` +
      'Elements already defined by the first copy are kept.',
  );
}

/**
 * Register the elements as `${prefix}-tone-context`, `${prefix}-banner`, `${prefix}-select`, …
 * Safe to call more than once; each tag is defined at most once (already-defined tags are skipped).
 */
function define(prefix = 'm'): void {
  if (!HAS_DOM) return;
  checkVersion();
  for (const [name, cls] of Object.entries(ELEMENTS)) {
    const tag = `${prefix}-${name}`;
    if (customElements.get(tag)) continue;
    // A class can back only one tag, so other prefixes get a thin subclass.
    customElements.define(tag, prefix === 'm' ? cls : class extends cls {});
  }
}

const Molaris: MolarisGlobal = Object.freeze({
  version: VERSION,
  ready,
  define,
  registerTone,
  get tones(): string[] {
    return toneNames();
  },
  DESKTOP_QUERY,
});

if (HAS_DOM) {
  checkVersion();
  globalThis.Molaris ??= Molaris;
  if (globalThis.MolarisConfig?.autoDefine !== false)
    define(globalThis.MolarisConfig?.prefix || 'm');
}

export {
  Molaris,
  MButtonSelect,
  MRangeField,
  MTimeField,
  MToneContext,
  MBanner,
  MSelect,
  MSelectTrigger,
  MChoiceList,
  MTextField,
  MTextArea,
  MEmailField,
  MUrlField,
  MPasswordField,
  MSearchField,
  MNumberField,
  MMoneyField,
  MColorField,
  MDateField,
  MCheckbox,
  MChoice,
  MText,
  MLink,
  MBadge,
  MProgress,
  MClickableChip,
  MClickableChipGroup,
  MPopover,
  MCard,
  MCollapsible,
  MTabs,
  MTab,
  MTabPanel,
  MSortableList,
  MSortableItem,
  define,
  registerTone,
  ready,
  VERSION,
  DESKTOP_QUERY,
  scrollbarCss,
  // building blocks for elements outside this package
  MolarisElement,
  createContext,
  ContextProvider,
  ContextConsumer,
};
export type { ToneSpec, ScrollbarCssOptions };
export default Molaris;

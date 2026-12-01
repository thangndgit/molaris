# Task: turn Molaris into a professional, CDN-distributed web component library

You are working in a local folder that contains a downloaded Shopify theme (unzipped). Inside `assets/` is a prototype library called **Molaris** (`molaris-*.js`). Your job is to extract it into its own repository and turn it into a production-grade library with the same level of polish as Shopify's Polaris web components (`polaris.js`, the `s-*` elements): versioned CDN builds, types, docs, tests, and a release pipeline.

Work in phases. At the end of each phase, stop, summarize what you did, and list open decisions before you continue.

## 1. What Molaris is (read this before touching code)

- Molaris is a set of `m-*` custom elements that are **companions to Polaris web components**, not a replacement. It is a "mod": it expects Shopify's `polaris.js` to be loaded on the page and reuses its elements (`s-icon`, `s-popover`, etc.) and its `--p-*` CSS design tokens at runtime.
- It is **clean-room code**. Never copy, decompile, or vendor code from `polaris.js`. Matching visual values (tokens, spacing, motion) is fine; copying implementation is not.
- Consumers are **plain JavaScript React apps** (not TypeScript) that use the elements directly in JSX with no wrappers, e.g. `<m-text-field label="Title" tone="magic" />`. Attributes, properties, and DOM events must all work from JSX. The library still ships `.d.ts` files so editors autocomplete it.
- UI copy in components is English.

### Current source (in `assets/`)

- Core: `molaris-core.js` (VERSION, `p()` token helper that emits `var(--p-<token>, <fallback>)`, the `§` suffix placeholder used in CSS custom property names, `BUILTIN_TONES`, `DESKTOP_QUERY`), `molaris-element.js` (base class, typed prop specs `{type, default, min, max, floor}`, `propSpec`, `parseNumber`), `molaris-context.js`, `molaris-tone-context.js` (`<m-tone-context>`).
- Shared: `molaris-field.js` (`FIELD_COLOR_PROPS`, `FieldController`, `renderLabel` with the required asterisk), `molaris-loading.js` (`LOADING_CSS`, `setLoading`), `molaris-input.js` (`MolarisInputField`, the shared text-input core with hooks `control`, `inputType`, `floatingLabel`, `counter`, `defaultAutocomplete`, `prefixContent`, `suffixContent`, `configureControl`, `renderTrailing`, `acceptsInput`, `commitValue`).
- Fields: `molaris-select.js`, `molaris-text-field.js`, `molaris-text-area.js`, `molaris-email-field.js`, `molaris-url-field.js`, `molaris-password-field.js`, `molaris-search-field.js`, `molaris-number-field.js`, `molaris-money-field.js`.
- Others: `molaris-banner.js`, `molaris-badge.js`, `molaris-progress.js`, `molaris-clickable-chip.js`, `molaris-clickable-chip-group.js`.
- Entry: `molaris-2.js` (an `ELEMENTS` map that registers every element; chips register before the chip group).
- Playground: `assets/molaris-playground.js` + `blocks/molaris-playground.liquid` + `templates/page.molaris-playground.liquid`. It renders `s-*` and `m-*` side by side with controls and an event log.
- `snippets/import-map.liquid` maps `@theme/molaris-*` specifiers to the asset URLs. In the new repo, replace these with relative imports or a package alias.

### Behaviour that must be preserved exactly

Treat these as the spec. Write tests for each one before refactoring.

- **Tone** (`tone="info|success|warning|critical|magic|…"`, `auto` = neutral): tinted fields keep their wash on focus. On desktop/fine pointers the inner border becomes `--m-tone-accent` and the blue focus outline stays. On touch, focus uses Polaris' blue inset. With no tone, everything looks fully neutral.
- **Loading**: the field is fully frozen (`inert`: no hover, no caret, no focus). Content dims to opacity .45. A sheen sweeps over the content (`z-index: 1`, 12% neutral or 24% toned), 1.2s linear. With reduced motion it becomes a 1.6s pulse down to .35. In `m-select`, the native `<select>` overlay and `.m-badge` must not be dimmed, and the badge sits at `z-index: 2`.
- **Required**: a ` *` in `--p-color-text-critical`, `aria-hidden`.
- **Number field**: chevron or +/− steppers, ↑/↓ keys, character filter, min/max/step. **Money field**: currency symbol via `Intl`. `auto` resolves `MolarisConfig.currencyCode`, then `Shopify.currency.active`, then USD. It blurs on wheel.
- **Clickable chip**: Polaris props (`color base|strong|subdued`, `removable`, `disabled`, `hidden`, `href`, `graphic` slot, `accessibility-label`, `command-for` / `command` dispatching a `CommandEvent` to `s-popover`, outside click and Escape to hide). Molaris additions: `tone`, `icon`, `disclosure`, `remove-label`, `loading`, and `remove-on-hover`. With `remove-on-hover` on fine pointers, the chip looks like a plain chip until hovered or until its remove button is keyboard-focused. It then **grows** to reveal the ×: it never covers or clips the label. The × has no hover effect of its own and the chip keeps its hover fill. Uses `delegatesFocus`, emits `remove` and `afterhide`.
- **Chip group**: `gap="base|none"`. `none` joins chips as segments with shared corners and re-joins when a chip is hidden.
- **Badge** and **Progress**: everything currently supported (tones, sizes, icon / icon-only, indeterminate, magic gradient, `show-value`).

## 2. Target architecture

Mirror how a professional component library like Polaris is shipped, adapted to Molaris:

- **Language**: author in TypeScript (or JS with JSDoc + `checkJs`; propose one and justify it). Emit `.d.ts` either way. Keep zero runtime dependencies except the `polaris.js` peer that is expected on the page.
- **One component per folder**: `src/components/<name>/<name>.ts`, `<name>.styles.ts`, `<name>.test.ts`, `<name>.stories` or a docs page. Shared code goes in `src/internal/` (base element, prop decorators or specs, controllers, context, tokens, loading).
- **Styles**: keep styles inside the shadow DOM using constructable stylesheets (`adoptedStyleSheets`), with a `<style>` fallback. Replace the runtime `p()` string helper with a build-time or typed token helper so CSS stays readable. Never put bare token names or hex values where a `--p-*` token exists.
- **Bundles**:
  - `dist/molaris.js`: a single self-registering classic `<script>` build (IIFE), like `polaris.js`, for `<script src>` from a CDN.
  - `dist/esm/`: per-component ES modules with side-effect-free imports and an explicit `define()` entry, so apps can tree-shake and import only what they need.
  - Minified builds plus source maps.
  - Safe double registration: never throw if an element is already defined, and warn once on a version mismatch.
- **Versioning**: semver. Expose `Molaris.version` at runtime. Publish to npm (scoped package, propose a name) so it is automatically available on jsDelivr/unpkg with versioned URLs, e.g. `https://cdn.jsdelivr.net/npm/@scope/molaris@1.0.0/dist/molaris.js`. Also produce a major-version alias URL (`@1`). Document SRI hashes for each release.
- **Types for JSX**: generate a Custom Elements Manifest (`custom-elements.json`) with `@custom-elements-manifest/analyzer`. From it, generate a `jsx.d.ts` that augments React's `JSX.IntrinsicElements` with every `m-*` element, attribute, and `on*` event, so plain-JS React apps get autocomplete via `// @ts-check` or jsconfig.
- **Accessibility**: every interactive element keyboard-operable, correct roles and ARIA, visible focus, reduced-motion support, form association via `ElementInternals` for the field components (value, validity, `required`, `form.reset()`), and localizable built-in labels (Remove, Show password, Increase / Decrease…) through attributes or a `MolarisConfig.i18n` object.

## 3. Tooling

- Build: Vite library mode or esbuild (pick one and justify it). One command builds every bundle and the CEM.
- Tests: Web Test Runner or Vitest browser mode with Playwright (Chromium, Firefox, WebKit). Unit tests for props, events, form association, and keyboard behaviour. Visual regression screenshots of each component state, including tone, loading, disabled, error, and remove-on-hover hover state. Run axe accessibility checks.
- The tests must run against the real Polaris web components script loaded from `https://cdn.shopify.com/shopifycloud/polaris.js` (or a pinned local copy used only as a test fixture, never bundled or committed into `src/`).
- Lint and format: ESLint (with `lit`/web-component rules if relevant), Prettier, `tsc --noEmit`.
- Docs and playground: port the existing playground into a static docs site (for example Storybook for web components, or a small Vite site). Keep its key feature: `s-*` and `m-*` side by side with live controls and an event log. Deploy it to GitHub Pages.
- CI (GitHub Actions): lint, typecheck, test, build on each PR. Use Changesets for versioning and changelog. Publish to npm with provenance on a release tag.
- Size budget: report gzip size per component and for the full bundle, and fail CI if it grows more than 10% without a changeset note.

## 4. Phases

1. **Audit**: read every `molaris-*.js` file and the playground. Write `docs/ARCHITECTURE.md` describing the current design, public API (elements, attributes, properties, events, slots, CSS custom properties), and every behaviour listed above. Flag bugs, inconsistencies, and API naming that diverges from Polaris conventions. Do not change behaviour yet.
2. **Scaffold** the repo (package.json, tooling, CI, folder layout) and get an empty build, test, and docs run passing.
3. **Port** the internals, then the components one at a time, with tests written first from the behaviour spec. Keep public API names identical unless the audit justified a change. Record every change in `docs/MIGRATION.md`.
4. **Types and docs**: generate the CEM, `jsx.d.ts`, and per-component API docs. Build the side-by-side playground.
5. **Release**: set up Changesets and npm publishing. Publish `1.0.0-rc.0`. Verify the jsDelivr URL loads in a plain HTML page that also loads `polaris.js`, and in a minimal Vite + React (JavaScript) app.
6. **Theme integration note**: write a short guide on replacing the theme's `molaris-*.js` assets with the CDN `<script>` tag (or an import map pointing at the ESM build).

## 5. Quality bar

- Production quality throughout: small focused modules, no dead code, no `any` without a comment, no magic numbers outside token helpers, and clear JSDoc on every public API.
- Each element must clean up listeners and observers in `disconnectedCallback`, survive being moved in the DOM, and handle attributes set before upgrade (property upgrade pattern).
- Never break the visual parity with Polaris that already exists. When in doubt, compare against the matching `s-*` element in the playground.
- Ask me before changing any public API, adding a runtime dependency, or choosing the package name and license.

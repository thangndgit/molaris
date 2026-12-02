# @matitmui/molaris

## 1.0.0

First stable release of `@matitmui/molaris`.

- TypeScript library with CDN IIFE (`dist/molaris.js`), ESM, CEM, and JSX types
- Companion `m-*` elements for Polaris: magic tone, indicators, loading, `m-popover`, `m-choice-list`, Index-style `m-search-field` filters
- Docs site + side-by-side playground on GitHub Pages
- Seed-aligned chips (no `disclosure`; `EXPANDED` / `OWNER_DISABLED`), `scrollbarCss()`, `filterOverflow` / `clearButton`

## 1.0.0-rc.3

### Minor Changes

- 70a0842: Add `m-popover` and `m-choice-list`, expand `m-search-field` Index filters, and align chips/banner with molaris-seed (expected bundle growth).

## 1.0.0-rc.2

### Minor Changes

- Add `m-popover` and `m-choice-list`, and expand `m-search-field` with Index filter chips / `controls` / `pendingcancel`.
- Added: `scrollbarCss()` helper.
- Added: `m-search-field` `filterOverflow` (`scroll` | `wrap`) and `clearButton` (`auto` | `focus` | `none`), plus a cancelable `clear` event.

### Patch Changes

- Align chips with seed: remove `disclosure`, add EXPANDED / OWNER_DISABLED protocols; banner in-popover padding; CDN docs use `polaris-2.js`.
- Fixed: `m-popover` and `m-text-area` now use the Polaris scrollbar (thin rounded thumb, token colors, hover states).
- Fixed: Index filter chips stay on one scrolling line by default (`contain: inline-size`) so a long row no longer widens the field in grid/flex parents.

## 1.0.0-rc.1

### Patch Changes

- Point `repository` / `homepage` / `bugs` at https://github.com/thangndgit/molaris and add theme CDN integration guide.

## 1.0.0-rc.0

### Major Changes

- First release candidate: TypeScript library with CDN IIFE, ESM, CEM, JSX types, and the side-by-side playground.

### Minor Changes

- d55d3ff: Port full Molaris component set from prototype into TypeScript (expected bundle growth from scaffold).

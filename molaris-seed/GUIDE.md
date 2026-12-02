# Guide: comments, docs and playground

## 1. Comments in source (the docs are generated from them)

Every element file opens with one header block and every public member gets JSDoc. Keep the style of the
existing headers (molaris-banner.js, molaris-search-field.js) and make it machine-readable:

```js
/**
 * <m-banner> — twin of <s-banner> (admin-next).
 *
 * @element m-banner
 * @summary Shows a message with a tone; adds the magic tone and compact padding inside popovers.
 * @polaris s-banner
 *
 * @attr {'auto'|'info'|'success'|'warning'|'critical'|'magic'} tone - Color and icon. `magic` is a Molaris addition.
 * @attr {string} heading - Bold first line.
 * @attr {boolean} dismissible - Shows the dismiss button.
 * @attr {string} dismissLabel - Accessible name of the dismiss button. Default "Dismiss".
 *
 * @slot - The message.
 * @slot secondary-actions - Up to two `s-button variant="secondary"`.
 *
 * @fires dismiss - Cancelable, before hiding.
 * @fires afterhide - After hiding.
 *
 * @cssprop --m-tone-surface - Background (also settable with the `background` attribute).
 * @csspart banner - The outer box.
 *
 * @molaris-adds tone="magic"; 12px padding inside s-popover / m-popover.
 *
 * @example
 * <m-banner tone="magic" heading="3 products have no color">
 *   Magic fill can suggest one.
 *   <s-button slot="secondary-actions" variant="secondary">Fill with AI</s-button>
 * </m-banner>
 */
```

Rules:
- One `@attr` per attribute, in camelCase, with its type union and default. Mark additions with "Molaris addition".
- `@polaris` names the twin; `@molaris-adds` lists what differs. These two drive the "Shared vs Molaris" tables.
- Explain why, not what, in inline comments (as the current code does). No commented-out code.
- Methods: `@param`, `@returns`, and one line on side effects.

## 2. Generated API data

- Generate `custom-elements.json` with `@custom-elements-manifest/analyzer` (`cem analyze --globs "src/**/*.js"`).
  Add a tiny plugin for the custom tags `@polaris` and `@molaris-adds`.
- Generate `types/molaris.d.ts` from the manifest (JSX `IntrinsicElements` for React 18/19, plus `HTMLElementTagNameMap`).
- Optional: `web-types.json` / VS Code `html-custom-data.json` from the same manifest, for editor autocompletion.
- The docs site reads the manifest; never hand-copy attribute tables.

## 3. Docs site (GitHub Pages, no framework required)

One static site where every component page is docs AND playground:

```
site/ (or docs/ for Pages)
├── index.html            landing: what Molaris is, 30-second install, live hero example
├── getting-started.html  install (CDN, npm, copy files), load order, React usage, SSR note, browser support
├── concepts.html         tokens and suffix detection, tones and registerTone, Polaris parity, admin-next
├── components/<tag>.html one per element (generated from a template + the manifest)
├── playground/           the existing playground, linked from every component page (?c=<component>&p=<preset>)
├── changelog.html        from CHANGELOG.md
└── assets/               shared docs CSS (reuse the playground's tokens) and the page script
```

Each component page has, in this order:
1. Title, one-line summary, Polaris twin, and a "Shared / Molaris additions" pill row.
2. Live demo: the playground pane pair embedded (same COMPONENTS entry), with its presets as tabs.
3. Usage: HTML and React snippets with a copy button.
4. API tables from the manifest: attributes/properties, slots, events, CSS props/parts. A column "Polaris" ✓/–.
5. Behavior notes (keyboard, focus, popover rules) and accessibility.
6. "Open in playground" deep link.

Reuse, don't fork: move COMPONENTS and PRESETS out of molaris-playground.js into `playground/components/*.js`
so both the playground and the docs pages import them.

## 4. Playground: how to add or change a component

In `playground/molaris-playground.js`:
- `COMPONENTS[key] = { label, controls, markup(side, v), wire?(stage, side, signal), tagFor?(side) }`.
- Control: `{ key, label, type: 'text'|'textarea'|'select'|'bool', options?, value, mOnly?, mOnlyValues?, note?, when? }`.
- `markup('s'|'m', values)` returns HTML; use `attr(name, value)` (writes camelCase). Same markup on both sides
  except Molaris-only attributes.
- `PRESETS[key] = [{ id, label, about, values }]`; the first is "Polaris parity".
- Before adding a shared control, check the property and its accepted values in `reference/polaris/polaris-props.json`.
- Insert markup with `setMarkup`/`appendMarkup` (template + importNode) then `settle()`; plain innerHTML breaks
  s-choice-list (children upgrade after the list renders).

## 5. Install options to document

- CDN (no build): `<script src="https://cdn.shopify.com/shopifycloud/polaris-2.js" defer></script>` then
  `<script type="module" src="https://cdn.jsdelivr.net/gh/<user>/molaris@<version>/src/molaris-2.js"></script>`.
- npm: `npm i molaris` then `import 'molaris'` (package.json `exports` → `src/molaris-2.js`, `types`, `customElements`).
- Copy files: drop `src/` into the app, or use an import map.
- Shopify theme: the `@theme/*` import map in reference/theme/import-map.liquid.
- React: no wrappers; show `<m-select label="Color" tone="magic" indicator />`, events via `ref` or `onXxx` (React 19).
- Requirement: polaris-2.js must be on the page; Molaris waits for it (`Molaris.ready`).

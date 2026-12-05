# Molaris

**Companion web components for [Shopify Polaris](https://polaris.shopify.com/)** — `m-*` elements that match their `s-*` twins, then add what Polaris does not ship yet: magic (AI) tone, field indicators, loading sheen, anchored popovers, and Index-style search filters.

[![npm](https://img.shields.io/npm/v/@matitmui/molaris?label=@matitmui/molaris)](https://www.npmjs.com/package/@matitmui/molaris)
[![license](https://img.shields.io/npm/l/@matitmui/molaris)](./LICENSE)
[![playground](https://img.shields.io/badge/playground-live-c8401f)](https://thangndgit.github.io/molaris/playground/)

|                |                                                                        |
| -------------- | ---------------------------------------------------------------------- |
| **Package**    | [`@matitmui/molaris`](https://www.npmjs.com/package/@matitmui/molaris) |
| **Version**    | `1.0.3`                                                                |
| **License**    | MIT                                                                    |
| **Peer**       | Shopify `polaris-2.js` on the page (not bundled)                       |
| **Playground** | **[Live demo →](https://thangndgit.github.io/molaris/)**               |

---

## Playground

Compare Polaris and Molaris **side by side** with live controls, presets, and device frames:

**→ [https://thangndgit.github.io/molaris/playground/](https://thangndgit.github.io/molaris/playground/)**

Site home: [https://thangndgit.github.io/molaris/](https://thangndgit.github.io/molaris/)

Locally:

```bash
npm install
npm run dev
# → http://localhost:5173 (home) · /playground/
```

API reference (generated): [`docs/components/`](./docs/components/) · also at `/api/` on the docs site.

---

## Why Molaris?

Polaris web components (`s-*`) are the visual and behavioral baseline. Molaris registers parallel `m-*` tags that:

- Reuse Polaris tokens (`--p-*`) and parts (`s-icon`, `s-button`, …) at runtime
- Stay clean-room — no copy of `polaris-2.js`
- Opt into extras only when you ask for them (`tone`, `indicator`, `loading`, filter chips, …)

Typical additions: **`tone="magic"`**, **suggestions** (`suggested` / `suggest()`), corner **indicators**, **loading** sheen, **`m-popover`** (click or hover), **`m-select-trigger`** (opens your modal/popover), **`m-card`**, **`m-search-field`** filter chips + combobox, **`m-choice-list variant="list"`**.

---

## Quick start

### CDN (HTML)

Load Polaris first, then Molaris:

```html
<script src="https://cdn.shopify.com/shopifycloud/polaris-2.js"></script>
<script
  src="https://cdn.jsdelivr.net/npm/@matitmui/molaris@1.0.3/dist/molaris.js"
  crossorigin="anonymous"
></script>

<m-text-field label="Title" tone="magic" indicator></m-text-field>
```

Pin a version. Optional SRI hashes: [`docs/SRI.md`](./docs/SRI.md).

### npm (ESM)

```bash
npm install @matitmui/molaris
```

```html
<script src="https://cdn.shopify.com/shopifycloud/polaris-2.js"></script>
```

```js
import '@matitmui/molaris';
// elements auto-define as m-* unless:
// globalThis.MolarisConfig = { autoDefine: false };
```

Wait on `Molaris.ready` if you need Polaris parts to be defined first.

### React (JavaScript)

No wrappers — use custom elements directly. For JSX types:

```jsonc
// jsconfig.json
{
  "compilerOptions": {
    "checkJs": true,
    "jsx": "react-jsx",
    "types": ["@matitmui/molaris/jsx"],
  },
}
```

```jsx
import '@matitmui/molaris';

export function Example() {
  return <m-text-field label="Title" tone="magic" indicator />;
}
```

---

## Components

| Element                                                                               | Role                                                                                                  |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `m-tone-context`                                                                      | Inherit tone into nested fields                                                                       |
| `m-banner`                                                                            | Banner twin; magic / registered tones; icons follow admin vs admin-next                               |
| `m-text-field` / `m-text-area` / `m-email-field` / `m-url-field` / `m-password-field` | Text-like fields (`autocomplete` defaults to `off`)                                                   |
| `m-number-field` / `m-money-field`                                                    | Numeric / currency                                                                                    |
| `m-color-field` / `m-date-field`                                                      | Color (optional eyedropper) / date                                                                    |
| `m-checkbox`                                                                          | Checkbox with tone + loading                                                                          |
| `m-text` / `m-link`                                                                   | Typography; Molaris adds `line-clamp`                                                                 |
| `m-select`                                                                            | Select; optional `face` slot (swatch / thumbnail before the value)                                    |
| `m-select-trigger`                                                                    | Select look-alike that opens your surface (`command-for` → modal / popover); `face` slot + `commit()` |
| `m-search-field`                                                                      | Search + optional filter chips / `controls` combobox                                                  |
| `m-choice-list`                                                                       | Choice list; `variant="list"` for filter menus (s-menu layout)                                        |
| `m-popover`                                                                           | Anchored top-layer popover (`trigger="click"` or `"hover"`, controlled `open`, command protocol)      |
| `m-card`                                                                              | Card (heading, header actions, footer) — Polaris 2 dropped Card                                       |
| `m-badge` / `m-progress`                                                              | Status / progress                                                                                     |
| `m-clickable-chip` / `m-clickable-chip-group`                                         | Chips + segmented groups                                                                              |

Register a custom tone for every element:

```js
Molaris.registerTone('brand', {
  surface: '#f3e8ff',
  accent: '#7c3aed',
  badge: 'magic',
});
```

---

## Runtime API

Exposed as `globalThis.Molaris` and package exports:

| Member                             | Description                                     |
| ---------------------------------- | ----------------------------------------------- |
| `Molaris.version`                  | Package version string                          |
| `Molaris.ready`                    | `Promise<boolean>` — Polaris `s-icon` available |
| `Molaris.define(prefix?)`          | Register tags (default prefix `m`)              |
| `Molaris.registerTone(name, spec)` | Add / replace a shared tone                     |
| `Molaris.tones`                    | Registered tone names                           |

Config before load: `globalThis.MolarisConfig = { autoDefine?, prefix?, currencyCode? }`.

---

## Shopify theme

Replace local `molaris-*.js` assets with the CDN script (or an import map to the ESM build). Guide: [`docs/THEME_INTEGRATION.md`](./docs/THEME_INTEGRATION.md).

---

## Develop

```bash
npm install
npm run dev          # playground
npm run ci           # lint, typecheck, tests, build, size budget
npm run publish:npm  # interactive publish (Automation token)
```

More: [`docs/CONCEPTS.md`](./docs/CONCEPTS.md) · [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) · [`docs/RELEASE.md`](./docs/RELEASE.md) · [`docs/PAGES.md`](./docs/PAGES.md) · [`docs/MIGRATION.md`](./docs/MIGRATION.md) · [`docs/ADDING-A-COMPONENT.md`](./docs/ADDING-A-COMPONENT.md) · [`CONTRIBUTING.md`](./CONTRIBUTING.md)

---

## License

[MIT](./LICENSE) © matitmui

Polaris (`polaris-2.js`) remains Shopify’s; load it from Shopify’s CDN and follow their terms for your use case.

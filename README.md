# Molaris

Companion web components (`m-*`) for Shopify Polaris web components (`s-*` / `polaris.js`). Load Polaris first, then Molaris.

```html
<script src="https://cdn.shopify.com/shopifycloud/polaris.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@matitmui/molaris@1.0.0-rc.1/dist/molaris.js"></script>

<m-text-field label="Title" tone="magic" indicator></m-text-field>
```

Package: **`@matitmui/molaris@1.0.0-rc.1`** · License: **MIT** · See [`docs/RELEASE.md`](./docs/RELEASE.md) and [`docs/SRI.md`](./docs/SRI.md).

## Docs

- Playground (side-by-side `s-*` / `m-*`): `npm run dev` → http://localhost:5173
- Component API: [`docs/components/`](./docs/components/)
- Architecture: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- Theme swap (CDN / import map): [`docs/THEME_INTEGRATION.md`](./docs/THEME_INTEGRATION.md)

## JSX types (plain JS React)

```jsonc
// jsconfig.json
{
  "compilerOptions": {
    "checkJs": true,
    "jsx": "react-jsx",
    "types": ["@matitmui/molaris/jsx"]
  }
}
```

## Custom Elements Manifest

`custom-elements.json` is generated on `npm run build:lib` (also copied to `dist/`).

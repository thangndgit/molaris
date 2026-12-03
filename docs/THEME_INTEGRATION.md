# Theme integration

Replace the theme’s local `molaris-*.js` assets with the published CDN build (or an import map to the ESM package).

## Option A — classic script (simplest)

In the layout / playground block, load Polaris first, then Molaris:

```html
<script src="https://cdn.shopify.com/shopifycloud/polaris-2.js"></script>
<script
  src="https://cdn.jsdelivr.net/npm/@matitmui/molaris@1.0.1-next.0/dist/molaris.js"
  crossorigin="anonymous"
></script>
```

Pin a version. After each release, update the URL (and SRI from [`SRI.md`](./SRI.md)).

Then **remove** (or stop loading) these theme assets:

- `assets/molaris-2.js` and every `assets/molaris-*.js` module it imported
- `@theme/molaris-*` entries from `snippets/import-map.liquid`

Keep the playground Liquid only if you still want an in-theme bench; otherwise use the docs site (`npm run dev` / GitHub Pages).

## Option B — import map → ESM

If the theme already uses an import map, point a single specifier at the package entry instead of many `@theme/molaris-*` URLs:

```html
<script type="importmap">
{
  "imports": {
    "@matitmui/molaris": "https://cdn.jsdelivr.net/npm/@matitmui/molaris@1.0.1-next.0/dist/esm/index.js"
  }
}
</script>
<script type="module">
  import '@matitmui/molaris';
</script>
```

Tree-shaken per-component imports are available under `dist/esm/components/…` for apps that call `define()` themselves; for Shopify themes the full entry is usually fine.

## Checklist

1. Polaris script loads **before** Molaris.
2. No duplicate `customElements.define` of the same `m-*` tags from old assets.
3. Smoke-test: `<m-text-field label="Title" tone="magic" indicator>` renders next to an `s-text-field`.
4. Optional: `window.MolarisConfig = { currencyCode: 'VND' }` before the Molaris script for money fields.

# Release

## First RC (`1.0.0-rc.0`)

1. Log in to npm (needs publish rights on `@matitmui`):

   ```bash
   npm login
   ```

2. From repo root:

   ```bash
   npm run sync-version
   npm run ci
   npm run sri
   npm publish --access public --tag rc
   ```

   Local publishes cannot attach npm provenance (that needs GitHub Actions OIDC). CI release uses `--provenance` via `publishConfig`.

3. Verify CDN:

   Open `examples/cdn/index.html` after jsDelivr indexes the version  
   (`https://cdn.jsdelivr.net/npm/@matitmui/molaris@1.0.0-rc.0/dist/molaris.js`).

4. Verify React:

   ```bash
   cd examples/react-vite
   npm install
   npm run dev
   ```

## Ongoing (Changesets)

- `npx changeset` on feature branches
- Merge to `main` → release workflow opens a version PR or publishes
- Pre mode is active (`rc` tag). Exit with `npx changeset pre exit` before a stable `1.0.0`.

## SRI

After each build/publish, `npm run sri` writes `docs/SRI.md` with `sha384-…` for the IIFE bundle.

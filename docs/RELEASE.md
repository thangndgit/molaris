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

   Do **not** pass `--provenance` from a laptop — that only works in GitHub Actions (OIDC). The `release` script adds provenance in CI.

3. Verify CDN (jsDelivr npm mirror; prefer this over `gh/` for published packages):

   ```
   https://cdn.jsdelivr.net/npm/@matitmui/molaris@<version>/dist/molaris.js
   https://cdn.jsdelivr.net/npm/@matitmui/molaris@<version>/dist/esm/index.js
   ```

   Open `examples/cdn/index.html` after jsDelivr indexes the version.

4. Verify React:

   ```bash
   cd examples/react-vite
   npm install
   npm run dev
   ```

## Dist-tags

- Publish RCs with `--tag rc`.
- npm **About / repository link** follows the version on the **`latest`** tag. If `latest` is still an older RC (e.g. `1.0.0-rc.0` with a dead GitHub URL), either:

  ```bash
  npm dist-tag add @matitmui/molaris@1.0.0-rc.1 latest
  ```

  or publish the next RC and also point `latest` at it when you are ready.

## Ongoing (Changesets)

- `npx changeset` on feature branches
- Merge to `main` → release workflow opens a version PR or publishes
- Pre mode is active (`rc` tag). Exit with `npx changeset pre exit` before a stable `1.0.0`.
- Playground deploys on push to `main` — see [`PAGES.md`](./PAGES.md).

## SRI

After each build/publish, `npm run sri` writes `docs/SRI.md` with `sha384-…` for the IIFE bundle.

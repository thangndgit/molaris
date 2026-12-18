# Release

## Stable (`1.0.0` and later)

1. Bump with Changesets (not in pre mode):

   ```bash
   npx changeset                 # describe the change
   npx changeset version         # bumps package.json + CHANGELOG
   npm run sync-version          # VERSION + CDN pins in docs/examples
   ```

2. Build, verify, publish (interactive — preferred from a laptop):

   ```bash
   npm run ci
   npm run publish:npm
   ```

   Choose tag **`latest`** for a stable release (script defaults to `latest` when the version has no `-` prerelease suffix).

   Manual equivalent:

   ```bash
   npm run sync-version
   npm run build:lib
   npm run sri
   npm publish --access public --tag latest
   ```

   Do **not** enable provenance from a laptop — that only works in GitHub Actions (OIDC). The Release workflow sets `NPM_CONFIG_PROVENANCE=true` for CI publishes.

3. Verify CDN (jsDelivr npm mirror):

   ```
   https://cdn.jsdelivr.net/npm/@matitmui/molaris@1.0.0/dist/molaris.js
   https://cdn.jsdelivr.net/npm/@matitmui/molaris@1/dist/molaris.js
   https://cdn.jsdelivr.net/npm/@matitmui/molaris@1.0.0/dist/esm/index.js
   ```

   Open `examples/cdn/index.html` after jsDelivr indexes the version.

4. Verify React example:

   ```bash
   cd examples/react-vite
   npm install
   npm run dev
   ```

5. Commit the version bump + `docs/SRI.md`, push `main` (Pages redeploys the docs site).

## Prereleases (optional)

Only if you re-enter pre mode (`npx changeset pre enter rc`):

- Publish with `--tag rc` (script defaults to `rc` when `package.json` version contains `-`).
- Exit before the next stable: `npx changeset pre exit`, then `npx changeset version`.

## Dist-tags

| Tag      | Use                                         |
| -------- | ------------------------------------------- |
| `latest` | Stable installs (`npm i @matitmui/molaris`) |
| `rc`     | Prereleases only                            |

npm **About / repository link** follows the version on **`latest`**.

## Ongoing (Changesets)

- `npx changeset` on feature branches
- Merge to `main` → bump with `changeset version` + `npm run publish:npm`, or use the manual **Release** workflow when `NPM_TOKEN` is configured
- Playground deploys on push to `main` — see [`PAGES.md`](./PAGES.md)

## SRI

After each build/publish, `npm run sri` writes `docs/SRI.md` with `sha384-…` for the IIFE bundle. `npm run sync-version` keeps CDN version pins in README, theme docs, docs-site HTML, and examples aligned with `package.json`.

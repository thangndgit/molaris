# Contributing

## Setup

```bash
npm ci
npm run dev          # docs site (Vite): home + /playground/
```

Requires Node 20+. Polaris loads from the Shopify CDN at runtime (`polaris-2.js`).

## Checks

```bash
npm run lint
npm run typecheck
npm run test:chrome
npm run build:lib
npm run ci           # full gate used in GitHub Actions
```

## Source of truth

- **Library:** `src/` (TypeScript → Vite IIFE + ESM).
- **Polaris props/icons:** `reference/polaris/` (do not ship).

Do not copy or vendor `polaris-2.js`. Keep token CSS on `p(name, fallback)` with `§` placeholders — never hardcode the Polaris build suffix.

## Docs and API

- **Static site:** `scripts/build-docs-site.mjs` writes `docs-site/` (dev) or `docs-dist/` (`--dist`) from `scripts/docs/*`, `custom-elements.json`, and `reference/polaris/polaris-props.json`.
- Component API markdown under `docs/components/` is generated (`npm run generate:types` after `build:lib`).
- Adding a component: [`docs/ADDING-A-COMPONENT.md`](./docs/ADDING-A-COMPONENT.md). Concepts: [`docs/CONCEPTS.md`](./docs/CONCEPTS.md). Architecture: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).
- Playground: `docs-site/playground/` (`components/`, `catalog.js`, `shared.js`). Prefer English sample copy. Mark Molaris-only props with `mOnly` / `mOnlyValues`; wording is “Molaris adds…”, never disparaging Polaris.
- After a version bump: `npm run sync-version` (keeps `src/version.ts` + CDN pins in README/docs/examples). Publish with `npm run publish:npm`.

## Behavior changes

Document-only work must not change component visuals or behavior. If you find a bug:

1. Report it first.
2. Fix it in its own commit.
3. Add a playground preset that shows the bug/fix.

## PRs

- Keep commits focused (one concern each when possible).
- Run `npm run ci` before opening a PR.
- License is MIT.

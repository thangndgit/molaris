# GitHub Pages (docs site)

The docs site builds to `docs-dist/` (`npm run build:docs`) and deploys on every push to `main` via [`.github/workflows/pages.yml`](../.github/workflows/pages.yml).

| Path | Page |
|---|---|
| `/` | Landing |
| `/getting-started.html` | Install (CDN, npm, React, theme) |
| `/concepts.html` | Tokens, tones, scrollbars, Index filters |
| `/playground/` | Side-by-side Polaris / Molaris playground |
| `/api/` | Generated component API markdown |
| `/changelog.html` | Changelog |

## One-time enable

1. Repo **Settings → Pages**
2. **Source:** GitHub Actions (not “Deploy from a branch”)
3. Push to `main` (or run the **GitHub Pages** workflow → **Run workflow**)
4. Site URL: `https://thangndgit.github.io/molaris/`
5. Playground: `https://thangndgit.github.io/molaris/playground/`

## Local check

```bash
npm run build:lib
npm run build:docs
npx serve docs-dist
```

Asset paths use relative `./` (`vite.docs.config.ts` `base: './'`), so the site works under `/molaris/`.

## Notes

- Polaris loads from Shopify CDN (`polaris-2.js`); Pages only hosts Molaris + the docs/playground shell.
- `concepts.html` / `changelog.html` are generated from `docs/CONCEPTS.md` and `CHANGELOG.md` by `scripts/build-docs-pages.mjs`.

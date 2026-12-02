# GitHub Pages (playground)

The docs site builds to `docs-dist/` (`npm run build:docs`) and deploys on every push to `main` via [`.github/workflows/pages.yml`](../.github/workflows/pages.yml).

## One-time enable

1. Repo **Settings → Pages**
2. **Source:** GitHub Actions (not “Deploy from a branch”)
3. Push to `main` (or run the **GitHub Pages** workflow → **Run workflow**)
4. Site URL: `https://thangndgit.github.io/molaris/`

Optional: Settings → General → **Website** / About → homepage = that URL (or run `gh repo edit --homepage https://thangndgit.github.io/molaris`).

## Local check

```bash
npm run build:lib
npm run build:docs
npx serve docs-dist
```

Asset paths use relative `./` (`vite.docs.config.ts` `base: './'`), so the site works under `/molaris/`.

## Notes

- Polaris loads from Shopify CDN (`polaris-2.js`); Pages only hosts Molaris + the playground shell.
- Until the seed-sync commit is on `main`, Pages still serves the older playground.

# Locked decisions

| Decision        | Choice                                              |
| --------------- | --------------------------------------------------- |
| Package name    | `@matitmui/molaris`                                 |
| License         | MIT                                                 |
| Author language | TypeScript                                          |
| Bundler         | Vite (IIFE CDN + preserve-modules ESM)              |
| Docs            | Vite static site (`docs-site/`); Storybook deferred |
| Peer            | Polaris on the page; zero npm runtime deps          |

## Approved API fixes for Phase 3 (option C)

Recorded in `docs/MIGRATION.md` when implemented:

1. ~~`<m-select>` native `required`~~ — reverted: seed is source of truth (`aria-required` only)
2. ~~Field hosts install `oninput` / `onchange` via `static events`~~ — reverted: no `static events` on `MolarisInputField` / `MSelect` (seed)
3. ~~`<m-password-field>` default `autocomplete` → `current-password`~~ — reverted: inherits `'on'` (seed)
4. Align version banner / `VERSION` (no more header drift)

# Migration notes

Behavior source of truth is `molaris-seed/` (v0.8.0). The TypeScript library mirrors seed unless packaging/tooling requires otherwise.

## Seed sync (`molaris-seed` → library `1.0.2`)

| Change                    | Before (library)                        | After                                                        | Why                      |
| ------------------------- | --------------------------------------- | ------------------------------------------------------------ | ------------------------ |
| Polaris CDN docs          | `polaris.js`                            | `polaris-2.js`                                               | Seed / Polaris 2 runtime |
| `m-popover`               | absent                                  | New (controlled `open`, anchor, placement, command protocol) | Seed                     |
| `m-choice-list`           | absent                                  | New (`variant="list"` + form-associated twin)                | Seed                     |
| `m-search-field`          | Clear only                              | Slots `chips`/`pending`, `controls`, `pendingcancel`         | Seed                     |
| Chip `disclosure`         | Prop + chevron                          | **Removed**                                                  | Seed                     |
| Chip protocols            | —                                       | `EXPANDED` / `OWNER_DISABLED` / `SEGMENT`                    | Seed                     |
| Field anchors             | —                                       | `ANCHOR` / `anchorBox()`                                     | Seed                     |
| Badge `size` styling      | Large CSS applied                       | Accepted, ignored (admin-next)                               | Seed                     |
| Badge auto/neutral wash   | Missing                                 | Restored                                                     | Seed                     |
| Banner lead/`s-paragraph` | Whitespace between                      | Adjacent (no text node)                                      | Seed                     |
| Core token detect         | Loose regex; no computed-style fallback | Seed regex + `getComputedStyle` fallback                     | Seed                     |

## Reverted Phase 3 API experiments (now match seed)

| Change                                                  | Reverted to seed                                                                         |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Select native `required`                                | `aria-required` only                                                                     |
| Field/`m-select` `static events` (`oninput`/`onchange`) | No `on*` props from `static events`                                                      |
| Default `autocomplete`                                  | `'off'` on every field since 1.0.2 (not `current-password`); set the attribute to opt in |

## Library-only packaging (not seed behavior)

| Change                                                            | Why                     |
| ----------------------------------------------------------------- | ----------------------- |
| Single `VERSION` from `package.json` / `src/version.ts`           | No banner/runtime drift |
| Warn once if a second Molaris copy with a different version loads | Safer double-load       |

## Package layout

- Seed (behavior source): `molaris-seed/`
- Polaris reference (not shipped): `reference/polaris/`
- Library: `src/internal/*`, `src/components/<name>/<name>.ts`
- Entry: `src/index.ts` (IIFE `dist/molaris.js` + ESM `dist/esm/`)

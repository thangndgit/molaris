# Migration notes

## Migrating from 1.0.3 to 1.0.4

No API changes. Update the CDN or npm version. Two looks change:

- `m-checkbox` no longer draws a corner badge when `indicator` is set (it was never one of its attributes). Drop `indicator` from checkboxes; mark AI-ticked options with `tone="magic"`.
- While a field shows suggestion buttons, its suffix (such as a unit) stays visible. If your layout relied on it hiding, nothing else is needed: the other end controls still step aside.

## Migrating from 1.0.2 to 1.0.3

No breaking changes. Update the CDN or npm version, then remove workarounds you no longer need.

## New

- Suggestions on every field and on `m-select` / `m-select-trigger` (not on checkbox or chips):
  `<m-text-field label="Title" tone="magic" suggested value="...">` or `field.suggest('Linen overshirt')`.
  Events: `suggestionaccept` (`detail.edited` true when the user typed over it), cancelable `suggestiondismiss`.
  Neither fires `input` or `change`. Pair with `tone="magic"`.
- `m-select-trigger popup="listbox"` commits a single-pick `m-choice-list` / `s-choice-list` in its surface on its own.

## Remove these workarounds

- Your own `change` listener + `commit()` on a select-trigger listbox (the vendor-search kind): delete it, or it commits twice.
- Toggling `selected` on `s-choice` elements whenever you set `m-choice-list` `values`: no longer needed.
- `s-text-area` used instead of `m-text-area` to keep `rows`: switch back to `m-text-area`.
- Accept/reject buttons drawn in the `accessory` slot plus a `::part(field)` dashed outline, and dropping `suffix` while suggested: replace with `suggested` / `suggest()`.

## Behavior changes to know

- `m-text-area` no longer grows with its value; it keeps `rows` lines and scrolls. Set a larger `rows` where you relied on growth.
- A suggested field hides its suffix, trailing controls, accessory and counter until the suggestion is settled.

---

Behavior source of truth is `molaris-seed/` (v0.8.0). The TypeScript library mirrors seed unless packaging/tooling requires otherwise.

## Seed sync (`molaris-seed` → library `1.0.4`)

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

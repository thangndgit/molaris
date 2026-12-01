# Migration notes

Changes relative to the theme prototype (`prototype/molaris-*.js`).

Public API stays identical unless listed below.

## Implemented (Phase 3)

| Change | Before | After | Why |
|---|---|---|---|
| Select `required` | `aria-required` only | Also sets native `<select>.required` | Constraint Validation parity with text fields / Polaris |
| Field `input` / `change` | Events dispatched; no `on*` props | `static events = ['input', 'change']` on `MolarisInputField` and `MSelect` | JSX / property handler parity with `m-banner` |
| Password `autocomplete` | Default `'on'` | Default `'current-password'` | Closer to Polaris password field |
| Version strings | Header `v0.4.0` vs runtime `0.6.0` | Single `VERSION` from `src/version.ts` / package (`0.0.0` until release) | No drift |
| Double-load | Silent skip of already-defined tags | Same skip + **warn once** if `globalThis.Molaris.version` mismatches | Target architecture |

## Package layout

- Prototype sources: `prototype/`
- Library: `src/internal/*`, `src/components/<name>/<name>.ts`
- Entry: `src/index.ts` (IIFE `dist/molaris.js` + ESM `dist/esm/`)

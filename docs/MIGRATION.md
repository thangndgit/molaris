# Migration notes

Changes relative to the theme prototype (`molaris-canvas-theme-*/assets/molaris-*.js`).

Public API stays identical unless listed below.

## Planned (Phase 3) — approved

| Change | Before | After | Why |
|---|---|---|---|
| Select `required` | `aria-required` only | Also sets native `<select>.required` | Constraint Validation parity with text fields / Polaris |
| Field `input` / `change` | Events dispatched; no `on*` props | `static events = ['input', 'change']` → `oninput` / `onchange` | JSX / property handler parity with `m-banner` |
| Password `autocomplete` | Default `'on'` | Default `'current-password'` | Closer to Polaris password field |
| Version strings | Header `v0.4.0` vs runtime `0.6.0` | Single `VERSION` from package | No drift |

## Implemented

_(none yet — scaffold only)_

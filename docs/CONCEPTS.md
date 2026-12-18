# Concepts

Tokens, tones, and shared primitives that every `m-*` element relies on. Companion reading: [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Field states

Text inputs, selects, `m-color-field`, `m-date-field` and `m-checkbox` share the same Molaris additions on top of Polaris field behavior:

| State                   | Attribute                      | Where                                    |
| ----------------------- | ------------------------------ | ---------------------------------------- |
| AI or semantic emphasis | `tone` (incl. `magic`)         | Fields, banner, badge, chip, progress    |
| Value changed           | `indicator`, `indicator-label` | Text-like fields, color and date pickers |
| Waiting on work         | `loading`                      | Fields, badge, chip, checkbox            |

Polaris `error` and `details` still win visually over tone and indicator. `m-tone-context` sets tone for every field inside it without adding layout.

## Line clamp

`m-text` and `m-link` add `line-clamp` (whole lines, at least 1). Without it the element wraps in full, like `s-text` or `s-link`. Clamping uses the same inline-box technique as `s-heading` and `s-paragraph`, so long product names stay on one line in table cells and flex rows. See `src/internal/clamp.ts`.

## Links and overlays

`m-link` matches `s-link`: with `href` it navigates; without it behaves as a button.

- **`commandFor`** — sends a command to another element (same as Polaris), e.g. open a popover.
- **`interestFor`** — on hover or focus, sends `--show` to the target (typically `s-tooltip`); on leave, `--hide` on the next frame; Escape hides the target.

## Tokens

Polaris CSS custom properties carry a build suffix (`--p-color-bg-surface-6e076`). Molaris source CSS uses `§` as a placeholder; `p(name, fallback)` emits `var(--p-<name>§, <fallback>)`. The suffix is detected from adopted / document stylesheets, then constructable sheets rebuild in place.

## Tones

Built-ins: `info`, `success`, `warning`, `critical`, `magic`. `registerTone(name, spec)` adds or replaces a tone for every Molaris element and rebuilds the tone sheet.

## Scrollbars

Molaris matches Polaris’s internal scroll box with **native** scrollbars styled in CSS — not a JavaScript scrollbar.

### Technique

`scrollbarCss(selector, { spacious = false })` returns a CSS fragment for a scroll container. Use it inside a `defineSheet` source so token `§` placeholders resolve through the same sheet pipeline as other Molaris styles.

```js
import { defineSheet, scrollbarCss } from '@matitmui/molaris';
// or from the core module when extending the package

defineSheet(
  'my-scroll',
  () => `
  .panel { overflow: auto; }
  ${scrollbarCss('.panel')}
`,
);
```

### Browser behavior

| Engine               | Mechanism                                     |
| -------------------- | --------------------------------------------- |
| Chrome, Edge, Safari | `::-webkit-scrollbar`, `-thumb`, `-corner`    |
| Firefox              | `scrollbar-width: thin` and `scrollbar-color` |

The thumb is rounded and inset in a transparent track. The scroll area keeps `scrollbar-color: initial` so Chrome still honors `::-webkit-scrollbar` (Chrome ignores those pseudo-elements once `scrollbar-color` is set to a color). Smooth scrolling applies unless the user prefers reduced motion. Custom styling only applies when `(pointer: fine)` matches; touch devices keep native overlay scrollbars.

### Token states

Thumb colors come from `color-scrollbar-thumb-*` tokens (via `p()` with literal fallbacks). The active color lives on the registered custom property `--m-scroll-thumb` and fades over 150ms:

| State                          | Token                            |
| ------------------------------ | -------------------------------- |
| Default                        | `color-scrollbar-thumb-bg`       |
| Scroll area hovered or focused | `color-scrollbar-thumb-bg-hover` |
| Thumb hovered                  | `color-scrollbar-thumb-hover`    |
| Thumb pressed                  | `color-scrollbar-thumb-active`   |

### Sizes

| Size           | Track | Inset | Used by                                                                 |
| -------------- | ----- | ----- | ----------------------------------------------------------------------- |
| Base (default) | 10px  | 3px   | `m-text-area` `<textarea>` (track also inset by `space-050` top/bottom) |
| Spacious       | 16px  | 6px   | `m-popover` `.scroll` (matches `s-popover`)                             |

Forced-colors mode uses a 5px inset on the thumb border.

### Where Molaris uses it

- **`m-popover`** — spacious scrollbar on the content scroll area (Polaris parity, not a Molaris addition).
- **`m-text-area`** — base scrollbar on the textarea (Polaris parity, not a Molaris addition).

## Index search filters

`m-search-field` can host Index-style filter chips (`slot="chips"` / `slot="pending"`) with:

| Attribute        | Values                     | Default  | Notes                                                                                            |
| ---------------- | -------------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `filterOverflow` | `scroll` or `wrap`         | `scroll` | Scroll: one line, sideways scroll, faded edges, `contain: inline-size`. Wrap: field grows.       |
| `clearButton`    | `auto`, `focus`, or `none` | `auto`   | Auto matches `s-search-field` for the query, and with filters also while focused / popover open. |

Clearing fires cancelable `clear`; unless prevented, pending is canceled and each removable chip gets `remove`. Apps that re-render filters should handle `clear` and drop them together.

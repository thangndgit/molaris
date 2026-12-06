# `<m-badge>`

Status badge with optional icon and loading.

**Class:** `MBadge`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `tone` | `tone` | `string` | `auto` | The color. `magic` marks something AI made. Accepts: `auto`, `neutral`, `info`, `success`, `caution`, `warning`, `critical`, `magic`. |
| `color` | `color` | `string` | `base` | The text color within the tone. Accepts: `base`, `subdued`. |
| `size` | `size` | `string` | `base` | The size. Accepts: `base`, `large`, `large-100`. |
| `icon` | `icon` | `string` | — | An icon before the text. Accepts: A Polaris icon name. |
| `loading` | `loading` | `boolean` | `false` | Freezes the element while work runs: it dims under a sheen, ignores input and sets `aria-busy`. |

## Events

_None_

## Methods

_None_

## Slots

- `(default)`: Label text.

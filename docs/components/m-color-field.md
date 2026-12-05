# `<m-color-field>`

Color field with picker and optional eyedropper.

**Class:** `MColorField`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — |  |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | — |  |
| `name` | `name` | `string` | — |  |
| `value` | `value` | `string` | — |  |
| `default-value` | `defaultValue` | `string` | — |  |
| `placeholder` | `placeholder` | `string` | — |  |
| `disabled` | `disabled` | `boolean` | — |  |
| `read-only` | `readOnly` | `boolean` | — |  |
| `required` | `required` | `boolean` | — |  |
| `details` | `details` | `string` | — |  |
| `error` | `error` | `string` | — |  |
| `autocomplete` | `autocomplete` | `string` | — |  |
| `tone` | `tone` | `string` | — |  |
| `indicator` | `indicator` | `boolean` | — |  |
| `indicator-label` | `indicatorLabel` | `string` | — |  |
| `loading` | `loading` | `boolean` | — |  |
| `suggested` | `suggested` | `boolean` | — |  |
| `alpha` | `alpha` | `boolean` | — |  |
| `eyedropper` | `eyedropper` | `boolean` | `false` | Adds an eyedropper button that picks a color from the screen. It shows only where the browser supports the EyeDropper API (Chrome and Edge on desktop). |
| `background` | `background` | `string` | — | Sets host CSS custom property --m-tone-field-bg. |
| `border-color` | `borderColor` | `string` | — | Sets host CSS custom property --m-tone-border. |
| `indicator-color` | `indicatorColor` | `string` | — | Sets host CSS custom property --m-tone-badge-fg. |

## Events

- `input`
- `change`
- `focus`
- `blur`
- `suggestionaccept`
- `suggestiondismiss`

## Slots

_None_

## Behavior

- Eyedropper (Molaris): opt-in trailing EyeDropper control when the API is available (eyedropper attribute).

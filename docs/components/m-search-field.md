# `<m-search-field>`

Search field with clear, optional filter chips, and combobox controls.

**Class:** `MSearchField`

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
| `icon` | `icon` | `string` | — |  |
| `controls` | `controls` | `string` | — |  |
| `filter-overflow` | `filterOverflow` | `string` | — |  |
| `clear-button` | `clearButton` | `string` | — |  |
| `max-length` | `maxLength` | `number` | `Infinity` |  |
| `min-length` | `minLength` | `number` | `0` |  |
| `background` | `background` | `string` | — | Sets host CSS custom property --m-tone-field-bg. |
| `border-color` | `borderColor` | `string` | — | Sets host CSS custom property --m-tone-border. |
| `indicator-color` | `indicatorColor` | `string` | — | Sets host CSS custom property --m-tone-badge-fg. |

## Events

- `pendingcancel`
- `clear`
- `input`
- `change`
- `focus`
- `blur`
- `suggestionaccept`
- `suggestiondismiss`

## Slots

- `accessory`: Trailing accessory controls.
- `chips`: Applied filter chips / chip groups.
- `pending`: Filter being built (e.g. Vendor is).

## Behavior

- filterOverflow (Molaris): `scroll` (default) keeps filters + query on one sideways-scrolling line with faded edges; `wrap` grows the field.
- clearButton (Molaris): `auto` | `focus` | `none`. Clearing fires cancelable `clear`, then pendingcancel / chip remove unless prevented.

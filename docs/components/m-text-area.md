# `<m-text-area>`

Multiline text field.

**Class:** `MTextArea`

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
| `rows` | `rows` | `number` | `2` |  |
| `max-length` | `maxLength` | `number` | `Infinity` |  |
| `min-length` | `minLength` | `number` | `0` |  |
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

- Scrollbar matches Polaris (`s-text-area`): thin rounded thumb with token colors and hover states on the textarea (base size). This is parity, not a Molaris addition.

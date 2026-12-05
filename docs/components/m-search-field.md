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
| `suggested` | `suggested` | `boolean` | `false` | Marks the value as a suggestion the user has not taken yet, such as an AI fill. The border turns dashed and two buttons replace the end of the box: accept (keeps the value, fires suggestionaccept) and dismiss (fires suggestiondismiss, then puts back the earlier value after suggest()). Editing the value also accepts it. Both clear the attribute. Hidden while disabled, read-only or loading. |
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

- `pendingcancel`: A half-typed filter (a key without a value) was dropped.
- `clear`: The clear button was pressed. Cancelable: cancel it to keep the query and filters; otherwise every removable chip fires remove.
- `input`: Each change to the value as the user types or picks.
- `change`: The value was committed: on blur after typing, or right after a pick.
- `focus`: The field got focus.
- `blur`: The field lost focus.
- `suggestionaccept`: The suggestion was taken: the accept button was pressed, or the user edited the value (detail.edited is true). Fires no input or change.
- `suggestiondismiss`: The dismiss button was pressed. Cancelable: unless cancelled, suggested clears and, after suggest(), the earlier value comes back. Without suggest(), restore the value in this handler.

## Methods

- `focus(options?)`: Focuses the input.
- `blur()`: Removes focus.
- `select()`: Selects the text in the input.
- `suggest(value)`: Shows value as a suggestion: remembers the current value, sets the new one and sets suggested. Dismissing puts the remembered value back. Fires no input or change.

## Slots

- `accessory`: Trailing accessory controls.
- `chips`: Applied filter chips / chip groups.
- `pending`: Filter being built (e.g. Vendor is).

## Behavior

- filterOverflow (Molaris): `scroll` (default) keeps filters + query on one sideways-scrolling line with faded edges; `wrap` grows the field.
- clearButton (Molaris): `auto` | `focus` | `none`. Clearing fires cancelable `clear`, then pendingcancel / chip remove unless prevented.

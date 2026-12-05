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
| `suggested` | `suggested` | `boolean` | `false` | Marks the value as a suggestion the user has not taken yet, such as an AI fill. The border turns dashed and two buttons replace the end of the box: accept (keeps the value, fires suggestionaccept) and dismiss (fires suggestiondismiss, then puts back the earlier value after suggest()). Editing the value also accepts it. Both clear the attribute. Hidden while disabled, read-only or loading. |
| `alpha` | `alpha` | `boolean` | — |  |
| `eyedropper` | `eyedropper` | `boolean` | `false` | Adds an eyedropper button that picks a color from the screen. It shows only where the browser supports the EyeDropper API (Chrome and Edge on desktop). |
| `background` | `background` | `string` | — | Sets host CSS custom property --m-tone-field-bg. |
| `border-color` | `borderColor` | `string` | — | Sets host CSS custom property --m-tone-border. |
| `indicator-color` | `indicatorColor` | `string` | — | Sets host CSS custom property --m-tone-badge-fg. |

## Events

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

_None_

## Behavior

- Eyedropper (Molaris): opt-in trailing EyeDropper control when the API is available (eyedropper attribute).

# `<m-checkbox>`

Checkbox with tone and loading.

**Class:** `MCheckbox`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — | The visible label. Also the accessible name, so set it even when you hide it. |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | `visible` | `exclusive` hides the label visually and keeps it for screen readers. Accepts: `visible`, `exclusive`. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | An accessible name when there is no visible text, or to replace it for screen readers. |
| `details` | `details` | `string` | — | Help text below the field, linked with `aria-describedby`. |
| `error` | `error` | `string` | — | An error message below the field. It also marks the field invalid and replaces `details`. |
| `required` | `required` | `boolean` | `false` | The form doesn't submit while it is empty. |
| `disabled` | `disabled` | `boolean` | `false` | Not editable, not focusable and not submitted. |
| `name` | `name` | `string` | — | The name the value is submitted under in a form. |
| `value` | `value` | `string` | `on` | The value submitted while checked. |
| `checked` | `checked` | `boolean` | `false` | Whether it is checked. |
| `default-checked` | `defaultChecked` | `boolean` | `false` | The starting checked state, restored when the form resets. |
| `indeterminate` | `indeterminate` | `boolean` | `false` | Shows a dash for a mixed state, such as a "select all" with some rows picked. |
| `default-indeterminate` | `defaultIndeterminate` | `boolean` | `false` | The starting mixed state, restored when the form resets. |
| `tone` | `tone` | `string` | `auto` | Colors the box when checked, and on hover. Use `magic` for boxes AI ticked. Accepts: `auto`, `info`, `success`, `warning`, `critical`, `magic`, or a tone from `Molaris.registerTone()`. |
| `loading` | `loading` | `boolean` | `false` | The box becomes a small spinner while work runs, and the row ignores presses (`aria-busy`). |

## Events

- `input`: Each change to the value as the user types or picks.
- `change`: The value was committed: on blur after typing, or right after a pick.

## Methods

- `focus(options?)`: Focuses the checkbox.
- `blur()`: Removes focus.

## Slots

_None_

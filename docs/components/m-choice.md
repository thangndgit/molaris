# `<m-choice>`

A radio that works on its own, without a list around it, and the item of m-choice-list. Choices with the same name group together wherever they sit. Molaris only.

**Class:** `MChoice`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — | The visible label. Also the accessible name, so set it even when you hide it. |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | `visible` | `exclusive` hides the label visually and keeps it for screen readers. Accepts: `visible`, `exclusive`. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | An accessible name when there is no visible text, or to replace it for screen readers. |
| `details` | `details` | `string` | — | Help text below the field, linked with `aria-describedby`. |
| `error` | `error` | `string` | — | An error under the choice, and a red circle. For a group, set it on the last choice. |
| `required` | `required` | `boolean` | `false` | On any choice of a group: the group is invalid (`valueMissing`) until one is checked. |
| `disabled` | `disabled` | `boolean` | `false` | Not editable, not focusable and not submitted. |
| `name` | `name` | `string` | — | Groups choices: the same name in the same document or shadow root, and the same form, is one group. Without it a choice stands alone. |
| `value` | `value` | `string` | `on` | The value submitted while checked. |
| `checked` | `checked` | `boolean` | `false` | Checked at first. Checking a choice, by click, keys or the property, unchecks the others in its group. |
| `default-checked` | `defaultChecked` | `boolean` | `false` | The starting checked state, restored when the form resets. |
| `tone` | `tone` | `string` | `auto` | Colors the circle when checked, and on hover. Use `magic` for an option AI picked. Accepts: `auto`, `info`, `success`, `warning`, `critical`, `magic`, or a tone from `Molaris.registerTone()`. |
| `loading` | `loading` | `boolean` | `false` | The circle becomes a small spinner while work runs, and the row ignores presses (`aria-busy`). The arrow keys skip it. |

## Events

- `input`: The user checked this choice.
- `change`: The user checked this choice.

## Methods

- `focus(options?)`: Focuses the choice.
- `blur()`: Removes focus.
- `group()`: The choices grouped with this one, itself included, in document order.

## Slots

- `(default)`: The label, like s-choice. Use it or the label attribute.
- `details`: Help text under the label.
- `selected-content`: Shown under the label only while the choice is checked.

## Behavior

- Choices with the same name (and form) are one group: only one is checked, a checked one cannot be unchecked by a click, the arrow keys move and select (skipping disabled and loading ones) and the group has one tab stop.
- required on any choice makes the group invalid until one is checked.

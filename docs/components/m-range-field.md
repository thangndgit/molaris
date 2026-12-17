# `<m-range-field>`

A slider with a number input beside it, in the look of the admin's sliders: a dotted rail filled up to the value, a round thumb that grows while it is dragged. One value, or a range with `dual`.

**Class:** `MRangeField`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — | The visible label. Also the accessible name, so set it even when you hide it. |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | `visible` | `exclusive` hides the label visually and keeps it for screen readers. Accepts: `visible`, `exclusive`. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | An accessible name when there is no visible text, or to replace it for screen readers. |
| `name` | `name` | `string` | — | The name the value is submitted under in a form. |
| `value` | `value` | `string` | — | The current value. Setting it replaces what the user typed. |
| `min` | `min` | `number` | `0` | The lowest value the form accepts. Accepts: A number. |
| `max` | `max` | `number` | `100` | The highest value the form accepts. Accepts: A number. |
| `step` | `step` | `number` | `1` | How much the arrow keys and step buttons change the value. Accepts: A number. |
| `prefix` | `prefix` | `string` | — | Text before the value inside the field, such as a unit. |
| `suffix` | `suffix` | `string` | — | Text after the value inside the field, such as a unit. |
| `number-input` | `numberInput` | `string` | `visible` |  |
| `output` | `output` | `boolean` | — |  |
| `dual` | `dual` | `boolean` | — |  |
| `marks` | `marks` | `string` | — |  |
| `disabled` | `disabled` | `boolean` | `false` | Not editable, not focusable and not submitted. |
| `required` | `required` | `boolean` | `false` | The form doesn't submit while it is empty. |
| `details` | `details` | `string` | — | Help text below the field, linked with `aria-describedby`. |
| `error` | `error` | `string` | — | An error message below the field. It also marks the field invalid and replaces `details`. |
| `tone` | `tone` | `string` | `auto` | Washes the field in a tone. Use `magic` for values AI filled in. Accepts: `auto`, `info`, `success`, `warning`, `critical`, `magic`, or a tone from `Molaris.registerTone()`. |

## Events

- `input`: The value changed while dragging or typing.
- `change`: The value was committed: the slider was released or the typed number confirmed.
- `invalid`: A typed value could not be read; the last value came back.

## Methods

_None_

## Slots

_None_

## Behavior

- `min`, `max`, `step`, `prefix`, `suffix`, `number-input="hidden"`, `tone`, `output` (value above the thumb while dragging), `marks` and `dual` (two thumbs, value "start,end").
- Typed values stay in range and snap to the step; ↑/↓ step (Shift for ten). `valueAsNumber`, `valueStart` and `valueEnd` read it as numbers.

# `<m-button-select>`

Pick one option from a few: a row of segmented buttons while they fit, a select when they do not. Options are s-option or option children, like s-select. Molaris only.

**Class:** `MButtonSelect`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — | The visible label. Also the accessible name, so set it even when you hide it. |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | `visible` | `exclusive` hides the label visually and keeps it for screen readers. Accepts: `visible`, `exclusive`. |
| `name` | `name` | `string` | — | The name the value is submitted under in a form. |
| `value` | `value` | `string` | — | The current value. Setting it replaces what the user typed. |
| `disabled` | `disabled` | `boolean` | `false` | Not editable, not focusable and not submitted. |
| `required` | `required` | `boolean` | `false` | The form doesn't submit while it is empty. |
| `details` | `details` | `string` | — | Help text below the field, linked with `aria-describedby`. |
| `error` | `error` | `string` | — | An error message below the field. It also marks the field invalid and replaces `details`. |
| `layout` | `layout` | `string` | `auto` |  |
| `inline-size` | `inlineSize` | `string` | `auto` | The width. `anchor` matches the anchor's width. Accepts: A length (`240px`, `20rem`, `100%`) or `auto`, or `anchor`. |

## Events

- `input`: The user picked an option.
- `change`: The user picked an option.
- `layoutchange`: The look switched between buttons and select. Read `currentLayout`.

## Methods

_None_

## Slots

- `(default)`: The options: `s-option` or `option`, each with a `value`. An `icon` attribute on an option shows only its icon, and its text becomes the button's name and tooltip.

## Behavior

- `layout` (`auto`, `buttons`, `select`) picks the look; `auto` switches when the buttons no longer fit. `currentLayout` and `layoutchange` report the switch.
- The buttons are a radio group (arrow keys, Home, End). The select uses the Molaris select box.

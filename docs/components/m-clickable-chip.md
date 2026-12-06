# `<m-clickable-chip>`

Clickable chip with optional remove and command targets.

**Class:** `MClickableChip`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `color` | `color` | `string` | `base` | The text color within the tone. Accepts: `base`, `subdued`. |
| `removable` | `removable` | `boolean` | `false` | Adds a remove button. Removing fires `remove`. |
| `disabled` | `disabled` | `boolean` | `false` | Not editable, not focusable and not submitted. |
| `hidden` | `hidden` | `boolean` | `false` | Hides the element. |
| `href` | `href` | `string` | — | Where it goes. Without it, a link renders a button. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | An accessible name when there is no visible text, or to replace it for screen readers. |
| `command-for` | `commandFor` | `string` | — | The element the command acts on, such as a popover or modal. Accepts: An element ID. |
| `command` | `command` | `string` | `--auto` | What happens to `command-for` when pressed. Accepts: `--toggle`, `--show`, `--hide`, `--auto`…. |
| `tone` | `tone` | `string` | `auto` | The chip color. Filter values use `info`. Accepts: `auto`, `info`, `success`, `warning`, `critical`, `magic`, or a tone from `Molaris.registerTone()`. |
| `icon` | `icon` | `string` | — | An icon before the text. Accepts: A Polaris icon name. |
| `remove-label` | `removeLabel` | `string` | `Remove` | The accessible name of the remove button. |
| `remove-on-hover` | `removeOnHover` | `boolean` | `false` | The remove button shows only on hover and focus. |
| `loading` | `loading` | `boolean` | `false` | Shows a spinner instead of the icon and ignores presses. |

## Events

- `remove`: The remove button was pressed. Drop the chip from your state.
- `afterhide`: It finished hiding, after its exit animation.

## Methods

- `focus(options?)`: Focuses the chip.
- `blur()`: Removes focus.

## Slots

- `(default)`: Chip label.
- `graphic`: Leading graphic (e.g. s-icon).

# `<m-clickable-chip>`

Clickable chip with optional remove and command targets.

**Class:** `MClickableChip`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `color` | `color` | `string` | `base` |  |
| `removable` | `removable` | `boolean` | — |  |
| `disabled` | `disabled` | `boolean` | — |  |
| `hidden` | `hidden` | `boolean` | — |  |
| `href` | `href` | `string` | — |  |
| `accessibility-label` | `accessibilityLabel` | `string` | — |  |
| `command-for` | `commandFor` | `string` | — |  |
| `command` | `command` | `string` | `--auto` |  |
| `tone` | `tone` | `string` | `auto` |  |
| `icon` | `icon` | `string` | — |  |
| `remove-label` | `removeLabel` | `string` | `Remove` |  |
| `remove-on-hover` | `removeOnHover` | `boolean` | — |  |
| `loading` | `loading` | `boolean` | — |  |

## Events

- `remove`: The remove button was pressed. Drop the chip from your state.
- `afterhide`: It finished hiding, after its exit animation.

## Methods

- `focus(options?)`: Focuses the chip.
- `blur()`: Removes focus.

## Slots

- `(default)`: Chip label.
- `graphic`: Leading graphic (e.g. s-icon).

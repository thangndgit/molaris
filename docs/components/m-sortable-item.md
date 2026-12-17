# `<m-sortable-item>`

One row of an m-sortable-list: a drag handle, its label and an optional end slot. Molaris only.

**Class:** `MSortableItem`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `value` | `value` | `string` | — | Identifies the item in the list's `values` and in the `change` event. |
| `locked` | `locked` | `boolean` | — | The item can't be moved, and no other item moves past it, so it keeps its place, such as a first column that always stays first. Its handle is greyed out, so it reads as fixed before anyone tries to move it. |
| `handle-placement` | `handlePlacement` | `string` | `the list's` | Where the drag handle sits: in the middle of the row, or on its first line of text. Overrides the list. Accepts: `center`, `top`. |
| `padding` | `padding` | `string` | `the list's` | Pads the row, the handle included. Overrides the list. Accepts: `none`, `small`, `base`. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | Names the item for screen readers, in its handle and in the announced position, when the row holds more than its name, such as a text field or an editor. Without it, the row's text is used. |
| `clickable` | `clickable` | `boolean` | `false` | The whole row is one target, as `s-clickable`: it takes the hover and pressed fills, and a click anywhere on it but the handle, the end slot and controls inside it fires `activate`. Its label becomes a button after the handle in the tab order, so Enter and Space fire it too. Use it for a row that opens, such as an option that opens into its editor; remove it while the row is open. |

## Events

- `activate`

## Methods

_None_

## Slots

- `(default)`: The label.
- `end`: An icon or icon button at the end of the row, at least as wide as an icon button so icons and buttons line up.

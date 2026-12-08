# `<m-sortable-item>`

One row of an m-sortable-list: a drag handle, its label and an optional end slot. Molaris only.

**Class:** `MSortableItem`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `value` | `value` | `string` | — | Identifies the item in the list's `values` and in the `change` event. |
| `locked` | `locked` | `boolean` | — | The item can't be moved, and no other item moves past it, so it keeps its place, such as a first column that always stays first. Its handle is greyed out, so it reads as fixed before anyone tries to move it. |

## Events

_None_

## Methods

_None_

## Slots

- `(default)`: The label.
- `end`: An icon or icon button at the end of the row, at least as wide as an icon button so icons and buttons line up.

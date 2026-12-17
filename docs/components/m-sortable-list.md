# `<m-sortable-list>`

A list the user reorders by dragging a handle, with a mouse, a pen or a finger, or with the arrow keys. Molaris only.

**Class:** `MSortableList`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — | Names the list for screen readers, such as "Columns". |
| `disabled` | `disabled` | `boolean` | `false` | Nothing can be dragged or moved with the keys, the handles leave the tab order and every row is drawn disabled, as Polaris draws disabled fields. Buttons in the end slots keep working, so disable them too when they should not. |
| `handle-placement` | `handlePlacement` | `string` | `center` | Where every item puts its drag handle. `top` lines the handle up with the first line of the row, for rows that are blocks, such as an option with fields under its name. An item can set its own. Accepts: `center`, `top`. |
| `padding` | `padding` | `string` | `none` | Pads every row, the handle included, like a card section: for a list that fills an `m-card padding="none"`, with an `s-divider` between the rows (add `gap="none"`, so the rows meet the dividers and no strip is left outside the hover fill). Padded rows are blocks, so they don't take the hover fill. An item can set its own. Accepts: `none`, `small`, `base`. |
| `gap` | `gap` | `string` | `small-500` | Space between the rows, on the Polaris spacing scale as `s-stack` takes it: `none`, `small-500` to `small-100`, `small`, `base`, `large` to `large-500`. For rows of text fields, `small-200` keeps them apart. Accepts: The Polaris spacing scale. |

## Events

- `change`: The user moved an item, by drag or keys. detail: { item, from, to, values }. move() does not fire it.

## Methods

- `move(item, index)`: Moves an item to an index, kept between the locked items around it, and returns where it landed. It does not fire change.

## Slots

- `(default)`: The m-sortable-item elements.

## Behavior

- Drag a handle (pointer events, so touch works) or focus it and press ArrowUp, ArrowDown, Home or End. The other rows slide out of the way; the order changes once, on release, and change fires. Escape cancels a drag.
- Dragging near the top or bottom edge of a scrolling container scrolls it. Hidden items are skipped.
- Locked items are walls: they cannot move and nothing moves past them. A disabled list draws every row disabled and takes the handles out of the tab order.
- A live region announces each new position.

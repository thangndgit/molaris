# `<m-choice-list>`

Choice list twin; variant=list is the Index filter menu.

**Class:** `MChoiceList`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — |  |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | `visible` |  |
| `multiple` | `multiple` | `boolean` | — |  |
| `disabled` | `disabled` | `boolean` | — |  |
| `name` | `name` | `string` | — |  |
| `details` | `details` | `string` | — |  |
| `error` | `error` | `string` | — |  |
| `variant` | `variant` | `string` | `auto` |  |
| `enter-hint` | `enterHint` | `string` | — |  |

## Events

- `input`: Each change to the value as the user types or picks.
- `change`: The value was committed: on blur after typing, or right after a pick.
- `activechange`: List variant: the active row changed, from the arrow keys or the pointer. Read activeOption.

## Methods

- `move(delta)`: List variant: moves the active row by delta, wrapping and skipping disabled rows. Returns its s-choice.
- `pick()`: List variant: picks the active row, as Enter does. Returns whether one was picked.
- `clearActive()`: List variant: leaves no row active.

## Slots

_None_

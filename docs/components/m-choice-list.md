# `<m-choice-list>`

Choice list twin; variant=list is the Index filter menu.

**Class:** `MChoiceList`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — | The group label (a legend). |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | `visible` | `exclusive` hides the label visually and keeps it for screen readers. Accepts: `visible`, `exclusive`. |
| `multiple` | `multiple` | `boolean` | `false` | Checkboxes instead of radio buttons, so several values can be picked. |
| `disabled` | `disabled` | `boolean` | `false` | Not editable, not focusable and not submitted. |
| `name` | `name` | `string` | — | The name the value is submitted under in a form. |
| `details` | `details` | `string` | — | Help text below the field, linked with `aria-describedby`. |
| `error` | `error` | `string` | — | An error message below the field. It also marks the field invalid and replaces `details`. |
| `variant` | `variant` | `string` | `auto` | `list` is the admin filter list. Its rows take focus like the radios and checkboxes of the default variant: Tab reaches the picked row of a single list (every row of a multiple one), the arrow keys move between rows, and Space or Enter picks. A list a search field drives stays out of the tab order. Accepts: `auto`, `list`. |
| `enter-hint` | `enterHint` | `string` | — | The key hint shown on the active row in the list variant. |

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

## Behavior

- Takes s-choice or m-choice children; checked counts as selected. Give it a name: like s-choice-list, its radios form one group (one tab stop) only when the list has a name.
- variant=list: rows take focus. A single list is one tab stop (the picked row, else the first) and a multiple list stops on every row; the arrow keys, Home and End move between rows, and Space or Enter picks. A list an m-search-field drives (controls) stays out of the tab order and follows the field with move() and pick().

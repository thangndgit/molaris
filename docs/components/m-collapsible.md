# `<m-collapsible>`

A heading row that shows and hides the content under it. Collapsibles with the same name open one at a time. Molaris only.

**Class:** `MCollapsible`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `heading` | `heading` | `string` | — | The text of the row. For richer content, put it in the `heading` slot. |
| `open` | `open` | `boolean` | `false` | Shows the content. It reflects, so read or set it like `<details open>`. |
| `name` | `name` | `string` | — | Collapsibles with the same name, in the same document or shadow root, open one at a time. |
| `heading-level` | `headingLevel` | `number` | `3` | The heading level screen readers announce for the row. Accepts: `1` to `6`. |
| `disabled` | `disabled` | `boolean` | `false` | The row can't be opened or closed. |

## Events

- `toggle`: It opened or closed.

## Methods

- `show()`: Opens the content and closes the others with the same name.
- `hide()`: Closes the content.
- `toggle(force?)`: Opens or closes the content; with force, sets it. Fires toggle when the state changes.

## Slots

- `(default)`: The content, shown when open.
- `heading`: Rich heading content instead of the heading attribute, such as an s-icon and text in a span: its children sit in a row, 8px apart, in the heading font. It is the button, so keep links out of it.
- `end`: Beside the heading, before the chevron and outside the button: a badge, a short summary or a link. Links and buttons here work as themselves; a click anywhere else on the row toggles. It stays beside the heading while it fits and wraps under it, lined up with the heading text, when it does not.

## Behavior

- Like <details name>: opening one closes the others with the same name, and one inserted open while another of its group is open closes itself.
- A button inside a heading (heading-level, default 3) with aria-expanded and aria-controls. The height animates without measuring and closed content is hidden from screen readers and the tab order.

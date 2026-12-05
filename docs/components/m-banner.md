# `<m-banner>`

Status banner with optional dismiss and secondary actions.

**Class:** `MBanner`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `tone` | `tone` | `string` | — |  |
| `heading` | `heading` | `string` | — |  |
| `dismissible` | `dismissible` | `boolean` | — |  |

## Events

- `dismiss`: The close button was pressed. Cancelable: preventDefault() keeps the banner open.
- `afterhide`: It finished hiding, after its exit animation.

## Methods

- `dismiss()`: Closes the banner, as the close button does. Fires dismiss and afterhide.

## Slots

- `(default)`: Message body.
- `secondary-actions`: Action buttons.

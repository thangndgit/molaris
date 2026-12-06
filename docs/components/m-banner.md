# `<m-banner>`

Status banner with optional dismiss and secondary actions.

**Class:** `MBanner`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `tone` | `tone` | `string` | `auto` | The color and icon. `critical` also makes it an alert. Accepts: `auto`, `info`, `success`, `warning`, `critical`, `magic`, or a registered tone. |
| `heading` | `heading` | `string` | — | The bold first line. |
| `dismissible` | `dismissible` | `boolean` | `false` | Adds a close button. Closing fires `dismiss`, which you can cancel. |

## Events

- `dismiss`: The close button was pressed. Cancelable: preventDefault() keeps the banner open.
- `afterhide`: It finished hiding, after its exit animation.

## Methods

- `dismiss()`: Closes the banner, as the close button does. Fires dismiss and afterhide.

## Slots

- `(default)`: Message body.
- `secondary-actions`: Action buttons.

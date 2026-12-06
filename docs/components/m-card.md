# `<m-card>`

A card with the look of s-section and the API of the old Polaris Card: a heading, header actions, footer buttons and a subdued background.

**Class:** `MCard`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `heading` | `heading` | `string` | — | The heading, inside the card at the top of it, with the actions at the end of the same row. |
| `padding` | `padding` | `string` | `base` | `base` pads 12px on mobile and 16px on desktop. `none` lets content such as a table reach the edges; the header and footer keep their padding. Accepts: `base`, `none`. |
| `background` | `background` | `string` | `base` | `subdued` uses the secondary surface, for less important content. Accepts: `base`, `subdued`. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | Names the region for screen readers instead of the heading. |

## Events

_None_

## Methods

_None_

## Slots

- `(default)`: The card content.
- `actions`: Buttons or a menu at the end of the header, such as an Edit button.
- `footer`: Buttons at the end, under the content, such as Cancel and Save.

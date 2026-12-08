# `<m-card>`

A card with the look of s-section and the API of the old Polaris Card: a heading, header actions, footer buttons, a subdued background, a close button and a media slot (the old MediaCard and CalloutCard layouts).

**Class:** `MCard`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `heading` | `heading` | `string` | — | The heading, inside the card at the top of it, with the actions at the end of the same row. |
| `padding` | `padding` | `string` | `base` | `base` pads 12px on mobile and 16px on desktop. `none` lets content such as a table reach the edges; the header and footer keep their padding. Accepts: `base`, `none`. |
| `background` | `background` | `string` | `base` | `subdued` uses the secondary surface, for less important content. Accepts: `base`, `subdued`. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | Names the region for screen readers instead of the heading. |
| `media-placement` | `mediaPlacement` | `string` | `start` | Where the `media` slot goes. `start`: edge to edge beside the content, 40% of the card, as the old MediaCard; when the card itself is narrower than 490px (the Polaris sm breakpoint) it goes on top. `top`: edge to edge above the content, at 16:9. `end`: inside the padding after the content, 100px wide, as the old CalloutCard illustration. Change the size with `--m-card-media-inline-size`, `--m-card-media-block-size` (the least height for `start`) and `--m-card-media-aspect-ratio` (for `top`). An `s-image` in a filled box (`start`, `top`) is cropped to cover it unless it sets `objectFit`. Accepts: `start`, `top`, `end`. |
| `dismissible` | `dismissible` | `boolean` | `false` | Adds a close button on the top end corner, placed as on `m-banner`: a small raised chip that shows on hover or focus, and always on touch screens. Closing fires `dismiss`, which you can cancel; otherwise the card hides and fires `afterhide`. |

## Events

- `dismiss`: The close button was pressed. Cancelable: preventDefault() keeps the card.
- `afterhide`: The card was hidden, after dismiss.

## Methods

- `dismiss()`: Closes the card, as the close button does. Fires dismiss and afterhide.

## Slots

- `(default)`: The card content.
- `media`: An image (s-image, img) or video, placed by media-placement. Images anywhere else in the card are content.
- `actions`: Buttons or a menu at the end of the header, such as an Edit button.
- `footer`: Buttons at the end, under the content, such as Cancel and Save.

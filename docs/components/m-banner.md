# `<m-banner>`

Status banner with optional dismiss and secondary actions.

**Class:** `MBanner`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `tone` | `tone` | `string` | — |  |
| `heading` | `heading` | `string` | — |  |
| `dismissible` | `dismissible` | `boolean` | — |  |
| `dismiss-label` | `dismissLabel` | `string` | — |  |
| `background` | `background` | `string` | — | Sets host CSS custom property --m-tone-surface. |
| `text-color` | `textColor` | `string` | — | Sets host CSS custom property --m-tone-text. |
| `secondary-text-color` | `secondaryTextColor` | `string` | — | Sets host CSS custom property --m-tone-text-secondary. |
| `icon-color` | `iconColor` | `string` | — | Sets host CSS custom property --m-tone-accent. |
| `glyph-color` | `glyphColor` | `string` | — | Sets host CSS custom property --m-tone-on-accent. |
| `action-background` | `actionBackground` | `string` | — | Sets host CSS custom property --m-tone-fill. |
| `action-background-hover` | `actionBackgroundHover` | `string` | — | Sets host CSS custom property --m-tone-fill-hover. |
| `action-background-active` | `actionBackgroundActive` | `string` | — | Sets host CSS custom property --m-tone-fill-active. |
| `dismiss-background` | `dismissBackground` | `string` | — | Sets host CSS custom property --m-banner-dismiss-bg. |

## Events

- `dismiss`
- `afterhide`

## Slots

- `(default)`: Message body.
- `secondary-actions`: Action buttons.

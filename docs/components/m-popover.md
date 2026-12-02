# `<m-popover>`

Anchored top-layer popover with controlled open and s-popover command protocol.

**Class:** `MPopover`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `open` | `open` | `boolean` | — |  |
| `anchor` | `anchor` | `string` | — |  |
| `placement` | `placement` | `string` | `bottom-start` |  |
| `dismiss` | `dismiss` | `string` | `auto` |  |
| `inline-size` | `inlineSize` | `string` | `auto` |  |
| `min-inline-size` | `minInlineSize` | `string` | — |  |
| `max-inline-size` | `maxInlineSize` | `string` | — |  |
| `block-size` | `blockSize` | `string` | — |  |
| `min-block-size` | `minBlockSize` | `string` | — |  |
| `max-block-size` | `maxBlockSize` | `string` | — |  |

## Events

- `show`
- `aftershow`
- `hide`
- `afterhide`
- `toggle`

## Slots

- `(default)`: Popover content.

## Behavior

- Scrollbar matches Polaris (`s-popover`): spacious thin rounded thumb with token colors and hover states on the content scroll area. This is parity, not a Molaris addition.

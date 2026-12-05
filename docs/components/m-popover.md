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
| `trigger` | `trigger` | `string` | `click` |  |
| `show-delay` | `showDelay` | `number` | `120` |  |
| `hide-delay` | `hideDelay` | `number` | `160` |  |

## Events

- `show`: It is about to open.
- `aftershow`: It finished opening.
- `hide`: It is about to close.
- `afterhide`: It finished hiding, after its exit animation.
- `toggle`: It opened or closed.

## Methods

- `showOverlay()`: Opens it.
- `hideOverlay()`: Closes it.
- `toggleOverlay()`: Opens or closes it.
- `reposition()`: Positions it again, after its anchor moves.

## Slots

- `(default)`: Popover content.

## Behavior

- Scrollbar matches Polaris (`s-popover`): spacious thin rounded thumb with token colors and hover states on the content scroll area. This is parity, not a Molaris addition.
- trigger="hover" opens it when the pointer rests on the activator (anchor element, else parent) for show-delay ms or keyboard focus lands there, and closes it hide-delay ms after both the activator and the content are left. Escape closes it; a tap toggles it on touch screens; a mouse click or a command changes nothing while it is hover-opened.

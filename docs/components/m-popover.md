# `<m-popover>`

Anchored top-layer popover with controlled open and s-popover command protocol.

**Class:** `MPopover`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `open` | `open` | `boolean` | `false` | Whether it is open. It is the source of truth: commands, light dismissal and methods all set it. |
| `anchor` | `anchor` | `string` | — | Positions the popover against this element instead of the one that opened it. Accepts: An element ID. |
| `placement` | `placement` | `string` | `bottom-start` | Where it opens. It flips when there is no room. Accepts: `bottom-start`, `bottom`, `bottom-end`, `top-start`, `top`, `top-end`. |
| `dismiss` | `dismiss` | `string` | `auto` | `auto` closes on Escape or a press outside; `none` closes only by command. Accepts: `auto`, `none`. |
| `inline-size` | `inlineSize` | `string` | `auto` | The width. `anchor` matches the anchor's width. Accepts: A length (`240px`, `20rem`, `100%`) or `auto`, or `anchor`. |
| `min-inline-size` | `minInlineSize` | `string` | — | The narrowest it gets. Accepts: A length (`240px`, `20rem`, `100%`) or `auto`. |
| `max-inline-size` | `maxInlineSize` | `string` | — | The widest it gets. Accepts: A length (`240px`, `20rem`, `100%`) or `auto`. |
| `block-size` | `blockSize` | `string` | `auto` | The height. Accepts: A length (`240px`, `20rem`, `100%`) or `auto`. |
| `min-block-size` | `minBlockSize` | `string` | — | The shortest it gets. Accepts: A length (`240px`, `20rem`, `100%`) or `auto`. |
| `max-block-size` | `maxBlockSize` | `string` | — | The tallest it gets before it scrolls. Accepts: A length (`240px`, `20rem`, `100%`) or `auto`. |
| `trigger` | `trigger` | `string` | `click` | `hover` also opens it while the pointer rests on the activator (the `anchor` element, else the parent) or keyboard focus is inside it. Accepts: `click`, `hover`. |
| `show-delay` | `showDelay` | `number` | `120` | Milliseconds the pointer rests before it opens on hover. |
| `hide-delay` | `hideDelay` | `number` | `160` | Milliseconds after the pointer leaves both the activator and the popover before it closes, so the pointer can cross the gap. |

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

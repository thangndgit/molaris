# `<m-link>`

Link or command button; Molaris adds line-clamp.

**Class:** `MLink`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `href` | `href` | `string` | — |  |
| `target` | `target` | `string` | `auto` |  |
| `download` | `download` | `string` | — |  |
| `lang` | `lang` | `string` | — |  |
| `tone` | `tone` | `string` | `auto` |  |
| `accessibility-label` | `accessibilityLabel` | `string` | — |  |
| `command-for` | `commandFor` | `string` | — |  |
| `command` | `command` | `string` | `--auto` |  |
| `interest-for` | `interestFor` | `string` | — |  |
| `line-clamp` | `lineClamp` | `number` | `Infinity` |  |

## Events

_None_

## Methods

_None_

## Slots

- `(default)`: Link label.

## Behavior

- lineClamp (Molaris): whole-line clamp via -webkit-line-clamp on an inline box.

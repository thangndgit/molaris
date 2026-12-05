# `<m-text>`

Inline text twin; Molaris adds line-clamp.

**Class:** `MText`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `type` | `type` | `string` | `generic` |  |
| `tone` | `tone` | `string` | `auto` |  |
| `color` | `color` | `string` | `base` |  |
| `font-size` | `fontSize` | `string` | `auto` |  |
| `font-weight` | `fontWeight` | `string` | `auto` |  |
| `font-variant-numeric` | `fontVariantNumeric` | `string` | `auto` |  |
| `accessibility-visibility` | `accessibilityVisibility` | `string` | `visible` |  |
| `dir` | `dir` | `string` | `` |  |
| `interest-for` | `interestFor` | `string` | — |  |
| `line-clamp` | `lineClamp` | `number` | `Infinity` |  |

## Events

_None_

## Methods

_None_

## Slots

- `(default)`: Text content.

## Behavior

- lineClamp (Molaris): whole-line clamp via -webkit-line-clamp on an inline box.

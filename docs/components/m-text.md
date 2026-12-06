# `<m-text>`

Inline text twin; Molaris adds line-clamp.

**Class:** `MText`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `type` | `type` | `string` | `generic` | The meaning, which picks the HTML element. `strong` marks importance without adding weight, as in Polaris. Accepts: `generic`, `strong`, `address`, `redundant`. |
| `tone` | `tone` | `string` | `auto` | The text color. Accepts: `auto`, `neutral`, `info`, `success`, `caution`, `warning`, `critical`. |
| `color` | `color` | `string` | `base` | The text color within the tone. Accepts: `base`, `subdued`. |
| `font-size` | `fontSize` | `string` | `auto` | The size; `auto` inherits it. Accepts: `auto`, `small-200`, `small`, `base`, `large`. |
| `font-weight` | `fontWeight` | `string` | `auto` | The weight; `auto` inherits it. Accepts: `auto`, `base`, `medium`, `semibold`, `bold`. |
| `font-variant-numeric` | `fontVariantNumeric` | `string` | `auto` | `tabular-nums` lines digits up in columns. Accepts: `auto`, `normal`, `tabular-nums`. |
| `accessibility-visibility` | `accessibilityVisibility` | `string` | `visible` | `hidden` hides it from screen readers; `exclusive` shows it only to them. Accepts: `visible`, `hidden`, `exclusive`. |
| `dir` | `dir` | `string` | `` | The text direction, for text in another script. Accepts: `ltr`, `rtl`, `auto`. |
| `interest-for` | `interestFor` | `string` | — | Shows that element, such as a tooltip, on hover and focus. Accepts: An element ID. |
| `line-clamp` | `lineClamp` | `number` | `Infinity` | Cuts the text after this many lines with an ellipsis, as `s-heading` and `s-paragraph` do. Polaris `s-text` and `s-link` have no clamp. Accepts: A number. |

## Events

_None_

## Methods

_None_

## Slots

- `(default)`: Text content.

## Behavior

- lineClamp (Molaris): whole-line clamp via -webkit-line-clamp on an inline box.

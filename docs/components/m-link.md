# `<m-link>`

Link or command button; Molaris adds line-clamp.

**Class:** `MLink`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `href` | `href` | `string` | — | Where it goes. Without it, a link renders a button. |
| `target` | `target` | `string` | `auto` | Where the link opens. `auto` opens other sites in a new tab. Accepts: `auto`, `_blank`, `_self`…. |
| `download` | `download` | `string` | — | Downloads the target instead of opening it, under this file name. |
| `lang` | `lang` | `string` | — | The language of the text, so screen readers pronounce it right. Accepts: A language tag. |
| `tone` | `tone` | `string` | `auto` | The link color. Accepts: `auto`, `neutral`, `critical`. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | An accessible name when there is no visible text, or to replace it for screen readers. |
| `command-for` | `commandFor` | `string` | — | The element the command acts on, such as a popover or modal. Accepts: An element ID. |
| `command` | `command` | `string` | `--auto` | What happens to `command-for` when pressed. Accepts: `--toggle`, `--show`, `--hide`, `--auto`…. |
| `interest-for` | `interestFor` | `string` | — | Shows that element, such as a tooltip, on hover and focus. Accepts: An element ID. |
| `line-clamp` | `lineClamp` | `number` | `Infinity` | Cuts the text after this many lines with an ellipsis, as `s-heading` and `s-paragraph` do. Polaris `s-text` and `s-link` have no clamp. Accepts: A number. |

## Events

_None_

## Methods

_None_

## Slots

- `(default)`: Link label.

## Behavior

- lineClamp (Molaris): whole-line clamp via -webkit-line-clamp on an inline box.

# `<m-select-trigger>`

A field that looks like m-select but opens a surface you build (s-modal, m-popover) with commandfor. Molaris only.

**Class:** `MSelectTrigger`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — |  |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | — |  |
| `name` | `name` | `string` | — |  |
| `value` | `value` | `string` | — |  |
| `display-value` | `displayValue` | `string` | — |  |
| `placeholder` | `placeholder` | `string` | — |  |
| `disabled` | `disabled` | `boolean` | — |  |
| `required` | `required` | `boolean` | — |  |
| `details` | `details` | `string` | — |  |
| `error` | `error` | `string` | — |  |
| `icon` | `icon` | `string` | — |  |
| `tone` | `tone` | `string` | — |  |
| `indicator` | `indicator` | `boolean` | — |  |
| `indicator-label` | `indicatorLabel` | `string` | — |  |
| `loading` | `loading` | `boolean` | — |  |
| `command-for` | `commandFor` | `string` | — |  |
| `command` | `command` | `string` | `--toggle` |  |
| `popup` | `popup` | `string` | `dialog` |  |
| `expanded` | `expanded` | `boolean` | — |  |
| `suggested` | `suggested` | `boolean` | — |  |
| `background` | `background` | `string` | — | Sets host CSS custom property --m-tone-field-bg. |
| `border-color` | `borderColor` | `string` | — | Sets host CSS custom property --m-tone-border. |
| `indicator-color` | `indicatorColor` | `string` | — | Sets host CSS custom property --m-tone-badge-fg. |

## Events

- `input`
- `change`
- `focus`
- `blur`
- `suggestionaccept`
- `suggestiondismiss`

## Slots

- `(default)`: Optional s-option / option children that map a value to its text.
- `face`: A custom face (swatch, thumbnail, chip) shown instead of the value text.

## Behavior

- Never opens a native list. Click, Enter, Space, ArrowDown or ArrowUp send `command` (default --toggle) to the `commandfor` element; without commandfor only the click event fires.
- aria-haspopup comes from `popup` (dialog, listbox, menu, grid, tree); aria-expanded follows `expanded`, which tracks the surface's show and hide events or m-popover hanging from the trigger.
- Setting value fires nothing; commit(value, displayValue?) sets it and fires input and change. Form-associated.

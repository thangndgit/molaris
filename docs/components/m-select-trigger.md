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
| `suggested` | `suggested` | `boolean` | `false` | Marks the value as a suggestion the user has not taken yet, such as an AI fill. The border turns dashed and two buttons replace the end of the box: accept (keeps the value, fires suggestionaccept) and dismiss (fires suggestiondismiss, then puts back the earlier value after suggest()). Editing the value also accepts it. Both clear the attribute. Hidden while disabled, read-only or loading. |
| `background` | `background` | `string` | — | Sets host CSS custom property --m-tone-field-bg. |
| `border-color` | `borderColor` | `string` | — | Sets host CSS custom property --m-tone-border. |
| `indicator-color` | `indicatorColor` | `string` | — | Sets host CSS custom property --m-tone-badge-fg. |

## Events

- `input`: Each change to the value as the user types or picks.
- `change`: The value was committed: on blur after typing, or right after a pick.
- `focus`: The field got focus.
- `blur`: The field lost focus.
- `suggestionaccept`: The suggestion was taken: the accept button was pressed, or the user edited the value (detail.edited is true). Fires no input or change.
- `suggestiondismiss`: The dismiss button was pressed. Cancelable: unless cancelled, suggested clears and, after suggest(), the earlier value comes back. Without suggest(), restore the value in this handler.

## Methods

- `commit(value, displayValue?)`: Sets the value the user confirmed (and its text), then fires input and change.
- `suggest(value, displayValue?)`: Shows value (and its text) as a suggestion: remembers the current value and text, sets the new ones and sets suggested. Dismissing puts the remembered ones back. Fires no input or change.
- `focus(options?)`: Focuses the trigger.
- `blur()`: Removes focus.

## Slots

- `(default)`: Optional s-option / option children that map a value to its text.
- `face`: A custom face (swatch, thumbnail, chip) shown instead of the value text.

## Behavior

- Never opens a native list. Click, Enter, Space, ArrowDown or ArrowUp send `command` (default --toggle) to the `commandfor` element; without commandfor only the click event fires.
- aria-haspopup comes from `popup` (dialog, listbox, menu, grid, tree); aria-expanded follows `expanded`, which tracks the surface's show and hide events or m-popover hanging from the trigger.
- Setting value fires nothing; commit(value, displayValue?) sets it and fires input and change. Form-associated.

# `<m-select-trigger>`

A field that looks like m-select but opens a surface you build (s-modal, m-popover) with commandfor. Molaris only.

**Class:** `MSelectTrigger`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — | The visible label. Also the accessible name, so set it even when you hide it. |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | `visible` | `exclusive` hides the label visually and keeps it for screen readers. Accepts: `visible`, `exclusive`. |
| `name` | `name` | `string` | — | The name the value is submitted under in a form. |
| `value` | `value` | `string` | — | The chosen value, submitted with the form. Setting it fires no events; call `commit()` when the user confirms a choice. |
| `display-value` | `displayValue` | `string` | — | The text the field shows for the value, such as the name of the picked choice. Without it, the value itself. The field holds no options, so pass it, or call `commit(value, displayValue)`. |
| `placeholder` | `placeholder` | `string` | — | Hint text while empty. Don't use it instead of a label. |
| `disabled` | `disabled` | `boolean` | `false` | Not editable, not focusable and not submitted. |
| `required` | `required` | `boolean` | `false` | The form doesn't submit while it is empty. |
| `details` | `details` | `string` | — | Help text below the field, linked with `aria-describedby`. |
| `error` | `error` | `string` | — | An error message below the field. It also marks the field invalid and replaces `details`. |
| `icon` | `icon` | `string` | — | An icon at the start of the field. Accepts: A Polaris icon name. |
| `tone` | `tone` | `string` | `auto` | Washes the field in a tone. Use `magic` for values AI filled in. Accepts: `auto`, `info`, `success`, `warning`, `critical`, `magic`, or a tone from `Molaris.registerTone()`. |
| `indicator` | `indicator` | `boolean` | `false` | A small badge in the corner that marks the value as changed or AI-filled. Shows only with a tone. |
| `indicator-label` | `indicatorLabel` | `string` | — | What the indicator says to screen readers and in its tooltip, such as "Filled by AI". |
| `loading` | `loading` | `boolean` | `false` | Freezes the element while work runs: it dims under a sheen, ignores input and sets `aria-busy`. |
| `command-for` | `commandFor` | `string` | — | The surface to open: an `s-modal`, `m-popover` or `s-popover` ID. Without it, handle `click` yourself. Accepts: An element ID. |
| `command` | `command` | `string` | `--toggle` | The command sent to `command-for` on click, Enter, Space and the arrow keys. Accepts: `--toggle`, `--show`, `--hide`, `--auto`…. |
| `popup` | `popup` | `string` | `dialog` | What the surface is, for `aria-haspopup`. Use `listbox` for a list of options in a popover. Accepts: `dialog`, `listbox`, `menu`, `grid`, `tree`. |
| `expanded` | `expanded` | `boolean` | `false` | Set while the surface is open. It follows the surface's show and hide events; set it yourself for a surface you open from `click`. |
| `suggested` | `suggested` | `boolean` | `false` | Marks the value as a suggestion the user has not taken yet, such as an AI fill. The border turns dashed and two buttons replace the end of the box: a check accepts it (keeps the value, fires `suggestionaccept`) and an × dismisses it (fires `suggestiondismiss`, then puts back the earlier value if you used `suggest()`). Editing the value also accepts it. Both clear the attribute. Hidden while the field is disabled, read-only or loading. Pair it with `tone="magic"`. |
| `text-align` | `textAlign` | `string` | `start` | How the value text lines up. `center` centers it on the whole box, not on the space left by the face, the icon, the prefix and the arrow. Accepts: `start`, `center`, `end`. |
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

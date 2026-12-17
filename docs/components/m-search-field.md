# `<m-search-field>`

Search field with clear, optional filter chips, and combobox controls.

**Class:** `MSearchField`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `label` | `label` | `string` | — | The visible label. Also the accessible name, so set it even when you hide it. |
| `label-accessibility-visibility` | `labelAccessibilityVisibility` | `string` | `visible` | `exclusive` hides the label visually and keeps it for screen readers. Accepts: `visible`, `exclusive`. |
| `name` | `name` | `string` | — | The name the value is submitted under in a form. |
| `value` | `value` | `string` | — | The current value. Setting it replaces what the user typed. |
| `default-value` | `defaultValue` | `string` | — | The starting value, restored when the form resets. |
| `placeholder` | `placeholder` | `string` | — | Hint text while empty. Don't use it instead of a label. |
| `disabled` | `disabled` | `boolean` | `false` | Not editable, not focusable and not submitted. |
| `read-only` | `readOnly` | `boolean` | `false` | Not editable, but focusable and submitted. |
| `required` | `required` | `boolean` | `false` | The form doesn't submit while it is empty. |
| `details` | `details` | `string` | — | Help text below the field, linked with `aria-describedby`. |
| `error` | `error` | `string` | — | An error message below the field. It also marks the field invalid and replaces `details`. |
| `autocomplete` | `autocomplete` | `string` | — | Browser autofill, as on a native input. Off by default on every field, so suggestions never cover the admin's own menus. Accepts: `on`, `off` or an autofill token (`email`, `name`…). |
| `tone` | `tone` | `string` | `auto` | Washes the field in a tone. Use `magic` for values AI filled in. Accepts: `auto`, `info`, `success`, `warning`, `critical`, `magic`, or a tone from `Molaris.registerTone()`. |
| `indicator` | `indicator` | `boolean` | `false` | A small badge in the corner that marks the value as changed or AI-filled. Shows only with a tone. |
| `indicator-label` | `indicatorLabel` | `string` | — | What the indicator says to screen readers and in its tooltip, such as "Filled by AI". |
| `loading` | `loading` | `boolean` | `false` | Freezes the element while work runs: it dims under a sheen, ignores input and sets `aria-busy`. |
| `suggested` | `suggested` | `boolean` | `false` | Marks the value as a suggestion the user has not taken yet, such as an AI fill. The border turns dashed and two buttons replace the end of the box: a check accepts it (keeps the value, fires `suggestionaccept`) and an × dismisses it (fires `suggestiondismiss`, then puts back the earlier value if you used `suggest()`). Editing the value also accepts it. Both clear the attribute. Hidden while the field is disabled, read-only or loading. Pair it with `tone="magic"`. |
| `icon` | `icon` | `string` | — | Replaces the search icon. `s-search-field` has no icon prop. Accepts: A Polaris icon name. |
| `controls` | `controls` | `string` | — | The popover the query drives. The input becomes a combobox and arrow keys move through an `m-choice-list variant="list"` inside it. Accepts: An element ID. |
| `filter-overflow` | `filterOverflow` | `string` | `scroll` | With filter chips: `scroll` keeps them on one line that scrolls sideways, `wrap` lets the field grow. Accepts: `scroll`, `wrap`. |
| `clear-button` | `clearButton` | `string` | `auto` | `auto` shows it while there is a query, and with filters also while focused. Accepts: `auto`, `focus`, `none`. |
| `max-length` | `maxLength` | `number` | `Infinity` | The most characters the field takes. Accepts: A number. |
| `min-length` | `minLength` | `number` | `0` | The fewest characters the form accepts. Accepts: A number. |
| `background` | `background` | `string` | — | Sets host CSS custom property --m-tone-field-bg. |
| `border-color` | `borderColor` | `string` | — | Sets host CSS custom property --m-tone-border. |
| `indicator-color` | `indicatorColor` | `string` | — | Sets host CSS custom property --m-tone-badge-fg. |

## Events

- `pendingcancel`: A half-typed filter (a key without a value) was dropped.
- `clear`: The clear button was pressed. Cancelable: cancel it to keep the query and filters; otherwise every removable chip fires remove.
- `input`: Each change to the value as the user types or picks.
- `change`: The value was committed: on blur after typing, or right after a pick.
- `focus`: The field got focus.
- `blur`: The field lost focus.
- `suggestionaccept`: The suggestion was taken: the accept button was pressed, or the user edited the value (detail.edited is true). Fires no input or change.
- `suggestiondismiss`: The dismiss button was pressed. Cancelable: unless cancelled, suggested clears and, after suggest(), the earlier value comes back. Without suggest(), restore the value in this handler.

## Methods

- `focus(options?)`: Focuses the input.
- `blur()`: Removes focus.
- `select()`: Selects the text in the input.
- `suggest(value)`: Shows value as a suggestion: remembers the current value, sets the new one and sets suggested. Dismissing puts the remembered value back. Fires no input or change.

## Slots

- `face`: A small visual after the icon, the prefix or the color swatch, such as a swatch, an icon or a thumbnail, up to 20px tall. First in the box, on desktop it sits as far from the start edge as from the top and bottom.
- `accessory`: Trailing accessory controls.
- `chips`: Applied filter chips / chip groups.
- `pending`: Filter being built (e.g. Vendor is).

## Behavior

- filterOverflow (Molaris): `scroll` (default) keeps filters + query on one sideways-scrolling line with faded edges; `wrap` grows the field.
- clearButton (Molaris): `auto` | `focus` | `none`. Clearing fires cancelable `clear`, then pendingcancel / chip remove unless prevented.

# @matitmui/molaris

## 1.0.7

### Added

- Translations: m-* labels follow the admin's language next to s-* ones. They come from Polaris' config (`globalThis.polaris.translations`, which App Bridge fills in the admin) under Polaris' own keys, such as `actions.clear`, `actions.dismiss`, `actions.removeChip`, `passwordField.showPassword` and `actions.acceptSuggestion`; labels only Molaris has use `molaris.*` keys (`molaris.searchField.appliedFilters`, `molaris.timeField.earlier`, `molaris.sortableList.move`…). `MolarisConfig.translations` overrides either, nested or as flat dotted keys; without either, labels stay in English.
- `MolarisConfig.locale`: the locale for dates, times and currency symbols, when the page should use one other than Polaris' or the browser's.
- `m-select-trigger`: `text-align` (`start`, `center`, `end`) lines up the value text. `center` centers it on the whole box, not on the space the face, the icon, the prefix and the arrow leave.
- `m-choice-list` with `variant="list"`: `check-placement` puts the check of a single list's picked row before the text (`start`), after it (`end`, its column kept so rows don't shift) or nowhere (`none`, the row keeps its fill).
- `m-choice-list` with `variant="list"`: an `s-divider` between choices starts a new group, with space and a line above it.
- Docs: light and dark mode on every page, one setting shared with the playground.
- Playground: a Text align control for `m-select-trigger`; a Check placement control with Check at the end and No check examples for `m-choice-list`.

### Changed

- `m-date-field`, `m-time-field` and the `m-money-field` symbol format in the element's `lang`, then `MolarisConfig.locale`, then the locale the host gave Polaris, then the browser's, as s-* elements do. Before, they used `lang` or the browser's language (`m-money-field`: the nearest `lang` on the page).
- The `input` event of a text-like field, `m-select` and `m-checkbox` is the browser's own event, which reaches the host as it does from an s-* element, so listeners get its `inputType`, `data` and `isTrusted`. The host's value is already updated when it arrives. `change`, which doesn't leave the shadow root by itself, is still dispatched from the host, once.
- AI suggestion buttons are named for the field, "Accept suggested Title" and "Dismiss suggested Title", as in Polaris; a field without a label keeps "Accept suggestion" and "Dismiss suggestion".
- The `face` slot comes first in the box, before the icon, the prefix and the color swatch. In 1.0.6 it came after them.
- The buttons inside a field (password reveal, search clear, eyedropper) share the look of the number steppers and AI suggestion buttons: 40px targets with a fill on touch screens, round 20px buttons on desktop. The eyedropper now looks like a button.
- `m-tabs`: in `pill`, `segmented` and `outline` tabs the selected fill slides to the new tab, the `underline` slides a little slower, and the panel fades in. With reduced motion, nothing moves.
- `m-button-select`: the white raise slides to the picked option, as in `m-tabs`.
- Patterns: the Date range picker's presets show no checks and have lines between groups, as in the admin.

### Fixed

- React 17 and 18: `onChange` on an m-* element never fired, and props arrived as strings, so `values={[...]}` on `m-choice-list` or `m-sortable-list` didn't apply. m-* elements now take JSX props the way Polaris elements do, with no `ref`: `onChange` and every Molaris event (`onRemove`, `onAfterHide`, `onToggle`, `onSuggestionAccept`…) are called from the host, and other props the element has are set as properties, so arrays, numbers and booleans keep their type. Events React delivers itself (`onInput`, `onClick`, `onFocus`…) stay with React, and React 19, which handles custom elements on its own, is left alone.
- An m-* element moved into another document, such as an iframe or a modal's document, lost its styles. It now takes that document's own copy of its stylesheets, and the page's shared ones again when it comes back.
- `m-choice-list`: its `input` event is composed like every other field's, so it reaches listeners outside a shadow root it sits in.
- `m-color-field`: the picker's sliders, such as hue, couldn't be dragged with a mouse on desktop.
- Windows high contrast: text-like fields, `m-select` and `m-select-trigger` keep a visible border and a Highlight ring on focus, as s-* fields do. Their borders were drawn as shadows, which that mode hides.

## 1.0.6

### Added

- `m-button-select`: pick one of a few options, as a row of segmented buttons while they fit and as a select when they don't, so a settings column never overflows. Options are `s-option` or `option` children, like `s-select`; an `icon` on an option shows only the icon, with its text as the name and tooltip. `layout` (`auto`, `buttons`, `select`) and `inline-size="fill"`, `currentLayout` and a `layoutchange` event; the buttons are a radio group (arrow keys, Home, End), and the select is the Molaris select box.
- `m-range-field`: a slider with a number input beside it (a real `m-text-field`, so it focuses and resizes like every field), in the look of the admin's sliders: a rail of thin ticks filled up to the value and a round thumb with a focus ring that grows while it is dragged. `min`, `max`, `step`, `prefix`, `suffix`, `number-input="hidden"`, `tone`, `output` (the value above the thumb while dragging), `marks` (a tick at every step, or labelled values that can be clicked) and `dual` (a range with two thumbs and two number inputs, value "start,end"). Typed values are kept in range and snapped to the step, ↑ and ↓ step (Shift for ten steps); `valueAsNumber`, `valueStart` and `valueEnd` read it as numbers.
- `m-time-field`: a time input in the look of `s-date-field`, with a picker drawn like `s-date-picker`: a grid of times with earlier and later pages (a page per half day at the default 30-minute `step`, AM and PM or the locale's own names), the picked time filled, the current time outlined and times outside `min` and `max` greyed out. Type it any way (`930`, `9:30`, `9h30`, `9pm`, `9:30 PM`); it shows in the visitor's language and the value is always `HH:mm`. A time that can't be read or is out of range fires `invalid` and puts the last value back. Tones, indicator, loading and suggestions as on the other fields.
- A `face` slot on every text-like field (`m-text-field`, `m-text-area`, `m-email-field`, `m-url-field`, `m-password-field`, `m-search-field`, `m-number-field`, `m-money-field`, `m-color-field`, `m-date-field`, `m-time-field`), as on `m-select`: a small visual such as a swatch, an icon or a thumbnail, up to 20px tall, after the icon, the prefix or the color swatch and 8px before the value. First in the box, on desktop it sits as far from the start edge as from the top and bottom, like the swatch of `m-color-field`; in `m-text-area` it sits on the first line.
- Patterns: the Date range picker's start and end times are `m-time-field`s, so a time can be typed or picked.
- `m-sortable-list` and `m-sortable-item`: `padding` (`none`, `small`, `base`) pads each row, the handle included, like a card section, and `handle-placement="top"` lines the handle up with the row's first line of text, for rows that are blocks, such as an option with fields under its name. Set them on the list for every item, or on one item. Padded rows don't take the hover fill.
- `m-sortable-item`: `accessibility-label` names the item for its handle and the announced position, for a row that holds a text field or an editor rather than its name.
- `m-sortable-item`: `clickable` makes the whole row one target, as `s-clickable`: the hover and pressed fills, and a click anywhere but the handle, the end slot and controls inside it (or Enter and Space on its label, a button after the handle) fires `activate`. The hover fill follows pointer moves, so a row that turns clickable under a still pointer, such as an editor closed with its own Done button, doesn't look hovered.
- `m-sortable-list`: `gap` takes the Polaris spacing scale, as `s-stack` does, such as `small-200` for rows of text fields.
- Playground: pages for `m-button-select`, `m-range-field` and `m-time-field`, each with its examples.
- Playground: an Option editor example for `m-sortable-list`, and controls for `padding`, `handle-placement`, `gap` and `clickable`. Options sit in an `m-card` with an `s-divider` between them; a click anywhere on one opens its editor, with its own sortable list of values.

### Changed

- `m-date-field`: the keys work as in `s-date-field`: ←/→ select year, month or day, and ↑/↓ step the selected part by one and keep it selected, with the calendar following and dates that aren't allowed skipped. A month step keeps the day inside the month (Jan 31 → Feb 28). PageUp/PageDown step a month, with Shift a year. Leaving with a date the keys moved fires `change`.
- `m-date-field`, `m-time-field` and `m-color-field`: a whole value pasted in (Ctrl+A, Ctrl+V) is taken as it is and closes the picker; `m-date-field` also reads 2026/03/05 as 2026-03-05.
- `m-color-field`: a click in the input opens the color picker, as in the date and time fields; ArrowDown opens it too, Enter commits what was typed and closes, Escape closes, and leaving the field closes it.
- Children of `m-sortable-list` that aren't items, such as an `s-divider` between rows, keep their places: a drag, the keys and `values` only swap the items around them. Before, a move pushed them to the end.
- A dragged `m-sortable-item` without `padding` lifts on a surface a step larger than the row, so a text field or button in it keeps clear of the surface's edges; the row itself doesn't move or grow.
- `m-sortable-list`: the dragged row follows the pointer freely, also past the ends of the list, and a row makes way once the dragged row's leading edge covers half of the shorter of the two. Rows of the same height swap at the middle as before, and a tall row, such as a block of fields, now passes a short one instead of getting stuck.

### Fixed

- `m-date-field`: the first click in the field opens the calendar (it sometimes took two), and opening keeps a suggested value: the calendar reported the value the field had just given it as a pick, which accepted the suggestion and closed the calendar again. The same report no longer accepts a suggestion in `m-color-field`.
- The warning "Another Molaris (vundefined) is already loaded" no longer shows on every page that loads the script build: it only appears when another copy of Molaris with a different version really is loaded.
- `m-checkbox` and `m-choice` are drawn with Polaris' own choice shadows, as `s-checkbox` and `s-choice`: in admin-next a 1px ring outside the 14px box with a soft drop shadow and a 1px margin, 16px once checked, and the checked, error and disabled shadows. They no longer look smaller than the Polaris controls at rest. A toned box keeps the same ring in the tone's border color. The radio's center shrinks while pressed, and a disabled checked radio is a plain gray dot, as in `s-choice`.
- `m-progress` with `tone="magic"` (or a registered tone) keeps the same gray track as every other tone; only the bar takes the tone.
- Fields with `tone="magic"` no longer color their prefix icon; no tone does, as with the other tones.
- `m-select` and `m-select-trigger`: on desktop a `face` (with no icon before it) sits as far from the start edge as from the top and bottom, like the swatch of `m-color-field`.
- `m-badge tone="magic" color="strong"` takes Polaris' AI accent pair (`color-bg-ai-accent` and `color-text-ai-on-accent`), as the Polaris tones take their accent pair.
- No more Polaris console warnings from Molaris' own Polaris elements: `m-banner`, `m-badge` and `m-clickable-chip` set their icon's `type` before they connect it ("Icon component rendered with no type"), and `m-choice-list variant="auto"` connects its `s-choice-list` once its label, name and choices are set ("ChoiceList should have a name" and "should have a label").
- `m-choice-list variant="auto"` hides its label with `label-accessibility-visibility="exclusive"`, as `s-choice-list`, and an `m-choice`'s `accessibility-label` reaches its choice: both are now passed to Polaris under the names it reads.
- Shared field attributes behave as in Polaris: `icon`, `prefix` and `suffix` show only on the fields that have them (`m-text-field` and `m-number-field` as in Polaris, and `m-url-field`), so `m-text-area`, `m-email-field`, `m-password-field`, `m-search-field` and `m-money-field` ignore them as their Polaris twins do. The `max-length` character counter shows only in `m-text-field` and `m-text-area`, as in Polaris.
- `m-checkbox required` shows no asterisk after its label, as `s-checkbox`; the checkbox is still required.
- `m-money-field`: `currency-code="auto"` also reads Polaris' own currency (the one App Bridge sets in the admin), and with no currency at all it shows no symbol, as `s-money-field`, instead of `$`. The symbol is the one Polaris shows, such as `CA$` for Canadian dollars in English.
- `m-number-field`: a value that isn't a number reads and shows as empty, as in `s-number-field`.

## 1.0.5

### Added

- `m-collapsible`: a heading row that shows and hides the content under it, for FAQs and long settings. Collapsibles with the same `name` open one at a time, like `<details name>`. It has `open`, `heading` (or a `heading` slot), an `end` slot for a badge, summary or link beside the heading (links there stay links; the rest of the row toggles; it wraps under the heading only when it does not fit beside it), `heading-level`, `disabled`, a `toggle` event and `show()`, `hide()` and `toggle(force)`, and is a button in a heading with `aria-expanded` for screen readers.
- `m-sortable-list` and `m-sortable-item`: a list the user reorders by dragging a handle, with a mouse, a pen or a finger (pointer events, so touch works), or with the arrow keys, Home and End on the focused handle. The other rows slide out of the way and the order changes once, on release, with a `change` event (`detail.item`, `from`, `to`, `values`); Escape cancels a drag. Dragging near the edge of a scrolling container (a popover, a modal, the page) scrolls it, and hidden items are skipped. A `locked` item has a greyed-out handle, can't be moved and nothing moves past it; in a `disabled` list every row is drawn disabled. Items have a `value` and an `end` slot as wide as an icon button, so icons and buttons line up; the list has `label`, `disabled`, `values` and `move(item, index)`, and a live region announces each new position.
- `m-choice`: a radio that works on its own, for forms laid out by hand, and the item of `m-choice-list` beside `s-choice` (its `checked` counts as selected). Choices with the same `name` form one group wherever they sit, also in separate blocks: only one is checked, a checked one can't be unchecked by a click, arrow keys move and select (skipping disabled and loading ones) and the group has one tab stop. It is drawn like Polaris' radio (14px at rest, 16px once checked, with a 50% white center), takes `m-checkbox`'s label, details, error, required, disabled, tone, loading and form props, and adds the `details` and `selected-content` slots, `group()` and a `selected` alias. `required` on any choice makes the group invalid until one is checked. `m-select-trigger popup="listbox"` shows a picked `m-choice`'s text, as it does for `s-choice`.
- `m-tabs`, `m-tab` and `m-tab-panel`: tabs, which Polaris lacks. `variant` picks one of four looks: `pill` (the default) fills the selected tab, as the views above admin tables; `underline` draws a line under the row and a bar under the selected tab that slides to the next one; `segmented` raises it in a rounded track; `outline` borders every tab and fills the selected one dark. A badge in a filled selected tab gets a white backing, so see-through tones still read. Tabs are 44px tall on phones and compact on desktop, as Polaris buttons, and pill, segmented and outline tabs are fully rounded. Panels are optional: without them the tabs switch views and fire `change` (`detail.value`, `detail.previous`); with them the selected tab shows its panel and the others stay in the page, hidden, so fields keep their values. Tabs that do not fit go into a More menu, and the selected tab stays out. Inside `m-card padding="none"` the row lines up with the card and the panels take its padding. Tabs take an icon in `start`, a badge in `end` and `disabled`; the row is one tab stop, and the arrow keys, Home and End move and select.
- `m-card`: a `media` slot, placed by `media-placement`: `start` (edge to edge beside the content, and on top when the card is narrower than 490px, the Polaris sm breakpoint, as the old MediaCard), `top` (edge to edge above the content) or `end` (inside the padding after the content, as the old CalloutCard illustration). An `s-image` in a filled box is cropped to cover it; images anywhere else in the card stay content. `dismissible` adds a close button on the top end corner, placed as on `m-banner`, with `dismiss` and `afterhide` as there.

### Changed

- `m-card` fills the height of its grid or flex cell, so cards side by side end on the same line.
- `m-choice-list variant="list"`: the label is drawn and placed like the default variant's: 13px in the regular text color, lined up with the content around the list. Rows take focus like the radios and checkboxes of the default variant: Tab reaches the picked row of a single list (every row of a multiple one), the arrow keys move focus between rows, Space or Enter picks, and the focus ring is on the focused row, never around the whole list. A list an `m-search-field` drives keeps focus in the field.
- Docs: a Setup guide pattern: two paths built from `m-choice` in separate blocks, steps per path, progress, collapse and dismiss.
- Docs: the page navigation marks the section you are reading once its heading passes about a third of the screen, and keeps the section you picked.
- Docs: the Accordion pattern is an FAQ built from `m-collapsible`, with no CSS; "Allow several open" removes the shared `name`.
- Docs: the `m-choice-list` example shows the default choices next to `variant="list"`.
- Docs: the Index table column list is an `m-sortable-list`, so columns reorder by touch too.
- Docs: Concepts covers the Molaris-only elements, what `m-card` adds over `s-section`, and touch and keyboard; components are regrouped (`m-tone-context` with the text inputs, `m-choice-list` and `m-choice` with search and filters) and the `m-choice-list` examples use `m-choice`.
- Docs: every example, pattern and home page demo is built from Molaris twins (`m-text`, `m-badge`, `m-link`, `m-checkbox`, `m-select`, `m-text-field`, `m-choice`…) wherever one exists, and from `s-*` (`s-stack`, `s-grid`, `s-box`, `s-clickable`, `s-image`, `s-thumbnail`) otherwise, instead of plain HTML and custom CSS. A pattern shows a CSS tab only for a piece Polaris doesn't have yet.
- Docs: every choice list in the examples, patterns and playground has a `name`, so its radios are one group with one tab stop, as Polaris expects.
- Playground: `m-collapsible` and `m-sortable-list`.
- Playground: `m-tabs`, with a preset for each look and presets for a settings card, badges and overflow into More.
- Playground: `m-card` presets for a media card, media on top and a callout card, with Media and Dismissible controls.
- Playground: `m-choice`, next to `s-choice` inside `s-choice-list`.
- Playground: the hover card and brand color examples are built from `s-*` the same way.
- Playground: the Molaris side writes every element that has a Molaris twin as its `m-*` element, also inside other components, with kebab-case attributes; the Polaris side stays `s-*`.

### Fixed

- `m-search-field`: a long chip group no longer draws over the next one; chips keep their own width.
- `m-search-field`: a popover anchored to the query gets at least 240px (or the field's width if smaller), lined up with the field's end when the query has no room.
- `m-popover`: a start- or end-aligned surface that would run off the screen flips to the anchor's other edge before it is clamped.

## 1.0.4

### Changed

- The magic indicator is an outlined sparkle on the tone's accent color. Every field's corner badge is 20px on touch screens, where fields are taller, and stays 16px with a fine pointer.
- Suggestion buttons on touch screens are built like `m-number-field`'s +/- buttons (40px squares on a gray fill, 4px apart). With a fine pointer they stay round 20px icon buttons.
- While suggestion buttons show, a suffix such as a unit stays next to the value. The other controls at the end of the box still step aside.
- `m-text-area` floats its label on touch screens, as `m-text-field` does: empty, without a placeholder and unfocused, the label rests inside the box, and it moves up on focus or once there's a value. The label also keeps the same top space as `m-text-field`'s; it sat against the top border.
- `m-checkbox` draws no corner badge, even with `indicator` set: it takes a tone and loading.
- The Custom Elements Manifest, `jsx.d.ts` and `docs/components/*.md` describe every attribute with its accepted values and default, taken from the docs site's `scripts/docs/attributes.js`.
- Playground: `m-color-field` has an example with the eyedropper.
- Docs: links to the previous and next page at the end of every page, tables that stack on phones, and smoother, faster page changes (pages cross-fade, and a link is prerendered as soon as you hover or press it). For AI: a Use with AI page (project rules to save as `AGENTS.md`, MCP setup, prompts and mistakes to catch), a Markdown version of every page with Copy as Markdown and Open in ChatGPT or Claude at the top, and `llms.txt`, `llms-full.txt`, `AGENTS.md`, a sitemap and the Custom Elements Manifest on the site.

### Fixed

- `m-choice-list` on touch screens: no Enter hint, and a tap no longer leaves the active fill on another row, so only the picked row looks selected.
- `m-popover trigger="hover"`: a tap on an activator that takes focus (such as one with `tabindex`) opens the popover. The tap's focus opened it and the tap itself closed it again.

## 1.0.3

### Added

- Suggestions on every field (`m-select` and `m-select-trigger` included): a `suggested` attribute shows two round icon buttons at standard icon size, accept (check) and dismiss (x), with no gap, and dashes the border, as the admin shows an AI-suggested value. The dashes stay while the field has focus, in the color and width of the focused inner border. `suggest(value)` (`suggest(value, displayValue?)` on `m-select-trigger`) shows a suggested value and remembers the current one. Accept keeps it and fires `suggestionaccept`. Dismiss fires a cancelable `suggestiondismiss`, then puts back the remembered value. Editing a suggested value accepts it, with `detail.edited` true. Neither fires `input` or `change`. While the buttons show, everything else at the end of the box hides (suffix such as a unit, steppers, eyedropper, reveal, clear, accessory, counter); selects show them in place of the chevron. Pair with `tone="magic"`.
- `m-select-trigger`: with `popup="listbox"`, a single-pick `m-choice-list` or `s-choice-list` inside the surface commits on its own. A pick sets the value and the choice's text and closes the surface, and each open marks the current value. No `change` listener or `commit()` call is needed.

### Changed

- Toned fields focus exactly like plain ones: Polaris' inner border, focus outline and touch inset ring. Only the tone's wash stays. The inner border was the tone accent.
- `m-text-area` keeps the height of `rows` lines and scrolls longer text inside, like `s-text-area`, instead of growing with its value. Its scrollbar runs the full height against the border, as in `s-text-area`.
- Playground: examples follow one order (Polaris parity, AI-filled, loading, AI suggestion, validation error, then the component's own). Every field, `m-select` and `m-select-trigger` has an "AI suggestion" example, and `m-select-trigger` has a loading one.
- `custom-elements.json` (and the generated `docs/components/*.md`) describes `suggested`, every event (`suggestionaccept` is typed `CustomEvent<{ edited: boolean }>`), the events `m-checkbox` and `m-choice-list` dispatch, and each element's public methods, such as `suggest()`, `commit()`, `stepBy()` and `move()`/`pick()`.

### Fixed

- `m-choice-list`: picks made with clicks, keys or `values` no longer reset when options change, such as hiding options to filter them; hidden options also stay picked.
- Fields keep their focus look while hovered, as in Polaris: the desktop hover rule outranked the focus rule, so hovering a focused field dropped its focus border.
- Fields look focused while their own input has focus (`:has(input:focus, textarea:focus)`, as in Polaris), not while a button inside them has focus, such as reveal or clear.

## 1.0.2

### Added

- `m-select-trigger`: a field that looks like `m-select` (label, value or placeholder, chevron, details, error, icon, tone, indicator, loading) but never opens a native list. A click, Enter, Space, ArrowDown or ArrowUp sends `command` (default `--toggle`) to the `command-for` surface, such as an `s-modal` or `m-popover`. It holds no options (the surface has them): it shows `display-value`, else the value, with an optional `face` slot for a swatch or thumbnail before the text. Adds `popup` for `aria-haspopup`, a reflected `expanded` state that follows the surface's show and hide events, and `commit(value, displayValue?)`, which fires `input` and `change`. Form-associated. Molaris only.
- `m-popover`: `trigger="hover"` opens it when the pointer rests on the activator (the `anchor` element, else the parent) for `show-delay` ms (120) or keyboard focus lands there, and closes it `hide-delay` ms (160) after the pointer leaves both the activator and the content, so the pointer can cross into it. Escape closes it, also with `dismiss="none"`; touch screens toggle it with a tap; a mouse click on the activator or a command changes nothing on a hover-opened popover, so it still closes on leave; a popover opened by `open` or a command never closes on hover. `interest-for` sources (`m-link`, `m-text`) that name an `m-popover` hand it their hover and focus, so they get the same delays and bridge.
- `m-select`: a `face` slot, a small visual before the value such as a color swatch or a thumbnail, inside the same field. The value text still shows and names the select. `m-select-trigger` takes the same slot.
- `isAdminNext()` and `trackTheme()` in the core, for any element that follows a theme-dependent Polaris icon.

### Changed

- Every field's `autocomplete` defaults to `off` (was `on`, `email` on `m-email-field` and `url` on `m-url-field`), so the browser's suggestions never cover the admin's menus, such as the list an `m-search-field` controls. With suggestions off, the inner input also gets a name no other field shares: Chrome matched typing history across fields by their shared inner id, even with `off`. Set `autocomplete` to opt back in.
- `m-banner` inside `m-popover` or `s-popover` tightens its padding to 12px again (16px on the page, as in Polaris). 1.0.1 had dropped this.
- `m-choice-list variant="list"` is laid out like `s-menu`: a 4px inset from its container, rows 2px apart with the option-item corner radius, a translucent fill on the hovered or arrowed-to row and a selected fill on the picked row of a single list. Descriptions use body text and align the check with the first line. Drop the extra padding box you put around a list inside a popover.
- Playground: the inspector has no tabs. Every property shows at once in stacked sections (Molaris additions, Content, State, Layout, Form and accessibility), with the preview-only settings in a last Preview section.

### Fixed

- `m-popover`: a press that started before the popover opened (or while an earlier one was closing) no longer dismisses it on release.
- `m-banner` icons no longer go blank or show a dot while they load. It renders them the way `s-banner` does: `s-icon` with the admin icons (`info`, `check`, `alert-triangle`, `alert-circle`) in the admin theme, and in admin-next (the `p-partial-theme-admin-next` class on `<html>`) `s-internal-icon` with the filled type, when Polaris registers it. It follows theme switches and holds the icon's 20px from the first paint.
- Icons inside Molaris elements take Polaris colors and sizes again. The build wrote the token-suffix placeholder `§` as the CSS escape `\a7`, so every `--s-icon-*` property in banner, badge, checkbox, choice list, chip, link, number field, select, text and the field details stayed unresolved. The literal minifier now keeps UTF-8 and fails the build if the placeholder is lost.
- `m-progress` and `m-badge` with `tone="caution"` showed the default color. Polaris tones that aren't in the Molaris tone registry (`caution`, `neutral`) were read as `auto`; they now come straight from the attribute, and registered tones still resolve through the registry and `m-tone-context`.
- `line-clamp` on `m-text` and `m-link` wraps even when a parent sets `white-space: nowrap` (table cells, card titles), and shrinks inside flex rows.

## 1.0.1

### Breaking

- `m-banner` now matches `s-banner` and only adds the magic tone. The color attributes (`background`, `text-color`, `secondary-text-color`, `icon-color`, `glyph-color`, `action-background`, `action-background-hover`, `action-background-active`, `dismiss-background`) are gone: use `Molaris.registerTone()` for custom colors.
- Removed `dismiss-label` from `m-banner`; the dismiss button is labeled "Dismiss", as in Polaris.
- A banner inside a popover no longer reduces its padding.

### Added

- `m-color-field`: the `s-color-field` twin with tones, an indicator, loading and an optional `eyedropper` that picks a color from the screen (where the browser supports it).
- `m-date-field`: the `s-date-field` twin with tones, an indicator and loading. Like Polaris it shows the date in the user's language and switches to YYYY-MM-DD while editing, part by part with the arrow keys.
- `m-checkbox`: the `s-checkbox` twin with tones and loading.
- `m-text` and `m-link`: the `s-text` and `s-link` twins with `line-clamp`, as `s-heading` and `s-paragraph` have, so a long product name stays on one line in a table cell.
- `m-card`: a card with the look of `s-section` and the API of the old Polaris Card: a heading, header actions slot, footer slot for buttons and a subdued background. It stays a full card wherever it sits.

### Changed

- The playground remembers only light or dark, the canvas background and whether code shows. The component and device start fresh, or from the link.

### Fixed

- The Enter hint of `m-choice-list` no longer scrolls the page when the list appears.

## 1.0.0

First stable release of `@matitmui/molaris`.

- TypeScript library with CDN IIFE (`dist/molaris.js`), ESM, CEM, and JSX types
- Companion `m-*` elements for Polaris: magic tone, indicators, loading, `m-popover`, `m-choice-list`, Index-style `m-search-field` filters
- Docs site + side-by-side playground on GitHub Pages
- Seed-aligned chips (no `disclosure`; `EXPANDED` / `OWNER_DISABLED`), `scrollbarCss()`, `filterOverflow` / `clearButton`

## 1.0.0-rc.3

### Minor Changes

- 70a0842: Add `m-popover` and `m-choice-list`, expand `m-search-field` Index filters, and align chips/banner with seed (expected bundle growth).

## 1.0.0-rc.2

### Minor Changes

- Add `m-popover` and `m-choice-list`, and expand `m-search-field` with Index filter chips / `controls` / `pendingcancel`.
- Added: `scrollbarCss()` helper.
- Added: `m-search-field` `filterOverflow` (`scroll` | `wrap`) and `clearButton` (`auto` | `focus` | `none`), plus a cancelable `clear` event.

### Patch Changes

- Align chips with seed: remove `disclosure`, add EXPANDED / OWNER_DISABLED protocols; banner in-popover padding; CDN docs use `polaris-2.js`.
- Fixed: `m-popover` and `m-text-area` now use the Polaris scrollbar (thin rounded thumb, token colors, hover states).
- Fixed: Index filter chips stay on one scrolling line by default (`contain: inline-size`) so a long row no longer widens the field in grid/flex parents.

## 1.0.0-rc.1

### Patch Changes

- Point `repository` / `homepage` / `bugs` at https://github.com/thangndgit/molaris and add theme CDN integration guide.

## 1.0.0-rc.0

### Major Changes

- First release candidate: TypeScript library, CDN and ESM builds, types and the playground.

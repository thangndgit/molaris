# @matitmui/molaris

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

# Held back from a release

These elements are built, tested and documented in the source, but not part of the current release
(not registered, not exported, docs pages switched off). To release them, follow src/preview.ts and move these
lines into the release's CHANGELOG section.

## Held back from 1.0.6

### Added

- `m-field`: the box of a text field around any control, to build the inputs Polaris doesn't have. The default slot takes an input, a textarea, a select or any focusable element; `face` (a small visual such as a swatch, which on desktop sits as far from the edge as from the top and bottom, like the swatch of `m-color-field`; the same slot name as on `m-select` and `m-select-trigger`) and `foot` sit inside the box. `foot` takes text such as a unit, beside the value, and controls such as buttons, an `m-toolbar` or an `m-select-trigger` (drawn flat there), which stand as tall as the box; when the last one is a control it reaches the end of the box. `toolbar` puts a bar along the top for an editor. On touch screens the label sits inside the box as on `m-text-field`, and an empty input shows it on the value line instead of the placeholder; `label-placement="outside"` keeps it above. Label, details, error, tones, indicator, loading, `read-only` and `padding="none"` as on the other fields.
- `m-toolbar`, `m-toolbar-group` and `m-toolbar-button`: a toolbar with one tab stop and arrow-key navigation, groups set apart by space and an `end` slot. It keeps to one row: buttons that don't fit move into a More (…) menu one at a time from the end, a group's buttons together there (`overflow="wrap"` wraps instead). Buttons take an icon or text (for marks Polaris has no icon for, such as S or x²), `toggle` (a click flips `pressed`, like a checkbox; an editor sets it from its selection) for bold or italic, `disclosure` for a menu, and `command-for` to open a popover. A press doesn't take focus, so an editor keeps its caret, selection and focus ring; buttons grow to touch size on phones.
- Patterns: Rich text editor and Code editor, built from `m-field` and the toolbar, with Tiptap, CodeMirror and Prettier behind them.
- Playground: pages for `m-field` (Border, Text style, an editor and AI states) and the toolbar (formatting, More menu, wrap), each with its examples.

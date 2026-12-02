# Rules to keep (agreed with the owner)

## What Molaris is
- Mods of existing Polaris components, never new components. `m-filter-field` and `m-listbox` were rejected and removed.
- Every `m-*` keeps the matching `s-*` look and behavior; additions are opt-in. Never touch or patch `s-*`.
- Works in plain React JSX (React 18 and 19) with no wrappers: camelCase props, lowercase aliases, `"false"` booleans.
- Clean-room: don't copy polaris-2.js code. Read it for behavior parity (https://cdn.shopify.com/shopifycloud/polaris-2.js).
- Polaris runs the admin-next (light) theme by default. Parity means parity with admin-next.

## Tokens
- Never hardcode a Polaris token suffix. CSS uses `p('space-300', '.75rem')`, which writes `var(--p-space-300§, .75rem)`;
  core replaces `§` with the suffix detected at runtime (sheet scan, then computed style), and rebuilds sheets
  if Polaris boots later. `-6e076` is only the fallback. Every token keeps a literal fallback value.

## Attributes
- `s-*` read camelCase attributes (`readOnly`, `labelAccessibilityVisibility`, `maxLength`); kebab-case is ignored.
  Molaris accepts both. Docs and examples use camelCase.
- `s-popover` sizes accept only px, %, `0`, `auto`, `none` (rem is ignored). See reference/polaris/polaris-props.json.

## Behaviors worth documenting
- Fields: `tone` (magic, info, success, warning, critical), `indicator`, `indicatorLabel`, `loading`. Error overrides tone and indicator, as in Polaris.
- Loading: inert, dimmed to .45, 1.2s sheen; reduced motion shows a pulse.
- `m-badge color="strong"` is an approved addition.
- `m-clickable-chip removeOnHover`: the chip grows to reveal the remove button (no clipping).
- `m-search-field`: slots `chips` and `pending` for Index filters; placeholder hides once filters are applied;
  keyboard: ArrowLeft into chips, Backspace removes, Enter picks.
- `m-choice-list variant="list"`: menu-style list, arrow keys and Enter, `enterHint` only shown when set.
- `m-popover`: same command protocol and focus rules as `s-popover` (`--show/--hide/--toggle`, focus stays on the
  activator, returns on close, closes when the activator scrolls away); adds `placement`, `anchor`, `inlineSize="anchor"`,
  controlled `open`, `showOverlay/hideOverlay/toggleOverlay`.
- `m-banner` inside `s-popover` or `m-popover`: padding 16px → 12px; gap and radius unchanged. Automatic.
- Tones: `Molaris.registerTone()` adds tones shared by every element.

## Playground rules
- Two panes: Polaris (`s-*`) and Molaris (`m-*`), same markup and wiring except Molaris-only features.
- A prop is "shared" only if Polaris has it (polaris-props.json) AND it does something in admin-next. Everything else
  is a Molaris addition (`mOnly`) or a Molaris-only value (`mOnlyValues`). When an addition is in use, the Polaris pane
  shows a hatched cover labelled "Molaris adds: …" (neutral wording, never disparaging Polaris).
- Hide a control only when it truly does nothing (indicator without tone). Placeholder and showValue always show.
- No Events panel. Props are not persisted; each component opens on its first preset ("Polaris parity").
- Icons offered must exist in polaris-icons.json (public list).
- Visual system: neutral graphite workbench, Shopify green #008060 only for Polaris, vermilion #c8401f only for
  Molaris, no gradients, color always paired with a word, spacing scale 4/8/12/16/24/32, text 13.5px, titles 24px.
- All sample content is English.

## Added Dec 2 (latest)
- Scrollbars: `scrollbarCss(selector, { spacious })` in molaris-core reproduces Polaris's scroll box (native scrollbar
  styled with CSS, not a JS scrollbar): rounded thumb inset in a transparent track, color-scrollbar-thumb-* tokens
  (default, box hover/focus, thumb hover, active), 150ms fade via the registered `--m-scroll-thumb`, base 10px/3px,
  spacious 16px/6px, only under (pointer: fine), Firefox thin + colors, smooth scroll unless reduced motion.
  Used by m-popover (spacious) and m-text-area (base). This is parity, not a Molaris addition.
- m-search-field `filterOverflow`: "scroll" (default, as in the admin) keeps filters + query on one line that scrolls
  sideways with no visible scrollbar and faded clipped edges. It shows the end while the query has focus and goes back
  to the first filter once the field is left (focus out and its popover closed). A vertical mouse wheel scrolls it
  sideways without Shift, hands back to the page at the ends, and ignores trackpad sideways scrolling, Shift/Ctrl/Cmd
  and wrap mode. "wrap" lets filters wrap and the field grow. The track has `contain: inline-size` so a long row never
  widens the field in grid/flex parents (that was a real bug; keep it).
- m-search-field `clearButton`: "auto" (default: while there is a query, as s-search-field; with filters also while
  focused or its popover is open, as the admin), "focus", "none". Clearing empties the query and fires a cancelable
  `clear`; if not canceled it cancels the pending filter and fires `remove` on each removable chip. Apps that re-render
  filters should handle `clear` and drop them all at once.
- Lesson: in MolarisInputField subclasses, `this.control` queries the shadow tree, so grab it before moving it.

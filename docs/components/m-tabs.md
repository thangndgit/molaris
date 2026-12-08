# `<m-tabs>`

A row of tabs that switches between views or sections, in four looks: pill (default), outline, segmented or underline, with optional panels and a More menu for tabs that do not fit. Molaris only.

**Class:** `MTabs`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `value` | `value` | `string` | — | The value of the selected tab. It reflects when the user picks a tab, and setting it selects that tab without firing `change`. With no value, the first enabled tab is selected. A tab with no value is known by its position, from `0`. |
| `variant` | `variant` | `string` | `pill` | `pill` fills the selected tab, as the views above admin tables. `underline` draws a hairline under the row and a bar under the selected tab, which slides to the next one; it suits tabs at the top of a card. `segmented` sets the tabs in a rounded track and raises the selected one, for a few short views. `outline` borders every tab and fills the selected one dark, like chips. Tabs are 44px tall on phones and compact on desktop, as Polaris buttons. Accepts: `pill`, `outline`, `segmented`, `underline`. |
| `accessibility-label` | `accessibilityLabel` | `string` | — | Names the row of tabs for screen readers, such as "Customer views". |

## Events

- `change`: The user picked a tab, by click, keys or the More menu. select() and setting value do not fire it.

## Methods

- `select(value)`: Selects the tab with this value, as setting value does. It does not fire change.

## Slots

- `(default)`: The m-tab-panel elements, one per tab, shown under the row.
- `tab`: Filled by the m-tab children; no need to set it.

## Behavior

- Without panels the tabs only switch views: listen to change. With m-tab-panel children, the selected tab shows its panel and the others are hidden, not removed, so fields keep their values.
- Tabs that do not fit go into a More menu, measured when the row is resized; the selected tab always stays in the row. Inside m-card padding="none" the row lines up with the card and the panels take its padding.
- WAI-ARIA tabs: a tablist with aria-selected tabs that control their panels and one tab stop. ArrowLeft and ArrowRight (mirrored right to left), Home and End move and select, skipping disabled tabs.

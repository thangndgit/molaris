# `<m-tab>`

One tab of an m-tabs: its label, an icon before it and a badge after it. Molaris only.

**Class:** `MTab`

## Attributes / properties

| Attribute | Property | Type | Default | Notes |
|---|---|---|---|---|
| `value` | `value` | `string` | — | Matches the `m-tab-panel` with the same value, and becomes the value of `m-tabs` when the tab is selected. |
| `disabled` | `disabled` | `boolean` | `false` | The tab can not be selected and the arrow keys skip it. In the More menu it shows greyed out. |

## Events

_None_

## Methods

_None_

## Slots

- `(default)`: The label.
- `start`: Before the label: an s-icon.
- `end`: After the label: an s-badge or m-badge count, read with the tab name.

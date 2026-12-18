# Adding a component

A new `m-*` element touches four places: the library, the docs content, the playground and the changelog.
The docs site is generated from data, so the home gallery, its filter counts, the Components page, the
sidebar and search all pick a new component up without layout changes.

## 1. The library

1. Add `src/components/<name>/<name>.ts`, following an existing component of the same kind:
   - It is the twin of a Polaris web component (`s-<name>`). Molaris only modifies components Polaris has;
     it never adds unrelated new widgets, and it never touches `s-*` elements.
   - Shared props behave and look exactly like Polaris's. Everything else is an opt-in Molaris addition.
   - Clean-room: write the code yourself. Never copy from `polaris-2.js`.
   - Read Polaris tokens through `p('<token-name>', '<fallback>')` from `internal/core.js`. Never hardcode a
     token suffix or a value that has a token.
   - Fields extend `MolarisInputField` (`internal/input.js`), so tones, the indicator and loading come for free.
2. Register it in `src/index.ts`.
3. Add tests in `<name>.test.ts`, then run `npm run build:lib` (regenerates `custom-elements.json` and the JSX
   types) and `npm run check:parity`.
4. If the Polaris twin has props `reference/polaris/polaris-props.json` doesn't list yet, update that file first.
   The parity check and the docs both use it: an attribute the twin also has is tagged **Shared**; any other
   is tagged **Molaris**.

## 2. Docs content (`scripts/docs/content.js`)

All copy and examples live here. Add the component's key (its tag without `m-`) to each of these:

| Entry      | What it is                              | Rules                                                                                                                                                                                                          |
| ---------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ABOUT`    | One or two sentences                    | First sentence says what it is (the gallery shows only that one). The second starts "Molaris adds …". Molaris-only components end with "Molaris only."                                                         |
| `GROUPS`   | Which group it belongs to               | Pick an existing group. Add a group only when four or more components need it; the gallery filter shows one pill per group.                                                                                    |
| `PREVIEW`  | The gallery card's preview              | Static and small: about 250px wide, under 140px tall. Show what Molaris adds (a tone, an indicator, loading, chips). Real attributes only, no scripts or ids. It renders inert, so nothing in it is clickable. |
| `EXAMPLES` | The live example on the Components page | Shown with its code. Can be larger and interactive. Wire behaviour in `assets/docs.js` with a `data-demo-*` attribute, never inline scripts.                                                                   |

Then add a line to `CHANGELOG` (and `CHANGELOG.md`) under the next version.

The Components page lists every attribute from `custom-elements.json` automatically, with its Shared or
Molaris tag, so keep JSDoc descriptions on the component's attributes accurate.

## 3. The playground

1. Add `docs-site/playground/components/<name>.js`, copying the pattern of an existing one.
2. Add its definition and presets in `docs-site/playground/components/definitions.js`, and export it from `components/index.js`:
   - A "Polaris parity" preset first: no Molaris attributes, and both panes must look the same.
   - Then one preset per Molaris addition, named after what it shows ("AI suggestion", "Loading").
   - A prop counts as shared only when `s-<name>` really accepts it. Values Polaris lacks go in `mOnlyValues`.
   - Hide a control only when it truly does nothing.
3. Put it in the same group in `docs-site/playground/catalog.js` as in `GROUPS`, and use only icons that
   exist in Polaris (check `reference/polaris/polaris-icons.json`).

## 4. Check

Run `npm run dev`, then look at:

- the home gallery: the card's preview fits, the group pill's count went up, the twin shows on the card;
- the Components page: the live example works, attributes are tagged correctly;
- search (⌘K or `/`) finds the component;
- the playground: the parity preset matches Polaris, each Molaris preset shows its addition.

## Design rules for docs and playground

- Monochrome UI: ink, white and grays. The only color on screen comes from live components. Polaris is
  marked with a hollow dot or an outlined `s-` tag, Molaris with a solid dot or a solid `m-` tag.
- Fonts: Bricolage Grotesque for page and section headings, Inter for text, JetBrains Mono for code.
- No eyebrow labels above headings and no helper text in product UI. Gradients only as the soft gray
  backgrounds behind previews and the hero; never colored.
- Motion stays subtle and respects `prefers-reduced-motion`.

# Molaris architecture

**Behavior source of truth:** `molaris-seed/src/` (v0.8.0 handover)  
**Library implementation:** `src/` (TypeScript → Vite IIFE + ESM)  
**Polaris reference:** `reference/polaris/` (props + icons; not shipped)  
**Runtime version:** `package.json` / `src/version.ts` → `Molaris.version`

Molaris is a **companion / mod** for Shopify Polaris web components (`polaris-2.js`). It registers `m-*` custom elements that mirror `s-*` twins, reuse Polaris design tokens (`--p-*`) and inner Polaris parts (`s-icon`, `s-button`, …), and add what Polaris does not yet ship: **`tone="magic"`**, tinted fields with a **corner indicator badge**, **loading sheen**, **anchored `m-popover`**, **filter chips on `m-search-field`**, **`m-choice-list variant="list"`**, chip remove-on-hover / group, progress label/%/size.

It is **clean-room** relative to `polaris-2.js`: matching visual values is intentional; copying Polaris implementation is not.

---

## 1. Module graph

```
molaris-2.js                          entry: ELEMENTS map, define(), window.Molaris
├── molaris-tone-context.js           <m-tone-context>
├── molaris-banner.js                 <m-banner>
├── molaris-select.js                 <m-select>
├── molaris-{text,email,url,…}-field  text-like fields
│     └── molaris-input.js            MolarisInputField (shared text core)
├── molaris-badge.js / progress.js
├── molaris-clickable-chip-group.js
│     └── molaris-clickable-chip.js
│           └── molaris-loading.js
└── (all of the above)
      └── molaris-field.js            FieldController, FIELD_COLOR_PROPS, renderLabel
            └── molaris-element.js    MolarisElement
                  ├── molaris-context.js   context protocol + toneContext
                  └── molaris-core.js      tokens, sheets, tones, ready, VERSION
```

Theme resolution today: `snippets/import-map.liquid` maps `@theme/molaris-*` → `asset_url`. In the extracted library these become relative imports / a package alias.

**Registration order** (providers and chips first):

1. `tone-context`
2. `banner`, `select`, text-like fields, `badge`, `progress`
3. `clickable-chip` then `clickable-chip-group`
4. `popover`, `choice-list`

`installProperties()` runs on every class before `customElements.define`. Safe re-define: skip if the tag already exists. Alternate prefixes get a thin subclass (a class can back only one tag).

**Config (`window.MolarisConfig` before load):**

| Key                 | Effect                      |
| ------------------- | --------------------------- |
| `autoDefine: false` | Skip automatic `define()`   |
| `prefix`            | Tag prefix (default `'m'`)  |
| `currencyCode`      | Money field `auto` currency |

**Public runtime API (`window.Molaris` / exports):**

| Member                                  | Description                                                                                                          |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `version`                               | Semver string from `package.json` / `src/version.ts`                                                                 |
| `ready`                                 | `Promise<boolean>` — Polaris `s-icon` defined within 6s                                                              |
| `define(prefix?)`                       | Register elements                                                                                                    |
| `registerTone(name, spec)`              | Add/replace a tone; rebuilds sheets; re-renders tracked instances                                                    |
| `tones`                                 | Registered tone names                                                                                                |
| `DESKTOP_QUERY`                         | `'(min-width: 48rem), (pointer: fine)'`                                                                              |
| `scrollbarCss(selector, { spacious? })` | Named export of molaris-core: Polaris scroll-box CSS for shadow sheets (see [CONCEPTS.md](./CONCEPTS.md#scrollbars)) |

Also exported for extension authors: element classes, `MolarisElement`, `createContext`, `ContextProvider`, `ContextConsumer`, `scrollbarCss`.

---

## 2. Internals

### 2.1 `molaris-core` — tokens, sheets, tones

- **Token bridge:** Polaris CSS custom properties carry a build suffix (`--p-color-bg-surface-6e076`). Source CSS uses `§` as a placeholder; `p(name, fallback)` emits `var(--p-<name>§, <fallback>)`. Suffix is detected from adopted / document stylesheets (`FALLBACK_SUFFIX = '-6e076'`), then sheets rebuild.
- **Constructable stylesheets:** `defineSheet(id, source)` + `adoptSheets(root, ids)`. Fallback: inject `<style>` when `adoptedStyleSheets` / `replaceSync` are unavailable.
- **Polaris readiness:** races `customElements.whenDefined('s-icon')` vs 6s timeout; warns if missing.
- **Tone registry:** built-ins `info | success | warning | critical | magic`. Each tone expands to `--m-tone-*` host variables (surface, fill, accent, field wash, badge, etc.). Sheet emits both `:host([tone=…])` and `:host(:state(tone-…))` so inherited tones work without writing attributes.
- **Badge glyphs:** `sparkle | info | check | alert` (SVG); `badgeFor(tone)`.
- **Scrollbars:** `scrollbarCss(selector, { spacious? })` returns Polaris scroll-box CSS (native webkit/Firefox scrollbars, token thumb states). Used by `m-popover` (spacious) and `m-text-area` (base). Full write-up: [CONCEPTS.md — Scrollbars](./CONCEPTS.md#scrollbars).

### 2.2 `molaris-element` — base class

Modeled after Polaris-style bases (described in comments; not copied):

| Feature             | Behaviour                                                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `static props`      | Type `'string' \| 'boolean' \| 'number'` or `{ type, default, min, max, floor }` → observed attrs + camelCase properties                                |
| `static colorProps` | Attr → CSS custom property on the host                                                                                                                  |
| `static events`     | Installs `on<event>` handler properties                                                                                                                 |
| React 18 aliases    | Lowercased camelCase attrs (`commandfor`) map to kebab (`command-for`)                                                                                  |
| Boolean `"false"`   | Treated as off (attribute removed)                                                                                                                      |
| Update batching     | Microtask `requestRender` → `willUpdate` → controllers → `render` → `updated`; `updateComplete`                                                         |
| Controllers         | Lit-style `{ hostConnected, hostDisconnected, hostUpdate, hostUpdated }`                                                                                |
| Shadow              | Open; optional `delegatesFocus`; sheets `base` then `static.sheets`                                                                                     |
| `ElementInternals`  | Attached once; exposed via private `internalsOf(el)`                                                                                                    |
| Tone                | Own registered attr, else `<m-tone-context>` if `inheritsTone`, else `'auto'`. `tone="auto"` opts out of context. Custom state `tone-*` for inheritance |
| Breakpoint          | Shared `matchMedia(DESKTOP_QUERY)` via `watchBreakpoint()`                                                                                              |

### 2.3 `molaris-context` — community context protocol

`context-request` events (bubbles + composed). `Symbol.for('molaris.context.*')` for identity across duplicate loads. `toneContext` used by `<m-tone-context>` → fields with `inheritsTone`.

### 2.4 `molaris-field` + `molaris-loading`

**FieldController** (select + all text-like fields):

- Details / error line (`.field-details`) with `s-icon type="alert-circle"` when `error`
- Tone wash on `.m-box` (`.toned`), corner `.m-badge` when `indicator` and tone ≠ `auto`
- Loading via `setLoading`

**`FIELD_COLOR_PROPS`:** `background` → `--m-tone-field-bg`, `border-color` → `--m-tone-border`, `indicator-color` → `--m-tone-badge-fg`.

**`renderLabel`:** appends ` *` in `--p-color-text-critical`, `aria-hidden="true"`.

**Loading (`setLoading`):**

| Rule           | Spec                                                                               |
| -------------- | ---------------------------------------------------------------------------------- |
| Freeze         | `.loading` + `aria-busy` + `inert` (no hover, caret, focus, Tab)                   |
| Dim            | Direct children opacity `.45`, **except** native `<select>` overlay and `.m-badge` |
| Badge          | `.m-badge` at `z-index: 2`                                                         |
| Sheen          | `::after`, `z-index: 1`, 12% neutral or 24% toned accent, `1.2s` linear            |
| Reduced motion | `1.6s` pulse to opacity `.35`                                                      |
| Host           | `:host([loading]) { cursor: progress }`                                            |

**Tone + focus (fields):**

- Tinted wash kept on focus.
- Desktop / fine pointer: inner border → `--m-tone-accent`; Polaris blue focus outline stays.
- Touch: Polaris blue inset focus.
- No tone (`auto`): fully neutral Polaris look.
- Error / disabled / read-only / loading exclude tone hover / focus washes as coded.

---

## 3. Public element API

Convention: every declared attribute is also a camelCase property. UI copy is English. Consumers are plain-JS React apps using elements in JSX directly.

### 3.1 `<m-tone-context>`

|        |                                                                                                           |
| ------ | --------------------------------------------------------------------------------------------------------- |
| Class  | `MToneContext`                                                                                            |
| Props  | `tone`                                                                                                    |
| Sheets | `tone-context` (`display: contents`)                                                                      |
| Slot   | default                                                                                                   |
| Notes  | Layout-free provider; fields with `inheritsTone` consume it. Banner / badge / progress / chip do **not**. |

### 3.2 Fields — shared surface

**Molaris additions on all fields:** `tone`, `indicator`, `indicator-label`, `loading`, plus `FIELD_COLOR_PROPS`.

**Form association:** `formAssociated = true`, `delegatesFocus = true`, `inheritsTone = true`. `ElementInternals.setFormValue`, `formResetCallback`, `formDisabledCallback`.

**Events (fields):** re-dispatched `input` (`bubbles`, `composed`) and `change` (`bubbles`). **No** `static events` → **no** `oninput` / `onchange` properties installed (React must use `addEventListener` or native JSX synthetic handling may not wire `onChange` to the host the same way as Polaris — see §5).

#### `<m-select>` — `MSelect`

| Attr                                                                      | Type    |
| ------------------------------------------------------------------------- | ------- |
| `label`, `label-accessibility-visibility`, `name`, `value`, `placeholder` | string  |
| `disabled`, `required`, `indicator`, `loading`                            | boolean |
| `details`, `error`, `icon`, `tone`, `indicator-label`                     | string  |
| + color props                                                             | string  |

- Light-DOM children: `s-option` / `option`, `s-option-group` / `optgroup` (MutationObserver rebuild).
- Invisible native `<select>` overlay + painted value + `s-icon type="select"`.
- **Missing vs text family:** no `default-value`, no `read-only`.
- **`required`:** sets `aria-required` only — **not** native `select.required` (Constraint Validation gap).
- **`name`:** falls back to `label` when empty (text fields do not).
- Parts: `label`, `field`, `value`, `indicator`, `details`.
- Methods: `value`, `form`, `focus`, `blur`.

#### Text-like family — `MolarisInputField`

Base props: `label`, `label-accessibility-visibility`, `name`, `value`, `default-value`, `placeholder`, `disabled`, `read-only`, `required`, `details`, `error`, `autocomplete`, `tone`, `indicator`, `indicator-label`, `loading` (+ colors).

Hooks for subclasses: `prefixContent`, `suffixContent`, `configureControl`, `renderTrailing`, `acceptsInput`, `commitValue`.

Shared methods: `value`, `form`, `focus`, `blur`, `select()`, `commitValue()`, `createIconButton()`.

Slot: `accessory`.

| Element                 | Extra / overrides                                                                                                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<m-text-field>`        | `icon`, `prefix`, `suffix`, `max-length`, `min-length`                                                                                                                                                |
| `<m-text-area>`         | `control=textarea`, `floatingLabel=false`, `counter=bottom`, `rows` (default 2), length props; no icon/prefix/suffix props                                                                            |
| `<m-email-field>`       | `inputType=email`, length props                                                                                                                                                                       |
| `<m-url-field>`         | `inputType=url`, icon/prefix/suffix, length props                                                                                                                                                     |
| `<m-password-field>`    | Reveal trailing (`view`/`hide`); length props; autocomplete stays base `'off'`                                                                                                                        |
| `<m-search-field>`      | Prefix defaults to `search` icon; clear trailing; length props; slots `chips`/`pending`; `controls`; `filterOverflow` (`scroll`/`wrap`); `clearButton` (`auto`/`focus`/`none`); cancelable `clear`    |
| `<m-number-field>`      | `min`/`max`/`step`/`input-mode`/`prefix`/`suffix`; **`type=text`** + char filter; steppers (chevrons desktop, +/− touch); ↑/↓ keys; `stepBy()`; `role=spinbutton`                                     |
| `<m-money-field>`       | `inputType=number`; `min` default **0**; `currency-code` (`auto` → `MolarisConfig.currencyCode` → `Shopify.currency.active` → `USD`); `Intl` symbol prefix; blurs on wheel while focused; no steppers |
| `<m-color-field>`       | Swatch + `s-color-picker` panel (`AnchoredPanel`); `prefixNode()` swatch; opt-in `eyedropper`; hex (+ alpha)                                                                                          |
| `<m-date-field>`        | Calendar icon + `s-date-picker` panel; `YYYY-MM-DD`; `invalid` / `viewchange`                                                                                                                         |
| `<m-checkbox>`          | Choice box; tone wash on the box only; `loading` sheen on the row                                                                                                                                     |
| `<m-text>` / `<m-link>` | Typography twins; Molaris adds `line-clamp` (`clamp.ts`); command/interest helpers from `command.ts`                                                                                                  |

Label layout: outside on desktop (`watchBreakpoint` / CSS), inside on touch; floating label when empty and unadorned (text-area never floats).

### 3.3 `<m-banner>` — `MBanner`

| Attr          | Type    | Notes                             |
| ------------- | ------- | --------------------------------- |
| `tone`        | string  | Does **not** inherit tone context |
| `heading`     | string  |                                   |
| `dismissible` | boolean |                                   |

- Events: `dismiss` (**cancelable**), `afterhide`. `ondismiss` / `onafterhide` installed.
- `dismiss()`: if `dismiss` not cancelled → `hidden = true` → `afterhide`.
- Slots: default body, `secondary-actions`.
- Polaris parts: `s-internal-icon`, `s-heading`, `s-paragraph`, `s-button-context`, `s-button`.
- Default host CSS paints **info** palette even when effective tone is `'auto'` (visual vs API mismatch).
- `role="alert"` for `critical`, else `status`.

### 3.4 `<m-badge>` — `MBadge`

| Attr      | Type    | Notes                                                                         |
| --------- | ------- | ----------------------------------------------------------------------------- |
| `tone`    | string  | Polaris set includes `neutral`, `caution`; other registered tones → `.tinted` |
| `color`   | string  | `base` \| `strong`                                                            |
| `size`    | string  | `base` \| `large` \| `large-100`                                              |
| `icon`    | string  | icon-only when slot empty                                                     |
| `loading` | boolean | Molaris-only                                                                  |

- Slot: default label. Creates `s-icon` when `icon` set.
- No `colorProps`, no tone inheritance.

### 3.5 `<m-progress>` — `MProgress`

| Attr                           | Type    | Notes                                                       |
| ------------------------------ | ------- | ----------------------------------------------------------- |
| `value`                        | number  | **Absent** = indeterminate; empty string parses as `0`      |
| `max`                          | number  | default `1`                                                 |
| `tone`                         | string  | `magic` gets AI gradient via `[tone="magic"]` attr selector |
| `accessibility-label`, `label` | string  | `label` is Molaris-only                                     |
| `show-value`                   | boolean | Molaris-only; ignored when indeterminate                    |
| `size`                         | string  | `small` \| `base` \| `large` (Molaris)                      |

- ARIA `role=progressbar`; reduced-motion pulse for indeterminate.
- No Polaris child elements; tokens only. No events.

### 3.6 `<m-clickable-chip>` — `MClickableChip`

**Polaris-aligned:** `color` (`base`\|`strong`\|`subdued`), `removable`, `disabled`, `hidden`, `href`, `graphic` slot, `accessibility-label`, `command-for` / `commandfor`, `command` (default `--auto`).

**Molaris:** `tone`, `icon`, `remove-label` (default `"Remove"`), `loading`, `remove-on-hover`. No disclosure chevron (matches `s-clickable-chip` / seed).

| Behaviour        | Detail                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focus            | `delegatesFocus`; `focus`/`blur` forward to inner `button`/`a`                                                                                          |
| Command          | Dispatches `CommandEvent` to target (shadow-piercing id walk); outside click / Escape → `--hide`                                                        |
| Remove           | Bubbling **non-cancelable** `remove`; does **not** auto-hide                                                                                            |
| Afterhide        | When `hidden` becomes set                                                                                                                               |
| remove-on-hover  | Fine pointer: chip looks plain until hover or keyboard-focus on ×; **grows** to reveal × (never clips label); × has no own hover; chip keeps hover fill |
| strong           | Intentionally paints like `base` (admin-next parity comment)                                                                                            |
| Segment          | `[SEGMENT](position)` symbol API for chip group                                                                                                         |
| Expanded / owner | `[EXPANDED](open)` and `[OWNER_DISABLED](disabled)` symbol protocols for filter / menu owners                                                           |

Events installed: `onremove`, `onafterhide`.

### 3.7 `<m-clickable-chip-group>` — `MClickableChipGroup`

| Attr                  | Type                           |
| --------------------- | ------------------------------ |
| `gap`                 | `base` \| `none`               |
| `accessibility-label` | string → `aria-label` on group |

- `gap="none"`: joins visible chips as segments (`first`/`middle`/`last`/`only`); re-joins when a chip is `hidden` (MutationObserver).
- Only upgraded `MClickableChip` children participate. No Polaris twin (playground fakes with `s-stack`).

---

## 4. Behaviour checklist (must preserve; write tests before refactor)

| Spec                                                                                                                       | Status in source                                  |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Tone wash kept on focus; desktop accent inner border + blue outline; touch blue inset; `auto` = neutral                    | Implemented in `molaris-field` + input/select CSS |
| Loading: inert freeze, dim .45, sheen 1.2s / reduced-motion pulse 1.6s; select overlay + badge not dimmed; badge z-index 2 | `molaris-loading`                                 |
| Required asterisk ` *`, critical color, `aria-hidden`                                                                      | `renderLabel`                                     |
| Number: steppers, ↑/↓, filter, min/max/step                                                                                | `molaris-number-field`                            |
| Money: Intl currency; auto → Config → Shopify → USD; blur on wheel                                                         | `molaris-money-field`                             |
| Chip: Polaris props + Molaris extras; remove-on-hover grow; delegatesFocus; `remove` + `afterhide`; CommandEvent           | `molaris-clickable-chip`                          |
| Chip group `gap` base/none + re-join on hide                                                                               | `molaris-clickable-chip-group`                    |
| Badge / Progress: tones, sizes, icon/icon-only, indeterminate, magic gradient, show-value                                  | As documented above                               |

---

## 5. Known asymmetries (seed-aligned; do not “fix” casually)

Intentional or seed-parity gaps — change only with an explicit API decision:

1. **Select `required`:** `aria-required` only — not native Constraint Validation (text fields set `control.required`).
2. **Select missing `default-value` / `read-only`** present on text family.
3. **Select `name` fallback to `label`** — asymmetric with text fields.
4. **No `static events` on fields** — no `oninput`/`onchange` props; use DOM events / JSX listeners on the element.
5. **Number vs money control model:** number uses `type=text` + filter + steppers; money uses native `type=number` + currency prefix; default `min` differs (`-Infinity` vs `0`).
6. **`autocomplete`:** every field defaults to `'off'` (1.0.2; was `'on'`, `email` and `url`). With `off`, the inner input gets a unique name so Chrome has no shared typing history to suggest. Not forced to `current-password`.
7. **Banner default paint:** CSS defaults to info palette while JS tone is `'auto'` with no attribute.
8. **Tone inheritance split:** fields yes; banner / badge / progress / chip no.
9. **Dismiss vs remove asymmetry:** banner `dismiss` cancelable + auto-hides; chip `remove` not cancelable + does not hide.
10. **`command-for` vs `commandfor`:** both work via alias; prefer `commandFor` / `command-for` consistently in docs.
11. **`color="strong"` on chip** is visually a no-op (admin-next parity).
12. **Progress magic gradient** keyed on attribute `[tone="magic"]` only, not custom state.
13. **Badge `neutral` / `caution`** vs other components’ tone lists not fully aligned.
14. **Hard-coded English** strings (`Dismiss`, `Remove`, Show/Hide password, stepper labels) — no `MolarisConfig.i18n` yet.

Fixed vs early prototype notes: single `VERSION` from `package.json`; warn once if a second Molaris copy with a different version loads.

---

## 6. Playground

| Piece             | Path                                              |
| ----------------- | ------------------------------------------------- |
| Docs site shell   | `docs-site/` (Vite; `npm run dev`)                |
| Playground page   | `docs-site/playground/`                           |
| Component catalog | `docs-site/playground/components/` + `catalog.js` |
| Shared UI helpers | `docs-site/playground/shared.js`                  |

Side-by-side `s-*` vs `m-*` with live controls, presets, device frames, and markup dump. Deployed at `/playground/` on GitHub Pages — see [`PAGES.md`](./PAGES.md).

---

## 7. CSS custom properties (host / tone)

Set by tone registry / color props (elements read these, not raw Polaris role names):

`--m-tone-surface`, `--m-tone-fill`, `--m-tone-fill-hover`, `--m-tone-fill-active`, `--m-tone-accent`, `--m-tone-on-accent`, `--m-tone-text`, `--m-tone-text-secondary`, `--m-tone-border`, `--m-tone-field-bg`, `--m-tone-field-bg-hover`, `--m-tone-badge-bg`, `--m-tone-badge-fg`, `--m-tone-badge-glyph`, `--m-tone-badge-ring`, `--m-sheen` (loading), `--m-rows` (textarea), `--m-progress-size`, banner-local `--m-banner-*`.

Shadow parts in use: `label`, `field`, `value`, `indicator`, `details`, `badge`, `banner`, `body`, `track`, `indicator` (progress), `chip`, `group`.

---

## 8. Dependencies

| Kind             | Detail                                                                      |
| ---------------- | --------------------------------------------------------------------------- |
| Runtime peer     | Polaris web components on the page (`polaris-2.js` → `s-*`, `--p-*` tokens) |
| Runtime npm deps | **None** — `@matitmui/molaris` is dependency-free                           |
| Publish          | IIFE + ESM under `dist/`; MIT                                               |

Preserve public attribute / event / slot names unless a change is justified and approved. Tests load real Polaris from the Shopify CDN.

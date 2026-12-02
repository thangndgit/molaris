# Molaris seed

Source handed over from the Shopify demo theme (id 193252327458) so a coding agent can turn Molaris into a
standalone GitHub library with a docs + playground site on GitHub Pages.

Molaris (v0.8.0) is a "mod" for Polaris web components (`polaris-2.js`): each `m-*` element is a twin of an
`s-*` element that looks and behaves the same, plus Molaris additions (magic tone, indicator, loading, anchored
popover, filter chips in search, etc.). It is plain ES modules, no build step, no framework. It relies on Polaris
at runtime: it reuses `s-*` internals (s-icon, s-button, s-heading…) and reads Polaris `--p-*` tokens.

## Structure

```
molaris-seed/
├── README.md                 this file: what is here and what to take
├── AGENT_PROMPT.md           the prompt to give your agent
├── GUIDE.md                  how to comment code, write docs, build the playground
├── DECISIONS.md              product and design rules the agent must keep
├── src/                      THE LIBRARY (24 modules). Imports are already relative ('./molaris-core.js').
│   ├── molaris-2.js          entry: imports and defines every element, exports the Molaris API
│   ├── molaris-core.js       VERSION, token suffix detection (§ → -xxxxx), p(), sheets, tone registry
│   ├── molaris-element.js    base class (props, update cycle, controllers, internalsOf)
│   ├── molaris-context.js    tiny context protocol
│   ├── molaris-tone-context.js  <m-tone-context>
│   ├── molaris-loading.js    shared loading sheen
│   ├── molaris-field.js      label / details / error / indicator controller for fields
│   ├── molaris-input.js      MolarisInputField: shared core of every text-like field
│   ├── molaris-text-field.js, -text-area.js, -email-field.js, -url-field.js, -password-field.js,
│   │   -number-field.js, -money-field.js, -search-field.js, -select.js
│   ├── molaris-banner.js, -badge.js, -progress.js
│   ├── molaris-clickable-chip.js, -clickable-chip-group.js
│   ├── molaris-popover.js, -choice-list.js
├── playground/               THE PLAYGROUND (works as-is from a static server)
│   ├── index.html            static page: polaris-2.js (CDN) + ../src/molaris-2.js + playground
│   ├── molaris-playground.js COMPONENTS (controls + markup per side), PRESETS, shell, device frames
│   └── molaris-playground.css
└── reference/                CONTEXT ONLY, do not ship
    ├── theme/                the original Liquid layout/template/block and the @theme import map
    └── polaris/
        ├── polaris-props.json  every s-* property and its validator, extracted from polaris-2.js
        └── polaris-icons.json  valid s-icon types (public list + admin-next experimental list)
```

## Which files to take

- Required: everything in `src/` and `playground/`.
- Read once, don't ship: `DECISIONS.md`, `GUIDE.md`, `reference/`.
- Not included on purpose: the product-group demo pages, theme CSS, Shopify-only files. Molaris doesn't need them.

Run locally: `npx serve .` (or `python3 -m http.server`) from the folder root, then open `/playground/`.
Modules don't load from `file://`.

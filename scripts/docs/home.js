export function renderHome(L, C, comps) {
  const { esc, code, tabs, icon } = L;
  const pg = (c, p) => `${C.href.playground}?c=${c}${p ? `&p=${p}` : ''}`;

  const sOpts =
    '<s-option value="black">Black</s-option><s-option value="sand" selected>Sand</s-option><s-option value="olive">Olive</s-option>';

  const hero = `<section class="hero is-screen" data-spotlight>
  <div class="wrap hero-center">
    <span class="pill"><span class="dot is-molaris"></span>v${C.VERSION} · MIT · Built on Polaris web components</span>
    <h1><span><b class="outline-word">Molaris</b> fills in</span> <span>what Polaris leaves out.</span></h1>
    <p class="lede">An <code>m-*</code> twin for every Polaris web component, plus the AI tone, indicators, loading and filters Shopify's admin uses.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" data-magnetic href="${C.href.gettingStarted}">Get started ${icon('arrow', 16)}</a>
      <a class="btn btn-secondary" href="${C.href.playground}">Open playground</a>
      <span class="install"><b>$</b> npm i @matitmui/molaris <button type="button" data-copy="npm i @matitmui/molaris">Copy</button></span>
    </div>
    <div class="compare">
      <div class="compare-bar">
        <div class="seg" role="group" aria-label="Library">
          <button type="button" data-side="s" aria-pressed="false"><span class="dot"></span>Polaris</button>
          <button type="button" data-side="m" aria-pressed="true"><span class="dot"></span>Molaris</button>
        </div>
        <span class="compare-note"><span class="live"></span><span data-hero-status>Live components</span></span>
      </div>
      <div class="compare-body">
        <div class="compare-stage">
          <div class="compare-card" data-side-panel="s" hidden>
            <s-text-field label="Product title" value="Linen overshirt"></s-text-field>
            <div class="row">
              <s-select label="Color">${sOpts}</s-select>
              <s-text-field label="Material" value="100% linen"></s-text-field>
            </div>
            <s-text-area label="Description" rows="3" value="Relaxed linen overshirt with a boxy fit and corozo buttons."></s-text-area>
          </div>
          <div class="compare-card" data-side-panel="m" data-hero-fill><m-tone-context tone="magic">
            <m-text-field label="Product title" value="Linen overshirt" indicator></m-text-field>
            <div class="row">
              <m-select label="Color" indicator>${sOpts}</m-select>
              <m-text-field label="Material" value="100% linen" indicator></m-text-field>
            </div>
            <m-text-area label="Description" rows="3" value="Relaxed linen overshirt with a boxy fit and corozo buttons." indicator></m-text-area>
          </m-tone-context></div>
        </div>
        <div class="code compare-code" data-side-panel="s" hidden><pre><code>${L.hl('<s-text-field\n  label="Product title"\n  value="Linen overshirt"\n></s-text-field>\n\n<!-- Polaris can\'t mark\n     AI-written values -->', 'html')}</code></pre></div>
        <div class="code compare-code" data-side-panel="m"><pre><code>${L.hl('<!-- One wrapper. Every field\n     inside turns magic. -->\n<m-tone-context tone="magic">\n  <m-text-field … indicator></m-text-field>\n  <m-select … indicator></m-select>\n  <m-text-field … indicator></m-text-field>\n  <m-text-area … indicator></m-text-area>\n</m-tone-context>', 'html')}</code></pre></div>
      </div>
    </div>
  </div>
</section>`;

  // The same field three times: Polaris, its Molaris twin (identical), then one Molaris addition. Each row
  // shows its code and the live result, so the point makes itself.
  const tagLine = (prefix, mark, rest) =>
    `&lt;<span class="lc-tag">${prefix === 'm' ? '<mark>m</mark>' : 's'}-text-field</span> <span class="lc-attr">label</span>=<span class="lc-str">"Title"</span> <span class="lc-attr">value</span>=<span class="lc-str">"Linen overshirt"</span>${mark ? ` <mark><span class="lc-attr">tone</span>=<span class="lc-str">"magic"</span> <span class="lc-attr">indicator</span></mark>` : ''}&gt;`;
  const ladderRow = (name, note, line, live) =>
    `<li data-reveal><div class="ladder-name"><b>${name}</b><span>${note}</span></div><code class="ladder-code">${line}</code><div class="ladder-live">${live}</div></li>`;

  const oneLetter = `<section class="section letter is-screen">
  <div class="wrap">
    <div class="section-head is-center" data-reveal>
      <h2>Change one letter. Keep everything else.</h2>
      <p>Same props, slots and events as Polaris. No wrappers, in HTML, Liquid or React.</p>
    </div>
    <div class="swap" aria-hidden="true" data-reveal><span class="swap-dim">&lt;</span><span class="swap-letter"><b>s</b><b>m</b></span><span>-search-field</span><span class="swap-dim">&gt;</span></div>
    <ol class="ladder">
      ${ladderRow('Polaris', 'The original', tagLine('s', false), '<s-text-field label="Title" value="Linen overshirt"></s-text-field>')}
      ${ladderRow('Molaris', 'Same props, same look', tagLine('m', false), '<m-text-field label="Title" value="Linen overshirt"></m-text-field>')}
      ${ladderRow('+ Opt-in', 'Add what Polaris lacks', tagLine('m', true), '<m-text-field label="Title" value="Linen overshirt" tone="magic" indicator></m-text-field>')}
    </ol>
  </div>
</section>`;

  const feature = (
    size,
    title,
    text,
    demo,
    link,
  ) => `<div class="feature${size ? ` is-${size}` : ''}">
  <div class="feature-demo">${demo}</div>
  <div class="feature-body"><div class="feature-title"><h3>${title}</h3><a class="feature-link" href="${link}" aria-label="Try ${title} in the playground">${icon('arrow', 14)}</a></div><p>${text}</p></div>
</div>`;

  const features = `<section class="section section-alt is-screen">
  <div class="wrap">
    <div class="section-head is-row" data-reveal>
      <h2>Built for the screens Polaris stops short of.</h2>
      <p>AI-assisted forms, bulk editors and Index pages need states Polaris doesn't have. Every demo is the real component.</p>
    </div>
    <div class="bento is-3row" data-reveal>
      ${feature(
        'wide',
        'AI tone and indicators',
        'Mark what AI wrote, and let people keep or dismiss what it suggests.',
        '<div class="demo-pair"><m-color-field label="Brand color" value="#8051FF" tone="magic" indicator indicator-label="Picked by AI" eyedropper></m-color-field><m-text-field label="SEO title" value="Linen overshirt, relaxed fit" tone="magic" suggested></m-text-field></div>',
        pg('text-field', 'magic'),
      )}
      ${feature(
        '',
        'Loading states',
        'Inert and dimmed, with a sheen.',
        '<m-select label="Category" tone="magic" loading><s-option>Shirts</s-option></m-select><m-text-field label="Product type" value="Overshirts" loading></m-text-field>',
        pg('select', 'loading'),
      )}
      ${feature(
        '',
        'Selects that open anything',
        'Looks like a select, opens a modal.',
        '<m-select-trigger id="home-color-trigger" label="Brand color" value="purple" display-value="Purple" command-for="home-color-modal"><span slot="face" class="demo-swatch" style="background:#8051FF"></span></m-select-trigger><s-modal id="home-color-modal" heading="Brand color"><s-stack gap="base" data-demo-palette="home-color-trigger"><s-stack gap="small-200"><s-stack direction="inline" gap="small-200" alignItems="center"><s-text type="strong">From your logo</s-text><m-badge tone="magic">Suggested by AI</m-badge></s-stack><div class="demo-palette"><button type="button" class="demo-palette-tile" data-color="#8051FF" data-value="purple" data-name="Purple" aria-label="Purple, #8051FF" data-selected><span class="demo-palette-dot" style="background:#8051FF"></span><s-text type="strong">Purple</s-text><s-text color="subdued">#8051FF</s-text></button><button type="button" class="demo-palette-tile" data-color="#C9B48F" data-value="sand" data-name="Sand" aria-label="Sand, #C9B48F"><span class="demo-palette-dot" style="background:#C9B48F"></span><s-text type="strong">Sand</s-text><s-text color="subdued">#C9B48F</s-text></button></div></s-stack><s-stack gap="small-200"><s-text type="strong">More colors</s-text><div class="demo-palette"><button type="button" class="demo-palette-tile" data-color="#2C6ECB" data-value="ocean" data-name="Ocean" aria-label="Ocean, #2C6ECB"><span class="demo-palette-dot" style="background:#2C6ECB"></span><s-text type="strong">Ocean</s-text><s-text color="subdued">#2C6ECB</s-text></button><button type="button" class="demo-palette-tile" data-color="#29845A" data-value="forest" data-name="Forest" aria-label="Forest, #29845A"><span class="demo-palette-dot" style="background:#29845A"></span><s-text type="strong">Forest</s-text><s-text color="subdued">#29845A</s-text></button><button type="button" class="demo-palette-tile" data-color="#E8604C" data-value="coral" data-name="Coral" aria-label="Coral, #E8604C"><span class="demo-palette-dot" style="background:#E8604C"></span><s-text type="strong">Coral</s-text><s-text color="subdued">#E8604C</s-text></button><button type="button" class="demo-palette-tile" data-color="#303030" data-value="ink" data-name="Ink" aria-label="Ink, #303030"><span class="demo-palette-dot" style="background:#303030"></span><s-text type="strong">Ink</s-text><s-text color="subdued">#303030</s-text></button></div></s-stack><s-divider></s-divider><s-stack gap="small-200"><s-stack direction="inline" gap="small-200" alignItems="center" justifyContent="space-between"><s-text type="strong">Preview</s-text><s-text color="subdued">Painted live by Molaris.registerTone()</s-text></s-stack><div class="demo-brand-preview"><s-stack direction="inline" gap="small-200" alignItems="center" justifyContent="space-between"><s-text type="strong">Spring drop</s-text><m-badge tone="brand">Scheduled</m-badge></s-stack><m-progress tone="brand" value="5" max="8" label="Launch checklist" show-value></m-progress><s-stack direction="inline" gap="small-200"><m-clickable-chip tone="brand">New arrivals</m-clickable-chip><m-clickable-chip tone="brand">Linen</m-clickable-chip></s-stack></div></s-stack></s-stack><s-button slot="secondary-actions" commandfor="home-color-modal" command="--hide">Cancel</s-button><s-button slot="primary-action" variant="primary" data-demo-commit commandfor="home-color-modal" command="--hide">Use color</s-button></s-modal>',
        pg('select-trigger', 'brand-color'),
      )}
      ${feature(
        'wide',
        'Popovers, extended',
        'Open on hover, or hang from another element.',
        '<div class="demo-pair is-popovers"><div class="demo-hover"><span class="demo-thumb" tabindex="0" role="img" aria-label="Linen overshirt, sand"><m-popover trigger="hover" placement="bottom-start"><div class="demo-hover-card"><span class="demo-thumb is-lg" aria-hidden="true"></span><span class="demo-hover-text"><s-text type="strong">Linen overshirt</s-text><s-text color="subdued">Sand · 3 sizes · 12 in stock</s-text><s-badge tone="success">Active</s-badge></span></div></m-popover></span><span class="demo-hover-text"><s-text type="strong">Linen overshirt</s-text><s-text color="subdued">Hover or tap the photo</s-text></span></div><div class="demo-stack"><m-search-field id="home-pop-anchor" data-demo-filters label="Search and filter" label-accessibility-visibility="exclusive" placeholder="Search and filter"></m-search-field><div class="demo-row"><s-button commandfor="home-pop" icon="filter">Add filter</s-button></div><m-popover id="home-pop" anchor="home-pop-anchor" placement="bottom-start" inline-size="anchor"><m-choice-list variant="list" label="Filter by" label-accessibility-visibility="exclusive" data-demo-add-filter="home-pop-anchor"><s-choice value="status">Status</s-choice><s-choice value="vendor">Vendor</s-choice><s-choice value="tag">Tag</s-choice></m-choice-list></m-popover></div></div>',
        pg('popover', 'hover-card'),
      )}
      ${feature(
        '',
        'AI feedback',
        'Banners, badges and progress.',
        '<m-banner tone="magic" heading="3 fields filled by AI" dismissible data-demo-return></m-banner><m-progress value="6" max="8" tone="magic" label="Assigning" show-value accessibility-label="Magic fill progress"></m-progress>',
        pg('banner', 'magic'),
      )}
      ${feature(
        '',
        'Card, back again',
        'Polaris 2 dropped Card. Molaris brings it back.',
        '<m-card heading="Shipping"><s-text color="subdued">Ships in 2–4 business days from Hanoi.</s-text></m-card>',
        pg('card'),
      )}
      ${feature(
        'wide',
        'Index search filters',
        'Chips on one line that scrolls, like the admin.',
        '<m-search-field id="home-search" controls="home-search-menu" data-token-menu="home-token-menu" label="Search and filter" label-accessibility-visibility="exclusive" placeholder="Search and filter"></m-search-field><m-popover id="home-search-menu" anchor="home-search" max-block-size="320px"><div data-menu></div></m-popover><m-popover id="home-token-menu" max-block-size="320px"><div data-menu></div></m-popover>',
        pg('search-field', 'filters'),
      )}
      ${feature(
        '',
        'Rows that stay tidy',
        'Long names cut to one line; AI ticks marked.',
        '<div class="demo-lines">' +
          [
            ['Relaxed linen overshirt with corozo buttons and a boxy fit', true],
            ['Heavyweight cotton tee, garment dyed in small batches', true],
            ['Wide-leg trousers in washed twill with a drawstring waist', false],
          ]
            .map(
              ([name, on]) =>
                '<div class="demo-line"><m-checkbox label="Select ' +
                name +
                '" label-accessibility-visibility="exclusive" tone="magic"' +
                (on ? ' checked' : '') +
                '></m-checkbox><m-link href="#" line-clamp="1">' +
                name +
                '</m-link></div>',
            )
            .join('') +
          '</div>',
        pg('link', 'clamp-1'),
      )}
      ${feature(
        '',
        'Filter menus',
        'Arrow keys and an Enter hint.',
        '<m-choice-list variant="list" label="Vendor" label-accessibility-visibility="exclusive" enter-hint="Enter"><s-choice value="northwind" selected>Northwind</s-choice><s-choice value="fieldhouse">Fieldhouse</s-choice><s-choice value="other">Other</s-choice></m-choice-list>',
        pg('choice-list', 'keyboard'),
      )}
    </div>
  </div>
</section>`;

  const pillars = `<section class="section is-screen">
  <div class="wrap editorial">
    <div class="editorial-lead">
      <div class="section-head" data-reveal>
        <h2>Built on Polaris, not beside it.</h2>
        <p>Molaris doesn't fork or patch Polaris. It runs next to it and borrows from it, so it keeps up as Polaris changes.</p>
      </div>
      <div class="stats-band" data-reveal data-count-up>
        <div class="stat"><b>${comps.length}</b><span>components</span></div>
        <div class="stat"><b>~41 KB</b><span>gzip, CDN build</span></div>
        <div class="stat"><b>0</b><span>npm dependencies. Polaris loads from Shopify's CDN</span></div>
        <div class="stat"><b>Typed</b><span>TypeScript, JSX types and a custom elements manifest</span></div>
      </div>
    </div>
    <ol class="rows">
      <li data-reveal><span class="num">01</span><div><h3>Uses Polaris at runtime</h3><p>Icons, buttons and options come from <code>polaris-2.js</code>, loaded from Shopify's CDN. Molaris never bundles or modifies <code>s-*</code> elements.</p></div></li>
      <li data-reveal><span class="num">02</span><div><h3>Reads Polaris tokens</h3><p>Colors, spacing and type come from Polaris CSS tokens, found at runtime. Every value has a fallback, so nothing breaks if a token moves.</p></div></li>
      <li data-reveal><span class="num">03</span><div><h3>Tested, parity-checked, signed</h3><p>Every build runs the tests in Chrome, compares shared props with Polaris and holds a size budget. Releases ship with npm provenance and SRI hashes for the CDN build.</p></div></li>
    </ol>
  </div>
</section>`;

  const anywhere = `<section class="section section-alt is-screen">
  <div class="wrap split is-flipped">
    ${tabs([
      [
        'HTML',
        `<script src="${C.POLARIS}"></script>\n<script src="${C.CDN}"\n  crossorigin="anonymous"></script>\n\n<m-text-field label="Title" tone="magic" indicator></m-text-field>`,
        'html',
      ],
      [
        'React',
        `import '@matitmui/molaris';\n\nexport function TitleField({ value, aiWritten }) {\n  return (\n    <m-text-field label="Title" value={value}\n      tone={aiWritten ? 'magic' : undefined} indicator={aiWritten} />\n  );\n}`,
        'jsx',
      ],
      [
        'npm',
        "npm install @matitmui/molaris\n\n// main.js\nimport '@matitmui/molaris'; // defines every m-* element",
        'js',
      ],
      [
        'Shopify theme',
        `{%- comment -%} layout/theme.liquid {%- endcomment -%}\n<script src="${C.POLARIS}"></script>\n<script src="${C.CDN}" defer></script>`,
        'html',
      ],
    ])}
    <div class="section-head" data-reveal>
      <h2>One script tag, or one import.</h2>
      <ol class="steps-mini">
        <li><span>1</span>Load Polaris from Shopify's CDN.</li>
        <li><span>2</span>Load Molaris after it.</li>
        <li><span>3</span>Use <code>m-*</code> anywhere: HTML, React or a theme.</li>
      </ol>
      <p style="margin-top:24px"><a class="btn btn-secondary" href="${C.href.gettingStarted}">Read the guide</a></p>
    </div>
  </div>
</section>`;

  const byKey = Object.fromEntries(comps.map((c) => [c.key, c]));
  const slug = (title) =>
    title
      .toLowerCase()
      .replace(/[^a-z]+/g, '-')
      .replace(/^-|-$/g, '');
  const homeGroups = C.GROUPS.map(([title, keys]) => [slug(title), title, keys]);
  const shortAbout = (c) => c.about.split('. ')[0].replace(/\.$/, '') + '.';
  const gCard = (
    group,
    c,
  ) => `<a class="g-card" data-group="${group}" href="${L.compHref(C, c.tag)}">
  <div class="g-preview" inert aria-hidden="true"><div class="g-stage">${C.PREVIEW[c.key] || ''}</div></div>
  <div class="g-body"><div class="g-top"><code class="comp-name">${c.tag}</code>${c.twin ? `<span class="g-twin">${c.twin}</span>` : '<span class="g-own">Molaris only</span>'}</div><p>${esc(shortAbout(c))}</p></div>
</a>`;
  const grid = `<section class="section gallery-section is-screen" data-spotlight>
  <div class="wrap">
    <div class="section-head" data-reveal>
      <h2>${comps.length} components: ${comps.filter((c) => c.twin).length} Polaris twins, ${comps.filter((c) => !c.twin).length} of our own.</h2>
      <p>Every field adds the magic and other tones, a change indicator and loading. Open one for a live example and every attribute.</p>
    </div>
    <div class="g-filter" role="group" aria-label="Filter components" data-gallery-filter>
      <button type="button" data-group="all" aria-pressed="true">All <span>${comps.length}</span></button>${homeGroups.map(([id, title, keys]) => `<button type="button" data-group="${id}" aria-pressed="false">${title} <span>${keys.length}</span></button>`).join('')}
    </div>
    <div class="gallery" data-marquee data-reveal>${homeGroups.map(([id, , keys]) => keys.map((k) => gCard(id, byKey[k])).join('')).join('')}</div>
  </div>
</section>`;

  const cta = `<section class="cta-big is-screen" data-spotlight>
  <div class="wrap" data-reveal>
    <h2 class="cta-title">See every prop next to <span class="flip"><span class="sr-only">Polaris.</span><span class="flip-word" aria-hidden="true"><b>Polaris.</b><b>Molaris.</b></span></span></h2>
    <p>The playground renders both libraries side by side, with examples and device frames.</p>
    <div class="hero-actions"><a class="btn btn-primary btn-lg" data-magnetic href="${C.href.playground}">Open playground ${icon('arrow', 16)}</a><a class="btn btn-secondary btn-lg" href="${C.REPO}">Star on GitHub</a></div>
  </div>
</section>`;

  return `<main id="main">${hero}${oneLetter}${features}${pillars}${anywhere}${grid}${cta}</main>`;
}

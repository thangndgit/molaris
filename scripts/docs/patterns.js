// Patterns page: UI built from Polaris s-* and Molaris m-* elements. Each pattern has a live demo, the HTML
// that builds it, and its JS and CSS, cut from docs-site/molaris-patterns.js and .css by "#region <id>", so
// the code shown is the code that runs. The build passes those two files in as `sources`.

const DEMOS = {
  autocomplete: [
    `<div class="autocomplete" data-pattern="autocomplete">
  <m-search-field id="tags-field" label="Tags" placeholder="Search tags" controls="tags-popover"></m-search-field>
  <m-popover id="tags-popover" anchor="tags-field" inline-size="anchor" max-block-size="280px">
    <m-choice-list variant="list" label="Tags" label-accessibility-visibility="exclusive">
      <s-choice value="rustic">Rustic</s-choice>
      <s-choice value="antique">Antique</s-choice>
      <s-choice value="vinyl">Vinyl</s-choice>
      <s-choice value="vintage">Vintage</s-choice>
      <s-choice value="refurbished">Refurbished</s-choice>
    </m-choice-list>
    <div class="autocomplete-empty" data-empty hidden>
      <s-text color="subdued">No tags match "<span data-query></span>"</s-text>
    </div>
  </m-popover>
</div>`,
    `<div class="autocomplete" data-pattern="autocomplete" data-multiple data-creatable data-async>
  <m-search-field id="collections-field" label="Collections" placeholder="Search or add collections" controls="collections-popover"></m-search-field>
  <m-popover id="collections-popover" anchor="collections-field" inline-size="anchor" max-block-size="280px">
    <m-choice-list variant="list" multiple label="Collections" label-accessibility-visibility="exclusive">
      <s-choice value="summer" selected>Summer</s-choice>
      <s-choice value="winter">Winter</s-choice>
      <s-choice value="outerwear">Outerwear</s-choice>
      <s-choice value="basics">Basics</s-choice>
      <s-choice value="new-arrivals">New arrivals</s-choice>
      <s-choice value="cafe-edit">Café edit</s-choice>
    </m-choice-list>
  </m-popover>
  <div class="autocomplete-chips" data-chips aria-label="Selected collections"></div>
</div>`,
  ],

  'date-range-picker': [
    `<div class="date-range-picker" data-pattern="date-range-picker" data-preset="month-to-date">
  <s-button id="drp-button" icon="calendar" commandfor="drp-popover" data-drp-button>Date range</s-button>
  <m-popover id="drp-popover" anchor="drp-button" placement="bottom-start" data-drp-panel>
    <div class="drp-panel">
      <div class="drp-presets">
        <m-choice-list variant="list" label="Date range" label-accessibility-visibility="exclusive">
          <s-choice value="today">Today</s-choice>
          <s-choice value="yesterday">Yesterday</s-choice>
          <s-choice value="last-7">Last 7 days</s-choice>
          <s-choice value="last-30">Last 30 days</s-choice>
          <s-choice value="last-90">Last 90 days</s-choice>
          <s-choice value="last-365">Last 365 days</s-choice>
          <s-choice value="month-to-date">Month to date</s-choice>
          <s-choice value="year-to-date">Year to date</s-choice>
          <s-choice value="custom">Custom</s-choice>
        </m-choice-list>
      </div>
      <div class="drp-main">
        <s-select class="drp-preset-select" label="Date range" labelaccessibilityvisibility="exclusive">
          <s-option value="today">Today</s-option>
          <s-option value="yesterday">Yesterday</s-option>
          <s-option value="last-7">Last 7 days</s-option>
          <s-option value="last-30">Last 30 days</s-option>
          <s-option value="last-90">Last 90 days</s-option>
          <s-option value="last-365">Last 365 days</s-option>
          <s-option value="month-to-date">Month to date</s-option>
          <s-option value="year-to-date">Year to date</s-option>
          <s-option value="custom">Custom</s-option>
        </s-select>
        <div class="drp-grid">
        <div class="drp-fields">
          <s-text-field label="Start date" labelaccessibilityvisibility="exclusive" autocomplete="off" data-drp-date></s-text-field>
          <s-icon type="arrow-right" tone="neutral"></s-icon>
          <s-text-field label="End date" labelaccessibilityvisibility="exclusive" autocomplete="off" data-drp-date></s-text-field>
          <s-press-button icon="clock" accessibilitylabel="Set times" data-drp-time-toggle></s-press-button>
        </div>
        <div class="drp-fields" data-drp-times hidden>
          <m-select-trigger id="drp-start-time" label="Start time" label-accessibility-visibility="exclusive" icon="clock" commandfor="drp-start-time-menu" popup="listbox" data-drp-time></m-select-trigger>
          <s-icon type="arrow-right" tone="neutral"></s-icon>
          <m-select-trigger id="drp-end-time" label="End time" label-accessibility-visibility="exclusive" icon="clock" commandfor="drp-end-time-menu" popup="listbox" data-drp-time></m-select-trigger>
        </div>
        </div>
        <m-popover id="drp-start-time-menu" anchor="drp-start-time" inline-size="anchor" max-block-size="240px" data-drp-time-menu>
          <m-choice-list variant="list" label="Start time" label-accessibility-visibility="exclusive"></m-choice-list>
        </m-popover>
        <m-popover id="drp-end-time-menu" anchor="drp-end-time" inline-size="anchor" max-block-size="240px" data-drp-time-menu>
          <m-choice-list variant="list" label="End time" label-accessibility-visibility="exclusive"></m-choice-list>
        </m-popover>
        <s-date-picker type="range" visiblemonths="2"></s-date-picker>
        <div class="drp-actions">
          <s-button data-drp-cancel>Cancel</s-button>
          <s-button variant="primary" data-drp-apply>Apply</s-button>
        </div>
      </div>
    </div>
  </m-popover>
</div>`,
  ],

  'index-table': [
    `<div class="index-table" data-pattern="index-table">
  <m-card padding="none" accessibility-label="Products">
    <s-table>
      <div slot="filters">
        <div class="it-toolbar" data-toolbar>
          <s-button id="it-view-button" icon="select" commandfor="it-view-popover" data-view-button>All</s-button>
          <m-popover id="it-view-popover" anchor="it-view-button" placement="bottom-start">
            <m-choice-list variant="list" label="View" label-accessibility-visibility="exclusive" data-view-list>
              <s-choice value="all" selected>All</s-choice>
              <s-choice value="active">Active</s-choice>
              <s-choice value="draft">Draft</s-choice>
              <s-choice value="archived">Archived</s-choice>
            </m-choice-list>
          </m-popover>
          <m-search-field id="it-search" controls="it-filter-menu" data-token-menu="it-token-menu" label="Search and filter" label-accessibility-visibility="exclusive" placeholder="Search and filter"></m-search-field>
          <m-popover id="it-filter-menu" anchor="it-search" max-block-size="320px"><div data-menu></div></m-popover>
          <m-popover id="it-token-menu" max-block-size="320px"><div data-menu></div></m-popover>
          <s-button id="it-settings-button" icon="layout-columns-3" accessibilitylabel="Sort and columns" commandfor="it-settings-popover"></s-button>
          <m-popover id="it-settings-popover" anchor="it-settings-button" placement="bottom-end">
            <div class="it-settings">
              <s-choice-list label="Sort by" data-sort-key>
                <s-choice value="title">Product title</s-choice>
                <s-choice value="created">Date created</s-choice>
                <s-choice value="updated">Last updated</s-choice>
                <s-choice value="inventory">Inventory</s-choice>
              </s-choice-list>
              <s-choice-list label="Order" data-sort-dir>
                <s-choice value="asc">Oldest first</s-choice>
                <s-choice value="desc">Newest first</s-choice>
              </s-choice-list>
              <s-stack gap="small-200">
                <s-text type="strong">Columns</s-text>
                <ol class="it-columns" data-column-list></ol>
              </s-stack>
            </div>
          </m-popover>
        </div>
        <div class="it-bulkbar" data-bulkbar hidden>
          <s-button commandfor="it-select-menu" data-selected-count>0 selected</s-button>
          <s-menu id="it-select-menu" accessibilitylabel="Selection">
            <s-button data-select-mode="page">Select all on this page</s-button>
            <s-button data-select-mode="all" data-select-all-count>Select all</s-button>
            <s-button data-select-mode="none">Unselect all</s-button>
          </s-menu>
          <span class="it-bulk-wide">
            <s-stack direction="inline" gap="small-200">
              <s-button data-bulk="active">Set as active</s-button>
              <s-button data-bulk="draft">Set as draft</s-button>
              <s-button data-bulk="delete" tone="critical">Delete</s-button>
            </s-stack>
          </span>
          <span class="it-bulk-narrow">
            <s-button commandfor="it-bulk-menu">Actions</s-button>
            <s-menu id="it-bulk-menu" accessibilitylabel="Bulk actions">
              <s-button data-bulk="active">Set as active</s-button>
              <s-button data-bulk="draft">Set as draft</s-button>
              <s-button data-bulk="delete" tone="critical">Delete</s-button>
            </s-menu>
          </span>
        </div>
      </div>
    </s-table>
    <div class="it-empty" data-empty-note hidden>
      <s-text color="subdued">No products match these filters.</s-text>
    </div>
    <div class="it-pagination" data-pagination>
      <s-button icon="chevron-left" accessibilitylabel="Previous page" data-page="previous"></s-button>
      <s-text data-page-label>1 - 5</s-text>
      <s-button icon="chevron-right" accessibilitylabel="Next page" data-page="next"></s-button>
    </div>
  </m-card>
  <s-modal id="it-delete-modal" heading="Delete products?">
    <s-paragraph data-delete-text></s-paragraph>
    <s-button slot="secondary-actions" commandfor="it-delete-modal" command="--hide">Cancel</s-button>
    <s-button slot="primary-action" variant="primary" tone="critical" commandfor="it-delete-modal" command="--hide" data-delete-confirm>Delete</s-button>
  </s-modal>
</div>`,
  ],

  'ai-suggestion-form': [
    `<div class="ai-form" data-pattern="ai-suggestion-form">
  <m-card heading="Product details">
    <m-banner tone="magic" heading="Fill this product with AI" data-ai-banner>
      <s-paragraph data-ai-text>Suggestions come from the product photos.</s-paragraph>
      <m-progress tone="magic" value="0" max="100" accessibility-label="Writing suggestions" data-ai-progress></m-progress>
      <s-button slot="secondary-actions" data-ai-suggest>Suggest</s-button>
      <s-button slot="secondary-actions" data-ai-accept-all>Accept all</s-button>
      <s-button slot="secondary-actions" variant="tertiary" data-ai-reject-all>Reject all</s-button>
    </m-banner>
    <div class="ai-form-fields">
      <m-text-field label="Title" placeholder="Short sleeve t-shirt" data-suggestion="Linen overshirt, relaxed fit"></m-text-field>
      <m-text-area label="Description" rows="3" data-suggestion="A breathable overshirt in washed linen, cut loose to layer over a tee. Chest pocket, horn buttons."></m-text-area>
      <div class="ai-form-row">
        <m-money-field label="Price" placeholder="0.00" data-suggestion="68.00"></m-money-field>
        <m-number-field label="Weight" suffix="kg" placeholder="0.0" step="0.1" data-suggestion="0.4"></m-number-field>
      </div>
      <m-text-field label="Product type" placeholder="Shirts" data-suggestion="Shirts"></m-text-field>
    </div>
  </m-card>
</div>`,
  ],
  accordion: [
    `<div class="accordion-demo" data-pattern="accordion">
  <s-switch label="Allow several open" data-allow-many></s-switch>
  <m-card padding="none">
    <div class="accordion">
      <details name="faq" open>
        <summary><s-text type="strong">How long does shipping take?</s-text><s-icon type="chevron-down"></s-icon></summary>
        <div class="accordion-body"><s-paragraph>Most orders leave the warehouse in 1 to 2 business days and arrive within a week.</s-paragraph></div>
      </details>
      <details name="faq">
        <summary><s-text type="strong">Can I change my order?</s-text><s-icon type="chevron-down"></s-icon></summary>
        <div class="accordion-body"><s-paragraph>Yes, until it ships. Reply to your confirmation email with the change.</s-paragraph></div>
      </details>
      <details name="faq">
        <summary><s-text type="strong">What is the return window?</s-text><s-icon type="chevron-down"></s-icon></summary>
        <div class="accordion-body"><s-paragraph>30 days from delivery for unworn items with tags attached.</s-paragraph></div>
      </details>
      <details name="faq">
        <summary><s-text type="strong">Do you ship internationally?</s-text><s-icon type="chevron-down"></s-icon></summary>
        <div class="accordion-body"><s-paragraph>We ship to 40 countries. Duties are shown at checkout.</s-paragraph></div>
      </details>
    </div>
  </m-card>
</div>`,
  ],
};

/** How each pattern behaves, for the list under its demo. */
const BEHAVIOR = {
  autocomplete: [
    'Focus or a click shows every option, also after a pick or <kbd>Esc</kbd>. Typing filters them, ignoring case and accents, and makes the first match active.',
    '<kbd>↓</kbd> opens the list, <kbd>↑</kbd> <kbd>↓</kbd> move, <kbd>Enter</kbd> picks and <kbd>Esc</kbd> closes. Focus never leaves the field.',
    'Single select puts the label in the field. Leaving without picking puts the last label back.',
    'Multiple select keeps the list open and shows picks as removable chips. <code>data-creatable</code> offers "Add …" for new values.',
    "<code>data-async</code> shows the field's <code>loading</code> state while results load.",
  ],
  'date-range-picker': [
    'Presets fill both dates and move the calendar to them. Picking days or typing dates switches the preset to Custom.',
    'One click on the calendar picks a single day: the end date matches the start until a second click sets it.',
    "Dates and times use the calendar's locale. Typed dates follow its order, such as <code>12/1/2026</code> or <code>1/12/2026</code>; an unreadable date shows an error.",
    'The clock button shows start and end times. Each is an <code>m-select-trigger</code> that opens a list of half hours scrolled to its time, so there is nothing to type.',
    'Apply is on whenever the range is valid. Cancel, <kbd>Esc</kbd> or a click outside drop the draft.',
    'Under 640px the presets become a select and the calendar shows one month.',
  ],
  'index-table': [
    'The view button filters by status. Search matches titles and vendors as you type.',
    'Filters work as on the Concepts page: pick a filter, then values and a condition; chips reopen either part, and × or <kbd>Backspace</kbd> removes them. The index filters code is shared, so the JavaScript tab starts with it.',
    "The row under the table pages through the products and shows the range on screen, such as 1 - 5. It is plain s-button and s-text, because s-table's own paging has no place for a label.",
    'The columns button sets the sort and order, shows or hides columns, and reorders them by dragging or with <kbd>Alt</kbd> + <kbd>↑</kbd> <kbd>↓</kbd>. The first column stays put.',
    'Selecting rows swaps the toolbar for bulk actions. In a narrow table they collapse into an Actions menu. Deleting asks first.',
    'The table pages five rows at a time. Under 490px wide, s-table shows rows as a list; use Mobile to preview it.',
  ],
  'ai-suggestion-form': [
    'Suggest puts the empty fields in their magic loading state and runs a magic progress bar in the banner, then calls suggest() on each. Fields the user already filled keep their value.',
    'Each suggested field shows its own accept and dismiss buttons (the suggested attribute) and hides its unit and steppers until settled. Dismiss puts back the value from before. Typing keeps the edit.',
    'The banner counts what is left from suggestionaccept and suggestiondismiss and offers Accept all and Reject all. It goes away once every suggestion is settled. Start over above the demo resets it.',
  ],
  accordion: [
    'Click or press <kbd>Enter</kbd> or <kbd>Space</kbd> on a heading to open or close it. Find in page opens the section that holds a match.',
    'A shared <code>name</code> keeps one section open at a time. The switch removes it, so several can be open.',
    'Opening animates where the browser supports it, and never with reduced motion.',
  ],
};

export function renderPatterns(L, C, sources) {
  const { esc, h2, tabs } = L;
  const P = C.PATTERNS;

  const { region } = L;
  const fnName = (id) => id.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

  // Same structure as a component section: head, summary, "Built from", the demo with its code tabs, then
  // how it behaves. The pattern's name sits in the head where a component shows its tag.
  const usesCode = (tag) =>
    tag.startsWith('m-')
      ? `<a href="${L.compHref(C, tag)}"><code>&lt;${tag}&gt;</code></a>`
      : `<code>&lt;${tag}&gt;</code>`;

  const device = (id) =>
    `<div class="demo-bar"><span>Preview</span><s-stack direction="inline" gap="small-200" data-preview-device="${id}-stage"><s-button variant="secondary" icon="desktop" data-device="desktop">Desktop</s-button><s-button variant="tertiary" icon="mobile" data-device="mobile">Mobile</s-button></s-stack></div>`;

  // Docs only: a demo that changes as you use it gets Start over, which sends "demoreset" to the pattern root.
  const resetBar = (id) =>
    `<div class="demo-bar"><span>Preview</span><s-button variant="tertiary" icon="reset" data-demo-reset="${id}">Start over</s-button></div>`;

  const section = (p) => {
    const html = DEMOS[p.id];
    // The index table shares the index filters code with the Concepts page, so its tab starts with it.
    const shared =
      p.id === 'index-table' && sources.docsJs
        ? region(sources.docsJs, 'index-filters') + '\n\n'
        : '';
    const js = `${shared}${region(sources.js, p.id)}\n\n${fnName(p.id)}(document.querySelector('[data-pattern="${p.id}"]'));`;
    const css = region(sources.css, p.id);
    const responsive = p.id === 'date-range-picker' || p.id === 'index-table';
    const resettable = p.id === 'ai-suggestion-form';
    return `<section class="comp" id="${p.id}">
  <div class="comp-head is-pattern"><h2>${esc(p.name)}<a class="anchor" href="#${p.id}" aria-label="Link to ${esc(p.name)}">#</a></h2><span class="tag tag-molaris">Pattern</span></div>
  <p>${esc(p.about)}</p>
  <p class="comp-usage"><b>Built from.</b> ${p.uses.map(usesCode).join(', ')}</p>
  <div class="demo">${responsive ? device(p.id) : resettable ? resetBar(p.id) : ''}<div class="demo-stage${p.id === 'autocomplete' ? ' is-split' : ''}" id="${p.id}-stage">${html.join('\n')}</div>${tabs(
    [
      ['HTML', html.join('\n\n'), 'html'],
      ['JavaScript', js, 'js'],
      ['CSS', css, 'css'],
    ],
  )}</div>
  <h3>Behavior</h3>
  <ul>${BEHAVIOR[p.id].map((item) => `<li>${item}</li>`).join('')}</ul>
</section>`;
  };

  const body = `<header><h1>Patterns</h1><p class="lede">Components are the single elements. Patterns are the UI you build from them: Polaris <code>s-*</code> where Polaris has the piece, Molaris <code>m-*</code> where it doesn't. Each one runs below, with its HTML, JavaScript and CSS to copy.</p></header>
<div class="comp-index"><section class="comp-index-group"><div class="comp-grid">${P.map(
    (p) =>
      `<a class="comp-card" href="#${p.id}"><div class="comp-card-top"><b>${esc(p.name)}</b></div><p>${esc(p.about)}</p></a>`,
  ).join('')}</div></section></div>
${P.map(section).join('\n')}`;

  return { toc: P.map((p) => [p.id, p.name]), body };
}

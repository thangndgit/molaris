// Patterns page: UI built from Polaris s-* and Molaris m-* elements. Each pattern has a live demo, the HTML
// that builds it, and its JS and CSS, cut from docs-site/molaris-patterns.js and .css by "#region <id>", so
// the code shown is the code that runs. The build passes those two files in as `sources`.

const DEMOS = {
  autocomplete: [
    `<s-stack gap="small-200" maxInlineSize="380px" data-pattern="autocomplete">
  <m-search-field id="tags-field" label="Tags" placeholder="Search tags" controls="tags-popover"></m-search-field>
  <m-popover id="tags-popover" anchor="tags-field" inline-size="anchor" max-block-size="280px">
    <m-choice-list variant="list" name="tags" label="Tags" label-accessibility-visibility="exclusive">
      <m-choice value="rustic">Rustic</m-choice>
      <m-choice value="antique">Antique</m-choice>
      <m-choice value="vinyl">Vinyl</m-choice>
      <m-choice value="vintage">Vintage</m-choice>
      <m-choice value="refurbished">Refurbished</m-choice>
    </m-choice-list>
    <s-box padding="base" display="none" data-empty>
      <m-text color="subdued" data-empty-text>No tags match</m-text>
    </s-box>
  </m-popover>
</s-stack>`,
    `<s-stack gap="small-200" maxInlineSize="380px" data-pattern="autocomplete" data-multiple data-creatable data-async>
  <m-search-field id="collections-field" label="Collections" placeholder="Search or add collections" controls="collections-popover"></m-search-field>
  <m-popover id="collections-popover" anchor="collections-field" inline-size="anchor" max-block-size="280px">
    <m-choice-list variant="list" multiple name="collections" label="Collections" label-accessibility-visibility="exclusive">
      <m-choice value="summer" selected>Summer</m-choice>
      <m-choice value="winter">Winter</m-choice>
      <m-choice value="outerwear">Outerwear</m-choice>
      <m-choice value="basics">Basics</m-choice>
      <m-choice value="new-arrivals">New arrivals</m-choice>
      <m-choice value="cafe-edit">Café edit</m-choice>
    </m-choice-list>
  </m-popover>
  <s-stack direction="inline" gap="small-300" display="none" accessibilityLabel="Selected collections" data-chips></s-stack>
</s-stack>`,
  ],

  'date-range-picker': [
    `<s-box data-pattern="date-range-picker" data-preset="month-to-date">
  <s-button id="drp-button" icon="calendar" commandfor="drp-popover" data-drp-button>Date range</s-button>
  <m-popover id="drp-popover" anchor="drp-button" placement="bottom-start" data-drp-panel>
    <s-grid gridTemplateColumns="180px auto" data-drp-layout>
      <s-box padding="small-300" borderWidth="none base none none" borderColor="base" data-drp-presets>
        <m-choice-list variant="list" check-placement="none" name="date-range" label="Date range" label-accessibility-visibility="exclusive">
          <m-choice value="today">Today</m-choice>
          <m-choice value="yesterday">Yesterday</m-choice>
          <s-divider></s-divider>
          <m-choice value="last-7">Last 7 days</m-choice>
          <m-choice value="last-30">Last 30 days</m-choice>
          <m-choice value="last-90">Last 90 days</m-choice>
          <m-choice value="last-365">Last 365 days</m-choice>
          <s-divider></s-divider>
          <m-choice value="month-to-date">Month to date</m-choice>
          <m-choice value="year-to-date">Year to date</m-choice>
          <s-divider></s-divider>
          <m-choice value="custom">Custom</m-choice>
        </m-choice-list>
      </s-box>
      <s-stack gap="small" padding="base" inlineSize="560px" maxInlineSize="calc(100vw - 32px)" data-drp-main>
        <s-box display="none" data-drp-preset-select>
        <m-select label="Date range" labelaccessibilityvisibility="exclusive">
          <s-option value="today">Today</s-option>
          <s-option value="yesterday">Yesterday</s-option>
          <s-option value="last-7">Last 7 days</s-option>
          <s-option value="last-30">Last 30 days</s-option>
          <s-option value="last-90">Last 90 days</s-option>
          <s-option value="last-365">Last 365 days</s-option>
          <s-option value="month-to-date">Month to date</s-option>
          <s-option value="year-to-date">Year to date</s-option>
          <s-option value="custom">Custom</s-option>
        </m-select>
        </s-box>
        <s-grid gridTemplateColumns="minmax(0, 1fr) auto minmax(0, 1fr) auto" alignItems="center" gap="small-200">
          <m-text-field label="Start date" labelaccessibilityvisibility="exclusive" autocomplete="off" data-drp-date></m-text-field>
          <s-icon type="arrow-right" tone="neutral"></s-icon>
          <m-text-field label="End date" labelaccessibilityvisibility="exclusive" autocomplete="off" data-drp-date></m-text-field>
          <s-press-button icon="clock" accessibilitylabel="Set times" data-drp-time-toggle></s-press-button>
          <s-box display="none" data-drp-times><m-time-field label="Start time" label-accessibility-visibility="exclusive" name="start-time" data-drp-time></m-time-field></s-box>
          <s-box display="none" data-drp-times><s-icon type="arrow-right" tone="neutral"></s-icon></s-box>
          <s-box display="none" data-drp-times><m-time-field label="End time" label-accessibility-visibility="exclusive" name="end-time" data-drp-time></m-time-field></s-box>
        </s-grid>
        <s-date-picker type="range" visiblemonths="2"></s-date-picker>
        <s-box paddingBlockStart="small" borderWidth="base none none none" borderColor="base">
          <s-stack direction="inline" justifyContent="end" gap="small-200">
            <s-button data-drp-cancel>Cancel</s-button>
            <s-button variant="primary" data-drp-apply>Apply</s-button>
          </s-stack>
        </s-box>
      </s-stack>
    </s-grid>
  </m-popover>
</s-box>`,
  ],

  'index-table': [
    `<s-box data-pattern="index-table">
  <m-card padding="none" accessibility-label="Products">
    <s-table>
      <s-query-container slot="filters">
        <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="small-200" alignItems="center" data-toolbar>
          <s-button id="it-view-button" icon="select" commandfor="it-view-popover" data-view-button>All</s-button>
          <m-search-field id="it-search" controls="it-filter-menu" data-token-menu="it-token-menu" label="Search and filter" label-accessibility-visibility="exclusive" placeholder="Search and filter"></m-search-field>
          <s-button id="it-settings-button" icon="layout-columns-3" accessibilitylabel="Sort and columns" commandfor="it-settings-popover"></s-button>
        </s-grid>
        <m-popover id="it-view-popover" anchor="it-view-button" placement="bottom-start">
          <m-choice-list variant="list" name="view" label="View" label-accessibility-visibility="exclusive" data-view-list>
            <m-choice value="all" selected>All</m-choice>
            <m-choice value="active">Active</m-choice>
            <m-choice value="draft">Draft</m-choice>
            <m-choice value="archived">Archived</m-choice>
          </m-choice-list>
        </m-popover>
        <m-popover id="it-filter-menu" anchor="it-search" max-block-size="320px"><div data-menu></div></m-popover>
        <m-popover id="it-token-menu" max-block-size="320px"><div data-menu></div></m-popover>
        <m-popover id="it-settings-popover" anchor="it-settings-button" placement="bottom-end">
            <s-box padding="small" inlineSize="300px"><s-stack gap="base">
              <m-choice-list name="sort-by" label="Sort by" data-sort-key>
                <m-choice value="title">Product title</m-choice>
                <m-choice value="created">Date created</m-choice>
                <m-choice value="updated">Last updated</m-choice>
                <m-choice value="inventory">Inventory</m-choice>
              </m-choice-list>
              <m-choice-list name="order" label="Order" data-sort-dir>
                <m-choice value="asc">Oldest first</m-choice>
                <m-choice value="desc">Newest first</m-choice>
              </m-choice-list>
              <s-stack gap="small-200">
                <m-text type="strong">Columns</m-text>
                <m-sortable-list label="Columns" data-column-list></m-sortable-list>
              </s-stack>
            </s-stack></s-box>
          </m-popover>
        <s-stack direction="inline" gap="small-200" alignItems="center" justifyContent="space-between" display="none" data-bulkbar>
          <s-button commandfor="it-select-menu" data-selected-count>0 selected</s-button>
          <s-stack direction="inline" gap="small-200" display="@container (inline-size <= 520px) none, auto">
            <s-button data-bulk="active">Set as active</s-button>
            <s-button data-bulk="draft">Set as draft</s-button>
            <s-button data-bulk="delete" tone="critical">Delete</s-button>
          </s-stack>
          <s-box display="@container (inline-size <= 520px) auto, none">
            <s-button commandfor="it-bulk-menu">Actions</s-button>
          </s-box>
        </s-stack>
        <s-menu id="it-select-menu" accessibilitylabel="Selection">
          <s-button data-select-mode="page">Select all on this page</s-button>
          <s-button data-select-mode="all" data-select-all-count>Select all</s-button>
          <s-button data-select-mode="none">Unselect all</s-button>
        </s-menu>
        <s-menu id="it-bulk-menu" accessibilitylabel="Bulk actions">
          <s-button data-bulk="active">Set as active</s-button>
          <s-button data-bulk="draft">Set as draft</s-button>
          <s-button data-bulk="delete" tone="critical">Delete</s-button>
        </s-menu>
      </s-query-container>
    </s-table>
    <s-box padding="large-200 base" display="none" data-empty-note>
      <s-stack alignItems="center"><m-text color="subdued">No products match these filters.</m-text></s-stack>
    </s-box>
    <s-box padding="small-200 small" borderWidth="base none none none" borderColor="base" data-pagination>
      <s-stack direction="inline" gap="small-200" alignItems="center">
        <s-button icon="chevron-left" accessibilitylabel="Previous page" data-page="previous"></s-button>
        <m-text data-page-label>1 - 5 of 12</m-text>
        <s-button icon="chevron-right" accessibilitylabel="Next page" data-page="next"></s-button>
      </s-stack>
    </s-box>
  </m-card>
  <s-modal id="it-delete-modal" heading="Delete products?">
    <s-paragraph data-delete-text></s-paragraph>
    <s-button slot="secondary-actions" commandfor="it-delete-modal" command="--hide">Cancel</s-button>
    <s-button slot="primary-action" variant="primary" tone="critical" commandfor="it-delete-modal" command="--hide" data-delete-confirm>Delete</s-button>
  </s-modal>
</s-box>`,
  ],

  'ai-suggestion-form': [
    `<s-box maxInlineSize="560px" data-pattern="ai-suggestion-form">
  <m-card heading="Product details">
    <m-banner tone="magic" heading="Fill this product with AI" data-ai-banner>
      <s-paragraph data-ai-text>Suggestions come from the product photos.</s-paragraph>
      <s-box paddingBlockStart="small-200" data-ai-progress><m-progress tone="magic" value="0" max="100" accessibility-label="Writing suggestions"></m-progress></s-box>
      <s-button slot="secondary-actions" data-ai-suggest>Suggest</s-button>
      <s-button slot="secondary-actions" data-ai-accept-all>Accept all</s-button>
      <s-button slot="secondary-actions" variant="tertiary" data-ai-reject-all>Reject all</s-button>
    </m-banner>
    <s-stack gap="base" paddingBlockStart="base">
      <m-text-field label="Title" placeholder="Short sleeve t-shirt" data-suggestion="Linen overshirt, relaxed fit"></m-text-field>
      <m-text-area label="Description" rows="3" data-suggestion="A breathable overshirt in washed linen, cut loose to layer over a tee. Chest pocket, horn buttons."></m-text-area>
      <s-grid gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))" gap="base">
        <m-money-field currency-code="USD" label="Price" placeholder="0.00" data-suggestion="68.00"></m-money-field>
        <m-number-field label="Weight" suffix="kg" placeholder="0.0" step="0.1" data-suggestion="0.4"></m-number-field>
      </s-grid>
      <m-text-field label="Product type" placeholder="Shirts" data-suggestion="Shirts"></m-text-field>
    </s-stack>
  </m-card>
</s-box>`,
  ],
  'setup-guide': [
    `<s-box maxInlineSize="760px" data-pattern="setup-guide">
  <m-card heading="Setup guide" data-sg-card>
    <s-button slot="actions" variant="tertiary" icon="menu-horizontal" accessibilityLabel="More actions" commandfor="sg-menu"></s-button>
    <s-button slot="actions" variant="tertiary" icon="chevron-up" accessibilityLabel="Collapse setup guide" data-sg-collapse></s-button>
    <s-menu id="sg-menu" accessibilitylabel="Setup guide actions">
      <s-button data-sg-reset>Reset progress</s-button>
      <s-button data-sg-dismiss>Dismiss guide</s-button>
    </s-menu>
    <s-query-container>
      <s-stack gap="base">
        <s-box data-sg-fold><s-paragraph>Follow these steps to get swatches live on your store.</s-paragraph></s-box>
        <s-stack direction="inline" gap="small" alignItems="center">
          <m-text color="subdued" data-sg-count>1 / 3 completed</m-text>
          <s-box inlineSize="120px"><m-progress value="1" max="3" accessibility-label="Setup progress" data-sg-progress></m-progress></s-box>
        </s-stack>
        <s-grid gridTemplateColumns="@container (inline-size < 520px) 1fr, 1fr 1fr" gap="small" data-sg-fold>
          <div class="sg-tile" data-path="page" data-selected>
            <s-box padding="small">
              <s-stack gap="small">
                <m-choice name="sg-path" value="page" checked>Product page swatches</m-choice>
                <s-image src="https://cdn.shopify.com/s/files/1/0745/8032/8482/files/molaris-setup-product-page.svg" alt="" aspectRatio="16/10" border="base" borderRadius="base"></s-image>
              </s-stack>
            </s-box>
          </div>
          <div class="sg-tile" data-path="card">
            <s-box padding="small">
              <s-stack gap="small">
                <m-choice name="sg-path" value="card">Product card swatches</m-choice>
                <s-image src="https://cdn.shopify.com/s/files/1/0745/8032/8482/files/molaris-setup-product-card.svg" alt="" aspectRatio="16/10" border="base" borderRadius="base"></s-image>
              </s-stack>
            </s-box>
          </div>
        </s-grid>
        <s-stack gap="small-500" data-sg-fold data-steps="page">
        <div class="sg-step" data-step data-done>
          <s-box paddingInline="small-300" paddingBlock="small-400" data-sg-step-box>
            <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-500" alignItems="start">
              <s-button variant="tertiary" icon="circle-dashed" data-sg-mark></s-button>
              <s-stack gap="small-200">
                <s-box paddingBlockStart="small-400" data-title-closed><s-clickable background="transparent" data-sg-title><m-text>Turn on swatches on your product page</m-text></s-clickable></s-box><s-box display="none" paddingBlockStart="small-400" data-title-open><s-heading>Turn on swatches on your product page</s-heading></s-box>
                <s-box display="none" data-sg-detail>
                  <s-stack gap="small">
                    <s-paragraph>Add the swatch block to your product template. It replaces the default variant picker.</s-paragraph>
                    <s-stack direction="inline" gap="small-200"><s-button variant="primary">Open theme editor</s-button><s-button variant="tertiary">Learn more</s-button></s-stack>
                  </s-stack>
                </s-box>
              </s-stack>
            </s-grid>
          </s-box>
        </div>
        <div class="sg-step" data-step>
          <s-box paddingInline="small-300" paddingBlock="small-400" data-sg-step-box>
            <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-500" alignItems="start">
              <s-button variant="tertiary" icon="circle-dashed" data-sg-mark></s-button>
              <s-stack gap="small-200">
                <s-box paddingBlockStart="small-400" data-title-closed><s-clickable background="transparent" data-sg-title><m-text>Choose how swatches look</m-text></s-clickable></s-box><s-box display="none" paddingBlockStart="small-400" data-title-open><s-heading>Choose how swatches look</s-heading></s-box>
                <s-box display="none" data-sg-detail>
                  <s-stack gap="small">
                    <s-paragraph>Pick circles, squares or product images, and whether sold-out options show crossed out.</s-paragraph>
                    <s-stack direction="inline" gap="small-200"><s-button variant="primary">Choose appearance</s-button><s-button variant="tertiary">Learn more</s-button></s-stack>
                  </s-stack>
                </s-box>
              </s-stack>
            </s-grid>
          </s-box>
        </div>
        <div class="sg-step" data-step>
          <s-box paddingInline="small-300" paddingBlock="small-400" data-sg-step-box>
            <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-500" alignItems="start">
              <s-button variant="tertiary" icon="circle-dashed" data-sg-mark></s-button>
              <s-stack gap="small-200">
                <s-box paddingBlockStart="small-400" data-title-closed><s-clickable background="transparent" data-sg-title><m-text>Style the swatches</m-text></s-clickable></s-box><s-box display="none" paddingBlockStart="small-400" data-title-open><s-heading>Style the swatches</s-heading></s-box>
                <s-box display="none" data-sg-detail>
                  <s-stack gap="small">
                    <s-paragraph>Set the size, spacing and selected border so swatches match your theme.</s-paragraph>
                    <s-stack direction="inline" gap="small-200"><s-button variant="primary">Open style settings</s-button><s-button variant="tertiary">Learn more</s-button></s-stack>
                  </s-stack>
                </s-box>
              </s-stack>
            </s-grid>
          </s-box>
        </div>
        </s-stack>
        <s-stack gap="small-500" display="none" data-sg-fold data-steps="card">
        <div class="sg-step" data-step>
          <s-box paddingInline="small-300" paddingBlock="small-400" data-sg-step-box>
            <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-500" alignItems="start">
              <s-button variant="tertiary" icon="circle-dashed" data-sg-mark></s-button>
              <s-stack gap="small-200">
                <s-box paddingBlockStart="small-400" data-title-closed><s-clickable background="transparent" data-sg-title><m-text>Turn on swatches on product cards</m-text></s-clickable></s-box><s-box display="none" paddingBlockStart="small-400" data-title-open><s-heading>Turn on swatches on product cards</s-heading></s-box>
                <s-box display="none" data-sg-detail>
                  <s-stack gap="small">
                    <s-paragraph>Add swatches under each product in collections and search results.</s-paragraph>
                    <s-stack direction="inline" gap="small-200"><s-button variant="primary">Open theme editor</s-button><s-button variant="tertiary">Learn more</s-button></s-stack>
                  </s-stack>
                </s-box>
              </s-stack>
            </s-grid>
          </s-box>
        </div>
        <div class="sg-step" data-step>
          <s-box paddingInline="small-300" paddingBlock="small-400" data-sg-step-box>
            <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-500" alignItems="start">
              <s-button variant="tertiary" icon="circle-dashed" data-sg-mark></s-button>
              <s-stack gap="small-200">
                <s-box paddingBlockStart="small-400" data-title-closed><s-clickable background="transparent" data-sg-title><m-text>Pick where cards show swatches</m-text></s-clickable></s-box><s-box display="none" paddingBlockStart="small-400" data-title-open><s-heading>Pick where cards show swatches</s-heading></s-box>
                <s-box display="none" data-sg-detail>
                  <s-stack gap="small">
                    <s-paragraph>Choose the collections and pages, and how many swatches fit before "+3".</s-paragraph>
                    <s-stack direction="inline" gap="small-200"><s-button variant="primary">Choose pages</s-button><s-button variant="tertiary">Learn more</s-button></s-stack>
                  </s-stack>
                </s-box>
              </s-stack>
            </s-grid>
          </s-box>
        </div>
        <div class="sg-step" data-step>
          <s-box paddingInline="small-300" paddingBlock="small-400" data-sg-step-box>
            <s-grid gridTemplateColumns="auto minmax(0, 1fr)" gap="small-500" alignItems="start">
              <s-button variant="tertiary" icon="circle-dashed" data-sg-mark></s-button>
              <s-stack gap="small-200">
                <s-box paddingBlockStart="small-400" data-title-closed><s-clickable background="transparent" data-sg-title><m-text>Style the card swatches</m-text></s-clickable></s-box><s-box display="none" paddingBlockStart="small-400" data-title-open><s-heading>Style the card swatches</s-heading></s-box>
                <s-box display="none" data-sg-detail>
                  <s-stack gap="small">
                    <s-paragraph>Set the size and shape. Hovering a swatch shows that variant's image.</s-paragraph>
                    <s-stack direction="inline" gap="small-200"><s-button variant="primary">Open style settings</s-button><s-button variant="tertiary">Learn more</s-button></s-stack>
                  </s-stack>
                </s-box>
              </s-stack>
            </s-grid>
          </s-box>
        </div>
        </s-stack>
      </s-stack>
    </s-query-container>
  </m-card>
  <s-stack direction="inline" gap="small-200" alignItems="center" display="none" data-sg-dismissed>
    <m-text color="subdued">Setup guide dismissed.</m-text>
    <s-button variant="tertiary" data-sg-restore>Show it again</s-button>
  </s-stack>
</s-box>`,
  ],
  accordion: [
    `<s-stack gap="base" maxInlineSize="560px" data-pattern="accordion">
  <s-switch label="Allow several open" data-allow-many></s-switch>
  <m-card padding="none">
    <m-collapsible heading="How long does shipping take?" name="faq" open>
      <s-paragraph>Orders leave our warehouse within 1 to 2 business days. Standard delivery takes 3 to 5 business days after that, and express takes 1 to 2.</s-paragraph>
    </m-collapsible>
    <s-divider></s-divider>
    <m-collapsible heading="Can I return an item?" name="faq">
      <s-stack gap="small-200">
        <s-paragraph>Yes, within 30 days of delivery. An item can be returned when it is:</s-paragraph>
        <s-unordered-list>
          <s-list-item>Unworn and unwashed</s-list-item>
          <s-list-item>In its original packaging, with the tags on</s-list-item>
          <s-list-item>Not marked final sale</s-list-item>
        </s-unordered-list>
      </s-stack>
    </m-collapsible>
    <s-divider></s-divider>
    <m-collapsible heading="Do you ship internationally?" name="faq">
      <s-paragraph>We ship to most countries. Duties and taxes are worked out at checkout, so nothing extra is due on delivery.</s-paragraph>
    </m-collapsible>
    <s-divider></s-divider>
    <m-collapsible heading="How do I care for linen?" name="faq">
      <s-paragraph>Wash cold on a gentle cycle and hang to dry. Linen softens with every wash, so a few creases are part of its charm.</s-paragraph>
    </m-collapsible>
  </m-card>
</s-stack>`,
  ],
  'rich-text-editor': [
    `<s-stack gap="base" maxInlineSize="640px" data-pattern="rich-text-editor">
  <m-field label="Description" name="description" padding="none" details="27 words">
    <m-toolbar slot="toolbar" accessibility-label="Formatting">
      <m-toolbar-group accessibility-label="Text format">
        <m-toolbar-button class="rte-format" disclosure data-rte-menu="format">Paragraph</m-toolbar-button>
      </m-toolbar-group>
      <m-toolbar-group accessibility-label="Text style">
        <m-toolbar-button icon="text-bold" accessibility-label="Bold" toggle data-rte="bold"></m-toolbar-button>
        <m-toolbar-button icon="text-italic" accessibility-label="Italic" toggle data-rte="italic"></m-toolbar-button>
        <m-toolbar-button icon="text-underline" accessibility-label="Underline" toggle data-rte="underline"></m-toolbar-button>
        <m-toolbar-button icon="text-color" accessibility-label="Text color" disclosure data-rte-menu="color"></m-toolbar-button>
      </m-toolbar-group>
      <m-toolbar-group accessibility-label="Alignment">
        <m-toolbar-button icon="text-align-left" accessibility-label="Alignment" disclosure data-rte-menu="align"></m-toolbar-button>
      </m-toolbar-group>
      <m-toolbar-group accessibility-label="Insert">
        <m-toolbar-button icon="link" accessibility-label="Link" toggle data-rte="link"></m-toolbar-button>
        <m-toolbar-button icon="list-bulleted" accessibility-label="Bulleted list" toggle data-rte="bullet"></m-toolbar-button>
        <m-toolbar-button icon="list-numbered" accessibility-label="Numbered list" toggle data-rte="ordered"></m-toolbar-button>
      </m-toolbar-group>
      <m-toolbar-group accessibility-label="Clear">
        <m-toolbar-button icon="eraser" accessibility-label="Clear formatting" data-rte="clear"></m-toolbar-button>
      </m-toolbar-group>
      <m-toolbar-button slot="end" icon="code" accessibility-label="Show HTML" toggle data-rte-html></m-toolbar-button>
    </m-toolbar>
    <div class="rte-content" data-rte-surface>
      <h2>Linen camp shirt</h2>
      <p>Cut from <strong>washed European linen</strong> that softens with every wear, with a relaxed fit and a <em>camp collar</em>.</p>
      <ul><li>100% linen</li><li>Coconut shell buttons</li></ul>
      <p>Read the <a href="#">care guide</a> before the first wash.</p>
    </div>
    <textarea class="rte-html" aria-label="HTML" spellcheck="false" hidden data-rte-source></textarea>
  </m-field>
  <m-popover data-rte-pop="format" placement="bottom-start">
    <s-box padding="small-200">
      <m-choice-list variant="list" name="rte-format" label="Text format" label-accessibility-visibility="exclusive">
        <m-choice value="paragraph" selected>Paragraph</m-choice>
        <m-choice value="h2"><span class="rte-opt-h2">Heading 2</span></m-choice>
        <m-choice value="h3"><span class="rte-opt-h3">Heading 3</span></m-choice>
        <m-choice value="h4"><span class="rte-opt-h4">Heading 4</span></m-choice>
        <m-choice value="quote"><span class="rte-opt-quote">Quote</span></m-choice>
        <m-choice value="code"><span class="rte-opt-code">Code block</span></m-choice>
      </m-choice-list>
    </s-box>
  </m-popover>
  <m-popover data-rte-pop="color" placement="bottom-start">
    <s-box padding="small-300">
      <s-stack gap="small-200">
        <div class="rte-swatches" role="group" aria-label="Text color">
          <button type="button" class="rte-swatch" style="--rte-color: #303030" data-rte-color="#303030" aria-label="Default"></button>
          <button type="button" class="rte-swatch" style="--rte-color: #616161" data-rte-color="#616161" aria-label="Gray"></button>
          <button type="button" class="rte-swatch" style="--rte-color: #e51c00" data-rte-color="#e51c00" aria-label="Red"></button>
          <button type="button" class="rte-swatch" style="--rte-color: #b98900" data-rte-color="#b98900" aria-label="Amber"></button>
          <button type="button" class="rte-swatch" style="--rte-color: #29845a" data-rte-color="#29845a" aria-label="Green"></button>
          <button type="button" class="rte-swatch" style="--rte-color: #005bd3" data-rte-color="#005bd3" aria-label="Blue"></button>
          <button type="button" class="rte-swatch" style="--rte-color: #8051ff" data-rte-color="#8051ff" aria-label="Purple"></button>
          <button type="button" class="rte-swatch" style="--rte-color: #c4007f" data-rte-color="#c4007f" aria-label="Pink"></button>
        </div>
      </s-stack>
    </s-box>
  </m-popover>
  <m-popover data-rte-pop="align" placement="bottom-start">
    <s-box padding="small-200">
      <m-toolbar accessibility-label="Alignment" overflow="wrap">
        <m-toolbar-button icon="text-align-left" accessibility-label="Align left" toggle data-rte-align="left"></m-toolbar-button>
        <m-toolbar-button icon="text-align-center" accessibility-label="Align center" toggle data-rte-align="center"></m-toolbar-button>
        <m-toolbar-button icon="text-align-right" accessibility-label="Align right" toggle data-rte-align="right"></m-toolbar-button>
      </m-toolbar>
    </s-box>
  </m-popover>
  <m-popover data-rte-link placement="bottom-start">
    <s-box padding="base" maxInlineSize="320px">
      <s-stack gap="small-200">
        <m-text-field label="Link" placeholder="https://" data-rte-href></m-text-field>
        <s-stack direction="inline" gap="small-200" justifyContent="end">
          <s-button variant="tertiary" data-rte-unlink>Remove</s-button>
          <s-button variant="primary" data-rte-apply>Apply</s-button>
        </s-stack>
      </s-stack>
    </s-box>
  </m-popover>
</s-stack>`,
  ],
  'code-editor': [
    `<s-stack gap="base" maxInlineSize="760px" data-pattern="code-editor">
  <m-field label="Custom code" name="custom-code" padding="none" details="Ln 1, Col 1 · 7 lines · CSS">
    <m-toolbar slot="toolbar" accessibility-label="Code">
      <m-toolbar-group accessibility-label="Language">
        <m-toolbar-button class="code-lang" disclosure data-code-menu="lang">CSS</m-toolbar-button>
      </m-toolbar-group>
      <m-toolbar-group accessibility-label="Edit">
        <m-toolbar-button icon="wand" accessibility-label="Format code (Shift+Alt+F)" data-code="format"></m-toolbar-button>
        <m-toolbar-button icon="search" accessibility-label="Find and replace (Ctrl/⌘+F)" data-code="search"></m-toolbar-button>
        <m-toolbar-button toggle data-code="wrap" accessibility-label="Wrap lines (Alt+Z)">Wrap</m-toolbar-button>
        <m-toolbar-button icon="duplicate" accessibility-label="Copy code" data-code="copy"></m-toolbar-button>
      </m-toolbar-group>
      <m-toolbar-group accessibility-label="Help">
        <m-toolbar-button icon="keyboard" accessibility-label="Keyboard shortcuts" data-code-menu="keys"></m-toolbar-button>
      </m-toolbar-group>
      <m-toolbar-button slot="end" icon="moon" accessibility-label="Dark theme" toggle data-code="theme"></m-toolbar-button>
      <m-toolbar-button slot="end" icon="maximize" accessibility-label="Full screen (Ctrl/⌘+Shift+Enter)" toggle data-code="full"></m-toolbar-button>
    </m-toolbar>
    <div class="code-surface" data-code-surface><pre class="code-fallback">.product-card {
  border-radius: 12px;
  padding: 16px;
}

.product-card:hover {
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.08);
}</pre></div>
  </m-field>
  <m-popover data-code-pop="lang" placement="bottom-start">
    <s-box padding="small-200">
      <m-choice-list variant="list" name="code-language" label="Language" label-accessibility-visibility="exclusive">
        <m-choice value="css" selected>CSS</m-choice>
        <m-choice value="javascript">JavaScript</m-choice>
        <m-choice value="json">JSON</m-choice>
        <m-choice value="html">HTML</m-choice>
      </m-choice-list>
    </s-box>
  </m-popover>
  <m-popover data-code-pop="keys" placement="bottom-end">
    <s-box padding="base" maxInlineSize="320px">
      <s-stack gap="small-200">
        <s-text type="strong">Keyboard shortcuts</s-text>
        <dl class="code-keys">
          <dt>Format</dt><dd><kbd>Shift</kbd> <kbd>Alt</kbd> <kbd>F</kbd></dd>
          <dt>Find and replace</dt><dd><kbd>Ctrl/⌘</kbd> <kbd>F</kbd></dd>
          <dt>Go to line</dt><dd><kbd>Ctrl/⌘</kbd> <kbd>Alt</kbd> <kbd>G</kbd></dd>
          <dt>Comment line</dt><dd><kbd>Ctrl/⌘</kbd> <kbd>/</kbd></dd>
          <dt>Move line</dt><dd><kbd>Alt</kbd> <kbd>↑</kbd> <kbd>↓</kbd></dd>
          <dt>Select next match</dt><dd><kbd>Ctrl/⌘</kbd> <kbd>D</kbd></dd>
          <dt>Wrap lines</dt><dd><kbd>Alt</kbd> <kbd>Z</kbd></dd>
          <dt>Full screen</dt><dd><kbd>Ctrl/⌘</kbd> <kbd>Shift</kbd> <kbd>Enter</kbd></dd>
          <dt>Leave the editor</dt><dd><kbd>Esc</kbd> then <kbd>Tab</kbd></dd>
        </dl>
      </s-stack>
    </s-box>
  </m-popover>
</s-stack>`,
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
    'The clock button shows start and end times. Each is an <code>m-time-field</code>: type a time such as <code>9:30</code> or <code>9pm</code>, or pick one from its grid of half hours.',
    'Apply is on whenever the range is valid. Cancel, <kbd>Esc</kbd> or a click outside drop the draft.',
    'Under 640px the presets become a select and the calendar shows one month.',
  ],
  'index-table': [
    'The view button filters by status. Search matches titles and vendors as you type.',
    'Filters work as on the Concepts page: pick a filter, then values and a condition; chips reopen either part, and × (shown on hover) or <kbd>Backspace</kbd> removes them. The index filters code is shared, so the JavaScript tab starts with it.',
    "The row under the table pages through the products and shows the range on screen and the total, such as 1 - 5 of 12. It is plain s-button and m-text, because s-table's own paging has no place for a label.",
    'The columns button sets the sort and order, shows or hides columns, and reorders them in an <code>m-sortable-list</code>: drag a handle with a mouse or a finger, or press <kbd>↑</kbd> <kbd>↓</kbd> on it. Product is a locked item, so it stays first.',
    'Selecting rows swaps the toolbar for bulk actions. In a narrow table they collapse into an Actions menu. Deleting asks first.',
    'The table pages five rows at a time. Under 490px wide, s-table shows rows as a list; use Mobile to preview it.',
  ],
  'ai-suggestion-form': [
    'Suggest puts the empty fields in their magic loading state and runs a magic progress bar in the banner, then calls suggest() on each. Fields the user already filled keep their value.',
    'Each suggested field shows its own accept and dismiss buttons (the suggested attribute) and hides its unit and steppers until settled. Dismiss puts back the value from before. Typing keeps the edit.',
    'The banner counts what is left from suggestionaccept and suggestiondismiss and offers Accept all and Reject all. It goes away once every suggestion is settled. Start over above the demo resets it.',
  ],
  'setup-guide': [
    'Built from m-* and s-* only. The two paths are <code>m-choice</code> elements in separate <code>s-box</code> tiles, each above an <code>s-image</code> preview. They share a <code>name</code>, so they form one group: arrow keys move between them and only one is checked. Clicking a tile checks its choice, and the checked tile is filled.',
    'Each path has its own steps. Progress counts the steps of the checked path and stays neutral when every step is done.',
    "Each step's circle is an <code>s-clickable</code> with the <code>circle-dashed</code> icon, or <code>check-circle-filled</code> once done. Marking a step done opens the next step that isn't; a click on a title opens that step instead.",
    'The chevron folds the guide down to its title and progress. The menu resets the progress or dismisses the guide, which can be shown again.',
    'The tiles stack under 520px through <code>s-query-container</code> and a container value on <code>gridTemplateColumns</code>. Shown and hidden parts use the <code>display</code> prop, because s-* elements ignore <code>hidden</code>. The CSS tab holds what Polaris has no prop for: the filled and hover states of the tiles and steps (s-box takes only its token backgrounds). The title of the open step switches to <code>s-heading</code> for its weight.',
  ],
  accordion: [
    'An FAQ: each question is an <code>m-collapsible</code>, a heading row that opens its answer below it, split by <code>s-divider</code> in an <code>m-card padding="none"</code>. Screen readers hear each row as a button that is expanded or collapsed.',
    'Collapsibles with the same <code>name</code> open one at a time, like <code>&lt;details name&gt;</code>. The switch above removes the name so several can stay open.',
    'Answers are plain text: an <code>s-paragraph</code>, or a short <code>s-unordered-list</code> when a list reads better. No CSS: the row, its hover and the space above the answer come with the element.',
  ],
  'rich-text-editor': [
    'An <code>m-field padding="none"</code> holds the editor, with an <code>m-toolbar</code> in its <code>toolbar</code> slot, laid out like the admin\'s description editor: text format, text style and color, alignment, insert, clear formatting, and Show HTML at the end. The editor is <a href="https://tiptap.dev">Tiptap</a> (ProseMirror), loaded from esm.sh; until it loads, the surface shows the same HTML, so nothing jumps.',
    "The toolbar keeps to one row. When it runs out of room, buttons move into its More (…) menu one at a time from the end (a group's buttons stay together there), so a phone keeps as many in the row as fit. On phones the buttons grow to a touch size.",
    'The text format button names the block the cursor is in (Paragraph, Heading, Quote, Code block) and opens a list drawn in each style. In a narrow field it shrinks to an icon, so bold, italic, underline and color stay on the row. Color and alignment open their own popovers; a menu opened from inside More opens from the More button.',
    'Style buttons are pressed while the selection has that format. Link opens an <code>m-text-field</code> in a popover: Apply or <kbd>Enter</kbd> sets it, Remove or an empty URL takes it off. Clear formatting removes marks and turns the block back into a paragraph.',
    "Show HTML swaps the editor for a textarea with its HTML; edits there come back when you switch again. Shortcuts come with the editor: Ctrl/⌘+B, I, U, Z, # for a heading, - or 1. for a list, &gt; for a quote. The details line counts the words, and the field's <code>value</code> holds the HTML.",
  ],
  'code-editor': [
    'An <code>m-field padding="none"</code> around <a href="https://codemirror.net">CodeMirror 6</a>, loaded from esm.sh, in light and dark themes made from Polaris colors. The field draws the box, the focus ring and the error; the toolbar is an <code>m-toolbar</code> that keeps to one row and moves what doesn\'t fit into More.',
    'The language button opens a list (CSS, JavaScript, JSON, HTML); each language keeps its own text and undo history. Format runs <a href="https://prettier.io">Prettier</a>, loaded the first time it\'s used. Search opens find and replace, Wrap wraps long lines, Copy copies the code.',
    'The keyboard button lists the shortcuts (it is the first to move into More on a phone). At the end, the moon switches to the dark theme (the choice is remembered), and Full screen fills the window with the editor (<kbd>Esc</kbd> or the button brings it back).',
    "A minimap on the right draws every line and the part on screen; click or drag it to scroll. It hides on phones, where the editor needs the width. The details line shows the cursor's line and column, the line count and the language.",
    "JSON is checked as you type: a parse error shows as the field's <code>error</code> with its line. Tab and Shift+Tab indent, brackets close themselves, and <kbd>Esc</kbd> then <kbd>Tab</kbd> leaves the editor, so Tab doesn't trap keyboard users. The field's <code>value</code> holds the code.",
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
    // A pattern built only from m-* and s-* has no CSS region and no CSS tab.
    const css = sources.css.includes(`#region ${p.id} */`) ? region(sources.css, p.id) : '';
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
    ].filter(([, code]) => code),
  )}</div>
  <h3>Behavior</h3>
  <ul>${BEHAVIOR[p.id].map((item) => `<li>${item}</li>`).join('')}</ul>
</section>`;
  };

  const body = `<header><h1>Patterns</h1><p class="lede">Components are the single elements. Patterns are the UI you build from them: Polaris <code>s-*</code> where Polaris has the piece, Molaris <code>m-*</code> where it doesn't. Each one runs below, with its HTML and JavaScript to copy, and CSS only where a piece is still missing.</p></header>
<div class="comp-index"><section class="comp-index-group"><div class="comp-grid">${P.map(
    (p) =>
      `<a class="comp-card" href="#${p.id}"><div class="comp-card-top"><b>${esc(p.name)}</b></div><p>${esc(p.about)}</p></a>`,
  ).join('')}</div></section></div>
${P.map(section).join('\n')}`;

  return { toc: P.map((p) => [p.id, p.name]), body };
}

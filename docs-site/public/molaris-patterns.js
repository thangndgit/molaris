// Molaris docs: pattern demos. Each pattern is one self-contained function between "// #region <id>" and
// "// #endregion". The Patterns page shows that exact code next to the live demo, so what runs is what you copy.
// Polaris (polaris-2.js) and Molaris load before this file, so every s-* and m-* element is already defined.
(() => {
  'use strict';

  // #region autocomplete
  /**
   * Autocomplete: an m-search-field drives an m-popover that holds an m-choice-list (variant="list").
   * The field's `controls` attribute hands ↑ ↓ and Enter to the list, and focus stays in the field.
   * This code filters options as you type, picks them and shows chips.
   * Options on the root: data-multiple (pick many, show chips), data-creatable (offer "Add …"),
   * data-async (show the field's loading state while results "load").
   */
  function autocomplete(root) {
    const field = root.querySelector('m-search-field');
    const popover = root.querySelector('m-popover');
    const list = popover.querySelector('m-choice-list');
    const empty = popover.querySelector('[data-empty]');
    const chips = root.querySelector('[data-chips]');
    const multiple = root.hasAttribute('data-multiple');
    const creatable = root.hasAttribute('data-creatable');
    const async = root.hasAttribute('data-async');

    // Match without case or accents: "cafe" finds "Café".
    const fold = (text) =>
      String(text)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
    const options = () => [...list.querySelectorAll(':scope > m-choice:not([data-add])')];
    const labelOf = (value) =>
      options()
        .find((option) => option.getAttribute('value') === value)
        ?.textContent.trim() ?? value;

    let selected = [...(list.values ?? [])];
    let timer = 0;
    let ticker = 0;

    // "Add …" is a normal option that only shows when the query matches nothing exactly.
    let addOption = null;
    if (creatable) {
      addOption = document.createElement('m-choice');
      addOption.dataset.add = '';
      addOption.setAttribute('value', '__add');
      addOption.hidden = true;
      list.prepend(addOption);
    }

    // The list re-renders after its options change; wait for that before moving the active row.
    const settled = async () => {
      await null;
      await list.updateComplete;
    };

    async function filter(query) {
      const q = fold(query);
      let shown = 0;
      let exact = false;
      for (const option of options()) {
        const label = fold(option.textContent);
        option.hidden = !!q && !label.includes(q);
        if (!option.hidden) shown++;
        if (label === q) exact = true;
      }
      if (addOption) {
        const offer = !!q && !exact;
        addOption.hidden = !offer;
        addOption.textContent = offer ? `Add "${query.trim()}"` : '';
        if (offer) shown++;
      }
      list.hidden = shown === 0;
      // s-box ignores hidden; its display prop shows and hides it.
      if (empty) {
        empty.setAttribute('display', shown > 0 ? 'none' : 'auto');
        empty.querySelector('[data-empty-text]').textContent = `No tags match "${query.trim()}"`;
      }
      await settled();
      // Typing makes the first match active, so Enter picks it.
      list.clearActive?.();
      if (q && shown) list.move?.(1, { reveal: false });
    }

    function renderChips() {
      if (!chips) return;
      chips.replaceChildren(
        ...selected.map((value) => {
          const chip = document.createElement('m-clickable-chip');
          chip.setAttribute('removable', '');
          chip.dataset.value = value;
          chip.textContent = labelOf(value);
          return chip;
        }),
      );
      chips.setAttribute('display', selected.length ? 'auto' : 'none');
    }

    // Keep each option's selected attribute in step with the picks, so the markup always says what is picked.
    function syncSelected() {
      for (const option of options())
        option.toggleAttribute('selected', selected.includes(option.getAttribute('value')));
      list.values = selected;
    }

    function select(values) {
      selected = values;
      syncSelected();
      if (multiple) {
        renderChips();
        field.value = '';
        filter('');
      } else {
        field.value = selected.length ? labelOf(selected[0]) : '';
        popover.open = false;
      }
    }

    list.addEventListener('change', () => {
      let values = [...list.values];
      if (values.includes('__add')) {
        const name = field.value.trim();
        const value = fold(name).replace(/[^a-z0-9]+/g, '-');
        if (!options().some((option) => option.getAttribute('value') === value)) {
          const option = document.createElement('m-choice');
          option.setAttribute('value', value);
          option.textContent = name;
          list.append(option);
        }
        values = values.filter((v) => v !== '__add');
        if (!values.includes(value)) values.push(value);
      }
      select(multiple ? values : values.slice(-1));
    });

    // Open on focus, and again on a click or ↓ while the field already has focus (after Escape or a pick).
    const open = () => {
      if (popover.open) return;
      filter(multiple ? field.value : '');
      popover.open = true;
    };
    field.addEventListener('focus', open);
    field.addEventListener('click', open);
    field.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') open();
    });

    field.addEventListener('input', () => {
      const query = field.value;
      if (!multiple && !query) {
        selected = [];
        syncSelected();
      }
      popover.open = true;
      if (!async) {
        filter(query);
        return;
      }
      clearTimeout(timer);
      field.toggleAttribute('loading', true);
      timer = setTimeout(() => {
        field.toggleAttribute('loading', false);
        filter(query);
      }, 400);
    });

    field.addEventListener('clear', () => {
      if (!multiple) select([]);
      else filter('');
    });

    // Leaving a single-select field puts back the picked label.
    popover.addEventListener('hide', () => {
      if (!multiple) field.value = selected.length ? labelOf(selected[0]) : '';
    });

    chips?.addEventListener('remove', (event) => {
      const value = event.target.closest('[data-value]')?.dataset.value;
      select(selected.filter((v) => v !== value));
    });

    syncSelected();
    renderChips();
  }
  // #endregion

  // #region ai-suggestion-form
  /**
   * AI suggestion form: a magic banner offers to fill the form. Suggest puts the empty fields in their loading
   * state and runs a progress bar, then calls suggest() on each one (values from data-suggestion here; your API
   * in an app). Each field shows its own accept and dismiss buttons; the banner counts what is left and offers
   * Accept all / Reject all. "demoreset" on the root starts over.
   */
  function aiSuggestionForm(root) {
    const banner = root.querySelector('[data-ai-banner]');
    const text = root.querySelector('[data-ai-text]');
    const suggest = root.querySelector('[data-ai-suggest]');
    const acceptAll = root.querySelector('[data-ai-accept-all]');
    const rejectAll = root.querySelector('[data-ai-reject-all]');
    const progress = root.querySelector('[data-ai-progress]');
    const fields = [...root.querySelectorAll('[data-suggestion]')];
    const LOADING_MS = 1400;
    const before = new Map(); // field → its value before the suggestion, for Reject all
    let timer = 0;
    let ticker = 0;

    const pending = () => fields.filter((field) => field.hasAttribute('suggested'));

    // The banner reads its action buttons from its children and ignores their hidden, so swap them.
    function showBanner(state) {
      banner.hidden = state === 'done';
      suggest.toggleAttribute('loading', state === 'loading');
      for (const button of [suggest, acceptAll, rejectAll]) button.remove();
      banner.append(...(state === 'review' ? [acceptAll, rejectAll] : [suggest]));
      // The progress bar shows only while loading, under the text.
      if (state === 'loading') text.after(progress);
      else progress.remove();
      if (state === 'idle') {
        banner.setAttribute('heading', 'Fill this product with AI');
        text.textContent = 'Suggestions come from the product photos.';
      } else if (state === 'loading') {
        banner.setAttribute('heading', 'Writing suggestions…');
        text.textContent = 'This takes a few seconds.';
      } else if (state === 'review') {
        const count = pending().length;
        banner.setAttribute(
          'heading',
          count === 1 ? '1 suggestion to review' : `${count} suggestions to review`,
        );
        text.textContent = 'Keep or reject each one, or all at once.';
      }
    }

    // A field settled (its accept or dismiss button, or the user typed): drop the magic tone, recount.
    function settled(field) {
      before.delete(field);
      field.removeAttribute('tone');
      showBanner(pending().length ? 'review' : 'done');
    }
    for (const field of fields) {
      field.addEventListener('suggestionaccept', () => settled(field));
      field.addEventListener('suggestiondismiss', () => queueMicrotask(() => settled(field)));
    }

    suggest.addEventListener('click', () => {
      const empty = fields.filter((field) => !field.value);
      if (!empty.length) return showBanner('done');
      showBanner('loading');
      // Fills the bar over the loading time; in an app, set value from your job's progress instead.
      const started = Date.now();
      progress.value = 0;
      ticker = setInterval(() => {
        progress.value = Math.min(100, Math.round(((Date.now() - started) / LOADING_MS) * 100));
      }, 80);
      for (const field of empty) {
        field.setAttribute('tone', 'magic');
        field.toggleAttribute('loading', true);
      }
      timer = setTimeout(() => {
        clearInterval(ticker);
        progress.value = 100;
        for (const field of empty) {
          field.removeAttribute('loading');
          before.set(field, field.value);
          field.suggest(field.dataset.suggestion);
        }
        showBanner('review');
      }, LOADING_MS);
    });
    // Accept all keeps every value; Reject all puts back what was there. Both settle without events.
    acceptAll.addEventListener('click', () => {
      for (const field of pending()) {
        field.removeAttribute('suggested');
        settled(field);
      }
    });
    rejectAll.addEventListener('click', () => {
      for (const field of pending()) {
        field.value = before.get(field) ?? '';
        field.removeAttribute('suggested');
        settled(field);
      }
    });

    root.addEventListener('demoreset', () => {
      clearTimeout(timer);
      clearInterval(ticker);
      before.clear();
      for (const field of fields) {
        for (const name of ['suggested', 'loading', 'tone']) field.removeAttribute(name);
        field.value = '';
      }
      showBanner('idle');
    });
    showBanner('idle');
  }
  // #endregion

  // #region setup-guide
  /**
   * Setup guide: an m-card with a progress line, two paths and a list of steps per path, all m-* and s-*.
   * The paths are m-choice elements in separate s-box tiles, grouped by their shared name; a click on a tile
   * checks its choice. Marking a step done opens the next open step. The chevron folds the guide to its
   * title and progress; the menu resets or dismisses it. s-* elements ignore hidden, so the display prop
   * shows and hides parts.
   */
  function setupGuide(root) {
    const show = (el, on) => el.setAttribute('display', on ? 'auto' : 'none');
    const card = root.querySelector('[data-sg-card]');
    const choices = [...root.querySelectorAll('[data-path] m-choice')];
    const paths = [...root.querySelectorAll('[data-path]')];
    const lists = [...root.querySelectorAll('[data-steps]')];
    const folds = [...root.querySelectorAll('[data-sg-fold]')];
    const count = root.querySelector('[data-sg-count]');
    const progress = root.querySelector('[data-sg-progress]');
    const collapse = root.querySelector('[data-sg-collapse]');
    const dismissed = root.querySelector('[data-sg-dismissed]');
    const initialDone = lists.map((list) => [...list.querySelectorAll('[data-done]')]);
    let folded = false;

    const current = () => choices.find((choice) => choice.checked)?.value || paths[0].dataset.path;
    const activeList = () => lists.find((list) => list.dataset.steps === current());
    const stepsOf = (list) => [...list.querySelectorAll('[data-step]')];
    const isOpen = (step) => step.hasAttribute('data-open');

    // Opens one step of a list and closes the others; null closes them all.
    function open(step, list) {
      for (const item of stepsOf(list)) {
        const on = item === step;
        item.toggleAttribute('data-open', on);
        show(item.querySelector('[data-sg-detail]'), on);
        show(item.querySelector('[data-title-closed]'), !on);
        show(item.querySelector('[data-title-open]'), on);
        // Closed rows are 4px + the 28px mark + 4px. Open, the box gets 10px around the mark icon on
        // every side: 6px + the button's 4px at the top and the side, 10px under the actions.
        item
          .querySelector('[data-sg-step-box]')
          .setAttribute('paddingBlock', on ? 'small-300 small-100' : 'small-400');
      }
    }
    const openNext = (list) =>
      open(stepsOf(list).find((item) => !item.hasAttribute('data-done')) ?? null, list);

    function render() {
      const list = activeList();
      for (const other of lists) show(other, !folded && other === list);
      for (const path of paths)
        path.toggleAttribute('data-selected', path.dataset.path === current());
      const steps = stepsOf(list);
      const done = steps.filter((item) => item.hasAttribute('data-done')).length;
      count.textContent = `${done} / ${steps.length} completed`;
      progress.max = steps.length;
      progress.value = done;
      for (const item of lists.flatMap(stepsOf)) {
        const isDone = item.hasAttribute('data-done');
        const title = item.querySelector('[data-title-closed]').textContent.trim();
        // A tertiary s-button: its hover darkens whatever is under it, so it shows on the gray open step too
        // (s-clickable hovers to #f7f7f7, a white circle there).
        const mark = item.querySelector('[data-sg-mark]');
        mark.setAttribute('icon', isDone ? 'check-circle-filled' : 'circle-dashed');
        mark.setAttribute(
          'accessibilityLabel',
          `Mark "${title}" as ${isDone ? 'not done' : 'done'}`,
        );
      }
    }

    function reset() {
      lists.forEach((list, index) => {
        for (const item of stepsOf(list)) {
          item.toggleAttribute('data-done', initialDone[index].includes(item));
        }
        openNext(list);
      });
      render();
    }

    for (const choice of choices) choice.addEventListener('change', render);
    // The whole tile picks its choice.
    for (const path of paths) {
      path.addEventListener('click', (event) => {
        if (!event.target.closest('m-choice')) path.querySelector('m-choice').click();
      });
    }
    for (const list of lists) {
      list.addEventListener('click', (event) => {
        const step = event.target.closest('[data-step]');
        if (!step) return;
        if (event.target.closest('[data-sg-mark]')) {
          step.toggleAttribute('data-done');
          if (step.hasAttribute('data-done')) openNext(list);
          render();
        } else if (event.target.closest('[data-sg-title]')) {
          open(isOpen(step) ? null : step, list);
        }
      });
    }
    // Folded, the guide keeps its title and progress line.
    collapse.addEventListener('click', () => {
      folded = !folded;
      for (const part of folds) if (!part.dataset.steps) show(part, !folded);
      render();
      collapse.icon = folded ? 'chevron-down' : 'chevron-up';
      collapse.accessibilityLabel = `${folded ? 'Expand' : 'Collapse'} setup guide`;
    });
    root.querySelector('[data-sg-reset]').addEventListener('click', reset);
    root.querySelector('[data-sg-dismiss]').addEventListener('click', () => {
      card.hidden = true;
      show(dismissed, true);
    });
    root.querySelector('[data-sg-restore]').addEventListener('click', () => {
      card.hidden = false;
      show(dismissed, false);
    });
    reset();
  }

  // #region accordion
  /**
   * Accordion (an FAQ): one m-collapsible per question, split by s-divider. Collapsibles with the same name open
   * one at a time, so the switch only adds or removes the name; back to one, the first open answer stays.
   */
  function accordion(root) {
    const items = [...root.querySelectorAll('m-collapsible')];
    const allowMany = root.querySelector('s-switch[data-allow-many]');
    allowMany?.addEventListener('change', () => {
      if (allowMany.checked) {
        for (const item of items) item.removeAttribute('name');
        return;
      }
      const first = items.find((item) => item.hasAttribute('open'));
      for (const item of items) {
        if (item !== first) item.removeAttribute('open');
        item.setAttribute('name', 'faq');
      }
    });
  }
  // #endregion

  // #region date-range-picker
  /**
   * Date range picker: an s-button opens an m-popover with presets (m-choice-list), start and end fields,
   * optional times and an s-date-picker (type="range", two months). Apply is on whenever the range is valid;
   * Cancel, Escape or a click outside drop the draft. One click on the calendar is a one-day range until a
   * second click sets the end. Dates and times use the calendar's own locale. On small screens the presets
   * become an m-select and the calendar shows one month; data-compact on the root forces that layout.
   */
  function dateRangePicker(root) {
    const button = root.querySelector('[data-drp-button]');
    const popover = root.querySelector('m-popover[data-drp-panel]');
    const presetList = root.querySelector('[data-drp-presets] m-choice-list');
    const presetSelect = root.querySelector('m-select');
    const [startField, endField] = root.querySelectorAll('[data-drp-date]');
    const timeToggle = root.querySelector('[data-drp-time-toggle]');
    const times = [...root.querySelectorAll('[data-drp-times]')];
    const picker = root.querySelector('s-date-picker');
    const apply = root.querySelector('[data-drp-apply]');
    const cancel = root.querySelector('[data-drp-cancel]');

    // s-date-picker names months and weekdays in the browser's language; format everything else the same way.
    const locale = navigator.language || 'en';
    const longDate = new Intl.DateTimeFormat(locale, { dateStyle: 'long' });
    const shortDate = new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    // Times are always 12-hour with AM/PM, as the admin's time picker, in the locale's digits and order.
    const timeParts = new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: 'h12',
    });
    const timeFormat = {
      format: (date) =>
        timeParts
          .formatToParts(date)
          .map((part) =>
            part.type === 'dayPeriod' ? (date.getHours() < 12 ? 'AM' : 'PM') : part.value,
          )
          .join(''),
    };

    const today = () => {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    };
    const addDays = (date, days) =>
      new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
    const pad = (n) => String(n).padStart(2, '0');
    const iso = (date) =>
      `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const fromIso = (text) => {
      const [y, m, d] = text.split('-').map(Number);
      return new Date(y, m - 1, d);
    };

    // Typed dates: the locale's numeric order ("6/12/2026", "6 tháng 12, 2026") or anything Date can read.
    const order = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    })
      .formatToParts(new Date(2026, 11, 31))
      .filter((part) => part.type !== 'literal')
      .map((part) => part.type);
    function parseDate(text) {
      const numbers = String(text).match(/\d+/g)?.map(Number) ?? [];
      if (numbers.length === 3) {
        const at = (type) => numbers[order.indexOf(type)];
        const date = new Date(at('year'), at('month') - 1, at('day'));
        if (date.getMonth() === at('month') - 1) return date;
      }
      const loose = new Date(text);
      return Number.isNaN(loose.getTime())
        ? null
        : new Date(loose.getFullYear(), loose.getMonth(), loose.getDate());
    }

    const PRESETS = {
      today: () => [today(), today()],
      yesterday: () => [addDays(today(), -1), addDays(today(), -1)],
      'last-7': () => [addDays(today(), -6), today()],
      'last-30': () => [addDays(today(), -29), today()],
      'last-90': () => [addDays(today(), -89), today()],
      'last-365': () => [addDays(today(), -364), today()],
      'month-to-date': () => [new Date(today().getFullYear(), today().getMonth(), 1), today()],
      'year-to-date': () => [new Date(today().getFullYear(), 0, 1), today()],
    };
    const presetFor = (start, end) =>
      Object.keys(PRESETS).find((key) => {
        const [s, e] = PRESETS[key]();
        return iso(s) === iso(start) && iso(e) === iso(end);
      }) ?? 'custom';

    // Times are "HH:MM" (24 h); the fields show them in the locale's format.
    const DAY_START = '00:00';
    const DAY_END = '23:59';
    const showTime = (value) => {
      const [h, m] = value.split(':').map(Number);
      return timeFormat.format(new Date(2026, 0, 1, h, m));
    };
    let committed = null;
    let draft = null;
    let picking = false; // true after the first calendar click, until the second

    const range = (preset) => {
      const [start, end] = PRESETS[preset]();
      return { start, end, preset, from: DAY_START, to: DAY_END };
    };
    const label = (r) => {
      const dates = shortDate.formatRange(r.start, r.end);
      return r.from === DAY_START && r.to === DAY_END
        ? dates
        : dates + ', ' + showTime(r.from) + ' – ' + showTime(r.to);
    };

    const compact = () =>
      root.hasAttribute('data-compact') || matchMedia('(max-width: 640px)').matches;
    // Small screens: the presets become a select above the fields, and the calendar shows one month. The
    // layout is s-grid and s-box props, so it switches with attributes rather than CSS.
    function layout() {
      const small = compact();
      root
        .querySelector('[data-drp-layout]')
        .setAttribute('gridTemplateColumns', small ? 'minmax(0, 1fr)' : '180px auto');
      root.querySelector('[data-drp-presets]').setAttribute('display', small ? 'none' : 'auto');
      root
        .querySelector('[data-drp-preset-select]')
        .setAttribute('display', small ? 'auto' : 'none');
      root.querySelector('[data-drp-main]').setAttribute('inlineSize', small ? '440px' : '560px');
      picker.visibleMonths = small ? '1' : '2';
    }
    // Show the end month, and the month before it when two months fit.
    function showRange() {
      const end = draft.end;
      const first = compact() ? end : new Date(end.getFullYear(), end.getMonth() - 1, 1);
      picker.view = `${first.getFullYear()}-${pad(first.getMonth() + 1)}`;
    }

    // Set the pick on the list and on its options, so the markup says what is picked.
    const choose = (list, value) => {
      for (const option of list.querySelectorAll('m-choice'))
        option.toggleAttribute('selected', option.getAttribute('value') === value);
      list.values = [value];
    };

    function render() {
      startField.value = longDate.format(draft.start);
      endField.value = longDate.format(draft.end);
      startField.error = '';
      endField.error = '';
      timeFields[0].value = draft.from;
      timeFields[1].value = draft.to;
      // While the second click is pending the calendar keeps an open range, so that click sets the end.
      picker.value = iso(draft.start) + '--' + (picking ? '' : iso(draft.end));
      choose(presetList, draft.preset);
      if (presetSelect) presetSelect.value = draft.preset;
      apply.disabled = draft.end < draft.start;
    }

    function setDates(start, end) {
      if (end < start) [start, end] = [end, start];
      draft = { ...draft, start, end, preset: presetFor(start, end) };
      render();
    }

    function choosePreset(preset) {
      if (!PRESETS[preset]) return;
      picking = false;
      draft = { ...range(preset), from: draft.from, to: draft.to };
      render();
      showRange();
    }
    presetList.addEventListener('change', () => choosePreset(presetList.values[0]));
    presetSelect?.addEventListener('change', () => choosePreset(presetSelect.value));

    // The calendar reports "start--" after the first click and "start--end" after the second.
    const onPick = () => {
      const [start, end] = String(picker.value || '').split('--');
      if (!start) return;
      picking = !end;
      setDates(fromIso(start), fromIso(end || start));
    };
    picker.addEventListener('input', onPick);
    picker.addEventListener('change', onPick);

    for (const field of [startField, endField]) {
      field.addEventListener('change', () => {
        const date = parseDate(field.value);
        if (!date) {
          field.error = 'Enter a valid date';
          apply.disabled = true;
          return;
        }
        picking = false;
        if (field === startField) setDates(date, draft.end < date ? date : draft.end);
        else setDates(draft.start, date);
        showRange();
      });
    }

    // Time fields: m-time-field takes a typed time (9:30, 9pm) or a pick from its grid of half hours, and
    // its value is "HH:MM". An empty field means the start or end of the day.
    const timeFields = [...root.querySelectorAll('[data-drp-time]')];
    timeFields.forEach((field, index) => {
      const key = index === 0 ? 'from' : 'to';
      const take = () => {
        draft = { ...draft, [key]: field.value || (index === 0 ? DAY_START : DAY_END) };
      };
      field.addEventListener('input', take);
      field.addEventListener('change', () => {
        take();
        render();
      });
    });

    timeToggle?.addEventListener('click', () => {
      const show = times[0].getAttribute('display') === 'none';
      for (const cell of times) cell.setAttribute('display', show ? 'auto' : 'none');
    });

    apply.addEventListener('click', () => {
      if (apply.disabled) return;
      committed = { ...draft };
      button.textContent = label(committed);
      popover.open = false;
    });
    cancel.addEventListener('click', () => {
      popover.open = false;
    });

    popover.addEventListener('show', (event) => {
      if (event.target !== popover) return; // a popover nested in the panel
      draft = { ...committed };
      picking = false;
      layout();
      render();
      showRange();
    });

    matchMedia('(max-width: 640px)').addEventListener('change', layout);
    new MutationObserver(layout).observe(root, {
      attributes: true,
      attributeFilter: ['data-compact'],
    });

    committed = range(root.dataset.preset || 'month-to-date');
    draft = { ...committed };
    button.textContent = label(committed);
    layout();
    render();
  }
  // #endregion

  // #region index-table
  /**
   * Index table: s-table inside an m-card, with its "filters" slot holding a view button (s-button +
   * m-popover), search and filters (the shared index filters code above drives m-search-field and reports
   * "filterschange"), and a sort and columns popover. Rows have
   * checkboxes for bulk actions and an s-menu for row actions. s-table pages the rows and switches to a list
   * on narrow screens. Replace PRODUCTS with your data; render() redraws from state.
   */
  function indexTable(root) {
    const PAGE_SIZE = 5;
    const TODAY = new Date();
    const daysAgo = (n) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - n);
    const PRODUCTS = [
      ['Linen overshirt', 'Northwind', 'Shirts', 'active', 24, '#c9b79c', 40, 1],
      ['Merino crew', 'Fieldhouse', 'Knitwear', 'active', 8, '#5b6b7a', 62, 2],
      ['Canvas tote', 'Harbor & Pine', 'Bags', 'draft', 0, '#d8cbb0', 12, 3],
      ['Wool beanie', 'Northwind', 'Accessories', 'active', 51, '#8a3b3b', 90, 5],
      ['Denim jacket', 'Fieldhouse', 'Outerwear', 'archived', 3, '#3e5876', 180, 30],
      ['Oxford shirt', 'Northwind', 'Shirts', 'active', 17, '#e9eef5', 33, 6],
      ['Trail cap', 'Harbor & Pine', 'Accessories', 'draft', 0, '#6f7f5c', 9, 9],
      ['Cord trousers', 'Fieldhouse', 'Trousers', 'active', 12, '#7a5a3c', 75, 12],
      ['Rain shell', 'Northwind', 'Outerwear', 'active', 6, '#2f4f4f', 120, 14],
      ['Leather belt', 'Harbor & Pine', 'Accessories', 'archived', 0, '#4a3426', 210, 60],
      ['Cotton tee', 'Fieldhouse', 'Shirts', 'active', 88, '#f2efe8', 20, 2],
      ['Down vest', 'Northwind', 'Outerwear', 'draft', 4, '#b5651d', 15, 4],
    ].map(([title, vendor, category, status, inventory, color, created, updated], i) => ({
      id: String(i + 1),
      title,
      vendor,
      category,
      status,
      inventory,
      color,
      created: daysAgo(created),
      updated: daysAgo(updated),
    }));

    const COLUMNS = [
      { key: 'product', label: 'Product', locked: true },
      { key: 'status', label: 'Status' },
      { key: 'inventory', label: 'Inventory' },
      { key: 'category', label: 'Category', hidden: true },
      { key: 'vendor', label: 'Vendor' },
      { key: 'created', label: 'Created', hidden: true },
      { key: 'updated', label: 'Updated' },
    ];
    const STATUS = {
      active: ['Active', 'success'],
      draft: ['Draft', 'info'],
      archived: ['Archived', ''],
    };
    // Filters for the shared index filters code; values are what rows show.
    const FILTERS = {
      status: {
        label: 'Status',
        multiple: true,
        values: ['Active', 'Draft', 'Archived'],
        ops: ['is', 'is not'],
      },
      vendor: {
        label: 'Vendor',
        multiple: true,
        values: ['Northwind', 'Fieldhouse', 'Harbor & Pine'],
        ops: ['is', 'is not'],
      },
      category: {
        label: 'Category',
        multiple: true,
        values: ['Shirts', 'Knitwear', 'Outerwear', 'Trousers', 'Bags', 'Accessories'],
        ops: ['is', 'is not'],
      },
    };
    const ORDER_LABELS = {
      title: ['A–Z', 'Z–A'],
      inventory: ['Lowest', 'Highest'],
      created: ['Oldest first', 'Newest first'],
      updated: ['Oldest first', 'Newest first'],
    };

    const $ = (selector) => root.querySelector(selector);
    const table = $('s-table');
    const toolbar = $('[data-toolbar]');
    const bulkbar = $('[data-bulkbar]');
    const viewButton = $('[data-view-button]');
    const pageLabel = $('[data-page-label]');
    const pagePrevious = $('[data-page="previous"]');
    const pageNext = $('[data-page="next"]');
    const viewList = $('[data-view-list]');
    const search = $('m-search-field');
    const sortKey = $('[data-sort-key]');
    const sortDir = $('[data-sort-dir]');
    const columnList = $('[data-column-list]');
    const deleteModal = $('s-modal');

    const state = {
      view: 'all',
      query: '',
      tokens: [],
      sort: ['updated', 'desc'],
      page: 0,
      columns: COLUMNS.map((c) => ({ ...c })),
      selected: new Set(),
      deleting: [],
    };

    const esc = (text) =>
      String(text).replace(
        /[&<>"]/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
      );
    // Build markup in a template first: Polaris parents such as s-table read their
    // children when they connect, so the children must already be upgraded.
    const fragment = (html) => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return document.importNode(template.content, true);
    };
    const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
    const relative = (date) => {
      const days = Math.round((date - TODAY) / 864e5);
      return Math.abs(days) < 30
        ? ago.format(days, 'day')
        : ago.format(Math.round(days / 30), 'month');
    };
    const thumb = (color) =>
      `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#f1f1f1"/><path d="M13 11l4-2h6l4 2 5 5-3 4-3-2v13H14V18l-3 2-3-4z" fill="${color}"/></svg>`)}`;

    function rows() {
      const q = state.query.trim().toLowerCase();
      const [key, dir] = state.sort;
      return PRODUCTS.filter(
        (p) =>
          (state.view === 'all' || p.status === state.view) &&
          state.tokens.every(({ key, op, values }) => {
            const hit = values.includes(key === 'status' ? STATUS[p.status][0] : p[key]);
            return op === 'is not' ? !hit : hit;
          }) &&
          (!q || `${p.title} ${p.vendor}`.toLowerCase().includes(q)),
      ).sort((a, b) => {
        const order = key === 'title' ? a.title.localeCompare(b.title) : a[key] - b[key];
        return dir === 'asc' ? order : -order;
      });
    }

    const CELLS = {
      product: (p) =>
        `<s-grid gridTemplateColumns="auto auto max-content" justifyContent="start" gap="small-200" alignItems="center"><m-checkbox data-select="${p.id}" accessibilitylabel="Select ${esc(p.title)}"${state.selected.has(p.id) ? ' checked' : ''}></m-checkbox><s-thumbnail src="${thumb(p.color)}" alt="" size="small"></s-thumbnail><m-link href="#">${esc(p.title)}</m-link></s-grid>`,
      status: (p) =>
        `<m-badge${STATUS[p.status][1] ? ` tone="${STATUS[p.status][1]}"` : ''}>${STATUS[p.status][0]}</m-badge>`,
      inventory: (p) =>
        p.inventory ? `${p.inventory} in stock` : '<m-text tone="critical">Out of stock</m-text>',
      category: (p) => esc(p.category),
      vendor: (p) => esc(p.vendor),
      created: (p) => relative(p.created),
      updated: (p) => relative(p.updated),
    };

    function renderTable() {
      const all = rows();
      const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
      state.page = Math.min(state.page, pages - 1);
      const page = all.slice(state.page * PAGE_SIZE, (state.page + 1) * PAGE_SIZE);
      const shown = state.columns.filter((c) => !c.hidden);
      const onPage = page.filter((p) => state.selected.has(p.id)).length;

      const head = `<s-table-header-row>${shown
        .map((c) =>
          c.key === 'product'
            ? `<s-table-header listslot="primary"><s-grid gridTemplateColumns="auto max-content" justifyContent="start" gap="small-200" alignItems="center"><m-checkbox data-select-page accessibilitylabel="Select all on this page"${page.length && onPage === page.length ? ' checked' : ''}${onPage && onPage < page.length ? ' indeterminate' : ''}></m-checkbox>${c.label}</s-grid></s-table-header>`
            : `<s-table-header>${c.label}</s-table-header>`,
        )
        .join(
          '',
        )}<s-table-header listslot="secondary"><m-text accessibility-visibility="exclusive">Actions</m-text></s-table-header></s-table-header-row>`;

      const body = `<s-table-body>${page
        .map(
          (p) =>
            `<s-table-row>${shown.map((c) => `<s-table-cell>${CELLS[c.key](p)}</s-table-cell>`).join('')}<s-table-cell><s-stack direction="inline" justifyContent="end"><s-button-group gap="none" accessibilitylabel="Actions for ${esc(p.title)}"><s-button slot="secondary-actions">Edit</s-button><s-button slot="secondary-actions" icon="menu-horizontal" accessibilitylabel="More actions for ${esc(p.title)}" commandfor="it-menu-${p.id}"></s-button></s-button-group><s-menu id="it-menu-${p.id}" accessibilitylabel="Actions for ${esc(p.title)}"><s-button data-row-action="duplicate" data-id="${p.id}">Duplicate</s-button><s-button data-row-action="archive" data-id="${p.id}">Archive</s-button><s-button data-row-action="delete" data-id="${p.id}" tone="critical">Delete</s-button></s-menu></s-stack></s-table-cell></s-table-row>`,
        )
        .join('')}</s-table-body>`;

      for (const old of table.querySelectorAll(
        ':scope > s-table-header-row, :scope > s-table-body',
      ))
        old.remove();
      table.append(fragment(head + body));
      // Paging row: s-table's own paging has no place for the range, so the card has a row of its own.
      const first = all.length ? state.page * PAGE_SIZE + 1 : 0;
      pageLabel.textContent = `${first} - ${state.page * PAGE_SIZE + page.length} of ${all.length}`;
      pagePrevious.disabled = state.page === 0;
      pageNext.disabled = state.page >= pages - 1;
      // s-box ignores hidden; its display prop shows and hides it.
      $('[data-empty-note]').setAttribute('display', page.length ? 'none' : 'auto');
      renderBulk();
    }

    function renderBulk() {
      const count = state.selected.size;
      toolbar.setAttribute('display', count > 0 ? 'none' : 'auto');
      bulkbar.setAttribute('display', count === 0 ? 'none' : 'auto');
      $('[data-selected-count]').textContent = `${count} selected`;
      $('[data-select-all-count]').textContent = `Select all ${rows().length}`;
    }

    // The column list is an m-sortable-list: it handles dragging and the arrow keys, and keeps Product (locked)
    // first. Each row ends in a show/hide s-clickable, or the lock icon in an s-box with the same padding, so both
    // are 32px wide and the icons line up.
    function renderColumns() {
      columnList.replaceChildren(
        fragment(
          state.columns
            .map(
              (c, i) =>
                `<m-sortable-item value="${c.key}"${c.locked ? ' locked' : ''}><m-text${c.hidden ? ' color="subdued"' : ''}>${c.label}</m-text>${
                  c.locked
                    ? '<s-box slot="end" padding="small-300"><s-icon type="lock"></s-icon></s-box>'
                    : `<s-clickable slot="end" padding="small-300" borderRadius="base" accessibilityLabel="${c.hidden ? 'Show' : 'Hide'} ${c.label}" data-toggle-column="${i}"><s-icon type="${c.hidden ? 'hide' : 'view'}"></s-icon></s-clickable>`
                }</m-sortable-item>`,
            )
            .join(''),
        ),
      );
    }

    function renderSortLabels() {
      const [asc, desc] = ORDER_LABELS[state.sort[0]];
      const [a, d] = sortDir.querySelectorAll('m-choice');
      a.textContent = asc;
      d.textContent = desc;
    }

    // View button: the list keeps its selected attributes in step with the view.
    viewList.addEventListener('change', () => {
      state.view = viewList.values[0] || 'all';
      for (const choice of viewList.querySelectorAll('m-choice'))
        choice.toggleAttribute('selected', choice.getAttribute('value') === state.view);
      viewButton.textContent = viewList.querySelector(`[value="${state.view}"]`).textContent;
      viewList.closest('m-popover').open = false;
      state.page = 0;
      renderTable();
    });

    // Search and filters: the shared index filters code owns the chips and menus; typing searches titles
    // and vendors.
    search.indexFilters = { filters: FILTERS, tokens: [] };
    search.addEventListener('filterschange', (event) => {
      state.tokens = event.detail.tokens;
      state.page = 0;
      renderTable();
    });
    search.addEventListener('input', () => {
      state.query = search.value;
      state.page = 0;
      renderTable();
    });
    search.addEventListener('clear', () =>
      setTimeout(() => {
        state.query = search.value || '';
        renderTable();
      }),
    );

    // Sort and columns
    sortKey.addEventListener('change', () => {
      state.sort = [sortKey.values[0], state.sort[1]];
      renderSortLabels();
      renderTable();
    });
    sortDir.addEventListener('change', () => {
      state.sort = [state.sort[0], sortDir.values[0]];
      renderTable();
    });
    columnList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-toggle-column]');
      if (!button) return;
      const column = state.columns[button.dataset.toggleColumn];
      column.hidden = !column.hidden;
      renderColumns();
      renderTable();
    });
    // A move reorders state.columns to the list's new order; the list has already moved the row.
    columnList.addEventListener('change', () => {
      const order = columnList.values;
      state.columns.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
      renderTable();
    });

    // Selection and bulk actions
    // Capture phase: it sees each checkbox's change whether or not the event bubbles.
    table.addEventListener(
      'change',
      (event) => {
        const box = event.target.closest?.('m-checkbox');
        if (!box) return;
        if (box.hasAttribute('data-select-page')) {
          const page = rows().slice(state.page * PAGE_SIZE, (state.page + 1) * PAGE_SIZE);
          const all = page.every((p) => state.selected.has(p.id));
          for (const p of page) all ? state.selected.delete(p.id) : state.selected.add(p.id);
        } else {
          const id = box.dataset.select;
          box.checked ? state.selected.add(id) : state.selected.delete(id);
        }
        renderTable();
      },
      true,
    );
    const selectBy = (mode) => {
      const all = rows();
      const page = all.slice(state.page * PAGE_SIZE, (state.page + 1) * PAGE_SIZE);
      if (mode === 'none') state.selected.clear();
      for (const p of mode === 'all' ? all : mode === 'page' ? page : []) state.selected.add(p.id);
      renderTable();
    };
    const setStatus = (ids, status) => {
      for (const p of PRODUCTS) if (ids.includes(p.id)) p.status = status;
      state.selected.clear();
      renderTable();
    };
    const askDelete = (ids) => {
      state.deleting = ids;
      $('[data-delete-text]').textContent =
        ids.length === 1
          ? `${PRODUCTS.find((p) => p.id === ids[0]).title} will be deleted. This can't be undone.`
          : `${ids.length} products will be deleted. This can't be undone.`;
      deleteModal.setAttribute(
        'heading',
        ids.length === 1 ? 'Delete product?' : `Delete ${ids.length} products?`,
      );
      deleteModal.showOverlay();
    };
    root.addEventListener('click', (event) => {
      const target = event.target.closest('[data-select-mode], [data-bulk], [data-row-action]');
      if (!target) return;
      const ids = [...state.selected];
      if (target.dataset.selectMode) selectBy(target.dataset.selectMode);
      else if (target.dataset.bulk === 'delete') askDelete(ids);
      else if (target.dataset.bulk) setStatus(ids, target.dataset.bulk);
      else if (target.dataset.rowAction === 'delete') askDelete([target.dataset.id]);
      else if (target.dataset.rowAction === 'archive') setStatus([target.dataset.id], 'archived');
      else if (target.dataset.rowAction === 'duplicate') {
        const source = PRODUCTS.find((p) => p.id === target.dataset.id);
        PRODUCTS.push({
          ...source,
          id: String(Date.now()),
          title: `Copy of ${source.title}`,
          status: 'draft',
          created: TODAY,
          updated: TODAY,
        });
        renderTable();
      }
    });
    // The confirm button hides the modal before its own click handlers run, so listen in the capture phase.
    deleteModal.addEventListener(
      'click',
      (event) => {
        if (!event.target.closest('[data-delete-confirm]')) return;
        for (const id of state.deleting) {
          const i = PRODUCTS.findIndex((p) => p.id === id);
          if (i >= 0) PRODUCTS.splice(i, 1);
          state.selected.delete(id);
        }
        state.deleting = [];
        renderTable();
      },
      true,
    );

    // Paging
    $('[data-pagination]').addEventListener('click', (event) => {
      const button = event.target.closest('[data-page]');
      if (!button || button.disabled) return;
      state.page += button.dataset.page === 'next' ? 1 : -1;
      renderTable();
    });

    sortKey.values = [state.sort[0]];
    sortDir.values = [state.sort[1]];
    renderSortLabels();
    renderColumns();
    renderTable();
  }
  // #endregion

  // #region rich-text-editor
  /**
   * Rich text editor: m-field draws the box, m-toolbar the buttons (one row, a More menu for what doesn't fit),
   * Tiptap (ProseMirror) the editing. The surface already holds the HTML, so the field looks the same before
   * the editor loads.
   */
  function richTextEditor(root) {
    const TIPTAP = 'https://esm.sh/@tiptap/';
    const VERSION = '@2.11.5';
    const field = root.querySelector('m-field');
    const toolbar = field.querySelector('m-toolbar');
    const surface = root.querySelector('[data-rte-surface]');
    const source = root.querySelector('[data-rte-source]');
    const buttons = [...root.querySelectorAll('m-toolbar-button[data-rte]')];
    const menuButtons = [...root.querySelectorAll('m-toolbar-button[data-rte-menu]')];
    const formatButton = root.querySelector('[data-rte-menu="format"]');
    const alignButton = root.querySelector('[data-rte-menu="align"]');
    const htmlButton = root.querySelector('[data-rte-html]');
    const linkButton = root.querySelector('[data-rte="link"]');
    const linkPopover = root.querySelector('[data-rte-link]');
    const hrefField = root.querySelector('[data-rte-href]');
    const popovers = Object.fromEntries(
      [...root.querySelectorAll('[data-rte-pop]')].map((p) => [p.dataset.rtePop, p]),
    );
    const formatList = popovers.format.querySelector('m-choice-list');
    const alignButtons = [...popovers.align.querySelectorAll('[data-rte-align]')];

    const COMMANDS = {
      bold: (c) => c.toggleBold(),
      italic: (c) => c.toggleItalic(),
      underline: (c) => c.toggleUnderline(),
      bullet: (c) => c.toggleBulletList(),
      ordered: (c) => c.toggleOrderedList(),
      clear: (c) => c.unsetAllMarks().clearNodes(),
    };
    const ACTIVE = {
      bold: ['bold'],
      italic: ['italic'],
      underline: ['underline'],
      link: ['link'],
      bullet: ['bulletList'],
      ordered: ['orderedList'],
    };
    // Text formats: the command that sets each (from a plain paragraph) and its name on the button.
    const FORMATS = {
      paragraph: { name: 'Paragraph', set: (c) => c, active: (e) => e.isActive('paragraph') },
      h2: {
        name: 'Heading 2',
        set: (c) => c.setHeading({ level: 2 }),
        active: (e) => e.isActive('heading', { level: 2 }),
      },
      h3: {
        name: 'Heading 3',
        set: (c) => c.setHeading({ level: 3 }),
        active: (e) => e.isActive('heading', { level: 3 }),
      },
      h4: {
        name: 'Heading 4',
        set: (c) => c.setHeading({ level: 4 }),
        active: (e) => e.isActive('heading', { level: 4 }),
      },
      quote: {
        name: 'Quote',
        set: (c) => c.toggleBlockquote(),
        active: (e) => e.isActive('blockquote'),
      },
      code: {
        name: 'Code block',
        set: (c) => c.setCodeBlock(),
        active: (e) => e.isActive('codeBlock'),
      },
    };
    const ALIGN_ICONS = {
      left: 'text-align-left',
      center: 'text-align-center',
      right: 'text-align-right',
    };

    // A menu opened from a button that the toolbar moved into its More menu opens from the More button.
    const anchorFor = (button) =>
      button.closest('[data-m-overflow]')
        ? (toolbar.shadowRoot?.querySelector('[part="more"]') ?? button)
        : button;
    const openPopover = (popover, button) => {
      popover.anchorElement = anchorFor(button);
      popover.open = true;
    };

    // A narrow field shows the text format as an icon, so the text style group keeps its place on the row.
    new ResizeObserver(() => {
      const compact = field.clientWidth < 420;
      formatButton.classList.toggle('is-compact', compact);
      if (compact) formatButton.setAttribute('icon', 'text-title');
      else formatButton.removeAttribute('icon');
    }).observe(field);

    const load = (name) =>
      import(TIPTAP + name + VERSION).then((module) => module.default ?? module);
    Promise.all([
      import(TIPTAP + 'core' + VERSION),
      load('starter-kit'),
      load('extension-underline'),
      load('extension-link'),
      load('extension-placeholder'),
      load('extension-text-style'),
      load('extension-color'),
      load('extension-text-align'),
    ])
      .then(
        ([{ Editor }, StarterKit, Underline, Link, Placeholder, TextStyle, Color, TextAlign]) => {
          const content = surface.innerHTML;
          surface.textContent = '';
          surface.classList.remove('rte-content');
          const editor = new Editor({
            element: surface,
            content,
            extensions: [
              StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
              Underline,
              Link.configure({ openOnClick: false, autolink: true }),
              Placeholder.configure({ placeholder: 'Describe the product' }),
              TextStyle,
              Color,
              TextAlign.configure({ types: ['heading', 'paragraph'] }),
            ],
            editorProps: {
              attributes: {
                class: 'rte-content',
                role: 'textbox',
                'aria-multiline': 'true',
                'aria-label': field.getAttribute('label'),
              },
            },
          });

          const currentFormat = () =>
            Object.keys(FORMATS).find(
              (key) => key !== 'paragraph' && FORMATS[key].active(editor),
            ) ?? 'paragraph';
          const currentAlign = () =>
            ['center', 'right'].find((a) => editor.isActive({ textAlign: a })) ?? 'left';
          const sync = () => {
            for (const button of buttons) {
              const key = button.dataset.rte;
              if (ACTIVE[key]) button.pressed = editor.isActive(...ACTIVE[key]);
            }
            const format = currentFormat();
            formatButton.textContent = FORMATS[format].name;
            formatButton.setAttribute(
              'accessibility-label',
              'Text format: ' + FORMATS[format].name,
            );
            for (const choice of formatList.querySelectorAll('m-choice'))
              choice.toggleAttribute('selected', choice.getAttribute('value') === format);
            const align = currentAlign();
            alignButton.setAttribute('icon', ALIGN_ICONS[align]);
            for (const b of alignButtons) b.pressed = b.dataset.rteAlign === align;
            const color = editor.getAttributes('textStyle').color ?? '#303030';
            for (const swatch of root.querySelectorAll('[data-rte-color]'))
              swatch.setAttribute(
                'aria-pressed',
                String(swatch.dataset.rteColor.toLowerCase() === color.toLowerCase()),
              );
          };
          const words = () => {
            const text = editor.getText().trim();
            const count = text ? text.split(/\s+/).length : 0;
            field.setAttribute('details', count === 1 ? '1 word' : count + ' words');
            field.value = editor.getHTML();
          };
          editor.on('transaction', sync);
          editor.on('update', words);
          sync();
          words();

          for (const button of buttons) {
            button.addEventListener('click', () => {
              const key = button.dataset.rte;
              if (key === 'link') {
                hrefField.value = editor.getAttributes('link').href ?? '';
                openPopover(linkPopover, linkButton);
                requestAnimationFrame(() => hrefField.focus());
                sync(); // a toggle button flips itself on click; the selection decides
                return;
              }
              COMMANDS[key](editor.chain().focus()).run();
              sync();
            });
          }
          for (const button of menuButtons)
            button.addEventListener('click', () =>
              openPopover(popovers[button.dataset.rteMenu], button),
            );

          formatList.addEventListener('change', () => {
            const key = formatList.values?.[0];
            if (!FORMATS[key]) return;
            FORMATS[key].set(editor.chain().focus().clearNodes()).run();
            popovers.format.open = false;
          });
          for (const swatch of root.querySelectorAll('[data-rte-color]')) {
            swatch.addEventListener('click', () => {
              const color = swatch.dataset.rteColor;
              const chain = editor.chain().focus();
              (color === '#303030' ? chain.unsetColor() : chain.setColor(color)).run();
              popovers.color.open = false;
            });
          }
          for (const button of alignButtons) {
            button.addEventListener('click', () => {
              editor.chain().focus().setTextAlign(button.dataset.rteAlign).run();
              popovers.align.open = false;
            });
          }

          const setLink = (href) => {
            const chain = editor.chain().focus().extendMarkRange('link');
            (href ? chain.setLink({ href }) : chain.unsetLink()).run();
            linkPopover.open = false;
          };
          root
            .querySelector('[data-rte-apply]')
            .addEventListener('click', () => setLink(hrefField.value.trim()));
          root.querySelector('[data-rte-unlink]').addEventListener('click', () => setLink(''));
          hrefField.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            setLink(hrefField.value.trim());
          });

          // Show HTML: the editor's HTML in a textarea, one block per line; switching back loads the edits.
          htmlButton.addEventListener('click', () => {
            const on = htmlButton.pressed;
            if (on) {
              source.value = editor
                .getHTML()
                .replace(/(<\/(?:p|h\d|ul|ol|li|blockquote|pre)>)/g, '$1\n')
                .trim();
              source.style.blockSize = Math.max(surface.offsetHeight, 160) + 'px';
            } else {
              editor.commands.setContent(source.value, true);
            }
            surface.hidden = on;
            source.hidden = !on;
            for (const b of [...buttons, ...menuButtons]) b.disabled = on;
            (on ? source : editor.view.dom).focus();
          });
          source.addEventListener('input', () => {
            field.value = source.value;
          });
        },
      )
      .catch((error) => {
        // Offline or blocked: the text stays editable as plain contenteditable.
        surface.contentEditable = 'true';
        for (const button of [...buttons, ...menuButtons, htmlButton]) button.disabled = true;
        console.error('Rich text editor: Tiptap did not load', error);
      });
  }
  // #endregion

  // #region code-editor
  /**
   * Code editor: m-field draws the box, the focus ring and the error; CodeMirror 6 edits, in a light or a dark
   * theme made from Polaris colors. Each language keeps its own document and history; Prettier formats (loaded
   * on first use); a canvas minimap on the right scrolls the code; full screen pins the field over the page.
   */
  function codeEditor(root) {
    const ESM = 'https://esm.sh/';
    const PRETTIER = ESM + 'prettier@3.3.3/';
    const THEME_KEY = 'molaris-docs:code-theme';
    const field = root.querySelector('m-field');
    const toolbar = field.querySelector('m-toolbar');
    const surface = root.querySelector('[data-code-surface]');
    const langButton = root.querySelector('[data-code-menu="lang"]');
    const keysButton = root.querySelector('[data-code-menu="keys"]');
    const button = (name) => root.querySelector('[data-code="' + name + '"]');
    const popovers = Object.fromEntries(
      [...root.querySelectorAll('[data-code-pop]')].map((p) => [p.dataset.codePop, p]),
    );
    const langList = popovers.lang.querySelector('m-choice-list');
    const NAMES = { css: 'CSS', javascript: 'JavaScript', json: 'JSON', html: 'HTML' };

    const SAMPLES = {
      css: surface.textContent,
      javascript:
        "document.addEventListener('cart:updated', (event) => {\n  const count = event.detail.itemCount;\n  document.querySelector('.cart-count').textContent = count;\n});\n",
      json: '{\n  "badge": "New",\n  "colors": ["#303030", "#8051FF"],\n  "showReviews": true\n}\n',
      html: '<section class="promo">\n  <h2>Free shipping over $50</h2>\n  <a href="/collections/all">Shop now</a>\n</section>\n',
    };

    // A menu opened from a button inside the toolbar's More menu opens from the More button.
    const anchorFor = (b) =>
      b.closest('[data-m-overflow]')
        ? (toolbar.shadowRoot?.querySelector('[part="more"]') ?? b)
        : b;
    const openPopover = (popover, b) => {
      popover.anchorElement = anchorFor(b);
      popover.open = true;
    };
    keysButton.addEventListener('click', () => openPopover(popovers.keys, keysButton));
    langButton.addEventListener('click', () => openPopover(popovers.lang, langButton));

    Promise.all([
      import(ESM + 'codemirror@6.0.1'),
      import(ESM + '@codemirror/state@6'),
      import(ESM + '@codemirror/view@6'),
      import(ESM + '@codemirror/commands@6'),
      import(ESM + '@codemirror/search@6'),
      import(ESM + '@codemirror/language@6'),
      import(ESM + '@lezer/highlight@1'),
      import(ESM + '@codemirror/lang-css@6'),
      import(ESM + '@codemirror/lang-javascript@6'),
      import(ESM + '@codemirror/lang-json@6'),
      import(ESM + '@codemirror/lang-html@6'),
    ])
      .then(
        ([
          cm,
          { EditorState, Compartment },
          { keymap },
          commands,
          search,
          language,
          { tags: t },
          { css },
          { javascript },
          { json },
          { html },
        ]) => {
          const { EditorView, basicSetup } = cm;
          const { HighlightStyle, syntaxHighlighting } = language;
          const LANGUAGES = { css: css(), javascript: javascript(), json: json(), html: html() };
          const wrapSlot = new Compartment();
          const themeSlot = new Compartment();
          const sizeSlot = new Compartment();
          let lang = 'css';
          let wrapped = false;
          let dark = false;
          let full = false;
          try {
            dark = localStorage.getItem(THEME_KEY) === 'dark';
          } catch {}

          // Polaris colors: text #303030, secondary #616161 / #8a8a8a, magic purple, success green, info blue.
          const chrome = (isDark) =>
            EditorView.theme(
              {
                '&': {
                  fontSize: '13px',
                  color: isDark ? '#e3e3e3' : '#303030',
                  backgroundColor: isDark ? '#1a1a1a' : 'transparent',
                  blockSize: '100%',
                },
                '&.cm-focused': { outline: 'none' },
                '.cm-scroller': {
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  lineHeight: '1.6',
                },
                '.cm-content': { padding: '8px 0', caretColor: isDark ? '#ffffff' : '#303030' },
                '.cm-cursor, .cm-dropCursor': {
                  borderInlineStartColor: isDark ? '#ffffff' : '#303030',
                },
                '.cm-gutters': {
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: isDark ? '#6b6b6b' : '#8a8a8a',
                  paddingInlineStart: '4px',
                },
                '.cm-activeLine': {
                  backgroundColor: isDark ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.03)',
                },
                '.cm-activeLineGutter': {
                  backgroundColor: 'transparent',
                  color: isDark ? '#e3e3e3' : '#303030',
                },
                '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
                  {
                    backgroundColor: isDark ? 'rgba(66,139,255,.35)' : 'rgba(0,91,211,.18)',
                  },
                '.cm-selectionMatch': {
                  backgroundColor: isDark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.07)',
                },
                '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': {
                  backgroundColor: isDark ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)',
                  outline: 'none',
                },
                '.cm-searchMatch': {
                  backgroundColor: 'rgba(255,184,0,.3)',
                  outline: '1px solid rgba(255,184,0,.7)',
                },
                '.cm-searchMatch.cm-searchMatch-selected': {
                  backgroundColor: 'rgba(255,184,0,.6)',
                },
                '.cm-foldPlaceholder': {
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#8a8a8a',
                },
                '.cm-tooltip': {
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: isDark ? '#303030' : '#ffffff',
                  boxShadow: '0 4px 12px rgba(0,0,0,.18)',
                },
                '.cm-tooltip-autocomplete ul li[aria-selected]': {
                  backgroundColor: isDark ? '#4a4a4a' : '#f1f1f1',
                  color: 'inherit',
                },
                // Find and replace, in the field's style.
                '.cm-panels': { backgroundColor: isDark ? '#242424' : '#f7f7f7', color: 'inherit' },
                '.cm-panels.cm-panels-top': {
                  borderBottom: '1px solid ' + (isDark ? '#383838' : '#ebebeb'),
                },
                '.cm-panels.cm-panels-bottom': {
                  borderTop: '1px solid ' + (isDark ? '#383838' : '#ebebeb'),
                },
                '.cm-panel.cm-search': {
                  padding: '8px 36px 8px 12px',
                  fontFamily: 'Inter, -apple-system, sans-serif',
                  fontSize: '13px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '6px',
                },
                '.cm-panel.cm-search br': { flexBasis: '100%', blockSize: 0, content: '""' },
                '.cm-panel.cm-search label': {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px',
                },
                '.cm-textfield': {
                  margin: 0,
                  padding: '4px 8px',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  backgroundColor: isDark ? '#1a1a1a' : '#fdfdfd',
                  color: 'inherit',
                  boxShadow: 'inset 0 0 0 1px ' + (isDark ? '#4a4a4a' : '#8a8a8a'),
                },
                '.cm-textfield:focus': { outline: '2px solid #005bd3', outlineOffset: '1px' },
                '.cm-button': {
                  margin: 0,
                  padding: '4px 10px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundImage: 'none',
                  fontSize: '12px',
                  fontWeight: '550',
                  backgroundColor: isDark ? '#383838' : '#ffffff',
                  color: 'inherit',
                  boxShadow: isDark
                    ? 'none'
                    : 'inset 0 -1px 0 #b5b5b5, inset 0 0 0 1px rgba(0,0,0,.1)',
                },
                '.cm-button:active': {
                  backgroundImage: 'none',
                  backgroundColor: isDark ? '#4a4a4a' : '#f1f1f1',
                },
                '.cm-panel.cm-search [name=close]': {
                  insetInlineEnd: '10px',
                  insetBlockStart: '8px',
                  fontSize: '18px',
                  color: '#8a8a8a',
                  cursor: 'pointer',
                },
              },
              { dark: isDark },
            );
          const palette = (isDark) =>
            HighlightStyle.define([
              {
                tag: [t.keyword, t.modifier, t.operatorKeyword, t.controlKeyword],
                color: isDark ? '#c5a8ff' : '#8051ff',
              },
              {
                tag: [t.string, t.special(t.string), t.regexp],
                color: isDark ? '#7ad7a5' : '#29845a',
              },
              {
                tag: [t.number, t.bool, t.null, t.atom, t.unit],
                color: isDark ? '#ffc96b' : '#a35200',
              },
              {
                tag: [t.comment, t.lineComment, t.blockComment],
                color: isDark ? '#7a7a7a' : '#8a8a8a',
                fontStyle: 'italic',
              },
              { tag: [t.propertyName, t.attributeName], color: isDark ? '#82b5ff' : '#005bd3' },
              { tag: [t.tagName, t.className, t.typeName], color: isDark ? '#ff8ccf' : '#c4007f' },
              {
                tag: [t.function(t.variableName), t.function(t.propertyName), t.labelName],
                color: isDark ? '#6fdcf0' : '#0b7285',
              },
              {
                tag: [t.definition(t.variableName), t.variableName],
                color: isDark ? '#e3e3e3' : '#303030',
              },
              {
                tag: [t.punctuation, t.separator, t.bracket, t.operator],
                color: isDark ? '#a3a3a3' : '#616161',
              },
              { tag: t.invalid, color: '#e51c00' },
            ]);
          const themeFor = (isDark) => [chrome(isDark), syntaxHighlighting(palette(isDark))];
          // Full screen lets the editor fill the field; otherwise it grows to 22rem, then scrolls.
          const sizeFor = (isFull) =>
            EditorView.theme({
              '&': { maxBlockSize: isFull ? 'none' : '22rem' },
              '.cm-scroller': { minBlockSize: '12rem' },
            });

          // Shortcuts first, so they win over the defaults with the same keys.
          const keys = keymap.of([
            { key: 'Shift-Alt-f', run: () => (format(), true) },
            { key: 'Alt-z', run: () => (toggleWrap(!wrapped), true) },
            { key: 'Mod-Shift-Enter', run: () => (toggleFull(!full), true) },
            commands.indentWithTab,
          ]);
          const update = EditorView.updateListener.of((u) => {
            if (u.docChanged) check();
            if (u.docChanged || u.selectionSet) status();
            if (u.docChanged || u.viewportChanged || u.geometryChanged) drawMinimap();
          });
          const stateFor = (l, doc) =>
            EditorState.create({
              doc,
              extensions: [
                keys,
                basicSetup,
                LANGUAGES[l],
                wrapSlot.of(wrapped ? EditorView.lineWrapping : []),
                themeSlot.of(themeFor(dark)),
                sizeSlot.of(sizeFor(full)),
                update,
                EditorView.contentAttributes.of({ 'aria-label': field.getAttribute('label') }),
              ],
            });
          const states = {};

          // CodeMirror renders in a shadow root and keeps its styles there; the minimap canvas sits beside it.
          surface.textContent = '';
          const host = document.createElement('div');
          host.className = 'code-host';
          const minimap = document.createElement('canvas');
          minimap.className = 'code-minimap';
          minimap.setAttribute('aria-hidden', 'true');
          surface.append(host, minimap);
          const shadow = host.attachShadow({ mode: 'open' });
          const view = new EditorView({
            state: stateFor('css', SAMPLES.css),
            parent: shadow,
            root: shadow,
          });

          // ---- minimap: every line as a bar (indent and length), and the part on screen as a band.
          const LINE = 2;
          let frame = 0;
          function drawMinimap() {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
              const width = minimap.clientWidth;
              const height = surface.clientHeight;
              if (!width || !height) return;
              const ratio = devicePixelRatio || 1;
              minimap.width = width * ratio;
              minimap.height = height * ratio;
              const ctx = minimap.getContext('2d');
              ctx.scale(ratio, ratio);
              const doc = view.state.doc;
              const step = Math.min(LINE + 1, height / doc.lines);
              ctx.fillStyle = dark ? 'rgba(227,227,227,.35)' : 'rgba(48,48,48,.28)';
              for (let i = 1; i <= doc.lines; i++) {
                const text = doc.line(i).text;
                const indent = text.length - text.trimStart().length;
                const length = text.trimEnd().length - indent;
                if (length > 0)
                  ctx.fillRect(
                    6 + Math.min(indent, 40),
                    (i - 1) * step,
                    Math.min(length, width - 12 - indent),
                    Math.max(1, step - 1),
                  );
              }
              const scroller = view.scrollDOM;
              const total = Math.min(height, doc.lines * step);
              const top = (scroller.scrollTop / scroller.scrollHeight) * total;
              const band = Math.max(8, (scroller.clientHeight / scroller.scrollHeight) * total);
              ctx.fillStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)';
              ctx.fillRect(0, top, width, Math.min(band, height - top));
            });
          }
          view.scrollDOM.addEventListener('scroll', drawMinimap, { passive: true });
          new ResizeObserver(drawMinimap).observe(surface);
          const scrollTo = (event) => {
            const rect = minimap.getBoundingClientRect();
            const scroller = view.scrollDOM;
            const total = Math.min(
              rect.height,
              view.state.doc.lines * Math.min(LINE + 1, rect.height / view.state.doc.lines),
            );
            const at = Math.min(1, Math.max(0, (event.clientY - rect.top) / total));
            scroller.scrollTop = at * scroller.scrollHeight - scroller.clientHeight / 2;
          };
          minimap.addEventListener('pointerdown', (event) => {
            minimap.setPointerCapture(event.pointerId);
            scrollTo(event);
          });
          minimap.addEventListener('pointermove', (event) => {
            if (minimap.hasPointerCapture(event.pointerId)) scrollTo(event);
          });

          function status() {
            const state = view.state;
            const head = state.selection.main.head;
            const line = state.doc.lineAt(head);
            const lines = state.doc.lines;
            field.setAttribute(
              'details',
              'Ln ' +
                line.number +
                ', Col ' +
                (head - line.from + 1) +
                ' · ' +
                lines +
                (lines === 1 ? ' line' : ' lines') +
                ' · ' +
                NAMES[lang],
            );
            field.value = state.doc.toString();
          }
          function check() {
            if (lang !== 'json') return field.removeAttribute('error');
            const text = view.state.doc.toString();
            try {
              JSON.parse(text);
              field.removeAttribute('error');
            } catch (error) {
              // Browsers word it differently: "at position 12" or "(line 2 column 5)".
              const at = /position (\d+)/.exec(error.message);
              const named = /line (\d+)/.exec(error.message);
              const line = at
                ? view.state.doc.lineAt(Math.min(Number(at[1]), text.length)).number
                : named
                  ? Number(named[1])
                  : null;
              field.setAttribute('error', line ? 'Invalid JSON on line ' + line : 'Invalid JSON');
            }
          }

          function setLanguage(next) {
            if (next === lang) return;
            states[lang] = view.state;
            lang = next;
            view.setState(states[next] ?? stateFor(next, SAMPLES[next]));
            // A kept state has the theme, wrap and size it was left with; match the current ones.
            view.dispatch({
              effects: [
                wrapSlot.reconfigure(wrapped ? EditorView.lineWrapping : []),
                themeSlot.reconfigure(themeFor(dark)),
                sizeSlot.reconfigure(sizeFor(full)),
              ],
            });
            langButton.textContent = NAMES[next];
            for (const c of langList.querySelectorAll('m-choice'))
              c.toggleAttribute('selected', c.getAttribute('value') === next);
            check();
            status();
            drawMinimap();
          }
          langList.addEventListener('change', () => {
            const next = langList.values?.[0];
            if (!NAMES[next]) return;
            popovers.lang.open = false;
            setLanguage(next);
            view.focus();
          });

          let prettier;
          async function format() {
            const code = view.state.doc.toString();
            let out = code;
            try {
              if (lang === 'json') out = JSON.stringify(JSON.parse(code), null, 2) + '\n';
              else {
                prettier ??= Promise.all([
                  import(PRETTIER + 'standalone'),
                  import(PRETTIER + 'plugins/postcss'),
                  import(PRETTIER + 'plugins/babel'),
                  import(PRETTIER + 'plugins/estree'),
                  import(PRETTIER + 'plugins/html'),
                ]);
                const [p, postcss, babel, estree, htmlPlugin] = await prettier;
                const parser = { css: 'css', javascript: 'babel', html: 'html' }[lang];
                const plugins = [postcss, babel, estree, htmlPlugin].map((m) => m.default ?? m);
                out = await (p.default ?? p).format(code, { parser, plugins, singleQuote: true });
              }
            } catch (error) {
              field.setAttribute(
                'error',
                'Could not format: ' + String(error.message || error).split('\n')[0],
              );
              return;
            }
            if (out !== code)
              view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: out } });
            check();
            view.focus();
          }

          function toggleWrap(on) {
            wrapped = on;
            button('wrap').pressed = on;
            view.dispatch({ effects: wrapSlot.reconfigure(on ? EditorView.lineWrapping : []) });
          }
          function toggleTheme(on) {
            dark = on;
            const b = button('theme');
            b.pressed = on;
            b.setAttribute('icon', on ? 'sun' : 'moon');
            b.setAttribute('accessibility-label', on ? 'Light theme' : 'Dark theme');
            surface.dataset.theme = on ? 'dark' : 'light';
            try {
              localStorage.setItem(THEME_KEY, on ? 'dark' : 'light');
            } catch {}
            view.dispatch({ effects: themeSlot.reconfigure(themeFor(on)) });
            drawMinimap();
          }
          function toggleFull(on) {
            full = on;
            const b = button('full');
            b.pressed = on;
            b.setAttribute('icon', on ? 'minimize' : 'maximize');
            b.setAttribute(
              'accessibility-label',
              on ? 'Exit full screen (Esc)' : 'Full screen (Ctrl/⌘+Shift+Enter)',
            );
            root.toggleAttribute('data-full', on);
            document.documentElement.classList.toggle('code-full-open', on);
            view.dispatch({ effects: sizeSlot.reconfigure(sizeFor(on)) });
            view.focus();
            drawMinimap();
          }
          // Esc leaves full screen once CodeMirror has nothing of its own to close (search, autocomplete).
          root.addEventListener('keydown', (event) => {
            if (
              event.key === 'Escape' &&
              full &&
              !event.defaultPrevented &&
              !search.searchPanelOpen(view.state)
            )
              toggleFull(false);
          });

          button('format').addEventListener('click', format);
          button('search').addEventListener('click', () => {
            view.focus();
            search.openSearchPanel(view);
          });
          button('wrap').addEventListener('click', () => toggleWrap(button('wrap').pressed));
          button('theme').addEventListener('click', () => toggleTheme(button('theme').pressed));
          button('full').addEventListener('click', () => toggleFull(button('full').pressed));
          button('copy').addEventListener('click', () => {
            navigator.clipboard?.writeText(view.state.doc.toString());
            const b = button('copy');
            b.setAttribute('icon', 'check');
            setTimeout(() => b.setAttribute('icon', 'duplicate'), 1500);
          });
          if (dark) toggleTheme(true);
          status();
          drawMinimap();
        },
      )
      .catch((error) => {
        console.error('Code editor: CodeMirror did not load', error);
      });
  }
  // #endregion

  const PATTERNS = {
    'rich-text-editor': richTextEditor,
    'code-editor': codeEditor,
    autocomplete,
    'date-range-picker': dateRangePicker,
    'index-table': indexTable,
    'ai-suggestion-form': aiSuggestionForm,
    'setup-guide': setupGuide,
    accordion,
  };
  for (const root of document.querySelectorAll('[data-pattern]')) {
    try {
      PATTERNS[root.dataset.pattern]?.(root);
    } catch (error) {
      console.error(`Pattern "${root.dataset.pattern}" failed to start`, error);
    }
  }

  // Docs only: Start over above a demo sends "demoreset" to its pattern root.
  for (const button of document.querySelectorAll('[data-demo-reset]')) {
    button.addEventListener('click', () => {
      document
        .querySelector(`[data-pattern="${button.dataset.demoReset}"]`)
        ?.dispatchEvent(new Event('demoreset'));
    });
  }

  // Docs only: the Desktop / Mobile preview switch above a demo. Mobile narrows the stage, turns an s-table
  // into its list layout and puts data-compact on the pattern root.
  for (const group of document.querySelectorAll('[data-preview-device]')) {
    const stage = document.getElementById(group.dataset.previewDevice);
    for (const button of group.querySelectorAll('s-button[data-device]')) {
      button.addEventListener('click', () => {
        const mobile = button.dataset.device === 'mobile';
        stage.classList.toggle('is-mobile', mobile);
        for (const b of group.querySelectorAll('s-button[data-device]'))
          b.setAttribute('variant', b === button ? 'secondary' : 'tertiary');
        for (const root of stage.querySelectorAll('[data-pattern]'))
          root.toggleAttribute('data-compact', mobile);
        for (const table of stage.querySelectorAll('s-table'))
          table.setAttribute('variant', mobile ? 'list' : 'auto');
      });
    }
  }
})();

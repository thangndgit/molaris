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
      timeFields[0].setAttribute('display-value', showTime(draft.from));
      timeFields[1].value = draft.to;
      timeFields[1].setAttribute('display-value', showTime(draft.to));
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

    // Time fields: m-select-trigger pickers (no caret, nothing to type). Each opens its list of half hours,
    // scrolled to the current time; with popup="listbox" the trigger marks its value, commits a pick and closes.
    const timeFields = [...root.querySelectorAll('[data-drp-time]')];
    const timeMenus = [...root.querySelectorAll('[data-drp-time-menu]')];
    timeFields.forEach((field, index) => {
      const menu = timeMenus[index];
      const list = menu.querySelector('m-choice-list');
      const key = index === 0 ? 'from' : 'to';
      for (let minutes = 0; minutes < 24 * 60; minutes += 30) {
        const value = pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60);
        const option = document.createElement('m-choice');
        option.setAttribute('value', value);
        option.textContent = showTime(value);
        list.append(option);
      }
      menu.addEventListener('show', () =>
        requestAnimationFrame(() =>
          list.shadowRoot
            ?.querySelector('[aria-selected="true"]')
            ?.scrollIntoView({ block: 'center' }),
        ),
      );
      field.addEventListener('change', () => {
        draft = { ...draft, [key]: field.value };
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
      if (event.target !== popover) return; // a time list opening inside the panel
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

  const PATTERNS = {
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

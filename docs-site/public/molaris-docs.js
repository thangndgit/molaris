// Molaris docs site: header menu, copy buttons, tabs, the Polaris / Molaris compare, ⌘K search, table of
// contents and the wiring live demos need. No dependencies; the page loads polaris-2.js and Molaris itself.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---- code highlighting --------------------------------------------------------------------------------
  // Templates carry plain code with its language in data-lang; it's colored here, before anything else, so a
  // page is highlighted by the time it shows (prerendered pages run this too). Tokens are <i> elements with
  // one-letter classes: t tag, a attribute, s string, c comment, k keyword. The CSS blurs code until data-hl
  // is set, and shows it plainly after a moment if this never runs.
  const escapeCode = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function highlightMarkup(src) {
    let out = '';
    let last = 0;
    for (const m of src.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
      out += escapeCode(src.slice(last, m.index));
      const attrs = m[3].replace(
        /([^\s=]+)(?:(=)("[^"]*"|\{[^}]*\}))?/g,
        (all, name, eq, val) =>
          `<i class="a">${escapeCode(name)}</i>${eq ? '=' : ''}${val ? `<i class="s">${escapeCode(val)}</i>` : ''}`,
      );
      out += `&lt;${m[1]}<i class="t">${m[2]}</i>${attrs}${m[4]}&gt;`;
      last = m.index + m[0].length;
    }
    return out + escapeCode(src.slice(last));
  }
  function highlightScript(src) {
    const re =
      /(\/\/[^\n]*|#[^\n!]*$)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`[^`]*`)|\b(import|from|const|let|await|export|new|return|function|npm|install)\b/gm;
    let out = '';
    let last = 0;
    for (const m of src.matchAll(re)) {
      out += escapeCode(src.slice(last, m.index));
      out += `<i class="${m[1] ? 'c' : m[2] ? 's' : 'k'}">${escapeCode(m[0])}</i>`;
      last = m.index + m[0].length;
    }
    return out + escapeCode(src.slice(last));
  }
  for (const block of $$('code[data-lang]:not([data-hl])')) {
    const lang = block.dataset.lang;
    if (lang !== 'text') {
      const src = block.textContent;
      block.innerHTML =
        lang === 'html' || lang === 'jsx' ? highlightMarkup(src) : highlightScript(src);
    }
    block.dataset.hl = '';
  }

  // ---- component gallery: group filters --------------------------------------------------------------------
  // Wired first and delegated from the document, so nothing set up later (marquee, stacked sections, demos)
  // can keep these buttons from working.
  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-gallery-filter] button[data-group]');
    if (!button) return;
    const galleryFilter = button.closest('[data-gallery-filter]');
    for (const other of $$('button', galleryFilter))
      other.setAttribute('aria-pressed', String(other === button));
    const group = button.dataset.group;
    const moving = $('.gallery.marquee');
    if (moving) {
      // In the marquee, cards of other groups dim (copies too).
      for (const card of $$('.g-card', moving))
        card.classList.toggle('is-dim', group !== 'all' && card.dataset.group !== group);
      return;
    }
    for (const card of $$('.g-card')) card.hidden = group !== 'all' && card.dataset.group !== group;
  });

  // ---- long attribute tables: fold / unfold --------------------------------------------------------------
  $$('.attrs-toggle').forEach((button) => {
    const wrap = button.closest('.attrs');
    button.addEventListener('click', () => {
      const open = wrap.dataset.collapsed === 'true';
      wrap.dataset.collapsed = String(!open);
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? button.dataset.fewer : button.dataset.all;
      // Folding from far down would leave the reader below the table: bring its top back into view.
      if (!open && wrap.getBoundingClientRect().top < 0) {
        wrap.scrollIntoView({ block: 'start' });
      }
    });
  });

  // ---- mobile menu --------------------------------------------------------------------------------------
  const header = $('.hd');
  $$('.menu-btn').forEach((btn) =>
    btn.addEventListener('click', (event) => {
      if ($('molaris-playground')) {
        const open = !document.body.hasAttribute('data-pg-menu');
        document.body.toggleAttribute('data-pg-menu', open);
        event.currentTarget.setAttribute('aria-expanded', String(open));
        return;
      }
      if (!header) return;
      const open = !header.hasAttribute('data-open');
      header.toggleAttribute('data-open', open);
      event.currentTarget.setAttribute('aria-expanded', String(open));
    }),
  );

  // ---- copy ---------------------------------------------------------------------------------------------
  // The label is read once, so pressing again while it says "Copied" still puts the right label back.
  const copyTimers = new WeakMap();
  const copyText = async (text, button) => {
    try {
      await navigator.clipboard.writeText(text);
      button.dataset.label ??= button.textContent;
      button.textContent = 'Copied';
      button.dataset.done = '';
      clearTimeout(copyTimers.get(button));
      copyTimers.set(
        button,
        setTimeout(() => {
          button.textContent = button.dataset.label;
          delete button.dataset.done;
        }, 1400),
      );
    } catch {
      /* clipboard unavailable */
    }
  };
  for (const code of $$('.code')) {
    const pre = $('pre', code);
    if (!pre || $('.copy', code)) continue;
    const button = Object.assign(document.createElement('button'), {
      type: 'button',
      className: 'copy',
      textContent: 'Copy',
    });
    button.addEventListener('click', () => copyText(pre.innerText.trim(), button));
    code.append(button);
  }
  // The playground's icon buttons also use data-copy (naming what to copy); the playground handles them itself.
  for (const button of $$('[data-copy]')) {
    if (button.closest('molaris-playground')) continue;
    button.addEventListener('click', () => copyText(button.dataset.copy, button));
  }

  // ---- page as Markdown ---------------------------------------------------------------------------------
  // Docs pages name their Markdown twin in <head> (written by the repo's build-llms.mjs). The page header gets
  // a button that copies it, for pasting into an AI chat or agent, and a link to open it.
  const mdLink = $('link[rel="alternate"][type="text/markdown"]');
  const articleHead = $('.article > header');
  // The build writes the bar into the page, so it takes its place before the first paint and nothing moves;
  // it is only made here for a page built without it.
  let bar = articleHead && $('.page-md', articleHead);
  if (mdLink && articleHead && !bar) {
    bar = Object.assign(document.createElement('div'), { className: 'page-md' });
    const copyButton = Object.assign(document.createElement('button'), {
      type: 'button',
      className: 'page-md-copy',
      textContent: 'Copy as Markdown',
    });
    const view = Object.assign(document.createElement('a'), {
      className: 'page-md-view',
      href: mdLink.href,
      target: '_blank',
      rel: 'noopener',
      textContent: 'View as Markdown',
    });
    // Open the page in a chat, with a first message that points at its Markdown and the site's llms.txt.
    const llms = $('link[rel="describedby"]');
    const ask = `Read ${mdLink.href}${llms ? ` (Molaris docs index: ${llms.href})` : ''} and help me with it.`;
    const chats = [
      ['Open in ChatGPT', `https://chatgpt.com/?q=${encodeURIComponent(ask)}`],
      ['Open in Claude', `https://claude.ai/new?q=${encodeURIComponent(ask)}`],
    ].map(([text, href]) =>
      Object.assign(document.createElement('a'), {
        className: 'page-md-view',
        href,
        target: '_blank',
        rel: 'noopener',
        textContent: text,
      }),
    );
    bar.append(copyButton, view, ...chats);
    articleHead.append(bar);
  }
  const copyButton = mdLink && bar ? $('.page-md-copy', bar) : null;
  if (copyButton) {
    let markdown = null;
    const load = () =>
      (markdown ??= fetch(mdLink.href).then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.text();
      }));
    copyButton.addEventListener('pointerenter', () => load().catch(() => {}), { once: true });
    let sayTimer;
    const say = (text) => {
      copyButton.textContent = text;
      copyButton.dataset.done = '';
      clearTimeout(sayTimer);
      sayTimer = setTimeout(() => {
        copyButton.textContent = 'Copy as Markdown';
        delete copyButton.dataset.done;
      }, 1600);
    };
    copyButton.addEventListener('click', async () => {
      try {
        // A ClipboardItem that takes the pending text keeps Safari's user-gesture rule happy.
        if (window.ClipboardItem && navigator.clipboard?.write) {
          const blob = load().then((text) => new Blob([text], { type: 'text/plain' }));
          await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
        } else {
          await navigator.clipboard.writeText(await load());
        }
        say('Copied');
      } catch {
        markdown = null;
        say("Couldn't copy");
      }
    });
  }

  // ---- prompt picker (Use with AI) ---------------------------------------------------------------------------
  // A vertical tab list: click or the arrow keys pick a prompt; every panel stays in the HTML for the Markdown.
  $$('[data-ai-pick]').forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (event) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        select(tabs[(index + step + tabs.length) % tabs.length], true);
      });
    });
  });

  // ---- tabs ---------------------------------------------------------------------------------------------
  for (const tabs of $$('.tabs')) {
    const buttons = $$('.tablist button', tabs);
    const panels = $$('[role="tabpanel"]', tabs);
    const select = (index) =>
      buttons.forEach((b, i) => {
        b.setAttribute('aria-selected', String(i === index));
        b.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
    buttons.forEach((b, i) => {
      b.addEventListener('click', () => select(i));
      b.addEventListener('keydown', (event) => {
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        const next = (i + step + buttons.length) % buttons.length;
        select(next);
        buttons[next].focus();
      });
    });
  }

  // ---- compare (hero) -----------------------------------------------------------------------------------
  for (const compare of $$('.compare')) {
    const buttons = $$('.seg button', compare);
    const show = (side) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
      $$('[data-side-panel]', compare).forEach((el) => {
        el.hidden = el.dataset.sidePanel !== side;
      });
    };
    buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.side)));
  }

  // ---- search -------------------------------------------------------------------------------------------
  const dialog = $('.sd');
  if (dialog) {
    const input = $('input', dialog);
    const list = $('.sd-list', dialog);
    let index = [];
    try {
      index = JSON.parse($('#search-index')?.textContent || '[]');
    } catch {
      index = [];
    }
    if (!index.length && $('molaris-playground')) {
      fetch(new URL('search-index.json', location.href).href)
        .then((r) => (r.ok ? r.json() : []))
        .then((data) => {
          if (!data.length) return;
          index = data;
          const el = $('#search-index');
          if (el) el.textContent = JSON.stringify(data);
        })
        .catch(() => {});
    }
    let active = 0;
    const render = () => {
      const q = input.value.trim().toLowerCase();
      const hits = index
        .filter(
          (item) => !q || `${item.title} ${item.kind} ${item.text || ''}`.toLowerCase().includes(q),
        )
        .slice(0, 30);
      active = Math.min(active, Math.max(0, hits.length - 1));
      list.innerHTML = hits.length
        ? hits
            .map(
              (h, i) =>
                `<li><a href="${h.href}" aria-selected="${i === active}">${h.code ? `<code>${h.title}</code>` : h.title}<span>${h.kind}</span></a></li>`,
            )
            .join('')
        : '<li class="sd-empty">No results</li>';
    };
    const open = () => {
      input.value = '';
      active = 0;
      render();
      dialog.showModal();
      input.focus();
    };
    $$('.search-btn').forEach((b) => b.addEventListener('click', open));
    // The playground app owns ⌘K for its component search; there the header button opens site search.
    if (!document.querySelector('molaris-playground'))
      document.addEventListener('keydown', (event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          open();
        } else if (
          event.key === '/' &&
          !/input|textarea/i.test(document.activeElement?.tagName || '') &&
          !document.activeElement?.closest?.('[contenteditable], m-search-field, s-search-field')
        ) {
          event.preventDefault();
          open();
        }
      });
    input.addEventListener('input', () => {
      active = 0;
      render();
    });
    input.addEventListener('keydown', (event) => {
      const links = $$('a', list);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        active =
          (active + (event.key === 'ArrowDown' ? 1 : -1) + links.length) %
          Math.max(1, links.length);
        links.forEach((a, i) => a.setAttribute('aria-selected', String(i === active)));
        links[active]?.scrollIntoView({ block: 'nearest' });
      } else if (event.key === 'Enter' && links[active]) {
        event.preventDefault();
        dialog.close();
        location.href = links[active].href;
      }
    });
    list.addEventListener('click', (event) => {
      if (event.target.closest('a')) dialog.close();
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  // ---- old component links ------------------------------------------------------------------------------
  // Components used to share one page. A link like components#m-text-field that finds no element here goes to
  // the group page the sidebar links that component to.
  {
    const tag = decodeURIComponent(location.hash.slice(1));
    if (/^m-[a-z-]+$/.test(tag) && !document.getElementById(tag)) {
      const target = $$('.side a.side-component').find((a) => new URL(a.href).hash === `#${tag}`);
      if (target && new URL(target.href).pathname !== location.pathname)
        location.replace(target.href);
    }
  }

  // ---- sidebar sections ---------------------------------------------------------------------------------
  // Guide and Patterns keep the state the reader last left them in, from page to page (saved here, restored
  // before the first paint by the sidebar's inline script). Until the reader toggles one, and for Components
  // always, the section holding the current page opens and the others start closed. On phones the sidebar is
  // one row of the current section's links, so every group in it opens.
  {
    const SEC_KEY = 'molaris-docs:sec';
    const REMEMBERED = ['guide', 'patterns'];
    const readSaved = () => {
      try {
        return JSON.parse(localStorage.getItem(SEC_KEY) || '{}');
      } catch {
        return {};
      }
    };
    try {
      localStorage.removeItem('molaris-docs:side');
    } catch {}
    const saved = readSaved();
    const desktop = !matchMedia('(max-width: 860px)').matches;
    for (const sec of $$('.side-sec')) {
      const id = sec.dataset.sec;
      if (desktop && REMEMBERED.includes(id) && typeof saved[id] === 'boolean')
        sec.open = saved[id];
      else if (!sec.hasAttribute('data-current')) sec.open = false;
    }
    // Only a toggle by hand is saved, so the state the page opens with never overwrites it.
    for (const sec of $$('.side-sec')) {
      if (!REMEMBERED.includes(sec.dataset.sec)) continue;
      sec.querySelector(':scope > summary')?.addEventListener('click', (event) => {
        if (event.target.closest('a')) return; // the title opens its page, not the section
        // details toggles after the click, so read the state on the next frame
        requestAnimationFrame(() => {
          if (matchMedia('(max-width: 860px)').matches) return;
          const next = readSaved();
          next[sec.dataset.sec] = sec.open;
          try {
            localStorage.setItem(SEC_KEY, JSON.stringify(next));
          } catch {}
        });
      });
    }
    if (matchMedia('(max-width: 860px)').matches)
      for (const group of $$('.side-sec[data-current] .side-group')) group.open = true;
    // A group the reader opens or closes by hand stays that way while scrolling.
    for (const summary of $$('.side-group > summary'))
      summary.addEventListener('click', () => delete summary.parentElement.dataset.auto);
    // Component groups open one at a time, so the list stays short. Phones keep every group open (one row).
    const groups = $$('.side-group');
    for (const group of groups)
      group.addEventListener('toggle', () => {
        if (!group.open || matchMedia('(max-width: 860px)').matches) return;
        for (const other of groups)
          if (other !== group && other.open) {
            other.open = false;
            delete other.dataset.auto;
          }
      });
  }

  // ---- table of contents --------------------------------------------------------------------------------
  // Resolve pathname-prefixed anchors too; sidebar API links aren't bare # fragments.
  const localLinks = $$('.toc a, .side a').filter((a) => {
    const url = new URL(a.href, location.href);
    return url.origin === location.origin && url.pathname === location.pathname && url.hash;
  });
  const sections = [
    ...new Set(
      localLinks
        .map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
        .filter(Boolean),
    ),
  ];
  if (sections.length) {
    let queued = false;
    let previousSide = null;
    // A section picked in the navigation stays active until the reader scrolls on their own, even when
    // it is too short to reach the reading line.
    let pinned = null;
    for (const a of localLinks)
      a.addEventListener('click', () => {
        pinned = decodeURIComponent(a.hash.slice(1));
      });
    const unpin = () => {
      pinned = null;
    };
    for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown'])
      addEventListener(
        type,
        (event) => {
          if (type === 'pointerdown' && event.target.closest?.('.toc a, .side a')) return;
          unpin();
        },
        { passive: true },
      );
    const updateNavigation = () => {
      queued = false;
      // The reading line sits about a third down the visible area: a section counts as read once its
      // heading passes it, not only when it reaches the header. In the last half screen of scrolling the
      // line slides to the bottom, so short sections at the end still take their turn.
      const top = $('.hd')?.getBoundingClientRect().bottom || 60;
      const left = document.documentElement.scrollHeight - (scrollY + innerHeight);
      const end = Math.min(1, Math.max(0, 1 - left / (innerHeight * 0.5)));
      const line = top + (innerHeight - top) * (0.35 + 0.6 * end);
      const activeFor = (links) => {
        const targets = sections.filter((section) =>
          links.some((a) => decodeURIComponent(a.hash.slice(1)) === section.id),
        );
        if (pinned && targets.some((target) => target.id === pinned)) return pinned;
        let active = targets[0];
        for (const target of targets) {
          if (target.getBoundingClientRect().top <= line) active = target;
        }
        return active?.id;
      };
      for (const selector of ['.side', '.toc']) {
        const links = localLinks.filter((a) => a.closest(selector));
        if (!links.length) continue;
        const id = activeFor(links);
        let activeLink;
        for (const a of links) {
          const on = decodeURIComponent(a.hash.slice(1)) === id;
          if (selector === '.toc') a.toggleAttribute('data-active', on);
          else {
            if (on) a.setAttribute('aria-current', 'location');
            else a.removeAttribute('aria-current');
          }
          if (on) activeLink = a;
        }
        if (selector === '.side' && activeLink) {
          const overview = links[0].closest('.side').querySelector('a[aria-current="page"]');
          overview?.removeAttribute('aria-current');
          if (activeLink !== previousSide) {
            // Open the group of the item in view; close the group the scroll opened before it.
            const group = activeLink.closest('details.side-group');
            const before = previousSide?.closest('details.side-group');
            if (before && before !== group && before.dataset.auto) {
              before.open = false;
              delete before.dataset.auto;
            }
            if (group && !group.open) {
              group.open = true;
              group.dataset.auto = '1';
            }
            const side = activeLink.closest('.side');
            const box = side.getBoundingClientRect();
            const item = activeLink.getBoundingClientRect();
            // Scroll only the navigation container. scrollIntoView would also jump the article.
            if (matchMedia('(min-width: 861px)').matches) {
              if (item.top < box.top + 12) side.scrollTop += item.top - box.top - 12;
              else if (item.bottom > box.bottom - 12)
                side.scrollTop += item.bottom - box.bottom + 12;
            } else {
              if (item.left < box.left) side.scrollLeft += item.left - box.left;
              else if (item.right > box.right) side.scrollLeft += item.right - box.right;
            }
            previousSide = activeLink;
          }
        }
      }
    };
    const queueNavigation = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(updateNavigation);
      }
    };
    addEventListener('scroll', queueNavigation, { passive: true });
    addEventListener('resize', queueNavigation);
    addEventListener('hashchange', queueNavigation);
    addEventListener('load', queueNavigation, { once: true });
    document.fonts?.ready.then(queueNavigation);
    updateNavigation();
  }

  // ---- faster page changes ------------------------------------------------------------------------------
  // Browsers with speculation rules prerender from the rules in <head>. The others get a prefetch of a docs
  // page as soon as the pointer rests on its link or a finger touches it, so the click finds it cached.
  const canSpeculate = HTMLScriptElement.supports?.('speculationrules');
  if (!canSpeculate) {
    const fetched = new Set([location.pathname]);
    const warm = (event) => {
      const link = event.target.closest?.('a[href]');
      if (!link || link.target === '_blank' || link.origin !== location.origin) return;
      if (fetched.has(link.pathname)) return;
      fetched.add(link.pathname);
      const hint = document.createElement('link');
      hint.rel = 'prefetch';
      hint.href = link.pathname + link.search;
      document.head.append(hint);
    };
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
  }

  // ---- motion -------------------------------------------------------------------------------------------
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  // Headlines: words rise in one after another (the hero on load, section titles as they scroll in).
  const splitWords = (heading) => {
    let index = 0;
    const split = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType !== Node.TEXT_NODE) {
          split(child);
          continue;
        }
        const fragment = document.createDocumentFragment();
        for (const part of child.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) {
            fragment.append(part);
            continue;
          }
          const word = document.createElement('span');
          word.className = 'w';
          word.style.setProperty('--i', index++);
          word.textContent = part;
          fragment.append(word);
        }
        child.replaceWith(fragment);
      }
    };
    split(heading);
    heading.classList.add('is-split');
  };
  if (!calm) {
    // A prerendered home page (hovered link) is already drawn when it opens: its headline shows as it is and
    // comes in with the page transition, rather than animating a second time.
    const headline = $('.hero h1');
    if (headline && document.prerendering) headline.classList.add('is-split');
    else if (headline) splitWords(headline);
    for (const heading of $$('[data-reveal] h2')) splitWords(heading);
  }

  // Stats count up the first time they show.
  const stats = $('[data-count-up]');
  if (stats && !calm && 'IntersectionObserver' in window) {
    const numbers = $$('b', stats)
      .map((el) => {
        const match = el.textContent.match(/^(\D*)(\d+)(.*)$/);
        return match && Number(match[2]) > 0
          ? { el, before: match[1], to: Number(match[2]), after: match[3] }
          : null;
      })
      .filter(Boolean);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / 1400);
          const eased = 1 - Math.pow(1 - t, 4);
          for (const n of numbers) n.el.textContent = n.before + Math.round(n.to * eased) + n.after;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    for (const n of numbers) n.el.textContent = n.before + '0' + n.after;
    observer.observe(stats);
  }

  // Primary buttons lean toward the pointer.
  if (!calm && finePointer) {
    for (const button of $$('[data-magnetic]')) {
      button.addEventListener('pointermove', (event) => {
        const box = button.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) * 0.22;
        const y = (event.clientY - box.top - box.height / 2) * 0.35;
        button.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      button.addEventListener('pointerleave', () => {
        button.style.transform = '';
      });
    }
  }

  // A soft light (or a patch of dots) follows the pointer. It lives on its own empty layer, so moving it
  // restyles only that layer rather than every component in the section, and it updates once per frame.
  for (const section of $$('[data-spotlight]')) {
    const spot = document.createElement('div');
    spot.className = 'spot';
    spot.setAttribute('aria-hidden', 'true');
    section.prepend(spot);
    if (calm || !finePointer) continue;
    let point = null;
    let frame = 0;
    section.addEventListener('pointermove', (event) => {
      point = event;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = section.getBoundingClientRect();
        spot.style.setProperty('--mx', `${point.clientX - box.left}px`);
        spot.style.setProperty('--my', `${point.clientY - box.top}px`);
      });
    });
  }

  // Components marquee: two rows run sideways in opposite directions. Scrolling the page pushes them along
  // (scrolling back turns them around) and leans them with the speed; hovering slows a row down, and a row
  // can be dragged. It runs only while on screen. Without motion it stays a grid.
  const marquee = $('.gallery[data-marquee]');
  if (marquee && !calm && 'IntersectionObserver' in window) {
    const cards = $$('.g-card', marquee);
    const half = Math.ceil(cards.length / 2);
    marquee.classList.add('marquee');
    marquee.removeAttribute('data-reveal');
    marquee.classList.remove('in');
    const rows = [cards.slice(0, half), cards.slice(half)].map((list, index) => {
      const row = document.createElement('div');
      row.className = 'mq-row';
      const track = document.createElement('div');
      track.className = 'mq-track';
      row.append(track);
      marquee.append(row);
      for (const card of list) {
        card.draggable = false;
        track.append(card);
      }
      return {
        row,
        track,
        list,
        x: 0,
        dir: index ? 1 : -1,
        speed: 1,
        hovered: false,
        drag: null,
        moved: 0,
        setWidth: 1,
      };
    });
    const copyOf = (card) => {
      const copy = card.cloneNode(true);
      copy.classList.add('is-copy');
      copy.setAttribute('aria-hidden', 'true');
      copy.tabIndex = -1;
      return copy;
    };
    // Each track holds its cards plus enough copies to cover the screen, and loops every setWidth pixels.
    const fill = () => {
      for (const r of rows) {
        for (const copy of $$('.is-copy', r.track)) copy.remove();
        const gap = parseFloat(getComputedStyle(r.track).columnGap) || 16;
        r.setWidth = r.list.reduce((width, card) => width + card.offsetWidth + gap, 0) || 1;
        for (let width = r.setWidth; width < r.setWidth + innerWidth; width += r.setWidth) {
          for (const card of r.list) r.track.append(copyOf(card));
        }
        r.x = -(-r.x % r.setWidth);
      }
    };
    fill();
    let resizeTimer = 0;
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(fill, 150);
    });

    const BASE = 0.55;
    let push = 0;
    let lean = 0;
    let lastY = scrollY;
    let visible = false;
    let frameId = 0;
    const frame = () => {
      frameId = 0;
      const dy = scrollY - lastY;
      lastY = scrollY;
      push = push * 0.9 + dy * 0.1;
      lean += (Math.max(-6, Math.min(6, push * 0.5)) - lean) * 0.12;
      for (const r of rows) {
        r.speed += ((r.hovered ? 0.12 : 1) - r.speed) * 0.06;
        if (!r.drag) r.x += r.dir * (BASE * r.speed + push);
        if (r.x <= -r.setWidth) r.x += r.setWidth;
        if (r.x > 0) r.x -= r.setWidth;
        r.track.style.transform = `translate3d(${r.x.toFixed(2)}px, 0, 0) skewX(${(-r.dir * lean).toFixed(2)}deg)`;
      }
      if (visible && !document.hidden) frameId = requestAnimationFrame(frame);
    };
    const run = () => {
      if (frameId || !visible || document.hidden) return;
      lastY = scrollY;
      frameId = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    }).observe(marquee);
    document.addEventListener('visibilitychange', run);

    for (const r of rows) {
      r.row.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') r.hovered = true;
      });
      r.row.addEventListener('pointerleave', () => {
        r.hovered = false;
      });
      r.row.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        r.drag = { last: event.clientX, captured: false };
        r.moved = 0;
      });
      r.row.addEventListener('pointermove', (event) => {
        if (!r.drag) return;
        const dx = event.clientX - r.drag.last;
        r.drag.last = event.clientX;
        r.moved += Math.abs(dx);
        if (!r.drag.captured && r.moved > 4) {
          r.drag.captured = true;
          r.row.setPointerCapture(event.pointerId);
          r.row.classList.add('is-dragging');
        }
        if (r.drag.captured) r.x += dx;
      });
      const release = () => {
        r.drag = null;
        r.row.classList.remove('is-dragging');
      };
      r.row.addEventListener('pointerup', release);
      r.row.addEventListener('pointercancel', release);
      r.row.addEventListener('lostpointercapture', release);
      r.row.addEventListener(
        'click',
        (event) => {
          if (r.moved > 4) {
            event.preventDefault();
            event.stopPropagation();
          }
        },
        true,
      );
      r.row.addEventListener('dragstart', (event) => event.preventDefault());
    }
  }

  // Reveal on scroll: siblings stagger a little. Without motion (or IntersectionObserver), everything shows.
  const revealed = $$('[data-reveal]');
  for (const el of revealed) {
    const siblings = [...el.parentElement.children].filter((child) =>
      child.hasAttribute('data-reveal'),
    );
    el.style.setProperty('--i', String(Math.min(siblings.indexOf(el), 5)));
  }
  if (calm || !('IntersectionObserver' in window)) revealed.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    revealed.forEach((el) => io.observe(el));
  }

  // Hero: the Molaris card acts out an AI fill on a loop (empty, loading, filled), while it's on screen. The
  // fields take their tone from one m-tone-context around them, so the loop only flips that one attribute.
  const fill = $('[data-hero-fill]');
  if (fill && !calm) {
    const [title, color, material, description] = $$('m-text-field, m-select, m-text-area', fill);
    const status = $('[data-hero-status]');
    const context = $('m-tone-context', fill);
    const filled = {
      title: 'Linen overshirt',
      material: '100% linen',
      description: 'Relaxed linen overshirt with a boxy fit and corozo buttons.',
    };
    const set = (el, attrs) => {
      for (const [name, value] of Object.entries(attrs))
        value === false
          ? el.removeAttribute(name)
          : el.setAttribute(name, value === true ? '' : value);
    };
    // Values type in, as if AI were writing them.
    let typing = 0;
    const type = (el, text, delay) => {
      const token = typing;
      let i = 0;
      const next = () => {
        if (token !== typing) return;
        el.setAttribute('value', text.slice(0, i));
        if (i++ < text.length) setTimeout(next, i === 1 ? delay : 14);
      };
      next();
    };
    const clear = () => {
      typing++;
      if (context) context.removeAttribute('tone');
      for (const el of [title, color, material, description])
        set(el, { indicator: false, loading: false });
      for (const el of [title, material, description]) el.setAttribute('value', '');
    };
    const steps = [
      [
        900,
        'AI is filling…',
        () => {
          clear();
          context?.setAttribute('tone', 'magic');
          [title, color, material, description].forEach((el) => set(el, { loading: true }));
        },
      ],
      [
        3600,
        'Filled by AI',
        () => {
          typing++;
          [title, color, material, description].forEach((el) =>
            set(el, { loading: false, indicator: true }),
          );
          type(title, filled.title, 0);
          type(material, filled.material, 260);
          type(description, filled.description, 420);
        },
      ],
      [700, 'Live components', clear],
    ];
    let step = 0;
    let timer = 0;
    let visible = false;
    const run = () => {
      timer = 0;
      if (!visible || document.hidden || fill.hidden) return;
      const [wait, label, apply] = steps[step];
      apply();
      if (status) status.textContent = label;
      step = (step + 1) % steps.length;
      timer = setTimeout(run, wait);
    };
    // Visibility, tab and compare-toggle changes only start or stop the loop. Several of them fire on load,
    // so a loop that's already running keeps its step instead of jumping ahead (it used to play twice).
    const sync = () => {
      const active = visible && !document.hidden && !fill.hidden;
      if (active && !timer) run();
      else if (!active && timer) {
        clearTimeout(timer);
        timer = 0;
      }
    };
    if (title && color && material && description) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }).observe(fill.parentElement);
      document.addEventListener('visibilitychange', sync);
      // The compare toggle shows or hides this card.
      new MutationObserver(sync).observe(fill, { attributes: true, attributeFilter: ['hidden'] });
    }
  }

  // Stacked sections (home): each section sticks under the header, holds for a short stretch of scrolling
  // (the margin after it, so it shows whole before it leaves), then the next one slides over it like a sheet
  // while it sinks back. Per frame this only writes a transform and a shade's opacity, never a custom property
  // on the section, so the browser doesn't restyle everything inside it. Nothing runs with reduced motion.
  const fxSections = $$('main#main > section');
  if (fxSections.length > 2 && $('.hero') && !calm) {
    document.documentElement.classList.add('fx-stack');
    const shades = fxSections.map((section, index) => {
      section.classList.add('fx');
      section.style.zIndex = String(index + 1);
      const shade = document.createElement('div');
      shade.className = 'fx-shade';
      shade.setAttribute('aria-hidden', 'true');
      section.append(shade);
      return shade;
    });
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let header = 60;
    // Sticky tops change only when sizes do: taller sections scroll to their end before they stick.
    const measure = () => {
      header = $('.hd')?.offsetHeight || 60;
      const vh = innerHeight;
      const heights = fxSections.map((section) => section.offsetHeight);
      fxSections.forEach((section, index) => {
        section.style.top = `${header + Math.min(0, vh - header - heights[index])}px`;
      });
      queue();
    };
    const last = fxSections.map(() => -1);
    let queued = 0;
    const update = () => {
      queued = 0;
      const vh = innerHeight;
      const tops = fxSections.map((section) => section.getBoundingClientRect().top);
      fxSections.forEach((section, index) => {
        const next = tops[index + 1];
        const raw = next === undefined ? 0 : Math.max(0, Math.min(1, (vh - next) / (vh - header)));
        const q = Math.round(ease(raw) * 1000) / 1000;
        if (q === last[index]) return;
        last[index] = q;
        section.classList.toggle('fx-on', q > 0);
        section.style.transform = q > 0 ? `scale(${(1 - q * 0.07).toFixed(4)})` : '';
        shades[index].style.opacity = (q * 0.45).toFixed(3);
      });
    };
    function queue() {
      if (!queued) queued = requestAnimationFrame(update);
    }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', measure);
    if ('ResizeObserver' in window) {
      let pending = 0;
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(pending);
        pending = requestAnimationFrame(measure);
      });
      for (const section of fxSections) observer.observe(section);
    }
    measure();
  }

  // ---- live demos ---------------------------------------------------------------------------------------
  // Filter chips in demo search fields: × removes a filter, the clear button drops them all.
  for (const field of $$('m-search-field[data-demo-filters]')) {
    field.addEventListener('remove', (event) => {
      const token = event.target.closest('[slot="chips"]');
      token?.remove();
    });
    field.addEventListener('clear', (event) => {
      event.preventDefault();
      $$('[slot="chips"], [slot="pending"]', field).forEach((el) => el.remove());
    });
  }
  // #region index-filters
  // Index filters, as in the admin's product list. The field needs controls="<filter menu id>" and
  // data-token-menu="<token menu id>", two m-popover elements with an empty <div data-menu> each:
  //   focus → the filter keys; pick one → "Vendor is" waits in the field with its values and conditions; pick
  //   a value → a filter token. A token's chips reopen its condition or values; × or Backspace removes it, and
  //   clearing the field drops them all. Replace INDEX_FILTERS and the starting tokens with your own, or set
  //   field.indexFilters = { filters, tokens } before the page finishes loading. Every change fires
  //   "filterschange" on the field with the tokens in event.detail.tokens, for the page to filter its rows.
  const INDEX_FILTERS = {
    vendor: {
      label: 'Vendor',
      multiple: true,
      values: ['Northwind', 'Fieldhouse', 'Bluebird Co.', 'Lumen Goods', 'Acme Outfitters'],
      ops: ['is', 'is not'],
    },
    tag: {
      label: 'Tag',
      values: ['Apparel', 'Summer', 'SS24', 'Clearance', 'New'],
      ops: ['is', 'is not'],
    },
    status: {
      label: 'Status',
      multiple: true,
      values: ['Active', 'Draft', 'Archived'],
      ops: ['is', 'is not'],
    },
    type: {
      label: 'Product type',
      values: ['Shirts', 'Jackets', 'Accessories'],
      ops: ['is', 'is not', 'contains', 'does not contain'],
    },
  };
  const escHtml = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const markup = (target, html, append = false) => {
    const template = document.createElement('template');
    template.innerHTML = html;
    const nodes = document.importNode(template.content, true);
    if (append) target.append(nodes);
    else target.replaceChildren(nodes);
  };
  function indexFilters(field, options = field.indexFilters || {}) {
    const fieldMenu = document.getElementById(field.getAttribute('controls'));
    const tokenMenu = document.getElementById(field.dataset.tokenMenu);
    if (!fieldMenu || !tokenMenu) return;
    const defs = options.filters || INDEX_FILTERS;
    const tokens = (
      options.tokens || [
        { key: 'status', op: 'is', values: ['Active', 'Draft'] },
        { key: 'vendor', op: 'is', values: ['Northwind'] },
        { key: 'tag', op: 'is', values: ['Summer'] },
      ]
    ).map((t) => ({ ...t, values: [...t.values] }));
    let pending = null; // { key, op, token: index of the token it fills, or null }
    let editing = null; // { index, part } while the token menu is open
    const list = (role, label, items, selected, multiple = false, hint = true) =>
      '<m-choice-list variant="list" name="' +
      role +
      '" data-role="' +
      role +
      '"' +
      (multiple ? ' multiple' : '') +
      (hint ? ' enter-hint="Enter"' : '') +
      ' label="' +
      escHtml(label) +
      '" label-accessibility-visibility="exclusive">' +
      items
        .map(
          ([value, text]) =>
            '<m-choice value="' +
            escHtml(value) +
            '"' +
            (selected.includes(value) ? ' selected' : '') +
            '>' +
            escHtml(text) +
            '</m-choice>',
        )
        .join('') +
      '</m-choice-list>';
    const keysList = () =>
      list(
        'keys',
        'Filter by',
        Object.entries(defs).map(([k, f]) => [k, f.label]),
        [],
      );
    const opsList = (key, op, hint) =>
      list(
        'ops',
        'Condition',
        defs[key].ops.map((o) => [o, o[0].toUpperCase() + o.slice(1)]),
        [op],
        false,
        hint,
      );
    const valuesAndOps = (key, values, op) =>
      '<s-stack gap="none">' +
      list(
        'values',
        defs[key].label,
        defs[key].values.map((x) => [x, x]),
        values,
        defs[key].multiple,
      ) +
      '<s-divider></s-divider>' +
      opsList(key, op, false) +
      '</s-stack>';
    const token = ({ key, op, values }, index) => {
      const label = defs[key].label;
      const value =
        values.length > 3
          ? values.slice(0, 3).join(', ') + ' + ' + (values.length - 3) + ' more'
          : values.join(', ');
      return (
        '<m-clickable-chip-group slot="chips" gap="none" data-token="' +
        index +
        '" accessibility-label="Filter: ' +
        escHtml(label + ' ' + op + ' ' + values.join(', ')) +
        '">' +
        '<m-clickable-chip data-part="key">' +
        escHtml(label + ' ' + op) +
        '</m-clickable-chip>' +
        '<m-clickable-chip data-part="value" tone="info" removable remove-on-hover>' +
        escHtml(value) +
        '</m-clickable-chip></m-clickable-chip-group>'
      );
    };
    const renderField = () => {
      field.querySelectorAll('[data-token], [slot="pending"]').forEach((el) => el.remove());
      markup(field, tokens.map(token).join(''), true);
      if (pending && pending.token === null)
        markup(
          field,
          '<m-clickable-chip slot="pending">' +
            escHtml(defs[pending.key].label + ' ' + pending.op) +
            '</m-clickable-chip>',
          true,
        );
      if (editing && tokenMenu.open) {
        const chip = field.querySelector(
          '[data-token="' + editing.index + '"] [data-part="' + editing.part + '"]',
        );
        if (chip) tokenMenu.anchorElement = chip;
        else tokenMenu.open = false;
      }
      fieldMenu.anchorElement =
        pending && pending.token !== null
          ? field.querySelector('[data-token="' + pending.token + '"] [data-part="value"]')
          : null;
      field.dispatchEvent(
        new CustomEvent('filterschange', {
          detail: { tokens: tokens.map((t) => ({ ...t, values: [...t.values] })) },
        }),
      );
    };
    const renderFieldMenu = () =>
      markup(
        fieldMenu.querySelector('[data-menu]'),
        pending
          ? valuesAndOps(
              pending.key,
              pending.token === null ? [] : tokens[pending.token].values,
              pending.op,
            )
          : keysList(),
      );
    const openFieldMenu = () => {
      if (field.disabled) return;
      tokenMenu.open = false;
      renderFieldMenu();
      fieldMenu.open = true;
    };
    const endPending = () => {
      pending = null;
      renderField();
      renderFieldMenu();
    };
    renderField();
    renderFieldMenu();
    field.addEventListener('focus', openFieldMenu);
    field.addEventListener('pendingcancel', endPending);
    field.addEventListener('clear', (event) => {
      event.preventDefault();
      tokens.length = 0;
      pending = null;
      tokenMenu.open = false;
      renderField();
      renderFieldMenu();
    });
    field.addEventListener('remove', (event) => {
      const index = Number(event.target.closest('[data-token]')?.dataset.token);
      if (Number.isNaN(index)) return;
      tokens.splice(index, 1);
      if (pending?.token === index) pending = null;
      else if (pending?.token > index) pending.token -= 1;
      tokenMenu.open = false;
      renderField();
      renderFieldMenu();
    });
    fieldMenu.addEventListener('hide', () => {
      if (pending) endPending();
    });
    field.addEventListener('click', (event) => {
      if (field.disabled) return;
      const chip = event.target.closest?.('m-clickable-chip[data-part]');
      const group = chip?.closest('[data-token]');
      if (!chip || !group) {
        if (!event.target.closest?.('m-clickable-chip')) openFieldMenu();
        return;
      }
      const index = Number(group.dataset.token);
      const t = tokens[index];
      editing = { index, part: chip.dataset.part };
      markup(
        tokenMenu.querySelector('[data-menu]'),
        editing.part === 'key' ? opsList(t.key, t.op, true) : valuesAndOps(t.key, t.values, t.op),
      );
      fieldMenu.open = false;
      tokenMenu.anchorElement = chip;
      tokenMenu.open = true;
    });
    fieldMenu.addEventListener('change', (event) => {
      const picked = event.target.closest?.('m-choice-list');
      if (!picked) return;
      const values = picked.values || [];
      const role = picked.dataset.role;
      if (role !== 'keys' && !pending) {
        renderFieldMenu();
        return;
      }
      if (role === 'keys') {
        pending = { key: values[0], op: defs[values[0]].ops[0], token: null };
      } else if (role === 'ops') {
        pending.op = values[0];
        if (pending.token !== null) tokens[pending.token].op = values[0];
      } else if (defs[pending.key].multiple) {
        if (pending.token === null && values.length) {
          tokens.push({ key: pending.key, op: pending.op, values });
          pending.token = tokens.length - 1;
        } else if (pending.token !== null && values.length) {
          tokens[pending.token].values = values;
        } else if (pending.token !== null) {
          tokens.splice(pending.token, 1);
          pending.token = null;
        }
        renderField();
        return; // keep the checkbox list as it is
      } else {
        tokens.push({ key: pending.key, op: pending.op, values });
        pending = null;
      }
      renderField();
      renderFieldMenu();
      field.focus();
    });
    tokenMenu.addEventListener('change', (event) => {
      const picked = event.target.closest?.('m-choice-list');
      if (!picked || !editing) return;
      const t = tokens[editing.index];
      const values = picked.values || [];
      if (picked.dataset.role === 'ops') t.op = values[0];
      else if (values.length) t.values = values;
      else {
        tokens.splice(editing.index, 1);
        editing = null;
      }
      const keepOpen = editing && picked.dataset.role === 'values' && defs[t.key].multiple;
      if (!keepOpen) tokenMenu.open = false;
      renderField();
    });
  }
  // Start once the page has loaded, so scripts that set field.indexFilters can run in any order.
  const startIndexFilters = () => {
    for (const field of document.querySelectorAll('m-search-field[data-token-menu]'))
      indexFilters(field);
  };
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', startIndexFilters);
  else startIndexFilters();
  // #endregion

  // Eyedropper: Chrome exposes the EyeDropper API on Android, but it throws there before Chrome 158 on the
  // newest Android, so the button shows and does nothing. On phones and touch-only tablets the demos drop it.
  {
    const touchOnly =
      matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
    if (navigator.userAgentData?.mobile || touchOnly)
      for (const field of $$('m-color-field[eyedropper]')) field.removeAttribute('eyedropper');
  }

  // A filter menu that adds real filters: picking a key adds its chip to the search field and closes the
  // popover; keys already in the field are disabled until their chip is removed.
  const FILTERS = {
    status: ['Status is', 'Active'],
    vendor: ['Vendor is', 'Northwind'],
    tag: ['Tag is', 'Summer'],
  };
  for (const list of $$('m-choice-list[data-demo-add-filter]')) {
    const field = document.getElementById(list.dataset.demoAddFilter);
    const popover = list.closest('m-popover');
    if (!field) continue;
    const sync = () => {
      for (const choice of $$('m-choice', list))
        choice.toggleAttribute(
          'disabled',
          !!field.querySelector(`[data-key="${choice.getAttribute('value')}"]`),
        );
    };
    list.addEventListener('change', () => {
      const key = list.values?.[0];
      if (!key || !FILTERS[key]) return;
      list.values = [];
      for (const choice of $$('m-choice[selected]', list)) choice.removeAttribute('selected');
      if (!field.querySelector(`[data-key="${key}"]`)) {
        const [label, value] = FILTERS[key];
        field.insertAdjacentHTML(
          'beforeend',
          `<m-clickable-chip-group slot="chips" gap="none" data-key="${key}" accessibility-label="Filter: ${label} ${value}"><m-clickable-chip>${label}</m-clickable-chip><m-clickable-chip tone="info" removable>${value}</m-clickable-chip></m-clickable-chip-group>`,
        );
      }
      if (popover?.hideOverlay) popover.hideOverlay();
      else popover?.removeAttribute('open');
      sync();
    });
    field.addEventListener('remove', () => setTimeout(sync));
    field.addEventListener('clear', () => setTimeout(sync));
  }
  // #region select-trigger
  // A select trigger with a searchable list: the query filters the vendors, picking one commits it to the
  // trigger and closes the popover. The popover names its trigger in data-autocomplete.
  function autocompleteTrigger(popover) {
    const trigger = document.getElementById(popover.dataset.autocomplete);
    const search = popover.querySelector('m-search-field');
    const list = popover.querySelector('m-choice-list');
    const empty = popover.querySelector('[data-empty]');
    if (!trigger || !search || !list) return;
    const choices = [...list.querySelectorAll('m-choice')];
    const filter = () => {
      const query = (search.value || '').trim().toLowerCase();
      let shown = 0;
      for (const choice of choices) {
        const hit = choice.textContent.toLowerCase().includes(query);
        choice.hidden = !hit;
        if (hit) shown++;
      }
      list.hidden = shown === 0;
      if (empty) empty.hidden = shown > 0;
    };
    search.addEventListener('input', filter);
    const focusSearch = () => setTimeout(() => search.focus(), 0);
    popover.addEventListener('show', focusSearch);
    popover.addEventListener('aftershow', focusSearch);
    popover.addEventListener('afterhide', () => {
      search.value = '';
      filter();
    });
    list.addEventListener('change', () => {
      const value = list.values?.[0];
      const choice = choices.find((c) => c.getAttribute('value') === value);
      if (!choice) return;
      // Mark the pick on the options too, so the markup always says which vendor is picked.
      for (const c of choices) c.toggleAttribute('selected', c === choice);
      const name = choice.textContent.trim();
      if (typeof trigger.commit === 'function') trigger.commit(value, name);
      else {
        trigger.setAttribute('value', value);
        trigger.setAttribute('display-value', name);
      }
      popover.open = false;
      trigger.focus?.();
    });
  }
  for (const popover of document.querySelectorAll('m-popover[data-autocomplete]'))
    autocompleteTrigger(popover);

  // A plain select popover: picking a choice commits it to the trigger that opens it (command-for) and closes.
  for (const popover of document.querySelectorAll('m-popover[data-demo-select]')) {
    const list = popover.querySelector('m-choice-list');
    const trigger = popover.id && document.querySelector(`[command-for="${popover.id}"]`);
    if (!list || !trigger) continue;
    list.addEventListener('change', () => {
      const value = list.values?.[0];
      const choice = [...list.querySelectorAll('m-choice')].find(
        (c) => c.getAttribute('value') === value,
      );
      if (!choice) return;
      const name = choice.textContent.trim();
      if (typeof trigger.commit === 'function') trigger.commit(value, name);
      else {
        trigger.setAttribute('value', value);
        trigger.setAttribute('display-value', name);
      }
      popover.open = false;
      trigger.focus?.();
    });
  }

  // A brand color modal. A tile previews its color live: Molaris.registerTone("brand") repaints every
  // brand-toned badge, progress bar and chip. "Use color" commits it to the trigger; closing the modal any
  // other way goes back to the committed color.
  const brandTone = (hex) => ({
    surface: `color-mix(in srgb, ${hex} 14%, #fff)`,
    fill: `color-mix(in srgb, ${hex} 14%, #fff)`,
    fillHover: `color-mix(in srgb, ${hex} 22%, #fff)`,
    fillActive: `color-mix(in srgb, ${hex} 30%, #fff)`,
    accent: hex,
    text: `color-mix(in srgb, ${hex} 45%, #000)`,
    textSecondary: `color-mix(in srgb, ${hex} 60%, #000)`,
    onAccent: '#fff',
    border: hex,
  });
  const withMolaris = (fn) =>
    window.Molaris?.registerTone
      ? fn(window.Molaris)
      : customElements.whenDefined('m-badge').then(() => window.Molaris && fn(window.Molaris));
  for (const palette of document.querySelectorAll('[data-demo-palette]')) {
    const modal = palette.closest('s-modal');
    const trigger = document.getElementById(palette.dataset.demoPalette);
    const tiles = [...palette.querySelectorAll('s-clickable[data-color]')];
    if (!modal || !trigger || !tiles.length) continue;
    let committed = tiles.find((t) => t.hasAttribute('data-selected')) || tiles[0];
    let picked = committed;
    const paint = (tile) => {
      picked = tile;
      // The pick gets the strong 2px border; s-clickable has no selected state of its own.
      for (const t of tiles) {
        t.toggleAttribute('data-selected', t === tile);
        t.setAttribute('border', t === tile ? 'large-100 strong' : 'base');
      }
      withMolaris((M) => M.registerTone('brand', brandTone(tile.dataset.color)));
    };
    paint(committed);
    palette.addEventListener('click', (event) => {
      const tile = event.target.closest?.('s-clickable[data-color]');
      if (tile) paint(tile);
    });
    // Captured on the modal: the button's own --hide command runs before a listener on the button, and the
    // hide it causes would restore the old color before the commit could read the pick.
    modal.addEventListener(
      'click',
      (event) => {
        if (!event.composedPath().some((node) => node.hasAttribute?.('data-demo-commit'))) return;
        committed = picked;
        const { value, name, color } = picked.dataset;
        if (typeof trigger.commit === 'function') trigger.commit(value, name);
        else {
          trigger.setAttribute('value', value);
          trigger.setAttribute('display-value', name);
        }
        const swatch = trigger.querySelector('[slot="face"]');
        if (swatch) swatch.style.setProperty('--color', color);
      },
      true,
    );
    const restore = () => {
      if (picked !== committed) paint(committed);
    };
    modal.addEventListener('hide', restore);
    modal.addEventListener('afterhide', restore);
  }
  // #endregion

  // #region field-demos
  // m-field and toolbar demos that do what they show: a border field and a text style field restyle as you set
  // them, a code field copies and regenerates its code, a formatting toolbar formats its editor (pressed states
  // follow the caret), and a field with an error clears it once typed in.

  // A swatch with data-color-for opens that popover; its color picker and presets set the color and fire
  // "colorpick" on the swatch.
  for (const swatch of document.querySelectorAll('[data-color-for]')) {
    const popover = document.getElementById(swatch.dataset.colorFor);
    if (!popover) continue;
    const picker = popover.querySelector('s-color-picker');
    const presets = [...popover.querySelectorAll('[data-color]')];
    const pick = (color, from) => {
      if (!/^#[0-9a-f]{6}$/i.test(color || '')) return;
      swatch.dataset.color = color;
      if (from !== picker && picker && picker.value !== color) picker.value = color;
      for (const b of presets) b.setAttribute('aria-pressed', String(b.dataset.color === color));
      swatch.dispatchEvent(new CustomEvent('colorpick', { bubbles: true, detail: { color } }));
    };
    swatch.addEventListener('click', () => {
      popover.anchorElement = swatch;
      popover.open = !popover.open;
    });
    for (const b of presets)
      b.addEventListener('click', () => {
        pick(b.dataset.color);
        popover.open = false;
        swatch.focus();
      });
    for (const type of ['input', 'change'])
      picker?.addEventListener(type, () => pick(picker.value, picker));
    pick(swatch.dataset.color);
  }

  // Border: the swatch draws the border as set (its width capped so it fits), the details line and the field's
  // value hold the CSS. Arrow keys step the width by 1, Shift by 10, from 0 to 20.
  for (const field of document.querySelectorAll('m-field[data-demo-border]')) {
    const swatch = field.querySelector('[data-color-for]');
    const width = field.querySelector('[data-border-width]');
    const line = field.querySelector('m-select-trigger');
    if (!swatch || !width || !line) continue;
    const state = { color: swatch.dataset.color || '#303030', width: Number(width.value) || 0 };
    const render = () => {
      const style = line.value || 'solid';
      const none = style === 'none';
      const css = none ? 'none' : state.width + 'px ' + style + ' ' + state.color;
      const shown = Math.min(4, Math.max(style === 'double' ? 3 : 1, state.width));
      swatch.style.setProperty('--swatch-color', state.color);
      swatch.style.setProperty('--swatch-width', shown + 'px');
      swatch.style.setProperty('--swatch-style', none ? 'solid' : style);
      swatch.toggleAttribute('data-none', none || state.width === 0);
      swatch.setAttribute('aria-label', 'Border color: ' + state.color);
      field.setAttribute('details', 'border: ' + css);
      field.setAttribute('value', css);
      width.disabled = none;
    };
    const clamp = (n) => Math.min(20, Math.max(0, n));
    swatch.addEventListener('colorpick', (event) => {
      state.color = event.detail.color;
      render();
    });
    width.addEventListener('input', () => {
      const n = Number(width.value.replace(',', '.'));
      if (width.value.trim() !== '' && Number.isFinite(n)) {
        state.width = clamp(n);
        render();
      }
    });
    width.addEventListener('change', () => {
      width.value = String(state.width);
    });
    width.addEventListener('keydown', (event) => {
      const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      state.width = clamp(state.width + step * (event.shiftKey ? 10 : 1));
      width.value = String(state.width);
      render();
    });
    line.addEventListener('change', render);
    render();
  }

  // Text style: the toggles (they flip themselves), the color and the letter case restyle the text in the field;
  // the details line and the field's value hold the CSS.
  for (const field of document.querySelectorAll('m-field[data-demo-text-style]')) {
    const swatch = field.querySelector('[data-color-for]');
    const input = field.querySelector('input');
    const buttons = [...field.querySelectorAll('m-toolbar-button[data-style]')];
    const letterCase = field.querySelector('m-select-trigger');
    const casePopover =
      letterCase && document.getElementById(letterCase.getAttribute('command-for'));
    const caseList = casePopover?.querySelector('m-choice-list');
    if (!swatch || !input || !letterCase || !caseList) continue;
    let color = swatch.dataset.color || '#303030';
    const on = (key) => Boolean(buttons.find((b) => b.dataset.style === key)?.pressed);
    const render = () => {
      const decoration = [on('underline') && 'underline', on('strike') && 'line-through']
        .filter(Boolean)
        .join(' ');
      const rules = {
        color,
        'font-weight': on('bold') ? '700' : '',
        'font-style': on('italic') ? 'italic' : '',
        'text-decoration': decoration,
        'text-transform': letterCase.value && letterCase.value !== 'none' ? letterCase.value : '',
      };
      const css = [];
      input.removeAttribute('style');
      for (const [prop, value] of Object.entries(rules)) {
        if (!value) continue;
        input.style.setProperty(prop, value);
        css.push(prop + ': ' + value);
      }
      swatch.style.setProperty('--swatch-color', color);
      swatch.setAttribute('aria-label', 'Text color: ' + color);
      field.setAttribute('details', css.join('; '));
      field.setAttribute('value', css.join('; '));
    };
    for (const b of buttons) b.addEventListener('click', render);
    swatch.addEventListener('colorpick', (event) => {
      color = event.detail.color;
      render();
    });
    caseList.addEventListener('change', () => {
      const value = caseList.values?.[0];
      const choice = [...caseList.querySelectorAll('m-choice')].find(
        (c) => c.getAttribute('value') === value,
      );
      if (!choice) return;
      const short = choice.dataset.short || choice.textContent.trim();
      if (typeof letterCase.commit === 'function') letterCase.commit(value, short);
      else {
        letterCase.setAttribute('value', value);
        letterCase.setAttribute('display-value', short);
      }
      casePopover.open = false;
      letterCase.focus?.();
      render();
    });
    render();
  }

  // A menu that closes once an option is picked.
  for (const list of document.querySelectorAll('m-choice-list[data-demo-close]')) {
    list.addEventListener('change', () => {
      const popover = list.closest('m-popover');
      if (popover) popover.open = false;
    });
  }
  for (const button of document.querySelectorAll('[data-demo-copy]')) {
    button.addEventListener('click', async () => {
      const input = button.closest('m-field')?.querySelector('input');
      if (!input) return;
      try {
        await navigator.clipboard.writeText(input.value);
      } catch {
        input.select();
      }
      const label = button.getAttribute('accessibilityLabel') || '';
      button.setAttribute('icon', 'check');
      button.setAttribute('accessibilityLabel', 'Copied');
      setTimeout(() => {
        button.setAttribute('icon', 'duplicate');
        button.setAttribute('accessibilityLabel', label);
      }, 1500);
    });
  }
  for (const button of document.querySelectorAll('[data-demo-generate]')) {
    button.addEventListener('click', () => {
      const input = button.closest('m-field')?.querySelector('input');
      if (!input) return;
      const words = ['SPRING', 'SUMMER', 'WELCOME', 'THANKS', 'VIP', 'FRIENDS'];
      const word = words[Math.floor(Math.random() * words.length)];
      input.value = `${word}-${Math.floor(10 + Math.random() * 90)}`;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  // data-demo-format names the editor's id, or the editor is the contenteditable in the same m-field.
  for (const toolbar of document.querySelectorAll('m-toolbar[data-demo-format]')) {
    const editor =
      document.getElementById(toolbar.dataset.demoFormat) ??
      toolbar.closest('m-field')?.querySelector('[contenteditable]');
    if (!editor) continue;
    const buttons = [...toolbar.querySelectorAll('m-toolbar-button[data-command]')];
    const sync = () => {
      if (!editor.contains(document.getSelection()?.anchorNode ?? null)) return;
      for (const b of buttons) {
        if (!b.hasAttribute('toggle')) continue;
        let on = false;
        try {
          on = document.queryCommandState(b.dataset.command);
        } catch {}
        b.toggleAttribute('pressed', on);
      }
    };
    for (const b of buttons) {
      // m-toolbar-button never takes focus from a pointer press, so the editor keeps its selection.
      b.addEventListener('click', () => {
        editor.focus();
        document.execCommand(b.dataset.command);
        sync();
      });
    }
    document.addEventListener('selectionchange', sync);
    editor.addEventListener('keyup', sync);
  }
  for (const field of document.querySelectorAll('m-field[data-demo-required]')) {
    const message = field.getAttribute('error') || field.dataset.demoRequired;
    field.dataset.demoRequired = message;
    field.addEventListener('input', () => {
      const value = field.querySelector('input, textarea')?.value.trim();
      if (value) field.removeAttribute('error');
      else field.setAttribute('error', message);
    });
  }
  // #endregion
  // Banners that can be dismissed come back after a moment, so the demo stays useful.
  for (const banner of $$('m-banner[data-demo-return]')) {
    banner.addEventListener('afterhide', () =>
      setTimeout(() => {
        banner.hidden = false;
      }, 1600),
    );
  }
})();

// Phones stack table rows (molaris-docs.css): each cell gets its column name as a label.
(() => {
  const label = () => {
    for (const table of document.querySelectorAll('.table-wrap table')) {
      const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
      for (const row of table.querySelectorAll('tbody tr')) {
        [...row.children].forEach((cell, i) => {
          if (heads[i]) cell.dataset.label = heads[i];
        });
      }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', label);
  else label();
})();

// Phones show the side nav as one row of every component in the section (molaris-docs.css), so every group opens
// there; browsers without ::details-content would otherwise leave a closed group's links out of the row.
(() => {
  const phone = window.matchMedia('(max-width: 860px)');
  const open = () => {
    if (!phone.matches) return;
    for (const group of document.querySelectorAll('.side-group')) group.open = true;
    // Scroll the row (not the page) so the current component's chip shows.
    const current = document.querySelector('.side a.side-component[aria-current]');
    const row = current?.closest('.side');
    if (current && row) {
      const chip = current.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      row.scrollLeft += chip.left - box.left - (box.width - chip.width) / 2;
    }
  };
  // Wider than a phone, one group stays open: the one holding the component in view (else the current page's
  // group). Runs on load, when the page comes back from the cache and when the window leaves phone width, so a
  // reload or a resize never leaves every group open.
  const collapse = () => {
    if (phone.matches) return;
    const groups = [...document.querySelectorAll('.side-group')];
    const keep =
      document.querySelector('.side a.side-component[aria-current]')?.closest('.side-group') ??
      document.querySelector('.side a.side-group-title[aria-current]')?.closest('.side-group') ??
      groups.find((group) => group.open);
    for (const group of groups)
      if (group !== keep && group.open) {
        group.open = false;
        delete group.dataset.auto;
      }
  };
  const settle = () => (phone.matches ? open() : collapse());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', settle);
  else settle();
  addEventListener('load', settle);
  addEventListener('pageshow', (event) => {
    // Back or forward from the cache keeps the sidebar as it was left: close the sections this page isn't in.
    // Guide and Patterns stay as the reader left them.
    if (event.persisted)
      for (const sec of document.querySelectorAll('.side-sec:not([data-current])'))
        if (!['guide', 'patterns'].includes(sec.dataset.sec)) sec.open = false;
    settle();
  });
  phone.addEventListener('change', settle);
  // Playground on phones: the bar wraps to two rows; its first row (logo) and the line above the tools row scroll away; the tools row and the
  // component nav stick. --mpg-top-skip is how far the bar sticks above the top (the logo row), --mpg-top-h
  // where the nav sticks under the tools row.
  const stickBar = () => {
    const bar = document.querySelector('body.docs-playground .mpg-top');
    if (!bar) return false;
    const set = () => {
      // Up to and including the tools row's top border, so no strip of the bar shows above it.
      const tools = bar.querySelector('.mpg-top-tools');
      const line = tools ? parseFloat(getComputedStyle(tools).borderTopWidth) || 0 : 0;
      const skip = tools
        ? Math.max(0, tools.getBoundingClientRect().top - bar.getBoundingClientRect().top + line)
        : 0;
      document.body.style.setProperty('--mpg-top-skip', `${skip}px`);
      document.body.style.setProperty('--mpg-top-h', `${bar.offsetHeight - skip}px`);
    };
    new ResizeObserver(set).observe(bar);
    set();
    return true;
  };
  if (document.body?.classList.contains('docs-playground') && !stickBar())
    customElements.whenDefined('molaris-playground').then(() => requestAnimationFrame(stickBar));
})();

// Demos with several m-tabs and no panels (the m-tabs example shows every look): picking a tab in one row
// picks the same tab in the others, so the looks can be compared on the same content.
document.addEventListener('change', (event) => {
  const tabs = event.target;
  if (
    !(tabs instanceof HTMLElement) ||
    tabs.localName !== 'm-tabs' ||
    tabs.querySelector('m-tab-panel')
  )
    return;
  const stage = tabs.closest('.demo-stage');
  if (!stage) return;
  const value = event.detail?.value ?? tabs.getAttribute('value');
  for (const other of stage.querySelectorAll('m-tabs'))
    if (other !== tabs && !other.querySelector('m-tab-panel') && value)
      other.setAttribute('value', value);
});

/* Light and dark: one setting for the docs and the playground, kept in the playground's saved preferences, so a
   page opens in the mode last picked on either. Open docs tabs follow a change made in another tab. */
(() => {
  const KEY = 'molaris-playground:v5';
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || 'null') || {};
    } catch {
      return {};
    }
  };
  const button = document.querySelector('[data-theme-toggle]');
  // The playground has its own toggle and state; only the docs pages are driven from here.
  if (!button || document.querySelector('molaris-playground')) return;
  const apply = (dark) => {
    document.documentElement.dataset.mpgTheme = dark ? 'dark' : 'light';
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode');
    button.title = dark ? 'Light mode' : 'Dark mode';
  };
  apply(read().theme === 'dark');
  button.addEventListener('click', () => {
    const dark = document.documentElement.dataset.mpgTheme !== 'dark';
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...read(), theme: dark ? 'dark' : 'light' }));
    } catch {}
    apply(dark);
  });
  addEventListener('storage', (event) => {
    if (event.key === KEY) apply(read().theme === 'dark');
  });
})();

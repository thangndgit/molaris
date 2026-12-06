// Markdown twins of the docs pages, for AI agents and anyone who wants the text without the site: each page's
// <article> becomes clean Markdown (headings, prose, lists, tables, attribute rows, code samples), and the live
// demos, icons, buttons and tab strips are left out. Plain JavaScript with no Node APIs and no dependencies, so
// the repo build (scripts/build-llms.mjs) and any sandbox can run it on the generated HTML.

const VOID = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);
const RAW = new Set(['script', 'style', 'textarea']);
const SKIP_TAGS = new Set([
  'svg',
  'script',
  'style',
  'button',
  'template',
  'dialog',
  'noscript',
  'input',
  'select',
  'img',
  'iframe',
]);
const SKIP_CLASSES = [
  'demo-stage',
  'tablist',
  'anchor',
  'sr-only',
  'attrs-toggle',
  'attr-set-count',
  'page-nav',
  'copy-md',
  'legend',
  'ai-run',
  'ai-chat',
  'ai-msg-open',
];
const BLOCK = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'details',
  'div',
  'dl',
  'dt',
  'dd',
  'fieldset',
  'figure',
  'figcaption',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'summary',
  'table',
  'ul',
]);

export function decodeEntities(text) {
  return String(text)
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&hellip;/g, '…')
    .replace(/&rarr;/g, '→')
    .replace(/&middot;/g, '·')
    .replace(/&amp;/g, '&');
}

/** A forgiving HTML parser: enough for the generated docs (balanced, quoted attributes). */
export function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  const re =
    /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)|</gi;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[0].startsWith('<!')) continue;
    if (m[4] !== undefined) {
      top.children.push({ text: m[4] });
      continue;
    }
    if (m[0] === '<') {
      top.children.push({ text: '&lt;' });
      continue;
    }
    const tag = m[2].toLowerCase();
    if (m[1]) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const attrs = {};
    m[3].replace(
      /([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g,
      (_, key, dq, sq, bare) => {
        attrs[key.toLowerCase()] = decodeEntities(dq ?? sq ?? bare ?? '');
        return '';
      },
    );
    const node = { tag, attrs, children: [] };
    top.children.push(node);
    if (VOID.has(tag) || /\/\s*$/.test(m[3])) continue;
    if (RAW.has(tag)) {
      const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
      const stop = end < 0 ? html.length : end;
      node.children.push({ text: html.slice(re.lastIndex, stop) });
      re.lastIndex = stop;
      const close = html.indexOf('>', stop);
      re.lastIndex = close < 0 ? html.length : close + 1;
      continue;
    }
    stack.push(node);
  }
  return root;
}

const hasClass = (node, name) => ` ${node.attrs?.class || ''} `.includes(` ${name} `);
const isElement = (node) => node && node.tag !== undefined;

export function findAll(node, test, out = []) {
  for (const child of node.children || []) {
    if (!isElement(child)) continue;
    if (test(child)) out.push(child);
    findAll(child, test, out);
  }
  return out;
}
export const findFirst = (node, test) => findAll(node, test)[0];
const byClass = (name) => (node) => hasClass(node, name);
// a link that wraps blocks (a card: title + description) becomes one list item
const isCard = (node) =>
  node.tag === 'a' &&
  node.attrs.href &&
  node.children.some((c) => isElement(c) && BLOCK.has(c.tag));

function textOf(node) {
  if (!isElement(node)) return decodeEntities(node.text);
  return node.children.map(textOf).join('');
}

function skipped(node) {
  if (SKIP_TAGS.has(node.tag)) return true;
  // live custom elements (m-*, s-*) are demos; their code is in the code samples
  if (node.tag.includes('-')) return true;
  if (node.attrs['aria-hidden'] === 'true') return true;
  return SKIP_CLASSES.some((name) => hasClass(node, name));
}

/**
 * @param {string} html  a page, or just its <article>
 * @param {{ link?: (href: string) => string }} [options]  link: rewrites each href (such as page.html → page.md)
 */
export function htmlToMarkdown(html, options = {}) {
  const link = options.link || ((href) => href);
  const tree = parseHtml(html);
  const article =
    findFirst(tree, (n) => n.tag === 'article') || findFirst(tree, (n) => n.tag === 'main') || tree;

  const fence = (code, lang) => {
    const body = code.replace(/\n+$/, '');
    const ticks = /```/.test(body) ? '````' : '```';
    return `${ticks}${lang}\n${body}\n${ticks}`;
  };
  const guessLang = (code, label) => {
    const l = (label || '').toLowerCase();
    const ext = /\.(jsx|tsx|ts|js|mjs|json|css|html|liquid)$/.exec(l)?.[1];
    if (ext) return { mjs: 'js', liquid: 'liquid' }[ext] || ext;
    if (l.includes('react') || l.includes('jsx')) return 'jsx';
    if (l.includes('css')) return 'css';
    if (l.includes('html')) return 'html';
    if (l.includes('shell') || l.includes('npm') || l.includes('bash')) return 'bash';
    const s = code.trimStart();
    if (/^(npm|npx|pnpm|yarn|git) /.test(s)) return 'bash';
    if (s.startsWith('<')) return 'html';
    if (/^[{[]/.test(s)) return 'json';
    if (
      /^(import|export|const|let|var|function|class|document|customElements|\/\/|await)\b/.test(s)
    ) {
      return /return \(\s*<|<[a-zA-Z][\w-]*[\s>/][^\n]*>/.test(s) ? 'jsx' : 'js';
    }
    if (/^[.#:@\w-][^{]*\{/.test(s)) return 'css';
    return '';
  };

  function inline(nodes) {
    let out = '';
    for (const node of nodes) {
      if (!isElement(node)) {
        out += decodeEntities(node.text).replace(/\s+/g, ' ');
        continue;
      }
      if (skipped(node)) continue;
      const t = node.tag;
      if (t === 'br') out += '\n';
      else if (t === 'code' || t === 'kbd' || t === 'samp') {
        const code = textOf(node).replace(/\s+/g, ' ');
        out += code.includes('`') ? `\`\` ${code} \`\`` : `\`${code}\``;
      } else if (t === 'a') {
        const label = inline(node.children).trim();
        const href = node.attrs.href;
        out += href && label ? `[${label}](${link(href)})` : label;
      } else if (t === 'b' || t === 'strong') {
        const s = inline(node.children).trim();
        out += s ? `**${s}**` : '';
      } else if (t === 'em' || t === 'i') {
        const s = inline(node.children).trim();
        out += s ? `*${s}*` : '';
      } else if (hasClass(node, 'tag')) {
        const s = inline(node.children).trim();
        if (/^[ms]-[\w*-]*$/.test(s)) out += `\`${s}\``;
        else out += s ? ` *(${s})*` : '';
      } else out += inline(node.children);
    }
    return out;
  }

  const cell = (node) => inline(node.children).replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|');

  function table(node) {
    const rows = findAll(node, (n) => n.tag === 'tr').map((tr) => ({
      head: tr.children.some((c) => c.tag === 'th') && !tr.children.some((c) => c.tag === 'td'),
      cells: tr.children.filter((c) => c.tag === 'th' || c.tag === 'td').map(cell),
    }));
    if (!rows.length) return '';
    const width = Math.max(...rows.map((r) => r.cells.length));
    const pad = (cells) => [...cells, ...Array(width - cells.length).fill('')];
    const header = rows[0].head ? rows.shift().cells : Array(width).fill('');
    const line = (cells) => `| ${pad(cells).join(' | ')} |`;
    return [line(header), line(Array(width).fill('---')), ...rows.map((r) => line(r.cells))].join(
      '\n',
    );
  }

  function attrRow(node) {
    const key = findFirst(node, byClass('attr-key'));
    const name = key && findFirst(key, (n) => n.tag === 'code');
    const values = findFirst(node, byClass('attr-values'));
    const def = findFirst(node, byClass('attr-def'));
    const desc = findFirst(node, byClass('attr-desc'));
    const parts = [
      values ? `Values: ${inline(values.children).trim()}` : '',
      def ? inline(def.children).trim() : '',
    ].filter(Boolean);
    const head = `- ${name ? `\`${textOf(name)}\`` : ''}${parts.length ? ` (${parts.join('. ')})` : ''}`;
    const body = desc ? inline(desc.children).trim() : '';
    return body ? `${head}: ${body}` : head;
  }

  function tabs(node) {
    const labels = findAll(node, (n) => n.attrs.role === 'tab').map((n) => textOf(n).trim());
    const panels = findAll(node, (n) => n.attrs.role === 'tabpanel');
    return panels
      .map((panel, i) => {
        const label = labels[i] || '';
        const pre = findFirst(panel, (n) => n.tag === 'pre');
        if (pre) {
          const code = textOf(pre);
          return `${label ? `${label}:\n\n` : ''}${fence(code, guessLang(code, label))}`;
        }
        const inner = blocks(panel.children);
        return label ? `**${label}**\n\n${inner}` : inner;
      })
      .filter(Boolean)
      .join('\n\n');
  }

  function list(node, ordered) {
    let n = 0;
    return node.children
      .filter((c) => c.tag === 'li')
      .map((li) => {
        n += 1;
        const bullet = ordered ? `${n}. ` : '- ';
        const content = (blocks(li.children) || inline(li.children).trim()).replace(
          /^#{1,6} (.*)$/m,
          '**$1**',
        );
        return bullet + content.split('\n').join(`\n${' '.repeat(bullet.length)}`);
      })
      .join('\n');
  }

  function block(node) {
    const t = node.tag;
    if (/^h[1-6]$/.test(t)) {
      let s = inline(node.children).replace(/\s+/g, ' ').trim();
      if (/^<[\w-]+>$/.test(s)) s = `\`${s}\``;
      return s ? `${'#'.repeat(Number(t[1]))} ${s}` : '';
    }
    if (t === 'pre') {
      const code = textOf(node);
      return fence(code, guessLang(code, node.attrs['data-lang']));
    }
    if (t === 'table') return table(node);
    if (t === 'ul') return list(node, false);
    if (t === 'ol') return list(node, true);
    if (t === 'hr') return '---';
    if (t === 'blockquote') {
      return blocks(node.children)
        .split('\n')
        .map((l) => `> ${l}`.trimEnd())
        .join('\n');
    }
    if (hasClass(node, 'attr-row')) return attrRow(node);
    if (isCard(node)) {
      const title = findFirst(
        node,
        (n) => n.tag === 'b' || n.tag === 'strong' || /^h[1-6]$/.test(n.tag),
      );
      const rest = node.children.filter(
        (c) => !(isElement(c) && title && findAll({ children: [c] }, (n) => n === title).length),
      );
      const label = (title ? textOf(title) : textOf(node)).replace(/\s+/g, ' ').trim();
      const desc = inline(rest).replace(/\s+/g, ' ').trim();
      return `- [${label}](${link(node.attrs.href)})${desc ? `: ${desc}` : ''}`;
    }
    if (hasClass(node, 'tabs')) return tabs(node);
    if (t === 'summary') {
      const s = inline(node.children).trim();
      return s ? `**${s}**` : '';
    }
    if (t === 'p' || t === 'dt' || t === 'dd' || t === 'figcaption')
      return inline(node.children).trim();
    if (hasClass(node, 'attr-set-head')) return blocks(node.children);
    return blocks(node.children);
  }

  function blocks(children) {
    const out = [];
    let run = [];
    let lastWasItem = false;
    const flush = () => {
      const s = inline(run)
        .replace(/[ \t]+\n/g, '\n')
        .trim();
      if (s) {
        out.push(s);
        lastWasItem = false;
      }
      run = [];
    };
    for (const child of children) {
      if (isElement(child) && skipped(child)) continue;
      if (
        isElement(child) &&
        (BLOCK.has(child.tag) ||
          hasClass(child, 'attr-row') ||
          hasClass(child, 'tabs') ||
          isCard(child))
      ) {
        flush();
        const s = block(child);
        // attribute rows next to each other form one tight list
        const item = hasClass(child, 'attr-row') || isCard(child);
        if (s && item && lastWasItem && out.length) {
          out[out.length - 1] += `\n${s}`;
        } else if (s) out.push(s);
        lastWasItem = Boolean(s && item);
        continue;
      } else run.push(child);
    }
    flush();
    return out.join('\n\n');
  }

  return `${blocks(article.children)
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+$/gm, '')
    .trim()}\n`;
}

/**
 * The /llms.txt index (llmstxt.org): a title, a summary, the rules an agent needs before writing code, then
 * links to the Markdown pages.
 * @param {{ base: string, version: string, summary: string, rules: string[], sections: { title: string, links: { title: string, href: string, note?: string }[] }[] }} o
 */
export function llmsTxt(o) {
  const lines = [`# Molaris`, '', `> ${o.summary}`, '', `Version ${o.version}.`, ''];
  if (o.rules?.length)
    lines.push('Before you write code with Molaris:', '', ...o.rules.map((r) => `- ${r}`), '');
  for (const section of o.sections) {
    lines.push(`## ${section.title}`, '');
    for (const l of section.links)
      lines.push(`- [${l.title}](${l.href})${l.note ? `: ${l.note}` : ''}`);
    lines.push('');
  }
  return lines.join('\n');
}

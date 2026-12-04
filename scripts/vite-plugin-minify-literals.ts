/**
 * Minify css`…` / html`…` tagged template contents for library builds only.
 * Interpolations become placeholders, the blob is minified, then placeholders are restored
 * so ${p(...)} / ${…} keep working.
 *
 * CSS uses esbuild's CSS minifier. Placeholders are `_ME{n}_` idents that survive minify
 * in values, @media queries, and between rules.
 */
import { transform as esbuildTransform } from 'esbuild';
import type { Plugin } from 'vite';

const TAG = /\b(css|html)\s*`/g;
const cssPlaceholder = (i: number): string => `_ME${i}_`;
const cssPlaceholderRe = /_ME(\d+)_/g;
const htmlPlaceholder = (i: number): string => `___M${i}___`;
const htmlPlaceholderRe = /___M(\d+)___/g;

type Hit = {
  tag: 'css' | 'html';
  start: number;
  end: number;
  openTick: number;
  closeTick: number;
};

function escapeQuasi(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

function findTaggedTemplates(code: string): Hit[] {
  const out: Hit[] = [];
  TAG.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TAG.exec(code))) {
    const tag = match[1] as 'css' | 'html';
    const tagStart = match.index;
    const openTick = match.index + match[0].length - 1;
    let i = openTick + 1;
    let depth = 0;
    while (i < code.length) {
      const c = code[i];
      if (c === '\\') {
        i += 2;
        continue;
      }
      if (c === '`' && depth === 0) {
        out.push({ tag, start: tagStart, end: i + 1, openTick, closeTick: i });
        TAG.lastIndex = i + 1;
        break;
      }
      if (c === '$' && code[i + 1] === '{') {
        depth++;
        i += 2;
        continue;
      }
      if (c === '{' && depth > 0) {
        depth++;
        i++;
        continue;
      }
      if (c === '}' && depth > 0) {
        depth--;
        i++;
        continue;
      }
      i++;
    }
  }
  return out;
}

function splitTemplateBody(body: string): { quasis: string[]; exprs: string[] } {
  const quasis: string[] = [];
  const exprs: string[] = [];
  let quasiStart = 0;
  let i = 0;
  while (i < body.length) {
    const c = body[i];
    if (c === '\\') {
      i += 2;
      continue;
    }
    if (c === '$' && body[i + 1] === '{') {
      quasis.push(unescapeQuasi(body.slice(quasiStart, i)));
      i += 2;
      const exprStart = i;
      let depth = 1;
      while (i < body.length && depth > 0) {
        const ch = body[i];
        if (ch === '\\') {
          i += 2;
          continue;
        }
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        if (depth > 0) i++;
      }
      exprs.push(body.slice(exprStart, i));
      i++;
      quasiStart = i;
      continue;
    }
    i++;
  }
  quasis.push(unescapeQuasi(body.slice(quasiStart)));
  return { quasis, exprs };
}

function unescapeQuasi(s: string): string {
  return s.replace(/\\(`|\\|\$)/g, '$1');
}

async function minifyCss(joined: string): Promise<string> {
  // charset utf8: with the default (ascii) esbuild writes the Polaris token-suffix placeholder § as the CSS
  // escape \a7, which core's replaceAll('§', suffix) never finds, so every --s-icon-*§ property stayed unresolved.
  const result = await esbuildTransform(joined, { loader: 'css', minify: true, charset: 'utf8' });
  const code = result.code.trim();
  if (joined.includes('§') && !code.includes('§'))
    throw new Error('minify-literals: lost the § token-suffix placeholder');
  return code;
}

/** Collapse whitespace only between tags; keep text↔element spacing. */
function minifyHtml(joined: string): string {
  return joined.replace(/>\s+</g, '><').replace(/^\s+|\s+$/g, '');
}

function joinWithPlaceholders(
  quasis: string[],
  exprs: string[],
  placeholder: (i: number) => string,
): string {
  let joined = quasis[0] ?? '';
  for (let i = 0; i < exprs.length; i++) {
    joined += placeholder(i) + (quasis[i + 1] ?? '');
  }
  return joined;
}

function splitPlaceholders(minified: string, count: number, re: RegExp): string[] {
  if (count === 0) return [minified];
  const parts: string[] = [];
  let last = 0;
  let expected = 0;
  for (const m of minified.matchAll(re)) {
    const idx = Number(m[1]);
    if (idx !== expected) {
      throw new Error(
        `[minify-literals] placeholder order mismatch: expected ${expected}, got ${idx}`,
      );
    }
    parts.push(minified.slice(last, m.index));
    last = m.index + m[0].length;
    expected++;
  }
  if (expected !== count) {
    throw new Error(
      `[minify-literals] lost placeholders: expected ${count}, recovered ${expected} in ${JSON.stringify(minified.slice(0, 240))}`,
    );
  }
  parts.push(minified.slice(last));
  return parts;
}

function rebuildTagged(tag: string, quasis: string[], exprs: string[]): string {
  let out = `${tag}\``;
  for (let i = 0; i < exprs.length; i++) {
    out += escapeQuasi(quasis[i] ?? '') + '${' + exprs[i] + '}';
  }
  out += escapeQuasi(quasis[exprs.length] ?? '') + '`';
  return out;
}

async function minifyOne(tag: 'css' | 'html', body: string): Promise<string> {
  const { quasis, exprs } = splitTemplateBody(body);
  if (tag === 'css') {
    const joined = joinWithPlaceholders(quasis, exprs, cssPlaceholder);
    const minified = await minifyCss(joined);
    const next = splitPlaceholders(minified, exprs.length, cssPlaceholderRe);
    return rebuildTagged(tag, next, exprs);
  }
  const joined = joinWithPlaceholders(quasis, exprs, htmlPlaceholder);
  const minified = minifyHtml(joined);
  const next = splitPlaceholders(minified, exprs.length, htmlPlaceholderRe);
  return rebuildTagged(tag, next, exprs);
}

export function minifyLiteralsPlugin(): Plugin {
  return {
    name: 'molaris-minify-literals',
    apply: 'build',
    async transform(code, id) {
      if (!/\.[cm]?[jt]sx?$/.test(id) || id.includes('node_modules')) return null;
      if (!/\b(?:css|html)\s*`/.test(code)) return null;

      const hits = findTaggedTemplates(code);
      if (!hits.length) return null;

      let out = '';
      let last = 0;
      for (const hit of hits) {
        const body = code.slice(hit.openTick + 1, hit.closeTick);
        let replacement: string;
        try {
          replacement = await minifyOne(hit.tag, body);
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          throw new Error(`[minify-literals] ${id}:${hit.start}: ${message}`);
        }
        out += code.slice(last, hit.start) + replacement;
        last = hit.end;
      }
      out += code.slice(last);
      return { code: out, map: null };
    },
  };
}

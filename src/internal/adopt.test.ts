// Moving an element into another document keeps its styles (1.0.7), like Polaris' adoptedCallback.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { define } from '../index.js';

type El = HTMLElement & { updateComplete: Promise<boolean> };

beforeAll(() => {
  define('m');
});

afterEach(() => {
  document.body.replaceChildren();
});

const tick = (): Promise<void> => new Promise((r) => setTimeout(r));

/** Every rule the shadow root gets, from adopted sheets or <style> fallbacks. */
function styleText(el: Element): string {
  const root = el.shadowRoot!;
  const adopted = (root.adoptedStyleSheets ?? [])
    .map((sheet) => Array.from(sheet.cssRules, (r) => r.cssText).join('\n'))
    .join('\n');
  const inline = Array.from(
    root.querySelectorAll('style[data-molaris-sheet]'),
    (s) => s.textContent,
  ).join('\n');
  return adopted + inline;
}

describe('adoptedCallback', () => {
  it('keeps styles in a document with no window, then adopts the main sheets again', async () => {
    const el = document.createElement('m-badge') as El;
    el.textContent = 'New';
    document.body.append(el);
    await el.updateComplete;
    const before = styleText(el);
    expect(before).toContain(':host');

    const other = document.implementation.createHTMLDocument('other');
    other.body.append(other.adoptNode(el));
    await tick();
    expect(styleText(el)).toContain(':host');

    document.body.append(document.adoptNode(el));
    await tick();
    expect(el.shadowRoot!.querySelectorAll('style[data-molaris-sheet]').length).toBe(0);
    expect(styleText(el)).toContain(':host');
  });

  it('uses an iframe window to build that document its own sheets', async () => {
    const frame = document.createElement('iframe');
    document.body.append(frame);
    const doc = frame.contentDocument;
    if (
      !doc?.defaultView ||
      !('replaceSync' in (doc.defaultView as typeof window).CSSStyleSheet.prototype)
    )
      return;
    const el = document.createElement('m-text') as El;
    el.textContent = 'Hi';
    doc.body.append(doc.adoptNode(el));
    await tick();
    const sheets = el.shadowRoot!.adoptedStyleSheets;
    expect(sheets.length).toBeGreaterThan(0);
    expect(sheets.every((s) => s instanceof (doc.defaultView as typeof window).CSSStyleSheet)).toBe(
      true,
    );
  });
});

// molaris-clamp: lineClamp for inline text (m-text, m-link), the way s-heading and s-paragraph clamp theirs.
// The clamped element stays in the line (an inline box), never grows past its container, and cuts its
// text after N lines with an ellipsis. Adopt the "line-clamp" sheet and call applyLineClamp(el, n).
import { defineSheet } from './core.js';
import { css } from './literals.js';
import type { PropSpec } from './props.js';

/** The lineClamp prop: whole lines, at least 1; without it (Infinity) nothing is clamped. */
export const LINE_CLAMP_PROP: PropSpec = { type: 'number', default: Infinity, min: 1, floor: true };

defineSheet(
  'line-clamp',
  () => css`
    .line-clamp {
      display: -webkit-inline-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: var(--m-line-clamp);
      line-clamp: var(--m-line-clamp);
      overflow: hidden;
      max-inline-size: 100%;
      /* a clipped inline box sits on its bottom edge; top keeps it level with the text around it */
      vertical-align: top;
      overflow-wrap: anywhere;
      /* a clamp means wrapping: undo white-space: nowrap inherited from the app (table cells, card titles) */
      white-space: normal;
      min-inline-size: 0;
    }
  `,
);

/** Clamps `el` to `lines` lines, or removes the clamp when `lines` is not a finite number. */
export function applyLineClamp(el: HTMLElement, lines: unknown): void {
  const clamp = typeof lines === 'number' && Number.isFinite(lines) && lines >= 1;
  el.classList.toggle('line-clamp', clamp);
  if (clamp) el.style.setProperty('--m-line-clamp', String(lines));
  else el.style.removeProperty('--m-line-clamp');
}

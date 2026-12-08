// molaris-loading: the shared loading state of Molaris elements (fields, chips, badges). An element marks
// its main box with class "m-box", includes LOADING_CSS in one of its sheets (or adopts the "loading" sheet)
// and calls setLoading(box, on). Tinted boxes (class "toned" or "tinted") get a sheen in their tone's accent.
import { p, defineSheet } from './core.js';
import { css } from './literals.js';

const LOADING_CSS = css`
  /* loading: the content dims (like s-table's loading state) and a sheen sweeps over the whole box, so the
   element reads as busy and not editable. setLoading() makes the box inert, so it has no hover, focus or
   caret; hover rules also exclude .loading so the frozen look holds without inert support. */
  :host([loading]) {
    cursor: progress;
  }
  .m-box.loading {
    position: relative;
  }
  /* Sheen color: neutral without a tone (like a Polaris skeleton), the tone's accent when toned. */
  .m-box.loading {
    --m-sheen: color-mix(in srgb, ${p('color-text', '#303030')} 12%, transparent);
  }
  .m-box.loading:is(.toned, .tinted) {
    --m-sheen: color-mix(in srgb, var(--m-tone-accent) 24%, transparent);
  }
  /* Dim what the box shows, not the transparent native <select> overlay of m-select (it must stay at
   opacity 0) and not the corner badge, which stays crisp above the sheen. */
  .m-box.loading > :not(select, .m-badge) {
    opacity: 0.45;
    transition: opacity ${p('motion-duration-150', '150ms')} ${p('motion-ease', 'ease')};
  }
  .m-box.loading > .m-badge {
    z-index: 2;
  }
  .m-box.loading::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(100deg, transparent 20%, var(--m-sheen) 50%, transparent 80%) 0 0 /
      200% 100% no-repeat;
    z-index: 1;
    animation: m-sheen 1.2s linear infinite;
    pointer-events: none;
  }
  @keyframes m-sheen {
    from {
      background-position: 150% 0;
    }
    to {
      background-position: -50% 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .m-box.loading::after {
      animation: m-pulse 1.6s ease-in-out infinite;
      background-position: 50% 0;
    }
    @keyframes m-pulse {
      50% {
        opacity: 0.35;
      }
    }
  }
`;
defineSheet('loading', () => LOADING_CSS);

/** Freezes or releases a box: loading class, aria-busy, and inert (no hover, focus, caret or Tab stop). */
function setLoading(box: HTMLElement, loading: boolean): void {
  box.classList.toggle('loading', loading);
  box.toggleAttribute('aria-busy', loading);
  box.inert = loading;
}

export { LOADING_CSS, setLoading };

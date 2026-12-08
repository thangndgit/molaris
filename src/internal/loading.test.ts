import { describe, expect, it } from 'vitest';
import { LOADING_CSS, setLoading } from './loading.js';

describe('loading', () => {
  it('dims content but excludes select overlay and badge from the dim selector', () => {
    expect(LOADING_CSS).toContain('.m-box.loading > :not(select, .m-badge)');
    expect(LOADING_CSS).toMatch(/opacity:\s*0?\.45/);
    expect(LOADING_CSS).toMatch(/\.m-box\.loading\s*>\s*\.m-badge\s*\{[^}]*z-index:\s*2/);
    expect(LOADING_CSS).toContain('animation: m-sheen 1.2s linear infinite');
    expect(LOADING_CSS).toContain('animation: m-pulse 1.6s ease-in-out infinite');
  });

  it('setLoading freezes the box with class, aria-busy, and inert', () => {
    const box = document.createElement('div');
    box.className = 'm-box';
    setLoading(box, true);
    expect(box.classList.contains('loading')).toBe(true);
    expect(box.hasAttribute('aria-busy')).toBe(true);
    expect(box.inert).toBe(true);
    setLoading(box, false);
    expect(box.classList.contains('loading')).toBe(false);
    expect(box.inert).toBe(false);
  });
});

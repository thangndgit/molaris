// Translations and locale follow MolarisConfig, then Polaris' config, then English (1.0.7).
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { define } from '../index.js';
import { localeOf, t } from './i18n.js';

type El = HTMLElement & { updateComplete: Promise<boolean> };
const g = globalThis as { polaris?: unknown; MolarisConfig?: Record<string, unknown> };

beforeAll(() => {
  define('m');
});

afterEach(() => {
  document.body.replaceChildren();
  delete g.polaris;
  delete g.MolarisConfig;
});

const tick = (): Promise<void> => new Promise((r) => setTimeout(r));

async function make(tag: string, attrs: Record<string, string> = {}): Promise<El> {
  const el = document.createElement(tag) as El;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await tick();
  await el.updateComplete;
  return el;
}

describe('t()', () => {
  it('falls back to English', () => {
    expect(t('actions.clear', 'Clear')).toBe('Clear');
  });

  it("uses Polaris' translations, nested as Polaris keeps them", () => {
    g.polaris = { locale: 'vi', translations: { actions: { clear: 'Xóa' } } };
    expect(t('actions.clear', 'Clear')).toBe('Xóa');
  });

  it('lets MolarisConfig override, nested or flat', () => {
    g.polaris = { translations: { actions: { clear: 'Xóa' } } };
    g.MolarisConfig = {
      translations: {
        'actions.clear': 'Xoá hết',
        molaris: { searchField: { appliedFilters: 'Bộ lọc' } },
      },
    };
    expect(t('actions.clear', 'Clear')).toBe('Xoá hết');
    expect(t('molaris.searchField.appliedFilters', 'Applied filters')).toBe('Bộ lọc');
  });

  it('fills {placeholders}', () => {
    expect(t('molaris.sortableList.move', 'Move {label}', { label: 'Size' })).toBe('Move Size');
  });
});

describe('localeOf()', () => {
  it('prefers the element lang, then MolarisConfig, then a host-supplied Polaris locale', () => {
    const el = document.createElement('div');
    g.polaris = { locale: 'fr-FR' };
    expect(localeOf(el)).toBe('fr-FR');
    g.MolarisConfig = { locale: 'de-DE' };
    expect(localeOf(el)).toBe('de-DE');
    el.setAttribute('lang', 'ja-JP');
    expect(localeOf(el)).toBe('ja-JP');
  });

  it("ignores Polaris' built-in default config (marked with a symbol)", () => {
    const builtIn = { locale: 'en-US' };
    Object.defineProperty(builtIn, Symbol('default'), { value: true });
    g.polaris = builtIn;
    expect(localeOf(null)).toBe(navigator.language);
  });
});

describe('labels in components', () => {
  it('password toggle and search clear follow Polaris translations', async () => {
    g.polaris = {
      translations: { passwordField: { showPassword: 'Hiện mật khẩu' }, actions: { clear: 'Xóa' } },
    };
    const pw = await make('m-password-field', { label: 'Password' });
    expect(pw.shadowRoot!.querySelector('.icon-button')!.getAttribute('aria-label')).toBe(
      'Hiện mật khẩu',
    );
    const search = await make('m-search-field', { label: 'Search', value: 'x' });
    expect(search.shadowRoot!.querySelector('.icon-button')!.getAttribute('aria-label')).toBe(
      'Xóa',
    );
  });

  it('banner dismiss uses actions.dismiss', async () => {
    g.MolarisConfig = { translations: { actions: { dismiss: 'Đóng' } } };
    const banner = await make('m-banner', { dismissible: '' });
    expect(
      banner.shadowRoot!.querySelector('.dismiss s-button')!.getAttribute('accessibilityLabel'),
    ).toBe('Đóng');
  });

  it('keeps the English labels with no config', async () => {
    const pw = await make('m-password-field', { label: 'Password' });
    expect(pw.shadowRoot!.querySelector('.icon-button')!.getAttribute('aria-label')).toBe(
      'Show password',
    );
  });
});

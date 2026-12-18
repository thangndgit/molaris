/**
 * Translations and locale (1.0.7), read from the same place Polaris reads them, so m-* labels follow
 * the admin's language next to s-* ones.
 *
 * t(key, fallback, vars) looks the dotted key up in, in order:
 *   1. globalThis.MolarisConfig.translations (nested objects or flat dotted keys)
 *   2. globalThis.polaris.translations: Polaris' config, which App Bridge fills with the admin's
 *      language. Keys shared with Polaris use Polaris' names (actions.dismiss, passwordField.showPassword…);
 *      Molaris-only labels live under `molaris.*`.
 *   3. the English fallback.
 * `{name}` placeholders are filled from vars, as in Polaris.
 *
 * localeOf(el): the element's own lang attribute, then MolarisConfig.locale, then Polaris' locale when the
 * host supplied one, then the browser's language — the order Polaris uses for its own formatting.
 *
 * Both are read when an element renders: set the config before the elements render, or re-render them.
 */
type Tree = { [key: string]: string | Tree | undefined };
type PolarisConfig = { locale?: string; translations?: Tree };

function lookup(tree: Tree | undefined, key: string): string | null {
  if (!tree || typeof tree !== 'object') return null;
  const flat = tree[key];
  if (typeof flat === 'string') return flat;
  let node: string | Tree | undefined = tree;
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object') return null;
    node = node[part];
  }
  return typeof node === 'string' ? node : null;
}

const polarisConfig = (): PolarisConfig | undefined =>
  (globalThis as { polaris?: PolarisConfig }).polaris;

/** The translated label for `key`, or `fallback`, with `{name}` placeholders filled in. */
export function t(key: string, fallback: string, vars?: Record<string, string>): string {
  const own = (globalThis.MolarisConfig as { translations?: Tree } | undefined)?.translations;
  let text = lookup(own, key) ?? lookup(polarisConfig()?.translations, key) ?? fallback;
  if (!text) text = fallback;
  if (vars) text = text.replace(/\{(\w+)\}/g, (all, name: string) => vars[name] ?? all);
  return text;
}

/**
 * Polaris keeps its built-in default config as a frozen object marked with a non-enumerable symbol;
 * a config the host supplied is a plain copy without one. Only a host-supplied locale counts.
 */
function hostLocale(): string | undefined {
  const config = polarisConfig();
  if (!config || typeof config.locale !== 'string' || !config.locale) return undefined;
  if (Object.getOwnPropertySymbols(config).length > 0) return undefined;
  return config.locale;
}

/** The locale an element formats dates, times and currencies in. */
export function localeOf(el?: Element | null): string | undefined {
  return (
    el?.getAttribute('lang') ||
    (globalThis.MolarisConfig as { locale?: string } | undefined)?.locale ||
    hostLocale() ||
    (typeof navigator === 'undefined' ? undefined : navigator.language) ||
    undefined
  );
}

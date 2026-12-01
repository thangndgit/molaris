/**
 * @matitmui/molaris — entry point.
 *
 * Phase 2 scaffold: version + safe define() only. Components land in Phase 3.
 */

export const VERSION = '0.0.0';

export type DefineOptions = {
  /** Custom element prefix. Default: `'m'`. */
  prefix?: string;
};

const definedPrefixes = new Set<string>();

/**
 * Register Molaris custom elements. Safe to call more than once for the same prefix.
 * Components are registered in Phase 3; this stub is a no-op beyond tracking.
 */
export function define(prefix = 'm'): void {
  if (typeof customElements === 'undefined') return;
  if (definedPrefixes.has(prefix)) return;
  definedPrefixes.add(prefix);
}

export type MolarisGlobal = {
  readonly version: string;
  define: typeof define;
};

const api: MolarisGlobal = Object.freeze({
  version: VERSION,
  define,
});

declare global {
  var Molaris: MolarisGlobal | undefined;
  var MolarisConfig:
    | {
        autoDefine?: boolean;
        prefix?: string;
        currencyCode?: string;
      }
    | undefined;
}

if (typeof globalThis !== 'undefined') {
  globalThis.Molaris ??= api;
  if (globalThis.MolarisConfig?.autoDefine !== false) {
    define(globalThis.MolarisConfig?.prefix ?? 'm');
  }
}

export { api as Molaris };
export default api;

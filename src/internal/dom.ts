/** Typed shadow-root lookups for template parts that are guaranteed to exist. */
import type { MolarisElement } from './element.js';

/** `host.$(selector)` typed as T. The caller names a part its template always contains. */
export const qs = <T extends Element = HTMLElement>(host: MolarisElement, selector: string): T =>
  host.root.querySelector(selector) as T;

/** `host.root.querySelectorAll(selector)` as an array of T. */
export const qsa = <T extends Element = HTMLElement>(host: MolarisElement, selector: string): T[] =>
  Array.from(host.root.querySelectorAll<T>(selector));

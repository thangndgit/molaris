// molaris-element: MolarisElement, the base class of every m-* element. Modeled on what Polaris' own base
// class does: declared props become observed attributes and reflected camelCase properties, renders are
// batched in a microtask with an updateComplete promise, controllers hook into the lifecycle, styles are
// shared constructed sheets with a global base sheet first, and ElementInternals is attached once here.
import { HAS_DOM, DESKTOP_QUERY, defineSheet, adoptSheets, ensureTokens, hasTone, trackInstance, untrackInstance } from '@theme/molaris-core';
import { ContextConsumer, toneContext } from '@theme/molaris-context';

// Global shadow CSS, adopted first by every element (like Polaris' globalShadowCSS).
defineSheet('base', () => `
:host { display: block; }
:host([hidden]) { display: none; }
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
.sr { position: absolute !important; inline-size: 1px; block-size: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`);

const toCamel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

// A prop is a type name ('string' | 'boolean' | 'number') or a spec { type, default, min, max, floor }, the way
// Polaris' typed prop decorators declare defaults and clamp numbers. The attribute stays as written; the
// property reads the parsed value.
const propSpec = (def) => (typeof def === 'string' ? { type: def } : def);

function parseNumber(raw, spec) {
  const n = raw === null || raw.trim() === '' ? Number.NaN : Number(raw);
  if (Number.isNaN(n)) return spec.default;
  let value = spec.floor ? Math.floor(n) : n;
  if (spec.min !== undefined) value = Math.max(spec.min, value);
  if (spec.max !== undefined) value = Math.min(spec.max, value);
  return value;
}

// ---------------------------------------------------------------------------------------------------------
// Polaris breakpoint, one MediaQueryList for every element
// ---------------------------------------------------------------------------------------------------------
let desktopQuery = null;
const desktopListeners = new Set();
function isDesktop() {
  if (!HAS_DOM) return true;
  if (!desktopQuery) {
    desktopQuery = window.matchMedia(DESKTOP_QUERY);
    desktopQuery.addEventListener?.('change', () => desktopListeners.forEach((el) => el.requestRender()));
  }
  return desktopQuery.matches;
}

const BaseElement = HAS_DOM ? HTMLElement : class {};

// True when the element class (or MolarisElement) implements the property itself. Built-in
// HTMLElement/Element members (e.g. the read-only Element#prefix) are shadowed on purpose.
function definedByMolaris(ctor, key) {
  for (let proto = ctor.prototype; proto && proto !== BaseElement.prototype; proto = Object.getPrototypeOf(proto)) {
    if (Object.getOwnPropertyDescriptor(proto, key)) return true;
  }
  return false;
}

// Lowercased camelCase attribute (what React 18 writes) -> real kebab attribute, per element class.
const aliasCache = new WeakMap();
function aliasesOf(ctor) {
  let map = aliasCache.get(ctor);
  if (!map) {
    map = new Map();
    for (const attr of [...Object.keys(ctor.props), ...Object.keys(ctor.colorProps)]) {
      const lower = toCamel(attr).toLowerCase();
      if (lower !== attr) map.set(lower, attr);
    }
    aliasCache.set(ctor, map);
  }
  return map;
}

// ElementInternals stays private to Molaris modules: internalsOf(element).
const internalsMap = new WeakMap();
const internalsOf = (el) => internalsMap.get(el) ?? null;

class MolarisElement extends BaseElement {
  /** kebab attribute -> 'string' | 'boolean' | 'number', or { type, default, min, max, floor } */
  static props = {};
  /** attribute -> CSS custom property it sets on the host (color overrides) */
  static colorProps = {};
  /** non-native events that get an on<event> handler property */
  static events = [];
  /** sheet ids adopted after 'base' */
  static sheets = ['tones'];
  static template = '';
  static delegatesFocus = false;
  /** true: without a tone attribute, use the tone of the nearest <m-tone-context> */
  static inheritsTone = false;

  static get observedAttributes() {
    return [...Object.keys(this.props), ...Object.keys(this.colorProps), ...aliasesOf(this).keys()];
  }

  /** Adds reflected properties (unless the class defines its own) and on<event> handler properties. */
  static installProperties() {
    const all = { ...Object.fromEntries(Object.keys(this.colorProps).map((a) => [a, 'string'])), ...this.props };
    for (const [attr, def] of Object.entries(all)) {
      const camel = toCamel(attr);
      if (definedByMolaris(this, camel)) continue;
      const spec = propSpec(def);
      const { type } = spec;
      Object.defineProperty(this.prototype, camel, {
        configurable: true,
        enumerable: true,
        get() {
          if (type === 'boolean') return this.hasAttribute(attr);
          const v = this.getAttribute(attr);
          if (type === 'number') return parseNumber(v, spec);
          return v ?? spec.default ?? '';
        },
        set(v) {
          if (type === 'boolean') this.toggleAttribute(attr, Boolean(v) && v !== 'false');
          else if (v === undefined || v === null || v === false || v === '') this.removeAttribute(attr);
          else this.setAttribute(attr, String(v));
        },
      });
    }
    for (const type of this.events) {
      const store = Symbol(type);
      Object.defineProperty(this.prototype, `on${type}`, {
        configurable: true,
        get() { return this[store] ?? null; },
        set(fn) {
          if (this[store]) this.removeEventListener(type, this[store]);
          this[store] = typeof fn === 'function' ? fn : null;
          if (this[store]) this.addEventListener(type, this[store]);
        },
      });
    }
  }

  #controllers = new Set();
  #changed = new Set();
  #updateQueued = false;
  #updatePromise = Promise.resolve(true);
  #resolveUpdate = null;
  #toneContext = null;
  #toneState = '';
  #connected = false;

  constructor() {
    super();
    const ctor = this.constructor;
    internalsMap.set(this, this.attachInternals?.() ?? null);
    this.root = this.attachShadow({ mode: 'open', delegatesFocus: ctor.delegatesFocus });
    adoptSheets(this.root, ['base', ...ctor.sheets.filter((id) => id !== 'base')]);
    // ShadowRoot has no insertAdjacentHTML; go through a <template>.
    const tpl = document.createElement('template');
    tpl.innerHTML = ctor.template;
    this.root.append(tpl.content.cloneNode(true));
    if (ctor.inheritsTone) this.#toneContext = new ContextConsumer(this, toneContext);
  }

  // ---- lifecycle ------------------------------------------------------------------------------------

  connectedCallback() {
    this.#connected = true;
    trackInstance(this);
    ensureTokens();
    for (const c of this.#controllers) c.hostConnected?.();
    this.performUpdate();
  }

  disconnectedCallback() {
    this.#connected = false;
    untrackInstance(this);
    desktopListeners.delete(this);
    for (const c of this.#controllers) c.hostDisconnected?.();
  }

  attributeChangedCallback(name, oldValue, value) {
    const target = aliasesOf(this.constructor).get(name);
    if (target) {
      if (value === null) this.removeAttribute(target);
      else this.setAttribute(target, value);
      return;
    }
    if (value === 'false' && propSpec(this.constructor.props[name] ?? 'string').type === 'boolean') {
      this.removeAttribute(name);
      return;
    }
    this.attributeChanged?.(name, oldValue, value);
    this.#changed.add(name);
    this.requestRender();
  }

  /** Schedules one update in a microtask, however many changes arrive before it. */
  requestRender() {
    if (this.#updateQueued) return;
    this.#updateQueued = true;
    this.#updatePromise = new Promise((resolve) => { this.#resolveUpdate = resolve; });
    // Skipped when connectedCallback already ran the update.
    queueMicrotask(() => {
      if (this.#updateQueued) this.performUpdate();
    });
  }

  /**
   * Runs an update now: willUpdate(changed) -> controllers' hostUpdate -> render(changed) ->
   * controllers' hostUpdated -> updated(changed). `changed` holds the attributes changed since the last one.
   */
  performUpdate() {
    this.#updateQueued = false;
    const resolve = this.#resolveUpdate;
    this.#resolveUpdate = null;
    if (!this.isConnected) {
      resolve?.(false);
      return;
    }
    const changed = this.#changed;
    this.#changed = new Set();
    this.#syncToneState();
    this.willUpdate?.(changed);
    for (const c of this.#controllers) c.hostUpdate?.();
    this.render(changed);
    for (const c of this.#controllers) c.hostUpdated?.();
    this.updated?.(changed);
    resolve?.(true);
  }

  /** Resolves (true) once pending changes have rendered; false if the element was disconnected first. */
  get updateComplete() {
    return this.#updatePromise;
  }

  /** Lit-style reactive controllers: { hostConnected?, hostDisconnected?, hostUpdate?, hostUpdated? }. */
  addController(controller) {
    this.#controllers.add(controller);
    // Controllers added during construction connect with the host in connectedCallback.
    if (this.#connected) controller.hostConnected?.();
  }

  removeController(controller) {
    this.#controllers.delete(controller);
  }

  // ---- helpers for subclasses -------------------------------------------------------------------------

  /** Re-render when Polaris' breakpoint flips. */
  watchBreakpoint() {
    desktopListeners.add(this);
    return isDesktop();
  }

  $(selector) {
    return this.root.querySelector(selector);
  }

  str(attr) {
    return this.getAttribute(attr) ?? '';
  }

  flag(attr) {
    return this.hasAttribute(attr);
  }

  /**
   * The effective tone: the tone attribute if registered; without the attribute, the tone of the nearest
   * <m-tone-context> (for elements that inherit it); else 'auto'. tone="auto" opts out of a context.
   */
  get tone() {
    const own = this.getAttribute('tone');
    if (own !== null) return hasTone(own) ? own : 'auto';
    const inherited = this.#toneContext?.value;
    return inherited && hasTone(inherited) ? inherited : 'auto';
  }
  set tone(v) {
    if (v) this.setAttribute('tone', v);
    else this.removeAttribute('tone');
  }

  /** Inline host properties beat the tone rules, so a color attribute overrides the tone. */
  applyColorProps() {
    for (const [attr, prop] of Object.entries(this.constructor.colorProps)) {
      const v = this.getAttribute(attr);
      if (v) this.style.setProperty(prop, v);
      else this.style.removeProperty(prop);
    }
  }

  render() {}

  // The tones sheet styles :host([tone=x]) and :host(:state(tone-x)); the custom state carries inherited tones
  // without writing attributes on the host.
  #syncToneState() {
    const states = internalsOf(this)?.states;
    const tone = this.tone;
    if (!states || tone === this.#toneState) return;
    try {
      if (this.#toneState) states.delete(`tone-${this.#toneState}`);
      if (tone !== 'auto') states.add(`tone-${tone}`);
      this.#toneState = tone === 'auto' ? '' : tone;
    } catch {
      // Older engines reject custom state names; attribute tones still apply.
    }
  }
}

export { MolarisElement, internalsOf };

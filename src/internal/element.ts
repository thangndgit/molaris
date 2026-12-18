/**
 * MolarisElement — base class of every m-* element. Declared props become observed attributes and
 * reflected camelCase properties; renders batch in a microtask with updateComplete; controllers hook
 * into the lifecycle; styles are shared constructed sheets with a global base sheet first.
 */
import {
  HAS_DOM,
  DESKTOP_QUERY,
  defineSheet,
  adoptSheets,
  ensureTokens,
  hasTone,
  trackInstance,
  untrackInstance,
} from './core.js';
import { css } from './literals.js';
import { ContextConsumer, toneContext, type ReactiveController } from './context.js';
import { parseNumber, propSpec, toCamel, type PropDef } from './props.js';
import { wireReact } from './react.js';

defineSheet(
  'base',
  () => css`
    :host {
      display: block;
    }
    :host([hidden]) {
      display: none;
    }
    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }
    [hidden] {
      display: none !important;
    }
    .sr {
      position: absolute !important;
      inline-size: 1px;
      block-size: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
      border: 0;
    }
  `,
);

let desktopQuery: MediaQueryList | null = null;
const desktopListeners = new Set<MolarisElement>();

function isDesktop(): boolean {
  if (!HAS_DOM) return true;
  if (!desktopQuery) {
    desktopQuery = window.matchMedia(DESKTOP_QUERY);
    desktopQuery.addEventListener?.('change', () => {
      desktopListeners.forEach((el) => el.requestRender());
    });
  }
  return desktopQuery.matches;
}

const BaseElement: typeof HTMLElement = HAS_DOM
  ? HTMLElement
  : (class {} as unknown as typeof HTMLElement);

type MolarisElementConstructor = typeof MolarisElement & {
  props: Record<string, PropDef>;
  colorProps: Record<string, string>;
  events: string[];
  sheets: string[];
  template: string;
  delegatesFocus: boolean;
  inheritsTone: boolean;
};

function definedByMolaris(ctor: MolarisElementConstructor, key: string): boolean {
  for (
    let proto = ctor.prototype as object | null;
    proto && proto !== BaseElement.prototype;
    proto = Object.getPrototypeOf(proto) as object | null
  ) {
    if (Object.getOwnPropertyDescriptor(proto, key)) return true;
  }
  return false;
}

/** The sheets a class adopts: base first, then its own. */
function sheetIds(ctor: MolarisElementConstructor): string[] {
  return ['base', ...ctor.sheets.filter((id) => id !== 'base')];
}

const aliasCache = new WeakMap<object, Map<string, string>>();

function aliasesOf(ctor: MolarisElementConstructor): Map<string, string> {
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

const internalsMap = new WeakMap<MolarisElement, ElementInternals | null>();
export const internalsOf = (el: MolarisElement): ElementInternals | null =>
  internalsMap.get(el) ?? null;

export class MolarisElement extends BaseElement {
  /** kebab attribute → type or `{ type, default, min, max, floor }` */
  static props: Record<string, PropDef> = {};
  /** attribute → CSS custom property on the host */
  static colorProps: Record<string, string> = {};
  /** events that get an `on<event>` handler property */
  static events: string[] = [];
  /** sheet ids adopted after `base` */
  static sheets: string[] = ['tones'];
  static template = '';
  static delegatesFocus = false;
  /** without a tone attribute, use the nearest `<m-tone-context>` */
  static inheritsTone = false;

  declare root: ShadowRoot;

  static get observedAttributes(): string[] {
    const ctor = this as MolarisElementConstructor;
    return [...Object.keys(ctor.props), ...Object.keys(ctor.colorProps), ...aliasesOf(ctor).keys()];
  }

  /** Adds reflected properties (unless the class defines its own) and on<event> handler properties. */
  static installProperties(): void {
    const ctor = this as MolarisElementConstructor;
    const all: Record<string, PropDef> = {
      ...Object.fromEntries(Object.keys(ctor.colorProps).map((a) => [a, 'string' as const])),
      ...ctor.props,
    };
    for (const [attr, def] of Object.entries(all)) {
      const camel = toCamel(attr);
      if (definedByMolaris(ctor, camel)) continue;
      const spec = propSpec(def);
      const { type } = spec;
      Object.defineProperty(ctor.prototype, camel, {
        configurable: true,
        enumerable: true,
        get(this: MolarisElement) {
          if (type === 'boolean') return this.hasAttribute(attr);
          const v = this.getAttribute(attr);
          if (type === 'number') return parseNumber(v, spec);
          return v ?? (spec.default as string | undefined) ?? '';
        },
        set(this: MolarisElement, v: unknown) {
          if (type === 'boolean') this.toggleAttribute(attr, Boolean(v) && v !== 'false');
          else if (v === undefined || v === null || v === false || v === '')
            this.removeAttribute(attr);
          else this.setAttribute(attr, String(v));
        },
      });
    }
    for (const type of ctor.events) {
      const store = Symbol(type);
      Object.defineProperty(ctor.prototype, `on${type}`, {
        configurable: true,
        get(this: MolarisElement & Record<symbol, EventListener | null>) {
          return this[store] ?? null;
        },
        set(this: MolarisElement & Record<symbol, EventListener | null>, fn: unknown) {
          if (this[store]) this.removeEventListener(type, this[store]!);
          this[store] = typeof fn === 'function' ? (fn as EventListener) : null;
          if (this[store]) this.addEventListener(type, this[store]!);
        },
      });
    }
  }

  #controllers = new Set<ReactiveController>();
  #changed = new Set<string>();
  #updateQueued = false;
  #updatePromise: Promise<boolean> = Promise.resolve(true);
  #resolveUpdate: ((value: boolean) => void) | null = null;
  #toneContext: ContextConsumer | null = null;
  #toneState = '';
  #connected = false;

  constructor() {
    super();
    const ctor = this.constructor as MolarisElementConstructor;
    internalsMap.set(this, this.attachInternals?.() ?? null);
    this.root = this.attachShadow({ mode: 'open', delegatesFocus: ctor.delegatesFocus });
    adoptSheets(this.root, sheetIds(ctor));
    const tpl = document.createElement('template');
    tpl.innerHTML = ctor.template;
    this.root.append(tpl.content.cloneNode(true));
    if (ctor.inheritsTone) this.#toneContext = new ContextConsumer(this, toneContext);
    // React 17/18 sets its props key right after creating the node, so look once that task ends.
    queueMicrotask(() => wireReact(this));
  }

  connectedCallback(): void {
    wireReact(this);
    this.#connected = true;
    trackInstance(this);
    ensureTokens();
    for (const c of this.#controllers) c.hostConnected?.();
    this.performUpdate();
  }

  /**
   * Moved into another document (an iframe, a modal's document): a constructed sheet only works in the
   * document whose window built it, so adopt that document's copy of every sheet again.
   */
  adoptedCallback(): void {
    adoptSheets(this.root, sheetIds(this.constructor as MolarisElementConstructor));
    this.requestRender();
  }

  disconnectedCallback(): void {
    this.#connected = false;
    untrackInstance(this);
    desktopListeners.delete(this);
    for (const c of this.#controllers) c.hostDisconnected?.();
  }

  attributeChangedCallback(name: string, oldValue: string | null, value: string | null): void {
    const ctor = this.constructor as MolarisElementConstructor;
    const target = aliasesOf(ctor).get(name);
    if (target) {
      if (value === null) this.removeAttribute(target);
      else this.setAttribute(target, value);
      return;
    }
    if (value === 'false' && propSpec(ctor.props[name] ?? 'string').type === 'boolean') {
      this.removeAttribute(name);
      return;
    }
    this.attributeChanged?.(name, oldValue, value);
    this.#changed.add(name);
    this.requestRender();
  }

  /** Optional hook for subclasses when an attribute changes. */
  attributeChanged?(name: string, oldValue: string | null, value: string | null): void;

  requestRender(): void {
    if (this.#updateQueued) return;
    this.#updateQueued = true;
    this.#updatePromise = new Promise((resolve) => {
      this.#resolveUpdate = resolve;
    });
    queueMicrotask(() => {
      if (this.#updateQueued) this.performUpdate();
    });
  }

  performUpdate(): void {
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

  get updateComplete(): Promise<boolean> {
    return this.#updatePromise;
  }

  addController(controller: ReactiveController): void {
    this.#controllers.add(controller);
    if (this.#connected) controller.hostConnected?.();
  }

  removeController(controller: ReactiveController): void {
    this.#controllers.delete(controller);
  }

  watchBreakpoint(): boolean {
    desktopListeners.add(this);
    return isDesktop();
  }

  $(selector: string): Element | null {
    return this.root.querySelector(selector);
  }

  str(attr: string): string {
    return this.getAttribute(attr) ?? '';
  }

  flag(attr: string): boolean {
    return this.hasAttribute(attr);
  }

  get tone(): string {
    const own = this.getAttribute('tone');
    if (own !== null) return hasTone(own) ? own : 'auto';
    const inherited = this.#toneContext?.value;
    return typeof inherited === 'string' && hasTone(inherited) ? inherited : 'auto';
  }

  set tone(v: string | null | undefined) {
    if (v) this.setAttribute('tone', v);
    else this.removeAttribute('tone');
  }

  applyColorProps(): void {
    const ctor = this.constructor as MolarisElementConstructor;
    for (const [attr, prop] of Object.entries(ctor.colorProps)) {
      const v = this.getAttribute(attr);
      if (v) this.style.setProperty(prop, v);
      else this.style.removeProperty(prop);
    }
  }

  willUpdate?(changed: Set<string>): void;
  render(_changed?: Set<string>): void {}
  updated?(changed: Set<string>): void;

  #syncToneState(): void {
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

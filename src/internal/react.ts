/**
 * React 17/18 interop — the same model Polaris uses for its own elements.
 *
 * React 17 and 18 treat custom elements as plain HTML: every prop becomes a string attribute and
 * `onChange` never fires, because React's change plugin only listens on input, select and textarea.
 * React stores each element's current props on the node under a `__reactProps$<id>` key, so a
 * React-rendered m-* element replaces that key with an accessor and, on every commit:
 *
 * - wires `on<Event>` props that React itself can't deliver here (change, toggle, invalid, cancel,
 *   close, error, load and every Molaris event such as remove or afterhide) as listeners on the
 *   host, always calling the latest handler;
 * - leaves events React already delegates (input, click, focus, keydown…) to React;
 * - sets every other prop the element has as a property (value, checked, values={[...]},
 *   labelAccessibilityVisibility…), so arrays, numbers and booleans keep their type.
 *
 * React 19 sets properties and listens to custom-element events itself, so the shim stays off there.
 */
const FIBER = '__reactFiber$';
const PROPS = '__reactProps$';
/** Events that React 17/18 doesn't deliver to an onX prop on a custom element. */
const DIRECT = new Set(['change', 'toggle', 'invalid', 'cancel', 'close', 'error', 'load']);
/** Props that React writes itself or that aren't element state. */
const SKIP = new Set([
  'children',
  'ref',
  'key',
  'className',
  'class',
  'style',
  'dangerouslySetInnerHTML',
  'suppressHydrationWarning',
  'suppressContentEditableWarning',
]);

type Props = Record<string, unknown>;
const wired = new WeakMap<Element, { key: string; props: Props | null }>();

/** The React major that rendered this element: 17 or 18 get the shim; 19 handles custom elements. */
function reactMajor(el: Element): { propsKey: string; major: number } | null {
  for (const key of Object.keys(el)) {
    if (!key.startsWith(FIBER)) continue;
    const fiber = (el as unknown as Record<string, object | null>)[key];
    const major = fiber && 'refCleanup' in fiber ? 19 : fiber && 'subtreeFlags' in fiber ? 18 : 17;
    return { propsKey: PROPS + key.slice(FIBER.length), major };
  }
  return null;
}

/** The event an `on<Event>` prop names: onChange → change, onAfterHide → afterhide. */
function eventOf(prop: string): string | null {
  if (prop.length < 3 || !prop.startsWith('on')) return null;
  if (prop.endsWith('Capture')) return null;
  return prop.slice(2).toLowerCase();
}

/** True when the shim, not React, must deliver this event to the prop. */
function needsListener(el: Element, type: string): boolean {
  if (DIRECT.has(type)) return true;
  // React delegates every event the document knows (input, click, keydown…).
  return !(`on${type}` in (el.ownerDocument ?? document));
}

function dispatchToProp(this: Element, event: Event): unknown {
  const state = wired.get(this);
  const props = state?.props;
  if (!props) return undefined;
  const wanted = `on${event.type}`;
  for (const key in props) {
    if (key.toLowerCase() !== wanted || key.endsWith('Capture')) continue;
    const handler = props[key];
    if (typeof handler === 'function') return (handler as (e: Event) => unknown)(event);
  }
  return undefined;
}

function apply(el: Element, prev: Props | null, next: Props | null): void {
  const target = el as unknown as Record<string, unknown>;
  if (next) {
    for (const key of Object.keys(next)) {
      if (SKIP.has(key)) continue;
      const value = next[key];
      if (prev && prev[key] === value) continue;
      const type = eventOf(key);
      if (type) {
        if (!needsListener(el, type)) continue;
        const had = prev && typeof prev[key] === 'function';
        if (typeof value === 'function') {
          if (!had) el.addEventListener(type, dispatchToProp);
        } else if (had) el.removeEventListener(type, dispatchToProp);
      } else if (key in el) {
        target[key] = value;
      }
    }
  }
  if (prev) {
    for (const key of Object.keys(prev)) {
      if (SKIP.has(key) || (next && key in next)) continue;
      const type = eventOf(key);
      if (type) {
        if (needsListener(el, type) && typeof prev[key] === 'function')
          el.removeEventListener(type, dispatchToProp);
      } else if (key in el) {
        target[key] = undefined;
      }
    }
  }
}

/**
 * Takes over the React props of a React 17/18-rendered element. Safe to call often: it does nothing
 * for elements React didn't render, for React 19, and for elements already wired.
 */
export function wireReact(el: Element): void {
  if (wired.has(el)) return;
  const found = reactMajor(el);
  if (!found || found.major >= 19) return;
  const { propsKey } = found;
  const initial = (el as unknown as Record<string, Props | undefined>)[propsKey] ?? null;
  const state = { key: propsKey, props: null as Props | null };
  wired.set(el, state);
  Object.defineProperty(el, propsKey, {
    configurable: true,
    enumerable: false,
    get: () => state.props,
    set(next: Props | null) {
      const prev = state.props;
      state.props = next ?? null;
      apply(el, prev, state.props);
    },
  });
  if (initial) (el as unknown as Record<string, Props>)[propsKey] = initial;
}

/** Test hook: whether an element has been taken over. */
export const isWiredForReact = (el: Element): boolean => wired.has(el);

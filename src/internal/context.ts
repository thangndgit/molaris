/**
 * Community context protocol (`context-request` events). A provider answers requests from
 * descendants across shadow roots; subscribed consumers receive later values and re-render.
 *
 * Hosts are MolarisElements (they call hostConnected/hostDisconnected on their controllers).
 * Providers must be defined before their consumers connect; `Molaris.define()` registers them first.
 */

export type Context = symbol;

/** Contexts are compared by identity; Symbol.for keeps one identity even if two copies of Molaris load. */
export const createContext = (name: string): Context => Symbol.for(`molaris.context.${name}`);

export type ContextCallback = (value: unknown, unsubscribe?: () => void) => void;

export class ContextRequestEvent extends Event {
  readonly context: Context;
  readonly callback: ContextCallback;
  readonly subscribe: boolean;

  constructor(context: Context, callback: ContextCallback, subscribe: boolean) {
    super('context-request', { bubbles: true, composed: true });
    this.context = context;
    this.callback = callback;
    this.subscribe = subscribe;
  }
}

export type ReactiveController = {
  hostConnected?(): void;
  hostDisconnected?(): void;
  hostUpdate?(): void;
  hostUpdated?(): void;
};

export type ReactiveControllerHost = {
  addController(controller: ReactiveController): void;
  removeController?(controller: ReactiveController): void;
  requestRender(): void;
  dispatchEvent(event: Event): boolean;
};

export class ContextProvider {
  readonly host: EventTarget;
  readonly context: Context;
  value: unknown;
  #subscribers = new Map<ContextCallback, () => void>();

  constructor(host: EventTarget, context: Context, initialValue: unknown) {
    this.host = host;
    this.context = context;
    this.value = initialValue;
    host.addEventListener('context-request', (event) =>
      this.#answer(event as ContextRequestEvent),
    );
  }

  setValue(value: unknown): void {
    if (Object.is(value, this.value)) return;
    this.value = value;
    for (const [callback, unsubscribe] of this.#subscribers) callback(value, unsubscribe);
  }

  #answer(event: ContextRequestEvent): void {
    if (event.context !== this.context || event.composedPath()[0] === this.host) return;
    event.stopPropagation();
    if (!event.subscribe) {
      event.callback(this.value);
      return;
    }
    const unsubscribe = () => this.#subscribers.delete(event.callback);
    this.#subscribers.set(event.callback, unsubscribe);
    event.callback(this.value, unsubscribe);
  }
}

export class ContextConsumer implements ReactiveController {
  readonly host: ReactiveControllerHost;
  readonly context: Context;
  value: unknown = undefined;
  #unsubscribe: (() => void) | null = null;

  constructor(host: ReactiveControllerHost, context: Context) {
    this.host = host;
    this.context = context;
    host.addController(this);
  }

  hostConnected(): void {
    const callback: ContextCallback = (value, unsubscribe) => {
      if (unsubscribe && unsubscribe !== this.#unsubscribe) {
        this.#unsubscribe?.();
        this.#unsubscribe = unsubscribe;
      }
      if (Object.is(value, this.value)) return;
      this.value = value;
      this.host.requestRender();
    };
    this.host.dispatchEvent(new ContextRequestEvent(this.context, callback, true));
  }

  hostDisconnected(): void {
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    this.value = undefined;
  }
}

/** Tone inherited by fields inside `<m-tone-context tone="…">`. */
export const toneContext = createContext('tone');

// molaris-context: the community context protocol ("context-request" events), the way Polaris passes settings
// down with contexts such as s-button-context. A provider answers requests from descendants, across shadow
// roots; subscribed consumers receive later values and re-render their host.
//
//   const sizeContext = createContext('size');
//   new ContextProvider(hostElement, sizeContext, 'base');      // provider.setValue('small')
//   const size = new ContextConsumer(hostElement, sizeContext);  // size.value
//
// Hosts are MolarisElements (they call hostConnected/hostDisconnected on their controllers).
// Providers must be defined before their consumers connect; Molaris.define() registers them first.

/** Contexts are compared by identity; Symbol.for keeps one identity even if two copies of Molaris load. */
const createContext = (name) => Symbol.for(`molaris.context.${name}`);

class ContextRequestEvent extends Event {
  constructor(context, callback, subscribe) {
    super('context-request', { bubbles: true, composed: true });
    this.context = context;
    this.callback = callback;
    this.subscribe = subscribe;
  }
}

class ContextProvider {
  #subscribers = new Map(); // callback -> unsubscribe

  constructor(host, context, initialValue) {
    this.host = host;
    this.context = context;
    this.value = initialValue;
    host.addEventListener('context-request', (event) => this.#answer(event));
  }

  setValue(value) {
    if (Object.is(value, this.value)) return;
    this.value = value;
    for (const [callback, unsubscribe] of this.#subscribers) callback(value, unsubscribe);
  }

  #answer(event) {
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

class ContextConsumer {
  #unsubscribe = null;

  constructor(host, context) {
    this.host = host;
    this.context = context;
    this.value = undefined;
    host.addController(this);
  }

  hostConnected() {
    const callback = (value, unsubscribe) => {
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

  hostDisconnected() {
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    this.value = undefined;
  }
}

/** Tone inherited by fields inside <m-tone-context tone="…">. */
const toneContext = createContext('tone');

export { createContext, ContextRequestEvent, ContextProvider, ContextConsumer, toneContext };

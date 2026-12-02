// molaris-tone-context: <m-tone-context tone="…">, a layout-free provider (like s-button-context) that gives
// every Molaris field inside it a tone unless the field sets its own. tone="auto" on a field opts out.
//
//   <m-tone-context tone="magic">
//     <m-select label="Color" indicator>…</m-select>
//     <m-text-field label="Value" tone="auto"></m-text-field>   (not highlighted)
//   </m-tone-context>
import { defineSheet } from './molaris-core.js';
import { MolarisElement } from './molaris-element.js';
import { ContextProvider, toneContext } from './molaris-context.js';

defineSheet('tone-context', () => ':host { display: contents; }');

class MToneContext extends MolarisElement {
  static props = { tone: 'string' };
  static sheets = ['tone-context'];
  static template = '<slot></slot>';

  #provider = new ContextProvider(this, toneContext, '');

  render() {
    // The raw attribute: consumers check that the tone is registered.
    this.#provider.setValue(this.str('tone'));
  }
}

export { MToneContext };

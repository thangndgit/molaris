// molaris-tone-context: <m-tone-context tone="…">, a layout-free provider (like s-button-context) that gives
// every Molaris field inside it a tone unless the field sets its own. tone="auto" on a field opts out.
//
//   <m-tone-context tone="magic">
//     <m-select label="Color" indicator>…</m-select>
//     <m-text-field label="Value" tone="auto"></m-text-field>   (not highlighted)
//   </m-tone-context>
import { defineSheet } from '../../internal/core.js';
import { css, html } from '../../internal/literals.js';
import { MolarisElement } from '../../internal/element.js';
import { ContextProvider, toneContext } from '../../internal/context.js';
import type { PropDef } from '../../internal/props.js';

defineSheet(
  'tone-context',
  () => css`
    :host {
      display: contents;
    }
  `,
);

class MToneContext extends MolarisElement {
  static props: Record<string, PropDef> = { tone: 'string' };
  static sheets = ['tone-context'];
  static template = html`<slot></slot>`;

  #provider = new ContextProvider(this, toneContext, '');

  render(): void {
    // The raw attribute: consumers check that the tone is registered.
    this.#provider.setValue(this.str('tone'));
  }
}

export { MToneContext };

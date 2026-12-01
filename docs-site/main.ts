import { define } from '../src/index';
import { PLAYGROUND_TAG } from './playground.js';

define('m');

// Retain the playground module in the docs bundle (side-effect registration).
if (typeof customElements !== 'undefined' && !customElements.get(PLAYGROUND_TAG)) {
  console.warn(`[molaris docs] <${PLAYGROUND_TAG}> failed to register`);
}

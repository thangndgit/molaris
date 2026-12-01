// molaris-search-field: <m-search-field>, the s-search-field twin: search icon (or `icon`) before the value and
// a clear button while it has a value.
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, lengthProps } from '../../internal/input.js';

class MSearchField extends MolarisInputField {
  static inputType = 'search';
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    icon: 'string',
    ...lengthProps,
  };

  #clear = this.createIconButton('x-circle', 'Clear', () => {
    this.commitValue('');
    this.control.focus();
  });

  constructor() {
    super();
    // Keep focus in the field when the clear button is pressed.
    this.#clear.addEventListener('mousedown', (event) => event.preventDefault());
  }

  prefixContent(): { icon: string; text: string } {
    return { icon: this.str('icon') || 'search', text: '' };
  }

  renderTrailing(trailing: HTMLElement): void {
    if (!this.#clear.isConnected) trailing.append(this.#clear);
    this.#clear.hidden = !this.value || this.flag('read-only') || this.flag('disabled');
  }
}

export { MSearchField };

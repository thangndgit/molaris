// molaris-password-field: <m-password-field>, the s-password-field twin with the show/hide toggle.
import { MolarisInputField, lengthProps } from '@theme/molaris-input';

class MPasswordField extends MolarisInputField {
  static inputType = 'password';
  static props = { ...MolarisInputField.props, ...lengthProps };

  #revealed = false;
  #toggle = this.createIconButton('view', 'Show password', () => {
    this.#revealed = !this.#revealed;
    this.requestRender();
  });

  configureControl(input) {
    input.type = this.#revealed ? 'text' : 'password';
  }

  renderTrailing(trailing) {
    if (!this.#toggle.isConnected) trailing.append(this.#toggle);
    this.#toggle.disabled = this.flag('disabled') || this.flag('read-only');
    this.#toggle.setAttribute('aria-label', this.#revealed ? 'Hide password' : 'Show password');
    this.#toggle.setAttribute('aria-pressed', String(this.#revealed));
    this.#toggle.firstElementChild.setAttribute('type', this.#revealed ? 'hide' : 'view');
  }
}

export { MPasswordField };

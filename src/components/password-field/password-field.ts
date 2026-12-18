// molaris-password-field: <m-password-field>, the s-password-field twin with the show/hide toggle.
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, type ControlElement, lengthProps } from '../../internal/input.js';
import { t } from '../../internal/i18n.js';

class MPasswordField extends MolarisInputField {
  static inputType = 'password';
  static props: Record<string, PropDef> = { ...MolarisInputField.props, ...lengthProps };

  #revealed = false;
  #toggle = this.createIconButton('view', 'Show password', () => {
    this.#revealed = !this.#revealed;
    this.requestRender();
  });

  configureControl(control: ControlElement): void {
    (control as HTMLInputElement).type = this.#revealed ? 'text' : 'password';
  }

  renderTrailing(trailing: HTMLElement): void {
    if (!this.#toggle.isConnected) trailing.append(this.#toggle);
    this.#toggle.disabled = this.flag('disabled') || this.flag('read-only');
    this.#toggle.setAttribute(
      'aria-label',
      this.#revealed
        ? t('passwordField.hidePassword', 'Hide password')
        : t('passwordField.showPassword', 'Show password'),
    );
    this.#toggle.setAttribute('aria-pressed', String(this.#revealed));
    this.#toggle.firstElementChild?.setAttribute('type', this.#revealed ? 'hide' : 'view');
  }
}

export { MPasswordField };

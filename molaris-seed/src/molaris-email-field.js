// molaris-email-field: <m-email-field>, the s-email-field twin (type="email", autocomplete "email").
import { MolarisInputField, lengthProps } from './molaris-input.js';

class MEmailField extends MolarisInputField {
  static inputType = 'email';
  static defaultAutocomplete = 'email';
  static props = { ...MolarisInputField.props, ...lengthProps };
}

export { MEmailField };

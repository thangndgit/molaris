// molaris-email-field: <m-email-field>, the s-email-field twin (type="email", autocomplete "email").
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, lengthProps } from '../../internal/input.js';

class MEmailField extends MolarisInputField {
  static inputType = 'email';
  static defaultAutocomplete = 'email';
  static props: Record<string, PropDef> = { ...MolarisInputField.props, ...lengthProps };
}

export { MEmailField };

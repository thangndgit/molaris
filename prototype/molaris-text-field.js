// molaris-text-field: <m-text-field>, the s-text-field twin (icon, prefix, suffix, accessory slot, counter)
// plus Molaris tone, indicator and loading. Everything else comes from MolarisInputField.
import { MolarisInputField, lengthProps } from '@theme/molaris-input';

class MTextField extends MolarisInputField {
  static props = {
    ...MolarisInputField.props,
    icon: 'string', prefix: 'string', suffix: 'string', ...lengthProps,
  };
}

export { MTextField };

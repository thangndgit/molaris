// molaris-url-field: <m-url-field>, the s-url-field twin (type="url", autocomplete "url", icon/prefix/suffix).
import { MolarisInputField, lengthProps } from '@theme/molaris-input';

class MUrlField extends MolarisInputField {
  static inputType = 'url';
  static defaultAutocomplete = 'url';
  static props = {
    ...MolarisInputField.props,
    icon: 'string', prefix: 'string', suffix: 'string', ...lengthProps,
  };
}

export { MUrlField };

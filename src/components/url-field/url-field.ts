// molaris-url-field: <m-url-field>, the s-url-field twin (type="url", autocomplete "url", icon/prefix/suffix).
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, lengthProps } from '../../internal/input.js';

class MUrlField extends MolarisInputField {
  static inputType = 'url';
  static defaultAutocomplete = 'url';
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    icon: 'string',
    prefix: 'string',
    suffix: 'string',
    ...lengthProps,
  };
}

export { MUrlField };

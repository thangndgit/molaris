// molaris-text-field: <m-text-field>, the s-text-field twin (icon, prefix, suffix, accessory slot, counter)
// plus Molaris tone, indicator and loading. Everything else comes from MolarisInputField.
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, lengthProps } from '../../internal/input.js';

class MTextField extends MolarisInputField {
  static counter = 'end' as const;
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    icon: 'string',
    prefix: 'string',
    suffix: 'string',
    ...lengthProps,
  };
}

export { MTextField };

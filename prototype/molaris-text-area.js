// molaris-text-area: <m-text-area>, the s-text-area twin. Grows with its content from `rows` lines
// (field-sizing), keeps its label at rest on touch screens and shows the max-length counter under the text.
import { MolarisInputField, lengthProps } from '@theme/molaris-input';

class MTextArea extends MolarisInputField {
  static control = 'textarea';
  static floatingLabel = false;
  static counter = 'bottom';
  static props = { ...MolarisInputField.props, rows: { type: 'number', default: 2, min: 1, floor: true }, ...lengthProps };

  configureControl(textarea) {
    const { rows } = this;
    textarea.rows = rows;
    textarea.style.setProperty('--m-rows', String(rows));
  }
}

export { MTextArea };

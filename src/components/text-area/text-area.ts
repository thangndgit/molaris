// molaris-text-area: <m-text-area>, the s-text-area twin. Grows with its content from `rows` lines
// (field-sizing), keeps its label at rest on touch screens and shows the max-length counter under the text.
import type { PropDef } from '../../internal/props.js';
import { MolarisInputField, type ControlElement, lengthProps } from '../../internal/input.js';

class MTextArea extends MolarisInputField {
  static control = 'textarea' as const;
  static floatingLabel = false;
  static counter = 'bottom' as const;
  static props: Record<string, PropDef> = {
    ...MolarisInputField.props,
    rows: { type: 'number', default: 2, min: 1, floor: true },
    ...lengthProps,
  };

  declare rows: number;

  configureControl(control: ControlElement): void {
    const textarea = control as HTMLTextAreaElement;
    const { rows } = this;
    textarea.rows = rows;
    textarea.style.setProperty('--m-rows', String(rows));
  }
}

export { MTextArea };

import { describe, expect, it } from 'vitest';
import { parseNumber, propSpec, toCamel } from './props.js';

describe('props helpers', () => {
  it('toCamel converts kebab attributes', () => {
    expect(toCamel('max-length')).toBe('maxLength');
    expect(toCamel('label-accessibility-visibility')).toBe('labelAccessibilityVisibility');
  });

  it('parseNumber clamps, floors, and falls back to default', () => {
    const spec = propSpec({ type: 'number', default: 2, min: 1, max: 10, floor: true });
    expect(parseNumber(null, spec)).toBe(2);
    expect(parseNumber('', spec)).toBe(2);
    expect(parseNumber('3.9', spec)).toBe(3);
    expect(parseNumber('0', spec)).toBe(1);
    expect(parseNumber('99', spec)).toBe(10);
  });
});

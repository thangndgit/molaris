import { describe, expect, it } from 'vitest';
import { renderLabel } from './field.js';

describe('renderLabel', () => {
  it('appends a critical required asterisk that is aria-hidden', () => {
    const target = document.createElement('span');
    renderLabel(target, 'Title', true);
    expect(target.textContent).toBe('Title *');
    const asterisk = target.querySelector('.required-asterisk');
    expect(asterisk?.getAttribute('aria-hidden')).toBe('true');
    expect(asterisk?.textContent).toBe(' *');
  });

  it('skips the asterisk when not required or label is empty', () => {
    const target = document.createElement('span');
    renderLabel(target, 'Title', false);
    expect(target.querySelector('.required-asterisk')).toBeNull();
    renderLabel(target, '', true);
    expect(target.querySelector('.required-asterisk')).toBeNull();
  });
});

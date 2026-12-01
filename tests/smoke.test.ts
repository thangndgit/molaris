import { describe, expect, it } from 'vitest';
import { VERSION, define, Molaris } from '../src/index';

describe('scaffold smoke', () => {
  it('exposes a semver version string', () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+/);
    expect(Molaris.version).toBe(VERSION);
  });

  it('define() is idempotent and registers m-text-field', () => {
    expect(() => {
      define('m');
      define('m');
    }).not.toThrow();
    expect(customElements.get('m-text-field')).toBeTruthy();
  });

  it('lists built-in tones including magic', () => {
    expect(Molaris.tones).toEqual(
      expect.arrayContaining(['info', 'success', 'warning', 'critical', 'magic']),
    );
  });
});

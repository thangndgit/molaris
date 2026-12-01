import { describe, expect, it } from 'vitest';
import { VERSION, define, Molaris } from '../src/index';

describe('scaffold smoke', () => {
  it('exposes a semver version string', () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+/);
    expect(Molaris.version).toBe(VERSION);
  });

  it('define() is idempotent', () => {
    expect(() => {
      define('m');
      define('m');
    }).not.toThrow();
  });
});

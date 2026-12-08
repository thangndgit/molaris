/** Prop type name or full clamp/default spec (Polaris-style typed props). */
export type PropTypeName = 'string' | 'boolean' | 'number';

export type PropSpec = {
  type: PropTypeName;
  default?: unknown;
  min?: number;
  max?: number;
  floor?: boolean;
};

export type PropDef = PropTypeName | PropSpec;

export const propSpec = (def: PropDef): PropSpec => (typeof def === 'string' ? { type: def } : def);

export function parseNumber(raw: string | null, spec: PropSpec): unknown {
  const n = raw === null || raw.trim() === '' ? Number.NaN : Number(raw);
  if (Number.isNaN(n)) return spec.default;
  let value = spec.floor ? Math.floor(n) : n;
  if (spec.min !== undefined) value = Math.max(spec.min, value);
  if (spec.max !== undefined) value = Math.min(spec.max, value);
  return value;
}

export const toCamel = (s: string): string =>
  s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

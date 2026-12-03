/**
 * Identity tagged templates for CSS and HTML. Runtime behaviour is unchanged; the Vite build
 * plugin minifies only the static parts of these strings in dist (UMD / ESM).
 */
export function css(strings: TemplateStringsArray, ...values: unknown[]): string {
  let out = strings[0] ?? '';
  for (let i = 0; i < values.length; i++) {
    out += String(values[i]) + (strings[i + 1] ?? '');
  }
  return out;
}

export function html(strings: TemplateStringsArray, ...values: unknown[]): string {
  let out = strings[0] ?? '';
  for (let i = 0; i < values.length; i++) {
    out += String(values[i]) + (strings[i + 1] ?? '');
  }
  return out;
}

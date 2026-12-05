import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const docs = resolve(__dirname, 'docs-site');

/** Every generated HTML page under docs-site/ (home, guides, component groups, patterns). */
const htmlPages = readdirSync(docs)
  .filter((name) => name.endsWith('.html'))
  .sort();

const input: Record<string, string> = {
  playground: resolve(docs, 'playground/index.html'),
};
for (const name of htmlPages) {
  const key =
    name === 'index.html' ? 'main' : name.replace(/\.html$/, '').replace(/[^a-zA-Z0-9]+/g, '_');
  input[key] = resolve(docs, name);
}

export default defineConfig({
  root: docs,
  base: './',
  publicDir: resolve(docs, 'public'),
  build: {
    outDir: resolve(__dirname, 'docs-dist'),
    emptyOutDir: true,
    rollupOptions: {
      input,
      treeshake: {
        moduleSideEffects: true,
      },
    },
  },
  server: {
    port: 5173,
  },
});

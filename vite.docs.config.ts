import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const docs = resolve(__dirname, 'docs-site');

export default defineConfig({
  root: docs,
  base: './',
  publicDir: resolve(docs, 'public'),
  build: {
    outDir: resolve(__dirname, 'docs-dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(docs, 'index.html'),
        playground: resolve(docs, 'playground/index.html'),
        gettingStarted: resolve(docs, 'getting-started.html'),
        concepts: resolve(docs, 'concepts.html'),
        components: resolve(docs, 'components.html'),
        changelog: resolve(docs, 'changelog.html'),
      },
      treeshake: {
        moduleSideEffects: true,
      },
    },
  },
  server: {
    port: 5173,
  },
});
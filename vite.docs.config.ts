import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, 'docs-site'),
  base: './',
  publicDir: resolve(__dirname, 'docs-site/public'),
  build: {
    outDir: resolve(__dirname, 'docs-dist'),
    emptyOutDir: true,
    rollupOptions: {
      // Keep custom-element registration and playground define() calls.
      treeshake: {
        moduleSideEffects: true,
      },
    },
  },
  server: {
    port: 5173,
  },
});

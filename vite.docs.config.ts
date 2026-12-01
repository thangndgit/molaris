import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, 'docs-site'),
  publicDir: resolve(__dirname, 'docs-site/public'),
  build: {
    outDir: resolve(__dirname, 'docs-dist'),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
  },
});

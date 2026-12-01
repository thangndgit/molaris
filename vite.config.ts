import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/** CDN / classic script build: single self-registering IIFE → dist/molaris.js */
export default defineConfig({
  build: {
    emptyOutDir: true,
    sourcemap: true,
    minify: 'esbuild',
    target: 'es2022',
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'Molaris',
      formats: ['iife'],
      fileName: () => 'molaris.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        extend: true,
        exports: 'named',
      },
    },
  },
});

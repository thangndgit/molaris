import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { minifyLiteralsPlugin } from './scripts/vite-plugin-minify-literals';

/** Tree-shakeable ESM build → dist/esm/ (preserve modules) */
export default defineConfig({
  plugins: [minifyLiteralsPlugin()],
  build: {
    emptyOutDir: false,
    sourcemap: true,
    minify: false,
    target: 'es2022',
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
    },
    rollupOptions: {
      output: {
        dir: 'dist/esm',
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
});

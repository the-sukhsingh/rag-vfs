import { defineConfig } from 'vite';

/** CDN build: one self-contained, minified IIFE that sets window.Docket. */
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: true,
    target: 'es2020',
    minify: true,
    lib: {
      entry: 'src/cdn.ts',
      formats: ['iife'],
      name: 'DocketSDK',
      fileName: () => 'docket-sdk.js',
    },
  },
});

import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'templates/invoice': 'src/templates/invoice.ts',
    'templates/report': 'src/templates/report.ts',
    'templates/resume': 'src/templates/resume.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  splitting: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  minify: false,
  target: 'es2022',
  outDir: 'dist',
});

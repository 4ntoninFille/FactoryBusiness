import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['src/**/*.spec.ts'] },
  // SWC pour émettre les métadonnées de décorateurs dont Nest a besoin.
  plugins: [swc.vite({ module: { type: 'es6' } })],
});

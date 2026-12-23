import { qwikVite } from '@builder.io/qwik/optimizer';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: 'packages/kit-headless',
  plugins: [qwikVite(), tsconfigPaths({ root: '../../' })],
  test: {
    globals: true,
    include: ['src/**/*.spec.{ts,tsx}'],
  },
});

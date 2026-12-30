import { defineConfig } from 'vitest/config';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  optimizeDeps: { exclude: ['harfbuzzjs'] },
  build: { target: 'esnext' },
  plugins: [react(), {
    name: 'orbit-entry',
    transformIndexHtml: {
      order: 'pre',
      handler: () => readFileSync('source.html', 'utf8'),
    },
  }],
  appType: 'spa',
  test: {
    include: ['shared/**/*.test.ts', 'features/**/*.test.ts'],
    environment: 'jsdom',
    restoreMocks: true,
    clearMocks: true,
  },
});

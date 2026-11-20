import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '~': path.resolve(process.cwd(), 'src'),
    },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'workers/**/*.test.js'],
    exclude: ['e2e/**', 'node_modules/**'],
    environment: 'node',
  },
});

import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

export default defineConfig({
  base: '/pumpen/',
  plugins: [preact()],
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});

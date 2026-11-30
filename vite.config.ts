import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/liftbook/',
  plugins: [
    preact(),
    VitePWA({
      // Updates are applied by src/platform/updates.ts, never during a running workout.
      registerType: 'prompt',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Liftbook',
        short_name: 'Liftbook',
        description: 'Lean strength-training log with per-exercise rest timers.',
        start_url: '/liftbook/',
        scope: '/liftbook/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#111214',
        theme_color: '#111214',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,webmanifest}'],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // launch.test.ts reads styles.css as text; Vitest otherwise replaces CSS with an empty module.
    css: { include: /styles\.css/ },
  },
});

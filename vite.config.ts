/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { contentPlugin } from './vite.content';

// GitHub Pages serves the app under /via-libera/; CI sets VITE_BASE. Local and Tauri builds use '/'.
const base = process.env.VITE_BASE ?? '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    contentPlugin(),
    // PWA details (icons, precache of content/ and figures) are owned by the front-end role.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: {
        name: 'Via Libera',
        short_name: 'Via Libera',
        lang: 'it',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,json}'],
        // the first visit is controlled as soon as the precache is complete (figuresReady, offline journey)
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  test: {
    include: ['tests/{model,store,calibration,ui}/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**'],
    environment: 'node',
    passWithNoTests: true,
    // the engine audit and calibration tests replay whole learner histories; CI runners are slower than a laptop
    testTimeout: 30000,
    coverage: { provider: 'v8', include: ['src/model/**', 'src/store/**'], reporter: ['text', 'html'] },
  },
});

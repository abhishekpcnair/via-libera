/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { contentPlugin } from './vite.content';

// GitHub Pages serves the app under /via-libera/; CI sets VITE_BASE. Local and Tauri builds use '/'.
const base = process.env.VITE_BASE ?? '/';
// About, the error card and the prefilled GitHub report show this. CI sets it from the tag; otherwise package.json.
const appVersion = process.env.VITE_APP_VERSION || (JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }).version;

export default defineConfig({
  base,
  define: { 'import.meta.env.VITE_APP_VERSION': JSON.stringify(appVersion) },
  plugins: [
    react(),
    contentPlugin(),
    // PWA (PLAN v0.5): installable from Edge and Chrome, offline after the first load. start_url, scope and id follow
    // the base path (/via-libera/ on Pages), which is frozen from v0.5.0 (D-25). Icons: tools/make-icons.mjs.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: {
        id: base,
        name: 'Via Libera',
        short_name: 'Via Libera',
        description: 'Free, offline study coach for the Italian driving licence theory exam (Patente B).',
        lang: 'it',
        start_url: base,
        scope: base,
        display: 'standalone',
        // the asphalt of the road strip at the top of every screen; the light ground while the app opens
        theme_color: '#3c4247',
        background_color: '#f4f1ea',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // the QuizPatenteB licence has no extension; About and Licences link to it, offline too. licences/*.txt: the
        // third-party licence texts the Licences page links to (OFL, Apache 2.0, MIT notices)
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,json,txt}', 'content/LICENSE-*'],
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

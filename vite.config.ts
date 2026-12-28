import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // The service worker is registered from src/main.tsx on the web only. The Android APK ships its own assets,
      // so a precache service worker there can serve an old bundle after an app update.
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons/maskable.svg'],
      manifest: {
        id: '/',
        name: 'OranjeSprint — Dutch in 90 days',
        short_name: 'OranjeSprint',
        description:
          'Personal Dutch learning app (A0 → B1+) with FSRS, visual grammar, AI roleplay and audio.',
        lang: 'en',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        launch_handler: { client_mode: 'navigate-existing' },
        prefer_related_applications: false,
        // Fullscreen hides the Android status bar when the PWA is installed; standalone is the fallback.
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'portrait',
        theme_color: '#FF9600',
        background_color: '#131F24',
        categories: ['education', 'productivity'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
        screenshots: [
          {
            src: 'screenshots/home-narrow.png',
            sizes: '540x1080',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'Today\'s Dutch lesson on the path',
          },
          {
            src: 'screenshots/home-wide.png',
            sizes: '1280x800',
            type: 'image/png',
            form_factor: 'wide',
            label: 'OranjeSprint on a wide screen',
          },
        ],
        shortcuts: [
          {
            name: 'Today\'s lesson',
            short_name: 'Lesson',
            description: 'Open your daily Dutch lesson',
            url: '/?tab=home',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
          },
          {
            name: 'Arcade',
            short_name: 'Arcade',
            description: 'Play quick Dutch word games',
            url: '/?tab=arcade',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
          },
          {
            name: 'Speak',
            short_name: 'Speak',
            description: 'Practise Dutch speaking with AI',
            url: '/?tab=speak',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
          },
          {
            name: 'Insights',
            short_name: 'Insights',
            description: 'See your streak, XP and word progress',
            url: '/?tab=insights',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['motion'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});

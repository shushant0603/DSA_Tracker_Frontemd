import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const isDevelopmentServer = command === 'serve'

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: isDevelopmentServer ? 'script' : 'auto',
        devOptions: { enabled: true, disableRuntimeConfig: true },
        includeAssets: [
          'favicon.svg',
          'icons/apple-touch-icon.png',
          'icons/icon-192.png',
          'icons/icon-512.png',
          'icons/icon-maskable-512.png',
          'click.mp3',
          'sound.mp3',
        ],
        manifest: {
          id: '/',
          name: 'DSA Tracker',
          short_name: 'DSA Tracker',
          description: 'Track your DSA practice, revisions, and interview preparation.',
          theme_color: '#345b49',
          background_color: '#f7f8f6',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          categories: ['education', 'productivity'],
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          clientsClaim: !isDevelopmentServer,
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,json,mp3}'],
          navigateFallbackDenylist: [/^\/api\//],
        },
      }),
    ],
  }
})

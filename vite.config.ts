import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.svg', 'icons/icon-512.svg'],
      manifest: {
        name: '星际远征：呦呦与来奇的航天探索',
        short_name: '星际远征',
        description: '呦呦舰长与太空小狗来奇的航天数理化互动电影系列（2.0 旗舰版）',
        lang: 'zh-CN',
        theme_color: '#030712',
        background_color: '#030712',
        display: 'standalone',
        orientation: 'any',
        start_url: './',
        scope: './',
        icons: [
          {
            src: './icons/icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
          {
            src: './icons/icon-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        // 仅预缓存轻量的代码、图标与小图；绝不预缓存且绝不拦截 .mp4 视频流，避免破坏 iOS Safari 206 Range 请求
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,jpg,jpeg,webp}'],
        globIgnores: ['**/assets/videos/**', '**/assets/audio/**'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        runtimeCaching: [
          {
            // 仅缓存语音 MP3 与海报图；.mp4 视频完全不进 Service Worker，直接走原生 HTTP 字节流
            urlPattern: ({ url }: { url: URL }) =>
              url.pathname.includes('/assets/audio/') ||
              url.pathname.includes('/assets/expedition/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'expedition-media-v3',
              expiration: {
                maxEntries: 120,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    target: 'es2020',
  },
});

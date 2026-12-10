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
        // 仅预缓存轻量的代码、图标与小图，绝不把大体积 MP4 视频塞进首屏 precache，保证 iPad 秒开
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,jpg,jpeg,webp}'],
        globIgnores: ['**/assets/videos/**', '**/assets/audio/**'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        runtimeCaching: [
          {
            // 视频走原生 HTTP Range 流式按需播放，彻底避免 iOS Safari 206 Range 缓存卡顿
            urlPattern: ({ url }: { url: URL }) => url.pathname.includes('/assets/videos/'),
            handler: 'NetworkOnly',
          },
          {
            // 语音 MP3 与海报图按需 CacheFirst 离线缓存
            urlPattern: ({ url }: { url: URL }) =>
              url.pathname.includes('/assets/audio/') ||
              url.pathname.includes('/assets/expedition/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'expedition-media-v2',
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

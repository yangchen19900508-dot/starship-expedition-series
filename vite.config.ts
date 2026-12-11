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
        description: '呦呦舰长与太空小狗来奇的航天数理化互动电影系列（第1-2集 旗舰版）',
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
        // 仅预缓存极轻量核心壳（JS/CSS/HTML/SVG，约 500KB），避免 iPad 弱网安装 SW 因大图超时卡死在旧版
        // 绝不预缓存且绝不拦截 .mp4 视频流，避免破坏 iOS Safari 206 Range 请求
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2}'],
        globIgnores: ['**/assets/videos/**', '**/assets/audio/**', '**/assets/expedition/**'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            // 语音 MP3 走 CacheFirst（小文件稳定不变）
            urlPattern: ({ url }: { url: URL }) => url.pathname.includes('/assets/audio/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'expedition-audio-v4',
              expiration: {
                maxEntries: 160,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            // 海报与分镜关键帧走 StaleWhileRevalidate，秒开且自动后台更新
            urlPattern: ({ url }: { url: URL }) => url.pathname.includes('/assets/expedition/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'expedition-images-v4',
              expiration: {
                maxEntries: 60,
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

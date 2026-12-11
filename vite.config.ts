import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 注意：刻意不使用 Service Worker（PWA 仅保留 manifest.webmanifest 实现 iPad 全屏主屏幕 App）。
// 原因：iOS/iPadOS Safari 的 AVFoundation <video> 206 Range 请求在存在 SW fetch 钩子时极易异常，
// 且 SW precache 会导致主屏幕全屏模式难以刷新到最新版本。
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
  },
});

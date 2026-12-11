import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './index.css';

// 主动清理早期版本旧 CacheStorage，防止 iPad Safari 残留旧缓存或 MP4 缓存
if (typeof window !== 'undefined' && 'caches' in window) {
  const legacyCaches = new Set([
    'expedition-media-assets',
    'expedition-media-v2',
    'expedition-media-v3',
  ]);
  window.caches
    .keys()
    .then((keys) => {
      keys.forEach((key) => {
        if (legacyCaches.has(key)) {
          window.caches.delete(key).catch(() => {});
        }
      });
    })
    .catch(() => {});
}

// 监听新版 Service Worker 接管事件：iPad 主屏幕全屏 App 无刷新键时也能自动秒切最新版
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
}

// 注册轻量 PWA Service Worker（仅预缓存壳代码，绝不拦截 .mp4 视频流），切回前台自动检查更新
registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;
    const checkUpdate = () => {
      registration.update().catch(() => {});
    };
    checkUpdate();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkUpdate();
      }
    });
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

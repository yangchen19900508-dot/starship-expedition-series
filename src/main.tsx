import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './index.css';

// 主动清理早期版本可能缓存了 MP4 导致 iPad Safari Range 206 失败的旧 CacheStorage
if (typeof window !== 'undefined' && 'caches' in window) {
  window.caches
    .keys()
    .then((keys) => {
      keys.forEach((key) => {
        if (key === 'expedition-media-assets' || key === 'expedition-media-v2') {
          window.caches.delete(key).catch(() => {});
        }
      });
    })
    .catch(() => {});
}

// 注册 PWA 离线 Service Worker（新版绝不拦截任何 .mp4 视频流）
registerSW({ immediate: true });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

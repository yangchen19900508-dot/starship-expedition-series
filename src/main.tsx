import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// 彻底清理并注销任何早期版本遗留的 Service Worker 与 CacheStorage：
// 确保 iPad Safari 原生 <video> 206 Range 字节流零拦截，且每次打开均自动加载最新版本。
if (typeof window !== 'undefined') {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => {
        regs.forEach((reg) => {
          reg.unregister().catch(() => {});
        });
      })
      .catch(() => {});
  }
  if ('caches' in window) {
    window.caches
      .keys()
      .then((keys) => {
        keys.forEach((key) => {
          window.caches.delete(key).catch(() => {});
        });
      })
      .catch(() => {});
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

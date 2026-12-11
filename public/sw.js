// 自毁清理脚本：彻底卸载早期 PWA Service Worker 并清空旧缓存，
// 防止 iOS/iPadOS Safari 因 SW fetch 钩子破坏 <video> 206 Range 流式播放或锁死旧版本。
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      } catch (_) {}
      try {
        await self.registration.unregister();
      } catch (_) {}
      try {
        const clients = await self.clients.matchAll({ type: 'window' });
        clients.forEach((client) => {
          if (client.url && 'navigate' in client) {
            client.navigate(client.url);
          }
        });
      } catch (_) {}
    })(),
  );
});

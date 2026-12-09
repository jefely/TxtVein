/* TxtVein PWA shell. Keep the single-file app available offline. */
const CACHE = 'txtvein-shell-v3.0.0';
const SHELL = [
  './TxtVein.html',
  './manifest.webmanifest',
  './assets/icons/txtvein-ve-192.png',
  './assets/icons/txtvein-ve-512.png',
  './assets/icons/apple-touch-icon-ve.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // 逐个缓存并吞掉单个失败：addAll 只要有一个 404 就让整次安装失败，
    // 而安装失败 = 浏览器判定站点不可安装（manifest 写得再对也没用）。
    await Promise.all(SHELL.map((url) => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(event.request).then((hit) => (
      hit || (event.request.mode === 'navigate' ? caches.match('./TxtVein.html') : undefined)
    )))
  );
});

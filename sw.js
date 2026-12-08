// 簡易離線快取：靜態資源 stale-while-revalidate；報價 / 匯率 API 一律走網路
const CACHE = 'jizhang-v6';
const NO_CACHE_HOSTS = ['api.finmindtrade.com', 'open.er-api.com', 'www.googleapis.com', 'accounts.google.com', 'script.google.com', 'script.googleusercontent.com'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (NO_CACHE_HOSTS.includes(url.hostname)) return;
  const isHtml = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      if (isHtml) {
        try {
          const res = await fetch(req);
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        } catch (err) {
          return (await cache.match(req)) || Response.error();
        }
      }
      const cached = await cache.match(req);
      const network = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});

// Online: always get the newest version. Offline: use the saved copy.
const CACHE = 'petal-live';
const FILES = ['./', './index.html', './petal-pages.html', './icon.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(
    FILES.map(f => c.add(new Request(f, {cache: 'reload'}))))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('petal-') && k !== CACHE)
      .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(e.request.url, {cache: 'no-cache'});
      if (fresh.ok) {
        await cache.put(e.request, fresh.clone());
        return fresh;
      }
    } catch (err) {}
    return (await cache.match(e.request, {ignoreSearch: true}))
      || Response.error();
  })());
});

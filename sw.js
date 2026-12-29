// Only job: show a friendly page when there is no internet.
// Pages and questions are always fetched fresh, so updates reach students at once.
const CACHE = 'eb-offline-v1';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(['/offline.html', '/images/app/icon-192.png'])));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/offline.html')));
  } else if (url.pathname === '/images/app/icon-192.png') {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
  }
});

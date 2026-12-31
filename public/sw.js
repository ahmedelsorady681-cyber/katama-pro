const CACHE_NAME = 'katama-shell-v1';
const DATA_CACHE = 'katama-data-v1';
const APP_SHELL = ['/', '/index.html', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  const isDataRequest = requestUrl.pathname.includes('/rest/') || requestUrl.pathname.includes('/auth/');
  const isAssetRequest = event.request.destination === 'script'
    || event.request.destination === 'style'
    || event.request.destination === 'image'
    || event.request.destination === 'font';

  if (isDataRequest) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok && !requestUrl.pathname.includes('/auth/')) {
            const copy = response.clone();
            caches.open(DATA_CACHE).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || new Response(JSON.stringify({ data: [], error: 'offline' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        })))
    );
    return;
  }

  if (isAssetRequest || requestUrl.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match('/index.html')))
    );
  }
});

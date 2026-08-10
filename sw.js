const CACHE_NAME = 'ascent-pwa-v1';
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./assets/ascent-app-background.png",
  "./assets/ICC_BEGINNER_GUIDE_CONCISE.txt",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/favicon-32.png",
  "./assets/guide/step-1-photo-one-buy.png",
  "./assets/guide/step-1-photo-two-sell.png",
  "./assets/guide/step-3-photo-one-bulliish.png",
  "./assets/guide/step-3-photo-two-bearish.png",
  "./assets/guide/step-4-photo-one-buy-ind.png",
  "./assets/guide/step-4-photo-one-sell-ind.png",
  "./assets/guide/step-5-photo-one-buy-cor.png",
  "./assets/guide/step-5-photo-one-sell-cor.png",
  "./assets/guide/step-6-photo-one-buy-invalid.png",
  "./assets/guide/step-6-photo-one-sell-invalid.png",
  "./assets/guide/step-7-photo.png",
  "./assets/guide/step-8-photo.png",
  "./assets/guide/step-9-photo.png",
  "./assets/guide/step-10-photo.png"
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      }).catch(() => caches.match('./index.html'));
    })
  );
});

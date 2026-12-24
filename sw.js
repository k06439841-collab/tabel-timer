/* ==========================================================================
   BATCOMPUTER PLANNER — Service Worker (Offline-First PWA)
   © 2026 Kareem Hesham
   ========================================================================== */

const CACHE_NAME = 'kareem-batplanner-pwa-v14';
const CORE_ASSETS = [
  './',
  './index.html',
  './apple-touch-icon.png',
  './css/style.css',
  './js/data.js',
  './js/effects.js',
  './js/vision.js',
  './js/app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/apple-touch-icon.png',
  './icons/apple-splash-1170x2532.png',
  './icons/cover-1200x630.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept Gemini AI API calls (always live network)
  if (url.hostname.includes('generativelanguage.googleapis.com')) {
    return;
  }

  // Same-origin app shell: Stale-While-Revalidate for fast load + fresh updates + full offline support
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            }
            return res;
          })
          .catch(() => cached || caches.match('./index.html'));

        return cached || networkFetch;
      })
    );
    return;
  }

  // External CDN assets (Google Fonts / Bootstrap Icons): Cache-first fallback for offline
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
    })
  );
});

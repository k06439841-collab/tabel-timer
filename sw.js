/* ==========================================================================
   BATCOMPUTER PLANNER — Service Worker (Offline-First PWA)
   © 2026 Kareem Hesham
   ========================================================================== */

const CACHE_NAME = 'kareem-batplanner-pwa-v42';
const CORE_ASSETS = [
  './',
  './index.html',
  './apple-touch-icon.png',
  './css/style.css?v=42',
  './js/data.js?v=42',
  './js/i18n.js?v=42',
  './js/cloud.js?v=42',
  './js/effects.js?v=42',
  './js/vision.js?v=42',
  './js/study.js?v=42',
  './js/app.js?v=42',
  './sounds/batman-clock.mp3',
  './sounds/pixel-click.mp3',
  './sounds/flip-clack.mp3',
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

  // Never intercept Gemini AI, Supabase, or HTTP Range audio streams (required for smooth iOS/Safari MP3 playback)
  if (
    url.hostname.includes('generativelanguage.googleapis.com') ||
    url.hostname.includes('supabase.co') ||
    req.headers.has('range')
  ) {
    return;
  }

  // Same-origin app shell: Network-First bypassing HTTP cache so updates appear immediately on Safari/PWA
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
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

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./index.html');
    })
  );
});

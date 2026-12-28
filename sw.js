/* กระเป๋ารอด — offline service worker */
const CACHE = 'krapao-rod-2026-12-28.3';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.css',
  './fonts.css',
  './manifest.webmanifest',
  './fonts/inter-400_900-latin.woff2',
  './fonts/mali-500-thai.woff2',
  './fonts/mali-500-latin.woff2',
  './fonts/mali-600-thai.woff2',
  './fonts/mali-600-latin.woff2',
  './fonts/mali-700-thai.woff2',
  './fonts/mali-700-latin.woff2',
  './fonts/noto-sans-thai-400_900-thai.woff2',
  './fonts/noto-sans-thai-400_900-latin.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './js/store.js',
  './js/mascot.js',
  './js/scenes.js',
  './js/tools.js',
  './js/pages.js',
  './js/campus.js',
  './js/more.js',
  './js/shell.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('krapao-rod-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      const network = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});

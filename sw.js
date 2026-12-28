// Wallet Tracker Service Worker
// Bump APP_CACHE_VERSION whenever the app shell changes.
const APP_CACHE_VERSION = '2026-12-20.2';
const CACHE_PREFIX = 'wallet-cache-';
const CACHE_NAME = `${CACHE_PREFIX}${APP_CACHE_VERSION}`;
const RUNTIME_CACHE = 'wallet-runtime-v1';
const SHARE_CACHE = 'wallet-share-v1';
const CORE_ASSETS = ['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./lucian-cover.svg','./jsQR.min.js','./qrcode.js'];
const CORE_URLS = new Set(CORE_ASSETS.map(path => new URL(path,self.registration.scope).href));
const APP_URL = new URL('./index.html',self.registration.scope).href;
const FONT_HOSTS = new Set(['fonts.googleapis.com','fonts.gstatic.com']);
const shareKey = name => new URL('./' + name,self.registration.scope).href;

async function handleShareRequest(request){
  // PWA share target (POST multipart/form-data): keep the shared file in Cache Storage,
  // redirect to the app, and let the page pick it up from there.
  let title = '', text = '', url = '', file = null, filename = '';
  try {
    const form = await request.formData();
    const field = name => { const value = form.get(name); return typeof value === 'string' ? value : ''; };
    title = field('title'); text = field('text'); url = field('url');
    const candidate = form.get('slip') || form.get('file') || form.get('files');
    if (candidate && typeof candidate !== 'string' && typeof candidate.arrayBuffer === 'function') {
      file = candidate;
      filename = candidate.name || 'shared-slip';
    }
  } catch {
    const params = new URL(request.url).searchParams;
    title = params.get('title') || ''; text = params.get('text') || ''; url = params.get('url') || '';
  }
  await caches.delete(SHARE_CACHE);
  const cache = await caches.open(SHARE_CACHE);
  await cache.put(shareKey('__shared_meta__'), new Response(JSON.stringify({title,text,url,hasFile:!!file,filename}), {
    headers: {'Content-Type':'application/json'}
  }));
  if (file) {
    await cache.put(shareKey('__shared_file__'), new Response(file, {
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'X-File-Name': encodeURIComponent(filename)
      }
    }));
  }
  const target = new URL('./index.html?action=shared', self.registration.scope).href;
  return Response.redirect(target, 303);
}

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(CORE_ASSETS))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method === 'POST' && url.origin === self.location.origin &&
      url.pathname === new URL(APP_URL).pathname && url.searchParams.get('action') === 'share') {
    event.respondWith(handleShareRequest(request));
    return;
  }
  if (request.method !== 'GET') return;

  // Cache Google Fonts (stylesheet + font files) so fonts still render offline after the first load.
  if (FONT_HOSTS.has(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok || response.type === 'opaque') await cache.put(request,response.clone()).catch(() => {});
        return response;
      } catch {
        return Response.error();
      }
    })());
    return;
  }

  url.search = '';
  if (!CORE_URLS.has(url.href)) return;
  event.respondWith((async () => {
    // Keep the cached app shell versioned as a unit. Mixing a new HTML page with
    // an older set of cached assets can break a launch while offline.
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) {
        // Refresh the cached copy so a same-version deploy is not stuck on old assets offline.
        await cache.put(url.href,response.clone()).catch(() => {});
        return response;
      }
      return (await cache.match(url.href)) || (request.mode === 'navigate' && await cache.match(APP_URL)) || response;
    } catch {
      return (await cache.match(url.href)) || (request.mode === 'navigate' && await cache.match(APP_URL)) || Response.error();
    }
  })());
});

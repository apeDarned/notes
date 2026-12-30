// Network first, so updates arrive at once; the saved copy opens the app offline.
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open('notes-app').then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith(fetch(request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open('notes-app').then(c => c.put(request, copy))); }
    return r;
  }).catch(() => caches.open('notes-app').then(c => c.match(request, { ignoreSearch: true }))));
});

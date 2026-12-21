// The app opens without network (candles still need it) and updates itself.
// VERSION and FILES are filled in by iphone/build.mjs. Prices are never cached.
const CACHE = 'tradedesk-2.9.0-7f60c641';
const FILES = ["./","./assets/index-B1vwLDvT.css","./assets/index-D4BZJREB.js","./icon.png","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Only this app's caches: other apps share the same github.io address.
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('tradedesk-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    // Page: the newest one when the network answers quickly, the saved one otherwise.
    const page = new URL('./', self.registration.scope).href;
    e.respondWith(fetch(page, { cache: 'no-cache', signal: AbortSignal.timeout(3000) })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r; })
      .catch(async () => (await caches.match(page)) ?? Response.error()));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit ?? fetch(e.request)));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow('./'))));
});

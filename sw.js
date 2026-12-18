// Mohalla Development App: lets the app open with no signal once it has been opened online.
// The page, settings and data model are fetched fresh whenever there is a connection (so changes go live
// as before) and kept as a copy for offline use. The data itself is kept by Firestore, not here.
const CACHE = 'mohalla-app-v1';
const SHELL = ['./', 'config.js', 'schema.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Fresh from the network, falling back to the saved copy when offline or after 6 seconds without an answer
function networkFirst(req, key) {
  key = key || req;
  return caches.open(CACHE).then(cache => new Promise(resolve => {
    let done = false;
    const finish = r => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => cache.match(key).then(finish), 6000);
    fetch(req).then(res => { clearTimeout(timer); if (res.ok) cache.put(key, res.clone()); finish(res); })
      .catch(() => { clearTimeout(timer); cache.match(key).then(r => finish(r || Response.error())); });
  }));
}
// Saved copy first, for files whose address changes with every version (Firebase, fonts, libraries)
function cacheFirst(req) {
  return caches.open(CACHE).then(cache => cache.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
    return res;
  })));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.startsWith('/__/')) return; // Firebase sign-in pages
    if (req.mode === 'navigate') return e.respondWith(networkFirst(req, './'));
    if (/\/(config|schema)\.js$|manifest\.webmanifest$/.test(url.pathname)) return e.respondWith(networkFirst(req));
    if (/\/(vendor|icons)\//.test(url.pathname)) return e.respondWith(cacheFirst(req));
    return;
  }
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) return e.respondWith(cacheFirst(req));
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(cacheFirst(req));
});

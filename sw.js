const CACHE_NAME = 'balya-gurukul-v13-complete';
const CORE = [
  './index.html',
  './manifest.json',
  './logo.png',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './images/books/gita.jpg',
  './images/books/ramayana.jpg',
  './images/books/mahabharata.jpg',
  './images/books/shiva_purana.jpg',
  './images/books/garuda_purana.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url || '';
  if (url.includes('googleapis.com') || url.includes('gstatic.com') || url.includes('firebaseio.com')) {
    return;
  }
  if (e.request.mode === 'navigate' || url.endsWith('.html') || url.endsWith('.json')) {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          if (r && r.status === 200) {
            const cp = r.clone();
            caches.open(CACHE_NAME).then(ca => ca.put(e.request, cp));
          }
          return r;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(c => c || fetch(e.request).then(r => {
      if (r && r.status === 200) {
        const cp = r.clone();
        caches.open(CACHE_NAME).then(ca => ca.put(e.request, cp));
      }
      return r;
    }).catch(() => c))
  );
});

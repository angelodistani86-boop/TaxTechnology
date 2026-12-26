const PREFIX = 'ciccios-';
const CACHE = PREFIX + 'v1';
const ASSETS = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

/* Le cache sono comuni a tutto il dominio: si toccano solo quelle di questo gioco */
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  /* I link d'invito hanno tutti un codice diverso: in cache va una sola copia della pagina */
  const key = req.mode === 'navigate' ? './' : req;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
        return res;
      })
      .catch(() => caches.open(CACHE).then(c => c.match(key)).then(r => r || Response.error()))
  );
});

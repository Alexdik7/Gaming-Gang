// Formwerk – Offline-Speicher. CACHE bei jeder Änderung erhöhen.
const CACHE = 'formwerk-v2';
const FILES = ['./', 'index.html', 'style.css', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'js/app.js', 'js/anim.js', 'js/exercises.js', 'js/plans.js', 'js/stats.js', 'js/store.js', 'img/list.json'];
const IMG = 'formwerk-bilder-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== IMG).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
  // Übungsfotos im Hintergrund nachladen, damit im Studio ohne Netz alles da ist
  fetch('img/list.json').then((r) => r.json()).then(async (l) => { const c = await caches.open(IMG); for (const f of l) { const u = 'img/ex/' + f; if (!(await c.match(u))) { try { const r = await fetch(u); if (r.ok) await c.put(u, r); } catch (x) { return; } } } }).catch(() => {});
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/img/ex/')) { e.respondWith(caches.open(IMG).then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok) c.put(e.request, n.clone()); return n; })))); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((n) => { if (n.ok) { const k = n.clone(); caches.open(CACHE).then((c) => c.put(e.request, k)); } return n; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});

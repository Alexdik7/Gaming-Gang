// Krautkiez – Offline-Cache. Bei jeder Änderung CACHE erhöhen.
const CACHE = 'krautkiez-v59';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'js/main.js', 'js/sim.js', 'js/view.js', 'js/data.js', 'js/music.js', 'js/fx.js', 'js/shopart.js', 'js/people.js', 'js/props.js', 'js/north.js', 'js/thumbs.js', 'models/mensch.bin', 'lib/three.module.min.js'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // Netz zuerst (Updates kommen sofort an), Cache als Rückfall für offline
  e.respondWith(fetch(r, { cache: 'no-cache' }).then((res) => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(r, c)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then((h) => h || caches.match('index.html'))));
});

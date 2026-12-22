// Offline-Cache. Bei JEDER Änderung an Spieldateien CACHE erhöhen, neue Dateien in FILES eintragen.
const CACHE = 'mechablast-v5';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'lib/three.module.min.js', 'assets/parts.bin',
  'js/main.js', 'js/config.js', 'js/save.js', 'js/data/robots.js', 'js/data/enemies.js', 'js/data/waves.js', 'js/data/maps.js', 'js/data/workshop.js', 'js/sim/world.js',
  'js/render/build.js', 'js/render/robots.js', 'js/render/enemies.js', 'js/render/fx.js', 'js/render/mapview.js', 'js/render/stage.js', 'js/render/view.js', 'js/render/showcase.js',
  'js/audio/audio.js', 'js/ui/hud.js', 'js/ui/menu.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mechablast-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Code zuerst aus dem Netz (Updates kommen sofort an), sonst aus dem Cache (offline spielbar)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

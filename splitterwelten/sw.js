// Offline-Cache. Bei JEDER Änderung CACHE erhöhen, neue Dateien in FILES eintragen.
const CACHE = 'splitterwelten-v5';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'lib/three.module.min.js', 'lib/peerjs.min.js', 'js/netz/netz.js', 'js/netz/zusammen.js', 'js/main.js', 'js/config.js', 'js/save.js', 'js/audio.js', 'js/abenteuer.js', 'js/bauen.js', 'js/hof.js', 'js/data/hof.js', 'js/sim/hof.js', 'js/ui/bau.js', 'js/render/planbild.js', 'js/sim/bauplan.js', 'js/data/plaene.js', 'js/data/blocks.js', 'js/data/dinge.js', 'js/data/wesen.js', 'js/sim/regeln.js', 'js/sim/wesen.js', 'js/render/dinge.js', 'js/render/tiere.js', 'js/ui/werk.js', 'js/world/noise.js', 'js/world/gen.js', 'js/world/mesh.js', 'js/world/worker.js', 'js/world/welt.js', 'js/sim/koerper.js', 'js/render/texturen.js', 'js/render/licht.js', 'js/render/figur.js', 'js/ui/eingabe.js', 'js/ui/hud.js', 'js/ui/menue.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('splitterwelten-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

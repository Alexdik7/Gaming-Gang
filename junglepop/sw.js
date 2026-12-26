// Offline-Cache. Bei JEDER Änderung an Spieldateien CACHE erhöhen, neue Dateien in FILES eintragen.
const CACHE = 'junglepop-v14';
const FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'lib/three.module.min.js', 'assets/gels.webp', 'assets/cards.jpg', 'assets/karten.jpg', 'assets/title.jpg', 'assets/lilita.woff2', 'assets/nunito800.woff2',
  'js/main.js', 'js/config.js', 'js/save.js', 'js/audio.js', 'js/data/endformen.js', 'js/data/erfahrung.js', 'js/data/gels.js', 'js/data/heroes.js', 'js/data/laden.js', 'js/data/wald.js', 'js/data/map.js', 'js/data/regeln.js', 'js/data/rounds.js', 'js/data/towers.js', 'js/data/helfer.js', 'js/data/wissen.js', 'js/sim/world.js', 'js/sim/helfer.js', 'js/sim/laden.js', 'js/sim/wald.js', 'js/render/kit.js', 'js/render/monkeys.js', 'js/render/monkeys2.js', 'js/render/monkeys3.js', 'js/render/monkeys4.js', 'js/render/monkeys5.js', 'js/render/monkeys6.js', 'js/render/monkeys7.js', 'js/render/monkeys8.js', 'js/render/monkeys9.js', 'js/render/wald.js', 'js/render/laden.js', 'js/render/helden.js', 'js/render/helfer.js', 'js/render/landschaft.js', 'js/render/see.js', 'js/render/technik.js', 'js/render/stage.js', 'js/render/himmel.js', 'js/render/fx.js', 'js/render/view.js', 'js/ui/hud.js', 'js/ui/tips.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('junglepop-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Zuerst aus dem Netz (Updates kommen sofort an), sonst aus dem Cache (offline spielbar)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

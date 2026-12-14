// Offline-Cache für die Tischrunde. Bei jeder Änderung an App-Dateien CACHE erhöhen!
const CACHE = 'tischrunde-v6';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'lib/peerjs.min.js',
  'js/main.js', 'js/net.js', 'js/room.js', 'js/sfx.js', 'js/fx.js', 'js/games/index.js', 'js/games/slf.js', 'js/games/wuerfel.js', 'js/games/mau.js', 'js/games/max.js', 'js/ui2.js', 'js/games/mm.js', 'js/games/spion.js', 'js/ui3.js', 'js/games/schwimmen.js', 'js/games/ludo.js', 'js/games/quiz.js', 'js/games/quiz_data.js', 'js/ui5.js', 'js/ui4.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('tischrunde')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Erst Netz (damit Updates sofort ankommen), sonst Cache. Nur gute Antworten werden gespeichert.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});

// Offline-Cache für Mythara. Bei jeder Änderung CACHE erhöhen, neue Dateien in FILES eintragen!
const CACHE = 'mythara-v1.82.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.png',
  'js/main.js', 'js/engine.js', 'js/art/px.js', 'js/art/tiles.js', 'js/art/haus.js', 'js/art/halle.js', 'js/art/boden.js', 'js/art/stube.js', 'js/art/actors.js', 'js/art/beasts.js', 'js/art/icons.js',
  'js/world/maps.js', 'js/world/world.js', 'js/ui/ui.js', 'js/data/data.js', 'js/data/mon.js', 'js/story/story.js', 'js/battle/battle.js', 'js/battle/moves_fx.js', 'js/battle/vfx.js', 'js/battle/bg.js', 'js/story/kap1b.js', 'js/story/kap2.js', 'js/story/kap2b.js', 'js/story/kap3.js', 'js/story/kap3b.js', 'js/story/nachspiel.js', 'js/story/extras.js', 'js/story/arena.js', 'js/story/hallen.js', 'js/ui/learn.js', 'js/battle/duo.js', 'js/battle/rules.js', 'js/world/wx.js', 'js/world/feld.js', 'js/world/moor.js', 'js/world/geheim.js', 'js/world/leben.js', 'js/world/marken.js', 'js/world/kanten.js', 'js/world/dienste.js', 'js/world/routen.js', 'js/world/durchgang.js', 'js/ui/laden.js', 'js/ui/pflege.js', 'js/world/hege.js', 'js/world/beeren.js', 'js/world/rueck.js', 'js/world/weg.js', 'js/data/ysmar_data.js', 'js/world/ysmar.js', 'js/world/ysmar2.js', 'js/world/ysmar3.js', 'js/world/ysmar4.js', 'js/world/ysmar5.js', 'js/world/ysmar6.js', 'js/world/solmere.js', 'js/world/solmere2.js', 'js/world/solmere3.js', 'js/world/solmere4.js', 'js/world/solmere5.js', 'js/world/solmere6.js', 'js/data/solmere_data.js', 'js/data/moor_data.js', 'js/audio/music.js', 'js/ui/team.js', 'js/ui/menu.js', 'js/intro.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const put = res => { if (res.ok && res.type === 'basic') { const c2 = res.clone(); caches.open(CACHE).then(c => c.put(e.request, c2)); } return res; };
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(put).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

// Service Worker von Krautkiez (Grauhaven) – Vorlage.
// tools/sw-bau.mjs ersetzt die beiden Platzhalter und schreibt das Ergebnis als sw.js in den Ausgabeordner.
// Regeln (docs/OFFLINE.md):
//  - eine Version = ein Cache; alles kommt zuerst aus dem Cache
//  - der Wechsel auf eine neue Version passiert nur auf Befehl der Seite (nach dem Sichern)
//  - gelöscht werden nur eigene alte Caches; fremde Spiele auf demselben Ursprung bleiben unberührt
//  - ein von außen geleerter Cache wird ausgehalten: Netz und wieder ablegen
//  - der Spielstand liegt nie im Cache (er liegt in IndexedDB)
const VERSION = "628de7894ae0";
const FILES = ["assets/LIZENZEN.md","assets/figuren/anim.glb","assets/figuren/ankunft.glb","assets/figuren/benno.glb","assets/figuren/figuren.json","assets/figuren/mo.glb","assets/figuren/paula.glb","assets/figuren/spieler_a.glb","assets/figuren/spieler_c.glb","assets/fonts/OFL-BarlowCondensed.txt","assets/fonts/OFL-Inter.txt","assets/fonts/barlow-condensed-latin-600-normal.woff2","assets/fonts/barlow-condensed-latin-700-normal.woff2","assets/fonts/inter-latin-400-normal.woff2","assets/fonts/inter-latin-500-normal.woff2","assets/fonts/inter-latin-600-normal.woff2","assets/fonts/inter-latin-700-normal.woff2","assets/fonts/inter-latin-ext-400-normal.woff2","assets/fonts/inter-latin-ext-500-normal.woff2","assets/fonts/inter-latin-ext-600-normal.woff2","assets/fonts/inter-latin-ext-700-normal.woff2","assets/index-6-BSEezK.css","assets/index-bQdT22Ip.js","assets/logo.svg","icons/icon-180.png","icons/icon-192.png","icons/icon-512-maskable.png","icons/icon-512.png","index.html","manifest.webmanifest"];
const PRE = 'grauhaven-';
const CACHE = PRE + VERSION;
// Tatsächlicher Projektpfad – nichts fest verdrahtet, läuft unter jedem Unterpfad.
const ROOT = new URL('./', self.location.href);
const adresse = (f) => new URL(f, ROOT).href;
const BEKANNT = new Set(FILES.map(adresse));
const START = adresse('index.html');
// Diese Dateien müssen immer frisch aus dem Netz kommen.
const NIE = new Set([adresse('sw.js'), adresse('version.json')]);
// 'reload' umgeht den HTTP-Cache: sonst landet beim Update die alte Datei im neuen Cache.
const frisch = (liste) => liste.map((u) => new Request(u, { cache: 'reload' }));

// Alles oder nichts: fehlt eine Datei, scheitert die Installation und die alte Version bleibt. Kein skipWaiting.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(frisch(FILES.map(adresse)))));
});

// Nur eigene alte Caches löschen – niemals die anderer Spiele.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((namen) => Promise.all(namen.filter((n) => n.startsWith(PRE) && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

async function fehlende(c) {
  const offen = [];
  for (const u of BEKANNT) if (!(await c.match(u))) offen.push(u);
  return offen;
}

// Zählt, was vom Spielpaket im Cache liegt; Fehlendes wird vorher einmal nachgeladen.
async function pruefen() {
  const c = await caches.open(CACHE);
  const offen = await fehlende(c);
  for (const u of offen) {
    try {
      const res = await fetch(new Request(u, { cache: 'reload' }));
      if (res && res.ok) await c.put(u, res);
    } catch (_) { /* ohne Netz bleibt die Lücke – die Antwort meldet sie ehrlich */ }
  }
  const rest = offen.length ? (await fehlende(c)).length : 0;
  return { type: 'pruefung', version: VERSION, vorhanden: BEKANNT.size - rest, erwartet: BEKANNT.size };
}

self.addEventListener('message', (e) => {
  const art = e.data && typeof e.data === 'object' ? e.data.type : e.data;
  if (art === 'apply') { self.skipWaiting(); return; }
  if (art === 'pruefen') {
    const ziel = (e.ports && e.ports[0]) || e.source;
    const lauf = pruefen()
      .catch(() => ({ type: 'pruefung', version: VERSION, vorhanden: 0, erwartet: BEKANNT.size }))
      .then((antwort) => { if (ziel) ziel.postMessage(antwort); });
    if (e.waitUntil) e.waitUntil(lauf);
  }
});

async function antworten(req) {
  const c = await caches.open(CACHE);
  const seite = req.mode === 'navigate';
  const treffer = await c.match(seite ? START : req, { ignoreSearch: true });
  if (treffer) return treffer;
  // Cache von außen geleert (fremder Service Worker, Speicherdruck): Netz und wieder ablegen.
  const res = await fetch(seite ? new Request(START, { cache: 'reload' }) : req);
  if (res && res.ok && res.type === 'basic') {
    const u = new URL(req.url);
    const ziel = seite ? START : u.origin + u.pathname;
    if (BEKANNT.has(ziel)) await c.put(ziel, res.clone()).catch(() => undefined);
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  // Nur der eigene Geltungsbereich; alles andere geht unangetastet durch.
  if (u.origin !== ROOT.origin || !u.pathname.startsWith(ROOT.pathname)) return;
  if (NIE.has(u.origin + u.pathname)) return;
  e.respondWith(antworten(req));
});

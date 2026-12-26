# Technik-Lehren für den Neubau (Etappe 1)

Quellen: `.claude/skills/game-studio/references/{ios-webapp,performance,release-qa}.md`, `beastforge/`, `krautkiez/` (Classic), `junglepop/`, `mechablast/`, `CLAUDE.md`.
**[R]** = in diesem Repo erprobt (Datei:Zeile). **[W]** = Plattformwissen zu WebKit/Pages, hier nie am Gerät gemessen – vor der Abnahme auf dem iPhone prüfen.
Ehrlicher Stand: Alle Spielstände im Repo liegen in `localStorage`; IndexedDB nutzt nur `formwerk/js/docs.js:2-3` (iPhone ungetestet). Die Bildrate auf dem iPhone wurde bei keinem 3D-Spiel gemessen. Ein Service Worker mit gehashten Dateien ist hier neu.

## 1 iPhone-Web-App – Checkliste
### Anzeige
- [ ] `<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">` [R `krautkiez/index.html:5`]. Safari ignoriert `user-scalable` teils → zusätzlich `gesturestart` abbrechen [R `krautkiez/js/main.js:109`].
- [ ] `apple-mobile-web-app-capable=yes`, `…-status-bar-style=black-translucent`, `…-title`, `apple-touch-icon` 180×180 PNG ohne Transparenz; Manifest `display: standalone`, `start_url: "./"`, `scope: "./"` [R `krautkiez/manifest.webmanifest`]. Alle Verweise in `index.html` ohne führenden `/`.
- [ ] Höhe nie allein aus `100vh`/`100dvh`/`innerHeight`: im Standalone-Modus kam die Größe verspätet oder falsch. Lösung `appSize()` [R `beastforge/js/render/stage.js:6-16`]: im Standalone-Modus `screen.width/height` nach Ausrichtung, Ergebnis als `--appW/--appH`; CSS `html,body{height:100%;height:var(--appH,100%)}` [R `beastforge/style.css:10`]. Wurzel und Canvas `position:fixed; inset:0`.
- [ ] Mehrfach nachmessen: bei `resize`, `orientationchange`, `visualViewport.resize`, `pageshow` und Rückkehr in den Vordergrund jeweils sofort und nach 100/350/800/1500 ms, davor `scrollTo(0,0)` [R `beastforge/js/main.js:35-38`, `krautkiez/js/main.js:631-633`].
- [ ] Safe-Area als Variablen `--st/--sb/--sl/--sr = env(safe-area-inset-*, 0px)` [R `krautkiez/style.css:1`]; jede HUD-Kante rechnet damit. Hochformat: oben 47–59 px, unten 34 px [W]. Nichts Antippbares in den untersten 20 px + `--sb`.
- [ ] Keine Orientierungssperre, kein Fullscreen-API auf dem iPhone (Manifest `orientation` wirkt nicht). Hochformat ist Pflicht, Querformat darf nicht brechen: eigenes Layout oder Dreh-Hinweis mit Auto-Pause (Beastforge `#turn`). Test 844×390 [R `krautkiez/tools/e2e.cjs:104`].
- [ ] Abschalten: `*{-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}` [R `krautkiez/style.css:2`], `html,body{overflow:hidden;overscroll-behavior:none}`, Canvas `touch-action:none`, Knöpfe `touch-action:manipulation`, Listen `touch-action:pan-y;overscroll-behavior:contain`. Dokument-`touchmove` mit `{passive:false}` abbrechen, außer in Scroll-Behältern [R `krautkiez/js/main.js:110`]. Textfelder: Ausnahme `user-select:text`, Schrift ≥ 16 px (sonst zoomt iOS beim Fokus) [W], danach `blur()`.
### Eingabe
- [ ] Nur Pointer-Events. Steuerknüppel an `pointerId` binden, `setPointerCapture`, `pointercancel` wie `pointerup` behandeln (iOS-Systemgesten) [R `krautkiez/js/main.js:71-87,106`]. Tippen = < 9 px Weg und < 300 ms [R `:89`]. Aktionsknopf mit eigenen Hörern inkl. `pointerleave`, damit Laufen und Aktion gleichzeitig gehen [R `:113-114`].
- [ ] Elemente, die oft neu gebaut werden, auf `pointerdown` hören lassen, nicht auf `click` (Krautkiez v2.6, Inventar-Chips). HUD nur bei geändertem Wert neu bauen (Mechablast `panelSig`). Geht ein Fenster unter dem Finger auf: kurze Tipp-Sperre (Beastforge v0.17 `.fresh`/`guard`).
- [ ] Keine Endlos-Transform-Animation auf antippbaren Knöpfen (Browser-Test hängt, Tischrunde v0.5); Leuchten nur über `box-shadow`/`opacity`. `:active`-Transform nie auf Elemente mit eigenem `translate` (Formwerk v0.4).
- [ ] `navigator.vibrate` gibt es nicht → Rückmeldung nur über Bild und Ton. Tippfläche ≥ 44×44 pt.
### Ton
- [ ] Nur WebAudio. `AudioContext` erst im Handler der ersten Geste anlegen [R `krautkiez/js/main.js:640`]; bei jedem `pointerdown` `if (ctx.state !== 'running') ctx.resume()` [R `beastforge/js/audio.js:6,22`] – iOS kennt zusätzlich `interrupted` nach Anruf/Siri [W].
- [ ] `visibilitychange`: versteckt → `suspend()`, sichtbar → `resume()` und Zeitbasis neu setzen (`last = performance.now()`) [R `krautkiez/js/main.js:634`; Baubuch Z. 986].
- [ ] Vor dem Anlegen `navigator.audioSession.type` setzen: `'playback'` = Ton trotz Stummschalter, stoppt fremde Musik [R `beastforge/js/audio.js:8`, 4 Spiele]; `'ambient'` = mischt, achtet den Stummschalter [R `tischrunde/js/sfx.js:13`]. Einmal entscheiden; Repo-Standard ist `playback`.
### Speichern (IndexedDB in Safari)
- [ ] Speicher gilt je Origin `alexdik7.github.io`, nicht je Ordner – 14 Spiele teilen ihn. Eindeutige Namen: Datenbank `grauhaven`, Schlüssel `gh.*`, Cache `grauhaven-*`. Kontingent und `persist` gelten für alle gemeinsam.
- [ ] Die Home-Bildschirm-App hat eigenen Speicher, getrennt von Safari [R `ios-webapp.md:29`] → auf dem Titelbild vor Spielbeginn darauf hinweisen; Export/Import als JSON (Baubuch Z. 996) ist der einzige Weg hinüber.
- [ ] Verdrängung [W]: Im Safari-Reiter löscht ITP beschreibbaren Speicher nach 7 Nutzungstagen ohne Besuch; installierte Apps sind ausgenommen. Bei Platzmangel räumt iOS ganze Origins ohne Dauerrecht. Darum bei der ersten Sicherung aus einer Geste `await navigator.storage?.persist?.()`; Safari ≥ 17 entscheidet ohne Nachfrage (installierte App → meist ja). `persisted()` und `estimate()` im Optionen-Bild zeigen; bei `false` oder wenig Platz Export empfehlen.
- [ ] Eine Sicherung = eine Transaktion. Daten vorher fertig sammeln; in der Transaktion kein `await` auf Fremdes (`fetch`, Timer) – sie schließt sich sonst selbst (`TransactionInactiveError`) [W].
- [ ] Erfolg erst bei `tx.oncomplete` melden [R `formwerk/js/docs.js:3`], bei `onabort/onerror` keine Erfolgsmeldung (Baubuch Z. 992); `QuotaExceededError` → Exporthinweis.
- [ ] Zwei Generationen: Revision N schreiben und Zeiger `meta.current` in derselben Transaktion umsetzen, N−1 behalten; beim Laden prüfen (schemaVersion, Prüfsumme), sonst N−1.
- [ ] Auslöser: nach jedem bestätigten Befehl, dazu `visibilitychange` (hidden) und `pagehide` [R `krautkiez/js/main.js:634-635`]. `beforeunload` kommt auf iOS kaum. iOS friert die Seite Sekunden nach dem Verstecken ein → dort nur den kleinen Zustand schreiben, nie auf den Abschluss angewiesen sein.
- [ ] [W] Die Verbindung kann nach langem Hintergrund abreißen („Connection to Indexed Database server lost“) → bei `db.onclose` oder Fehler neu öffnen und einmal wiederholen; `db.onversionchange = () => db.close()`. Nur einfache Objekte/`ArrayBuffer` ablegen, keine Klassen, keine Blobs. Öffnen schlägt fehl (privater Modus) → im Speicher weiterspielen, deutlich warnen, Export anbieten.

## 2 Service Worker für Vite (Hash-Dateien, `base: './'`)
Was bisher gilt: Code Netz-zuerst mit `cache:'no-cache'`, große Dateien Cache-zuerst, `skipWaiting()` schon bei `install`, Neuladen bei `controllerchange` nur im Menü [R `beastforge/sw.js:15-23`, `beastforge/js/main.js:179-184`]. Teuer gelernt (v0.36.1): ohne `cache:'reload'` landet beim Update die alte Datei im neuen Cache [R `beastforge/sw.js:14`].
Für Grauhaven passt das nicht: Netz-zuerst würde eine neue `index.html` mit neuen Hash-Dateien mitten in die laufende Sitzung holen – ohne Sicherung, mit ungeprüftem Offline-Paket. Regel: **eine Version = ein Cache, Cache-zuerst für alles, Versionswechsel nur durch Aktivierung nach der Sicherung.**
Falle im Repo: 10 von 14 `sw.js` löschen bei `activate` alle fremden Caches des Origins (z. B. `krautkiez/sw.js:6`, `beastforge/sw.js:16`; nur cats, junglepop, mechablast und tischrunde filtern nach Präfix). Grauhaven darf nur `grauhaven-*` löschen und muss einen von außen geleerten Cache aushalten.
**Bau:** kleines Vite-Plugin (`closeBundle`) liest `dist/` und schreibt `dist/sw.js` aus einer Vorlage mit `VERSION` (Paketversion + Hash der Dateiliste) und `FILES` (alle Dateien relativ, mit `'./'`, ohne `sw.js`), dazu `dist/version.json`. Beide bleiben ohne Hash im Namen.

```js
// sw.js (Vorlage) – ROOT = tatsächlicher Projektpfad, nichts fest verdrahtet
const VERSION = '__V__', PRE = 'grauhaven-', CACHE = PRE + VERSION, FILES = __FILES__, ROOT = new URL('./', location).pathname;
const fresh = fs => fs.map(f => new Request(f, { cache: 'reload' }));
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(fresh(FILES)))));  // alles oder nichts, KEIN skipWaiting
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('message', e => {
  if (e.data === 'apply') self.skipWaiting();                // nur auf Befehl der Seite, nach der Sicherung
  if (e.data === 'check') e.waitUntil(caches.open(CACHE).then(async c => {
    const miss = async () => { const m = []; for (const f of FILES) if (!(await c.match(f))) m.push(f); return m; };
    const m = await miss(); if (m.length) await c.addAll(fresh(m)).catch(() => {});
    e.source.postMessage({ version: VERSION, offline: !(await miss()).length });
  }));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(ROOT)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);                      // Cache von außen geleert → Netz und wieder ablegen
    if (res.ok && res.type === 'basic') c.put(e.request, res.clone());
    return res;
  }));
});
```
```ts
// src/session/update.ts – VERSION ist eine Bau-Konstante (Vite `define`)
const sw = navigator.serviceWorker, hadCtl = !!sw.controller;       // Erstinstallation: nie neu laden
const reg = await sw.register('./sw.js', { scope: './', updateViaCache: 'none' });
const look = () => reg.update().catch(() => {});
look(); document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
const ready = () => { if (reg.waiting && hadCtl) app.updateReady(); };  // nur Marke setzen, nichts erzwingen
ready(); reg.addEventListener('updatefound', () => { const w = reg.installing;
  w?.addEventListener('statechange', () => { if (w.state === 'installed') ready(); }); });
export async function applyUpdate() {
  if (!reg.waiting || sessionStorage.getItem('gh.upd') === VERSION) return;      // Schleifen-Schutz
  if (app.inSession && !(await storage.saveNow())) return app.toast('Sichern fehlgeschlagen – Update verschoben');
  sessionStorage.setItem('gh.upd', VERSION); app.lockInput();
  sw.addEventListener('controllerchange', () => location.reload(), { once: true });
  reg.waiting.postMessage('apply');
}
```

| Lage | Verhalten |
|---|---|
| Kaltstart, Titelbild, kein Stand geladen | `applyUpdate()` sofort, einmal neu laden |
| Laufendes Spiel | Marke „Update bereit“ im Pause-/Handy-Menü; nie in Mission, Dialog oder Szene. Knopf → `saveNow()` → `apply` |
| Rückkehr aus dem Hintergrund | nur `reg.update()` und Marke |
| „Offline bereit“ | erst nach Antwort `offline: true` auf `check` (Baubuch Z. 996) |
| Neue Version liest alten Stand | Migration auf einer Kopie, Original bleibt |

Gründe: Die installierte App lebt tagelang als eine einzige eingefrorene Seite; ein wartender Worker wird ohne `apply` nie aktiv, und bloßes Neuladen aktiviert ihn nicht [W]. `reg.update()` bei jeder Rückkehr ist Pflicht [R `beastforge/js/main.js:182`]. Pages liefert alles mit `max-age=600` → `updateViaCache:'none'` und `cache:'reload'`. Fehlt beim Vorladen eine Datei, scheitert `install` ganz und die alte Version bleibt – gewollt. Etappe 1 ohne `import()`-Nachladeteile bauen, dann gibt es keine verwaisten Hash-Dateien.
Test: Chromium erlaubt Worker auf `localhost` – Version 1 bauen und laden, Version 2 darüber bauen, `reg.update()`, prüfen: alte Seite läuft weiter, Marke da, nach `applyUpdate()` neue Version und derselbe Spielstand. Alle übrigen Browser-Tests mit `serviceWorkers: 'block'`.

## 3 three.js auf dem iPhone
| Thema | Startwert | Erfahrung im Repo |
|---|---|---|
| Pixelverhältnis | `min(devicePixelRatio, 1.5)`, Stufen 1,5 → 1,25 → 1,0 (Baubuch Z. 1013). Bei 393×852 pt: 0,75 statt 3,0 Mio. Pixel | Krautkiez begann bei 2 und musste Auto-Absenken nachrüsten: `krautkiez/js/view.js:572,581-587`, Auslöser `main.js:606` (dt > 25 ms über 3 s). Beastforge: `stage.js:71`, `main.js:127-128` (Mittel > 27 ms, 8 s Sperre). Junglepop fest 1,5: `junglepop/js/render/stage.js:11` |
| Kantenglättung | `antialias: true` bei ≤ 1,5; nach dem Start nicht mehr änderbar | `performance.md:23`: nie bei 2. Turbofieber ohne: `turbofieber/js/main.js:39` |
| Schatten | 1 Richtungslicht, Karte 1024, enger Kasten ±15 m um die Figur; bei Engpass zuerst Reichweite, dann aus. Punktlichter nie mit Schatten. Innenräume (Wohnung, Laden, Treppenhaus): Schattenlicht aus, dunkle Scheibe unter Figuren | Krautkiez 2048 + PCFSoft, auf 1024 gesenkt: `view.js:231-239,585`; Kasten folgt dem Bild: `view.js:578` |
| Lichter | höchstens 3 bewegte Punktlichter; Anzahl konstant halten (ein Wechsel übersetzt alle Shader neu), nur die Stärke ändern | drei wandern zu den nächsten Laternen: `krautkiez/js/view.js:242,899-902` |
| Zeichenaufrufe | Budget 300 (Baubuch Z. 1011), Ziel für den Block ≤ 150; Schattenwerfer zählen doppelt | Starre Teile je Material verschmelzen: `bake()` `krautkiez/js/props.js:18`, `bakeStatic()` `beastforge/js/render/toon.js:200`. Danach nicht mehr einzeln beweglich → Türen, Schubladen, Umschlag, Töpfe vorher ausnehmen |
| Instancing | Fenster, Laternen, Kisten, Töpfe, Blätter, Straßen-Deko als `InstancedMesh` | Pools sofort mit Null-Matrizen füllen, sonst schwarzer Würfel im Ursprung (`mechablast/js/render/fx.js:53,109`) |
| Materialien | je Oberflächenart eines, geteilt; nie `clone()` je Objekt; Farbvarianten über Vertex-/Instanzfarbe; wenig Transparenz, Laub mit `alphaTest` | Muster über Weltkoordinaten gekachelt (`tex(kind)`/`GKIND`, Krautkiez v5.0); Kleidung im Shader statt Material je Teil (`krautkiez/js/people.js:43`) |
| Texturen | Flächen ≤ 1024², höchstens ein Atlas 2048², Zweierpotenz, Mipmaps, Anisotropie ≤ 4. 2048² RGBA ≈ 22 MB Grafikspeicher; iOS beendet die Seite bei Druck ohne Meldung [W] | Canvas-Texturen einmal erzeugen. Referenzbilder nie unverkleinert bündeln |
| Nachbearbeitung | keine in Etappe 1; Leuchten über additive Scheiben | ACES-Tonemapping getestet und verworfen (Krautkiez v5.0); Beastforge-Bloom rechnet in halber Auflösung und braucht Sonderregeln (`stage.js:75`, v0.57) |
| Aufräumen, Kontextverlust | bei Zellen-/Modellwechsel `dispose()` für Geometrie, Material, Textur, Geteiltes markieren. `webglcontextlost` → `preventDefault`, Pause, Hinweis, nach Sicherung neu laden | Speicherleck Beastforge v0.61.1: `toon.js:241`, `assets.js:19`. Kontext: `beastforge/js/render/stage.js:58`, `junglepop/js/main.js:138` |
| Schleife, Tiefe | Logik 1/30 s fest, Bild interpoliert, `dt ≤ 0,05`, keine Objekte je Bild anlegen. Bodenlagen ≥ 0,02 m auseinander, near 0,3 / far ≤ 200 | `performance.md:4-5`; Krautkiez v1.6: Fläche unter y −0,02 war unsichtbar |

Messen: Im Testmodus `renderer.info.render.calls/triangles` anzeigen [R `beastforge/js/main.js:139`]. Im Headless-Browser sind nur diese beiden Zahlen belastbar (3–10× langsamer als ein iPhone, `performance.md:31`). Bildrate nur am Gerät: `?dev`-Anzeige einbauen und den Nutzer um ein Bildschirmfoto bitten.

## 4 Testmuster (Headless, 4 CPU-Kerne)
Testzugang `window.GH` nur mit `?test`: `ready`, `step(sek)` (feste 1/30-Schritte ohne Zwischenbilder, danach genau ein Bild), `cmd(befehl)` (derselbe geprüfte Weg wie die Eingabe), `state()`, `tp(x, z)`, `info()`, `save()`. Im Testmodus läuft die Simulation nicht von selbst weiter und der Seed ist fest. Krautkiez lässt die Echtzeit mitlaufen; dort scheitert die Übergabe im Test gelegentlich an einem Passanten (CLAUDE.md, v1.3). Namen wie `geldCent` unten sind Platzhalter.

```js
// tools/e2e.cjs – npm run build && node tools/e2e.cjs [Bildordner]   (playwright 1.63 liegt global, nicht installieren)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '../dist'), BASE = '/Gaming-Gang/krautkiez/', OUT = process.argv[2];
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);   // eigener Server: stirbt nicht zwischen Aufrufen
  if (!u.startsWith(BASE)) return r.writeHead(404).end();                                      // prüft nebenbei den Unterpfad
  const f = path.join(DIST, u.slice(BASE.length) || 'index.html');
  fs.readFile(f, (e, d) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }).end(d)); });
let b; (async () => {
  await new Promise(ok => srv.listen(0, ok)); const url = `http://localhost:${srv.address().port}${BASE}?test`;
  b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });   // EIN Browser, EINE Seite
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const p = await ctx.newPage(), errs = [], ok = (c, m) => { if (!c) throw new Error(m); };
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  p.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));           // fängt absolute Pfade und falsche Schreibweise
  await p.goto(url); await p.waitForFunction(() => window.GH?.ready, null, { timeout: 60000 });
  const shot = async n => { await p.evaluate(() => GH.step(0)); if (OUT) await p.screenshot({ path: `${OUT}/${n}.png`, timeout: 30000, animations: 'disabled' }); };
  await p.tap('#start'); await p.evaluate(() => GH.step(2)); await shot('01-wohnung');
  // … M01–M06: Hauptweg über echte Knöpfe (p.tap), Aufbau über GH.cmd/GH.tp, Zeit nur über GH.step
  await p.evaluate(() => { GH.cmd({ t: 'DeliverSample' }); GH.cmd({ t: 'DeliverSample' }); });   // doppelt senden
  ok((await p.evaluate(() => GH.state().geldCent)) === 9300, 'M06 zahlt genau einmal');
  const i = await p.evaluate(() => GH.info()); ok(i.calls <= 300 && i.triangles <= 200000, 'Budget ' + JSON.stringify(i));
  await p.evaluate(() => GH.save()); await p.reload(); await p.waitForFunction(() => window.GH?.ready);
  ok((await p.evaluate(() => GH.state().geldCent)) === 9300, '93 € nach Neustart');
  await p.setViewportSize({ width: 844, height: 390 }); await shot('90-quer');                 // weitere Größen nacheinander
  ok(!errs.length, 'Fehler: ' + errs.join(' | ')); console.log('e2e ok');
})().catch(e => { console.error('FEHLER', e.message); process.exitCode = 1; }).finally(async () => { await b?.close(); srv.close(); });
```
- Nie in Echtzeit auf Spielfortschritt warten; `waitForTimeout` nur für CSS-Übergänge ≤ 600 ms [R `krautkiez/js/main.js:659` `KK.step`, Turbofieber `TF.step`]. Ohne Grafikkarte keine Zwischenbilder zeichnen [R `junglepop/js/main.js:175`, `junglepop/js/render/stage.js:36`].
- `nproc` = 4: ein Fenster zur Zeit; Größen 390×844, 375×667, 430×932, 844×390 nacheinander. Aufteilen in `PART=` nur versetzt starten (Krautkiez v6.0, `mechablast/tools/e2e.cjs:33`). Bau, Unit-Tests und Browser nie gleichzeitig.
- Den ganzen Lauf in einem Bash-Aufruf im Vordergrund, `timeout` bis 360000 ms – Hintergrundprozesse sterben (Mythara W2.5/W3.2).
- Bildschirmfotos immer mit `timeout` [R `junglepop/tools/e2e.cjs:7`]; hängende Animationen per `animations: 'disabled'` oder Style abschalten (Krautkiez v2.9). Nie auf ein `evaluate`-Versprechen warten, das erst beim Schließen eines Bildschirms fertig wird (Mythara v1.75). Prüfen über Zustand, nicht über Pixel.
- Reihenfolge: `tsc --noEmit` → `vitest` (Domäne ohne DOM, Speicher mit `fake-indexeddb`) → `vite build` → e2e → Bildbogen einmal ansehen (`release-qa.md:3-10`).

## 5 GitHub Pages
- Pages liefert den Zweig `main` unverändert aus; es gibt keinen Bau-Workflow (nur `.github/workflows/android.yml`). Der fertige Vite-Ordner muss also eingecheckt werden. `grauhaven-src/` samt `referenz/` (16 MB) wäre nach einem Commit ebenfalls öffentlich abrufbar – bewusst entscheiden.
- Zielordner vor der ersten Installation festlegen: Das Home-Symbol und sein Spielstand hängen an der Adresse [W]. `krautkiez/` ist Classic und tabu; `outDir` nie dorthin, `emptyOutDir` nur auf den eigenen Ordner. Baubuch Z. 985 verlangt nur den Test unter `/Gaming-Gang/krautkiez/` (siehe `BASE` oben).
- `.nojekyll` liegt im Wurzelordner (0 Byte) – nicht löschen; sonst fehlen Dateien und Ordner mit `_` am Anfang, die Vite erzeugen kann.
- Groß-/Kleinschreibung zählt (`referenz/Bilder`, `Daten`, `.jpg`). In `public/` nur Kleinbuchstaben, keine Umlaute, keine Leerzeichen. Keine absoluten Pfade: im Code `import.meta.env.BASE_URL + 'assets/…'` oder `new URL('./x', import.meta.url)`; Schriften lokal über `@fontsource`. Der Test oben meldet jede 404.
- Hub-Verweis mit Schrägstrich am Ende (`href="ordner/"`, Muster `index.html:33-47`). Pages kennt keinen Ersatz für fehlende Seiten: keine Pfad-Navigation in der App.
- Cache: alles mit `max-age=600`, eigene Header gibt es nicht. Nach dem Push 30–60 s Deploy, dann bis 10 min alter Stand → `version.json?t=<Zeit>` abfragen statt raten. Alte Hash-Dateien verschwinden mit jedem Deploy (siehe Abschnitt 2).
- Deploy hängt mit „Timeout reached“ → neuer Push, notfalls leerer Commit; kein `gh run rerun` (`release-qa.md:24-30`). Prüfen: `gh run list -R Alexdik7/Gaming-Gang -L 3`.
- Grenzen: Datei < 100 MB, Seite ≤ 1 GB; `.git` hat schon 188 MB → Modelle und Texturen klein halten, gleiche Inhalte behalten denselben Hash-Namen.

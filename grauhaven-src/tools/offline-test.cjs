// Rauchtest für Offline und Update im echten Browser (Chromium über Playwright).
//   node tools/offline-test.cjs <ausgabeordner> [port]   prüft den fertigen Build (vorher: vite build, node tools/sw-bau.mjs <ordner>)
//   node tools/offline-test.cjs --probe [port]           baut ein Mini-Paket im Temp-Ordner und prüft zusätzlich den Versionswechsel
// Der Ordner wird wie bei GitHub Pages unter dem Unterpfad /Gaming-Gang/grauhaven/ ausgeliefert.
// Ablauf: laden → warten, bis der Worker das ganze Paket meldet → Netz aus (Browser offline UND Server stumm) → neu laden
// → Start ohne Netzfehler → Netz an, eigenen Cache von außen löschen → neu laden → Paket wieder vollständig.
// Ende mit Code 0 nur, wenn jede Prüfung bestanden ist.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PRE = '/Gaming-Gang/grauhaven/';
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.wasm': 'application/wasm' };

function ladePlaywright() {
  for (const ort of ['playwright', '/opt/node22/lib/node_modules/playwright', '/opt/node-tools/node_modules/playwright']) {
    try { return require(ort); } catch (_) { /* nächsten Ort versuchen */ }
  }
  throw new Error('Playwright fehlt. Global installieren: npm i -g playwright && npx playwright install chromium');
}

/** Statischer Server unter dem Unterpfad; stumm = jede Verbindung wird sofort gekappt (Netz weg). */
function starteServer(root, port) {
  const s = { stumm: false, abrufe: 0, server: null };
  s.server = http.createServer((req, res) => {
    if (s.stumm) { req.socket.destroy(); return; }
    s.abrufe++;
    const u = decodeURIComponent((req.url || '/').split('?')[0]);
    if (!u.startsWith(PRE)) { res.writeHead(404); res.end('nicht gefunden'); return; }
    let f = path.join(root, u.slice(PRE.length));
    if (!f.startsWith(root)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    fs.readFile(f, (err, buf) => {
      if (err) { res.writeHead(404); res.end('nicht gefunden'); return; }
      // wie GitHub Pages: zehn Minuten HTTP-Cache – der Worker muss das mit cache:'reload' umgehen
      res.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
      res.end(buf);
    });
  });
  return new Promise((ok, fehler) => { s.server.once('error', fehler); s.server.listen(port, '127.0.0.1', () => ok(s)); });
}

/** Fragt in der Seite den aktiven Worker nach dem Paket. */
const FRAGE = async () => {
  const reg = await navigator.serviceWorker.getRegistration('./');
  const w = (reg && reg.active) || null;
  if (!w || w.state !== 'activated') return null;
  return await new Promise((fertig) => {
    const k = new MessageChannel();
    const t = setTimeout(() => fertig(null), 8000);
    k.port1.onmessage = (e) => { clearTimeout(t); fertig(e.data); };
    w.postMessage({ type: 'pruefen' }, [k.port2]);
  });
};

async function warteAufPaket(seite, sek) {
  const ende = Date.now() + sek * 1000;
  let letzte = null;
  while (Date.now() < ende) {
    letzte = await seite.evaluate(FRAGE).catch(() => null);
    if (letzte && letzte.erwartet > 0 && letzte.vorhanden === letzte.erwartet) return letzte;
    await seite.waitForTimeout(400);
  }
  return letzte;
}

async function lauf() {
  const args = process.argv.slice(2);
  const probe = args[0] === '--probe' || args.length === 0;
  const port = Number(args[1] || 8197);
  const hilfen = await import('./sw-probe.mjs');
  const bau = await import('./sw-bau.mjs');
  let root;
  if (probe) { root = hilfen.probeOrdner(hilfen.probePaket('eins')); bau.baue(root); } else root = path.resolve(args[0]);
  if (!fs.existsSync(path.join(root, 'sw.js'))) throw new Error('Im Ordner fehlt sw.js – erst „node tools/sw-bau.mjs ' + root + '“ ausführen.');

  const ergebnis = [];
  const pruefe = (name, ok, mehr) => { ergebnis.push(ok); console.log((ok ? 'OK     ' : 'FEHLER ') + name + (mehr ? '  (' + mehr + ')' : '')); };
  const srv = await starteServer(root, port);
  const adresse = 'http://127.0.0.1:' + port + PRE;
  const { chromium } = ladePlaywright();
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const kontext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const seite = await kontext.newPage();
    const fehler = { netz: [], seite: [], status: [] };
    seite.on('requestfailed', (r) => fehler.netz.push(r.url().replace(adresse, './') + ' – ' + (r.failure() ? r.failure().errorText : '?')));
    seite.on('pageerror', (e) => fehler.seite.push(String(e.message || e)));
    seite.on('response', (r) => { if (r.status() >= 400) fehler.status.push(r.status() + ' ' + r.url().replace(adresse, './')); });
    const leer = () => { fehler.netz.length = 0; fehler.seite.length = 0; fehler.status.length = 0; };
    const sauber = () => fehler.netz.length + fehler.seite.length + fehler.status.length === 0;
    const liste = () => [...fehler.netz, ...fehler.seite, ...fehler.status].slice(0, 4).join(' | ');

    // 1 Erstes Laden, fremder Cache eines anderen Spiels liegt schon da
    await seite.goto(adresse, { waitUntil: 'load' });
    await seite.evaluate(async () => { const c = await caches.open('krautkiez-v59'); await c.put('./fremd.txt', new Response('fremdes Spiel')); });
    const paket = await warteAufPaket(seite, 90);
    pruefe('Worker meldet das ganze Spielpaket im Cache', !!paket && paket.vorhanden === paket.erwartet && paket.erwartet > 0, paket ? paket.vorhanden + ' von ' + paket.erwartet + ', Version ' + paket.version : 'keine Antwort');
    const bereich = await seite.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration('./'); return r ? new URL(r.scope).pathname : ''; });
    pruefe('Geltungsbereich ist der Projektpfad', bereich === PRE, bereich);
    const namen1 = await seite.evaluate(() => caches.keys());
    pruefe('eigener Cache heißt grauhaven-<kennung>, fremder Cache steht noch', !!paket && namen1.includes('grauhaven-' + paket.version) && namen1.includes('krautkiez-v59'), namen1.join(', '));
    pruefe('erstes Laden ohne Fehler', sauber(), liste());

    // 2 Netz weg: Browser offline und Server stumm
    await kontext.setOffline(true); srv.stumm = true; leer();
    const antwort = await seite.reload({ waitUntil: 'load' }).catch((e) => ({ fehler: String(e.message || e) }));
    pruefe('Neuladen ohne Netz gelingt', !!antwort && !antwort.fehler && antwort.status() === 200, antwort && antwort.fehler ? antwort.fehler.split('\n')[0] : '');
    pruefe('Seite kommt vom Service Worker', !!antwort && !antwort.fehler && antwort.fromServiceWorker());
    await seite.waitForTimeout(probe ? 600 : 4000);
    pruefe('Start ohne Netz ohne Netz- oder Skriptfehler', sauber(), liste());
    const inhalt = await seite.evaluate(() => ({ kinder: document.body.children.length, text: (document.getElementById('app') || document.body).textContent || '', daten: document.body.dataset.daten || '' })).catch(() => ({ kinder: 0, text: '', daten: '' }));
    if (probe) pruefe('Skript und Daten liefen ohne Netz', inhalt.text === 'Probe eins läuft' && inhalt.daten === 'eins', inhalt.text + ' / ' + inhalt.daten);
    else pruefe('Seite hat ohne Netz Inhalt', inhalt.kinder > 0, inhalt.kinder + ' Elemente');
    if (args[2]) await seite.screenshot({ path: args[2] });

    // 3 Netz wieder da, Cache von außen geleert (so räumen fremde Service Worker auf demselben Ursprung auf)
    await kontext.setOffline(false); srv.stumm = false; leer();
    await seite.evaluate(async (n) => { await caches.delete(n); }, 'grauhaven-' + (paket ? paket.version : ''));
    await seite.reload({ waitUntil: 'load' });
    await seite.waitForTimeout(probe ? 400 : 3000);
    pruefe('geleerter Cache: Start über das Netz ohne Fehler', sauber(), liste());
    const wieder = await warteAufPaket(seite, 90);
    pruefe('geleerter Cache: Paket wieder vollständig abgelegt', !!wieder && wieder.vorhanden === wieder.erwartet, wieder ? wieder.vorhanden + ' von ' + wieder.erwartet : 'keine Antwort');

    // 4 Nur im Probelauf: Versionswechsel
    if (probe) {
      for (const [rel, text] of Object.entries(hilfen.probePaket('zwei'))) hilfen.schreibe(root, rel, text);
      const neu = bau.baue(root);
      pruefe('neuer Build hat eine neue Kennung', !!paket && neu.kennung !== paket.version, neu.kennung);
      const wartet = await seite.evaluate(async () => {
        const reg = await navigator.serviceWorker.getRegistration('./');
        await reg.update();
        for (let i = 0; i < 100 && !reg.waiting; i++) await new Promise((r) => setTimeout(r, 100));
        return !!reg.waiting;
      });
      pruefe('neue Version wartet, statt zu übernehmen', wartet);
      await seite.reload({ waitUntil: 'load' });
      await seite.waitForTimeout(400);
      const alt = await seite.evaluate(() => ({ text: document.getElementById('app').textContent, daten: document.body.dataset.daten, namen: null }));
      pruefe('bloßes Neuladen bleibt bei der alten Version', alt.text === 'Probe eins läuft' && alt.daten === 'eins', alt.text);
      const gewechselt = await seite.evaluate(async () => {
        const reg = await navigator.serviceWorker.getRegistration('./');
        if (!reg.waiting) return false;
        const p = new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', () => r(true), { once: true }));
        reg.waiting.postMessage({ type: 'apply' });
        return await Promise.race([p, new Promise((r) => setTimeout(() => r(false), 8000))]);
      });
      pruefe('apply: der neue Worker übernimmt', gewechselt === true);
      await seite.reload({ waitUntil: 'load' });
      await seite.waitForTimeout(400);
      const jetzt = await seite.evaluate(async () => ({ text: document.getElementById('app').textContent, daten: document.body.dataset.daten, namen: await caches.keys() }));
      pruefe('nach dem Neuladen läuft die neue Version', jetzt.text === 'Probe zwei läuft' && jetzt.daten === 'zwei', jetzt.text);
      pruefe('alter eigener Cache gelöscht, fremder steht noch', !jetzt.namen.includes('grauhaven-' + paket.version) && jetzt.namen.includes('grauhaven-' + neu.kennung) && jetzt.namen.includes('krautkiez-v59'), jetzt.namen.join(', '));
    } else {
      const namen = await seite.evaluate(() => caches.keys());
      pruefe('fremder Cache steht am Ende noch', namen.includes('krautkiez-v59'), namen.join(', '));
    }
  } finally {
    await browser.close();
    await new Promise((r) => { srv.server.closeAllConnections && srv.server.closeAllConnections(); srv.server.close(() => r()); });
    if (probe) hilfen.raeume(root);
  }
  const gut = ergebnis.filter(Boolean).length;
  console.log(`\n${gut} von ${ergebnis.length} Prüfungen bestanden` + (probe ? ' (Probelauf mit Mini-Paket)' : ''));
  return gut === ergebnis.length;
}

lauf().then((ok) => { process.exitCode = ok ? 0 : 1; }, (e) => { console.error('FEHLER', e && e.message ? e.message : e); process.exitCode = 1; });

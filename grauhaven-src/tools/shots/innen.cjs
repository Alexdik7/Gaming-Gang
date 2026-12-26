/* Aufnahmen von „Block innen“ (dev/innen.html). Aufruf: node tools/shots/innen.cjs [alle|<Blick>[,<Blick>…]] [Port]
   Ein Browserfenster, wartet auf window.__bereit. Bilder nach tests/shots/innen/. */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const satz = process.argv[2] || 'alle'; const port = process.argv[3] || '5193';
const aus = path.join(__dirname, '..', '..', 'tests', 'shots', 'innen'); fs.mkdirSync(aus, { recursive: true });
const PFLICHT = ['laden', 'laden2', 'treppe0', 'treppe2', 'galerie', 'wohnung', 'wohnung2', 'fenster', 'tisch', 'spiegel'];
const ZUSATZ = ['laden?glow=1', 'wohnung?glow=1', 'achse', 'laden3', 'kasse', 'brief', 'treppe1', 'podest', 'galerie1', 'bett', 'kueche', 'ost', 'obst', 'aussen', 'aussenzu', 'hof'];
(async () => {
  const liste = satz === 'alle' ? [...PFLICHT, ...ZUSATZ] : satz === 'pflicht' ? PFLICHT : satz.split(',');
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const fehler = []; page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  const bericht = {};
  for (const name of liste) {
    const [v, extra] = name.split('?');
    await page.goto(`http://127.0.0.1:${port}/dev/innen.html?v=${v}${extra ? '&' + extra : ''}&info=0`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction('window.__bereit === true', null, { timeout: 120000 });
    const datei = name.replace(/[?&=]/g, '_');
    await page.screenshot({ path: path.join(aus, datei + '.png'), timeout: 60000 });
    bericht[datei] = await page.evaluate('({ zahl: window.__zahl, info: window.__info })');
    console.log(datei, JSON.stringify(bericht[datei]));
  }
  // Verhalten prüfen: Sichtbarkeit je Zone, Türschwung in 0,4 s, Fensterflügel in 0,6 s, höchstens zwei Lichter
  if (satz === 'alle' || satz === 'pflicht') {
    await page.goto(`http://127.0.0.1:${port}/dev/innen.html?v=laden&info=0`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction('window.__bereit === true', null, { timeout: 120000 });
    const p = await page.evaluate(() => {
      const I = window.__innen, f = window.__f, r = I.root; const aus = {};
      const g = n => r.getObjectByName(n); const lichter = () => { let n = 0; r.traverse(o => { if (o.isLight && o.intensity > 0) n++; }); return n; };
      const stell = (zone, cam, pl) => { f.zone = zone; f.cameraPos = { x: cam[0], y: cam[1], z: cam[2] }; f.playerPos = { x: pl[0], y: pl[1], z: pl[2] }; I.update(0.016, f); };
      stell('strasse', [4, 1.6, 8], [4, 0, 8]); aus.strasse = { treppe: g('treppenhaus').visible, wohnung: g('wohnung').visible, laden: g('laden').visible, lichter: lichter() };
      stell('strasse', [10, 1.6, 3], [10, 0, 2]); aus.vorHaus = { treppe: g('treppenhaus').visible, wohnung: g('wohnung').visible, lichter: lichter() };
      stell('treppenhaus', [10, 1.6, -1], [10, 0, -1]); aus.flur0 = { treppe: g('treppenhaus').visible, wohnung: g('wohnung').visible, lichter: lichter() };
      stell('treppenhaus', [9, 10.6, -2], [9, 9, -2]); aus.flur3 = { treppe: g('treppenhaus').visible, wohnung: g('wohnung').visible, lichter: lichter() };
      stell('wohnung', [4, 10.6, -5], [4, 9, -5]); aus.wohnung = { treppe: g('treppenhaus').visible, wohnung: g('wohnung').visible, lichter: lichter() };
      // Haustür: Figur weit weg → zu; heran → nach 0,2 s halb, nach 0,4 s ganz offen
      const blatt = g('haustuer').parent; stell('strasse', [10, 1.6, 9], [10, 0, 9]); for (let i = 0; i < 40; i++) I.update(0.05, f);
      const zu = blatt.rotation.y; f.playerPos = { x: 10, y: 0, z: 1 }; for (let i = 0; i < 4; i++) I.update(0.05, f); const halb = blatt.rotation.y; for (let i = 0; i < 4; i++) I.update(0.05, f);
      aus.haustuer = { zu, halb: +halb.toFixed(3), auf: +blatt.rotation.y.toFixed(3) };
      const fl = g('wohnung.fenster').children[0]; I.setWindowOpen(false, false); const f0 = fl.rotation.y; I.setWindowOpen(true, true);
      for (let i = 0; i < 6; i++) I.update(0.05, f); const f1 = fl.rotation.y; for (let i = 0; i < 6; i++) I.update(0.05, f);
      aus.fenster = { zu: f0, halb: +f1.toFixed(3), auf: +fl.rotation.y.toFixed(3) };
      return aus;
    });
    bericht.pruefung = p; console.log('pruefung', JSON.stringify(p));
  }
  await browser.close();
  fs.writeFileSync(path.join(aus, 'bericht.json'), JSON.stringify(bericht, null, 1));
  if (fehler.length) { console.log('MELDUNGEN:\n' + [...new Set(fehler)].join('\n')); process.exitCode = 1; }
})();

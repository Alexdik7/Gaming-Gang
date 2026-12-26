/* Aufnahmen der Requisiten, der Flora 001 und der Möwe Kalle (dev/requisiten.html).
   Aufruf: node tools/shots/requisiten.cjs [Satz] [Port]   Satz: alle (Standard) | <Name eines Bildes>, mehrere mit Komma.
   Ein Browserfenster, wartet auf window.__bereit. Server: npx vite --port 5195 --strictPort */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const satz = process.argv[2] || 'alle'; const port = process.argv[3] || '5195';
const aus = path.join(__dirname, '..', '..', 'tests', 'shots', 'requisiten'); fs.mkdirSync(aus, { recursive: true });
const BILDER = [
  ['toepfe', 'v=toepfe'], ['topf1', 'v=topf1'], ['topf2', 'v=topf2'], ['topf3', 'v=topf3'], ['topf3-gepflueckt', 'v=topf3&pf=1'],
  ['topfboden', 'v=topfboden'], ['topfboden3', 'v=topfboden&topf=topf3'],
  ['tisch', 'v=tisch'], ['dinge', 'v=dinge'], ['briefkasten', 'v=briefkasten'],
  ['kalle', 'v=kalle'], ['kalle-rufen', 'v=kalle&g=rufen&nach=0.7'], ['kalle-picken', 'v=kalle&g=picken&nach=0.42&brot=0'],
  ['kalleflug', 'v=kalleflug'], ['kalleflug-brot', 'v=kalleflug&brot=1'], ['toepfe-abend', 'v=toepfe&t=20:30'],
  ['toepfe-reif', 'v=toepfe&st=333'],
];
(async () => {
  const wahl = satz.split(',');
  const liste = satz === 'alle' ? BILDER : BILDER.filter(b => wahl.includes(b[0]));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const fehler = []; page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  const bericht = {};
  for (const [name, q] of liste) {
    await page.goto(`http://127.0.0.1:${port}/dev/requisiten.html?${q}&info=0`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction('window.__bereit === true', null, { timeout: 120000 });
    await page.screenshot({ path: path.join(aus, name + '.png'), timeout: 60000 });
    bericht[name] = await page.evaluate('window.__zahl');
    const z = bericht[name];
    console.log(name, 'Requisiten', z.requisiten.tris, '/', z.requisiten.meshes, z.kalle ? `Kalle ${z.kalle.tris}/${z.kalle.meshes}` : '', 'Bild', z.bild.tris, '/', z.bild.calls, 'Anteil sichtbar', z.anteil.dreiecke, '/', z.anteil.aufrufe);
  }
  await browser.close();
  fs.writeFileSync(path.join(aus, `bericht-${satz.replace(/,/g, '_')}.json`), JSON.stringify(bericht, null, 1));
  if (fehler.length) { console.log('MELDUNGEN:\n' + [...new Set(fehler)].join('\n')); process.exitCode = 1; }
})();

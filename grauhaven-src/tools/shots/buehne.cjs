/* Aufnahmen der Bühne (Probe-Szene dev/buehne.html). Aufruf: node tools/shots/buehne.cjs [Satz] [Port]
   Satz: alle (Standard) | ton (Tonwert-Vergleich) | <Name eines Bildes>. Ein Browserfenster, wartet auf window.__bereit. */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const satz = process.argv[2] || 'alle'; const port = process.argv[3] || '5191';
const aus = path.join(__dirname, '..', '..', 'tests', 'shots', 'buehne'); fs.mkdirSync(aus, { recursive: true });
const BILDER = [
  ['tag-1200', 't=12:00'], ['abend-1900', 't=19:00'], ['nacht-2330', 't=23:30'], ['regen-1720', 't=17:20&w=regen'],
  ['morgen-0630', 't=06:30&blick=o'], ['innen-1200', 't=12:00&innen=1'],
  ['innen-2330', 't=23:30&innen=1'], ['nacht-mond', 't=23:30&blick=hoch'], ['morgen-0630-west', 't=06:30'], ['regen-nacht', 't=23:30&w=regen'],
  ['abend-ost', 't=19:00&blick=o'], ['tag-sued', 't=12:00&blick=s'],
];
const TON = [];
for (const tm of ['ohne', 'neutral', 'aces']) for (const [n, t] of [['tag', '12:00'], ['nacht', '23:30'], ['abend', '19:00']]) TON.push([`ton-${tm}-${n}`, `t=${t}&tm=${tm}&info=0`]);
(async () => {
  const liste = satz === 'alle' ? BILDER : satz === 'ton' ? TON : [...BILDER, ...TON].filter(b => b[0] === satz);
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const fehler = []; page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') fehler.push(m.text()); });
  const bericht = {};
  for (const [name, q] of liste) {
    await page.goto(`http://127.0.0.1:${port}/dev/buehne.html?${q}&q=2`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction('window.__bereit === true', null, { timeout: 90000 });
    await page.screenshot({ path: path.join(aus, name + '.png'), timeout: 60000 });
    bericht[name] = await page.evaluate('({ mess: window.__mess, info: window.__info, zahl: window.__zahl, licht: window.__licht })');
    console.log(name, JSON.stringify(bericht[name]));
  }
  await browser.close();
  fs.writeFileSync(path.join(aus, `bericht-${satz}.json`), JSON.stringify(bericht, null, 1));
  if (fehler.length) { console.log('MELDUNGEN:\n' + [...new Set(fehler)].join('\n')); process.exitCode = 1; }
})();

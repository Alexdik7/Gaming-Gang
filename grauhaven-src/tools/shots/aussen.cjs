/* Aufnahmen des Blocks von außen. Aufruf: node tools/shots/aussen.cjs [Name …]  (Server: npx vite --port 5192 --strictPort)
   Umgebung: PORT (Standard 5192), EXTRA (zusätzliche Parameter, z. B. "&innen=0" oder "&buehne=1"). */
const { chromium } = require('playwright');
const path = require('path');

const PORT = process.env.PORT || 5192, EXTRA = process.env.EXTRA || '';
const OUT = path.join(__dirname, '..', '..', 'tests', 'shots', 'aussen');
const BILDER = [
  ['01-start-tag', 'v=strasse&t=780'],
  ['02-start-abend-regen', 'v=strasse&t=1040&w=regen'],
  ['03-west-hafen', 'v=west&t=780'],
  ['04-hof-werkstatt', 'v=hof&t=780'],
  ['05-gasse', 'v=gasse&t=780'],
  ['06-luft', 'v=luft&t=780'],
  ['07-sitz-regen', 'v=sitz&t=1040&w=regen'],
  ['08-bahn', 'v=bahn&t=780'],
  ['09-eck-nacht', 'v=eck&t=1380'],
  ['10-werkstatt', 'v=werkstatt&t=780'],
  ['11-dachfenster-west', 'v=dach&t=1140'],
  ['12-einfahrt-regen', 'v=einfahrt&t=1040&w=regen'],
  ['13-hof-nacht', 'v=hof&t=1380'],
  ['14-ost', 'v=ost&t=780'],
  ['15-kai-regen', 'v=kai&t=1040&w=regen'],
  ['16-kai-nacht-regen', 'v=kai&t=1380&w=regen'],
];

(async () => {
  const wahl = process.argv.slice(2);
  const liste = wahl.length ? BILDER.filter(b => wahl.some(w => b[0].includes(w))) : BILDER;
  for (const [name, query] of liste) {
    // immer nur ein Fenster: Software-Grafik ist langsam
    const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const fehler = [];
    page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
    try {
      await page.goto(`http://127.0.0.1:${PORT}/dev/aussen.html?${query}${EXTRA}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.__bereit === true, null, { timeout: 150000 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(OUT, name + '.png') });
      const info = await page.evaluate(() => window.__info);
      console.log(name, JSON.stringify(info));
    } catch (e) { console.log(name, 'FEHLER', String(e).slice(0, 300)); }
    if (fehler.length) console.log('  Meldungen:', fehler.slice(0, 4).join(' | ').slice(0, 600));
    await browser.close();
  }
})();

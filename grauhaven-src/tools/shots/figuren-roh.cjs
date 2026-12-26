/* Aufnahmen der Figuren-Dateien (dev/figuren-roh.html) in 390×844, ein Browserfenster, eine Seite.
   Aufruf: node tools/shots/figuren-roh.cjs [figur|alle] [satz] [Port]   – Satz: alle | koerper | gesicht | bewegung | editor
   Ergebnis: tests/shots/figuren-roh/<figur>-<bild>.png und bericht.json (Dreiecke, Zeichenaufrufe je Figur). */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const wahl = process.argv[2] || 'alle'; const satz = process.argv[3] || 'alle'; const port = process.argv[4] || '5194';
const aus = path.join(__dirname, '..', '..', 'tests', 'shots', 'figuren-roh'); fs.mkdirSync(aus, { recursive: true });
const FIGUREN = ['spieler_a', 'spieler_c', 'ankunft', 'mo', 'benno', 'paula'];
// [Bildname, Satz, Angaben für window.zeige]
const BILDER = [
  ['vorn', 'koerper', { clip: 'Idle_Loop', t: 0.5, cam: 'ganz' }],
  ['halb', 'koerper', { clip: 'Idle_Loop', t: 0.5, cam: 'halb' }],
  ['ruecken', 'koerper', { clip: 'Idle_Loop', t: 0.5, cam: 'ruecken' }],
  ['gespraech-neutral', 'gesicht', { clip: 'Idle_Loop', t: 0.5, cam: 'gesicht' }],
  ['gespraech-blinzeln', 'gesicht', { clip: 'Idle_Loop', t: 0.5, cam: 'gesicht', m: 'lid_l:1,lid_r:1' }],
  ['gespraech-sprechen', 'gesicht', { clip: 'Idle_Talking_Loop', t: 1.2, cam: 'gesicht', m: 'jaw:0.8' }],
  ['gespraech-laecheln', 'gesicht', { clip: 'Idle_Loop', t: 0.5, cam: 'gesicht', m: 'smile:1' }],
  ['nah-neutral', 'gesicht', { clip: 'Idle_Loop', t: 0.5, cam: 'nah' }],
  ['nah-blinzeln', 'gesicht', { clip: 'Idle_Loop', t: 0.5, cam: 'nah', m: 'lid_l:1,lid_r:1' }],
  ['nah-sprechen', 'gesicht', { clip: 'Idle_Loop', t: 0.5, cam: 'nah', m: 'jaw:1' }],
  ['nah-laecheln', 'gesicht', { clip: 'Idle_Loop', t: 0.5, cam: 'nah', m: 'smile:1,jaw:0.25' }],
  ['gehen', 'bewegung', { clip: 'Walk_Loop', t: 0.45, cam: 'halb' }],
  ['gehen-seite', 'bewegung', { clip: 'Walk_Loop', t: 0.9, cam: 'seite' }],
  ['greifen', 'bewegung', { clip: 'PickUp_Table', t: 0.5, cam: 'halb' }],
  ['sprint', 'bewegung', { clip: 'Sprint_Loop', t: 0.3, cam: 'halb' }],
  ['arme', 'bewegung', { clip: 'Idle_FoldArms_Loop', t: 1.0, cam: 'ganz' }],
  ['sitzen', 'bewegung', { clip: 'Sitting_Idle_Loop', t: 1.0, cam: 'halb' }],
];
const EDITOR = {
  spieler_a: [['frisur2', { clip: 'Idle_Loop', t: 0.5, cam: 'gesichtHalb', zeige: 'haar_kurz', aus: 'haar_locken' }], ['ohne-bart-umgefaerbt', { clip: 'Idle_Loop', t: 0.5, cam: 'ganz', aus: 'bart', farbe: 'jacke:6A3328,hose:28343A,schuhe:63493A,haar:704B2D' }]],
  spieler_c: [['frisur2', { clip: 'Idle_Loop', t: 0.5, cam: 'gesichtHalb', zeige: 'haar_offen', aus: 'haar_dutt' }], ['umgefaerbt', { clip: 'Idle_Loop', t: 0.5, cam: 'ganz', farbe: 'jacke:3A3B30,hose:3C3735,schuhe:DCC9B4,haar:A0774B' }]],
};

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const fehler = []; page.on('pageerror', (e) => fehler.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  await page.goto(`http://localhost:${port}/dev/figuren-roh.html?still=1&info=0`);
  await page.waitForFunction(() => window.__bereit === true, null, { timeout: 120000 });
  const pfadB = path.join(aus, 'bericht.json'); const bericht = fs.existsSync(pfadB) ? JSON.parse(fs.readFileSync(pfadB, 'utf8')) : {};
  for (const f of FIGUREN) {
    if (wahl !== 'alle' && wahl !== f) continue;
    const liste = BILDER.filter((b) => satz === 'alle' || b[1] === satz).map((b) => [b[0], b[2]]);
    if (satz === 'alle' || satz === 'editor') liste.push(...(EDITOR[f] || []));
    for (const [name, o] of liste) {
      const mess = await page.evaluate((a) => window.zeige(a).then((m) => new Promise((ok) => requestAnimationFrame(() => ok(m)))), { f, still: 1, ...o });
      await page.screenshot({ path: path.join(aus, `${f}-${name}.png`) });
      if (name === 'vorn') bericht[f] = { dreieckeSichtbar: mess.dreieckeSichtbar, aufrufe: mess.aufrufe - 1, materialien: mess.materialien, teile: mess.teile };
    }
    console.log(f, liste.length, 'Bilder', JSON.stringify(bericht[f] || {}).slice(0, 160));
  }
  fs.writeFileSync(pfadB, JSON.stringify(bericht, null, 1));
  if (fehler.length) console.log('FEHLER:\n' + [...new Set(fehler)].slice(0, 8).join('\n'));
  await browser.close();
})();

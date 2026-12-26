/* Aufnahmen der Figuren-Laufzeit: node tools/shots/figuren.cjs [gruppe|alle] [port]
   Gruppen: reihe, gang, treppe, gespraech, ich, uebergabe, gesten, basis, portraits, editor. Server: npx vite --port 5194 --strictPort */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const gruppe = process.argv[2] || 'alle', port = process.argv[3] || '5194';
const ziel = path.join(__dirname, '..', '..', 'tests', 'shots', 'figuren'); fs.mkdirSync(ziel, { recursive: true });
const basis = `http://localhost:${port}/dev/figuren.html`;
const bericht = {};

async function aufnahme(name, query, klein) {
  // immer nur ein Fenster; nach jeder Aufnahme schließen
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const fehler = []; page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
    await page.goto(`${basis}?${query}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__bereit === true, null, { timeout: 120000 });
    const mess = await page.evaluate(() => window.vor(0));
    const datei = path.join(ziel, name + '.png');
    await page.screenshot({ path: datei, clip: klein || undefined });
    bericht[name] = { ...mess, fehler };
    console.log(name, JSON.stringify({ aufrufe: mess.aufrufe, dreiecke: mess.dreieckeBild, kit: mess.kitDreiecke, ms: mess.msJeFigur, fehler: fehler.length ? fehler : undefined }));
  } finally { await browser.close(); }
}

const G = {
  reihe: [['reihe', 'v=reihe&vor=1.0']],
  gang: [0, 1, 2, 3, 4, 5].map(i => [`gang-${i + 1}`, `v=gehen&f=a&info=0&kam=3.8&vor=${(2.0 + i * 0.14).toFixed(2)}`]).concat([
    ['trab', 'v=gehen&f=c&tempo=2.9&vor=1.5'], ['sprint', 'v=gehen&f=a&tempo=4.2&vor=1.2'], ['gehen-koffer', 'v=gehen&f=ankunft&koffer=1&vor=2.2']]),
  treppe: [['treppe', 'v=treppe&f=a&vor=1.6'], ['treppe-2', 'v=treppe&f=a&vor=1.9&info=0']],
  gespraech: [['gespraech-a', 'v=gespraech&f=a&vor=1.37'], ['gespraech-c', 'v=gespraech&f=c&vor=2.1'], ['gespraech-mo', 'v=gespraech&f=mo&vor=0.9'],
    ['gespraech-benno', 'v=gespraech&f=benno&vor=1.6&blick=seite'], ['blinzeln', 'v=gespraech&f=c&still=1&vor=0.5']],
  ich: [['ich', 'v=ich&f=a&vor=0.8'], ['ich-c-greifen', 'v=ich&f=c&g=uebergeben&neig=50&dreh=0&vor=0.8']],
  uebergabe: [0, 1, 2, 3, 4, 5].map(i => [`uebergabe-${i + 1}`, `v=uebergabe&f=${i < 3 ? 'a' : 'a'}&info=0&vor=${[0.05, 0.15, 0.3, 0.8, 1.4, 1.58][i]}`]),
  gesten: ['greifen', 'nehmen', 'nicken', 'winken', 'schulterzucken', 'lesen', 'handy', 'tuer', 'foto', 'zeigen', 'lachen'].map(g => [`geste-${g}`, `v=geste&f=${g === 'lachen' ? 'mo' : g === 'lesen' ? 'c' : 'a'}&g=${g}&vor=${g === 'greifen' ? 0.5 : 0.7}`]),
  basis: [['basis', 'v=basis&f=c&vor=1.0']],
  portraits: [['portraits', 'v=portraits']],
  editor: [['editor', 'v=editor&vor=0.6'], ['editor-a', 'v=editor&nah=1&vor=0.6&info=0'], ['editor-c', 'v=editor&nah=2&vor=0.6&info=0']],
};

(async () => {
  const namen = gruppe === 'alle' ? Object.keys(G) : gruppe.split(',');
  for (const n of namen) for (const [name, q] of G[n] || []) {
    try { await aufnahme(name, q); } catch (e) { console.log(name, 'FEHLER', String(e).slice(0, 300)); bericht[name] = { fehler: [String(e)] }; }
  }
  const bd = path.join(ziel, 'bericht.json');
  const alt = fs.existsSync(bd) ? JSON.parse(fs.readFileSync(bd, 'utf8')) : {};
  fs.writeFileSync(bd, JSON.stringify({ ...alt, ...bericht }, null, 1));
})();

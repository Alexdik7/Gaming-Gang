// App-Symbole aus der Marke bauen: node tools/icons.mjs
// Liest public/assets/logo.svg und schreibt PNGs nach public/icons/ (192, 512, 180 für iOS, 512 maskierbar).
// Vorgabe (Baubuch Z. 54): nur der Möwenkopf auf Tannengrün, keine Schrift, keine vorgerundeten Ecken –
// die Rundung macht das Betriebssystem. Maskierbar: Kopf in den inneren 80 %.
// Braucht Playwright mit Chromium (liegt global, wird nicht ins Projekt installiert).
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const QUELLE = join(hier, '../public/assets/logo.svg');
const ZIEL = join(hier, '../public/icons');

/** name, Kantenlänge, Anteil des Kopfes an der Kachel */
const SYMBOLE = [
  { name: 'icon-192.png', px: 192, kopf: 0.9 },
  { name: 'icon-512.png', px: 512, kopf: 0.9 },
  { name: 'icon-180.png', px: 180, kopf: 0.9 },
  { name: 'icon-512-maskable.png', px: 512, kopf: 0.72 },
];

/** Kachel ohne Rundung, Kopf um die Mitte verkleinert. */
export function symbolSvg(logo, kopf) {
  if (!logo.includes('rx="23"') || !logo.includes('<g id="kalle">')) throw new Error('logo.svg hat nicht den erwarteten Aufbau (Kachel rx 23, Gruppe kalle).');
  return logo
    .replace('rx="23"', 'rx="0"')
    .replace('<g id="kalle">', `<g id="kalle" transform="translate(50 50) scale(${kopf}) translate(-49 -50.25)">`);
}

function ladePlaywright() {
  const req = createRequire(import.meta.url);
  for (const ort of ['playwright', '/opt/node-tools/node_modules/playwright', '/opt/node22/lib/node_modules/playwright']) {
    try { return req(ort); } catch { /* nächsten Ort versuchen */ }
  }
  throw new Error('Playwright fehlt. Global installieren: npm i -g playwright && npx playwright install chromium');
}

async function bauen() {
  const logo = readFileSync(QUELLE, 'utf8');
  mkdirSync(ZIEL, { recursive: true });
  const { chromium } = ladePlaywright();
  const browser = await chromium.launch();
  try {
    const seite = await browser.newPage({ deviceScaleFactor: 1 });
    for (const s of SYMBOLE) {
      await seite.setViewportSize({ width: s.px, height: s.px });
      const svg = symbolSvg(logo, s.kopf).replace('<svg ', `<svg width="${s.px}" height="${s.px}" `);
      await seite.setContent(`<!doctype html><html><body style="margin:0;background:#023E24">${svg}</body></html>`);
      // Ohne Transparenz: iOS füllt durchsichtige Stellen sonst schwarz.
      await seite.screenshot({ path: join(ZIEL, s.name), omitBackground: false, clip: { x: 0, y: 0, width: s.px, height: s.px } });
      console.log('geschrieben', s.name, s.px + ' px');
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  bauen().catch((e) => { console.error('FEHLER', e.message); process.exitCode = 1; });
}

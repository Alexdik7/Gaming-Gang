// Hilfen für Tests rund um den Service Worker: kleine Ausgabeordner auf der Platte anlegen und lesen.
// Genutzt von tests/sw-*.test.ts und tools/offline-test.cjs (Probelauf ohne echten Build).
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const pfad = (ordner, rel) => join(ordner, ...rel.split('/'));

/** Text der Vorlage tools/sw-vorlage.js */
export const vorlageText = () => readFileSync(join(hier, 'sw-vorlage.js'), 'utf8');

export function schreibe(ordner, rel, inhalt) {
  mkdirSync(dirname(pfad(ordner, rel)), { recursive: true });
  writeFileSync(pfad(ordner, rel), inhalt);
}
export const lies = (ordner, rel) => readFileSync(pfad(ordner, rel), 'utf8');
export const entferne = (ordner, rel) => rmSync(pfad(ordner, rel), { force: true });
export const raeume = (ordner) => rmSync(ordner, { recursive: true, force: true });

/** Legt einen frischen Ordner im Temp-Verzeichnis an und füllt ihn: { 'pfad/datei': 'inhalt' } */
export function probeOrdner(dateien) {
  const d = mkdtempSync(join(tmpdir(), 'gh-sw-'));
  for (const [rel, inhalt] of Object.entries(dateien)) schreibe(d, rel, inhalt);
  return d;
}

/** Mini-Spielpaket für den Offline-Rauchtest: Seite meldet den Worker selbst an und zeigt, dass ihr Skript lief. */
export function probePaket(marke = 'eins') {
  return {
    'index.html': `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Krautkiez Probe</title>
<link rel="stylesheet" href="./assets/probe.css"><link rel="manifest" href="./manifest.webmanifest"></head>
<body><div id="app">lädt</div><script type="module" src="./assets/probe.js"></script></body></html>`,
    'assets/probe.js': `document.getElementById('app').textContent = 'Probe ${marke} läuft';
navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' });
fetch('./assets/daten.json').then((r) => r.json()).then((d) => { document.body.dataset.daten = d.wert; });`,
    'assets/probe.css': 'body{background:#102C30;color:#FEF2DA;font-family:sans-serif}',
    'assets/daten.json': JSON.stringify({ wert: marke }),
    'manifest.webmanifest': JSON.stringify({ name: 'Krautkiez', start_url: './', scope: './', display: 'standalone' }),
  };
}

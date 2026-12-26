// Service Worker fertig bauen – läuft NACH „vite build“:  node tools/sw-bau.mjs <ausgabeordner>
// Listet alle Dateien des Ausgabeordners, bildet daraus eine Versionskennung und schreibt
// <ausgabeordner>/sw.js (aus tools/sw-vorlage.js) sowie <ausgabeordner>/version.json.
// Beide Dateien bleiben ohne Hash im Namen und werden nie in den Cache gelegt.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const VORLAGE = join(hier, 'sw-vorlage.js');

/** Gehört die Datei (relativer Pfad mit „/“) ins Offline-Paket? */
export function gehoertDazu(rel) {
  const name = rel.split('/').pop() ?? rel;
  if (rel === 'sw.js' || rel === 'version.json') return false;
  if (name.endsWith('.map')) return false;
  if (name.startsWith('.')) return false; // .DS_Store, .nojekyll und Ähnliches
  return true;
}

/** Alle Dateien des Ordners, relativ mit „/“, sortiert – unabhängig vom Betriebssystem gleich. */
export function listeDateien(ordner) {
  const aus = [];
  const gehe = (pfad, vor) => {
    for (const e of readdirSync(pfad, { withFileTypes: true })) {
      const rel = vor ? vor + '/' + e.name : e.name;
      if (e.isDirectory()) gehe(join(pfad, e.name), rel);
      else if (e.isFile() && gehoertDazu(rel)) aus.push(rel);
    }
  };
  gehe(ordner, '');
  return aus.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/** Kennung aus Namen, Größen und Inhalten (und der Vorlage selbst): ändert sich ein Byte, ändert sich der Cache-Name. */
export function kennung(ordner, dateien, vorlage = '') {
  const h = createHash('sha256');
  h.update('vorlage\0' + vorlage + '\0');
  for (const rel of dateien) {
    const inhalt = readFileSync(join(ordner, ...rel.split('/')));
    h.update(rel + '\0' + inhalt.length + '\0');
    h.update(inhalt);
  }
  return h.digest('hex').slice(0, 12);
}

/** Dateiname als Adresse (Leerzeichen, Umlaute). */
export const alsAdresse = (rel) => rel.split('/').map(encodeURIComponent).join('/');

/** Setzt Kennung und Dateiliste in die Vorlage ein. */
export function fuelleVorlage(vorlage, version, dateien) {
  if (!vorlage.includes("'__VERSION__'") || !vorlage.includes('__FILES__')) throw new Error('sw-vorlage.js hat keine Platzhalter mehr.');
  return vorlage
    // Funktionen als Ersatz: so bleiben „$“-Zeichen in Dateinamen wörtlich.
    .replace("'__VERSION__'", () => JSON.stringify(version))
    .replace('__FILES__', () => JSON.stringify(dateien.map(alsAdresse)));
}

/** Baut sw.js und version.json in den Ordner. Liefert Kennung und Dateiliste. */
export function baue(ordner, opts = {}) {
  const ziel = resolve(ordner);
  if (!statSync(ziel, { throwIfNoEntry: false })?.isDirectory()) throw new Error('Ausgabeordner fehlt: ' + ziel);
  const dateien = listeDateien(ziel);
  if (!dateien.includes('index.html')) throw new Error('Im Ausgabeordner fehlt index.html – erst „vite build“ ausführen.');
  const vorlage = readFileSync(opts.vorlage ?? VORLAGE, 'utf8');
  const id = kennung(ziel, dateien, vorlage);
  let paket = '0.0.0';
  try { paket = JSON.parse(readFileSync(join(hier, '..', 'package.json'), 'utf8')).version ?? paket; } catch { /* ohne Paketdatei bleibt 0.0.0 */ }
  const bytes = dateien.reduce((s, rel) => s + statSync(join(ziel, ...rel.split('/'))).size, 0);
  writeFileSync(join(ziel, 'sw.js'), fuelleVorlage(vorlage, id, dateien));
  writeFileSync(join(ziel, 'version.json'), JSON.stringify({ version: paket, kennung: id, cache: 'grauhaven-' + id, dateien: dateien.length, bytes }, null, 2) + '\n');
  return { kennung: id, dateien, bytes };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const ordner = process.argv[2];
  if (!ordner) { console.error('Aufruf: node tools/sw-bau.mjs <ausgabeordner>'); process.exit(2); }
  try {
    const r = baue(ordner);
    console.log(`sw.js geschrieben: Cache grauhaven-${r.kennung}, ${r.dateien.length} Dateien, ${(r.bytes / 1048576).toFixed(2)} MB`);
  } catch (e) {
    console.error('FEHLER', e instanceof Error ? e.message : e);
    process.exit(1);
  }
}

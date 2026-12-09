// Gesamtprüfung vor jeder Veröffentlichung: Syntax, Importe, sw.js-Dateiliste, Versionsnummern, Datenprüfung.
// Aufruf: node tools/qa.mjs   (Karten- und Browser-Test zusätzlich: node tools/e2e.cjs bei laufendem Server)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
const base = join(dirname(fileURLToPath(import.meta.url)), '..'), err = [], note = [];
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const js = walk(join(base, 'js')).filter(f => f.endsWith('.js')), rel = f => relative(base, f).replace(/\\/g, '/');
for (const f of [...js, join(base, 'sw.js')]) try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { err.push(`Syntax: ${rel(f)}`); }
for (const f of js) for (const m of readFileSync(f, 'utf8').matchAll(/(?:from|import)\s*'(\.[^']+)'/g)) if (!existsSync(join(dirname(f), m[1]))) err.push(`Import fehlt: ${rel(f)} → ${m[1]}`);
const sw = readFileSync(join(base, 'sw.js'), 'utf8'), listed = new Set([...sw.matchAll(/'([^']+\.(?:js|html|json|png|css|webmanifest))'/g)].map(m => m[1].replace(/^\.\//, '')));
for (const f of js) if (!listed.has(rel(f))) err.push(`sw.js: ${rel(f)} fehlt in FILES`);
for (const f of listed) if (!existsSync(join(base, f))) err.push(`sw.js: ${f} steht in FILES, existiert aber nicht`);
const cache = sw.match(/mythara-v(\d+\.\d+)/)?.[1], title = readFileSync(join(base, 'js/main.js'), 'utf8').match(/'v(\d+\.\d+) –/)?.[1], readme = readFileSync(join(base, 'README.md'), 'utf8').match(/\*\*v(\d+\.\d+)/)?.[1];
if (!cache || cache !== title) err.push(`Version: sw.js ${cache} ≠ Titelbild ${title}`); if (readme !== cache) err.push(`Version: README ${readme} ≠ sw.js ${cache}`);
let long = 0, lines = 0; for (const f of js) for (const l of readFileSync(f, 'utf8').split('\n')) { lines++; if (l.length > 400) long++; }
note.push(`${js.length} Dateien, ${lines} Zeilen, davon ${long} länger als 400 Zeichen`);
try { note.push(execFileSync(process.execPath, [join(base, 'tools/check.mjs')], { stdio: 'pipe' }).toString().trim().split('\n').pop()); } catch (e) { err.push('Datenprüfung: ' + (e.stdout?.toString().trim().split('\n').slice(-3).join(' / ') || e.message)); }
note.forEach(n => console.log('·', n)); if (err.length) { err.forEach(e => console.log('FEHLER', e)); process.exit(1); } console.log(`Alles in Ordnung: Version ${cache}.`);

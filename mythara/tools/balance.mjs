// Balance-Prüfer: rechnet alle festen Gegner-Teams gegen ein typisches Spieler-Team durch.
//   node mythara/tools/balance.mjs            → Tabelle aller Gegner, sortiert nach Stärke
//   node mythara/tools/balance.mjs --hart     → nur auffällige Kämpfe
// „nötig“ = niedrigstes Team-Level, mit dem das Musterteam in mindestens 60 % der Läufe gewinnt.
// Vereinfachungen: keine Fähigkeiten, Trageitems, Zustände, Wetter, Heil-Items; Gegner und Spieler wählen die stärkste Attacke.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'js');
const { SPECIES, MOVES, eff } = await import(join(root, 'data/data.js'));
const { mkMon, stat, maxHp, grown } = await import(join(root, 'data/mon.js'));
await import(join(root, 'data/moor_data.js')); await import(join(root, 'data/ysmar_data.js')); await import(join(root, 'data/solmere_data.js'));

// Musterteams: Starter + drei früh fangbare Linien (je nach Starter leicht anders)
const TEAMS = { Glut: ['glimmko', 'flatterik', 'mooskiesel', 'quellmolch'], Flora: ['spross', 'funkmaus', 'gratbock', 'nachtkauz'], Flut: ['wellox', 'pelzling', 'wirbelin', 'schilfnatter'] };
const fresh = (sp, l) => { const m = mkMon(grown(sp, l), l); m.nat = 'ruhig'; m.ab = 0; return m; };
const best = (a, d) => { let b = null, bs = -1; for (const id of a.moves) { const M = MOVES[id]; if (!M.p) continue; const sc = M.p * eff(M.t, SPECIES[d.sp].types) * (SPECIES[a.sp].types.includes(M.t) ? 1.5 : 1) * M.a / 100; if (sc > bs) { bs = sc; b = id; } } return b || 'ringen'; };
const hit = (a, d) => { const id = best(a, d), M = MOVES[id]; if (Math.random() * 100 > M.a) return 0; const phys = M.k === 'phys', e = eff(M.t, SPECIES[d.sp].types); if (!e) return 0; return Math.max(1, Math.floor((((2 * a.lvl / 5 + 2) * M.p * stat(a, phys ? 1 : 3) / stat(d, phys ? 2 : 4)) / 50 + 2) * 1.25 * (SPECIES[a.sp].types.includes(M.t) ? 1.5 : 1) * e * (Math.random() < 1 / 14 ? 1.5 : 1) * (0.85 + Math.random() * 0.15))); };
function fight(mine, foes) {
  const P = mine.map(m => ({ ...m, hp: maxHp(m) })), F = foes.map(m => ({ ...m, hp: maxHp(m) })); let pi = 0, fi = 0;
  for (let t = 0; t < 400; t++) { const p = P[pi], f = F[fi], pf = stat(p, 5) >= stat(f, 5);
    for (const side of pf ? 'pf' : 'fp') { if (side === 'p') { f.hp -= hit(p, f); if (f.hp <= 0) break; } else { p.hp -= hit(f, p); if (p.hp <= 0) break; } }
    if (f.hp <= 0 && ++fi >= F.length) return true; if (p.hp <= 0 && ++pi >= P.length) return false; }
  return false;
}
const rate = (team, foes, L, n = 40) => { let w = 0; for (let i = 0; i < n; i++) if (fight(team.map(sp => fresh(sp, L)), foes)) w++; return w / n; };
const need = (team, foes) => { for (let L = 3; L <= 90; L++) if (rate(team, foes, L) >= 0.6) return L; return 99; };

// Gegner aus dem Quelltext sammeln
const files = []; (function walk(d) { for (const f of readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(join(d, f.name)) : f.name.endsWith('.js') && files.push(join(d, f.name)); })(root);
const list = [];
for (const file of files) { const src = readFileSync(file, 'utf8'), short = file.slice(root.length + 1);
  for (const m of src.matchAll(/team: (\[\[[^\]]*\](?:, \[[^\]]*\])*\])/g)) { let team; try { team = JSON.parse(m[1].replace(/'/g, '"')); } catch { continue; } const before = src.slice(Math.max(0, m.index - 420), m.index), nm = [...before.matchAll(/name: '([^']+)'/g)].pop(); list.push({ name: nm ? nm[1] : '?', file: short, team, dbl: /double: (true|dbl)/.test(src.slice(m.index - 200, m.index + m[0].length + 60)) }); }
  for (const m of src.matchAll(/\['([^']+)', '[a-z]+', (\[\[[^\]]*\](?:, \[[^\]]*\])*\]), \d+\]/g)) { try { list.push({ name: m[1], file: short, team: JSON.parse(m[2].replace(/'/g, '"')) }); } catch { } } }
for (const file of files) { const src = readFileSync(file, 'utf8'); for (const m of src.matchAll(/foes: \[((?:mkMon\('[a-z]+', \d+\)(?:, )?)+)\]/g)) list.push({ name: 'Boss/Begegnung', file: file.slice(root.length + 1), team: [...m[1].matchAll(/mkMon\('([a-z]+)', (\d+)\)/g)].map(x => [x[1], +x[2]]) }); }
const bad = list.flatMap(t => t.team.filter(([sp]) => !SPECIES[sp]).map(([sp]) => `${t.name}: ${sp}`)); if (bad.length) console.log('UNBEKANNTE ARTEN:', bad.join(', '));
const only = process.argv.includes('--hart'), rows = [];
for (const t of list) { if (t.team.some(([sp]) => !SPECIES[sp])) continue; const foes = t.team.map(([sp, l]) => fresh(sp, l)), top = Math.max(...t.team.map(x => x[1])), n = Object.values(TEAMS).map(T => need(T, foes)), avg = Math.round(n.reduce((a, b) => a + b, 0) / n.length); rows.push({ ...t, top, n, avg, d: avg - top }); }
rows.sort((a, b) => a.top - b.top || a.avg - b.avg);
console.log('Gegner'.padEnd(30), 'Datei'.padEnd(20), 'Team', ' max', ' nötig (Glut/Flora/Flut)', ' Diff');
for (const r of rows) { const flag = r.d >= 4 ? '  ◀ SCHWER' : r.d <= -6 ? '  ◀ leicht' : ''; if (only && !flag) continue; console.log(r.name.slice(0, 29).padEnd(30), r.file.slice(0, 19).padEnd(20), String(r.team.length).padStart(3), String(r.top).padStart(5), `  ${String(r.avg).padStart(3)} (${r.n.join('/')})`.padEnd(24), (r.d > 0 ? '+' : '') + r.d + flag); }
console.log(`\n${rows.length} Gegner geprüft. Diff = nötiges Level − höchstes Gegner-Level. Über +3 gilt als schwer, unter −5 als leicht.`);

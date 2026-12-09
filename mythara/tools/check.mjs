// Datenprüfung: node mythara/tools/check.mjs  → meldet kaputte Verweise in Arten, Attacken, Fundorten, Items und sw.js
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const base = join(dirname(fileURLToPath(import.meta.url)), '..'), root = join(base, 'js');
const D = await import(join(root, 'data/data.js')), err = []; await import(join(root, 'data/moor_data.js'));
for (const [k, S] of Object.entries(D.SPECIES)) { for (const [l, id] of S.learn) if (!D.MOVES[id]) err.push(`Art ${k}: Attacke ${id} fehlt`); if (!S.learn.some(([l, id]) => l <= 1 && D.MOVES[id]?.p)) err.push(`Art ${k}: keine Schadens-Attacke auf Level 1`); if (S.evo && !D.SPECIES[S.evo[0]]) err.push(`Art ${k}: Entwicklung ${S.evo[0]} fehlt`); for (const t of S.types) if (!D.TYPES[t]) err.push(`Art ${k}: Typ ${t} fehlt`); if (S.b.length !== 6) err.push(`Art ${k}: Werte unvollständig`); if (!S.lore) err.push(`Art ${k}: kein Text`); }
for (const [t, L] of Object.entries(D.WILD)) for (const e of L) { if (!D.SPECIES[e[0]]) err.push(`Fundort ${t}: Art ${e[0]} fehlt`); if (e[2] > e[3]) err.push(`Fundort ${t}: Level ${e[0]} verdreht`); }
for (const e of D.FISH) if (!D.SPECIES[e[0]]) err.push(`Angel: Art ${e[0]} fehlt`);
for (const [k, M] of Object.entries(D.MOVES)) { if (!D.TYPES[M.t]) err.push(`Attacke ${k}: Typ fehlt`); if (M.st && !D.STATUS[M.st[0]]) err.push(`Attacke ${k}: Zustand fehlt`); }
const sw = readFileSync(join(base, 'sw.js'), 'utf8'), files = []; (function walk(d, rel) { for (const f of readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(join(d, f.name), rel + f.name + '/') : f.name.endsWith('.js') && files.push(rel + f.name); })(root, 'js/');
for (const f of files) if (!sw.includes(`'${f}'`)) err.push(`sw.js: ${f} fehlt in FILES`);
const src = files.map(f => readFileSync(join(base, f), 'utf8')).join('\n');
for (const m of src.matchAll(/give\('([a-z0-9_]+)'/g)) if (!D.ITEMS[m[1]]) err.push(`Item ${m[1]} wird vergeben, existiert aber nicht`);
const reach = new Set([...Object.values(D.WILD).flat().map(e => e[0]), ...D.FISH.map(e => e[0]), 'spross', 'glimmko', 'wellox', 'sturmgroll', 'maregon', 'ignarok', 'moorahn']); let grew = true; while (grew) { grew = false; for (const k of [...reach]) { const S = D.SPECIES[k]; for (const to of [S?.evo?.[0], ...(S?.branch ? ['glanzgeist', 'filzbrocken', 'kohlwicht', 'riffwurzel'] : [])]) if (to && D.SPECIES[to] && !reach.has(to)) { reach.add(to); grew = true; } } }
for (const k of Object.keys(D.SPECIES)) if (!reach.has(k)) err.push(`Art ${k}: nirgends erhältlich`);
console.log(err.length ? err.join('\n') : `Alles in Ordnung: ${Object.keys(D.SPECIES).length} Arten, ${Object.keys(D.MOVES).length} Attacken, ${Object.keys(D.ITEMS).length} Items, ${files.length} Dateien.`); process.exit(err.length ? 1 : 0);

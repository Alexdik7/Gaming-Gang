// Sprungkanten: kleine Absätze auf den Routen. Man springt nur von oben nach unten darüber – hinunter eine Abkürzung, hinauf der Weg außen herum.
// Fest berechnet für Freiluft-Karten ohne Stadt; ein Wege-Test mit Einbahn-Regel stellt sicher, dass jedes Feld in beide Richtungen erreichbar bleibt.
// Ergebnis: MAPS[id].kanten = [[x, y], …] (world.js fragt es über kante(x, y) ab, boden.js malt die Absätze).
import { MAPS } from './maps.js';
import './marken.js';
import { SPOTS } from './geheim.js';

const SOLID = 'TPbrfX~WO ', GROSS = { stall: [2, 1], table: [2, 1], machine: [2, 1], shrine: [2, 1], bed: [1, 2] };
const num = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
for (const [id, M] of Object.entries(MAPS)) {
  if (M.indoor || M.sea || M.raetsel || M.dunkel || M.glatt || M.schritt || M.vorrat || (M.houses || []).length >= 2 || !M.rows.some(r => r.includes('='))) continue;
  const rows = M.rows, H = rows.length, W = rows[0].length; if (W * H < 400) continue;
  let seed = num(id + 'kante'); const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const hs = M.houses || [], th = M.things || [], K = new Set(), key = (x, y) => x + y * W;
  const haus = (x, y) => hs.some(b => x >= b.x - 1 && x <= b.x + b.w && y >= b.y - 1 && y <= b.y + b.h + 1), ding = (x, y) => th.some(t => { const [w, h] = GROSS[t.t] || [1, 1]; return x >= t.x && x < t.x + w && y >= t.y && y < t.y + h; });
  const geh = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !SOLID.includes(rows[y][x]) && !hs.some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) && !ding(x, y);
  const nah = (x, y, L, d) => (L || []).some(o => Math.abs(o.x - x) + Math.abs(o.y - y) <= d);
  const rand = (x, y) => (M.exits || []).some(e => x >= e.x - 3 && x <= e.x + (e.w || 1) + 2 && y >= e.y - 3 && y <= e.y + (e.h || 1) + 2);
  const ruhig = (x, y) => rows[y][x] === '.' && geh(x, y) && !haus(x, y) && !rand(x, y) && !nah(x, y, M.npcs, 3) && !nah(x, y, th, 1) && !nah(x, y, M.items, 1) && !nah(x, y, SPOTS[id], 1) && !(M.npcs || []).some(n => n.trainer && Math.abs(n.x - x) + Math.abs(n.y - y) <= 7);
  const oben = (x, y) => '.:'.includes(rows[y - 1]?.[x]) && geh(x, y - 1), unten = (x, y) => '.:'.includes(rows[y + 1]?.[x]) && geh(x, y + 1);
  // Erreichbarkeit mit Einbahn-Kanten: vorwärts und rückwärts vom Startfeld
  const alle = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (geh(x, y)) alle.push([x, y]); const start = alle.find(([x, y]) => rows[y][x] === '=');
  const nachb = (x, y) => { const L = []; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (!geh(a, b)) continue; if (!K.has(key(a, b))) L.push([a, b]); else if (dy === 1 && geh(a, b + 1) && !K.has(key(a, b + 1))) L.push([a, b + 1]); } return L; };
  const lauf = rev => { let G = null; if (rev) { G = new Map(); for (const [x, y] of alle) if (!K.has(key(x, y))) for (const [a, b] of nachb(x, y)) { const k = key(a, b); if (!G.has(k)) G.set(k, []); G.get(k).push([x, y]); } } const S = new Set(), Q = [start]; while (Q.length) { const [x, y] = Q.pop(), k = key(x, y); if (S.has(k)) continue; S.add(k); for (const n of rev ? G.get(k) || [] : nachb(x, y)) Q.push(n); } return S.size; };
  const basis = lauf(false);
  // Kandidaten: waagerechte Reihen aus ruhigem Boden, darüber und darunter begehbar, 3–6 Felder lang
  const R = []; for (let y = 4; y < H - 4; y++) { let x = 2; while (x < W - 2) { let n = 0; while (x + n < W - 2 && ruhig(x + n, y) && oben(x + n, y) && unten(x + n, y)) n++; if (n >= 3) { const len = Math.min(n, 3 + (rnd() * 4 | 0)); R.push([x + ((n - len) * rnd() | 0), y, len, [...rows[y - 1].slice(x, x + n), ...rows[y + 1].slice(x, x + n)].includes(':') ? 1 : 0]); } x += Math.max(1, n); } }
  R.sort((a, b) => b[3] - a[3] || (num(id + a[0] + '.' + a[1]) % 97) - (num(id + b[0] + '.' + b[1]) % 97));
  const fertig = []; const max = W * H > 900 ? 4 : 3;
  for (const [x, y, len] of R) { if (fertig.length >= max) break; if (fertig.some(f => Math.abs(f[1] - y) < 4 && Math.abs(f[0] - x) < 10)) continue;
    for (let i = 0; i < len; i++) K.add(key(x + i, y));
    if (lauf(false) === basis - K.size && lauf(true) === basis - K.size) fertig.push([x, y, len]); else for (let i = 0; i < len; i++) K.delete(key(x + i, y)); }
  if (fertig.length) M.kanten = fertig.flatMap(([x, y, len]) => Array.from({ length: len }, (_, i) => [x + i, y]));
}

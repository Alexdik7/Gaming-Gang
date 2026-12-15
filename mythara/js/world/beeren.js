// Beerensträucher an den Routen: pflücken, nach 500 Schritten sind sie wieder reif.
import { MAPS } from './maps.js';
import './routen.js';
import './marken.js';
import './kanten.js';

export const BEERE = { nach: 500, arten: [['heilbeere', 'rote Heilbeeren'], ['klarbeere', 'blaue Klarbeeren'], ['lockbeere', 'rosa Lockbeeren']] };
export const reif = (s, key) => !((s.beeren?.[key] || 0) > (s.steps || 0));
let n = 0;
for (const [id, M] of Object.entries(MAPS)) { if (!M.route || M.indoor || M.sea || !M.rows) continue;
  const R = M.rows, T = (M.things ||= []), geh = (x, y) => '.,:='.includes(R[y]?.[x] ?? '#'), fest = (x, y) => 'TP'.includes(R[y]?.[x] ?? ' ');
  const nah = (L, x, y, d) => (L || []).some(o => Math.abs(o.x - x) <= d + (o.w || 1) - 1 && Math.abs(o.y - y) <= d + (o.h || 1) - 1 && o.x - x <= d && o.y - y <= d);
  const ok = (x, y) => R[y][x] === '.' && fest(x, y - 1) && [[-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].every(([dx, dy]) => geh(x + dx, y + dy)) && !nah(T, x, y, 1) && !nah(M.npcs, x, y, 2) && !nah(M.items, x, y, 1) && !nah(M.houses, x, y, 2)
    && !(M.exits || []).some(e => Math.abs(e.x - x) < 4 + (e.w || 1) && Math.abs(e.y - y) < 3 + (e.h || 1)) && !(M.kanten || []).some(k => Math.abs(k[0] - x) < 2 && Math.abs(k[1] - y) < 2);
  const P = []; for (let y = 2; y < R.length - 2; y++) for (let x = 2; x < R[0].length - 2; x++) if (ok(x, y)) P.push([x, y]);
  if (!P.length) continue; const anz = P.length > 8 ? 2 : 1, wahl = [P[(M.route * 7) % P.length]];
  if (anz > 1) { const w = P.filter(p => Math.abs(p[0] - wahl[0][0]) + Math.abs(p[1] - wahl[0][1]) > 12); if (w.length) wahl.push(w[(M.route * 13) % w.length]); }
  wahl.forEach((p, i) => { T.push({ t: 'strauch', x: p[0], y: p[1], beere: id + ':' + i, art: (M.route + i) % 3 }); n++; }); }
export const anzahl = n;
export async function pfluecken(G, t) { const { say } = await import('../ui/ui.js'), s = G.state, [item, was] = BEERE.arten[t.art];
  if (!reif(s, t.beere)) { await say('Ein Beerenstrauch. Abgeerntet – die neuen Beeren sind noch grün und hart.'); return; }
  (s.beeren ||= {})[t.beere] = (s.steps || 0) + BEERE.nach; await say(`Ein Strauch voll ${was}! Du pflückst zwei davon.`); await G.give(item, 2); }

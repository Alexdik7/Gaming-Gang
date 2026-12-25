// Prüft viele Strategien mit je 25 leicht veränderten Aufstellungen. node tools/balance.mjs [Anzahl]
import { play } from './bot.mjs'; import { World } from '../js/sim/world.js'; import { MAP, PATH } from '../js/data/map.js'; import { TOWERS } from '../js/data/towers.js';
const N = +process.argv[2] || 25, [PI, PN] = (process.argv[3] || '0/1').split('/').map(Number), S = MAP.spots;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// [Typ, Platz] baut, 'i.p' baut Affe i auf Pfad p aus
const B = { n: ['nuss', S.nuss], t: ['trommel', S.trommel], b: ['boeller', S.boeller], e: ['eis', S.eis], n2: ['nuss', S.fang], b2: ['boeller', S.fang], t2: ['trommel', [357, 235]] };
export const STRAT = {
  'Nuss A': 'n t 0.0 0.0 0.0 b 2.0 2.0 2.0 0.0 0.0 0.1 0.1 2.0', 'Nuss B': 'n t 0.1 0.1 0.1 b 2.0 2.0 0.0 0.0 0.1 0.1 2.0 2.0', 'Nuss C': 'n t 0.2 0.2 0.2 b 2.0 2.0 0.0 0.0 0.2 0.2 2.0 2.0',
  'Trommel A': 'n t 1.0 1.0 1.0 b 2.0 2.0 1.0 1.2 1.2 1.0 2.0', 'Trommel B': 'n t 1.0 1.1 1.1 1.1 b 2.0 2.0 1.0 2.0 1.1 1.1 2.0', 'Trommel C': 'n t 1.2 1.2 1.2 b 2.0 2.0 1.0 1.0 1.2 1.2 2.0',
  'Böller A': 'n t 0.0 0.0 b 2.0 2.0 2.0 2.0 2.2 2.2 2.0 0.0', 'Böller B': 'n t 0.0 0.0 b 2.1 2.1 2.1 2.0 2.0 2.1 0.0 2.1', 'Böller C': 'n t 0.0 0.0 b 2.2 2.2 2.2 2.0 2.0 2.2 0.0 2.2',
  'Eis A + Trommel C': 'n t e 1.2 1.2 1.2 2.0 2.0 2.0 1.2 1.0 1.0 1.2 2.0 2.1 2.1', 'Eis B + Böller A': 'n e t b 3.0 3.0 3.0 1.1 1.1 1.1 3.0 1.1 3.0', 'Eis C': 'n t e 2.2 2.2 2.2 0.0 0.0 2.2 2.0 2.0 2.2 0.0 0.0',
  'Viele kleine': 'n t b n2 e 0.0 0.0 1.0 1.0 2.0 2.0 3.0 3.0 4.0 4.0 1.2 1.2 2.2 2.2 0.0 1.0 2.0 4.0 0.0 2.0 1.0',
};
export function plan(str, jit = 0, late = 0) { const w = new World({ coins: 1e6 }), L = []; for (const q of str.split(' ')) { const r = late ? 1 + Math.floor(rnd() * late * L.length / 6) : 1; if (B[q]) { let [ty, [x, y]] = B[q], p = null; for (let i = 0; i < 200 && !p; i++) { const J = jit * (1 + i / 50), X = x + (rnd() - .5) * 2 * J, Y = y + (rnd() - .5) * 2 * J; if (w.canPlace(X, Y)) p = [X, Y]; } p ||= [x, y]; w.do({ a: 'build', type: ty, x: p[0], y: p[1] }); L.push([r, ['b', ty, ...p]]); } else { const [i, k] = q.split('.').map(Number); L.push([r, ['u', i, k]]); } } for (let i = 1; i < L.length; i++) L[i][0] = Math.max(L[i][0], L[i - 1][0]); return L; }
// Restgeld: günstigsten möglichen Ausbau kaufen, sonst einen weiteren Affen an einem freien Platz nahe am Weg
const spot = (w) => { for (let i = 0; i < 300; i++) { const x = 40 + rnd() * 920, y = 40 + rnd() * 480; if (w.canPlace(x, y) && PATH.dist(x, y) < 105) return [x, y]; } };
export function tail(w) { for (let k = 0; k < 40; k++) { const L = []; for (const t of w.towers) for (let p = 0; p < 3; p++) if (!w.upBlock(t, p) && (t.tiers[p] >= 2 || Math.max(...t.tiers) >= 3 || w.round > 20)) L.push([w.upCost(t, p), t, p]); L.sort((a, b) => a[0] - b[0]); if (L.length && L[0][0] <= 1300) { if (!w.do({ a: 'up', id: L[0][1].id, path: L[0][2] })) return; } else { const ty = ['boeller', 'trommel', 'nuss', 'eis'][w.towers.length % 4], s = spot(w); if (!s || !w.do({ a: 'build', type: ty, x: s[0], y: s[1] })) return; } } }
export function casual(w) { // Anfänger: baut irgendwo am Weg, kauft meist den höchsten Pfad eines beliebigen Affen
  for (let k = 0; k < 8; k++) {
    const ids = Object.keys(TOWERS).filter(i => TOWERS[i].cost <= w.coins), L = []; for (const t of w.towers) for (let p = 0; p < 3; p++) if (!w.upBlock(t, p) && w.upCost(t, p) <= w.coins) L.push([t, p]);
    if (!L.length && !ids.length) return;
    if (ids.length && w.towers.length < 12 && (w.towers.length < 2 || !L.length && w.towers.length < 5 || rnd() < .22)) { const s = spot(w); if (s) w.do({ a: 'build', type: ids[rnd() * ids.length | 0], x: s[0], y: s[1] }); }
    else if (L.length) { L.sort((a, b) => b[0].tiers[b[1]] - a[0].tiers[a[1]]); const [t, p] = L[rnd() < .6 ? 0 : rnd() * L.length | 0]; w.do({ a: 'up', id: t.id, path: p }); } else return;
    if (rnd() < .25) return;
  }
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const pad = (s, n) => String(s).padEnd(n); console.log(pad('Strategie', 20), 'ideal'.padEnd(22), 'Varianten: Siege, Ø Leben, Ø erste Lecks, T3, T5, Rest');
  for (const k of Object.keys(STRAT).filter((_, i) => i % PN === PI)) { const a = play(plan(STRAT[k]), { abil: true, peak: true, tail }); let win = 0, lv = 0, fl = 0, t3 = 0, t5 = 0, left = 0, lost = []; for (let i = 0; i < N; i++) { const r = play(plan(STRAT[k], 40, i % 3), { abil: true, tail }); if (r.won) win++; else lost.push(r.round); lv += r.lives; fl += r.first || 41; t3 += r.t3; t5 += r.t5; left += r.left; }
    console.log(pad(k, 20), pad(a.won ? `Sieg ${a.lives} L, Rest ${a.left}` : `verloren R${a.round}`, 22), `${win}/${N}`, Math.round(lv / N), 'Leck R' + (fl / N).toFixed(0), 'T3 R' + (t3 / N).toFixed(0), 'T5 R' + (t5 / N).toFixed(0), 'Rest', Math.round(left / N), lost.length ? 'verloren in ' + [...new Set(lost)].join(',') : '', 'max', a.peak); }
  const C = { win: 0, r: [] }; for (let i = 0; i < N * 2; i++) { seed = 1000 * (PI + 1) + i * 77 + 3; const r = play([], { abil: true, tail: casual }); if (r.won) C.win++; C.r.push(r.round); } C.r.sort((a, b) => a - b); console.log(pad('Anfänger', 20), `${C.win}/${N * 2} Siege, Runde im Mittel ${C.r[N]}`);
}

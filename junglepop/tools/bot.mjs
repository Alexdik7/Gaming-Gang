// Spielt ganze Partien ohne Bild. Plan = Liste [Runde, Befehl], Befehl: ['b',Typ,x,y] oder ['u',Index,Pfad].
import { WISSEN, WISSEN_IDS } from '../js/data/wissen.js';
import { World } from '../js/sim/world.js';
import { BAL } from '../js/config.js';
// REGEL=klasse|fest|rueck|misch|knapp|zaeh|pur: Partie mit Sonderregel (bringt ihre eigene Schwierigkeit mit). WISSEN=alle: der Spieler hat alle Kurse der Akademie, WISSEN=aufbau: Grund- und Aufbaukurs, WISSEN=grund: nur den ganzen Grundkurs, WISSEN=halb: je Ast die ersten vier Felder, WISSEN=nur-dt: Grund- und Aufbaukurs und den Meisterkurs nur in den genannten Ästen (d t m f h v), auch einzelne Felder: nur-h41-h52. TRUMPF=0: der Bot nutzt die Einmal-Knöpfe nicht
const WIS = { alle: WISSEN_IDS, aufbau: WISSEN_IDS.filter(k => (WISSEN[k].kurs || 0) < 2), grund: WISSEN_IDS.filter(k => !WISSEN[k].kurs), halb: WISSEN_IDS.filter(k => !WISSEN[k].kurs && WISSEN[k].s < 2) }[process.env.WISSEN] || (/^nur-/.test(process.env.WISSEN) ? WISSEN_IDS.filter(k => (WISSEN[k].kurs || 0) < 2 || process.env.WISSEN.slice(4).split('-').some(q => q && (q === k || q.length > 1 && !/\d|M/.test(q) && q.includes(k[0]) || q === k[0]))) : null);
export function play(plan, o = {}) {
  const w = new World({ map: o.map, fly: o.fly ?? BAL.fly, diff: o.diff || 'leicht', regel: o.regel ?? process.env.REGEL ?? '', prof: o.prof || null, wis: o.wis || WIS, ...(o.rounds && { rounds: o.rounds }) }), ids = []; let k = 0; const R = { leak: {}, t3: 0, t5: 0, first: 0, coins: {} };
  while (!w.over()) {
    while (k < plan.length) { const [r, c] = plan[k]; if (r > w.round) break; let ok; if (c[0] === 'b') { const id = w.do({ a: 'build', type: c[1], x: c[2], y: c[3] }); if (id) { ids.push(id); if (c[4]) w.do({ a: 'mode', id, mode: c[4] }); } ok = !!id; if (!ok && w.coins >= w.cost(c[1])) throw new Error('Platz ungültig: ' + c); } else { ok = w.do({ a: 'up', id: ids[c[1]], path: c[2] }); const m = ok && Math.max(...w.tower(ids[c[1]]).tiers); if (m >= 3 && !R.t3) R.t3 = w.round; if (m >= 5 && !R.t5) R.t5 = w.round; } if (!ok) break; k++; }
    for (const t of w.towers) if (t.kasse && (t.kasse >= t.st.bank?.cap || w.round >= w.max - 12)) w.do({ a: 'abheben', id: t.id });
    if (k >= plan.length && o.tail) o.tail(w, ids);
    if (w.truempfe().includes('v63')) w.do({ a: 'trumpf', id: 'v63' });
    R.coins[w.round] = w.coins; const r = w.round, L = w.lives; w.do({ a: 'start' }); let n = 0;
    while (w.phase === 'fight' && n++ < 50 * 400) { w.step(); if (n % 25 === 0 && process.env.TRUMPF !== '0' && w.gels.some(g => g.s > w.P.von(g.s) + w.P.len * .85)) for (const id of w.truempfe()) if (id !== 'hM' && !w.tBlock(id) && (id === 'vM' || w.round > w.max * .7)) { w.do({ a: 'trumpf', id }); break; } if (n % 12 === 0 && w.gels.length && w.jets().length) { let g = w.gels[0]; for (const q of w.gels) if (q.s > g.s) g = q; w.do({ a: 'finger', x: g.x, y: g.y }); } if (n % 50 === 0 && w.korb.length) for (const q of w.korb.slice()) w.do({ a: 'ernte', x: q.x, y: q.y }); if (o.abil && n % 25 === 0) { w.do({ a: 'abil', id: 'zahltag' }); w.do({ a: 'abil', id: 'klang' }); w.do({ a: 'abil', id: 'post' }); w.do({ a: 'abil', id: 'angebot' }); if (w.gels.length > 12) { w.do({ a: 'abil', id: 'regen' }); w.do({ a: 'abil', id: 'takt' }); w.do({ a: 'abil', id: 'basar' }); w.do({ a: 'abil', id: 'salve' }); } const big = w.gels.some(g => g.c >= 12); if (w.gels.length > 25 || big) for (const id of ['winter', 'bruell', 'umarm', 'wirbel2', 'sprung', 'tagnacht', 'finster', 'tausch', 'springs', 'sabo', 'feuer', 'riese', 'schauer', 'salve', 'trommelf', 'teppich', 'welle', 'enter', 'fang', 'chili', 'drache', 'mann', 'woge', 'idee', 'wunder', 'saat', 'ruf', 'dampf', 'auftritt', 'takt', 'basar', 'hagel', 'honigr', 'tanzk', 'frosch', 'druck', 'wurzel']) w.do({ a: 'abil', id }); } if (o.peak) R.peak = Math.max(R.peak || 0, w.gels.length); w.ev.length = 0; }
    if (w.lives < L) { R.leak[r] = L - w.lives; R.first ||= r; }
  }
  return { ...R, won: w.phase === 'won', lives: w.lives, round: w.round, left: w.coins, popped: w.popped, bought: k, w };
}
const G = [[1, ['b', 'nuss', 151, 228]], [2, ['b', 'trommel', 357, 321]], [3, ['u', 0, 0]], [5, ['u', 0, 0]], [10, ['u', 0, 0]], [14, ['b', 'boeller', 630, 224]], [15, ['u', 2, 0]], [16, ['u', 2, 0]], [19, ['u', 2, 0]]];
export const REF = {
  nuss: [...G, [24, ['u', 0, 0]], [34, ['u', 0, 0]], [34, ['u', 0, 1]], [35, ['u', 0, 1]]],
  knall: [...G, [24, ['u', 2, 0]], [35, ['u', 2, 0]], [35, ['u', 2, 2]], [36, ['u', 2, 2]], [38, ['u', 0, 0]]],
};
if (import.meta.url === 'file://' + process.argv[1]) for (const fly of [false, true]) for (const k in REF) { const t = performance.now(), r = play(REF[k], { fly, peak: true }); console.log(k, 'Flug', fly, r.won ? 'SIEG' : 'verloren R' + r.round, 'Leben', r.lives, 'Geld', r.left, 'T3', r.t3, 'T5', r.t5, 'Lecks', JSON.stringify(r.leak), 'max', r.peak, 'Geld v10/21', r.coins[10], r.coins[21], Math.round(performance.now() - t) + 'ms'); }

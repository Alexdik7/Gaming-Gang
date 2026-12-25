// Prüft viele Strategien mit je 25 leicht veränderten Aufstellungen. node tools/balance.mjs [Anzahl]
import { play } from './bot.mjs'; import { World } from '../js/sim/world.js'; import { MAP, PATH } from '../js/data/map.js'; import { TOWERS } from '../js/data/towers.js'; import { HEROES } from '../js/data/heroes.js'; import { Profil } from '../js/data/erfahrung.js';
const N = +process.argv[2] || 25, DI = process.argv[4] || 'leicht', [PI, PN] = (process.argv[3] || '0/1').split('/').map(Number), S = MAP.spots;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// [Typ, Platz] baut, 'i.p' baut Affe i auf Pfad p aus
const B = { n: ['nuss', S.nuss], t: ['trommel', S.trommel], b: ['boeller', S.boeller], e: ['eis', S.eis], n2: ['nuss', S.fang], b2: ['boeller', S.fang], t2: ['trommel', [357, 235]], s: ['stern', S.eis], s2: ['stern', S.trommel], h: ['schatten', S.eis], h2: ['schatten', S.trommel], k: ['kiko', [610, 330]] };
export const STRAT = {
  'Nuss A': 'n t 0.0 0.0 0.0 b 2.0 2.0 2.0 0.0 0.0 0.1 0.1 2.0', 'Nuss B': 'n t 0.1 0.1 0.1 b 2.0 2.0 0.0 0.0 0.1 0.1 2.0 2.0', 'Nuss C': 'n t 0.2 0.2 0.2 b 2.0 2.0 0.0 0.0 0.2 0.2 2.0 2.0',
  'Trommel A': 'n t 1.0 1.0 1.0 b 2.0 2.0 1.0 1.2 1.2 1.0 2.0', 'Trommel B': 'n t 1.0 1.1 1.1 1.1 b 2.0 2.0 1.0 2.0 1.1 1.1 2.0', 'Trommel C': 'n t 1.2 1.2 1.2 b 2.0 2.0 1.0 1.0 1.2 1.2 2.0',
  'Böller A': 'n t 0.0 0.0 b 2.0 2.0 2.0 2.0 2.2 2.2 2.0 0.0', 'Böller B': 'n t 0.0 0.0 b 2.1 2.1 2.1 2.0 2.0 2.1 0.0 2.1', 'Böller C': 'n t 0.0 0.0 b 2.2 2.2 2.2 2.0 2.0 2.2 0.0 2.2',
  'Eis A + Trommel C': 'n t e 1.2 1.2 1.2 2.0 2.0 2.0 1.2 1.0 1.0 1.2 2.0 2.1 2.1', 'Eis B + Böller A': 'n e t b 3.0 3.0 3.0 1.1 1.1 1.1 3.0 1.1 3.0', 'Eis C': 'n t e 2.2 2.2 2.2 0.0 0.0 2.2 2.0 2.0 2.2 0.0 0.0',
  'Stern A': 'n s2 1.0 1.0 b k 1.0 1.0 0.2 2.0 2.0 2.0 1.2 1.0 2.0', 'Stern B': 'n s2 1.1 1.1 b k 1.1 1.1 1.2 2.0 2.0 2.0 1.2 1.1 2.0', 'Stern C': 'n s2 1.2 1.2 b k 1.2 1.2 1.0 2.0 2.0 2.0 1.0 1.2 2.0',
  'Schatten A': 'n h2 1.0 1.0 b k 1.0 2.0 2.0 1.0 1.1 1.1 2.0 1.0 2.0', 'Schatten B': 'n h2 1.1 1.1 b k 1.1 2.0 2.0 1.1 1.0 1.0 2.0 1.1 2.0', 'Schatten C': 'n h2 1.2 1.2 b k 1.2 2.0 2.0 1.2 1.0 1.0 2.0 1.2 2.0', 'Kiko früh': 'k n t 1.0 1.0 b 1.0 3.0 3.0 1.2 3.0 1.0 1.2 3.0',
  'Viele kleine': 'n t b n2 e 0.0 0.0 1.0 1.0 2.0 2.0 3.0 3.0 4.0 4.0 1.2 1.2 2.2 2.2 0.0 1.0 2.0 4.0 0.0 2.0 1.0',
};
// Seit Runde 24 braucht jeder Plan Augen für Getarnte: wer keinen eigenen Späher hat, holt nach dem letzten Bau Kiko
for (const n in STRAT) { const q = STRAT[n].split(' '); if (!q.includes('k')) { let i = 0; q.forEach((c, k) => { if (B[c]) i = k; }); q.splice(i + 1, 0, 'k'); STRAT[n] = q.join(' '); } }
export function plan(str, jit = 0, late = 0) { const w = new World({ coins: 1e6 }), L = []; for (const q of str.split(' ')) { const r = late ? 1 + Math.floor(rnd() * late * L.length / 6) : 1; if (B[q]) { let [ty, [x, y]] = B[q], p = null; for (let i = 0; i < 200 && !p; i++) { const J = jit * (1 + i / 50), X = x + (rnd() - .5) * 2 * J, Y = y + (rnd() - .5) * 2 * J; if (w.canPlace(X, Y)) p = [X, Y]; } p ||= [x, y]; w.do({ a: 'build', type: ty, x: p[0], y: p[1] }); L.push([r, ['b', ty, ...p]]); } else { const [i, k] = q.split('.').map(Number); L.push([r, ['u', i, k]]); } } for (let i = 1; i < L.length; i++) L[i][0] = Math.max(L[i][0], L[i - 1][0]); return L; }
// Restgeld: günstigsten möglichen Ausbau kaufen, sonst einen weiteren Affen an einem freien Platz nahe am Weg
const spot = (w) => { for (let i = 0; i < 300; i++) { const x = 40 + rnd() * 920, y = 40 + rnd() * 480; if (w.canPlace(x, y) && PATH.dist(x, y) < 105) return [x, y]; } };
export function tail(w) { for (let k = 0; k < 40; k++) { const h = w.hero(), L = []; if (h && h.lvl < 20 && w.lvCost(h) < w.coins * .3 && w.do({ a: 'level', id: h.id })) continue; for (const t of w.towers) for (let p = 0; p < 3; p++) if (!t.hero && !w.upBlock(t, p) && (t.tiers[p] >= 2 || Math.max(...t.tiers) >= 3 || w.round > 20)) L.push([w.upCost(t, p), t, p]); L.sort((a, b) => a[0] - b[0]); if (L.length && L[0][0] <= 1300) { if (!w.do({ a: 'up', id: L[0][1].id, path: L[0][2] })) return; } else { const ty = ['boeller', 'trommel', 'nuss', 'eis'][w.towers.length % 4], s = spot(w); if (!s || !w.do({ a: 'build', type: ty, x: s[0], y: s[1] })) return; } } }
export function casual(w) { // Anfänger: baut irgendwo am Weg, kauft meist den höchsten Pfad eines beliebigen Affen
  for (let k = 0; k < 8; k++) {
    if (w.round >= 23 && !w.towers.some(t => t.st.see) && rnd() < .7) { const t = w.towers.find(t => t.type === 'nuss' && !w.upBlock(t, 2)), s = spot(w); if (t ? w.do({ a: 'up', id: t.id, path: 2 }) : s && w.do({ a: 'build', type: 'schatten', x: s[0], y: s[1] })) continue; return; } // liest den Hinweis
    if (!w.hero() && w.round > 4 && rnd() < .25 && w.coins >= w.price(540)) { const s = spot(w); if (s) w.do({ a: 'build', type: 'kiko', x: s[0], y: s[1] }); }
    const ids = Object.keys(TOWERS).filter(i => TOWERS[i].cost <= w.coins), L = []; for (const t of w.towers) for (let p = 0; p < 3; p++) if (!w.upBlock(t, p) && w.upCost(t, p) <= w.coins) L.push([t, p]);
    if (!L.length && !ids.length) return;
    if (ids.length && w.towers.length < 12 && (w.towers.length < 2 || !L.length && w.towers.length < 5 || rnd() < .22)) { const s = spot(w); if (s) w.do({ a: 'build', type: ids[rnd() * ids.length | 0], x: s[0], y: s[1] }); }
    else if (L.length) { L.sort((a, b) => b[0].tiers[b[1]] - a[0].tiers[a[1]]); const [t, p] = L[rnd() < .6 ? 0 : rnd() * L.length | 0]; w.do({ a: 'up', id: t.id, path: p }); } else return;
    if (rnd() < .25) return;
  }
}
// Plant voraus: zuerst Augen für Getarnte, dann Kiko, dann einen Hauptpfad nach dem anderen bis Stufe 5 mit passenden Nebenstufen
const MAIN = [['boeller', 1, 0], ['stern', 0, 2], ['schatten', 2, 0], ['nuss', 2, 0], ['trommel', 0, 2], ['eis', 1, 0], ['boeller', 0, 1], ['stern', 1, 2], ['schatten', 0, 2], ['nuss', 0, 1], ['stern', 2, 0], ['eis', 2, 0], ['trommel', 1, 0], ['boeller', 2, 0], ['schatten', 1, 0], ['nuss', 1, 0], ['trommel', 2, 0], ['eis', 0, 2]];
export function pro(w, o = {}) {
  const off = o.off || 0, MA = o.main || MAIN, M = i => MA[(i + off) % MA.length]; w.job ||= new Map();
  for (let n = 0; n < 60; n++) {
    if (w.round >= 19 && !w.towers.some(t => t.st.see && !t.hero)) { const t = w.towers.find(t => t.type === 'nuss' && !w.upBlock(t, 2)); if (t ? w.do({ a: 'up', id: t.id, path: 2 }) : put(w, 'schatten')) continue; return; }
    const h = w.hero(); if (!h && w.round >= 8 && !o.nohero) { if (put(w, 'kiko')) continue; return; }
    // begonnene Pfade zu Ende führen
    let best = null; for (const t of w.towers) { if (t.hero) continue; let J = w.job.get(t.id); if (!J) { const L = [...w.job.values()], q = MA.map((_, i) => M(i)).find(q => q[0] === t.type && !L.some(k => k[0] === q[0] && k[1] === q[1])); if (!q) continue; w.job.set(t.id, J = [q[0], q[1], q[2]]); } const [, a, b] = J, p = t.tiers[a] < 3 ? a : t.tiers[b] < 2 && t.tiers[b] <= t.tiers[a] - 3 ? b : a; if (w.upBlock(t, p) || t.tiers[p] >= (o.stop?.[t.type] ?? 9)) continue; const c = w.upCost(t, p), v = t.tiers[p] * 10 - c / 500; if (!best || v > best.v) best = { v, c, t, p }; }
    if (h && w.lvCost(h) > 0 && w.lvCost(h) < w.coins * (o.hero ?? .35)) { w.do({ a: 'level', id: h.id }); continue; }
    if (best) { if (w.coins >= best.c) { w.do({ a: 'up', id: best.t.id, path: best.p }); continue; } if (best.c > 700 && w.coins < best.c && w.towers.length < 3) { const ty = M(w.towers.length)[0]; if (put(w, ty)) continue; } return; }
    const L = [...w.job.values()], q = MA.map((_, i) => M(i)).find(q => !L.some(k => k[0] === q[0] && k[1] === q[1])); if (!q || !put(w, q[0])) return;
  }
}
// Will den Himmelsweber: eine Grundverteidigung, dann drei Sternenmagier bis Stufe 5, verschmelzen und danach Münzen in den Grad
const HIM = [['stern', 0, 2], ['boeller', 1, 0], ['stern', 1, 2], ['stern', 2, 0]];
export function himmel(w, o = {}) {
  const e = w.towers.find(t => t.end); if (e) { while (w.do({ a: 'grad', id: e.id, n: 1 })); pro(w, o); return; }
  const s = w.towers.find(t => t.type === 'stern' && Math.max(...t.tiers) === 5), f = s && w.fusion(s); if (f && !f.why) { const ids = o.opfer ? w.opferbar(f.own).filter(t => t.type !== 'boeller').map(t => t.id) : []; const id = w.do({ a: 'fuse', id: s.id, with: ids }); if (id) { o.on?.(w, w.tower(id)); return himmel(w, o); } return; }
  pro(w, { ...o, off: 0, main: HIM, stop: { boeller: 3 }, hero: .04 });
}
// Laufbahn: Ein Spieler beginnt ohne Erfahrung und spielt N Partien hintereinander. EP=1 node tools/balance.mjs 6 0/4 leicht (oder weg = je zweimal Leicht, Mittel, Schwer)
// Freischalten: Der Anfänger nimmt meist die billigste Stufe, der Planer die, die sein Affe gerade braucht.
function lerne(w, plan) { for (const t of w.towers) if (!t.hero && !t.end) { const J = w.job?.get(t.id); for (let i = 0; i < 9; i++) { const L = [0, 1, 2].filter(p => w.prof.kann(t.type, p) && (!plan || !J || p === J[1] || (p === J[2] && w.prof.stufe(t.type, p) < 2))); if (!L.length) break; L.sort((a, b) => w.prof.kosten(t.type, a) - w.prof.kosten(t.type, b)); w.prof.lern(t.type, plan && J && L.includes(J[1]) ? J[1] : L[rnd() < .6 ? 0 : rnd() * L.length | 0]); } } }
function laufbahn(N, plan, sd) { seed = sd; const prof = new Profil(), O = []; for (let i = 0; i < N; i++) { const e = {}, diff = DI === 'weg' ? ['leicht', 'leicht', 'mittel', 'mittel', 'schwer', 'schwer'][i] : DI; const r = play([], { diff, abil: true, prof, tail: w => { lerne(w, plan); const o = () => plan ? pro(w, { off: sd % 6 }) : casual(w); o(); lerne(w, plan); o(); const m = Math.max(0, ...w.towers.filter(t => !t.hero).map(t => Math.max(...t.tiers))); for (let k = 1; k <= m; k++) e[k] ||= w.round; } }); O.push({ won: r.won, r: r.round, l: r.lives, e, auf: Object.values(prof.auf).flat().reduce((a, b) => a + b, 0), t5: Object.values(prof.auf).flat().filter(n => n === 5).length }); } return O; }
const put = (w, ty) => { let b = null, bv = -1; if (w.coins < w.price((TOWERS[ty] || HEROES[ty]).cost)) return 0; for (let i = 0; i < 60; i++) { const s = spot(w); if (!s) return 0; let v = rnd() * 25; for (let k = 0; k < PATH.len; k += 40) { const p = PATH.at(k, {}); if (Math.hypot(p.x - s[0], p.y - s[1]) < 160) v += 8; } if (v > bv) { bv = v; b = s; } } return w.do({ a: 'build', type: ty, x: b[0], y: b[1] }); };
if (import.meta.url === 'file://' + process.argv[1]) {
  const pad = (s, n) => String(s).padEnd(n), anf = () => { const C = { win: 0, r: [] }; for (let i = 0; i < N * 2; i++) { seed = 1000 * (PI + 1) + i * 77 + 3; const r = play([], { diff: DI, abil: true, tail: casual }); if (r.won) C.win++; C.r.push(r.round); } C.r.sort((a, b) => a - b); console.log(pad('Anfänger', 20), `${C.win}/${N * 2} Siege, Runde im Mittel ${C.r[N]}`); };
  if (process.env.EP) { for (const plan of [0, 1]) { const A = []; for (let i = PI; i < 12; i += PN) A.push(laufbahn(N, plan, 4001 + i * 7919)); for (let g = 0; g < N; g++) { const q = A.map(a => a[g]), M = f => { const L = q.map(f).filter(x => x).sort((a, b) => a - b); return L.length ? L[L.length >> 1] : '–'; }; console.log(plan ? 'Planer  ' : 'Anfänger', 'Partie', g + 1, `Siege ${q.filter(x => x.won).length}/${q.length}`, 'Runde', M(x => x.r), 'Leben', M(x => x.l), 'Stufe 1–5 ab R', [1, 2, 3, 4, 5].map(k => M(x => x.e[k])).join(' '), 'offen', M(x => x.auf) + '/90', 'Fünfer', M(x => x.t5)); } } process.exit(); }
  if (process.argv[5]) { anf(); process.exit(); }
  if (DI !== 'leicht') { const T = []; for (let v = 0; v < N; v++) { if (v % PN !== PI) continue; seed = 501 + v * 91; const e = { r60: 0 }, r = play([], { diff: DI, abil: true, peak: true, tail: w => { if (process.env.HIM) himmel(w, { off: v % 6, opfer: v % 2, on: (w, t) => { e.fr = w.round; e.fg = t.grad; } }); else pro(w, { off: v % 6 }); const t5 = w.towers.filter(t => Math.max(...t.tiers) >= 5 && !t.hero).length; if (t5 >= 3 && !e.t53) e.t53 = w.round; e.t5 = t5; } }); let pay = 0; for (const t of r.w.towers) pay += t.paid; T.push(r.won); console.log(v, 'Reihe ab', MAIN[v % 6].slice(0, 2).join(), r.won ? `SIEG ${r.lives} L` : `verloren R${r.round}`, 'erstes Leck R' + (r.first || '–'), 'drei Fünfer ab R' + (e.t53 || '–'), 'Fünfer', e.t5, ...(e.fr ? ['Verschmelzung R' + e.fr, 'Grad', e.fg, '→', r.w.towers.find(t => t.end)?.grad] : []), 'Kiko', r.w.hero()?.lvl, 'Wert', pay, 'max', r.peak, 'Lecks', JSON.stringify(r.leak).slice(0, 90)); } console.log(DI, T.filter(Boolean).length + '/' + T.length); process.exit(); }
  console.log(pad('Strategie', 20), 'ideal'.padEnd(22), 'Varianten: Siege, Ø Leben, Ø erste Lecks, T3, T5, Rest');
  for (const k of Object.keys(STRAT).filter((_, i) => i % PN === PI)) { const a = play(plan(STRAT[k]), { abil: true, peak: true, tail }); let win = 0, lv = 0, fl = 0, t3 = 0, t5 = 0, left = 0, lost = []; for (let i = 0; i < N; i++) { const r = play(plan(STRAT[k], 40, i % 3), { abil: true, tail }); if (r.won) win++; else lost.push(r.round); lv += r.lives; fl += r.first || 41; t3 += r.t3; t5 += r.t5; left += r.left; }
    console.log(pad(k, 20), pad(a.won ? `Sieg ${a.lives} L, Rest ${a.left}` : `verloren R${a.round}`, 22), `${win}/${N}`, Math.round(lv / N), 'Leck R' + (fl / N).toFixed(0), 'T3 R' + (t3 / N).toFixed(0), 'T5 R' + (t5 / N).toFixed(0), 'Rest', Math.round(left / N), lost.length ? 'verloren in ' + [...new Set(lost)].join(',') : '', 'max', a.peak); }
  anf();
}

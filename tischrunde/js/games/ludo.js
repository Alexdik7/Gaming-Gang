// Ludo: Würfeln, Figuren einmal um die Runde ins Ziel bringen, Gegner rauswerfen. Reine Regeln ohne DOM.
// Die Bahn ist ein Ring mit L Feldern. Position einer Figur: -1 = im Haus, 0 … L-1 = Schritte ab dem eigenen Startfeld,
// L … L+P-1 = Zielfeld. Bis 4 Spieler: klassisches Kreuz-Brett mit 40 Feldern (S = 4; bei 2 Spielern sitzen sich beide gegenüber),
// ab 5 Spielern ein Ring mit kürzeren Abschnitten.
export const options = o => ({ pieces: [2, 3, 4].includes(+(o && o.pieces)) ? +o.pieces : 4 });
export function layout(n) { const S = n <= 4 ? 4 : n, seg = S <= 4 ? 10 : 8; return { S, seg, L: S * seg, start: Array.from({ length: n }, (_, i) => (n === 2 ? i * 2 : i) * seg) }; }
const abs = (st, pi, p) => (st.start[pi] + p) % st.L;

// Welche Figuren von pi dürfen mit dem Wurf d ziehen?
export function legal(st, pi, d) {
  const pos = st.pos[pi], out = [];
  for (let k = 0; k < pos.length; k++) {
    const p = pos[k], t = p < 0 ? (d === 6 ? 0 : -9) : p + d;
    if (t < 0 || t >= st.L + st.P || pos.includes(t) || p >= st.L + st.P) continue;
    if (!out.some(q => pos[q] === p && p < 0)) out.push(k);   // aus dem Haus reicht eine Figur zur Auswahl
  }
  return out;
}
function move(st, pi, k) {
  const pos = st.pos[pi], from = pos[k], to = from < 0 ? 0 : from + st.die, me = st.ps[pi].name; let hit = -1;
  pos[k] = to;
  if (to < st.L) {
    const a = abs(st, pi, to);
    st.pos.forEach((q, j) => { if (j !== pi) q.forEach((p, m) => { if (p >= 0 && p < st.L && abs(st, j, p) === a) { q[m] = -1; hit = j; } }); });
  }
  st.last = { pi, k, from, to, hit }; st.ev = hit >= 0 ? 'hit' : to >= st.L ? 'home' : from < 0 ? 'out' : 'move';
  st.msg = hit >= 0 ? `${me} wirft ${st.ps[hit].name} raus!` : to >= st.L ? `${me} bringt eine Figur ins Ziel` : from < 0 ? `${me} kommt mit einer Figur heraus` : `${me} zieht ${st.die}`;
  if (pos.every(p => p >= st.L)) { st.over = true; st.phase = 'end'; st.msg = me + ' hat alle Figuren im Ziel!'; return; }
  if (st.die === 6) { st.phase = 'roll'; st.tries = 0; st.msg += ' · Sechs: nochmal würfeln'; } else pass(st);
}
function pass(st) { st.turn = (st.turn + 1) % st.ps.length; st.phase = 'roll'; st.tries = 0; st.moves = []; }

export const ludo = {
  id: 'ludo', name: 'Ludo', icon: '🏁', min: 2, max: 6, hot: true,
  sub: 'Der Klassiker: laufen und rauswerfen', defaults: { pieces: 4 }, options,
  init(ps, o) {
    const P = options(o).pieces, lay = layout(ps.length);
    return Object.assign({ ps, P, pos: ps.map(() => Array(P).fill(-1)), turn: 0, die: 0, dieBy: -1, phase: 'roll', tries: 0, moves: [], last: null, ev: '', msg: ps[0].name + ' beginnt', over: false, n: 0 }, lay);
  },
  // Befehle: roll · move {k}
  cmd(st, pi, c, now, rnd = Math.random) {
    if (st.over || pi !== st.turn) return 'nicht dran';
    const me = st.ps[pi].name;
    if (c.t === 'roll') {
      if (st.phase !== 'roll') return 'erst ziehen';
      st.die = 1 + Math.floor(rnd() * 6); st.dieBy = pi; st.n++; st.rc = (st.rc || 0) + 1; st.ev = 'roll'; st.last = null;
      const mv = legal(st, pi, st.die);
      if (!mv.length) {
        const stuck = st.pos[pi].every(p => p < 0 || p >= st.L);   // nichts auf der Bahn: drei Versuche für eine Sechs
        if (stuck && ++st.tries < 3) { st.msg = `${me} würfelt ${st.die} – noch ${3 - st.tries} ${st.tries === 2 ? 'Versuch' : 'Versuche'}`; return; }
        st.msg = `${me} würfelt ${st.die} und kann nicht ziehen`; pass(st); return;
      }
      if (mv.length === 1) { move(st, pi, mv[0]); return; }          // nur ein Zug möglich: er wird gleich ausgeführt
      st.moves = mv; st.phase = 'move'; st.msg = `${me} würfelt ${st.die} – welche Figur?`; return;
    }
    if (c.t === 'move') {
      const k = c.k | 0; if (st.phase !== 'move' || !st.moves.includes(k)) return 'geht nicht';
      st.n++; st.moves = []; move(st, pi, k); return;
    }
    return 'unbekannt';
  },
  view(st) { return st; },
  ranking(st) {
    return st.ps.map((p, i) => { const home = st.pos[i].filter(q => q >= st.L).length; return { i, name: p.name, pts: home * 10000 + st.pos[i].reduce((s, q) => s + Math.max(0, q), 0), txt: home + '/' + st.P + ' im Ziel' }; }).sort((a, b) => b.pts - a.pts);
  }
};

// Mäxchen (Lügen-Würfeln): zwei Würfel verdeckt, ansagen, weitergeben – glauben oder aufdecken. Reine Regeln ohne DOM.
// Rangfolge: 31 < 32 < 41 … < 65 < Pasch 11 … 66 < Mäxchen (21)
export const ORDER = [31, 32, 41, 42, 43, 51, 52, 53, 54, 61, 62, 63, 64, 65, 11, 22, 33, 44, 55, 66, 21];
export const rk = v => ORDER.indexOf(v);
export const val = (a, b) => Math.max(a, b) * 10 + Math.min(a, b);
export const fmt = v => v === 21 ? 'Mäxchen' : v % 11 === 0 ? v / 11 + 'er-Pasch' : String(v);
export const SHOW = 5500;                            // so lange bleibt das Aufdecken stehen
export const options = o => ({ lives: [3, 5].includes(+(o && o.lives)) ? +o.lives : 3 });
const alive = st => st.lives.filter(l => l > 0).length;
const next = (st, i) => { const n = st.ps.length; do i = (i + 1) % n; while (!st.lives[i]); return i; };
const die = rnd => 1 + Math.floor(rnd() * 6);

function lose(st, who, k, now, rev) {
  st.lives[who] = Math.max(0, st.lives[who] - k); if (!st.lives[who]) st.out.push(who);
  rev.loser = who; rev.loss = k; rev.gone = !st.lives[who];
  st.rev = rev; st.phase = 'reveal'; st.until = now + SHOW; st.n++;
}

export const max = {
  id: 'max', name: 'Mäxchen', icon: '🤥', min: 2, max: 6, hot: false,
  sub: 'Würfeln, ansagen, bluffen', defaults: { lives: 3 }, options,
  init(ps, o) {
    const L = options(o).lives;
    return { ps, lives: ps.map(() => L), max: L, turn: 0, phase: 'roll', dice: null, said: 0, from: -1, rev: null, out: [], round: 1, over: false, n: 0 };
  },
  // Befehle: roll · say {v} · believe · doubt
  cmd(st, pi, c, now, rnd = Math.random) {
    if (st.over || pi !== st.turn) return 'nicht dran';
    const me = st.ps[pi].name;
    if (c.t === 'roll') { if (st.phase !== 'roll') return 'geht nicht'; st.dice = [die(rnd), die(rnd)]; st.phase = 'say'; st.n++; return; }
    if (c.t === 'say') {
      const v = c.v | 0;
      if (st.phase !== 'say' || rk(v) < 0 || (st.said && rk(v) <= rk(st.said))) return 'muss höher sein';
      st.said = v; st.from = pi; st.turn = next(st, pi); st.phase = 'judge'; st.n++; return;
    }
    if (st.phase !== 'judge') return 'geht nicht';
    const liar = st.ps[st.from].name;
    if (c.t === 'believe') {
      if (st.said === 21) { lose(st, pi, 1, now, { dice: null, said: 21, from: st.from, by: pi, msg: `${me} glaubt das Mäxchen und gibt ein Leben ab.` }); return; }
      st.phase = 'roll'; st.dice = null; st.n++; return;
    }
    if (c.t === 'doubt') {
      const real = val(st.dice[0], st.dice[1]), truth = rk(real) >= rk(st.said), k = st.said === 21 ? 2 : 1;
      lose(st, truth ? pi : st.from, k, now, { dice: st.dice, real, said: st.said, from: st.from, by: pi, truth,
        msg: truth ? `${liar} hatte wirklich ${fmt(real)}! ${me} verliert ${k} Leben.` : `Gelogen! ${liar} hatte nur ${fmt(real)} und verliert ${k} Leben.` });
      return;
    }
    return 'unbekannt';
  },
  tick(st, now) {
    if (st.phase !== 'reveal' || now < st.until) return false;
    if (alive(st) < 2) { st.over = true; st.phase = 'end'; return true; }
    const l = st.rev.loser; st.turn = st.lives[l] ? l : next(st, l);       // wer verloren hat, fängt neu an
    st.said = 0; st.from = -1; st.dice = null; st.rev = null; st.phase = 'roll'; st.round++; st.n++; return true;
  },
  // Die Würfel sieht nur, wer gerade gewürfelt hat – bis jemand aufdeckt
  view(st, mine) {
    return { ps: st.ps, lives: st.lives, max: st.max, turn: st.turn, phase: st.phase, said: st.said, from: st.from, rev: st.rev, round: st.round, over: st.over, n: st.n,
      dice: st.phase === 'say' && mine.includes(st.turn) ? st.dice : null, out: st.out };
  },
  ranking(st) {
    return st.ps.map((p, i) => { const o = st.out.indexOf(i); return { i, name: p.name, pts: o < 0 ? st.ps.length + st.lives[i] : o, txt: o < 0 ? '♥'.repeat(st.lives[i]) : 'raus' }; }).sort((a, b) => b.pts - a.pts);
  }
};

// Schwimmen (Einunddreißig): 3 Handkarten, 3 offene in der Mitte, reihum tauschen – wer am Ende am wenigsten hat, verliert ein Leben.
// Karten wie bei Mau-Mau (ein 32er-Blatt). Reine Regeln ohne DOM.
import { suit, rank } from './mau.js';
const PTS = [7, 8, 9, 10, 10, 10, 10, 11];
export const SHOW = 8000, LIVES = 3;                  // 3 Leben, bei 0 „schwimmt“ man, danach ist man raus
// Wert einer Hand: höchste Summe einer Farbe · drei gleiche = 30,5 · drei Asse = 33 („Feuer“)
export function handVal(h) {
  if (h.length === 3 && h.every(c => rank(c) === rank(h[0]))) return rank(h[0]) === 7 ? 33 : 30.5;
  const s = [0, 0, 0, 0]; for (const c of h) s[suit(c)] += PTS[rank(c)]; return Math.max(...s);
}
export const valTxt = v => v === 33 ? 'Feuer!' : v === 30.5 ? '30½' : String(v);
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
const alive = st => st.ps.map((_, i) => i).filter(i => st.lives[i] >= 0);
const next = (st, i) => { const n = st.ps.length; do i = (i + 1) % n; while (st.lives[i] < 0); return i; };

function showdown(st, now, why) {
  const A = alive(st), vals = st.ps.map((_, i) => st.lives[i] >= 0 ? handVal(st.hands[i]) : null);
  const fire = A.filter(i => vals[i] === 33), low = Math.min(...A.map(i => vals[i]));
  let losers = fire.length ? A.filter(i => vals[i] !== 33) : A.filter(i => vals[i] === low);
  if (losers.length === A.length) losers = [];        // alle gleich: niemand verliert
  for (const i of losers) { st.lives[i]--; if (st.lives[i] < 0) st.out.push(i); }
  if (!alive(st).length) { for (const i of losers) { st.lives[i]++; st.out.pop(); } losers = []; }
  st.res = { vals, losers, why, hands: st.hands.map((h, i) => vals[i] === null ? null : h.slice()) };
  st.phase = 'show'; st.until = now + SHOW; st.n++;
}
function deal(st, now, rnd) {
  st.pile = shuffle([...Array(32).keys()], rnd);
  st.hands = st.ps.map((_, i) => st.lives[i] >= 0 ? st.pile.splice(-3) : []); st.mid = st.pile.splice(-3);
  st.knock = -1; st.passes = 0; st.res = null; st.phase = 'play'; st.turn = st.start; st.msg = st.ps[st.turn].name + ' beginnt'; st.n++;
  const top = alive(st).find(i => handVal(st.hands[i]) >= 31);
  if (top !== undefined) showdown(st, now, st.ps[top].name + ' hat schon beim Austeilen ' + valTxt(handVal(st.hands[top])) + '!');
}

export const schwimmen = {
  id: 'schwimmen', name: 'Schwimmen', icon: '🏊', min: 2, max: 6, hot: false,
  sub: 'Auf 31 sammeln, klopfen', defaults: {},
  init(ps, o, now, rnd = Math.random) {
    const st = { ps, lives: ps.map(() => LIVES), out: [], round: 1, start: 0, over: false, n: 0 };
    deal(st, now, rnd); return st;
  },
  // Befehle: swap {h, m} (eine Hand- gegen eine Mittelkarte) · all (alle drei) · pass (schieben) · knock (klopfen)
  cmd(st, pi, c, now, rnd = Math.random) {
    if (st.over || st.phase !== 'play') return 'gerade nicht';
    if (pi !== st.turn) return 'nicht dran';
    const me = st.ps[pi].name, hand = st.hands[pi]; st.by = pi;
    if (c.t === 'swap') {
      const hi = hand.indexOf(c.h | 0), mi = st.mid.indexOf(c.m | 0); if (hi < 0 || mi < 0 || c.h === undefined || c.m === undefined) return 'Karte fehlt';
      [hand[hi], st.mid[mi]] = [st.mid[mi], hand[hi]]; st.passes = 0; st.msg = me + ' tauscht eine Karte';
    } else if (c.t === 'all') { [st.hands[pi], st.mid] = [st.mid, hand]; st.passes = 0; st.msg = me + ' tauscht alle drei Karten'; }
    else if (c.t === 'pass') { st.passes++; st.msg = me + ' schiebt'; }
    else if (c.t === 'knock') { if (st.knock >= 0) return 'es wurde schon geklopft'; st.knock = pi; st.passes = 0; st.msg = me + ' klopft – alle anderen sind noch einmal dran'; }
    else return 'unbekannt';
    st.n++;
    const v = handVal(st.hands[pi]);
    if (v >= 31) return showdown(st, now, `${me} hat ${valTxt(v)}!`);
    st.turn = next(st, pi);
    if (st.turn === st.knock) return showdown(st, now, st.ps[st.knock].name + ' hat geklopft – Karten auf den Tisch!');
    if (st.passes >= alive(st).length) {
      if (st.pile.length < 3) return showdown(st, now, 'Alle schieben und der Stapel ist leer.');
      st.mid = st.pile.splice(-3); st.passes = 0; st.msg = 'Alle haben geschoben – neue Karten in der Mitte';
    }
  },
  tick(st, now, rnd = Math.random) {
    if (st.phase !== 'show' || now < st.until) return false;
    if (alive(st).length < 2) { st.over = true; st.phase = 'end'; return true; }
    st.round++; st.start = next(st, st.start); deal(st, now, rnd); return true;
  },
  // Eigene Hand und die Mitte sind sichtbar, fremde Hände erst beim Aufdecken
  view(st, mine) {
    const me = mine.length ? mine[0] : -1, own = me >= 0 && st.lives[me] >= 0 ? st.hands[me] : null;
    return { ps: st.ps, lives: st.lives, out: st.out, turn: st.turn, knock: st.knock, phase: st.phase, mid: st.mid, hand: own, val: own && own.length ? handVal(own) : 0, round: st.round, msg: st.msg, by: st.by, n: st.n, over: st.over, pileN: st.pile.length,
      res: st.phase === 'show' || st.over ? st.res : null };
  },
  ranking(st) {
    return st.ps.map((p, i) => { const o = st.out.indexOf(i); return { i, name: p.name, pts: o < 0 ? st.ps.length + st.lives[i] : o, txt: o >= 0 ? 'raus' : st.lives[i] ? '♥'.repeat(st.lives[i]) : 'schwimmt' }; }).sort((a, b) => b.pts - a.pts);
  }
};

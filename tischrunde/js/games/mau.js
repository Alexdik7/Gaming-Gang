// Mau-Mau mit dem 32er-Blatt (ab 5 Spielern zwei Blätter). Reine Regeln ohne DOM.
// Karte = Zahl: Farbe (c % 32) >> 3, Wert c % 8. Sonderkarten: 7 = zwei ziehen (stapelbar), 8 = Aussetzen, Bube = Wunschfarbe.
export const SUITS = ['♣', '♠', '♥', '♦'], RANKS = ['7', '8', '9', '10', 'B', 'D', 'K', 'A'];
const VAL = [7, 8, 9, 10, 20, 10, 10, 11];          // Minuspunkte für Karten, die am Rundenende auf der Hand bleiben
export const HAND = 5, PAUSE = 7000;
export const suit = c => (c % 32) >> 3, rank = c => c % 8;
export const label = c => SUITS[suit(c)] + RANKS[rank(c)];
export const options = o => ({ rounds: [1, 3, 5].includes(+(o && o.rounds)) ? +o.rounds : 3 });

// Darf die Karte auf den Stapel? t = { top, suit, pend }
export function canPlay(t, c) {
  const r = rank(c);
  if (t.pend) return r === 0;                        // auf eine 7 hilft nur eine 7
  if (r === 4) return rank(t.top) !== 4;             // Bube geht auf alles, nur nicht auf einen Buben
  return suit(c) === t.suit || (rank(t.top) !== 4 && r === rank(t.top));
}
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
function deal(st, rnd) {
  const n = st.ps.length;
  do {
    st.pile = shuffle([...Array(n > 4 ? 64 : 32).keys()], rnd);
    st.hands = st.ps.map(() => st.pile.splice(-HAND)); st.top = st.pile.pop();
  } while ([0, 1, 4].includes(rank(st.top)));        // keine Sonderkarte als Startkarte
  st.disc = [st.top]; st.suit = suit(st.top); st.pend = 0; st.drew = false; st.phase = 'play'; st.res = null;
  st.turn = (st.round - 1) % n; st.msg = st.ps[st.turn].name + ' beginnt'; st.ev = 'deal'; st.n++;
}
function take(st, pi, k, rnd) {
  let got = 0;
  for (; got < k; got++) {
    if (!st.pile.length) { st.pile = shuffle(st.disc.splice(0, st.disc.length - 1), rnd); if (!st.pile.length) break; }
    st.hands[pi].push(st.pile.pop());
  }
  return got;
}
const step = (st, k) => { st.turn = (st.turn + k) % st.ps.length; st.drew = false; };

export const mau = {
  id: 'mau', name: 'Mau-Mau', icon: '🃏', min: 2, max: 6, hot: false,
  sub: 'Karten loswerden: 7, 8 und Bube', defaults: { rounds: 3 }, options,
  init(ps, o, now, rnd = Math.random) {
    const st = Object.assign({ ps, round: 1, total: ps.map(() => 0), over: false, n: 0 }, options(o));
    deal(st, rnd); return st;
  },
  // Befehle: play {c, wish} · draw · pass
  cmd(st, pi, c, now, rnd = Math.random) {
    if (st.phase !== 'play') return 'gerade nicht';
    if (pi !== st.turn) return 'nicht dran';
    const me = st.ps[pi].name, hand = st.hands[pi]; st.by = pi;
    if (c.t === 'play') {
      const card = c.c | 0, at = hand.indexOf(card), r = rank(card);
      if (at < 0 || !canPlay(st, card)) return 'passt nicht';
      const wish = c.wish | 0;
      if (r === 4 && hand.length > 1 && !(c.wish >= 0 && c.wish <= 3)) return 'Wunschfarbe fehlt';
      hand.splice(at, 1); st.disc.push(card); st.top = card; st.suit = suit(card); st.n++; st.ev = 'play';
      st.msg = me + ' legt ' + label(card);
      if (!hand.length) {
        const pts = st.hands.map(h => h.reduce((s, x) => s + VAL[rank(x)], 0));
        pts.forEach((p, i) => { st.total[i] -= p; });
        st.res = { win: pi, pts }; st.ev = 'end'; st.msg = me + ' ist alle Karten los!';
        if (st.round >= st.rounds) { st.over = true; st.phase = 'end'; } else { st.phase = 'pause'; st.nextAt = now + PAUSE; }
        return;
      }
      const nx = st.ps[(pi + 1) % st.ps.length].name;
      if (r === 0) { st.pend += 2; st.msg += ` – ${nx} muss ${st.pend} ziehen`; }
      if (r === 1) st.msg += ` – ${nx} setzt aus`;
      if (r === 4) { st.suit = wish; st.msg += ' und wünscht sich ' + SUITS[wish]; }
      if (hand.length === 1) { st.msg += ' · Mau!'; st.ev = 'mau'; }
      step(st, r === 1 ? 2 : 1); return;
    }
    if (c.t === 'draw') {
      if (st.drew) return 'schon gezogen';
      st.n++; st.ev = 'draw';
      if (st.pend) { const k = take(st, pi, st.pend, rnd); st.pend = 0; st.msg = `${me} zieht ${k} Karten`; step(st, 1); return; }
      const k = take(st, pi, 1, rnd);
      if (!k || !hand.some(x => canPlay(st, x))) { st.msg = me + (k ? ' zieht und passt' : ' passt'); step(st, 1); return; }
      st.drew = true; st.msg = me + ' zieht eine Karte'; return;
    }
    if (c.t === 'pass') { if (!st.drew) return 'erst ziehen'; st.n++; st.ev = 'pass'; st.msg = me + ' passt'; step(st, 1); return; }
    return 'unbekannt';
  },
  tick(st, now, rnd = Math.random) { if (st.phase === 'pause' && now >= st.nextAt) { st.round++; deal(st, rnd); return true; } return false; },
  // Jeder sieht nur die eigene Hand, von den anderen die Kartenzahl
  view(st, mine, now) {
    return { ps: st.ps, counts: st.hands.map(h => h.length), hand: mine.length ? st.hands[mine[0]].slice().sort((a, b) => suit(a) - suit(b) || rank(a) - rank(b) || a - b) : null,
      top: st.top, suit: st.suit, pend: st.pend, turn: st.turn, drew: st.drew, pileN: st.pile.length, round: st.round, rounds: st.rounds, total: st.total, phase: st.phase, res: st.res, msg: st.msg, ev: st.ev, by: st.by, n: st.n, over: st.over };
  },
  ranking(st) { return st.ps.map((p, i) => ({ i, name: p.name, pts: st.total[i], txt: st.total[i] ? -st.total[i] + ' Minus' : '0 Minus' })).sort((a, b) => b.pts - a.pts); }
};

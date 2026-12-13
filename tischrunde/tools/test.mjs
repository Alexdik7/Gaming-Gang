// Regel-Tests ohne Browser: node --test tischrunde/tools/test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { wuerfel, points, totals, ROWS } from '../js/games/wuerfel.js';
import { slf, score, need, norm, options, GRACE } from '../js/games/slf.js';

const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const P = n => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'S' + i, dev: 'p' + i, col: i }));

test('Würfelpoker: Punkte je Feld', () => {
  assert.equal(points('n3', [3, 3, 1, 3, 6]), 9);
  assert.equal(points('d3', [2, 2, 2, 5, 6]), 17); assert.equal(points('d3', [2, 2, 3, 5, 6]), 0);
  assert.equal(points('d4', [4, 4, 4, 4, 1]), 17);
  assert.equal(points('fh', [2, 2, 5, 5, 5]), 25); assert.equal(points('fh', [5, 5, 5, 5, 5]), 0);
  assert.equal(points('ks', [1, 2, 3, 4, 4]), 30); assert.equal(points('ks', [1, 2, 3, 5, 6]), 0); assert.equal(points('ks', [2, 3, 4, 5, 6]), 30);
  assert.equal(points('gs', [2, 3, 4, 5, 6]), 40); assert.equal(points('gs', [1, 2, 3, 4, 6]), 0);
  assert.equal(points('f5', [6, 6, 6, 6, 6]), 50); assert.equal(points('ch', [1, 2, 3, 4, 6]), 16);
  assert.equal(totals({ n1: 3, n2: 6, n3: 9, n4: 12, n5: 15, n6: 18, ch: 20 }).all, 63 + 35 + 20);
});

test('Würfelpoker: Regeln und ganze Partie mit Bot', () => {
  for (const n of [1, 2, 6]) {
    const rnd = rng(7 + n), st = wuerfel.init(P(n)); let steps = 0;
    assert.ok(wuerfel.cmd(st, 0, { t: 'score', k: 'ch' }, 0, rnd), 'ohne Wurf kein Eintrag');
    assert.ok(wuerfel.cmd(st, 0, { t: 'hold', i: 0 }, 0, rnd), 'ohne Wurf kein Halten');
    if (n > 1) assert.ok(wuerfel.cmd(st, 1, { t: 'roll' }, 0, rnd), 'nur wer dran ist');
    while (!st.over && steps++ < 2000) {
      const pi = st.turn;
      assert.equal(wuerfel.cmd(st, pi, { t: 'roll' }, 0, rnd), undefined);
      const d0 = st.dice.slice(); assert.ok(d0.every(v => v >= 1 && v <= 6));
      wuerfel.cmd(st, pi, { t: 'hold', i: 0 }, 0, rnd); wuerfel.cmd(st, pi, { t: 'roll' }, 0, rnd);
      assert.equal(st.dice[0], d0[0], 'gehaltener Würfel bleibt');
      wuerfel.cmd(st, pi, { t: 'roll' }, 0, rnd);
      assert.ok(wuerfel.cmd(st, pi, { t: 'roll' }, 0, rnd), 'höchstens 3 Würfe');
      const open = ROWS.filter(r => st.sheet[pi][r.k] === undefined).sort((a, b) => points(b.k, st.dice) - points(a.k, st.dice))[0];
      assert.equal(wuerfel.cmd(st, pi, { t: 'score', k: open.k }, 0, rnd), undefined);
      assert.ok(st.over || wuerfel.cmd(st, pi, { t: 'score', k: open.k }, 0, rnd), 'kein Feld doppelt');
    }
    assert.ok(st.over); assert.equal(steps, 13 * n);
    const rk = wuerfel.ranking(st); assert.equal(rk.length, n); assert.ok(rk[0].pts >= rk[n - 1].pts && rk[0].pts > 50);
  }
});

test('Stadt-Land-Fluss: Einstellungen und Schreibweise', () => {
  assert.deepEqual(options({ cats: ['Stadt', 'Quatsch', 'Stadt'], rounds: 4, secs: 5 }), { cats: ['Stadt', 'Land', 'Fluss', 'Name', 'Tier', 'Beruf'], rounds: 5, secs: 90 });
  assert.equal(options({ cats: ['Tier', 'Essen', 'Marke'], rounds: 3, secs: 60 }).cats.length, 3);
  assert.equal(norm(' Ägypten! '), 'agypten'); assert.equal(need(2), 1); assert.equal(need(5), 2); assert.equal(need(6), 3);
});

test('Stadt-Land-Fluss: Ablauf, Punkte, Gegenstimmen, Sichtbarkeit', () => {
  const rnd = rng(3), st = slf.init(P(4), { cats: ['Stadt', 'Land', 'Tier'], rounds: 3, secs: 60 }, 1000, rnd), L = st.letter;
  assert.ok(st.end > 60000 && 'ABCDEFGHIJKLMNOPRSTUVWZ'.includes(L));
  assert.ok(slf.cmd(st, 0, { t: 'stop' }, 5000), 'Stopp nur mit vollen Feldern');
  slf.cmd(st, 0, { t: 'ans', a: [L + 'adt', L + 'and', L + 'ier'] }, 5000);
  slf.cmd(st, 1, { t: 'ans', a: [L + 'ADT ', L + 'x', ''] }, 5000);
  slf.cmd(st, 2, { t: 'ans', a: ['9nix', L + 'y', '<>9' + L] }, 5000);
  let v = slf.view(st, [1], 5000);
  assert.equal(v.ans, undefined, 'fremde Antworten beim Schreiben unsichtbar'); assert.deepEqual(v.my, [L + 'ADT', L + 'x', '']); assert.deepEqual(v.fill, [3, 2, 3, 0]);
  assert.ok(slf.cmd(st, 0, { t: 'stop' }, 2000), 'kein Stopp im Vorlauf');
  assert.equal(slf.cmd(st, 0, { t: 'stop' }, 5000), undefined); assert.equal(st.end, 5000 + GRACE);
  assert.equal(slf.tick(st, 5000 + GRACE - 1), false); assert.equal(slf.tick(st, 5000 + GRACE), true); assert.equal(st.phase, 'check');
  assert.ok(slf.cmd(st, 3, { t: 'ans', a: ['x', 'y', 'z'] }, 99999), 'nach der Zeit keine Antworten mehr');
  let r = score(st);
  assert.deepEqual(r[0].map(x => x.p), [5, 10, 20]); assert.deepEqual(r[1].map(x => x.p), [5, 10, 0]);
  assert.equal(r[2][0].s, 'falsch'); assert.equal(r[2][2].s, 'falsch', 'Zeichen < > werden entfernt'); assert.equal(r[3][0].s, 'leer');
  assert.ok(slf.cmd(st, 0, { t: 'veto', p: 0, c: 2 }, 0), 'nicht die eigene Antwort');
  slf.cmd(st, 1, { t: 'veto', p: 0, c: 2 }, 0); assert.equal(score(st)[0][2].p, 20, 'eine Stimme reicht bei 4 nicht');
  slf.cmd(st, 2, { t: 'veto', p: 0, c: 2 }, 0); assert.equal(score(st)[0][2].s, 'weg');
  slf.cmd(st, 2, { t: 'veto', p: 0, c: 2 }, 0); assert.equal(score(st)[0][2].p, 20, 'Stimme zurücknehmen');
  v = slf.view(st, [1], 0); assert.deepEqual(v.pts, [35, 15, 10, 0]);
  assert.ok(slf.cmd(st, 1, { t: 'next' }, 0), 'nur der Gastgeber schaltet weiter');
  slf.cmd(st, 0, { t: 'next' }, 100000, rnd);
  assert.equal(st.round, 2); assert.notEqual(st.letter, L); assert.deepEqual(st.total, [35, 15, 10, 0]); assert.equal(st.phase, 'write');
  slf.tick(st, 9e9); for (let i = 0; i < 4; i++) slf.cmd(st, i, { t: 'ok' }, 9e9, rnd);
  assert.equal(st.round, 3, 'alle fertig = weiter');
  slf.tick(st, 9e12); slf.cmd(st, 0, { t: 'next' }, 9e12, rnd);
  assert.ok(st.over); assert.equal(slf.ranking(st)[0].name, 'S0'); assert.equal(new Set(st.used).size, 3);
});

// ---------------------------------------------------------------- v0.2
import { mau, canPlay, suit, rank, HAND, PAUSE } from '../js/games/mau.js';
import { max, ORDER, rk, val, fmt, SHOW } from '../js/games/max.js';
const C = (s, r) => s * 8 + r;   // Karte aus Farbe 0–3 und Wert 0–7 (7,8,9,10,B,D,K,A)

test('Mau-Mau: was passt worauf', () => {
  const t = { top: C(2, 2), suit: 2, pend: 0 };
  assert.ok(canPlay(t, C(2, 7))); assert.ok(canPlay(t, C(0, 2))); assert.ok(!canPlay(t, C(0, 3))); assert.ok(canPlay(t, C(1, 4)), 'Bube geht immer');
  assert.ok(!canPlay({ top: C(2, 0), suit: 2, pend: 2 }, C(2, 5)), 'auf die 7 nur eine 7'); assert.ok(canPlay({ top: C(2, 0), suit: 2, pend: 2 }, C(3, 0)));
  const b = { top: C(1, 4), suit: 3, pend: 0 };
  assert.ok(!canPlay(b, C(0, 4)), 'kein Bube auf Bube'); assert.ok(canPlay(b, C(3, 6)), 'Wunschfarbe'); assert.ok(!canPlay(b, C(1, 6)), 'nicht mehr die Farbe des Buben');
});

test('Mau-Mau: Sonderkarten', () => {
  const st = mau.init(P(3), { rounds: 1 }, 0, rng(1));
  assert.equal(st.hands.every(h => h.length === HAND), true); assert.ok(![0, 1, 4].includes(rank(st.top)));
  st.turn = 0; st.top = C(0, 2); st.suit = 0; st.hands[0] = [C(0, 0), C(0, 1), C(1, 4), C(3, 7)]; st.hands[1] = [C(1, 0), C(2, 5)]; st.hands[2] = [C(2, 2), C(2, 3)];
  assert.ok(mau.cmd(st, 1, { t: 'draw' }, 0), 'nur wer dran ist'); assert.ok(mau.cmd(st, 0, { t: 'play', c: C(3, 7) }, 0), 'passt nicht'); assert.ok(mau.cmd(st, 0, { t: 'pass' }, 0), 'erst ziehen');
  mau.cmd(st, 0, { t: 'play', c: C(0, 0) }, 0); assert.equal(st.pend, 2); assert.equal(st.turn, 1);
  mau.cmd(st, 1, { t: 'play', c: C(1, 0) }, 0); assert.equal(st.pend, 4, '7 auf 7 stapelt'); assert.match(st.msg, /Mau!/);
  mau.cmd(st, 2, { t: 'draw' }, 0, rng(2)); assert.equal(st.hands[2].length, 6); assert.equal(st.pend, 0); assert.equal(st.turn, 0, 'nach Strafkarten ist der Nächste dran');
  assert.ok(mau.cmd(st, 0, { t: 'play', c: C(1, 4) }, 0), 'Bube braucht Wunschfarbe');
  mau.cmd(st, 0, { t: 'play', c: C(1, 4), wish: 2 }, 0); assert.equal(st.suit, 2); assert.equal(st.turn, 1);
  mau.cmd(st, 1, { t: 'play', c: C(2, 5) }, 0);
  assert.equal(st.over, true); assert.equal(st.res.win, 1); assert.deepEqual(st.total.slice(0, 2), [-(8 + 11), 0]);
  assert.equal(mau.ranking(st)[0].name, 'S1');
  const st2 = mau.init(P(3), { rounds: 1 }, 0, rng(1)); st2.turn = 0; st2.top = C(0, 2); st2.suit = 0; st2.hands[0] = [C(0, 1), C(3, 3)];
  mau.cmd(st2, 0, { t: 'play', c: C(0, 1) }, 0); assert.equal(st2.turn, 2, '8 lässt aussetzen');
});

test('Mau-Mau: ganze Partien mit Bot, Karten gehen nie verloren', () => {
  for (const n of [2, 4, 6]) {
    const rnd = rng(40 + n), st = mau.init(P(n), { rounds: 3 }, 0, rnd), all = n > 4 ? 64 : 32; let steps = 0, now = 0;
    while (!st.over && steps++ < 6000) {
      if (st.phase === 'pause') { assert.equal(mau.tick(st, now), false); now += PAUSE; assert.equal(mau.tick(st, now, rnd), true); continue; }
      const pi = st.turn, v = mau.view(st, [pi], now), ok = v.hand.filter(c => canPlay(v, c));
      assert.equal(v.counts.reduce((a, b) => a + b, 0) + st.pile.length + st.disc.length, all, 'Kartenzahl');
      assert.equal(mau.view(st, [(pi + 1) % n], now).hand.length, st.hands[(pi + 1) % n].length);
      const err = ok.length ? mau.cmd(st, pi, { t: 'play', c: ok[0], wish: steps % 4 }, now, rnd) : st.drew ? mau.cmd(st, pi, { t: 'pass' }, now, rnd) : mau.cmd(st, pi, { t: 'draw' }, now, rnd);
      assert.equal(err, undefined);
    }
    assert.ok(st.over, 'Partie endet (' + n + ')'); assert.equal(st.round, 3); assert.ok(st.total.every(t => t <= 0));
  }
});

test('Mäxchen: Rangfolge', () => {
  assert.equal(ORDER.length, 21); assert.equal(val(2, 5), 52); assert.equal(val(1, 2), 21);
  assert.ok(rk(21) > rk(66) && rk(11) > rk(65) && rk(41) > rk(32) && rk(31) === 0);
  assert.equal(fmt(21), 'Mäxchen'); assert.equal(fmt(44), '4er-Pasch'); assert.equal(fmt(53), '53');
});

test('Mäxchen: Ablauf, Lügen, Leben', () => {
  const dice = (...d) => { let i = 0; return () => (d[i++ % d.length] - 1) / 6 + .01; };
  const st = max.init(P(3), { lives: 3 });
  assert.ok(max.cmd(st, 1, { t: 'roll' }, 0), 'nur wer dran ist'); assert.ok(max.cmd(st, 0, { t: 'say', v: 41 }, 0), 'erst würfeln');
  max.cmd(st, 0, { t: 'roll' }, 0, dice(3, 1)); assert.deepEqual(st.dice, [3, 1]);
  assert.deepEqual(max.view(st, [0]).dice, [3, 1]); assert.equal(max.view(st, [1]).dice, null, 'andere sehen die Würfel nicht');
  assert.ok(max.cmd(st, 0, { t: 'say', v: 35 }, 0), 'keine erfundenen Werte');
  max.cmd(st, 0, { t: 'say', v: 52 }, 0); assert.equal(st.turn, 1); assert.equal(st.phase, 'judge'); assert.equal(max.view(st, [0]).dice, null);
  max.cmd(st, 1, { t: 'believe' }, 0); assert.equal(st.phase, 'roll');
  max.cmd(st, 1, { t: 'roll' }, 0, dice(6, 4));
  assert.ok(max.cmd(st, 1, { t: 'say', v: 52 }, 0), 'muss höher sein'); assert.ok(max.cmd(st, 1, { t: 'say', v: 43 }, 0));
  max.cmd(st, 1, { t: 'say', v: 64 }, 0);
  max.cmd(st, 2, { t: 'doubt' }, 1000); assert.equal(st.phase, 'reveal'); assert.deepEqual(st.lives, [3, 3, 2], 'wahr gesagt: der Zweifler verliert'); assert.deepEqual(max.view(st, [0]).rev.dice, [6, 4]);
  assert.equal(max.tick(st, 1000 + SHOW - 1), false); assert.equal(max.tick(st, 1000 + SHOW), true); assert.equal(st.turn, 2, 'Verlierer beginnt'); assert.equal(st.said, 0);
  max.cmd(st, 2, { t: 'roll' }, 0, dice(3, 2)); max.cmd(st, 2, { t: 'say', v: 21 }, 0);
  max.cmd(st, 0, { t: 'doubt' }, 0); assert.deepEqual(st.lives, [3, 3, 0], 'gelogenes Mäxchen kostet 2'); assert.deepEqual(st.out, [2]);
  max.tick(st, 9e9); assert.equal(st.turn, 0, 'wer raus ist, wird übersprungen');
  max.cmd(st, 0, { t: 'roll' }, 0, dice(2, 1)); max.cmd(st, 0, { t: 'say', v: 21 }, 0);
  max.cmd(st, 1, { t: 'believe' }, 0); assert.deepEqual(st.lives, [3, 2, 0], 'Mäxchen glauben kostet 1'); max.tick(st, 9e12);
  max.cmd(st, 1, { t: 'roll' }, 0, dice(2, 1)); max.cmd(st, 1, { t: 'say', v: 21 }, 0); max.cmd(st, 0, { t: 'doubt' }, 0); assert.deepEqual(st.lives, [1, 2, 0], 'echtes Mäxchen angezweifelt kostet 2');
  max.tick(st, 9e15); max.cmd(st, 0, { t: 'roll' }, 0, dice(3, 1)); max.cmd(st, 0, { t: 'say', v: 66 }, 0); max.cmd(st, 1, { t: 'doubt' }, 0);
  assert.equal(max.tick(st, 9e18), true); assert.ok(st.over);
  assert.deepEqual(max.ranking(st).map(r => r.name), ['S1', 'S0', 'S2']);
});

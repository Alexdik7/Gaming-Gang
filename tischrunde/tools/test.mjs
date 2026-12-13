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

// ---------------------------------------------------------------- v0.3
import { mm, WORDS, PICK, MAXPTS } from '../js/games/mm.js';
import { spion, PLACES, GUESS } from '../js/games/spion.js';

test('Montagsmaler: Wörter, Geheimhaltung, Striche, Punkte', () => {
  assert.equal(new Set(WORDS).size, WORDS.length, 'keine doppelten Wörter'); assert.ok(WORDS.length >= 150);
  const rnd = rng(5), st = mm.init(P(3), { rounds: 1, secs: 60 }, 0, rnd);
  assert.equal(st.drawer, 0); assert.equal(mm.view(st, [0], 0).choices.length, 3); assert.equal(mm.view(st, [1], 0).choices, null, 'Auswahl sieht nur der Zeichner');
  assert.ok(mm.cmd(st, 1, { t: 'pick', i: 0 }, 0), 'nur der Zeichner wählt'); assert.ok(mm.cmd(st, 0, { t: 'ink', k: 0, c: 0, w: 10, p: [1, 2] }, 0), 'erst nach der Wortwahl');
  mm.cmd(st, 0, { t: 'pick', i: 1 }, 1000); const W = st.word; assert.equal(st.phase, 'draw'); assert.equal(W, st.choices[1]);
  let v = mm.view(st, [1], 1000); assert.equal(v.word, ''); assert.ok(/^[_ -]+$/.test(v.mask) && v.mask.length === W.length); assert.equal(mm.view(st, [0], 1000).word, W);
  const r = mm.cmd(st, 0, { t: 'ink', k: 0, c: 2, w: 14, p: [10, 20, 30, 40, 5000, -3] }, 1000);
  assert.deepEqual(r, { x: { k: 0, c: 2, w: 14, p: [10, 20, 30, 40, 1000, 0] } }, 'Punkte werden begrenzt und als Ereignis verteilt');
  assert.ok(mm.cmd(st, 1, { t: 'ink', k: 1, c: 0, w: 10, p: [1, 2] }, 1000), 'Rater malen nicht'); assert.equal(typeof mm.cmd(st, 0, { t: 'ink', k: 5, c: 0, w: 10, p: [1, 2] }, 1000), 'string');
  mm.cmd(st, 0, { t: 'ink', k: 0, c: 2, w: 14, p: [50, 60] }, 1000); mm.cmd(st, 0, { t: 'ink', k: 1, c: 1, w: 6, p: [7, 7] }, 1000);
  assert.deepEqual(mm.view(st, [2], 1000).strokes, [{ c: 2, w: 14, p: [10, 20, 30, 40, 1000, 0, 50, 60] }, { c: 1, w: 6, p: [7, 7] }]);
  mm.cmd(st, 0, { t: 'undo' }, 1000); assert.equal(st.strokes.length, 1); assert.equal(st.pts, 4);
  assert.ok(mm.cmd(st, 0, { t: 'guess', g: W }, 1000), 'der Zeichner rät nicht');
  mm.cmd(st, 1, { t: 'guess', g: 'Quatsch <b>' }, 2000); assert.deepEqual(st.chat[0], { p: 1, t: 'Quatsch b' });
  assert.equal(mm.tick(st, 1000 + 29000), false); assert.equal(mm.tick(st, 1000 + 30001), true); assert.equal(mm.view(st, [1], 0).mask[0], W[0], 'Hinweis zur Halbzeit');
  mm.cmd(st, 1, { t: 'guess', g: '  ' + W.toUpperCase() + ' ' }, 1000 + 30000);
  assert.equal(st.got[1], 15); assert.deepEqual(st.total, [5, 15, 0]); assert.deepEqual(st.chat[1], { p: 1, ok: 1 }, 'richtige Antwort bleibt im Chat geheim');
  assert.equal(mm.view(st, [1], 0).word, W); assert.equal(mm.view(st, [2], 0).word, ''); assert.ok(mm.cmd(st, 1, { t: 'guess', g: W }, 0), 'nur einmal');
  mm.cmd(st, 2, { t: 'guess', g: W }, 1000 + 60000); assert.equal(st.phase, 'show', 'alle haben es: Zug endet'); assert.deepEqual(st.total, [10, 15, 10]);
  assert.equal(mm.view(st, [], 0).word, W);
  mm.tick(st, 9e9, rnd); assert.equal(st.drawer, 1); assert.equal(st.phase, 'pick'); assert.ok(!st.choices.includes(W)); assert.deepEqual(st.strokes, []);
  mm.tick(st, 9e9 + PICK, rnd); assert.equal(st.phase, 'draw', 'ohne Wahl nimmt er das erste Wort'); assert.equal(st.word, st.choices[0]);
  for (let i = 0; i < 40 && !st.over; i++) mm.tick(st, 9e12 * (i + 2), rnd);
  assert.ok(st.over); assert.equal(st.k, 3); assert.equal(mm.ranking(st)[0].name, 'S1');
  const big = mm.init(P(2), {}, 0, rng(9)); mm.cmd(big, 0, { t: 'pick', i: 0 }, 0); let k = 0;
  while (!mm.cmd(big, 0, { t: 'ink', k: k++, c: 0, w: 10, p: Array(400).fill(5) }, 0).length) ; assert.ok(big.pts <= MAXPTS && big.pts > MAXPTS - 200, 'Blatt hat eine Obergrenze');
});

test('Spion: Rollen, Abstimmung, Raten', () => {
  assert.equal(new Set(PLACES).size, PLACES.length);
  const mk = seed => spion.init(P(4), { mins: 3 }, 0, rng(seed));
  let st = mk(1); const spy = st.spy, team = [0, 1, 2, 3].filter(i => i !== spy);
  assert.ok(st.list.includes(st.word) && st.list.length === 16);
  assert.equal(spion.view(st, [spy], 0).word, '', 'der Spion kennt den Ort nicht'); assert.equal(spion.view(st, [spy], 0).iSpy, true);
  assert.equal(spion.view(st, [team[0]], 0).word, st.word); assert.equal(spion.view(st, [team[0]], 0).spy, -1, 'niemand sieht, wer der Spion ist'); assert.equal(spion.view(st, [], 0).word, '');
  assert.ok(spion.cmd(st, team[0], { t: 'guess', w: st.word }, 0), 'nur der Spion rät'); assert.ok(spion.cmd(st, 0, { t: 'vote', p: 1 }, 0), 'noch keine Abstimmung');
  assert.equal(spion.tick(st, 179999), false); assert.equal(spion.tick(st, 180000), true); assert.equal(st.phase, 'vote');
  assert.ok(spion.cmd(st, 0, { t: 'vote', p: 0 }, 0), 'nicht sich selbst');
  team.forEach(i => spion.cmd(st, i, { t: 'vote', p: spy }, 0)); assert.equal(spion.view(st, [team[0]], 0).votes, null, 'Stimmen bleiben verdeckt');
  spion.cmd(st, spy, { t: 'vote', p: team[0] }, 5000); assert.equal(st.phase, 'guess'); assert.equal(spion.view(st, [team[0]], 0).spy, spy);
  spion.cmd(st, spy, { t: 'guess', w: st.list.find(w => w !== st.word) }, 6000); assert.ok(st.over && !st.res.spyWins);
  assert.deepEqual(spion.ranking(st).filter(r => r.pts).map(r => r.i).sort(), team); assert.match(spion.title(st), /enttarnt/); assert.match(spion.note(st), new RegExp(st.word));
  st = mk(2); spion.cmd(st, 1, { t: 'call' }, 0); [0, 1, 2, 3].forEach(i => spion.cmd(st, i, { t: 'vote', p: i === st.spy ? (i + 1) % 4 : st.spy }, 0)); spion.cmd(st, st.spy, { t: 'guess', w: st.word }, 0); assert.ok(st.res.spyWins, 'enttarnt, aber Ort erraten');
  st = mk(3); spion.cmd(st, 0, { t: 'call' }, 0); const inno = [0, 1, 2, 3].find(i => i !== st.spy); [0, 1, 2, 3].forEach(i => spion.cmd(st, i, { t: 'vote', p: i === inno ? st.spy : inno }, 0)); assert.ok(st.over && st.res.spyWins, 'falscher Verdacht');
  st = mk(4); spion.cmd(st, 0, { t: 'call' }, 0); spion.cmd(st, 0, { t: 'vote', p: 1 }, 0); spion.cmd(st, 1, { t: 'vote', p: 0 }, 0); assert.ok(spion.cmd(st, 1, { t: 'tally' }, 0), 'nur der Gastgeber zählt vorzeitig aus'); spion.cmd(st, 0, { t: 'tally' }, 0); assert.ok(st.res.spyWins, 'unentschieden');
  st = mk(5); spion.cmd(st, st.spy, { t: 'guess', w: st.word }, 0); assert.ok(st.res.spyWins, 'früh richtig geraten');
  st = mk(6); spion.cmd(st, 0, { t: 'call' }, 0); [0, 1, 2, 3].forEach(i => spion.cmd(st, i, { t: 'vote', p: i === st.spy ? (i + 1) % 4 : st.spy }, 1000)); assert.equal(spion.tick(st, 1000 + GUESS), true); assert.ok(!st.res.spyWins, 'Zeit abgelaufen');
});

// ---------------------------------------------------------------- v0.4
import { schwimmen, handVal, valTxt, SHOW as SSHOW } from '../js/games/schwimmen.js';
import { ludo, layout, legal } from '../js/games/ludo.js';

test('Schwimmen: Handwerte', () => {
  assert.equal(handVal([C(2, 7), C(2, 6), C(2, 3)]), 31); assert.equal(handVal([C(2, 7), C(1, 6), C(0, 3)]), 11); assert.equal(handVal([C(0, 0), C(0, 1), C(3, 7)]), 15);
  assert.equal(handVal([C(0, 5), C(1, 5), C(2, 5)]), 30.5); assert.equal(handVal([C(0, 7), C(1, 7), C(2, 7)]), 33); assert.equal(valTxt(30.5), '30½');
});

test('Schwimmen: Tauschen, Schieben, Klopfen, Leben', () => {
  const st = schwimmen.init(P(3), {}, 0, rng(11));
  assert.equal(st.phase, 'play'); assert.ok(st.hands.every(h => h.length === 3) && st.mid.length === 3 && st.pile.length === 32 - 12);
  st.hands = [[C(0, 0), C(1, 1), C(2, 2)], [C(3, 0), C(3, 1), C(0, 2)], [C(1, 5), C(1, 6), C(2, 3)]]; st.mid = [C(0, 7), C(0, 6), C(0, 3)]; st.turn = 0;
  assert.equal(schwimmen.view(st, [1]).hand.length, 3); assert.equal(schwimmen.view(st, [1]).res, null, 'fremde Hände bleiben verdeckt'); assert.equal(schwimmen.view(st, [1]).val, 15);
  assert.ok(schwimmen.cmd(st, 1, { t: 'pass' }, 0), 'nur wer dran ist'); assert.ok(schwimmen.cmd(st, 0, { t: 'swap', h: C(3, 3), m: C(0, 7) }, 0), 'Karte muss da sein');
  schwimmen.cmd(st, 0, { t: 'swap', h: C(1, 1), m: C(0, 7) }, 0); assert.deepEqual(st.hands[0], [C(0, 0), C(0, 7), C(2, 2)]); assert.ok(st.mid.includes(C(1, 1))); assert.equal(st.turn, 1);
  schwimmen.cmd(st, 1, { t: 'knock' }, 0); assert.equal(st.knock, 1); assert.ok(schwimmen.cmd(st, 2, { t: 'knock' }, 0), 'nur einmal klopfen');
  schwimmen.cmd(st, 2, { t: 'pass' }, 0); assert.equal(st.phase, 'play');
  schwimmen.cmd(st, 0, { t: 'all' }, 1000); assert.equal(st.phase, 'show', 'nach dem Klopfen ist jeder noch einmal dran');
  assert.deepEqual(st.res.vals, [20, 15, 20]); assert.deepEqual(st.res.losers, [1]); assert.deepEqual(st.lives, [3, 2, 3]); assert.ok(schwimmen.view(st, [2]).res.hands[0]);
  assert.equal(schwimmen.tick(st, 1000 + SSHOW - 1), false); assert.equal(schwimmen.tick(st, 1000 + SSHOW, rng(12)), true); assert.equal(st.round, 2); assert.equal(st.turn, 1, 'Startspieler wandert');
  if (st.phase === 'play') { st.hands[st.turn] = [C(2, 7), C(2, 6), C(1, 0)]; st.mid = [C(2, 5), C(3, 2), C(3, 3)]; schwimmen.cmd(st, st.turn, { t: 'swap', h: C(1, 0), m: C(2, 5) }, 0); assert.equal(st.phase, 'show', '31 deckt sofort auf'); }
  const s2 = schwimmen.init(P(3), {}, 0, rng(13)); s2.phase = 'play'; s2.turn = 0; const mid0 = s2.mid.slice();
  s2.hands = [[C(0, 0), C(1, 1), C(2, 2)], [C(3, 0), C(3, 1), C(0, 2)], [C(1, 5), C(2, 6), C(2, 3)]]; [0, 1, 2].forEach(i => schwimmen.cmd(s2, i, { t: 'pass' }, 0));
  assert.notDeepEqual(s2.mid, mid0, 'alle schieben: neue Mitte'); assert.equal(s2.passes, 0);
  const s3 = schwimmen.init(P(2), {}, 0, rng(14)); s3.lives = [0, 3]; s3.phase = 'play'; s3.turn = 1; s3.hands = [[C(0, 0), C(1, 1), C(2, 2)], [C(3, 7), C(3, 6), C(0, 2)]]; s3.knock = -1;
  schwimmen.cmd(s3, 1, { t: 'knock' }, 0); schwimmen.cmd(s3, 0, { t: 'pass' }, 0); assert.deepEqual(s3.out, [0]); schwimmen.tick(s3, 9e9); assert.ok(s3.over); assert.equal(schwimmen.ranking(s3)[0].name, 'S1');
});

test('Schwimmen: ganze Partien mit Bot', () => {
  for (const n of [2, 4, 6]) {
    const rnd = rng(70 + n), st = schwimmen.init(P(n), {}, 0, rnd); let steps = 0, now = 0;
    while (!st.over && steps++ < 5000) {
      if (st.phase === 'show') { now += SSHOW; schwimmen.tick(st, now, rnd); continue; }
      const pi = st.turn, h = st.hands[pi], r = rnd();
      const err = r < .15 && st.knock < 0 ? schwimmen.cmd(st, pi, { t: 'knock' }, now, rnd) : r < .3 ? schwimmen.cmd(st, pi, { t: 'pass' }, now, rnd) : r < .4 ? schwimmen.cmd(st, pi, { t: 'all' }, now, rnd) : schwimmen.cmd(st, pi, { t: 'swap', h: h[steps % 3], m: st.mid[(steps >> 2) % 3] }, now, rnd);
      assert.equal(err, undefined); assert.equal(new Set([...st.hands.flat(), ...st.mid, ...st.pile]).size + 0 <= 32, true);
    }
    assert.ok(st.over, 'Partie endet (' + n + ')'); assert.equal(st.lives.filter(l => l >= 0).length, 1);
  }
});

test('Ludo: Brett, Züge, Rauswerfen', () => {
  assert.deepEqual(layout(2).start, [0, 20]); assert.equal(layout(4).L, 40); assert.equal(layout(3).L, 40); assert.deepEqual(layout(3).start, [0, 10, 20]); assert.equal(layout(6).L, 48); assert.deepEqual(layout(5).start, [0, 8, 16, 24, 32]);
  const die = (...d) => { let i = 0; return () => (d[i++ % d.length] - 1) / 6 + .01; };
  const st = ludo.init(P(2), { pieces: 2 });
  assert.ok(ludo.cmd(st, 1, { t: 'roll' }, 0), 'nur wer dran ist');
  ludo.cmd(st, 0, { t: 'roll' }, 0, die(3)); assert.equal(st.turn, 0, 'drei Versuche ohne Figur auf der Bahn'); assert.equal(st.tries, 1);
  ludo.cmd(st, 0, { t: 'roll' }, 0, die(2)); ludo.cmd(st, 0, { t: 'roll' }, 0, die(5)); assert.equal(st.turn, 1, 'nach drei Fehlversuchen ist der Nächste dran');
  ludo.cmd(st, 1, { t: 'roll' }, 0, die(6)); assert.deepEqual(st.pos[1], [0, -1], 'mit einer Sechs heraus (einziger Zug: automatisch)'); assert.equal(st.turn, 1, 'Sechs = nochmal');
  ludo.cmd(st, 1, { t: 'roll' }, 0, die(6)); assert.deepEqual(st.pos[1], [6, -1], 'Startfeld ist selbst besetzt: die Figur davor zieht'); assert.equal(st.turn, 1);
  ludo.cmd(st, 1, { t: 'roll' }, 0, die(6)); assert.equal(st.phase, 'move', 'zwei Möglichkeiten: wählen'); assert.deepEqual(st.moves, [0, 1]);
  st.pos = [[18, -1, -1], [0, 5, -1]]; assert.deepEqual(legal(st, 0, 6), [0, 1], 'mehrere Figuren im Haus: nur eine zur Auswahl');
  st.phase = 'roll'; st.pos = [[18, -1], [0, 5]]; st.turn = 0; st.moves = [];
  ludo.cmd(st, 0, { t: 'roll' }, 0, die(2)); assert.deepEqual(st.pos, [[20, -1], [-1, 5]], 'Gegner auf dem Feld fliegt raus'); assert.equal(st.ev, 'hit'); assert.equal(st.turn, 1);
  st.pos = [[38, 39], [3, 5]]; st.turn = 0; st.phase = 'roll';
  ludo.cmd(st, 0, { t: 'roll' }, 0, die(2)); assert.equal(st.phase, 'move'); assert.deepEqual(st.moves, [0, 1]);
  assert.ok(ludo.cmd(st, 0, { t: 'move', k: 5 }, 0)); ludo.cmd(st, 0, { t: 'move', k: 1 }, 0); assert.deepEqual(st.pos[0], [38, 41], 'ins Ziel'); assert.equal(st.ev, 'home');
  st.turn = 0; st.phase = 'roll'; ludo.cmd(st, 0, { t: 'roll' }, 0, die(4)); assert.equal(st.pos[0][0], 38, 'zu weit gewürfelt: kein Zug'); assert.equal(st.turn, 1);
  st.turn = 0; st.phase = 'roll'; ludo.cmd(st, 0, { t: 'roll' }, 0, die(2)); assert.ok(st.over, 'alle im Ziel'); assert.equal(ludo.ranking(st)[0].name, 'S0');
});

test('Ludo: ganze Partien mit Bot', () => {
  for (const n of [2, 3, 4, 6]) {
    const rnd = rng(90 + n), st = ludo.init(P(n), { pieces: n > 4 ? 2 : 4 }); let steps = 0;
    while (!st.over && steps++ < 60000) {
      const pi = st.turn, err = st.phase === 'roll' ? ludo.cmd(st, pi, { t: 'roll' }, 0, rnd) : ludo.cmd(st, pi, { t: 'move', k: st.moves[steps % st.moves.length] }, 0, rnd);
      assert.equal(err, undefined);
      const seen = new Set(); st.pos.forEach((q, i) => q.forEach(p => { if (p >= 0 && p < st.L) { const a = (st.start[i] + p) % st.L; assert.ok(!seen.has(a), 'nie zwei Figuren auf einem Feld'); seen.add(a); } }));
    }
    assert.ok(st.over, 'Partie endet (' + n + ') nach ' + steps);
  }
});

import { quiz, PER, BASE } from '../js/games/quiz.js';
import { TOPICS } from '../js/games/quiz_data.js';
test('Quizrunde: Fragen sind sauber, Thema wählen, Punkte, Ende', () => {
  const seen = new Set();
  for (const t of TOPICS) { assert.ok(t.q.length >= 15, t.name); for (const q of t.q) { assert.equal(q.length, 5, q[0]); assert.equal(new Set(q.slice(1)).size, 4, 'vier verschiedene Antworten: ' + q[0]); assert.ok(!seen.has(q[0]), 'doppelt: ' + q[0]); seen.add(q[0]); } }
  const rnd = rng(5), st = quiz.init(P(3), { rounds: 3, secs: 10 }, 0, rnd);
  assert.equal(st.phase, 'pick'); assert.equal(st.topics.length, 3); assert.equal(st.chooser, 0);
  assert.ok(quiz.cmd(st, 1, { t: 'pick', id: st.topics[0] }, 0, rnd), 'nur der Wähler darf');
  assert.equal(quiz.view(st, [1], 0).turn, 0);
  quiz.cmd(st, 0, { t: 'pick', id: st.topics[1] }, 100, rnd); assert.equal(st.phase, 'ask'); assert.equal(st.q.a.length, 4);
  assert.equal(quiz.view(st, [1], 100).q.c, -1, 'Lösung bleibt geheim');
  quiz.cmd(st, 0, { t: 'ans', a: st.q.c }, 100, rnd); assert.ok(quiz.cmd(st, 0, { t: 'ans', a: 0 }, 200, rnd), 'nur eine Antwort');
  quiz.cmd(st, 1, { t: 'ans', a: (st.q.c + 1) % 4 }, 5100, rnd); assert.equal(st.phase, 'ask');
  quiz.cmd(st, 2, { t: 'ans', a: st.q.c }, 5100, rnd); assert.equal(st.phase, 'show', 'alle haben geantwortet');
  assert.equal(st.total[0], BASE + 50); assert.equal(st.total[1], 0); assert.equal(st.total[2], BASE + 25);
  assert.equal(quiz.view(st, [1], 5100).q.c, st.q.c);
  let now = 5100, used = new Set([st.q.t]), guard = 0;
  while (!st.over && guard++ < 500) { now += 1000; if (quiz.tick(st, now, rnd) && st.phase === 'ask') { assert.ok(!used.has(st.q.t), 'keine Frage doppelt'); used.add(st.q.t); } }
  assert.ok(st.over); assert.equal(used.size, 3 * PER); assert.equal(quiz.ranking(st)[0].name, 'S0');
});

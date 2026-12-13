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

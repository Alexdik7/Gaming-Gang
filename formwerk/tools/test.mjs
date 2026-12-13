// node --test formwerk/tools/test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXERCISES } from '../js/exercises.js';
import { GOALS, SKILLS, EQ_SETS, MUS, EQ, generate } from '../js/plans.js';
import { kcal, metric, trend } from '../js/stats.js';

const by = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
test('Übungsdaten sind vollständig', () => {
  for (const e of EXERCISES) { assert.ok(MUS[e.m], e.id + ' Muskel'); assert.ok(EQ[e.e], e.id + ' Gerät'); assert.ok(e.n && e.h && e.l >= 1 && e.l <= 3, e.id); }
  for (const s of Object.values(SKILLS)) for (const id of s.chain) assert.ok(by[id], 'Skill-Stufe ' + id);
});
test('jede Kombination liefert einen brauchbaren Plan', () => {
  let n = 0;
  for (const g of GOALS) for (const f of g.focus) for (const lvl of [1, 2, 3]) for (const s of EQ_SETS) for (const days of [2, 3, 4, 5, 6]) {
    const p = generate({ goal: g.id, focus: f.id, lvl, eq: s.eq, days }, EXERCISES), tag = [g.id, f.id, lvl, s.id, days].join('/');
    assert.equal(p.days.length, days, tag);
    assert.equal(new Set(p.days.map((d) => d.name)).size, days, tag + ' Tagesnamen');
    for (const d of p.days) {
      assert.ok(d.items.length >= 2, tag + ' ' + d.name + ' hat nur ' + d.items.length);
      assert.equal(new Set(d.items.map((i) => i.ex)).size, d.items.length, tag + ' doppelte Übung');
      for (const it of d.items) { const e = by[it.ex]; assert.ok(e, tag); assert.ok(e.l <= lvl || (g.id === 'calis' && e.p.startsWith('skill')), tag + ' zu schwer: ' + e.id); assert.ok(e.e === 'none' || s.eq.includes(e.e), tag + ' Gerät fehlt: ' + e.id); assert.ok(it.sets > 0 && it.tgt > 0); assert.equal(it.t, e.t); }
    }
    n++;
  }
  assert.ok(n > 400);
});
test('Calisthenics bleibt beim Körpergewicht, Studio-Pläne nutzen Gewichte', () => {
  const c = generate({ goal: 'calis', focus: 'grund', lvl: 2, eq: EQ_SETS[3].eq, days: 3 }, EXERCISES);
  assert.ok(c.days.every((d) => d.items.every((i) => by[i.ex].c === 'c')));
  const m = generate({ goal: 'muskel', focus: 'auto', lvl: 2, eq: EQ_SETS[3].eq, days: 3 }, EXERCISES);
  assert.ok(m.days[0].items.filter((i) => by[i.ex].e !== 'none').length >= 4);
  const k = generate({ goal: 'kraft', focus: 'auto', lvl: 2, eq: EQ_SETS[3].eq, days: 3 }, EXERCISES);
  assert.deepEqual([k.days[0].items[0].sets, k.days[0].items[0].tgt], [5, 5]);
});
test('Skill-Plan richtet sich nach abgehakten Stufen', () => {
  const o = { goal: 'calis', focus: 'pl', lvl: 3, eq: ['bar', 'dip'], days: 3 };
  const a = generate({ ...o, done: { pl_lean: 1, crow: 1, pseudo_planche_pu: 1 } }, EXERCISES);
  assert.ok(a.days[0].items.some((i) => i.ex === 'pl_tuck'));
});
test('Kalorien, Bestwert und Trend', () => {
  const s = { dur: 3600, rpe: 6, items: [{ ex: 'bankdruecken', sets: [{ v: 10, w: 60, done: 1 }, { v: 8, w: 70, done: 1 }] }] };
  const k = kcal(s, 80, by); assert.ok(k > 250 && k < 500, 'kcal ' + k);
  assert.ok(kcal({ ...s, items: [{ ex: 'laufen', sets: [{ v: 3600, done: 1 }] }] }, 80, by) > 600);
  assert.equal(Math.round(metric(s.items[0], by.bankdruecken).v), 89);
  assert.equal(metric({ sets: [{ v: 40, done: 1 }, { v: 55, done: 1 }] }, by.plank).v, 55);
  assert.equal(trend([10, 10, 10, 12, 12, 13]), 1); assert.equal(trend([12, 12, 10, 10]), -1); assert.equal(trend([10]), 0);
});

test('Jede Übung hat eine eigene 3D-Bewegung, Beschreibungen finden die passende', async () => {
  const A = await import('../js/anim.js'), { EXERCISES: E } = await import('../js/exercises.js'), M = A._test.MOVES;
  for (const e of E) assert.ok(M[A._test.BY_ID[e.id]] || M[A._test.BY_PAT[e.p]], 'keine Bewegung: ' + e.id);
  for (const k of Object.keys(A._test.WORDS)) assert.ok(M[k], 'Schlüsselwort ohne Bewegung: ' + k);
  assert.equal(A.guess('Sandsack vom Boden heben wie beim Kreuzheben')[0].k, 'deadlift');
  assert.equal(A.guess('Liegestütze mit engen Händen')[0].k, 'pushclose');
  assert.equal(A.moveOf({ mv: 'squat' }), M.squat);
});

test('Abzeichen und Serie', async () => {
  const ST = await import('../js/stats.js'), W = 7 * 864e5, t0 = new Date(2026, 0, 5, 18).getTime();
  const log = [0, 1, 2].map((i) => ({ date: t0 + i * W, dur: 1800, rpe: 6, kcal: 200, items: [] }));
  const b = Object.fromEntries(ST.badges(log).map((x) => [x.id, x.got]));
  const bc = Object.fromEntries(ST.badges(log, { d: 1, w: 0 }).map((x) => [x.id, x.got])); assert.ok(bc.c1 && !bc.cw && !b.c1);
  assert.ok(b.n1 && b.w3 && !b.n5 && !b.w8 && !b.long);
  assert.equal(ST.streak(log, t0 + 2 * W + 864e5), 3);
});

test('Vergleichs-Karte für Trainingspartner', async () => {
  const ST = await import('../js/stats.js'), now = Date.UTC(2026, 5, 10);
  const by = { a: { id: 'a', p: 'push' }, c: { id: 'c', own: 1 } }, it = (ex, v) => ({ ex, sets: [{ v, w: 0, done: 1 }] });
  const log = [{ date: now - 40 * 864e5, dur: 600, kcal: 50, items: [it('a', 12)] }, { date: now - 864e5, dur: 1800, kcal: 200, items: [it('a', 8), it('c', 5)] }];
  const c = ST.card(log, now, by);
  assert.equal(c.w, 1); assert.equal(c.m, 30); assert.equal(c.k, 200); assert.equal(c.t, 2);
  assert.ok(c.b.a && !c.b.c); assert.equal(c.b.a[0], 12);
  const ch = (k) => ST.chalVal(log, { k, a: now - 7 * 864e5, e: now });
  assert.deepEqual([ch('w'), ch('m'), ch('k'), ch('s')], [1, 30, 200, 2]);
  assert.equal(ST.chalVal(log, { k: 'x', x: 'a', a: now - 7 * 864e5, e: now }), 8);
});

test('Ernährung: Bedarf, Tagesplan, Barcode', async () => {
  const F = await import('../js/food.js');
  const base = { sex: 'm', age: 30, cm: 180, act: 1.55 };
  const n = Object.fromEntries(Object.keys(F.NGOALS).map((g) => [g, F.needs({ ...base, goal: g }, 80)]));
  assert.ok(n.cut.kcal < n.hold.kcal && n.hold.kcal < n.lean.kcal && n.lean.kcal < n.bulk.kcal);
  assert.equal(n.hold.bmr, Math.round(10 * 80 + 6.25 * 180 - 5 * 30 + 5));
  assert.ok(F.needs({ ...base, sex: 'f', age: 50, cm: 150, act: 1.3, goal: 'cut' }, 45).kcal >= 1200);
  for (const g of Object.keys(F.NGOALS)) for (let seed = 0; seed < 7; seed++) {
    const pl = F.dayPlan(n[g], g, seed);
    assert.equal(pl.meals.length, 4);
    assert.ok(Math.abs(pl.tot.k - n[g].kcal) / n[g].kcal < 0.12, `${g}/${seed}: ${pl.tot.k} statt ${n[g].kcal}`);
    assert.ok(Math.abs(pl.tot.p - n[g].p) / n[g].p < 0.15, `${g}/${seed}: Eiweiß ${pl.tot.p} statt ${n[g].p}`);
    // Ausschlüsse: nichts Verbotenes im Plan, Kalorien passen trotzdem
    for (const ex of [['fleisch', 'fisch'], ['fleisch', 'fisch', 'milch', 'ei'], ['nuss'], ['milch']]) {
      const banned = new Set(ex.flatMap((k) => F.EXCL[k][1])), v = F.dayPlan(n[g], g, seed, { ex });
      assert.ok(!v.meals.some((m) => m.items.some((it) => banned.has(it.id))), `${g}/${seed}/${ex}: verbotenes Lebensmittel`);
      assert.ok(Math.abs(v.tot.k - n[g].kcal) / n[g].kcal < 0.12, `${g}/${seed}/${ex}: ${v.tot.k} statt ${n[g].kcal}`);
      assert.ok(v.tot.p >= n[g].p * 0.7, `${g}/${seed}/${ex}: Eiweiß ${v.tot.p} < ${n[g].p}`);
    }
    assert.notEqual(F.dayPlan(n[g], g, seed, { sw: [1] }).meals[0].n, pl.meals[0].n);
  }
  assert.ok(F.eanOk('4006381333931') && !F.eanOk('4006381333932') && F.eanOk('96385074'));
  const p = F.fromOFF({ product_name: 'Skyr', brands: 'Test', nutriments: { 'energy-kcal_100g': 63, proteins_100g: 11, carbohydrates_100g: 4, fat_100g: 0.2 } }, '123');
  assert.equal(p.k, 63); assert.equal(p.p, 11);
  assert.equal(F.sum([{ k: 100, p: 10, c: 5, f: 1, g: 200 }]).k, 200);
  const rz = F.recipe('Chili', [{ k: 250, p: 26, c: 0, f: 16, g: 400 }, { k: 130, p: 2.7, c: 28, f: 0.3, g: 600 }], 4);
  assert.equal(rz.u, 250); assert.equal(rz.k, 178); assert.ok(Math.abs(rz.k * rz.u / 100 * 4 - (1000 + 780)) < 10); assert.equal(F.recipe('x', [], 2), null);
});

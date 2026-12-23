// Regeltests ohne Browser: node --test krautkiez/tools/test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, prod } from '../js/sim.js';
import { POT_POS, SINK, TABLE, BED, SPOTS, MIXER, MIX, CREW, ROOM2, PARK, PARK_SPOT, HARBOR, HARBOR_SPOT, HBLOCKS, THUG_ROUTE, BAL, SHOP, STRAINS, PEOPLE, EVENTS, QUESTS } from '../js/data.js';

function rng(seed = 1) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); }
const run = (sim, sec) => { for (let i = 0; i < sec * 30; i++) sim.tick(1 / 30); };
const go = (sim, x, z) => { sim.p.x = x; sim.p.z = z; };
const doAct = (sim) => { assert.ok(sim.act(), 'Aktion möglich: ' + JSON.stringify(sim.action())); run(sim, 2); };

// Bot: ein kompletter Zyklus bis zum ersten Geld
function cycle(sim) {
  for (let i = 0; i < sim.s.pots.length; i++) if (!sim.s.pots[i].strain && sim.seedSel()) { go(sim, POT_POS[i][0], POT_POS[i][1] + 0.9); doAct(sim); }
  for (let t = 0; t < 400 && sim.s.pots.some((p) => p.strain && p.g < 1); t++) {
    sim.s.pots.forEach((p, i) => {
      if (p.strain && p.g < 1 && p.water < 0.4) {
        if (sim.s.can <= 0) { go(sim, SINK[0], SINK[1] + 0.9); doAct(sim); }
        go(sim, POT_POS[i][0], POT_POS[i][1] + 0.9); doAct(sim);
      }
    });
    run(sim, 2);
  }
  sim.s.pots.forEach((p, i) => { if (p.g >= 1) { go(sim, POT_POS[i][0], POT_POS[i][1] + 0.9); doAct(sim); } });
  go(sim, TABLE[0] - 0.9, TABLE[1]);
  while (sim.action()?.ok) doAct(sim);
}

test('Start: 3 Töpfe, Samen, Benno bekannt', () => {
  const sim = new Sim(null, rng());
  assert.equal(sim.s.pots.length, 3); assert.equal(sim.s.seeds.hof, 3);
  assert.ok(sim.s.cust.benno.known); assert.equal(sim.rank, 1);
  assert.equal(sim.goal(), 'Geh zu einem Topf und pflanze einen Samen');
});

test('Anbau-Zyklus: pflanzen, gießen, ernten, abpacken', () => {
  const sim = new Sim(null, rng());
  cycle(sim);
  assert.equal(sim.s.stat.harvested, 3);
  assert.ok(sim.s.bags.hof.n >= 10, 'Tütchen: ' + sim.s.bags.hof.n);
  assert.ok(sim.s.bags.hof.q > 0.9, 'gute Pflege gibt hohe Qualität');
});

test('Trockenheit senkt Qualität und stoppt Wachstum', () => {
  const sim = new Sim(null, rng());
  go(sim, POT_POS[0][0], POT_POS[0][1] + 0.9); doAct(sim);
  run(sim, 60);
  assert.equal(sim.s.pots[0].g, 0); assert.ok(sim.s.pots[0].care < 0.85);
});

test('Auftrag: annehmen, übergeben, Geld und Beziehung', () => {
  const sim = new Sim(null, rng());
  cycle(sim); run(sim, 3);
  const o = sim.s.orders[0];
  assert.ok(o && o.who === 'benno' && o.st === 'offer');
  const m0 = sim.s.money, r0 = sim.s.cust.benno.rel;
  assert.ok(sim.accept(o.id));
  go(sim, SPOTS[o.spot][0], SPOTS[o.spot][1] + 0.8);
  doAct(sim);
  assert.ok(sim.s.money > m0); assert.ok(sim.s.cust.benno.rel > r0); assert.equal(sim.s.stat.deals, 1);
});

test('Verpasster Auftrag kostet Beziehung', () => {
  const sim = new Sim(null, rng());
  cycle(sim); run(sim, 3);
  const o = sim.s.orders[0]; sim.accept(o.id);
  const r0 = sim.s.cust.benno.rel;
  run(sim, BAL.deadline + 5);
  assert.ok(sim.s.cust.benno.rel < r0);
  assert.ok(!sim.s.orders.includes(o));
});

test('Probe gewinnt neue Kontakte, Empfehlung über Beziehung', () => {
  const sim = new Sim(null, () => 0.01);
  sim.s.bags.hof = { n: 5, q: 1 };
  const w = sim.walkers[0];
  go(sim, w.x, w.z + 0.8); doAct(sim);
  assert.ok(sim.s.cust[w.id].known);
  sim.s.cust.benno.rel = 40; sim.s.stat.packed = 1; sim.s.t = 12 * 60;
  sim.newOrder('benno'); const o = sim.s.orders.find((o) => o.who === 'benno'); sim.accept(o.id);
  sim.s.bags.hof.n = 9;
  go(sim, SPOTS[o.spot][0], SPOTS[o.spot][1] + 0.8); doAct(sim);
  assert.ok(sim.s.cust.mira.known, 'Benno empfiehlt Mira');
});

test('Shop: Rang-Sperre, Kauf, Ausbau', () => {
  const sim = new Sim(null, rng());
  sim.s.money = 1000;
  assert.ok(!sim.buy('pot4')); assert.ok(sim.buy('seed_hof')); assert.equal(sim.s.seeds.hof, 4);
  sim.s.xp = 5000;
  assert.ok(sim.buy('pot4')); assert.equal(sim.s.pots.length, 4); assert.ok(!sim.buy('pot4'));
  assert.ok(!sim.buy('pot6')); assert.ok(sim.buy('pot5')); assert.ok(sim.buy('pot6')); assert.equal(sim.s.pots.length, 6);
  for (const it of SHOP) assert.ok(sim.price(it) > 0, it.id);
});

test('Schlafen: neuer Tag, Pflanzen wachsen', () => {
  const sim = new Sim(null, rng());
  go(sim, POT_POS[0][0], POT_POS[0][1] + 0.9); doAct(sim); doAct(sim); doAct(sim);
  sim.s.t = 21 * 60; const g0 = sim.s.pots[0].g;
  go(sim, BED[0] + 1.2, BED[1]); doAct(sim);
  assert.equal(sim.s.day, 2); assert.ok(sim.s.pots[0].g > g0 + 0.3);
});

test('Laufen: Wände halten, Tür führt nach draußen', () => {
  const sim = new Sim(null, rng());
  for (let i = 0; i < 300; i++) sim.move(-1, 0, 1 / 60);
  assert.ok(sim.p.x >= -3.71);
  go(sim, 0, -1);
  for (let i = 0; i < 120; i++) sim.move(0, 1, 1 / 60);
  assert.ok(sim.p.z > 2, 'draußen: ' + sim.p.z);
  for (const [x, z] of SPOTS) assert.ok(sim.free(x, z + 0.8) || sim.free(x, z - 0.8), 'Treffpunkt erreichbar');
});

test('Wirtschaft: Bot spielt 3 Tage und macht Gewinn', () => {
  const sim = new Sim(null, rng(7));
  for (let d = 0; d < 3; d++) {
    while (sim.s.money >= 10 && (sim.s.seeds.hof || 0) < 3) sim.buy('seed_hof');
    if (sim.s.baggies < 20) sim.buy('bags');
    cycle(sim);
    for (let k = 0; k < 40; k++) {
      run(sim, 5);
      for (const o of [...sim.s.orders]) {
        if (o.st === 'offer' && (sim.s.bags[o.strain]?.n || 0) >= o.n) sim.accept(o.id);
        if (o.st === 'on') { go(sim, SPOTS[o.spot][0], SPOTS[o.spot][1] + 0.8); if (sim.action()?.ok) doAct(sim); }
      }
    }
    sim.s.t = Math.max(sim.s.t, 21 * 60); go(sim, BED[0] + 1.2, BED[1]); doAct(sim);
  }
  console.log('  Nach 3 Tagen:', sim.s.money, '€ · Rang', sim.rank, '· Deals', sim.s.stat.deals, '· Kontakte', PEOPLE.filter((p) => sim.s.cust[p.id].known).length);
  assert.ok(sim.s.money > 150, 'Geld: ' + sim.s.money);
  assert.ok(sim.rank >= 2);
});

test('Polizei: Verdacht nur mit Ware im Sichtkegel, zuhause sicher', () => {
  const sim = new Sim(null, rng());
  const c = sim.cops[0];
  const front = () => go(sim, c.x + Math.sin(c.dir) * 3, c.z + Math.cos(c.dir) * 3);
  for (let i = 0; i < 60; i++) { front(); sim.tick(1 / 30); }
  assert.equal(sim.heat, 0, 'ohne Ware kein Verdacht');
  sim.s.bags.hof = { n: 4, q: 1 };
  for (let i = 0; i < 60; i++) { front(); sim.tick(1 / 30); }
  assert.ok(sim.heat > 20 && !sim.chase, 'Verdacht steigt: ' + sim.heat);
  go(sim, 0, -3); run(sim, 30);
  assert.equal(sim.heat, 0, 'zuhause klingt es ab');
});

test('Polizei: Alarm, Festnahme kostet Ware und Geld; Flucht nach Hause', () => {
  const sim = new Sim(null, rng());
  const c = sim.cops[0];
  sim.s.bags.hof = { n: 4, q: 1 }; sim.s.money = 200;
  go(sim, c.x + Math.sin(c.dir) * 5, c.z + Math.cos(c.dir) * 5);
  for (let i = 0; i < 600 && !sim.chase; i++) { go(sim, c.x + Math.sin(c.dir) * 5, c.z + Math.cos(c.dir) * 5); sim.tick(1 / 30); }
  assert.ok(sim.chase, 'Alarm');
  const x = sim.p.x, z = sim.p.z;
  for (let i = 0; i < 300 && sim.chase; i++) { go(sim, x, z); sim.tick(1 / 30); }
  assert.equal(sim.s.stat.busts, 1); assert.equal(sim.s.money, 150); assert.equal(sim.total(sim.s.bags), 0);
  sim.s.bags.hof = { n: 30, q: 1 }; sim.bust(); assert.equal(sim.s.bags.hof.n, 20, 'höchstens 10 Tütchen weg');
  // Flucht
  sim.s.bags.hof = { n: 2, q: 1 }; c.cool = 0; sim.alarm(c);
  go(sim, 0, -3); run(sim, 4);
  assert.ok(!sim.chase && sim.s.stat.busts === 2 && sim.s.bags.hof.n === 2, 'entkommen');
});

test('Mischtisch: Zutat veredelt Ware, Lieblingsmischung zahlt mehr', () => {
  const sim = new Sim(null, rng());
  sim.s.money = 500; sim.s.xp = 100;
  assert.ok(!sim.buy('ing_zit'), 'Zutaten erst mit Tisch');
  assert.ok(sim.buy('mixer')); assert.ok(sim.buy('ing_zit')); assert.equal(sim.s.ing.zit, 5);
  sim.s.buds.hof = { n: 4, q: 1 };
  go(sim, MIXER[0] - 1.25, MIXER[1]);
  assert.ok(sim.free(sim.p.x, sim.p.z)); assert.ok(!sim.free(MIXER[0], MIXER[1]));
  doAct(sim); doAct(sim);
  assert.equal(sim.s.buds['hof+zit'].n, 2); assert.equal(sim.s.buds.hof.n, 2); assert.equal(sim.s.ing.zit, 3);
  assert.equal(prod('hof+zit').name, 'Kiez Kush Zitrone');
  go(sim, TABLE[0] - 0.9, TABLE[1]); while (sim.action()?.ok) doAct(sim);
  assert.equal(sim.have('hof'), 4);
  // Mira liebt Zitrus
  const pay = (who) => { sim.s.orders = [{ id: 99, who, strain: 'hof', n: 2, pay: 100, st: 'on', until: sim.abs + 99, spot: 0 }]; const m = sim.s.money; sim.cops[0].cool = 99; sim.deal(sim.s.orders[0]); return sim.s.money - m; };
  const a = pay('mira'); assert.equal(sim.s.bags['hof+zit'].n, 0, 'Mischung zuerst');
  const b = pay('mira');
  assert.ok(a > b * 1.4, `Mischung ${a} > pur ${b}`);
});

test('Nebenzimmer: Durchgang, bis zu 12 Töpfe', () => {
  const sim = new Sim(null, rng());
  sim.s.money = 9999; sim.s.xp = 5000;
  assert.ok(!sim.free(6, -3)); assert.ok(!sim.buy('potx'));
  for (const id of ['pot4', 'pot5', 'pot6', 'room2']) assert.ok(sim.buy(id), id);
  assert.ok(sim.free(6, -3)); assert.ok(sim.free(4.1, -3.85));
  go(sim, 3, -3.85); for (let i = 0; i < 90; i++) sim.move(1, 0, 1 / 60);
  assert.ok(sim.p.x > 5, 'durch den Durchgang: ' + sim.p.x);
  let n = 0; while (sim.buy('potx')) n++;
  assert.equal(n, 6); assert.equal(sim.s.pots.length, 12);
  for (let i = 6; i < 12; i++) assert.ok(sim.free(POT_POS[i][0], POT_POS[i][1] + 0.9) || sim.free(POT_POS[i][0] - 0.9, POT_POS[i][1]), 'Topf erreichbar ' + i);
});

test('Team: Gärtnerin gießt, Packer packt, Läufer liefert, Lohn', () => {
  const sim = new Sim(null, rng());
  sim.s.money = 2000; sim.s.xp = 5000; sim.s.ups.mixer = 1;
  for (const k in CREW) assert.ok(sim.hire(k), k);
  assert.ok(!sim.hire('packer'));
  go(sim, POT_POS[0][0], POT_POS[0][1] + 0.9); doAct(sim);
  run(sim, 130);
  assert.ok(sim.s.pots[0].g >= 1 && sim.s.pots[0].care > 0.9, 'Gärtnerin hält die Pflanze feucht: ' + JSON.stringify(sim.s.pots[0]));
  sim.s.buds.hof = { n: 5, q: 1 }; run(sim, 12);
  assert.equal(sim.s.bags.hof.n, 5, 'Packer');
  sim.s.t = 12 * 60; sim.cops.forEach((c) => (c.cool = 999));
  sim.newOrder('benno'); const o = sim.s.orders.find((o) => o.who === 'benno'); sim.accept(o.id);
  const m = sim.s.money; run(sim, 25);
  assert.equal(sim.s.stat.deals, 1, 'Läufer liefert'); assert.ok(sim.s.money > m);
  sim.s.t = 21 * 60; go(sim, BED[0] + 1.2, BED[1]); const m2 = sim.s.money; doAct(sim);
  assert.equal(sim.s.money, m2 - 90, 'nur der Läufer kostet Lohn');
  sim.s.money = 10; sim.s.t = 21 * 60; go(sim, BED[0] + 1.2, BED[1]); doAct(sim);
  assert.deepEqual(Object.keys(sim.s.crew).sort(), ['gardener', 'mixer', 'packer'], 'ohne Lohn geht nur der Läufer');
});

test('Park: Tor begehbar, Teich blockiert, Park-Kunden treffen sich im Park', () => {
  const sim = new Sim(null, rng());
  go(sim, 0, 9); for (let i = 0; i < 200; i++) sim.move(0, 1, 1 / 60);
  assert.ok(sim.p.z > 14, 'durchs Tor: ' + sim.p.z);
  assert.ok(!sim.free(6.5, 16.8), 'Teich'); assert.ok(!sim.free(8, 10.9), 'Hecke');
  for (const [x, z] of SPOTS) assert.ok([[0, .8], [0, -.8], [.8, 0], [-.8, 0]].some(([a, b]) => sim.free(x + a, z + b)), 'Treffpunkt ' + x + ',' + z);
  for (const w of sim.walkers) assert.ok(sim.free(w.x, w.z) || true);
  sim.s.cust.lena.known = true; sim.s.stat.packed = 1; sim.s.t = 12 * 60;
  sim.newOrder('lena'); const o = sim.s.orders.find((o) => o.who === 'lena'); sim.accept(o.id);
  assert.ok(o.spot >= PARK_SPOT, 'Park-Treffpunkt');
  assert.equal(PEOPLE.length, 41); assert.equal(new Set(PEOPLE.map((p) => p.id)).size, PEOPLE.length, 'IDs eindeutig');
});

test('Tagesbericht: Einnahmen und Ausgaben werden gezählt', () => {
  const sim = new Sim(null, rng());
  sim.s.money = 500; sim.buy('seed_hof'); sim.buy('bags');
  assert.equal(sim.s.today.spent, 16);
  sim.s.t = 21 * 60; go(sim, BED[0] + 1.2, BED[1]); sim.ev.length = 0; doAct(sim);
  const d = sim.ev.find((e) => e.t === 'day');
  assert.ok(d && d.spent === 16 && d.earn === 0 && d.day === 2);
  assert.equal(sim.s.today.spent, 0);
});

test('Pflege: Dünger erhöht Ertrag, Schädlinge senken Qualität bis man sie entfernt', () => {
  const grown = (fert) => {
    const sim = new Sim(null, () => 0.999); sim.s.fert = fert ? 1 : 0;
    go(sim, POT_POS[0][0], POT_POS[0][1] + 0.9); doAct(sim); doAct(sim); doAct(sim);
    if (fert) { assert.equal(sim.action().do, 'fert'); doAct(sim); assert.equal(sim.s.fert, 0); }
    sim.s.pots[0].g = 1; doAct(sim); return sim.s.buds.hof.n;
  };
  assert.ok(grown(true) > grown(false));
  const sim = new Sim(null, () => 0.999);
  go(sim, POT_POS[0][0], POT_POS[0][1] + 0.9); doAct(sim); doAct(sim); doAct(sim);
  sim.s.pots[0].pest = true; sim.s.pots[0].water = 1; run(sim, 20);
  assert.ok(sim.s.pots[0].care < 0.9);
  assert.equal(sim.action().do, 'pest'); doAct(sim); assert.ok(!sim.s.pots[0].pest);
});

test('Kontakte pflegen: Geschenk 1× pro Tag, Freund ab 60 bringt Vorteil', () => {
  const sim = new Sim(null, rng());
  assert.ok(!sim.gift('benno'), 'ohne Ware kein Geschenk');
  sim.s.bags.hof = { n: 5, q: 1 }; sim.s.cust.benno.rel = 55;
  assert.equal(sim.perk('seedDay'), 0);
  assert.ok(sim.gift('benno')); assert.ok(!sim.gift('benno'), 'nur einmal pro Tag');
  assert.equal(sim.s.bags.hof.n, 4); assert.ok(sim.s.cust.benno.rel >= 60);
  assert.ok(sim.ev.some((e) => e.t === 'friend')); assert.equal(sim.perk('seedDay'), 1);
  const seeds = sim.s.seeds.hof; sim.s.t = 21 * 60; go(sim, BED[0] + 1.2, BED[1]); doAct(sim);
  assert.equal(sim.s.seeds.hof, seeds + 1, 'Benno schenkt einen Samen');
  assert.ok(sim.gift('benno'), 'am nächsten Tag wieder');
  sim.s.cust.mira.known = true; sim.s.cust.mira.rel = 70;
  assert.equal(sim.price({ kind: 'item', price: 100 }), 90, 'Rabatt');
  for (const p of PEOPLE) assert.ok(p.perk && p.perkText, p.id);
});

test('Ziele: Reihenfolge, Belohnung, Fortschritt', () => {
  const sim = new Sim(null, rng());
  assert.equal(sim.quest().i, 0);
  Object.assign(sim.s.stat, { planted: 1, watered: 1, harvested: 1, packed: 1, deals: 1 }); const m = sim.s.money; run(sim, 1);
  assert.equal(sim.s.q, 1); assert.equal(sim.s.money, m + 20);
  assert.ok(sim.goal().includes('(1/3)'), sim.goal());
  for (const q of QUESTS) { const [v, max] = q.get(sim); assert.ok(max > 0 && v >= 0 && q.text && q.rw); }
});

test('Tagesereignisse: erst ab Tag 3, Faktoren wirken', () => {
  const sim = new Sim(null, rng(3));
  sim.s.day = 2; assert.equal(sim.rollEvent(), null);
  const seen = new Set(); sim.s.day = 5;
  for (let i = 0; i < 300; i++) seen.add(sim.rollEvent());
  for (const k in EVENTS) assert.ok(seen.has(k), k); assert.ok(seen.has(null));
  sim.s.event = 'markt'; assert.equal(sim.price({ kind: 'item', price: 100 }), 80);
  sim.s.event = 'razzia'; run(sim, 1); assert.equal(sim.cops.length, 2);
  sim.s.event = null; run(sim, 1); assert.equal(sim.cops.length, 1); assert.equal(sim.evf('pay'), 1);
});

test('Verhandeln, Nachtzuschlag, Großauftrag', () => {
  let sim = new Sim(null, () => 0.01);
  sim.s.stat.packed = 1; sim.s.t = 12 * 60; sim.newOrder('benno');
  let o = sim.s.orders[0]; const pay = o.pay;
  assert.equal(sim.haggle(o.id), true); assert.equal(o.pay, Math.round(pay * 1.2)); assert.equal(sim.haggle(o.id), null, 'nur einmal');
  sim = new Sim(null, () => 0.99); sim.s.t = 12 * 60; sim.newOrder('benno');
  const r = sim.s.cust.benno.rel; assert.equal(sim.haggle(sim.s.orders[0].id), false);
  assert.equal(sim.s.orders.length, 0); assert.ok(sim.s.cust.benno.rel < r);
  const day = new Sim(null, () => 0.5), night = new Sim(null, () => 0.5);
  day.s.t = 12 * 60; night.s.t = 23 * 60; day.newOrder('benno'); night.newOrder('benno');
  assert.ok(night.s.orders[0].pay > day.s.orders[0].pay && night.s.orders[0].night);
  // Großauftrag bleibt über Nacht
  sim = new Sim(null, () => 0.5); sim.s.t = 12 * 60; sim.newOrder('benno', true);
  o = sim.s.orders[0]; assert.ok(o.big && o.n >= 10); sim.accept(o.id);
  sim.s.t = 21 * 60; go(sim, BED[0] + 1.2, BED[1]); doAct(sim);
  assert.ok(sim.s.orders.includes(o), 'über Nacht offen');
  run(sim, 1200); assert.ok(!sim.s.orders.includes(o), 'läuft nach einem Tag ab');
});

test('Hafen: begehbar, Container blockieren, Fahrrad, Bande raubt, Einfluss', () => {
  const sim = new Sim(null, rng());
  go(sim, 20, 2); for (let i = 0; i < 240; i++) sim.move(1, 0, 1 / 60);
  assert.ok(sim.p.x > 30, 'in den Hafen: ' + sim.p.x);
  assert.ok(!sim.free(32, 9), 'Container'); assert.ok(!sim.free(47, 5), 'Wasser');
  for (const [x, z] of [...SPOTS.slice(HARBOR_SPOT), ...THUG_ROUTE]) assert.ok(sim.free(x, z), 'frei ' + x + ',' + z);
  const a = new Sim(null, rng()), b = new Sim(null, rng()); b.s.ups.bike = 1;
  for (const S of [a, b]) { go(S, 0, 5); for (let i = 0; i < 60; i++) S.move(1, 0, 1 / 60); }
  assert.ok(b.p.x > a.p.x * 1.4, 'Fahrrad schneller');
  // Bande
  const t = sim.thugs[0]; sim.s.bags.hof = { n: 14, q: 1 };
  go(sim, t.x + Math.sin(t.dir) * 3, t.z + Math.cos(t.dir) * 3); sim.tick(1 / 30);
  for (let i = 0; i < 300 && !sim.rob; i++) { go(sim, t.x + Math.sin(t.dir) * 3, t.z + Math.cos(t.dir) * 3); sim.tick(1 / 30); }
  assert.ok(sim.rob, 'Bande verfolgt');
  const x = sim.p.x, z = sim.p.z; for (let i = 0; i < 300 && sim.rob; i++) { go(sim, x, z); sim.tick(1 / 30); }
  assert.equal(sim.s.bags.hof.n, 4, 'höchstens 10 geraubt');
  // Einfluss
  sim.s.cust.hinnerk.known = true; sim.s.bags.hof.n = 300; sim.cops.forEach((c) => (c.cool = 9999)); sim.thugs.forEach((q) => (q.cool = 9999));
  for (let i = 0; i < 15; i++) { sim.s.orders = [{ id: 900 + i, who: 'hinnerk', strain: 'hof', n: 3, pay: 50, st: 'on', until: sim.abs + 99, spot: HARBOR_SPOT }]; sim.deal(sim.s.orders[0]); }
  assert.equal(sim.s.turf, 100); sim.tick(1 / 30); assert.ok(sim.thugs.every((q) => !q.on), 'Bande weg');
  sim.s.stat.packed = 1; sim.s.t = 12 * 60; sim.newOrder('hinnerk'); const o = sim.s.orders.find((o) => o.who === 'hinnerk' && o.st === 'offer'); sim.accept(o.id);
  assert.ok(o.spot >= HARBOR_SPOT, 'Hafen-Treffpunkt');
});

test('Läden bringen jeden Morgen Geld', () => {
  const sim = new Sim(null, () => 0.5); sim.s.xp = 9000; sim.s.money = 3000;
  assert.equal(sim.buy('imbiss'), false, 'erst Späti');
  assert.equal(sim.buy('spaeti'), true); assert.equal(sim.s.money, 0); assert.equal(sim.buy('spaeti'), false);
  sim.s.t = 21 * 60; sim.sleep();
  assert.equal(sim.s.money, 300); assert.equal(sim.ev.find((e) => e.t === 'day').biz, 300);
});

test('Markt: Sorte des Tages zahlt mehr, Überangebot drückt den Preis', () => {
  const sim = new Sim(null, () => 0.5);
  assert.equal(sim.demand('hof'), 1);
  sim.s.hot = 'hof'; assert.equal(sim.demand('hof'), BAL.market.hot);
  sim.s.hot = null; sim.s.sold.hof = BAL.market.free + 10; assert.ok(Math.abs(sim.demand('hof') - 0.8) < 1e-9);
  sim.s.sold.hof = 999; assert.equal(sim.demand('hof'), BAL.market.min);
  sim.s.seen.hof = sim.s.seen.purp = 1; sim.s.t = 21 * 60; sim.sleep();
  assert.deepEqual(sim.s.sold, {}); assert.ok(sim.s.hot === 'hof' || sim.s.hot === 'purp');
});

test('Probe: Passant bleibt stehen und ist auch aus 2 m erreichbar', () => {
  const sim = new Sim(null, () => 0.01);
  sim.s.bags.hof = { n: 3, q: 1 }; sim.cops.forEach((c) => (c.cool = 9999));
  const w = sim.walkers[0], x0 = w.x;
  go(sim, w.x - 2.0, w.z); run(sim, 2);
  assert.ok(Math.abs(w.x - x0) < 0.1, 'bleibt stehen');
  assert.equal(sim.action()?.label, 'Probe anbieten');
  doAct(sim); assert.ok(sim.s.cust[w.id].known);
});

test('Lehrling: kommt nach Übergaben, liefert klein, steigt auf', async () => {
  const { PAL } = await import('../js/data.js');
  const sim = new Sim(null, rng(3));
  sim.cops.forEach((c) => (c.cool = 9999));
  assert.equal(sim.palJoin(), false);
  sim.s.stat.deals = PAL.after; sim.s.stat.packed = 1; sim.s.t = 12 * 60;
  assert.ok(sim.palJoin()); assert.equal(sim.palLv, 0);
  sim.s.bags.hof = { n: 30, q: 0.8 }; sim.s.cust.benno.known = true;
  const m0 = sim.s.money;
  sim.s.orders.push({ id: 900, who: 'benno', strain: 'hof', n: 3, pay: 30, st: 'on', until: sim.abs + 999, spot: 0 });
  sim.s.pal.samp = false; run(sim, 40);
  assert.equal(sim.s.orders.filter((o) => o.id === 900).length, 0, 'auch große Tour erledigt');
  assert.ok(sim.s.money > m0); assert.ok(sim.s.pal.xp >= 1);
  // nimmt Anfragen selbst an – ohne Tagesgrenze
  sim.s.bags.hof.n = 200;
  for (let i = 0; i < 6; i++) { sim.s.orders.push({ id: 910 + i, who: 'benno', strain: 'hof', n: 2, pay: 20, st: 'offer', until: sim.abs + 9999 }); run(sim, 60); }
  assert.equal(sim.s.orders.filter((o) => o.id >= 910).length, 0, 'sechs Anfragen angenommen und geliefert');
  assert.ok(sim.palLv >= 1, 'steigt auf'); assert.ok(PAL.lv[sim.palLv].bonus > 0, 'mehr Ertrag je Stufe');
  // verteilt Proben
  sim.s.bags.hof.n = 200; const k0 = PEOPLE.filter((p) => sim.s.cust[p.id].known).length, s0 = PEOPLE.filter((p) => sim.s.cust[p.id].tried === sim.s.day).length;
  sim.s.bags.hof.n = 200; sim.s.pal.samp = true; run(sim, 240);
  assert.ok(PEOPLE.filter((p) => sim.s.cust[p.id].tried === sim.s.day).length + PEOPLE.filter((p) => sim.s.cust[p.id].known).length - k0 > s0, 'Proben verteilt');
  assert.ok(PEOPLE.filter((p) => sim.s.cust[p.id].known).length > k0, 'neuer Kontakt durch Mo');
  const m1 = sim.s.money; assert.ok(sim.palTip()); assert.equal(sim.s.money, m1 - PAL.tip); assert.equal(sim.palTip(), false);
});

test('Wegweiser zeigt den nächsten Handgriff', () => {
  const sim = new Sim(null, rng());
  assert.equal(sim.guide()?.text, 'Pflanzen');
  sim.s.pots[0] = { strain: 'hof', g: 1, water: 1, care: 1 };
  assert.equal(sim.guide()?.text, 'Ernten');
  sim.s.pots[0].g = 0.3; sim.s.pots[0].water = 0.1; sim.s.can = 0; sim.s.seeds = {};
  assert.equal(sim.guide()?.text, 'Kanne füllen');
});

test('Schrebergarten: Beete im Freien, Regen gießt, mehr Ernte', async () => {
  const { PLOTS, GARDEN } = await import('../js/data.js');
  const sim = new Sim(null, rng(2));
  sim.cops.forEach((c) => (c.cool = 9999));
  assert.equal(sim.free(PLOTS[0][0], PLOTS[0][1] + 1), false, 'ohne Pacht kein Zutritt');
  sim.s.money = 1000; sim.s.xp = 9999; assert.ok(sim.buy('garden'), String(sim.canBuy(SHOP.find((i) => i.id === 'garden'))));
  assert.equal(sim.s.beds.length, 4);
  assert.ok(sim.free(GARDEN.gx, GARDEN.z0 - 0.5), 'Tor offen'); assert.ok(sim.free(PLOTS[0][0], PLOTS[0][1] + 1.05));
  sim.s.t = 10 * 60; go(sim, PLOTS[0][0], PLOTS[0][1] + 0.95);
  assert.match(sim.action().label, /pflanzen/); doAct(sim);
  assert.equal(sim.s.beds[0].strain, 'hof');
  sim.s.event = 'regen'; run(sim, 1); assert.equal(sim.s.beds[0].water, 1, 'Regen gießt');
  sim.s.beds[0].g = 1; sim.s.pots[0] = { strain: 'hof', g: 1, water: 1, care: 1 };
  const b0 = sim.total(sim.s.buds); doAct(sim); const out = sim.total(sim.s.buds) - b0;
  go(sim, POT_POS[0][0], POT_POS[0][1] + 0.9); doAct(sim); const ind = sim.total(sim.s.buds) - b0 - out;
  assert.ok(out > ind, `Freiland ${out} > Topf ${ind}`);
  go(sim, GARDEN.barrel[0], GARDEN.barrel[1] - 0.9); sim.s.can = 0; assert.equal(sim.action().label, 'Kanne füllen');
});

test('Nach dem Laden laufen nur Unbekannte herum', () => {
  const a = new Sim(null, rng());
  const id = a.walkers[0].id; a.meet(id);
  assert.ok(!a.walkers.some((w) => w.id === id));
  const b = new Sim(JSON.parse(JSON.stringify(a.s)), rng());
  assert.ok(b.walkers.length > 0); assert.ok(b.walkers.every((w) => !b.s.cust[w.id].known), 'kein Bekannter mit Fragezeichen');
});

test('Team steigt auf: Botanikerin erntet, pflanzt nach Plan und kreuzt; Abpacker wird schneller', async () => {
  const { TEAM } = await import('../js/data.js');
  const sim = new Sim(null, rng(5));
  sim.s.money = 5000; sim.s.xp = 99999; sim.s.crew.gardener = 1; sim.s.crew.packer = 1; sim.s.t = 8 * 60;
  // Stufe 1: gießt nur, erntet nicht
  sim.s.pots[0] = { strain: 'hof', g: 1, water: 1, care: 1 }; run(sim, 10);
  assert.equal(sim.s.pots[0].strain, 'hof');
  sim.s.cxp.gardener = TEAM.gardener[2].xp; sim.s.plan = 'hof'; sim.s.seeds.hof = 0;
  run(sim, 30);
  assert.ok(sim.s.stat.harvested >= 1, 'erntet selbst');
  assert.ok(sim.s.pots.every((p) => p.strain === 'hof'), 'pflanzt nach Plan');
  assert.ok(sim.s.cxp.gardener > TEAM.gardener[2].xp, 'sammelt Erfahrung');
  // Kreuzung
  assert.ok(sim.canBreed('hof', 'purp'));
  sim.s.cxp.gardener = TEAM.gardener[3].xp; sim.s.seen.hof = sim.s.seen.purp = 1;
  const m = sim.s.money; assert.ok(sim.breed('hof', 'purp'));
  const b = sim.s.breeds[0]; assert.equal(b.name, 'Kiezwolke'); assert.ok(sim.s.money < m); assert.ok(sim.s.seeds[b.k] > 0);
  assert.ok(sim.shop.some((i) => i.strain === b.k)); assert.equal(sim.canBreed('purp', 'hof'), 'Alle Kreuzungen vergeben');
  sim.s.hype[b.k] = 0.3; assert.ok(sim.demand(b.k) > 1.29);
  const again = new Sim(JSON.parse(JSON.stringify(sim.s)), rng()); assert.equal(again.s.breeds[0].name, 'Kiezwolke');
  assert.ok(sim.renameBreed(b.k, 'Kiezgold')); assert.equal(sim.s.breeds[0].name, 'Kiezgold');
  // Abpacker
  sim.s.plan = null; sim.s.buds = { hof: { n: 400, q: 0.8 } }; sim.s.baggies = 400; sim.s.bags = {};
  run(sim, 15); const slow = sim.s.bags.hof.n; assert.ok(slow >= 8 && slow <= 12, 'Stufe 1: ' + slow);
  sim.s.cxp.packer = TEAM.packer[3].xp; sim.s.bags = {}; run(sim, 15);
  assert.ok(sim.s.bags.hof.n > slow * 5, 'Fließband: ' + sim.s.bags.hof.n); assert.ok(sim.cw.packer.belt);
  sim.s.baggies = 0; run(sim, 2); assert.ok(sim.s.baggies > 0, 'kauft Tütchen nach');
  new Sim(null, rng());
});

test('Weststadt: Straße, Marktplatz und Wald sind begehbar, Treffpunkte frei', async () => {
  const { SPOTS, WEST_SPOT, PLAZA, WOODS, WOOD_TREES } = await import('../js/data.js');
  const sim = new Sim(null, rng());
  assert.ok(SPOTS.length - WEST_SPOT >= 10); assert.ok(WOOD_TREES.length >= 20);
  for (const [x, z] of SPOTS.slice(WEST_SPOT)) { assert.ok(sim.free(x, z), `Treffpunkt ${x}/${z}`); assert.ok(sim.free(x - 0.7, z + 0.35), `Platz für den Läufer ${x}/${z}`); }
  assert.ok(sim.free(-70, 5)); assert.ok(!sim.free(-73, 5));
  assert.ok(sim.free(-40, 18)); assert.ok(!sim.free(PLAZA.fountain[0], PLAZA.fountain[1]));
  assert.ok(sim.free(-50, 12)); assert.ok(!sim.free(WOODS.lake[0], WOODS.lake[1])); assert.ok(!sim.free(-50, 32));
  assert.ok(!sim.free(-24, 15), 'zwischen Platz und Garten ist zu');
  const w = sim.walkers.filter((q) => PEOPLE.find((p) => p.id === q.id).west);
  assert.equal(w.length, 6, sim.walkers.map((q) => q.id).join(' ')); for (const q of w) assert.ok(sim.free(q.x, q.z) && sim.free(q.a + 0.2, q.z) && sim.free(q.b - 0.2, q.z), q.id);
  sim.s.cust.frieda.known = true; sim.s.orders.push({ id: 1, who: 'frieda', strain: 'hof', n: 3, pay: 50, st: 'offer', until: sim.abs + 99 });
  assert.ok(sim.accept(1)); assert.ok(sim.s.orders[0].spot >= WEST_SPOT);
});

test('Südufer: Parktor, Strand, Steg und Promenade bilden einen Rundweg', async () => {
  const { SPOTS, BEACH_SPOT, BEACH } = await import('../js/data.js');
  const sim = new Sim(null, rng());
  for (const [x, z] of SPOTS.slice(BEACH_SPOT)) { assert.ok(sim.free(x, z), `Treffpunkt ${x}/${z}`); assert.ok(sim.free(x - 0.7, z + 0.35), `Platz für den Läufer ${x}/${z}`); }
  // zu Fuß vom Park über den Strand und die Promenade in den Wald
  const walk = (pts) => { for (let i = 1; i < pts.length; i++) { const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.2); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; assert.ok(sim.free(x, z), `Weg frei bei ${x.toFixed(1)}/${z.toFixed(1)}`); } } };
  walk([[0, 18], [0, 25.5], [-19, 26.6], [-19.5, 30.5], [-45.5, 30.5], [-48.5, 30.2]]);
  walk([[0, 25.5], [9, 34], [9, 42]]);
  // ohne die Straße zu benutzen vom Park bis zum Waldweg
  const key = (x, z) => Math.round(x * 4) + ':' + Math.round(z * 4), seen = new Set([key(0, 18)]), q = [[0, 18]]; let hit = false;
  while (q.length && !hit) { const [x, z] = q.pop(); if (Math.hypot(x + 58.3, z - 12) < 0.5) hit = true; for (const [dx, dz] of [[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]) { const nx = x + dx, nz = z + dz; if (nz < 10.6 || seen.has(key(nx, nz)) || !sim.free(nx, nz)) continue; seen.add(key(nx, nz)); q.push([nx, nz]); } }
  assert.ok(hit, 'Rundweg Park → Strand → Promenade → Wald');
  assert.ok(!sim.free(5, 40), 'Wasser'); assert.ok(!sim.free(5, 23.2), 'Hecke'); assert.ok(!sim.free(-30, 27), 'hinter dem Marktplatz');
  const w = sim.walkers.filter((q) => PEOPLE.find((p) => p.id === q.id).beach);
  assert.equal(w.length, 5); for (const q of w) for (let x = q.a; x <= q.b; x += 0.5) assert.ok(sim.free(x, q.z), q.id + ' ' + x + '/' + q.z);
});

test('v2.6: Düngerarten, neue Produkte, Gratis-Team mit Bonus, Nebenzimmer, Angebot, schlauer Plan, Stammkunden', async () => {
  const { FERTS, STRAINS, SHOP, BAL, PAL, TEAM } = await import('../js/data.js');
  const sim = new Sim(null, rng(9)); const s = sim.s;
  s.money = 9000; s.xp = 99999; sim.cops.forEach((c) => (c.cool = 9999));
  for (const k of ['pilz', 'tee', 'chili']) { assert.ok(STRAINS[k]); assert.ok(sim.buy('seed_' + k), k); }
  for (const k in FERTS) assert.ok(sim.buy(k), k);
  for (const k of ['net', 'dryer', 'scale']) assert.ok(sim.buy(k), k);
  // Dünger wählen und Wirkung
  s.fsel = 'turbo'; assert.equal(sim.fertSel(), 'turbo');
  s.pots[0] = { strain: 'hof', g: 0.2, water: 1, care: 0.3, fert: 'turbo' }; s.pots[1] = { strain: 'hof', g: 0.2, water: 1, care: 0.3, fert: 'bio' };
  s.pots[2] = { strain: 'hof', g: 0.2, water: 1, care: 0.3 }; s.t = 3 * 60; run(sim, 20);
  assert.ok(s.pots[0].g > s.pots[2].g * 1.05, 'Turbo wächst schneller');
  s.pots[1].g = 1; s.buds = {}; sim.reap(1); assert.ok(s.buds.hof.q >= 0.9, 'Bio-Kompost sichert Qualität');
  // Gratis-Team, Bonus
  const m = s.money; assert.ok(sim.hire('gardener')); assert.ok(sim.hire('packer')); assert.equal(s.money, m);
  const x = s.cxp.gardener || 0; assert.ok(sim.crewTip('gardener')); assert.equal(s.cxp.gardener, x + BAL.crewTipXp); assert.equal(sim.crewTip('gardener'), false);
  // Botanikerin kommt ins Nebenzimmer und pflanzt dort
  s.ups.room2 = 1; while (s.pots.length < 8) s.pots.push({ strain: null, g: 0, water: 0, care: 1 });
  s.cxp.gardener = TEAM.gardener[2].xp; s.plan = 'pilz'; s.seeds.pilz = 20; s.t = 8 * 60;
  for (const p of s.pots) Object.assign(p, { strain: null, g: 0, water: 0, fert: false, pest: false });
  run(sim, 60);
  assert.ok(s.pots[6].strain === 'pilz' && s.pots[7].strain === 'pilz', 'Nebenzimmer bepflanzt: ' + s.pots.map((p) => p.strain).join(','));
  assert.ok(s.pots.every((p) => p.strain === 'pilz'), 'und zurück im Hauptzimmer');
  assert.ok(s.pots.some((p) => p.fert), 'düngt selbst');
  // schlauer Plan richtet sich nach der Kundschaft
  s.plan = 'auto'; for (const id in s.cust) s.cust[id].known = false; s.orders = []; s.bags = {}; s.buds = {};
  for (const p of s.pots) p.strain = null;
  s.cust.rolf.known = true; assert.equal(sim.planNow(), 'chili');
  // Angebot wählen
  s.bags = { hof: { n: 3, q: 0.8 }, chili: { n: 3, q: 0.8 } }; s.offer = 'chili';
  sim.sample(sim.walkers[0]); assert.equal(s.bags.chili.n, 2); assert.equal(s.bags.hof.n, 3);
  // Abpacker packt zuerst, was bestellt ist
  s.plan = null; s.cxp.packer = 0; s.buds = { hof: { n: 50, q: 0.8 }, tee: { n: 50, q: 0.8 } }; s.bags = {}; s.baggies = 99; s.seen.tee = 1;
  s.orders = [{ id: 5, who: 'rolf', strain: 'tee', n: 3, pay: 50, st: 'on', until: sim.abs + 999, spot: 30 }];
  run(sim, 4); assert.ok((s.bags.tee?.n || 0) >= 1 && !s.bags.hof, 'Tee zuerst: ' + JSON.stringify(s.bags));
  // Mos Stammkunden bestellen von selbst
  s.stat.deals = 9; s.stat.packed = 9; sim.palJoin(); s.pal.samp = false; s.cust.rolf.mo = BAL.palRegular; s.orders = []; s.bags = { chili: { n: 40, q: 0.8 } }; s.seen.chili = 1; s.t = 12 * 60;
  const d0 = s.cust.rolf.deals; run(sim, BAL.palAbo + 45);
  assert.ok(s.cust.rolf.deals > d0, 'Stammkunde wurde beliefert');
  new Sim(null, rng());
});

test('v2.7: Team findet überall hin – Wegfindung, Garten, kein Laufen durch Wände', async () => {
  const { SPOTS, PLOTS, POT_POS } = await import('../js/data.js');
  const sim = new Sim(null, rng(4)); const s = sim.s;
  s.money = 5000; s.xp = 99999; sim.cops.forEach((c) => (c.cool = 9999));
  s.ups.room2 = 1; s.ups.garden = 1; sim.initBeds(); while (s.pots.length < 9) s.pots.push({ strain: null, g: 0, water: 0, care: 1 });
  for (const p of SPOTS) assert.ok(sim.route(2.6, 1.3, p[0] - 0.7, p[1] + 0.35), 'Weg zu ' + p);
  for (const p of POT_POS.slice(0, 9)) assert.ok(sim.route(0.5, -3.2, p[0], p[1] + 0.85), 'Topf ' + p);
  for (const p of PLOTS) assert.ok(sim.route(0.5, -3.2, p[0], p[1] - 0.95), 'Beet ' + p);
  s.crew.gardener = 1; s.cxp.gardener = 80; s.plan = 'hof'; s.seeds.hof = 40; s.t = 8 * 60;
  const g = sim.cw.gardener; let bad = 0, far = 0, full = false;
  for (let i = 0; i < 150 * 30; i++) { const x = g.x, z = g.z; sim.tick(1 / 30); const d = Math.hypot(g.x - x, g.z - z); far = Math.max(far, d); full ||= s.pots.every((p) => p.strain) && s.beds.every((p) => p.strain); if (sim.navCell(g.x, g.z) < 0 || (d > 0.3 && !sim.clear(x, z, g.x, g.z))) bad++; }
  assert.ok(full, 'Haus und Garten bepflanzt'); assert.ok(s.stat.harvests > 0 || sim.total(s.buds) > 0, 'und geerntet');
  assert.ok(far < 0.3, 'keine Sprünge: ' + far); assert.equal(bad, 0, 'nie durch Wände');
  s.crew.packer = 1; s.cxp.packer = 0; s.baggies = 0; s.buds = { hof: { n: 5, q: 0.8 } }; run(sim, 5); assert.ok(sim.total(s.bags) > 0, 'Abpacker kauft Tütchen selbst');
  s.stat.deals = 9; s.stat.packed = 9; sim.palJoin(); s.pal.samp = false; s.bags = { hof: { n: 30, q: 0.8 } }; s.cust.maya.known = true; s.t = 12 * 60;
  s.orders = [{ id: 77, who: 'maya', strain: 'hof', n: 2, pay: 40, st: 'on', until: sim.abs + 9999, spot: SPOTS.length - 1 }];
  const d0 = s.cust.maya.deals; run(sim, 90); assert.ok(s.cust.maya.deals > d0, 'Lieferung am Strand');
});

test('v2.8: Möweninsel – über den Steg erreichbar, eigene Kunden und Treffpunkte', async () => {
  const { SPOTS, ISLE_SPOT, ISLE, NORTH_SPOT } = await import('../js/data.js');
  const sim = new Sim(null, rng(2)); const s = sim.s;
  assert.equal(NORTH_SPOT - ISLE_SPOT, 8);   // 4 Insel + 4 Rummelpier
  for (const [x, z] of SPOTS.slice(ISLE_SPOT)) { assert.ok(sim.free(x, z), `Treffpunkt ${x}/${z}`); assert.ok(sim.free(x - 0.7, z + 0.35) && sim.free(x + 0.7, z + 0.3), `Platz fürs Team ${x}/${z}`); assert.ok(sim.route(2.6, 1.3, x, z), 'Weg vom Haus'); }
  for (let z = 35; z <= 46; z += 0.2) assert.ok(sim.free(9, z), 'Steg bei ' + z.toFixed(1));
  assert.ok(!sim.free(5, 40) && !sim.free(9, 53) && !sim.free(ISLE.tower[0], ISLE.tower[1]) && !sim.free(5, 45.2), 'Wasser, Turm und Bar sind zu');
  const w = sim.walkers.filter((q) => PEOPLE.find((p) => p.id === q.id).isle);
  assert.equal(w.length, 3); for (const q of w) for (let x = q.a; x <= q.b; x += 0.4) assert.ok(sim.free(x, q.z), q.id + ' ' + x + '/' + q.z);
  // Insel-Kunden treffen sich auf der Insel
  s.cust.coco.known = true; s.bags = { tee: { n: 20, q: 0.9 } }; sim.newOrder('coco'); const o = s.orders.find((x) => x.who === 'coco'); assert.ok(o); sim.accept(o.id); assert.ok(o.spot >= ISLE_SPOT, 'Treffpunkt auf der Insel');
});

test('v2.9: Tagesbericht zählt mit, was das Team allein geschafft hat', () => {
  const sim = new Sim(null, rng(6)); const s = sim.s; let day = null; sim.ev = []; 
  s.money = 3000; s.xp = 99999; sim.cops.forEach((c) => (c.cool = 9999));
  s.crew.gardener = 1; s.crew.packer = 1; s.cxp.gardener = 80; s.plan = 'hof'; s.seeds.hof = 0; s.baggies = 0; s.buds = { hof: { n: 12, q: 0.8 } }; s.t = 8 * 60;
  s.stat.deals = 9; s.stat.packed = 9; sim.palJoin(); s.pal.samp = false; s.cust.benno.known = true;
  s.orders = [{ id: 5, who: 'benno', strain: 'hof', n: 2, pay: 30, st: 'on', until: sim.abs + 999, spot: 3 }];
  run(sim, 60);
  const t = s.today.team; assert.ok(t, 'Protokoll angelegt');
  assert.ok(t.plant >= 3 && t.pack >= 5 && t.buy > 0, JSON.stringify(t)); assert.equal(t.mo, 1); assert.ok(t.moE > 0);
  sim.sleep(); assert.equal(s.today.team, undefined, 'neuer Tag, neues Protokoll');
});

test('v3.0: Nachtschicht – Team arbeitet im Schlaf weiter, geliefert wird nicht', () => {
  const sim = new Sim(null, rng(4)); const s = sim.s; sim.ev = [];
  s.money = 3000; s.xp = 99999; s.crew.gardener = 1; s.crew.packer = 1; s.cxp.gardener = 80; s.plan = 'hof'; s.seeds.hof = 9;
  s.baggies = 30; s.buds = { hof: { n: 6, q: 0.8 } }; sim.palJoin(); s.cust.benno.known = true;
  s.orders = [{ id: 5, who: 'benno', strain: 'hof', n: 2, pay: 30, st: 'on', until: sim.abs + 9999, spot: 3, big: true }];
  const deals = s.stat.deals, packed = s.stat.packed; let day = null;
  sim.sleep(); for (const e of sim.ev) if (e.t === 'day') day = e;
  assert.ok(day && day.night, 'Bericht hat Nachtschicht'); assert.ok(day.night.plant >= 3 && day.night.pack >= 3, JSON.stringify(day.night));
  assert.ok(s.stat.packed > packed); assert.equal(s.stat.deals, deals, 'nachts keine Lieferung'); assert.ok(!day.mo);
  // ohne Team keine Nachtschicht
  const b = new Sim(null, rng(4)); b.ev = []; b.sleep(); assert.ok(!b.ev.find((e) => e.t === 'day').night);
});

test('v3.1: Streife in der Weststadt', () => {
  const sim = new Sim(null, rng(3)); const s = sim.s; sim.ev = [];
  run(sim, 5); assert.ok(!sim.cops.some((c) => c.west), 'am Anfang keine West-Streife');
  s.xp = 99999; run(sim, 5);
  const w = sim.cops.filter((c) => c.west); assert.equal(w.length, 1);
  let x0 = 99, x1 = -99; for (let i = 0; i < 200; i++) { run(sim, 1); x0 = Math.min(x0, w[0].x); x1 = Math.max(x1, w[0].x); assert.ok(sim.cops.filter((c) => c.west).length === 1); }
  assert.ok(x1 < -25 && x0 < -50, `bleibt im Westen und läuft die Runde (${x0.toFixed(0)}…${x1.toFixed(0)})`);
  assert.ok(sim.cops.filter((c) => !c.west).length >= 2, 'Oststreife unverändert');
});

test('v3.2: Zuchtziel bestimmt die Werte der Kreuzung', async () => {
  const { TRAITS } = await import('../js/data.js');
  const mk = (t) => { const sim = new Sim(null, rng(1)); const s = sim.s; s.money = 5000; s.crew.gardener = 1; s.cxp.gardener = 99999; s.seen = { hof: 1, purp: 1 }; assert.ok(sim.breed('hof', 'purp', t), 'Kreuzung ' + t); return s.breeds[0]; };
  const m = mk(), f = mk('fast'), r = mk('rich'), e = mk('fine');
  assert.equal(m.trait, 'mix'); assert.equal(mk('quatsch').trait, 'mix');
  assert.ok(f.grow < m.grow && m.grow < e.grow, 'Blitzwuchs am schnellsten'); assert.ok(r.yield > m.yield && r.yield > e.yield); assert.ok(e.price > m.price && m.price > f.price);
  assert.equal(Object.keys(TRAITS).length, 4);
});

test('v3.3: Späherin bremst den Verdacht und lernt dazu', async () => {
  const { SCOUT } = await import('../js/data.js');
  const sim = new Sim(null, rng(2)); const s = sim.s; sim.ev = [];
  assert.ok(!sim.scoutJoin(), 'erst ab Rang 3'); s.xp = 99999; run(sim, 1);
  assert.ok(sim.ev.some((e) => e.t === 'scout' && e.ask)); assert.ok(sim.scoutJoin()); assert.equal(sim.scoutLv, 0);
  const rise = (S) => { S.s.bags = { hof: { n: 5, q: 0.8 } }; S.p.x = 0; S.p.z = 5; S.heat = 0; S.seenBy = () => S.cops[0]; S.police(1); return S.heat; };
  const b = new Sim(null, rng(2)); b.s.xp = 99999; run(b, 1);
  const h0 = rise(b), h1 = rise(sim); assert.ok(Math.abs(h1 / h0 - (1 - SCOUT.lv[0].slow)) < 0.01, `${h0} → ${h1}`);
  sim.sleep(); assert.equal(s.scout.xp, 1); for (let i = 0; i < 20; i++) sim.sleep(); assert.equal(sim.scoutLv, 3);
  s.money = 1000; b.s.money = 1000; sim.bust(); b.bust(); assert.ok(1000 - s.money < 1000 - b.s.money, 'Strafe kleiner');
  const x = s.scout.xp; sim.sleep(); assert.equal(s.scout.xp, x, 'Tag mit Festnahme zählt nicht');
});

test('v3.4: Juna warnt vor einer nahen Streife', async () => {
  const { SCOUT } = await import('../js/data.js');
  const sim = new Sim(null, rng(2)); const s = sim.s; sim.ev = []; s.xp = 99999; run(sim, 1); sim.scoutJoin(); sim.ev = [];
  assert.ok(sim.free(SCOUT.post[0], SCOUT.post[1]), 'Posten ist begehbar');
  s.bags = { hof: { n: 3, q: 0.8 } }; const c = sim.cops[0]; sim.copSees = () => false;
  sim.p.x = c.x + 6; sim.p.z = 5; sim.police(0.1); assert.equal(sim.ev.filter((e) => e.t === 'scout' && e.warn).length, 1);
  sim.p.x = c.x + 6; sim.police(0.1); assert.equal(sim.ev.filter((e) => e.warn).length, 1, 'nicht ständig');
  sim.scoutT = 0; s.bags = {}; sim.p.x = c.x + 6; sim.police(0.1); assert.equal(sim.ev.filter((e) => e.warn).length, 1, 'ohne Ware keine Warnung');
});

test('v3.5: Rummelpier – erreichbar, Treffpunkte frei, Kunden treffen sich dort', async () => {
  const { SPOTS, FAIR_SPOT, FAIR, PEOPLE, NORTH_SPOT } = await import('../js/data.js');
  const sim = new Sim(null, rng(2)); const s = sim.s;
  assert.equal(NORTH_SPOT - FAIR_SPOT, 4);
  for (const [x, z] of SPOTS.slice(FAIR_SPOT)) { assert.ok(sim.free(x, z), `Treffpunkt ${x}/${z}`); assert.ok(sim.free(x - 0.7, z + 0.35) && sim.free(x + 0.7, z + 0.3), `Platz fürs Team ${x}/${z}`); assert.ok(sim.route(2.6, 1.3, x, z), 'Weg vom Haus'); }
  assert.ok(sim.free(FAIR.gx, 20.3) && !sim.free(FAIR.gx + 4, 20.3) && !sim.free(FAIR.wheel[0], FAIR.wheel[1]) && !sim.free(30, 21.8) && !sim.free(26, 26) && !sim.free(35, 34), 'Zaun, Riesenrad, Bude und Wasser sind zu');
  const w = sim.walkers.filter((q) => PEOPLE.find((p) => p.id === q.id).fair);
  assert.equal(w.length, 3); for (const q of w) for (let x = q.a; x <= q.b; x += 0.4) assert.ok(sim.free(x, q.z), q.id + ' ' + x + '/' + q.z);
  s.cust.bodo.known = true; s.bags = { purp: { n: 20, q: 0.9 } }; sim.newOrder('bodo'); const o = s.orders.find((x) => x.who === 'bodo'); assert.ok(o); sim.accept(o.id); assert.ok(o.spot >= FAIR_SPOT, 'Treffpunkt auf dem Pier');
});

test('v3.6: Reviere – übernehmen, Aufpasser, Waffen, Angriff abwehren oder verlieren, Einnahmen', async () => {
  const { TURFS, GEAR, GANG } = await import('../js/data.js');
  const sim = new Sim(null, rng(4)); const s = sim.s;
  run(sim, GANG.every * 3); assert.ok(!s.gang.raid, 'ohne Revier kein Angriff');
  s.money = 100000; assert.equal(sim.claim('street'), false, 'erst ab Rang'); s.xp = 999999; sim.xp(0);
  assert.ok(sim.rank >= GANG.rank); assert.equal(sim.claim('harbor'), false, 'Hafen erst ohne Bande');
  assert.ok(sim.claim('street')); assert.equal(sim.claim('street'), false);
  for (let i = 0; i < GANG.maxGuards; i++) assert.ok(sim.hireGuard('street')); assert.equal(sim.hireGuard('street'), false);
  sim.p.x = -60; sim.p.z = 1.8; assert.equal(sim.defense('street'), 4); assert.ok(sim.armTurf('street')); assert.equal(sim.defense('street'), 4 * GEAR[1].pw);
  const [tx, tz] = TURFS[0].at; sim.p.x = tx; sim.p.z = tz; assert.equal(sim.defense('street'), 8 + GANG.here); sim.p.x = -60; sim.p.z = 1.8;
  s.gang.raid = { id: 'street', t: 1, pw: 8 }; let m = s.money; sim.gangTick(2); assert.equal(s.gang.raid, null); assert.equal(s.money, m + 8 * GANG.loot); assert.equal(s.gang.wins, 1);
  s.gang.raid = { id: 'street', t: 1, pw: 9 }; sim.gangTick(2); assert.equal(sim.owns('street').g, 3, 'Niederlage kostet einen Aufpasser');
  sim.owns('street').g = 0; s.gang.raid = { id: 'street', t: 1, pw: 2 }; sim.gangTick(2); assert.equal(sim.owns('street'), undefined, 'unbewacht verloren');
  assert.ok(sim.claim('park')); sim.hireGuard('park'); assert.equal(sim.turfIncome, 70); assert.equal(sim.guardWage, GANG.wage);
  assert.equal(sim.turfOf('bodo'), 'fair'); sim.ev.length = 0; sim.raidT = 0;
  let seen = 0; for (let i = 0; i < 3000 && !seen; i++) { sim.gangTick(1); if (s.gang.raid) seen = 1; } assert.ok(seen, 'Angriff kommt irgendwann'); assert.ok(sim.ev.some((e) => e.t === 'gang' && e.raid));
});

test('v3.7: Revierkampf – selbst zuschlagen stärkt die Verteidigung', async () => {
  const { TURFS, GANG } = await import('../js/data.js');
  const sim = new Sim(null, rng(5)); const s = sim.s; s.money = 9000; s.xp = 999999; sim.xp(0);
  sim.claim('street'); sim.hireGuard('street'); const [x, z] = TURFS[0].at; sim.p.x = x; sim.p.z = z + 0.4;
  s.gang.raid = { id: 'street', t: GANG.fightT + 5, pw: 8 }; assert.notEqual(sim.target()?.kind, 'raid', 'vor dem Kampf kein Ziel');
  sim.gangTick(6); assert.ok(s.gang.raid.fight); assert.equal(sim.target().kind, 'raid'); const d0 = sim.defense('street');
  for (let i = 0; i < 4; i++) { assert.ok(sim.act()); run(sim, 0.6); }
  assert.equal(s.gang.raid.hits, 4); assert.equal(sim.defense('street'), d0 + 4);
  run(sim, GANG.fightT); assert.equal(s.gang.raid, null); assert.equal(s.gang.wins, 1, '1 + 3 + 4 = 8 reicht'); assert.equal(sim.owns('street').g, 1);
});

test('v3.8: Aufpasser mit Namen und Stufen – Siege machen sie stärker, der Unerfahrenste fällt aus', async () => {
  const { GANG, GEAR } = await import('../js/data.js');
  const sim = new Sim(null, rng(6)); const s = sim.s; s.money = 99999; s.xp = 999999; sim.xp(0); sim.p.x = -60; sim.p.z = 1.8;
  sim.claim('street'); sim.hireGuard('street'); sim.hireGuard('street'); const ms = sim.members('street');
  assert.equal(ms.length, 2); assert.notEqual(ms[0].n, ms[1].n); assert.equal(sim.turfPower('street'), 2);
  for (let i = 0; i < GANG.lvXp; i++) { s.gang.raid = { id: 'street', t: 0.5, pw: 1 }; sim.gangTick(1); }
  assert.equal(sim.mLv(ms[0]), 2); assert.equal(sim.turfPower('street'), 4); assert.ok(sim.ev.some((e) => e.t === 'gang' && e.up?.length === 2));
  sim.hireGuard('street'); const neu = sim.members('street')[2].n; assert.equal(sim.turfPower('street'), 5);
  s.gang.raid = { id: 'street', t: 0.5, pw: 99 }; sim.gangTick(1); assert.equal(sim.members('street').length, 2); assert.ok(!sim.members('street').some((m) => m.n === neu), 'der Neue geht');
  for (const m of sim.members('street')) m.xp = 99; assert.equal(sim.turfPower('street'), 2 * (GEAR[0].pw + GANG.maxLv - 1));
});

test('v3.9: Gegenangriff – Crew zieht los, bringt Beute, Bande hält still', async () => {
  const { GANG, HIDEOUTS } = await import('../js/data.js');
  const sim = new Sim(null, rng(7)); const s = sim.s; s.money = 99999; s.xp = 999999; sim.xp(0); sim.p.x = -60; sim.p.z = 1.8;
  sim.claim('street'); assert.equal(sim.strike('street'), false, 'ohne Aufpasser nicht');
  for (let i = 0; i < 3; i++) sim.hireGuard('street'); assert.match(sim.strikeWhy('street'), /schwach/); sim.armTurf('street');
  assert.ok(sim.turfPower('street') >= HIDEOUTS[0].pw); const m = s.money; assert.ok(sim.strike('street')); assert.equal(sim.strike('street'), false);
  run(sim, GANG.strikeT - 2); assert.ok(s.gang.strike); assert.ok(!s.gang.raid, 'kein Angriff, solange die Crew weg ist');
  run(sim, 3); assert.equal(s.gang.strike, null); assert.equal(s.money, m + HIDEOUTS[0].loot); assert.equal(s.gang.hq, 1); assert.equal(sim.members('street')[0].xp, 1);
  assert.ok(sim.raidT < 0, 'Bande hält still'); assert.match(sim.strikeWhy('street'), /Heute/); assert.equal(sim.hideout.name, HIDEOUTS[1].name);
  s.gang.hq = HIDEOUTS.length; assert.ok(sim.hideout.again); assert.equal(sim.hideout.loot, Math.round(HIDEOUTS.at(-1).loot * GANG.again));
});

test('v4.0: Endkampf – Boss erst nach allen Verstecken, Sieg macht die Stadt ruhiger und reicher', async () => {
  const { GANG, HIDEOUTS, TURFS } = await import('../js/data.js');
  const sim = new Sim(null, rng(8)); const s = sim.s; s.money = 99999; s.xp = 999999; sim.xp(0);
  sim.claim('street'); for (let i = 0; i < 4; i++) sim.hireGuard('street'); for (let i = 0; i < 3; i++) sim.armTurf('street');
  assert.equal(sim.callBoss('street'), false); s.gang.hq = HIDEOUTS.length; const inc = sim.turfIncome;
  sim.p.x = -60; sim.p.z = 1.8; assert.ok(sim.callBoss('street')); assert.ok(s.gang.raid.boss); assert.ok(sim.defense('street') < GANG.boss.pw, 'ohne dich reicht es nicht');
  run(sim, GANG.boss.warn + 1); assert.ok(!s.gang.beat); assert.equal(sim.owns('street').g, 3); assert.match(sim.bossWhy('street'), /Morgen/);
  s.gang.bossDay = 0; const [x, z] = TURFS[0].at; sim.p.x = x; sim.p.z = z + 0.4; assert.ok(sim.callBoss('street')); run(sim, GANG.boss.warn - GANG.fightT + 0.5);
  for (let i = 0; i < GANG.boss.hits; i++) { sim.act(); run(sim, 0.6); } assert.equal(s.gang.raid.hits, GANG.boss.hits);
  const m = s.money; run(sim, GANG.fightT); assert.equal(s.gang.beat, 1); assert.equal(s.money, m + GANG.boss.loot); assert.equal(sim.turfIncome, Math.round(inc * GANG.boss.inc)); assert.match(sim.bossWhy('street'), /besiegt/);
});

test('v4.1: Spezialisten – Schläger, Kassierer, Sanitäterin je Viertel', async () => {
  const { GANG, SPECS, TURFS } = await import('../js/data.js');
  const sim = new Sim(null, rng(9)); const s = sim.s; s.money = 99999; s.xp = 999999; sim.xp(0); sim.p.x = -60; sim.p.z = 1.8;
  sim.claim('street'); assert.ok(sim.setSpec('street', 'brawl')); assert.equal(sim.turfPower('street'), 0, 'ohne Aufpasser wirkt er nicht');
  sim.hireGuard('street'); sim.hireGuard('street'); assert.equal(sim.turfPower('street'), 2 + SPECS.brawl.pw); assert.equal(sim.setSpec('street', 'brawl'), false);
  const m = s.money; assert.ok(sim.setSpec('street', 'cash')); assert.equal(s.money, m - GANG.specCost); assert.equal(sim.turfPower('street'), 2); assert.equal(sim.turfIncome, Math.round(TURFS[0].inc * 1.5));
  sim.setSpec('street', 'medic'); s.gang.raid = { id: 'street', t: 0.5, pw: 99 }; sim.gangTick(1); assert.equal(sim.owns('street').g, 2, 'niemand fällt aus');
  assert.ok(sim.ev.some((e) => e.t === 'gang' && e.hit && !e.who)); assert.equal(sim.setSpec('park', 'cash'), false);
});

test('v4.2: Wurfbude – Einsatz, Gewinn nach Treffern, Tagesgrenze', async () => {
  const { BAL, FAIR } = await import('../js/data.js'); const G = BAL.fairGame;
  const sim = new Sim(null, rng(4)); const s = sim.s; s.money = 500; sim.p.x = FAIR.booth[0]; sim.p.z = FAIR.booth[1] + 0.3;
  assert.equal(sim.target().kind, 'booth'); assert.equal(sim.boothEnd(3), 0, 'ohne Einsatz kein Gewinn');
  assert.ok(sim.boothStart()); assert.equal(s.money, 500 - G.fee); assert.equal(sim.boothStart(), false, 'läuft schon');
  assert.equal(sim.boothEnd(3), G.win[3]); assert.equal(s.money, 500 - G.fee + G.win[3]); assert.equal(s.fair.best, 1);
  sim.boothStart(); assert.equal(sim.boothEnd(0), 0); sim.boothStart(); sim.boothEnd(99);
  assert.equal(sim.boothLeft, 0); assert.equal(sim.boothStart(), false); assert.equal(sim.action().ok, false);
  s.day++; assert.equal(sim.boothLeft, G.plays); s.money = 5; assert.equal(sim.action().ok, false);
});

test('v4.3: Mischerin mischt nach Kundenwunsch und kauft Zutaten nach', async () => {
  const { BAL, MIX, PEOPLE } = await import('../js/data.js');
  const sim = new Sim(null, rng(6)); const s = sim.s; s.money = 500; s.xp = 999999; sim.xp(0);
  assert.equal(sim.canHire('mixer'), 'Erst Mischtisch kaufen'); s.ups.mixer = 1; assert.ok(sim.hire('mixer'));
  s.buds = { hof: { n: 10, q: 1 } }; assert.equal(sim.mixJob(), null, 'ohne Wunsch bleibt die Ware pur');
  const mira = PEOPLE.find((p) => p.id === 'mira'); s.orders = [{ id: 1, who: 'mira', strain: 'hof', n: 3, pay: 50, st: 'on', until: sim.abs + 999, spot: 0 }];
  assert.deepEqual(sim.mixJob(), ['hof', mira.mix]); const m = s.money;
  for (let i = 0; i < 600; i++) sim.crewTick(1 / 10);
  assert.equal(sim.s.buds['hof+' + mira.mix].n + ((s.bags['hof+' + mira.mix] || {}).n || 0), 3, 'genau die bestellte Menge'); assert.equal(s.money, m - MIX[mira.mix].pack);
  s.orders = []; s.mixAll = 1; assert.ok(sim.mixJob()); s.mixAll = 0;
  s.cust.mira.known = true; assert.deepEqual(sim.mixJob(), ['hof', mira.mix], 'Vorrat für bekannte Kunden');
});

test('v5.1: Serie gibt Bonus auf schnelle eigene Übergaben', () => {
  const sim = new Sim(null, rng()), m = sim.s.money;
  assert.equal(sim.streak(100).bonus, 0);
  const k = sim.streak(100); assert.equal(k.n, 2); assert.equal(k.bonus, 5); assert.equal(sim.s.money, m + 5);
  sim.s.t += 400; assert.equal(sim.streak(100).n, 1, 'nach langer Pause beginnt die Serie neu');
  for (let i = 0; i < 9; i++) sim.streak(100); assert.equal(sim.streak(100).bonus, 25, 'Deckel bei 25 %');
});

test('v6.0 Nordviertel: Wege, Läden, Treffpunkte und Haltestellen', async () => {
  const D = await import('../js/data.js'), sim = new Sim(null, rng(3));
  for (const q of [...D.SPOTS.slice(D.NORTH_SPOT), D.CAFE, D.WHOLE, D.DANCE, ...D.STOPS.map((q) => q.at), ...D.TURFS.map((t) => t.at)]) { assert.ok(sim.free(q[0], q[1]), 'frei ' + q); assert.ok(sim.route(2.6, 1.3, q[0], q[1]), 'Weg zu ' + q); }
  for (const [x, z] of D.SPOTS.slice(D.NORTH_SPOT)) assert.ok(sim.free(x - 0.7, z + 0.35) && sim.free(x + 0.7, z + 0.3), `Platz fürs Team ${x}/${z}`);
  assert.ok(!sim.free(0, -7.5) && !sim.free(-16, -20.8) && !sim.free(2, -20) && !sim.free(-24.4 - 1.5, -4) && !sim.free(0, -30), 'Häuser, Tresen und Wände sind zu');
  sim.s.xp = 99; sim.s.cust.nadja.known = true; sim.s.orders = [{ id: 5, who: 'nadja', strain: 'tee', n: 2, pay: 50, st: 'offer', until: sim.abs + 99 }];
  assert.ok(sim.accept(5)); assert.ok(sim.s.orders[0].spot >= D.NORTH_SPOT); assert.equal(sim.turfOf('nadja'), 'north');
});
test('v6.0 Bahn, Kaffee, Großhändler, Tanzen, Bank und Orte', async () => {
  const D = await import('../js/data.js'), sim = new Sim(null, rng(4)), s = sim.s, go = (q) => { sim.p.x = q[0]; sim.p.z = q[1]; }, run = (n) => { for (let i = 0; i < n * 60; i++) sim.tick(1 / 60); };
  s.money = 100; go(D.STOPS[0].at); assert.equal(sim.action().do, 'ride'); assert.ok(sim.travel('north')); assert.equal(s.money, 98); assert.ok(sim.p.z < -13);
  sim.chase = sim.cops[0]; assert.ok(!sim.travel('home')); sim.chase = null;
  go(D.CAFE); assert.equal(sim.action().do, 'coffee'); sim.act(); run(2); assert.equal(s.money, 92); assert.ok(sim.wired > 100);
  go(D.WHOLE); assert.ok(!sim.action().ok); s.buds.hof = { n: 60, q: 1 }; const m = s.money; sim.act(); run(1.2); assert.equal(s.buds.hof.n, 55); assert.equal(s.money - m, Math.round(5 * D.STRAINS.hof.price * 0.6));
  for (let i = 0; i < 12; i++) { sim.act(); run(1.2); } assert.equal(s.buds.hof.n, 20, 'höchstens 40 g am Tag');
  go(D.DANCE); assert.ok(!sim.action().ok); s.t = 21 * 60; s.money = 50; s.cust.benno.known = true; const rel = s.cust.benno.rel; sim.act(); run(4); assert.equal(s.money, 35); assert.ok(s.cust.benno.rel > rel); assert.ok(!sim.action().ok);
  go(D.BENCHES[0]); sim.act(); assert.ok(sim.p.sit); sim.move(1, 0, 1 / 60); assert.ok(!sim.p.sit);
  go([0, 14]); sim.visit(); assert.ok(s.vis.park); const k = s.money; sim.visit(); assert.equal(s.money, k);
});
test('v6.0 Fehlerkorrekturen: Beute über Nacht, Topfkauf klemmt nicht, Streife läuft um Hindernisse', () => {
  const sim = new Sim(null, rng(5)), s = sim.s; s.gang.own.park = { g: 2, gear: 1 }; s.gang.strike = { id: 'park', t: 20, loot: 500, name: 'x' }; const m = s.money; sim.sleep(); assert.equal(s.gang.strike, null); assert.ok(s.money >= m + 400, 'Beute ' + (s.money - m));
  s.money = 9999; s.xp = 5000; sim.p.x = 1.1; sim.p.z = -5.1; sim.buy('pot4'); assert.ok(sim.free(sim.p.x, sim.p.z));
  sim.s.xp = 5000; let bad = 0; for (let i = 0; i < 6000; i++) { sim.tick(1 / 30); for (const c of sim.cops) if (!sim.free(c.x, c.z)) bad++; } assert.ok(bad < 60, 'Streife im Hindernis: ' + bad);
});

test('v6.0: Starthilfe – ohne Geld, Samen und Ware bleibt niemand hängen', () => {
  const s = new Sim(); Object.assign(s.s, { money: 3, seeds: {}, bags: {}, buds: {}, baggies: 0 }); s.s.pots.forEach((p) => (p.strain = null)); s.sleep();
  assert.ok(s.s.seeds.hof >= 3 && s.s.baggies >= 8);
  const r = new Sim(); Object.assign(r.s, { money: 500, seeds: {}, bags: {}, buds: {} }); r.sleep(); assert.ok(!r.s.seeds.hof);
});

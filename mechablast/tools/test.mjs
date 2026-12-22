// Unit- und Integrationstests der Simulation: node --test mechablast/tools/test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { PERKS, PERK_IDS, perkMax, perkCost, perkFx, backPay } from '../js/data/workshop.js';
import { World } from '../js/sim/world.js';
import { ROBOTS, ROBOT_IDS, ABILITIES, buildStats, canTier } from '../js/data/robots.js';
import { ENEMIES } from '../js/data/enemies.js';
import { WAVES, waveDef } from '../js/data/waves.js';
import { MAPS, MAP_IDS, buildPath } from '../js/data/maps.js';
import { BAL } from '../js/config.js';
import { play, spots } from './bot.mjs';

const run = (w, sec) => { for (let i = 0; i < sec * 60 && !w.over; i++) w.step(); };
const rich = (o) => { const w = new World(o); w.coins = 1e7; return w; };

test('Daten: jeder Roboter hat 3 Pfade × 5 Stufen mit Namen, Text, Preis und Wirkung', () => {
  assert.ok(ROBOT_IDS.length >= 3);
  for (const id of ROBOT_IDS) {
    const R = ROBOTS[id]; assert.equal(R.paths.length, 3, id);
    for (const p of R.paths) {
      assert.equal(p.ups.length, 5, id + ' ' + p.name);
      let last = 0;
      for (const u of p.ups) { assert.ok(u.n && u.d && u.c > last, `${id}/${u.n}: Preis steigt`); last = u.c; }
    }
    for (let p = 0; p < 3; p++) for (let n = 1; n <= 5; n++) {
      const t = [0, 0, 0]; t[p] = n - 1; const a = JSON.stringify(buildStats(id, t)); t[p] = n; const b = JSON.stringify(buildStats(id, t));
      assert.notEqual(a, b, `${id} Pfad ${p} Stufe ${n} verändert die Werte`);
    }
    for (const a of buildStats(id, [5, 0, 0]).abilities.concat(buildStats(id, [0, 5, 0]).abilities, buildStats(id, [0, 0, 5]).abilities)) assert.ok(ABILITIES[a], 'Fähigkeit ' + a);
  }
});

test('Daten: Wellen nennen nur bekannte Gegner, Bosse in 20 und 40, Endlos erzeugt Wellen', () => {
  assert.equal(WAVES.length, 40);
  for (const w of WAVES) for (const g of w) assert.ok(ENEMIES[g.type], g.type);
  assert.ok(WAVES[19].some(g => g.type === 'breaker')); assert.ok(WAVES[39].some(g => g.type === 'leviathan'));
  for (let w = 41; w < 80; w++) { const d = waveDef(w); assert.ok(d.length && d.every(g => ENEMIES[g.type] && g.n > 0 && g.gap > 0)); }
  assert.ok(waveDef(50).some(g => ENEMIES[g.type].boss));
});

test('Karten: Weg beginnt und endet außerhalb, Sperrflächen liegen nicht auf dem Weg, genug Bauplätze', () => {
  for (const id of MAP_IDS) {
    const M = MAPS[id], p = buildPath(M.path);
    assert.ok(Math.abs(p.xs[0]) > 20 || Math.abs(p.ys[0]) > 12, id + ' Start'); assert.ok(Math.abs(p.xs[p.n - 1]) > 20 || Math.abs(p.ys[p.n - 1]) > 12, id + ' Ziel');
    assert.ok(p.len > 45, id + ' Länge ' + p.len);
    for (let i = 0; i < p.n; i++) {
      for (const b of M.blocks) assert.ok(!(p.xs[i] > b.x - 1 && p.xs[i] < b.x + b.w + 1 && p.ys[i] > b.y - 1 && p.ys[i] < b.y + b.h + 1), `${id}: Sperrfläche am Weg`);
      for (const r of M.rocks) assert.ok(Math.hypot(p.xs[i] - r.x, p.ys[i] - r.y) > r.r + 1, `${id}: Fels am Weg`);
    }
    assert.ok(spots(new World({ map: id })).length > 120, id + ' Bauplätze');
  }
});

test('Schussfolge: tatsächliche Schüsse je Sekunde entsprechen der Anzeige', () => {
  for (const [type, tiers, wp] of [['flitz', [0, 0, 0], 'blaster'], ['flitz', [5, 0, 0], 'blaster'], ['bollwerk', [0, 4, 0], 'cannon'], ['bollwerk', [4, 0, 0], 'rocket'], ['funke', [0, 5, 0], 'arc']]) {
    const w = new World({ map: 'neon' }); let q; for (let x = -15; x < 15 && !q; x += 0.5) for (let y = -8; y < 8 && !q; y += 0.5) if (w.canPlace(type, x, y) && w.path.dist(x, y) < 3) q = [x, y];
    const t = w.place(type, ...q, { free: true, tiers }); let bd = 0, bq = 1e9; const o = {}; for (let d = 0; d < w.path.len; d += 0.3) { w.path.posAt(d, o); const k = Math.hypot(o.x - t.x, o.y - t.y); if (k < bq) { bq = k; bd = d; } }
    const e = w.spawn('colossus', bd); e.speed = 0; e.hp = e.max = 1e9; for (let i = 0; i < 120; i++) w.step();
    let n = 0; for (let i = 0; i < 40 * 60; i++) { w.ev = []; w.step(); for (const v of w.ev) if (v.t === 'fire' && v.w === wp) n++; }
    const D = t.stats.weapons[wp], soll = (D.salvo || 1) * (1 + t.buff.rate) / D.cd; assert.ok(Math.abs(n / 40 / soll - 1) < 0.08, `${type} ${tiers}: ${n / 40} statt ${soll}`);
  }
});

test('LUCHS: Treffer sofort, Querschläger, Markierung, Volltreffer, Fähigkeiten', () => {
  const mk = tiers => { const w = rich(), sp = spots(w)[0], t = w.place('luchs', sp.x, sp.y, { free: true, tiers }); t.down = 0; w.waveActive = true; return [w, t]; };
  const foes = (w, n, hp = 1e6) => { let d = 0, bd = 1e9; const t = w.towers[0]; for (let i = 0; i < w.path.n; i++) { const q = Math.hypot(w.path.xs[i] - t.x, w.path.ys[i] - t.y); if (q < bd) { bd = q; d = i / w.path.n * w.path.len; } } const o = []; for (let i = 0; i < n; i++) { const e = w.spawn('runner', d + i * 0.8); e.hp = e.max = hp; e.speed = 0; o.push(e); } return o; };
  { const [w, t] = mk([0, 0, 0]), [e] = foes(w, 1); w.fire(t, 'rifle', t.stats.weapons.rifle, e); assert.equal(e.max - e.hp, 10); assert.equal(w.shots.length, 0); }
  { const [w, t] = mk([0, 2, 0]), o = foes(w, 5); w.fire(t, 'rifle', t.stats.weapons.rifle, o[2]); assert.equal(o.filter(e => e.hp < e.max).length, 3); }
  { const [w, t] = mk([0, 0, 2]), [e] = foes(w, 1); w.fire(t, 'rifle', t.stats.weapons.rifle, e); const h = e.hp; assert.ok(e.markT > 0); w.damage(e, 100, 99, 0, null); assert.ok(Math.abs(h - e.hp - 115) < 1e-6); for (let i = 0; i < 60; i++) { t.stun = 9; w.step(); } assert.ok(e.markT < 3.2); }
  { const [w, t] = mk([4, 0, 0]), [e] = foes(w, 1), d = []; for (let i = 0; i < 4; i++) { const h = e.hp; w.fire(t, 'rifle', t.stats.weapons.rifle, e); d.push(h - e.hp); } assert.equal(d[3], d[0] * 4); }
  { const [w, t] = mk([5, 0, 0]), [e] = foes(w, 1); assert.ok(w.ability(t.id, 'orbital')); for (let i = 0; i < 70; i++) w.step(); assert.ok(e.max - e.hp >= 4000); }
  { const [w, t] = mk([0, 0, 4]), o = foes(w, 4); assert.ok(w.ability(t.id, 'hunt')); for (let i = 0; i < 40; i++) w.step(); assert.ok(o.every(e => e.markT > 5 && e.mark === 0.25)); }
});

test('Werkstatt: jede Verbesserung wirkt, ist bezahlbar und übersteht Speichern', () => {
  const all = Object.fromEntries(PERK_IDS.map(k => [k, perkMax(k)])), a = new World({}), b = new World({ perks: all });
  for (const k of PERK_IDS) { assert.ok(PERKS[k].name && PERKS[k].d(1)); for (let n = 0; n < perkMax(k); n++) assert.ok(perkCost(k, n) > 0); assert.notDeepEqual(perkFx({ [k]: 1 }), perkFx({}), k); }
  assert.equal(b.coins, a.coins + 180); assert.equal(b.lives, 130);
  let q; for (let x = -15; x < 15 && !q; x++) for (let y = -8; y < 8 && !q; y++) if (a.canPlace('flitz', x, y)) q = [x, y];
  const t = a.place('flitz', ...q), u = b.place('flitz', ...q); assert.ok(b.range(u) > a.range(t) && b.dmgMul(u) > a.dmgMul(t) && b.sellValue(u) > a.sellValue(t));
  b.lives = 1; const e = b.spawn('runner', b.path.len - 0.01); b.step(); b.step(); assert.equal(b.lives, 25); assert.ok(!b.over && b.rescued);
  const c = World.fromJSON(JSON.parse(JSON.stringify(b))); assert.equal(c.maxLives, 130); assert.ok(c.rescued); assert.equal(c.px.dmg, b.px.dmg);
  c.lives = 1; c.spawn('runner', c.path.len - 0.01); c.step(); c.step(); assert.ok(c.over); void e;
  assert.equal(backPay({ neon: { best: { normal: 20 }, medal: { easy: 1 } } }), 20 * 2 + 10 + 30);
});

test('Mehrpfad-Regel: ein Pfad bis 5, einer bis 2, der dritte gesperrt', () => {
  assert.ok(canTier([0, 0, 0], 0)); assert.ok(canTier([2, 2, 0], 0)); assert.ok(!canTier([2, 2, 0], 2));
  assert.ok(!canTier([3, 2, 0], 1)); assert.ok(canTier([3, 1, 0], 1)); assert.ok(!canTier([5, 0, 0], 0)); assert.ok(canTier([4, 2, 0], 0)); assert.ok(!canTier([2, 3, 0], 0));
  const w = rich(); const t = w.place('flitz', 0, 0);
  for (let i = 0; i < 5; i++) assert.ok(w.upgrade(t.id, 0));
  assert.ok(!w.upgrade(t.id, 0)); assert.ok(w.upgrade(t.id, 1)); assert.ok(w.upgrade(t.id, 1)); assert.ok(!w.upgrade(t.id, 1)); assert.ok(!w.upgrade(t.id, 2));
  assert.deepEqual(t.tiers, [5, 2, 0]);
});

test('Platzieren: Geld wird abgezogen, Weg/Sperrfläche/Überlappung/Rand sind ungültig', () => {
  const w = new World(); const c0 = w.coins;
  assert.equal(w.whyNot('flitz', -12, 0), 'weg'); assert.equal(w.whyNot('flitz', 15, -7), 'sperre'); assert.equal(w.whyNot('flitz', 19.8, 0), 'rand');
  assert.equal(w.place('flitz', -12, 0), null); assert.equal(w.coins, c0);
  const t = w.place('flitz', 2, 0); assert.ok(t); assert.equal(w.coins, c0 - w.cost('flitz'));
  assert.equal(w.whyNot('flitz', 2.5, 0.5), 'besetzt'); assert.equal(w.place('bollwerk', 2.5, 0.5), null);
  w.coins = 10; assert.equal(w.place('bollwerk', 5, 0), null, 'zu teuer');
  assert.ok(w.ev.some(e => e.t === 'place'));
});

test('Verkaufen gibt 75 % zurück, Versetzen prüft den Platz und pausiert den Roboter', () => {
  const w = rich(); const t = w.place('flitz', 2, 0); w.upgrade(t.id, 0);
  assert.ok(!w.move(t.id, -12, 0)); assert.ok(w.move(t.id, 4, 1)); run(w, 3);
  assert.ok(Math.abs(t.x - 4) < 1e-6 && !t.move);
  const c = w.coins, v = w.sellValue(t); assert.equal(v, Math.floor(t.spent * 0.75));
  assert.ok(w.sell(t.id)); assert.equal(w.coins, c + v); assert.equal(w.towers.length, 0);
});

test('Kampf: Roboter treffen, Gegner sterben, Schrott kommt, Welle endet mit Bonus', () => {
  const w = new World(); w.place('flitz', -9.5, -4.5); w.place('flitz', -9.5, 1.5);
  const c = w.coins; assert.ok(w.startWave()); assert.ok(!w.startWave());
  run(w, 60);
  assert.ok(!w.waveActive, 'Welle 1 vorbei'); assert.equal(w.lives, w.maxLives); assert.equal(w.stats.kills, 8);
  assert.ok(w.coins > c + 8 * 5); assert.ok(w.ev.some(e => e.t === 'fire') && w.ev.some(e => e.t === 'hit') && w.ev.some(e => e.t === 'waveEnd'));
});

test('Ohne Verteidigung: Gegner kommen durch, Kernenergie sinkt, Niederlage', () => {
  const w = new World({ diff: 'hard' }); w.startWave(); run(w, 80);
  assert.equal(w.lives, w.maxLives - 8);
  while (!w.over) { w.startWave(); run(w, 200); }
  assert.ok(w.over && !w.won && w.lives === 0); assert.ok(w.ev.some(e => e.t === 'lose'));
});

test('Panzerung, Tarnung und Flieger verlangen die passenden Werkzeuge', () => {
  let w = rich(); const t = w.place('flitz', -9.5, -4.5); w.wave = 1; w.waveActive = true;
  const a = w.spawn('armor', 12); const d0 = w.damage(a, 2, 0, t.id); assert.ok(d0 < 1, 'Panzerung schluckt');
  assert.equal(w.damage(a, 2, 99, t.id), 2);
  w = rich(); const s = w.place('flitz', -9.5, -4.5); w.wave = 1; w.waveActive = true; const ph = w.spawn('phantom', 14); run(w, 2);
  assert.equal(ph.hp, ph.max, 'Phantom bleibt unsichtbar'); w.upgrade(s.id, 2); run(w, 3); assert.ok(ph.dead || ph.hp < ph.max, 'Sensorkopf sieht es');
  w = rich(); const b = w.place('bollwerk', -9.5, -4.5); w.upgrade(b.id, 2); w.upgrade(b.id, 2); w.wave = 1; w.waveActive = true;
  const g = w.spawn('glider', 12); g.speed = 0; g.hp = g.max = 1e6; run(w, 12);
  assert.ok(!w.fields.length && w.shots.every(x => x.kind !== 'canister'), 'Napalm zielt nicht auf Flieger'); assert.ok(g.hp < g.max, 'Raketen treffen Flieger');
});

test('Unterstützer: Feld verstärkt Nachbarn, bremst Gegner, Wirtschaft zahlt je Welle', () => {
  const w = rich(); const f = w.place('funke', 0, 0), a = w.place('flitz', 2.2, 0), far = w.place('flitz', 16, 9);
  for (let i = 0; i < 3; i++) w.upgrade(f.id, 0); run(w, 0.3);
  assert.ok(a.buff.rate >= 0.2 && a.buff.dmg >= 0.25); assert.equal(far.buff.rate, 0);
  const w2 = rich(); const s = w2.place('funke', -9.5, -4.5); w2.upgrade(s.id, 1); w2.wave = 1; w2.waveActive = true; const e = w2.spawn('colossus', 13); run(w2, 0.3); assert.ok(e.slow >= 0.2);
  const w3 = new World(); const k = w3.place('funke', 0, 0); w3.coins = 1e6; w3.upgrade(k.id, 2); w3.coins = 0; w3.lives = 50; w3.wave = 3; w3.waveActive = true; w3.endWave();
  assert.equal(w3.coins, Math.round(BAL.waveBonus(3)) + 45);
});

test('Alle Fähigkeiten wirken und haben eine Abklingzeit', () => {
  const setup = (type, path, tier = 5) => { const w = rich(); const t = w.place(type, -9.5, -4.5); for (let i = 0; i < tier; i++) w.upgrade(t.id, path); for (const a in t.ab) t.ab[a].cd = 0; t.down = 0; w.wave = 1; w.waveActive = true; return [w, t]; };
  const foe = (w, type = 'colossus', d = 13) => { const e = w.spawn(type, d); e.speed = 0; e.hp = e.max = 1e6; return e; };
  let [w, t] = setup('flitz', 0); let e = foe(w); run(w, 3); const base = 1e6 - e.hp; e.hp = 1e6; assert.ok(w.ability(t.id, 'hyperspeed')); assert.ok(!w.ability(t.id, 'hyperspeed'), 'Abklingzeit'); run(w, 3);
  assert.ok(1e6 - e.hp > base * 2, 'Hyper-Speed erhöht den Schaden deutlich');
  [w, t] = setup('flitz', 1); e = foe(w); assert.ok(w.ability(t.id, 'plasmaburst')); run(w, 0.7); assert.ok(1e6 - e.hp >= 600, 'Plasmastoß');
  [w, t] = setup('flitz', 2); assert.ok(w.ability(t.id, 'phase')); w.stunTower(t, 5); assert.equal(t.stun, 0, 'Phasenmantel macht unstörbar'); assert.ok(w.ability(t.id, 'overdrive')); assert.equal(w.rateMul(t), 2.5);
  [w, t] = setup('bollwerk', 0); e = foe(w, 'colossus', 40); assert.ok(w.ability(t.id, 'barrage')); run(w, 3.5); assert.ok(e.hp < 1e6, 'Raketenhagel trifft auf der ganzen Karte');
  [w, t] = setup('bollwerk', 1); e = foe(w, 'colossus', 40); assert.ok(w.ability(t.id, 'titan')); run(w, 1); assert.ok(1e6 - e.hp >= 3900, 'Titanschuss');
  [w, t] = setup('bollwerk', 2, 4); e = w.spawn('runner', 13); e.hp = e.max = 1e6; const d = e.d; assert.ok(w.ability(t.id, 'shockwave')); run(w, 0.5); assert.ok(e.d < d - 3 && e.stun > 0, 'Schockwelle wirft zurück');
  [w, t] = setup('funke', 0, 4); const n = w.place('flitz', -7.5, -4.5); assert.ok(w.ability(t.id, 'overload')); assert.ok(n.overT > 0 && w.rateMul(n) >= 2);
  [w, t] = setup('funke', 1, 4); e = foe(w, 'centurion'); assert.ok(e.shield > 0); assert.ok(w.ability(t.id, 'emp')); run(w, 0.5); assert.ok(e.stun > 0 && e.shield === 0, 'EMP');
  [w, t] = setup('funke', 2, 4); foe(w); w.lives = 20; const o = w.place('flitz', 5, 0); o.stun = 9; assert.ok(w.ability(t.id, 'repair')); run(w, 0.7); assert.equal(w.lives, 35); assert.equal(o.stun, 0);
  for (const a in ABILITIES) assert.ok(ABILITIES[a].cd >= 30 && ABILITIES[a].name && ABILITIES[a].desc, a);
});

test('Störer legt Roboter mit Vorwarnung lahm, Schutz verkürzt die Dauer', () => {
  const w = rich(); const t = w.place('flitz', -9.5, -4.5); t.down = 0; w.wave = 1; w.waveActive = true;
  const j = w.spawn('jammer', 13); j.speed = 0; j.hp = j.max = 1e7; j.jamT = 0.1; run(w, 0.5);
  assert.ok(w.ev.some(e => e.t === 'tele' && e.k === 'jam')); assert.equal(t.stun, 0, 'erst Warnung'); run(w, 0.8); assert.ok(t.stun > 1.5);
  const w2 = rich(); const t2 = w2.place('flitz', 0, 0); w2.upgrade(t2.id, 2); w2.upgrade(t2.id, 2); w2.stunTower(t2, 5); assert.ok(Math.abs(t2.stun - 2) < 1e-9);
});

test('Boss BRECHER: drei Phasen, Schild, Verstärkung, Stampfer mit Warnung; Durchbruch = Niederlage', () => {
  const w = rich(); w.wave = 20; w.waveActive = true; const b = w.spawn('breaker', 5); const t = w.place('flitz', -9.5, -4.5); t.down = 0; t.stats.weapons.blaster.dmg = 0;
  b.hp = b.max * 0.6; run(w, 0.1); assert.equal(b.b.phase, 2); assert.ok(b.shield > 0); assert.ok(w.spawners.length, 'Verstärkung');
  b.shield = 0; b.hp = b.max * 0.3; run(w, 0.1); assert.equal(b.b.phase, 3); assert.equal(b.spMul, 1.45);
  b.d = 12; b.speed = 0; b.b.t1 = 0.05; run(w, 0.2); assert.ok(w.ev.some(e => e.t === 'tele' && e.k === 'stomp')); assert.equal(t.stun, 0); run(w, 1.7); assert.ok(t.stun > 0, 'Stampfer trifft nach der Warnung');
  assert.equal(w.ev.filter(e => e.t === 'bossPhase').length, 2);
  w.lives = 50; b.d = w.path.len - 0.01; b.speed = 1; run(w, 0.2); assert.ok(w.over && !w.won);
});

test('Boss LEVIATHAN: Zielstrahl auf den wertvollsten Roboter, Gleiter, Schildwechsel', () => {
  const w = rich(); w.wave = 40; w.waveActive = true; const b = w.spawn('leviathan', 12); b.speed = 0;
  const cheap = w.place('flitz', -9.5, -4.5), dear = w.place('bollwerk', -9.5, 1.5); for (let i = 0; i < 3; i++) w.upgrade(dear.id, 1);
  for (const t of w.towers) for (const k in t.stats.weapons) t.stats.weapons[k].dmg = 0;
  b.b.t1 = 0.05; run(w, 0.2); const tele = w.ev.find(e => e.t === 'tele' && e.k === 'lock'); assert.equal(tele.tid, dear.id); run(w, 2.1); assert.ok(dear.stun > 0 && cheap.stun === 0);
  b.hp = b.max * 0.6; run(w, 1.5); assert.equal(b.b.phase, 2); assert.ok(w.enemies.some(e => e.type === 'glider'));
  b.hp = b.max * 0.3; run(w, 0.2); assert.equal(b.b.phase, 3); assert.ok(b.inv); assert.equal(w.damage(b, 1000, 99, 0), 0, 'Schild blockt'); run(w, 4); assert.ok(!b.inv, 'Schild fällt wieder');
});

test('Speichern und Laden stellt die Runde wieder her', () => {
  const w = rich(); const t = w.place('bollwerk', 2, 0); w.upgrade(t.id, 0); w.upgrade(t.id, 2); w.setMode(t.id, 'strong'); w.wave = 7; w.lives = 42; w.coins = 1234;
  const j = JSON.parse(JSON.stringify(w.toJSON())), v = World.fromJSON(j);
  assert.equal(v.wave, 7); assert.equal(v.lives, 42); assert.equal(v.coins, 1234); assert.deepEqual(v.towers[0].tiers, [1, 0, 1]); assert.equal(v.towers[0].mode, 'strong'); assert.equal(v.towers[0].spent, t.spent);
  assert.ok(v.startWave());
});

test('Sieg nach der letzten Welle, danach freies Spiel', () => {
  const w = rich({ diff: 'easy' }); w.wave = 29; w.place('flitz', -9.5, -4.5); w.startWave(); w.spawners = []; w.enemies = []; w.step();
  assert.ok(w.over && w.won); w.continueFree(); assert.ok(!w.over && w.freeplay); assert.ok(w.startWave()); assert.equal(w.wave, 31);
});

test('Balance-Anker: Bot gewinnt Leicht auf jeder Karte und übersteht auf Normal den ersten Boss', () => {
  for (const map of MAP_IDS) {
    const e = play({ map, diff: 'easy' }); assert.ok(e.won, `${map}/leicht: Bot verliert in Welle ${e.wave}`);
    const n = play({ map, diff: 'normal', maxWave: 21 }); assert.ok(n.wave >= 21 && !n.world.over, `${map}/normal: Bot verliert in Welle ${n.wave}`);
  }
});

test('Stabilität: 400 Gegner und 30 Roboter laufen ohne Fehler und schnell genug', () => {
  const w = rich(); const sp = spots(w); for (let i = 0; i < 30; i++) { const s = sp[i * 3]; const t = w.place(ROBOT_IDS[i % ROBOT_IDS.length], s.x, s.y); if (t) { for (let k = 0; k < 4; k++) w.upgrade(t.id, i % 3); } }
  w.wave = 30; w.waveActive = true; for (let i = 0; i < 400; i++) { const e = w.spawn(['colossus', 'armor', 'glider', 'centurion'][i % 4], (i % 100) * 0.6); e.hp = e.max = 5e4; }
  const t0 = performance.now(); for (let i = 0; i < 600; i++) { w.step(); if (i % 60 === 0) for (const t of w.towers) for (const a in t.ab) w.ability(t.id, a); w.ev.length = 0; }
  const ms = (performance.now() - t0) / 600; assert.ok(ms < 8, `Schritt dauert ${ms.toFixed(2)} ms`);
  assert.ok(w.shots.length < 3000 && Number.isFinite(w.coins));
});

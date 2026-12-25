// node --test tools/test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { World } from '../js/sim/world.js'; import { BAL, GELS, DIFF, tk } from '../js/config.js'; import { ROUNDS, FIRST } from '../js/data/rounds.js'; import { S, E, I, H, M, EXTRA, hpOf, layers } from '../js/data/gels.js';
import { HEROES, needXp, roundXp, stage } from '../js/data/heroes.js'; import { ALT, ALT_V } from './alt-runden.mjs';
import { TOWERS, TOWER_IDS, ABIL, abilOf, abilsOf, slotOf, stats, blockReason, totalCost } from '../js/data/towers.js'; import { FORMS, look, LOOK, gradOf, points, HALT } from '../js/data/endformen.js'; import { Profil, epRunde, epKosten } from '../js/data/erfahrung.js'; import { PATH, MAP } from '../js/data/map.js'; import { play, REF } from './bot.mjs';
const W = (o = {}) => new World({ coins: 1e6, fly: false, ...o });
const up = (w, id, tiers) => { for (const p of [0, 1, 2].sort((a, b) => tiers[b] - tiers[a])) for (let i = 0; i < tiers[p]; i++) assert.ok(w.do({ a: 'up', id, path: p }), 'Ausbau ' + tiers); };
const gel = (w, c, s, x = '') => { const f = x.includes('f'), g = { id: w.nextId++, c, s, x: 0, y: 0, stopT: 0, guardT: 0, slow: [], mark: null, res: 0, dead: false, low: c, top: c, grT: 0, hp: hpOf(c, f), hp0: hpOf(c, f), fo: f, re: x.includes('r'), cam: x.includes('c') || !!GELS[c].cam }; PATH.at(s, g); w.gels.push(g); w.phase = 'fight'; w.spawns = [{ at: 1e9, c: 1 }]; w.si = 0; return g; };
const run = (w, sec) => { for (let i = 0; i < sec * 50 && w.phase === 'fight'; i++) w.step(); };
const CONF = []; for (let m = 0; m < 3; m++) for (const [o, n] of [[-1, 0], [(m + 1) % 3, 1], [(m + 1) % 3, 2], [(m + 2) % 3, 1], [(m + 2) % 3, 2]]) { const t = [0, 0, 0]; t[m] = 5; if (o >= 0) t[o] = n; CONF.push(t); }

test('Inhalt: 6 Affen, 18 Pfade, 90 Ausbauten, 80 Runden, 16 Gelees', () => {
  assert.equal(TOWER_IDS.length, 6); const n = new Set(); for (const T of Object.values(TOWERS)) { assert.equal(T.paths.length, 3); for (const p of T.paths) { assert.equal(p.ups.length, 5); p.ups.forEach(u => { n.add(u.n); assert.ok(u.c > 0 && u.d.length > 8); }); } }
  assert.equal(n.size, 90); assert.equal(ROUNDS.length, 80); assert.equal(GELS.length, 17); for (const g of GELS.slice(7)) assert.ok(g.hp > 0 && g.kids.length && g.tip.length > 10, g.name);
});
test('Rundenplan: Einstieg wie bisher, Neues kommt einzeln, der Kaiser wartet am Ende von Schwer', () => {
  assert.deepEqual(ROUNDS.slice(0, 10), ALT.slice(0, 10)); const L = ([c, n, , x = '']) => n * layers(c, x.includes('f')), sum = R => R.reduce((s, q) => s + L(q), 0); for (let r = 10; r < 39; r++) { const q = sum(ROUNDS[r]) / sum(ALT[r]); assert.ok(q > .7 && q < 1.35, `R${r + 1}: ${q}`); }
  assert.deepEqual(FIRST, { 20: [7], 22: [8], 24: ['c'], 26: [9], 28: [10], 30: ['r'], 34: [11], 38: ['f'], 40: [12], 60: [13], 71: [15], 75: [14], 80: [16] }); for (const k of Object.values(FIRST).flat()) assert.ok((EXTRA[k] || [0, GELS[k].tip])[1].length > 10); for (const [d, n] of [['leicht', 40], ['mittel', 60], ['schwer', 80]]) assert.equal(DIFF[d].rounds, n);
});
test('Karte: Länge, empfohlene Bauplätze, Abstände', () => {
  assert.ok(Math.abs(PATH.len - 1653.3) < .2); const w = W(); for (const k in MAP.spots) assert.ok(w.canPlace(...MAP.spots[k]), k);
  assert.ok(!w.canPlace(245, 200)); assert.ok(!w.canPlace(10, 300)); w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); assert.ok(!w.canPlace(200, 260)); assert.ok(w.snap(151, 293));
});
test('Schaden: nur vorhandene Schichten zählen, Farbe und Tempo wechseln', () => {
  const w = W({ coins: 0 }), a = gel(w, 1, 100), b = gel(w, 6, 200); assert.equal(w.hit(a, 9, null), 1); assert.equal(w.coins, 1); assert.equal(w.hit(b, 2, null), 2); assert.equal(b.c, 4); assert.equal(GELS[b.c].name, 'Limette'); assert.equal(GELS[b.c].v, 160); assert.equal(w.coins, 3);
});
test('Geld ab Runde 21 und 31 mit gemeinsamem Restzähler', () => { for (const [r, n] of [[21, 2], [31, 3]]) { const w = W({ coins: 0, round: r }); for (let i = 0; i < 7; i++) w.hit(gel(w, 1, 10), 1, null); assert.equal(w.coins, Math.floor(7 / n)); } });
test('Durchbruch kostet verbliebene Schichten, null Leben ist verloren', () => {
  const w = W(); gel(w, 5, PATH.len - 1); run(w, .1); assert.equal(w.lives, 145); assert.equal(w.phase, 'fight');
  const v = W({ lives: 5, round: 40 }); gel(v, 5, PATH.len - 1); v.si = 1; v.step(); assert.equal(v.phase, 'lost');
});
test('Ausbauregeln: dritter Pfad, zweite Stufe 3, doppelte Stufe 5, Doppeltipp, Verkauf', () => {
  assert.equal(blockReason([1, 1, 0], 2), 'Zwei Pfade belegt'); assert.equal(blockReason([3, 2, 0], 1), 'Nebenpfad endet bei 2'); assert.equal(blockReason([2, 2, 0], 1), ''); assert.equal(blockReason([5, 0, 0], 0), 'Voll ausgebaut');
  const w = W(), a = w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }), b = w.do({ a: 'build', type: 'nuss', x: 60, y: 260 }); up(w, a, [5, 2, 0]); up(w, b, [4, 0, 0]); assert.equal(w.do({ a: 'up', id: b, path: 0 }), false); assert.equal(w.upBlock(w.tower(b), 0), 'Stufe 5 steht schon');
  const c = w.do({ a: 'build', type: 'nuss', x: 60, y: 340 }); up(w, c, [2, 5, 0]); const t = w.tower(a), paid = t.paid; assert.equal(paid, totalCost('nuss', [5, 2, 0])); const m = w.coins; w.do({ a: 'sell', id: a }); assert.equal(w.coins - m, Math.floor(paid * 7 / 10)); assert.ok(w.do({ a: 'up', id: b, path: 0 }));
  const x = W({ coins: 1000 }), n = x.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); assert.ok(x.do({ a: 'up', id: n, path: 0, tier: 0 })); assert.equal(x.do({ a: 'up', id: n, path: 0, tier: 0 }), false); assert.equal(x.coins, 1000 - 280 - 140);
});
test('90 Endausbauten: jede Mischung baubar, reihenfolge-unabhängig, wirkt im Kampf', () => {
  let n = 0; for (const type of TOWER_IDS) for (const tiers of CONF) for (const fly of [false, true]) {
    const w = W({ fly }), id = w.do({ a: 'build', type, x: 357, y: 321 }); up(w, id, tiers); const t = w.tower(id); assert.deepEqual(t.st, stats(type, tiers)); assert.ok(t.st.I >= 2 && Number.isInteger(t.st.I));
    for (let i = 0; i < 40; i++) gel(w, 6, 300 + i * 9); run(w, 4); assert.ok(t.pops >= 20, `${type} ${tiers} ${fly}: ${t.pops}`); assert.ok(w.gels.every(g => g.res >= 0)); n++;
  } assert.equal(n, 180);
});
test('Jede Stufe jedes Pfads ist stärker oder anders als die davor', () => { for (const type of TOWER_IDS) for (let p = 0; p < 3; p++) for (let i = 1; i <= 5; i++) { const a = [0, 0, 0], b = [0, 0, 0]; a[p] = i - 1; b[p] = i; assert.notDeepEqual(stats(type, a), stats(type, b), `${type} ${p} ${i}`); } });
test('Eis: Stillstand höchstens 0,8 s, danach geschützt, niemand bleibt eingefroren', () => {
  const w = W(), g = gel(w, 6, 100); w.stop(g, tk(3)); assert.equal(g.stopT, 40); w.stop(g, tk(3)); assert.equal(g.stopT, 40); w.tick = 45; w.stop(g, 40); assert.equal(g.stopT, 40); w.tick = 80; w.stop(g, 40); assert.equal(g.stopT, 120);
  const v = W(); for (const [x, y, n] of [[151, 228, 5], [60, 228, 4]]) up(v, v.do({ a: 'build', type: 'eis', x, y }), [2, 0, n]); const q = gel(v, 6, 0); q.c = 6; v.hit = () => 0; const s = []; for (let i = 0; i < 400; i++) { v.step(); s.push(q.s); } assert.ok(q.s > 200, 'bewegt sich: ' + q.s);
});
test('Risse: fremder Treffer verbraucht einen, Bonus zählt beim Eisverkäufer, eigener nicht', () => {
  const w = W(), a = w.tower(w.do({ a: 'build', type: 'eis', x: 151, y: 228 })), b = w.tower(w.do({ a: 'build', type: 'nuss', x: 60, y: 228 })), g = gel(w, 6, 150); w.mark(g, { n: 2, add: 1, t: 80, sp: null }, a);
  w.hit(g, 1, a); assert.equal(g.c, 5); w.hit(g, 1, b); assert.equal(g.c, 3); assert.equal(a.pops, 2); assert.equal(b.pops, 1); assert.equal(g.mark.n, 1); w.mark(g, { n: 3, add: 2, t: 80, sp: null }, a); assert.equal(g.mark.add, 2); w.mark(g, { n: 1, add: 1, t: 80, sp: null }, a); assert.equal(g.mark.add, 2);
});
test('Zielwahl: Gleichstand geht an den Vordersten, dann an den Älteren', () => {
  const w = W(), t = w.tower(w.do({ a: 'build', type: 'nuss', x: 151, y: 228 })), a = gel(w, 2, 150), b = gel(w, 5, 150), c = gel(w, 5, 120); assert.equal(w.target(t, 999), a); t.mode = 'strong'; assert.equal(w.target(t, 999), b); t.mode = 'last'; assert.equal(w.target(t, 999), c); b.dead = true; t.mode = 'strong'; assert.equal(w.target(t, 999), c);
});
test('Zwei Eisverkäufer und mehrere Zonen: Verlangsamung addiert sich nicht, die stärkste zählt', () => {
  const w = W(), ids = [[151, 228], [60, 228]].map(([x, y]) => w.do({ a: 'build', type: 'eis', x, y })); for (const id of ids) up(w, id, [4, 0, 0]); const g = gel(w, 6, 100); w.zones.push({ x: g.x, y: g.y, F: 50, f: .2, until: 1e9 }, { x: g.x, y: g.y, F: 50, f: .3, until: 1e9 }); w.slow(g, { f: .25, t: 100 }); assert.equal(w.slowOf(g), .3); w.storm = { until: 1e9, f: .45 }; assert.equal(w.slowOf(g), .45); w.storm = null; w.zones = []; w.tick += 101; assert.equal(w.slowOf(g), 0);
  const v = W({ round: 24 }); for (const [x, y] of [[151, 228], [60, 228]]) up(v, v.do({ a: 'build', type: 'eis', x, y }), [2, 0, 4]); v.do({ a: 'start' }); let k = 0; while (v.phase === 'fight' && k++ < 20000) v.step(); assert.ok(k < 20000, 'Runde endet');
});
test('Rückstoß endet am Eingang und bringt kein Geld', () => { const w = W({ coins: 0 }), g = gel(w, 3, 10); w.push(g, 38); assert.equal(g.s, 0); assert.equal(w.coins, 0); });
test('Walze folgt dem Weg um die Kehre und trifft nie doppelt', () => { const w = W({ fly: true }), t = w.tower(w.do({ a: 'build', type: 'nuss', x: 357, y: 321 })); up(w, t.id, [5, 0, 0]); const L = []; for (let i = 0; i < 30; i++) L.push(gel(w, 6, 420 - i * 12)); for (let i = 0; i < 45; i++) w.step(); const hit = L.filter(g => g.c < 6); assert.equal(hit.length, 22); assert.ok(hit.every(g => g.c === 2)); });
const AB = Object.entries(ABIL).filter(([, A]) => !A.lvl);
const B = (w, type, x, y, n) => { const id = w.do({ a: 'build', type, x, y }); if (n) up(w, id, [0, n, 0]); return w.tower(id); };
test('Fähigkeiten: jeder Affe ab Stufe 4 im mittleren Pfad, Start mit einem Drittel Wartezeit, nur im Kampf', () => {
  for (const [id, A] of AB) { for (let n = 0; n <= 5; n++) assert.equal(abilOf({ type: A.type, tiers: [0, n, 0] }), n >= 4 ? id : ''); assert.equal(abilOf({ type: A.type, tiers: [5, 2, 0] }), ''); }
  for (const [id, A] of AB) for (const L of [4, 5]) for (const fly of [false, true]) {
    const w = W({ fly }), t = B(w, A.type, 357, 321, 3); assert.deepEqual(w.abo, []); up(w, t.id, [0, 1, 0]); assert.deepEqual(w.abo, [id]); assert.equal(t.cd, tk(A.cd / 3)); if (L === 5) { up(w, t.id, [0, 1, 0]); assert.equal(t.cd, tk(A.cd / 3), 'Stufe 5 ändert die laufende Wartezeit nicht'); }
    assert.equal(w.do({ a: 'abil', id }), false, 'nicht zwischen den Runden'); const far = []; for (let i = 0; i < 60; i++) far.push(gel(w, 6, 330 + i * 4)); assert.equal(w.do({ a: 'abil', id }), false, 'Wartezeit läuft noch'); t.cd = 0; t.cool = 1e6; assert.ok(w.do({ a: 'abil', id })); assert.equal(t.cd, tk(A.cd)); assert.equal(w.do({ a: 'abil', id }), false); const c0 = t.cd; run(w, 4.6); assert.equal(t.cd, c0 - 230); const eff = id === 'sabo' ? Math.round(60 * 700 - w.gels.reduce((s, g) => s + g.s - 330, 0)) : t.pops; if (id === 'sabo') assert.ok(w.gels.length === 60 && w.gels.every(g => w.slowOf(g) >= .5)); else assert.ok(eff >= 20, `${id} ${L} wirkt: ${eff}`); assert.ok(w.gels.every(g => g.res === 0), 'keine Reservierung bleibt'); A['p' + L + fly] = eff;
  }
  for (const [id, A] of AB) for (const f of [false, true]) assert.ok(A['p5' + f] > A['p4' + f], `${id}: Stufe 5 stärker ${A['p5' + f]} > ${A['p4' + f]}`);
});
test('Mehrere Affen mit derselben Fähigkeit: eigene Wartezeiten, der am längsten bereite zuerst, dann der ältere', () => {
  const w = W(), a = B(w, 'nuss', 151, 228, 4), b = B(w, 'nuss', 60, 228, 4), c = B(w, 'nuss', 60, 330, 5); assert.deepEqual(w.abo, ['regen']); for (let i = 0; i < 10; i++) gel(w, 6, 900 + i * 5); [a.cd, b.cd, c.cd] = [0, -50, -50]; assert.equal(w.next('regen'), b); const o = []; w.ev.length = 0; for (let i = 0; i < 4; i++) o.push(w.do({ a: 'abil', id: 'regen' })); assert.deepEqual(o, [true, true, true, false]); assert.deepEqual(w.ev.filter(e => e.k === 'abil').map(e => e.t.id), [b.id, c.id, a.id]);
});
test('Reihenfolge der Knöpfe = Reihenfolge des Freischaltens, bleibt nach Speichern, Verkauf räumt auf', () => {
  const w = W(), n = B(w, 'nuss', 151, 228, 3), e = B(w, 'eis', 556, 257, 4), t = B(w, 'trommel', 357, 321, 4), b = B(w, 'boeller', 630, 224, 4); up(w, n.id, [0, 1, 0]); assert.deepEqual(w.abo, ['winter', 'klang', 'salve', 'regen']); t.cd = 77; const L = World.load(JSON.parse(JSON.stringify(w.save()))); assert.deepEqual(L.abo, w.abo); assert.equal(L.tower(t.id).cd, 77);
  for (let i = 0; i < 9; i++) gel(w, 6, 300 + i * 9); b.cd = 0; w.do({ a: 'abil', id: 'salve' }); assert.ok(w.pend.length); w.do({ a: 'sell', id: b.id }); assert.equal(w.pend.filter(p => p.t === b).length, 0); assert.deepEqual(w.abo, ['winter', 'klang', 'regen']); e.cd = 0; w.do({ a: 'abil', id: 'winter' }); assert.ok(w.storm); w.do({ a: 'sell', id: e.id }); assert.equal(w.storm, null);
});
test('Spielstand aus 0.1.0: Wartezeit je Fähigkeit wird übernommen, neue Fähigkeiten sind da', () => {
  const w = W(); B(w, 'trommel', 357, 321, 5); B(w, 'eis', 556, 257, 5); B(w, 'nuss', 151, 228, 4); const d = JSON.parse(JSON.stringify(w.save())); delete d.abo; for (const t of d.towers) delete t.cd; d.cds = { klang: 300, winter: 0 }; const L = World.load(d); assert.deepEqual(L.abo, ['klang', 'winter', 'regen']); assert.deepEqual(L.towers.map(t => t.cd), [300, 0, 0]);
});
test('Fähigkeiten treffen richtig: Salve die stärksten, Inselwinter überall, Klangsturm nur im Kreis, zwei Stürme hängen sich an', () => {
  const w = W(), b = B(w, 'boeller', 850, 270, 4); b.cool = 1e6; b.cd = 0; for (let i = 0; i < 6; i++) gel(w, 1, 60 + i * 60); const L = [gel(w, 6, 700), gel(w, 6, 900)]; w.do({ a: 'abil', id: 'salve' }); run(w, .2); assert.ok(L.every(g => g.c < 6) || L[1].c < 6, 'starkes Ziel zuerst');
  const v = W(), e = B(v, 'eis', 850, 270, 5); e.cool = 1e6; e.cd = 0; const g = gel(v, 6, 10); assert.ok(v.do({ a: 'abil', id: 'winter' })); run(v, 4.5); assert.equal(g.c, 2); assert.equal(v.storm, null); const f = B(v, 'eis', 60, 330, 4), q = gel(v, 6, 10); q.c = 6; e.cd = f.cd = 0; f.cool = 1e6; v.do({ a: 'abil', id: 'winter' }); v.do({ a: 'abil', id: 'winter' }); assert.equal(v.storm.left, 6);
  const k = W(), t = B(k, 'trommel', 357, 321, 4); t.cd = 0; gel(k, 6, 5); assert.equal(k.do({ a: 'abil', id: 'klang' }), false); assert.equal(t.cd, 0, 'ohne Ziel kostet es nichts');
});
test('Grund für einen gesperrten Platz', () => { const w = W(); w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); assert.equal(w.why(245, 200), 'Zu nah am Weg'); assert.equal(w.why(10, 300), 'Zu nah am Rand'); assert.equal(w.why(140, 270), 'Zu nah an einem Affen'); assert.equal(w.why(60, 330), ''); });
test('Verkauf mitten in einer Serie entfernt alle ausstehenden Schüsse', () => { const w = W({ fly: true }), id = w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); up(w, id, [0, 5, 0]); const g = gel(w, 6, 150); w.step(); w.step(); assert.ok(w.pend.length); w.do({ a: 'sell', id }); assert.equal(w.pend.length, 0); assert.equal(g.res, 0); });
// Mit den alten Runden muss genau dasselbe herauskommen wie in 0.2.0: Die alten Affen und Grundregeln sind unverändert.
const alt = f => { const v = GELS.map(g => g.v); ALT_V.forEach((n, i) => { GELS[i].v = n; }); try { return f(); } finally { GELS.forEach((g, i) => { g.v = v[i]; }); } };
test('Tempo der Gelees: gleiche Verhältnisse zu Rot wie bei Bloons TD 6', () => { assert.deepEqual(GELS.slice(1).map(g => Math.round(g.v / GELS[1].v * 100) / 100), [1, 1.4, 1.8, 3.2, 3.5, 3.5, 1.8, 2, 3, 1, 2.5, 1, .25, .18, 2.64, .18]); });
test('Vergleichspartien des Masterprompts mit den alten Runden und dem alten Tempo', () => alt(() => { for (const [k, lives, left] of [['nuss', 139, 3166], ['knall', 144, 1708]]) { const a = play(REF[k], { fly: false, rounds: ALT }); assert.deepEqual([a.won, a.lives, a.left], [true, lives, left], k); } }));
test('Ohne Affen und mit nur einem Nusswerfer verliert man', () => { assert.equal(play([]).won, false); const r = play([[1, ['b', 'nuss', 151, 228]]]); assert.equal(r.won, false); assert.ok(r.round >= 5, 'R' + r.round); });
test('Speichern und Laden ändert das Ergebnis nicht, Runde 41 gibt es nicht', () => {
  const full = alt(() => play(REF.knall, { rounds: ALT })); assert.ok(full.won); assert.equal(full.w.do({ a: 'start' }), false); const L = World.load(JSON.parse(JSON.stringify(full.w.save()))); assert.equal(L.phase, 'won'); assert.equal(L.do({ a: 'start' }), false);
  const mk = re => { let w = new World({ coins: 6000 }); for (const [t, x, y] of [['nuss', 151, 228], ['trommel', 357, 321], ['eis', 556, 257], ['boeller', 630, 224]]) w.do({ a: 'build', type: t, x, y }); for (const id of [1, 2, 3, 4]) for (let i = 0; i < 3; i++) w.do({ a: 'up', id, path: 0 }); const H = []; for (let r = 1; r <= 40 && !w.over(); r++) { if (re && [10, 21, 31, 40].includes(r)) w = World.load(JSON.parse(JSON.stringify(w.save()))); w.do({ a: 'start' }); while (w.phase === 'fight') w.step(); H.push([w.round, w.coins, w.lives, w.popped, w.tick]); } return H; }; assert.deepEqual(mk(true), mk(false));
});
test('Schadensarten: jedes besondere Gelee lässt genau das abprallen, was sein Hinweis sagt', () => {
  const NO = { 7: [E], 8: [I], 9: [M], 10: [S], 11: [], 12: [], 13: [], 14: [], 15: [S, E], 16: [] }; for (const c in NO) for (const d of [S, E, I, H, M]) { const w = W(), g = gel(w, +c, 300), n = w.hit(g, 1, null, { dt: d }); assert.equal(n, NO[c].includes(d) ? 0 : 1, GELS[c].name + ' ' + d); assert.equal(w.ev.some(e => e.k === 'ping'), !n); }
  const w = W(), k = gel(w, 7, 300); assert.equal(w.hit(k, 1, null, { dt: S | E }), 1, 'Mischschaden kommt durch'); for (let c = 1; c <= 6; c++) assert.equal(w.hit(gel(w, c, 200), 1, null, { dt: E }), 1);
});
test('Hüllen: Inhalt fällt heraus, Restschaden geht weiter, Schichten werden richtig gezählt', () => {
  const w = W(), a = gel(w, 7, 400); assert.equal(layers(7), 13); w.hit(a, 3, null, { dt: S }); w.sweep(); assert.deepEqual(w.gels.map(g => g.c), [4, 6]); const d = gel(w, 10, 800); assert.equal(layers(10), 15); w.hit(d, 2, null, { dt: E }); assert.equal(d.c, 7); assert.equal(w.hit(d, 1, null, { dt: E }), 0);
  const v = W(), f = gel(v, 11, 300, 'f'); assert.equal(f.hp, 20); assert.equal(gel(v, 8, 200, 'f').hp, 1, 'Zuckerguss nur auf zähen Hüllen'); v.hit(f, 20, null); v.sweep(); assert.deepEqual(v.gels.map(g => g.c).sort((a, b) => a - b), [8, 8, 9]);
  const q = W({ round: 40 }), b = gel(q, 12, 500); q.hit(b, 500, null); q.sweep(); assert.deepEqual(q.gels.map(g => [g.c, g.hp]), [[11, 10], [11, 10], [11, 10]], 'bei Brocken kein Restschaden'); assert.ok(new Set(q.gels.map(g => g.id)).size === 3); const l = W({ lives: 1000 }); gel(l, 12, PATH.len - .1); l.step(); assert.equal(l.lives, 1000 - layers(12));
});
test('Große Brocken: nicht anhalten, nicht schieben, halb bremsen, Sabotage wirkt voll, Raketen treffen härter', () => {
  const w = W(), g = gel(w, 12, 500); w.stop(g, 40); assert.equal(g.stopT, 0); w.push(g, 90); assert.equal(g.s, 500); w.slow(g, { f: .4, t: 99 }); assert.equal(w.slowOf(g), .2); w.sab = { until: 1e9, f: .5 }; assert.equal(w.slowOf(g), .5); const h = g.hp; w.hit(g, 2, null, { bx: 4 }); assert.equal(h - g.hp, 8); w.hit(gel(w, 6, 100), 2, null, { bx: 4 }); assert.equal(w.gels[1].c, 4);
});
test('Getarnt: nur scharfe Augen zielen darauf, Rauch deckt sie auf', () => {
  const see = { nuss: [[0, 0, 3]], trommel: [], stern: [[0, 0, 2]], schatten: [[0, 0, 0]] }; for (const [ty, L] of Object.entries(see)) { const w = W(), a = w.tower(w.do({ a: 'build', type: ty, x: 151, y: 228 })), g = gel(w, 6, 150, 'c'); assert.equal(!!w.target(a, a.st.R), ty === 'schatten', ty); for (const t of L) { up(w, a.id, t); assert.equal(w.target(a, a.st.R), g, ty + t); } }
  const w = W(), t = w.tower(w.do({ a: 'build', type: 'schatten', x: 151, y: 228 })); up(w, t.id, [0, 3, 0]); const g = gel(w, 6, 180, 'c'); w.exec({ f: 'smoke', t, st: t.st, x: g.x, y: g.y }); assert.equal(g.cam, false);
});
test('Nachwachsend: wächst bis zur Anfangsfarbe, bringt aber kein zweites Mal Geld', () => {
  const w = W({ coins: 0 }), g = gel(w, 4, 0, 'r'); w.hit(g, 3, null); assert.equal(g.c, 1); assert.equal(w.coins, 3); const c = []; for (let i = 0; i < 50 * 10; i++) { w.step(); c.push(g.c); } assert.equal(Math.max(...c), 4); assert.equal(g.c, 4); w.hit(g, 3, null); assert.equal(w.coins, 3); w.hit(g, 1, null); assert.equal(w.coins, 4);
});
test('Schwierigkeit: Runden, Leben, Preise und Tempo', () => {
  for (const [d, D] of Object.entries(DIFF)) { const w = new World({ diff: d }), id = w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); assert.equal(w.lives, D.lives); assert.equal(w.max, D.rounds); assert.equal(650 - w.coins, w.price(280)); assert.equal(w.price(280) % 5, 0); assert.equal(w.sellValue(w.tower(id)), Math.floor(w.price(280) * .7)); const g = gel(w, 6, 100); w.tower(id).cool = 1e9; w.step(); assert.ok(Math.abs(g.s - 100 - 175 * D.v / 50) < 1e-9); }
  for (const d in DIFF) { const w = W({ diff: d, round: DIFF[d].rounds, lives: 1e6 }); w.do({ a: 'start' }); w.spawns = []; w.gels = []; w.si = 0; w.step(); assert.equal(w.phase, 'won', d); }
});
test('Kiko: einer pro Partie, Level durch Runden oder Münzen, Aussehen und Fähigkeiten nach Plan', () => {
  const w = W(), id = w.do({ a: 'build', type: 'kiko', x: 610, y: 330 }), t = w.tower(id); assert.ok(id); assert.equal(w.do({ a: 'build', type: 'kiko', x: 151, y: 228 }), 0); assert.equal(w.do({ a: 'up', id, path: 0 }), false); assert.equal(HEROES.kiko.lv.length, 20);
  const look = []; for (let l = 2; l <= 20; l++) { const c = w.lvCost(t), m = w.coins; assert.ok(c > 0); assert.ok(w.do({ a: 'level', id })); assert.equal(m - w.coins, c); assert.equal(t.lvl, l); assert.equal(t.xp, needXp(l)); assert.equal(t.tiers[0], stage(l)); if (stage(l) !== stage(l - 1)) look.push(l); assert.deepEqual(abilsOf(t), l >= 10 ? ['feuer', 'riese'] : l >= 3 ? ['feuer'] : []); if (l !== 14 && l !== 17) assert.notDeepEqual([stats('kiko', [0, 0, 0], l), abilsOf(t).length], [stats('kiko', [0, 0, 0], l - 1), l - 1 >= 10 ? 2 : l - 1 >= 3 ? 1 : 0], 'Level ' + l + ' ändert etwas') ; } assert.deepEqual(look, [5, 10, 15, 20]); assert.equal(w.do({ a: 'level', id }), false);
  const v = W({ coins: 540 }), k = v.tower(v.do({ a: 'build', type: 'kiko', x: 610, y: 330 })); assert.equal(v.do({ a: 'level', id: k.id }), false, 'ohne Geld kein Level'); let r = 0; while (k.lvl < 20 && r < 80) { v.gain(k, roundXp(++r)); } assert.ok(r > 40 && r <= 80, 'Level 20 in Runde ' + r); v.do({ a: 'sell', id: k.id }); v.coins = 1e6; assert.ok(v.do({ a: 'build', type: 'kiko', x: 610, y: 330 }), 'nach Verkauf wieder baubar');
});
test('Kikos Fähigkeiten: eigene Wartezeiten, Schnellfeuer schießt schneller, Riesenkirsche rollt den Weg entlang', () => {
  const w = W({ fly: true }), t = w.tower(w.do({ a: 'build', type: 'kiko', x: 610, y: 330 })); for (let i = 1; i < 10; i++) w.do({ a: 'level', id: t.id }); assert.deepEqual(w.abo, ['feuer', 'riese']); assert.deepEqual(['feuer', 'riese'].map(slotOf), ['cd', 'cd2']); for (let i = 0; i < 12; i++) gel(w, 6, 200 + i * 60); t.cd = t.cd2 = 0;
  assert.ok(w.do({ a: 'abil', id: 'riese' })); assert.equal(t.cd, 0); assert.ok(t.cd2 > 0); assert.equal(w.do({ a: 'abil', id: 'riese' }), false); const n = w.gels.filter(g => g.c === 6).length; t.cool = 1e6; run(w, 3); assert.ok(w.gels.filter(g => g.c === 6).length < n - 5); t.cool = 0; const shots = sec => { w.ev.length = 0; for (let i = 0; i < 9; i++) gel(w, 6, 900 + i * 6); t.cool = 0; run(w, sec); return w.ev.filter(e => e.k === 'throw').length; }; const a = shots(2); t.cd = 0; assert.ok(w.do({ a: 'abil', id: 'feuer' })); assert.ok(shots(2) > a * 2.5);
  const L = World.load(JSON.parse(JSON.stringify({ ...w.save(), phase: 'build' }))), q = L.hero(); assert.deepEqual([q.lvl, q.xp, q.cd, q.cd2, q.tiers], [t.lvl, t.xp, t.cd, t.cd2, t.tiers]); assert.deepEqual(q.st, t.st);
});
test('Kiko Level 14 und 17: Schnellfeuer dauert länger, Riesenkirsche nimmt doppelt so viel', () => {
  const f = (l, id) => { const w = W(), t = w.tower(w.do({ a: 'build', type: 'kiko', x: 610, y: 330 })); for (let i = 1; i < l; i++) w.do({ a: 'level', id: t.id }); gel(w, 14, 900); t.cd = t.cd2 = 0; w.do({ a: 'abil', id }); return id === 'feuer' ? t.rage - w.tick : w.rolls[0].D; }; assert.ok(f(14, 'feuer') > f(13, 'feuer')); assert.equal(f(17, 'riese'), 2 * f(16, 'riese'));
});
test('Mondschatten: zerplatzte Schichten im Kreis wecken Mondgeister, Geister wecken keine neuen', () => {
  const w = W({ fly: true }), t = w.tower(w.do({ a: 'build', type: 'stern', x: 357, y: 321 })); up(w, t.id, [0, 0, 3]); const K = t.st.ghost; assert.ok(K.per > 0); t.cool = 1e9; gel(w, 6, 1600); let i = 0; while (i < K.per) { w.hit(gel(w, 6, 600), 6, null); i += 6; } w.sweep(); w.step(); assert.ok(w.rolls.some(r => r.geist)); const s = t.soul; w.hit(gel(w, 6, 600), 3, t, { by: 'geist' }); assert.equal(t.soul, s);
});
test('Spielstände von 0.2.0 laden als Leicht, Mittel mit Held überlebt Speichern und Laden', () => {
  const d = JSON.parse(JSON.stringify(W({ coins: 500 }).save())); delete d.diff; assert.equal(World.load(d).max, 40); assert.equal(World.load({ ...d, diff: 'quatsch' }).diff, 'leicht');
  const mk = re => { let w = new World({ diff: 'mittel', coins: 20000 }); for (const [t, x, y] of [['nuss', 151, 228], ['kiko', 610, 330], ['stern', 357, 321], ['schatten', 556, 257]]) w.do({ a: 'build', type: t, x, y }); for (const id of [1, 3, 4]) for (let i = 0; i < 4; i++) w.do({ a: 'up', id, path: 2 }); const O = []; for (let r = 1; r <= 45 && !w.over(); r++) { if (re && r % 7 === 0) w = World.load(JSON.parse(JSON.stringify(w.save()))); w.do({ a: 'start' }); let n = 0; while (w.phase === 'fight' && n++ < 20000) { w.step(); w.ev.length = 0; } O.push([w.coins, w.lives, w.popped, w.hero().lvl]); } return O; }; const a = mk(false); assert.ok(a.length > 25, 'R' + a.length); assert.deepEqual(a, mk(true));
});
const drei = (w, T = [[5, 0, 2], [0, 5, 2], [2, 0, 5]]) => T.map((t, i) => { const id = w.do({ a: 'build', type: 'stern', x: [556, 357, 610][i], y: [257, 321, 330][i] }); up(w, id, t); return id; });
test('Endform: braucht drei Sternenmagier mit Stufe 5 auf A, B und C, kostet Münzen und nimmt die drei weg', () => {
  const w = W({ diff: 'schwer' }), nut = w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); assert.equal(w.fusion(w.tower(nut)), null); const [a, b] = drei(w, [[5, 0, 2], [0, 5, 2]]); assert.deepEqual(w.fusion(w.tower(a)).miss, [2]); assert.equal(w.do({ a: 'fuse', id: a }), 0); const c = w.do({ a: 'build', type: 'stern', x: 610, y: 330 }); up(w, c, [2, 0, 4]); assert.equal(w.do({ a: 'fuse', id: a }), 0); up(w, c, [0, 0, 1]);
  const f = w.fusion(w.tower(c)); assert.equal(f.why, ''); assert.equal(f.cost, w.price(FORMS.himmel.cost)); w.coins = f.cost - 1; assert.equal(w.do({ a: 'fuse', id: b }), 0); w.coins = f.cost; const paid = [a, b, c].reduce((s, i) => s + w.tower(i).paid, 0), [x, y] = [w.tower(b).x, w.tower(b).y], id = w.do({ a: 'fuse', id: b }), t = w.tower(id); assert.ok(t.end); assert.deepEqual([t.x, t.y, w.coins, t.paid, w.towers.length], [x, y, 0, paid + f.cost, 2]);
  assert.deepEqual(w.ev.at(-1).own.map(o => o.id), [a, b, c]); assert.ok(t.grad >= 1 && t.grad < 21, 'Grad ' + t.grad); assert.deepEqual(w.abo, ['sturz', 'gewand']); assert.equal(w.upBlock(t, 0), 'Endform'); assert.equal(w.do({ a: 'up', id, path: 0 }), false);
  w.coins = 1e6; const [d] = drei({ do: q => w.do(q.a === 'build' ? { ...q, x: q.x === 357 ? 850 : q.x, y: q.x === 357 ? 270 : q.y } : q) }); assert.match(w.fusion(w.tower(d)).why, /steht schon/); assert.equal(w.do({ a: 'fuse', id: d }), 0); assert.ok(w.do({ a: 'sell', id })); assert.ok(w.do({ a: 'fuse', id: d }), 'nach dem Verkauf wieder möglich');
});
test('Grad: Schichten, Münzen und Opfer zählen, höchstens 100, Aussehen auf 21, 41, 61 und 81', () => {
  assert.deepEqual(LOOK.map(look), [0, 1, 2, 3, 4]); assert.deepEqual(LOOK.slice(1).map(g => look(g - 1)), [0, 1, 2, 3]); assert.equal(gradOf(points(0, 0, 0)), 1); assert.equal(gradOf(points(1e9, 1e9, 1e9)), 100); assert.ok(gradOf(points(1e9, 1e9, 0)) < 100, 'ohne Opfer kein Grad 100');
  const w = W(), L = drei(w), o = [['nuss', 151, 228], ['eis', 630, 224]].map(([t, x, y]) => w.do({ a: 'build', type: t, x, y })); up(w, o[0], [2, 5, 0]); w.tower(o[0]).pops = 30000; const h = w.do({ a: 'build', type: 'kiko', x: 850, y: 340 }); const T = w.tower(L[0]), p0 = w.preview(T).grad, p1 = w.preview(T, [w.tower(o[0])]).grad; assert.ok(p1 > p0 + 8, `${p0} → ${p1}`);
  assert.equal(w.do({ a: 'fuse', id: L[0], with: [h] }), 0, 'Held lässt sich nicht opfern'); assert.equal(w.do({ a: 'fuse', id: L[0], with: [L[1]] }), 0, 'keiner der drei'); const id = w.do({ a: 'fuse', id: L[0], with: [o[0], o[0]] }), t = w.tower(id); assert.equal(t.grad, p1); assert.ok(!w.tower(o[0]) && w.tower(o[1]));
  const g = t.grad, c = w.gradCost(t), m = w.coins; assert.ok(c > 0 && c < 500, 'Preis ' + c); assert.ok(w.do({ a: 'grad', id })); assert.equal(t.grad, g + 1); assert.equal(w.coins, m - c); assert.ok(w.do({ a: 'grad', id, n: 5 })); assert.equal(t.grad, g + 6); const q = t.grad; assert.ok(w.do({ a: 'opfer', id, with: [o[1]] })); assert.ok(!w.tower(o[1]) && t.grad >= q); assert.equal(w.do({ a: 'opfer', id, with: [h] }), false);
  let n = 0; while (w.gradCost(t) && n++ < 200) assert.ok(w.do({ a: 'grad', id })); assert.ok(n < 60 && t.grad < 100, 'Münzen sind gedeckelt, Grad ' + t.grad); t.pops = 1e6; t.opf = 99; w.regrade(t); assert.equal(t.grad, 100); assert.equal(t.tiers[0], 4); assert.equal(w.gradCost(t), 0);
});
const sky = (o = {}, g = 1) => { const w = W({ fly: true, ...o }), t = w.tower(w.do({ a: 'fuse', id: drei(w)[0] })); if (g > 1) { t.grad = g; t.tiers = [look(g), 0, 0]; t.st = stats('himmel', t.tiers, g); } t.mt = 1e9; w.ev.length = 0; return [w, t]; };
test('Himmelsweber: Ernten füllt den Vorrat, Entfesseln leert ihn und ist viel stärker, leer erntet er von selbst', () => {
  const dmg = hal => { const [w, t] = sky(); w.do({ a: 'halt', id: t.id, hal }); t.dust = hal === 'los' ? 100 : 0; for (let i = 0; i < 6; i++) gel(w, 13, 900 + i * 40); const p = t.pops; let mx = 0; for (let i = 0; i < 100; i++) { w.step(); mx = Math.max(mx, t.dust); } return [t.pops - p, t.dust, mx]; };
  const [e, ed] = dmg('ernten'), [l, ld] = dmg('los'); assert.ok(e > 20 && ed > 15, `Ernten ${e}, Staub ${ed}`); assert.ok(l > e * 4, `${l} gegen ${e}`); assert.ok(ld < 95); const [w, t] = sky(); assert.equal(w.do({ a: 'halt', id: t.id, hal: 'quatsch' }), false); t.dust = 0; gel(w, 14, 900); let a = 0, b = 0; for (let i = 0; i < 50 * 40 && w.gels.length; i++) { w.step(); const los = t.los; if (los) a++; else b++; if (i % 50 === 0 && w.gels.length < 3) gel(w, 14, 900); w.gels.forEach(g => { g.s = 900; }); } assert.ok(a > 100 && b > 100, `wechselt von selbst: ${a}/${b}`);
  const [w2, t2] = sky(); w2.do({ a: 'halt', id: t2.id, hal: 'ernten' }); t2.dust = 100; gel(w2, 13, 900); run(w2, 2); assert.equal(t2.dust, 100); assert.equal(t2.los, false);
});
test('Sternensturz braucht Staub und verbraucht alles, Sternengewand verdoppelt den Schaden ohne Staub', () => {
  const S = d => { const [w, t] = sky(); w.do({ a: 'halt', id: t.id, hal: 'ernten' }); gel(w, 14, 900); t.cd = t.cd2 = 0; t.dust = d; t.cool = 1e9; const p = t.pops, ok = w.do({ a: 'abil', id: 'sturz' }); assert.equal(ok ? t.dust : -1, ok ? 0 : -1); run(w, 4); return [ok, t.pops - p]; };
  assert.equal(S(10)[0], false); const [a, half] = S(40), [b, full] = S(100); assert.ok(a && b && full > half * 1.4, `${half} → ${full}`);
  const G = on => { const [w, t] = sky(); w.do({ a: 'halt', id: t.id, hal: 'los' }); gel(w, 14, 900); t.dust = 100; t.cd2 = 0; if (on) assert.ok(w.do({ a: 'abil', id: 'gewand' })); t.cool = 0; const p = t.pops; for (let i = 0; i < 100; i++) { w.gels.forEach(g => { g.s = 900; }); w.step(); } return [t.pops - p, t.dust]; }; const [n, nd] = G(0), [r, rd] = G(1); assert.ok(r > n * 1.6 && rd === 100 && nd < 100, `${n} → ${r}, Staub ${nd}/${rd}`);
  const [, t1] = sky(), [wq, tq] = sky({}, 61); assert.equal(t1.st.young, 0); assert.equal(tq.st.young, 2); assert.equal(wq.full(tq, 'sturz'), tk(ABIL.sturz.cd * .75));
});
test('Himmelsweber: höherer Grad ist stärker, der Rochen greift allein an, Speichern und Laden ergibt dasselbe', () => {
  let v = 0; for (const g of [1, 20, 40, 60, 80, 100]) { const s = stats('himmel', [look(g), 0, 0], g), q = s.stars * (s.wurf[0].D + s.wurf[0].sec.D * s.wurf[0].sec.n) / s.wI; assert.ok(q > v, 'Grad ' + g); v = q; } { const [w, t] = sky(); t.cool = 1e9; t.mt = 1; gel(w, 6, 900); const p = t.pops; run(w, 1); assert.ok(t.pops > p); }
  const mk = re => { let w = new World({ diff: 'schwer', coins: 1e5, round: 62 }); w.do({ a: 'fuse', id: drei(w)[0] }); const O = []; for (let r = 62; r <= 70 && !w.over(); r++) { if (re) w = World.load(JSON.parse(JSON.stringify(w.save()))); w.do({ a: 'start' }); let n = 0; while (w.phase === 'fight' && n++ < 20000) { w.step(); if (n === 600) w.do({ a: 'abil', id: 'sturz' }); w.ev.length = 0; } const t = w.towers.find(t => t.end); O.push([w.coins, w.lives, w.popped, t.grad, t.dust, t.pops]); } return O; }; const a = mk(0); assert.equal(a.length, 9); assert.ok(a.at(-1)[3] > a[0][3], 'Grad wächst mit den Schichten'); assert.deepEqual(mk(1), a);
});
test('Offline-Liste: vollständig, jede Datei vorhanden', async () => {
  const fs = await import('node:fs'), root = new URL('../', import.meta.url), src = fs.readFileSync(new URL('sw.js', root), 'utf8'), L = [...src.match(/FILES\s*=\s*\[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1].replace(/^\.\//, '')).filter(Boolean); for (const f of L) assert.ok(fs.existsSync(new URL(f, root)), 'fehlt: ' + f);
  const walk = d => fs.readdirSync(new URL(d, root), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + e.name + '/') : [d + e.name]); for (const f of ['js/', 'css/', 'assets/', 'lib/'].flatMap(walk)) if (!/\.txt$/.test(f)) assert.ok(L.includes(f), 'nicht in FILES: ' + f);
});
test('Erfahrung: Preise steigen, eine Runde wird nach dem Geld je Affenart verteilt, der Held zählt nicht', () => {
  for (let r = 1; r < 80; r++) assert.ok(epRunde(r + 1) > epRunde(r)); for (const ty of TOWER_IDS) for (let p = 0; p < 3; p++) for (let n = 0; n < 5; n++) { const c = epKosten(ty, p, n); assert.ok(c >= 40 && c % 10 === 0 && (!n || c > epKosten(ty, p, n - 1) * 2), ty + p + n); }
  const P = new Profil().alles(), w = W({ prof: P, round: 10 }); w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); const b = w.do({ a: 'build', type: 'boeller', x: 630, y: 224 }); w.do({ a: 'build', type: 'kiko', x: 357, y: 230 }); up(w, b, [3, 0, 0]); const g = Object.fromEntries(w.towers.filter(t => !t.hero).map(t => [t.type, t.paid])), sum = g.nuss + g.boeller; w.do({ a: 'start' }); w.spawns = []; w.gels = []; w.step();
  assert.equal(w.phase, 'build'); assert.equal(P.hat('nuss'), Math.round(epRunde(10) * g.nuss / sum)); assert.ok(Math.abs(P.hat('nuss') + P.hat('boeller') - epRunde(10)) <= 1); assert.equal(P.hat('kiko'), 0); assert.deepEqual(w.ep, { nuss: P.hat('nuss'), boeller: P.hat('boeller') }); assert.ok(w.ev.some(e => e.k === 'ep')); assert.deepEqual(World.load(JSON.parse(JSON.stringify(w.save()))).ep, w.ep);
  const v = W({ prof: P }); for (const [x, y, t] of [[556, 257, [5, 0, 0]], [357, 321, [0, 5, 0]], [630, 300, [0, 0, 5]]]) up(v, v.do({ a: 'build', type: 'stern', x, y }), t); assert.ok(v.do({ a: 'fuse', id: 1 })); assert.deepEqual(P.runde(v), { stern: epRunde(1) }, 'Endform zählt zu ihrer Art');
});
test('Erfahrung: gesperrte Stufen lassen sich nicht kaufen, Freischalten kostet einmal und gilt für alle', () => {
  const P = new Profil(), w = W({ prof: P }), a = w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }), t = w.tower(a); assert.equal(w.upBlock(t, 0), 'gesperrt'); assert.equal(w.do({ a: 'up', id: a, path: 0 }), false); assert.equal(P.lern('nuss', 0), false); assert.ok(!w.frei(t));
  P.ep.nuss = epKosten('nuss', 0, 0) + 5; assert.ok(w.frei(t)); assert.ok(P.lern('nuss', 0)); assert.equal(P.hat('nuss'), 5); assert.ok(!P.lern('nuss', 0)); assert.ok(w.do({ a: 'up', id: a, path: 0 })); assert.equal(w.upBlock(t, 0), 'gesperrt'); assert.ok(w.do({ a: 'up', id: w.do({ a: 'build', type: 'nuss', x: 357, y: 321 }), path: 0 }), 'gilt auch für den nächsten');
  const Q = new Profil(JSON.parse(JSON.stringify(P.daten()))); assert.deepEqual(Q.daten(), P.daten()); assert.equal(new Profil({ auf: { nuss: [9, -2, 'x'], weg: [1, 1, 1] } }).stufe('nuss', 0), 5); assert.deepEqual(new Profil({ auf: { weg: [1, 1, 1] } }).auf, {}); assert.equal(W().zu(t, 1), false, 'ohne Profil ist alles offen');
});
test('Erfahrung: eine laufende Partie von früher behält ihre Stufen', () => {
  const w = W(); up(w, w.do({ a: 'build', type: 'eis', x: 556, y: 257 }), [2, 4, 0]); up(w, w.do({ a: 'build', type: 'eis', x: 357, y: 321 }), [3, 0, 1]); w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); const P = new Profil(), v = World.load(JSON.parse(JSON.stringify(w.save()))); v.prof = P; assert.ok(P.erbe(v)); assert.deepEqual(P.auf, { eis: [3, 4, 1] }); assert.ok(!P.erbe(v)); v.coins = 1e5; assert.equal(v.do({ a: 'up', id: 1, path: 1 }), false); for (const p of [0, 1, 2]) assert.ok(P.stufe('eis', p) < 5);
});

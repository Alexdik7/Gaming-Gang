// node --test tools/test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { World } from '../js/sim/world.js'; import { BAL, GELS, tk } from '../js/config.js'; import { ROUNDS } from '../js/data/rounds.js';
import { TOWERS, TOWER_IDS, stats, blockReason, totalCost } from '../js/data/towers.js'; import { PATH, MAP } from '../js/data/map.js'; import { play, REF } from './bot.mjs';
const W = (o = {}) => new World({ coins: 1e6, fly: false, ...o });
const up = (w, id, tiers) => { for (const p of [0, 1, 2].sort((a, b) => tiers[b] - tiers[a])) for (let i = 0; i < tiers[p]; i++) assert.ok(w.do({ a: 'up', id, path: p }), 'Ausbau ' + tiers); };
const gel = (w, c, s) => { const g = { id: w.nextId++, c, s, x: 0, y: 0, stopT: 0, guardT: 0, slow: [], mark: null, res: 0, dead: false }; PATH.at(s, g); w.gels.push(g); w.phase = 'fight'; w.spawns = [{ at: 1e9, c: 1 }]; w.si = 0; return g; };
const run = (w, sec) => { for (let i = 0; i < sec * 50 && w.phase === 'fight'; i++) w.step(); };
const CONF = []; for (let m = 0; m < 3; m++) for (const [o, n] of [[-1, 0], [(m + 1) % 3, 1], [(m + 1) % 3, 2], [(m + 2) % 3, 1], [(m + 2) % 3, 2]]) { const t = [0, 0, 0]; t[m] = 5; if (o >= 0) t[o] = n; CONF.push(t); }

test('Inhalt: 4 Affen, 12 Pfade, 60 Ausbauten, 40 Runden, 6 Farben', () => {
  assert.equal(TOWER_IDS.length, 4); const n = new Set(); for (const T of Object.values(TOWERS)) { assert.equal(T.paths.length, 3); for (const p of T.paths) { assert.equal(p.ups.length, 5); p.ups.forEach(u => { n.add(u.n); assert.ok(u.c > 0 && u.d.length > 8); }); } }
  assert.equal(n.size, 60); assert.equal(ROUNDS.length, 40); assert.equal(GELS.length, 7);
});
// Vor dem Ausbalancieren: 3.485 Gegner, 15.122 Schichten, 11.583 Geld. Geändert sind nur die Runden 36–40 (docs/BALANCE.md).
test('Kontrollrechnung: 3.114 Gegner, 13.226 Schichten, 10.950 Geld, Runden 1–35 wie in der Vorlage', () => {
  const V = [2038, 7759], sum = R => [R.reduce((s, q) => s + q[1], 0), R.reduce((s, [c, n]) => s + c * n, 0)]; assert.deepEqual(ROUNDS.slice(0, 35).map(sum).reduce((a, b) => [a[0] + b[0], a[1] + b[1]]), V); assert.deepEqual(ROUNDS.slice(35).map(R => sum(R)[1]), [837, 834, 1088, 1112, 1596]);
  let g = 0, l = 0, m = 0, b = 0; ROUNDS.forEach((R, i) => { const L = R.reduce((s, [c, n]) => s + c * n, 0); g += R.reduce((s, q) => s + q[1], 0); l += L; m += Math.floor(L / BAL.payEvery(i + 1)); b += BAL.bonus(i + 1); });
  assert.deepEqual([g, l, m, b, m + b + BAL.coins], [3114, 13226, 5860, 4440, 10950]);
});
test('Karte: Länge, empfohlene Bauplätze, Abstände', () => {
  assert.ok(Math.abs(PATH.len - 1653.3) < .2); const w = W(); for (const k in MAP.spots) assert.ok(w.canPlace(...MAP.spots[k]), k);
  assert.ok(!w.canPlace(245, 200)); assert.ok(!w.canPlace(10, 300)); w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); assert.ok(!w.canPlace(200, 260)); assert.ok(w.snap(151, 293));
});
test('Schaden: nur vorhandene Schichten zählen, Farbe und Tempo wechseln', () => {
  const w = W({ coins: 0 }), a = gel(w, 1, 100), b = gel(w, 6, 200); assert.equal(w.hit(a, 9, null), 1); assert.equal(w.coins, 1); assert.equal(w.hit(b, 2, null), 2); assert.equal(b.c, 4); assert.equal(GELS[b.c].name, 'Limette'); assert.equal(GELS[b.c].v, 88); assert.equal(w.coins, 3);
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
test('60 Endausbauten: jede Mischung baubar, reihenfolge-unabhängig, wirkt im Kampf', () => {
  let n = 0; for (const type of TOWER_IDS) for (const tiers of CONF) for (const fly of [false, true]) {
    const w = W({ fly }), id = w.do({ a: 'build', type, x: 357, y: 321 }); up(w, id, tiers); const t = w.tower(id); assert.deepEqual(t.st, stats(type, tiers)); assert.ok(t.st.I >= 2 && Number.isInteger(t.st.I));
    for (let i = 0; i < 40; i++) gel(w, 6, 300 + i * 9); run(w, 4); assert.ok(t.pops >= 20, `${type} ${tiers} ${fly}: ${t.pops}`); assert.ok(w.gels.every(g => g.res >= 0)); n++;
  } assert.equal(n, 120);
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
  const w = W(), ids = [[151, 228], [60, 228]].map(([x, y]) => w.do({ a: 'build', type: 'eis', x, y })); for (const id of ids) up(w, id, [4, 0, 0]); const g = gel(w, 6, 100); w.zones.push({ x: g.x, y: g.y, F: 50, f: .2, until: 1e9 }, { x: g.x, y: g.y, F: 50, f: .3, until: 1e9 }); w.slow(g, { f: .25, t: 100 }); assert.equal(w.slowOf(g), .3); w.storm = { until: 1e9 }; assert.equal(w.slowOf(g), .45); w.storm = null; w.zones = []; w.tick += 101; assert.equal(w.slowOf(g), 0);
  const v = W({ round: 24 }); for (const [x, y] of [[151, 228], [60, 228]]) up(v, v.do({ a: 'build', type: 'eis', x, y }), [2, 0, 4]); v.do({ a: 'start' }); let k = 0; while (v.phase === 'fight' && k++ < 20000) v.step(); assert.ok(k < 20000, 'Runde endet');
});
test('Rückstoß endet am Eingang und bringt kein Geld', () => { const w = W({ coins: 0 }), g = gel(w, 3, 10); w.push(g, 38); assert.equal(g.s, 0); assert.equal(w.coins, 0); });
test('Walze folgt dem Weg um die Kehre und trifft nie doppelt', () => { const w = W({ fly: true }), t = w.tower(w.do({ a: 'build', type: 'nuss', x: 357, y: 321 })); up(w, t.id, [5, 0, 0]); const L = []; for (let i = 0; i < 30; i++) L.push(gel(w, 6, 420 - i * 12)); for (let i = 0; i < 45; i++) w.step(); const hit = L.filter(g => g.c < 6); assert.equal(hit.length, 22); assert.ok(hit.every(g => g.c === 2)); });
test('Fähigkeiten: Wartezeit, nur im Kampf, bleibt nach Verkauf bestehen', () => {
  const w = W(), id = w.do({ a: 'build', type: 'trommel', x: 357, y: 321 }); up(w, id, [0, 5, 0]); assert.equal(w.do({ a: 'abil', id: 'klang' }), false); for (let i = 0; i < 10; i++) gel(w, 6, 330 + i * 10); assert.ok(w.do({ a: 'abil', id: 'klang' })); assert.equal(w.do({ a: 'abil', id: 'klang' }), false); run(w, 2); assert.ok(w.cds.klang > 1000); w.do({ a: 'sell', id }); assert.equal(w.pend.length, 0); assert.ok(w.cds.klang > 1000);
  const v = W(), e = v.do({ a: 'build', type: 'eis', x: 850, y: 270 }); up(v, e, [0, 5, 0]); const g = gel(v, 6, 10); assert.ok(v.do({ a: 'abil', id: 'winter' })); run(v, 4.5); assert.equal(g.c, 2); assert.equal(v.storm, null);
});
test('Verkauf mitten in einer Serie entfernt alle ausstehenden Schüsse', () => { const w = W({ fly: true }), id = w.do({ a: 'build', type: 'nuss', x: 151, y: 228 }); up(w, id, [0, 5, 0]); const g = gel(w, 6, 150); w.step(); w.step(); assert.ok(w.pend.length); w.do({ a: 'sell', id }); assert.equal(w.pend.length, 0); assert.equal(g.res, 0); });
// Vorlage: 140 Leben/3.800 Rest und 144/2.341. Weniger Schichten ab Runde 36 bringen 633 Münzen weniger.
test('Vergleichspartien des Masterprompts', () => { const a = play(REF.nuss, { fly: false }), b = play(REF.knall, { fly: false }); assert.ok(a.won && b.won); assert.ok(Math.abs(a.lives - 140) <= 3 && Math.abs(a.left - 3166) <= 10, `${a.lives} ${a.left}`); assert.ok(Math.abs(b.lives - 144) <= 3 && Math.abs(b.left - 1708) <= 10); });
test('Ohne Affen und mit nur einem Nusswerfer verliert man', () => { assert.equal(play([]).won, false); const r = play([[1, ['b', 'nuss', 151, 228]]]); assert.equal(r.won, false); assert.ok(r.round >= 5, 'R' + r.round); });
test('Speichern und Laden ändert das Ergebnis nicht, Runde 41 gibt es nicht', () => {
  const full = play(REF.knall); assert.ok(full.won); assert.equal(full.w.do({ a: 'start' }), false); const L = World.load(JSON.parse(JSON.stringify(full.w.save()))); assert.equal(L.phase, 'won'); assert.equal(L.do({ a: 'start' }), false);
  const mk = re => { let w = new World({ coins: 6000 }); for (const [t, x, y] of [['nuss', 151, 228], ['trommel', 357, 321], ['eis', 556, 257], ['boeller', 630, 224]]) w.do({ a: 'build', type: t, x, y }); for (const id of [1, 2, 3, 4]) for (let i = 0; i < 3; i++) w.do({ a: 'up', id, path: 0 }); const H = []; for (let r = 1; r <= 40 && !w.over(); r++) { if (re && [10, 21, 31, 40].includes(r)) w = World.load(JSON.parse(JSON.stringify(w.save()))); w.do({ a: 'start' }); while (w.phase === 'fight') w.step(); H.push([w.round, w.coins, w.lives, w.popped, w.tick]); } return H; }; assert.deepEqual(mk(true), mk(false));
});
test('Offline-Liste: vollständig, jede Datei vorhanden', async () => {
  const fs = await import('node:fs'), root = new URL('../', import.meta.url), src = fs.readFileSync(new URL('sw.js', root), 'utf8'), L = [...src.match(/FILES\s*=\s*\[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1].replace(/^\.\//, '')).filter(Boolean); for (const f of L) assert.ok(fs.existsSync(new URL(f, root)), 'fehlt: ' + f);
  const walk = d => fs.readdirSync(new URL(d, root), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + e.name + '/') : [d + e.name]); for (const f of ['js/', 'css/', 'assets/', 'lib/'].flatMap(walk)) if (!/\.txt$/.test(f)) assert.ok(L.includes(f), 'nicht in FILES: ' + f);
});

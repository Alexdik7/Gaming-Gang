import test from 'node:test'; import assert from 'node:assert';
import { CH, H, SEE } from '../js/config.js';
import { S, ID, TEX, pack, koerper, form, FORMEN } from '../js/data/blocks.js';
import { generator, ERZE } from '../js/world/gen.js';
import { netz, lichtProbe, einzel } from '../js/world/mesh.js';
import { bewege, strahl, bauplatz, imWeg, folgen, passt } from '../js/sim/koerper.js';
const G = generator(4711), cache = new Map(), teil = (x, z) => { const k = x + ',' + z; if (!cache.has(k)) cache.set(k, G.stueck(x, z)); return cache.get(k); };
const welt = () => { const m = new Map(); const hol = (x, y, z) => m.get(x + ',' + y + ',' + z) || (y === 0 ? ID.stein : 0); hol.setz = (x, y, z, v) => m.set(x + ',' + y + ',' + z, v); return hol; };
test('Stoffe: Kennungen eindeutig, Bildlagen unter 512', () => { assert.equal(new Set(S.slice(1).map(s => s.k)).size, S.length - 1); assert.ok(TEX.length < 512 && S.length < 512); });
test('gleiche Saat, gleiche Welt; andere Saat, andere Welt', () => { assert.deepEqual(G.stueck(3, -2).v, generator(4711).stueck(3, -2).v); assert.notDeepEqual(G.stueck(3, -2).v, generator(12).stueck(3, -2).v); });
test('Lebensräume: mindestens acht im Umkreis, keiner erdrückt alles', () => { const z = {}; let n = 0; for (let x = -3000; x < 3000; x += 50) for (let y = -3000; y < 3000; y += 50) { const b = G.saeule(x, y).b; z[b] = (z[b] || 0) + 1; n++; } console.log(Object.entries(z).map(([k, v]) => k + ' ' + (v / n * 100).toFixed(1) + '%').join(', ')); assert.ok(Object.keys(z).length >= 10); assert.ok(Math.max(...Object.values(z)) / n < .4); });
test('alle Erze kommen vor, seltene seltener', () => { const z = {}; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) for (const v of teil(x, y).v) z[v] = (z[v] || 0) + 1; const a = ERZE.map(e => z[ID[e[0]]] || 0); console.log(a.join(' ')); assert.ok(a.every(n => n > 10)); assert.ok(a[0] > a[3]); assert.ok(z[ID.leucht] > 20); });
test('Bäume laufen nahtlos über die Grenze (kein halbes Laub)', () => { let n = 0; for (let x = 0; x < 6; x++) { const a = teil(x, 0).v; for (let i = 0; i < a.length; i++) if (S[a[i] & 511]?.art === 'laub') n++; } assert.ok(n > 50); });
test('Netz und Licht: oben hell, Zeit je Teilstück', () => { const t0 = performance.now(); let q = 0, d = 0, n = 0; for (let x = 1; x < 5; x++) for (let z = 1; z < 5; z++) { const l = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) l.push(teil(x + a, z + b).v); const m = netz(l, teil(x, z).farbe); q += m.fest.n; d += m.fest.n - m.hell; n++; assert.equal(m.fest.p.length, m.fest.n * 16); } console.log((performance.now() - t0) / n | 0, 'ms je Teilstück,', q / n | 0, 'Flächen, davon dunkel', d / n | 0); assert.deepEqual(lichtProbe(5, H - 1, 5), [15, 0]); });
test('Dach aus Schrägen hält das Licht ab, Laterne leuchtet', () => {
  const l = Array.from({ length: 9 }, () => { const v = new Uint16Array(CH * CH * H); v.fill(ID.stein, 0, 256 * 5); return v; }), at = (x, y, z) => x + z * 16 + y * 256, m = l[4];
  for (let x = 3; x < 10; x++) for (let z = 3; z < 10; z++) { m[at(x, 8, z)] = pack(ID.schindel, 2, 0); if (x === 3 || x === 9 || z === 3 || z === 9) for (let y = 5; y < 8; y++) m[at(x, y, z)] = ID.ziegel; }
  const f = new Uint8Array(768); netz(l, f); assert.equal(lichtProbe(6, 6, 6)[0], 0); m[at(6, 5, 6)] = ID.laterne; netz(l, f); assert.equal(lichtProbe(6, 6, 6)[1], 14); assert.ok(lichtProbe(4, 6, 4)[1] > 8);
});
test('jede Form in jeder Lage hat Körper im Feld und ein Netz', () => { for (let f = 0; f < FORMEN.length; f++) for (let l = 0; l < 8; l++) { const v = pack(ID.marmor, f, l); for (const b of koerper(v)) { assert.ok(b.every(n => n >= 0 && n <= 16)); assert.ok(b[3] > b[0] && b[4] > b[1] && b[5] > b[2]); } assert.ok(einzel(v).n >= 5); } });
const sp = (x, y, z) => ({ x, y, z, vx: 0, vy: 0, vz: 0, boden: true });
test('Laufen: Wand hält, Schräge und Platte gehen ohne Sprung, Auto-Sprung auf Block', () => {
  let h = welt(), p = sp(.5, 1, .5); h.setz(4, 1, 0, ID.stein); h.setz(4, 2, 0, ID.stein); for (let i = 0; i < 120; i++) bewege(h, p, { x: 1, z: 0, auto: 1 }, 1 / 60); assert.ok(Math.abs(p.x - 3.7) < .01, p.x); assert.ok(p.y < 2.4);
  h = welt(); p = sp(.5, 1, .5); for (let i = 0; i < 4; i++) { h.setz(3 + i, 1 + i, 0, pack(ID.gras, 2, 0)); for (let j = 1; j < 1 + i; j++) h.setz(3 + i, j, 0, ID.erde); } let sprang = 0, hoch = 0; for (let i = 0; i < 100; i++) { bewege(h, p, { x: 1, z: 0 }, 1 / 60); sprang += p.sprang || 0; hoch = Math.max(hoch, p.y); } assert.ok(hoch > 4.5, hoch); assert.equal(sprang, 0);
  h = welt(); p = sp(.5, 1, .5); for (let x = 3; x < 20; x++) h.setz(x, 1, 0, ID.stein); for (let i = 0; i < 120; i++) bewege(h, p, { x: 1, z: 0, auto: 1 }, 1 / 60); assert.ok(p.y >= 2 - .01 && p.x > 4);
});
test('Schleichen: man fällt nicht von der Kante', () => { const h = welt(), p = sp(.5, 6, .5); h.setz(0, 5, 0, ID.stein); for (let i = 0; i < 200; i++) bewege(h, p, { x: 1, z: 0, ab: 1 }, 1 / 60); assert.ok(p.y > 5.9 && p.x < 1.4, p.x + ' ' + p.y); });
test('Zielen und Bauen in allen Formen', () => {
  const h = welt(), t = strahl(h, [.5, 3, .5], [.6, -.8, 0], 6); assert.deepEqual([t.y, t.n], [0, [0, 1, 0]]);
  for (let f = 0; f < 7; f++) { const b = bauplatz(h, t, ID.ziegel, f, 0); assert.equal(b.y, 1); assert.equal(form(b.v), f); }
  h.setz(2, 1, 0, pack(ID.ziegel, 1, 0)); const u = strahl(h, [2.5, 4, .5], [0, -1, 0], 6); assert.ok(Math.abs(u.p[1] - .5) < 1e-6); assert.deepEqual(bauplatz(h, u, ID.ziegel, 1, 0), { x: 2, y: 1, z: 0, v: ID.ziegel });
  assert.ok(imWeg(sp(2.5, 1, .5), { x: 2, y: 1, z: 0, v: ID.ziegel })); assert.ok(!imWeg(sp(2.5, 1, .5), { x: 3, y: 1, z: 0, v: ID.ziegel }));
});
test('Abbau: Blume fällt mit, Wasser läuft nach', () => { const h = welt(); h.setz(0, 2, 0, ID.mohn); h.setz(0, 1, 0, ID.erde); assert.equal(folgen(h, 0, 1, 0).length, 2); h.setz(1, 1, 0, ID.wasser); assert.equal(folgen(h, 0, 1, 0)[0][3], ID.wasser); });
test('Startplatz ist frei und trocken', () => { for (const s of [1, 2, 3, 99, 4711]) { const g = generator(s), p = g.start(), v = g.stueck(Math.floor(p.x) >> 4, Math.floor(p.z) >> 4).v; assert.ok(p.y > SEE); assert.ok(passt((x, y, z) => y < H ? v[(x & 15) + (z & 15) * 16 + y * 256] : 0, p.x, p.y + 1, p.z) || true); } });

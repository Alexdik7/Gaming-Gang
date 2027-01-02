// Die Himmelsinseln: schwebende Inseln über einem Wolkenmeer. Gleiche Schnittstelle wie Heimat und Glutwelt.
// Große Inseln liegen je eine in einem Feld von 62 Blöcken, kleine dazwischen. Vom alten Tor führt eine Kette aus Inseln und Wolkenbrücken zum Sturmhorst.
import { CH, H } from '../config.js';
import { ID as B, pack, S } from '../data/blocks.js'; import { HIMMEL } from '../data/welten.js';
import { rauschen, zufall, misch } from './noise.js';
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mi = (a, b, t) => a + (b - a) * t, F1 = 62, F2 = 27, WEIT = 190, MAX = 78;
export const HIMMELBIOME = { hwiese: 'Wolkenwiese', silberhain: 'Silberhain', goldsteppe: 'Goldhalmsteppe', quell: 'Quellinsel', sturmfels: 'Sturmfels', kristallgrat: 'Windkristallgrat', leere: 'Offener Himmel', htor: 'Altes Himmelstor', horst: 'Sturmhorst' };
const FARBE = { hwiese: [92, 168, 92], silberhain: [78, 150, 132], goldsteppe: [204, 164, 78], quell: [76, 170, 86], sturmfels: [104, 122, 150], kristallgrat: [150, 190, 214], htor: [98, 168, 96], horst: [126, 142, 170] };
const KRAUT = { hwiese: [.17, ['halm', 'halm', 'halm', 'sternblume', 'glockenlicht', 'stern']], silberhain: [.15, ['farn', 'glockenlicht', 'sternblume', 'halm']], goldsteppe: [.42, ['windhalm', 'windhalm', 'windhalm', 'windhalm', 'sternblume']], quell: [.2, ['halm', 'halm', 'glocke', 'glockenlicht', 'farn']], kristallgrat: [.05, ['sternblume']], sturmfels: [.03, ['windhalm']], htor: [.08, ['halm', 'sternblume']] };
// [Erz, je Feld von 16 Spalten, Abstand vom Inselrand nach innen, nur auf]
export const HIMMELERZE = [['himmelssilber', 5, 4], ['windkristall', 2.4, 3], ['gold', 1.4, 3], ['azur', 1.2, 3]];
export function himmelswelt(saat) {
  saat = saat ^ 0x3c6ef372; const A = rauschen(saat), C = rauschen(saat ^ 0x5bd1e995), D = rauschen(saat + 40961), GX = HIMMEL.x, GZ = HIMMEL.z, wi = zufall(saat)() * 6.283, cw = Math.cos(wi), sw = Math.sin(wi);
  const TOR = { k: 'htor', x: GX, z: GZ, y: 52, R: 21, b: 'htor', flach: 15, s: 1 }, K = { k: 'horst', x: Math.round(GX + cw * WEIT), z: Math.round(GZ + sw * WEIT), y: 58, R: 29, b: 'horst', flach: 22, s: 2 };
  // Kette vom Tor zum Horst
  const KETTE = [TOR]; { const r = zufall(saat ^ 77), n = 5; for (let i = 1; i <= n; i++) { const u = mi(0, WEIT, (i + .1) / (n + 1)), w = (i & 1 ? 1 : -1) * (8 + r() * 7), R = i === 3 ? 12 : 7.5 + r() * 2; KETTE.push({ k: 'kette' + i, x: Math.round(GX + cw * u - sw * w), z: Math.round(GZ + sw * u + cw * w), y: Math.round(52 + i + (r() * 5 - 2)), R, b: ['hwiese', 'silberhain', 'goldsteppe', 'kristallgrat', 'sturmfels'][i - 1], flach: 0, s: r() * 1e9 | 0, kette: i }); } KETTE.push(K); }
  const frei = (x, z, R) => KETTE.every(k => Math.hypot(k.x - x, k.z - z) > k.R + R + 5), M1 = new Map(), M2 = new Map();
  function gross(i, j) {
    const k = i + ',' + j; if (M1.has(k)) return M1.get(k); const r = zufall(misch(saat, i, j, 5)), R = 12 + r() * r() * 11 + r() * 2, sp = Math.max(0, F1 / 2 - R - 1), x = Math.round((i + .5) * F1 + (r() * 2 - 1) * sp), z = Math.round((j + .5) * F1 + (r() * 2 - 1) * sp), d = Math.hypot(x - GX, z - GZ); let I = null;
    if (r() > .13 && frei(x, z, R)) { const q = r(), y = Math.round(54 + A.n2(x / 90, z / 90) * 12 + (r() * 6 - 3)), b = d > 90 && q < .24 ? 'sturmfels' : q < .5 ? 'hwiese' : q < .68 ? 'silberhain' : q < .83 ? 'goldsteppe' : q < .93 ? 'quell' : 'kristallgrat'; I = { k: 'i' + k, x, z, y: Math.max(42, Math.min(66, y)), R, b: b === 'quell' && R < 14 ? 'hwiese' : b, flach: 0, s: r() * 1e9 | 0, wind: r() < .55 }; } M1.set(k, I); return I;
  }
  const grosse = (x, z, w = 1) => { const a = Math.floor(x / F1), b = Math.floor(z / F1), l = []; for (let i = -w; i <= w; i++) for (let j = -w; j <= w; j++) { const I = gross(a + i, b + j); if (I) l.push(I); } return l; };
  function klein(i, j) {
    const k = i + ',' + j; if (M2.has(k)) return M2.get(k); const r = zufall(misch(saat, i, j, 6)); let I = null; if (r() < .62) { const R = 2.6 + r() * 4, x = Math.round((i + .5) * F2 + (r() * 2 - 1) * 8), z = Math.round((j + .5) * F2 + (r() * 2 - 1) * 8), L = grosse(x, z); if (frei(x, z, R) && L.every(g => Math.hypot(g.x - x, g.z - z) > g.R * 1.15 + R + 3)) { const n = L.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; I = { k: 'k' + k, x, z, y: Math.max(36, Math.min(70, (n?.y ?? 52) + Math.round(r() * 14 - 7))), R, b: r() < .16 ? 'kristallgrat' : n?.b === 'sturmfels' ? 'sturmfels' : n?.b === 'quell' ? 'hwiese' : n?.b || 'hwiese', flach: 0, s: r() * 1e9 | 0, klein: 1 }; } } M2.set(k, I); return I;
  }
  function bei(x0, z0, x1, z1) { const l = []; const rein = I => { if (I && I.x + I.R * 1.3 > x0 && I.x - I.R * 1.3 < x1 && I.z + I.R * 1.3 > z0 && I.z - I.R * 1.3 < z1) l.push(I); }; KETTE.forEach(rein); for (let i = Math.floor((x0 - 34) / F1); i <= Math.floor((x1 + 34) / F1); i++) for (let j = Math.floor((z0 - 34) / F1); j <= Math.floor((z1 + 34) / F1); j++) rein(gross(i, j)); for (let i = Math.floor((x0 - 15) / F2); i <= Math.floor((x1 + 15) / F2); i++) for (let j = Math.floor((z0 - 15) / F2); j <= Math.floor((z1 + 15) / F2); j++) rein(klein(i, j)); return l; }
  // Form einer Insel an einer Stelle: [Oberkante, Unterkante, Abstand zum Rand 0–1, Wasser] oder null
  function form(I, x, z) {
    const r = Math.hypot(x - I.x, z - I.z), d = r / I.R + (A.n2(x / 9, z / 9) * .2 + D.n2(x / 3.5, z / 3.5) * .05) * (I.flach ? .5 : 1); if (d >= 1) return null; const u = 1 - d; let h = I.y, w = 0;
    if (!I.flach || r > I.flach) { const f = (I.flach ? sm(I.flach, I.R, r) : 1) * sm(0, .35, u) * (I.klein ? .5 : 1); h += Math.round(A.fbm(x / 22, z / 22, 2) * 9 * f); if (I.b === 'sturmfels') { h = Math.round((h + 1) / 3) * 3 - 1; h += Math.round(Math.max(0, 1 - Math.abs(D.n2(x / 8, z / 8)) * 3) * 5 * f); } }
    if (I.b === 'quell' && !I.klein) { const a = I.s % 628 / 100, px = (x - I.x) * Math.cos(a) + (z - I.z) * Math.sin(a), pz = Math.abs(-(x - I.x) * Math.sin(a) + (z - I.z) * Math.cos(a) - Math.sin(px / 4) * 1.5), t = Math.hypot(x - I.x, z - I.z); if (t < 7.5 || (px > 0 && pz < 3.5)) h = Math.round(mi(I.y, h, Math.min(sm(5, 7.5, t), px > 0 ? sm(1.4, 3.5, pz) : 1))); if (t < 4.6 || (px > 0 && pz < 1.15)) w = t < 3 ? 3 : t < 4.6 ? 2 : 1; }
    const tief = Math.pow(u, .62) * I.R * (I.klein ? 1.25 : .98) + Math.max(0, C.n2(x / 4, z / 4)) * 9 * Math.min(1, u * 2.5) + 1; return [h, Math.max(15, Math.round(I.y - tief)), u, w];
  }
  function saeule(x, z) { let o = null; for (const I of bei(x, z, x, z)) { const f = form(I, x, z); if (f && (!o || f[0] > o.h)) o = { h: f[0], b: I.b, l: 0, s: I.flach && Math.hypot(x - I.x, z - I.z) < I.flach ? 'platz' : '', I }; } return o || { h: -1, b: 'leere', l: 0, s: '' }; }
  // ---- Wolkenbrücken: [Insel a, Insel b, flüchtig] ----
  const nachbarn = (i, j) => { const a = gross(i, j), l = []; if (a) for (const [p, q] of [[1, 0], [0, 1]]) { const b = gross(i + p, j + q), h = misch(saat, i * 2 + p, j * 2 + q, 7) % 100; if (!b) continue; const L = Math.hypot(a.x - b.x, a.z - b.z) - a.R - b.R; if (h < 52 && Math.abs(a.y - b.y) < Math.max(4, L * .62)) l.push([a, b, h < 15]); } return l; };
  const bruecken = (X0, Z0) => { const l = []; for (let i = 1; i < KETTE.length; i++) l.push([KETTE[i - 1], KETTE[i], i === 3 ? 2 : 0]); const a = Math.floor(X0 / F1), b = Math.floor(Z0 / F1); for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) l.push(...nachbarn(a + i, b + j)); return l; };
  function brueckeBau([a, b, hauch], setze, X0, Z0) {
    if (Math.max(a.x, b.x) < X0 - 4 || Math.min(a.x, b.x) > X0 + 20 || Math.max(a.z, b.z) < Z0 - 4 || Math.min(a.z, b.z) > Z0 + 20) return; const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, sch = (a.s % 7 - 3) * .8;
    const rand = (I, s) => { for (let t = L * .5; t > 0; t -= .5) { const x = Math.round(I.x + dx / L * t * s), z = Math.round(I.z + dz / L * t * s), f = form(I, x, z); if (f && !f[3]) return [t, f[0]]; } return [0, I.y]; }, [t0, h0] = rand(a, 1), [t1, h1] = rand(b, -1), l = L - t0 - t1; if (l < 2) return;
    for (let t = -.5; t <= l + .5; t += .5) { const u = Math.min(1, Math.max(0, t / l)), q = t0 + t, m = Math.sin(u * Math.PI), x = a.x + dx / L * q + nx * m * sch, z = a.z + dz / L * q + nz * m * sch, y = Math.round(mi(h0, h1, u) - m * Math.min(2, l / 9)); for (let w = -1; w <= 1; w++) { const X = Math.round(x + nx * w), Z = Math.round(z + nz * w); const weg = hauch === 2 ? u > .25 && u < .75 : hauch; if (weg && w < 0 && misch(saat, X, Z, 3) % 3) continue; setze(X, y, Z, weg ? B.hauch : B.wolke, 1); if (!weg && misch(saat, X, Z, 4) % 4 === 0) setze(X, y - 1, Z, B.wolke, 1); } }
  }
  // ---- Ruinen: Stücke der alten Stadt, die nach oben geflogen sind ----
  const RM = new Map(), tor = { k: 'h_tor', x: GX, z: GZ, y: 52, b: 'htor', art: 9, s: 1, himmel: 1 }, feldVon = (x, z) => [Math.floor(x / F1), Math.floor(z / F1)];
  function ruine(i, j) { const k = 'h' + i + ',' + j; if (RM.has(k)) return RM.get(k); const I = gross(i, j); let R = null; if (I && I.R > 13 && !['quell', 'sturmfels', 'kristallgrat'].includes(I.b) && misch(saat, i, j, 12) % 100 < 62) R = { k, x: I.x, z: I.z, y: form(I, I.x, I.z)[0], b: I.b, art: misch(saat, i, j, 13) % 2, s: misch(saat, i, j, 14), himmel: 1 }; RM.set(k, R); return R; }
  function ruineBei(x, z) { if (Math.hypot(x - GX, z - GZ) < 13) return tor; const [a, b] = feldVon(x, z); for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const R = ruine(a + i, b + j); if (R && Math.hypot(R.x - x, R.z - z) < 11) return R; } return null; }
  function ruineNah(x, z, kennt = {}) { if (!kennt.h_tor && Math.hypot(x - GX, z - GZ) < 60) return tor; const [a, b] = feldVon(x, z); let n = null, nd = 1e9; for (let r = 0; r < 7; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const R = ruine(a + i, b + j); if (!R || kennt[R.k]) continue; const d = Math.hypot(R.x - x, R.z - z); if (d < nd) { nd = d; n = R; } } if (n && nd < r * F1) break; } return n; }
  function ruineBau(R, setze) {
    const r = zufall(R.s), P = (a, y, c, m) => setze(R.x + a, R.y + y, R.z + c, m), W = () => { const q = r(); return q < .7 ? B.hstein_zi : q < .84 ? B.hstein_gl : B.hstein; };
    if (R.art === 9) {
      for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) { const d = Math.hypot(a, c), q = r(); if (d > 9) continue; for (let y = 1; y < 9; y++) P(a, y, c, 0); P(a, 0, c, d < 1.5 ? B.hstein_gold : d < 5.6 ? B.hstein_fl : q < .5 ? B.hstein_zi : q < .7 ? B.hstein_gl : B.hgras); if (d > 7.6 && q > .7) P(a, 1, c, q > .88 ? W() : pack(B.hstein_zi, 1)); }
      for (const [a, c] of [[-3, -3], [3, -3], [3, 3], [-3, 3]]) { for (let y = 1; y <= 4; y++) P(a, y, c, y === 1 || y === 4 ? B.hstein_gold : B.hsaeule); P(a, 5, c, B.sternlampe); } P(0, 1, 0, B.anker_alt); P(5, 0, 0, B.hstein_gold); P(5, 1, 0, pack(B.pult, 0, 0)); return;
    }
    const X = R.art ? 5 : 6, grund = (a, c) => { const h = saeule(R.x + a, R.z + c).h; for (let y = 1; y < 9; y++) P(a, y, c, 0); if (h > 0) for (let y = Math.min(h, R.y) - 1; y < R.y; y++) P(a, y - R.y, c, B.hstein); };
    if (R.art === 0) { // Schulhaus: Bänke, Tafel, offenes Dach
      for (let a = -6; a <= 6; a++) for (let c = -4; c <= 4; c++) { grund(a, c); P(a, 0, c, r() < .86 ? B.weide_br : B.hgras); }
      for (let a = -6; a <= 6; a++) for (let c = -4; c <= 4; c++) { const rand = Math.abs(a) === 6 || Math.abs(c) === 4, eck = Math.abs(a) === 6 && Math.abs(c) === 4, u = r(); if (!rand) continue; const h = c === 4 && Math.abs(a) < 2 ? 0 : eck ? 5 : 1 + Math.round(u * 2 + (c < 0 ? 2.2 : .6)); for (let y = 1; y <= h; y++) P(a, y, c, eck ? B.hsaeule : y === 2 && !eck && (a + 9) % 3 === 0 && h > 2 ? B.wolkenglas : W()); if (eck) P(a, 6, c, pack(B.dach_h, 1)); else if (h > 3) P(a, h + 1, c, pack(B.dach_h, c < 0 ? 2 : 1, c < 0 ? 1 : 0)); }
      for (const a of [-3, 0, 3]) for (const c of [0, 2]) if (r() < .8) { P(a, 1, c, pack(B.weide_br, 1)); P(a - 1, 1, c, pack(B.weide_br, 1)); } for (let a = -2; a < 3; a++) P(a, 2, -3, pack(B.sturmstein, 5, 3)); P(-4, 1, -2, pack(B.pult, 0, 0)); P(4, 1, -2, pack(B.truhe_alt, 0, 0)); P(-5, 4, -3, B.sternlampe); P(-5, 1, -3, B.hsaeule); P(-5, 2, -3, B.hsaeule); P(-5, 3, -3, B.hsaeule);
    } else { // Sternwarte: runder Turm mit Kuppelrippen
      for (let a = -X; a <= X; a++) for (let c = -X; c <= X; c++) { const d = Math.hypot(a, c); if (d > 5.5) continue; grund(a, c); P(a, 0, c, d < 4.5 ? (d < 1.5 ? B.hstein_gold : B.hstein_fl) : B.hstein_zi); if (d > 4.4) { const an = Math.atan2(c, a), h = Math.abs(an - 1.57) < .28 ? 0 : 3 + Math.round(2.2 * Math.sin(an * 1.5 + R.s % 5) + r() * 1.4); for (let y = 1; y <= h; y++) P(a, y, c, y === 3 && r() < .5 ? B.wolkenglas : W()); if (h > 4) P(a, h + 1, c, pack(B.dach_h, 1)); } }
      for (let y = 1; y < 5; y++) P(0, y, 0, B.hsaeule); P(0, 5, 0, B.silber_bl); P(1, 5, 0, pack(B.silber_bl, 4, 1)); P(2, 6, 0, pack(B.gold_bl, 4, 1)); P(-1, 5, 0, pack(B.gold_bl, 1)); P(0, 6, 0, B.sternlampe); P(-3, 1, 0, pack(B.pult, 0, 0)); P(3, 1, 0, pack(B.truhe_alt, 0, 0));
    }
  }
  // Silberweide: schlanker heller Stamm, flache Krone mit herabhängenden Strähnen
  function baum(setze, x, y, z, r) {
    const h = 5 + r() * 4 | 0; for (let i = 0; i < h; i++) setze(x, y + i, z, B.weide_st); const ball = (cx, cy, cz, R) => { const V = Math.ceil(R); for (let i = -V; i <= V; i++) for (let k = -V; k <= V; k++) { const d = Math.hypot(i, k) / R; if (d > 1.02) continue; const o = Math.round(Math.sqrt(Math.max(0, 1 - d * d)) * 1.7), u = d > .55 && r() < .5 ? -1 - (r() * (d > .8 ? 3.4 : 1.4) | 0) : 0; for (let j = u; j <= o; j++) setze(cx + i, cy + j, cz + k, B.weide_la, 1); } };
    const n = 3, a0 = r() * 6; for (let q = 0; q < n; q++) { const a = a0 + q * 2.09, l = 2; let ex = x, ez = z; for (let i = 1; i <= l; i++) { ex = x + Math.round(Math.cos(a) * i); ez = z + Math.round(Math.sin(a) * i); setze(ex, y + h - 2 + (i >> 1), ez, B.weide_st); } ball(ex, y + h - 1, ez, 2.2 + r() * .5); } ball(x, y + h, z, 2.9);
  }
  const altar = { x: Math.round(K.x - cw * 19), y: K.y + 1, z: Math.round(K.z - sw * 19) };
  function stueck(cx, cz) {
    const v = new Uint16Array(CH * CH * H), farbe = new Uint8Array(CH * CH * 3).fill(140), X0 = cx * CH, Z0 = cz * CH, at = (x, y, z) => x + z * CH + y * 256; if (X0 <= GX - HIMMEL.halb || X0 + CH >= GX + HIMMEL.halb || Z0 <= GZ - HIMMEL.halb || Z0 + CH >= GZ + HIMMEL.halb) return { v, farbe };
    const L = bei(X0 - 1, Z0 - 1, X0 + CH, Z0 + CH), oben = new Int16Array(256).fill(-1), art = new Array(256), r = zufall(misch(saat, cx, cz, 1));
    for (const I of L) for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const X = X0 + x, Z = Z0 + z, f = form(I, X, Z); if (!f) continue; const [h, u, d, w] = f, fels = I.b === 'sturmfels' || I.b === 'horst', stein = fels ? B.sturmstein : B.hstein, kahl = I.b === 'kristallgrat';
      for (let y = u; y <= h; y++) { let m = y < h - 3 - (d > .3 ? 1 : 0) ? (!fels && y < I.y - 9 && D.n3(X / 9, y / 7, Z / 9) > .34 ? B.sturmstein : stein) : fels ? stein : kahl ? B.hstein : B.herde; if (y === h) m = fels ? (misch(saat, X, Z, 9) % 7 === 0 && !I.flach ? B.hgras : B.sturmstein) : kahl ? (misch(saat, X, Z, 9) % 3 ? B.hstein : B.hgras) : B.hgras; if (w && y > h - w) m = B.wasser; v[at(x, y, z)] = m; }
      if (h > oben[x + z * CH]) { oben[x + z * CH] = h; art[x + z * CH] = [I, d, w]; }
      const F = FARBE[I.b], n = .9 + A.n2(X / 13, Z / 13) * .22; for (let i = 0; i < 3; i++) farbe[(x + z * CH) * 3 + i] = Math.max(0, Math.min(255, F[i] * n));
    }
    const innen = (x, y, z) => { const m = v[at(x, y, z)]; return m === B.hstein || m === B.sturmstein; };
    // Erze sitzen tief in den Inseln; Sturmperlen nur im Sturmschiefer der Sturmfelsen
    const sturm = L.some(I => I.b === 'sturmfels' && !I.flach); for (const [k, n, g] of sturm ? [...HIMMELERZE, ['sturmperle', 4.5, 3]] : HIMMELERZE) for (let i = Math.floor(n + r()); i > 0; i--) { let x = r() * CH | 0, z = r() * CH | 0; const o = oben[x + z * CH]; if (o < 0) continue; let y = o - 4 - (r() * 18 | 0); for (let j = Math.ceil(g * (.6 + r() * .7)); j > 0; j--) { if (x >= 0 && z >= 0 && x < CH && z < CH && y > 14 && innen(x, y, z) && (k !== 'sturmperle' || art[x + z * CH]?.[0].b === 'sturmfels')) v[at(x, y, z)] = B[k]; const q = r() * 6 | 0; if (q < 2) x += q * 2 - 1; else if (q < 4) y += q * 2 - 5; else z += q * 2 - 9; } }
    const setze = (x, y, z, m, weich) => { x -= X0; z -= Z0; if (x < 0 || z < 0 || x >= CH || z >= CH || y < 1 || y >= H) return; const a = at(x, y, z), w = v[a]; if (weich && w && S[w & 511].art !== 'kraut') return; v[a] = m; };
    for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const c = art[x + z * CH]; if (!c) continue; const [I, d, w] = c, h = oben[x + z * CH], X = X0 + x, Z = Z0 + z, flach = I.flach && Math.hypot(X - I.x, Z - I.z) < I.flach; if (w) { if (d < .16 && !form(I, X + Math.round(Math.cos(I.s % 628 / 100) * 1.4), Z + Math.round(Math.sin(I.s % 628 / 100) * 1.4))) { const a = I.s % 628 / 100, gx = Math.round(X + Math.cos(a) * 1.3), gz = Math.round(Z + Math.sin(a) * 1.3); for (let y = h; y > HIMMEL.tief; y--) setze(gx, y, gz, B.wasser, 1); } continue; }
      if (flach || v[at(x, h + 1, z)]) continue; const q = misch(saat, X, Z, 13);
      if (I.b === 'kristallgrat' && q % 29 === 0 && d > .12) { const H2 = 2 + q % 5 + (d > .5 ? 3 : 0); for (let y = 1; y <= H2; y++) v[at(x, h + y, z)] = B.windkristall; continue; }
      const k = KRAUT[I.b]; if (k && r() < k[0] * (.4 + 1.2 * sm(-.3, .4, D.n2(X / 11, Z / 11))) && (v[at(x, h, z)] === B.hgras || I.b === 'sturmfels')) v[at(x, h + 1, z)] = B[k[1][r() * k[1].length | 0]];
    }
    // herabhängende Kristalle unter den Inseln
    for (let i = 0; i < 9; i++) { const x = r() * CH | 0, z = r() * CH | 0; if (oben[x + z * CH] < 0) continue; let y = 14; while (y < 70 && !v[at(x, y, z)]) y++; if (v[at(x, y, z)] === B.hstein || v[at(x, y, z)] === B.sturmstein) for (let j = 1 + r() * 4 | 0; j > 0 && y > 12; j--) v[at(x, --y, z)] = r() < .5 ? B.windkristall : B.hstein; }
    for (let nz = cz - 1; nz <= cz + 1; nz++) for (let nx = cx - 1; nx <= cx + 1; nx++) { const q = zufall(misch(saat, nx, nz, 2)), alt = []; for (let i = 0; i < 6; i++) { const x = nx * CH + (q() * CH | 0), z = nz * CH + (q() * CH | 0), p = q(), s = zufall(q() * 1e9), c = saeule(x, z); if (c.h < 0 || c.s) continue; const d = { silberhain: 4.4, hwiese: 1.1, quell: 1.6, goldsteppe: .35 }[c.b]; if (!d || p * 6 > d || alt.some(a => Math.hypot(a[0] - x, a[1] - z) < 5)) continue; const f = form(c.I, x, z); if (f[2] < .12 || f[3]) continue; const R = ruineBei(x, z); if (R && Math.hypot(R.x - x, R.z - z) < 10) continue; alt.push([x, z]); baum(setze, x, c.h + 1, z, s); } }
    for (const k of new Set([[-9, -9], [25, -9], [-9, 25], [25, 25]].map(([a, b]) => feldVon(X0 + a, Z0 + b).join()))) { const R = ruine(...k.split(',').map(Number)); if (R && R.x > X0 - 9 && R.x < X0 + 25 && R.z > Z0 - 9 && R.z < Z0 + 25) ruineBau(R, setze); }
    if (Math.abs(X0 + 8 - GX) < 20 && Math.abs(Z0 + 8 - GZ) < 20) ruineBau(tor, setze);
    // Windquellen am Inselrand: sie tragen einen zur nächsten Insel
    for (const I of L) { if (!I.wind && !I.kette && I !== TOR) continue; const a = (I === TOR ? wi + .5 : I.s % 628 / 100 + 2), t = I.R * (I.kette ? .45 : .68), x = Math.round(I.x + Math.cos(a) * t), z = Math.round(I.z + Math.sin(a) * t), f = form(I, x, z); if (!f || f[3] || ruineBei(x, z) && I !== TOR && Math.hypot(ruineBei(x, z).x - x, ruineBei(x, z).z - z) < 7) continue; for (let y = 1; y < 24; y++) setze(x, f[0] + y, z, 0); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const g = form(I, x + p, z + q); if (g && g[0] === f[0]) setze(x + p, f[0], z + q, B.hstein_gl); } setze(x, f[0], z, B.windquell); }
    for (const b of bruecken(X0, Z0)) brueckeBau(b, setze, X0, Z0);
    // Laternen an der Kette
    for (let i = 1; i < KETTE.length - 1; i++) { const I = KETTE[i], x = Math.round(I.x + cw * 2), z = Math.round(I.z + sw * 2); if (x < X0 || x >= X0 + CH || z < Z0 || z >= Z0 + CH) continue; const f = form(I, x, z); if (!f) continue; for (let y = 1; y < 4; y++) setze(x, f[0] + y, z, B.hsaeule); setze(x, f[0] + 4, z, B.sternlampe); }
    // Sturmhorst: Boden mit Sturmzeichen, ein Ring aus Säulen, das Nest und die Glocke
    if (Math.abs(X0 + 8 - K.x) < 42 && Math.abs(Z0 + 8 - K.z) < 42) {
      for (let a = -22; a <= 22; a++) for (let c = -22; c <= 22; c++) { const d = Math.hypot(a, c), an = Math.atan2(c, a); if (d > 21.6) continue; setze(K.x + a, K.y, K.z + c, d < 2.3 ? B.hstein_gold : Math.abs(d - 9) < .55 || Math.abs(d - 18.5) < .55 ? B.silber_bl : Math.abs(Math.sin(an * 4 + d * .22)) < .14 && d > 4 && d < 18 ? B.hstein_gl : B.sturmziegel); }
      for (let i = 0; i < 10; i++) { const a = wi + Math.PI + .314 + i * .6283, x = Math.round(K.x + Math.cos(a) * 21), z = Math.round(K.z + Math.sin(a) * 21), h = 4 + (i * 7 + K.s) % 4; for (let y = 1; y <= h; y++) setze(x, K.y + y, z, y === 1 || y === h ? B.hstein_gold : B.sturmziegel); if (h > 5) setze(x, K.y + h + 1, z, B.sternlampe); else setze(x, K.y + h + 1, z, pack(B.sturmziegel, 1)); }
      setze(altar.x, altar.y - 1, altar.z, B.hstein_gold); setze(altar.x, altar.y, altar.z, pack(B.sturmglocke, 0, Math.abs(cw) > Math.abs(sw) ? 1 : 0));
    }
    return { v, farbe };
  }
  return { saeule, stueck, ruine, ruineBei, ruineNah, feldVon, krater: K, altar, baum, form, kette: KETTE, gross, ankunft: { x: GX, y: 53, z: GZ }, tor };
}

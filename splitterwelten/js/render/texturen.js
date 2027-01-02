// Alle Oberflächen werden gemalt: 32×32, nahtlos. Deckkraft 255 = Farbe gilt, ~190 = bekommt Wiesenfarbe, 0 = Loch
import { TEX } from '../data/blocks.js';
import { zufall, textSaat } from '../world/noise.js';
export const G = 32;
const hex = h => [h >> 16, h >> 8 & 255, h & 255];
class Bild {
  constructor(n) { this.r = zufall(textSaat(n)); this.d = new Uint8Array(G * G * 4); }
  p(x, y, c, a = 255) { x = (x % G + G) % G; y = (y % G + G) % G; const o = (x + y * G) * 4; for (let i = 0; i < 3; i++) this.d[o + i] = Math.max(0, Math.min(255, c[i])); this.d[o + 3] = a; }
  g(x, y) { const o = ((x % G + G) % G + ((y % G + G) % G) * G) * 4; return [this.d[o], this.d[o + 1], this.d[o + 2], this.d[o + 3]]; }
  hell(x, y, f) { const c = this.g(x, y); this.p(x, y, [c[0] * f, c[1] * f, c[2] * f], c[3]); }
  rausch(n) { const t = Array.from({ length: n * n }, () => this.r()), q = G / n; return (x, y) => { x = ((x % G + G) % G) / q; y = ((y % G + G) % G) / q; const X = x | 0, Y = y | 0, s = a => a * a * (3 - 2 * a), u = s(x - X), v = s(y - Y), k = (a, b) => t[a % n + b % n * n]; return (k(X, Y) * (1 - u) + k(X + 1, Y) * u) * (1 - v) + (k(X, Y + 1) * (1 - u) + k(X + 1, Y + 1) * u) * v; }; }
  // gemalte Fläche: mehrere Tonstufen einer Palette
  flaeche(pal, { a = 4, b = 8, fein = .22, zieh = 1, alpha = 255 } = {}) { const P = pal.map(hex), n = this.rausch(a), m = this.rausch(b), f = this.rausch(16); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const v = n(x, y * zieh) * .45 + m(x, y * zieh) * .35 + f(x, y * zieh) * .2 + (this.r() - .5) * fein, i = Math.max(0, Math.min(P.length - 1, Math.floor((v - .2) / .6 * P.length))); this.p(x, y, P[i], alpha); } return this; }
  steine(h, br, versatz, fuge, hoch = 1.14, tief = .8) { for (let y = 0; y < G; y++) { const r = y / h | 0, o = r % 2 * versatz; for (let x = 0; x < G; x++) { const X = (x + o) % br, Y = y % h; if (X === br - 1 || Y === h - 1) this.p(x, y, hex(fuge)); else if (Y === 0 || X === 0) this.hell(x, y, hoch); else if (Y === h - 2 || X === br - 2) this.hell(x, y, tief); } } return this; }
  // unregelmäßige Steine (Zellen)
  zellen(n, fuge, staerke = 1.5, kontrast = 1) { const p = Array.from({ length: n }, () => [this.r() * G, this.r() * G, .84 + this.r() * .32]); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { let a = 99, b = 99, k = 1, rx = 0, ry = 0; for (const q of p) { let dx = Math.abs(x - q[0]), dy = Math.abs(y - q[1]); const sx = x - q[0], sy = y - q[1]; dx = Math.min(dx, G - dx); dy = Math.min(dy, G - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; k = q[2]; rx = Math.abs(sx) > 16 ? -sx : sx; ry = Math.abs(sy) > 16 ? -sy : sy; } else if (d < b) b = d; } if (b - a < staerke) fuge == null ? this.hell(x, y, .72) : this.p(x, y, hex(fuge)); else this.hell(x, y, 1 + (k * (1 - (rx + ry) * .014) - 1) * kontrast); } return this; }
  kristall(farben, n, gross = 5) { for (let i = 0; i < n; i++) { const x = this.r() * G | 0, y = this.r() * G | 0, h = 2 + this.r() * gross | 0, w = 1 + h * .45 | 0; for (let j = -h; j <= h; j++) { const b = Math.round(w * (1 - Math.abs(j) / (h + .5))); for (let k = -b; k <= b; k++) this.p(x + k + (j >> 2), y + j, hex(k < 0 ? farben[0] : k === 0 ? farben[1] : farben[2])); } this.hell(x + (h >> 2) + 1, y + h, .6); } return this; }
  linie(x, y, a, l, c, al = 255) { c = hex(c); for (let i = 0; i < l; i++) { const X = Math.round(x), Y = Math.round(y); if (Y >= 0 && Y < G && X >= 0 && X < G) this.p(X, Y, c, al); x += Math.cos(a); y += Math.sin(a); } }
}
const stein = [0x62666f, 0x70747d, 0x7e828a, 0x8b9096, 0x9a9ea2], tief = [0x2c2d3d, 0x36374a, 0x414257, 0x4d4e64], erde = [0x5a3f2c, 0x6a4b34, 0x7a583d, 0x886548];
const M = {};
const kante = (b, pal, tint) => { // Bewuchs hängt weit über die Erde
  const n = b.rausch(8), P = pal.map(hex); for (let x = 0; x < G; x++) { const t = 15 + n(x, 3) * 13 | 0; for (let y = 0; y < t; y++) b.p(x, y, P[Math.min(P.length - 1, b.r() * P.length | 0)], tint ? 190 : 255); b.hell(x, t, .7); } };
const gruen = [0xb4b4b4, 0xcacaca, 0xdedede, 0xf0f0f0];
M.urfels = b => b.flaeche([0x14131c, 0x1e1c2a, 0x2a2738, 0x3a3550]).zellen(7, 0x0c0b12);
M.stein = b => b.flaeche(stein.slice(0, 4), { fein: .1 }).zellen(6, null, .9, .42);
M.tief = b => b.flaeche(tief, { fein: .12 }).zellen(9, null, .9, .6);
M.erde = b => { b.flaeche(erde); for (let i = 0; i < 9; i++) { const x = b.r() * G | 0, y = b.r() * G | 0; b.p(x, y, hex(0xa58562)); b.p(x + 1, y, hex(0x94765a)); b.hell(x, y + 1, .75); } };
M.gras = b => { b.flaeche(gruen, { alpha: 190 }); for (let i = 0; i < 60; i++) { const x = b.r() * G | 0, y = b.r() * G | 0, h = b.r() < .5 ? 1.12 : .84; b.hell(x, y, h); b.hell(x, y + 1, h); b.hell(x + (b.r() < .5 ? 1 : 0), y + 2, h); } };
M.gras_s = b => { M.erde(b); kante(b, gruen, 1); };
M.schnee = b => b.flaeche([0xd6e3f0, 0xe4edf6, 0xf0f5fa, 0xfafcff], { fein: .1 });
M.schnee_s = b => { M.erde(b); kante(b, [0xdfe9f3, 0xeef4fa, 0xf9fbff]); };
const sand = [0xd3b57c, 0xdec28a, 0xe8cf9a, 0xf0dbab];
M.sand = b => { b.flaeche(sand, { fein: .2 }); const n = b.rausch(4); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if ((y + Math.round(n(x, y) * 7)) % 8 === 0) b.hell(x, y, .92); };
M.sandstein = b => b.flaeche([0xcaa468, 0xd5b177, 0xe0be86], { fein: .1 }).steine(32, 32, 0, 0xb08c55);
M.sandstein_s = b => { b.flaeche([0xc79f64, 0xd3ae74, 0xdfbc85], { a: 2, fein: .1 }); for (const y of [6, 7, 15, 24, 25]) for (let x = 0; x < G; x++) b.hell(x, y, y % 2 ? .82 : 1.1); };
M.kies = b => b.flaeche([0x77746f, 0x8b8780, 0x9f9a92, 0xb0aaa0]).zellen(34, 0x5c5954, 1);
M.moor = b => b.flaeche([0x39382a, 0x454431, 0x53523a, 0x5d6a3c, 0x6c7c45]);
M.moor_s = b => { b.flaeche([0x33291f, 0x3f3327, 0x4b3e2f]); kante(b, [0x53523a, 0x5d6a3c, 0x6c7c45]); };
M.lehm = b => b.flaeche([0x93796b, 0xa38979, 0xb29888], { a: 2, fein: .08 });
M.eis = b => { b.flaeche([0x9dcdea, 0xafd9f0, 0xc4e5f6], { a: 2, fein: .06 }); for (let i = 0; i < 6; i++) b.linie(b.r() * G, b.r() * G, .5 + b.r(), 7 + b.r() * 9, 0xe9f7ff); };
M.wasser = b => b.flaeche([0x3f8fae, 0x4b9dbb]);
const rinde = (pal, zart) => b => { const n = b.rausch(16), P = pal.map(hex); for (let x = 0; x < G; x++) for (let y = 0; y < G; y++) { const v = n(x, (y / 5 | 0) * 2) * .7 + b.r() * .3; b.p(x, y, P[Math.min(P.length - 1, v * P.length | 0)]); } for (let i = 0; i < (zart || 7); i++) { const x = b.r() * G | 0, y = b.r() * G | 0, l = 6 + b.r() * 12; for (let j = 0; j < l; j++) { b.hell(x, y + j, .68); b.hell(x + 1, y + j, 1.15); } } };
const jahre = (pal, rd) => b => { const P = pal.map(hex), n = b.rausch(4); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const d = Math.hypot(x - 15.5, y - 15.5) + n(x, y) * 3; b.p(x, y, Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5)) > 13.4 ? hex(rd) : P[(d / 2.1 | 0) % P.length]); } };
const bretter = pal => b => { const P = pal.map(hex), n = b.rausch(8); for (let y = 0; y < G; y++) { const r = y >> 3, t = (r * 37 % 5 - 2) * .035 + 1; for (let x = 0; x < G; x++) { const v = n(x / 3 + r * 9, y * 2.3) * .75 + b.r() * .25, c = P[Math.min(P.length - 1, v * P.length | 0)]; b.p(x, y, c.map(q => q * t)); if (y % 8 === 7) b.hell(x, y, .58); else if (y % 8 === 0) b.hell(x, y, 1.12); } const s = (r * 13 + 5) % 32; b.hell(s, y, .6); if (y % 8 === 2 || y % 8 === 5) { b.p(s + 2, y, hex(0x3a2a22)); b.p(s - 2, y, hex(0x3a2a22)); } } };
const blatt = (pal, loch = .17) => b => { b.flaeche(pal, { fein: .5 }); for (let i = 0; i < 46; i++) { const x = b.r() * G | 0, y = b.r() * G | 0; b.hell(x, y, 1.2); b.hell(x + 1, y, 1.15); b.hell(x, y + 1, 1.1); b.hell(x + 1, y + 2, .66); b.hell(x, y + 2, .7); } for (let i = 0; i < G * G * loch / 4; i++) { const x = b.r() * G | 0, y = b.r() * G | 0; for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) b.p(x + a, y + c, b.g(x, y), 0); } };
for (const [k, st, inn, br, la] of [
  ['linde', [0x5d4a38, 0x6e5943, 0x7f6850], [0xc8a672, 0xb8935f], [0xb08a58, 0xbd9864, 0xcaa672], [0x4f8a3c, 0x60a048, 0x74b556, 0x8bc868]],
  ['bernstein', [0x6a4436, 0x7d5241, 0x8e614d], [0xd99f5b, 0xc4864a], [0xbf7f42, 0xcc8d4e, 0xd99c5c], [0xc06a1e, 0xd9852a, 0xeba03a, 0xf6bb54]],
  ['tanne', [0x3b3234, 0x4a3f40, 0x584c4b], [0xa98c70, 0x95785e], [0x7d6355, 0x8a6f5f, 0x987c6b], [0x1f5058, 0x2a636a, 0x37767a, 0x4a8b8b]],
  ['bluete', [0x6f5a63, 0x836c74, 0x978088], [0xe3c0b4, 0xd0a79c], [0xd2a096, 0xdeb0a5, 0xe9c0b5], [0xdc7fa6, 0xeb9bbb, 0xf5b6cf, 0xfcd3e1]],
  ['palme', [0x8c7450, 0xa0875f, 0xb39a70], [0xdcc593, 0xc9af7c], [0xcdb27a, 0xd9bf88, 0xe4cd98], [0x6f9a35, 0x86b043, 0x9dc454, 0xb6d66c]]])
  Object.assign(M, { ['st_' + k]: rinde(st), [`st_${k}_o`]: jahre(inn, st[0]), ['br_' + k]: bretter(br), ['la_' + k]: blatt(la) });
M.pilz_st = rinde([0xd9cdb6, 0xe5dac5, 0xefe6d4], 4);
M.pilz_hut = b => { b.flaeche([0x3e5f86, 0x49709a, 0x5683ae], { a: 2, fein: .1 }); for (let i = 0; i < 6; i++) { const x = b.r() * G, y = b.r() * G, r = 1.5 + b.r() * 2.5; for (let j = -4; j < 5; j++) for (let k = -4; k < 5; k++) if (j * j + k * k < r * r) b.p(x + j | 0, y + k | 0, hex(j + k < 0 ? 0xe8f6ff : 0xbfe0ee)); } };
const erz = (f, n, g, unter) => b => { (unter || M.stein)(b); b.kristall(f, n, g); };
M.kohle = b => { M.stein(b); for (let i = 0; i < 9; i++) { const x = b.r() * G | 0, y = b.r() * G | 0; for (let j = 0; j < 14; j++) b.p(x + (b.r() * 5 | 0), y + (b.r() * 4 | 0), hex([0x1b1b21, 0x26262e, 0x3b3b46][b.r() * 3 | 0])); } };
M.kupfer = erz([0xf0a070, 0xd97b47, 0x58b09a], 9, 2); M.eisen = erz([0xe9d3c2, 0xcda890, 0xa17c68], 10, 2); M.gold = erz([0xfff0a0, 0xf7cb46, 0xc98e20], 8, 2, M.tief);
M.sonnenquarz = erz([0xfff6c8, 0xffd766, 0xff9f38], 6, 4); M.azur = erz([0x8fd0ff, 0x3f83ea, 0x2349a8], 8, 3, M.tief); M.splitter = erz([0xe6fbff, 0x7ff0e6, 0x8f7bff], 8, 7, M.tief);
// Pflanzen
const halme = (b, n, f, h, tint) => { for (let i = 0; i < n; i++) b.linie(3 + b.r() * 26, 31, -1.57 + (b.r() - .5) * .75, h * (.55 + b.r() * .45), f[b.r() * f.length | 0], tint ? 190 : 255); };
const blume = (stiel, pal, mitte, r, n = 3) => b => { halme(b, 5, [0x5d8a3c, 0x6f9d48], 9); for (let i = 0; i < n; i++) { const x = 7 + i * 9 + b.r() * 3 | 0, h = stiel * (.7 + b.r() * .3); b.linie(x, 31, -1.57, h, 0x4f7f38); const y = 31 - h | 0; for (let j = 0; j < 9; j++) { const a = j * .7; for (let k = 1; k <= r; k++) b.p(x + Math.round(Math.cos(a) * k), Math.max(0, y + Math.round(Math.sin(a) * k)), hex(pal[k % pal.length])); } b.p(x, y, hex(mitte)); b.p(x + 1, y, hex(mitte)); } };
M.k_halm = b => halme(b, 26, [0xa8a8a8, 0xc8c8c8, 0xe6e6e6], 24, 1);
M.k_mohn = blume(18, [0xe2502f, 0xff7a45], 0x2c1a22, 3); M.k_glocke = blume(16, [0x5a72d8, 0x8ba0f2], 0xf7f2c0, 3, 3); M.k_stern = blume(14, [0xf4ecd8, 0xffffff], 0xf6b93b, 3);
M.k_farn = b => { for (let i = 0; i < 7; i++) { const a = -2.7 + i * .38; let x = 16, y = 31; for (let j = 0; j < 19; j++) { const c = hex(j % 2 ? 0x3f7d46 : 0x5b9b57); x += Math.cos(a) * .9; y += Math.sin(a) * .95 + j * .035; for (let k = -2; k <= 2; k++) if (y + k > 0 && y + k < 32 && x > 0 && x < 31) b.p(x | 0, y + (j % 2 ? k : 0) | 0, c); } } };
M.k_schilf = b => { halme(b, 11, [0x7c8f48, 0x92a458], 31); for (let i = 0; i < 4; i++) { const x = 5 + i * 7; for (let y = 2 + i % 2 * 4; y < 11 + i % 2 * 4; y++) { b.p(x, y, hex(0x6b4528)); b.p(x + 1, y, hex(0x85583a)); } b.linie(x, 31, -1.57, 22, 0x8a9a50); } };
M.k_dorn = b => { for (let i = 0; i < 9; i++) { const a = -1.57 + (b.r() - .5) * 1.9; b.linie(16, 31, a, 20, 0x8a6b48); b.linie(16 + Math.cos(a) * 11, 31 + Math.sin(a) * 11, a + .7, 9, 0xa5845b); } };
M.k_leucht = b => { halme(b, 9, [0x2b8f86, 0x3db8a6], 17); for (let i = 0; i < 8; i++) { const x = 4 + b.r() * 24 | 0, y = 11 + b.r() * 12 | 0; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, -1], [-1, 0]]) b.p(x + p, y + q, hex(p + q > 1 ? 0x7df7df : 0xd8fff4)); } };
M.k_kappe = b => { for (const [x, h, r] of [[9, 12, 5], [20, 18, 7], [27, 8, 3]]) { for (let y = 31; y > 31 - h; y--) { b.p(x, y, hex(0xe6dcc8)); b.p(x + 1, y, hex(0xc9bda6)); } for (let j = -r; j <= r; j++) for (let k = 0; k <= r * .8; k++) if (Math.hypot(j, k * 1.25) <= r && x + j > 0 && x + j < 32) b.p(x + j, 31 - h - k, hex(k > r * .5 ? 0xa9b6ff : (j + k) % 3 ? 0x7c6fd6 : 0x9a8df0)); } };
// Bauen
M.mauer = b => b.flaeche([0x6c6b6d, 0x7d7c7c, 0x8f8d8b, 0xa09d98]).zellen(14, 0x4b4a4f, 1.6);
M.ziegel = b => b.flaeche(stein.slice(1), { fein: .1 }).steine(16, 32, 16, 0x555962); M.tiefziegel = b => b.flaeche(tief, { fein: .1 }).steine(16, 32, 16, 0x1f2030);
M.backstein = b => { b.flaeche([0xa04f3b, 0xb05c45, 0xbf6b51, 0xcb7a5d], { a: 2, fein: .25 }); b.steine(8, 16, 8, 0xcbb9a4); };
M.marmor = b => { b.flaeche([0xdedfe4, 0xe9eaee, 0xf3f3f5], { a: 2, fein: .05 }); for (let i = 0; i < 4; i++) { let x = b.r() * G, y = 0, a = 1.2; for (let j = 0; j < 40; j++) { b.p(x | 0, y | 0, hex(j % 5 ? 0xb9bcc8 : 0xa4a8b8)); a += (b.r() - .5) * .8; x += Math.cos(a); y += Math.abs(Math.sin(a)); } } };
M.fliese = b => { M.marmor(b); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { if ((x >> 4) + (y >> 4) & 1) { const c = b.g(x, y); b.p(x, y, [c[0] * .36, c[1] * .4, c[2] * .47]); } if (x % 16 === 15 || y % 16 === 15) b.hell(x, y, .8); else if (x % 16 === 0 || y % 16 === 0) b.hell(x, y, 1.1); } };
const schindel = pal => b => { b.flaeche(pal, { a: 2, fein: .2 }); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const r = y >> 3, X = (x + r % 2 * 4) % 8 - 3.5, Y = y % 8, d = Math.abs(X) * .9 + Y * .62; if (Y > 7 - Math.abs(X) * .45 && Math.abs(X) > 2) b.hell(x, y, .55); else if (Y === 0) b.hell(x, y, .68); else b.hell(x, y, 1.14 - d * .035); } };
M.schindel = schindel([0x9c3f35, 0xb04c3e, 0xc25c49]); M.schindel_b = schindel([0x33557c, 0x3f658e, 0x4d769f]);
M.stroh = b => { b.flaeche([0xb89347, 0xcba757, 0xdcbb6b, 0xe8cc82], { zieh: .2, fein: .5 }); for (let i = 0; i < 30; i++) { const x = b.r() * G | 0, y = b.r() * G | 0; for (let j = 0; j < 9; j++) b.hell(x, y + j, i % 2 ? .78 : 1.12); } };
M.fachwerk = b => { b.flaeche([0xe9dfc8, 0xf1e8d4, 0xf7f0e0], { fein: .1 }); const H = (x, y) => { const c = hex([0x5a4030, 0x684c39, 0x755843][b.r() * 3 | 0]); b.p(x, y, c); }; for (let i = 0; i < G; i++) for (let k = 0; k < 4; k++) { H(i, k); H(i, 31 - k); H(k, i); H(31 - k, i); if (i > 3 && i < 28) { H(i, 31 - i + k - 2); } } for (let i = 4; i < 28; i++) { b.hell(i, 4, .8); b.hell(4, i, .85); } };
M.glas = b => { for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const r = Math.min(x, y, 31 - x, 31 - y); b.p(x, y, r === 0 ? hex(0x8fb6c4) : hex(0xd8eff5), r < 2 ? 255 : 0); } for (const [x, y, l] of [[6, 15, 9], [9, 16, 6], [20, 27, 7]]) for (let i = 0; i < l; i++) { b.p(x + i, y - i, hex(0xf4fdff)); b.p(x + i + 1, y - i, hex(0xe2f5fa)); } };
M.laterne = b => { for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const r = Math.min(x, y, 31 - x, 31 - y), d = Math.hypot(x - 15.5, y - 15.5) / 16; b.p(x, y, r < 3 || Math.abs(x - 15.5) < 1 || Math.abs(y - 15.5) < 1 ? hex((x + y) % 3 ? 0x4a3a34 : 0x5d4a41) : [255, 236 - d * 60, 170 - d * 100]); } };
// Benutzbares
const rahmen = (b, f, d = 3) => { const c = hex(f); for (let i = 0; i < G; i++) for (let k = 0; k < d; k++) for (const [x, y] of [[i, k], [i, 31 - k], [k, i], [31 - k, i]]) { b.p(x, y, c.map(q => q * (.92 + b.r() * .16))); } for (let i = d; i < G - d; i++) { b.hell(i, d, .72); b.hell(d, i, .8); } }, platz = (b, x, y, w, h, f) => { const c = hex(f); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.p(x + i, y + j, c.map(q => q * (.94 + b.r() * .12))); };
const HOLZ = [0xb08a58, 0xbd9864, 0xcaa672], DUNKEL = [0x7a5a3e, 0x886748, 0x967454];
M.werk_o = b => { bretter(HOLZ)(b); rahmen(b, 0x6b4c35, 2); for (let i = 0; i < 20; i++) { b.p(6 + i, 9, hex(0x5a3f2c)); b.p(6 + i, 22, hex(0x5a3f2c)); } for (let i = 0; i < 13; i++) b.p(6, 9 + i, hex(0x5a3f2c)); platz(b, 9, 12, 12, 2, 0x8b6238); platz(b, 19, 10, 4, 6, 0x9aa3ad); platz(b, 10, 18, 9, 2, 0xe9dfc8); platz(b, 24, 18, 3, 7, 0x6fe3d6); };
M.werk_s = b => { bretter(HOLZ)(b); platz(b, 0, 0, 32, 5, 0x7a5a3e); for (let i = 0; i < 32; i++) b.hell(i, 5, .6); platz(b, 0, 5, 4, 27, 0x6b4c35); platz(b, 28, 5, 4, 27, 0x6b4c35); platz(b, 9, 9, 2, 13, 0x8b6238); platz(b, 6, 8, 8, 4, 0x8b9096); platz(b, 20, 10, 5, 9, 0xaab4bd); for (let i = 0; i < 5; i++) b.p(20 + i, 19, hex(i % 2 ? 0x7f8890 : 0xaab4bd)); platz(b, 21, 7, 3, 3, 0x8b6238); };
M.ofen_o = b => { M.mauer(b); rahmen(b, 0x5a5a62, 2); platz(b, 11, 11, 10, 10, 0x2a2830); for (let i = 11; i < 21; i += 3) platz(b, i, 11, 1, 10, 0x6b6b74); };
const ofen = an => b => { M.mauer(b); platz(b, 6, 6, 20, 6, 0x24222b); for (let i = 7; i < 26; i += 4) platz(b, i, 6, 1, 6, 0x6b6b74); platz(b, 7, 17, 18, 12, 0x1f1d26); for (let i = 7; i < 25; i++) { b.p(i, 16, hex(0xa09d98)); b.p(i, 29, hex(0x4b4a4f)); } platz(b, 7, 17, 2, 2, 0x7d7c7c); platz(b, 23, 17, 2, 2, 0x7d7c7c); if (an) for (let x = 8; x < 24; x++) { const h = 4 + b.r() * 6 | 0; for (let y = 0; y < h; y++) b.p(x, 28 - y, hex(y < h * .35 ? 0xfff0a8 : y < h * .7 ? 0xffb03c : 0xe8602a)); } else for (let i = 0; i < 26; i++) b.p(8 + b.r() * 16, 26 + b.r() * 3, hex([0x3a3640, 0x4b4038][b.r() * 2 | 0])); };
M.ofen_s = ofen(0); M.ofen_h = ofen(1);
M.kiste_o = b => { bretter(DUNKEL)(b); rahmen(b, 0xb98b45, 3); }; M.kiste_s = b => { bretter(DUNKEL)(b); rahmen(b, 0xb98b45, 3); platz(b, 3, 10, 26, 2, 0x3f2d20); platz(b, 13, 7, 6, 9, 0xf0c860); platz(b, 15, 10, 2, 4, 0x4a3320); };
M.k_fackel = b => { for (let y = 12; y < 32; y++) for (let x = 14; x < 18; x++) b.p(x, y, hex(x < 15 ? 0x9b7044 : x > 16 ? 0x5f4128 : 0x7d5836)); platz(b, 13, 11, 6, 4, 0x3a3038); for (let y = 2; y < 12; y++) { const w = y < 4 ? 0 : y < 7 ? 1 : 2; for (let x = -w; x <= w; x++) b.p(15 + x, y, hex(Math.abs(x) === w && w ? 0xff8a2c : y < 5 ? 0xffc14d : 0xfff2b0)); if (w) b.p(16 + w, y, hex(0xff8a2c)); else b.p(16, y, hex(0xffb03c)); } };
M.matte = b => { b.flaeche([0x9c4a52, 0xa9545b, 0xb56066], { fein: .15 }); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { if (y > 12 && (x + y) % 8 === 0) b.p(x, y, hex(0xe7c07a)); if (y > 12 && (x - y + 32) % 8 === 0) b.p(x, y, hex(0x7f3a44)); } platz(b, 3, 2, 26, 9, 0xf0e6d2); for (let i = 3; i < 29; i++) { b.hell(i, 10, .82); b.hell(i, 2, 1.06); } rahmen(b, 0x6b2f3b, 1); }; M.matte_s = b => { b.flaeche([0xe0d4bd, 0xece1cb], { fein: .1 }); platz(b, 0, 16, 32, 5, 0x9c4a52); platz(b, 0, 27, 32, 5, 0x7a5a3e); };
const tuer = o => b => { bretter(DUNKEL)(b); for (let i = 0; i < 32; i++) { const d = b.g(i, 0); void d; for (const x of [10, 21]) b.hell(x, i, .6); } for (let y = 0; y < 32; y++) for (const x of [0, 1, 30, 31]) b.p(x, y, hex(0x5a3f2c)); for (let x = 0; x < 32; x++) for (const y of o ? [0, 1] : [30, 31]) b.p(x, y, hex(0x5a3f2c)); if (o) { platz(b, 8, 7, 16, 14, 0x4a3324); platz(b, 10, 9, 12, 10, 0xffd98a); platz(b, 15, 9, 2, 10, 0x4a3324); platz(b, 10, 13, 12, 2, 0x4a3324); } else platz(b, 2, 20, 28, 3, 0x3c3c46); if (!o) { platz(b, 24, 3, 4, 4, 0xf0c860); platz(b, 25, 7, 2, 3, 0xb98b2c); } else platz(b, 2, 25, 28, 3, 0x3c3c46); };
M.tuer_u = tuer(0); M.tuer_o = tuer(1);
for (const [k, f] of Object.entries({ weiss: 0xf0ece2, grau: 0x8e9197, schwarz: 0x2d2c34, rot: 0xb8402f, orange: 0xe07a30, gelb: 0xebbe48, gruen: 0x5b8f43, tuerkis: 0x2f9c98, blau: 0x3a64b0, lila: 0x7c4fa3, rosa: 0xe391ab, braun: 0x76503a }))
  M['putz_' + k] = b => { const c = hex(f), n = b.rausch(8), m = b.rausch(16); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const v = .92 + n(x, y) * .1 + m(x, y * 2) * .06 + b.r() * .03; b.p(x, y, c.map(q => q * v)); } };
const fertig = {};
export function bild(n) { if (!fertig[n]) { const b = new Bild(n); (M[n] || (() => { throw Error('Bild fehlt: ' + n); }))(b); fertig[n] = b.d; } return fertig[n]; }
export function alle() { const a = new Uint8Array(G * G * 4 * TEX.length); TEX.forEach((n, i) => a.set(bild(n), i * G * G * 4)); return a; }

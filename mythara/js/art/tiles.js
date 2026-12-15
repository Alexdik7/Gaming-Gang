// Gelände wird pixelweise gemalt (organische, „ausgefranste“ Übergänge statt Kachelkanten) + Objekt-Sprites
import { Px, ramp, sprite, css } from './px.js';
import { hash } from '../engine.js';

const T = 16;
const vn = (x, y, sc, s = 0) => { const X = x / sc, Y = y / sc, xi = Math.floor(X), yi = Math.floor(Y), fx = X - xi, fy = Y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
// Geländearten: Zeichen → Art. Feste Objekte (Baum, Busch …) stehen auf Gras.
export const TERRAIN = { '.': 'grass', ',': 'grass', ':': 'grass', T: 'grass', P: 'grass', b: 'grass', r: 'grass', f: 'grass', '=': 'path', s: 'sand', '~': 'water', B: 'water', X: 'rock', o: 'wood', W: 'wall', c: 'carpet', x: 'stone', m: 'wood', e: 'ice', d: 'ice', O: 'ice', 1: 'water', 2: 'water', 3: 'water', 4: 'water', ' ': 'void', L: 'grass', '^': 'grass' };
const PAL = {
  grass: ['#2f7d4a', '#3a9455', '#48a85c', '#63bd68'], path: ['#b08a5a', '#c9a473', '#d9b887', '#e6cba0'], sand: ['#d8c080', '#e8d498', '#f2e2b0', '#faf0cc'],
  water: ['#1f5fa8', '#2a78c4', '#3a92dc', '#62b4ee'], rock: ['#5a5a6a', '#74748a', '#8e8ea4', '#a8a8bc'], wood: ['#8a5a34', '#a06c40', '#b47e4e', '#c8925e'],
  wall: ['#5a4a5a', '#e8dcc4', '#f4ecd8', '#fff8e8'], carpet: ['#8a2e3e', '#a83c4c', '#c04a5a', '#d86a74'], stone: ['#6a6e7c', '#8a8e9c', '#a0a4b2', '#b8bcc8'], void: ['#0a0a12', '#0a0a12', '#0a0a12', '#0a0a12'],
  // Ysmar (Welt 2): Schnee, Eis, graue Bohlen
  snow: ['#b4c8e0', '#dce8f4', '#eef4fa', '#ffffff'], ice: ['#78b4dc', '#9cd0ec', '#bce4f6', '#e4f6ff'], plank: ['#5a5460', '#7a7078', '#948a8c', '#b0a6a4'],
};
const RGB = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, v.map(h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; })]));

// Ganze Karte als ein Bild malen. rows: Zeichenzeilen. Liefert { base, water[] (Liste Wasserfelder) }
export function paintGround(rows, seed = 1, indoor = false, terr = null) {
  const w = rows[0].length, h = rows.length, p = new Px(w * T, h * T);
  const at = (tx, ty) => { const c = rows[ty < 0 ? 0 : ty >= h ? h - 1 : ty][tx < 0 ? 0 : tx >= w ? w - 1 : tx]; return terr?.[c] || TERRAIN[c] || 'grass'; };
  // Pixel → Gelände mit verwackelter Grenze (drinnen gerade Kanten)
  const ter = (x, y) => { if (indoor) return at(x >> 4, y >> 4); const wx = (vn(x, y, 9, seed) - 0.5) * 7 + (hash(x, y, seed) - 0.5) * 1.6, wy = (vn(x, y, 9, seed + 7) - 0.5) * 7 + (hash(y, x, seed) - 0.5) * 1.6; return at(Math.floor((x + wx) / T), Math.floor((y + wy) / T)); };
  const W = w * T, H = h * T, map = new Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) map[y * W + x] = ter(x, y);
  const m = (x, y) => map[(y < 0 ? 0 : y >= H ? H - 1 : y) * W + (x < 0 ? 0 : x >= W ? W - 1 : x)];
  const soft = terr && terr['.'] === 'snow' ? 'snow' : terr && terr['.'] === 'sand' ? 'sand' : 'grass'; // das weiche Gelände, das über Wege und Ufer lappt
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = m(x, y), C = RGB[k]; let i = 1;
    if (k === 'snow') { const n = vn(x, y, 26, seed + 3) * 0.65 + vn(x, y, 7, seed + 4) * 0.35; i = n > 0.6 ? 3 : n < 0.3 ? 1 : 2; const b = hash(x, y, seed + 5); if (b > 0.985) i = 3; else if (b < 0.012) i = 0; }
    else if (k === 'ice') { const n = vn(x * 0.5 + y, y, 16, seed + 21); i = n > 0.62 ? 2 : n < 0.3 ? 0 : 1; if ((x + y * 2 + Math.floor(vn(x, y, 30, seed) * 40)) % 23 === 0) i = 3; }
    else if (k === 'plank') { i = (x % 8 === 7) ? 0 : (((y + ((x >> 3) % 2) * 9) % 18 === 0) ? 0 : (hash(x >> 3, y >> 1, seed) > 0.5 ? 2 : 1)); }
    if (k === 'grass') { const n = vn(x, y, 22, seed + 3) * 0.6 + vn(x, y, 6, seed + 4) * 0.4; i = n > 0.62 ? 2 : n < 0.36 ? 0 : 1; const b = hash(x, y, seed + 5); if (b > 0.965) i = 3; else if (b < 0.03) i = 0; if (hash(x, y - 1, seed + 5) > 0.965) i = Math.min(3, i + 1); }
    else if (k === 'path') { const n = vn(x, y, 14, seed + 8); i = n > 0.6 ? 2 : 1; const b = hash(x, y, seed + 9); if (b > 0.97) i = 3; else if (b < 0.035) i = 0; }
    else if (k === 'sand') { i = ((y + Math.round(Math.sin(x / 7 + vn(x, y, 20, seed) * 6) * 2)) % 6 === 0) ? 1 : 2; if (hash(x, y, seed + 2) > 0.975) i = 3; }
    else if (k === 'water') { const n = vn(x + y * 0.3, y, 18, seed + 11); i = n > 0.6 ? 2 : n < 0.35 ? 0 : 1; }
    else if (k === 'rock') { const n = vn(x, y * 2.2, 10, seed + 13); i = n > 0.62 ? 2 : n < 0.38 ? 0 : 1; if ((y + Math.floor(vn(x, y, 12, seed) * 5)) % 7 === 0) i = 0; if (hash(x, y, seed + 14) > 0.97) i = 3; }
    else if (k === 'wood') { i = (y % 8 === 7) ? 0 : (((x + ((y >> 3) % 2) * 9) % 18 === 0) ? 0 : (hash(x >> 1, y >> 3, seed) > 0.5 ? 2 : 1)); if (hash(x, y, seed + 6) > 0.985) i = 3; }
    else if (k === 'stone') { i = (x % 16 === 0 || y % 16 === 0) ? 0 : (hash(x >> 4, y >> 4, seed) > 0.5 ? 2 : 1); }
    else if (k === 'carpet') { const ex = x % 16, ey = y % 16; i = ((ex + ey) % 8 === 0 || (ex - ey + 16) % 8 === 0) ? 3 : 2; }
    else if (k === 'wall') { const ly = y % 16; i = ly < 2 ? 0 : ly > 11 ? 0 : ly > 9 ? 1 : (x % 8 === 0 ? 2 : 3); if (ly > 11) { p.set(x, y, [90, 62, 44]); continue; } }
    p.set(x, y, C[i]);
    // Kanten: Gras-Überhang, Ufer, Schaum
    if (!indoor) {
      const up = m(x, y - 1), dn = m(x, y + 1), lf = m(x - 1, y), rt = m(x + 1, y);
      if (k !== soft && k !== 'water' && (up === soft)) p.set(x, y, [Math.round(C[0][0] * 0.82), Math.round(C[0][1] * 0.82), Math.round(C[0][2] * 0.86)]);
      if (k === soft && (dn !== soft || rt !== soft)) p.set(x, y, RGB[soft][0]);
      if (k === soft && (up !== soft || lf !== soft) && up !== 'rock') p.set(x, y, RGB[soft][3]);
      if (k === 'water') { let near = 9; for (let d = 1; d <= 5 && near === 9; d++) if (m(x, y - d) !== 'water' || m(x - d, y) !== 'water' || m(x + d, y) !== 'water' || m(x, y + d) !== 'water') near = d; if (near <= 1) p.set(x, y, [236, 248, 255]); else if (near <= 2 && hash(x, y, seed) > 0.4) p.set(x, y, [190, 228, 250]); else if (near <= 5) p.set(x, y, RGB.water[3]); }
      if (k === 'rock' && dn !== 'rock') p.set(x, y, [58, 56, 72]);
      if (k === 'rock' && up !== 'rock') p.set(x, y, RGB.rock[3]);
    }
  }
  const water = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (TERRAIN[c] === 'water' && c !== 'B') water.push([x, y]); }));
  return { base: p.canvas(), water };
}

// Schnee-Fassung eines Sprites (Ysmar): Grün wird zu dunklem Tannengrün, auf allen Oberkanten liegt Schnee
const SN = new Map();
export function snowy(cv, cap = 3) {
  if (!cv || !cv.getContext) return cv; if (SN.has(cv)) return SN.get(cv); const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const g = o.getContext('2d'); g.drawImage(cv, 0, 0);
  const im = g.getImageData(0, 0, o.width, o.height), d = im.data, w = o.width, h = o.height, A = (x, y) => (y < 0 ? 0 : d[(y * w + x) * 4 + 3]);
  for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2]; if (gg > r + 12 && gg > b + 6) { d[i] = Math.round(r * 0.55 + 20); d[i + 1] = Math.round(gg * 0.62 + 24); d[i + 2] = Math.round(b * 0.7 + 52); } }
  const top = []; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (A(x, y) > 200 && A(x, y - 1) < 60) top.push([x, y]);
  for (const [x, y] of top) for (let k = 0; k < cap - ((x * 7 + y * 3) % 2); k++) { const j = ((y + k) * w + x) * 4; if (y + k < h - 2 && d[j + 3] > 200) { const c = k === cap - 1 ? [196, 214, 236] : [250, 252, 255]; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; } }
  g.putImageData(im, 0, 0); SN.set(cv, o); return o;
}
// Wüsten-Fassung eines Sprites (Solmere): Grün wird zu trockenem Ocker
const DR = new Map();
export function dry(cv) {
  if (!cv || !cv.getContext) return cv; if (DR.has(cv)) return DR.get(cv); const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const g = o.getContext('2d'); g.drawImage(cv, 0, 0);
  const im = g.getImageData(0, 0, o.width, o.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2]; if (gg > r + 12 && gg > b + 6) { d[i] = Math.min(255, Math.round(gg * 0.95 + 30)); d[i + 1] = Math.round(gg * 0.78 + 14); d[i + 2] = Math.round(b * 0.5 + 10); } }
  g.putImageData(im, 0, 0); DR.set(cv, o); return o;
}
// ---------------------------------------------------------------- Objekt-Sprites (einmal erzeugt)
const C = {};
const G = ramp('#3d9a56'), G2 = ramp('#2f8a62'), G3 = ramp('#5aa848'), BR = ramp('#7a5236'), ST = ramp('#8a8a9c');
function leafBlob(p, cx, cy, rx, ry, R, seed) { p.ell(cx, cy, rx, ry, R); for (let i = 0; i < rx * 2.2; i++) { const a = hash(i, seed, 3) * 6.28, d = Math.sqrt(hash(i, seed, 4)) * 0.85, x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, li = (-(x - cx) * 0.55 - (y - cy) * 0.8) / Math.max(rx, ry); p.set(x, y, R[li > 0.1 ? 4 : li > -0.3 ? 3 : 1]); p.set(x + 1, y, R[li > 0.1 ? 3 : 1]); } }
export function obj(name, v = 0) {
  const key = name + v; if (C[key]) return C[key];
  let s;
  if (name === 'tree') s = sprite(34, 46, p => { const R = [G, G2, G3][v % 3]; p.rect(15, 32, 4, 12, BR[1]); p.rect(15, 32, 1, 12, BR[3]); p.rect(18, 34, 1, 10, BR[0]); p.poly([[13, 45], [17, 40], [21, 45]], BR, { t: 1 }); leafBlob(p, 17, 27, 13, 9, R, v * 7 + 1); leafBlob(p, 10, 20, 9, 8, R, v * 7 + 2); leafBlob(p, 24, 19, 9, 8, R, v * 7 + 3); leafBlob(p, 17, 12, 11, 10, R, v * 7 + 4); });
  else if (name === 'palm') s = sprite(34, 46, p => { const R = [ramp('#3aa05a'), ramp('#4aa848'), ramp('#2f9a6a')][v % 3], lean = [2, -2, 0][v % 3]; for (let i = 0; i < 26; i++) { const x = 16 + Math.round(lean * (1 - i / 26) * (1 - i / 26) * 2), y = 44 - i; p.rect(x, y, 3, 1, BR[i % 4 === 0 ? 0 : 2]); p.set(x, y, BR[3]); } p.poly([[13, 45], [17, 41], [21, 45]], BR, { t: 1 });
    for (const [dx, dy, l] of [[-1, -0.25, 15], [1, -0.25, 15], [-1, 0.35, 13], [1, 0.35, 13], [-0.5, -0.9, 11], [0.5, -0.9, 11], [-0.9, 0.9, 9], [0.9, 0.9, 9]]) for (let k = 0; k < l; k++) { const t = k / l, x = 17 + dx * k, y = 17 + dy * k + t * t * 7; p.rect(x, y, 2, 2, R[t < 0.4 ? 3 : 2]); p.set(x, y + 2, R[0]); if (k % 2) p.set(x, y - 1, R[4]); }
    p.ell(17, 18, 3, 2, BR); p.set(15, 20, [200, 140, 60]); p.set(19, 20, [200, 140, 60]); });
  else if (name === 'cactus') s = sprite(28, 46, p => { const R = ramp(v % 2 ? '#4a9a58' : '#3f8f62'); p.ell(14, 44, 6, 2, ramp('#c8a868')); p.rect(11, 16, 6, 28, R[2]); p.rect(11, 16, 2, 28, R[3]); p.rect(16, 16, 1, 28, R[0]); p.ell(14, 16, 3, 3, R); p.rect(5, 26, 6, 3, R[2]); p.rect(5, 19, 3, 9, R[2]); p.rect(5, 19, 1, 9, R[3]); p.ell(6, 19, 1.5, 2, R); p.rect(17, 31, 6, 3, R[2]); p.rect(20, 23, 3, 10, R[2]); p.rect(22, 23, 1, 10, R[0]); p.ell(21, 23, 1.5, 2, R); for (let y = 18; y < 42; y += 4) { p.set(13, y, [240, 236, 200]); p.set(15, y + 2, [240, 236, 200]); } p.set(14, 12, [250, 120, 150]); p.set(13, 13, [250, 150, 170]); p.set(15, 13, [240, 90, 130]); });
  else if (name === 'sundial') s = sprite(16, 24, p => { const S = ramp('#d8c090'); p.ell(8, 19, 7, 4, S); p.ell(8, 17, 7, 4, S, { sh: 1 }); for (let i = 0; i < 8; i++) { const a = i * 0.785; p.set(8 + Math.cos(a) * 5, 17 + Math.sin(a) * 2.6, [120, 84, 40]); } p.poly([[8, 17], [8, 4], [11, 17]], ramp('#e8b040'), { t: 1 }); p.set(8, 3, [255, 240, 160]); p.set(8, 18, [90, 60, 30]); });
  else if (name === 'pine') s = sprite(28, 46, p => { const R = ramp('#2a7a5a'); p.rect(12, 36, 4, 9, BR[1]); p.rect(12, 36, 1, 9, BR[3]); for (let i = 0; i < 4; i++) { const y = 34 - i * 8, w = 13 - i * 2.5; p.poly([[14 - w, y], [14, y - 13], [14 + w, y]], R, { t: 2 }); for (let k = 0; k < w; k++) p.set(14 - w + 2 + k * 2 + (i % 2), y - 1 - (k % 3), R[k < w / 2 ? 4 : 0]); } });
  else if (name === 'bush') s = sprite(16, 16, p => { leafBlob(p, 8, 10, 7, 5, G3, 31); leafBlob(p, 5, 7, 4, 4, G3, 32); leafBlob(p, 11, 7, 4, 4, G3, 33); p.set(4, 6, [240, 90, 110]); p.set(11, 9, [240, 90, 110]); p.set(8, 5, [250, 130, 140]); });
  else if (name === 'mal') s = sprite(16, 16, p => { p.ell(8, 12, 6, 3, ST); p.ell(8, 7, 4, 6, ST, { sh: 1 }); for (const [x, y] of [[8, 4], [7, 6], [9, 6], [8, 8], [6, 9], [10, 9]]) p.set(x, y, '#9fe8ff'); });
  else if (name === 'rock') s = sprite(16, 16, p => { p.ell(8, 10, 7, 5, ST); p.ell(6, 8, 4, 3, ST, { sh: 1 }); p.set(10, 11, ST[0]); p.set(11, 10, ST[0]); });
  else if (name === 'fence') s = sprite(16, 16, p => { const R = ramp('#c8a070'); p.rect(2, 4, 3, 11, R[2]); p.rect(11, 4, 3, 11, R[2]); p.rect(2, 4, 1, 11, R[4]); p.rect(11, 4, 1, 11, R[4]); p.rect(0, 6, 16, 2, R[3]); p.rect(0, 11, 16, 2, R[1]); p.rect(2, 3, 3, 1, R[4]); p.rect(11, 3, 3, 1, R[4]); });
  else if (name === 'sign') s = sprite(16, 16, p => { const R = ramp('#c09058'); p.rect(7, 9, 2, 6, BR[1]); p.rect(2, 2, 12, 8, R[2]); p.rect(2, 2, 12, 1, R[4]); p.rect(2, 9, 12, 1, R[0]); for (let x = 4; x < 12; x += 2) { p.set(x, 5, R[0]); p.set(x + 1, 7, R[0]); } });
  else if (name === 'lamp') s = sprite(16, 34, p => { const R = ramp('#4a4a5c'); p.rect(7, 10, 2, 22, R[2]); p.rect(7, 10, 1, 22, R[4]); p.rect(5, 31, 6, 2, R[1]); p.rect(4, 3, 8, 7, R[1]); p.rect(5, 4, 6, 5, [255, 236, 160]); p.rect(6, 5, 3, 3, [255, 252, 220]); p.poly([[3, 3], [8, 0], [13, 3]], R, { t: 2 }); });
  else if (name === 'flower') s = sprite(16, 16, p => { const cols = [[250, 220, 90], [250, 130, 160], [200, 150, 250], [255, 255, 255]]; for (let i = 0; i < 4; i++) { const x = 2 + hash(i, v, 1) * 11, y = 4 + hash(i, v, 2) * 9, c = cols[(i + v) % 4], sw = v % 2; p.set(x + sw, y, c); p.set(x - 1 + sw, y + 1, c); p.set(x + 1 + sw, y + 1, c); p.set(x + sw, y + 1, [255, 200, 60]); p.set(x + sw, y + 2, c); p.set(x, y + 3, G[1]); p.set(x, y + 4, G[1]); } }, false);
  else if (name === 'tall') s = sprite(16, 16, p => { const vs = v >> 2; for (let i = 0; i < 7; i++) { const x = 1 + i * 2.2 + (hash(i, vs, 8) - 0.5) * 1.6, hgt = 5 + hash(i, vs, 9) * 6, sw = Math.round(Math.sin((v & 3) * 2.1 + i) * 1.2); for (let k = 0; k < hgt; k++) { const xx = x + Math.round(sw * k / hgt); p.set(xx, 15 - k, k > hgt - 3 ? G3[4] : G3[k % 3 === 0 ? 1 : 2]); p.set(xx + 1, 15 - k, G3[k > hgt - 4 ? 3 : 1]); } } }, false);
  else if (name === 'stump') s = sprite(16, 16, p => { p.ell(8, 11, 6, 4, BR); p.ell(8, 8, 6, 3, ramp('#d8b888')); p.ell(8, 8, 3, 1.5, ramp('#c09868'), { flat: true }); });
  else if (name === 'bed') s = sprite(16, 30, p => { const R = ramp('#4a78c8'), Wd = ramp('#a06c40'); p.rect(1, 2, 14, 27, Wd[1]); p.rect(2, 3, 12, 25, [240, 240, 248]); p.rect(2, 12, 12, 16, R[2]); p.rect(2, 12, 12, 2, R[4]); p.rect(2, 26, 12, 2, R[0]); p.ell(8, 7, 4, 2.5, ramp('#f4f4fc')); });
  else if (name === 'table') s = sprite(30, 20, p => { const R = ramp('#b47e4e'); p.rect(3, 12, 3, 7, R[0]); p.rect(24, 12, 3, 7, R[0]); p.rect(1, 3, 28, 10, R[2]); p.rect(1, 3, 28, 2, R[4]); p.rect(1, 12, 28, 1, R[0]); p.ell(15, 7, 4, 2, ramp('#e8e0d0')); p.set(15, 5, [240, 90, 90]); p.set(14, 6, [90, 180, 90]); });
  else if (name === 'shelf') s = sprite(16, 28, p => { const R = ramp('#8a5a34'); p.rect(0, 0, 16, 27, R[1]); p.rect(1, 1, 14, 25, R[0]); for (let r = 0; r < 3; r++) { p.rect(1, 8 + r * 8, 14, 1, R[3]); for (let i = 0; i < 6; i++) { const c = ramp(['#c84848', '#4878c8', '#48a868', '#d8a838', '#8858b8', '#e8e0d0'][(i + r * 2) % 6]); p.rect(2 + i * 2, 2 + r * 8 + (i % 3 === 0 ? 1 : 0), 2, 6 - (i % 3 === 0 ? 1 : 0), c[2]); p.rect(2 + i * 2, 2 + r * 8 + (i % 3 === 0 ? 1 : 0), 1, 6, c[4]); } } });
  else if (name === 'plant') s = sprite(16, 22, p => { p.poly([[4, 14], [12, 14], [10, 21], [6, 21]], ramp('#c86a48'), { t: 2 }); leafBlob(p, 8, 8, 6, 6, G3, 55); });
  else if (name === 'machine') s = sprite(30, 30, p => { const R = ramp('#8e98b0'); p.rect(1, 4, 28, 25, R[1]); p.rect(2, 5, 26, 10, [30, 44, 60]); for (let i = 0; i < 8; i++) p.rect(4 + i * 3, 12 - ((i * 5 + v * 3) % 6), 2, 2 + ((i * 5 + v * 3) % 6), [90, 240, 190]); p.rect(2, 17, 26, 1, R[4]); p.ell(8, 23, 3, 3, ramp(v % 2 ? '#f05858' : '#58f098')); p.ell(17, 23, 2, 2, ramp('#f0d058')); p.rect(22, 20, 5, 6, R[0]); });
  else if (name === 'stove') s = sprite(16, 26, p => { const R = ramp('#6a6e7c'); p.rect(1, 6, 14, 19, R[1]); p.rect(1, 6, 14, 2, R[4]); p.rect(4, 13, 8, 8, [40, 30, 36]); p.rect(5, 15 + (v % 2), 6, 5 - (v % 2), [255, 150, 60]); p.rect(7, 17, 2, 3, [255, 230, 120]); p.rect(6, 0, 3, 6, R[0]); });
  else if (name === 'counter') s = sprite(16, 20, p => { const R = ramp('#b47e4e'); p.rect(0, 4, 16, 15, R[1]); p.rect(0, 2, 16, 4, R[3]); p.rect(0, 2, 16, 1, R[4]); p.rect(0, 12, 16, 1, R[0]); });
  else if (name === 'well') s = sprite(16, 22, p => { const S = ramp('#c8b088'), W = ramp('#8a5a34'); p.rect(2, 2, 1, 12, W[1]); p.rect(13, 2, 1, 12, W[1]); p.rect(1, 1, 14, 2, W[2]); p.rect(1, 1, 14, 1, W[4]); p.line(8, 3, 8, 9, [230, 220, 190]); p.rect(6, 9, 4, 3, W[3]); p.ell(8, 16, 7, 4, S); p.ell(8, 14, 7, 4, S, { sh: 1 }); p.ell(8, 14, 4, 2, ramp(v ? '#7a6a50' : '#3a8ad8')); });
  else if (name === 'barrel') s = sprite(16, 18, p => { const R = ramp('#9a6a3a'); p.rect(3, 3, 10, 14, R[2]); p.rect(2, 5, 12, 10, R[2]); p.rect(3, 3, 10, 1, R[4]); p.rect(4, 2, 8, 1, R[1]); p.rect(2, 5, 2, 10, R[3]); p.rect(12, 5, 2, 10, R[0]); for (const x of [6, 9]) p.rect(x, 4, 1, 12, R[1]); p.rect(2, 6, 12, 1, ST[1]); p.rect(2, 13, 12, 1, ST[1]); p.rect(2, 6, 3, 1, ST[3]); p.rect(2, 13, 3, 1, ST[3]); })
  else if (name === 'pots') s = sprite(16, 16, p => { const R = ramp('#b8683a'); for (const [x, c] of [[1, [240, 110, 140]], [9, [250, 215, 100]]]) { p.rect(x, 9, 6, 6, R[2]); p.rect(x, 9, 6, 1, R[4]); p.rect(x + 1, 14, 4, 1, R[0]); p.rect(x, 9, 1, 5, R[3]); leafBlob(p, x + 3, 6, 3, 3, G, x); p.set(x + 1, 4, c); p.set(x + 3, 3, c); p.set(x + 4, 6, c); p.set(x + 2, 6, [255, 255, 255]); } })
  else if (name === 'bench') s = sprite(16, 14, p => { const R = ramp('#a87848'); p.rect(1, 3, 14, 2, R[3]); p.rect(1, 6, 14, 1, R[2]); p.rect(1, 3, 1, 6, R[1]); p.rect(14, 3, 1, 6, R[1]); p.rect(0, 8, 16, 2, R[3]); p.rect(0, 8, 16, 1, R[4]); p.rect(0, 10, 16, 1, R[1]); p.rect(1, 11, 2, 3, R[0]); p.rect(13, 11, 2, 3, R[0]); })
  else if (name === 'strauch') s = sprite(16, 18, p => { const B = [[226, 60, 70], [80, 130, 240], [245, 130, 190]][(v >> 1) % 3]; p.rect(7, 13, 2, 4, BR[1]); leafBlob(p, 8, 9, 7, 6, G, 5); leafBlob(p, 4, 11, 4, 4, G3, 6); leafBlob(p, 12, 11, 4, 4, G2, 7); if (!(v & 1)) for (const [x, y] of [[4, 6], [9, 4], [12, 8], [6, 11], [10, 12], [3, 10], [13, 12]]) { p.rect(x, y, 2, 2, B); p.set(x, y, [255, 255, 255]); p.set(x + 1, y + 1, B.map(c => c * 0.6 | 0)); } })
  else if (name === 'hay') s = sprite(16, 16, p => { const R = ramp('#d8b450'); p.ell(8, 9, 7, 6, R); for (let i = 0; i < 14; i++) { const x = 2 + (hash(i, 1, 91) * 12 | 0), y = 4 + (hash(i, 2, 91) * 10 | 0); p.rect(x, y, 2, 1, R[i % 2 ? 4 : 1]); } p.rect(1, 8, 14, 1, BR[1]); p.rect(3, 14, 10, 1, R[0]); })
  else if (name === 'woodpile') s = sprite(16, 16, p => { const R = ramp('#9a6a3a'), E2 = ramp('#e0c090'); for (const [x, y] of [[1, 10], [6, 10], [11, 10], [3, 5], [8, 5], [6, 1]]) { p.ell(x + 2, y + 2, 2.6, 2.6, R, { flat: true }); p.ell(x + 2, y + 2, 1.6, 1.6, E2, { flat: true }); p.set(x + 2, y + 2, R[1]); } p.rect(0, 15, 16, 1, R[0]); })
  else if (name === 'urn') s = sprite(16, 20, p => { const R = ramp('#c07a48'); p.ell(8, 12, 5, 6, R); p.rect(6, 3, 4, 4, R[2]); p.rect(5, 2, 6, 2, R[3]); p.rect(5, 2, 6, 1, R[4]); p.rect(3, 6, 2, 4, R[1]); p.rect(11, 6, 2, 4, R[1]); p.rect(3, 6, 3, 1, R[1]); p.rect(10, 6, 3, 1, R[1]); p.rect(4, 11, 8, 1, [240, 228, 190]); p.rect(4, 13, 8, 1, R[0]); p.rect(6, 18, 4, 1, R[0]); })
  else if (name === 'stall') s = sprite(32, 30, p => { const W2 = ramp('#8a5a34'), A = ramp(['#d8504a', '#3a8ad8', '#4aa85a'][v % 3]); p.rect(1, 6, 2, 23, W2[1]); p.rect(29, 6, 2, 23, W2[1]); p.rect(1, 18, 30, 10, W2[2]); p.rect(1, 18, 30, 2, W2[4]); p.rect(1, 26, 30, 2, W2[0]); for (let x = 3; x < 29; x += 6) p.rect(x, 20, 1, 6, W2[1]); for (let x = 0; x < 32; x++) { const c = (x >> 2) % 2 ? A[2] : [244, 240, 232]; p.rect(x, 1 + (x < 2 || x > 29 ? 2 : 0), 1, 7, c); p.set(x, 8 + ((x >> 1) % 2), c); } p.rect(0, 1, 32, 1, A[0]); p.rect(2, 2, 28, 1, A[4]);
    [[4, [224, 72, 72]], [8, [240, 160, 60]], [12, [250, 220, 100]], [18, [110, 180, 90]], [22, [224, 72, 72]], [26, [150, 110, 200]]].forEach(([x, c], i) => { p.ell(x, 16, 1.8, 1.8, [c, c, c, c, c], { flat: true }); p.set(x - 1, 15, [255, 255, 255]); if (i % 2) p.ell(x + 2, 17, 1.4, 1.4, [c, c, c, c, c], { flat: true }); }); })
  else if (name === 'campfire') s = sprite(16, 18, p => { const R = ramp('#7a5236'), S2 = ramp('#8a8a9c'); for (const [x, y] of [[2, 13], [5, 15], [10, 15], [13, 13], [3, 10], [12, 10]]) { p.rect(x, y, 2, 2, S2[2]); p.set(x, y, S2[4]); } p.line(4, 14, 11, 11, R[1]); p.line(4, 11, 11, 14, R[2]); p.line(5, 14, 12, 11, R[0]); const fl = v % 2; p.poly([[5, 13], [8, 3 + fl], [11, 13]], ramp('#e8602a'), { t: 2 }); p.poly([[6, 13], [8 - fl, 6], [10, 13]], ramp('#f8b030'), { t: 3 }); p.rect(7, 10, 2, 3, [255, 244, 180]); p.set(8, 2 + fl * 2, [255, 200, 90]); p.set(5 + fl * 5, 5, [255, 170, 70]); }, false);
  else if (name === 'ruin') s = sprite(16, 26, p => { const R = ramp('#a8a498'); p.rect(3, 21, 10, 4, R[1]); p.rect(2, 23, 12, 2, R[2]); p.rect(4, 8, 8, 14, R[2]); p.rect(4, 8, 2, 14, R[4]); p.rect(10, 8, 2, 14, R[0]); for (const x of [6, 8]) p.rect(x, 9, 1, 12, R[1]); p.poly([[4, 8], [6, 4], [8, 7], [10, 5], [12, 8]], R, { t: 2 }); p.rect(5, 13, 6, 1, R[0]); p.set(6, 16, [120, 200, 220]); p.set(8, 18, [120, 200, 220]); p.set(9, 15, [120, 200, 220]); p.rect(12, 22, 3, 2, [80, 150, 90]); p.set(13, 21, [240, 220, 110]); });
  else if (name === 'milestone') s = sprite(16, 16, p => { const R = ramp('#9a9aa8'); p.rect(5, 5, 7, 10, R[2]); p.rect(6, 3, 5, 2, R[2]); p.rect(5, 5, 2, 10, R[4]); p.rect(10, 5, 2, 10, R[0]); p.rect(7, 7, 3, 1, R[0]); p.rect(8, 9, 1, 3, R[0]); p.rect(3, 14, 3, 1, [80, 150, 90]); p.rect(11, 14, 3, 1, [80, 150, 90]); });
  else if (name === 'scarecrow') s = sprite(16, 28, p => { const R = ramp('#8a6a3a'), H2 = ramp('#d8b860'), C = ramp('#a84848'); p.rect(7, 10, 2, 17, R[1]); p.rect(1, 12, 14, 2, R[1]); p.rect(4, 11, 8, 9, C[2]); p.rect(4, 11, 2, 9, C[3]); p.rect(1, 11, 3, 4, C[2]); p.rect(12, 11, 3, 4, C[2]); p.rect(0, 13, 2, 3, H2[2]); p.rect(14, 13, 2, 3, H2[2]); p.ell(8, 7, 3.5, 3.5, H2); p.set(7, 7, [40, 30, 30]); p.set(9, 7, [40, 30, 30]); p.rect(7, 9, 2, 1, [90, 50, 40]); p.rect(3, 4, 10, 1, R[0]); p.rect(5, 1, 6, 3, R[1]); p.rect(4, 20, 8, 2, H2[1]); p.rect(11, 0, 3, 2, R[0]); });
  else if (name === 'log') s = sprite(16, 14, p => { const R = ramp('#7a5236'), E2 = ramp('#d8b888'); p.rect(2, 5, 12, 7, R[2]); p.rect(2, 5, 12, 2, R[4]); p.rect(2, 10, 12, 2, R[0]); p.ell(13, 8, 2.4, 3.6, E2, { flat: true }); p.set(13, 8, R[1]); p.rect(5, 6, 1, 4, R[1]); p.rect(9, 7, 1, 4, R[1]); p.rect(3, 4, 5, 1, [90, 160, 90]); p.rect(4, 3, 2, 1, [90, 160, 90]); p.rect(7, 2, 2, 2, [220, 80, 70]); p.set(7, 2, [255, 240, 230]); p.rect(8, 4, 1, 1, [240, 230, 210]); });
  else if (name === 'cairn') s = sprite(16, 18, p => { const R = ramp('#8e8c96'); for (const [x, y, w, h] of [[2, 12, 12, 5], [4, 8, 9, 4], [5, 5, 6, 3], [6, 2, 4, 3]]) { p.rect(x, y, w, h, R[2]); p.rect(x, y, w, 1, R[4]); p.rect(x, y + h - 1, w, 1, R[0]); p.rect(x + w - 1, y, 1, h, R[1]); } });
  else if (name === 'snowman') s = sprite(16, 24, p => { const W2 = ramp('#e8eef8'); p.ell(8, 17, 6, 6, W2); p.ell(8, 9, 4.5, 4.5, W2); p.ell(8, 3.5, 3.2, 3.2, W2); p.set(7, 3, [40, 40, 50]); p.set(9, 3, [40, 40, 50]); p.rect(8, 4, 3, 1, [240, 140, 50]); p.rect(5, 6, 7, 2, [200, 60, 60]); p.rect(10, 7, 2, 5, [200, 60, 60]); p.set(8, 10, [40, 40, 50]); p.set(8, 13, [40, 40, 50]); p.line(3, 9, 0, 6, [110, 80, 50]); p.line(13, 9, 15, 5, [110, 80, 50]); });
  else if (name === 'obelisk') s = sprite(16, 32, p => { const R = ramp('#d8b878'); p.rect(3, 28, 10, 3, R[1]); p.rect(5, 6, 6, 22, R[2]); p.rect(5, 6, 2, 22, R[4]); p.rect(9, 6, 2, 22, R[0]); p.poly([[5, 6], [8, 1], [11, 6]], R, { t: 3 }); for (const y of [10, 15, 20]) { p.rect(7, y, 2, 2, [60, 150, 160]); p.set(7, y + 3, R[0]); } p.rect(7, 2, 2, 2, [250, 220, 110]); });
  else if (name === 'wreck') s = sprite(16, 18, p => { const R = ramp('#8a6238'); for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20; p.rect(Math.round(8 + Math.cos(a) * 6.5), Math.round(9 + Math.sin(a) * 6.5), 1, 1, R[2]); p.rect(Math.round(8 + Math.cos(a) * 5.6), Math.round(9 + Math.sin(a) * 5.6), 1, 1, R[0]); } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; p.line(8, 9, Math.round(8 + Math.cos(a) * 6), Math.round(9 + Math.sin(a) * 6), R[1]); } p.rect(7, 8, 3, 3, R[3]); p.rect(0, 14, 16, 4, [224, 196, 140]); p.rect(2, 13, 5, 1, [224, 196, 140]); p.rect(10, 13, 4, 1, [236, 212, 160]); });
  else if (name === 'truhe') s = sprite(16, 20, p => { const R = ramp('#3f6fa8'), G = ramp('#f2c14e'); p.rect(1, 6, 14, 13, R[1]); p.rect(1, 3, 14, 5, R[2]); p.rect(2, 2, 12, 2, R[3]); p.rect(1, 8, 14, 1, R[0]); p.rect(1, 18, 14, 1, R[0]); p.rect(1, 3, 1, 16, G[2]); p.rect(14, 3, 1, 16, G[1]); p.rect(7, 3, 2, 16, G[2]); p.rect(6, 8, 4, 4, G[3]); p.rect(7, 9, 2, 2, R[0]); p.rect(3, 4, 3, 1, R[4]); });
  else if (name === 'crate') s = sprite(16, 18, p => { const R = ramp('#b88a50'); p.rect(1, 3, 14, 14, R[2]); p.rect(1, 3, 14, 2, R[4]); p.rect(1, 15, 14, 2, R[0]); p.line(2, 5, 13, 14, R[0]); p.line(13, 5, 2, 14, R[0]); p.rect(1, 3, 1, 14, R[3]); p.rect(14, 3, 1, 14, R[0]); });
  else if (name === 'shrine') s = sprite(32, 44, p => { const R = ST, Gl = ramp('#58d8e8'); p.rect(4, 36, 24, 7, R[1]); p.rect(4, 36, 24, 2, R[4]); p.rect(7, 12, 5, 24, R[2]); p.rect(20, 12, 5, 24, R[2]); p.rect(7, 12, 1, 24, R[4]); p.rect(20, 12, 1, 24, R[4]); p.poly([[2, 12], [16, 2], [30, 12]], R, { t: 2 }); p.rect(2, 11, 28, 2, R[0]); p.ell(16, 26, 4, 6, Gl); p.set(15, 23, [255, 255, 255]); });
  C[key] = s; return s;
}

// Fachwerkhaus: w×h Kacheln, liefert { img, lights: Fensterpositionen in Pixeln, ox/oy: Versatz }
const BC = new Map();
export function house(b) {
  const key = JSON.stringify([b.w, b.h, b.roof, b.wall, b.door, b.kind]); if (BC.has(key)) return BC.get(key);
  const W = b.w * T, wallH = Math.max(20, (b.h - 1.2) * T | 0), roofH = b.h * T - wallH + 12, H = wallH + roofH, lights = [];
  const Rf = ramp(b.roof || '#b84a3a'), Wl = ramp(b.wall || '#f0e4c8'), Tm = ramp('#6a4428'), door = (b.door ?? (b.w >> 1)) * T;
  const img = sprite(W + 4, H + 2, p => {
    const x0 = 2, y0 = 1;
    p.rect(x0, y0 + roofH, W, wallH, Wl[2]); p.rect(x0, y0 + roofH, W, 3, Wl[0]);
    for (let y = 0; y < wallH; y++) for (let x = 0; x < W; x++) if (hash(x >> 1, y >> 1, 77) > 0.9) p.set(x0 + x, y0 + roofH + y, Wl[3]);
    // Fachwerk-Balken
    for (let x = 0; x <= W - 1; x += Math.max(16, (W / Math.round(W / 24)) | 0)) p.rect(x0 + Math.min(x, W - 2), y0 + roofH, 2, wallH, Tm[1]);
    p.rect(x0 + W - 2, y0 + roofH, 2, wallH, Tm[1]); p.rect(x0, y0 + roofH + wallH - 3, W, 3, Tm[0]); p.rect(x0, y0 + roofH + (wallH >> 1) - 5, W, 2, Tm[1]);
    // Tür
    const D = ramp(b.kind === 'shop' ? '#3a78b8' : b.kind === 'heal' ? '#d85a6a' : '#8a5a34'), dy = y0 + roofH + wallH - 17;
    p.rect(x0 + door + 2, dy, 12, 17, Tm[0]);
    p.rect(x0 + door + 3, dy + 1, 10, 16, D[2]);
    p.rect(x0 + door + 3, dy + 1, 10, 2, D[4]);
    p.rect(x0 + door + 3, dy + 9, 10, 1, D[0]);
    p.set(x0 + door + 11, dy + 9, [250, 220, 120]);
    p.set(x0 + door + 11, dy + 10, [250, 220, 120]);
    // Fenster
    for (let i = 0; i < b.w; i++) { if (i * T === door) continue; if (b.w > 3 && i % 2 === (door / T) % 2 && Math.abs(i * T - door) > T) continue; const wxp = x0 + i * T + 3, wy = y0 + roofH + (wallH >> 1) - 2; if (wy + 10 > y0 + roofH + wallH - 4) continue; p.rect(wxp, wy, 10, 9, Tm[0]); p.rect(wxp + 1, wy + 1, 8, 7, [150, 200, 236]); p.rect(wxp + 1, wy + 1, 3, 3, [214, 238, 252]); p.rect(wxp + 5, wy + 1, 1, 7, Tm[1]); p.rect(wxp + 1, wy + 4, 8, 1, Tm[1]); p.rect(wxp - 1, wy + 9, 12, 2, Tm[2]); lights.push([wxp + 5 - 2, wy + 5 - 1]); }
    // Dach mit Schindelreihen
    for (let y = 0; y < roofH; y++) { const ins = Math.max(0, (roofH - y) * 0.35 - 2) | 0; for (let x = -2 + ins; x < W + 2 - ins; x++) { const row = y >> 2, sh = ((x + (row % 2) * 3) % 6 === 0) || y % 4 === 3 ? 1 : (y % 4 === 0 ? 3 : 2); p.set(x0 + x, y0 + y, Rf[y < 2 ? 4 : sh]); } }
    p.rect(x0 - 2, y0 + roofH - 2, W + 4, 2, Rf[0]);
    if (b.h > 3) { p.rect(x0 + W - 14, y0 - 1 + 2, 6, 9, ST[1]); p.rect(x0 + W - 15, y0 + 1, 8, 2, ST[3]); }
    if (b.sign) { const sx = x0 + door - 4, sy = y0 + roofH + 2; p.rect(sx, sy, 24, 8, Tm[0]); p.rect(sx + 1, sy + 1, 22, 6, ramp(b.kind === 'heal' ? '#fff0f0' : '#fff6d8')[3]); const ic = b.kind === 'heal' ? [224, 72, 96] : b.kind === 'shop' ? [58, 120, 184] : [120, 90, 50]; p.rect(sx + 10, sy + 2, 4, 4, ic); if (b.kind === 'heal') { p.rect(sx + 8, sy + 3, 8, 2, ic); } }
  });
  const r = { img, lights, ox: -2, oy: -(H + 2 - b.h * T), w: W + 4, h: H + 2 }; BC.set(key, r); return r;
}
// Wasser-Glanz (4 Bilder), halbtransparent über die Grundfarbe
const WF = [];
export function waterFrame(f) {
  if (!WF.length) for (let k = 0; k < 4; k++) WF.push(sprite(16, 16, p => { for (let i = 0; i < 5; i++) { const y = (i * 7 + 3) % 16, x = (i * 5 + k * 4) % 16, len = 3 + (i % 3); for (let j = 0; j < len; j++) p.set((x + j) % 16, y, [200, 232, 255], 150); } p.set((k * 5 + 2) % 16, (k * 3 + 9) % 16, [255, 255, 255], 230); }, false));
  return WF[f % 4];
}
export { T };

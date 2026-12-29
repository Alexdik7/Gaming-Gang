// Bild der Joker: die acht Modelle (auf der Karte, im Laden und auf den Karten dieselben), ihr Auftritt und was auf dem Weg liegt. Wird in View gemischt.
// Alles hier ist nur Bild, gerechnet wird in js/sim/joker.js.
import * as THREE from 'three';
import { hoch as aufBr } from './landschaft3.js';
import { SH, DE, rgb } from './fx.js';
import { JOKER } from '../data/joker.js';
const { sin, cos, min, max, random, PI: pi } = Math, W3 = [1, 1, 1];
const C = { gold: rgb('#ffd23a'), rosa: rgb('#ff8ac4'), hell: rgb('#ffd6ea'), lila: rgb('#c79aff'), rot: rgb('#ff5a6a'), klette: rgb('#b56ad8'), laub: rgb('#8be04a'), braun: rgb('#8a5a34'), feuer: rgb('#ff8a1e'), dust: rgb('#e8cc98'), dark: rgb('#1c3a18'), rauch: rgb('#f3e6d6'), saft: rgb('#ffa12e') };
const kreis = (n, f, a0 = 0) => { for (let i = 0; i < n; i++) f(a0 + i / n * pi * 2, i); };
// ───── Bausteine (Maße in Kartenpunkten, y nach oben, Blick nach +z) ─────
const klette = (k, p, r, d = 0) => {
  k.ball(0, '#6f8a2c', p, r * .74, { col2: '#a6c244', lo: 1 }); const N = r > 9 ? 22 : 15;
  for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.7, q = Math.sqrt(max(0, 1 - y * y)), a = i * 2.39996 + d; if (y < -.62) continue; k.spike(0, y > .45 ? '#c070e0' : '#8fa63a', [p[0] + cos(a) * q * r * .6, p[1] + y * r * .6, p[2] + sin(a) * q * r * .6], [cos(a) * q, y, sin(a) * q], r * .17, r * .62, { seg: 5 }); }
  k.ball(0, '#d98cf2', [p[0], p[1] + r * .66, p[2]], [r * .36, r * .26, r * .36], { lo: 1, glow: .15 });
};
const nuss = (k, p, r, rot = [0, 0, 0]) => { k.ball(0, '#5a3216', p, [r, r * .95, r], { col2: '#a06a36', gloss: .3, rot }); for (let i = 0; i < 7; i++) { const a = i * .9 + p[0]; k.tube(0, '#7c4a22', [[p[0] + cos(a) * r * .5, p[1] + r * .86, p[2] + sin(a) * r * .5], [p[0] + cos(a) * r * 1.0, p[1] + r * .1, p[2] + sin(a) * r * 1.0], [p[0] + cos(a) * r * .6, p[1] - r * .78, p[2] + sin(a) * r * .6]], r * .05, { seg: 5, ring: 4 }); } };
const herz = (k, p, s, c, z = 3) => { const h = new THREE.Shape(); h.moveTo(0, -.95); h.bezierCurveTo(-.35, -.55, -1.05, -.2, -1.05, .38); h.bezierCurveTo(-1.05, .98, -.3, 1.12, 0, .52); h.bezierCurveTo(.3, 1.12, 1.05, .98, 1.05, .38); h.bezierCurveTo(1.05, -.2, .35, -.55, 0, -.95); const g = new THREE.ExtrudeGeometry(h, { depth: .3, bevelEnabled: true, bevelThickness: .22, bevelSize: .14, bevelSegments: 4, curveSegments: 12 }); g.computeVertexNormals(); k.geo(0, g, k.mat(p, [0, 0, 0], [s, s, z]), c, { gloss: 1 }); };
const muenze = (k, p, r, rot) => { k.cyl(0, '#ffc21e', p, r, r, r * .34, { rot, gloss: 1, seg: 18 }); k.cyl(0, '#ffe98a', p, r * .68, r * .68, r * .42, { rot, gloss: 1, seg: 14 }); };
const STREU = ['#ff4f7a', '#ffd23a', '#58c9ff', '#7be03c', '#ffffff'];
const streusel = (k, n, r, y, z = 0) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + .4, q = r * Math.sqrt((i + .6) / n); k.tube(0, STREU[i % 5], [[cos(a) * q - cos(i) * 2, y, sin(a) * q + z - sin(i) * 2], [cos(a) * q + cos(i) * 2, y, sin(a) * q + z + sin(i) * 2]], .95, { seg: 2, ring: 5, glow: .15 }); } };
// ───── Die acht Joker ─────
export const JM = {
  kletten: k => { [[-13, 8, 3, 9.5], [12, 8.500, 5, 10], [0, 8, -11, 9.5], [0, 10, 12, 11.5], [-4, 23, -1, 10.5], [9, 21, -3, 8.5], [-21, 6, -7, 7], [21, 6, -6, 7]].forEach(([x, y, z, r], i) => klette(k, [x, y, z], r, i)); },
  kletteK: k => klette(k, [0, 8, 0], 9.5, 0),
  // Kännchen mit Zuckerguss, der über den Rand läuft
  guss: k => {
    k.loft(0, '#fff6e6', [0, 0, 0], [[0, 15, 15], [3, 19, 19], [15, 23, 23], [27, 19, 19], [36, 15, 15], [42, 17.5, 17.5]], { gloss: 1 }); k.ring(0, '#58c0e8', [0, 14, 0], 23, 2.1, { rot: [pi / 2, 0, 0], gloss: 1 }); k.ring(0, '#58c0e8', [0, 2, 0], 18, 1.7, { rot: [pi / 2, 0, 0], gloss: 1 });
    k.tube(0, '#fff6e6', [[-16, 36, 0], [-31, 35, 0], [-34, 20, 0], [-22, 11, 0]], 3.4, { seg: 10, ring: 7, gloss: 1 }); k.ball(0, '#ff8ac4', [0, 41, 0], [17.5, 7.5, 17.5], { col2: '#ffc2e2', gloss: 1 });
    kreis(9, (a, i) => { const l = [16, 7, 12, 19, 8, 14, 6, 17, 10][i]; k.tube(0, '#ff8ac4', [[cos(a) * 15.5, 43, sin(a) * 15.5], [cos(a) * 19, 40, sin(a) * 19], [cos(a) * (l > 12 ? 21.5 : 19), 41 - l, sin(a) * (l > 12 ? 21.5 : 19)]], [4.6, 3.6], { seg: 6, ring: 7, gloss: 1 }); k.ball(0, '#ff8ac4', [cos(a) * (l > 12 ? 21.5 : 19), 41 - l, sin(a) * (l > 12 ? 21.5 : 19)], 3.9, { gloss: 1, lo: 1 }); });
    for (let i = 0; i < 13; i++) { const a = i * 2.4, q = 13 * Math.sqrt((i + .5) / 13), y = 48 - q * q * .026; k.tube(0, STREU[i % 5], [[cos(a) * q - cos(i) * 2, y, sin(a) * q - sin(i) * 2], [cos(a) * q + cos(i) * 2, y, sin(a) * q + sin(i) * 2]], 1, { seg: 2, ring: 5, glow: .15 }); }
  },
  streusel: k => streusel(k, 26, 76, .8),
  // Kein rotes Kreuz, sondern ein Herz: Das Kreuz ist ein geschütztes Zeichen
  kasten: k => {
    const B = (c, p, s, o) => k.loft(0, c, p, [[0, s[0] - 3, s[2] - 3], [2, s[0], s[2]], [s[1] - 2, s[0], s[2]], [s[1], s[0] - 3, s[2] - 3]], o); B('#ffffff', [0, 0, 0], [27, 27, 18], { gloss: 1 }); B('#ff6a78', [0, 25, 0], [28.5, 9, 19.5], { gloss: 1 }); k.ring(0, '#ffd23a', [0, 25, 0], 1, .01); k.tube(0, '#c23a48', [[-11, 33, 0], [-9, 42, 0], [9, 42, 0], [11, 33, 0]], 2.9, { seg: 12, ring: 7, gloss: 1 });
    herz(k, [0, 12.5, 17.4], 8.6, '#ff3f55', 5); k.ball(0, '#ffd23a', [0, 28, 19.5], [4, 4.4, 2.4], { gloss: 1, lo: 1 }); k.tube(0, '#ffffff', [[17, 34, 4], [26, 33.5, 11], [31, 22, 15], [30, 8, 17]], 3.4, { seg: 9, ring: 6, flat: .3 });
  },
  sack: k => {
    k.loft(0, '#d9a45a', [0, 0, 0], [[0, 17, 15], [4, 23, 20], [14, 26, 23], [25, 21, 18], [33, 11, 10], [36, 8.5, 8]], { gloss: .1 }); k.loft(0, '#e8bd78', [0, 35, 0], [[0, 8.5, 8], [5, 13, 11], [9, 16, 13]], { tilt: 2 }); k.ring(0, '#b0302c', [0, 35, 0], 9, 2.3, { rot: [pi / 2, 0, 0], gloss: .5 }); k.tube(0, '#b0302c', [[7, 35, 6], [13, 30, 11], [14, 23, 15]], 1.9, { seg: 6, ring: 5 }); k.tube(0, '#b0302c', [[7, 35, 6], [9, 28, 13], [7, 22, 17]], 1.9, { seg: 6, ring: 5 });
    muenze(k, [0, 15, 22.5], 9.5, [pi / 2 - .12, 0, 0]); [[-6, 43, 2, .5], [6, 44, -1, -.6], [0, 47, 3, .9]].forEach(([x, y, z, r]) => muenze(k, [x, y, z], 6.4, [1.1, 0, r])); [[-27, 2, 12, 0], [-20, 2.4, 20, .2], [25, 2, 16, .1], [31, 2.2, 6, -.1], [-25, 4.8, 14, .15]].forEach(([x, y, z, r]) => muenze(k, [x, y, z], 6.6, [r, 0, r]));
  },
  // Grimmige Kokosnuss mit Zündschnur auf einem Bett aus Palmblättern
  mine: k => {
    kreis(6, a => k.leaf(0, '#4fbf2a', [cos(a) * 9, 3, sin(a) * 9], [cos(a), .12, sin(a)], 25, 7, { bend: .22 }), .3); nuss(k, [0, 20, 0], 19);
    for (const e of [-1, 1]) { k.ball(0, '#fffdf4', [e * 7, 22, 15.6], [5.2, 5.8, 3.4], { gloss: 1 }); k.ball(0, '#2a1408', [e * 6.2, 21, 18.4], [2.5, 3, 1.6], { gloss: 1, lo: 1 }); k.tube(0, '#2f1808', [[e * 13, 31, 14.5], [e * 7, 28.5, 18], [e * 2, 25.5, 18.6]], 1.8, { seg: 5, ring: 5 }); }
    k.tube(0, '#2a1408', [[-6, 11.5, 17.4], [0, 13.5, 19], [6, 11.5, 17.4]], 1.3, { seg: 6, ring: 5 }); k.cyl(0, '#ffc52e', [0, 38, 0], 6.5, 6, 4, { gloss: 1, seg: 14 }); k.tube(0, '#f0e0b8', [[0, 39, 0], [1, 47, 0], [8, 51, 1], [12, 47, 2]], 1.7, { seg: 8, ring: 6 }); k.ball(0, '#ffe27a', [12.5, 46.5, 2], 3.6, { glow: 1, lo: 1 }); k.ball(0, '#ff8a1e', [12.5, 48, 2], 2.6, { glow: 1, lo: 1 });
  },
  wach: k => {
    k.loft(0, '#ffc93a', [0, 0, 0], [[0, 11, 11], [2, 13, 13], [10, 14.5, 14.5], [18, 16, 16], [27, 17.5, 17.5], [35, 19, 19]], { gloss: 1, col2: '#ff5f7a', mix: (x, y) => min(1, max(0, (y - 6) / 26)) }); k.ring(0, '#ffffff', [0, 35, 0], 19, 1.5, { rot: [pi / 2, 0, 0], gloss: 1 }); k.ball(0, '#fff3d8', [0, 35, 0], [17, 6.5, 17], { gloss: .5 }); k.ball(0, '#fffaf0', [-3, 41, 0], [9.5, 5.5, 9.5], { gloss: .5 }); k.ball(0, '#e0202a', [-4, 48, 1], 5, { gloss: 1, col2: '#ff6a6a' });
    k.tube(0, '#ff4f7a', [[7, 24, -2], [11, 52, -4], [20, 57, -3]], 2.3, { seg: 9, ring: 7, gloss: 1 }); for (const y of [44, 50]) k.ring(0, '#ffffff', [9 + (y - 40) * .16, y, -3.6], 2.2, 1, { rot: [pi / 2, 0, 0] });
    k.cyl(0, '#ffb52e', [16, 37, 10], 8.5, 8.5, 2.6, { rot: [pi / 2 - .1, 0, -.5], gloss: .4, seg: 16 }); k.cyl(0, '#fff0b8', [16, 37, 10.6], 6.6, 6.6, 2.6, { rot: [pi / 2 - .1, 0, -.5], seg: 14 });
    const B = [[2, 28], [-7, 17], [-1.5, 17], [-3, 7], [7, 20], [1.5, 20]]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]) k.tube(0, '#ffffff', [[B[i][0], B[i][1], 17.6], [B[j][0], B[j][1], 17.2]], 1.7, { seg: 2, ring: 6, glow: .3 }); k.ball(0, '#ffffff', [0, 18, 16.6], [3.6, 6, 1.6], { glow: .3, lo: 1 });
  },
  siesta: k => {
    k.loft(0, '#ffc52e', [0, 0, 0], [[0, 24, 24], [3, 24.5, 24.5], [6, 20.5, 20.5], [16, 16.500, 16.5], [28, 14, 14], [35, 10, 10], [38, 4, 4]], { gloss: 1 }); k.ring(0, '#ffe98a', [0, 2.5, 0], 24.4, 2, { rot: [pi / 2, 0, 0], gloss: 1 }); k.ring(0, '#e08a1e', [0, 11, 0], 18.6, 1.2, { rot: [pi / 2, 0, 0], gloss: 1 }); k.ball(0, '#b0601a', [0, -3, 0], 6, { gloss: 1 }); k.ring(0, '#ffe98a', [0, 43, 0], 5.5, 2, { gloss: 1 });
    for (const e of [-1, 1]) { k.ball(0, '#9a5ae0', [e * 10, 39, 8], [9, 5.6, 4.4], { rot: [0, 0, e * .35], gloss: .5, col2: '#c79aff' }); k.tube(0, '#8a4ad0', [[e * 2, 37, 10], [e * 8, 28, 15], [e * 11, 19, 19]], [3.4, 2.2], { seg: 6, ring: 6, flat: .4 }); } k.ball(0, '#b884f4', [0, 38.5, 10], 4.2, { gloss: .5 });
    for (const e of [-1, 1]) k.tube(0, '#7a4206', [[e * 10, 21, 13.6], [e * 6.4, 18.8, 16], [e * 3, 21, 16.4]], 1.3, { seg: 6, ring: 5 }); k.ball(0, '#7a4206', [0, 13, 18.6], [2, 2.5, 1.2], { lo: 1 });   // schläft
  },
  regen: k => {
    kreis(7, (a, i) => k.leaf(0, i % 2 ? '#3fae24' : '#5fd034', [cos(a) * 3, 33, sin(a) * 3], [cos(a), .55, sin(a)], 33, 8, { bend: .62 }), .2); nuss(k, [-11, 22, 7], 12.5, [0, 0, .4]); nuss(k, [12, 23, 6], 12.5, [0, .5, -.4]); nuss(k, [0, 11, 14], 12.5, [.3, 0, 0]); nuss(k, [1, 25, -9], 12, [0, 1, 0]); k.cyl(0, '#9a6236', [0, 33, 0], 5, 4, 8, { seg: 10 });
  },
  kokosn: k => nuss(k, [0, 0, 0], 11),
};
export const PG16 = Object.fromEntries(Object.entries(JM).map(([n, f]) => ['jo_' + n, f]));
const PLATZ = { jo_kokosn: 90, jo_kletteK: 60, jo_streusel: 6 }, FALL = .3, ZEIT = { kasten: 1.25, sack: 1.25, wach: 1.3, siesta: 2, regen: 1.1 }, GR = { kasten: 1.8, sack: 1.8, wach: 1.8, siesta: 2.1, regen: 1.8 };
const TON = ['#ffb3d9', '#ff9acb'].map(rgb);
export const jokerbild = {
  jReset() { this.jA = []; this.jF = []; this.jokZ = null; Object.assign(this.PLATZ, PLATZ); },
  jOn(e, w) {
    const k = e.k, spar = this.maxDrops < 40;
    if (k === 'joker') {
      const p = e.p; if (p) { p._t = this.rt; this.after(FALL, () => { this.mark(DE.wave, p.x, p.y, 62, p.k === 'guss' ? C.rosa : C.gold, .4); this.burst(spar ? 5 : 11, p.k === 'guss' ? SH.drop : SH.puff, p.x, p.y, 6, p.k === 'guss' ? C.rosa : C.dust, 110, { rt: 1, T: .45, s0: 15, s1: 5, vh: 90 }); }); return true; }
      this.jA.push({ k: e.joker, t: 0, T: ZEIT[e.joker], x: w.map.w / 2, y: w.map.h * .56, m: e.m }); if (e.joker === 'regen') this.jRegen(w, 0); return true;
    }
    if (k === 'jknall') { const F = e.F; this.mark(DE.splat, e.x, e.y, F * .7, C.braun, .5, { a: .4 }); this.mark(DE.wave, e.x, e.y, F * 1.15, C.feuer, .36); this.mark(DE.wave, e.x, e.y, F * .8, W3, .26, { d: .05 }); this.part(SH.glow, e.x, e.y, 26, C.feuer, { T: .2, s0: F * 1.1, s1: F * 2 }); this.burst(spar ? 6 : 13, SH.flame, e.x, e.y, 18, C.feuer, F * 2, { T: .42, s0: 34, s1: 8, vh: 120 }); this.burst(spar ? 3 : 7, SH.puff, e.x, e.y, 20, C.rauch, F * 1.1, { rt: 1, T: .6, s0: 28, s1: 56, a: .7, g: 0 }); this.shake = max(this.shake || 0, .14); return true; }
    if (k === 'jregen') { if (e.n < JOKER.regen.n5 - 1) this.jRegen(w, e.n + 1); return true; } return false;
  },
  // Ein Guss: über bis zu 40 Gelees fällt je eine Nuss und kommt genau dann an, wenn der Schaden fällt
  jRegen(w, n) { const L = w.gels.filter(g => !g.dead), Z = this.maxDrops < 40 ? 14 : 34, f = Math.max(1, L.length / Z); for (let i = 0; i < L.length; i += f) { const g = L[(i + n * .37 * f | 0) % L.length], q = g._a || g; this.jF.push({ g, x: q.x, y: q.y, dx: (random() - .5) * 22, u: -random() * .1, T: .42, r: random() * 6 }); } },
  jBild(w, D, dt, sdt, rt) {
    const fight = w.phase === 'fight', Zz = this.jokZ;
    const wurf = (t0, h = 210) => { const u = t0 == null ? 1 : min(1, (rt - t0) / FALL), v = t0 == null ? 9 : rt - t0 - FALL; return [h * (1 - u * u), v > 0 && v < .24 ? 1 - sin(v / .24 * pi) * .2 : 1]; };
    for (const p of w.jl) {
      const [h, sy] = wurf(p._t), hb = this.st.map.bruecke ? aufBr(this.st.map, p.s) : 0; this.hb = hb;
      if (p.k === 'guss') { const u = p._t == null ? 1 : min(1, max(0, (rt - p._t - FALL * .8) / .4)), s = u * (2 - u); this.jGuss(D, p.x, p.y, s); if (h > 0) this.inst('jo_guss', p.x, p.y, h + 20, -.4, 0, -1.9 * (1 - h / 210), .9); else if (fight && !(this.maxDrops < 40) && random() < sdt * 3) this.part(SH.glow, p.x + (random() - .5) * 120, p.y + (random() - .5) * 70, 4, C.hell, { T: .5, s0: 4, s1: 15 }); continue; }
      if (p.k === 'kletten') { const N = max(1, Math.ceil(p.n / JOKER.kletten.z * 8)); D.put(DE.shadow, p.x + 2, p.y + 6, 84, 54, C.dark, .8); for (let i = 0; i < N; i++) { const a = i * 2.4 + p.id, r = i ? 15 + 12 * Math.sqrt(i / 7) : 0; this.inst('jo_kletteK', p.x + cos(a) * r, p.y + 4 + sin(a) * r * .72, h + (i % 3) * 3 * (h > 0 ? 4 : 0), -.2, a, 0, i ? 1.15 + (i % 3) * .14 : 1.6, (i ? 1.2 : 1.6) * sy); } continue; }
      const z = p.los ? 1.12 + sin(rt * 40) * .06 : 1; D.put(DE.shadow, p.x + 3, p.y + 6, 84, 50, C.dark, .9); this.inst('jo_mine', p.x, p.y + 6, h, -.42, sin(rt * 1.4 + p.id) * .16, sin(rt * 2.2) * .03, 1.2 * z, 1.2 * z * sy); if (h <= 0 && random() < dt * 16) this.part(SH.star, p.x + 15 + (random() - .5) * 4, p.y + 8, 57, random() < .5 ? C.gold : C.feuer, { rt: 1, T: .28, s0: 12, s1: 3, vx: (random() - .5) * 50, vh: 40, g: 120, vr: 8 });
    }
    this.hb = 0;
    // Vorschau unter dem Finger
    if (Zz) { const J = JOKER[Zz.k], z = 1 + sin(rt * 6) * .05; if (!Zz.da) this.jWeg(D, rt); else { const F = J.F || 34, c = Zz.ok ? C.gold : C.rot; if (Zz.k === 'guss' && Zz.ok) this.jGuss(D, Zz.x, Zz.y, .96, .6); D.put(DE.range, Zz.x, Zz.y, F * 2 * z, F * 2 * z, c, 1); if (Zz.ok) this.inst(Zz.k === 'kletten' ? 'jo_kletten' : 'jo_' + Zz.k, Zz.x, Zz.y + 4, 12 + sin(rt * 6) * 4, -.42, sin(rt * 2) * .2, 0, 1.15); else D.put(DE.no, Zz.x, Zz.y, 44, 44, C.rot, 1); if (!Zz.ok) this.jWeg(D, rt); } }
    // Auftritt in der Mitte der Karte
    for (let i = this.jA.length - 1; i >= 0; i--) {
      const a = this.jA[i]; a.t += dt; const t = a.t, G = GR[a.k], ein = min(1, t / .26), aus = min(1, max(0, (a.T - t) / .22)), v = t - .26, s = G * (ein < 1 ? .5 + .5 * ein : 1) * aus * (v > 0 && v < .26 ? 1 + sin(v / .26 * pi * 2) * .12 : 1), h = 26 + (1 - ein * ein) * 230; if (t >= a.T) { this.jA.splice(i, 1); continue; }
      let rz = 0, ry = .15; if (a.k === 'siesta') rz = v > 0 ? sin(v * 11) * .5 * max(0, 1 - v / 1.7) : 0; else if (a.k === 'regen') rz = v > 0 ? sin(v * 34) * .16 * max(0, 1 - v / .7) : 0; else if (a.k === 'wach') rz = v > 0 ? sin(v * 16) * .2 * max(0, 1 - v) : 0; else ry += v > 0 ? sin(v * 8) * .22 : 0;
      this.inst('jo_' + a.k, a.x, a.y, h, -.36, ry, rz, max(.02, s)); D.put(DE.shadow, a.x + 5, a.y + 10, 70 * s, 42 * s, C.dark, .8 * ein * aus); if (v > 0 && !a.los) { a.los = 1; this.jLos(a, w); }
    }
    for (let i = this.jF.length - 1; i >= 0; i--) { const f = this.jF[i]; f.u += fight ? sdt : dt; const q = f.g.dead ? f : f.g._a || f.g; f.x = q.x; f.y = q.y; const u = f.u / f.T; if (u >= 1) { this.jF.splice(i, 1); this.burst(this.maxDrops < 40 ? 2 : 5, SH.puff, f.x + f.dx, f.y, 14, C.braun, 120, { T: .3, s0: 12, s1: 4, vh: 90 }); if (i % 3 === 0) this.mark(DE.wave, f.x, f.y, 44, C.braun, .25); continue; } if (u > 0) { const h = 330 * (1 - u * u) + 14; this.inst('jo_kokosn', f.x + f.dx, f.y, h, f.r + u * 7, f.r, 0, 1.05); D.put(DE.shadow, f.x + f.dx, f.y + 6, 20 + 22 * u, 13 + 14 * u, C.dark, .8 * u); } }
    if (w.jwT > w.tick && sdt > 0) for (const t of w.towers) if (random() < sdt * (this.maxDrops < 40 ? 1.2 : 2.6)) this.part(SH.star, t.x + (random() - .5) * 40, t.y - 4, 8 + random() * 26, random() < .5 ? C.saft : C.gold, { rt: 1, T: .5, s0: 13, s1: 4, vh: 80, vr: 5 });
    if (Zz || !fight) return; if (w.jwT - w.tick > 0 && w.jwT - w.tick < 75) for (const t of w.towers) D.put(DE.range, t.x, t.y, 54, 54, C.saft, .4 + .4 * sin(rt * 12));
  },
  // Pfeile zeigen, wohin der Joker gehört
  jWeg(D, rt) { for (const s of this.path.schritte(50, 30, 78)) { const u = (rt * 40) % 78; if (s + u + 4 > this.path.bis(s) || this.path.unter(s + u) || this.path.kan(s + u) !== s + u) continue; const q = this.path.at(s + u, {}); D.put(DE.spot, q.x, q.y, 40, 40, C.gold, .85 * min(1, u / 16, (78 - u) / 16)); } },
  jGuss(D, x, y, s, al = 1) { const F = JOKER.guss.F; D.put(DE.honig, x, y, F * 2.1 * s, F * 1.85 * s, TON[0], .95 * al, .31); D.put(DE.honig, x + 3, y - 2, F * 1.5 * s, F * 1.25 * s, TON[1], .8 * al, .74); if (al === 1) this.inst('jo_streusel', x, y, 1, 0, .4, 0, s, 1); },
  jLos(a, w) {
    const spar = this.maxDrops < 40, { x, y } = a, ring = (c, r = 170) => { this.mark(DE.wave, x, y, r, c, .6); this.mark(DE.wave, x, y, r * .68, W3, .42, { d: .08 }); };
    if (a.k === 'sack') { ring(C.gold); this.muenzen(x, y, spar ? 12 : 26); } else if (a.k === 'kasten') { ring(C.rot); for (let i = 0; i < (spar ? 8 : 16); i++) { const v = i / 16 * 6.28; this.part(SH.star, x + cos(v) * 44, y + sin(v) * 26, 30, i % 2 ? C.rot : W3, { rt: 1, vh: 120 + random() * 60, T: .8, s0: 22, s1: 8, vr: 3, d: random() * .1 }); } }
    else if (a.k === 'wach') { ring(C.saft, 420); this.flash = .2; this.flashC = C.saft; w.towers.forEach((t, i) => this.after(i * .03, () => { this.M.get(t.id)?.bounce('up'); this.mark(DE.wave, t.x, t.y, 60, C.saft, .45); })); }
    else if (a.k === 'siesta') { this.flash = .3; this.flashC = C.lila; for (let i = 0; i < 3; i++) this.after(i * .42, () => { this.mark(DE.wave, x, y, 560 - i * 90, C.lila, .9); this.mark(DE.wave, x, y, 330 - i * 60, C.gold, .7, { d: .06 }); }); let n = 0; for (const g of w.gels) { if (g.dead || n++ > (spar ? 12 : 30)) continue; const q = g._a || g; for (let j = 0; j < 2; j++) this.part(SH.note, q.x, q.y, 40, C.lila, { rt: 1, T: 1.1, s0: 13, s1: 22, vh: 34, vx: 16 - j * 30, d: .15 + j * .5 + random() * .3 }); } }
    else if (a.k === 'regen') this.shake = max(this.shake || 0, .1);
  },
};

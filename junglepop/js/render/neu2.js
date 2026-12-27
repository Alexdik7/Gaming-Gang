// Ansicht von Drachenflieger und Tierpfleger: Flug, Papierpfeile, Klingen, Beutel, Blitze, Regen, Paket, Tukane, Tiere auf dem Weg, Elefantenherde.
// Wird in view.js in die Klasse View gemischt (yOn, yBild, yRoll, yFlug). Alles hier ist nur Bild, gerechnet wird in js/sim/neu2.js.
import { SH, DE, rgb } from './fx.js';
import { stell, tukan, schildi, kroko, elefant } from './tiere.js';
import { windrad, stein } from './monkeys15.js';
import { flaeche } from './monkeys10.js';
import { kasten } from './monkeys6.js';

const pi = Math.PI, { sin, cos, min, max, random, hypot, atan2, exp, abs } = Math, W3 = [1, 1, 1], N3 = [0, 0, 0], PX = 36, FLUG = 40, VH = 60, VY = 37;   // VH/VY = Versatz zur Kamera: Was fliegt oder auf dem Weg läuft, liegt vor den Gelees, bleibt im Bild aber an derselben Stelle
const C = { ora: rgb('#ff8a1a'), tuer: rgb('#19c2b8'), glut: rgb('#ffb02a'), gold: rgb('#ffd23a'), seil: rgb('#e8b04a'), haken: rgb('#dfe6f2'), wind: rgb('#e6fbff'), wind2: rgb('#a8e6f6'), blau: rgb('#3f9af2'), wasser: rgb('#7cc8ff'), pink: rgb('#ff4ab0'), gelb: rgb('#ffd83a'), gruen: rgb('#7ade3a'), blitz: rgb('#ffe94a'), blitz2: rgb('#8ab4ff'), staub: rgb('#d6b27a'), dunkel: rgb('#0c3f36'), wolke: rgb('#ffffff'), rot: rgb('#ff5a5a'), feder: rgb('#39407a'), saft: rgb('#ffb347'), nuss: rgb('#e6c07a'), nacht: rgb('#22305a') };
const FARBE = [C.blau, C.pink, C.gelb, C.blau, C.gruen, C.ora, C.tuer];
export const FLASH15 = { krokodil: C.gruen, paketp: C.gold };

const dart = (k, c, c2, glow) => { for (const s of [-1, 1]) flaeche(k, 0, c, (u, v) => [17 - 32 * u, 2.6 * v + (1 - u) * .6, s * 10 * v * u], 3, 3, { col2: c2, glow, misch: (u, v) => v }); flaeche(k, 0, c2, (u, v) => [16 - 30 * u, -5 * v * u, 0], 3, 2, { col2: c, glow, misch: (u, v) => v * .6 }); };
const sack = (k, c, c2) => { k.ball(0, c, [0, 0, 0], [10, 10.6, 10], { gloss: 1, col2: c2 }); k.ball(0, c, [0, 10.4, 0], [4.4, 3.4, 4.4], { col2: c2 }); k.ring(0, '#e8a00c', [0, 9.6, 0], 3.6, 1.1, { rot: [pi / 2, 0, 0], gloss: 1 }); };
const TK = (o, s = 1) => [k => stell(k, [0, -7 * s, 0], PX * s, () => tukan(k, 0, { fliegt: 1, ...o, hoch: .75 })), k => stell(k, [0, -7 * s, 0], PX * s, () => tukan(k, 0, { fliegt: 1, ...o, hoch: -.35 }))];
const [t1a, t1b] = TK({}, 1.12), [t2a, t2b] = TK({ brille: 1 }, 1.2), [t4a, t4b] = TK({ tuch: 1 }, 1.6), [t5a, t5b] = TK({ krone: 1 }, 2.05), TIER = (s, fn) => k => stell(k, N3, PX * s, () => fn(k));
export const PG15 = {
  ppf: k => dart(k, '#ff8a1a', '#ffe9c4', .1), ppt: k => dart(k, '#16b8ae', '#e2fff8', .1), gpf: k => dart(k, '#ff7a0c', '#fff0a0', .9),
  apf: k => { k.ball(0, '#e8282e', N3, [9, 8.4, 9], { gloss: .9, col2: '#ff8a5a' }); k.limb(0, '#6a3c1c', [[0, 7, 0], [1.4, 12, 0]], 1.3, 1); k.leaf(0, '#5cc02c', [0, 8, 0], [1, .6, 0], 8, 3); },
  ban: k => k.tube(0, '#f5c21a', [[-10, 4, 0], [-5, -2, 0], [3, -3, 0], [10, 3, 0]], u => 1.2 + 3.6 * sin(pi * (.12 + u * .78)), { seg: 12, ring: 7, gloss: .6, col2: '#fff08a' }),
  mel: k => { k.ball(0, '#7a3ad0', N3, [8.4, 9.6, 8.4], { gloss: .9, col2: '#c89aff' }); for (let i = 0; i < 4; i++) k.leaf(0, '#4fae26', [0, 8, 0], [cos(i * 1.57), .7, sin(i * 1.57)], 8, 2.6); },
  gstein: k => stein(k, 0, N3, 15),
  bsack: k => sack(k, '#1f7fe0', '#a4dcff'), fs1: k => sack(k, '#f02a9a', '#ffa4dc'), fs2: k => sack(k, '#f5b80c', '#fff29a'), fs3: k => sack(k, '#2a86f0', '#9ad4ff'), fs4: k => sack(k, '#4fbe22', '#c4f58a'), fs5: k => sack(k, '#f0621a', '#ffc48a'), fs6: k => sack(k, '#12b0a8', '#a0fff4'),
  hkn: k => { k.ball(0, '#c8d0de', [0, 9, 0], [4.4, 3, 4.4], { gloss: 1, col2: '#ffffff' }); k.tube(0, '#b8c2d4', [[0, 9, 0], [0, 2, 0], [2, -5, 0], [8, -8, 0], [13, -4, 0], [13.6, 2, 0]], [2.6, 1.4], { seg: 16, ring: 7, gloss: 1, col2: '#ffffff' }); },
  kling: k => windrad(k, 0, N3, 15),
  // Fallschirm-Paket
  pkt: k => { kasten(k, 0, '#c08a4a', [0, 0, 0], [30, 23, 24], N3, {}); kasten(k, 0, '#e8323a', [0, 0, 0], [31.4, 24, 6], N3, { gloss: .5 }); kasten(k, 0, '#e8323a', [0, 0, 0], [6, 24.4, 25.2], N3, { gloss: .5 }); k.ball(0, '#ffd23a', [0, 13.6, 0], [6, 4, 6], { gloss: 1 }); },
  schirm: k => { const n = 10; for (let i = 0; i < n; i++) flaeche(k, 0, i % 2 ? '#ffffff' : '#e8323a', (u, v) => { const a = (i + u) / n * pi * 2, r = 33 * sin(v * 1.42), q = 1 - .07 * sin(u * pi) * v; return [cos(a) * r * q, 44 + 25 * cos(v * 1.42), sin(a) * r * q]; }, 3, 6, { gloss: .3 }); k.ball(0, '#ffd23a', [0, 70, 0], 3, { gloss: 1 }); for (let i = 0; i < 6; i++) { const a = i / 6 * pi * 2; k.tube(0, '#f4e2b8', [[cos(a) * 32, 48, sin(a) * 32], [cos(a) * 9, 13, sin(a) * 8]], .8, { seg: 2, ring: 4 }); } },
  // Haspel am Boden: hier ist die Drachenschnur festgemacht
  haspel: k => { k.cyl(0, '#7a4a24', [0, 2.4, 0], 17, 18, 5, { seg: 18, col2: '#a86c38' }); for (const y of [7, 23]) k.cyl(0, '#9a5a26', [0, y, 0], 13.5, 13.5, 3, { seg: 18, col2: '#cf8a44' }); k.ring(0, '#ff8a1a', [0, 24.8, 0], 9.4, 1.5, { rot: [pi / 2, 0, 0], gloss: .6 }); k.ring(0, '#16b8ae', [0, 24.8, 0], 5.6, 1.4, { rot: [pi / 2, 0, 0], gloss: .6 }); k.cyl(0, '#e8d6a4', [0, 15, 0], 8, 8, 14, { seg: 16, col2: '#fff4d2' }); for (let i = 0; i < 5; i++) k.ring(0, '#d2b878', [0, 9.6 + i * 2.7, 0], 8.2, .8, { rot: [pi / 2, 0, 0] }); k.ball(0, '#ffd23a', [0, 26, 0], [4, 3, 4], { gloss: 1 }); k.limb(0, '#7a4a24', [[12, 23, 0], [18, 24, 0], [18, 31, 0]], 1.8, 1.8); k.ball(0, '#e8323a', [18, 32, 0], 3.4, { gloss: .9 }); },
  wolk: k => { for (const [x, y, z, r] of [[0, 0, 0, 15], [-15, -2, 1, 11], [15, -2, 1, 11], [-7, 6, -2, 11], [8, 7, -2, 10]]) k.ball(0, '#f4fbff', [x, y, z], [r, r * .74, r * .8], { col2: '#ffffff', glow: .15 }); },
  tuk1a: t1a, tuk1b: t1b, tuk2a: t2a, tuk2b: t2b, tuk4a: t4a, tuk4b: t4b, tuk5a: t5a, tuk5b: t5b,
  tier1: TIER(1.1, k => schildi(k, 0, 0)), tier2: TIER(1.16, k => schildi(k, 0, 0, { helm: 1 })), tier3: TIER(1.3, k => schildi(k, 0, 0, { maul: 1 })), tier4: TIER(1.25, k => kroko(k, 0, 0)), tier5: TIER(1.75, k => schildi(k, 0, 0, { alt: 1 })),
  rkro: TIER(3.4, k => kroko(k, 0, 0)), ele: TIER(1.5, k => elefant(k, 0, 0, 0, { c: ['#7d8296', '#c2c6d6'], decke: 1, pracht: 1, ruessel: 'hoch' })), eleb: TIER(1.15, k => elefant(k, 0, 0, 0, { ruessel: 'hoch' })),
};
const PLATZ = { ppf: 90, ppt: 90, gpf: 110, apf: 60, ban: 60, mel: 60, gstein: 12, bsack: 40, hkn: 24, kling: 40, pkt: 6, schirm: 6, haspel: 40, wolk: 40, tuk1a: 20, tuk1b: 20, tuk2a: 20, tuk2b: 20, tuk4a: 16, tuk4b: 16, tuk5a: 8, tuk5b: 8, tier1: 20, tier2: 20, tier3: 20, tier4: 20, tier5: 6, rkro: 8, ele: 12, eleb: 12 };
const OBST = ['apf', 'ban', 'mel'], VOGEL = [0, 1, 2, 1, 4, 5], LAUF = [0, 34, 34, 42, 40, 62];
// Rüssel des Babyelefanten an der Figur: Gelenk und Ort
const RUE = [19, [1.62, .6, .7]], ang = a => atan2(sin(a), cos(a));

export const neubild2 = {
  yReset() { this.yw = []; this.yh = []; this.yv = new Map(); this.yk = []; this.yp = []; this.yn = []; this.yz = []; this.yg = new Map(); Object.assign(this.PLATZ, PLATZ); },
  yLuft(t, h = 34) { const m = this.M.get(t.id); return m ? [m.px ?? t.fx, m.py ?? t.fy, (m.ph || 0) + h] : [t.fx ?? t.x, t.fy ?? t.y, FLUG + h]; },
  // Schwebt weich zu seinem Ziel, neigt sich beim Fliegen, unten steht die Haspel mit der Schnur
  yFlug(t, m, w, dt, sdt, rt) {
    const T = dt, x = t.fx ?? t.x, y = t.fy ?? t.y; m.px ??= t.x; m.py ??= t.y; m.ph ??= 0; m.roll ??= 0; if (T > 0) { const ox = m.px, e = 1 - exp(-T * 9); m.px += (x - m.px) * e; m.py += (y - m.py) * e; m.ph += (FLUG - m.ph) * (1 - exp(-T * 4)); const v = max(-1, min(1, (m.px - ox) / T / 190)); m.roll += (v - m.roll) * min(1, T * 6); }
    m.fahrt = m.roll; const h = m.ph + sin(rt * 1.7 + t.id) * 3; m.g.position.set(m.px, h + VH, m.py + VY); this.dec.put(DE.shadow, m.px + 12, m.py + 10, 84, 46, C.dunkel, .85); this.inst('haspel', t.x, t.y, 0, 0, t.id, 0, 1); this.dec.put(DE.shadow, t.x + 3, t.y + 3, 50, 34, C.dunkel, .9);
    const A = [t.x, t.y, 20], B = [m.px, m.py + 2, h + 14], L = hypot(B[0] - A[0], B[1] - A[1]); let V = A; const n = L > 220 ? 6 : 4; for (let i = 1; i <= n; i++) { const u = i / n, N = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u - sin(u * pi) * min(26, L * .12) * (1 + .15 * sin(rt * 3 + i))]; if (N[2] < 4) N[2] = 4; this.seil(V, N, C.seil, 3.4); V = N; }
  },
  ySpritz(x, y, F, c, n) { this.mark(DE.wave, x, y, F, c, .36); this.burst(n, SH.drop, x, y, 14, c, F * 2.3, { T: .5, s0: 12 + F * .06, vh: 90 + F * .8 }); },
  yOn(e, w, t, m, sec) {
    const spar = this.maxDrops < 40;
    switch (e.k) {
      case 'ywurf': {
        m?.hit(); if (t.st.kind === 'drachen') { const [x, y, h] = this.yLuft(t, 42); if (m && e.Z[0]) m.want = max(-.7, min(.7, (e.Z[0].g.x - x) / 160)); for (const { g, dt, i } of e.Z) this.shots.push({ kind: e.art === 'glut' ? 'gpf' : i % 2 ? 'ppt' : 'ppf', x, y, h, x0: x + (i % 3 - 1) * 8, y0: y, h0: h, g, T: sec(dt), t: 0, spin: 0, rk: 1, arc: 4 + i * 2, scl: e.art === 'glut' ? 1.45 : 1.25, tr: e.art === 'glut' ? C.glut : i % 2 ? C.tuer : C.ora, hot: e.art === 'glut' && !spar && i < 3 }); return true; }
        const [x, y, h] = this.hand(t, 1, 52); if (e.Z[0]) this.aim(t, e.Z[0].g); for (const { g, dt, i } of e.Z) this.shots.push({ kind: OBST[(t.cnt + i) % 3], x, y, h, x0: x, y0: y, h0: h, g, T: sec(dt), t: 0, spin: 9, arc: 26, tr: C.saft }); return true;
      }
      case 'yrad': { const [x, y] = this.yLuft(t); this.mark(DE.wave, x, y, e.F, C.glut, .4); if (!spar) for (let i = 0; i < 5; i++) { const a = this.rt * 4 + i * 1.257; this.part(SH.streak, x + cos(a) * e.F * .8, y + sin(a) * e.F * .7, 22, i % 2 ? C.tuer : C.ora, { T: .16, s0: 44, s1: 16, w: 1, th: 10, rot: a + pi / 2, a: .8 }); } return true; }
      case 'ywinde': { m?.hit(); for (const g of e.L) this.yw.push({ t, g, T: max(.08, sec(e.dt)), u: 0, ab: 0 }); return true; }
      case 'ywind': {
        const [x, y] = this.yLuft(t); if (m) m.pust = .3; this.mark(DE.wave, x, y, e.F, C.wind, .5); this.mark(DE.wave, x, y, e.F * .66, C.wind2, .4, { d: .07 });
        for (let i = 0; i < (spar ? 6 : 14); i++) { const a = i / 14 * 6.283 + random() * .4, v = e.F * 2.6; this.part(SH.puff, x + cos(a) * 20, y + sin(a) * 14, 16, i % 2 ? C.wind : C.wind2, { T: .42, s0: 16, s1: 40, vx: cos(a) * v, vy: sin(a) * v * .8, dr: 2, a: .8 }); } if (e.gross) this.shake = max(this.shake || 0, .06); return true;
      }
      case 'ysack': { m?.hit(); const [x, y, h] = this.yLuft(t, 26); for (const p of e.P) this.yh.push({ art: e.farbe ? 'fs' + (p.i % 6 + 1) : 'bsack', x0: x, y0: y, h0: h, x1: p.x, y1: p.y, T: sec(p.dt), t: 0, c: FARBE[e.farbe ? p.i % 6 + 1 : 0] }); return true; }
      case 'yplatz': { const c = FARBE[e.farbe ? (e.farbe - 1) % 6 + 1 : 0]; this.ySpritz(e.x, e.y, e.F, c, spar ? 4 : 9); this.part(SH.star, e.x, e.y, 20, W3, { T: .15, s0: e.F * .7, s1: e.F * 1.4, rot: random() * 3 }); if (e.farbe) this.mark(DE.splat, e.x, e.y, e.F * .8, c, 2.2, { rot: random() * 6, a: .8 }); return true; }
      case 'yblitz': {
        m?.hit(); const [x, y, h] = this.yLuft(t, 74); let q = [x, y, h]; e.P.slice(1).forEach(([a, b], i) => { const z = [a, b, 22], c = i % 2 ? C.blitz2 : C.blitz; this.arcs.push({ A: q, B: z, c, w: i ? 58 : 76, t: -i * .014, T: .22 }); q = z; if (!spar || i % 2 === 0) this.part(SH.star, a, b, 22, i % 2 ? c : W3, { T: .17, s0: 18, s1: 40, d: i * .014, rot: random() * 3 }); }); this.part(SH.glow, x, y, h, C.blitz, { T: .18, s0: 60, s1: 120 }); return true;
      }
      case 'yregen': { if (!spar) for (const g of w.gels.slice(0, 24)) if (random() < .5) this.part(SH.drop, g.x + (random() - .5) * 26, g.y, 30, C.wasser, { T: .3, s0: 10, vh: 60, vx: (random() - .5) * 90, g: 300 }); return true; }
      case 'yrett': { m?.hit(); for (const g of e.L) this.yg.set(g, 1); return true; }
      case 'ytuk': { let V = this.yv.get(t.id); if (!V) this.yv.set(t.id, V = []); let b = V.find(v => v.i === e.i); const [x, y, h] = this.yNest(t, m, e.i); if (!b) V.push(b = { i: e.i, x, y, h, W: 0 }); Object.assign(b, { t, art: e.art, g: e.g, x0: b.x, y0: b.y, h0: b.h, u: 0, T: max(.1, sec(e.dt)), was: 'hin', trag: e.trag, warte: 0, seite: e.i % 2 ? 1 : -1 }); if (m) m.hit(); return true; }
      case 'ypick': {
        const c = e.art >= 4, b = this.yv.get(t.id)?.find(v => v.i === e.i); if (b) { b.was = 'halt'; b.warte = .12; b.g = e.g; } this.part(SH.star, e.x, e.y, 24, c ? C.gold : W3, { T: .16, s0: c ? 40 : 20, s1: c ? 110 : 50, rot: random() * 3 }); if (!spar || c) this.burst(c ? 7 : 3, SH.leaf, e.x, e.y, 34, C.feder, c ? 170 : 90, { T: .55, s0: 12, vh: 90, vr: 7 });
        if (e.F) { this.mark(DE.wave, e.x, e.y, e.F, C.gold, .36); this.shake = max(this.shake || 0, e.art >= 5 ? .1 : .05); if (e.art >= 5) { this.burst(spar ? 3 : 7, SH.puff, e.x, e.y, 10, C.staub, 160, { T: .4, s0: 22, vh: 40 }); this.yh.push({ art: 'gstein', x0: e.x, y0: e.y, h0: 40, x1: e.x, y1: e.y, T: .1, t: 0, c: C.staub }); } } return true;
      }
      case 'ybiss': { const L = this.yn, q = L.find(v => v.t === t); if (q) q.biss = .26; const g = e.art >= 3; this.part(SH.star, e.x, e.y, 22, g ? W3 : C.gruen, { T: .15, s0: g ? 26 : 16, s1: g ? 30 + e.w * 1.5 : 44, rot: random() * 3 }); if (g && !spar) this.burst(e.art >= 5 ? 7 : 4, SH.drop, e.x, e.y, 18, e.art === 4 ? C.gruen : C.pink, 110, { T: .4, s0: 11, vh: 80 }); if (e.art >= 5) this.mark(DE.wave, e.x, e.y, e.w * 1.4, C.gruen, .4); return true; }
      case 'ynass': { const A = m ? this.amGelenk(m, ...RUE) : [t.x + 30, t.y, 30]; this.yz.push({ A, x: e.x, y: e.y, T: sec(e.dt), t: 0 }); return true; }
      case 'ynassda': { this.ySpritz(e.x, e.y, e.F, C.wasser, spar ? 4 : 10); this.part(SH.puff, e.x, e.y, 14, C.wind, { T: .3, s0: e.F * .6, s1: e.F * 1.2, a: .7 }); return true; }
      case 'ybeb': {
        if (m) { m.stampf = .5; } this.after(.28, () => { for (const [r, d] of [[1, 0], [.68, .08], [.38, .15]]) this.mark(DE.wave, t.x, t.y, e.R * r, d ? C.staub : C.nuss, .55, { d }); for (let i = 0; i < (spar ? 6 : 16); i++) { const a = random() * 6.283, r = e.R * (.25 + random() * .7); this.part(SH.puff, t.x + cos(a) * r, t.y + sin(a) * r * .9, 6, C.staub, { T: .4, s0: 20, s1: 6, vh: 60 + random() * 50, g: 160 }); } this.shake = max(this.shake || 0, .13); }); return true;
      }
      case 'yherde': { m?.hit(); this.shake = max(this.shake || 0, .3); for (const a of this.path.ab) { const s = this.path.bis(a), q = this.path.at(s - 20, {}); this.mark(DE.wave, q.x, q.y, 120, C.staub, .6); this.burst(spar ? 5 : 12, SH.puff, q.x, q.y, 8, C.staub, 180, { T: .6, s0: 26, vh: 60 }); } return true; }
      case 'ykroko': { m?.hit(); for (const [x, y, dt] of e.A) { this.yk.push({ x, y, T: sec(dt), t: 0, zu: 0 }); this.mark(DE.wave, x, y, e.F * .8, C.gruen, sec(dt)); } return true; }
      case 'yhapp': { const q = this.yk.find(k => !k.zu && abs(k.x - e.x) < 2 && abs(k.y - e.y) < 2); if (q) q.zu = 1; this.ySpritz(e.x, e.y, e.F, C.gruen, spar ? 8 : 20); this.mark(DE.wave, e.x, e.y, e.F * 1.25, C.gold, .5, { d: .06 }); this.part(SH.star, e.x, e.y, 40, W3, { T: .22, s0: e.F * .8, s1: e.F * 2, rot: random() * 3 }); this.burst(spar ? 5 : 12, SH.puff, e.x, e.y, 8, C.staub, 210, { T: .5, s0: 24, vh: 60 }); this.shake = max(this.shake || 0, .26); return true; }
      case 'ypaket': { if (m) { m.hit(); m.post = 1.4; } const [x, y, h] = this.yLuft(t, 20); this.yp.push({ x0: x + 24, y0: y, h0: h + 26, x: e.x, y: e.y, T: max(.05, sec(e.dt)), t: 0, liegt: 0 }); return true; }
      case 'ypaketda': { this.muenzen(e.x, e.y, e.m ? spar ? 8 : 18 : 0); if (e.l) for (let i = 0; i < 6; i++) this.yh.push({ art: 'herz', x0: e.x, y0: e.y, h0: 26, x1: e.x + (i - 2.5) * 24, y1: e.y - 14 + abs(i - 2.5) * 6, h1: 96, T: .8, t: -i * .03, rt: 1, still: 1 }); this.mark(DE.wave, e.x, e.y, 80, C.gold, .5); this.part(SH.star, e.x, e.y, 34, C.gold, { rt: 1, T: .3, s0: 50, s1: 130, rot: .4 }); return true; }
    } return false;
  },
  // Wo ein Tukan an der Figur sitzt
  yNest(t, m, i) { const a = t.tiers[0]; if (!m) return [t.x, t.y, 60]; return a >= 4 ? this.amGelenk(m, 11, a >= 5 ? [.92, 1.7, -.1] : [.84, 1.75, -.05]) : a === 3 ? this.amGelenk(m, 22, [.5 + i * .3, 1.75, .12]) : this.amGelenk(m, 10, [-.7, 1.15, .22]); },
  // Elefantenherde zieht den Weg zurück. true = gezeichnet
  yRoll(r, q, sdt) {
    if (!r.herde) return false; r.rot = (r.rot || 0) + sdt; const spar = this.maxDrops < 40;
    for (const [d, o, k] of [[0, -20, 'ele'], [-58, 20, 'ele'], [-104, -12, 'eleb']]) { const s = r.s - d; if (s > this.path.bis(r.s) || s < r.end) continue; const p = this.path.at(s, {}), v = this.path.at(max(r.end, s - 8), {}), dx = v.x - p.x, dy = v.y - p.y, l = hypot(dx, dy) || 1, x = p.x - dy / l * o, y = p.y + dx / l * o, j = r.rot * 11 + d; this.inst(k, x, y + 4 + VY, abs(sin(j)) * 9 + VH, -.5, atan2(dx, dy), sin(j * .5) * .08, 1.05); this.dec.put(DE.shadow, x + 4, y + 8, 78, 50, C.dunkel, 1); if (sdt > 0 && random() < (spar ? .3 : .8)) this.part(SH.puff, x + (random() - .5) * 34, y + 8, 5, C.staub, { T: .5, s0: 24, s1: 8, vh: 30 + random() * 40, a: .85 }); }
    return true;
  },
  yBild(w, D, dt, sdt, rt) {
    for (let i = this.yn.length - 1; i >= 0; i--) if (!this.M.has(this.yn[i].t.id)) this.yn.splice(i, 1);
    const P = this.parts, spar = this.maxDrops < 40, fight = w.phase === 'fight', put = (sh, x, y, h, c, W, H, a = 1, rot = 0) => P.put({ sh, x, y, h, c, rot }, W, H, a); let regen = 0;
    for (const t of w.towers) {
      if (t.type !== 'drachen' && t.type !== 'pfleger') continue; const m = this.M.get(t.id); if (!m) continue; for (const k of ['pust', 'post', 'stampf']) if (m[k] > 0) m[k] -= sdt || dt; const [a, b, c] = t.tiers;
      if (t.type === 'drachen') {
        if (c >= 5) regen = 1; if (t.st.rad && fight) { const F = t.st.rad.F, n = a >= 5 ? 8 : 5; for (let i = 0; i < n; i++) { const o = rt * 4 + i / n * 6.283, x = m.px + cos(o) * F * .84, y = m.py + sin(o) * F * .72; this.inst('kling', x, y + VY, 24 + VH, -.7, 0, -rt * 16, a >= 4 ? 1.15 : 1); } D.put(DE.wave, m.px, m.py, F * 1.9, F * 1.66, C.glut, .4, .86); }
        if (c === 4 && !spar && random() < dt * 5) this.part(SH.blitz, m.px + (random() - .5) * 80, m.py, m.ph + 60 + random() * 50, C.blitz, { rt: 1, T: .14, s0: 30, s1: 22, rot: random() * 6 });
        if (abs(m.roll) > .35 && sdt > 0 && random() < .4) this.part(SH.puff, m.px - Math.sign(m.roll) * 26, m.py, m.ph + 20 + random() * 60, C.wind, { T: .4, s0: 10, s1: 22, a: .6 });
      } else if (b) this.yTier(w, t, m, sdt, dt, rt, fight);
    }
    // Monsun: Regen auf dem ganzen Weg
    if (regen && fight) { D.put(DE.veil, 500, 280, 1900, 1300, C.nacht, .13); const A = this.path.ab, U = this.t * 2.6; for (let i = 0; i < (spar ? 34 : 90); i++) { const o = U * (.85 + i % 5 * .08) + i * .618, n = Math.floor(o), u = o - n, r = z => abs(sin(n * 12.9898 + i * 78.233 + z * 37.719) * 43758.5453) % 1, s0 = A[i % A.length], q = this.path.at(s0 + r(1) * (this.path.bis(s0) - s0), this.q), x = q.x + (r(2) - .5) * 74, y = q.y + (r(3) - .5) * 56; if (u < .72) { const v = u / .72; put(SH.streak, x + 16 * (1 - v), y, 8 + 210 * (1 - v), C.wasser, 34, 5.5, .95, 1.66); } else { const v = (u - .72) / .28; D.put(DE.wave, x, y, 34, 24, C.wind, .85 * (1 - v), .35 + v * .6); } } }
    // Seilwinde
    for (let i = this.yw.length - 1; i >= 0; i--) {
      const L = this.yw[i], g = L.g; L.u += sdt; const u = min(1, L.u / L.T), weg = g.dead || g.leak || !fight || (u >= 1 && !g.zug && L.u > L.T + .06) || L.u > L.T + 2; if (weg) L.ab += sdt || dt; if (L.ab > .16 || !this.M.has(L.t.id)) { this.yw.splice(i, 1); continue; }
      const A = this.yLuft(L.t, 22), q = g._a || g; if (!weg || !L.p) L.p = [q.x, q.y + 1, 24 + (q.lift || 0)]; const f = L.ab ? 1 - L.ab / .16 : u, B = [A[0] + (L.p[0] - A[0]) * f, A[1] + (L.p[1] - A[1]) * f, A[2] + (L.p[2] - A[2]) * f]; this.seil(A, B, C.seil, 5); this.inst('hkn', B[0], B[1] + 1 + VY, B[2] - 4 + VH, -.4, 0, sin(rt * 14) * .15, 1.3);
    }
    // Geworfenes: Beutel, Steine, Herzen
    for (let i = this.yh.length - 1; i >= 0; i--) { const b = this.yh[i]; b.t += b.rt ? dt : sdt; if (b.t < 0) continue; const u = b.t / b.T; if (u >= 1) { this.yh.splice(i, 1); continue; } const x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u, h = b.h0 + ((b.h1 ?? 12) - b.h0) * (b.still ? u : u * u); if (b.still) { this.inst(b.art, x, y + VY, h + VH, -.5, sin(rt * 5 + i) * .3, 0, 1.6 * min(1, (1 - u) * 3)); continue; } this.inst(b.art, x, y + VY, h + VH, b.t * 7, 0, b.t * 5, 1.25); D.put(DE.shadow, x, y, 34 * u + 8, 20 * u + 5, C.dunkel, .9 * u); if (sdt > 0 && !spar && random() < .4) this.part(SH.drop, x, y, h, b.c, { T: .3, s0: 7, vh: 20 }); }
    // Wasserstrahl des Babyelefanten
    for (let i = this.yz.length - 1; i >= 0; i--) { const z = this.yz[i]; z.t += sdt; if (z.t > z.T + .22) { this.yz.splice(i, 1); continue; } for (let q = 0; q < 16; q++) { const v = z.t / z.T - q * .055; if (v < 0 || v > 1) continue; const x = z.A[0] + (z.x - z.A[0]) * v, y = z.A[1] + (z.y - z.A[1]) * v, h = z.A[2] * (1 - v) + 14 * v + 46 * sin(v * pi); put(SH.blase, x, y, h, q % 3 ? C.wasser : C.wind, 17 + q * .5, 17 + q * .5, 1); } }
    // Vom Wolkenflieger getragen: das Gelee reist auf einer Wolke zum Eingang
    for (const [g] of this.yg) { if (g.dead || g.leak || !g.zug || !fight) { this.yg.delete(g); continue; } const p = g._a; if (p) { this.inst('wolk', p.x, p.y + 4 + VY, (p.lift || 0) + VH - 4, -.3, 0, sin(rt * 8) * .1, 1.3); if (sdt > 0 && !spar) this.part(SH.puff, p.x, p.y, p.lift || 0, C.wolke, { T: .4, s0: 20, s1: 6, a: .7 }); } }
    this.yVoegel(w, dt, sdt, rt, fight);
    // Krokodil aus der Tiefe
    for (let i = this.yk.length - 1; i >= 0; i--) { const q = this.yk[i]; if (q.zu) q.zu += sdt || dt; else q.t += sdt; const a = q.T - q.t; if (q.zu > 1.75 || (!fight && !q.zu)) { this.yk.splice(i, 1); continue; } if (!q.zu && a > .3) { D.put(DE.wave, q.x, q.y, 150, 110, C.gruen, .7, (rt * 2) % 1); if (sdt > 0 && random() < .5) this.part(SH.puff, q.x + (random() - .5) * 60, q.y, 4, C.staub, { T: .35, s0: 18, s1: 6, vh: 50 }); continue; } const z = q.zu ? q.zu - 1 : 0, u = q.zu ? (z < .22 ? 1 + .12 * sin(z / .22 * pi) : max(0, 1 - (z - .22) / .5)) : 1 - a / .3, k = min(1, u); if (k <= 0) continue; const s = k > 1 ? k : k * (2 - k); this.inst('rkro', q.x, q.y + 16 + VY, VH - 60 * (1 - s), -.5 + .3 * (q.zu ? sin(min(1, z / .2) * pi) : 0), .42 + sin(rt * 9) * .06, 0, (.35 + .65 * s) * 1.0, .25 + .75 * s); D.put(DE.shadow, q.x, q.y + 6, 190 * s, 120 * s, C.dunkel, 1); }
    // Paket am Fallschirm
    for (let i = this.yp.length - 1; i >= 0; i--) { const p = this.yp[i]; p.t += sdt || (fight ? 0 : dt); const u = min(1, p.t / p.T); if (u >= 1) { p.liegt += dt; if (p.liegt > .5) { this.yp.splice(i, 1); continue; } } const x = p.x0 + (p.x - p.x0) * u, y = p.y0 + (p.y - p.y0) * u, h = 14 + (p.h0 - 14) * (1 - u), z = 1 - p.liegt / .5, s = .5 + .5 * min(1, u * 5), wi = u < 1 ? sin(rt * 3.4) * .14 : 0; this.inst('pkt', x, y + VY, h + VH, -.5, .3, wi, s * (z < 1 ? .4 + z * .6 : 1)); if (u < 1) this.inst('schirm', x, y + VY, h + 4 + VH, -.3, rt * .5, wi, s * min(1, u * 6 + .2)); D.put(DE.shadow, x + 4, y + 5, 20 + 34 * u, 12 + 20 * u, C.dunkel, 1); }
  },
  // Das Tier läuft auf seiner Strecke, nach der Runde sitzt es wieder beim Pfleger
  yTier(w, t, m, sdt, dt, rt, fight) {
    const b = t.tiers[1]; let q = this.yn.find(v => v.t === t); const da = fight && t.tg && t.ts != null; if (da && !q) this.yn.push(q = { t, s: t.ts, W: 0, da: 0, biss: 0, x: t.x + 30, y: t.y }); if (!q) { m.aus = 0; return; }
    q.da = max(0, min(1, q.da + (da ? 1 : -1) * dt * 5)); if (!da && q.da <= 0) { this.yn.splice(this.yn.indexOf(q), 1); m.aus = 0; return; } m.aus = 1; if (q.biss > 0) q.biss -= sdt || dt;
    if (da) { const v = t.ts - q.s; q.s += abs(v) > 90 ? v : v * min(1, (sdt || dt) * 12); const p = this.path.at(q.s, {}), z = this.path.at(min(this.path.bis(q.s), q.s + 6), {}), dx = p.x - z.x, dy = p.y - z.y; if (hypot(dx, dy) > .5) q.Z = atan2(dx, dy); q.lauf = abs(v) > .6 ? 1 : 0; q.x = p.x; q.y = p.y; } q.W += ang((q.Z ?? 0) - q.W) * min(1, dt * 9);
    const u = q.biss > 0 ? sin((1 - q.biss / .26) * pi) : 0, g = b === 4 ? 13 : 8, j = q.lauf ? rt * g : 0, n = this.path.unter(q.s) ? 0 : q.da; if (!n) return; const F = LAUF[b];
    this.inst('tier' + b, q.x + sin(q.W) * u * 16, q.y + 6 + VY + cos(q.W) * u * 12, abs(sin(j)) * (b === 4 ? 6 : 2.5) + u * 9 + VH, -.5, q.W, sin(j) * (b === 4 ? .08 : .06), n * (1 + u * .16)); this.dec.put(DE.shadow, q.x + 3, q.y + 6, F * 1.9 * n, F * 1.25 * n, C.dunkel, 1); if (q.lauf && sdt > 0 && random() < .12) this.part(SH.puff, q.x, q.y + 6, 4, C.staub, { T: .35, s0: 14, s1: 5, vh: 20, a: .7 });
  },
  // Tukane: fliegen im Bogen hin, picken, tragen zurück und kehren zu ihrem Platz heim
  yVoegel(w, dt, sdt, rt, fight) {
    for (const [id, V] of this.yv) {
      const m = this.M.get(id); if (!m) { this.yv.delete(id); continue; } for (let i = V.length - 1; i >= 0; i--) {
        const b = V[i], d = b.was === 'heim' || !fight ? sdt || dt : sdt, gr = b.art >= 4, px = b.x, py = b.y; b.u += d; if (!fight && b.was !== 'heim') { b.was = 'heim'; b.u = 0; b.x0 = b.x; b.y0 = b.y; b.h0 = b.h; }
        if (b.was === 'hin') { const q = b.g._a || b.g, u = min(1, b.u / b.T), e = u * u * (3 - 2 * u), L = hypot(q.x - b.x0, q.y - b.y0) || 1, o = sin(u * pi) * min(60, L * .3) * b.seite; b.x = b.x0 + (q.x - b.x0) * e - (q.y - b.y0) / L * o; b.y = b.y0 + (q.y - b.y0) * e + (q.x - b.x0) / L * o; b.h = b.h0 + (30 - b.h0) * (gr ? u ** 3 : u) + sin(u * pi) * (gr ? 80 : 34); if (b.u > b.T + .3) { b.was = 'halt'; b.warte = 0; } }
        else if (b.was === 'halt') { const q = b.g?._a; if (b.g?.zug && !b.g.dead && q) { b.x = q.x; b.y = q.y; b.h = (q.lift || 0) + 46; b.trug = 1; } else if ((b.warte -= d) <= 0) { b.was = 'heim'; b.u = 0; b.x0 = b.x; b.y0 = b.y; b.h0 = b.h; } }
        if (b.was === 'heim') { const N = this.yNest(b.t, m, b.i), u = min(1, b.u / .5), e = u * (2 - u); b.x = b.x0 + (N[0] - b.x0) * e; b.y = b.y0 + (N[1] - b.y0) * e; b.h = b.h0 + (N[2] - b.h0) * e + sin(u * pi) * 26; if (gr) b.x += sin(u * pi) * 46; if (u >= 1) { V.splice(i, 1); continue; } }
        const dx = b.x - px, dy = b.y - py; if (hypot(dx, dy) > .3) b.W += ang(atan2(dx, dy) - b.W) * min(1, dt * 14); const n = VOGEL[b.art], k = 'tuk' + n + (sin(rt * (gr ? 17 : 26) + b.i * 2) > 0 ? 'a' : 'b'); this.inst(k, b.x, b.y + VY, b.h + VH, -.42, b.W, 0, gr && b.was === 'heim' ? 1 - .35 * min(1, b.u / .5) : 1); this.dec.put(DE.shadow, b.x + 6, b.y + 6, gr ? 66 : 36, gr ? 36 : 20, C.dunkel, .8); if (gr && sdt > 0 && random() < .4) this.part(SH.puff, b.x, b.y, b.h, C.wind, { T: .3, s0: 14, s1: 26, a: .5 });
        if (b.art >= 5 && b.was === 'hin') this.inst('gstein', b.x, b.y + 4 + VY, b.h - 20 + VH, rt * 2, rt, 0, .9);
      } m.fort = V.length ? 1 : 0; if (!V.length) this.yv.delete(id);
    }
  },
};

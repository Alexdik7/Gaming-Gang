// Ansicht der Technik-Affen aus Schritt 5: Federpfeile, Mörser, Doppeldecker, Wasserstrahl, Flutwelle und Zielpunkte.
// Wird in view.js in die Klasse View gemischt. Alles hier ist nur Bild, gerechnet wird in js/sim/world.js.
import { ST, CT } from './stage.js';
import { SH, DE, rgb } from './fx.js';
import { acorn } from './monkeys.js';
const pi = Math.PI, { sin, cos, min, max, random, hypot, exp } = Math, W3 = [1, 1, 1], HOCH = 72;
const C = { w1: rgb('#2f8fff'), w2: rgb('#6fd6ff'), w3: rgb('#d8f6ff'), gold: rgb('#ffd23a'), fire: rgb('#ff6a14'), smoke: rgb('#f3e6d6'), dust: rgb('#e8cc98'), dark: rgb('#1c4a18'), leaf: rgb('#7be03c'), red: rgb('#ff4a5a'), sel: rgb('#fff2b0'), stein: rgb('#b9bec6'), pap: [rgb('#ff4a3a'), rgb('#ffd23a'), rgb('#3f9bff'), rgb('#5cf04a')] };
const ang = a => { while (a > pi) a -= 2 * pi; while (a < -pi) a += 2 * pi; return a; }, kreis = (n, f) => { for (let i = 0; i < n; i++) f(i / n * pi * 2, i); };
const pfeil = (k, l, c, sp, r) => { k.cyl(0, '#c98a3a', [0, 0, 0], r, r, l, { rot: [0, 0, pi / 2] }); k.spike(0, sp, [l * .46, 0, 0], [1, 0, 0], r * 2.1, l * .4, { gloss: 1 }); for (const a of [.5, 2.6, 4.7]) k.leaf(0, c, [-l * .3, 0, 0], [-.9, cos(a) * .5, sin(a) * .5], l * .45, l * .13, { bend: 0, rib: '#ffffff' }); };
const melone = (k, r) => { k.ball(0, '#4fbf3a', [0, 0, 0], r, { gloss: .9, col2: '#8be04a' }); kreis(8, a => k.tube(0, '#1c6b2a', [-1.3, -.6, 0, .6, 1.3].map(e => [cos(a) * cos(e) * r, sin(e) * r, sin(a) * cos(e) * r]), r * .085, { seg: 8, ring: 5 })); };
export const PG3 = {
  pfeil: k => pfeil(k, 26, '#ffd23a', '#2a2730', 1.5), pfeil2: k => pfeil(k, 32, '#ff7a1e', '#fffaf0', 2), pfeil5: k => { pfeil(k, 46, '#ffc52e', '#7dffa0', 3.2); k.ring(0, '#ffc52e', [4, 0, 0], 5, 1.6, { rot: [0, pi / 2, 0], gloss: 1 }); }, pfeil6: k => pfeil(k, 26, '#ff4a3a', '#20202a', 1.7), feder: k => pfeil(k, 22, '#22c0a8', '#ffc52e', 1.3),
  knall: k => acorn(k, 0, [0, 0, 0], 12), schwarz: k => { acorn(k, 0, [0, 0, 0], 15, { nut: '#3a3440', cap: '#211d28' }); k.ring(0, '#7a8088', [0, -2, 0], 14, 2.4, { rot: [pi / 2, 0, 0], gloss: 1 }); }, glut: k => { k.ball(0, '#ffd21f', [0, -2, 0], 12, { glow: .9, col2: '#fff6a0' }); k.ball(0, '#6e4022', [0, 6, 0], [13, 7, 13]); }, fels: k => { k.ball(0, '#8f959d', [0, 0, 0], 23, { gloss: .2 }); kreis(5, a => k.tube(0, '#ff7a14', [[cos(a) * 14, 18, sin(a) * 14], [cos(a + .3) * 23, 5, sin(a + .3) * 23], [cos(a - .1) * 22, -9, sin(a - .1) * 22]], 2, { seg: 6, ring: 5, glow: 1.2 })); },
  kern: k => { k.ball(0, '#c9782a', [0, 0, 0], [8, 5.4, 5.4], { gloss: .8 }); k.ball(0, '#6e4022', [-4, 0, 0], [4.6, 5.8, 5.8]); }, kern2: k => { k.spike(0, '#d98a3a', [-6, 0, 0], [1, 0, 0], 6, 19, { gloss: .9 }); k.ball(0, '#7a3f1c', [-6, 0, 0], [4, 6, 6]); }, zielkern: k => { k.spike(0, '#6fd6ff', [-6, 0, 0], [1, 0, 0], 5.4, 20, { gloss: 1, glow: .8 }); k.ball(0, '#ffffff', [-6, 0, 0], 4.6, { glow: 1 }); },
  bfrucht: k => { k.ball(0, '#e0142e', [0, 0, 0], 11, { gloss: 1, col2: '#ff5a5a' }); kreis(4, a => k.leaf(0, '#4fbf2a', [0, 9, 0], [cos(a), .2, sin(a)], 10, 3, { up: [0, 1, 0], bend: .3 })); }, bmel: k => melone(k, 17), bmel2: k => melone(k, 25),
  flasche: k => { k.cyl(0, '#4fd84a', [0, 0, 0], 6, 6, 20, { rot: [0, 0, pi / 2], gloss: 1, glow: .3 }); k.ball(0, '#4fd84a', [10, 0, 0], 6, { gloss: 1 }); k.cyl(0, '#e8322f', [15, 0, 0], 3, 3, 6, { rot: [0, 0, pi / 2], gloss: .8 }); for (const a of [.5, 2.6, 4.7]) k.leaf(0, '#e8322f', [-8, cos(a) * 5, sin(a) * 5], [-.8, cos(a), sin(a)], 11, 4, { bend: 0 }); },
  flut: k => { const T = (y, z, r, c, o) => k.tube(0, c, [[-50, y * .5, z - 3], [-28, y * .92, z], [0, y, z + 2], [28, y * .92, z], [50, y * .5, z - 3]], u => r * (.45 + .55 * sin(pi * u)), { seg: 16, ring: 9, gloss: 1, ...o }); T(12, -8, 17, '#1f74d0'); T(28, -3, 15, '#2f8fee'); T(42, 4, 12, '#4fb8ff', { glow: .15 }); T(50, 15, 8, '#bfeeff', { glow: .4 }); for (let i = 0; i < 9; i++) { const x = (i - 4) * 10.5; k.ball(0, '#ffffff', [x, 51 - Math.abs(i - 4) * 4 + (i % 2) * 4, 18 + (i % 3) * 3], 6.5 + (i % 3) * 1.6, { glow: .3 }); } for (let i = 0; i < 8; i++) k.ball(0, '#e8fbff', [(i - 3.5) * 12, 4, 14 + (i % 2) * 6], 5 + (i % 3), { glow: .3 }); },
  platz: k => { k.cyl(0, '#8a5a34', [0, 2, 0], 38, 36, 5, { seg: 24 }); k.cyl(0, '#d9a45a', [0, 4.4, 0], 34, 34, 1.4, { seg: 24 }); for (let i = -2; i < 3; i++) k.tube(0, '#b9783c', [[-Math.sqrt(1050 - i * i * 144), 5.4, i * 12], [0, 5.4, i * 12], [Math.sqrt(1050 - i * i * 144), 5.4, i * 12]], .9, { seg: 2, ring: 4 }); k.ring(0, '#ffd23a', [0, 5.6, 0], 27, 1.9, { rot: [pi / 2, 0, 0] }); kreis(4, a => k.ball(0, '#ffe45a', [cos(a + .78) * 35, 6, sin(a + .78) * 35], 3, { glow: .9 })); },
};
export const FLASH3 = { post: C.gold, trommelf: C.fire, teppich: C.leaf, welle: C.w1 };
export const technik = {
  // Ereignisse. true = erledigt
  tOn(e, w, t, m, sec) {
    const k = e.k, ty = t?.type, a = t?.tiers, spar = this.maxDrops < 40, S = o => this.shots.push({ t: 0, spin: 0, ...o });
    if (k === 'throw' && ty === 'blasrohr') {
      m?.hit(); this.aim(t, e.g); const kind = a[0] >= 5 ? 'pfeil5' : a[2] >= 4 ? 'feder' : a[0] >= 2 ? 'pfeil2' : a[1] >= 2 ? 'pfeil6' : 'pfeil', [x0, y0, h0] = this.hand(t, -1.75, 40), y = y0 + (a[2] >= 3 ? (e.i ? 5 : -5) : 0), T = sec(e.dt); S({ kind, x: x0, y, h: h0, x0, y0: y, h0, g: e.g, T, rk: 1, arc: 2, tr: a[0] >= 5 ? C.gold : W3 }); this.part(SH.puff, x0, y, h0, W3, { T: .22, s0: 9, s1: 26, a: .7 });
      if (a[0] >= 4) { const g = e.g._a || e.g, dx = g.x - x0, my = (g.y - y) * ST - (18 - h0) * CT, q = Math.abs(my) * .5 * CT / ST + 4; this.part(SH.streak, (x0 + g.x) / 2, (y + g.y) / 2 + q * CT, (h0 + 18) / 2 + q * ST, a[0] >= 5 ? C.gold : W3, { T: .2, s0: hypot(dx, my), s1: hypot(dx, my), th: a[0] >= 5 ? 22 : 10, rot: Math.atan2(-my, dx), a: .8 }); } return true;
    }
    if (k === 'lob' && e.mrs) { // Knallnuss: hoch hinaus und steil herab
      const kind = a[0] >= 5 ? 'fels' : a[2] >= 1 ? 'glut' : a[0] >= 2 ? 'schwarz' : 'knall'; let x, y, h; if (e.sky) { x = e.x - 80 - random() * 60; y = e.y - 40; h = 460; } else { m?.hit(); if (a[1] >= 5) { x = t.x + (e.i - 3.5) * 8.4; y = t.y - 18; h = 92 - Math.abs(e.i - 3.5) * 7; } else [x, y, h] = this.hand(t, 1.3 + (a[1] >= 3 && e.i ? .35 * e.i : 0), 44); this.part(SH.puff, x, y, h, C.smoke, { T: .34, s0: 14, s1: 46, a: .8, vh: 40 }); this.part(SH.star, x, y, h, C.gold, { T: .12, s0: 22, s1: 40 }); }
      S({ kind, x, y, h, x0: x, y0: y, h0: h, x1: e.x, y1: e.y, h1: 6, T: sec(e.dt), spin: 7, arc: e.sky ? .01 : 190, tr: a[2] >= 1 ? C.fire : C.smoke, tail: 1, hot: a[2] >= 2 }); return true;
    }
    if (k === 'lob' && e.fall) { const x = m?.px ?? t.fx, y = m?.py ?? t.fy, h = (m?.ph ?? HOCH) - 6; S({ kind: ['bfrucht', 'bmel', 'bmel2'][e.mel], x, y, h, x0: x, y0: y, h0: h, x1: e.x, y1: e.y, h1: 8, T: sec(e.dt), spin: 8, arc: 4, sch: 1 }); return true; }
    if (k === 'lob' && e.flasche) { const x = t.x + 26 + (e.i % 3) * 7, y = t.y - 4, h = 36; S({ kind: 'flasche', x, y, h, x0: x, y0: y, h0: h, x1: e.x, y1: e.y, h1: 14, T: sec(e.dt), rk: 2, arc: 34, tr: C.w2, tail: 1 }); this.burst(spar ? 2 : 4, SH.drop, x, y, h, C.w2, 60, { T: .3, s0: 9 }); return true; }
    if (k === 'ring') { m?.hit();
      const x0 = m?.px ?? e.x, y0 = m?.py ?? e.y, h0 = (m?.ph ?? HOCH) - 2, zi = t.st.ziel, kind = zi ? 'zielkern' : a[0] >= 2 ? 'kern2' : 'kern';
      for (const z of e.Z) { const wi = z.i >= 100, q = wi ? [[-38, -30], [38, -30], [-40, 26], [40, 26]][z.i - 100] : [0, 0], x = x0 + q[0], y = y0 + q[1], u = z.g ? 0 : cos(z.a), v = z.g ? 0 : sin(z.a); S({ kind, x, y, h: h0, x0: x, y0: y, h0, g: z.g, x1: x0 + u * e.R, y1: y0 + v * e.R, h1: z.g ? 18 : 4, T: sec(z.dt), rk: 1, arc: 1, tr: zi ? C.w2 : null }); if (wi) this.part(SH.star, x, y, h0, C.gold, { T: .1, s0: 20, s1: 30 }); } return true;
    }
    if (k === 'jet') { const J = this.jetM.get(t.id) || { z: [] }; J.len = e.len; J.t = t.st.I / 50 + .12; for (let i = 0; i < e.len.length; i++) J.z[i] ??= 20; J.z.length = e.len.length; this.jetM.set(t.id, J); if (m) m.act = 0; return true; }
    if (k === 'beben') { this.mark(DE.wave, e.x, e.y, e.F * 1.05, C.dust, .34); this.burst(spar ? 4 : 9, SH.puff, e.x, e.y, 6, C.dust, e.F * 1.2, { T: .42, s0: 26, s1: 8, g: 60, vh: 50 }); this.part(SH.glow, e.x, e.y, 6, C.fire, { T: .2, s0: e.F, s1: e.F * 1.6, a: .7 }); this.shake = max(this.shake || 0, .14); return true; }
    if (k === 'post') { const h = 74; for (let i = 0; i < 4; i++) this.part(SH.leaf, t.x + (i - 1.5) * 16, t.y, h, C.pap[i], { rt: 1, vx: (i - 1.5) * 60, vh: 130, g: 120, T: 1, s0: 26, s1: 16, vr: 6 }); for (let i = 0; i < 16; i++) this.part(SH.coin, t.x + (random() - .5) * 60, t.y, h + 20, C.gold, { rt: 1, vx: (random() - .5) * 150, vy: random() * 40, vh: 150 + random() * 130, g: 380, T: .9, s0: 17, s1: 13, d: random() * .25 }); this.mark(DE.wave, t.x, t.y, 120, C.gold, .5); return true; }
    if (k === 'roll' && e.r.flut) { this.path.at(e.r.s, this.q); this.burst(10, SH.drop, this.q.x, this.q.y, 20, C.w2, 160, { T: .5, s0: 16 }); return true; }
    return false;
  },
  tBoom(e) {
    const { x, y, F } = e, spar = this.maxDrops < 40;
    if (e.by === 'wasser') { this.mark(DE.wave, x, y, F * 1.1, C.w1, .32); this.mark(DE.wave, x, y, F * .75, W3, .26, { d: .05 }); this.burst(spar ? 5 : 12, SH.drop, x, y, 14, C.w2, F * 2.2, { T: .48, s0: 15, vh: 130 }); this.part(SH.puff, x, y, 16, C.w3, { T: .26, s0: F * .6, s1: F * 1.6, a: .7 }); return true; }
    if (e.mel) { this.mark(DE.wave, x, y, F * 1.08, C.leaf, .3); this.part(SH.star, x, y, 18, W3, { T: .14, s0: F * .7, s1: F * 1.5, rot: random() }); this.burst(spar ? 5 : 12, SH.drop, x, y, 14, C.red, F * 2.3, { T: .5, s0: 16, vh: 130 }); this.burst(spar ? 3 : 7, SH.leaf, x, y, 14, C.leaf, F * 1.8, { T: .55, s0: 20, s1: 10, vh: 120, vr: 8 }); this.mark(DE.splat, x, y, F * .5, C.red, 1.2, { h: F * .7, rot: random() * 6, a: .6 }); this.shake = max(this.shake || 0, e.mel > 1 ? .13 : .06); return true; }
    return false;
  },
  // Doppeldecker: im Kampf auf seiner Bahn, sonst landet er auf seinem Platz
  flug(t, m, w, dt, sdt) {
    const F = w.phase === 'fight', on = F && t.fh > 0, T = sdt || (F ? 0 : dt), x = on ? t.fx : t.x, y = on ? t.fy : t.y; m.px ??= t.x; m.py ??= t.y; m.ph ??= 0; m.roll ??= 0; this.inst('platz', t.x, t.y, 0, 0, 0, 0, 1);
    if (T > 0) {
      const ox = m.px, oy = m.py, e = 1 - exp(-T * (on ? 15 : 3)); m.px += (x - m.px) * e; m.py += (y - m.py) * e; const d = hypot(x - m.px, y - m.py); m.ph += ((on ? HOCH : d < 14 ? 0 : min(HOCH, d * .9)) - m.ph) * (1 - exp(-T * (on ? 3.2 : 5))); if (!on && m.ph < .6) m.ph = 0; const dx = m.px - ox, dy = m.py - oy, v = hypot(dx, dy) / T;
      let a = 0; if (v > 22) { a = ang(Math.atan2(dx, dy) - m.yaw); m.yaw = ang(m.yaw + a * min(1, T * 7)); } else if (!on) m.yaw += ang((t.x < 500 ? .4 : -.4) - m.yaw) * min(1, T * 4); m.roll += (max(-.6, min(.6, a * 1.5)) - m.roll) * min(1, T * 6);
      if (m.ph > 30 && t.tep && random() < T * 30) this.part(SH.puff, m.px, m.py, m.ph, W3, { T: .4, s0: 14, s1: 30, a: .6 });
    }
    m.want = m.yaw; const k = 1 - m.ph / HOCH * .35; this.dec.put(DE.shadow, m.px + 6 + m.ph * .16, m.py + 6 + m.ph * .1, 92 * k, 52 * k, C.dark, .95 * k); m.g.position.set(m.px, m.ph + (m.ph > 8 ? sin(this.rt * 3) * 2.5 : 0), m.py);
  },
  // Mündung der Spritze, wie in monkeys3.js gebaut
  duese(t, m, li) { const [a, b, c] = t.tiers, D = li ? [-.298, .596, .745] : a === 4 ? [.475, .741, .475] : [.422, .503, .754], u = a >= 5 ? .55 : a === 4 ? .96 : c >= 3 ? .34 : b >= 1 && a < 3 ? .46 : a ? .44 : .36, X = (li ? -.3 : .56) + D[0] * u, Z = (li ? .5 : .42) + D[2] * u, k = m.k, co = cos(m.yaw), si = sin(m.yaw), L = m.g.children[0].rotation.x, Y = 1 + D[1] * u, V = co * Z - si * X; return [t.x + (co * X + si * Z) * k, t.y + (Y * sin(L) + V * cos(L)) * k, (Y * cos(L) - V * sin(L)) * k]; },
  // Wasserstrahl aus mehreren Lagen, dahinter Spritzer. q holt die lange Fläche zur Kamera, sonst verschwindet ihr unteres Ende im Boden.
  strahl(t, m, dt, sdt, rt) {
    m.want = ang(pi / 2 - t.dir) * .36; const J = this.jetM.get(t.id); if (!J || J.t <= 0) return; J.t -= sdt; const Q = this.parts, st = t.st, viel = J.len.length > 5, W = st.w * (viel ? 1.5 : 1.75), put = (sh, X, Y, H, c, w, b, a, r) => Q.put({ sh, x: X, y: Y, h: H, c, rot: r }, w, b, a); let i = 0;
    for (const da of st.ang) for (const o of st.off) {
      const [x, y, h] = this.duese(t, m, t.tiers[2] === 2 && i % 2), a = t.dir + da * pi / 180, ux = cos(a), uy = sin(a), rand = min(ux > 0 ? (1004 - t.x) / ux : ux < 0 ? (t.x + 4) / -ux : 9e3, uy > 0 ? (566 - t.y) / uy : uy < 0 ? (t.y + 6) / -uy : 9e3), L = J.z[i] += (min(J.len[i], rand) - J.z[i]) * min(1, dt * 20), ex = t.x + uy * o + ux * L, ey = t.y - ux * o + uy * L, dx = ex - x, my = (ey - y) * ST - (14 - h) * CT, l = hypot(dx, my), r = Math.atan2(-my, dx), q = Math.abs(my) * .5 * CT / ST + 4, cx = (x + ex) / 2, cy = (y + ey) / 2 + q * CT, ch = (h + 14) / 2 + q * ST, f = 1 + sin(rt * 43 + i * 2) * .1; i++;
      put(SH.streak, cx, cy, ch, C.w1, l * 1.08, W * 1.15 * f, .85, r); put(SH.streak, cx, cy, ch, C.w1, l * 1.05, W * .95 * f, .8, r + pi); put(SH.streak, cx, cy, ch, C.w2, l * 1.04, W * .62, .95, r); if (!viel) put(SH.streak, cx, cy, ch, C.w2, l, W * .5, .9, r + pi); put(SH.streak, cx, cy, ch, W3, l * 1.02, W * .24, .95, r + pi);
      put(SH.glow, ex, ey + 4, 20, C.w3, W * 2, W * 1.7, .85, 0);
      if (sdt > 0) { const u = random() * .9, n = viel ? .35 : 1; if (random() < sdt * 40 * n) this.part(SH.drop, x + dx * u, y + (ey - y) * u, h + (14 - h) * u, C.w3, { vx: ux * 160 + (random() - .5) * 60, vy: uy * 160, vh: 30 + random() * 40, g: 260, T: .3, s0: 9 }); if (random() < sdt * 34 * n) { this.part(SH.drop, ex, ey, 14, random() < .5 ? C.w2 : W3, { vx: ux * 70 + (random() - .5) * 150, vy: uy * 60 + (random() - .5) * 80, vh: 90 + random() * 80, g: 360, T: .42, s0: 13 }); } if (random() < sdt * 10 * n) this.mark(DE.wave, ex, ey, 26, C.w2, .28, { a: .8 }); }
    }
    const [x, y, h] = this.duese(t, m); put(SH.glow, x, y + 4, h + 6, C.w2, W * 1.9, W * 1.9, .7, 0);
  },
  // Flutwelle rollt den Weg zurück
  flutwelle(r, sdt) { const q = this.path.at(r.s, this.q), x = q.x, y = q.y; this.path.at(max(r.end, r.s - 8), q); r.rot = (r.rot || 0) + sdt; const dx = q.x - x, dy = q.y - y; if (dx || dy) { const a = Math.atan2(dx, dy); r.a = r.a == null ? a : r.a + ang(a - r.a) * min(1, sdt * 14); } const k = min(1, r.rot * 6), g = r.flut.big ? 1.2 : 1; this.inst(r.flut.gross ? 'woge' : 'flut', x, y, sin(r.rot * 13) * 3, -.1 + sin(r.rot * 9) * .06, r.a || 0, 0, k * g); this.dec.put(DE.shadow, x, y, 120, 80, C.w1, 1); if (sdt > 0) { for (let i = 0; i < 2; i++) this.part(SH.drop, x + (random() - .5) * 70, y + (random() - .5) * 40, 44, random() < .5 ? W3 : C.w2, { vx: dx * 12 + (random() - .5) * 90, vy: dy * 12, vh: 80 + random() * 90, g: 380, T: .45, s0: 14 }); if (random() < .4) this.part(SH.puff, x, y, 8, C.w3, { T: .5, s0: 34, s1: 60, a: .5 }); } },
  // Flammenfeld am Zielpunkt, das nie ausgeht
  meer(t, sdt) { const S = t.st.sea; this.dec.put(DE.fire, t.ax, t.ay, S.F * 2, S.F * 2, C.fire, .95, 0, .4); if (sdt > 0) for (let i = 0; i < 2; i++) if (random() < sdt * 30) { const a = random() * 6.28, r = S.F * Math.sqrt(random()) * .9; this.part(SH.flame, t.ax + cos(a) * r, t.ay + sin(a) * r, 10, C.fire, { vh: 60, T: .4 + random() * .25, s0: 36, s1: 9 }); } },
  // Zielpunkt oder Flugbahn des gewählten Affen, beim Verschieben mit Fadenkreuz
  ziel(w, D, rt) {
    const z = this.zielen, t = w.tower(z || this.sel), f = this.finger; if (f) { f.t -= .016; if (f.t <= 0) this.finger = null; else { const k = 58 + sin(rt * 12) * 5; D.put(DE.spot, f.x, f.y, k, k, C.w2, min(1, f.t * 4)); D.put(DE.wave, f.x, f.y, 90, 90, C.w1, .8 * min(1, f.t * 4), (rt * 2.2) % 1); } } if (!t?.st.kind) return; const st = t.st, k = st.kind; if (k !== 'mortar' && k !== 'plane' && k !== 'jet' && k !== 'drachen') return;
    if (k === 'plane') { if (!st.flug.jagd) D.put(DE.range, t.ax, t.ay, st.flug.rx * 2, st.flug.ry * 2, C.gold, 1); } else if (k === 'mortar') D.put(DE.range, t.ax, t.ay, (st.sea?.F || st.F) * 2, (st.sea?.F || st.F) * 2, C.fire, 1); if (k === 'plane' && !z) return;
    const g = (z ? 62 : 46) + sin(rt * 6) * 4; D.put(DE.spot, t.ax, t.ay, g, g, k === 'jet' || k === 'drachen' ? C.w2 : z ? C.gold : C.fire, 1); if (z) for (let i = 0; i < 4; i++) { const a = i * pi / 2, r = 46 + sin(rt * 7) * 5; D.put(DE.arrow, t.ax + cos(a) * r, t.ay - sin(a) * r, 26, 26, W3, 1, 0, a + pi); }
  },
};

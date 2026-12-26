// Ansicht von Kapitän und Angler: Salven, Kanonen, Schnüre, Speere, Netze, Zurückziehen, Enterhaken und Handel.
// Wird in view.js in die Klasse View gemischt. Alles hier ist nur Bild, gerechnet wird in js/sim/world.js.
import * as THREE from 'three';
import { ST, CT } from './stage.js';
import { SH, DE, rgb } from './fx.js';
import { acorn } from './monkeys.js';
import { SPITZE, RUTEN } from './monkeys4.js';
const pi = Math.PI, { sin, cos, min, max, random, hypot } = Math, W3 = [1, 1, 1], V = new THREE.Vector3();
const C = { w1: rgb('#2f8fff'), w2: rgb('#6fd6ff'), w3: rgb('#d8f6ff'), gold: rgb('#ffd23a'), fire: rgb('#ff6a14'), smoke: rgb('#f3e6d6'), dust: rgb('#e8cc98'), red: rgb('#f0383a'), hell: rgb('#fff4dc'), seil: rgb('#e0bf7c'), kette: rgb('#a9b2be'), aal: rgb('#8ff4ff'), blitz: rgb('#fff27a'), tuerk: rgb('#3fe0d0'), tief: rgb('#0c3f66') };
const kreis = (n, f) => { for (let i = 0; i < n; i++) f(i / n * pi * 2, i); };
const beere = (k, c, r) => { k.ball(0, c, [0, 0, 0], r, { gloss: 1 }); k.leaf(0, '#4fbf2a', [0, r * .8, 0], [.6, .6, .2], r * 1.1, r * .35); };
// Netz als flache Kuppel, Halbmesser 40
const netz = (k, c, p, o = {}) => { const f = (a, r) => [cos(a) * r, 9 * (1 - (r / 40) ** 2) + 1, sin(a) * r]; for (const s of [-1, 1]) kreis(12, a => k.tube(0, c, [3, 13, 23, 32, 40].map((r, i) => f(a + s * i * .39, r)), .75, { seg: 14, ring: 4, ...o })); k.ring(0, c, [0, 1, 0], 40, 1.3, { rot: [pi / 2, 0, 0], ...o }); kreis(10, a => k.ball(0, p, [cos(a) * 40, 1, sin(a) * 40], 2.4, { gloss: 1, ...o })); };
const spitze = (k, l, r, c, w) => { k.cyl(0, '#9a6232', [-l * .2, 0, 0], r, r, l, { rot: [0, 0, pi / 2] }); k.ring(0, '#e0bf7c', [l * .28, 0, 0], r * 1.2, r * .5, { rot: [0, pi / 2, 0] }); k.geo(0, new THREE.ConeGeometry(w, w * 2.7, 4), k.mat([l * .3 + w * 1.3, 0, 0], [0, 0, -pi / 2], [1, 1, .55]), c, { gloss: 1 }); };
export const PG4 = {
  obst1: k => beere(k, '#e0142e', 6.5), obst2: k => beere(k, '#8a3fd0', 6.5), obst3: k => beere(k, '#ff9a1e', 6.5),
  bordkugel: k => { k.ball(0, '#e0142e', [0, 0, 0], 13, { gloss: 1, col2: '#ff6a4a' }); k.ring(0, '#ffc52e', [0, 0, 0], 13, 2.2, { rot: [pi / 2, 0, 0], gloss: 1 }); k.leaf(0, '#4fbf2a', [0, 11, 0], [.6, .6, .2], 12, 4); k.ball(0, '#ffe27a', [0, 15, 0], 3, { glow: 1 }); }, bordkugel5: k => { k.ball(0, '#3a2a3a', [0, 0, 0], 16, { gloss: 1, col2: '#6a4a6a' }); kreis(8, a => k.spike(0, '#ffc52e', [cos(a) * 14, 0, sin(a) * 14], [cos(a), .15, sin(a)], 3.6, 9, { gloss: 1 })); k.ball(0, '#ff7a1e', [0, 14, 0], 4.5, { glow: 1.1 }); },
  schwimmer: k => { k.ball(0, '#fff4e2', [0, 0, 0], 7, { gloss: .9 }); k.ball(0, '#e8322f', [0, 1.2, 0], [7.2, 6.2, 7.2], { gloss: .9 }); k.ball(0, '#ffc52e', [0, 7.6, 0], 1.8, { gloss: 1 }); },
  speer1: k => spitze(k, 34, 1.7, '#c6ced8', 5), harpune: k => spitze(k, 42, 2.6, '#ffc52e', 7.5), dreizack: k => { k.cyl(0, '#7a4a26', [-14, 0, 0], 3.4, 3.4, 40, { rot: [0, 0, pi / 2] }); k.tube(0, '#ffc52e', [[26, 0, 14], [12, 0, 15], [4, 0, 8], [2, 0, 0], [4, 0, -8], [12, 0, -15], [26, 0, -14]], 2.8, { seg: 18, ring: 7, gloss: 1 }); for (const z of [-14, 0, 14]) k.spike(0, '#ffe27a', [z ? 24 : 6, 0, z], [1, 0, 0], 5, z ? 15 : 34, { gloss: 1, glow: .3 }); },
  netz: k => netz(k, '#f4dca6', '#98a0ac'), netz5: k => netz(k, '#6ff0e0', '#ffd23a', { glow: .7 }),
  haken: k => { k.tube(0, '#c3cad4', [[0, 26, 0], [0, 10, 0], [2, 0, 0], [-6, -8, 0], [-15, -4, 0], [-17, 6, 0]], u => 3.6 - u * 1.6, { seg: 18, ring: 8, gloss: 1 }); k.spike(0, '#e8edf4', [-17, 5, 0], [-.1, 1, 0], 3.4, 9, { gloss: 1 }); k.ring(0, '#c3cad4', [0, 29, 0], 4.6, 1.8, { gloss: 1 }); },
  floss: k => { for (let i = -3; i < 4; i++) { const l = 34 - Math.abs(i) * 2.4; k.tube(0, i % 2 ? '#b9834a' : '#c9955a', [[-l, 1, i * 9], [0, 1.4, i * 9], [l, 1, i * 9]], 4.8, { seg: 3, ring: 7 }); for (const s of [-1, 1]) k.ball(0, '#ecc894', [s * l, 1, i * 9], [1.4, 4.4, 4.4], { lo: 1 }); } for (const x of [-20, 20]) k.tube(0, '#e0bf7c', [[x, 4, -30], [x, 6, 0], [x, 4, 30]], 1.9, { seg: 6, ring: 5 }); },
};
export const FLASH4 = { enter: C.kette, fang: C.w2 };
const BEI = [[-58, 20], [-38, 43], [32, 53], [66, 17]];

export const see = {
  // Ort eines Punkts p am Gelenk b der Figur, auf der Karte: [x, y, Höhe]
  amGelenk(m, b, p) { const B = m.bones[b], q = B.piv ||= new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(m.skel.boneInverses[b]).invert()); B.updateWorldMatrix(true, false); V.set(p[0] - q.x, p[1] - q.y, p[2] - q.z).applyMatrix4(B.matrixWorld); return [V.x, V.z, V.y]; },
  spitze(t, m, i) { const [a, b, c] = t.tiers; if (!m) return [t.x, t.y, 60]; if (a >= 5) return this.amGelenk(m, 7, RUTEN[(i * 3 + 1) % 8]); if (!a && (b || c)) return this.hand(t, 1, 50); const s = a && a < max(b, c) ? -1 : 1, p = SPITZE[a]; return this.amGelenk(m, s > 0 ? 10 : 12, [p[0] * s, p[1], p[2]]); },
  // Gerade Linie zwischen zwei Punkten im Raum, zur Kamera gerückt
  seil(A, B, c, w, a = 1, sh = SH.seil) { const dx = B[0] - A[0], my = (B[1] - A[1]) * ST - (B[2] - A[2]) * CT, l = hypot(dx, my), q = Math.abs(my) * .5 * CT / ST + 4; if (l > 2) this.parts.put({ sh, x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2 + q * CT, h: (A[2] + B[2]) / 2 + q * ST, c, rot: Math.atan2(-my, dx) }, l, w, a); },
  // Ereignisse. true = erledigt
  sOn(e, w, t, m, sec) {
    const k = e.k, a = t?.tiers, spar = this.maxDrops < 40, S = o => { const s = { t: 0, spin: 0, ...o }; this.shots.push(s); return s; };
    if (k === 'salve') {
      m?.hit(); if (e.Z[0]) this.aim(t, e.Z[0].g); const N = [0, 0], kind = a[0] >= 5 ? 'nuss3' : a[0] >= 4 ? 'nuss2' : 'nuss';
      for (const z of e.Z) { const g = z.g._a || z.g, unten = g.y > t.y ? 1 : 0; let x, y, h = 22, K = kind, tr = C.smoke; if (z.i >= 200) { x = t.x + 34; y = t.y + 10; h = 34; K = 'obst' + (1 + z.i % 3); tr = t.st.traube.dt === 0 ? C.fire : null; } else if (z.i >= 100) { const b = BEI[z.i % 4]; x = t.x + b[0]; y = t.y + b[1]; h = 20; K = 'nuss2'; tr = C.gold; } else { const j = N[unten]++; x = t.x + ((j % 5) - 2) * (a[0] >= 4 ? 13 : 9); y = t.y + (unten ? 8 : -14) - (j / 5 | 0) * 4; } S({ kind: K, x, y, h, x0: x, y0: y, h0: h, g: z.g, T: sec(z.dt), spin: 15, arc: 5 + (z.i * 7 % 5) * 2, tr: spar && z.i % 2 ? null : tr }); }
      for (const s of [0, 1]) if (N[s]) for (let i = 0; i < (spar ? 1 : min(3, N[s])); i++) this.part(SH.puff, t.x + (i - 1) * 16, t.y + (s ? 14 : -18), 22, C.smoke, { T: .26, s0: 9, s1: 26, a: .75, vy: s ? 40 : -30 }); return true;
    }
    if (k === 'lob' && e.bord) { m?.hit(); this.aim(t, e); const x = t.x + 36 - e.i * (e.bord >= 5 ? 9 : 6), y = t.y + 12, h = 42; S({ kind: e.bord >= 5 ? 'bordkugel5' : 'bordkugel', x, y, h, x0: x, y0: y, h0: h, x1: e.x, y1: e.y, h1: 12, T: sec(e.dt), spin: 8, arc: 52, tr: C.smoke, tail: 1 }); this.part(SH.puff, x + 4, y, h, C.smoke, { T: .32, s0: 14, s1: 44, a: .85, vh: 26, vx: 24 }); this.part(SH.star, x + 4, y, h, C.gold, { T: .1, s0: 22, s1: 40 }); return true; }
    if (k === 'angel') { m?.hit(); if (e.gs[0]) this.aim(t, e.gs[0]); e.gs.forEach((g, i) => this.leinen.push({ art: 'schnur', t, g, i, T: sec(e.dt), u: 0, zug: e.zug, ab: 0 })); return true; }
    if (k === 'zieht') { const x = e.x, y = e.y; this.part(SH.star, x, y, 24, W3, { T: .14, s0: 26, s1: 46 }); if (!spar) this.burst(3, SH.puff, x, y, 5, C.dust, 60, { T: .28, s0: 14, s1: 5 }); return true; }
    if (k === 'speer') {
      m?.hit(); this.aim(t, e.g); const b = a[1], haupt = b >= a[0] && b >= a[2], [x0, y0, h0] = b >= 3 && m ? this.amGelenk(m, 14, [1.1, 1.12, .5]) : this.hand(t, haupt ? 1.1 : -1.1, 48), g = e.g._a || e.g, d = hypot(g.x - t.x, g.y - t.y) || 1, T = sec(e.dt), R = min(max(d + 30, e.R * .92), d + 130), f = R / d; const s = S({ kind: b >= 5 ? 'dreizack' : b >= 3 ? 'harpune' : 'speer1', x: x0, y: y0, h: h0, x0, y0, h0, x1: t.x + (g.x - t.x) * f, y1: t.y + (g.y - t.y) * f, h1: 12, T: T * f, rk: 1, arc: 1, tr: b >= 5 ? C.gold : W3 });
      if (b >= 2) this.leinen.push({ art: 'speer', t, s, A: [x0, y0, h0], u: 0, ab: 0, w: b >= 4 ? 5 : 3.4 }); this.part(SH.puff, x0, y0, h0, W3, { T: .18, s0: 10, s1: 28, a: .7 }); if (b >= 5) this.after(T, () => { const q = e.g._a || e.g; this.part(SH.star, q.x, q.y, 26, C.gold, { T: .2, s0: 50, s1: 110, rot: random() }); this.mark(DE.wave, q.x, q.y, 58, C.gold, .26); }); return true;
    }
    if (k === 'netz') { m?.hit(); this.aim(t, e); const [x0, y0, h0] = this.hand(t, 1, 54); this.wuerfe.push({ x0, y0, h0, x1: e.x, y1: e.y, T: sec(e.dt), u: 0, F: e.F, k: a[2] >= 5 ? 'netz5' : 'netz' }); return true; }
    if (k === 'fangt') { const c = e.wurf ? (e.zap >= 4 ? C.tuerk : C.hell) : C.tuerk; if (e.wurf) { this.netzB.push({ x: e.x, y: e.y, F: e.F, u: 0, T: e.n ? .5 : .28, k: e.zap >= 4 ? 'netz5' : 'netz' }); this.mark(DE.wave, e.x, e.y, e.F, c, .24); } else this.mark(DE.wave, e.x, e.y, 46, c, .26); if (e.zap) this.funken(e.x, e.y, e.F || 40, spar ? 3 : 6); return true; }
    if (k === 'enter') { m?.hit(); e.gs.forEach((g, i) => { this.aim(t, g); this.leinen.push({ art: 'kette', t, g, i, T: .3, u: 0, dur: sec(e.dur), ab: 0 }); this.after(.3, () => { const q = g._a || g; this.mark(DE.wave, q.x, q.y, 90, C.kette, .34); this.part(SH.star, q.x, q.y, 40, W3, { T: .2, s0: 60, s1: 140, rot: random() }); this.burst(6, SH.star, q.x, q.y, 30, C.gold, 150, { T: .4, s0: 16 }); this.shake = max(this.shake || 0, .14); }); }); return true; }
    if (k === 'fang') { m?.hit(); const g = e.g, q = g._a || g; this.aim(t, g); this.leinen.push({ art: 'schnur', t, g, i: 0, T: .05, u: 0, zug: 'start', ab: 0, w: 6 }); this.mark(DE.wave, q.x, q.y, 90, C.w2, .4); this.burst(spar ? 5 : 12, SH.drop, q.x, q.y, 20, C.w2, 170, { T: .5, s0: 16, vh: 150 }); return true; }
    if (k === 'platsch') { this.mark(DE.wave, e.x, e.y, 70, C.dust, .36); this.burst(spar ? 5 : 10, SH.puff, max(8, e.x), e.y, 6, C.dust, 130, { T: .4, s0: 24, s1: 8, vh: 60 }); this.part(SH.star, max(8, e.x), e.y, 24, W3, { T: .16, s0: 40, s1: 80 }); this.shake = max(this.shake || 0, .07); return true; }
    if (k === 'handel') { const n = min(16, 5 + e.m / 70 | 0); for (let i = 0; i < n; i++) this.part(SH.coin, t.x + (random() - .5) * 44, t.y, 40, C.gold, { rt: 1, vx: (random() - .5) * 110, vy: random() * 30, vh: 150 + random() * 120, g: 380, T: .9, s0: 18, s1: 14, d: .1 + random() * .35 }); this.mark(DE.wave, t.x, t.y, 70, C.gold, .5); if (m) m.bounce('up'); return true; }
    if (k === 'hit' && e.by === 'aal') { const g = e.g._a || e; this.funken(g.x, g.y, 20, spar ? 1 : 2); }
    return false;
  },
  funken(x, y, F, n) { for (let i = 0; i < n; i++) { const w = random() * 6.28, r = F * (.2 + random() * .7); this.part(SH.blitz, x + cos(w) * r, y + sin(w) * r * .7, 16, i % 2 ? C.aal : C.blitz, { T: .14 + random() * .1, s0: 34, s1: 26, rot: random() * 6.28, d: random() * .12 }); } },
  // Wer im Wasser steht, bekommt ein Floß unter die Füße
  floss(w, t, m, D, rt) { if (m && (m.nass ??= !!w.map.nass && w.map.see(t.x, t.y) < 6)) { this.inst('floss', t.x, t.y + 2, 1.5 + sin(rt * 1.6 + t.id) * 1.2, 0, 0, sin(rt * 1.3 + t.id) * .03, 1); D.put(DE.wave, t.x, t.y + 4, 110, 80, W3, .6, (rt * .4 + t.id * .3) % 1); } },
  // Jedes Bild: Schnüre, Ketten, fliegende und liegende Netze, Wellen um die Boote
  sBild(w, D, dt, sdt, rt) {
    const fight = w.phase === 'fight', T = w.tick, an = new Set();
    for (let i = this.leinen.length - 1; i >= 0; i--) {
      const L = this.leinen[i], t = L.t, m = this.M.get(t.id), g = L.g; L.u += sdt; if (!m || !fight) { this.leinen.splice(i, 1); continue; }
      if (L.art === 'speer') { const s = L.s, da = this.shots.includes(s); if (!da) L.ab += sdt; const f = max(0, 1 - L.ab / .16); if (f <= 0) { this.leinen.splice(i, 1); continue; } const A = L.A, B = [A[0] + (s.x - A[0]) * f, A[1] + (s.y - A[1]) * f, A[2] + (s.h - A[2]) * f]; this.seil(A, B, C.seil, L.w); continue; }
      const q = g._a || g, H = q.lift || 0, u = min(1, L.u / L.T), weg = g.dead || g.leak; let z = u * (2 - u); const A = L.art === 'kette' ? [t.x + 24 - L.i * 14, t.y + 8, 34] : this.spitze(t, m, L.i);
      if (L.art === 'kette') { if (u >= 1 && (weg || L.u > L.dur)) L.ab += sdt; } else if (u >= 1 && (weg || !g.zug)) L.ab += sdt * (L.zug ? 1 : 2); if (L.ab > 0) { z = 1 - L.ab / .16; if (z <= 0) { this.leinen.splice(i, 1); continue; } }
      if (!L.ab || !L.p) L.p = [q.x, q.y + 2, 20 + H]; const P = L.p, bg = L.art === 'kette' ? 26 : 34, B = [A[0] + (P[0] - A[0]) * z, A[1] + (P[1] - A[1]) * z, A[2] + (P[2] - A[2]) * z + sin(pi * z) * bg * (u < 1 ? 1 : 0)]; an.add(m);
      if (L.art === 'kette') { this.seil(A, B, C.kette, 9, 1, SH.kette); const y = B[1] + 12; this.inst('haken', B[0] + 6, y, B[2] + 6, -.5, 0, .3 + sin(rt * 12) * .06, 1.15); } else { this.seil(A, B, L.t.tiers[0] || L.w ? C.red : C.hell, L.w || (L.t.tiers[0] ? 3 : 2)); this.inst('schwimmer', B[0], B[1] + 6, B[2] + 4, -.4, 0, rt * 3 % .4, 1.15); }
    }
    for (const m of this.M.values()) if (m.type === 'angler') m.leine = an.has(m);
    for (let i = this.wuerfe.length - 1; i >= 0; i--) { const N = this.wuerfe[i]; N.u += sdt; const u = N.u / N.T; if (u >= 1) { this.wuerfe.splice(i, 1); continue; } this.inst(N.k, N.x0 + (N.x1 - N.x0) * u, N.y0 + (N.y1 - N.y0) * u, N.h0 * (1 - u) + 8 + sin(pi * u) * 46, .5 * (1 - u), u * 5, .3 * (1 - u), N.F / 40 * (.22 + .78 * u * u)); D.put(DE.shadow, N.x0 + (N.x1 - N.x0) * u, N.y0 + (N.y1 - N.y0) * u, N.F * u * 1.6, N.F * u * 1.1, C.tief, .6); }
    for (let i = this.netzB.length - 1; i >= 0; i--) { const N = this.netzB[i]; N.u += sdt; const u = N.u / N.T; if (u >= 1) { this.netzB.splice(i, 1); continue; } const k = u < .2 ? 1 + (.2 - u) * .6 : 1; this.inst(N.k, N.x, N.y, 2 - u * 6, 0, 1 + u * .1, 0, N.F / 40 * k * (u > .7 ? 1 - (u - .7) * 1.6 : 1)); }
    for (const t of w.towers) {
      if (t.type === 'kapitaen') { /* Der Gezeitenadmiral hat eigene Wellen: formbild.js */ const p = (rt * .45 + t.id * .37) % 1; D.put(DE.shadow, t.x + 2, t.y + 6, 106, 65, C.tief, .8); D.put(DE.wave, t.x, t.y + 6, 114, 74, W3, .75, p); D.put(DE.wave, t.x, t.y + 6, 114, 74, W3, .75, (p + .5) % 1); }
      else if (t.type === 'angler') { if (t.ntz && fight) for (const N of t.ntz) { const a = this.path.at(max(this.path.von(N.s), N.s - 4), this.q), x = a.x, y = a.y; this.path.at(min(this.path.bis(N.s), N.s + 4), this.q); D.put(DE.netz, N.x, N.y + 4, 62, 74, C.tuerk, .95, sin(rt * 2 + N.s) * .5 + .5, -Math.atan2(this.q.y - y, this.q.x - x)); } const m = this.M.get(t.id); this.floss(w, t, m, D, rt); }
    }
  },
};

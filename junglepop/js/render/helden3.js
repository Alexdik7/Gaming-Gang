// Ansicht von Flocke, Oma Moos und Frieda Funke: Schneebälle, Winterschlaf, Blumenbeet, Schnappblumen, Raketen und Feuerwerk.
// Wird in view.js in die Klasse View gemischt. Alles hier ist nur Bild, gerechnet wird in js/sim/helden3.js.
import { SH, DE, rgb } from './fx.js';
import { GELS, HZ } from '../config.js';
import { krist } from './monkeys8.js';
import { blatt } from './monkeys10.js';
import { hoch as aufBr } from './landschaft3.js';
import { heldenbild4 } from './helden4.js';

const pi = Math.PI, { sin, cos, min, max, random, hypot, atan2 } = Math, W3 = [1, 1, 1];
const C = { schnee: rgb('#eef6ff'), eis: rgb('#8fd8ff'), tief: rgb('#3f9ae8'), laub: rgb('#6cc02c'), hell: rgb('#b8f060'), wald: rgb('#2f8a3a'), erde: rgb('#8a5f38'), wasser: rgb('#6cc8ff'), gold: rgb('#ffd23a'), pink: rgb('#ff5a94'), tuerk: rgb('#2fd8c8'), lila: rgb('#b07aff'), gruen: rgb('#8cf04a'), orange: rgb('#ff9a2a'), rauch: rgb('#f2e6dc'), dunkel: rgb('#0c3f36'), nacht: rgb('#141a4e') }, BUNT = [C.pink, C.gold, C.tuerk, C.lila, C.gruen, C.orange];
export const FLASH11 = { schneeb: C.schnee, winters: C.eis, schnellw: C.hell, alterw: C.wald, funkenr: C.gold, grossfin: C.pink };

// ───── Formen ───── Maße in Spielpunkten
const kiefer = (k, c, c2, innen, oben) => { // halbes Maul, Gelenk hinten im Ursprung, zeigt nach +z
  const s = oben ? 1 : -1; k.ball(0, c, [0, s * 2.4, 10], [10, 5.4, 11.5], { col2: c2, gloss: .5 }); k.ball(0, innen, [0, -s * .6, 10], [8.6, 3, 10], { lo: 1 }); for (let i = 0; i < 7; i++) { const w = -1.35 + i / 6 * 2.7; k.spike(0, '#fff8dc', [sin(w) * 8.4, -s * .8, 10 + cos(w) * 9.8], [sin(w) * .25, -s, cos(w) * .25], 1.7, 5.4, { lo: 1 }); } if (oben) for (const [x, z, r] of [[-4, 8, 2.2], [4, 11, 2.6], [0, 15, 1.9], [2, 5, 1.6]]) k.ball(0, '#ffe9b0', [x, 7.1 - z * .06 - Math.abs(x) * .16, z], [r, .9, r], { lo: 1 });
};
const stiel = (k, c) => { k.tube(0, c, [[0, 0, 0], [-1.5, 9, -2.5], [0, 18, -1]], u => 2.7 - u * .7, { seg: 6, ring: 6, col2: '#9ae04a' }); for (const [x, z, l] of [[1, .4, 15], [-1, .5, 14], [.2, -1, 13], [-.4, 1, 12]]) blatt(k, 0, x > 0 ? '#5cb01e' : '#7acb2e', [0, 1.5, 0], [x, .42, z], l, 5, { up: [0, 1, 0] }); };
export const PG11 = {
  schnee: k => { k.ball(0, '#dbe7f8', [0, 0, 0], 7.5, { col2: '#ffffff', gloss: .3 }); for (const [x, y, z] of [[5, 3, 3], [-4, 5, 2], [0, -4, 6], [-5, -3, -2]]) k.ball(0, '#ffffff', [x, y, z], 3, { lo: 1 }); },
  eisz: k => { for (const [x, z, h, n] of [[-19, 9, 30, -.55], [19, 8, 36, .5], [-8, 16, 24, -.25], [9, 17, 19, .3]]) krist(k, 0, h > 25 ? '#1f86dc' : '#46b2f2', [x, -5, z], [n, 1, .25], 5.4, h, { col2: '#a8e2ff', glow: .1 }); },
  bstiel: k => stiel(k, '#4c9a1c'),
  bauf0: k => kiefer(k, '#e85a96', '#ff9cc4', '#8a1a4a', 1), bzu0: k => kiefer(k, '#7fbf2a', '#b8e85a', '#b02a5c', 0), bauf1: k => kiefer(k, '#f0341e', '#ff7a4a', '#7a0e1e', 1), bzu1: k => kiefer(k, '#5fae1e', '#a4e04a', '#b81e34', 0),
  rakf: k => { k.tube(0, '#e02a68', [[0, 0, -10], [0, 0, 0], [0, 0, 9]], 4.2, { seg: 3, ring: 9, gloss: .8, col2: '#ff6a9c' }); for (const z of [-7, 0, 6.5]) k.ring(0, '#ffcb2e', [0, 0, z], 4.2, 1.1, { gloss: 1 }); k.cone(0, '#ffc02a', [0, 0, 14], 6.2, 11, { rot: [pi / 2, 0, 0], gloss: .9 }); k.tube(0, '#7a4a28', [[3, -2, -4], [3, -2, -24]], .9, { seg: 1, ring: 4 }); },
};
const PLATZ = { schnee: 110, eisz: 130, bstiel: 24, bauf0: 16, bzu0: 16, bauf1: 16, bzu1: 16 };
const BALL = [10, [.73, 1.385, .36]], ROHR = [[7, [-.62, 1.32, -.48]], [7, [-.5, 1.42, -.48]], [12, [.4, .92, .7]], [12, [.4, .92, .7]], [0, [.7, .42, .2]]], KERZE = [10, [.86, 1.55, .3]];

export const heldenbild3 = {
  ...heldenbild4,
  nReset() { this.oReset(); this.rak = []; this.bee = new Map(); this.nT = {}; Object.assign(this.PLATZ, PLATZ); },
  // Rakete fliegt im Bogen und zeigt dabei immer nach vorn
  rakete(t, m, x1, y1, h1, T, arc, c, s = 1) { const [j, p] = ROHR[t.tiers[0]], [x, y, h] = m ? this.amGelenk(m, j, p) : [t.x, t.y, 60]; this.rak.push({ x0: x, y0: y, h0: h, x1, y1, h1, T, t: 0, arc, c, s, x, y, h }); this.part(SH.puff, x, y, h, C.rauch, { T: .3, s0: 14, s1: 34, a: .7, vh: 20 }); this.part(SH.star, x, y, h, C.gold, { T: .14, s0: 20, s1: 46, rot: random() * 3 }); },
  // Feuerwerkskugel in der Höhe h: Strahlen nach allen Seiten, dann rieselt Glitzer
  feuerwerk(x, y, h, F, c, c2, n, L = 1) {
    this.part(SH.glow, x, y, h, c, { T: .26, s0: F * .9, s1: F * 2.3 }); this.part(SH.star, x, y, h, W3, { T: .16, s0: F * .5, s1: F * 1.3, rot: random() });
    for (let i = 0; i < n; i++) { const w = i / n * pi * 2 + random() * .1, q = i % 3 === 1 ? .62 : 1, v = F * 2.7 * q; this.part(SH.streak, x, y, h, i % 2 ? c : c2, { vx: cos(w) * v, vh: sin(w) * v * 1.05, vy: 0, dr: 3.4, g: 40, T: (.55 + random() * .15) * L, s0: F * .55 * q, s1: F * .2, w: 1, th: 6 + F * .07 * L, rot: w, a: 1 }); }
    for (let i = 0; i < n * .8; i++) { const w = random() * 6.283, r = F * (.4 + random() * .6); this.part(SH.star, x + cos(w) * r, y, h + sin(w) * r, i % 3 ? c2 : C.gold, { d: .2 * L + random() * .16, vh: -20, g: 110, T: (.5 + random() * .25) * L, s0: 13 * L, s1: 3, vr: 5 }); }
  },
  // Ereignisse. true = erledigt
  nOn(e, w, t, m, sec) {
    if (this.oOn(e, w, t, m, sec)) return true;
    const spar = this.maxDrops < 40, a = t?.tiers?.[0] || 0, S = o => this.shots.push({ t: 0, spin: 5, kind: 'schnee', tr: C.eis, ...o });
    switch (e.k) {
      case 'throw': { if (t.type !== 'flocke') return false; m?.hit(); this.aim(t, e.g); const T = sec(e.dt), [x, y, h] = m ? this.amGelenk(m, ...BALL) : [t.x, t.y, 60]; S({ x, y, h, x0: x, y0: y, h0: h, g: e.g, T, arc: 18, scl: a >= 4 ? 1.35 : 1 }); if (a >= 4 && !spar && m) { const s = m.side ? 1 : -1, [X, Y, H] = this.amGelenk(m, s < 0 ? 11 : 12, [s * .5, .25, .65]); S({ x: X, y: Y, h: H, x0: X, y0: Y, h0: H, g: e.g, T: T * 1.05, arc: 34, scl: .6, tr: null }); } this.after(T, () => this.platsch(e.g)); return true; }
      case 'ball': { const o = this.M.get(e.o.id); if (o && o !== m) o.hit(); const [x, y, h] = this.hand(e.o, 1, 52), T = sec(e.dt); S({ x, y, h, x0: x, y0: y, h0: h, g: e.g, T, arc: 26, scl: .85 }); this.after(T, () => this.platsch(e.g)); return true; }
      case 'winters': { m?.hit(); this.nT.w = e.dur; this.nT.w0 = e.dur; for (const [r, d] of [[260, 0], [560, .08], [1000, .16]]) this.mark(DE.wave, t.x, t.y, r, C.eis, .7, { d, a: .9 }); this.part(SH.glow, t.x, t.y, 40, C.eis, { rt: 1, T: .5, s0: 120, s1: 420, a: .6 }); for (const g of w.gels) if (!spar || random() < .4) this.part(SH.flake, g.x, g.y, 34, W3, { d: hypot(g.x - t.x, g.y - t.y) / 2400, T: .4, s0: 30, s1: 8, vr: 5 }); return true; }
      case 'patsch': { const b = this.bee.get(e.b.id); m?.hit(); this.aim(t, e); if (b) { b.u = 0; b.zx = e.x; b.zy = e.y; } if (!spar && m) { const [x, y, h] = this.amGelenk(m, 10, [.58, .82, .54]); for (let i = 0; i < 3; i++) this.part(SH.drop, x, y, h, C.wasser, { vx: (e.b.x - t.x) * .5 + random() * 20, vy: (e.b.y - t.y) * .5, vh: 30, T: .4, s0: 9, s1: 5, d: i * .05 }); } this.after(.1, () => { this.part(SH.star, e.x, e.y, 20, C.pink, { T: .13, s0: 18, s1: 40, rot: random() * 3 }); if (a >= 1) this.part(SH.leaf, e.x, e.y, 18, C.hell, { vx: (random() - .5) * 90, vh: 70, T: .4, s0: 13, s1: 6, vr: 6 }); }); return true; }
      case 'haps': { const b = this.bee.get(e.b.id); if (b) { b.u = 0; b.zx = e.x; b.zy = e.y; } this.after(.11, () => { this.burst(spar ? 2 : 5, SH.drop, e.x, e.y, 22, C.hell, 110, { T: .4, s0: 11, vh: 90 }); this.part(SH.star, e.x, e.y, 24, W3, { T: .14, s0: 24, s1: 56, rot: random() * 3 }); }); return true; }
      case 'alterw': { m?.hit(); this.shake = max(this.shake || 0, .2); for (const [r, d, c] of [[220, 0, C.hell], [480, .08, C.laub], [900, .16, C.wald]]) this.mark(DE.wave, t.x, t.y, r, c, .7, { d }); for (let i = 0; i < (spar ? 14 : 40); i++) { const L = this.weg3(), q = L[random() * L.length | 0]; this.part(i % 4 ? SH.leaf : SH.puff, q.x + (random() - .5) * 60, q.y + (random() - .5) * 40, 4, i % 4 ? i % 2 ? C.laub : C.hell : C.erde, { d: random() * .35, vh: 90 + random() * 90, vx: (random() - .5) * 70, g: 120, T: .9 + random() * .4, s0: 20, s1: 9, vr: 5 }); } return true; }
      case 'lob': { if (t.type !== 'frieda') return false; m?.hit(); this.aim(t, e); this.rakete(t, m, e.x, e.y, 14, sec(e.dt), 120, a >= 4 ? BUNT[random() * 6 | 0] : C.gold, a >= 4 ? 1.15 : 1); return true; }
      case 'goldregen': { m?.hit(); if (m && !spar) { const [x, y, h] = this.amGelenk(m, ...KERZE); for (let i = 0; i < 5; i++) this.part(SH.star, x, y, h, C.gold, { vh: 240 + random() * 90, vx: (random() - .5) * 90, T: .5, s0: 16, s1: 6, vr: 6 }); } return true; }
      case 'finale': { m?.hit(); this.nT.f = max(this.nT.f || 0, .9); if (e.i === 0) this.nT.f0 = 0; this.rakete(t, m, e.x, e.y, 120, .36, 60, BUNT[e.i % 6], 1.7); return true; }
      case 'platzt': { const c = BUNT[e.i % 6], c2 = BUNT[(e.i + 1) % 6]; this.nT.f = max(this.nT.f || 0, .9); this.feuerwerk(e.x, e.y, 104, 128, c, c2, spar ? 14 : 30, 1.55); this.mark(DE.wave, e.x, e.y, e.F, c, .5); this.mark(DE.wave, e.x, e.y, e.F * .6, C.gold, .4, { d: .06 }); this.shake = max(this.shake || 0, .16); return true; }
    } return false;
  },
  nBoom(e) { if (e.art !== 'feuerw') return false; const q = this.maxDrops < 40, i = this.nT.b = ((this.nT.b || 0) + 1) % 6; this.mark(DE.wave, e.x, e.y, e.F * 1.05, BUNT[i], .32); this.feuerwerk(e.x, e.y, 30, e.F * .62, BUNT[i], BUNT[(i + 2) % 6], q ? 7 : 13); return true; },
  // Schneeball zerplatzt auf dem Gelee
  platsch(g) { const p = g._a || g, spar = this.maxDrops < 40; this.part(SH.puff, p.x, p.y, 20, C.schnee, { T: .24, s0: 22, s1: 44, a: .8 }); this.burst(spar ? 2 : 5, SH.drop, p.x, p.y, 20, C.schnee, 120, { T: .38, s0: 10, vh: 80 }); },
  // Stellen auf dem ganzen Weg, einmal je Karte
  weg3() { const P = this.path; if (this.nT.P !== P) { this.nT.P = P; this.nT.L = P.schritte(0, 0, 26).filter(s => !P.unter(s)).map(s => { const q = P.at(s, {}); return { x: q.x, y: q.y }; }); } return this.nT.L; },
  // Eine Blume: Stiel neben dem Weg, das Maul schnappt nach dem Gelee
  pflanze(b, x, y, rot, z, dt, rt) {
    b.g = min(1, b.g + dt * 4); b.u += dt; const g = b.g < 1 ? sin(b.g * pi * .5) * (1 + .3 * sin(b.g * pi)) : 1, u = b.u / .3, n = u < 1 ? sin(u * pi) : 0, zu = u < 1 ? min(1, u * 3.4) : 0, S = z * g, w = sin(rt * 1.9 + b.ph) * .1, dx = (b.zx - x) * n * .86, dy = (b.zy - y) * n * .86, R = u < 1 && hypot(b.zx - x, b.zy - y) > 4 ? atan2(b.zx - x, b.zy - y) : rot + w, auf = (.62 + .1 * sin(rt * 3.1 + b.ph)) * (1 - zu) + .03, h = 18 * S + 3 + n * 8;
    this.inst('bstiel', x, y, 0, n * .5 * cos(R), 0, -n * .5 * sin(R), S); const X = x + dx + w * 6, Y = y + dy; this.inst('bauf' + b.art, X, Y, h, -auf - .25, R, 0, S, S, 'YXZ'); this.inst('bzu' + b.art, X, Y, h, auf * .5 - .25, R, 0, S, S, 'YXZ'); this.dec.put(DE.shadow, x + 3, y + 3, 34 * S, 20 * S, C.dunkel, .75);
  },
  nBild(w, D, dt, sdt, rt) {
    this.oBild(w, D, dt, sdt, rt);
    const T = w.tick, P = this.parts, spar = this.maxDrops < 40, fight = w.phase === 'fight', da = new Set(), BR = this.st.map.bruecke;
    const neben = (b, zu, d) => { const p = this.path.at(max(this.path.von(b.s), b.s - 4), {}), q = this.path.at(min(this.path.bis(b.s), b.s + 4), {}), l = hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / l, ny = (q.x - p.x) / l, s = (zu.x - b.x) * nx + (zu.y - b.y) * ny < 0 ? -1 : 1; return [b.x + nx * s * d, b.y + ny * s * d]; };
    const zeig = (b, art, zu, z) => { let q = this.bee.get(b.id); if (!q) { const [x, y] = neben(b, zu, art ? 25 : 23); this.bee.set(b.id, q = { art, x, y, bx: b.x, by: b.y, g: 0, u: 9, zx: b.x, zy: b.y, ph: random() * 6, rot: max(-1.15, min(1.15, atan2(b.x - x, b.y - y))) }); this.burst(spar ? 2 : 5, SH.leaf, x, y, 6, C.laub, 70, { T: .45, s0: 13, vh: 80, vr: 5 }); } da.add(b.id); this.hb = BR ? aufBr(this.st.map, b.s) : 0; this.pflanze(q, q.x, q.y, q.rot, z, sdt || (fight ? 0 : dt), rt); this.hb = 0; };
    for (const t of w.towers) {
      const m = this.M.get(t.id), a = t.tiers[0]; if (!m) continue;
      if (t.type === 'moos') { for (const b of t.bl || []) zeig(b, 0, t, .98 + min(.3, t.lvl * .015)); }
      else if (t.type === 'flocke') { if (!spar && random() < dt * 2.6) this.part(SH.puff, t.x + (random() - .5) * 38, t.y - 10, 50 + random() * 20, C.schnee, { rt: 1, T: 1.3, s0: 12, s1: 30, a: .3, vh: 26, vx: (random() - .5) * 10 }); if (t.sbs > T) { const f = min(1, (t.sbs - T) / 25); D.put(DE.range, t.x, t.y, t.st.R * 2, t.st.R * 2, C.eis, (.5 + .15 * sin(rt * 8)) * f); if (sdt > 0 && !spar) for (let i = 0; i < 2; i++) { const q = random() * 6.283, r = t.st.R * Math.sqrt(random()); this.part(SH.flake, t.x + cos(q) * r, t.y + sin(q) * r, 110, W3, { vh: -130, T: .8, s0: 13, s1: 11, vr: 3 }); } } }
      if (t.type === 'frieda' && t.fnr > T) { // Goldregen über dem ganzen Weg
        const L = this.weg3(), f = min(1, (t.fnr - T) / 20); D.put(DE.veil, 500, 280, 1900, 1300, C.nacht, .34 * f); for (let n = sdt * (spar ? 34 : 105); n > random(); n--) { const q = L[random() * L.length | 0], x = q.x + (random() - .5) * 46, y = q.y + (random() - .5) * 36, c = random() < .75 ? C.gold : BUNT[random() * 6 | 0]; this.part(SH.streak, x - 26, y, 230, c, { vh: -430, vx: 50, T: .54, s0: 34, s1: 46, w: 1, th: 9, rot: -1.45 }); this.part(SH.star, x, y, 10, c, { d: .5, T: .32, vh: 60, g: 200, s0: 26, s1: 8, vr: 6 }); this.part(SH.glow, x, y, 8, C.gold, { d: .5, T: .3, s0: 46, s1: 12 }); }
      }
      if (t.type === 'frieda' && !spar && random() < dt * (a >= 3 ? 7 : 3)) { const hut = a >= 3 && random() < .6, [x, y, h] = this.amGelenk(m, ...(hut ? [11, [0, 2.3, 0]] : KERZE)); this.part(SH.star, x, y, h, random() < .7 ? C.gold : W3, { rt: 1, vx: (random() - .5) * 60, vh: 40 + random() * 60, g: 160, T: .5, s0: 9, s1: 3, vr: 6 }); }
    }
    for (const b of w.snp) zeig(b, 1, b.t, min(1, (b.bis - T) / 14) * 1.45); for (const [id, b] of this.bee) if (!da.has(id)) { this.burst(spar ? 2 : 5, SH.leaf, b.x, b.y, 14, b.art ? C.orange : C.laub, 70, { T: .5, s0: 13, vh: 60, vr: 5 }); this.bee.delete(id); }
    // Raketen
    for (let i = this.rak.length - 1; i >= 0; i--) { const r = this.rak[i]; r.t += sdt; const u = min(1, r.t / r.T), px = r.x, py = r.y, ph = r.h; if (u >= 1) { this.rak.splice(i, 1); continue; } r.x = r.x0 + (r.x1 - r.x0) * u; r.y = r.y0 + (r.y1 - r.y0) * u; r.h = r.h0 + (r.h1 - r.h0) * u + r.arc * 4 * u * (1 - u); const dh = r.h1 - r.h0 + r.arc * 4 * (1 - 2 * u), dx = r.x1 - r.x0, dy = r.y1 - r.y0; this.inst('rakf', r.x, r.y, r.h, -atan2(dh, hypot(dx, dy)), atan2(dx, dy), 0, r.s, r.s, 'YXZ'); D.put(DE.shadow, r.x, r.y, 26, 15, C.dunkel, .7); if (sdt > 0) { this.part(SH.flame, (r.x + px) / 2, (r.y + py) / 2, (r.h + ph) / 2, C.orange, { T: .16, s0: 24 * r.s, s1: 8 }); this.part(SH.star, px, py, ph, r.c, { T: .4, s0: 15 * r.s, s1: 4, vh: -20, vx: (random() - .5) * 30, g: 60, vr: 6 }); if (!spar) this.part(SH.puff, px, py, ph, C.rauch, { T: .35, s0: 9, s1: 22, a: .45 }); } }
    // Großes Finale: Es wird kurz Abend, damit das Feuerwerk leuchtet
    if (this.nT.f > 0) { this.nT.f -= sdt || (fight ? 0 : dt); this.nT.f0 = min(1, (this.nT.f0 || 0) + (sdt || dt) * 5); D.put(DE.veil, 500, 280, 1900, 1300, C.nacht, .5 * min(this.nT.f0, max(0, this.nT.f) * 3)); }
    // Winterschlaf: Eiszacken um jedes schlafende Gelee, die Luft ist voll Schnee
    if (this.nT.w > 0) { this.nT.w -= sdt * HZ; const f = min(1, this.nT.w / 25, (this.nT.w0 - this.nT.w) / 10 + .15); D.put(DE.veil, 500, 280, 1900, 1300, C.eis, .2 * f); if (sdt > 0) for (let i = 0; i < (spar ? 1 : 4); i++) this.part(SH.flake, random() * 1060 - 30, random() * 600, 160, W3, { vh: -170, vx: 26, T: .9, s0: 16, s1: 14, vr: 2 }); for (const g of w.gels) if (g.winter > T && g._a && !GELS[g.c].big) { const s = this.GR[g.c] / 44 * min(1, (g.winter - T) / 8); this.inst('eisz', g._a.x, g._a.y + 3, -2, -.15, g.id, 0, s); } if (!fight) this.nT.w = 0; }
  },
};

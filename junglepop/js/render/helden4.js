// Ansicht von Glimmer, Rollo Walze und Mimi Schlummer: Schwärme, Kokosnüsse, Steinwalze, Traumblasen und Schlaf.
// Wird in view.js in die Klasse View gemischt, aufgerufen aus helden3.js. Alles hier ist nur Bild, gerechnet wird in js/sim/helden4.js.
import { SH, DE, rgb } from './fx.js';
import { GELS, HZ } from '../config.js';

const pi = Math.PI, { sin, cos, min, max, random, hypot, atan2, abs } = Math, W3 = [1, 1, 1];
const C = { licht: rgb('#ffcc22'), warm: rgb('#ffb21e'), hell: rgb('#fff2a8'), nacht: rgb('#1a2370'), rauch: rgb('#f4f0ec'), staub: rgb('#d8bd8c'), stein: rgb('#9b96a0'), glut: rgb('#ff8a1a'), kokos: rgb('#c08a50'), milch: rgb('#fff8ec'), lila: rgb('#c09aff'), flieder: rgb('#e2ccff'), rosa: rgb('#ff9ae0'), silber: rgb('#eef0ff'), traum: rgb('#7a4ae0'), dunkel: rgb('#0c3f36'), abend: rgb('#4a2f9a') };
export const FLASH12 = { lichtan: C.licht, schwarm: C.warm, volldampf: C.rauch, plattm: C.stein, schlaflied: C.lila, wandler: C.rosa };

export const PG12 = {
  // Kokosnuss mit Fasern und drei Augen
  kokos: k => { k.ball(0, '#5a3216', [0, 0, 0], [13, 12.2, 13], { col2: '#a06a36', gloss: .3 }); for (let i = 0; i < 9; i++) { const w = i * .7, y = -8 + i * 2; k.tube(0, i % 2 ? '#c08c4e' : '#7a4a22', [[cos(w) * 12.4, y, sin(w) * 12.4], [cos(w + .35) * 13.4, y + 2, sin(w + .35) * 13.4], [cos(w + .7) * 12.4, y + 3.4, sin(w + .7) * 12.4]], 1, { seg: 3, ring: 4 }); } for (const w of [0, 2.1, 4.2]) k.ball(0, '#241408', [cos(w) * 4, 11 - abs(sin(w)) * .8, sin(w) * 4], [1.9, 1.2, 1.9], { lo: 1 }); },
  // Riesige Steinwalze mit goldenen Reifen, Rissen und einem brummigen Gesicht
  plattw: k => {
    const R = 40, B = 47, punkt = (w, x, r = R) => [x, sin(w) * r, cos(w) * r]; k.cyl(0, '#a7a1ad', [0, 0, 0], R, R, B * 2, { rot: [0, 0, pi / 2] }); for (const s of [-1, 1]) { k.ring(0, '#ffc62a', [s * (B - 5), 0, 0], R + .5, 3.4, { rot: [0, pi / 2, 0], gloss: 1 }); k.cyl(0, '#6e6976', [s * (B + 1), 0, 0], R - 7, R - 7, 3, { rot: [0, 0, pi / 2] }); k.ball(0, '#ffc62a', [s * (B + 3), 0, 0], [5, 9, 9], { gloss: 1 }); }
    for (const [w, x, l, d] of [[2.2, -20, 14, .3], [2.9, 16, 18, -.25], [3.8, -8, 16, .28], [4.6, 22, 13, -.3], [5.2, -24, 15, .2]]) k.tube(0, '#5b5662', [punkt(w, x, R + .3), punkt(w + d * .5, x + l * .4, R + .3), punkt(w + d * .3, x + l * .7, R + .3), punkt(w + d, x + l, R + .3)], 1.3, { seg: 6, ring: 4 });
    for (const s of [-1, 1]) { k.ball(0, '#4a4552', punkt(.36, s * 13, R - .5), [6, 4.6, 3], { rot: [-.36, 0, 0] }); k.tube(0, '#d9d4de', [punkt(.6, s * 4, R + .6), punkt(.68, s * 12, R + 1), punkt(.56, s * 21, R + .6)], 2.6, { seg: 6, ring: 5 }); } k.ball(0, '#d9d4de', punkt(.1, 0, R + 1), [7, 4, 3]); k.tube(0, '#4a4552', [punkt(-.3, -16, R + .4), punkt(-.16, -8, R + .6), punkt(-.13, 0, R + .6), punkt(-.16, 8, R + .6), punkt(-.3, 16, R + .4)], 2.4, { seg: 10, ring: 5 }); for (const s of [-1, 1]) k.spike(0, '#fffdf4', punkt(-.16, s * 9, R + 1.4), [0, -1, .3], 2.6, 8);
  },
};
const PLATZ = { kokos: 40, plattw: 4 }, NUSS = [[13, [.72, 1.02, .28]], [13, [.62, 1.27, .04]], [13, [.5, 1.5, -.18]]], TRAUM = [[11, [.68, .9, .34]], [12, [.9, 1.2, .26]], [13, [.68, 1.54, .2]]], LAMPE = [12, [1.0, 1.68, .32]];

export const heldenbild4 = {
  oReset() { this.wu = new Map(); this.trb = []; this.oT = {}; Object.assign(this.PLATZ, PLATZ); },
  wurm(x, y, h, z, al = 1) { this.parts.put({ sh: SH.wurm, x, y, h, c: C.licht, rot: 0 }, z, z, al); },
  oOn(e, w, t, m, sec) {
    const spar = this.maxDrops < 40, a = t?.tiers?.[0] || 0, ty = t?.type;
    switch (e.k) {
      case 'gstich': { const q = this.wu.get(t.id + ':' + e.b.id); if (q) q.u = 0; if (m && m.act > .6) { m.hit(); this.aim(t, e); } this.part(SH.star, e.x, e.y, 22, C.hell, { T: .15, s0: 20 + a * 2, s1: 46 + a * 4, rot: random() * 3 }); if (!spar) this.part(SH.glow, e.x, e.y, 16, C.warm, { T: .22, s0: 60, s1: 20 }); if (t.st.slow && !spar) this.mark(DE.wave, e.x, e.y, 42, C.hell, .26); return true; }
      case 'laterne': { m?.hit(); this.oT.hd = e.dur; for (const [r, d] of [[240, 0], [560, .1], [1050, .2]]) this.mark(DE.wave, t.x, t.y, r, C.licht, .8, { d }); const [x, y, h] = m ? this.amGelenk(m, ...LAMPE) : [t.x, t.y, 70]; this.part(SH.glow, x, y, h, C.hell, { rt: 1, T: .7, s0: 90, s1: 460 }); this.part(SH.star, x, y, h, W3, { rt: 1, T: .3, s0: 60, s1: 190, rot: .4 }); for (let i = 0; i < (spar ? 6 : 16); i++) { const w = i / 16 * 6.28; this.part(SH.wurm, x, y, h, C.licht, { rt: 1, vx: cos(w) * 190, vy: sin(w) * 120, vh: 20 + random() * 50, T: .9, s0: 20, s1: 12 }); } return true; }
      case 'lschwarm': { m?.hit(); this.shake = max(this.shake || 0, .12); for (const [r, d] of [[200, 0], [420, .1]]) this.mark(DE.wave, t.x, t.y, r, C.warm, .6, { d }); return true; }
      case 'throw': {
        if (ty === 'rollo') { m?.hit(); this.aim(t, e.g); const n = a >= 3 ? 3 : a >= 1 ? 2 : 1, i = m ? m.rohr = ((m.rohr ?? -1) + 1) % n : 0, [x, y, h] = m ? this.amGelenk(m, ...NUSS[i]) : [t.x, t.y, 50]; this.shots.push({ kind: 'kokos', x, y, h, x0: x, y0: y, h0: h, g: e.g, T: sec(e.dt), t: 0, spin: 9, arc: 26, scl: .95, tr: C.staub }); this.part(SH.puff, x, y, h, C.rauch, { T: .3, s0: 14, s1: 38, a: .8, vh: 24 }); if (a >= 3) this.part(SH.flame, x, y, h, C.glut, { T: .14, s0: 26, s1: 10 }); return true; }
        if (ty === 'mimi') { m?.hit(); this.aim(t, e.g); const i = m && a ? m.bl = ((m.bl ?? -1) + 1) % 3 : 0, [x, y, h] = !m ? [t.x, t.y, 50] : a >= 4 ? this.amGelenk(m, 4, [.5, .82, .4]) : this.amGelenk(m, ...TRAUM[i]); this.trb.push({ x0: x, y0: y, h0: h, g: e.g, T: sec(e.dt), t: 0, z: 25 + min(3, a) * 2, ph: random() * 6 }); return true; }
        return false;
      }
      case 'traum': { this.part(SH.blase, e.x, e.y, 22, C.lila, { T: .18, s0: 34, s1: e.F * 1.7, a: .8 }); this.mark(DE.wave, e.x, e.y, e.F, e.W ? C.rosa : C.lila, .34); this.burst(spar ? 2 : 5, SH.star, e.x, e.y, 22, e.W ? C.rosa : C.silber, 90, { T: .45, s0: 13, vh: 60, vr: 5 }); if (!spar) this.part(SH.puff, e.x, e.y, 16, C.flieder, { T: .4, s0: 26, s1: 60, a: .5, vh: 14 }); return true; }
      case 'schlaflied': { m?.hit(); this.oT.lied = { x: t.x, y: t.y, R: e.R, t: 0, T: 1.7 }; this.mark(DE.wave, t.x, t.y, e.R, C.lila, .8); this.mark(DE.wave, t.x, t.y, e.R * .6, C.silber, .7, { d: .15 }); return true; }
      case 'wandler': { m?.hit(); for (const g of e.L) { const p = g._a || g, z = this.GR[g.c]; this.mark(DE.wave, p.x, p.y, z, C.rosa, .6); this.mark(DE.wave, p.x, p.y, z * .6, C.silber, .5, { d: .12 }); this.burst(spar ? 4 : 10, SH.star, p.x, p.y, z * .5, C.rosa, 150, { T: .7, s0: 20, vh: 110, vr: 5 }); this.trb.push({ x0: t.x, y0: t.y, h0: 60, g, T: .35, t: 0, z: 48, ph: 0 }); } return true; }
    } return false;
  },
  // Kokosnuss und Steinwalze rollen den Weg zurück. true = gezeichnet
  oRoll(r, q, sdt) {
    if (r.t?.type !== 'rollo') return false; const D = this.dec, { x, y } = q, p = this.path.at(min(this.path.bis(r.s), r.s + 8), {}), dx = x - p.x, dy = y - p.y, R = hypot(dx, dy) > .5 ? r.oy = atan2(dx, dy) : r.oy || 0, spar = this.maxDrops < 40; r.rot = (r.rot || 0) + sdt * (r.walze ? r.v / 32 : 32);
    if (!r.walze) { this.inst('kokos', x, y + 6, 13, r.rot, R, 0, r.t.tiers[0] >= 3 ? 1.12 : 1, 0, 'YXZ'); D.put(DE.shadow, x + 3, y + 8, 38, 22, C.dunkel, 1); if (sdt > 0 && random() < .5) this.part(SH.puff, x, y + 8, 5, C.staub, { T: .3, s0: 16, s1: 5, vh: 20, a: .8 }); return true; }
    this.inst('plattw', x, y + 6, 34, r.rot, R, 0, .8, 0, 'YXZ'); D.put(DE.shadow, x + 6, y + 14, 124, 74, C.dunkel, 1); if (sdt > 0) { this.shake = max(this.shake || 0, .1); for (let i = 0; i < (spar ? 1 : 3); i++) { const s = random() * 2 - 1; this.part(SH.puff, x + cos(R) * s * 38, y - sin(R) * s * 38 + 10, 5, C.staub, { T: .55, s0: 20, s1: 48, a: .75, vh: 30 + random() * 30, vx: -sin(R) * 40, vy: -cos(R) * 30 }); } if (random() < .4) this.burst(1, SH.drop, x, y + 10, 8, C.stein, 140, { T: .5, s0: 10, vh: 140 }); this.mark(DE.wave, x, y + 8, 30, C.staub, .2, { a: .3 }); } return true;
  },
  oBild(w, D, dt, sdt, rt) {
    const T = w.tick, P = this.parts, spar = this.maxDrops < 40, fight = w.phase === 'fight', G = C.licht, da = new Set(); let mimi = 0, rollo = 0;
    for (const t of w.towers) {
      const m = this.M.get(t.id), a = t.tiers[0]; if (!m) continue;
      if (t.type === 'glimmer') { // Schwärme: im Kampf bei ihrem Gelee, sonst um die Laterne
        const K = t.st.sw, n = (spar ? 4 : 6) + min(3, a), zt = sdt || (fight ? 0 : dt); for (let j = 0; j < K.n; j++) {
          const b = t.sw?.[j], id = t.id + ':' + j, jagt = b?.g; let q = this.wu.get(id); if (!q) this.wu.set(id, q = { x: t.x, y: t.y, h: 70, u: 9, r: 1 }); da.add(id); q.u += zt; const p = jagt?._a, zx = jagt ? p && hypot(b.x - jagt.x, b.y - jagt.y) < 12 ? p.x : b.x : t.x + cos(rt * .8 + j / K.n * 6.283) * 40, zy = jagt ? p && hypot(b.x - jagt.x, b.y - jagt.y) < 12 ? p.y - 6 : b.y : t.y + sin(rt * .8 + j / K.n * 6.283) * 20, f = min(1, zt * 15); q.x += (zx - q.x) * f; q.y += (zy - q.y) * f; q.h += ((jagt ? 26 : 48) - q.h) * min(1, zt * 6); q.r += ((jagt ? 1 : .7) - q.r) * min(1, zt * 5);
          const eng = q.u < .22 ? .35 + .65 * q.u / .22 : 1; P.put({ sh: SH.glow, x: q.x, y: q.y, h: q.h, c: C.warm, rot: 0 }, 84 * q.r ** .5, 66 * q.r ** .5, .5); D.put(DE.shadow, q.x, q.y + 6, 34, 18, C.dunkel, .35); for (let i = 0; i < (jagt ? n : 3); i++) { const o = rt * (2.6 + i % 3 * .7) * (i % 2 ? 1 : -1) + i * 2.4 + j, r = (9 + i % 3 * 7) * q.r * eng; this.wurm(q.x + cos(o) * r * 1.25, q.y + sin(o) * r * .5, q.h + sin(o * 1.3 + i) * 9 * eng, (j === 0 && i === 0 && a >= 4 ? 30 : 17 + i % 3 * 2) * (1 + .1 * sin(rt * 14 + i))); }
        }
        if (t.lsw > T) { // Leuchtschwarm: ein Strom aus Glühwürmchen auf dem ganzen Weg
          const L = this.weg3(), N = L.length, k = spar ? 60 : 150, f = min(1, (t.lsw - T) / 25); D.put(DE.veil, 500, 280, 1900, 1300, C.nacht, .3 * f); for (let i = 0; i < k; i++) { const u = (i * .618034 + rt * (.09 + i % 5 * .012)) % 1 * (N - 1), i0 = u | 0, p = L[i0], q = L[i0 + 1] || p, nah = hypot(q.x - p.x, q.y - p.y) < 60 ? u - i0 : 0, x = p.x + (q.x - p.x) * nah + sin(rt * 3 + i * 1.7) * 20, y = p.y + (q.y - p.y) * nah + cos(rt * 2.3 + i) * 12, h = 20 + 13 * sin(rt * 4 + i * 2.1); if (i % 4 === 0) P.put({ sh: SH.glow, x, y, h, c: C.warm, rot: 0 }, 60, 60, .5 * f); this.wurm(x, y, h, 15 + i % 4 * 2, f); }
          if (sdt > 0) for (const g of w.gels) if (random() < sdt * 2.2) this.part(SH.star, (g._a || g).x, (g._a || g).y, 20, C.hell, { T: .16, s0: 16, s1: 40, rot: random() * 3 });
        }
      } else if (t.type === 'rollo') {
        rollo = 1; const voll = t.rage > T, rate = voll ? 26 : a >= 2 ? 5 : 1.6; if (random() < (sdt || (fight ? 0 : dt)) * rate * (spar ? .4 : 1)) { const [x, y, h] = a >= 2 ? this.amGelenk(m, 14, [-.5, 1.62, -.48]) : this.amGelenk(m, 14, [-.36, .8, -.4]); this.part(SH.puff, x, y, h, C.rauch, { rt: 1, T: voll ? .8 : 1.1, s0: 12, s1: voll ? 52 : 28, a: voll ? .85 : .5, vh: voll ? 120 : 46, vx: (random() - .5) * 26 }); }
        if (voll && sdt > 0) { P.put({ sh: SH.glow, x: t.x, y: t.y + 10, h: 8, c: C.glut, rot: 0 }, 150 + sin(rt * 20) * 12, 110, .6); if (random() < sdt * 16) this.part(SH.flame, t.x + (random() - .5) * 46, t.y + 8, 8, C.glut, { T: .3, s0: 22, s1: 8, vh: 50 }); m.g.position.x += sin(rt * 60) * .8; }
      } else if (t.type === 'mimi') { mimi = 1; if (!spar && random() < dt * 1.1) this.part(SH.zzz, t.x + 14, t.y - 6, 62, C.flieder, { rt: 1, T: 1.5, s0: 9, s1: 20, vh: 30, vx: 14, a: .9 }); }
    }
    for (const id of this.wu.keys()) if (!da.has(id)) this.wu.delete(id);
    // Traumblasen schweben zum Ziel
    for (let i = this.trb.length - 1; i >= 0; i--) { const b = this.trb[i]; b.t += sdt; const u = min(1, b.t / b.T); if (u >= 1) { this.trb.splice(i, 1); continue; } const p = b.g._a || b.g, x = b.x0 + (p.x - b.x0) * u + sin(b.t * 9 + b.ph) * 5 * (1 - u), y = b.y0 + (p.y - b.y0) * u, h = b.h0 + (20 - b.h0) * u + 26 * 4 * u * (1 - u) * .5, z = b.z * (.6 + .4 * min(1, u * 5)); P.put({ sh: SH.blase, x, y, h, c: C.lila, rot: sin(b.t * 7) * .2 }, z * (1 + .07 * sin(b.t * 16)), z * (1 - .07 * sin(b.t * 16)), 1); D.put(DE.shadow, x, y, 24, 14, C.dunkel, .5); if (sdt > 0 && !spar && random() < .3) this.part(SH.star, x, y, h, C.silber, { T: .4, s0: 9, s1: 3, vh: -20, vr: 4 }); }
    // Licht an: warmer Schein, solange es wirkt
    if (w.hell > T) { const f = min(1, (w.hell - T) / 30, (this.oT.hd - (w.hell - T)) / 12 + .2); D.put(DE.veil, 500, 280, 1900, 1300, C.licht, .13 * max(0, f)); }
    // Gutenachtlied: Noten ziehen im Kreis nach außen
    const l = this.oT.lied; if (l) { l.t += sdt || (fight ? 0 : dt); const u = l.t / l.T; if (u >= 1) this.oT.lied = null; else { D.put(DE.range, l.x, l.y, l.R * 2, l.R * 2, C.lila, .8 * (1 - u)); D.put(DE.veil, 500, 280, 1900, 1300, C.abend, .26 * sin(u * pi)); const n = spar ? 7 : 14; for (let i = 0; i < n; i++) { const o = i / n * 6.283 + l.t * 1.5, r = l.R * (.15 + .85 * u) * (.7 + i % 3 * .15); P.put({ sh: i % 3 === 2 ? SH.star : SH.note, x: l.x + cos(o) * r, y: l.y + sin(o) * r * .86, h: 34 + sin(l.t * 8 + i) * 8, c: i % 2 ? C.flieder : C.silber, rot: sin(l.t * 5 + i) * .3 }, 26, 26, min(1, (1 - u) * 2.4)); } } }
    // Schlafende Gelees: Schnarchblase und aufsteigende Z. Verwirrte: Sterne kreisen um den Kopf. Dellen: kleine Sterne über dem Brocken
    if (fight && (mimi || rollo)) { let nz = 0; for (const g of w.gels) {
      const p = g._a; if (!p) continue; const z = this.GR[g.c], gr = GELS[g.c].big; if (g.wirr > T) { const n = gr ? 5 : 3; for (let i = 0; i < n; i++) { const o = rt * 5 + i / n * 6.283; P.put({ sh: SH.star, x: p.x + cos(o) * z * .42, y: p.y + sin(o) * z * .14, h: (p.lift || 0) + z * 1.12, c: i % 2 ? C.rosa : C.hell, rot: o }, gr ? 24 : 14, gr ? 24 : 14, 1); } }
      else if (g.schlaf > T && g.stopT > T) { if (nz++ < (spar ? 20 : 60)) { const f = .5 + .5 * sin(rt * 3 + g.id * 1.7), b = 7 + f * 8; P.put({ sh: SH.blase, x: p.x + z * .2, y: p.y + 1, h: z * .34 + b * .4, c: C.lila, rot: 0 }, b, b, .95); } if (sdt > 0 && random() < sdt * (spar ? .7 : 1.7)) this.part(SH.zzz, p.x + z * .16, p.y, z * .7, random() < .5 ? C.flieder : C.traum, { T: 1.1, s0: 9, s1: 21, vh: 38, vx: 16, a: 1 }); }
      if (rollo && gr && g.weak > T && !(g.wirr > T)) for (let i = 0; i < 3; i++) { const o = rt * 4 + i * 2.094; P.put({ sh: SH.star, x: p.x + cos(o) * z * .34, y: p.y + sin(o) * z * .1, h: z * 1.08, c: C.hell, rot: o }, 15, 15, .95); }
    } }
  },
};

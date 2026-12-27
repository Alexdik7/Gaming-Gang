// Ansicht von Lassowerfer und Taucher: Hufeisen, Lassos, Sandwirbel, Steckbriefe, Blasen, Fische, Wale, Perlen und Schallwellen.
// Wird in view.js in die Klasse View gemischt (xOn, xBild, xRoll). Alles hier ist nur Bild, gerechnet wird in js/sim/neu.js.
import * as THREE from 'three';
import { SH, DE, rgb } from './fx.js';
import { GELS, HZ } from '../config.js';
import { hufeisen, wal, perle } from './monkeys14.js';
import { lage } from './monkeys6.js';

const pi = Math.PI, { sin, cos, min, max, random, hypot, atan2 } = Math, W3 = [1, 1, 1], N3 = [0, 0, 0];
const C = { seil: rgb('#ffc22e'), glut: rgb('#ff8a1a'), licht: rgb('#ffe978'), eisen: rgb('#cfd6e4'), gold: rgb('#ffd23a'), sand: rgb('#e6c88e'), staub: rgb('#c9a263'), dunkel: rgb('#0c3f36'), tuerk: rgb('#3fe0d0'), wasser: rgb('#6fd6f4'), schaum: rgb('#e4fbff'), blase: rgb('#9ad4ff'), rosa: rgb('#ffc4dc'), perl: rgb('#fff4f8'), ton: rgb('#5ff0ff'), holz: rgb('#c08a4a'), rot: rgb('#e8323a') };
export const FLASH14 = { rodeo: C.gold, tauchf: C.tuerk };
const X90 = [0, 0, 0], KASTEN = new THREE.BoxGeometry(1, 1, 1);

const schlinge = (k, r, c, c2, c3) => { for (const w of [0, 1]) k.tube(0, w ? c3 : c, Array.from({ length: 37 }, (_, i) => { const a = i / 36 * pi * 2, q = w * sin(a * 13) * r * .6; return [cos(a) * (20 + q), w * cos(a * 13) * r * .7, sin(a) * (20 + q)]; }), w ? r * .42 : r, { seg: w ? 70 : 36, ring: 5, glow: .22, col2: c2 }); k.ball(0, c, [9, 0, 18.4], [r * 1.8, r * 1.5, r * 1.8], { glow: .2, col2: c2 }); };
export const PG14 = {
  hufw: k => hufeisen(k, 0, N3, X90, 13, 'huf'), hufg: k => hufeisen(k, 0, N3, X90, 13, 'glut'), hufk: k => hufeisen(k, 0, N3, X90, 15, 'gold'),
  // Lassoschlinge um ein Gelee, Halbmesser 20, liegt waagerecht
  schl: k => schlinge(k, 1.9, '#e08a00', '#ffc022', '#ffe68a'), schlo: k => schlinge(k, 1.9, '#f04a04', '#ff9a1c', '#ffd27a'), schlg: k => schlinge(k, .95, '#e08a00', '#ffc022', '#ffe68a'),
  // Fischtorpedo, Nase nach +x, mit Schraube
  tfisch: k => { k.ball(0, '#1f9c8e', [-2, 0, 0], [15, 8, 7.6], { gloss: .8, col2: '#5fe0cc' }); k.ball(0, '#e8432a', [8, 0, 0], [8.6, 7.4, 7], { gloss: .9, col2: '#ff8a5a' }); for (const x of [2, -7]) k.ring(0, '#ffd67a', [x, 0, 0], 7.6, 1.4, { rot: [0, pi / 2, 0], gloss: 1 }); for (const s of [-1, 1]) { k.ball(0, '#ffffff', [9, 3, s * 5.4], [2.6, 2.6, 1.6]); k.ball(0, '#140c08', [10, 3, s * 6.6], [1.4, 1.5, .8]); k.leaf(0, '#ff8a2a', [-2, -2, s * 6], [-.6, -.3, s], 10, 4); } k.leaf(0, '#ff8a2a', [-2, 7, 0], [-.5, 1, 0], 10, 5, { up: [0, 0, 1] }); for (const s of [-1, 1]) k.leaf(0, '#ff8a2a', [-15, 0, 0], [-1, s * .7, 0], 11, 4.5, { up: [0, 0, 1] }); },
  schraube: k => { k.ball(0, '#cf8a22', [0, 0, 0], 2.4, { gloss: 1, col2: '#ffd67a' }); for (let i = 0; i < 3; i++) { const w = i * 2.094; k.leaf(0, '#ffd67a', [0, 0, 0], [.15, cos(w), sin(w)], 9, 3, { up: [1, 0, 0], gloss: 1 }); } },
  twal: k => wal(k, 0, p => p, N3, 24, true),
  rwal: k => wal(k, 0, p => p, N3, 58, false),
  tperl: k => perle(k, 0, N3, 6.6),
  rperl: k => { perle(k, 0, N3, 31); for (let i = 0; i < 3; i++) { const w = i * 2.1; k.tube(0, '#ffd8ea', Array.from({ length: 11 }, (_, q) => { const a = q / 10 * 1.7 + w, b = .5 - q * .1; return [cos(a) * cos(b) * 31.3, sin(b) * 31.3, sin(a) * cos(b) * 31.3]; }), u => 2.6 * sin(pi * (.06 + u * .88)), { seg: 14, ring: 5, glow: .35, col2: '#ffffff', flat: .5 }); } },
  // Sandwirbel: schräge Ringe, oben weit
  sandw: k => { const n = 8; for (let i = 0; i < n; i++) { const u = i / (n - 1), r = 7 + 25 * u ** 1.2, w = i * 1.7, X = 4 * sin(i * 1.9), Z = 3 * cos(i * 1.9); k.tube(0, i % 2 ? '#a8763a' : '#c89a58', Array.from({ length: 25 }, (_, q) => { const v = q / 24, a = v * pi * 2.5 + w; return [X + cos(a) * r * (1 + v * .12), 4 + u * 76 + v * 9, Z + sin(a) * r * (1 + v * .12)]; }), v => (4.4 + u * 3.4) * (.2 + .8 * sin(pi * (.06 + v * .88))), { seg: 28, ring: 6, col2: i % 2 ? '#e2bd82' : '#f4dcae', mix: (x, y) => .5 + .5 * sin(y * .9 + i), gloss: .1 }); } k.ball(0, '#7a5024', [0, 80, 0], [24, 5, 24], { col2: '#a8763a' }); for (let i = 0; i < 7; i++) { const a = i * 2.3, u = .2 + i * .12, r = 13 + 30 * u; k.ball(0, i % 2 ? '#6e4a22' : '#e8cc98', [cos(a) * r, 8 + u * 72, sin(a) * r], i % 2 ? 3.4 : 2.6, { lo: 1 }); } k.ball(0, '#b88848', [0, 3, 0], [19, 6, 19], { col2: '#ecd09a' }); },
  // Steckbrief über einem gesuchten Gelee
  plak: k => { const f = lage(N3, N3); for (const [s, c, z] of [[1, '#c9974a', 0], [.88, '#ffeec2', 1]]) k.geo(0, KASTEN, k.mat([0, 0, z], N3, [17 * s, 21 * s, 1.6]), c); k.ball(0, '#e8323a', f([0, 1.5, 2]), [5, 5, 1.4], { gloss: .8, col2: '#ff7a6a' }); for (const s of [-1, 1]) k.ball(0, '#2a1410', [s * 1.8, 2.4, 3.2], [.9, 1.3, .5], { lo: 1 }); for (const s of [-1, 1]) k.ball(0, '#e8a00c', [s * 3, -6.2, 2], [1.9, 1.9, .8], { gloss: 1, lo: 1 }); k.ball(0, '#ffd23a', [0, 10, 2], 2, { gloss: 1, lo: 1 }); },
};
const PLATZ = { hufw: 60, hufg: 90, hufk: 130, schl: 70, schlo: 50, schlg: 24, tfisch: 24, schraube: 24, twal: 16, rwal: 6, tperl: 90, rperl: 6, sandw: 8, plak: 60 };
const HUF = { huf: 'hufw', glut: 'hufg', gold: 'hufk' };
// Woher etwas losfliegt: Gelenk und Ort an der Figur
const MAUL = [13, [1.05, .84, 1.0]], NASE = [13, [.86, .72, 1.18]], SCHALE = [13, [.5, .72, .8]], HELM = [1, [.12, .86, .8]], BOOT = [1, [0, .62, 1.0]], WALMAUL = [15, [.92, .56, .56]], SEIL = [4, [.66, 2.05, .2]];

export const neubild = {
  xReset() { this.xb = []; this.xl = []; this.xw = []; Object.assign(this.PLATZ, PLATZ); },
  // Wasserspritzer mit Ring
  xNass(x, y, F, n, c = C.wasser) { this.mark(DE.wave, x, y, F, C.schaum, .36); this.mark(DE.wave, x, y, F * .66, c, .3, { d: .05 }); this.burst(n, SH.drop, x, y, 14, c, F * 2.1, { T: .5, s0: 11 + F * .05, vh: 90 + F * .8 }); },
  xMund(t, m) { if (!m) return [t.x, t.y, 50]; const [a, b, c] = t.tiers; return this.amGelenk(m, ...(c >= 3 ? SCHALE : a >= 5 ? WALMAUL : b >= 4 ? BOOT : a === 4 ? MAUL : a === 3 ? NASE : HELM)); },
  xHand(t, m) { return m && t.tiers[1] && t.tiers[1] >= t.tiers[0] && t.tiers[1] >= t.tiers[2] ? this.amGelenk(m, ...SEIL) : this.hand(t, 1, 56); },
  xRing(t, g) { return GELS[g.c].big ? 'schlg' : t.tiers[1] === 3 ? 'schlo' : 'schl'; },
  xSeil(t) { const b = t.tiers[1]; return b === 3 ? C.glut : b >= 5 ? C.licht : C.seil; },
  // Ereignisse. true = erledigt
  xOn(e, w, t, m, sec) {
    const spar = this.maxDrops < 40;
    switch (e.k) {
      case 'xwurf': {
        if (!e.i || e.i === 4) m?.hit(); if (!e.i) this.aim(t, e.g); const T = sec(e.dt);
        if (e.art === 'perle') { const [x, y, h] = this.xMund(t, m); this.shots.push({ kind: 'tperl', x, y, h, x0: x, y0: y, h0: h, g: e.g, T, t: 0, spin: 8, arc: 18, scl: t.tiers[2] >= 4 ? 1.3 : 1, tr: C.rosa }); this.part(SH.star, x, y, h, C.perl, { T: .16, s0: 14, s1: 34, rot: random() * 3 }); return true; }
        const o = e.i * pi / 4 + pi / 8, [x, y, h] = e.art === 'gold' && m ? this.amGelenk(m, 12, [cos(o) * 1.04, 1.36 + sin(o) * 1.04, -.1]) : this.hand(t, m?.side && t.tiers[0] >= 2 ? -1 : 1, 56);
        this.shots.push({ kind: HUF[e.art], x, y, h, x0: x, y0: y, h0: h, g: e.g, T, t: 0, spin: 0, flat: 20, arc: 8, hot: e.art === 'glut' && !spar, tr: e.art === 'glut' ? C.glut : e.art === 'gold' ? C.gold : C.eisen }); return true;
      }
      case 'xhops': { const T = sec(e.dt); if (e.art === 'perle') this.shots.push({ kind: 'tperl', x: e.x, y: e.y, h: 20, x0: e.x, y0: e.y, h0: 20, g: e.g, T, t: 0, spin: 8, arc: 22, tr: C.rosa }); else this.shots.push({ kind: HUF[e.art], x: e.x, y: e.y, h: 20, x0: e.x, y0: e.y, h0: 20, g: e.g, T, t: 0, spin: 0, flat: 24, arc: 9, tr: e.art === 'glut' ? C.glut : e.art === 'gold' ? C.gold : C.eisen }); return true; }
      case 'xhit': {
        if (e.art === 'perle') { this.part(SH.star, e.x, e.y, 22, C.perl, { T: .15, s0: 18, s1: 42, rot: random() * 3 }); if (!spar) this.burst(3, SH.drop, e.x, e.y, 18, C.wasser, 90, { T: .35, s0: 9, vh: 70 }); return true; }
        const g = e.art === 'gold'; this.part(SH.star, e.x, e.y, 22, g ? C.gold : e.art === 'glut' ? C.glut : W3, { T: .15, s0: g ? 26 : 20, s1: g ? 64 : 46, rot: random() * 3 }); if (e.art === 'glut' && !spar) this.part(SH.flame, e.x, e.y, 18, C.glut, { T: .26, s0: 24, s1: 8, vh: 40 }); if (g && !spar && random() < .5) this.part(SH.star, e.x, e.y, 24, C.licht, { T: .4, s0: 11, s1: 4, vh: 80, vx: (random() - .5) * 90, vr: 6 }); return true;
      }
      case 'xblase': { if (!e.i || e.i === 1) m?.hit(); this.aim(t, e); const [x, y, h] = this.xMund(t, m); this.xb.push({ art: e.art, x0: x, y0: y, h0: h, x1: e.x, y1: e.y, x, y, h, T: sec(e.dt), t: 0, z: 30 + min(3, t.tiers[0]) * 4 + (t.tiers[1] >= 5 ? 8 : 0), ph: random() * 6 }); if (!spar) this.burst(3, SH.drop, x, y, h, C.schaum, 60, { T: .3, s0: 8, vh: 30 }); return true; }
      case 'xplatz': {
        const { x, y, F, art } = e; if (art === 'blase') { this.part(SH.blase, x, y, 22, C.blase, { T: .16, s0: 36, s1: F * 1.8, a: .85 }); this.xNass(x, y, F, spar ? 2 : 5, C.blase); return true; }
        this.xNass(x, y, F, spar ? 5 : 10); this.part(SH.star, x, y, 24, W3, { T: .18, s0: F * .7, s1: F * 1.6, rot: random() }); this.part(SH.puff, x, y, 18, C.schaum, { T: .34, s0: F * .6, s1: F * 1.3, a: .7 }); if (!spar) this.burst(art === 'wal' ? 7 : 5, SH.leaf, x, y, 20, C.holz, F * 2.4, { T: .55, s0: 11, vh: 130, vr: 9 }); if (art === 'wal') this.shake = max(this.shake || 0, .1); return true;
      }
      case 'xlasso': { m?.hit(); if (e.L[0]) this.aim(t, e.L[0]); for (const g of e.L) if (g._a) g._a.ri = this.xRing(t, g); for (const g of e.L) this.xl.push({ t, g, T: max(.08, sec(e.dt)), u: 0, dur: sec(e.dur), ab: 0, zug: e.zug, ph: random() * 6 }); return true; }
      case 'xsuche': { const p = e.g._a || e.g; if (p) p.sk = 0; if (!spar && t.tiers[2] < 5) this.part(SH.star, p.x, p.y, 40, C.gold, { T: .2, s0: 16, s1: 40, rot: random() }); return true; }
      case 'xlohn': { this.muenzen(e.x, e.y, e.B ? spar ? 6 : 14 : 2); if (e.B) { this.mark(DE.wave, e.x, e.y, 80, C.gold, .5); this.part(SH.star, e.x, e.y, 40, C.gold, { T: .3, s0: 50, s1: 130, rot: .3 }); } return true; }
      case 'xwirbel': { m?.hit(); this.mark(DE.wave, e.x, e.y, 90, C.sand, .5); this.burst(spar ? 5 : 12, SH.puff, e.x, e.y, 8, C.sand, 160, { T: .5, s0: 22, s1: 8, vh: 60 }); return true; }
      case 'xton': { m?.hit(); for (const [r, d] of spar ? [[1, 0]] : [[1, 0], [.72, .1], [.44, .2]]) this.mark(DE.wave, t.x, t.y, e.R * r, C.ton, .6, { d, a: .7 }); if (!spar) this.part(SH.ring, t.x, t.y, 62, C.ton, { T: .35, s0: 24, s1: 96, a: .8 }); return true; }
      case 'xwal': { this.xw.push({ x0: t.x, y0: t.y, x1: e.x, y1: e.y, F: e.F, T: sec(e.dt), t: 0 }); this.xNass(t.x, t.y, 70, spar ? 5 : 12); return true; }
      case 'xwalda': { this.xNass(e.x, e.y, e.F, spar ? 10 : 26); this.mark(DE.wave, e.x, e.y, e.F * 1.3, C.wasser, .6, { d: .08 }); this.part(SH.puff, e.x, e.y, 16, C.schaum, { T: .5, s0: 90, s1: 230, a: .8 }); this.part(SH.star, e.x, e.y, 30, W3, { T: .22, s0: 90, s1: 220, rot: random() }); this.shake = max(this.shake || 0, .24); return true; }
      case 'xkugel': { m?.hit(); this.mark(DE.wave, t.x, t.y, 90, C.perl, .6); this.burst(spar ? 4 : 10, SH.star, t.x, t.y, 50, C.rosa, 120, { T: .6, s0: 16, vh: 120, vr: 5 }); return true; }
      case 'xrodeo': { m?.hit(); for (const [r, d] of [[180, 0], [420, .08], [900, .16]]) this.mark(DE.wave, t.x, t.y, r, C.gold, .7, { d }); for (const g of e.L) { this.xl.push({ t, g, T: .22, u: 0, dur: sec(e.dur), ab: 0, dick: 1, ph: random() * 6 }); this.after(.22, () => { const p = g._a || g; this.mark(DE.wave, p.x, p.y, this.GR[g.c] * .9, C.gold, .4); this.burst(spar ? 3 : 8, SH.star, p.x, p.y, 34, C.gold, 150, { T: .5, s0: 16, vh: 90, vr: 5 }); }); } this.shake = max(this.shake || 0, .16); return true; }
      case 'xtauchf': { m?.hit(); for (const [r, d] of [[200, 0], [480, .1], [980, .2]]) this.mark(DE.wave, t.x, t.y, r, C.tuerk, .8, { d }); for (const o of e.L) { this.M.get(o.id)?.bounce('up'); this.xNass(o.x, o.y, 46, spar ? 3 : 8, C.tuerk); } return true; }
    } return false;
  },
  // Sandwirbel und Riesenperle laufen den Weg zurück. true = gezeichnet
  xRoll(r, q, sdt) {
    if (!r.sand && !r.perle) return false; const D = this.dec, { x, y } = q, p = this.path.at(min(this.path.bis(r.s), r.s + 8), {}), dx = x - p.x, dy = y - p.y, R = hypot(dx, dy) > .5 ? r.oy = atan2(dx, dy) : r.oy || 0, spar = this.maxDrops < 40; r.rot = (r.rot || 0) + sdt;
    if (r.sand) { const s = min(1, .3 + r.rot * 3) * .92; D.put(DE.shadow, x + 4, y + 6, 74, 44, C.dunkel, 1); this.inst('sandw', x, y + 4, 0, -.52 + sin(r.rot * 5) * .1, -r.rot * 15, cos(r.rot * 4) * .12, s, s, 'XYZ'); if (sdt > 0) { for (let i = 0; i < (spar ? 1 : 2); i++) { const w = random() * 6.28; this.part(SH.puff, x + cos(w) * 24, y + sin(w) * 14 + 4, 6, i ? C.staub : C.sand, { T: .5, s0: 26, s1: 8, a: .8, vh: 40 + random() * 50, vx: cos(w) * 70, vy: sin(w) * 40 }); } } return true; }
    this.inst('rperl', x, y + 6, 27, r.rot * r.v / 28, R, 0, .86, 0, 'YXZ'); D.put(DE.shadow, x + 5, y + 12, 84, 50, C.dunkel, 1); this.parts.put({ sh: SH.glow, x, y: y + 5, h: 20, c: C.rosa, rot: 0 }, 118, 100, .55); if (sdt > 0) { if (random() < .7) this.part(SH.star, x + (random() - .5) * 40, y + 4, 10 + random() * 40, random() < .5 ? C.perl : C.rosa, { T: .5, s0: 15, s1: 4, vr: 5 }); if (!spar) this.part(SH.drop, x + (random() - .5) * 36, y + 10, 6, C.wasser, { T: .4, s0: 10, vh: 70, vx: (random() - .5) * 80, g: 300 }); } return true;
  },
  xBild(w, D, dt, sdt, rt) {
    const T = w.tick, P = this.parts, spar = this.maxDrops < 40, fight = w.phase === 'fight', put = (sh, x, y, h, c, W, H, a = 1, rot = 0) => P.put({ sh, x, y, h, c, rot }, W, H, a); let lasso = 0, stadt = 0, fahrt = 0;
    for (const m of this.M.values()) if (m.type === 'lasso') m.wirft = 0;
    for (const t of w.towers) {
      if (t.type === 'lasso') lasso = 1; if (t.tf > T) fahrt = 1;
      if (t.type === 'taucher') { const p = (rt * .4 + t.id * .37) % 1, R = t.tiers[0] >= 5 ? 116 : 92; if (t.tiers[1] >= 5) stadt = 1; D.put(DE.wave, t.x, t.y + 5, R, R * .62, W3, .55, p); D.put(DE.wave, t.x, t.y + 5, R, R * .62, W3, .55, (p + .5) % 1); if (!spar && random() < dt * (t.tiers[1] >= 4 ? 2.4 : .9)) this.part(SH.blase, t.x + (random() - .5) * 44, t.y + 8 + random() * 8, 6, C.blase, { rt: 1, T: 1.1, s0: 6, s1: 13, vh: 34, a: .9 }); }
    }
    // Tauchfahrt: Blasen wirbeln um die Affen am Wasser. Stadt in der Tiefe: ab und zu eine
    if (fahrt || (stadt && !spar && random() < dt * 3)) for (const t of w.towers) {
      if (t.tf > T) { const n = spar ? 3 : 6; for (let i = 0; i < n; i++) { const o = rt * 3.4 + i / n * 6.283, h = 8 + (rt * 60 + i * 37) % 64; put(SH.blase, t.x + cos(o) * 30, t.y + sin(o) * 17, h, C.tuerk, 11 + i % 3 * 3, 11 + i % 3 * 3, .95); } put(SH.glow, t.x, t.y + 6, 3, C.tuerk, 108 + sin(rt * 9) * 8, 62, .6); }
      else if (stadt && random() < .4 && w.amWasser(t)) this.part(SH.blase, t.x + (random() - .5) * 40, t.y + 6, 8, C.tuerk, { rt: 1, T: 1, s0: 6, s1: 14, vh: 40, a: .9 });
    }
    // Blasen, Fische und Holzwale auf dem Weg zum Ziel
    for (let i = this.xb.length - 1; i >= 0; i--) {
      const b = this.xb[i]; b.t += sdt; const u = b.t / b.T; if (u >= 1) { this.xb.splice(i, 1); continue; } const x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u, W = -atan2(b.y1 - b.y0, b.x1 - b.x0), wal = b.art === 'wal';
      if (b.art === 'blase') { const h = b.h0 + (20 - b.h0) * u + 14 * sin(u * pi), z = b.z * (.55 + .45 * min(1, u * 5)), q = .08 * sin(b.t * 17 + b.ph); put(SH.blase, x + sin(b.t * 8 + b.ph) * 4 * (1 - u), y, h, C.blase, z * (1 + q), z * (1 - q), 1); D.put(DE.shadow, x, y, z * .8, z * .45, C.dunkel, .5); if (sdt > 0 && !spar && random() < .3) this.part(SH.blase, x, y, h, C.schaum, { T: .4, s0: 7, s1: 3, a: .8 }); continue; }
      const h = b.h0 + (22 - b.h0) * u + (wal ? 52 : 26) * sin(u * pi), ny = atan2((wal ? 52 : 26) * pi * cos(u * pi) + 22 - b.h0, hypot(b.x1 - b.x0, b.y1 - b.y0)) * .8, s = min(1, .5 + u * 3); this.inst(wal ? 'twal' : 'tfisch', x, y, h, wal ? 0 : sin(b.t * 14) * .2, W, ny, s, s, 'YZX'); D.put(DE.shadow, x, y, wal ? 56 : 34, wal ? 30 : 18, C.dunkel, .8);
      if (!wal) this.inst('schraube', x + cos(-W) * 18 * s, y + sin(-W) * 18 * s, h + sin(ny) * 16, b.t * 34, W, ny, s, s, 'YZX'); if (sdt > 0) { this.part(SH.blase, x - cos(-W) * 18, y - sin(-W) * 18, h, C.schaum, { T: .4, s0: wal ? 17 : 12, s1: 4, a: .9, vh: 14, vx: (random() - .5) * 40 }); if (wal && !spar) this.part(SH.drop, x - cos(-W) * 20, y, h, C.wasser, { T: .4, s0: 11, vh: 40, g: 260 }); }
    }
    // Riesenwal springt im hohen Bogen
    for (let i = this.xw.length - 1; i >= 0; i--) { const b = this.xw[i]; b.t += sdt; const u = b.t / b.T; if (u >= 1) { this.xw.splice(i, 1); continue; } const x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u, L = max(60, hypot(b.x1 - b.x0, b.y1 - b.y0)), h = 10 + 560 * u * (1 - u), W = -atan2(b.y1 - b.y0, b.x1 - b.x0), ny = max(-1.25, min(1.25, atan2(560 * (1 - 2 * u), L))), s = min(1, .35 + u * 3.2); this.inst('rwal', x, y, h, 0, W, ny, s, s, 'YZX'); D.put(DE.shadow, x, y, b.F * (.5 + u * .9), b.F * (.3 + u * .5), C.dunkel, .9); if (sdt > 0) for (let q = 0; q < (spar ? 1 : 3); q++) this.part(SH.drop, x + (random() - .5) * 40, y, h - 10, C.wasser, { T: .6, s0: 13, vh: -30, g: 260, vx: (random() - .5) * 60 }); }
    // Lassos: das Seil fliegt aus der Hand, die Schlinge zieht sich zu
    for (let i = this.xl.length - 1; i >= 0; i--) {
      const L = this.xl[i], g = L.g, m = this.M.get(L.t.id); L.u += sdt; if (!m || !fight) { this.xl.splice(i, 1); continue; } const u = min(1, L.u / L.T), weg = g.dead || g.leak || (u >= 1 && L.u > L.T + .1 && !(g.seil > T)) || L.u > L.T + 2.2 + L.dur; if (weg) L.ab += sdt; if (L.ab > .18) { this.xl.splice(i, 1); continue; } m.wirft = 1;
      const q = g._a || g, z = this.GR[g.c]; if (!weg || !L.p) L.p = [q.x, q.y + 2, (q.lift || 0) + z * .34]; const A = this.xHand(L.t, m), f = L.ab ? 1 - L.ab / .18 : u * (2 - u), B = [A[0] + (L.p[0] - A[0]) * f, A[1] + (L.p[1] - A[1]) * f, A[2] + (L.p[2] - A[2]) * f], c = this.xSeil(L.t), bg = u < 1 ? 42 * sin(f * pi) : 5 + 3 * sin(rt * 9 + L.ph), wl = u < 1 ? 9 * (1 - u) : 0, d = L.dick ? 7 : 5; let V = A;
      for (let k = 1; k <= 5; k++) { const v = k / 5, N = [A[0] + (B[0] - A[0]) * v + sin(v * 9 + L.ph) * wl * (k < 5), A[1] + (B[1] - A[1]) * v, A[2] + (B[2] - A[2]) * v + (u < 1 ? bg : -bg) * sin(v * pi)]; this.seil(V, N, c, d); V = N; }
      if (u < 1 || L.ab) this.inst(this.xRing(L.t, g), B[0], B[1], B[2] + bg * .1, -.3 - .4 * u, rt * 12, 0, z / 40 * (1.5 - .55 * u), 0, 'XYZ');
    }
    // Schlingen um gefangene Gelees, Steckbriefe über gesuchten
    if (fight && lasso) { let ns = 0, np = 0; for (const g of w.gels) {
      const p = g._a; if (!p) continue; const z = this.GR[g.c], B = GELS[g.c].big, h0 = p.lift || 0;
      if (g.seil > T && ns < 60) { const eng = 1 + .06 * sin(rt * 22 + g.id), lang = B && g.stopT > T + 20 ? 3 : B ? 2 : 1; for (let i = 0; i < lang; i++) { ns++; this.inst(B ? 'schlg' : p.ri || 'schl', p.x, p.y + 1, h0 + z * (lang === 1 ? .34 : .2 + i * .19), -.74 + .07 * sin(rt * 7 + i * 2), sin(g.id * 2.1 + i * 2) * .6, .09 * cos(rt * 6 + i * 2 + g.id), z / 40 * eng * (B ? .84 - i * .07 : .94)); } }
      if (g.stk && !g.tief) { p.sk = min(1, (p.sk || 0) + (sdt || dt) * 4); const k = p.sk < 1 ? sin(p.sk * pi * .5) * (1 + .5 * sin(p.sk * pi)) : 1, a = g.stk.tiers[2]; if (np++ < (spar ? 16 : 50) && (a < 5 || B)) this.inst('plak', p.x, p.y + 1, h0 + z * 1.02 + 9 + sin(rt * 3 + g.id) * 1.6, -.62, sin(rt * 1.7 + g.id) * .2, .06 * sin(rt * 2.3 + g.id), k * (B ? 1.25 : .82)); else if (a >= 5 && !B) put(SH.star, p.x, p.y + 1, h0 + z * .98, C.gold, 17 * k, 17 * k, 1, sin(rt * 3 + g.id) * .3); }
    } }
  },
};

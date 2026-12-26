// Bild zum Wissen aus dem Aufbaukurs: Bünde, Saftspur, weiterfliegende Geschosse, Ansporn und kleine Belohnungen. Wird in View gemischt.
import { SH, DE, rgb } from './fx.js';
const { sin, cos, random, PI: pi } = Math, W3 = rgb('#ffffff');
const C = { gold: rgb('#ffd23a'), blatt: rgb('#8be04a'), lila: rgb('#c58aff'), mond: rgb('#a9d8ff'), saft: rgb('#ff5a7a'), mint: rgb('#3fe0b0'), dust: rgb('#e8cc98'), rot: rgb('#ff6a7a'), smoke: rgb('#f3e6d6') }, BUND = [null, rgb('#ffb52e'), C.lila];

export const akademieBild = {
  // Sterne steigen in einem Kreis auf
  kranz(x, y, c, n, r, o = {}) { for (let i = 0; i < n; i++) { const a = i / n * 2 * pi; this.part(SH.star, x + cos(a) * r, y + sin(a) * r * .6, 8, i % 2 ? c : C.gold, { rt: 1, vh: 80 + random() * 60, T: .6 + random() * .3, s0: 15, d: random() * .12, vr: 4, ...o }); } },
  aOn(e, w, t, m, sec) {
    const k = e.k, spar = this.maxDrops < 40;
    if (k === 'throw') { if (e.crit && t.type === 'blasrohr') { this.mark(DE.wave, t.x, t.y, 74, C.gold, .32); this.part(SH.star, t.x, t.y, 60, C.gold, { T: .22, s0: 24, s1: 78 }); } return false; }
    if (k === 'wave') { if (e.hall) { this.mark(DE.wave, e.x, e.y, e.R * 1.06, C.gold, .42); this.mark(DE.wave, e.x, e.y, e.R * .7, W3, .34, { d: .06 }); for (let i = 0; i < (spar ? 4 : 9); i++) { const a = i * .7 + random(), r = e.R * (.35 + random() * .6); this.part(SH.note, e.x + cos(a) * r, e.y + sin(a) * r, 14, i % 2 ? C.gold : W3, { vh: 80, T: .55, s0: 20, s1: 12, rot: (random() - .5) * .8, d: r / e.R * .12 }); } } return false; }
    if (k === 'bund') { const c = BUND[e.art]; this.mark(DE.wave, t.x, t.y, 96, c, .7); this.mark(DE.wave, t.x, t.y, 72, W3, .5, { d: .1 }); this.part(SH.glow, t.x, t.y, 30, c, { T: .5, s0: 50, s1: 110, a: .6 }); this.kranz(t.x, t.y, c, spar ? 6 : 10, 26); m?.bounce('up'); return true; }
    if (k === 'mond') { this.mark(DE.wave, t.x, t.y, 84, C.mond, .6); this.part(SH.glow, t.x, t.y, 70, C.mond, { T: .7, s0: 60, s1: 130, a: .8 }); this.kranz(t.x, t.y, C.mond, spar ? 5 : 9, 24); return true; }
    if (k === 'weiter') { const s = e.art === 'stern'; this.shots.push({ kind: s ? 'stern' : 'pfeil', x: e.x, y: e.y, h: 24, x0: e.x, y0: e.y, h0: 24, g: e.g, T: sec(e.dt), t: 0, spin: s ? 9 : 0, rk: s ? 0 : 1, arc: s ? 20 : 2, scl: s ? .72 : 1, tr: s ? C.mond : C.gold }); this.part(SH.star, e.x, e.y, 24, W3, { T: .14, s0: 12, s1: 30 }); return true; }
    if (k === 'saft') { const z = e.z; this.marks.push({ ty: DE.splat, x: z.x, y: z.y, w: z.F * 2.3, h: z.F * 1.7, c: C.saft, T: sec(z.dur), t: 0, a: .88, rot: random() * 6, hold: 1, own: t?.id ?? z.t.id }); return true; }
    if (k === 'maske') { const g = e.g._a || e; this.part(SH.puff, g.x, g.y, 26, C.mint, { T: .3, s0: 30, s1: 62, a: .8 }); for (let i = 0; i < 5; i++) this.part(SH.leaf, g.x, g.y, 30, i % 2 ? C.mint : W3, { vx: (random() - .5) * 150, vy: (random() - .5) * 60, vh: 110 + random() * 60, g: 330, T: .55, s0: 14, s1: 8, vr: 8 }); return true; }
    if (k === 'reihe') { this.burst(spar ? 4 : 8, SH.puff, e.x, e.y, 6, C.dust, 70, { T: .4, s0: 18, s1: 5, g: 40 }); this.mark(DE.wave, e.x, e.y, 70, C.gold, .4); return true; }
    if (k === 'klein') { this.muenzen(e.x, e.y, 3); return true; }
    if (k === 'vitamin') { this.mark(DE.wave, e.x, e.y, 54, C.blatt, .45); this.kranz(e.x, e.y, C.rot, 6, 14); return true; }
    if (k === 'luft') { this.flash = .4; this.flashC = C.blatt; for (const a of w.P.ab) { const q = w.P.at(w.P.bis(a) - 30, {}); for (const [r, c, d] of [[230, W3, 0], [190, C.blatt, .1], [130, W3, .22], [90, C.rot, .3]]) this.mark(DE.wave, q.x, q.y, r, c, .9, { d }); this.kranz(q.x, q.y, C.blatt, spar ? 10 : 20, 46, { vh: 170 }); } return true; }
    if (k === 'geuebt') { this.mark(DE.wave, t.x, t.y, 60 + e.n * 3, C.gold, .55); this.burst(e.n > 5 ? 12 : 7, SH.spark, t.x, t.y, 46, C.gold, 70, { T: .6, s0: 13, s1: 3, vh: 70 }); m?.bounce('up'); return true; }
    if (k === 'vorbild') { this.mark(DE.wave, t.x, t.y, t.st.R * 2, C.gold, .6); for (const o of e.L) { this.mark(DE.wave, o.x, o.y, 66, C.gold, .5, { d: .15 }); this.model.get(o.id)?.bounce('up'); } return true; }
    return false;
  },
  // Ist ein Affe aus einem Bund angetippt, zeigen sich seine Freunde
  aBild(w, D, rt) { const s = this.sel && w.tower(this.sel), b = s?.bund; if (!b) return; for (const o of w.towers) if (o.bund === b && Math.hypot(o.x - s.x, o.y - s.y) <= 130) D.put(DE.range, o.x, o.y, 82 + sin(rt * 5) * 4, 82 + sin(rt * 5) * 4, BUND[b], 1); },
};

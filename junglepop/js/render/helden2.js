// Ansicht von Bruno, Suri, Luna sowie Pip und Pop: Bodenwellen, Steinarme, Säbelhiebe, Sonne und Mond, Lichtseil und der zweite Zwilling.
// Wird in view.js in die Klasse View gemischt. Alles hier ist nur Bild, gerechnet wird in js/sim/helden.js.
import { SH, DE, rgb } from './fx.js';
import { Monkey } from './monkeys.js';
import { fels } from './monkeys8.js';
import { flaeche, blatt } from './monkeys10.js';

const pi = Math.PI, { sin, cos, min, max, random, abs, hypot, atan2 } = Math, W3 = [1, 1, 1], mix = (a, b, u) => a + (b - a) * u;
const C = { sand: rgb('#e6c890'), stein: rgb('#b8aa92'), erde: rgb('#8a5f38'), moos: rgb('#7ec23a'), bruell: rgb('#ffb43a'), tuerk: rgb('#2fe0c0'), minze: rgb('#a8fff0'), rosa: rgb('#ff6aa8'), gold: rgb('#ffcb2e'), sonne: rgb('#ffb41e'), glut: rgb('#ff8a1e'), mond: rgb('#7fb0ff'), eis: rgb('#cfe4ff'), nacht: rgb('#141a4e'), lila: rgb('#8a6af0'), seil: rgb('#ffb400'), hell: rgb('#fff09a'), pip: rgb('#14b8a6'), pop: rgb('#f58a1e'), rot: rgb('#ff4436'), dunkel: rgb('#0c3f36') };
export const FLASH9 = { bruell: C.bruell, umarm: C.sand, wirbel2: C.tuerk, sprung: C.rosa, tagnacht: C.sonne, finster: C.nacht, tausch: C.hell, springs: C.seil };

// ───── Formen ───── Maße in Spielpunkten
const sichelhieb = (k, c, c2, w = 2.5, d = .34) => flaeche(k, 0, c, (u, v) => { const a = u * w, r = 100 * (1 - d * sin(pi * min(1, u * 1.15)) * v * (.35 + .65 * u)); return [cos(a) * r, 3 * v, sin(a) * r]; }, 18, 1, { col2: c2, glow: .75, misch: (u, v) => v });
const arm = k => { // Steinarm aus dem Boden, greift nach +x. Etwa 100 hoch
  for (const [x, y, r, c] of [[-6, 6, 17, '#7d7264'], [-9, 26, 14.5, '#8f8474'], [-6, 46, 14, '#7d7264'], [2, 63, 15.5, '#94897a']]) fels(k, 0, c, [x, y, 0], [r, r * .86, r * .92], { q: .14, d: 0, col2: '#c8bca6', rot: [x * .1, y * .3, .2] });
  fels(k, 0, '#8a7f70', [17, 69, 0], [16, 13, 15], { q: .1, d: 0, col2: '#d6cab4' }); for (let i = 0; i < 4; i++) { const z = -11 + i * 7.4; fels(k, 0, i % 2 ? '#94897a' : '#7d7264', [31, 70 - abs(i - 1.5) * 2, z], [7.4, 4.8, 4], { q: .1, d: 0, col2: '#d6cab4' }); fels(k, 0, '#8a7f70', [38, 62 - abs(i - 1.5) * 2, z], [4.6, 6.4, 3.8], { q: .1, d: 0, col2: '#d6cab4' }); }
  for (const [x, y, z, r] of [[-12, 12, 12, 9], [-14, 34, 9, 7], [4, 76, 4, 10], [-2, 55, 11, 6]]) k.ball(0, '#4f9422', [x, y, z], [r, r * .5, r * .8], { lo: 1, col2: '#8fd03a' }); for (let i = 0; i < 7; i++) { const w = i * .9; k.spike(0, i % 2 ? '#6b4a2a' : '#8a6238', [cos(w) * 15 - 4, 0, sin(w) * 11], [cos(w), .9, sin(w)], 5, 12, { lo: 1 }); }
};
const riss = k => { for (let i = 0; i < 7; i++) { const w = i / 7 * pi * 2 + .3, P = [0, .3, .56, .8, 1].map((u, j) => { const q = w + (j % 2 ? .16 : -.12) * (i % 2 ? 1 : -1) * (j ? 1 : 0), r = 14 + u * (72 + (i * 5 % 3) * 14); return [cos(q) * r, .6, sin(q) * r]; }); k.tube(0, '#4a3018', P, u => 4.4 * (1 - u) + .4, { seg: 8, ring: 4 }); } };
const funke = (k, c, c2) => { k.ball(0, c, [0, 0, 0], 6.4, { glow: .8, col2: c2, lo: 1 }); for (let i = 0; i < 6; i++) { const w = i / 6 * pi * 2; k.spike(0, i % 2 ? c2 : c, [cos(w) * 4, sin(w) * 4, 0], [cos(w), sin(w), 0], 3.4, i % 2 ? 9 : 13, { glow: .9, lo: 1 }); } };
export const PG9 = {
  hieb: k => sichelhieb(k, '#12b8a0', '#d8fff6'), hieb3: k => sichelhieb(k, '#f0a400', '#fff2b0', 2.7, .38), hieb5: k => sichelhieb(k, '#e8206e', '#ff9cc8', 2.7, .26),
  arm: k => arm(k), riss: k => riss(k), funk1: k => funke(k, '#12c8b0', '#b8fff0'), funk2: k => funke(k, '#ff8a14', '#ffe08a'),
  bluete: k => { for (let i = 0; i < 5; i++) { const w = i / 5 * pi * 2; blatt(k, 0, '#ff5a9a', [0, 0, 0], [cos(w), .25, sin(w)], 9, 6, { col2: '#ffb0d0', glow: .2 }); } k.ball(0, '#ffd23a', [0, 1.4, 0], 2.4, { lo: 1, glow: .4 }); },
  finster: k => { k.ball(0, '#0a0c2a', [0, 0, 0], [30, 30, 9], { gloss: .6, col2: '#1c2060' }); k.ring(0, '#ffb41e', [0, 0, 1], 31, 3.4, { glow: 1 }); k.ring(0, '#fff2b0', [0, 0, 2], 32.5, 1.5, { glow: 1 }); for (let i = 0; i < 14; i++) { const w = i / 14 * pi * 2; k.spike(0, i % 2 ? '#ffb41e' : '#7fb0ff', [cos(w) * 34, sin(w) * 34, 0], [cos(w), sin(w), 0], 4.4, i % 2 ? 22 : 13, { glow: 1, lo: 1 }); } },
};
const HAND = [[4, [.286, .52, .336]], [3, [-.286, .52, .336]]], FAUST = [[3, [-.4, .95, .3]], [4, [.4, .95, .3]]], SONNE = [[10, [-.8, 1.3, .3]], [10, [-.8, 1.3, .3]], [10, [-.8, 1.3, .3]], [12, [-.31, .9, .78]], [14, [-.46, 1.5, -.4]]];

export const heldenbild = {
  gReset() { if (this.zw) this.drop(this.zw.m); this.zw = this.sprung = null; this.hiebe = []; this.strahlen = []; this.arme = []; this.risse = []; this.fk = 0; },
  // Aussehen auf der Karte: Pip steht dort allein, Pop bekommt eine eigene Figur
  bau(t) { return t.type === 'pippop' ? [t.tiers[0], 1, 0] : t.tiers; },
  // Ereignisse. true = erledigt
  gOn(e, w, t, m, sec) {
    const spar = this.maxDrops < 40, a = t?.tiers?.[0] || 0;
    switch (e.k) {
      case 'stampf': {
        m?.hit(); this.after(.05, () => { const c = a >= 3 ? C.moos : C.sand; this.mark(DE.wave, t.x, t.y, e.R, C.sand, .34); this.mark(DE.wave, t.x, t.y + 8, e.R * .62, a >= 2 ? C.moos : C.stein, .3, { d: .04 }); this.risse.push({ x: t.x, y: t.y + 16, u: 0, r: random() * 6, s: e.R / 190 }); const n = spar ? 5 : 9; for (let i = 0; i < n; i++) { const w0 = i / n * 6.283 + random() * .4, r = 34 + random() * 14; this.part(SH.puff, t.x + cos(w0) * r, t.y + 10 + sin(w0) * r * .8, 5, i % 3 ? C.sand : c, { vx: cos(w0) * e.R * 1.5, vy: sin(w0) * e.R * 1.3, dr: 3, vh: 16, T: .4, s0: 17, s1: 34, a: .85 }); } this.burst(spar ? 3 : 7, SH.drop, t.x, t.y + 14, 8, C.erde, 130, { T: .45, s0: 11, vh: 130 });
          if (e.beb) { this.shake = max(this.shake || 0, .2); for (const [r, d] of [[330, .02], [620, .1]]) this.mark(DE.wave, t.x, t.y, r, C.sand, .5, { d, a: .8 }); } else if (a >= 1) this.shake = max(this.shake || 0, .035); }); return true;
      }
      case 'bruell': { // Drei Rufwellen aus dem Maul, Blätter und Staub fliegen weg
        m?.hit(); this.shake = max(this.shake || 0, .4); for (let i = 0; i < 4; i++) this.mark(DE.wave, t.x, t.y - 6, e.R * (1 - i * .1), i % 2 ? C.moos : C.bruell, .5, { d: i * .11 }); for (let i = 0; i < 3; i++) this.after(i * .13, () => this.part(SH.ring, t.x, t.y + 6, 66, C.bruell, { rt: 1, T: .4, s0: 96, s1: 230, a: .5 }));
        for (let i = 0; i < (spar ? 8 : 18); i++) { const w0 = random() * 6.283, v = e.R * (1 + random() * .8); this.part(i % 3 ? SH.leaf : SH.puff, t.x + cos(w0) * 30, t.y + sin(w0) * 24, 14 + random() * 26, i % 3 ? C.moos : C.sand, { vx: cos(w0) * v, vy: sin(w0) * v * .8, dr: 2.4, vh: 30, T: .8, s0: 17, s1: 10, vr: 7 }); } return true;
      }
      case 'umarm': { m?.hit(); this.arme.push({ g: e.g, u: 0, pu: 0, z: this.GR[e.g.c], x: e.g.x, y: e.g.y, weg: 0 }); this.shake = max(this.shake || 0, .16); this.erde(e.g.x, e.g.y, spar ? 6 : 12); return true; }
      case 'druck': { const q = this.arme.find(q => q.g === e.g); if (q) q.pu = 1; this.part(SH.star, e.x, e.y, 40, W3, { T: .14, s0: 22, s1: 52, rot: random() * 3 }); this.burst(spar ? 2 : 4, SH.drop, e.x, e.y, 40, C.stein, 130, { T: .4, s0: 10, vh: 90 }); return true; }
      case 'hieb': { // Beide Säbel ziehen einen Bogen, volle Kreise sind größer und bringen Blüten
        m?.hit(); const w0 = atan2(e.y - t.y, e.x - t.x), d = m?.side ? 1 : -1, wirb = t.wirb > w.tick, kind = wirb ? 'hieb5' : a >= 2 || e.alle ? 'hieb3' : 'hieb'; for (let i = 0; i < (wirb ? 4 : 2); i++) this.hiebe.push({ x: t.x, y: t.y, w: w0 + i * (wirb ? pi / 2 : pi), d, R: e.R * (wirb ? [.96, .5, .76, .34][i] : i ? .84 : .98), u: 0, T: e.alle ? .26 : .19, kind, h: 24 + i * 9, dreh: e.alle ? 3.6 : 2.2 });
        if (e.alle) { this.mark(DE.wave, t.x, t.y, e.R, wirb ? C.rosa : C.gold, .3); this.blueten(t.x, t.y, e.R, spar ? 3 : 7); } this.after(.04, () => this.schnitt(e.x, e.y, w0, wirb ? C.rosa : a >= 2 ? C.gold : C.minze)); return true;
      }
      case 'satz': { // Suri springt über die Karte: Bogen von Gelee zu Gelee
        const s = this.sprung ||= { x: t.x, y: t.y, h: 0 }; Object.assign(s, { t, x0: s.x, y0: s.y, h0: s.h, x1: e.x + (e.i % 2 ? 26 : -26), y1: e.y + 6, u: 0, zu: 0, ende: e.i >= e.n - 1 }); m?.hit(); if (m) m.want = e.i % 2 ? -.4 : .4; this.hiebe.push({ x: e.x, y: e.y, w: random() * 6, d: e.i % 2 ? 1 : -1, R: 62, u: 0, T: .2, kind: 'hieb5', h: 26, dreh: 3 }); this.schnitt(e.x, e.y, random() * 3, C.rosa); this.mark(DE.wave, e.x, e.y, 60, C.rosa, .3); this.blueten(e.x, e.y, 60, spar ? 2 : 5); this.shake = max(this.shake || 0, .05); return true;
      }
      case 'sonne': { m?.hit(); for (const [x, y] of e.L) this.strahlen.push({ t, x, y, u: 0, T: .2 }); this.after(.05, () => { for (const [x, y] of e.L) { this.part(SH.glow, x, y, 14, C.sonne, { T: .2, s0: 62, s1: 30 }); this.part(SH.star, x, y, 16, C.hell, { T: .18, s0: 20, s1: 44, rot: random() * 3 }); if (!spar) this.part(SH.flame, x, y, 10, C.glut, { T: .3, s0: 26, s1: 8, vh: 60 }); } }); if (e.L[0] && m) { this.aim(t, { x: e.L[0][0], y: e.L[0][1] }); m.want *= .45; } return true; }
      case 'mondpuls': { if (m) m.act = min(m.act, .1); this.mark(DE.wave, t.x, t.y, e.R > 900 ? 700 : e.R, C.mond, .8, { a: .7 }); for (let i = 0; i < (spar ? 3 : 7); i++) { const w0 = random() * 6.283, r = min(420, e.R) * Math.sqrt(random()); this.part(i % 2 ? SH.star : SH.flake, t.x + cos(w0) * r, t.y + sin(w0) * r, 70 + random() * 30, i % 2 ? C.eis : C.mond, { vh: -60, T: 1, s0: 15, s1: 8, vr: 2, a: .9 }); } return true; }
      case 'wende': { const c = e.mond ? C.mond : C.sonne; m?.bounce('up'); this.mark(DE.wave, t.x, t.y, 90, c, .5); for (let i = 0; i < (spar ? 5 : 10); i++) { const w0 = i * .628; this.part(e.mond ? SH.flake : SH.star, t.x + cos(w0) * 30, t.y + sin(w0) * 20, 40, c, { rt: 1, vx: cos(w0) * 40, vy: sin(w0) * 30, vh: 80, T: .6, s0: 17, s1: 5, vr: 4 }); } return true; }
      case 'himmel2': { // Sonnenwelle und/oder Mondwelle
        if (e.nacht) { this.mark(DE.frost, t.x, t.y, e.R, C.mond, .7, { a: .8 }); for (const [r, d] of [[1, 0], [.7, .1]]) this.mark(DE.wave, t.x, t.y, e.R * r, C.mond, .5, { d }); } if (e.tag) for (const [r, d] of [[1, .04], [.8, .12], [.55, .2]]) this.mark(DE.wave, t.x, t.y, e.R * r, d > .1 ? C.glut : C.sonne, .5, { d });
        const n = spar ? 10 : 22; for (let i = 0; i < n; i++) { const w0 = i / n * 6.283, tag = e.tag && (!e.nacht || i % 2), v = e.R * 1.9; this.part(tag ? SH.flame : SH.flake, t.x + cos(w0) * 24, t.y + sin(w0) * 18, 16, tag ? C.glut : C.eis, { vx: cos(w0) * v, vy: sin(w0) * v, dr: 1.4, vh: 20, T: .55, s0: tag ? 34 : 24, s1: 10, vr: tag ? 0 : 4 }); } this.shake = max(this.shake || 0, .14); return true;
      }
      case 'seil': { const z = this.zw; if (z) { z.pu = 1; if (m && m.act > .3) { m.hit(); z.m.hit(); } } return true; }
      case 'funke': { const [x, y, h] = this.faust(w, t, m, e.i), T = sec(e.dt); this.shots.push({ kind: e.i ? 'funk2' : 'funk1', x, y, h, x0: x, y0: y, h0: h, g: e.g, T, t: 0, spin: 12, arc: 10, tr: e.i ? C.pop : C.pip }); this.after(T, () => { const q = e.g._a || e.g; this.part(SH.star, q.x, q.y, 18, e.i ? C.pop : C.tuerk, { T: .2, s0: 20, s1: 50, rot: random() * 3 }); if (!spar) this.mark(DE.wave, q.x, q.y, 44, e.i ? C.pop : C.tuerk, .24); }); return true; }
      case 'pop': { const z = this.zw; if (z && this.zielen !== t.id) this.flieg(z, z.um ? 0 : 1, .42, 80); return true; }
      case 'tausch': { const z = this.zw; if (z) { z.um ^= 1; this.flieg(z, 0, .5, 120, 1); this.flieg(z, 1, .5, 70, 1); } for (let i = 0; i < (spar ? 6 : 14); i++) { const u = i / 13; this.after(u * .4, () => { const x = mix(t.x, t.ax, u), y = mix(t.y, t.ay, u); this.mark(DE.wave, x, y, 58, i % 2 ? C.pop : C.tuerk, .34); this.part(SH.star, x, y, 26, i % 2 ? C.hell : W3, { rt: 1, T: .4, s0: 26, s1: 8, vh: 80, vr: 5 }); }); } this.shake = max(this.shake || 0, .14); return true; }
      case 'springs': { this.mark(DE.wave, e.x, e.y, e.R, C.seil, .5); this.mark(DE.wave, e.x, e.y, e.R * .7, C.hell, .5, { d: .1 }); if (this.zw) this.zw.kr = { x: e.x, y: e.y, R: e.R }; return true; }
    }
    return false;
  },
  erde(x, y, n) { for (let i = 0; i < n; i++) { const w = i / n * 6.283; this.part(i % 2 ? SH.puff : SH.drop, x + cos(w) * 26, y + sin(w) * 16, 6, i % 2 ? C.sand : C.erde, { vx: cos(w) * 90, vy: sin(w) * 60, vh: 90 + random() * 60, g: 260, T: .5, s0: i % 2 ? 22 : 12, s1: i % 2 ? 34 : 6 }); } },
  schnitt(x, y, w, c) { this.part(SH.star, x, y, 18, W3, { T: .13, s0: 26, s1: 54, rot: w }); for (const d of [-.5, .5]) this.part(SH.streak, x, y, 20, c, { T: .16, s0: 74, s1: 90, w: .16, rot: -w + d }); },
  blueten(x, y, R, n) { for (let i = 0; i < n; i++) { const w = random() * 6.283; this.part(SH.leaf, x + cos(w) * R * .5, y + sin(w) * R * .4, 20 + random() * 20, i % 2 ? C.rosa : C.gold, { vx: cos(w + 1.4) * R, vy: sin(w + 1.4) * R * .8, dr: 2, vh: 40, g: 60, T: .7, s0: 15, s1: 8, vr: 6 }); } },
  flieg(z, i, T, arc, salto) { const q = z.P[i]; Object.assign(q, { x0: q.x, y0: q.y, u: 0, T, arc, salto: salto ? (i ? 1 : -1) : 0 }); },
  // Erhobene Faust des Zwillings an Platz i (0 = Pips Platz, 1 = Pops Platz)
  faust(w, t, m, i) { const z = this.zw, j = z?.um ? 1 - i : i, q = j ? z?.m : m; return q ? this.amGelenk(q, ...FAUST[j]) : i ? [t.ax, t.ay, 60] : [t.x, t.y, 60]; },

  // Jedes Bild
  gBild(w, D, dt, sdt, rt) {
    const T = w.tick, t = w.hero(), m = t && this.M.get(t.id), spar = this.maxDrops < 40; if (this.zw && (!m || this.zw.t !== t)) { this.drop(this.zw.m); this.zw = null; }
    for (let i = this.risse.length - 1; i >= 0; i--) { const q = this.risse[i]; q.u += sdt; const u = q.u / .5; if (u >= 1) { this.risse.splice(i, 1); continue; } this.inst('riss', q.x, q.y, u > .6 ? -(u - .6) * 4 : .4, 0, q.r, 0, q.s * min(1, .4 + u * 6)); }
    for (let i = this.hiebe.length - 1; i >= 0; i--) { const q = this.hiebe[i]; q.u += sdt; const u = q.u / q.T; if (u >= 1) { this.hiebe.splice(i, 1); continue; } const e = 1 - (1 - u) ** 2; this.inst(q.kind, q.x, q.y, q.h, 0, -(q.w + q.d * (e * q.dreh - 1.6)), q.d > 0 ? 0 : pi, q.R / 100 * (.72 + .28 * min(1, u * 3)), 1); }
    this.umarmungen(w, D, dt, sdt, rt); if (w.phase === 'fight' && sdt > 0) for (const g of w.gels) if (g.angst > T && !(g.schlaf > T) && random() < sdt * 2.4) { const q = g._a || g, z = this.GR[g.c]; this.part(SH.drop, q.x + (random() < .5 ? -1 : 1) * z * .36, q.y, z * .8, C.mond, { vx: 0, vh: 46, g: 160, T: .4, s0: 10, s1: 6 }); }
    if (!m) { this.fk = 0; return; }
    if (t.type === 'suri') this.tanz(w, t, m, D, sdt, rt); else if (t.type === 'luna') this.himmelslauf(w, t, m, D, dt, sdt, rt, spar); else if (t.type === 'pippop') this.zwillinge(w, t, m, D, dt, sdt, rt, spar);
  },
  umarmungen(w, D, dt, sdt, rt) {
    for (let i = this.arme.length - 1; i >= 0; i--) {
      const s = this.arme[i], g = s.g, q = g._a || g; s.u += sdt; s.pu = max(0, s.pu - sdt * 4); if (!g.dead && !g.leak) { s.x = q.x; s.y = q.y; s.z = this.GR[g.c]; } if (!s.weg && (g.dead || g.leak || !(g.arm > w.tick) || w.phase !== 'fight')) { s.weg = .001; this.erde(s.x, s.y, 6); } if (s.weg) { s.weg += dt; if (s.weg > .35) { this.arme.splice(i, 1); continue; } }
      const auf = min(1, s.u / .22), e = s.weg ? 1 - s.weg / .35 : auf * (2 - auf), k = s.z / 96, eng = .5 - s.pu * .09 + sin(rt * 3) * .01; for (const d of [-1, 1]) this.inst('arm', s.x + d * s.z * eng, s.y + s.z * .13, (e - 1) * 90 * k, -.35, d < 0 ? .25 : pi - .25, 0, k); D.put(DE.shadow, s.x, s.y + 8, s.z * 1.7, s.z * .8, C.dunkel, .8);
    }
  },
  // Suri: Kreis des Klingenwirbels und der Flug beim Sprungtanz
  tanz(w, t, m, D, sdt, rt) {
    if (t.wirb > w.tick) { const R = t.st.R * 2, k = .5 + .5 * sin(rt * 9); D.put(DE.range, t.x, t.y, R * 2, R * 2, C.rosa, .55 + k * .3); for (let i = 0; i < 9; i++) { const a = rt * 3.4 + i * .698, r = R * (.5 + .42 * sin(i * 2.1 + rt * .8)); this.inst('bluete', t.x + cos(a) * r, t.y + sin(a) * r, 22 + 10 * sin(rt * 4 + i), .5, a * 2, 0, 1.7); } }
    const s = this.sprung; if (!s) return; if (s.t !== t || w.phase !== 'fight' && !s.heim) { s.heim = 0; s.ende = 1; s.u = 1; s.t = t; } s.u += sdt || .016; if (s.heim) { const u = min(1, s.heim += (sdt || .016) / .34); s.x = mix(s.x0, t.x, u); s.y = mix(s.y0, t.y, u); s.h = 20 * (1 - u) + sin(pi * u) * 70; if (u >= 1) { this.sprung = null; m.g.position.set(t.x, 0, t.y); this.mark(DE.wave, t.x, t.y, 56, C.rosa, .3); return; } } else { const u = min(1, s.u / .09), l = hypot(s.x1 - s.x0, s.y1 - s.y0); s.x = mix(s.x0, s.x1, u); s.y = mix(s.y0, s.y1, u); s.h = mix(s.h0, 16, u) + sin(pi * u) * min(60, l * .2); if (u < 1 && l > 60) this.seil([s.x0, s.y0, 34], [s.x, s.y, 34], C.rosa, 16, .7, SH.streak); if (s.u > (s.ende ? .24 : .5)) { s.heim = .001; s.x0 = s.x; s.y0 = s.y; } }
    m.g.position.set(s.x, s.h, s.y); D.put(DE.shadow, s.x, s.y + 4, 60, 40, C.dunkel, .7);
  },
  // Luna: Sonnenstrahlen, Mondkreis, Sonnenfinsternis
  himmelslauf(w, t, m, D, dt, sdt, rt, spar) {
    const T = w.tick, fin = t.fin > T, a = t.tiers[0], nacht = w.nachtet(t), k = w.phase === 'fight'; m.nacht = t.mond ? 1 : 0; this.fk += ((fin ? 1 : 0) - this.fk) * min(1, dt * 5);
    if (this.fk > .02) { D.put(DE.veil, 500, 280, 1900, 1300, C.nacht, this.fk * .62); const oben = t.y > 190, h = oben ? 176 + sin(rt * 1.4) * 5 : 60, y = oben ? t.y - 34 : t.y + 118; this.inst('finster', t.x, y, h, -.55, 0, rt * .35, this.fk); this.parts.put({ sh: SH.ring, x: t.x, y, h, c: C.sonne, rot: 0 }, 118 + 14 * sin(rt * 3), 118 + 14 * sin(rt * 3), .3 * this.fk); if (sdt > 0 && random() < sdt * (spar ? 12 : 30)) this.part(random() < .5 ? SH.star : SH.flake, random() * 1000, random() * 560, 60 + random() * 60, random() < .5 ? C.hell : C.mond, { vh: -50, T: 1, s0: 17, s1: 6, vr: 2 }); }
    if (k && nacht && !fin) { const R = t.st.Rn * 2; D.put(DE.range, t.x, t.y, R, R, C.mond, .5 + .12 * sin(rt * 2)); } if (k && nacht) for (const g of w.gels) if ((g.sl || 0) > 0 && random() < sdt * .7) { const q = g._a || g; this.part(SH.flake, q.x + (random() - .5) * 30, q.y, 24 + random() * 20, C.eis, { vh: -16, T: .7, s0: 12, s1: 6, vr: 2 }); }
    for (let i = this.strahlen.length - 1; i >= 0; i--) { const s = this.strahlen[i]; s.u += sdt; const u = s.u / s.T; if (u >= 1) { this.strahlen.splice(i, 1); continue; } const S = this.amGelenk(m, ...SONNE[a]), z = 1 - u * u; this.seil(S, [s.x, s.y, 16], C.sonne, 20 * z + 3, .85 * z, SH.streak); this.seil(S, [s.x, s.y, 16], C.hell, 9 * z + 1, z, SH.streak); }
  },
  // Pip und Pop: zweite Figur, Flüge und das Seil zwischen den inneren Händen
  zwillinge(w, t, m, D, dt, sdt, rt, spar) {
    const a = m.tiers[0], T = w.tick; let z = this.zw; if (!z) { const p = new Monkey('pippop', [a, 2, 0], this.st.mat, 1, m.ko); p.lean.rotation.x = -this.LEAN; p.lean.rotation.order = 'XYZ'; this.st.scene.add(p.g); z = this.zw = { t, m: p, um: 0, pu: 0, w: 0, P: [{ x: t.x, y: t.y, h: 0 }, { x: t.x, y: t.y, h: 0 }] }; this.flieg(z, 1, .42, 80); p.bounce('build'); }
    if (z.m.tiers[0] !== a) { z.m.set([a, 2, 0]); z.m.bounce('up'); this.mark(DE.wave, t.ax, t.ay, 70, C.gold, .5); }
    const kreis = t.kreis > T && z.kr, Z = [[t.x, t.y], [t.ax, t.ay]]; if (z.um) Z.reverse(); if (kreis) z.w += (sdt || dt * .3) * 9; z.pu = max(0, z.pu - sdt * 5);
    for (const [i, f] of [m, z.m].entries()) {
      const q = z.P[i], [x1, y1] = Z[i], o = Z[1 - i]; let h = 0, d = 0; if (q.u != null) { const u = min(1, q.u += dt / q.T), e = u * u * (3 - 2 * u); q.x = mix(q.x0, x1, e); q.y = mix(q.y0, y1, e); h = sin(pi * u) * q.arc; d = q.salto * u * pi * 2; if (u >= 1) { q.u = null; this.mark(DE.wave, x1, y1, 50, i ? C.pop : C.tuerk, .3); for (const s of [-1, 1]) this.part(SH.puff, x1 + s * 14, y1 + 4, 4, C.sand, { rt: 1, vx: s * 40, T: .3, s0: 12, s1: 24, a: .7 }); } } else { const e = min(1, dt * 16); q.x += (x1 - q.x) * e; q.y += (y1 - q.y) * e; }
      if (kreis) h += abs(sin(z.w * .5)) * 24; const dx = o[0] - x1, dy = o[1] - y1, sp = (i ? dx > 0 : dx < 0) ? -1 : 1, k = m.k, c = 34; f.g.scale.set(sp * k, k, k); const wa = (i ? 1 : -1) * max(-.62, min(.62, atan2(dy, abs(dx)) * .5)); if (i) { f.yaw += (wa - f.yaw) * min(1, dt * 12); f.lean.rotation.y = f.yaw; f.pose(rt, f.act < .5 ? max(sdt, dt * .4) : dt, 0, m.cheer > 0 && !(m.cheerD > 0) ? min(1, m.cheer * 4) : 0); } else f.want = wa;
      f.g.rotation.z = d; f.g.position.set(q.x + sin(d) * c, h + (1 - cos(d)) * c, q.y); D.put(DE.shadow, q.x + 5, q.y + 4, k * 1.6, k * 1.15, C.dunkel, 1 - min(.6, h / 160));
    }
    const A = this.amGelenk(m, ...HAND[0]), B = this.amGelenk(z.m, ...HAND[1]); this.lichtseil(w, t, z, A, B, a, D, rt, spar, kreis);
    if (this.sel === t.id || this.zielen === t.id) this.seilHilfe(w, t, D, rt);
  },
  lichtseil(w, t, z, A, B, a, D, rt, spar, kreis) {
    const l = hypot(B[0] - A[0], B[1] - A[1]), n = max(6, min(kreis ? 26 : 20, l / 14 | 0)), P = [], dx = (B[0] - A[0]) / (l || 1), dy = (B[1] - A[1]) / (l || 1), ph = z.w, R = kreis ? kreis.R : 0; for (let i = 0; i <= n; i++) { const u = i / n, b = sin(pi * u), wo = sin(u * 9 - rt * 7) * (1.6 + z.pu * 5) * b; let x = mix(A[0], B[0], u), y = mix(A[1], B[1], u), h = mix(A[2], B[2], u); if (kreis) { const q = b ** .6 * R * cos(ph); x += -dy * q + dx * (u - .5) * b * 90; y += dx * q + dy * (u - .5) * b * 90; h += b ** .6 * (sin(ph) > 0 ? sin(ph) * R * .62 : sin(ph) * 26); } else h += -b * min(20, l * .12) + wo; P.push([x, y, max(4, h)]); }
    const W = [7, 9, 10, 10, 17][a] * (1 + z.pu * .3) * (kreis ? 1.35 : 1), mx = (t.x + t.ax) / 2, my = (t.y + t.ay) / 2; if (kreis) { D.put(DE.range, kreis.x, kreis.y, R * 2, R * 2, C.seil, .5); if (cos(ph * 2) > .9 && random() < .5) this.mark(DE.wave, kreis.x, kreis.y, R, C.seil, .3, { a: .5 }); } else D.put(DE.beam, mx, my + 4, hypot(t.ax - t.x, t.ay - t.y) - 30, t.st.w * 2, a === 3 ? C.pop : C.seil, .3 + z.pu * .35, 0, -atan2(t.ay - t.y, t.ax - t.x));
    for (let i = 0; i < n; i++) { const c = a === 3 ? i % 2 ? C.pop : C.pip : C.seil; if (!spar && i % 2 === 0) this.seil(P[i], P[min(n, i + 2)], a === 3 ? C.hell : C.hell, W * 2.6, .3 + z.pu * .25, SH.glow); this.seil(P[i], P[i + 1], c, W, 1); if (a !== 3) this.seil(P[i], P[i + 1], C.hell, W * (a === 4 ? .5 : .34), .9); } if (a === 4 && !kreis) for (let i = 1; i < 6; i++) { const q = P[Math.round(i / 6 * n)]; this.parts.put({ sh: SH.star, x: q[0], y: q[1] + 1, h: q[2], c: W3, rot: sin(rt * 2 + i) * .3 }, i === 3 ? 26 : 19, i === 3 ? 26 : 19, 1); }
    if ((z.pu > .8 || (a && random() < .12)) && this.P.length < 260) { const q = P[1 + random() * (n - 1) | 0]; this.part(SH.star, q[0], q[1], q[2], random() < .5 ? C.hell : W3, { T: .4, s0: 15, s1: 4, vx: (random() - .5) * 60, vh: 50, vr: 5 }); }
  },
  // Platz von Pop wählen: erlaubter Kreis um Pip, Pops Ring grün oder rot
  seilHilfe(w, t, D, rt) {
    const zi = this.zielen === t.id; if (t.st.funke) for (const [x, y] of zi ? [[t.ax, t.ay]] : [[t.x, t.y], [t.ax, t.ay]]) D.put(DE.range, x, y, t.st.funke.R * 2, t.st.funke.R * 2, C.gold, .5); if (!zi) { D.put(DE.spot, t.ax, t.ay, 74, 74, W3, .9); return; }
    D.put(DE.range, t.x, t.y, t.st.L * 2, t.st.L * 2, C.tuerk, .8); for (const o of w.towers) D.put(DE.spot, o.x, o.y, 64, 64, W3, .5); const f = this.popZ, r = 46 + sin(rt * 7) * 5; if (f && f.warum) { D.put(DE.spot, f.x, f.y, 66, 66, C.rot, 1); D.put(DE.no, f.x + 34, f.y + 26, 40, 40, C.rot, 1); } D.put(DE.spot, t.ax, t.ay, 72 + sin(rt * 6) * 4, 72 + sin(rt * 6) * 4, C.moos, 1); for (let i = 0; i < 4; i++) { const a = i * pi / 2; D.put(DE.arrow, t.ax + cos(a) * r, t.ay - sin(a) * r, 26, 26, W3, 1, 0, a); }
  },
};

// Verhalten der Wesen – reine Rechnung ohne Bild. Der Gastgeber rechnet sie später für alle.
// Herde.schritt(dt, lage): lage = { spieler: [{ x, y, z, leise, laut, tot }], tag 0–1 }. Ereignisse landen in ev.
import { H } from '../config.js';
import { S, ID, stoff, form, lage as lageVon, fest } from '../data/blocks.js';
import { WESEN, MAX_TIERE, MAX_BOESE } from '../data/wesen.js';
import { bewege, strahl, passt, lavaFest } from './koerper.js'; import { HofTiere } from './hof.js'; import { DorfLeute } from './dorf.js'; import { MagieTiere } from './magie.js'; import { GlutTiere } from './glut.js'; import { HimmelTiere, istHimmel } from './himmel.js'; import { TiefenTiere, istTiefe } from './kristall.js'; import { weltVon } from '../data/welten.js';
const boden = Math.floor, abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), drehZu = (a, b, k) => { let d = (b - a + Math.PI) % (Math.PI * 2); if (d < 0) d += Math.PI * 2; d -= Math.PI; return a + Math.max(-k, Math.min(k, d)); };
const offenTuer = v => /^(tuer|klappe)$/.test(S[stoff(v)]?.nutz) && (lageVon(v) & 4), zu = v => fest(v) && !offenTuer(v), nass = v => S[stoff(v)]?.art === 'wasser';
// kann hier jemand mit Höhe h stehen?
export const steht = (hol, x, y, z, h = 2) => { const u = hol(x, y - 1, z); if (!fest(u)) return false; for (let i = 0; i < h; i++) { const v = hol(x, y + i, z); if (zu(v) || nass(v)) return false; } return true; };
// Weg über Blöcke (A*): ein Feld hoch, drei hinunter, um Mauern herum. Liefert Wegpunkte oder null
export function wegSuche(hol, a, b, h = 2, max = 420) {
  const s = [boden(a.x), boden(a.y + .3), boden(a.z)], z = [boden(b.x), boden(b.y + .3), boden(b.z)], k = (x, y, q) => x + ',' + y + ',' + q, offen = [], best = new Map(), schaetz = (x, y, q) => Math.abs(x - z[0]) + Math.abs(q - z[2]) + Math.abs(y - z[1]) * .6;
  const rein = n => { let i = offen.length; offen.push(n); while (i) { const p = i - 1 >> 1; if (offen[p].f <= n.f) break; offen[i] = offen[p]; i = p; } offen[i] = n; }, raus = () => { const o = offen[0], n = offen.pop(); if (offen.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= offen.length) break; if (c + 1 < offen.length && offen[c + 1].f < offen[c].f) c++; if (offen[c].f >= n.f) break; offen[i] = offen[c]; i = c; } offen[i] = n; } return o; };
  const n0 = { x: s[0], y: s[1], z: s[2], g: 0, f: schaetz(...s), v: null }; rein(n0); best.set(k(...s), 0); let nah = n0, nd = n0.f;
  for (let i = 0; offen.length && i < max; i++) {
    const n = raus(); if (n.x === z[0] && n.z === z[2] && Math.abs(n.y - z[1]) < 2) { nah = n; nd = 0; break; } const d = schaetz(n.x, n.y, n.z); if (d < nd) { nd = d; nah = n; }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = n.x + dx, q = n.z + dz; let y = null; if (steht(hol, x, n.y + 1, q, h) && !zu(hol(n.x, n.y + h, n.z))) y = n.y + 1; else if (!zu(hol(x, n.y + h - 1, q)) && !zu(hol(x, n.y, q))) for (let t = 0; t < 4; t++) if (steht(hol, x, n.y - t, q, h)) { y = n.y - t; break; } else if (zu(hol(x, n.y - t, q))) break;
      if (y === null) continue; const g = n.g + 1 + Math.abs(y - n.y) * .4, kk = k(x, y, q); if (g < (best.get(kk) ?? Infinity)) { best.set(kk, g); rein({ x, y, z: q, g, f: g + schaetz(x, y, q), v: n }); } }
  }
  if (nah === n0) return null; const l = []; for (let n = nah; n.v; n = n.v) l.push([n.x + .5, n.y, n.z + .5]); return l.reverse();
}
export class Herde {
  constructor(hol, { licht = () => [1, 0], da = () => true, biom = () => 'wiese', zufall = Math.random } = {}) { Object.assign(this, { hol, lhol: lavaFest(hol), licht, da, biom, r: zufall }); this.l = []; this.schuss = []; this.ev = []; this.nr = 1; this.uhr = 0; this.angriff = null; this.wegSuche = wegSuche; }
  friedlich(w) { return !WESEN[w.art].boese && !WESEN[w.art].mensch; }
  neu(art, x, y, z) { const a = WESEN[art], w = { id: this.nr++, art, x, y, z, vx: 0, vy: 0, vz: 0, b: a.b, hh: a.hh, yaw: this.r() * 6.28, leben: a.leben, zu: 'ruht', t: 1 + this.r() * 3, boden: false, los: this.r() * 6.28, sicht: 0, wut: 0, hau: 0 }; this.l.push(w); return w; }
  hell(x, y, z, tag) { const [h, f] = this.licht(x, y, z); return Math.max(h * h * tag, f); }
  sieht(w, s, weit) { const d = Math.hypot(s.x - w.x, s.y - w.y, s.z - w.z); if (d > weit || s.tot) return false; const o = [w.x, w.y + w.hh * .85, w.z], q = [s.x - o[0], s.y + 1.3 - o[1], s.z - o[2]], l = Math.hypot(...q) || 1, t = strahl(this.hol, o, q.map(a => a / l), l); return !t || S[stoff(t.v)].art !== 'voll' && S[stoff(t.v)].art !== 'laub'; }
  setz(w, z, t = 1) { w.zu = z; w.t = t; w.pfad = null; }
  // ---- Einen Schritt für alle ----
  schritt(dt, L) {
    this.dt = dt; this.uhr += dt; this.tag = L.tag; this.sp = L.spieler; this.dz = Math.max(0, Math.min(1, (L.zeit ?? 0) - (this.zeitWar ?? L.zeit ?? 0))); this.zeitWar = L.zeit; if (this.angriff && (this.uhr > this.angriff.bis || !this.l.includes(this.angriff.w))) this.angriff = null;
    for (const w of this.l) { if (w.tot) { w.tot += dt; continue; } if (w.nm != null) { this.hofUhr(w, dt); if (w.reiter != null) continue; } if (!this.da(w.x, w.z)) continue; this.tag = this.tagBei(w, L.tag); const d = w.brand || w.frost > 0 ? this.zauberZeit(w, dt) : dt; if (!w.tot) this.denke(w, d); }
    this.tag = L.tag; this.stossen(); this.fliegen(dt); this.glutSchritt(dt); this.himmelSchritt(dt);
    this.l = this.l.filter(w => { if (w.tot) return w.tot < (WESEN[w.art].boss ? 2.6 : 1.1); if (WESEN[w.art].boss) return true; if (w.bw) return true; if (w.nm != null) { if (w.y < 1) { w.y = H; w.vy = 0; } if (w.y < 10 && w.reiter == null && istHimmel(w)) { [w.x, w.z] = w.heim; w.y = (w.gy ?? 60) + 2; w.vy = 0; this.setz(w, 'ruht', 2); } return true; } const d = Math.min(...this.sp.map(s => abst(w, s))), b = WESEN[w.art].boese; if (d > (b ? 58 : 110) || w.y < 1) return false; return true; });
  }
  denke(w, dt) {
    if (w.bw && this.bwRuht(w, dt)) return; const a = WESEN[w.art]; w.hau = Math.max(0, w.hau - dt); w.wund = Math.max(0, (w.wund || 0) - dt); w.t -= dt; w.nahS = this.sp.filter(s => !s.tot).sort((p, q) => abst(w, p) - abst(w, q))[0] || null; w.nd = w.nahS ? Math.hypot(w.nahS.x - w.x, w.nahS.y - w.y, w.nahS.z - w.z) : 99;
    if (!w.nahS) { w.siehtS = false; if (['duckt', 'springt', 'holt', 'lauscht', 'scharrt', 'schaut', 'droht'].includes(w.zu)) this.setz(w, 'ruht', 1); }
    if ((w.sicht -= dt) < 0) { w.sicht = .25 + this.r() * .15; const s = w.nahS, leise = s?.leise && !w.wut ? .5 : 1; w.siehtS = !!s && this.sieht(w, s, (a.boese ? 20 : 11) * leise); if (w.siehtS) w.zuletzt = { x: s.x, y: s.y, z: s.z, uhr: this.uhr }; else if (s?.laut && w.nd < 16 && a.boese) w.zuletzt = { x: s.x, y: s.y, z: s.z, uhr: this.uhr }; }
    w.e = { x: 0, z: 0, auto: 1, v: 0 }; if (a.boese || !this.lockDenke(w, a, dt) && !this.hofDenke(w, a, dt)) this[w.art](w, a, dt); if (!a.boese && !w.e.mutig && this.zaunVor(w)) w.e.auto = 0;
    if (a.fliegt) this.schwebe(w, a); if (a.boese && !a.glut && !a.himmel && !a.tiefe) { const [h] = this.licht(w.x, w.y + .5, w.z); if (h > .7 && this.tag > .55) { w.brennt = (w.brennt || 0) + dt; if (w.brennt > .5) { w.brennt = 0; this.treffer(w, 2, null, 'licht'); if (w.tot) return; } } }
    // Abgründe und Wasser meiden
    const e = w.e, n = Math.hypot(e.x, e.z); if (n > .01 && w.boden && !e.mutig && !a.lava) { const x = w.x + e.x / n * (w.b + .55), z = w.z + e.z / n * (w.b + .55), y = boden(w.y + .1); let t = 0; while (t < 5 && !fest(this.hol(boden(x), y - t - 1, boden(z))) && !fest(this.hol(boden(x), y - t, boden(z)))) t++; if (t > 3 || nass(this.hol(boden(x), y - t, boden(z))) || nass(this.hol(boden(x), y - 1, boden(z)))) { e.x = e.z = 0; w.kante = 1; } else w.kante = 0; }
    if (w.nass) e.sprung = 1; const x0 = w.x, z0 = w.z; for (let r = Math.min(dt, .1); r > 1e-5; r -= 1 / 40) bewege(a.lava ? this.lhol : this.hol, w, e, Math.min(r, 1 / 40)); w.landung = 0; w.hoch = 0;
    const l = Math.hypot(e.x, e.z); if (l > .05 && !e.blick) w.yaw = drehZu(w.yaw, Math.atan2(-e.x, -e.z), dt * 7); else if (e.blick) w.yaw = drehZu(w.yaw, Math.atan2(-e.blick[0], -e.blick[1]), dt * 7);
    w.tempo = Math.hypot(w.x - x0, w.z - z0) / dt; if (l > .3 && w.tempo < .35 && !w.kante) w.fest = (w.fest || 0) + dt; else w.fest = Math.max(0, (w.fest || 0) - dt * 2);
  }
  // Zäune und Tore halten Tiere auf, sonst sprängen sie einfach darüber
  zaunVor(w) { const e = w.e, y = boden(w.y + .1), r = w.b + .45, X = Math.sign(e.x) * r, Z = Math.sign(e.z) * r; for (const [a, b] of [[X, 0], [0, Z], [X, Z]]) for (const c of [0, 1]) { const v = this.hol(boden(w.x + a), y + c, boden(w.z + b)); if (v && (form(v) === 7 || S[stoff(v)]?.k === 'tor')) return true; } return false; }
  geh(w, x, z, v) { const d = Math.hypot(x - w.x, z - w.z) || 1; w.e.x = (x - w.x) / d; w.e.z = (z - w.z) / d; w.e.v = v; return d; }
  // Ziel verfolgen: gerade, wenn frei, sonst über die Wegsuche
  folge(w, z, v) {
    if (w.siehtS && Math.abs(z.y - w.y) < 1.3 && !(w.fest > .4)) { w.pfad = null; return this.geh(w, z.x, z.z, v); }
    if (!w.pfad || (w.pfadT -= this.dt) < 0) { w.pfad = wegSuche(this.hol, w, z, Math.ceil(w.hh)); w.pfadT = 1.4 + this.r(); w.fest = 0; } while (w.pfad?.length && Math.hypot(w.pfad[0][0] - w.x, w.pfad[0][2] - w.z) < .35) w.pfad.shift();
    if (w.pfad?.length) { w.e.mutig = 1; return this.geh(w, w.pfad[0][0], w.pfad[0][2], v); } return this.geh(w, z.x, z.z, v * .6);
  }
  streife(w, v, weit = 7) { if (!w.ziel || w.t < 0 || w.fest > .8 || w.kante) { w.fest = 0; w.kante = 0; const a = this.r() * 6.28, d = 2 + this.r() * weit; w.ziel = [w.x + Math.cos(a) * d, w.z + Math.sin(a) * d]; w.t = 3 + this.r() * 3; } if (this.geh(w, ...w.ziel, v) < .6) { w.ziel = null; this.setz(w, 'ruht', 1.5 + this.r() * 4); w.e.x = w.e.z = 0; } }
  flieh(w, von, v) { let x = w.x - von.x, z = w.z - von.z; const l = Math.hypot(x, z) || 1, q = Math.sin(this.uhr * 2.3 + w.los) * .7; x /= l; z /= l; if (w.kante || w.fest > .3) w.aus = (w.aus || 0) + 1.3; const a = Math.atan2(z, x) + q + (w.aus || 0); w.fest = 0; w.e.x = Math.cos(a); w.e.z = Math.sin(a); w.e.v = v; }
  // ---- Friedliche ----
  wollhorn(w, a) {
    if (w.zu === 'flieht') { this.flieh(w, w.vor, a.renn); if (w.t < 0) { w.aus = 0; this.setz(w, 'ruht', 2); } return; }
    if (this.tag < .2) { w.zu = 'schlaeft'; return; } if (w.zu === 'schlaeft') this.setz(w, 'ruht', 1);
    if (w.nd < 3.2 && w.siehtS && w.zu !== 'geht') { w.e.blick = [w.nahS.x - w.x, w.nahS.z - w.z]; w.zu = 'schaut'; return; } if (w.zu === 'schaut') this.setz(w, 'grast', 3);
    if (w.zu === 'geht') { this.streife(w, a.geh); return; }
    if (w.t < 0) { const f = this.l.filter(q => q !== w && q.art === w.art && !q.tot && abst(q, w) < 30); if (w.zu === 'grast' || f.length) { const m = f.length ? [f.reduce((s, q) => s + q.x, 0) / f.length, f.reduce((s, q) => s + q.z, 0) / f.length] : null; if (m && Math.hypot(m[0] - w.x, m[1] - w.z) > 6) { this.setz(w, 'geht', 5); w.ziel = [m[0] + this.r() * 4 - 2, m[1] + this.r() * 4 - 2]; return; } } this.setz(w, this.r() < .55 ? 'grast' : 'geht', 3 + this.r() * 4); w.ziel = null; }
  }
  sprungohr(w, a) {
    const s = w.nahS; if (w.zu === 'flieht') { this.flieh(w, s && w.nd < 14 ? s : w.vor || w, a.renn); if (w.boden) w.e.sprung = 1; w.e.satz = 5.6; if (w.t < 0 && w.nd > 9) { w.aus = 0; this.setz(w, 'ruht', 2); } return; }
    if (w.zu === 'lauscht') { w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) { if (w.siehtS && w.nd < 7.5) { w.vor = { x: s.x, z: s.z }; this.setz(w, 'flieht', 2.5); } else this.setz(w, 'ruht', 1); } return; }
    if (w.siehtS && w.nd < (s.leise ? 2.6 : 7)) { this.setz(w, 'lauscht', .45); return; }
    if (w.zu === 'geht') { this.streife(w, a.geh, 5); if (w.boden && Math.hypot(w.e.x, w.e.z) > .1) { w.e.sprung = 1; w.e.satz = 3.6; } return; } if (w.t < 0) { this.setz(w, this.r() < .5 ? 'grast' : 'geht', 2 + this.r() * 3); w.ziel = null; }
  }
  moosruecken(w, a) { const s = w.nahS; if (w.zu === 'panzer') { if (w.t < 0 && w.nd > 3) this.setz(w, 'ruht', 2); return; } if (s && w.siehtS && w.nd < 3 && s.laut) { this.setz(w, 'panzer', 4); return; } if (w.zu === 'geht') { this.streife(w, a.geh, 5); return; } if (w.t < 0) { this.setz(w, this.r() < .5 ? 'grast' : 'geht', 4); w.ziel = null; } }
  steinkeiler(w, a, dt) {
    const s = w.nahS;
    if (w.zu === 'taumelt') { if (w.t < 0) this.setz(w, 'ruht', 1); return; }
    if (w.zu === 'scharrt') { w.e.blick = [s ? s.x - w.x : 1, s ? s.z - w.z : 0]; if (w.t < 0) { if (!s) return this.setz(w, 'ruht', 2); const d = abst(w, s) || 1; w.r = [(s.x - w.x) / d, (s.z - w.z) / d]; this.setz(w, 'rennt', Math.min(2.2, (d + 5) / a.renn)); w.stiess = 0; this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); } return; }
    if (w.zu === 'rennt') { w.e.x = w.r[0]; w.e.z = w.r[1]; w.e.v = a.renn; w.e.auto = 0; if (!w.stiess && s && w.nd < w.b + 1) { w.stiess = 1; this.haue(w, s, a.stoss, 9); } if (w.t < 1.9 && w.tempo < 1.5 && w.fest > .08) { this.ev.push({ t: 'rums', x: w.x, y: w.y, z: w.z }); w.fest = 0; this.setz(w, 'taumelt', 2.4); return; } if (w.t < 0) { w.wut = Math.max(0, w.wut - 1); this.setz(w, w.wut && w.nd < 14 ? 'scharrt' : 'ruht', w.wut ? .9 : 3); } return; }
    if (s && w.siehtS && w.nd < 5.5) { w.nerv = (w.nerv || 0) + dt * (s.leise ? .4 : 1); w.e.blick = [s.x - w.x, s.z - w.z]; if (w.nerv > 1.6 || w.wut) { w.nerv = 0; w.wut = Math.max(w.wut, 2); this.setz(w, 'scharrt', 1); } else if (w.zu !== 'droht') this.setz(w, 'droht', 1); return; } w.nerv = Math.max(0, (w.nerv || 0) - dt); if (w.wut && w.nd < 16 && w.siehtS) { this.setz(w, 'scharrt', .8); return; }
    if (w.zu === 'geht') { this.streife(w, a.geh); return; } if (w.t < 0) { this.setz(w, this.r() < .5 ? 'grast' : 'geht', 4); w.ziel = null; }
  }
  // ---- Gefährliche ----
  kennt(w) { return w.zuletzt && this.uhr - w.zuletzt.uhr < 7 ? (w.siehtS ? w.nahS : w.zuletzt) : null; }
  splitterling(w, a) { // meidet Licht, umkreist im Rudel, immer nur einer springt
    const s = w.nahS, z = this.kennt(w), hier = this.licht(w.x, w.y + .5, w.z)[1];
    if (w.zu === 'flieht') { this.flieh(w, w.vor, a.renn); if (w.t < 0) { w.aus = 0; this.setz(w, 'kreist', 1); } return; }
    if (w.zu === 'duckt') { w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) { const d = abst(w, s) || 1; w.r = [(s.x - w.x) / d, (s.z - w.z) / d]; this.setz(w, 'springt', .7); w.stiess = 0; w.vy = 5.4; w.boden = false; } return; }
    if (w.zu === 'springt') { w.e.x = w.r[0]; w.e.z = w.r[1]; w.e.v = 8; w.e.mutig = 1; if (!w.stiess && s && w.nd < 1.25) { w.stiess = 1; this.haue(w, s, a.stoss, 4); } if (w.t < 0) { this.angriff = null; w.vor = { x: s?.x ?? w.x, z: s?.z ?? w.z }; this.setz(w, 'flieht', .7); } return; }
    if (hier > .5 && !w.wut) { const [hx] = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [d, this.licht(w.x + d[0] * 2, w.y + .5, w.z + d[1] * 2)[1]]).sort((p, q) => p[1] - q[1])[0]; w.e.x = hx[0]; w.e.z = hx[1]; w.e.v = a.renn; w.zu = 'scheut'; return; }
    if (!z) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 4); w.ziel = null; } if (w.zu === 'geht') this.streife(w, a.geh); return; }
    const d = Math.hypot(z.x - w.x, z.z - w.z); if (!w.siehtS || d > 6) { w.zu = 'jagt'; this.folge(w, z, a.renn * .85); return; }
    w.zu = 'kreist'; const dir = w.id & 1 ? 1 : -1, r = 4.2, an = Math.atan2(w.z - z.z, w.x - z.x) + dir * .55; this.geh(w, z.x + Math.cos(an) * r, z.z + Math.sin(an) * r, a.geh * 1.35); w.e.blick = [z.x - w.x, z.z - w.z];
    const ziel = this.licht(s.x, s.y + .5, s.z)[1] > .72; if (!this.angriff && w.hau <= 0 && d < 5.5 && Math.abs(s.y - w.y) < 2 && !(ziel && !w.wut)) { this.angriff = { w, bis: this.uhr + 1.7 }; w.hau = 2.2 + this.r() * 1.6; this.setz(w, 'duckt', .5); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); }
  }
  hohlgaenger(w, a) { // langsam, hört Schritte und Schläge, holt weit aus
    const s = w.nahS, z = this.kennt(w); if (w.zu === 'holt') { w.e.blick = [s ? s.x - w.x : 1, s ? s.z - w.z : 0]; if (w.t < .25 && !w.stiess) { w.stiess = 1; this.ev.push({ t: 'schwung', x: w.x, y: w.y, z: w.z }); if (s && w.nd < 2.6) { const q = [-Math.sin(w.yaw), -Math.cos(w.yaw)], d = abst(w, s) || 1; if ((s.x - w.x) / d * q[0] + (s.z - w.z) / d * q[1] > .45) this.haue(w, s, a.stoss, 8); } } if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (!z) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 5); w.ziel = null; } if (w.zu === 'geht') this.streife(w, a.geh * .7); return; }
    if (w.zu !== 'jagt') { this.setz(w, 'jagt', 1); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); } if (w.siehtS && w.nd < 2 && w.hau <= 0) { this.setz(w, 'holt', .95); w.stiess = 0; w.hau = 1.9; return; } if (w.nd > 1.3) this.folge(w, z, w.wut ? a.renn : a.geh * 1.5);
  }
  speiling(w, a) { // hält Abstand und spuckt in die Laufrichtung
    const s = w.nahS, z = this.kennt(w); if (w.zu === 'holt') { w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) { this.spuck(w, s, a.stoss); this.setz(w, 'weicht', .9 + this.r()); w.dir = this.r() < .5 ? 1 : -1; } return; }
    if (!z) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 4); w.ziel = null; } if (w.zu === 'geht') this.streife(w, a.geh * .6); return; }
    if (!w.siehtS || w.nd > 11) { w.zu = 'jagt'; this.folge(w, z, a.geh); return; } const n = w.nd || 1, x = (s.x - w.x) / n, q = (s.z - w.z) / n; w.e.blick = [x, q];
    if (w.nd < 5.5) { w.e.x = -x; w.e.z = -q; w.e.v = a.renn; } else if (w.zu === 'weicht' && w.t > 0) { w.e.x = -q * w.dir; w.e.z = x * w.dir; w.e.v = a.geh; } if (w.hau <= 0 && w.nd < 11) { w.hau = 2.6 + this.r(); this.setz(w, 'holt', .6); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); }
  }
  spuck(w, s, n, { art, v = 13, g = 9, y = .85 } = {}) { const o = { x: w.x, y: w.y + y, z: w.z }, d = Math.hypot(s.x - o.x, s.z - o.z), t = d / v, zx = s.x + (s.vx || 0) * t * .7, zz = s.z + (s.vz || 0) * t * .7; this.schuss.push({ ...o, vx: (zx - o.x) / t, vz: (zz - o.z) / t, vy: (s.y + 1 - o.y) / t + g / 2 * t, n, t: 0, von: w.id, ...(art ? { art, g } : {}) }); this.ev.push({ t: 'spuck', x: o.x, y: o.y, z: o.z }); }
  fliegen(dt) { this.schuss = this.schuss.filter(k => { for (let r = Math.min(dt, .1); r > 1e-5; r -= 1 / 60) { const q = Math.min(r, 1 / 60); k.vy -= (k.g ?? 9) * q; k.x += k.vx * q; k.y += k.vy * q; k.z += k.vz * q; for (const s of this.sp) if (!s.tot && Math.hypot(k.x - s.x, k.z - s.z) < .5 && k.y > s.y - .1 && k.y < s.y + 1.85) { this.ev.push({ t: 'platsch', x: k.x, y: k.y, z: k.z }); this.haue({ x: k.x - k.vx, z: k.z - k.vz, art: k.art || 'speiling' }, s, k.n, 3); return false; } if (fest(this.hol(boden(k.x), boden(k.y), boden(k.z)))) { this.ev.push({ t: 'platsch', x: k.x, y: k.y, z: k.z }); return false; } } return (k.t += dt) < 5; }); }
  haue(w, s, n, wucht) { this.ev.push({ t: 'hieb', wen: this.sp.indexOf(s), n, wucht, von: [w.x, w.z], art: w.art }); }
  // ein Wesen wird getroffen. von = { x, z } des Angreifers
  treffer(w, n, von, grund = '') {
    if (w.tot || w.bw) return 0; if (w.zu === 'panzer') { n = 0; w.t = 3.5; this.ev.push({ t: 'prallt', x: w.x, y: w.y, z: w.z }); return 0; } if (WESEN[w.art].panzer) { const m = this.panzerung(w, n, von); if (m < n) this.ev.push({ t: 'prallt', x: w.x, y: w.y + w.hh * .5, z: w.z }); n = m; if (!n) return 0; } w.leben -= n; w.wund = .3; if (w.nm == null) w.wut = Math.max(w.wut, 3); const a = WESEN[w.art]; this.ev.push({ t: 'getroffen', w, n, grund });
    if (von) { const d = Math.hypot(w.x - von.x, w.z - von.z) || 1, k = a.schwer ?? (w.art === 'hohlgaenger' || w.art === 'steinkeiler' ? 3 : 6.5); w.vx = (w.x - von.x) / d * k; w.vz = (w.z - von.z) / d * k; if (!(k < 2)) { w.vy = 3.4; w.boden = false; } w.zuletzt = { x: von.x, y: von.y ?? w.y, z: von.z, uhr: this.uhr }; }
    if (w.leben <= 0) { w.tot = .001; if (this.angriff?.w === w) this.angriff = null; this.ev.push({ t: 'tot', w, grund, beute: grund === 'licht' ? [] : a.beute.map(([k, x, y]) => [ID[k], x + (this.r() * (y - x + 1) | 0)]).filter(q => q[1] > 0) }); }
    else if (!von) return n; else if (w.nm != null) { w.vor = { ...von }; this.setz(w, 'flieht', 2); } else if (/^(wollhorn|glockler|windlaeufer|pluster|schlackenwaran|funkelmotte|wolkenrochen|flauschling|silberschwalbe|wuehlbaer|sternfalter)$/.test(w.art)) for (const q of this.l) { if (q.art === w.art && q.nm == null && !q.tot && abst(q, w) < 13) { q.vor = { ...von }; this.setz(q, 'flieht', 4 + this.r() * 2); } } else if (w.art === 'sprungohr') { w.vor = { ...von }; this.setz(w, 'flieht', 4); } else if (/^(moosruecken|glimmschnecke)$/.test(w.art)) this.setz(w, 'panzer', 4); else if (w.art === 'steinkeiler') { if (w.zu !== 'rennt' && w.zu !== 'taumelt') this.setz(w, 'scharrt', .7); } else if (w.art === 'splitterling' && w.leben < a.leben * .35 && w.zu !== 'springt') { w.vor = { ...von }; this.setz(w, 'flieht', 3); }
    return n;
  }
  stossen() { const l = this.l; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], d = abst(a, b), m = a.b + b.b; if (d < m && d > .001 && Math.abs(a.y - b.y) < 1 && !a.tot && !b.tot && !a.liegt && !b.liegt && a.reiter == null && b.reiter == null) { const k = (m - d) * 2, x = (b.x - a.x) / d * k, z = (b.z - a.z) / d * k; a.vx -= x; a.vz -= z; b.vx += x; b.vz += z; } } }
  // ---- Auftauchen ----
  platz(x, z, y0, tief) { const a = tief ? y0 + 7 : H - 2, e = tief ? y0 - 9 : 30; for (let y = Math.min(H - 2, boden(a)); y > e && y > 2; y--) if (steht(this.hol, x, y, z, 3)) { const u = S[stoff(this.hol(x, y - 1, z))]; return u.art === 'laub' || u.nutz ? null : y; } return null; }
  auftauchen(L, gefahr = true) {
    const s = L.spieler[this.r() * L.spieler.length | 0]; if (!s) return; if (weltVon(s.x, s.z) === 'glut') return this.glutAuftauchen(L, s, gefahr); if (istHimmel(s)) return this.himmelAuftauchen(L, s, gefahr); if (istTiefe(s)) return this.tiefenAuftauchen(L, s, gefahr); const boese = this.l.filter(w => WESEN[w.art].boese).length, tiere = this.l.length - boese - this.zahme() - this.leute().length, a = this.r() * 6.28, d = 21 + this.r() * 20, x = boden(s.x + Math.cos(a) * d), z = boden(s.z + Math.sin(a) * d); if (!this.da(x, z) || L.spieler.some(q => Math.hypot(q.x - x, q.z - z) < 18)) return;
    const unten = this.licht(s.x, s.y + 1, s.z)[0] < .25;
    if (gefahr && !this.herz?.some(h => Math.hypot(h[0] - x, h[2] - z) < 29) && boese < (L.hoechstens ?? MAX_BOESE)) { const tief = unten || this.r() < .15, y = this.platz(x, z, s.y, tief); if (y !== null && (tief ? this.licht(x, y, z)[0] < .2 : L.tag < .22) && this.hell(x, y, z, L.tag) < .34) { const q = this.r(), art = tief ? (q < .45 ? 'speiling' : q < .85 ? 'splitterling' : 'hohlgaenger') : q < .6 ? 'splitterling' : q < .9 ? 'hohlgaenger' : 'speiling'; const n = art === 'splitterling' ? 2 + (this.r() * 2 | 0) : 1; for (let i = 0; i < n; i++) this.hin(art, x, y, z); return; } }
    if (!unten && L.tag > .3 && tiere < (L.tiere ?? MAX_TIERE)) { const y = this.platz(x, z, 0, false), b = this.biom(x, z); if (y === null || this.licht(x, y, z)[0] < .6) return; const u = S[stoff(this.hol(x, y - 1, z))]; if (u.gr !== 'natur' && u.gr !== 'stein') return; const k = Object.keys(WESEN).filter(q => WESEN[q].wo?.includes(b)); if (!k.length) return; const art = k[this.r() * k.length | 0], g = WESEN[art].gruppe, n = g[0] + (this.r() * (g[1] - g[0] + 1) | 0); for (let i = 0; i < n; i++) this.hin(art, x, y, z); }
  }
  hin(art, x, y, z) { for (let i = 0; i < 12; i++) { const a = x + (i ? this.r() * 6 - 3 | 0 : 0), b = z + (i ? this.r() * 6 - 3 | 0 : 0); for (const q of [y, y + 1, y - 1]) if (steht(this.hol, a, q, b, Math.ceil(WESEN[art].hh)) && !this.l.some(w => boden(w.x) === a && boden(w.z) === b)) return this.neu(art, a + .5, q, b + .5); } return null; }
  sichern() { return this.l.filter(w => !w.tot && !w.bw && !WESEN[w.art].boese).map(w => [w.art, +w.x.toFixed(1), +w.y.toFixed(2), +w.z.toFixed(1), w.leben, ...this.hofSichern(w)]); }
  laden(l = []) { this.l = []; this.schuss = []; this.ev = []; this.angriff = null; for (const [a, x, y, z, n, h] of l) if (WESEN[a] && !WESEN[a].mensch) { const w = this.neu(a, x, y, z); w.leben = n; this.hofLaden(w, h); } this.zeitWar = null; }
}
for (const X of [HofTiere, DorfLeute, MagieTiere, GlutTiere, HimmelTiere, TiefenTiere]) for (const k in X) { if (k in Herde.prototype) throw Error('Name doppelt: ' + k); Herde.prototype[k] = X[k]; }
export { passt };

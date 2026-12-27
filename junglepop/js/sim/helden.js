// Regeln von Bruno, Suri, Luna sowie Pip und Pop. Wird in world.js in die Klasse World gemischt.
// Am Held: t.wirb Klingenwirbel bis, t.mond Nacht, t.mw nächster Wechsel, t.fin Finsternis bis, t.ax/ay Pops Platz, t.fk Pause bis zum nächsten Funken, t.kreis Springseil bis.
// Am Gelee: g.angst doppelter Schaden bis, g.fes/g.ff gebremst (gilt auch für Brocken) bis/Stärke, g.stT nächster Schubs, g.arm wird umarmt bis.
import { BAL, GELS, tk, HZ, raum } from '../config.js';
import { vor } from '../data/map.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), byProg = (a, b) => vor(b) - vor(a) || a.id - b.id, WEIT = 2000;
// Abstand eines Punktes zur Strecke A–B
export const zurLinie = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0; return Math.hypot(x - ax - dx * u, y - ay - dy * u); };
export const HART = new Set(['stampf', 'tanz2', 'luna', 'seil']);

export const helden = {
  fessel(g, f, dt) { if (g.dead) return; if (!(g.fes > this.tick) || f >= g.ff) g.ff = f; g.fes = Math.max(g.fes || 0, this.tick + dt); },
  staerkster(ok) { let b = null; for (const g of this.gels) if (!g.dead && !g.zug && (!ok || ok(g)) && (!b || g.c > b.c || (g.c === b.c && (this.left(g) > this.left(b) || (this.left(g) === this.left(b) && vor(g) > vor(b)))))) b = g; return b; },

  gAngriff(t, st) {
    if (st.kind === 'seil') return false; if (st.kind === 'luna') return this.sonne(t, st);
    const weit = t.wirb > this.tick, R = weit ? st.R * 2 : st.R, m = this.target(t, R); if (!m) return false; this.pause(t, st.I); t.beat++; t.dir = Math.atan2(m.y - t.y, m.x - t.x); const O = { by: t.type, dt: st.dt, bx: st.bx };
    if (st.kind === 'stampf') { // Bruno: beide Fäuste auf den Boden
      const beb = st.beb > 0 && t.beat % st.beb === 0; this.emit('stampf', { t, R, beb }); const L = this.area(t.x, t.y, R, st.Z, m, null, st, t);
      for (const q of L) { const no = this.imm(q, st.dt) && !this.offen(t); this.hit(q, st.D, t, O); if (no || q.dead) continue; if (st.stoss && !(q.stT > this.tick)) { q.stT = this.tick + tk(1.3); this.push(q, st.stoss); } if (st.halt && GELS[q.c].big) this.fessel(q, st.halt, tk(1.3)); }
      if (beb) { const da = new Set(L); for (const q of this.gels.slice()) if (!da.has(q) && (st.see || !q.cam)) this.hit(q, Math.ceil(st.D / 2), t, { ...O, direct: false }); } return true;
    }
    // Suri: schneidet die nächsten Gelees, jeder fünfte oder dritte Hieb alle im Kreis
    const alle = weit || (st.alle > 0 && t.beat % st.alle === 0), L = alle ? this.inRange(t.x, t.y, R, st, t) : this.area(t.x, t.y, R, st.Z, m, null, st, t); this.emit('hieb', { t, R, alle, x: m.x, y: m.y, i: t.beat }); for (const q of L) this.hit(q, st.D, t, O); return true;
  },
  // ───── Luna ─────
  tagt(t) { return !t.mond || t.st.beide || t.fin > this.tick; }, nachtet(t) { return !!t.mond || !!t.st.beide || t.fin > this.tick; },
  sonne(t, st) { // Am Tag: Sonnenstrahlen auf mehrere Gelees
    if (!this.tagt(t)) return false; const fin = t.fin > this.tick, R = fin ? WEIT : st.R, m = this.target(t, R); if (!m) return false; this.pause(t, st.I); t.dir = Math.atan2(m.y - t.y, m.x - t.x);
    const L = this.area(t.x, t.y, R, fin ? Math.max(20, st.Z * 3) : st.Z, m, null, st, fin ? null : t); this.emit('sonne', { t, L: L.slice(0, 8).map(q => [q.x, q.y]) }); for (const q of L) this.hit(q, st.D, t, { by: 'luna', dt: st.dt, bx: st.bx }); return true;
  },
  mondlicht(t, st, T) { // In der Nacht: alle zehn Schritte bremsen und aufdecken, jede Sekunde Schaden
    const fin = t.fin > T, R = fin ? WEIT : st.Rn; for (const q of this.inRange(t.x, t.y, R, st.enth ? null : st, fin ? null : t)) { if (st.enth) q.cam = q.wt = false; this.slow(q, { f: st.fn, t: tk(.4) }); if (st.fb && GELS[q.c].big) this.fessel(q, st.fb, tk(.4)); if (st.Dn && T % HZ === 0) this.hit(q, st.Dn, t, { by: 'luna', dt: 0, dot: 1 }); }
    if (T % HZ === 0) this.emit('mondpuls', { t, R: st.Rn });
  },
  wende(t) { t.mond = !t.mond; t.mw = this.tick + t.st.wech; if (t.st.tagM || t.st.nachtS) this.alle(); this.emit('wende', { t, mond: t.mond }); },
  // ───── Pip und Pop ─────
  amSeil(t, st, w = st.w) { return this.gels.filter(g => !g.dead && (st.see || !g.cam) && zurLinie(g.x, g.y, t.x, t.y, t.ax, t.ay) <= w + (GELS[g.c].big || 0) * 12).sort(byProg); },
  // Jedes Gelee am Seil hat seine eigene Pause (g.seT): Wer durchläuft, wird immer mindestens einmal getroffen
  seilzug(t, st, T) {
    const L = this.amSeil(t, st).filter(g => !(g.seT > T)); if (!L.length) return; L.length = Math.min(L.length, st.Z); const n = Math.max(3, Math.round(st.I / (1 + this.eile(t)))); t.beat++; this.emit('seil', { t, n: L.length });
    for (const q of L) { q.seT = T + n; const no = this.imm(q, st.dt) && !this.offen(t); this.hit(q, st.D, t, { by: 'pippop', dt: st.dt, bx: st.bx }); if (no || q.dead) continue; if (st.slow) this.slow(q, st.slow); if (st.fb && GELS[q.c].big) this.fessel(q, st.fb, tk(1)); }
  },
  funken(t, st) { // Beide werfen Funken auf Gelees in ihrer Nähe
    const F = st.funke, da = new Set(); let n = 0; for (const [i, x, y] of [[0, t.x, t.y], [1, t.ax, t.ay]]) for (let k = 0; k < F.n; k++) { let b = null; for (const g of this.gels) if (!g.dead && !da.has(g) && (st.see || !g.cam) && g.res < this.left(g) && d2(g.x, g.y, x, y) <= F.R ** 2 && (!b || vor(g) > vor(b)) && this.freieBahn(x, y, g.x, g.y)) b = g; if (!b) break; da.add(b); n++; const dt = this.fly ? Math.max(3, Math.round(Math.hypot(b.x - x, b.y - y) / 560 * HZ)) : 0; this.emit('funke', { t, i, k, x, y, g: b, dt }); this.later(dt, { now: 1, t, f: 'funke', g: b }); } return n;
  },
  // Passt Pop hierher? '' = ja
  popWarum(t, x, y) { const d = Math.hypot(x - t.x, y - t.y); if (d < raum(t.type) * 2 - 1e-6) return 'Zu nah an Pip'; if (d > t.st.L + 1e-6) return 'Zu weit weg von Pip'; return this.why(x, y, t.type, t) || (this.freieBahn(t.x, t.y, x, y) ? '' : 'Eine Mauer ist dazwischen'); },
  popNah(t, x, y) { const d = Math.hypot(x - t.x, y - t.y) || 1; if (d > t.st.L && d < t.st.L * 1.5) { const f = t.st.L / d * .998; x = t.x + (x - t.x) * f; y = t.y + (y - t.y) * f; } if (!this.popWarum(t, x, y)) return [x, y]; for (let r = 3; r <= 15; r += 3) for (let k = 0; k < 20; k++) { const a = k / 20 * 6.28318, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (!this.popWarum(t, X, Y)) return [X, Y]; } return null; },
  // Guter erster Platz für Pop: Das Seil soll möglichst viel Weg überspannen
  popPlatz(t) {
    const W = this.P.schritte(0, 0, 10).map(s => { const q = this.P.at(s, {}); return [q.x, q.y]; }); let b = null, bv = -1; for (const f of [1, .85, .7, .55, .42]) for (let k = 0; k < 48; k++) { const a = k / 48 * 6.28318, x = t.x + Math.cos(a) * t.st.L * f, y = t.y + Math.sin(a) * t.st.L * f; if (this.popWarum(t, x, y)) continue; let v = 0; for (const [X, Y] of W) if (zurLinie(X, Y, t.x, t.y, x, y) <= t.st.w) v++; if (v > bv + (b ? .5 : 0)) { bv = v; b = [x, y]; } }
    return b || [t.x + (t.x > this.map.w / 2 ? -40 : 40), t.y];
  },
  c_pop({ id, x, y }) { const t = this.tower(id); if (t?.st.kind !== 'seil' || this.over()) return false; const p = this.popNah(t, x, y); if (!p) return false; const von = [t.ax, t.ay]; [t.ax, t.ay] = p; t.cool = Math.max(t.cool, tk(.5)); this.emit('pop', { t, von }); return true; },

  // ───── Fähigkeiten ─────
  gGeht(id, o) { if (id === 'rodeo') return this.gels.some(g => !g.dead && GELS[g.c].big); const F = id === 'bruell' ? 1.4 : id === 'schlaflied' ? 1 : 0; return !F || this.gels.some(g => !g.dead && d2(g.x, g.y, o.x, o.y) <= (o.st.R * F) ** 2 && (F > 1 || !GELS[g.c].big)); },
  gAbil(id, t, L) {
    const T = this.tick, st = t.st;
    if (id === 'bruell') { const dur = tk(L >= 14 ? 4.5 : 3), R = st.R * 1.4; for (const g of this.inRange(t.x, t.y, R)) { const d = GELS[g.c].big ? Math.round(dur / 3) : dur; if (!g.zug) { g.stopT = Math.max(g.stopT, T + d); g.guardT = Math.max(g.guardT, g.stopT + tk(BAL.stopGuard)); } g.angst = T + d + tk(4); } this.emit('bruell', { t, R, dur }); return true; }
    if (id === 'umarm') { const g = this.staerkster(); if (!g) return false; const n = 20; g.arm = g.stopT = Math.max(g.stopT, T + tk(8)); this.emit('umarm', { t, g, dur: tk(8) }); for (let i = 1; i <= n; i++) this.later(tk(i * .4), { t, f: 'druck', g, c: g.c, D: (L >= 17 ? 3000 : 1000) / n }); return true; }
    if (id === 'wirbel2') { t.wirb = T + tk(L >= 14 ? 8 : 5); t.cool = Math.min(t.cool, 1); return true; }
    if (id === 'sprung') { const n = L >= 17 ? 20 : 12, used = new Set(); t.cool = Math.max(t.cool, tk(.2 + n * .16)); for (let i = 0; i < n; i++) this.later(tk(.12) + tk(i * .16), { t, f: 'satz', used, i, n }); return true; }
    if (id === 'tagnacht') {
      this.wende(t); const R = st.R * 1.35, tag = this.tagt(t), nacht = this.nachtet(t); this.emit('himmel2', { t, R, tag, nacht }); for (const g of this.inRange(t.x, t.y, R)) { if (nacht) { g.cam = g.wt = false; this.stop(g, tk(1.6), tk(1.6)); this.slow(g, { f: .5, t: tk(4) }); if (st.fb && GELS[g.c].big) this.fessel(g, st.fb, tk(4)); } if (tag) this.hit(g, st.D * 3, t, { by: 'luna', dt: 0, bx: 3 }); } this.sweep(); return true;
    }
    if (id === 'finster') { t.fin = T + tk(L >= 17 ? 10 : 6); t.cool = Math.min(t.cool, 1); this.alle(); return true; }
    if (id === 'tausch') { this.emit('tausch', { t }); for (const g of this.amSeil(t, { see: true }, 46)) { this.hit(g, 4 + st.D * 3, t, { by: 'pippop', dt: 0, bx: 4 }); this.push(g, 70); } this.sweep(); return true; }
    if (id === 'springs') { const dur = L >= 17 ? 10 : 6, R = Math.hypot(t.ax - t.x, t.ay - t.y) / 2 + 85, x = (t.x + t.ax) / 2, y = (t.y + t.ay) / 2; t.kreis = T + tk(dur); this.emit('springs', { t, x, y, R, dur: tk(dur) }); for (let i = 0; i * .35 < dur; i++) this.later(tk(.15) + tk(i * .35), { t, f: 'kreis', x, y, R }); return true; }
    return false;
  },
  gExec(p) {
    const { t, g } = p, st = t?.st;
    if (p.f === 'druck') { if (g.dead || g.leak || g.tief || g.c !== p.c || !(g.arm >= this.tick)) return true; this.hit(g, p.D, t, { by: 'bruno', dt: 0, dot: 1 }); this.emit('druck', { t, g, x: g.x, y: g.y }); }
    else if (p.f === 'satz') { let m = this.staerkster(q => !p.used.has(q)); if (!m) { p.used.clear(); m = this.staerkster(); } if (!m) return true; p.used.add(m); const x = m.x, y = m.y; this.emit('satz', { t, x, y, i: p.i, n: p.n }); const O = { by: 'suri', dt: 0, bx: Math.max(2, st.bx) }; this.hit(m, st.D * 6, t, O); for (const q of this.area(x, y, 48, 8, null, new Set([m]))) this.hit(q, st.D * 2, t, O); }
    else if (p.f === 'funke') { const F = st.funke; let m = g; if (g.dead || g.leak || g.tief) { m = null; let b = 60 * 60; for (const q of this.gels) { const d = d2(q.x, q.y, g.x, g.y); if (!q.dead && (st.see || !q.cam) && d < b) { b = d; m = q; } } if (!m) return true; } const x = m.x, y = m.y; for (const q of this.area(x, y, 52, F.Z, m, null, st)) this.hit(q, F.D, t, { by: 'funke', dt: st.dt, bx: st.bx }); }
    else if (p.f === 'kreis') { for (const q of this.area(p.x, p.y, p.R, 45)) this.hit(q, st.D * 2, t, { by: 'pippop', dt: 0, bx: st.bx }); }
    else return false; return true;
  },
  gStep(T) {
    for (const t of this.helden()) this.gHeld(t, T);
  },
  gHeld(t, T) {
    const st = t.st;
    if (st.kind === 'luna') { if (t.fin && T > t.fin) { t.fin = 0; this.alle(); } if (!t.mw) t.mw = T + st.wech; if (T >= t.mw) this.wende(t); if (T % 10 === 0 && this.nachtet(t)) { this.mondlicht(t, t.st, T); this.sweep(); } }
    else if (st.kind === 'seil' && !(t.kreis > T) && t.cool <= 0) { if (T % 3 === 0) { this.seilzug(t, st, T); this.sweep(); } if (!st.funke) return; t.fk = (t.fk || 0) - 1; if (t.fk <= 0 && this.gels.length && this.funken(t, st)) t.fk = Math.max(6, Math.round(st.funke.I / (1 + this.eile(t)))); }
  },
  gEnde() { let m = 0; for (const t of this.helden()) { t.wirb = t.fin = t.kreis = t.fk = t.mw = 0; if (t.mond) { t.mond = false; m = 1; } } if (m) this.alle(); },
};

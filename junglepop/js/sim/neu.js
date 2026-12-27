// Regeln von Lassowerfer und Taucher aus js/data/neu.js. Wird in world.js in die Klasse World gemischt.
// Am Affen: t.lz Wartezeit des Lassos, t.gz des Sandwirbels, t.sz des Steckbriefs, t.oz der Schallwelle, t.wz des Riesenwals, t.kz2 der Riesenperle (alle nur in der Runde), t.tf Tauchfahrt bis, t.tfK wie viel schneller.
// Am Gelee: g.stk = der Lassowerfer, der es sucht. g.seil = am Lasso bis (nur fürs Bild).
import { GELS, HZ, tk } from '../config.js';
import { vor } from '../data/map.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), big = g => GELS[g.c].big || 0, UFER = 48;
export const XART = new Set(['lasso', 'tauch']);

export const neu = {
  amWasser(t) { return !!this.map.nass && this.map.see(t.x, t.y) < UFER; },
  // Stadt in der Tiefe: gilt einmal, egal wie viele Mitspieler eine haben. Gefragt wird nach der Stufe, damit ein geladener Stand gleich rechnet.
  xKreis(t, st) {
    if (!this.map.nass || !this.towers.some(o => o !== t && o.type === 'taucher' && o.tiers[1] >= 5) || !this.amWasser(t)) return [0, 0];
    if (st.R < 1000) st.R = Math.round(st.R * 1.15); return [.25, 2];
  },
  xAngriff(t, st) {
    const g0 = this.target(t, st.R); if (!g0) return false; this.pause(t, st.I); t.cnt++; const vol = { used: new Set() };
    st.shots.forEach((dt, i) => { const o = { t, f: 'xwurf', st, i, vol }; if (!dt) this.xWurf(o); else this.later(dt, o); }); return true;
  },
  xWurf({ t, st, i, vol }) {
    const g = this.target(t, st.R, i ? vol.used : null) || (i ? this.target(t, st.R) : null); if (!g) return; vol.used.add(g); t.dir = Math.atan2(g.y - t.y, g.x - t.x); const weit = Math.sqrt(d2(g.x, g.y, t.x, t.y));
    if (st.hop) { const dt = this.fly ? Math.max(2, Math.ceil(weit / (st.v || 620) * HZ)) : 0, res = Math.min(this.left(g), st.D); g.res += res; this.emit('xwurf', { t, g, dt, i, art: st.art }); this.later(dt, { now: 1, t, f: 'xhop', st, g, res, n: 0, V: { n: st.hop.n, done: new Set() } }); return; }
    const dt = this.fly ? Math.max(4, Math.ceil(weit / st.v * HZ)) : 0, s = this.lead(g, dt), p = this.P.at(s, {}); this.emit('xblase', { t, x: p.x, y: p.y, dt, i, art: st.art }); this.later(dt, { now: 1, t, f: 'xplatz', st, g, x: p.x, y: p.y });
  },
  // Hufeisen und Perlen springen von Gelee zu Gelee, jedes trifft jedes nur einmal
  xHop(p) {
    const { t, st, V } = p; let g = p.g; this.unreserve(p); if (g.dead || g.leak || g.tief) { let b = null, bd = 60 * 60; for (const q of this.gels) { const d = d2(q.x, q.y, g.x, g.y); if (!q.dead && (st.see || !q.cam) && !V.done.has(q) && d < bd) { bd = d; b = q; } } if (!b) return; g = b; }
    const x = g.x, y = g.y; V.done.add(g); this.emit('xhit', { x, y, art: st.art, n: p.n }); this.hit(g, st.D, t, { by: st.art === 'perle' ? 'wasser' : 'kies', dt: st.dt, bx: st.bx }); if (V.n-- <= 0) return;
    let b = null, bd = st.hop.d ** 2; for (const q of this.gels) { if (q.dead || V.done.has(q) || (q.cam && !st.see)) continue; const d = d2(q.x, q.y, x, y); if (d < bd || (d === bd && b && q.id < b.id)) { bd = d; b = q; } } if (!b) return;
    const dt = this.fly ? 6 : 0; V.done.add(b); this.emit('xhops', { t, x, y, g: b, dt, art: st.art, n: p.n }); this.later(dt, { now: 1, t, f: 'xhop', st, g: b, res: 0, n: p.n + 1, V });
  },
  xPlatz({ t, st, g, x, y }) { this.emit('xplatz', { t, x, y, F: st.F, art: st.art }); for (const q of this.area(x, y, st.F, st.Z, g, null, st)) this.hit(q, st.D, t, { by: 'wasser', dt: st.dt, bx: st.bx }); },
  // Lasso: fängt zuerst Gelees, die noch frei sind. Mit „Einfangen“ zieht es sie zurück.
  xLasso(t, K) {
    const T = this.tick, st = t.st, fest = new Set(), L = []; for (let i = 0; i < K.n; i++) { const g = this.target(t, st.R, { has: q => fest.has(q) || q.zug || q.seil > T || T < q.guardT && !big(q) || (big(q) && !K.fb && !!K.zug) }); if (!g || fest.has(g)) break; fest.add(g); L.push(g); }
    if (!L.length) return false; const dt = this.fly ? tk(.22) : 0; this.emit('xlasso', { t, L, dt, dur: K.t, zug: K.zug }); for (const g of L) this.later(dt, { now: 1, t, f: 'xseil', K, g }); return true;
  },
  xSeil({ t, K, g }) {
    if (g.dead || g.leak || g.tief) return; const no = this.imm(g, K.dt) && !this.offen(t); this.hit(g, K.D, t, { by: 'angler', dt: K.dt }); if (no || g.dead) return; const T = this.tick;
    if (big(g)) { if (K.fb) { this.fessel(g, K.fb, tk(1.3)); g.seil = T + tk(1.3); } return; }
    if (K.zug && this.ziehbar(g)) { g.zugT = T + tk(1.6); this.zieh(g, g.s - K.zug, 460); g.seil = T + Math.round(K.zug / 460 * HZ); this.later(Math.round(K.zug / 460 * HZ) + 1, { t, f: 'xhalt', K, g }); } else { this.stop(g, K.t, K.t); g.seil = Math.max(g.seil || 0, g.stopT); }
  },
  // Steckbrief: Gesuchte bringen Münzen, ab „Stern der Wache“ treffen andere sie stärker
  xSuche(t, K) {
    let n = 0; if (K.alle) { for (const g of this.inRange(t.x, t.y, t.st.R, t.st, t)) if (!g.stk) { g.stk = t; n++; this.emit('xsuche', { t, g }); } return n > 0; }
    for (let i = 0; i < K.n; i++) { const g = this.target(t, t.st.R, { has: q => !!q.stk }, 'strong'); if (!g || g.stk) break; g.stk = t; n++; this.emit('xsuche', { t, g }); } return n > 0;
  },
  gesucht(g, t) { const h = g.stk, K = h.st?.stk; return K?.add && (K.alle || t === h || d2(t.x, t.y, h.x, h.y) <= h.st.R ** 2) ? K.add : 0; },
  kopfgeld(g, c) { const t = g.stk, K = t.st?.stk, B = GELS[c].big || 0; if (!K) return; g.stk = null; const m = this.verdient(t, B ? K.gross * B * B || K.geld : K.geld); if (m) this.emit('xlohn', { t, x: g.x, y: g.y, m, B }); },

  xStep(T) {
    for (const t of this.towers) {
      const st = t.st; if (!XART.has(st.kind)) continue; const f = 1 + this.eile(t), zeit = (k, K, fn, leer = 5) => { t[k] = (t[k] ?? 10) - 1; if (t[k] > 0) return; t[k] = fn() ? Math.max(3, Math.round(K.gap / f)) : leer; this.sweep(); };
      if (st.kind === 'lasso') {
        zeit('lz', st.seil, () => this.xLasso(t, st.seil)); if (st.stk) zeit('sz', st.stk, () => this.xSuche(t, st.stk));
        if (st.wirb) zeit('gz', st.wirb, () => { const W = st.wirb, g = this.target(t, 1e4, null, 'first', { see: true }); if (!g) return false; const s = Math.min(this.P.bis(g.s), g.s + 30), r = { t, D: W.D, bx: W.bx, dt: 0, Z: 999, add: 0, s, end: Math.max(this.P.von(g.s), s - 900), v: W.v, schub: W.push, sand: 1, hit: new Set(), id: this.seq++ }; this.rolls.push(r); this.emit('roll', { r }); this.emit('xwirbel', { t, x: g.x, y: g.y }); return true; });
      } else {
        if (st.ton) zeit('oz', st.ton, () => { const L = this.inRange(t.x, t.y, st.R); if (!L.length) return false; this.emit('xton', { t, R: st.R }); for (const g of L) { if (g.cam) this.entlarven(g, st.ton.t); this.hit(g, st.ton.D, t, { by: 'echo', dt: 0, dot: 1 }); } return true; });
        if (st.wal) zeit('wz', st.wal, () => { const K = st.wal, g = this.dense(new Set(), K.F); if (!g) return false; const dt = this.fly ? tk(.8) : 0, p = this.P.at(this.lead(g, dt), {}); this.emit('xwal', { t, x: p.x, y: p.y, dt, F: K.F }); this.later(dt, { now: 1, t, f: 'xwal', K, g, x: p.x, y: p.y }); return true; });
        if (st.kugel) zeit('kz2', st.kugel, () => { const K = st.kugel; if (!this.gels.length) return false; this.vonHinten({ t, D: K.D, bx: K.bx, v: K.v, big: 12, perle: 1 }); this.emit('xkugel', { t }); return true; });
      }
    }
  },
  xExec(p) {
    switch (p.f) {
      case 'xwurf': this.xWurf(p); return true; case 'xhop': this.xHop(p); return true; case 'xplatz': this.xPlatz(p); return true; case 'xseil': this.xSeil(p); return true;
      case 'xhalt': if (!p.g.dead && !p.g.leak && !p.g.tief && !big(p.g)) { this.stop(p.g, p.K.t, p.K.t); p.g.seil = Math.max(p.g.seil || 0, p.g.stopT); } return true;
      case 'xwal': { const { t, K, g, x, y } = p; this.emit('xwalda', { t, x, y, F: K.F }); for (const q of this.area(x, y, K.F, K.Z, g, null, { see: true })) this.hit(q, K.D, t, { by: 'wasser', dt: 0, bx: K.bx }); return true; }
    } return false;
  },
  xAbil(id, t, P) {
    const T = this.tick;
    if (id === 'rodeo') { const L = this.gels.filter(g => !g.dead && big(g)), dur = tk(P.t); this.emit('xrodeo', { t, L, dur }); for (const g of L) { g.stopT = Math.max(g.stopT, T + dur); g.seil = g.stopT; this.hit(g, P.D, t, { by: 'angler', dt: 0 }); } this.sweep(); return L.length > 0; }
    if (id === 'tauchf') { const dur = tk(P.t), L = this.towers.filter(o => this.amWasser(o)); for (const o of L) { if (!(o.tf > T) || P.f >= o.tfK) o.tfK = P.f; o.tf = Math.max(o.tf || 0, T + dur); } this.emit('xtauchf', { t, L, dur }); return true; }
    return false;
  },
  xWeg(t) { for (const L of [this.gels, this.tief, this.born]) for (const g of L) if (g.stk === t) g.stk = null; },
  xEnde() { for (const t of this.towers) { if (t.tf) t.tf = 0; if (XART.has(t.st?.kind)) t.lz = t.gz = t.sz = t.oz = t.wz = t.kz2 = undefined; } },
};

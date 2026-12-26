// Regeln der sieben Endformen aus js/data/endformen.js (nur der Himmelsweber steht noch in world.js). Wird in world.js in die Klasse World gemischt.
// w.keim = liegende Nüsse des Ur-Nusskönigs, w.lich = Lichtlinien des Himmelsfalken, w.starr/w.finst = bis dahin steht alles, w.polar = Polarlicht
import { GELS, HZ, BAL, tk } from '../config.js';
import { layers } from '../data/gels.js';
import { vor } from '../data/map.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), ALLE = { see: true }, big = g => GELS[g.c].big || 0;
const stark = (a, b) => b.c - a.c || b.hp - a.hp || vor(b) - vor(a) || a.id - b.id;
export const FART = new Set(['urnuss', 'schemen', 'koloss']);   // eigene Angriffe. Die anderen greifen wie ihre Art an, nur stärker.

export const formen = {
  fAngriff(t, st) { return this['f_' + st.kind](t, st); },
  // n verschiedene Ziele nach der Zielwahl des Affen
  ziele(t, R, n, st = t.st, m = t.mode) { const used = new Set(), L = []; for (let i = 0; i < n; i++) { const g = this.target(t, R, used, m, st); if (!g || used.has(g)) break; used.add(g); L.push(g); } return L; },
  wurf(t, g, st, i, art, v = BAL.nutSpeed) { const dt = this.fly ? Math.max(3, Math.ceil(Math.hypot(g.x - t.x, g.y - t.y) / v * HZ)) + i : 0, res = Math.min(this.left(g), st.D); g.res += res; this.emit('wurf', { t, g, dt, i, art }); this.later(dt, { now: 1, t, f: 'nut', st, g, add: 0, res }); },
  // schießt auf eine Stelle des Weges, dt = Flugzeit
  bombe(t, g, st, dt, art, i, o = {}) { if (!this.fly) dt = 0; const s = this.lead(g, dt), q = this.P.at(s, {}); this.emit(art, { t, x: q.x, y: q.y, dt, i }); this.later(dt, { now: 1, t, f: 'fboom', st, g, s, x: q.x, y: q.y, vol: { side: new Map() }, ...o }); },

  // ───── Ur-Nusskönig ───── Jede Nuss platzt und bleibt als Keim liegen
  f_urnuss(t, st) {
    const L = this.ziele(t, st.R, st.n); if (!L.length) return false; this.pause(t, st.I); t.cnt++; t.dir = Math.atan2(L[0].y - t.y, L[0].x - t.x);
    L.forEach((g, i) => this.bombe(t, g, st.boom, tk(.3) + i * 3, 'urnuss', i, { keim: 1 })); if (st.eich) this.ziele(t, st.R, st.eich.n).forEach((g, i) => this.wurf(t, g, st.eich.st, i, 'eich')); return true;
  },
  keimen(t, s) { const K = t.st.keim, L = this.keim.filter(k => k.t === t); if (L.some(k => Math.abs(k.s - s) < 20)) { const k = L.find(k => Math.abs(k.s - s) < 20); k.bis = this.tick + K.t; return; } if (L.length >= K.max) { const a = L[0]; this.keim = this.keim.filter(k => k !== a); this.emit('kweg', { q: a }); } s = this.P.kan(s); const q = this.P.at(s, {}), k = { id: this.nextId++, t, s, x: q.x, y: q.y, ab: this.tick, bis: this.tick + K.t }; this.keim.push(k); this.emit('keimt', { q: k }); },
  keime(T) {
    if (this.keim.some(k => k.bis <= T)) this.keim = this.keim.filter(k => k.bis > T || (this.emit('kweg', { q: k }), 0));
    for (const k of this.keim) {
      const t = k.t, K = t.st.keim, B = t.st.baum; if (!K) continue; if ((T + k.id * 7) % K.I === 0) for (const g of this.area(k.x, k.y, K.F, K.Z, null, null, ALLE)) { this.hit(g, K.D, t, { by: 'nuss', dt: 0, bx: 2, dot: 1 }); this.slow(g, K.slow); }
      if (t.wald > T && (T + k.id * 11) % B.I === 0) { const o = { x: k.x, y: k.y, mode: 'first', st: B }, g = this.target(o, B.R); if (g) { const dt = this.fly ? Math.max(2, Math.ceil(Math.hypot(g.x - k.x, g.y - k.y) / BAL.nutSpeed * HZ)) : 0, res = Math.min(this.left(g), B.D); g.res += res; this.emit('baumt', { q: k, g, dt }); this.later(dt, { now: 1, t, f: 'nut', st: B, g, add: 0, res }); } }
    }
  },
  // ───── Sprungmeister Kristall ───── Sein Kiesel läuft über kies() in wald.js. Hier nur der Strahl.
  prismen(t, T) {
    const P = t.pris, K = t.st.prisma; if (T >= P.bis) { t.pris = null; return; } if (T % 3 || !this.gels.length) return; const L = this.gels.filter(g => !g.dead); if (!L.length) return; const n = P.n++; let g = L[(n * 7919 + 13) % L.length]; if (g === P.g && L.length > 1) g = L[(n * 7919 + 14) % L.length];
    const dx = g.x - P.x, dy = g.y - P.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, H = []; for (const q of L) { if (q === g) continue; const x = q.x - P.x, y = q.y - P.y, a = x * ux + y * uy; if (a >= -8 && a <= l + 8 && Math.abs(x * uy - y * ux) <= K.w + big(q) * 14) H.push([a, q]); } H.sort((a, b) => b[0] - a[0] || a[1].id - b[1].id);
    this.emit('prisma', { t, x: P.x, y: P.y, g, x2: g.x, y2: g.y, i: n }); P.x = g.x; P.y = g.y; P.g = g; this.hit(g, K.D, t, { by: 'kies', dt: 0, bx: 4 }); for (const [, q] of H.slice(0, K.Z)) this.hit(q, K.D, t, { by: 'kies', dt: 0, bx: 4 }); this.sweep();
  },
  // Freie Stellen neben dem Weg, gleichmäßig verteilt (Spiegelbilder, Großbaustelle)
  amWeg(n) {
    const L = this.P.schritte(60, 60, 12), out = [], q = {}, z = {}, frei = (x, y) => x > 26 && y > 40 && x < this.map.w - 26 && y < this.map.h - 22 && this.P.dist(x, y) > 38 && this.map.tief(x, y) >= 10 && !this.towers.some(o => d2(o.x, o.y, x, y) < 40 * 40) && !out.some(o => d2(o[0], o[1], x, y) < 46 * 46);
    for (let i = 0; i < n; i++) { const a = Math.floor(L.length * (i + .5) / n); let p = null; for (let k = 0; k < L.length && !p; k++) { const s = L[(a + (k % 2 ? -1 : 1) * ((k + 1) >> 1) + L.length * 2) % L.length]; this.P.at(s, q); this.P.at(Math.min(this.P.bis(s), s + 4), z); const dx = z.x - q.x, dy = z.y - q.y, l = Math.hypot(dx, dy) || 1; for (const w of [48, -48, 62, -62]) { const x = q.x - dy / l * w * (i % 2 ? -1 : 1), y = q.y + dx / l * w * (i % 2 ? -1 : 1); if (frei(x, y)) { p = [x, y]; break; } } } if (!p) { this.P.at(L[a], q); p = [q.x, q.y]; } out.push(p); }
    return out;
  },
  stelle8(t, n, dauer, type, art, st, o = {}) { this.amWeg(n).forEach(([x, y], i) => { const q = { id: -(this.nextId++), chef: t, type, art, x, y, wa: i, st, tiers: t.tiers, mode: 'first', pops: 0, cool: tk(.3) + i * 3, cnt: 0, beat: 0, dir: 0, bis: this.tick + dauer, steht: 1, ...o }; this.gesch.push(q); this.emit('gbau', { t, q }); }); },

  // ───── Mitternachtsschatten ───── Schlägt überall zu, auch hinter Mauern
  f_schemen(t, st) { const L = this.ziele(t, 3000, st.n); if (!L.length) return false; this.pause(t, st.I); t.cnt++; t.dir = Math.atan2(L[0].y - t.y, L[0].x - t.x); const dt = this.fly ? tk(.14) : 0; this.emit('schlag', { t, gs: L, dt }); L.forEach((g, i) => this.later(dt ? dt + i : 0, { now: 1, t, f: 'schlag', st, g })); return true; },
  schlag({ t, st, g }) {
    if (g.dead || g.leak || g.tief) { let b = null, bd = 70 * 70; for (const q of this.gels) { const d = d2(q.x, q.y, g.x, g.y); if (!q.dead && d < bd) { bd = d; b = q; } } if (!b) return; g = b; } const x = g.x, y = g.y, S = st.sec, auf = q => { if (st.open) { q.cam = q.wt = false; this.peel(q); } };
    auf(g); this.hit(g, st.D, t, { by: 'schatten', dt: 0, bx: st.bx }); this.slow(g, st.slow); for (const q of this.area(x, y, S.F, S.n, null, new Set([g]), ALLE)) { auf(q); this.hit(q, S.D, t, { by: 'schatten', dt: 0, bx: 2 }); }
  },
  // Alles steht. ab = nimmt auch Tarnung und Zuckerguss
  halten(g, bis, ab) { if (g.dead || g.tief) return; if (ab) { g.cam = g.wt = false; g.nb = false; this.peel(g); } if (!g.zug) { g.stopT = Math.max(g.stopT, bis); g.guardT = Math.max(g.guardT, bis + tk(.4)); } },

  // ───── Werkstattkoloss ───── Nägel auf viele, jeder dritte Schlag mit dem Hammer
  f_koloss(t, st) {
    const L = this.ziele(t, st.R, st.n); if (!L.length) return false; this.pause(t, st.I); t.cnt++; t.dir = Math.atan2(L[0].y - t.y, L[0].x - t.x); L.forEach((g, i) => this.wurf(t, g, st.nagel, i, 'nagel'));
    const H = st.hammer; if (H && t.cnt % H.every === 0) { let m = null, bv = -1; for (const g of this.inRange(t.x, t.y, st.R, st, t)) { let v = big(g) * 2; for (const q of this.gels) if (d2(q.x, q.y, g.x, g.y) <= H.F * H.F) v++; if (v > bv) { bv = v; m = g; } } if (m) this.bombe(t, m, H, tk(.34), 'hammer', 0); } return true;
  },

  // ───── Himmelsfalke ───── Im Sturzflug und bei der Morgenröte verlässt er seine Bahn
  fFlug(t, T) {
    const F = t.flz, v = 1500 / HZ, zu = (x, y, v) => { const d = Math.hypot(x - t.fx, y - t.fy), f = d > v ? v / d : 1; t.fx += (x - t.fx) * f; t.fy += (y - t.fy) * f; return d <= v; }; t.fh = 1;
    if (F.art === 'sturz') { let g = F.g; if (g.dead || g.leak || g.tief || !this.gels.includes(g)) g = F.g = [...this.gels].filter(q => !q.dead).sort(stark)[0]; if (!g) { t.flz = null; return true; } if (!zu(g.x, g.y, v)) return true; const K = t.st.sturz, x = g.x, y = g.y; this.emit('aufprall', { t, x, y, F: K.F }); this.hit(g, K.D, t, { by: 'nuss', dt: 0, bx: 1 }); for (const q of this.area(x, y, K.F, K.Z, null, new Set([g]), ALLE)) this.hit(q, K.D2, t, { by: 'nuss', dt: 0, bx: 4 }); this.sweep(); t.flz = null; return true; }
    const L = F.L; if (!F.an) { if (zu(L.x0, L.y0, v)) { F.an = 1; this.lich.push(L); this.emit('linie', { t, L }); } return true; } L.u = Math.min(1, L.u + 1 / tk(1.5)); t.fx = L.x0 + (L.x1 - L.x0) * L.u; t.fy = L.y0 + (L.y1 - L.y0) * L.u; if (L.u >= 1) t.flz = null; return true;
  },
  // Die Gerade quer über die Karte, die am meisten Weg trifft
  besteLinie(w) {
    if (this.lbest) return this.lbest; const M = this.map, q = {}, S = this.P.schritte(20, 20, 10).map(s => { this.P.at(s, q); return [q.x, q.y]; }); let b = null, bv = -1; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI, ux = Math.cos(a), uy = Math.sin(a); for (let o = -300; o <= 300; o += 20) { const cx = M.w / 2 - uy * o, cy = M.h / 2 + ux * o; let n = 0; for (const [x, y] of S) if (Math.abs((x - cx) * uy - (y - cy) * ux) <= w) n++; if (n > bv) { bv = n; b = [cx, cy, ux, uy]; } } }
    const [cx, cy, ux, uy] = b, z = (p, u, lo, hi) => Math.abs(u) < 1e-6 ? [-1e9, 1e9] : [(lo - p) / u, (hi - p) / u].sort((a, b) => a - b), [a0, a1] = z(cx, ux, -30, M.w + 30), [b0, b1] = z(cy, uy, -30, M.h + 30), t0 = Math.max(a0, b0), t1 = Math.min(a1, b1); return this.lbest = [cx + ux * t0, cy + uy * t0, cx + ux * t1, cy + uy * t1];
  },
  linien(T) { this.lich = this.lich.filter(L => L.bis > T); if (T % tk(.25)) return; for (const L of this.lich) { const dx = L.x1 - L.x0, dy = L.y1 - L.y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; for (const g of this.gels) { if (g.dead) continue; const x = g.x - L.x0, y = g.y - L.y0, a = x * ux + y * uy; if (a >= -20 && a <= l * L.u + 20 && Math.abs(x * uy - y * ux) <= L.w + big(g) * 14) { g.glut = T + tk(.4); this.hit(g, L.D, L.t, { by: 'hitze', dt: 0, bx: 2, dot: 1 }); } } } },

  // ───── Zeitschritt ─────
  fStep(T) {
    if (this.keim.length) this.keime(T); if (this.lich.length) this.linien(T);
    if (this.finst > T) for (const g of this.gels) this.halten(g, this.finst, 1); if (this.starr > T) for (const g of this.gels) this.halten(g, this.starr);
    const P = this.polar; if (P) { if (P.bis <= T) this.polar = null; else if (T % P.I === 0) for (const g of this.gels.slice()) this.hit(g, P.D, P.t, { by: 'eis', dt: 0, bx: 2, dot: 1 }); }
    for (const t of this.towers) {
      if (!t.end) continue; const K = t.st, jede = (k, I, f) => { t[k] = (t[k] ?? I) - 1; if (t[k] <= 0 && this.gels.length) { t[k] = Math.max(2, Math.round(I / (1 + this.eile(t)))); f(); } };
      if (t.pris) this.prismen(t, T);
      if (K.kling && T % K.kling.I === 0) for (const g of this.inRange(t.x, t.y, K.kling.R, ALLE)) this.hit(g, K.kling.D, t, { by: 'schatten', dt: 0, bx: 2, dot: 1 });
      if (K.delfin) jede('de', K.delfin.I, () => { const used = new Set(); for (let i = 0; i < K.delfin.n; i++) { const m = this.dense(used, K.delfin.st.F); if (!m) return; used.add(m); this.bombe(t, m, K.delfin.st, tk(.5), 'delfin', i); } });
      if (K.biss) jede('bi', K.biss.I, () => { const g = this.target(t, K.R, null, 'strong'); if (!g) return; const dt = this.fly ? tk(.22) : 0; this.emit('biss', { t, g, dt }); this.later(dt, { now: 1, t, f: 'biss', g, D: K.biss.D, bx: K.biss.bx }); });
      if (K.schweif && T % 10 === 0) for (const g of this.inRange(t.fx, t.fy, K.schweif.R, ALLE)) this.slow(g, K.schweif);
      if (K.spur && T % tk(.3) === 0) this.brenn(t, { ...K.spur, open: 0 }, t.fx, t.fy);
      if (K.jung) jede('ju', K.jung.I, () => { const used = new Set(); for (let i = 0; i < K.jung.n; i++) { const m = this.dense(used, K.jung.st.F); if (!m) return; used.add(m); this.bombe(t, m, K.jung.st, tk(.45), 'falkchen', i); } });
      if (K.zapf) jede('za', K.zapf.I, () => this.ray(t, K.zapf)); if (K.kalt && T % 25 === 0) for (const g of this.inRange(t.x, t.y, K.R, ALLE)) this.slow(g, { f: K.kalt, t: tk(.7) });
      if (K.nord && T % K.nord.I === 0) for (const g of this.gels.slice()) this.hit(g, K.nord.D, t, { by: 'eis', dt: 0, dot: 1 });
    }
    this.sweep();
  },
  fEnde() { this.keim = []; this.lich = []; this.finst = this.starr = 0; this.polar = null; for (const t of this.towers) if (t.end) { t.pris = t.flz = null; t.wald = 0; } },
  fWeg(t) { if (!t.end) return; const f = o => o.t !== t; this.keim = this.keim.filter(f); this.lich = this.lich.filter(f); if (this.polar?.t === t) this.polar = null; },

  // ───── Fähigkeiten ─────
  fAbil(id, t) {
    const K = t.st, T = this.tick;
    if (id === 'weltennuss') { this.vonHinten({ t, D: K.roll.D, bx: K.roll.bx, v: K.roll.v, big: 12, welt: 1 }); return true; }
    if (id === 'waldwuchs') { t.wald = T + K.wald; const n = 10 - this.keim.filter(k => k.t === t).length; if (n > 0) { const L = this.P.schritte(50, 50, 10); for (let i = 0; i < n; i++) this.keimen(t, L[Math.floor(L.length * (i + .5) / n)]); } for (const k of this.keim) if (k.t === t) k.bis = Math.max(k.bis, t.wald); this.emit('wald', { t }); return true; }
    if (id === 'prismens') { t.pris = { bis: T + K.prisma.t, x: t.x, y: t.y, g: null, n: 0 }; return true; }
    if (id === 'spiegelb') { const { zapf, ...st } = K; this.stelle8(t, K.bilder.n, K.bilder.t, 'kristall', 'spiegel', st); return true; }
    if (id === 'tausend') { const dt = this.fly ? tk(.5) : 0; this.emit('tausend', { t, dt }); this.later(dt, { now: 1, t, f: 'tausend', D: K.tausend.D, bx: K.tausend.bx }); return true; }
    if (id === 'mondfinst') { this.finst = T + K.finster; for (const g of this.gels) this.halten(g, this.finst, 1); this.emit('mondfinst', { t, dur: K.finster }); return true; }
    if (id === 'breitseite') { const used = new Set(); for (let i = 0; i < K.breit.n; i++) this.later(tk(.1) + i * K.breit.gap, { t, f: 'breit', i, used }); return true; }
    if (id === 'seedrache') { const g = [...this.gels].filter(q => !q.dead && !q.zug).sort(stark)[0]; if (!g) { t.cd2 = 0; return false; } const dt = this.fly ? K.drache.t : 0; g.stopT = Math.max(g.stopT, T + dt + 2); this.emit('seedrache', { t, g, dt }); this.later(dt, { now: 1, t, f: 'seedrache', g, D: K.drache.D }); return true; }
    if (id === 'grossbau') { this.stelle8(t, K.gross.n, K.gross.t, 'bastler', 'riese', K.gross.st, { gross: 1 }); return true; }
    if (id === 'notstrom') { const u = T + K.strom; for (const o of this.towers) if (!o.st.ruhig || o.st.kind === 'falle') this.antrieb(o, 1, u); this.emit('notstrom', { t }); return true; }
    if (id === 'sturzflug') { const g = [...this.gels].filter(q => !q.dead).sort(stark)[0]; if (!g) return false; t.flz = { art: 'sturz', g }; return true; }
    if (id === 'morgenrot') { const [x0, y0, x1, y1] = this.besteLinie(K.linie.w), um = d2(t.fx, t.fy, x1, y1) < d2(t.fx, t.fy, x0, y0); t.flz = { art: 'morgen', L: { t, x0: um ? x1 : x0, y0: um ? y1 : y0, x1: um ? x0 : x1, y1: um ? y0 : y1, u: 0, w: K.linie.w, D: K.linie.D, ab: T, bis: T + K.linie.t } }; return true; }
    if (id === 'stillstand') { this.starr = T + K.starr.t; for (const g of this.gels.slice()) this.hit(g, K.starr.D, t, { by: 'eis', dt: 0, bx: 4 }); this.sweep(); for (const g of this.gels) this.halten(g, this.starr); this.emit('stillstand', { t, dur: K.starr.t }); return true; }
    if (id === 'polarlicht') { this.polar = { t, bis: T + K.polar.t, D: K.polar.D, I: K.polar.I, ab: T }; this.emit('polar', { t }); return true; }
  },
  // Zeitversetztes. Liefert true, wenn es hierher gehört.
  fExec(p) {
    const { t, g } = p; switch (p.f) {
      case 'fboom': this.exec({ ...p, f: 'boom' }); if (p.keim) this.keimen(t, p.s); return true;
      case 'schlag': this.schlag(p); return true;
      case 'biss': if (!g.dead && !g.leak && !g.tief) this.hit(g, p.D, t, { by: 'kapitaen', dt: 0, bx: p.bx }); return true;
      case 'tausend': for (const q of this.gels.slice()) this.hit(q, p.D, t, { by: 'schatten', dt: 0, bx: p.bx }); this.sweep(); return true;
      case 'breit': { const L = this.towers.filter(o => o.st.kind === 'boot'), K = t.st.breit.st, m = this.dense(p.used, K.F); if (!m) return true; p.used.add(m); const o = L[p.i % L.length] || t, dt = this.fly ? tk(.34) : 0, s = this.lead(m, dt), q = this.P.at(s, {}); this.emit('lob', { t: o, x: q.x, y: q.y, dt, bord: 5, i: p.i }); this.later(dt, { now: 1, t, f: 'boom', st: K, g: m, s, x: q.x, y: q.y, vol: { side: new Map() } }); return true; }
      case 'seedrache': { if (g.dead || g.leak || g.tief) return true; const c = g.c; if (layers(g.c, g.fo, g.hp) <= p.D) { this.schluck(g, t); this.emit('schluck', { t, g, c, x: g.x, y: g.y, see: 1 }); } else this.hit(g, p.D, t, { by: 'kapitaen', dt: 0 }); this.sweep(); return true; }
    } return false;
  },
};

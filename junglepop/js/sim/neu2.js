// Regeln von Drachenflieger und Tierpfleger aus js/data/neu2.js. Wird in world.js in die Klasse World gemischt.
// Drachenflieger: t.ax/ay = Ziel in der Luft, t.fx/fy = wo er gerade schwebt. Sein Platz am Boden bleibt, wo er gebaut wurde.
// Tierpfleger: t.ts = Stelle des Tiers auf dem Weg, t.tg = [von, bis] seine Strecke. t.y1 … t.y7 = Wartezeiten (alle nur in der Runde).
// Am Gelee: g.vs = bis dahin hält die Urzeit-Schildkröte es nicht noch einmal fest.
import { GELS, HZ, DIFF, tk } from '../config.js';
import { vor } from '../data/map.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), big = g => GELS[g.c].big || 0, byVor = (a, b) => vor(b) - vor(a) || a.id - b.id;
export const YART = new Set(['drachen', 'tiere']);

export const neu2 = {
  // Der Drachenflieger zielt von dort, wo er schwebt: gleiche Werte, anderer Ort
  oben(t) { const o = Object.create(t); o.x = t.fx; o.y = t.fy; o.mode = 'first'; return o; },
  schweben(t) { const v = t.st.flug.v / HZ, dx = t.ax - t.fx, dy = t.ay - t.fy, l = Math.sqrt(dx * dx + dy * dy); if (l <= v) { t.fx = t.ax; t.fy = t.ay; } else { t.fx += dx / l * v; t.fy += dy / l * v; } },
  yAngriff(t, st) {
    const o = st.kind === 'drachen' ? this.oben(t) : t, g0 = this.target(o, st.R); if (!g0) return false; this.pause(t, st.I); t.cnt++; const got = new Map(), Z = [], n = st.n || 1;
    for (let i = 0; i < n; i++) {
      const g = this.target(o, st.R, { has: q => (got.get(q) || 0) >= (big(q) ? 3 : 1) }); if (!g || (got.get(g) || 0) >= (big(g) ? n : 1)) break; got.set(g, (got.get(g) || 0) + 1);
      const d = Math.sqrt(d2(g.x, g.y, o.x, o.y)), dt = this.fly ? Math.max(st.kind === 'drachen' ? 6 : 3, Math.ceil(d / 620 * HZ)) + (i >> 1) : 0, res = Math.min(this.left(g), st.D); g.res += res; Z.push({ g, dt, i }); this.later(dt, { now: 1, t, f: 'nut', st, g, add: 0, res });
    }
    t.dir = Math.atan2(g0.y - o.y, g0.x - o.x); this.emit('ywurf', { t, Z, art: st.art }); return true;
  },
  yStep(T) {
    for (const t of this.towers) {
      const st = t.st; if (!YART.has(st.kind)) continue; const f = 1 + this.eile(t), zeit = (k, K, fn, leer = 5) => { t[k] = (t[k] ?? 8) - 1; if (t[k] > 0) return; t[k] = fn(K) ? Math.max(3, Math.round(K.gap / f)) : leer; this.sweep(); };
      if (st.kind === 'drachen') {
        this.schweben(t); if (!this.gels.length) continue;
        if (st.rad) zeit('y1', st.rad, K => this.yRad(t, K)); if (st.winde) zeit('y2', st.winde, K => this.yWinde(t, K)); if (st.wind) zeit('y3', st.wind, K => this.yWind(t, K)); if (st.sack) zeit('y4', st.sack, K => this.ySack(t, K));
        if (st.blitz) zeit('y5', st.blitz, K => this.yBlitz(t, K)); if (st.regen) zeit('y6', st.regen, K => this.yRegen(t, K)); if (st.rett) zeit('y7', st.rett, K => this.yRett(t, K));
      } else {
        if (st.tier) this.yLauf(t, st.tier); if (!this.gels.length) continue;
        if (st.tuk) zeit('y1', st.tuk, K => this.yTuk(t, K), 3); if (st.tier) zeit('y2', st.tier, K => this.yBiss(t, K, T), 2); if (st.nass) zeit('y3', st.nass, K => this.yNass(t, K)); if (st.beb) zeit('y4', st.beb, K => this.yBeb(t, K));
        if (st.herde) zeit('y5', st.herde, K => { this.vonHinten({ t, D: K.D, bx: K.bx, v: K.v, big: 12, schub: K.push, herde: 1 }); this.emit('yherde', { t }); return true; });
      }
    }
  },
  // ───────── Drachenflieger ─────────
  yRad(t, K) { const L = this.area(t.fx, t.fy, K.F, K.Z, null, null, t.st); if (!L.length) return false; this.emit('yrad', { t, F: K.F }); for (const g of L) this.hit(g, K.D, t, { by: 'drachen', dt: 0, bx: K.bx }); return true; },
  yWinde(t, K) {
    const L = this.inRange(t.fx, t.fy, t.st.R, t.st).filter(g => this.ziehbar(g)).sort(byVor).slice(0, K.n); if (!L.length) return false;
    const dt = this.fly ? tk(.18) : 0; this.emit('ywinde', { t, L, dt }); for (const g of L) this.later(dt, { now: 1, t, f: 'yzug', g, K }); return true;
  },
  yWind(t, K) {
    const L = this.area(t.fx, t.fy, K.F, K.Z, null, null, { see: true }).filter(g => K.big || !big(g)); if (!L.length) return false; this.emit('ywind', { t, F: K.F, gross: !!K.big });
    for (const g of L) { this.hit(g, K.D, t, { by: 'drachen', dt: 0 }); this.push(g, big(g) ? K.d * K.big : K.d, !!K.big); } return true;
  },
  ySack(t, K) {
    const g = this.target(this.oben(t), t.st.R); if (!g) return false; const s = this.lead(g, this.fly ? tk(.45) : 0), P = [];
    for (let i = 0; i < K.n; i++) { const z = Math.max(this.P.von(s), Math.min(this.P.bis(s), s + (i - (K.n - 1) / 2) * 38)), p = this.P.at(z, {}), dt = this.fly ? tk(.42) + i * 2 : 0; P.push({ x: p.x, y: p.y, dt, i }); this.later(dt, { now: 1, t, f: 'ysack', K, x: p.x, y: p.y, i }); }
    this.emit('ysack', { t, P, F: K.F, farbe: K.farbe ? 1 : 0 }); return true;
  },
  yBlitz(t, K) {
    let g = this.target(this.oben(t), t.st.R + 30); if (!g) return false; const done = new Set(), P = [[t.fx, t.fy, 1]], see = t.st.see;
    while (g && done.size < K.Z) { done.add(g); P.push([g.x, g.y]); let b = null, bd = K.d ** 2; for (const q of this.gels) { if (q.dead || done.has(q) || (q.cam && !see)) continue; const d = d2(q.x, q.y, g.x, g.y); if (d < bd || (d === bd && b && q.id < b.id)) { bd = d; b = q; } } g = b; }
    this.emit('yblitz', { t, P }); for (const q of done) this.hit(q, K.D, t, { by: 'blitz', dt: 0, bx: K.bx }); return true;
  },
  yRegen(t, K) { for (const g of this.gels.slice()) { if (g.dead) continue; this.slow(g, { f: K.f, t: K.gap + 6 }); this.hit(g, K.D, t, { by: 'wasser', dt: 0, bx: K.bx, dot: 1 }); } this.emit('yregen', { t }); return true; },
  // Wolkenstation: das vorderste Gelee, das schon ein Stück geschafft hat, reist zurück zum Eingang
  yRett(t, K) { const L = this.gels.filter(g => !g.dead && !g.zug && !big(g) && this.lose(g) && g.s - this.P.von(g.s) > 160).sort(byVor).slice(0, K.n); if (!L.length) return false; this.emit('yrett', { t, L }); for (const g of L) this.zieh(g, this.P.von(g.s), 760, 1); return true; },
  // ───────── Tierpfleger ─────────
  yTuk(t, K) {
    const used = new Set(), L = [], m = K.bx > 1 ? 'strong' : 'first'; for (let i = 0; i < K.n; i++) { const g = this.target(t, t.st.R, used, m); if (!g || used.has(g)) break; used.add(g); L.push(g); } if (!L.length) return false; t.tn = (t.tn || 0) + 1;
    L.forEach((g, i) => { const d = Math.sqrt(d2(g.x, g.y, t.x, t.y)), dt = this.fly ? Math.max(8, Math.ceil(d / K.v * HZ)) + i * 3 : 0, res = Math.min(this.left(g), K.D), trag = K.trag && t.tn % K.trag === 0 ? 1 : 0; g.res += res; this.emit('ytuk', { t, g, dt, i, art: K.art, trag }); this.later(dt, { now: 1, t, f: 'ytuk', K, g, res, trag, i }); }); return true;
  },
  yPick({ t, K, g, res, trag, i }) {
    this.unreserve({ g, res }); if (g.dead || g.leak || g.tief) { let b = null, bd = 90 * 90; for (const q of this.gels) { const d = d2(q.x, q.y, g.x, g.y); if (!q.dead && (t.st.see || !q.cam) && d < bd) { bd = d; b = q; } } if (!b) return; g = b; }
    const x = g.x, y = g.y; this.emit('ypick', { t, g, x, y, art: K.art, i, F: K.F }); this.hit(g, K.D, t, { by: 'tukan', dt: K.dt, bx: K.bx }); if (K.F) for (const q of this.area(x, y, K.F, 10, null, new Set([g]), t.st)) this.hit(q, Math.ceil(K.D / 3), t, { by: 'tukan', dt: 0 });
    if (trag && !g.dead && !g.zug && this.lose(g)) this.zieh(g, g.s - K.zug, 330, 1);
  },
  // Strecke des Tiers: das längste Stück Weg am Stück in seinem Kreis, ohne Tunnel
  yStrecke(t) { const L = this.P.schritte(0, 0, 8), r = t.st.R ** 2, q = {}; let b = null, a = null, z = 0; const zu = () => { if (a != null && (!b || z - a > b[1] - b[0])) b = [a, z]; a = null; }; for (const s of L) { this.P.at(s, q); const da = d2(q.x, q.y, t.x, t.y) <= r; if (a != null && (!da || s - z > 9)) zu(); if (da) { if (a == null) a = s; z = s; } } zu(); return b; },
  // Es läuft dem vordersten Gelee auf seiner Strecke entgegen, sonst wartet es in der Mitte
  yLauf(t, K) {
    if (t.tR !== t.st.R) { t.tR = t.st.R; t.tg = this.yStrecke(t); if (t.tg && !(t.ts >= t.tg[0] && t.ts <= t.tg[1])) t.ts = (t.tg[0] + t.tg[1]) / 2; } if (!t.tg) return; const [a, b] = t.tg; let z = null; for (const g of this.gels) { if (g.dead || g.tief || (g.cam && !t.st.see)) continue; const s = this.P.auf(g.s, a); if (s >= a - 30 && s <= b + 8 && (z == null || s > z)) z = s; }
    if (z == null) z = (a + b) / 2; z = Math.max(a, Math.min(b, z)); const v = K.v / HZ, d = z - t.ts; t.ts = Math.abs(d) <= v ? z : t.ts + (d > 0 ? v : -v);
  },
  yBiss(t, K, T) {
    if (!t.tg) return false; const p = this.P.at(t.ts, {}), L = this.area(p.x, p.y, K.w, K.Z, null, null, t.st); if (!L.length) return false; this.emit('ybiss', { t, x: p.x, y: p.y, art: K.art, w: K.w });
    for (const g of L) {
      if (this.imm(g, K.dt) && !this.offen(t)) { this.hit(g, K.D, t, { by: 'tier', dt: K.dt }); continue; } this.slow(g, K.slow); if (K.halt && !(g.vs > T)) { g.vs = T + K.halt * 2; if (big(g)) this.fessel(g, .8, K.halt); else { g.stopT = Math.max(g.stopT, T + K.halt); g.guardT = g.stopT + 10; } } this.hit(g, K.D, t, { by: 'tier', dt: K.dt, bx: K.bx });
    } return true;
  },
  yNass(t, K) { const g = this.target(t, t.st.R); if (!g) return false; const dt = this.fly ? tk(.3) : 0, p = this.P.at(this.lead(g, dt), {}); this.emit('ynass', { t, x: p.x, y: p.y, dt }); this.later(dt, { now: 1, t, f: 'ynass', K, g, x: p.x, y: p.y }); return true; },
  yBeb(t, K) { const L = this.inRange(t.x, t.y, t.st.R, t.st, t); if (!L.length) return false; this.emit('ybeb', { t, R: t.st.R }); for (const g of L) { this.stop(g, K.stop); this.hit(g, K.D, t, { by: 'stampf', dt: 0, bx: K.bx }); } return true; },
  yExec(p) {
    const { t, K, g, x, y } = p;
    switch (p.f) {
      case 'yzug': if (!g.dead && !g.leak && !g.tief && this.ziehbar(g)) { g.zugT = this.tick + tk(1.4); this.zieh(g, g.s - K.zug, 420); this.hit(g, 1, t, { by: 'angler', dt: 0 }); } return true;
      case 'ysack': this.emit('yplatz', { t, x, y, F: K.F, farbe: K.farbe ? p.i + 1 : 0 }); for (const q of this.area(x, y, K.F, K.Z, null, null, K.farbe ? { see: true } : t.st)) { if (K.farbe && q.cam) this.entlarven(q, K.farbe); if (!this.imm(q, K.dt)) this.slow(q, K.slow); this.hit(q, K.D, t, { by: 'wasser', dt: K.dt, bx: K.bx }); } return true;
      case 'ytuk': this.yPick(p); return true;
      case 'ynass': this.emit('ynassda', { t, x, y, F: K.F }); for (const q of this.area(x, y, K.F, K.Z, g, null, t.st)) { this.slow(q, K.slow); this.hit(q, K.D, t, { by: 'wasser', dt: 0, bx: K.bx }); } return true;
      case 'ykroko': this.emit('yhapp', { t, x, y, F: K.F }); for (const q of this.area(x, y, K.F, K.Z, g, null, { see: true })) this.hit(q, big(q) ? K.D : 999, t, { by: 'tier', dt: 0, bx: big(q) ? K.bx : 1 }); return true;
      case 'ypaket': { const { m, l } = p; if (l) this.heil(l); const b = m ? this.verdient(t, m) : 0; this.emit('ypaketda', { t, x, y, m: b, l }); return true; }
    } return false;
  },
  yAbil(id, t, P) {
    if (id === 'krokodil') { const used = new Set(), A = []; for (let i = 0; i < P.n; i++) { const g = this.dense(used, P.F); if (!g || used.has(g)) break; for (const q of this.area(g.x, g.y, P.F, 99, g, null, { see: true })) used.add(q); const dt = this.fly ? tk(.55 + i * .3) : 0, p = this.P.at(this.lead(g, dt), {}); A.push([p.x, p.y, dt]); this.later(dt, { now: 1, t, f: 'ykroko', K: P, g, x: p.x, y: p.y }); } this.emit('ykroko', { t, A, F: P.F }); return A.length > 0; }
    if (id === 'paketp') { const fehlt = this.regel !== 'pur' && this.lives < DIFF[this.diff].lives, l = this.regel !== 'pur' && (P.beides || fehlt) ? P.l : 0, m = P.beides || !l ? P.m : 0, dt = this.fly ? tk(1.1) : 0, x = t.fx, y = t.fy; this.emit('ypaket', { t, x, y, dt, m, l }); this.later(dt, { now: 1, t, f: 'ypaket', x, y, m, l }); return true; }
    return false;
  },
  yWeg() {},
  yEnde() { for (const t of this.towers) { if (!YART.has(t.st?.kind)) continue; t.y1 = t.y2 = t.y3 = t.y4 = t.y5 = t.y6 = t.y7 = t.tR = t.ts = undefined; t.tg = null; t.tn = 0; if (t.st.kind === 'drachen') { t.fx = t.ax; t.fy = t.ay; } } },
};

// Regeln von Flocke, Oma Moos und Frieda Funke. Wird in world.js in die Klasse World gemischt.
// Am Held: t.bl = Beet (Blumen am Weg), t.sbs Schneeballschlacht bis, t.fnr Funkenregen bis. An der Partie: w.snp = Schnappblumen.
import { GELS, tk, HZ } from '../config.js';
import { vor } from '../data/map.js';
import { NEU4 } from './helden4.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
export const NEU = new Set(['flocke', 'moos', 'frieda', ...NEU4]);
const SCHLUND = 46; // so nah muss ein Gelee an eine Schnappblume kommen

export const helden3 = {
  // ───── Flocke ───── Nach dem Einschlag: Brocken bremsen, jeder vierte Ball lässt Kleine kurz gefrieren
  kalt(t, st, x, y) {
    const F = st.frost, eis = F.jeder > 0 && (t.kz = (t.kz || 0) + 1) % F.jeder === 0, L = this.area(x, y, st.sec.F, st.sec.n + 1, null, null, st); if (eis) this.emit('frost', { x, y, F: st.sec.F });
    for (const q of L) { if (GELS[q.c].big) { if (F.fb) this.fessel(q, F.fb, tk(1.8)); } else if (eis && !(this.imm(q, st.dt) && !this.offen(t))) this.stop(q, F.t, F.t); }
  },
  // Schneeballschlacht: jeder Affe im Kreis wirft zusätzlich, abwechselnd in zwei Gruppen
  schlacht(t, T) {
    const st = t.st, L = this.towers.filter(o => d2(o.x, o.y, t.x, t.y) <= st.R ** 2), da = new Set(), h = T / tk(.3) % 2;
    L.slice(0, 40).forEach((o, i) => { if (i % 2 !== h) return; const g = this.target(o, 210, da, 'first', { see: st.see, dt: 0 }); if (!g) return; da.add(g); const dt = this.fly ? Math.max(3, Math.round(Math.hypot(g.x - o.x, g.y - o.y) / 620 * HZ)) : 0; this.emit('ball', { t, o, g, dt }); this.later(dt, { now: 1, t, f: 'ball', g }); });
  },
  // ───── Oma Moos ───── Das Beet: gleichmäßig über die Wegstücke in ihrem Kreis verteilt. Steht auch zwischen den Runden
  beet(t) {
    const K = t.st.bl, M = this.map.strudel, L = this.strecke(t).filter(s => { if (this.P.unter(s)) return false; const q = M && this.P.at(s, {}); return !M || d2(q.x, q.y, M[0], M[1]) > 78 * 78; }); if (t.bl && t.bl.length === Math.min(K.n, L.length) && t.bl.R === t.st.R) return; const alt = t.bl || [];
    t.bl = Array.from({ length: Math.min(K.n, L.length) }, (_, i) => { const s = L[Math.floor(L.length * (i + .5) / K.n)], q = this.P.at(s, {}), a = alt.find(b => b.s === s); return a || { id: s, s, x: q.x, y: q.y, z: tk(.2) + i * 4 }; }); t.bl.R = t.st.R;
  },
  blumen(t, T) {
    const st = t.st, K = st.bl; if (!t.bl) this.beet(t);
    for (const b of t.bl) {
      if (--b.z > 0) continue; const L = this.area(b.x, b.y, K.F, K.Z, null, null, st); if (!L.length) { b.z = 3; continue; } b.z = Math.max(4, Math.round(st.I / (1 + this.eile(t)))); t.beat++; this.emit('patsch', { t, b, x: L[0].x, y: L[0].y });
      for (const q of L) { const no = this.imm(q, st.dt) && !this.offen(t); this.hit(q, st.D, t, { by: 'moos', dt: st.dt, bx: st.bx }); if (no || q.dead) continue; if (st.slow) this.slow(q, st.slow); }
    }
  },
  // Schnappblumen vor den vordersten Gelees, nie dicht am Ausgang
  schnellwuchs(t, n, bis, D, m) {
    let v = null; for (const g of this.gels) if (!g.dead && (!v || vor(g) > vor(v))) v = g; if (!v) return; const a = this.P.von(v.s), e = this.P.bis(v.s) - 40; let s = Math.min(e, v.s + 70);
    for (let i = 0, k = 0; i < n && k < 60; k++) { if (s > a + 20 && !this.P.unter(s) && !this.snp.some(b => Math.abs(b.s - s) < 60)) { const q = this.P.at(s, {}); this.snp.push({ id: this.seq++, t, s, x: q.x, y: q.y, z: tk(.35) + i * 3, bis, D, m, ab: this.tick }); i++; } s -= 74; if (s < a + 20) s = e - k * 7; }
  },
  schnappt(T) {
    for (const b of this.snp) { if (--b.z > 0) continue; const L = []; for (const g of this.gels) if (!g.dead && !g.zug && !GELS[g.c].big && d2(g.x, g.y, b.x, b.y) <= SCHLUND ** 2) L.push(g); if (!L.length) { b.z = 2; continue; } L.sort((p, q) => vor(q) - vor(p) || p.id - q.id); b.z = tk(.4); this.emit('haps', { b, g: L[0], x: L[0].x, y: L[0].y }); for (const g of L.slice(0, b.m)) this.hit(g, b.D, b.t, { by: 'moos', dt: 0, dot: 1 }); }
    if (this.snp.some(b => b.bis <= T)) this.snp = this.snp.filter(b => b.bis > T);
  },
  // ───── Frieda Funke ───── Goldregen über den ganzen Weg
  funkenregen(t) { const l = t.lvl, D = l >= 20 ? 5 : l >= 15 ? 3 : l >= 9 ? 2 : 1; this.emit('goldregen', { t }); for (const g of this.gels.slice()) this.hit(g, D, t, { by: 'frieda', dt: 0, bx: 4, dot: 1 }); this.sweep(); },

  nAbil(id, t, L) {
    const T = this.tick; if (NEU4.includes(t.type)) return this.oAbil(id, t, L);
    if (id === 'schneeb') { t.sbs = T + tk(L >= 14 ? 9 : 6); return true; }
    if (id === 'winters') { const dur = tk(L >= 17 ? 6 : 4); for (const g of this.gels) { if (g.dead) continue; if (GELS[g.c].big) this.fessel(g, .5, dur); else if (!g.zug) { g.stopT = Math.max(g.stopT, T + dur); g.guardT = Math.max(g.guardT, g.stopT + tk(.6)); g.winter = g.stopT; } } this.emit('winters', { t, dur }); return true; }
    if (id === 'schnellw') { this.schnellwuchs(t, L >= 14 ? 5 : 3, T + tk(10), L >= 20 ? 60 : L >= 14 ? 24 : L >= 9 ? 12 : 6, L >= 14 ? 3 : 2); return true; }
    if (id === 'alterw') { const w = tk(L >= 17 ? 4.5 : 3), W = this.wurz; this.wurz = { t, ab: T, bis: Math.max(T + w, W?.bis || 0), D: W?.D || 0 }; for (const g of this.gels) if (!g.zug) g.stopT = Math.max(g.stopT, T + 2); const m = L >= 17 ? 25 : 10; this.heil(m); this.emit('alterw', { t, m }); return true; }
    if (id === 'funkenr') { t.fnr = T + tk(L >= 14 ? 8 : 5); t.fnt = T + tk(.4); return true; }
    if (id === 'grossfin') { const n = L >= 17 ? 8 : 5, used = new Set(); for (let i = 0; i < n; i++) this.later(tk(.2) + tk(i * .42), { t, f: 'finale', used, i, D: L >= 17 ? 36 : 14 }); return true; }
    return false;
  },
  nExec(p) {
    const { t, g } = p;
    if (p.f === 'ball') { const st = t.st, D = t.lvl >= 15 ? 3 : t.lvl >= 9 ? 2 : 1; let m = g; if (g.dead || g.leak || g.tief) { m = null; let b = 60 * 60; for (const q of this.gels) { const d = d2(q.x, q.y, g.x, g.y); if (!q.dead && (st.see || !q.cam) && d < b) { b = d; m = q; } } if (!m) return true; } const x = m.x, y = m.y; for (const q of this.area(x, y, 40, 3, m, null, st)) { this.hit(q, D, t, { by: 'flocke', dt: 0, bx: 2 }); this.slow(q, st.slow); } }
    else if (p.f === 'finale') { let m = this.dense(p.used, 105); if (!m) return true; p.used.add(m); const { x, y } = m; for (const q of this.gels) if (d2(q.x, q.y, x, y) < 70 * 70) p.used.add(q); this.emit('finale', { t, x, y, F: 112, i: p.i }); this.later(this.fly ? tk(.36) : 0, { now: 1, t, f: 'finale2', x, y, D: p.D, i: p.i }); }
    else if (p.f === 'finale2') { this.emit('platzt', { t, x: p.x, y: p.y, F: 112, i: p.i }); for (const q of this.area(p.x, p.y, 112, 45, null, null, { see: true })) this.hit(q, p.D, t, { by: 'frieda', dt: 0, bx: 8 }); }
    else return false; return true;
  },
  nStep(T) {
    for (const t of this.helden()) {
      const k = t.type; if (k === 'moos') { this.blumen(t, T); this.sweep(); }
      else if (k === 'flocke') { if (t.sbs > T && T % tk(.3) === 0) this.schlacht(t, T); if (t.st.hauch && T % 10 === 0) for (const q of this.inRange(t.x, t.y, t.st.R, t.st, t)) this.slow(q, { f: t.st.hauch, t: tk(.4) }); }
      else if (k === 'frieda' && t.fnr > T && T >= t.fnt) { t.fnt = T + tk(1); this.funkenregen(t); }
    }
    if (this.snp.length) { this.schnappt(T); this.sweep(); } this.oStep(T);
  },
  nEnde() { this.oEnde(); this.snp = []; for (const t of this.helden()) { t.sbs = t.fnr = t.kz = 0; if (t.bl) for (const [i, b] of t.bl.entries()) b.z = tk(.2) + i * 4; } },
};

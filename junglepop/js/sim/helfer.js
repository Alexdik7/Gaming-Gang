// Regeln der Helfer (Obstbauer, Fallensteller, Dorfältester, Bastler). Wird in world.js in die Klasse World gemischt.
// korb = reife Körbe auf der Karte, dorn = Haufen und Schnappfallen auf dem Weg, gesch = Mini-Geschütze
import { GELS, HZ, tk } from '../config.js';
import { layers } from '../data/gels.js';
import { mehrZiel } from '../data/helfer.js';
import { vor } from '../data/map.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), FACH = 24, ALLE = { see: true };
const LIEGT = tk(20), ZU = tk(.7);   // so lange liegt ein Korb, so schnell holt ihn der Erntehelfer
// Münzen, die ein ganzes Gelee bringt (dieselbe Zählung wie beim Zerplatzen)
const wert = c => c <= 6 ? c : (GELS[c].big ? 12 * GELS[c].big ** 2 : c >= 10 ? 3 : 1) + GELS[c].kids.reduce((s, k) => s + wert(k), 0);

export const helfer = {
  // ───── Kreis des Dorfältesten und Dauerdampf ───── Von mehreren zählt immer nur der stärkste Wert.
  kreis(t) {
    let A = null, dampf = 0; for (const o of this.towers) { const D = o.st?.dorf, P = o.st?.dampf; if ((!D && !P) || o === t || d2(o.x, o.y, t.x, t.y) > o.st.R ** 2) continue; if (P) dampf = Math.max(dampf, P); if (!D) continue; if (!A) A = { ...D }; else for (const k in D) A[k] = Math.max(A[k], D[k]); }
    return [A, dampf];
  },
  // Rechnet den Kreis in die Werte st hinein und liefert [schneller, mehr Schichten]
  segen(t, st) {
    const [A, dampf] = t.st?.dorf || st.kind === 'dorf' ? [null, 0] : this.kreis(t); t.brock = 1; t.alles = false; if (!A) return [dampf, 0]; if (A.R && st.R < 1000) st.R = Math.round(st.R * (1 + A.R)); if (A.Z) mehrZiel(st, A.Z); t.brock = A.brock; const L = [st, ...Object.values(st).filter(o => o && typeof o === 'object' && !Array.isArray(o)), ...Object.values(st.bau?.G || {})];
    if (A.see || this.wachT) for (const o of L) o.see = true; if (A.alles && !st.ruhig) { for (const o of L) if ('dt' in o) o.dt = 0; } if (A.alles) { t.alles = true; if (st.kind === 'falle') st.dt = 0; } return [A.eil + dampf, A.mehr];
  },
  // Rabatt auf Ausbauten: n = Stufe, die gekauft wird (1 bis 5)
  nachlass(t, n) { const [A] = this.kreis(t); return !A ? 0 : n >= 5 ? A.rab5 : n <= 3 ? Math.max(A.rab, A.rab3) : A.rab; },
  strecke(t) { const R = t.st.R; if (t.sl?.R === R) return t.sl.L; const L = [], q = {}; for (const s of this.P.schritte(14, 10, 8)) { this.P.at(s, q); if (d2(q.x, q.y, t.x, t.y) <= R * R && this.sieht(t, { s })) L.push(s); } t.sl = { R, L }; return L; },

  // ───── Rundenlauf ─────
  hStart() {
    const L = this.spawns, a = this.tick, d = clamp((L.length ? L[L.length - 1].at : a) - a, tk(5), tk(36));
    for (const t of this.towers) { const K = t.st; if (K.korb) t.reif = Array.from({ length: K.korb.n }, (_, i) => a + Math.round(d * (i + .6) / K.korb.n)); if (K.bau) t.gb = tk(.8); if (K.leg) t.lz = tk(.2); if (K.schnapp) t.sz = tk(.6); }
  },
  hStep(T) {
    for (const t of this.towers) { const K = t.st; if (t.reif?.length && T >= t.reif[0]) { t.reif.shift(); this.reife(t); } if (K.leg) this.legen(t, T); if (K.bau) this.bauen(t, T); if (K.glas) this.saugen(t, T); if (K.maul) this.maulen(t, T); }
    if (this.korb.length && T % 5 === 0) this.koerbe(T); if (this.dorn.length && this.gels.length) this.dornen(T);
    for (const q of this.gesch) { const c = q.chef; if (T >= q.bis) { q.weg = 1; this.emit('gweg', { q }); if (this.hat('f62')) { this.verdient(c, 3); this.emit('klein', { x: q.x, y: q.y, n: 2 }); } continue; } q.eil = this.eile(c); q.mehr = c.mehr; q.alles = c.alles; q.brock = c.brock; if (q.art === 'riese' && !q.steht) { q.wa += .55 / HZ; q.x = clamp(c.x + Math.cos(q.wa) * 78, 24, this.map.w - 24); q.y = clamp(c.y + Math.sin(q.wa) * 62, 34, this.map.h - 20); } if (q.cool > 0) q.cool--; if (q.cool <= 0 && this.gels.length) { this.attack(q); this.sweep(); } }
    if (this.gesch.some(q => q.weg)) this.gesch = this.gesch.filter(q => !q.weg);
  },
  // Runde vorbei: der Rest der Ernte fällt sofort, Dornen halten je nach Ausbau noch eine Runde
  hEnde() {
    for (const t of this.towers) { while (t.reif?.length) { t.reif.shift(); this.reife(t); } t.glas = null; t.gefressen = 0; t.gb = t.lz = t.sz = 0; } this.koerbe(this.tick, 1); this.gesch.length = 0; for (const p of this.dorn) p.r--; this.dorn = this.dorn.filter(p => p.r > 0 && p.n > 0 && !p.saat); this.dneu = 1;
  },
  hWeg(t) { if (t.kasse) this.auszahlen(t); this.dorn = this.dorn.filter(p => p.t !== t); this.dneu = 1; this.gesch = this.gesch.filter(q => q.chef !== t); },

  // ───── Obstbauer ─────
  reife(t) {
    const K = t.st.korb, n = t.cnt++, M = this.map; if (!K) return; let x = t.x, y = t.y; for (let i = 0; i < 12; i++) { const a = n * 2.4 + i * .83, r = 58 + (n * 37 + i * 13) % 34; x = Math.round(t.x + Math.cos(a) * r); y = Math.round(t.y + Math.sin(a) * r * .86 + 8); if (x > 26 && y > 34 && x < M.w - 26 && y < M.h - 18 && M.tief(x, y) >= 12 && !this.towers.some(o => d2(o.x, o.y, x, y) < 46 * 46)) break; }
    x = clamp(x, 26, M.w - 26); y = clamp(y, 34, M.h - 18); const f = this.fruh ? 2 : 1; this.fruh = 0; const q = { id: this.nextId++, t, x, y, m: K.m * f, gold: f > 1 ? Math.max(1, K.gold || 0) : K.gold, ab: this.tick, bis: this.tick + LIEGT * t.st.lang }; this.korb.push(q); this.emit('korb', { t, q });
  },
  koerbe(T, sofort) { const H = this.towers.filter(t => t.st.sammel), L = this.korb; for (const q of L) { if (H.length && (sofort || T - q.ab >= ZU)) { const h = H.find(t => d2(t.x, t.y, q.x, q.y) <= t.st.R ** 2); if (h) { this.nimm(q, h); continue; } } if (T > q.bis) { q.weg = 1; this.emit('faul', { q }); } } if (L.some(q => q.weg)) this.korb = L.filter(q => !q.weg); },
  nimm(q, h) { q.weg = 1; q.m = this.verdient(q.t, q.m); this.emit('ernte', { q, h }); this.vitamin(q); },
  verdient(t, m) { m = Math.round(m * this.gf); this.lohnt(t, m); t.eins = (t.eins || 0) + m; return m; },
  // Tippen oder wischen: alle Körbe im Umkreis r um den Finger
  c_ernte({ x, y, r = 42 }) { if (this.over()) return 0; let n = 0; for (const q of this.korb) if (d2(q.x, q.y - 8, x, y) <= r * r) { this.nimm(q); n++; } if (n) this.korb = this.korb.filter(q => !q.weg); return n; },
  auszahlen(t) { const m = this.verdient(t, Math.floor(t.kasse || 0)); t.kasse = 0; this.emit('zahlt', { t, m }); return m; },
  c_abheben({ id }) { const t = this.tower(id); return !t || this.over() || !(t.kasse >= 1) ? 0 : this.auszahlen(t); },
  // Am Rundenende: Zinsen, neues Geld und Leben
  bank() {
    for (const t of this.towers) { const B = t.st.bank; if (B) { t.kasse = Math.min(B.cap, Math.floor((t.kasse || 0) * (1 + B.zins) + B.ein)); this.emit('kasse', { t, voll: t.kasse >= B.cap }); if (B.auto && t.kasse >= B.cap) this.auszahlen(t); } else if (t.kasse) this.auszahlen(t); if (t.st.leben) this.heil(t.st.leben); }
  },

  // ───── Fallensteller ─────
  legen(t, T) {
    const K = t.st, L = this.strecke(t), f = 1 + this.eile(t); if (K.maul && t.gefressen == null) t.gefressen = 0; if (!L.length) return;
    if (K.schnapp && (t.sz = (t.sz || 0) - 1) <= 0) { const n = this.dorn.reduce((s, p) => s + (p.t === t && p.schnapp ? 1 : 0), 0); t.sz = n >= K.schnapp.max ? 10 : Math.round(K.schnapp.I / f); if (n < K.schnapp.max) this.haufen(t, this.stelle(t, L, 40), 1, { schnapp: 1 }); }
    if ((t.lz = (t.lz || 0) - 1) > 0) return; const n = this.dorn.reduce((s, p) => s + (p.t === t && !p.schnapp && !p.saat ? 1 : 0), 0); if (n >= K.max) { t.lz = 8; return; } t.lz = Math.max(3, Math.round(K.I / f)); for (let i = 0; i < Math.min(K.leg, K.max - n); i++) this.haufen(t, this.stelle(t, L, 14), K.n);
  },
  // Wohin? Gleichmäßig verteilt, mit „Klug gestapelt“ nur an das Ende des Kreises, mit Teppich in die größte Lücke
  stelle(t, L, ab) {
    const k = t.cnt++, K = t.st, N = K.hinten ? Math.max(1, Math.min(L.length, 15)) : L.length, a0 = L.length - N; let s = L[a0 + Math.floor((k * .618034 + .31) % 1 * N)]; if (!K.teppich && !K.hinten) return s;
    let b = s, bv = -1; for (let i = a0; i < L.length; i += 2) { let v = 1e9; for (const p of this.dorn) if (p.t === t) v = Math.min(v, Math.abs(p.s - L[i])); v = Math.min(v, ab * 2) + ((i * 7 + k * 3) % 5) * .1; if (v > bv) { bv = v; b = L[i]; } } return b;
  },
  haufen(t, s, n, o = {}) { s = this.P.kan(s); const q = this.P.at(s, {}), p = { id: this.nextId++, t, s, x: q.x, y: q.y, n, r: t.st.r || 1, ab: this.tick + (this.fly && !o.saat ? tk(.32) : 0), ...o }; this.dorn.push(p); this.dneu = 1; if (!o.saat) this.emit('leg', { t, p }); return p; },
  dornen(T) {
    if (this.dneu) { this.dneu = 0; this.dfach = []; for (const p of this.dorn) (this.dfach[p.s / FACH | 0] ||= []).push(p); } const B = this.dfach; let leer = false;
    for (const g of this.gels) { if (g.dead || g.zug?.luft) continue; const big = GELS[g.c].big || 0, r = 11 + big * 10, gs = this.P.kan(g.s); for (let i = Math.max(0, (gs - r) / FACH | 0); i <= ((gs + r) / FACH | 0) && !g.dead; i++) for (const p of B[i] || []) { if (p.n <= 0 || T < p.ab || Math.abs(p.s - gs) > r) continue; if (p.schnapp) this.schnapp(p, g, T); else this.stich(p, g); if (p.n <= 0) leer = true; if (g.dead) break; } }
    if (leer) { this.dorn = this.dorn.filter(p => p.n > 0); this.dneu = 1; } this.sweep();
  },
  // Ein Gelee verbraucht so viele Dornen, wie es Schichten hat. Große Brocken nehmen den ganzen Haufen mit.
  stich(p, g) {
    const t = p.t, K = t.st, big = GELS[g.c].big; if (K.dt && !this.offen(t) && this.imm(g, K.dt)) { if (g.fp !== p.id) { g.fp = p.id; this.emit('ping', { g, x: g.x, y: g.y }); } return; }
    const D = Math.max(p.D || 0, K.D) + (t.mehr || 0), n = big ? p.n : Math.min(p.n, Math.ceil(this.left(g) / D)); p.n -= n; this.hit(g, n * D, t, { by: 'falle', dt: K.dt, bx: K.bx, dot: 1, plus: K.spitz ? n : 0 }); if (K.harz && !g.dead) this.slow(g, K.harz);
    if (p.n <= 0 && K.knall && !p.saat) { const Q = K.knall; this.emit('boom', { x: p.x, y: p.y, F: Q.F, art: 'mine', size: Q.size, by: 'falle' }); for (const q of this.area(p.x, p.y, Q.F, Q.Z, null, null, ALLE)) this.hit(q, Q.D, t, { by: 'falle', dt: K.dt ? Q.dt : 0, bx: Q.bx }); }
  },
  schnapp(p, g, T) { const K = p.t.st.schnapp, big = GELS[g.c].big; if (!K || (big && (!K.big || g.hkT > T))) return; p.n = 0; g.stopT = Math.max(g.stopT, T + K.t); g.guardT = g.stopT + tk(.8); if (big) g.hkT = T + K.t * 2; this.emit('schnapp', { t: p.t, g, x: p.x, y: p.y, dur: K.t, gold: K.big }); this.hit(g, K.D, p.t, { by: 'falle', dt: 0, dot: 1 }); },
  // Gelee verschwindet am Stück. Liefert die Schichten, die es hatte.
  schluck(g, t) { const n = layers(g.c, g.fo, g.hp); g.dead = true; this.zaehl(g); t.pops += n; this.pay(g.c <= 6 ? Math.min(g.c, g.low) : wert(g.c)); return n; },
  // Ewige Falle am Ausgang: schnappt ein paarmal je Sekunde zu
  maulen(t, T) {
    const K = t.st.maul; if (t.gefressen >= K.cap || (t.mz = (t.mz || 0) - 1) > 0) return; const L = this.gels.filter(g => !g.dead && !g.zug && g.s > this.P.bis(g.s) - 70).sort((a, b) => vor(b) - vor(a) || a.id - b.id); if (!L.length) return; t.mz = K.I; let k = 0;
    for (const g of L) { if (t.gefressen >= K.cap || k >= K.Z) break; if (GELS[g.c].big) { t.gefressen += this.hit(g, Math.min(K.D, K.cap - t.gefressen), t, { by: 'falle', dt: 0, dot: 1 }); k = K.Z; } else { const c = g.c; t.gefressen += this.schluck(g, t); this.emit('schluck', { t, g, c, x: g.x, y: g.y, maul: 1 }); k++; } } this.emit('maul', { t }); this.sweep();
  },
  mund() { return this.P.aus.map(a => this.P.at(this.P.bis(a) - 34, {})); },   // eines je Ausgang

  // ───── Bastler ─────
  bauen(t, T) {
    if ((t.gb = (t.gb || 0) - 1) > 0) return; const B = t.st.bau; if (!this.gels.length) { t.gb = 5; return; } t.gb = Math.round(B.I / (1 + this.eile(t)));
    for (let i = 0; i < B.n; i++) { const k = t.bn = (t.bn || 0) + 1, art = B.L[k % B.L.length], wa = k * 2.4 + i * Math.PI; let x = t.x, y = t.y; for (let j = 0; j < 14; j++) { const a = wa + j * .7, r = 58 + (k * 29 + j * 17) % 38; x = t.x + Math.cos(a) * r; y = t.y + Math.sin(a) * r * .9; if (x > 24 && y > 34 && x < this.map.w - 24 && y < this.map.h - 20 && this.P.dist(x, y) > 40 && this.map.tief(x, y) >= 14 && !this.towers.some(o => d2(o.x, o.y, x, y) < 44 * 44) && !this.gesch.some(q => d2(q.x, q.y, x, y) < 26 * 26)) break; }
      const q = { id: -(this.nextId++), chef: t, type: 'bastler', art, x, y, wa, st: B.G[art], tiers: t.tiers, mode: 'first', pops: 0, cool: tk(.5), cnt: 0, beat: 0, dir: 0, bis: T + B.T }; this.gesch.push(q); this.emit('gbau', { t, q }); }
  },
  // Glas auf dem Weg: saugt ein Gelee nach dem anderen ein, bis es voll ist
  saugen(t, T) {
    const K = t.st.glas; let G = t.glas; if (!G) { const L = this.strecke(t); if (!L.length) return; const s = L[Math.floor(L.length * .62)], q = this.P.at(s, {}); G = t.glas = { s, x: q.x, y: q.y, n: 0, z: 0, rest: 0 }; this.emit('glas', { t }); }
    if (G.n >= K.cap || --G.z > 0) return; let g = null; for (const q of this.gels) if (!q.dead && !q.zug && Math.abs(this.P.kan(q.s) - this.P.kan(G.s)) <= 30 && (!GELS[q.c].big || (K.big && q.c <= 13)) && (!g || q.s > g.s)) g = q; if (!g) return;
    const c = g.c, L = layers(c, g.fo, g.hp); if (GELS[c].big && L > K.cap - G.n) { G.n += this.hit(g, K.cap - G.n, t, { by: 'bastler', dt: 0, dot: 1 }); } else { this.schluck(g, t); this.emit('schluck', { t, g, c, x: g.x, y: g.y }); G.n += L; } G.z = K.I + (GELS[c].big ? tk(.8) : 0);
    G.rest += L; const m = Math.floor(G.rest / K.je); if (m) { G.rest -= m * K.je; this.verdient(t, m); } if (G.n >= K.cap) { G.n = K.cap; this.emit('voll', { t, x: G.x, y: G.y }); } this.sweep();
  },

  // ───── Fähigkeiten ─────
  hAbil(id, t, P) {
    if (id === 'zahltag') { this.verdient(t, P.m); this.emit('zahlt', { t, m: P.m, gross: 1 }); return true; }
    if (id === 'saat') { const L = this.P.schritte(16, 30, P.gap); L.forEach((s, i) => { const p = this.haufen(t, s, 6, { saat: 1, D: P.D }); p.ab = this.tick + Math.round(i / L.length * tk(.8)); }); this.emit('saat', { t }); return true; }
    if (id === 'ruf') { const u = this.tick + tk(P.t); for (const o of this.towers) if (o !== t && (P.alle || d2(o.x, o.y, t.x, t.y) <= t.st.R ** 2)) this.antrieb(o, P.f, u); return true; }
    if (id === 'dampf') { const u = this.tick + tk(P.t), L = this.towers.filter(o => o !== t && !(o.st.ruhig && o.st.kind !== 'falle') && d2(o.x, o.y, t.x, t.y) <= t.st.R ** 2).sort((a, b) => b.paid - a.paid || a.id - b.id).slice(0, P.n); if (!L.length) L.push(t); for (const o of L) { this.antrieb(o, 1, u); this.emit('dampf', { t, o }); } return true; }
  },
  // Vorübergehend schneller: der stärkere Antrieb gilt, die längere Zeit zählt
  antrieb(o, f, u) { o.mf = Math.max(o.mann > this.tick ? o.mf : 0, f); o.mann = Math.max(o.mann || 0, u); o.cool = Math.min(o.cool, Math.max(1, Math.round(o.cool / (1 + f)))); },

  // ───── Spielstand ─────
  hSave() { const o = {}; if (this.korb.length) o.korb = this.korb.map(q => ({ id: q.id, t: q.t.id, x: q.x, y: q.y, m: q.m, gold: q.gold, ab: q.ab, bis: q.bis })); if (this.dorn.length) o.dorn = this.dorn.map(p => ({ id: p.id, t: p.t.id, s: p.s, n: p.n, r: p.r, ...(p.schnapp ? { schnapp: 1 } : {}) })); return o; },
  hLoad(d) { const F = { eins: 0 }; this.korb = (d.korb || []).map(q => ({ ...q, t: this.tower(q.t) || F })); this.dorn = (d.dorn || []).flatMap(p => { const t = this.tower(p.t), q = this.P.at(p.s, {}); return t?.st.kind === 'falle' ? [{ ...p, t, x: q.x, y: q.y, ab: 0 }] : []; }); this.dneu = 1; },
};

// Regeln der sechs Affen aus js/data/wald.js. Wird in world.js in die Klasse World gemischt.
// w.pfu = Honigpfützen, w.kug = Kugeln des Blitztanzes, w.faust = Raketenfäuste, w.hreg = Honigregen, w.wurz = Wurzelgriff
// g.hon = beklebt bis, g.szT = Säure bis, g.bern = in Bernstein bis, g.frosch = Frosch bis, g.gold = zahlt extra, g.fest = von einer Ranke gepackt
import { BAL, GELS, HZ, tk } from '../config.js';
import { S, E, H, layers } from '../data/gels.js';
import { vor } from '../data/map.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), byProg = (a, b) => vor(b) - vor(a) || a.id - b.id, ALLE = { see: true };
const big = g => GELS[g.c].big || 0, ang = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export const ARTEN = new Set(['kies', 'honig', 'kette', 'flasche', 'dorn', 'titan']);

export const wald = {
  // ───── Angriffe ───── Liefert false, wenn es gerade nichts zu tun gibt.
  wAngriff(t, st) {
    if (st.kind === 'honig') return this.honigwurf(t, st);
    const g0 = this.target(t, st.R); if (!g0) return false; this.pause(t, st.I); const vol = { used: new Set() };
    st.shots.forEach((dt, i) => { const o = { t, f: 'wald', st, i, vol }; if (!dt) this.wSchuss(o); else this.later(dt, o); }); return true;
  },
  wSchuss({ t, st, i, vol }) {
    const g = this.target(t, st.R, i ? vol.used : null); if (!g) return; vol.used.add(g); t.dir = Math.atan2(g.y - t.y, g.x - t.x); this[st.kind === 'dorn' ? 'stechen' : st.kind](t, st, g, i);
  },
  // Zwillenschütze: fliegt zum Ziel und springt dann von Gelee zu Gelee
  kies(t, st, g, i) {
    t.cnt++; const dt = this.fly ? Math.max(2, Math.ceil(Math.hypot(g.x - t.x, g.y - t.y) / BAL.nutSpeed * HZ)) : 0, res = Math.min(this.left(g), st.D); g.res += res;
    this.emit('kies', { t, g, dt, i, gr: st.gr }); this.later(dt, { now: 1, t, f: 'kies', st, g, res, k: 0, V: { n: st.hop.n, done: new Set() } });
  },
  kiesTrifft(p) {
    const { t, st } = p; let g = p.g; this.unreserve(p); if (g.dead || g.leak || g.tief) { let b = null, bd = 60 * 60; for (const q of this.gels) { const d = d2(q.x, q.y, g.x, g.y); if (!q.dead && (st.see || !q.cam) && !p.V.done.has(q) && d < bd) { bd = d; b = q; } } if (!b) return; g = b; }
    const x = g.x, y = g.y, V = p.V; V.done.add(g); const no = this.imm(g, st.dt) && !this.offen(t); this.hit(g, st.D, t, { by: 'kies', dt: st.dt, bx: st.bx }); if (!no && !g.dead) { if (st.stoss && g.c <= 4) this.push(g, st.stoss); if (st.halt) this.stop(g, st.halt); }
    if (st.split) { const K = st.split; this.emit('bricht', { x, y, F: K.F }); for (const q of this.area(x, y, K.F, K.Z, null, new Set([g]), st)) this.hit(q, K.D, t, { by: 'kies', dt: st.dt, bx: st.bx }); }
    const Q = st.licht; if (Q && p.k % Q.every === Q.every - 1) { this.emit('licht', { x, y, F: Q.F, n: p.k }); for (const q of this.area(x, y, Q.F, Q.Z, null, new Set([g]), ALLE)) this.hit(q, Q.D, t, { by: 'kies', dt: 0, bx: st.bx }); }
    const n = st.hop.teilt && p.k % 3 === 2 ? 2 : 1; for (let j = 0; j < n && V.n > 0; j++) {
      let b = null, bd = st.hop.d ** 2; for (const q of this.gels) { if (q.dead || V.done.has(q) || (q.cam && !st.see)) continue; const d = d2(q.x, q.y, x, y); if (d < bd || (d === bd && b && q.id < b.id)) { bd = d; b = q; } } if (!b) return;
      V.n--; V.done.add(b); const dt = this.fly ? 5 : 0; this.emit('hops', { t, x, y, g: b, dt, gr: st.gr, n: p.k }); this.later(dt, { now: 1, t, f: 'kies', st, g: b, res: 0, k: p.k + 1, V });
    }
  },

  // Honigsammler: nimmt zuerst Gelees ohne Honig. Klebt schon alles, spart er sich den Wurf.
  honigwurf(t, st) {
    const T = this.tick, rest = st.h.t * (st.halt?.bern ? .7 : .35), skip = { has: g => g.hon > T + rest || (!st.h.gross && !st.h.zaeh && big(g) > 0) || g.bern > T }, g = this.target(t, st.R, skip); if (!g || skip.has(g)) return false;
    this.pause(t, st.I); t.dir = Math.atan2(g.y - t.y, g.x - t.x); t.cnt++; const dt = this.fly ? tk(BAL.lob) : 0, s = this.lead(g, dt), p = this.P.at(s, {}); this.emit('klecks', { t, x: p.x, y: p.y, dt, sauer: st.saeure?.D || 0 }); this.later(dt, { now: 1, t, f: 'klecks', st, g, s, x: p.x, y: p.y }); return true;
  },
  klecks({ t, st, g, s, x, y }) {
    this.emit('kleckst', { x, y, F: st.F, sauer: st.saeure?.D || 0, bern: st.halt?.bern }); for (const q of this.area(x, y, st.F, st.Z, g, null, st)) this.kleb(t, st, q);
    if (st.pf) { const L = this.pfu.filter(p => p.t === t); if (L.length >= st.pf.max) { L[0].bis = 0; this.pfu = this.pfu.filter(p => p.bis); } const p = { id: this.nextId++, t, s, x, y, F: st.pf.F, sauer: st.saeure?.D || 0, bis: this.tick + st.pf.t, dur: st.pf.t }; this.pfu.push(p); this.emit('pfuetze', { p }); }
  },
  kleb(t, st, g, leicht) {
    if (g.dead) return; const T = this.tick, B = big(g); if (B && !st.h.gross) { if (st.h.zaeh) { g.hon = Math.max(g.hon || 0, T + st.h.t); this.slow(g, { f: st.h.f, t: st.h.t }); } return; } g.hon = Math.max(g.hon || 0, T + st.h.t); g.sauer = st.saeure ? 1 : g.sauer || 0; if (!B || st.h.f > .4 || st.h.zaeh) this.slow(g, { f: st.h.f, t: st.h.t });
    const A = st.saeure; if (A) { if (A.peel) this.peel(g); const neu = !(g.szT > T); g.szT = Math.max(g.szT || 0, T + st.h.t); if (neu || A.D > g.szA.D) g.szA = A; g.szV = t; if (neu) this.later(A.gap, { t, f: 'saeure', g }); }
    const K = st.halt; if (!K || leicht) return; t.kleb = (t.kleb || 0) + 1; if (t.kleb % K.jede) return;
    if (B) { if (!K.gross || g.c > 14 || g.hkT > T) return; g.hkT = T + K.gross * 3; g.stopT = Math.max(g.stopT, T + K.gross); if (K.bern) g.bern = T + K.gross; g.harz = g.stopT; } else { if (K.bern) { g.stopT = Math.max(g.stopT, T + K.t); g.guardT = g.stopT + tk(.6); g.bern = g.stopT; } else this.stop(g, K.t, K.t); g.harz = g.stopT; } this.emit('harz', { g, bern: K.bern });
  },

  // Blitzschamane: der Blitz trifft sofort, jeder n-te Schuss ist eine Kugel
  wut(t) { const K = t.st.wut; return !K ? 0 : Math.min(K.max, this.gels.length * K.je) + (K.trotz ? Math.min(1, this.rl * .06) : 0); },
  kette(t, st, g) {
    t.cnt++; const K = st.kug; if (K && t.cnt % K.jede === 0) { this.emit('kugelt', { t, g }); for (let i = 0; i < K.n; i++) { const s = Math.min(this.P.bis(g.s), g.s + 14 + i * 34), r = { t, D: K.D + (t.sturm || 0), dt: K.dt, bx: K.bx, Z: K.Z, add: 0, s, end: Math.max(this.P.von(g.s), s - K.weit), v: K.v, hit: new Set(), kugel: st.kug.n >= 5 ? 2 : 1, id: this.seq++ }; this.rolls.push(r); this.emit('roll', { r }); } }
    const L = [{ x: t.x, y: t.y }], done = new Set(), D = Math.min(Math.max(25, st.D), st.D + (st.sturm ? t.sturm || 0 : 0)) + (st.wut?.trotz ? Math.min(3, this.rl / 5 | 0) : 0); let m = g;
    for (let i = 0; i < st.n && m; i++) { const x = m.x, y = m.y; L.push({ x, y }); done.add(m); this.hit(m, D, t, { by: 'blitz', dt: st.dt, bx: st.bx }); m = null; let bd = st.d ** 2; for (const q of this.gels) { if (q.dead || done.has(q) || (q.cam && !st.see)) continue; const d = d2(q.x, q.y, x, y); if (d < bd) { bd = d; m = q; } } }
    this.emit('kette', { t, L, z: st.sturm ? 3 : t.tiers[2] >= 3 ? 2 : t.tiers[0] >= 4 ? 1 : 0 });
  },
  wolken(t, T) {
    const K = t.st.wolke; if (!t.wk || t.wk.length !== K.n) t.wk = Array.from({ length: K.n }, (_, i) => ({ x: t.x + (i - (K.n - 1) / 2) * 46, y: t.y - 26, z: tk(.3) + i * 9, g: null })); const used = new Set();
    for (const W of t.wk) {
      if (K.folgt) { if (!W.g || W.g.dead || W.g.leak || !this.gels.includes(W.g)) W.g = this.dense(used, K.F); if (W.g) { used.add(W.g); const dx = W.g.x - W.x, dy = W.g.y - W.y, l = Math.hypot(dx, dy) || 1, v = Math.min(l, 330 / HZ); W.x += dx / l * v; W.y += dy / l * v; } }
      if (--W.z > 0) continue; let g; if (K.folgt) { g = W.g && d2(W.g.x, W.g.y, W.x, W.y) < 60 * 60 ? W.g : null; W.g = null; } else g = this.target(t, t.st.R * 1.15, null, t.mode, ALLE); if (!g || g.dead) { W.z = 4; continue; }
      W.z = Math.max(4, Math.round(K.gap / (1 + this.eile(t)))); this.emit('einschlag', { t, x: g.x, y: g.y, wx: W.x, wy: W.y, F: K.F, n: K.n }); for (const q of this.area(g.x, g.y, K.F, K.Z, g, null, ALLE)) this.hit(q, K.D, t, { by: 'blitz', dt: 0, bx: K.bx }); this.sweep();
    }
  },

  // Braumeister: Fläschchen, Stärkung, Kessel, Frösche und Gold
  flasche(t, st, g, i) {
    t.cnt++; const dt = this.fly ? tk(BAL.lob) : 0, s = this.lead(g, dt), p = this.P.at(s, {}), f = st.frosch && t.cnt % st.frosch === 0; this.emit('flasche', { t, x: p.x, y: p.y, dt, i, art: f ? 'frosch' : st.gold ? 'gold' : st.kessel ? 'gruen' : 'rot' }); this.later(dt, { now: 1, t, f: 'flasche', st, g, x: p.x, y: p.y, frosch: f, zwei: st.zwei && t.cnt % st.zwei === 0 ? 1 : 0 });
  },
  spritz({ t, st, g, x, y, frosch, zwei }) {
    if (zwei) this.later(tk(.28), { t, f: 'flasche', st, g, x, y, frosch: false });
    this.emit('spritz', { x, y, F: st.F, art: frosch ? 'frosch' : st.gold ? 'gold' : st.kessel ? 'gruen' : 'rot' });
    if (frosch) { const L = this.area(x, y, st.F + 30, 60, g, null, ALLE).filter(q => !big(q) && !q.zug).sort((a, b) => b.c - a.c || byProg(a, b)); if (L[0]) { const q = L[0], c = q.c; this.schluck(q, t); this.emit('quak', { x: q.x, y: q.y, c }); } }
    for (const q of this.area(x, y, st.F, st.Z, g, null, st)) { if (st.loest) { this.peel(q); if (q.c === 10) this.hit(q, q.hp, t, { by: 'hitze', dt: 0 }); } if (st.gold && !q.dead) { q.gold = t; q.goldG = st.gold.gross; } this.hit(q, st.D, t, { by: 'hitze', dt: st.dt, bx: st.bx }); }
  },
  // Platzt ein vergoldetes Gelee ganz oder verliert seine Hülle, zahlt es extra
  zahlt(g, c) { const t = g.gold; if (!this.towers.includes(t)) return; const B = GELS[c].big || 0; if (B) { g.gold = null; if (g.goldG) { const m = this.verdient(t, 40 * B * B); this.emit('goldig', { x: g.x, y: g.y, m }); } } else { g.gold = null; t.goldn = (t.goldn || 0) + 1; this.verdient(t, 1); if (t.goldn % 6 === 0) this.emit('goldig', { x: g.x, y: g.y, m: 6, klein: 1 }); } },
  brauen(t, T) {
    const st = t.st, K = st.trank, Q = st.kessel, P = st.stein;
    if (K && !K.immer && (t.trz = (t.trz || 0) - 1) <= 0) { const L = this.towers.filter(o => o !== t && !(o.st.ruhig && o.st.kind !== 'falle') && !(o.trank > T + 5) && d2(o.x, o.y, t.x, t.y) <= st.R ** 2).sort((a, b) => (a.trankN || 0) - (b.trankN || 0) || b.paid - a.paid || a.id - b.id).slice(0, K.n); t.trz = L.length ? K.gap : 10; for (const o of L) { o.trank = T + K.t; o.trk = K; o.trankN = (o.trankN || 0) + 1; this.setze(o); this.emit('trank', { t, o, dur: K.t }); } }
    if (Q && (t.kz = (t.kz || 0) - 1) <= 0) { const L = this.inRange(t.x, t.y, st.R * .85, st, t).sort(byProg).slice(0, Q.Z); t.kz = L.length ? Math.max(4, Math.round(Q.gap / (1 + this.eile(t)))) : 5; if (L.length) { this.emit('blub', { t, L: L.map(g => ({ x: g.x, y: g.y })) }); for (const g of L) this.hit(g, Q.D, t, { by: 'hitze', dt: H }); this.sweep(); } }
    if (P && (t.stz = (t.stz ?? P.gap) - 1) <= 0) { let m = null; for (const g of this.gels) if (!g.dead && big(g) && g.c <= P.max && !g.zug && (!m || g.c > m.c || (g.c === m.c && vor(g) > vor(m)))) m = g; if (m) { t.stz = P.gap; const x = m.x, y = m.y, c = m.c; this.schluck(m, t); const n = this.verdient(t, P.m); this.emit('vergoldet', { t, x, y, c, m: n }); this.sweep(); } else t.stz = 5; }
  },

  // Rankenflüsterer: Dornen im Fächer. Jede Dorne sucht sich ein Gelee in Schussrichtung.
  stechen(t, st, g) {
    t.cnt++; const a0 = t.dir, L = this.inRange(t.x, t.y, st.R, st, t).filter(q => Math.abs(ang(Math.atan2(q.y - t.y, q.x - t.x) - a0)) < (st.n > 3 ? .75 : .4)).sort((a, b) => (b === g) - (a === g) || byProg(a, b)), Z = [], frei = L.filter(q => q === g || q.res < this.left(q)); let k = 0;
    for (let i = 0; i < st.n; i++) { const F = frei.length ? frei : L, q = F[k++ % F.length], r = Math.floor((k - 1) / F.length); if (r >= (big(q) ? 3 : 1)) { Z.push({ a: a0 + (i - (st.n - 1) / 2) * (st.n > 3 ? .2 : .22), dt: Math.ceil(st.R / 900 * HZ) }); continue; } const dt = this.fly ? Math.max(2, Math.ceil(Math.hypot(q.x - t.x, q.y - t.y) / 950 * HZ)) : 0, res = Math.min(this.left(q), st.D); q.res += res; Z.push({ g: q, dt }); this.later(dt, { now: 1, t, f: 'nut', st, g: q, add: 0, res }); }
    this.emit('faecher', { t, Z, bl: st.open ? 1 : 0 });
  },
  // Dornenhecken stehen auf dem Weg im Umkreis und stechen, bis sie verwelken
  hecken(t, T) {
    const K = t.st.hecke; if (!t.hk || t.hk.length !== K.n || t.hk.R !== t.st.R) { const L = this.strecke(t), alt = t.hk; if (!L.length) return; t.hk = Array.from({ length: K.n }, (_, i) => { const s = L[Math.min(L.length - 1, Math.floor(L.length * (i + .5) / K.n))], q = this.P.at(s, {}); return { id: this.seq++, s, x: q.x, y: q.y, n: K.stiche, z: 0, ab: T, L: K.L, gr: t.tiers[0] }; }); t.hk.R = t.st.R; this.emit('hecke', { t, alt }); }
    for (const h of t.hk) {
      if (h.n <= 0) { if (T >= h.ab) { h.n = K.stiche; this.emit('waechst', { t, h }); } else continue; } if (--h.z > 0) continue; h.z = Math.max(4, Math.round(K.gap / (1 + this.eile(t)))); let n = 0;
      for (const g of this.gels) { if (g.dead || h.n <= 0 || g.zug?.luft || Math.abs(this.P.kan(g.s) - this.P.kan(h.s)) > h.L + big(g) * 14) continue; h.n--; n++; this.hit(g, K.D, t, { by: 'dorn', dt: 0, bx: K.bx }); } if (n) this.emit('sticht', { h }); if (h.n <= 0) { h.ab = T + K.nach; this.emit('welkt', { h }); } this.sweep();
    }
  },
  // Würgeranken: packen das stärkste Gelee und drücken es platt. Große Brocken brauchen viel länger.
  greifen(t, T) {
    const K = t.st.greif, G = t.gr ||= []; if (G.length !== K.n) { while (G.length < K.n) G.push({ g: null, bis: 0, ab: T + G.length * 8 }); G.length = K.n; }
    for (const A of G) {
      if (A.g) { const g = A.g; if (g.dead || g.leak || g.tief || g.zug) { A.g = null; A.ab = T + K.frei; continue; } if (T < A.bis) continue; const c = g.c; g.fest = 0; this.emit('drueckt', { t, x: g.x, y: g.y, c }); this.schluck(g, t); A.g = null; A.ab = T + K.frei; this.sweep(); continue; }
      if (T < A.ab) continue; let m = null; for (const g of this.inRange(t.x, t.y, t.st.R + 20, ALLE, t)) if (g.c <= K.max && !g.zug && !(g.fest > T) && (!m || g.c > m.c || (g.c === m.c && vor(g) > vor(m)))) m = g; if (!m) { A.ab = T + 5; continue; }
      const f = 1 / (1 + this.eile(t)); A.g = m; A.bis = T + Math.max(6, Math.round((big(m) === 2 ? tk(6) : big(m) ? tk(2.2) : K.t) * f)); m.fest = A.bis; m.stopT = Math.max(m.stopT, A.bis); m.guardT = Math.max(m.guardT, A.bis); this.emit('packt', { t, g: m, dur: A.bis - T });
    }
  },

  // Titan-Gorilla: Kraftwelle oder Sonnenstrahl durch die ganze Reihe
  titan(t, st, g, i) {
    t.cnt++; const a = t.dir + (st.shots.length > 1 ? (i ? .1 : -.1) : 0), ux = Math.cos(a), uy = Math.sin(a), hits = []; for (const q of this.inRange(t.x, t.y, st.R + 10, st, t)) { const dx = q.x - t.x, dy = q.y - t.y, al = dx * ux + dy * uy; if (q === g || (al > 0 && Math.abs(dx * uy - dy * ux) <= st.w + big(q) * 14)) hits.push([al, q]); }
    hits.sort((p, q) => p[0] - q[0] || p[1].id - q[1].id); const L = hits.slice(0, st.Z), V = st.strahl ? 2600 : 1250; this.emit('kraft', { t, a, R: L.length >= st.Z ? L[L.length - 1][0] : st.R, w: st.w, V, h: t.cnt & 1, art: st.strahl ? 2 + st.strahl : t.tiers[0] >= 3 ? 2 : t.tiers[0] >= 1 ? 1 : t.tiers[2] >= 3 ? 5 : 0 });
    for (const [al, q] of L) { const dt = this.fly ? Math.max(1, Math.ceil(al / V * HZ)) : 0, res = Math.min(this.left(q), st.D); q.res += res; this.later(dt, { now: 1, t, f: 'welt', st, g: q, res }); }
  },
  // Raketenfäuste fliegen hin und zurück und treffen beide Male
  faeuste(t, T) {
    const K = t.st.faust, wild = t.rage > T; t.fz = (t.fz ?? tk(.4)) - (wild ? 3 : 1); if (t.fz > 0) return; const used = new Set(), n0 = this.faust.length; for (let i = 0; i < K.n; i++) { const g = this.target(t, K.R, used, i % 2 ? 'strong' : t.mode); if (!g || used.has(g)) break; used.add(g); const a = Math.atan2(g.y - t.y, g.x - t.x); this.faust.push({ id: this.seq++, t, x: t.x, y: t.y, ux: Math.cos(a), uy: Math.sin(a), r: 0, dir: 1, hit: new Set(), knall: wild && K.F ? 1 : 0, i }); }
    if (this.faust.length > n0) { t.fz = Math.max(6, Math.round(K.gap / (1 + this.eile(t)))); this.emit('faust', { t, L: this.faust.slice(n0) }); } else t.fz = 5;
  },
  fliegen() {
    for (const f of this.faust) {
      const t = f.t, K = t.st.faust; if (!K) { f.weg = 1; continue; } f.r += f.dir * K.v / HZ; if (f.dir > 0 && f.r >= K.R) { f.dir = -1; f.hit.clear(); if (f.knall) this.knallt(f, K); } if (f.r <= 0) { f.weg = 1; continue; } f.x = t.x + f.ux * f.r; f.y = t.y + f.uy * f.r;
      for (const g of this.gels) { if (g.dead || f.hit.has(g) || (g.cam && !t.st.see) || d2(g.x, g.y, f.x, f.y) > (K.w + big(g) * 14) ** 2) continue; const erst = !f.hit.size; f.hit.add(g); this.hit(g, K.D, t, { by: 'faust', dt: K.dt, bx: K.bx }); if (f.knall && erst) this.knallt(f, K); }
    }
    if (this.faust.some(f => f.weg)) this.faust = this.faust.filter(f => !f.weg); this.sweep();
  },
  knallt(f, K) { this.emit('boom', { x: f.x, y: f.y, F: K.F, art: 'faust', size: 3, by: 'titan' }); for (const q of this.area(f.x, f.y, K.F, 18, null, null, ALLE)) this.hit(q, K.D, f.t, { by: 'knall', dt: 0, bx: K.bx / 2 }); },
  // Nachtwächter: schiebt jedes Gelee vor dem Ausgang einmal zurück
  waechter(K, t) { for (const g of this.gels) if (!g.dead && !g.nw && !g.zug && !big(g) && this.lose(g) && g.s > this.P.bis(g.s) - K.vor) { g.nw = 1; const a = this.P.von(g.s), l = this.P.bis(g.s) - a; this.emit('zurueck', { t, g, x: g.x, y: g.y }); this.zieh(g, Math.max(a, g.s - l * K.d), 1100, 0); } },
  // König der Nacht: ein durchgekommenes Gelee beginnt noch einmal von vorn, jedes nur einmal. Liefert true, wenn es gerettet ist.
  heim(g) { if (!this.nacht || g.nh) return false; g.nh = 1; g.s = this.P.von(g.s); g.rk = 0; this.emit('heim', { g, x: g.x, y: g.y, t: this.nacht }); this.P.at(g.s, g); return true; },
  retten(n) { if (!this.rett) return n; const a = Math.min(n, this.rett); this.rett -= a; this.emit('rettung', { n: a, rest: this.rett }); return n - a; },

  // ───── Rundenlauf ─────
  wStart() { this.rl = 0; this.rett = this.towers.reduce((s, t) => s + (t.st.rette || 0), 0); for (const t of this.towers) { t.trz = tk(.6) + (t.id % 5) * 3; t.kz = tk(.3); t.stz = t.st.stein ? tk(4) : undefined; t.fz = tk(.4); t.bz = tk(.4); } },
  wStep(T) {
    this.nacht = null; for (const t of this.towers) { const K = t.st; if (t.trank && t.trank <= T) { t.trank = 0; t.trk = null; this.setze(t); } if (!K) continue; if (K.wolke) this.wolken(t, T); else if (K.kind === 'flasche') this.brauen(t, T); if (K.hecke) this.hecken(t, T); if (K.greif) this.greifen(t, T); if (K.faust) this.faeuste(t, T); if (K.tor) this.waechter(K.tor, t); if (K.heim) this.nacht = t; if (K.bien) this.bienen(t, T); }
    if (this.faust.length) this.fliegen(); if (this.kug.length) this.kugeln(T);
    if (this.pfu.length) { if (this.pfu.some(p => p.bis <= T)) this.pfu = this.pfu.filter(p => p.bis > T); if (T % 8 === 0) for (const p of this.pfu) for (const g of this.gels) if (!g.dead && !(g.hon > T + p.t.st.h.t * .5) && d2(g.x, g.y, p.x, p.y) <= p.F * p.F) this.kleb(p.t, p.t.st, g, 1); }
    const R = this.hreg; if (R) { if (R.bis <= T) this.hreg = null; else if (R.D && (T - R.ab) % HZ === 0) { for (const g of this.gels.slice()) this.hit(g, R.D, R.t, { by: 'honig', dt: 0, bx: 3, dot: 1 }); this.sweep(); } }
    const W = this.wurz; if (W) { if (W.bis <= T) { this.wurz = null; for (const g of this.gels) g.guardT = Math.max(g.guardT, T + tk(.6)); } else { for (const g of this.gels) if (!g.zug) g.stopT = Math.max(g.stopT, T + 2); if (W.D && (T - W.ab) % HZ === 0) { for (const g of this.gels.slice()) this.hit(g, W.D, W.t, { by: 'dorn', dt: 0, bx: 5, dot: 1 }); this.sweep(); } } }
    if (this.fro) { let n = 0; for (const g of this.gels) if (g.frosch > T && !g.zug && !g.dead) { n++; g.stopT = Math.max(g.stopT, T + 1); if (!(g.stopT > T + 1) && this.lose(g)) this.push(g, 58 / HZ); } if (!n) this.fro = 0; }
  },
  // Bienen suchen sich überall Gelees ohne Honig
  bienen(t, T) {
    const K = t.st.bien; if ((t.bz = (t.bz || 0) - 1) > 0) return; t.bz = Math.max(5, Math.round(K.gap / (1 + this.eile(t)))); const L = this.gels.filter(g => !g.dead).sort((a, b) => (a.hon > T ? 1 : 0) - (b.hon > T ? 1 : 0) || byProg(a, b)).slice(0, K.n); if (!L.length) return;
    this.emit('biene', { t, L }); for (const g of L) { this.kleb(t, t.st, g, 1); this.hit(g, K.D, t, { by: 'biene', dt: 0, bx: K.bx }); } this.sweep();
  },
  kugeln(T) {
    for (const k of this.kug) { if (T >= k.bis) { k.weg = 1; continue; } if (T < k.ab) continue; const a = this.P.von(k.s), b = this.P.bis(k.s); k.s += k.dir * 560 / HZ; if (k.s >= b) { k.s = b; k.dir = -1; } else if (k.s <= a) { k.s = a; k.dir = 1; } this.P.at(k.s, k); for (const g of this.gels) { if (g.dead || Math.abs(this.P.auf(g.s, k.s) - k.s) > 16 + big(g) * 12 || k.hit.get(g) > T) continue; k.hit.set(g, T + tk(.6)); this.hit(g, k.D, k.t, { by: 'blitz', dt: 0, bx: 3 }); } }
    if (this.kug.some(k => k.weg)) this.kug = this.kug.filter(k => !k.weg); this.sweep();
  },
  // Verzögerte Treffer. Liefert true, wenn der Eintrag hierher gehört.
  wExec(p) {
    const { t, g, st } = p; if (p.f === 'wald') this.wSchuss(p); else if (p.f === 'kies') this.kiesTrifft(p); else if (p.f === 'klecks') this.klecks(p); else if (p.f === 'flasche') this.spritz(p);
    else if (p.f === 'welt') { this.unreserve(p); if (!g.dead && !g.leak) this.hit(g, st.D, t, { by: 'welt', dt: st.dt, bx: st.bx }); }
    else if (p.f === 'saeure') { if (g.dead || g.leak || g.tief || !(g.szT >= this.tick)) return true; const A = g.szA; this.hit(g, A.D, g.szV || t, { by: 'saeure', dt: 0, bx: A.bx, dot: 1 }); if (!g.dead && g.szT >= this.tick + A.gap) this.later(A.gap, { t, f: 'saeure', g }); else g.szT = 0; }
    else return false; return true;
  },
  // Runde vorbei: alles wegräumen, der Sturmgeist lernt dazu
  wEnde() {
    this.pfu = []; this.kug = []; this.faust = []; this.hreg = this.wurz = this.nacht = null; this.fro = 0; this.rl = 0; this.rett = 0; let neu = false; for (const t of this.towers) { t.wk = t.hk = t.gr = null; t.kleb = 0; t.trankN = 0; if (t.trank) { t.trank = 0; t.trk = null; neu = true; } if (t.st.sturm && this.phase === 'fight') t.sturm = Math.min(t.st.sturm - t.st.D, (t.sturm || 0) + 1); } if (neu) this.alle();
  },
  wWeg(t) { this.pfu = this.pfu.filter(p => p.t !== t); this.kug = this.kug.filter(p => p.t !== t); this.faust = this.faust.filter(p => p.t !== t); for (const g of this.gels) if (g.szV === t) g.szT = 0; if (this.hreg?.t === t) this.hreg.t = null; if (this.nacht === t) this.nacht = null; for (const A of t.gr || []) if (A.g) { A.g.fest = 0; A.g.stopT = Math.min(A.g.stopT, this.tick); } },

  // Was Nachbarn dazugeben: Ewiges Fass, Schluck vom Braumeister und Duft der Blüten. Von mehreren zählt je Art der stärkste. Liefert [schneller, mehr Schichten, mehr Ziele]
  schluckt(t) {
    let e = 0, m = 0, Z = 0, de = 0, dm = 0; const P = t.trank > this.tick ? t.trk : null; if (P) { e = P.eil; m = P.mehr; Z = P.Z; }
    for (const o of this.towers) { if (o === t) continue; const K = o.st?.trank, D = o.st?.duft; if (!(K?.immer) && !D) continue; if (d2(o.x, o.y, t.x, t.y) > o.st.R ** 2) continue; if (K?.immer) { e = Math.max(e, K.eil); m = Math.max(m, K.mehr); Z = Math.max(Z, K.Z); } if (D) { de = Math.max(de, D.eil); dm = Math.max(dm, D.mehr); } }
    return [e + de, m + dm, Z];
  },

  // ───── Fähigkeiten ─────
  wAbil(id, t, P) {
    const T = this.tick; if (id === 'hagel') { const st = { D: P.D, first: 0, bx: 1, see: true, dt: 0, sec: null, quer: 1 }; for (let i = 0; i < P.n; i++) this.later(tk(.12) + tk(i * P.gap), { t, f: 'regen', st, i }); return true; }
    if (id === 'honigr') { this.hreg = { t, ab: T, bis: Math.max(this.hreg?.bis || 0, T + tk(P.t)), f: P.f, fb: P.fb, D: P.D }; return true; }
    if (id === 'tanzk') { const A = this.P.ab; for (let i = 0; i < P.n; i++) { const a = A[i % A.length], l = this.P.bis(a) - a, k = { id: this.seq++, t, s: a + l * ((i * .618) % 1), dir: i % 2 ? 1 : -1, ab: T + 4 + i * 3, bis: T + tk(P.t), D: P.D, hit: new Map(), gold: P.n > 5 ? 1 : 0 }; this.P.at(k.s, k); this.kug.push(k); } return true; }
    if (id === 'frosch') { const L = this.gels.filter(g => !g.dead && !big(g) && !g.zug).sort((a, b) => b.c - a.c || byProg(a, b)).slice(0, P.n); if (!L.length) { t.cd = 0; return false; } const u = T + tk(P.t); for (const g of L) { g.frosch = u; g.cam = g.wt = false; g.re = false; g.stopT = Math.min(g.stopT, T); } this.fro = 1; this.emit('froesche', { t, L }); return true; }
    if (id === 'wurzel') { this.wurz = { t, ab: T, bis: T + tk(P.t) + (this.hat('m31') ? tk(.5) : 0), D: P.D }; for (const g of this.gels) if (!g.zug) g.stopT = Math.max(g.stopT, T + 2); return true; }
    if (id === 'druck') { t.rage = T + tk(P.t); t.cool = Math.min(t.cool, 1); return true; }
  },
};

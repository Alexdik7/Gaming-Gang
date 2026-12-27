// Regeln von Glimmer, Rollo Walze und Mimi Schlummer. Wird in world.js in die Klasse World gemischt, aufgerufen aus helden3.js.
// Am Held: t.sw = fliegende Schwärme, t.lsw Leuchtschwarm bis, t.trz Zähler der Traumblasen. An der Partie: w.hell „Licht an“ bis, w.wir irgendwer läuft verwirrt bis.
// Am Gelee: g.schlaf schläft bis (nur fürs Bild, stehen tut es über stopT), g.wirr läuft zurück bis, g.wv Tempo dabei.
import { GELS, tk, HZ } from '../config.js';
import { vor } from '../data/map.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
const big = g => !!GELS[g.c].big;
export const NEU4 = ['glimmer', 'rollo', 'mimi'];

export const helden4 = {
  // ───── Glimmer ───── Jeder Schwarm sucht sich ein eigenes Gelee, fliegt hinterher und sticht, solange es da ist. Nur Quadratwurzeln, damit alle Handys dasselbe rechnen
  schwaerme(t, T) {
    const st = t.st, K = st.sw, S = t.sw ||= [], v = K.v / HZ, weit = (st.R + 50) ** 2; while (S.length < K.n) S.push({ id: S.length, x: t.x, y: t.y, g: null, z: 0 }); S.length = K.n;
    for (const b of S) {
      if (b.z > 0) b.z--; let g = b.g; if (g && (g.dead || g.leak || g.tief || (g.cam && !st.see) || d2(g.x, g.y, t.x, t.y) > weit)) g = b.g = null; if (!g && (T + b.id) % 3 === 0) g = b.g = this.target(t, st.R, new Set(S.map(o => o.g)));
      const zx = g ? g.x : t.x, zy = g ? g.y : t.y, dx = zx - b.x, dy = zy - b.y, l = Math.sqrt(dx * dx + dy * dy); if (l > v) { b.x += dx / l * v; b.y += dy / l * v; } else { b.x = zx; b.y = zy; }
      if (!g || b.z > 0 || l > v + 14) continue; b.z = Math.max(3, Math.round(st.I / (1 + this.eile(t)))); this.emit('gstich', { t, b, x: g.x, y: g.y });
      for (const q of this.area(g.x, g.y, K.F, K.Z, g, null, st)) { if (q.cam) this.leuchtet(q, K); const no = this.imm(q, st.dt) && !this.offen(t); this.hit(q, st.D, t, { by: 'glimmer', dt: st.dt, bx: st.bx }); if (st.slow && !no && !q.dead) this.slow(q, st.slow); }
    }
  },
  leuchtet(g, K) { if (!K.ewig) return this.entlarven(g, K.ent); g.cam = false; g.wt = 0; this.emit('entlarvt', { g, x: g.x, y: g.y, dur: tk(1) }); },
  schwirrt(t) { const D = t.lvl >= 20 ? 4 : t.lvl >= 15 ? 2 : 1; for (const g of this.gels.slice()) this.hit(g, D, t, { by: 'glimmer', dt: 0, bx: 4, dot: 1 }); this.sweep(); },

  // ───── Mimi Schlummer ───── Nach dem Platzen: Kleine schlafen ein, jede vierte Blase verwirrt sie, Brocken werden müde
  traeumen(t, st, x, y) {
    const K = st.traum, W = K.jeder > 0 && (t.trz = (t.trz || 0) + 1) % K.jeder === 0; this.emit('traum', { t, x, y, F: st.sec.F, W });
    for (const q of this.area(x, y, st.sec.F, st.sec.n + 1, null, null, st)) { if (big(q)) { if (K.fb) this.fessel(q, K.fb, tk(1.8)); continue; } if (this.imm(q, st.dt) && !this.offen(t)) continue; if (W) this.wirren(q, tk(1.4), GELS[q.c].v * this.vf * .8); else { const s = q.stopT; this.stop(q, K.t, K.t); if (q.stopT !== s) this.schlaeft(q, K.doppelt); } }
  },
  schlaeft(g, doppelt) { g.schlaf = g.stopT; if (doppelt) g.angst = Math.max(g.angst || 0, g.stopT); },
  wirren(g, dur, v) { if (g.dead || g.zug || g.tief) return; g.wirr = Math.max(g.wirr || 0, this.tick + dur); g.wv = v; this.wir = Math.max(this.wir, g.wirr); },
  verwirrte(T) { for (const g of this.gels) if (g.wirr > T && !g.zug && !g.dead) { const frei = !(g.stopT > T + 1); g.stopT = Math.max(g.stopT, T + 1); if (frei && this.lose(g)) this.push(g, g.wv / HZ, true); } },

  oAbil(id, t, L) {
    const T = this.tick;
    if (id === 'lichtan') { const dur = tk(L >= 14 ? 18 : 12); this.hell = Math.max(this.hell, T + dur); this.emit('laterne', { t, dur }); return true; }
    if (id === 'schwarm') { t.lsw = T + tk(L >= 17 ? 12 : 8); this.emit('lschwarm', { t }); return true; }
    if (id === 'volldampf') { t.rage = T + tk(L >= 14 ? 12 : 8); t.cool = Math.min(t.cool, 1); return true; }
    if (id === 'plattm') { this.vonHinten({ t, D: L >= 17 ? 50 : 20, bx: 10, v: 330, big: 13, walze: 1 }); return true; }
    if (id === 'schlaflied') { const dur = tk(L >= 14 ? 8 : 5); this.emit('schlaflied', { t, R: t.st.R, dur }); for (const g of this.inRange(t.x, t.y, t.st.R)) if (!big(g) && !g.zug) { g.stopT = Math.max(g.stopT, T + dur); g.guardT = Math.max(g.guardT, g.stopT + tk(.6)); this.schlaeft(g, L >= 16); } return true; }
    if (id === 'wandler') { const L2 = this.gels.filter(g => !g.dead && !g.zug).sort((a, b) => b.c - a.c || this.left(b) - this.left(a) || vor(b) - vor(a) || a.id - b.id).slice(0, L >= 17 ? 3 : 1); for (const g of L2) { g.stopT = Math.min(g.stopT, T); this.wirren(g, tk(6), Math.max(48, GELS[g.c].v * this.vf * .8)); } this.emit('wandler', { t, L: L2, dur: tk(6) }); return L2.length > 0; }
    return false;
  },
  oStep(T) {
    if (this.hell > T) for (const g of this.gels) if (g.cam && !g.dead) this.entlarven(g, this.hell - T);
    for (const t of this.helden()) if (t.type === 'glimmer') { this.schwaerme(t, T); if (t.lsw > T && (t.lsw - T) % tk(.5) === 0) this.schwirrt(t); this.sweep(); }
    if (this.wir > T) this.verwirrte(T);
  },
  oEnde() { this.hell = this.wir = 0; for (const t of this.helden()) { t.sw = null; t.lsw = t.trz = 0; } },
};

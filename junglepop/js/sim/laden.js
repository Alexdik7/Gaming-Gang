// Regeln von Mambo und Echo. Wird in world.js in die Klasse World gemischt.
// t.ding = { ware: letzte Runde (0 = für immer) }, t.bas = Geschenk vom Fliegenden Basar, h.verk = { ware: [Runden der Verkäufe] }
import { GELS, tk } from '../config.js';
import { WARE, WAREN, BASAR, AMULETT, ANGEBOT } from '../data/laden.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), WEIT = 1000;

export const laden = {
  mambo() { const h = this.hero(); return h?.type === 'mambo' ? h : null; }, echo() { const h = this.hero(); return h?.type === 'echo' ? h : null; },
  // ───── Laden ─────
  offenW(k) { const h = this.mambo(); return !!h && h.lvl >= WARE[k].lvl; },
  wPreis(k) { const l = this.mambo()?.lvl || 1; return Math.round(this.price(WARE[k].c) * (l >= 20 ? .5 : l >= 13 ? .9 : 1) / 5) * 5; },
  vorrat(k) { const L = this.mambo()?.verk?.[k] || []; return WARE[k].n - L.filter(r => this.round - r < WARE[k].nach).length; },
  // In welcher Runde kommt das nächste Stück?
  wann(k) { const W = WARE[k], L = (this.mambo()?.verk?.[k] || []).filter(r => this.round - r < W.nach); return L.length ? Math.min(...L) + W.nach : this.round; },
  // Warum geht es nicht? '' = kaufbar. o = Affe, der den Gegenstand bekommen soll (oder keiner)
  wBlock(k, o) {
    const W = WARE[k]; if (!W || !this.mambo() || this.over()) return 'zu'; if (!this.offenW(k)) return `ab Level ${W.lvl}`; if (this.vorrat(k) <= 0) return 'ausverkauft';
    if (k === 'amulett' && this.amu > 0) return `schützt noch ${this.amu}`; if (k === 'kompass' && !this.towers.some(t => t.cd > 0 || t.cd2 > 0)) return 'alles bereit'; return o ? this.passt(k, o) : '';
  },
  // Nützt der Gegenstand diesem Affen? '' = ja
  passt(k, o) {
    const W = WARE[k], K = o.st; if (W.alle) return ''; if (o.ding?.[k] === 0 || o.ding?.[k] > this.round + 1) return 'Hat er schon'; if (K.ruhig && K.kind !== 'falle' && !(k === 'fern' && K.dorf)) return 'Er kämpft nicht';
    if (k === 'fern' && (K.R >= WEIT || K.kind === 'plane' || K.kind === 'mortar')) return 'Er sieht schon überall hin'; if (k === 'tinte' && K.see) return 'Er sieht sie schon'; return '';
  },
  // Laden aus der Leiste: kaufen und sofort übergeben
  c_ware({ k, auf }) {
    const W = WARE[k], o = W && !W.alle ? this.tower(auf) : null, h = this.mambo(); if (!W || (!W.alle && !o) || this.wBlock(k, o)) return false; const c = this.wPreis(k); if (this.coins < c) return false; this.coins -= c; ((h.verk ||= {})[k] ||= []).push(this.round); h.verk[k] = h.verk[k].slice(-6);
    if (k === 'amulett') this.amu = Math.round(AMULETT * this.wf()); else if (k === 'kompass') { for (const t of this.towers) { if (t.cd > 0) t.cd = 0; if (t.cd2 > 0) t.cd2 = 0; } } else { (o.ding ||= {})[k] = W.runden ? Math.max(o.ding[k] || 0, this.round - 1) + W.runden : 0; /* nachgekaufte Runden kommen obendrauf */ this.alle(); }
    this.emit('ware', { ware: k, t: h, o, c }); return true;
  },
  wf() { return this.mambo()?.lvl >= 17 ? 1.25 : 1; },   // Level 17: alles wirkt 25 % stärker
  // Was ein Affe gerade bei sich trägt
  dinge(t) { const L = t.ding ? Object.keys(t.ding) : []; if (t.bas?.bis > this.tick && !L.includes(t.bas.k)) L.push(t.bas.k); return L; },
  // Rechnet die Gegenstände in die Werte st hinein und liefert [schneller, mehr Schichten]. Läuft nach dem Kreis des Ältesten.
  trage(t, st) {
    const L = this.dinge(t); if (!L.length) return [0, 0]; const f = this.wf(); let eil = 0, mehr = 0, R = 1;
    for (const k of L) { if (k === 'stein') mehr += Math.ceil(f); else if (k === 'tee') eil += .2 * f; else if (k === 'fern') R += .15 * f; else if (k === 'brock') t.brock = (t.brock || 1) * (1 + f); else if (k === 'stiefel') { eil += .3 * f; R += .1 * f; } else if (k === 'tinte') for (const o of [st, st.speer, st.kan]) if (o) o.see = true; }
    if (R > 1 && st.R < WEIT) st.R = Math.round(st.R * R); return [eil, mehr];
  },
  // Am Ende einer Runde (this.round zählt schon weiter): Abgelaufenes ablegen
  ablauf() { let n = 0; for (const t of this.towers) if (t.ding) { for (const k in t.ding) if (t.ding[k] && t.ding[k] < this.round) { delete t.ding[k]; n++; } if (!Object.keys(t.ding).length) t.ding = null; } if (n) this.alle(); },
  // Schutzamulett: fängt verlorene Leben ab, liefert den Rest
  schuetzt(n) { if (!this.amu || !n) return n; const a = Math.min(n, this.amu); this.amu -= a; this.emit('amulett', { n: a, rest: this.amu }); return n - a; },
  // Nachlass aus dem Sonderangebot auf einen Ausbau mit Preis c
  angebot(c) { return this.ang > 0 ? c - Math.min(ANGEBOT.max, Math.round(c * ANGEBOT.f / 5) * 5) : c; },

  // ───── Fähigkeiten ─────
  lAbil(id, t, L) {
    if (id === 'angebot') { this.ang = L >= 14 ? 2 : 1; return true; }
    if (id === 'basar') { const bis = this.tick + tk(10), G = []; for (const o of this.towers) { if (o.st.ruhig && o.st.kind !== 'falle') continue; const frei = BASAR.filter(k => !o.ding || !(k in o.ding)), k = frei[((Math.imul(this.tick + o.id * 97, 2654435761) >>> 9) % (frei.length || 1))]; if (!k) continue; o.bas = { k, bis }; G.push({ o, ware: k }); } this.basT = bis; this.alle(); this.emit('geschenk', { t, G }); return true; }
    if (id === 'takt') { const u = this.tick + tk(L >= 14 ? 12 : 8), M = this.towers.filter(o => d2(o.x, o.y, t.x, t.y) <= t.st.R ** 2); for (const o of M) { this.antrieb(o, .4, u); o.cool = Math.min(o.cool, 2); } return true; }
    if (id === 'auftritt') { const D = L >= 20 ? 5 : L >= 17 ? 3 : 1, end = this.tick + tk(4); this.tanzT = end; for (let i = 0; i < 8; i++) this.later(tk(.1) + tk(i * .5), { t, f: 'tanz', D, end, i }); return true; }
  },
  // Ein Taktschlag beim Großen Auftritt: Kleine stehen durchgehend, Brocken jeden halben Schlag
  tanz(p) { const T = this.tick; for (const g of this.gels.slice()) { if (g.dead || g.zug) continue; g.stopT = Math.max(g.stopT, GELS[g.c].big ? Math.min(p.end, T + tk(.25)) : p.end); g.guardT = Math.max(g.guardT, p.end + tk(.6)); this.hit(g, p.D, p.t, { by: 'echo', dt: 0, bx: 6, direct: false }); } this.emit('tanz', { t: p.t, i: p.i }); this.sweep(); },
  // Klangwelle: trifft die vordersten Gelees im Kreis
  klangwelle(t, st) {
    const m = this.target(t, st.R); if (!m) return; t.beat++; t.dir = Math.atan2(m.y - t.y, m.x - t.x); this.emit('wave', { t, x: t.x, y: t.y, R: st.R, echo: 1 });
    for (const q of this.area(t.x, t.y, st.R, st.Z, m, null, st, t)) { const no = this.imm(q, st.dt) && !this.offen(t); this.hit(q, st.D, t, { by: 'echo', dt: st.dt, bx: st.bx }); if (no || q.dead) continue; if (st.enth) q.cam = q.wt = false; if (st.slow) this.slow(q, st.slow); }
  },
  // Spielstand
  lSave() { return { ...(this.amu ? { amu: this.amu } : {}), ...(this.ang ? { ang: this.ang } : {}) }; },
};
export { WAREN };

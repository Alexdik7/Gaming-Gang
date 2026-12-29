// Regeln der Joker. Wird in world.js in die Klasse World gemischt. jok = schon eingesetzt (im Zusammenspiel je Spieler), jl = was auf dem Weg liegt.
// Ob jemand den Joker überhaupt besitzt, weiß nur sein eigenes Gerät (js/data/erfahrung.js). Hier zählt nur, was er tut und wie oft es geht.
import { GELS, tk } from '../config.js';
import { JOKER, JOKER_MAX } from '../data/joker.js';
import { X_JOK } from '../data/expedition.js';
const NAH = 58, ENG = 30, ZUEND = tk(.17), GUSS = tk(.42), LANG = 1e12;
export const joker = {
  jokMax() { return this.regel === 'pur' ? 0 : this.x ? X_JOK : JOKER_MAX; },
  // '' = lässt sich gerade einsetzen
  jokWarum(k) {
    const J = JOKER[k]; if (!J || this.over()) return 'Geht gerade nicht'; if (!this.jokMax()) return 'Bei „Ein Leben“ nicht erlaubt'; if (this.jok.length >= this.jokMax()) return `Schon ${this.jokMax()} in dieser ${this.x ? 'Etappe' : 'Partie'}`;
    if (k === 'sack' && !this.gf) return 'Hier gibt es keine Münzen'; if (J.kampf && !this.gels.length) return 'Erst, wenn Gelees da sind'; return '';
  },
  // Nächste Stelle auf dem Weg. null = zu weit weg, im Tunnel oder schon belegt
  jokOrt(x, y) { const [d, s0] = this.P.near(x, y), s = this.P.kan(s0); if (d > NAH || this.P.unter(s) || s - this.P.von(s) < 24 || this.P.bis(s) - s < 24) return null; const q = this.P.at(s, {}); return this.jl.some(p => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < ENG * ENG) ? null : { s, x: q.x, y: q.y }; },
  c_joker({ k, x, y }) {
    if (this.jokWarum(k)) return false; const J = JOKER[k], T = this.tick, O = J.weg ? this.jokOrt(x, y) : null; if (J.weg && !O) return false; this.jok.push(k); let p = null, m = 0;
    if (J.weg) { p = { id: this.nextId++, k, s: O.s, x: O.x, y: O.y, n: J.z || 1 }; this.jl.push(p); if (k === 'guss' && this.phase === 'fight') this.guss(p); }
    else if (k === 'kasten') this.heil(J.l); else if (k === 'sack') { m = Math.round(J.m * this.gf); this.coins += m; } else if (k === 'wach') this.jwT = T + tk(J.t);
    else if (k === 'siesta') { const u = T + tk(J.t); for (const g of this.gels) { if (g.zug) continue; g.stopT = Math.max(g.stopT, u); g.guardT = Math.max(g.guardT, u + tk(.6)); } } else if (k === 'regen') this.jr = { n: J.n5, at: T + GUSS };
    this.emit('joker', { joker: k, p, m, x: p?.x, y: p?.y, wer: this.am() }); return true;
  },
  guss(p) { const J = JOKER.guss; this.zones.push({ x: p.x, y: p.y, F: J.F, f: J.f, until: LANG }); },
  jStart() { for (const p of this.jl) if (p.k === 'guss') this.guss(p); },
  jStep(T) {
    if (this.jwT && T > this.jwT) this.jwT = 0; const R = this.jr;
    if (R && T >= R.at) { const J = JOKER.regen; R.at = T + GUSS; this.emit('jregen', { n: J.n5 - R.n }); for (const g of this.gels.slice()) this.hit(g, GELS[g.c].big ? J.B : J.D, this.jt, { by: 'fels', dot: 1 }); this.sweep(); if (!--R.n) this.jr = null; }
    if (!this.jl.length) return; let leer = false;
    for (const p of this.jl) {
      if (p.k === 'guss') continue; const J = JOKER[p.k];
      if (p.los) { if (T < p.at) continue; p.at = T + ZUEND; this.emit('jknall', { x: p.x, y: p.y, F: J.F, n: J.n5 - p.los }); for (const g of this.gels.slice()) if ((g.x - p.x) ** 2 + (g.y - p.y) ** 2 <= (J.F + (GELS[g.c].big || 0) * 12) ** 2) this.hit(g, GELS[g.c].big ? J.B : J.D, this.jt, { by: 'knall', dot: 1 }); this.sweep(); if (!--p.los) { p.n = 0; leer = true; } continue; }
      for (const g of this.gels) {
        if (g.dead || g.zug?.luft) continue; const big = GELS[g.c].big || 0; if (Math.abs(this.P.kan(g.s) - p.s) > 12 + big * 10) continue; if (p.k === 'mine') { if (!big) continue; p.los = J.n5; p.at = T; break; }
        const n = big ? p.n : Math.min(p.n, this.left(g)); p.n -= n; this.hit(g, n, this.jt, { by: 'falle', dot: 1 }); if (p.n <= 0) { leer = true; break; }
      } this.sweep();
    }
    if (leer) this.jl = this.jl.filter(p => p.n > 0);
  },
  // Rundenende: Der Guss ist getrocknet, Kletten und Mine bleiben liegen
  jEnde() { this.jl = this.jl.filter(p => p.k !== 'guss' && !p.los); this.jwT = 0; this.jr = null; },
  jSave() { return this.jl.length ? { jl: this.jl.map(p => ({ id: p.id, k: p.k, s: p.s, n: p.n })) } : {}; },
  jLoad(d) { this.jl = (d.jl || []).filter(p => JOKER[p.k]?.weg).map(p => { const q = this.P.at(p.s, {}); return { ...p, x: q.x, y: q.y }; }); },
};

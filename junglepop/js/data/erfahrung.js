// Erfahrung (EP): Jede geschaffte Runde gibt eine feste Menge. Sie wird nach dem Geld verteilt, das gerade in den Affenarten steckt.
// Mit EP wird jede Stufe einmal freigeschaltet und bleibt es für immer. Helden sammeln nur ihre eigene Erfahrung.
import { TOWERS } from './towers.js';
import { FORMS } from './endformen.js';
export const epRunde = r => r <= 20 ? 20 + 20 * r : r <= 50 ? 420 + 40 * (r - 20) : 1620 + 90 * (r - 50);
const F = [.3, .7, 1.2, 2, 2.6];   // EP je Münze des Ausbaus, Stufe 1 bis 5
export const epKosten = (ty, p, n) => Math.round(TOWERS[ty].paths[p].ups[n].c * F[n] / 10) * 10;
export class Profil {
  constructor(d) { this.ep = { ...d?.ep }; this.auf = {}; for (const ty in d?.auf || {}) if (TOWERS[ty]) this.auf[ty] = [0, 1, 2].map(p => Math.min(5, Math.max(0, d.auf[ty][p] | 0))); }
  hat(ty) { return this.ep[ty] || 0; }
  stufe(ty, p) { return this.auf[ty]?.[p] || 0; }                                        // so weit ist der Pfad offen
  kosten(ty, p) { const n = this.stufe(ty, p); return n < 5 ? epKosten(ty, p, n) : 0; }   // nächste Stufe, 0 = alles offen
  kann(ty, p) { const c = this.kosten(ty, p); return c > 0 && this.hat(ty) >= c; }
  neu(ty) { return [0, 1, 2].some(p => this.kann(ty, p)); }
  lern(ty, p) { if (!TOWERS[ty] || !this.kann(ty, p)) return false; this.ep[ty] -= this.kosten(ty, p); (this.auf[ty] ||= [0, 0, 0])[p]++; return true; }
  // Runde geschafft: EP verteilen. Endformen zählen zu ihrer Art, der Held zählt nicht mit.
  runde(w) {
    const G = {}, L = {}; let sum = 0; for (const t of w.towers) if (!t.hero) { const ty = t.end ? FORMS[t.type].from : t.type; G[ty] = (G[ty] || 0) + t.paid; sum += t.paid; }
    for (const ty in G) { const n = Math.round(epRunde(w.round) * G[ty] / sum); if (n) { L[ty] = n; this.ep[ty] = this.hat(ty) + n; } } return L;
  }
  // Was in einer laufenden Partie schon steht, ist offen (Stände von vor v0.5.0)
  erbe(w) { let neu = false; const nimm = (ty, L) => { const A = this.auf[ty] ||= [0, 0, 0]; L.forEach((n, p) => { if (n > A[p]) { A[p] = n; neu = true; } }); }; for (const t of w.towers) if (t.end) nimm(FORMS[t.type].from, [5, 5, 5]); else if (!t.hero && Math.max(...t.tiers)) nimm(t.type, t.tiers); return neu; }
  alles() { for (const ty in TOWERS) this.auf[ty] = [5, 5, 5]; return this; }
  daten() { return { v: 1, ep: this.ep, auf: this.auf }; }
}

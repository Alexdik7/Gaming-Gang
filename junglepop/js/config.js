// Alle Balance-Regler an einer Stelle. Inhalte (Affen, Runden, Karte) liegen in js/data/.
export const VERSION = '0.41.0';
export const HZ = 50;                       // Simulationsschritte je Sekunde (20 ms)
export const tk = s => Math.floor(s * HZ + 0.5 + 1e-9);         // Intervalle: auf 20 ms runden, Gleichstand nach oben
export const tkMs = ms => Math.ceil(ms / (1000 / HZ) - 1e-9);   // Schwellen: erster erreichbarer Schritt

export const BAL = {
  team: [1, 1, 1, 1.3, 1.4], // zusammen spielen: Zuschlag auf gemeinsame Münzen je nach Zahl der Anwesenden, weil sich das Geld auf mehr Kassen verteilt
  coins: 650, sellBack: 0.7,
  bonus: r => 70 + 2 * r,
  payEvery: r => r <= 20 ? 1 : r <= 30 ? 2 : r <= 50 ? 3 : r <= 60 ? 4 : r <= 70 ? 6 : r <= 85 ? 9 : r <= 100 ? 18 : r <= 120 ? 36 : r <= 140 ? 45 : 90,   // ab 81 nur im freien Spiel; so viele Schichten bringen 1 Münze
  // Platz: Jeder Affe steht auf einem Kreis (raum), breite Figuren auf einem größeren. Zwei Kreise dürfen sich berühren. weg = halbe Breite des Weges samt Rand
  raum: { normal: 25, kapitaen: 34, doppel: 31, obst: 29, dorf: 29, titan: 29, himmel: 30, urnuss: 30, kristall: 28, schemen: 30, admiral: 38, koloss: 36, falke: 31, ureis: 30, flocke: 29, moos: 27, frieda: 27, glimmer: 27, rollo: 31, mimi: 28, taucher: 31, lasso: 26, drachen: 27, pfleger: 31 }, weg: 21, wegSchmal: 17, snap: 10,
  maxTiers: [5, 2],
  // Flugzeiten in Punkten/s bzw. s. Mit fly = false trifft alles im Auslöseschritt (Rechenmodell des Masterprompts).
  fly: true, nutSpeed: 1350, rollSpeed: 780, lob: 0.26, wurf: 0.6, rocket: 1000, ice: 0.14,
  stopMax: 0.8, stopGuard: 0.8, unten: 1.8, eis: 1.9, eil: 1.8,
  grow: 3,                                     // Nachwachsend: Sekunden bis zur nächsten Schicht
  bigSlow: 0.5,                                  // Bremsen wirkt auf große Brocken halb
};

export const raum = type => BAL.raum[type] || BAL.raum.normal;

export { GELS } from './data/gels.js';
// Schwierigkeit: Runden, Leben, Preise und Tempo der Gelees
export const DIFF = {
  leicht: { name: 'Leicht', rounds: 40, lives: 150, cost: 1, v: 1, info: 'Zum Reinkommen' },
  mittel: { name: 'Mittel', rounds: 60, lives: 100, cost: 1.08, v: 1.04, info: 'Große Brocken kommen' },
  schwer: { name: 'Schwer', rounds: 80, lives: 75, cost: 1.16, v: 1.08, info: 'Am Ende wartet der Kaiser' },
};

export const PATH_COL = ['#ff9d1e', '#2fb4ff', '#b05cff'];
export const MODES = [['first', 'Erster'], ['last', 'Letzter'], ['close', 'Nächster'], ['strong', 'Stärkster']];

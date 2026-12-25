// Alle Balance-Regler an einer Stelle. Inhalte (Affen, Runden, Karte) liegen in js/data/.
export const VERSION = '0.2.0';
export const HZ = 50;                       // Simulationsschritte je Sekunde (20 ms)
export const tk = s => Math.floor(s * HZ + 0.5 + 1e-9);         // Intervalle: auf 20 ms runden, Gleichstand nach oben
export const tkMs = ms => Math.ceil(ms / (1000 / HZ) - 1e-9);   // Schwellen: erster erreichbarer Schritt

export const BAL = {
  lives: 150, coins: 650, rounds: 40, sellBack: 0.7,
  bonus: r => 70 + 2 * r,
  payEvery: r => r <= 20 ? 1 : r <= 30 ? 2 : 3,   // so viele Schichten bringen 1 Münze
  towerR: 32, pathGap: 66, towerGap: 68, snap: 10,
  maxTiers: [5, 2],
  // Flugzeiten in Punkten/s bzw. s. Mit fly = false trifft alles im Auslöseschritt (Rechenmodell des Masterprompts).
  fly: true, nutSpeed: 1350, rollSpeed: 780, lob: 0.26, rocket: 1000, ice: 0.14,
  stopMax: 0.8, stopGuard: 0.8,
};

// Farbe 1–6 = Schichten. Reihenfolge von innen nach außen.
export const GELS = [null,
  { name: 'Kirsche', col: '#F02746', v: 64 }, { name: 'Orange', col: '#FF8611', v: 72 }, { name: 'Zitrone', col: '#FFDC19', v: 80 },
  { name: 'Limette', col: '#83D913', v: 88 }, { name: 'Blaubeere', col: '#148CFA', v: 96 }, { name: 'Traube', col: '#A635ED', v: 104 }];

export const PATH_COL = ['#ff9d1e', '#2fb4ff', '#b05cff'];
export const MODES = [['first', 'Erster'], ['last', 'Letzter'], ['close', 'Nächster'], ['strong', 'Stärkster']];

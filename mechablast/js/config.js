// Alle Balance-Regler an einer Stelle. Inhalte (Roboter, Gegner, Wellen, Karten) liegen in js/data/.
export const VERSION = '0.5.0';

export const BAL = {
  dt: 1 / 60,            // fester Simulationsschritt
  startCoins: 650,
  sellBack: 0.75,        // Anteil des investierten Schrotts beim Verkauf
  towerR: 0.95,          // Platzbedarf eines Roboters (Radius)
  pathHalf: 1.15,        // halbe Wegbreite
  waveBonus: w => 100 + w * 12,
  hpScale: w => 1 + (w - 1) * 0.06 + Math.max(0, w - 20) ** 2 * 0.006 + Math.max(0, w - 40) ** 2 * 0.03,
  speedScale: w => 1 + Math.min(0.35, Math.max(0, w - 25) * 0.01),
  minGap: 0.05,          // kürzester Abstand zweier Schüsse (s); schnellere Folgen werden gebündelt
  minDmg: 0.2,           // Panzerung lässt mindestens diesen Anteil durch
  moveDown: 1.0,         // Sekunden Pause nach dem Versetzen (zusätzlich zur Laufzeit)
  moveSpeed: 9,
  abilityStart: 0.35,    // Fähigkeiten starten mit diesem Anteil der Abklingzeit
  maxTiers: [5, 2],      // Mehrpfad-Regel: Hauptpfad bis 5, Nebenpfad bis 2, dritter Pfad gesperrt
  diff: {
    easy:   { name: 'Leicht',  lives: 150, waves: 30, hp: 0.8, cost: 0.9,  coins: 1.1,  col: '#59f08a' },
    normal: { name: 'Normal',  lives: 100, waves: 40, hp: 0.66, cost: 1.0,  coins: 1.0,  col: '#ffd23f' },
    hard:   { name: 'Schwer',  lives: 60,  waves: 40, hp: 0.7, cost: 1.08, coins: 0.95, col: '#ff5a4e' },
  },
};

export const PATH_COL = ['#ffd23f', '#ff5a4e', '#3fe0ff'];
export const PATH_KEY = ['A', 'B', 'C'];
export const TARGET_MODES = [
  ['first', 'Vorderster'], ['last', 'Letzter'], ['strong', 'Stärkster'], ['close', 'Nächster'],
];

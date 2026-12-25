// Helden: einer pro Partie, Level 1–20. Erfahrung nach jeder Runde oder gegen Münzen. Aussehen wechselt auf Level 5, 10, 15 und 20.
import { tk } from '../config.js';
import { S, E } from './gels.js';
export const HEROES = {
  kiko: { name: 'Kiko', cost: 540, role: 'Allrounder', info: 'Schießt Kirschen mit der Zwille und feuert die anderen an.', col: '#e8322f',
    lv: ['Schießt Kirschen auf zwei Gelees.', 'Schießt schneller.', 'Neue Fähigkeit: Schnellfeuer.', 'Trifft drei Gelees.', 'Sieht getarnte Gelees und nimmt 2 Schichten.', 'Größere Reichweite.', 'Kirschen platzen und treffen ganze Gruppen, auch Dosen.', 'Feuert an: Affen in seinem Kreis sind 10 % schneller.', 'Schießt schneller.', 'Neue Fähigkeit: Riesenkirsche. Nimmt 3 Schichten.', 'Doppelter Schaden gegen große Brocken.', 'Schießt schneller.', 'Zwei Kirschen auf einmal.', 'Schnellfeuer dauert länger.', 'Nimmt 4 Schichten, größere Explosion.', 'Feuert stärker an: 18 % schneller.', 'Die Riesenkirsche nimmt doppelt so viel.', 'Viel größere Reichweite.', 'Drei Kirschen auf einmal.', 'Nimmt 6 Schichten, vierfach gegen Brocken. Fähigkeiten laden schneller.'] },
};
export const HERO_IDS = Object.keys(HEROES);
export const needXp = l => l < 2 ? 0 : Math.round(107 * (l - 1) ** 1.833 / 10) * 10;   // Erfahrung insgesamt für Level l
export const roundXp = r => 40 + 12 * r;
export const stage = l => l >= 20 ? 4 : l >= 15 ? 3 : l >= 10 ? 2 : l >= 5 ? 1 : 0;     // Aussehen
export const HERO = {
  kiko(l) {
    const n = l >= 19 ? 3 : l >= 13 ? 2 : 1, s = { kind: 'nut', R: 170 + (l >= 6 ? 25 : 0) + (l >= 18 ? 45 : 0), D: l >= 20 ? 6 : l >= 15 ? 4 : l >= 10 ? 3 : l >= 5 ? 2 : 1, first: 0, shots: Array.from({ length: n }, (_, i) => tk(i * .09)), dt: S, see: l >= 5, bx: l >= 20 ? 4 : l >= 11 ? 2 : 1, sec: { F: 48, D: 1, n: l >= 4 ? 2 : 1 }, crit: null, aura: l >= 16 ? .18 : l >= 8 ? .1 : 0 };
    if (l >= 7) { s.dt = S | E; s.sec = null; s.pop = { F: l >= 15 ? 58 : 46, D: Math.max(1, s.D - 1), Z: l >= 15 ? 11 : 6, dt: S | E }; }
    s.I = tk(l >= 12 ? .46 : l >= 9 ? .54 : l >= 2 ? .64 : .74); return s;
  },
};

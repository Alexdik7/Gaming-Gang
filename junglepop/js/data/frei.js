// Freies Spiel: Nach dem Sieg geht es weiter, bis die Leben weg sind. Bis Runde 80 gilt der Rundenplan, danach entstehen die Runden hier.
// Wie im Vorbild ab Runde 81: große Brocken werden jede Runde zäher, alle Gelees schneller. Aus Hüllen kommt nur noch ein Gelee statt zwei (das spart Rechenzeit), dafür hält Kandis sechsmal so viel aus.
import { GELS } from './gels.js';
export const PLAN = 80, SOFORT_AB = 100, SOFORT_JE = 25;   // Sofort-Affe als Belohnung in Runde 100, 125, 150 …
// [bis Runde, Zuwachs je Runde]
const Z = [[100, .02], [125, .05], [150, .15], [250, .35], [1e9, 1]], stufen = (r, L) => { let s = 0, a = PLAN; for (const [b, f] of L) { if (r <= a) break; s += (Math.min(r, b) - a) * f; a = b; } return s; };
export const zaeh = r => r > PLAN ? 1 + stufen(r, Z) : 1;
export const eile = r => r > PLAN ? 1 + (r - PLAN) * .02 + (r > 100 ? .2 : 0) + (r > 150 ? .4 : 0) + (r > 200 ? .5 : 0) : 1;
export const eng = r => r > PLAN;
export const inhalt = (c, r) => eng(r) && !GELS[c].big ? GELS[c].kids.slice(0, 1) : GELS[c].kids;
export const KANDIS = 6;
// Erfahrung: ein Drittel, ab Runde 101 ein Zehntel. Sonst wäre Leicht mit langem Weiterspielen der schnellste Weg
export const epTeil = r => r > 100 ? .1 : .33;
// Lebenskosten und Größe einer Gruppe: Schichten ohne den Zuwachs der Runde
export const kern = (c, f, hp = (GELS[c].hp || 0) * (c === 11 ? KANDIS : 1) * (f && c >= 10 ? 2 : 1)) => c <= 6 ? c : hp + (GELS[c].big ? GELS[c].kids : GELS[c].kids.slice(0, 1)).reduce((s, k) => s + kern(k, f), 0);
// Aufbau einer Runde: [Art, Anteil, Zusätze]. Die Menge folgt aus dem Umfang der Runde, der Abstand aus der Zeit für die Gruppe.
const MIX = [
  [[11, .5, ''], [12, .5, '']], [[13, .6, ''], [11, .25, 'c'], [7, .15, '']], [[12, .7, 'f'], [9, .3, '']], [[15, .55, ''], [11, .3, 'r'], [10, .15, 'f']],
  [[11, .75, 'f'], [8, .25, 'c']], [[13, .45, ''], [12, .4, ''], [6, .15, 'r']], [[12, .55, 'c'], [10, .2, 'f'], [15, .25, '']], [[13, .7, 'f'], [11, .3, '']],
];
const SCHRITT = { 6: 24, 7: 40, 8: 40, 9: 45, 10: 60, 11: 60, 12: 260, 13: 700, 14: 1500, 15: 420, 16: 2600 }, MEHR = { 6: 200, 7: 130, 8: 130, 9: 130, 10: 110, 11: 150, 12: 90, 13: 45, 14: 24, 15: 45, 16: 14 };
export const umfang = r => 18000 + 600 * (r - PLAN);
export function freiRunde(r, saat = 0) {
  let z = Math.imul(r + 11, 2654435761) ^ (r > 140 ? Math.imul(saat + 7, 1597334677) : 0); const R = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const U = umfang(r) * (.85 + R() * .3), L = r % 20 === 0 ? [[16, .7, r > 120 ? 'f' : ''], [13, .2, ''], [11, .1, 'r']] : r % 10 === 0 ? [[14, .75, r > 100 ? 'f' : ''], [12, .25, '']] : r > 140 && r % 3 === 1 ? [[16, .6, 'f'], [15, .25, 'f'], [11, .15, 'c']] : MIX[(r * 3 + (r - PLAN >> 3) + (r > 140 ? saat % 8 : 0)) % MIX.length];   // nie zweimal hintereinander dieselbe Mischung
  return L.map(([c, a, x]) => { const n = Math.max(1, Math.min(MEHR[c], Math.round(U * a / kern(c, x.includes('f'))))); return [c, n, Math.max(SCHRITT[c], Math.min(c > 11 ? 4200 : 170, Math.round(18000 * a / n))), x]; });
}

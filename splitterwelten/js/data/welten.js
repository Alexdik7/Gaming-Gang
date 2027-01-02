// Die anderen Welten liegen weit draußen im selben Koordinatenraum. So gelten Bauen, Speichern und Mitspielen dort ohne Ausnahme.
import { S, stoff, fest } from './blocks.js';
export const GLUT = { k: 'glut', n: 'Glutwelt', x: 20480, z: 0, y: 44, halb: 8192, lava: 31 };
export const WELTEN = {
  heim: { n: 'Heimat', t: 'Zurück zu den Wiesen, Wäldern und deinem Zuhause' },
  glut: { n: 'Glutwelt', t: 'Lavaseen, Aschewälder und eine Schmiede, die nie erkaltet', schluessel: 'glutschluessel' },
  himmel: { n: 'Himmelsinseln', zu: 1 }, kristall: { n: 'Kristalltiefe', zu: 1 }, meer: { n: 'Versunkene Welt', zu: 1 },
};
export const weltVon = (x, z) => Math.abs(x - GLUT.x) < GLUT.halb && Math.abs(z - GLUT.z) < GLUT.halb ? 'glut' : 'heim';
// Das Tor: vier Säulen um den Weltenanker, jede mindestens zwei Blöcke hoch, obenauf ein Licht. Abstand zwei bis vier Blöcke.
export const ECKEN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
export function torPruef(hol, x, y, z) {
  let best = null;
  for (let r = 2; r < 5; r++) { const l = ECKEN.map(([a, b]) => { const X = x + a * r, Z = z + b * r; let h = 0; while (h < 12) { const v = hol(X, y + h, Z); if (!fest(v) || S[stoff(v)].licht > 9) break; h++; } return { x: X, z: Z, h, licht: (S[stoff(hol(X, y + h, Z))]?.licht || 0) > 9 }; }), e = { r, l, hoch: l.filter(q => q.h > 1).length, licht: l.filter(q => q.h > 1 && q.licht).length }; e.gut = e.licht === 4; if (!best || e.hoch + e.licht > best.hoch + best.licht) best = e; if (e.gut) return e; }
  return best;
}
// Beute in den Truhen der alten Schmieden
export const GLUTFUNDE = [[['gluteisen_d', 1, 3], ['glut_b', 1, 1], ['glutkristall_d', 1, 2]], [['schwefel_d', 3, 7], ['schlacke', 3, 8], ['kohle_d', 6, 12]], [['gold_b', 1, 2], ['splitter_d', 1, 2], ['funken', 2, 5]], [['feuertee', 1, 2], ['braten', 1, 3], ['magmalampe', 2, 4], ['obsidian_zi', 6, 12]]];

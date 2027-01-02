// Die anderen Welten liegen weit draußen im selben Koordinatenraum. So gelten Bauen, Speichern und Mitspielen dort ohne Ausnahme.
import { S, stoff, fest } from './blocks.js';
export const GLUT = { k: 'glut', n: 'Glutwelt', x: 20480, z: 0, y: 44, halb: 8192, lava: 31 };
export const HIMMEL = { k: 'himmel', n: 'Himmelsinseln', x: 20480, z: 20480, y: 52, halb: 8192, tief: 9, wolken: 13 }; // unter tief fängt einen der Wind
export const KRISTALL = { k: 'kristall', n: 'Kristalltiefe', x: -20480, z: 0, halb: 8192, see: 22 }; // eine Höhle ohne Himmel
export const WELTEN = {
  heim: { n: 'Heimat', t: 'Zurück zu den Wiesen, Wäldern und deinem Zuhause' },
  glut: { n: 'Glutwelt', t: 'Lavaseen, Aschewälder und eine Schmiede, die nie erkaltet', im: 'in die Glutwelt', schluessel: 'glutschluessel' },
  himmel: { n: 'Himmelsinseln', im: 'zu den Himmelsinseln', t: 'Schwebende Inseln über einem Wolkenmeer und ein Vogel, der auf jemanden wartet', schluessel: 'himmelsschluessel' },
  kristall: { n: 'Kristalltiefe', im: 'in die Kristalltiefe', t: 'Leuchtende Höhlen mit eigenen Sternen, singende Steine und jemand, der seit sechzig Jahren lauscht', schluessel: 'kristallschluessel' },
  meer: { n: 'Versunkene Welt', zu: 1 },
};
export const weltVon = (x, z) => Math.abs(x - GLUT.x) < GLUT.halb && Math.abs(z - GLUT.z) < GLUT.halb ? 'glut' : Math.abs(x - HIMMEL.x) < HIMMEL.halb && Math.abs(z - HIMMEL.z) < HIMMEL.halb ? 'himmel' : Math.abs(x - KRISTALL.x) < KRISTALL.halb && Math.abs(z - KRISTALL.z) < KRISTALL.halb ? 'kristall' : 'heim';
// Das Tor: vier Säulen um den Weltenanker, jede mindestens zwei Blöcke hoch, obenauf ein Licht. Abstand zwei bis vier Blöcke.
export const ECKEN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
export function torPruef(hol, x, y, z) {
  let best = null;
  for (let r = 2; r < 5; r++) { const l = ECKEN.map(([a, b]) => { const X = x + a * r, Z = z + b * r; let h = 0; while (h < 12) { const v = hol(X, y + h, Z); if (!fest(v) || S[stoff(v)].licht > 9) break; h++; } return { x: X, z: Z, h, licht: (S[stoff(hol(X, y + h, Z))]?.licht || 0) > 9 }; }), e = { r, l, hoch: l.filter(q => q.h > 1).length, licht: l.filter(q => q.h > 1 && q.licht).length }; e.gut = e.licht === 4; if (!best || e.hoch + e.licht > best.hoch + best.licht) best = e; if (e.gut) return e; }
  return best;
}
// Beute in den Truhen der alten Schmieden
export const GLUTFUNDE = [[['gluteisen_d', 1, 3], ['glut_b', 1, 1], ['glutkristall_d', 1, 2]], [['schwefel_d', 3, 7], ['schlacke', 3, 8], ['kohle_d', 6, 12]], [['gold_b', 1, 2], ['splitter_d', 1, 2], ['funken', 2, 5]], [['feuertee', 1, 2], ['braten', 1, 3], ['magmalampe', 2, 4], ['obsidian_zi', 6, 12]]];
// Beute in den Truhen der Himmelsruinen
export const HIMMELFUNDE = [[['silber_d', 1, 3], ['silber_b', 1, 1], ['sturmperle_d', 1, 1]], [['windkristall_d', 2, 4], ['daune', 2, 5], ['wolke', 6, 14]], [['gold_b', 1, 2], ['splitter_d', 1, 2], ['azur_d', 2, 4]], [['sternentee', 1, 2], ['braten', 1, 3], ['sternlampe', 2, 4], ['hstein_zi', 6, 12]]];
// Beute in den Truhen der Kristalltiefe. Klangkammern geben zweimal
export const KRISTALLFUNDE = [[['mondstein_d', 1, 3], ['mond_b', 1, 1], ['echo_d', 1, 1]], [['tsplitter_d', 3, 6], ['schleim', 1, 3], ['glimmpilz', 3, 7]], [['gold_b', 1, 2], ['splitter_d', 1, 2], ['quarz_d', 2, 5]], [['glimmsuppe', 1, 2], ['braten', 1, 3], ['kristalllampe', 2, 4], ['tfels_zi', 6, 12]]];

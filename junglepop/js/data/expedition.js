// Expedition: mehrere Karten hintereinander mit gemeinsamen Leben und kleiner Mannschaft. Nach jeder Etappe gibt es am Lagerfeuer eine Fundsache aus dreien.
// E = Etappen: [Karte, erste Runde, Zahl der Runden, Sonderregel]. Nach dem ersten Mal gibt es weniger Goldnüsse und nur noch manchmal einen Sofort-Affen.
import { MAPS, MAP_IDS } from './map.js';
import { layers } from './gels.js';
import { BAL } from '../config.js';
export const MANN = 6, X_SOF = 2, X_JOK = 2, EWIG_AB = 3;   // Affenarten in der Mannschaft; Sofort-Affen und Joker je Etappe; so viele Reisen öffnen die Reise ohne Ende
export const REISEN = {
  gruen: { name: 'Ausflug ins Grüne', diff: 'leicht', leben: 100, nuss: 150, sel: 'silber', E: [['lichtung', 1, 10], ['dorf', 8, 10], ['strand', 16, 10]] },
  suess: { name: 'Süße Spur', diff: 'leicht', leben: 90, nuss: 200, sel: 'silber', E: [['zucker', 14, 9], ['schnecke', 22, 10], ['brezel', 31, 10]] },
  wasser: { name: 'Immer am Wasser', diff: 'mittel', leben: 90, nuss: 320, sel: 'gold', E: [['strand', 18, 9], ['fluss', 26, 10], ['piraten', 35, 9], ['wasserfall', 43, 10]] },
  dunkel: { name: 'Im Dunkeln', diff: 'mittel', leben: 80, nuss: 400, sel: 'gold', E: [['pilz', 22, 10], ['maulwurf', 31, 10, 'rueck'], ['sumpf', 40, 9], ['hoehle', 50, 9]] },
  feuer: { name: 'Feuer und Eis', diff: 'schwer', leben: 75, nuss: 550, sel: 'gold', E: [['tempel', 30, 9], ['vulkan', 38, 10, 'misch'], ['weiche', 46, 9], ['gletscher', 56, 9, 'rueck']] },
  krone: { name: 'Zum Gelee-Kaiser', diff: 'schwer', leben: 75, nuss: 750, sel: 'kristall', E: [['wipfel', 32, 8], ['winde', 41, 8], ['fabrik', 51, 8], ['hoehle', 61, 8, 'zaeh'], ['lichtung', 73, 8]] },
  ewig: { name: 'Reise ohne Ende', diff: 'mittel', leben: 100, nuss: 0, sel: '', E: null },
};
export const REISE_IDS = Object.keys(REISEN), FESTE = REISE_IDS.filter(k => REISEN[k].E);
// Reise ohne Ende: jede Karte kommt einmal, bevor sich eine wiederholt. Aus derselben Saat entsteht immer dieselbe Strecke.
const wuerfel = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const MIX = ['', '', '', 'misch', 'zaeh', 'rueck'];
export function strecke(saat, i) {
  const B = i / MAP_IDS.length | 0, r = wuerfel(saat + B * 7919), L = MAP_IDS.map(id => [id, r() + (B ? 0 : { 'Anfänger': 0, 'Fortgeschritten': .25, Schwer: .5 }[MAPS[id].stufe] ?? .6)]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
  const w = wuerfel(saat ^ (i + 1) * 104729); w(); return [L[i % L.length], 8 + i * 7, 8, i > 1 ? MIX[Math.floor(w() * MIX.length)] : ''];
}
// In der Reise ohne Ende wird die Reisekasse von Etappe zu Etappe knapper
export const knapp = i => Math.max(.4, 1.1 - i * .07);
// Münzen zum Start: ein Teil dessen, was man bis zu dieser Runde sonst verdient hätte
export const startGeld = (ab, R, k = 1) => { let s = 0; for (let r = 1; r < Math.min(ab, R.length + 1); r++) { for (const [c, n, , x = ''] of R[r - 1]) s += n * layers(c, x.includes('f')) / BAL.payEvery(r); s += BAL.bonus(r); } return Math.round((BAL.coins + s * 1.75 * k) / 50) * 50; };
// Fundsachen: g = Leben, Kraft oder Beute. Je Lager liegt aus jeder Gruppe eine da. n = so oft höchstens
export const FUNDE = {
  pflege: { g: 0, n: 'Gute Pflege', d: '20 Leben dazu, sofort.', leben: 20 },
  tee: { g: 0, n: 'Kräutertee', d: 'Ab jetzt nach jeder Etappe 8 Leben dazu.', max: 3 },
  chance: { g: 0, n: 'Zweite Chance', d: 'Misslingt eine Etappe, darfst du sie noch einmal versuchen.', max: 1 },
  kasse: { g: 1, n: 'Reisekasse', d: 'Jede weitere Etappe beginnt mit 20 % mehr Münzen.', max: 3 },
  werk: { g: 1, n: 'Werkzeug', d: 'Alles kostet ab jetzt 6 % weniger.', max: 3 },
  schuh: { g: 1, n: 'Wanderschuhe', d: 'Alle Affen sind ab jetzt 7 % schneller.', max: 4 },
  rohr: { g: 1, n: 'Fernrohr', d: 'Alle Affen sehen ab jetzt 8 % weiter.', max: 3 },
  helm: { g: 1, n: 'Entdeckerhelm', d: 'Dein Held startet ab jetzt drei Level höher.', max: 3 },
  freund: { g: 1, n: 'Neuer Freund', d: '' },
  joker: { g: 2, n: 'Jokertasche', d: '' },
  karte: { g: 2, n: 'Blinder Passagier', d: 'Ein Sofort-Affe für deine Sammlung.' },
  nuesse: { g: 2, n: 'Nussversteck', d: '' },
};
export const FUND_IDS = Object.keys(FUNDE), GRUPPE = ['Leben', 'Kraft', 'Beute'];
export const WIEDER = .3, X_NUSS = { leicht: 10, mittel: 15, schwer: 20 }, ewigNuss = i => Math.min(60, 10 + i * 5);   // Anteil beim Wiederholen, Goldnüsse je Etappe

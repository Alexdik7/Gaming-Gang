// Sofort-Affen: Karten mit fertig ausgebauten Affen, zum Beispiel 4-0-2. Sie kosten beim Aufstellen nichts und sind danach verbraucht.
// Eine Karte ist nur ein Schlüssel wie 'nuss:402', die Sammlung in js/data/erfahrung.js zählt, wie viele davon da sind.
import { TOWERS, TOWER_IDS } from './towers.js';
export const SOFORT_MAX = 3;   // so viele je Partie
export const SELTEN = {
  kristall: { name: 'Kristall', col: '#5fe3ff', st: 5 },
  gold: { name: 'Gold', col: '#ffc62e', st: 4 },
  silber: { name: 'Silber', col: '#c9d6e6', st: 3 },
  bronze: { name: 'Bronze', col: '#d98a4a', st: 2 },
};
export const SELTEN_IDS = Object.keys(SELTEN);
export const keyOf = (ty, tiers) => `${ty}:${tiers.join('')}`;
export const seltenOf = tiers => { const m = Math.max(...tiers); return SELTEN_IDS.find(k => m >= SELTEN[k].st) || 'bronze'; };
// Dieselbe Regel wie beim Ausbauen: höchstens zwei Pfade, nur einer davon über Stufe 2
const baubar = T => T.length === 3 && T.every(n => n >= 0 && n <= 5) && T.filter(n => n > 2).length <= 1 && T.filter(n => n > 0).length <= 2 && T.some(n => n > 0);
export const karteOf = key => { const [ty, s = ''] = String(key).split(':'), tiers = [...s].map(Number); return TOWERS[ty] && baubar(tiers) ? { key, ty, tiers, sel: seltenOf(tiers) } : null; };
// Woher welche Seltenheit kommt: jedes Level, jedes fünfte Level, Siege nach Schwierigkeit und Karte
export const fuerLevel = l => l % 5 ? 'bronze' : 'silber';
export const fuerSieg = (diff, M, rnd = Math.random) => diff === 'schwer' ? (M.stufe === 'Schwer' || M.stufe === 'Experte') && rnd() < .25 ? 'kristall' : 'gold' : diff === 'mittel' || rnd() < .5 ? 'silber' : 'bronze';
export const NOCHMAL = 1 / 3;   // Chance auf eine Karte, wenn der Sieg nicht der erste ist. Mit „Glückspfote“ die Hälfte
export const nochmal = W => W?.has('v41') ? .5 : NOCHMAL;
// Welche der eingesetzten Karten ist die beste? (Rückfahrschein)
export const beste = L => [...L].sort((a, b) => { const A = karteOf(a), B = karteOf(b); return SELTEN_IDS.indexOf(A.sel) - SELTEN_IDS.indexOf(B.sel) || B.tiers.reduce((s, n) => s + n, 0) - A.tiers.reduce((s, n) => s + n, 0); })[0];
const wurf = (sel, rnd) => {
  let ty; do ty = TOWER_IDS[Math.floor(rnd() * TOWER_IDS.length)]; while (ty === 'titan' && rnd() < .5);   // der Titan ist der teuerste und darum halb so oft
  const m = sel === 'bronze' ? rnd() < .3 ? 1 : 2 : SELTEN[sel].st, p = Math.floor(rnd() * 3), q = (p + (rnd() < .5 ? 1 : 2)) % 3, u = rnd(), T = [0, 0, 0]; T[p] = m;
  T[q] = sel === 'bronze' ? u < .5 ? 0 : 1 : sel === 'silber' ? u < .3 ? 0 : u < .7 ? 1 : 2 : sel === 'gold' ? u < .4 ? 1 : 2 : 2; return keyOf(ty, T);
};
// Neue Karte ziehen. Was schon in der Sammlung liegt, wird bis zu dreimal neu gezogen, damit sie bunt bleibt.
export const zieh = (sel, hat = {}, rnd = Math.random) => { let k = wurf(sel, rnd); for (let i = 0; i < 3 && hat[k]; i++) k = wurf(sel, rnd); return k; };

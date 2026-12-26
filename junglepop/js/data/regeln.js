// Sonderregeln: jede gehört zu einer Schwierigkeit und bringt je Karte eine Medaille.
import { TECHNIK, HELFER } from './towers.js';
import { DSCHUNGEL } from './wissen.js';
import { ROUNDS } from './rounds.js';
export const KLASSEN = { dschungel: 'Dschungel', technik: 'Technik', magie: 'Magie', helfer: 'Helfer' };
export const klasseOf = ty => DSCHUNGEL.has(ty) ? 'dschungel' : TECHNIK.has(ty) ? 'technik' : HELFER.has(ty) ? 'helfer' : 'magie';
// Gemischte Runden: jede dritte Runde kommt viel zu früh, dafür rutscht dahinter eine leichtere nach. So stimmt die Zahl der Schichten ungefähr, die Reihenfolge überrascht.
const MISCH = ROUNDS.map((_, i) => { const n = i + 1, z = n < 6 || n >= 60 ? n : n % 3 === 0 ? n + 3 + Math.round(n * .12) : n % 3 === 1 ? n - 2 : n + 1; return ROUNDS[Math.min(ROUNDS.length, z) - 1]; });
export const REGELN = {
  klasse: { name: 'Nur eine Klasse', diff: 'leicht', col: '#58c93c', info: 'Dein erster Affe legt fest, welche Klasse du bauen darfst. Der Held ist frei.' },
  fest: { name: 'Volle Kasse', diff: 'leicht', col: '#ffc02e', ab: 21, coins: 7000, geld: 0, info: 'Du startest in Runde 21 mit 7.000 Münzen. Danach kommt keine einzige mehr dazu.' },
  rueck: { name: 'Rückwärts', diff: 'mittel', col: '#2fb4ff', info: 'Die Gelees laufen den Weg andersherum.' },
  misch: { name: 'Gemischte Runden', diff: 'mittel', col: '#ff7ab8', rounds: MISCH, info: 'Die Runden sind durcheinander. Schwere Gelees kommen viel früher.' },
  knapp: { name: 'Knappe Kasse', diff: 'mittel', geld: .7, col: '#ff8a2a', info: 'Alles bringt 30 % weniger Münzen, auch der Start.' },
  zaeh: { name: 'Zähe Brocken', diff: 'schwer', col: '#b05cff', info: 'Alle großen Brocken halten doppelt so viel aus.' },
  pur: { name: 'Ein Leben', diff: 'schwer', col: '#ff4f5e', info: 'Ein einziges Leben. Kein Held, kein Wissen, kein Verkaufen, keine Sofort-Affen.' },
};
export const REGEL_IDS = Object.keys(REGELN), medaille = id => 'r_' + id;

// Alle Spiele der Sammlung. Ein neues Spiel = eine Regel-Datei hier eintragen + eine Oberfläche UI.<id> (js/main.js oder js/ui2.js).
// Regel-Schnittstelle: { id, name, icon, sub, min, max, hot, defaults, init(ps, opts, now), cmd(st, pi, c, now) → Fehlertext?,
//   tick?(st, now) → geändert?, view(st, meinePlätze, now), ranking(st) }
import { slf } from './slf.js';
import { wuerfel } from './wuerfel.js';
import { mau } from './mau.js';
import { max } from './max.js';
export const GAMES = { slf, wuerfel, mau, max };
export const SOON = [['🎨', 'Montagsmaler'], ['🕵️', 'Spion'], ['🂡', 'Schwimmen'], ['🏁', 'Ludo']];

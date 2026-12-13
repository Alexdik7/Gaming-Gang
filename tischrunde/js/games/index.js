// Alle Spiele der Sammlung. Ein neues Spiel = eine Regel-Datei hier eintragen + eine Oberfläche UI.<id> (js/main.js, js/ui2.js … js/ui4.js).
// cmd darf statt nichts auch { x: daten } zurückgeben: das geht als kleines Ereignis an alle (UI.<id>.x), ohne den ganzen Stand zu schicken.
// Regel-Schnittstelle: { id, name, icon, sub, min, max, hot, defaults, init(ps, opts, now), cmd(st, pi, c, now) → Fehlertext?,
//   tick?(st, now) → geändert?, view(st, meinePlätze, now), ranking(st), title?(st), note?(st) }
import { slf } from './slf.js';
import { wuerfel } from './wuerfel.js';
import { mau } from './mau.js';
import { max } from './max.js';
import { mm } from './mm.js';
import { spion } from './spion.js';
import { schwimmen } from './schwimmen.js';
import { ludo } from './ludo.js';
import { quiz } from './quiz.js';
export const GAMES = { slf, wuerfel, mau, max, mm, spion, schwimmen, ludo, quiz };
export const SOON = [];

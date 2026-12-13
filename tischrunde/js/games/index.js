// Alle Spiele der Sammlung. Ein neues Spiel = eine Regel-Datei hier eintragen + eine Oberfläche in js/ui_<id>.js.
// Regel-Schnittstelle: { id, name, icon, sub, min, max, hot, defaults, init(ps, opts, now), cmd(st, pi, c, now) → Fehlertext?,
//   tick?(st, now) → geändert?, view(st, meinePlätze, now), ranking(st) }
import { slf } from './slf.js';
import { wuerfel } from './wuerfel.js';
export const GAMES = { slf, wuerfel };
export const SOON = [['🃏', 'Mau-Mau'], ['🤥', 'Mäxchen'], ['🎨', 'Montagsmaler'], ['🕵️', 'Spion'], ['🂡', 'Schwimmen'], ['🏁', 'Ludo']];

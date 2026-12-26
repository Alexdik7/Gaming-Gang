/**
 * Art der Lauf-Steuerung am Bildschirm: festes Steuerkreuz (Standard, Nutzer-Wunsch v0.2.1) oder frei aufsetzender Stick.
 * Das ist eine Vorliebe des Geräts, kein Spielstand – deshalb localStorage und nicht GameState.settings.
 */
export type PadArt = 'kreuz' | 'stick';
const KEY = 'gh.steuerung';
function lies(): PadArt { try { return localStorage.getItem(KEY) === 'stick' ? 'stick' : 'kreuz'; } catch { return 'kreuz'; } }
let art: PadArt = lies();
const hoerer = new Set<(a: PadArt) => void>();
export const padArt = (): PadArt => art;
export function setPadArt(a: PadArt): void {
  art = a;
  try { localStorage.setItem(KEY, a); } catch { /* privates Fenster: gilt nur bis zum Schließen */ }
  for (const f of hoerer) f(a);
}
export function onPadArt(f: (a: PadArt) => void): () => void { hoerer.add(f); return () => { hoerer.delete(f); }; }

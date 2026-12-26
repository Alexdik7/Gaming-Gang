/**
 * Die EINE Buchungsfunktion. Jede Geldbewegung läuft hier durch und hinterlässt eine Quittung.
 * Ganze Cent, Konto nie negativ, jede Quittungs-ID nur einmal.
 */
import type { Cent, GameEvent, GameState } from './types';

export type BuchungsFehler = 'doppelt' | 'kein_geld' | 'ungueltig';

/** Prüft, ob die Buchung ginge, ohne etwas zu ändern. */
export function buchbar(s: GameState, id: string, cent: Cent): BuchungsFehler | null {
  if (!id || !Number.isInteger(cent) || cent === 0) return 'ungueltig';
  if (s.receipts.some(r => r.id === id)) return 'doppelt';
  if (s.cent + cent < 0) return 'kein_geld';
  return null;
}

/**
 * Bucht `cent` (+ Einnahme, − Ausgabe) mit Quittung. `alsStart`: zählt im Tagesbericht als Startguthaben (Wilhelms Umschlag).
 * Ändert den Zustand nur bei Erfolg.
 */
export function buche(s: GameState, id: string, cent: Cent, text: string, alsStart = false): { ok: true; event: GameEvent } | { ok: false; fehler: BuchungsFehler } {
  const f = buchbar(s, id, cent);
  if (f) return { ok: false, fehler: f };
  s.cent += cent;
  s.receipts.push({ id, cent, text, day: s.clock.day, minute: s.clock.minute });
  if (alsStart) s.today.start += cent;
  else if (cent > 0) s.today.einnahmen += cent;
  else s.today.ausgaben += -cent;
  return { ok: true, event: { t: 'money', delta: cent, total: s.cent, receipt: id } };
}

/** Summe aller Quittungen – muss immer dem Kontostand entsprechen. */
export function quittungsSumme(s: Pick<GameState, 'receipts'>): Cent {
  let sum = 0;
  for (const r of s.receipts) sum += r.cent;
  return sum;
}

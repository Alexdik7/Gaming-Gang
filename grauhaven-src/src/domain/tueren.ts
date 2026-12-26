/** Türregel – eine Stelle für Simulation, Welt (Kollision, Wege) und Darstellung. Nur die Projektleitung ändert diese Datei. */
import type { GameState } from './types';
import { shopOpenAt } from '../world/layout';

/** Name des Merkers, den OpenAtticDoor setzt. */
export const FLAG_DACH_OFFEN = 'dachOffen';

/**
 * Ist die Tür passierbar?
 * - Haustür: immer.
 * - Ladentüren: während der Öffnungszeit; von innen immer (niemand wird eingesperrt).
 * - Wohnungstür: nach dem Aufschließen (M01). Solange Mo klopft (Schritt m03.tuer), ist sie zu, bis OpenDoorForMo den Schritt beendet.
 */
export function doorOpen(s: GameState, door: string): boolean {
  switch (door) {
    case 'tuer:haus': return true;
    case 'tuer:laden_vorn':
    case 'tuer:laden_hinten': return shopOpenAt(s.clock.minute) || s.player.zone === 'laden';
    case 'tuer:dach': return !!s.flags[FLAG_DACH_OFFEN] && s.mission.step !== 'm03.tuer';
    default: return true;
  }
}

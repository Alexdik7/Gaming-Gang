/** Feste Regeln und Zahlen der Simulation (Baubuch Kapitel 9, „Startwerte für den ersten Test“). */
import type { GameState, NpcId, Vec3 } from './types';

export const GEH_TEMPO = 1.6;        // m/s
export const SPRINT_TEMPO = 4.2;     // m/s
export const SCHRITT_LAENGE = 0.75;  // m je gezähltem Schritt
/** Gespräch und Übergabe: höchstens 1,6 m und freie Sicht. */
export const REICHWEITE_PERSON = 1.6;
/** Gegenstände, Türen, Möbel: Reichweite vom Standplatz aus (größter Standplatz-Abstand im Bauplan: 1,78 m). */
export const REICHWEITE_OBJEKT = 2.2;
/** Kalle sitzt hoch am Fenster – Blick folgen geht aus der halben Wohnung. */
export const REICHWEITE_KALLE = 4.5;
export const START_MINUTE = 17 * 60 + 20;
export const WECK_MINUTE = 7 * 60;
/** So viele verarbeitete Befehls-IDs merkt sich der Zustand. */
export const MAX_GESEHEN = 300;
/** 75 Logikschritte (2,5 s) = genau 2 Spielminuten (48 Spielminuten je echte Minute). */
export const SCHRITTE_JE_2_MIN = 75;
/** Um eine Türmitte herum wird keine sichere Position gemerkt. */
export const TUER_ABSTAND = 0.7;

/** Namen der Merker in GameState.flags (stabil – stehen im Spielstand). */
export const FLAG = {
  uhr: 'uhr',                 // true: die Uhr läuft (ab Ende M03)
  uhrRest: 'uhrRest',         // 0…74: Logikschritte seit der letzten vollen Doppelminute
  fenster: 'fensterOffen',    // true: Dachfenster ist offen
  brief: 'briefGelesen',
  szene: 'szene',             // SceneId, solange eine Szene laufen soll; sonst ''
  vorZone: 'vorZone',         // Zone, aus der die Figur zuletzt kam
  topfKaeufe: 'topfKaeufe',   // Zähler für Quittungs-IDs
  ersatz: 'ersatzMuster',     // Zähler ersetzter Muster
  preisFest: 'preisFest',     // true: Auftragspreis ist eingefroren
  kassenbon: 'kassenbon',     // true: Herkunft-Nachricht zum ersten Kassenbon ist verschickt
} as const;

export function abstand(a: Vec3, b: Vec3): number { return Math.hypot(a.x - b.x, a.z - b.z); }

/** Liegt der Punkt in Reichweite der Figur? Waagerechter Abstand, dazu dasselbe Geschoss (Punkt höchstens 2,2 m über den Füßen). */
export function inReichweite(spieler: Vec3, punkt: Vec3, reichweite: number): boolean {
  const dy = punkt.y - spieler.y;
  return dy >= -0.6 && dy <= 2.2 && abstand(spieler, punkt) <= reichweite + 1e-9;
}

export function augen(p: Vec3): Vec3 { return { x: p.x, y: p.y + 1.6, z: p.z }; }

/** Tagesabschnitt aus der Spielminute (Baubuch: Morgen 5–9, Tag 9–17, Abend 17–21, Nacht 21–5). */
export function tagesPhase(minute: number): 'morgen' | 'tag' | 'abend' | 'nacht' {
  const h = minute / 60;
  return h >= 5 && h < 9 ? 'morgen' : h >= 9 && h < 17 ? 'tag' : h >= 17 && h < 21 ? 'abend' : 'nacht';
}

export function hat(s: GameState, item: keyof GameState['inventory']): number { return s.inventory[item] ?? 0; }
export function kontakt(s: GameState, id: NpcId) { return s.contacts.find(c => c.id === id) ?? null; }
export function quittung(s: GameState, id: string) { return s.receipts.find(r => r.id === id) ?? null; }
export function szeneOffen(s: GameState): string { const v = s.flags[FLAG.szene]; return typeof v === 'string' ? v : ''; }
export function zahl(s: GameState, flag: string): number { const v = s.flags[flag]; return typeof v === 'number' ? v : 0; }

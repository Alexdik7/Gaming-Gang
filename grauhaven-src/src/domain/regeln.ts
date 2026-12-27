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
  // Etappe 2 Teil 1
  rad: 'radModus',            // BikeMode: '' | 'steht' | 'schiebt' | 'faehrt'
  radX: 'radX', radY: 'radY', radZ: 'radZ', radYaw: 'radYaw',   // Standplatz, solange das Rad steht
  radTempo: 'radTempo',       // m/s beim Fahren
  radHinweis: 'radHinweis',   // Spielsekunde des letzten „Rad bleibt draußen“
  erklaertAuf: 'erklaertAuf', erklaertBremse: 'erklaertBremse', erklaertAb: 'erklaertAb',   // je nur einmal erklärt
  rahmen: 'rahmenHaengt',     // true: Elses Rahmen hängt an der Fotowand
  fach: 'fachOffen',          // true: Fach hinter der Verkleidung ist offen
  wand: 'wand',               // FinishId der Wandfarbe in der Dachwohnung ('' = wie vorgefunden)
  rang: 'rang',               // 2 ab M10, 3 ab M15
  // Etappe 2 Teil 2
  m11Du: 'm11Du',             // 'mira' | 'haus': welchen der zwei Aufträge du selbst trägst
  lehrling: 'moLehrling',     // true ab M11
  plan: 'arbeitsplan',        // true ab M12
  schildFarbe: 'schildFarbe', // Farbe des Ladenschilds (content/aufgaben.ts)
  schild: 'schildHaengt',     // true: Der Entwurf hängt im Schaufenster von Eck 24
  etiketten: 'etiketten',     // true ab M13
  nicoX: 'nicoX',             // Nicos Stelle auf dem Radweg während der Wette
  wetteT: 'wetteT',           // Sekunden seit dem Start der Wette
  wette: 'wette',             // 'sieg' | 'revanche' nach M14
  kurier: 'kurier',           // true ab M14
  stand: 'marktstand',        // '' | 'gebucht' | 'besetzt'
  wunsch: 'wunsch',           // Bits: 1 Else gefragt, 2 Levin gefragt
  auslage: 'auslage',         // ausgelegte Sorten, z. B. '001+007'
  bewertung: 'bewertungen',   // true ab M16
  // Etappe 2 Teil 3
  akte: 'gebaeudeakte',       // true ab M17
  termin: 'termin',           // gewählter Besichtigungstermin
  fotovergleich: 'fotovergleich', // true ab M18
  angebote: 'angebote',       // true ab M19: vier Finanzierungswege liegen vor
  zusage: 'zusagen',          // Bits: 1 Else, 2 Benno, 4 Mo
  mieterrat: 'mieterrat',     // true ab M20
  haus: 'haus',               // HausWahl nach M21 ('' = noch offen)
  wohnrecht: 'wohnrecht',     // true ab M21: bleibt bei jeder Wahl
  mietkauf: 'mietkauf',       // nur Eigenkauf: bisher gezahlte Cent (Ziel 3.200.000)
  werft: 'werftzugang',       // true ab M22
} as const;

/** Rad: Höchsttempo, Beschleunigung, Ausrollen, Bremse (m/s, m/s²) und Lenkrate (rad/s). */
export const RAD = { tempo: 6.4, eile: 7.8, schub: 3.6, rollen: 1.5, bremse: 9, lenk: 2.7, schieben: 1.6, schiebenEile: 2.7, greif: 2.4, seite: 0.48 } as const;
/** Fahrzeit der Kiezbahn zwischen zwei Haltestellen in Spielminuten. */
export const BAHN_MINUTEN = 14;
/** Nicos Wette (M14): sein Tempo in m/s, Vorsprung für dich in Sekunden, ab wie vielen Metern vor dem Ziel du angekommen bist. */
/** Wette mit Nico: Er rollt mit Vorsprung los, sobald du im Sattel sitzt (oder zu Fuß über die Startlinie läufst). Das Rad schafft 6,4 m/s. */
export const WETTE = { tempo: 4.7, vorsprung: 9, nah: 6 } as const;
/** So nah an der Haltestelle (m) darf man einsteigen; so nah endet M07. */
export const HALT_NAH = 5.5;
export function radModus(s: GameState): import('./types').BikeMode {
  const v = s.flags[FLAG.rad]; return v === 'steht' || v === 'schiebt' || v === 'faehrt' ? v : '';
}
export function radOrt(s: GameState): Vec3 { return { x: zahl(s, FLAG.radX), y: zahl(s, FLAG.radY), z: zahl(s, FLAG.radZ) }; }
/** Rang nach dem Stand der Missionen: 0 vor M06, 1 Balkongärtner, 2 ab M10. */
export function rang(s: GameState): number { return Math.max(zahl(s, FLAG.rang), s.mission.done.includes('M06') ? 1 : 0); }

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

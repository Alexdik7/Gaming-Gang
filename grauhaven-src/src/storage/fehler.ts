/** Fehler des Speichers mit festem Kennwort und deutschem Text für die Anzeige. */
export type SpeicherFehlerCode =
  | 'nicht_verfuegbar'   // IndexedDB fehlt oder lässt sich nicht öffnen (z. B. privater Modus)
  | 'voll'               // Kontingent erschöpft
  | 'schreiben'          // Transaktion abgebrochen oder fehlgeschlagen
  | 'lesen'              // Lesen fehlgeschlagen
  | 'beschaedigt'        // Prüfsumme passt nicht zum Stand
  | 'frist';             // Schreiben hat zu lange gedauert

export class SpeicherFehler extends Error {
  readonly code: SpeicherFehlerCode;
  /** ursprünglicher Fehler des Browsers, falls vorhanden */
  readonly ursache: unknown;
  constructor(code: SpeicherFehlerCode, text: string, ursache?: unknown) {
    super(text);
    this.name = 'SpeicherFehler';
    this.code = code;
    this.ursache = ursache;
  }
}

export function istSpeicherFehler(e: unknown): e is SpeicherFehler {
  return e instanceof SpeicherFehler || (typeof e === 'object' && e !== null && (e as { name?: unknown }).name === 'SpeicherFehler');
}

export const TEXT_NICHT_VERFUEGBAR =
  'Dein Browser lässt hier kein Speichern zu. Das passiert im privaten Modus oder wenn Websitedaten gesperrt sind. Öffne das Spiel in einem normalen Fenster.';
export const TEXT_VOLL =
  'Der Speicher ist voll. Exportiere deinen Stand in den Einstellungen und gib Platz auf dem Gerät frei.';
export const TEXT_SCHREIBEN = 'Speichern hat nicht geklappt. Bitte noch einmal versuchen.';
export const TEXT_LESEN = 'Der Spielstand konnte nicht gelesen werden.';
export const TEXT_BESCHAEDIGT = 'Der gespeicherte Stand ist beschädigt.';

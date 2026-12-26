/**
 * Ebenen-Verwaltung der Oberfläche (ohne DOM, damit sie in Node prüfbar ist).
 * Ordnung von unten nach oben: Welt-HUD < Fokus-Bildschirm < Handy < Dialog/Abfrage < Toast.
 * Im Stapel liegen nur Ebenen, die die Welt verdecken (Fokus, Handy, Abfrage). Untertitel und Toast sind reine Anzeigen.
 * Öffnet eine Ebene eine weitere (Handy → Einstellungen), liegt die neuere immer oben.
 */
export type EbenenArt = 'fokus' | 'handy' | 'abfrage';

export interface Ebene {
  /** eindeutig, z. B. 'screen:shop#3' oder 'handy' */
  id: string;
  art: EbenenArt;
  /** Zurück innerhalb der Ebene: true = selbst behandelt (z. B. App → Startbildschirm), die Ebene bleibt offen */
  zurueck?(): boolean;
  /** false = lässt sich nicht mit Zurück schließen (Editor vor Bestätigung, Tagesbericht) */
  schliessbar?(): boolean;
  /** baut die Ebene ab (DOM entfernen, Versprechen erfüllen). Wird genau einmal gerufen. */
  schliesse(): void;
  /** true = HUD bleibt unter dieser Ebene sichtbar */
  hudBleibt?: boolean;
  /** Stapelhöhe wurde neu vergeben */
  setzeZ?(z: number): void;
}

/** Grundhöhen der Bänder (CSS z-index). Innerhalb des Bandes zählt die Reihenfolge des Öffnens. */
export const Z = { hud: 10, ebenen: 20, dialog: 60, toast: 80 } as const;

export class Stapel {
  private liste: Ebene[] = [];
  private horcher: Array<() => void> = [];

  /** Ebene oben auflegen. Eine Ebene mit gleicher ID wird vorher geschlossen. */
  oeffne(e: Ebene): void {
    const alt = this.liste.find(x => x.id === e.id);
    if (alt) this.entferne(alt.id);
    this.liste.push(e);
    this.ordne();
  }

  /** Ebene gezielt schließen (z. B. ScreenCtx.close). false = unbekannt. */
  entferne(id: string): boolean {
    const i = this.liste.findIndex(x => x.id === id);
    if (i < 0) return false;
    const [e] = this.liste.splice(i, 1);
    e.schliesse();
    this.ordne();
    return true;
  }

  /**
   * Zurück/Esc: wirkt genau auf die oberste Ebene. true = es war etwas offen (auch wenn es sich nicht schließen ließ),
   * false = nichts offen.
   */
  zurueck(): boolean {
    const e = this.oben();
    if (!e) return false;
    if (e.zurueck && e.zurueck()) return true;
    if (e.schliessbar && !e.schliessbar()) return true;
    this.entferne(e.id);
    return true;
  }

  /** Alles schließen, von oben nach unten. */
  alleZu(): void {
    while (this.liste.length) {
      const e = this.liste.pop()!;
      e.schliesse();
    }
    this.ordne();
  }

  oben(): Ebene | null { return this.liste.length ? this.liste[this.liste.length - 1] : null; }
  hat(id: string): boolean { return this.liste.some(x => x.id === id); }
  get anzahl(): number { return this.liste.length; }
  /** wahr, solange eine Ebene über dem HUD liegt */
  get modal(): boolean { return this.liste.length > 0; }
  /** wahr, wenn mindestens eine offene Ebene das HUD verdeckt */
  get hudVerdeckt(): boolean { return this.liste.some(x => !x.hudBleibt); }
  ids(): string[] { return this.liste.map(x => x.id); }

  /** Meldet jede Änderung des Stapels (öffnen, schließen). Rückgabe meldet ab. */
  beiAenderung(fn: () => void): () => void {
    this.horcher.push(fn);
    return () => { this.horcher = this.horcher.filter(x => x !== fn); };
  }

  private ordne(): void {
    this.liste.forEach((e, i) => e.setzeZ?.(Z.ebenen + i));
    for (const fn of [...this.horcher]) fn();
  }
}

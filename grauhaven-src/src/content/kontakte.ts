/** Personen in Etappe 1: Namen und Zeilen für Kontakte, Chat und Untertitel (Baubuch Kapitel 6). */
import type { NpcId } from '../domain/types';

export interface KontaktDef {
  id: NpcId;
  name: string;
  voll: string;
  /** Unterzeile in der Kontaktliste */
  ort: string;
  /** kurze Beschreibung im Kontaktblatt */
  notiz: string;
  /** erscheint in der Kontaktliste des Kiezphones */
  imHandy: boolean;
}

export const KONTAKTE: Record<NpcId, KontaktDef> = {
  mo: { id: 'mo', name: 'Mo', voll: 'Mo Demir', ort: 'Kiezstraße · Zu Hause', notiz: 'Kam mit Pizza und blieb. Will eine eigene Werkstatt.', imHandy: true },
  paula: { id: 'paula', name: 'Paula', voll: 'Paula Lindner', ort: 'Gartenfeld · Kontakt von Mo', notiz: 'Kennt jedes Blatt im Kiez. Träumt von einem Gewächshaus.', imHandy: true },
  benno: { id: 'benno', name: 'Benno', voll: 'Benno', ort: 'Eck 24 · Innenhof', notiz: 'Führt den Späti Eck 24. Kannte Wilhelm gut.', imHandy: true },
  kalle: { id: 'kalle', name: 'Kalle', voll: 'Kalle', ort: 'Über den Dächern', notiz: 'Frei lebende Möwe. Hat dein halbes Brötchen.', imHandy: false },
  wilhelm: { id: 'wilhelm', name: 'Wilhelm', voll: 'Wilhelm', ort: 'Kiezstraße 24', notiz: 'Dein Opa. Von ihm sind die Wohnung, der Brief und die drei Töpfe.', imHandy: false },
};

/** Sprechername für Untertitel. */
export const SPRECHER: Record<NpcId | 'du', string> = {
  mo: 'Mo', paula: 'Paula', benno: 'Benno', kalle: 'Kalle', wilhelm: 'Wilhelm', du: 'Du',
};

/** Reihenfolge in der Kontaktliste. */
export const KONTAKT_FOLGE: readonly NpcId[] = ['benno', 'mo', 'paula'];

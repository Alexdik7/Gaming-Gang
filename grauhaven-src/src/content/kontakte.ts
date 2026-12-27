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
  mira: { id: 'mira', name: 'Mira', voll: 'Mira', ort: 'Hofwerkstatt · Kiezstraße', notiz: 'Schraubt in der Hofwerkstatt. Hat Wilhelms altes Rad wieder flott gemacht.', imHandy: true },
  else: { id: 'else', name: 'Else', voll: 'Oma Else', ort: 'Nordmarkt · unter der grünen Uhr', notiz: 'Steht jeden Tag unter der grünen Uhr und kennt jeden, der etwas braucht.', imHandy: true },
  emre: { id: 'emre', name: 'Emre', voll: 'Emre Kaya', ort: 'Werftkai · Werftkantine', notiz: 'Ordnet am Werftkai Arbeitsplätze und Schichten. Hat immer einen Stift hinterm Ohr.', imHandy: true },
  yara: { id: 'yara', name: 'Yara', voll: 'Yara Mensah', ort: 'Speicherbogen · Atelier am Eisvogel', notiz: 'Entwirft Schilder und Etiketten. Sieht sofort, was zu einem passt.', imHandy: true },
  nico: { id: 'nico', name: 'Nico', voll: 'Nico Hansen', ort: 'Südstrand · Radverleih', notiz: 'Radkurier mit Verleih an den Strandhütten. Träumt vom eigenen Radladen.', imHandy: true },
  levin: { id: 'levin', name: 'Levin', voll: 'Levin', ort: 'Nordmarkt · Bäckerei am Markt', notiz: 'Bäcker am Markt. Gibt Mo gern zwei Brötchen mit.', imHandy: false },
  marktmeister: { id: 'marktmeister', name: 'Marktmeister', voll: 'Marktmeister Nordmarkt', ort: 'Nordmarkt · Marktamt', notiz: 'Vergibt die Stände auf dem Nordmarkt. Antwortet nur mit Stempel.', imHandy: true },
  juna: { id: 'juna', name: 'Juna', voll: 'Juna Park', ort: 'Speicherbogen · am Fleet', notiz: 'Journalistin im dunkelblauen Mantel. Sucht die Wahrheit über die alte Markthalle und belegt alles zweimal.', imHandy: true },
  rika: { id: 'rika', name: 'Rika', voll: 'Rika Falkenberg', ort: 'Glasviertel · Falkenberg-Gruppe', notiz: 'Führt die Falkenberg-Gruppe. Kauft Häuser und spricht in ganzen Verträgen.', imHandy: true },
  ede: { id: 'ede', name: 'Ede', voll: 'Ede Kröger', ort: 'Werftkai · Bank vor der Kantine', notiz: 'Spricht für die Werft und ihre Arbeitsplätze. Steht mit Wilhelm auf dem Gründerfoto.', imHandy: true },
  wilhelm: { id: 'wilhelm', name: 'Wilhelm', voll: 'Wilhelm', ort: 'Kiezstraße 24', notiz: 'Dein Opa. Von ihm sind die Wohnung, der Brief und die drei Töpfe.', imHandy: false },
};

/** Sprechername für Untertitel. */
export const SPRECHER: Record<NpcId | 'du', string> = {
  mo: 'Mo', paula: 'Paula', benno: 'Benno', kalle: 'Kalle', wilhelm: 'Wilhelm', mira: 'Mira', else: 'Else', emre: 'Emre', yara: 'Yara', nico: 'Nico', levin: 'Levin', marktmeister: 'Marktmeister', juna: 'Juna', rika: 'Rika', ede: 'Ede', du: 'Du',
};

/** Reihenfolge in der Kontaktliste. */
export const KONTAKT_FOLGE: readonly NpcId[] = ['benno', 'mo', 'paula', 'mira', 'else', 'emre', 'yara', 'nico', 'marktmeister', 'juna', 'rika', 'ede'];

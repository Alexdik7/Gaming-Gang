/**
 * Aufgaben mit Karten (Etappe 2 Teil 2): Aufträge verteilen (M11), Abholtage zuordnen (M12), Farbe wählen (M13),
 * Sortiment auslegen (M16), Termin (M17), Fotovergleich (M18), Exposé (M19), Hauswahl (M21). Reine Daten und eine Prüfung ohne DOM – der Bildschirm „zuordnen“ und die Simulation
 * lesen beide von hier. Falsche Antworten kosten nichts: Es kommt ein Hinweis, und man versucht es noch einmal.
 */
import type { AssignId } from '../domain/types';

export interface AufgabeDef {
  /** zuweisen: jede Karte bekommt ein Fach · eine: genau eine Wahl · mehrere: genau `anzahl` Wahlen */
  art: 'zuweisen' | 'eine' | 'mehrere';
  oberzeile: string; titel: string; unter: string;
  karten: ReadonlyArray<{ id: string; titel: string; text: string }>;
  wahl: ReadonlyArray<{ id: string; name: string; unter?: string; hex?: string }>;
  anzahl: number;
  knopf: string;
  /** Symbol der Zeilen (Standard: Paket bei Karten, Pflanze bei der Auswahl) und Wort an der gewählten Zeile */
  symbol?: 'uhr' | 'auge' | 'bericht' | 'schluessel';
  status?: string;
  /** Zeichnung über der Auswahl */
  bild?: 'halle';
  /** Unwiderrufliche Wahl: Der Knopf fragt einmal nach */
  bestaetigen?: string;
}

export const SCHILD_FARBEN = {
  hafenblau: { name: 'Hafenblau', hex: '#2F5D7C' }, ankergold: { name: 'Ankergold', hex: '#C9973F' },
  krautgruen: { name: 'Krautgrün', hex: '#2E6B4A' }, ziegelrot: { name: 'Ziegelrot', hex: '#A8452F' },
} as const;
export type SchildFarbe = keyof typeof SCHILD_FARBEN;
export const istSchildFarbe = (v: unknown): v is SchildFarbe => typeof v === 'string' && v in SCHILD_FARBEN;

/** Sortiment am Marktstand (Baubuch, Produkttabelle). */
export const SORTIMENT = {
  '001': { name: 'Kiez Kush', unter: 'Nr. 001 · blaue Glöckchen, mild · 13 €' },
  '007': { name: 'Hafenperle', unter: 'Nr. 007 · Werftkai, riecht nach Salzluft · 28 €' },
  '010': { name: 'Kupferherz', unter: 'Nr. 010 · Speicherbogen, würzig und kräftig · 22 €' },
  '017': { name: 'Korallenstern', unter: 'Nr. 017 · Südstrand, süß und bunt · 29 €' },
} as const;

export const AUFGABEN: Record<AssignId, AufgabeDef> = {
  m11: {
    art: 'zuweisen', oberzeile: 'Mit Mo im Hof', titel: 'Zwei Aufträge, zwei Leute', unter: 'Einer geht für Mo, einer für dich. Wer bringt was?',
    karten: [
      { id: 'mira', titel: 'Mira · Hofwerkstatt', text: 'Ein Muster 001, gleich hinten im Hof abgeben.' },
      { id: 'haus', titel: 'Frau Sommer · Nr. 24, 2. Stock', text: 'Ein Muster 001, in den Briefkasten im Treppenhaus.' },
    ],
    wahl: [{ id: 'du', name: 'Ich' }, { id: 'mo', name: 'Mo' }],
    anzahl: 2, knopf: 'So machen wir das',
  },
  m12: {
    art: 'zuweisen', oberzeile: 'Emres Arbeitsplan', titel: 'Drei Karten, drei Abholtage', unter: 'Lies jede Karte genau. Jeder Tag wird nur einmal vergeben.',
    karten: [
      { id: 'schrauben', titel: 'Kiste Schrauben', text: 'Das Lager gibt nur am Wochenanfang aus.' },
      { id: 'kantine', titel: 'Lieferung für die Kantine', text: 'Muss frisch zur Schicht in der Wochenmitte da sein.' },
      { id: 'kran', titel: 'Ersatzteil für Kran 3', text: 'Der Kran steht bis Donnerstagabend. Danach sofort.' },
    ],
    wahl: [{ id: 'mo', name: 'Mo' }, { id: 'di', name: 'Di' }, { id: 'mi', name: 'Mi' }, { id: 'fr', name: 'Fr' }],
    anzahl: 3, knopf: 'Plan abgeben',
  },
  m13: {
    art: 'eine', oberzeile: 'Atelier am Eisvogel', titel: 'Welche Farbe bekommt dein Schild?', unter: 'Yara malt den Entwurf gleich in der Farbe, die du wählst. Jede passt.',
    karten: [],
    wahl: (Object.keys(SCHILD_FARBEN) as SchildFarbe[]).map(id => ({ id, name: SCHILD_FARBEN[id].name, hex: SCHILD_FARBEN[id].hex })),
    anzahl: 1, knopf: 'Diese Farbe',
  },
  m16: {
    art: 'mehrere', oberzeile: 'Dein Marktstand', titel: 'Was legst du aus?', unter: 'Else mag es blau und mild. Levin will etwas, das nach Hafen riecht. Wähl zwei Sorten.',
    karten: [],
    wahl: (Object.keys(SORTIMENT) as Array<keyof typeof SORTIMENT>).map(id => ({ id, name: SORTIMENT[id].name, unter: SORTIMENT[id].unter })),
    anzahl: 2, knopf: 'So auslegen',
  },
  m17: {
    art: 'eine', oberzeile: 'Mit Benno am Schaufenster', titel: 'Wann passt die Besichtigung?',
    unter: 'Benno kann erst nach Ladenschluss um 18 Uhr. Das Büro Falkenberg schickt bis 19 Uhr jemanden. Mittwochs stehst du am Marktstand.',
    karten: [],
    wahl: [{ id: 'mi', name: 'Mittwoch, 18:30 Uhr' }, { id: 'do17', name: 'Donnerstag, 17:00 Uhr' }, { id: 'do', name: 'Donnerstag, 18:30 Uhr' }, { id: 'fr', name: 'Freitag, 19:30 Uhr' }],
    anzahl: 1, knopf: 'Termin zusagen', symbol: 'uhr', status: 'Gewählt',
  },
  m18: {
    art: 'eine', oberzeile: 'Mit Juna am Fleet', titel: 'Was fehlt auf dem neuen Plan?',
    unter: 'Links die Aufnahme von 1962, rechts der Plan der Stadt. Tipp an, was verschwunden ist.', bild: 'halle',
    karten: [],
    wahl: [{ id: 'turm', name: 'Der Uhrturm' }, { id: 'tor', name: 'Das Haupttor mit dem Anker' }, { id: 'fluegel', name: 'Der Seitenflügel mit dem Bahnsteig' }, { id: 'dach', name: 'Das Glasdach' }],
    anzahl: 1, knopf: 'Das fehlt', symbol: 'auge', status: 'Markiert',
  },
  m19: {
    art: 'zuweisen', oberzeile: 'Exposé der Falkenberg-Gruppe', titel: 'Stimmt, was hier steht?',
    unter: 'Deine Gebäudeakte sagt: 32.000 €. Laden 46 m². Der Hof gehört allen im Haus. Das Wohnrecht im Dach bleibt bei Verkauf.',
    karten: [
      { id: 'preis', titel: 'Kaufpreis', text: '„Das Objekt wird für 32.000 € angeboten.“' },
      { id: 'flaeche', titel: 'Gewerbefläche', text: '„Gewerbefläche 131 m², bestehend aus Laden und Hof.“' },
      { id: 'wohnrecht', titel: 'Wohnrecht', text: '„Das Wohnrecht im Dachgeschoss erlischt mit dem Verkauf.“' },
    ],
    wahl: [{ id: 'ja', name: 'Stimmt' }, { id: 'nein', name: 'Stimmt nicht' }],
    anzahl: 3, knopf: 'So ist es', symbol: 'bericht',
  },
  m21: {
    art: 'eine', oberzeile: 'Hausversammlung im Hof', titel: 'Wem gehört Eck 24?',
    unter: 'Lies bei jedem Weg, wem das Haus danach gehört und was es dich kostet. Dein Wohnrecht bleibt in jedem Fall.',
    karten: [],
    wahl: [
      { id: 'benno', name: 'Benno kauft', unter: 'Eigentum: Benno. Gegenleistung: Du übernimmst eine Ladenschicht. Kosten für dich: keine.' },
      { id: 'eigen', name: 'Du kaufst', unter: 'Eigentum: du. Kosten: 32.000 € als Mietkauf, 20 % vom Überschuss des Ladens, bis die Summe erreicht ist. Bei Verlust kein Abzug.' },
      { id: 'falkenberg', name: 'Falkenberg kauft', unter: 'Eigentum: Falkenberg-Gruppe. Rika bezahlt eine neue Fassade. Kosten für dich: keine. Benno verliert sein Mitspracherecht.' },
      { id: 'genossenschaft', name: 'Genossenschaft', unter: 'Eigentum: alle Bewohner mit Anteilen. Gegenleistung: Du organisierst eine Versammlung. Der Laden wird gemeinsam geführt.' },
    ],
    anzahl: 1, knopf: 'Unterschreiben', bestaetigen: 'Wirklich unterschreiben? Das gilt.', symbol: 'schluessel', status: 'Gewählt',
  },
};

const TEXT = {
  anzahl: (n: number) => (n === 1 ? 'Wähl erst etwas aus.' : `Es fehlt noch etwas: Triff ${n === 2 ? 'beide' : `alle ${n}`} Entscheidungen.`),
  unbekannt: 'Das steht nicht zur Wahl.',
  m11: 'Einer für Mo, einer für dich. Sonst steht einer von euch nur herum.',
  m12dienstag: 'Emre: „Dienstag ist kein Lagerplatz.“ Am Dienstag wird nichts abgeholt.',
  m12doppelt: 'Jeder Abholtag wird nur einmal vergeben.',
  m12falsch: (titel: string) => `Fast. Lies die Karte „${titel}“ noch einmal.`,
  m16doppelt: 'Zweimal dieselbe Sorte ist keine Auswahl.',
  m16falsch: 'Das passt noch nicht zu beiden. Else will es blau und mild, Levin etwas vom Hafen.',
  m17: { mi: 'Mittwoch ist Markttag. Da stehst du am Stand.', do17: 'Um fünf hat Benno den Laden noch offen.', fr: 'Halb acht ist dem Büro zu spät. Die schicken nur bis 19 Uhr jemanden.' } as Record<string, string>,
  m18: { turm: 'Der Uhrturm steht auf beiden Bildern.', tor: 'Das Haupttor ist auf beiden Bildern da, samt Anker.', dach: 'Das Glasdach ist auf beiden Bildern zu sehen.' } as Record<string, string>,
  m19: (titel: string) => `Lies „${titel}“ noch einmal und vergleich mit deiner Akte.`,
} as const;

/** Prüft eine Antwort. '' = stimmt, sonst der Hinweis für die Ablehnung. */
export function pruefeAufgabe(id: AssignId, wahl: readonly string[]): string {
  const a = AUFGABEN[id];
  if (wahl.length !== a.anzahl) return TEXT.anzahl(a.anzahl);
  if (wahl.some(w => !a.wahl.some(x => x.id === w))) return TEXT.unbekannt;
  if (id === 'm11') return wahl[0] !== wahl[1] ? '' : TEXT.m11;
  if (id === 'm12') {
    if (wahl.includes('di')) return TEXT.m12dienstag;
    if (new Set(wahl).size !== wahl.length) return TEXT.m12doppelt;
    const soll = ['mo', 'mi', 'fr'];
    const i = wahl.findIndex((w, k) => w !== soll[k]);
    return i < 0 ? '' : TEXT.m12falsch(a.karten[i]!.titel);
  }
  if (id === 'm16') {
    if (wahl[0] === wahl[1]) return TEXT.m16doppelt;
    return wahl.includes('001') && wahl.includes('007') ? '' : TEXT.m16falsch;
  }
  if (id === 'm17') return wahl[0] === 'do' ? '' : TEXT.m17[wahl[0]!] ?? TEXT.unbekannt;
  if (id === 'm18') return wahl[0] === 'fluegel' ? '' : TEXT.m18[wahl[0]!] ?? TEXT.unbekannt;
  if (id === 'm19') {
    const soll = ['ja', 'nein', 'nein'];
    const i = wahl.findIndex((w, k) => w !== soll[k]);
    return i < 0 ? '' : TEXT.m19(a.karten[i]!.titel);
  }
  return '';
}

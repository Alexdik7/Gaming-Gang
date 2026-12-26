/**
 * Missionen M01–M10 (Etappe 1 und Etappe 2 Teil 1) als Daten. Titel, Ziel, Kernzeile und Abschluss stehen wörtlich so in
 * referenz/Daten/Missionen.json und im Baubuch Kapitel 8. Die Schritt-Texte (Wegpunkt, Zieltext) sind eigene,
 * kurze Anweisungen in du-Form.
 */
import type { MissionId, NpcId, StepId } from '../domain/types';

export interface MissionDef {
  id: MissionId;
  kapitel: 1;
  titel: string;
  voraussetzung: MissionId | null;
  ausloeser: string;
  ziel: string;
  sprecher: NpcId | 'du';
  /** vertonter Kern der Mission (Baubuch, wörtlich) */
  dialog: string;
  abschluss: string;
}

export const MISSIONEN: Record<MissionId, MissionDef> = {
  M01: {
    id: 'M01', kapitel: 1, titel: 'Ankunft', voraussetzung: null, ausloeser: 'Neues Spiel',
    ziel: 'Steig am Eck 24 aus, lies Wilhelms Brief und öffne das Dachgeschoss.',
    sprecher: 'wilhelm', dialog: 'Der Schlüssel klemmt. Heb die Tür ein bisschen an.', abschluss: 'Wohnrecht, 80 € einmalig',
  },
  M02: {
    id: 'M02', kapitel: 1, titel: 'Wer bist du?', voraussetzung: 'M01', ausloeser: 'Spiegel',
    ziel: 'Schließe die fünf Seiten des Editors ab. Bestätige die Vergangenheit.',
    sprecher: 'du', dialog: 'Den Blick kenn ich. Der Rest muss sich erst einleben.', abschluss: 'Figur, Herkunft und Spiegel',
  },
  M03: {
    id: 'M03', kapitel: 1, titel: 'Halbes Brötchen', voraussetzung: 'M02', ausloeser: 'Fenster',
    ziel: 'Öffne das Fenster, folge Kalles Blick und öffne Mo die Tür.',
    sprecher: 'mo', dialog: 'Du bringst das Brot, ich die Pizza. Wer hat die Möwe eingeladen?', abschluss: 'Mo, KiezChat',
  },
  M04: {
    id: 'M04', kapitel: 1, titel: 'Drei Töpfe', voraussetzung: 'M03', ausloeser: 'Fensterbank',
    ziel: 'Untersuche die drei Töpfe und fotografiere ihre Bodenzeichen für Paula, deren Kontakt Mo dir schickt.',
    sprecher: 'paula', dialog: 'Die blauen kenn ich. Dreh mal den Topf um. Ja, genau den.', abschluss: 'Lexikon 001, drei dauerhafte Fotos',
  },
  M05: {
    id: 'M05', kapitel: 1, titel: 'Das erste Glöckchen', voraussetzung: 'M04', ausloeser: 'Paulas Antwort',
    ziel: 'Wähle die fertige blaue Glocke aus und gestalte die erste Schachtel am Tisch.',
    sprecher: 'mo', dialog: 'Die Schachtel ist schicker als unsere Küche.', abschluss: 'Ein Muster und Tisch',
  },
  M06: {
    id: 'M06', kapitel: 1, titel: 'Der kurze Weg', voraussetzung: 'M05', ausloeser: 'Benno schreibt',
    ziel: 'Geh durch den Späti oder über die Gasse in den Hof. Übergib Benno das Muster und hör ihm zu.',
    sprecher: 'benno', dialog: 'Dein Opa hat immer aufgerundet. Beim Wechselgeld, meine ich.', abschluss: '13 €, Benno als Stammkunde',
  },
  M07: {
    id: 'M07', kapitel: 1, titel: 'Platter Hinterreifen', voraussetzung: 'M06', ausloeser: 'Hofwerkstatt',
    ziel: 'Hol den alten Drahtesel ab und fahr oder schiebe ihn bis zur Haltestelle.',
    sprecher: 'mo', dialog: 'Die Klingel funktioniert. Die hat er sich fürs Finale aufgehoben.', abschluss: 'Gebrauchtes Rad',
  },
  M08: {
    id: 'M08', kapitel: 1, titel: 'Unter der Uhr', voraussetzung: 'M07', ausloeser: 'Nordmarkt',
    ziel: 'Finde Else an der grünen Uhr. Bring ihren Bilderrahmen zum Café.',
    sprecher: 'else', dialog: 'Die am Rand sind die Interessanten. In der Mitte steht jeder gern.', abschluss: 'Hinweis auf Fotowand, 25 €',
  },
  M09: {
    id: 'M09', kapitel: 1, titel: 'Hinterm Holz', voraussetzung: 'M08', ausloeser: 'Dachwohnung',
    ziel: 'Wähle im Baumodus die lose Verkleidung. Öffne das Fach und betrachte die Rückseite des Fotos.',
    sprecher: 'du', dialog: 'Ede hatte damals schon diesen Blick.', abschluss: 'Gründerfoto, kostenloses Wandfinish',
  },
  M10: {
    id: 'M10', kapitel: 1, titel: 'G. A. 1991', voraussetzung: 'M09', ausloeser: 'Foto bei Benno',
    ziel: 'Vergleiche das Tor mit dem alten Zweitschlüssel im Eck 24. Nimm ihn an.',
    sprecher: 'benno', dialog: 'Der hing hier länger als mein Gewerbeschein.', abschluss: 'Ankerschlüssel, Rang 2 als Mindeststand',
  },
};

export const MISSION_FOLGE: readonly MissionId[] = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10'];

/** Ausblick für die Ziele-App: M11 ist sichtbar, aber gesperrt (Hinweis statt totem Knopf). */
export const AUSBLICK = {
  id: 'M11', titel: 'Zwei linke Hände', unterzeile: 'Danach mit Mo in den Hof', grund: 'Folgt im nächsten Teil',
} as const;

export const KAPITEL = { nr: 1, titel: 'Drei Töpfe und ein Traum', missionen: 10 } as const;

export interface SchrittDef {
  mission: MissionId | null;
  /** Text in der Ziele-App und in SIM.goal */
  ziel: string;
  /** Text der Wegpunkt-Pille */
  weg: string;
  /** Unterzeile in der Ziele-Liste, solange die Mission aktiv ist */
  kurz: string;
}

/** Alle Teilschritte in fester Reihenfolge (StepId aus domain/types). */
export const SCHRITT_FOLGE: readonly StepId[] = [
  'm01.bahn', 'm01.haustuer', 'm01.brief', 'm01.dach', 'm02.spiegel', 'm03.fenster', 'm03.blick', 'm03.tuer',
  'm04.toepfe', 'm04.paula', 'm05.glocke', 'm05.tisch', 'm06.auftrag', 'm06.hof', 'm06.benno',
  'm07.mira', 'm07.rad', 'm08.fahrt', 'm08.else', 'm08.cafe', 'm09.heim', 'm09.verkleidung', 'm09.foto', 'm10.benno', 'frei',
];

export const SCHRITTE: Record<StepId, SchrittDef> = {
  'm01.bahn': { mission: 'M01', ziel: 'Die Kiezbahn hält gleich am Eck 24.', weg: 'Die Bahn hält gleich', kurz: 'In der Kiezbahn' },
  'm01.haustuer': { mission: 'M01', ziel: 'Geh ins Treppenhaus von Nr. 24. Die Haustür ist gleich neben dem Späti.', weg: 'Geh ins Treppenhaus von Nr. 24', kurz: 'Zur Haustür neben dem Späti' },
  'm01.brief': { mission: 'M01', ziel: 'Sieh nach dem Briefkasten. Dort wartet ein Umschlag von Wilhelm.', weg: 'Sieh nach dem Briefkasten', kurz: 'Umschlag im Briefkasten' },
  'm01.dach': { mission: 'M01', ziel: 'Geh nach oben und schließ die Dachwohnung auf.', weg: 'Schließ die Dachwohnung auf', kurz: 'Drei Treppen hoch' },
  'm02.spiegel': { mission: 'M02', ziel: 'Sieh in den Spiegel. Zeig, wer du bist und woher du kommst.', weg: 'Sieh in den Spiegel', kurz: 'Am Spiegel neben der Tür' },
  'm03.fenster': { mission: 'M03', ziel: 'Öffne das Fenster zum Hafen.', weg: 'Öffne das Fenster', kurz: 'Fenster zum Hafen' },
  'm03.blick': { mission: 'M03', ziel: 'Folge Kalles Blick. Die Möwe schaut zur Tür.', weg: 'Folge Kalles Blick', kurz: 'Kalle schaut zur Tür' },
  'm03.tuer': { mission: 'M03', ziel: 'Es klopft. Öffne die Wohnungstür.', weg: 'Es klopft. Öffne die Tür', kurz: 'Jemand steht vor der Tür' },
  'm04.toepfe': { mission: 'M04', ziel: 'Untersuche die drei Töpfe auf der Fensterbank. Fotografiere ihre Bodenzeichen für Paula.', weg: 'Fotografiere die drei Bodenzeichen', kurz: 'Bodenzeichen fotografieren' },
  'm04.paula': { mission: 'M04', ziel: 'Paula hat geantwortet. Lies ihre Nachricht im KiezChat.', weg: 'Lies Paulas Antwort im KiezChat', kurz: 'Paulas Antwort lesen' },
  'm05.glocke': { mission: 'M05', ziel: 'Wähl am Fenster die fertige blaue Glocke aus.', weg: 'Wähl die blaue Glocke am Fenster', kurz: 'Blaue Glocke wählen' },
  'm05.tisch': { mission: 'M05', ziel: 'Geh zum Arbeitstisch. Gestalte die erste Schachtel und pack das Muster ein.', weg: 'Geh zum Arbeitstisch', kurz: 'Schachtel am Tisch gestalten' },
  'm06.auftrag': { mission: 'M06', ziel: 'Benno hat geschrieben. Öffne seine Nachricht am Handy und nimm den Auftrag an.', weg: 'Öffne Bennos Nachricht am Handy', kurz: 'Bennos Nachricht öffnen' },
  'm06.hof': { mission: 'M06', ziel: 'Geh in den Innenhof. Du kommst durch Eck 24 oder über die Seitengasse hin.', weg: 'Geh durch Eck 24 oder die Gasse in den Hof', kurz: 'Benno im Innenhof treffen' },
  'm06.benno': { mission: 'M06', ziel: 'Sprich Benno an und übergib ihm das Muster.', weg: 'Übergib Benno das Muster', kurz: 'Benno im Innenhof treffen' },
  'm07.mira': { mission: 'M07', ziel: 'Mira ist zurück. Geh zur Hofwerkstatt hinter dem Innenhof und frag nach Wilhelms altem Rad.', weg: 'Geh zu Mira in die Hofwerkstatt', kurz: 'Mira an der Hofwerkstatt' },
  'm07.rad': { mission: 'M07', ziel: 'Nimm den alten Drahtesel. Fahr oder schieb ihn durch die Seitengasse bis zur Haltestelle.', weg: 'Bring das Rad zur Haltestelle', kurz: 'Mit dem Rad zur Haltestelle' },
  'm08.fahrt': { mission: 'M08', ziel: 'Steig an der Haltestelle in die Kiezbahn 1 und fahr zum Nordmarkt. Das Rad darf mit.', weg: 'Fahr mit der Kiezbahn zum Nordmarkt', kurz: 'Kiezbahn 1 zum Nordmarkt' },
  'm08.else': { mission: 'M08', ziel: 'Finde Else. Sie steht auf dem Nordmarkt unter der grünen Uhr.', weg: 'Finde Else an der grünen Uhr', kurz: 'Else an der grünen Uhr' },
  'm08.cafe': { mission: 'M08', ziel: 'Bring Elses Bilderrahmen zum Café Milchschaum und häng ihn an die Fotowand.', weg: 'Bring den Rahmen zum Café Milchschaum', kurz: 'Rahmen an die Fotowand' },
  'm09.heim': { mission: 'M09', ziel: 'Fahr zurück zur Kiezstraße und geh hoch in die Dachwohnung.', weg: 'Zurück in die Dachwohnung', kurz: 'Zurück in die Dachwohnung' },
  'm09.verkleidung': { mission: 'M09', ziel: 'Sieh dir die Holzverkleidung an der Nordwand an. Wähl im Baumodus das lose Brett.', weg: 'Sieh dir die Holzverkleidung an', kurz: 'Lose Verkleidung finden' },
  'm09.foto': { mission: 'M09', ziel: 'Im Fach liegt ein altes Foto. Dreh es um und sieh dir die Rückseite an.', weg: 'Dreh das Foto um', kurz: 'Rückseite des Fotos' },
  'm10.benno': { mission: 'M10', ziel: 'Zeig Benno das Foto. Vergleich das Tor mit dem alten Zweitschlüssel und nimm ihn an.', weg: 'Zeig Benno das Foto', kurz: 'Foto bei Benno' },
  'frei': { mission: null, ziel: 'Kapitel 1 ist geschafft. Sieh dich frei um: Kiezstraße, Nordmarkt, dein Rad und die Kiezbahn gehören dir. Mo wartet im nächsten Teil.', weg: 'Sieh dich frei um', kurz: 'Freies Erkunden' },
};

/** Sondertexte, die nicht an einem einzelnen Schritt hängen. */
export const ZIEL_SONDER = {
  moZuhoeren: { ziel: 'Mo steht mit Pizza in der Tür. Hör ihm zu.', weg: 'Hör Mo zu' },
  musterFehlt: { ziel: 'Dir fehlt das Muster. Am Arbeitstisch in der Dachwohnung bekommst du kostenlos ein neues.', weg: 'Hol dir am Arbeitstisch ein neues Muster' },
  ladenZu: { ziel: 'Eck 24 hat zu. Nimm die Seitengasse links vom Laden in den Innenhof.', weg: 'Eck 24 hat zu. Nimm die Seitengasse in den Hof' },
  freiTitel: 'Zuhause',
  radHolen: { ziel: 'Dein Rad steht noch woanders. Hol es und bring es zur Haltestelle.', weg: 'Hol dein Rad' },
  bahnZurueck: { weg: 'Fahr mit der Kiezbahn zur Kiezstraße' },
} as const;

export function missionVon(step: StepId): MissionId | null { return SCHRITTE[step].mission; }
export function schrittIndex(step: StepId): number { return SCHRITT_FOLGE.indexOf(step); }
/** Missionen, die beim Erreichen von `step` abgeschlossen sein müssen. */
export function erledigtVor(step: StepId): MissionId[] {
  const m = SCHRITTE[step].mission;
  return m ? MISSION_FOLGE.slice(0, MISSION_FOLGE.indexOf(m)) : [...MISSION_FOLGE];
}

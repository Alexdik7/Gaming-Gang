/**
 * Missionen M01–M06 (Etappe 1) als Daten. Titel, Ziel, Kernzeile und Abschluss stehen wörtlich so in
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
};

export const MISSION_FOLGE: readonly MissionId[] = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'];

/** Ausblick für die Ziele-App: M07 ist sichtbar, aber gesperrt (Hinweis statt totem Knopf). */
export const AUSBLICK = {
  id: 'M07', titel: 'Platter Hinterreifen', unterzeile: 'Danach zur Hofwerkstatt', grund: 'Folgt in der nächsten Etappe',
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
  'm04.toepfe', 'm04.paula', 'm05.glocke', 'm05.tisch', 'm06.auftrag', 'm06.hof', 'm06.benno', 'frei',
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
  'frei': { mission: null, ziel: 'Sieh dich frei im Block um. Die Hofwerkstatt öffnet in der nächsten Etappe.', weg: 'Sieh dich frei um', kurz: 'Freies Erkunden' },
};

/** Sondertexte, die nicht an einem einzelnen Schritt hängen. */
export const ZIEL_SONDER = {
  moZuhoeren: { ziel: 'Mo steht mit Pizza in der Tür. Hör ihm zu.', weg: 'Hör Mo zu' },
  musterFehlt: { ziel: 'Dir fehlt das Muster. Am Arbeitstisch in der Dachwohnung bekommst du kostenlos ein neues.', weg: 'Hol dir am Arbeitstisch ein neues Muster' },
  ladenZu: { ziel: 'Eck 24 hat zu. Nimm die Seitengasse links vom Laden in den Innenhof.', weg: 'Eck 24 hat zu. Nimm die Seitengasse in den Hof' },
  freiTitel: 'Zuhause',
} as const;

export function missionVon(step: StepId): MissionId | null { return SCHRITTE[step].mission; }
export function schrittIndex(step: StepId): number { return SCHRITT_FOLGE.indexOf(step); }
/** Missionen, die beim Erreichen von `step` abgeschlossen sein müssen. */
export function erledigtVor(step: StepId): MissionId[] {
  const m = SCHRITTE[step].mission;
  return m ? MISSION_FOLGE.slice(0, MISSION_FOLGE.indexOf(m)) : [...MISSION_FOLGE];
}

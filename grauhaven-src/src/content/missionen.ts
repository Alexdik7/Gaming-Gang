/**
 * Missionen M01–M22 (Etappe 1 und Etappe 2) als Daten. Titel, Ziel, Kernzeile und Abschluss stehen wörtlich so in
 * referenz/Daten/Missionen.json und im Baubuch Kapitel 8. Die Schritt-Texte (Wegpunkt, Zieltext) sind eigene,
 * kurze Anweisungen in du-Form.
 */
import type { MissionId, NpcId, StepId } from '../domain/types';

export interface MissionDef {
  id: MissionId;
  kapitel: 1 | 2;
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
  M11: {
    id: 'M11', kapitel: 2, titel: 'Zwei linke Hände', voraussetzung: 'M10', ausloeser: 'Mo im Hof',
    ziel: 'Verteile zwei Musteraufträge auf Mo und dich. Holt die Quittungen zusammen ab.',
    sprecher: 'mo', dialog: 'Chef klingt gut. Sag mal, ist das jetzt dein Vorname?', abschluss: 'Mo als Lehrling, 40 €',
  },
  M12: {
    id: 'M12', kapitel: 2, titel: 'Schichtwechsel', voraussetzung: 'M11', ausloeser: 'Werftkantine',
    ziel: 'Hilf Emre, drei Auftragskarten dem richtigen Abholtag zuzuordnen.',
    sprecher: 'emre', dialog: 'Dienstag ist kein Lagerplatz.', abschluss: 'Emre und Arbeitsplan',
  },
  M13: {
    id: 'M13', kapitel: 2, titel: 'Farbe bekennen', voraussetzung: 'M12', ausloeser: 'Atelier am Eisvogel',
    ziel: 'Wähle mit Yara eine Farbe und setze das Ladenschild als Entwurf aufs Schaufenster.',
    sprecher: 'yara', dialog: 'Die Möwe guckt, als hätte sie schon bezahlt.', abschluss: 'Yara und Etiketten',
  },
  M14: {
    id: 'M14', kapitel: 2, titel: 'Nicos Wette', voraussetzung: 'M13', ausloeser: 'Südstrand',
    ziel: 'Begleite Nico zum Rummelpier. Beim Verlieren endet die Fahrt mit einer Revanche-Einladung.',
    sprecher: 'nico', dialog: 'Rückenwind zählt als Mannschaftsmitglied.', abschluss: 'Nico und Kurieraufträge',
  },
  M15: {
    id: 'M15', kapitel: 2, titel: 'Papierkram', voraussetzung: 'M14', ausloeser: 'Handy am Nordmarkt',
    ziel: 'Buche beim Marktmeister eine kostenlose Probeschicht und besetze deinen Stand.',
    sprecher: 'mo', dialog: 'Wir sind offiziell. Ich hab den Stempel gesehen.', abschluss: 'Marktstand, Rang 3',
  },
  M16: {
    id: 'M16', kapitel: 2, titel: 'In eigener Sache', voraussetzung: 'M15', ausloeser: 'Marktstand',
    ziel: 'Befrage zwei Besucher zu ihren Wünschen. Stelle ein passendes Sortiment aus.',
    sprecher: 'yara', dialog: 'Schreib auch auf, was liegen bleibt.', abschluss: 'Kundenbewertungen, 60 €',
  },
  M17: {
    id: 'M17', kapitel: 2, titel: 'Der rote Umschlag', voraussetzung: 'M16', ausloeser: 'Schaufenster Eck 24',
    ziel: 'Lies mit Benno die Verkaufsankündigung und vereinbare einen Besichtigungstermin.',
    sprecher: 'benno', dialog: 'Die wollten sogar wissen, wie breit meine Tür ist.', abschluss: 'Gebäudeakte',
  },
  M18: {
    id: 'M18', kapitel: 2, titel: 'Das zweite Foto', voraussetzung: 'M17', ausloeser: 'Junas Einladung',
    ziel: 'Vergleiche am Kanal zwei Aufnahmen der Markthalle. Markiere den fehlenden Seitenflügel.',
    sprecher: 'juna', dialog: 'Ein ganzer Bahnsteig. Auf dem neuen Plan ist da eine Toilette.', abschluss: 'Juna und Fotovergleich',
  },
  M19: {
    id: 'M19', kapitel: 2, titel: 'Was ist ein Haus wert?', voraussetzung: 'M18', ausloeser: 'Immobilienbüro',
    ziel: 'Prüfe Kaufpreis, Gewerbefläche und Wohnrecht. Nimm vier Angebote mit.',
    sprecher: 'rika', dialog: 'Mich interessiert der Hof. Den Laden können Sie behalten.', abschluss: 'Vier Finanzierungswege',
  },
  M20: {
    id: 'M20', kapitel: 2, titel: 'Drei Klingeln', voraussetzung: 'M19', ausloeser: 'Treppenhaus',
    ziel: 'Sprich mit Else, Benno und Mo über die Nutzung des Hofs. Notiere ihre Zusagen.',
    sprecher: 'else', dialog: 'Die Bank im Hof hab ich bezahlt. Die zieht nirgendwohin.', abschluss: 'Mieterrat',
  },
  M21: {
    id: 'M21', kapitel: 2, titel: 'Wem gehört Eck 24?', voraussetzung: 'M20', ausloeser: 'Hausversammlung',
    ziel: 'Wähle Benno, Eigenkauf, Falkenberg oder die Genossenschaft. Prüfe Eigentum und Kosten vor der Unterschrift.',
    sprecher: 'benno', dialog: 'Wenn du unterschreibst, guck vorher noch einmal aus dem Fenster.', abschluss: 'Wahl HAUS, Wohnrecht bleibt',
  },
  M22: {
    id: 'M22', kapitel: 2, titel: 'Schichtende', voraussetzung: 'M21', ausloeser: 'Einladung der Werft',
    ziel: 'Triff Ede nach seiner Schicht. Zeig das Foto und frag nach Wilhelm.',
    sprecher: 'ede', dialog: 'Du hast seine Augen. Hoffentlich nicht auch seinen Starrsinn.', abschluss: 'Werftzugang, Rang 4',
  },
};

export const MISSION_FOLGE: readonly MissionId[] = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'M11', 'M12', 'M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19', 'M20', 'M21', 'M22'];

/** Ausblick für die Ziele-App: Die nächste Mission ist sichtbar, aber gesperrt (Hinweis statt totem Knopf). */
export const AUSBLICK = {
  id: 'M23', titel: 'Ein eigener Schlüssel', unterzeile: 'Danach hat Mo zwei Schlüssel für dich', grund: 'Folgt im nächsten Teil',
} as const;

export const KAPITEL = { nr: 1, titel: 'Drei Töpfe und ein Traum', missionen: 10 } as const;
export const KAPITEL2 = { nr: 2, titel: 'Der Preis der Freundschaft', missionen: 12 } as const;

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
  'm07.mira', 'm07.rad', 'm08.fahrt', 'm08.else', 'm08.cafe', 'm09.heim', 'm09.verkleidung', 'm09.foto', 'm10.benno',
  'm11.mo', 'm11.plan', 'm11.liefern', 'm11.quittung', 'm12.fahrt', 'm12.emre', 'm12.karten', 'm13.fahrt', 'm13.yara', 'm13.farbe', 'm13.schild',
  'm14.fahrt', 'm14.nico', 'm14.wette', 'm15.fahrt', 'm15.buchen', 'm15.stand', 'm16.besucher', 'm16.sortiment',
  'm17.umschlag', 'm17.termin', 'm18.fahrt', 'm18.juna', 'm18.foto', 'm19.fahrt', 'm19.rika', 'm19.pruefen',
  'm20.heim', 'm20.klingeln', 'm21.versammlung', 'm21.wahl', 'm22.fahrt', 'm22.ede', 'm22.foto', 'frei',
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
  'm11.mo': { mission: 'M11', ziel: 'Mo wartet im Innenhof hinter Eck 24. Er will mit anpacken.', weg: 'Geh zu Mo in den Innenhof', kurz: 'Mo im Innenhof' },
  'm11.plan': { mission: 'M11', ziel: 'Zwei Musteraufträge sind da. Sprich mit Mo und verteil sie: einen für ihn, einen für dich.', weg: 'Verteil die zwei Aufträge mit Mo', kurz: 'Zwei Aufträge verteilen' },
  'm11.liefern': { mission: 'M11', ziel: 'Bring dein Muster selbst hin. Mo läuft mit seinem los.', weg: 'Bring dein Muster hin', kurz: 'Eigenen Auftrag ausliefern' },
  'm11.quittung': { mission: 'M11', ziel: 'Geliefert. Hol mit Mo die beiden Quittungen bei Benno im Hof ab.', weg: 'Hol mit Mo die Quittungen bei Benno', kurz: 'Quittungen bei Benno' },
  'm12.fahrt': { mission: 'M12', ziel: 'Fahr zum Werftkai. Am Nordmarkt steigst du in die Hafenbahn 2 um.', weg: 'Fahr zum Werftkai', kurz: 'Zum Werftkai fahren' },
  'm12.emre': { mission: 'M12', ziel: 'Emre steht vor der Werftkantine. Sprich ihn an.', weg: 'Sprich Emre an der Werftkantine an', kurz: 'Emre an der Werftkantine' },
  'm12.karten': { mission: 'M12', ziel: 'Hilf Emre: Leg die drei Auftragskarten auf den richtigen Abholtag.', weg: 'Ordne Emres drei Auftragskarten', kurz: 'Drei Karten, drei Abholtage' },
  'm13.fahrt': { mission: 'M13', ziel: 'Fahr mit der Hafenbahn 2 zum Speicherbogen. Unter dem Eisvogel liegt Yaras Atelier.', weg: 'Fahr zum Speicherbogen', kurz: 'Zum Speicherbogen fahren' },
  'm13.yara': { mission: 'M13', ziel: 'Yara steht vor dem Atelier am Eisvogel. Sprich sie an.', weg: 'Sprich Yara am Atelier an', kurz: 'Yara am Atelier' },
  'm13.farbe': { mission: 'M13', ziel: 'Such mit Yara eine Farbe für dein Ladenschild aus.', weg: 'Such mit Yara eine Farbe aus', kurz: 'Farbe fürs Ladenschild' },
  'm13.schild': { mission: 'M13', ziel: 'Fahr zurück zur Kiezstraße und setz den Entwurf ans Schaufenster von Eck 24.', weg: 'Setz den Entwurf ans Schaufenster von Eck 24', kurz: 'Entwurf ans Schaufenster' },
  'm14.fahrt': { mission: 'M14', ziel: 'Fahr mit der Kiezbahn 1 zum Südstrand. Nimm dein Rad mit.', weg: 'Fahr zum Südstrand', kurz: 'Zum Südstrand fahren' },
  'm14.nico': { mission: 'M14', ziel: 'Nico verleiht an den bunten Strandhütten Räder. Sprich ihn an.', weg: 'Sprich Nico am Radverleih an', kurz: 'Nico am Radverleih' },
  'm14.wette': { mission: 'M14', ziel: 'Die Wette gilt: Wer ist zuerst am Rummelpier? Fahr den Radweg nach Osten bis zum Tor.', weg: 'Fahr zum Tor am Rummelpier', kurz: 'Wettfahrt zum Rummelpier' },
  'm15.fahrt': { mission: 'M15', ziel: 'Fahr zum Nordmarkt. Dort ist ein Stand frei.', weg: 'Fahr zum Nordmarkt', kurz: 'Zum Nordmarkt fahren' },
  'm15.buchen': { mission: 'M15', ziel: 'Der Marktmeister sitzt in der Markthalle. Buch am Aushang neben dem Tor eine Probeschicht. Sie kostet nichts.', weg: 'Buch die Probeschicht an der Markthalle', kurz: 'Probeschicht buchen' },
  'm15.stand': { mission: 'M15', ziel: 'Die Schicht ist gebucht. Dein Stand steht links auf dem Markt unter den Bäumen. Mo wartet schon.', weg: 'Besetz deinen Stand', kurz: 'Stand besetzen' },
  'm16.besucher': { mission: 'M16', ziel: 'Frag zwei Leute auf dem Markt, was sie sich wünschen: Else an der Uhr und Levin vor der Bäckerei.', weg: 'Frag Else und Levin nach ihren Wünschen', kurz: 'Zwei Besucher befragen' },
  'm16.sortiment': { mission: 'M16', ziel: 'Geh zurück an deinen Stand und leg aus, was zu den beiden Wünschen passt.', weg: 'Leg am Stand das passende Sortiment aus', kurz: 'Sortiment auslegen' },
  'm17.umschlag': { mission: 'M17', ziel: 'Benno hat geschrieben: Am Schaufenster von Eck 24 klebt ein roter Umschlag. Fahr zur Kiezstraße und sieh ihn dir an.', weg: 'Sieh dir den roten Umschlag am Schaufenster an', kurz: 'Roten Umschlag ansehen' },
  'm17.termin': { mission: 'M17', ziel: 'Das Haus soll verkauft werden. Such mit Benno einen Termin für die Besichtigung, der allen passt.', weg: 'Such mit Benno einen Besichtigungstermin', kurz: 'Termin vereinbaren' },
  'm18.fahrt': { mission: 'M18', ziel: 'Eine Juna Park hat nach dir gefragt. Sie wartet am Speicherbogen am Fleet. Am Nordmarkt steigst du in die Hafenbahn 2 um.', weg: 'Fahr zum Speicherbogen', kurz: 'Zum Speicherbogen fahren' },
  'm18.juna': { mission: 'M18', ziel: 'Juna steht auf dem Platz am Speicherbogen, bei der Bank mit Blick aufs Fleet.', weg: 'Sprich mit Juna', kurz: 'Juna treffen' },
  'm18.foto': { mission: 'M18', ziel: 'Juna hat zwei Aufnahmen der Markthalle: eine alte und den neuen Plan der Stadt. Finde, was fehlt.', weg: 'Vergleich mit Juna die zwei Aufnahmen', kurz: 'Aufnahmen vergleichen' },
  'm19.fahrt': { mission: 'M19', ziel: 'Das Exposé für Eck 24 hängt im Büro Falkenberg aus. Es liegt im Glasviertel, Endstation der Hafenbahn 2.', weg: 'Fahr ins Glasviertel', kurz: 'Ins Glasviertel fahren' },
  'm19.rika': { mission: 'M19', ziel: 'Vor dem Bürohaus mit der goldenen Strebe wartet Rika Falkenberg.', weg: 'Sprich mit Rika Falkenberg', kurz: 'Rika treffen' },
  'm19.pruefen': { mission: 'M19', ziel: 'Prüf das Exposé gegen deine Gebäudeakte: Kaufpreis, Gewerbefläche und Wohnrecht.', weg: 'Prüf mit Rika das Exposé', kurz: 'Exposé prüfen' },
  'm20.heim': { mission: 'M20', ziel: 'Vier Angebote, ein Haus. Fahr zurück zur Kiezstraße. Im Hof warten die Nachbarn.', weg: 'Fahr zurück zur Kiezstraße', kurz: 'Zur Kiezstraße fahren' },
  'm20.klingeln': { mission: 'M20', ziel: 'Sprich im Innenhof mit Else, Benno und Mo darüber, wie der Hof genutzt werden soll. Merk dir ihre Zusagen.', weg: 'Sprich im Hof mit Else, Benno und Mo', kurz: 'Drei Zusagen sammeln' },
  'm21.versammlung': { mission: 'M21', ziel: 'Der Mieterrat steht. Benno eröffnet die Hausversammlung im Hof.', weg: 'Geh zu Benno, die Versammlung beginnt', kurz: 'Hausversammlung eröffnen' },
  'm21.wahl': { mission: 'M21', ziel: 'Vier Wege für Eck 24 liegen auf dem Tisch. Lies bei jedem, wem das Haus gehört und was es kostet. Dann unterschreib bei Benno.', weg: 'Entscheide bei Benno, wem Eck 24 gehört', kurz: 'Über das Haus entscheiden' },
  'm22.fahrt': { mission: 'M22', ziel: 'Ede Kröger will dich nach seiner Schicht sehen. Fahr zum Werftkai.', weg: 'Fahr zum Werftkai', kurz: 'Zum Werftkai fahren' },
  'm22.ede': { mission: 'M22', ziel: 'Ede sitzt nach der Schicht auf der Bank vor der Werftkantine.', weg: 'Sprich mit Ede', kurz: 'Ede treffen' },
  'm22.foto': { mission: 'M22', ziel: 'Zeig Ede das Gründerfoto aus dem Fach und frag ihn nach Wilhelm.', weg: 'Zeig Ede das Foto', kurz: 'Foto zeigen' },
  'frei': { mission: null, ziel: 'Eck 24 hat eine Zukunft, und an der Werft kennt man deinen Namen. Sieh dich frei um: sechs Stadtteile, zwei Bahnlinien und dein Rad gehören dir. Kapitel 3 folgt.', weg: 'Sieh dich frei um', kurz: 'Freies Erkunden' },
};

/** Sondertexte, die nicht an einem einzelnen Schritt hängen. */
export const ZIEL_SONDER = {
  moZuhoeren: { ziel: 'Mo steht mit Pizza in der Tür. Hör ihm zu.', weg: 'Hör Mo zu' },
  musterFehlt: { ziel: 'Dir fehlt das Muster. Am Arbeitstisch in der Dachwohnung bekommst du kostenlos ein neues.', weg: 'Hol dir am Arbeitstisch ein neues Muster' },
  ladenZu: { ziel: 'Eck 24 hat zu. Nimm die Seitengasse links vom Laden in den Innenhof.', weg: 'Eck 24 hat zu. Nimm die Seitengasse in den Hof' },
  freiTitel: 'Zuhause',
  radHolen: { ziel: 'Dein Rad steht noch woanders. Hol es und bring es zur Haltestelle.', weg: 'Hol dein Rad' },
  bahnZurueck: { weg: 'Fahr mit der Kiezbahn zur Kiezstraße' },
  radFehlt: { ziel: 'Die Wette gilt. Ohne Rad wird es eng: Hol es oder lauf los, das Tor am Rummelpier liegt im Osten.' },
} as const;

export function missionVon(step: StepId): MissionId | null { return SCHRITTE[step].mission; }
export function schrittIndex(step: StepId): number { return SCHRITT_FOLGE.indexOf(step); }
/** Missionen, die beim Erreichen von `step` abgeschlossen sein müssen. */
export function erledigtVor(step: StepId): MissionId[] {
  const m = SCHRITTE[step].mission;
  return m ? MISSION_FOLGE.slice(0, MISSION_FOLGE.indexOf(m)) : [...MISSION_FOLGE];
}

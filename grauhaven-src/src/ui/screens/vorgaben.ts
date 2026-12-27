/**
 * TABELLEN der Bildschirme (kleiner Editor, Brief, Tisch, Kasse) – Brücke zu src/content/.
 * Editor, Herkunft, Brief und Kasse lesen bereits aus src/content/ (editor.ts, herkunft.ts, texte.ts, shop.ts).
 * Noch eigener RÜCKFALL (bitte später nach src/content umziehen): Bennos Zeilen, Kassen-Zettel, Missionstitel,
 * Wuchsstufen-Wörter, Aroma-Grund, Klartext der Ablehnungsgründe. Hier nichts Neues ansiedeln.
 * Quellen: docs/STIL-FIGUREN.md Abschnitt 8, referenz/BAUBUCH.md Z. 165, 244, 252–258, 266–308, referenz/Daten/Flora.json.
 */
import type { Appearance, MissionId, OriginId, Reason, TemplateId } from '../../domain/types';
import * as ED from '../../content/editor';
import { HERKUENFTE, HERKUNFT_FOLGE } from '../../content/herkunft';
import { BRIEF as BRIEF_INHALT } from '../../content/texte';
import { SHOP, STARTGELD_CENT, QUITTUNG } from '../../content/shop';

export interface VorlageInfo {
  id: TemplateId;
  titel: string;
  text: string;
  /** Namensvorschlag, solange nichts Eigenes eingetragen ist */
  vorschlag: string;
  /** zwei Frisuren je Vorlage (Schlüssel in FRISUREN) */
  frisuren: [string, string];
  /** Farben der Rückfall-Karte, falls kein Brustbild kommt: Jacke, Haut, Haar */
  farben: [string, string, string];
  standard: Omit<Appearance, 'name'>;
}

/** Seit src/content/editor.ts steht, kommen alle Werte von dort – hier nur noch die Form, die die Bildschirme brauchen. */
function vorlage(t: TemplateId): VorlageInfo {
  const v = ED.VORLAGEN[t]; const fr = ED.frisurenVon(t);
  const { name, ...standard } = v.look;
  return {
    id: t, titel: v.titel, text: v.text, vorschlag: name, frisuren: [fr[0].id, fr[1].id],
    farben: [ED.JACKEN[v.look.jacke].hex, ED.HAUT[v.look.haut].hex, ED.HAARFARBEN[v.look.haarfarbe].hex], standard,
  };
}
export const VORLAGEN: Record<TemplateId, VorlageInfo> = { A: vorlage('A'), C: vorlage('C') };

export const FRISUREN: Record<string, { titel: string }> = ED.FRISUREN;

/** Sechs Haarfarben aus 04-B, von dunkel nach hell. */
export const HAARFARBEN: Array<{ hex: string; titel: string }> = ED.HAARFARBEN.map(f => ({ hex: f.hex, titel: f.name }));
export const HAUT: Array<{ hex: string; titel: string }> = ED.HAUT.map(f => ({ hex: f.hex, titel: f.name }));
export const AUGEN: Array<{ hex: string; titel: string }> = ED.AUGENFARBEN.map(f => ({ hex: f.hex, titel: f.name }));

export const ANREDEN: Array<{ id: Appearance['anrede']; titel: string }> = ED.ANREDEN.map(a => ({ ...a }));

/** Bart-Schlüssel der kleinen Auswahl (Seite Details). */
export const BART_AN = 'vollbart_kurz';
export const BART_AUS = 'kein';
export const BAERTE: Array<{ id: string; titel: string }> = [BART_AUS, BART_AN].map(k => ({ id: k, titel: ED.BAERTE[k].titel }));

/** Kleidung: je Teil die Variante von A (0) oder C (1). */
export const KLEIDUNG: Array<{ feld: 'jacke' | 'hose' | 'schuhe'; titel: string; wahl: [string, string]; farben: [string, string] }> = [
  { feld: 'jacke', titel: 'Jacke', wahl: [ED.JACKEN[0].name, ED.JACKEN[1].name], farben: [ED.JACKEN[0].hex, ED.JACKEN[1].hex] },
  { feld: 'hose', titel: 'Hose', wahl: [ED.HOSEN[0].name, ED.HOSEN[1].name], farben: [ED.HOSEN[0].hex, ED.HOSEN[1].hex] },
  { feld: 'schuhe', titel: 'Schuhe', wahl: [ED.SCHUHE[0].name, ED.SCHUHE[1].name], farben: [ED.SCHUHE[0].hex, ED.SCHUHE[1].hex] },
];

export const HERKUNFT: Array<{ id: OriginId; titel: string; text: string; folge: string }> =
  HERKUNFT_FOLGE.map(id => ({ id, titel: HERKUENFTE[id].titel, text: HERKUENFTE[id].text.join(' '), folge: HERKUENFTE[id].folge }));

/** Wilhelms Brief aus src/content/texte.ts. Zeilen ohne `ergaenzt` stehen wörtlich im Baubuch (Z. 244, 272). */
export const BRIEF: Array<{ text: string; ergaenzt?: true; art?: 'anrede' | 'gruss' }> = [
  { text: BRIEF_INHALT.anrede, ergaenzt: true, art: 'anrede' },
  ...BRIEF_INHALT.absaetze.map(a => (a.ergaenzt ? { text: a.text, ergaenzt: true as const } : { text: a.text })),
  { text: BRIEF_INHALT.gruss, ergaenzt: true, art: 'gruss' },
];

/** Bennos Zeile vor der Übergabe (Bild 05-05) und die Kiezkind-Abweichung (Baubuch Z. 254). */
export const BENNO_ZEILE = 'Die sind ja blau wie damals.';
export const BENNO_ZEILE_KIEZKIND = 'Immer noch die zweite Stufe übersprungen?';
/** Zettel an der Vertrauenskasse (eigene Zusatzzeile, ergaenzt). */
export const KASSEN_ZETTEL = 'Bin hinten im Hof. Nimm, was du brauchst. Das Geld kommt in die Dose. Benno';

export const UMSCHLAG_CENT = STARTGELD_CENT;
export const TOPF_CENT = SHOP.topf.cent;
export const TOPF_NAME = SHOP.topf.name;
export const QUITTUNG_UMSCHLAG = QUITTUNG.umschlag.id;

export const MISSIONSTITEL: Record<MissionId, string> = {
  M01: 'Ankunft', M02: 'Wer bist du?', M03: 'Halbes Brötchen', M04: 'Drei Töpfe', M05: 'Das erste Glöckchen', M06: 'Der kurze Weg',
  M07: 'Platter Hinterreifen', M08: 'Unter der Uhr', M09: 'Hinterm Holz', M10: 'G. A. 1991',
  M11: 'Zwei linke Hände', M12: 'Schichtwechsel', M13: 'Farbe bekennen', M14: 'Nicos Wette', M15: 'Papierkram', M16: 'In eigener Sache',
  M17: 'Der rote Umschlag', M18: 'Das zweite Foto', M19: 'Was ist ein Haus wert?', M20: 'Drei Klingeln', M21: 'Wem gehört Eck 24?', M22: 'Schichtende',
};

/** Wuchsstufen von Flora 001 (referenz/Daten/Flora.json). */
export const FLORA_NAME = 'Kiez Kush';
export const STUFEN = ['Eingerolltes Blatt', 'Grüne Spiralen', 'Drei blaue Glocken'];
export const ZEICHEN = ['I', 'II', 'III'];
export const PLATZ = ['Links', 'Mitte', 'Rechts'];

/** Sechs Aromen (STIL-UI, Bild 05-04) – in Etappe 1 alle gesperrt. */
export const AROMEN = ['Zitrone', 'Eisminze', 'Waldbeere', 'Wildhonig', 'Vanille', 'Chili-Glut'];
export const AROMA_GRUND = 'Kommt mit Paulas Vorrat';

/** Klartext, falls die Simulation keinen eigenen Hinweis mitliefert. */
export const GRUND: Record<Reason, string> = {
  falscher_schritt: 'Das geht gerade noch nicht.',
  speichern: 'Speichern hat nicht geklappt. Bitte noch einmal versuchen.',
  zu_weit: 'Du stehst zu weit weg. Geh näher ran.',
  keine_sicht: 'Da ist etwas im Weg. Stell dich so, dass du freie Sicht hast.',
  fehlt: 'Dir fehlt noch etwas dafür.',
  schon_erledigt: 'Das ist schon erledigt.',
  kein_geld: 'Dafür reicht dein Geld nicht.',
  geschlossen: 'Hier ist gerade geschlossen.',
  unbekannt: 'Das kenne ich nicht.',
  nicht_reif: 'Noch nicht reif – die Spiralen müssen erst aufgehen.',
  ungueltig: 'Die Eingabe passt so nicht.',
  doppelt: 'Das wurde schon ausgeführt.',
};

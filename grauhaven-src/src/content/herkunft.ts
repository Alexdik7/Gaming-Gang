/**
 * Die fünf Herkünfte (Baubuch „Die fünf Herkünfte“). Titel und Abweichungen aus dem Baubuch;
 * Kartentexte und Mos erste Zeile sind eigene Zusatzzeilen (ergaenzt).
 */
import type { OriginId } from '../domain/types';

export interface HerkunftDef {
  id: OriginId;
  titel: string;
  /** zwei kurze Zeilen für die Karte im Editor */
  text: [string, string];
  /** was sich im Einstieg ändert (für die Karte, klein) */
  folge: string;
  /** Mos erste Zeile an der Tür (s03_mo), je Herkunft anders */
  mo: { text: string; ergaenzt: true };
}

export const HERKUNFT_FOLGE: readonly OriginId[] = ['kiezkind', 'neuanfang', 'familienerbe', 'unternehmer', 'rueckkehrer'];

export const HERKUENFTE: Record<OriginId, HerkunftDef> = {
  kiezkind: {
    id: 'kiezkind', titel: 'Kiezkind',
    text: ['Du bist hier im Haus groß geworden.', 'Jede Stufe im Treppenhaus kennst du noch.'],
    folge: 'Benno erkennt dich wieder.',
    mo: { text: 'Warte mal. Du bist doch das Kind aus Nummer 24. Benno erzählt heute noch von dir.', ergaenzt: true },
  },
  neuanfang: {
    id: 'neuanfang', titel: 'Neuanfang',
    text: ['Du kommst von weit her und kennst hier niemanden.', 'Genau deshalb bist du gekommen.'],
    folge: 'Mo kennt dich aus Wilhelms Brief.',
    mo: { text: 'Mo Demir. Wilhelm hat mir geschrieben, dass du kommst.', ergaenzt: true },
  },
  familienerbe: {
    id: 'familienerbe', titel: 'Familienerbe',
    text: ['Opa Wilhelm hat dir die Wohnung vermacht.', 'Was er sonst noch hinterlassen hat, weißt du nicht.'],
    folge: 'Im Bilderrahmen steckt eine Notiz von Wilhelm.',
    mo: { text: 'Du hast Wilhelms Augen. Das hätte ihm gefallen.', ergaenzt: true },
  },
  unternehmer: {
    id: 'unternehmer', titel: 'Gescheiterter Unternehmer',
    text: ['Deine Firma ist pleite, dein Konto ist leer.', 'Hier fängst du klein wieder an.'],
    folge: 'Ein alter Geschäftspartner meldet sich.',
    mo: { text: 'Wilhelm meinte, du kannst rechnen. Dann rechne mal: zwei Leute, eine Pizza.', ergaenzt: true },
  },
  rueckkehrer: {
    id: 'rueckkehrer', titel: 'Rückkehrer',
    text: ['Vor Jahren bist du weggegangen.', 'Jetzt stehst du wieder im Regen vor Eck 24.'],
    folge: 'Ein alter Freund arbeitet jetzt für Rika.',
    mo: { text: 'Lange weg gewesen, hm? Die Pizza ist noch dieselbe. Der Rest nicht.', ergaenzt: true },
  },
};

/** Wilhelms Notiz im Bilderrahmen (Herkunft Familienerbe) – wörtlich aus dem Baubuch. */
export const NOTIZ_RAHMEN = 'Wo der Lack ab ist';

export function istHerkunft(x: unknown): x is OriginId {
  return typeof x === 'string' && (HERKUNFT_FOLGE as readonly string[]).includes(x);
}

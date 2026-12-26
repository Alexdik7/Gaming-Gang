/** Flora 001 und die drei Starttöpfe (Baubuch Kapitel 7, referenz/Daten/Flora.json). Reine Fantasiepflanze. */
import type { PotStage, PotState } from '../domain/types';

export interface FloraDef {
  id: '001';
  name: string;
  fundort: string;
  /** Namen der drei Wachstumsstufen I, II, III */
  stufen: readonly [string, string, string];
  basisCent: number;
  lexikon: string;
}

export const FLORA: Record<'001', FloraDef> = {
  '001': {
    id: '001', name: 'Kiez Kush', fundort: 'Kiezstraße',
    stufen: ['eingerolltes Blatt', 'grüne Spiralen', 'drei blaue Glocken'], basisCent: 1300,
    lexikon: 'Wächst seit Jahren auf Wilhelms Fensterbank. Erst rollt sich ein Blatt, dann kommen grüne Spiralen, am Ende drei blaue Glocken.',
  },
};

export const ROEMISCH: Record<1 | 2 | 3, string> = { 1: 'I', 2: 'II', 3: 'III' };

/** Starttöpfe von links nach rechts: je eine Stufe, Bodenzeichen = Stufe. Nur topf3 ist reif. */
export const START_TOEPFE: ReadonlyArray<{ id: string; punkt: string; stage: PotStage; zeichen: 1 | 2 | 3 }> = [
  { id: 'topf1', punkt: 'p:topf1', stage: 1, zeichen: 1 },
  { id: 'topf2', punkt: 'p:topf2', stage: 2, zeichen: 2 },
  { id: 'topf3', punkt: 'p:topf3', stage: 3, zeichen: 3 },
];

export function neueToepfe(): PotState[] {
  return START_TOEPFE.map(t => ({ id: t.id, flora: '001' as const, stage: t.stage, zeichen: t.zeichen, untersucht: false, fotografiert: false, gepflueckt: false }));
}

export function topfPunkt(pot: string): string | null {
  return START_TOEPFE.find(t => t.id === pot)?.punkt ?? null;
}

/** Texte für den Fensterbank-Bildschirm. */
export function topfInfo(p: PotState): { oberzeile: string; titel: string; unterzeile: string; reif: boolean; zeichen: string; status: string } {
  const f = FLORA[p.flora];
  const nr = START_TOEPFE.findIndex(t => t.id === p.id) + 1;
  const stufe = f.stufen[p.stage - 1];
  const reif = p.stage === 3;
  return {
    oberzeile: `TOPF 0${nr} / 03`,
    titel: f.name,
    unterzeile: `${stufe.charAt(0).toUpperCase()}${stufe.slice(1)} · Stufe ${p.stage} von 3`,
    reif,
    zeichen: ROEMISCH[p.zeichen],
    status: p.gepflueckt ? 'Eine Glocke fehlt schon' : reif ? 'Bereit für die Schachtel' : 'Noch nicht so weit',
  };
}

/** Aromen sind in Etappe 1 gesperrt (W-15). „Ohne Aroma“ ist voreingestellt. */
export const AROMEN: ReadonlyArray<{ id: string; name: string; gesperrt: boolean; grund?: string }> = [
  { id: 'ohne', name: 'Ohne Aroma', gesperrt: false },
  { id: 'zitrone', name: 'Zitrone', gesperrt: true, grund: 'Noch gesperrt. Aromen kommen später.' },
  { id: 'eisminze', name: 'Eisminze', gesperrt: true, grund: 'Noch gesperrt. Aromen kommen später.' },
  { id: 'waldbeere', name: 'Waldbeere', gesperrt: true, grund: 'Noch gesperrt. Aromen kommen später.' },
  { id: 'wildhonig', name: 'Wildhonig', gesperrt: true, grund: 'Noch gesperrt. Aromen kommen später.' },
  { id: 'vanille', name: 'Vanille', gesperrt: true, grund: 'Noch gesperrt. Aromen kommen später.' },
  { id: 'chili', name: 'Chili-Glut', gesperrt: true, grund: 'Noch gesperrt. Aromen kommen später.' },
];

export const SCHACHTELN: ReadonlyArray<{ id: 'original'; name: string; cent: number; text: string }> = [
  { id: 'original', name: 'Originalschachtel', cent: 0, text: 'Wilhelms alte Papierschachtel. Kostenlos.' },
];

/** Gegenstände im Rucksack: Name, Verwendung, verkäuflich. */
export const DINGE: Record<string, { name: string; text: string; verkaeuflich: boolean }> = {
  schluessel: { name: 'Schlüssel', text: 'Kiezstraße · Dachgeschoss', verkaeuflich: false },
  brief: { name: 'Wilhelms Brief', text: 'Aus dem Umschlag im Briefkasten', verkaeuflich: false },
  broetchen: { name: 'Halbes Brötchen', text: 'Dein Rest vom Bahnhof', verkaeuflich: false },
  glocke001: { name: 'Blaue Glocke', text: 'Kiez Kush · frisch gepflückt', verkaeuflich: false },
  muster001: { name: 'Kiez Kush', text: 'Muster für Benno', verkaeuflich: false },
  topf: { name: 'Terrakottatopf', text: 'Leer. Platz für die nächste Pflanze', verkaeuflich: false },
  rad: { name: 'Gebrauchtes Rad', text: 'Wilhelms Drahtesel · von Mira geflickt', verkaeuflich: false },
  rahmen: { name: 'Elses Bilderrahmen', text: 'Für die Fotowand im Café Milchschaum', verkaeuflich: false },
  gruenderfoto: { name: 'Gründerfoto', text: 'Fünf vor dem Hoftor · „G. A. 1991“', verkaeuflich: false },
  ankerschluessel: { name: 'Ankerschlüssel', text: 'Zweitschlüssel mit Anker am Griff', verkaeuflich: false },
};

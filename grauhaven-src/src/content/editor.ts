/**
 * Kleiner Editor für Etappe 1 (docs/STIL-FIGUREN.md Abschnitt 8): 2 Vorlagen, 2 Frisuren je Vorlage, 6 Haarfarben,
 * Kleidung von A und C frei kombinierbar. Farbwerte aus dem Figurenblatt. Reine Daten und Prüfungen, kein DOM.
 */
import type { Appearance, TemplateId } from '../domain/types';

export interface Farbe { name: string; hex: string }

/** Haarfarben von links nach rechts wie in Bild 04-B gemessen. Index 1 ist der Standard beider Vorlagen. */
export const HAARFARBEN: readonly Farbe[] = [
  { name: 'Schwarz', hex: '#231E1B' },
  { name: 'Dunkelbraun', hex: '#342115' },
  { name: 'Kastanie', hex: '#4E3320' },
  { name: 'Haselnuss', hex: '#704B2D' },
  { name: 'Dunkelblond', hex: '#A0774B' },
  { name: 'Sandblond', hex: '#BB9A75' },
];

/** Hauttöne (Index 2 = Vorlage A, 3 = Vorlage C). */
export const HAUT: readonly Farbe[] = [
  { name: 'Hell', hex: '#E6B99C' },
  { name: 'Hell warm', hex: '#DCA283' },
  { name: 'Oliv hell', hex: '#C08260' },
  { name: 'Hellbraun', hex: '#C4855F' },
  { name: 'Braun', hex: '#9A6243' },
  { name: 'Dunkelbraun', hex: '#6B432E' },
];

export const AUGENFARBEN: readonly Farbe[] = [
  { name: 'Braun', hex: '#4A3222' },
  { name: 'Dunkelbraun', hex: '#2E1F16' },
  { name: 'Grün', hex: '#5B6B45' },
  { name: 'Blau', hex: '#4F6E8A' },
  { name: 'Grau', hex: '#6E7477' },
];

export interface FrisurDef { id: string; titel: string; vorlage: TemplateId }
/** Zwei Frisuren je Vorlage; die erste ist jeweils der Standard. */
export const FRISUREN: Record<string, FrisurDef> = {
  locken_kurz: { id: 'locken_kurz', titel: 'Kurze Locken', vorlage: 'A' },
  geschoren: { id: 'geschoren', titel: 'Kurz geschoren', vorlage: 'A' },
  dutt: { id: 'dutt', titel: 'Hoher Dutt', vorlage: 'C' },
  locken_offen: { id: 'locken_offen', titel: 'Offene Locken', vorlage: 'C' },
};
export function frisurenVon(t: TemplateId): FrisurDef[] { return Object.values(FRISUREN).filter(f => f.vorlage === t); }

export const BAERTE: Record<string, { id: string; titel: string }> = {
  kein: { id: 'kein', titel: 'Kein Bart' },
  vollbart_kurz: { id: 'vollbart_kurz', titel: 'Kurzer Vollbart' },
};

export interface Kleidung { name: string; hex: string; von: TemplateId }
/** Kleidung: Index 0 = Teil von Vorlage A, Index 1 = Teil von Vorlage C. Frei kombinierbar. */
export const JACKEN: readonly Kleidung[] = [
  { name: 'Grüne Bomberjacke', hex: '#3A3B30', von: 'A' },
  { name: 'Rostroter Blouson', hex: '#6A3328', von: 'C' },
];
export const HOSEN: readonly Kleidung[] = [
  { name: 'Dunkle Jeans', hex: '#3C3735', von: 'A' },
  { name: 'Petrolhose', hex: '#28343A', von: 'C' },
];
export const SCHUHE: readonly Kleidung[] = [
  { name: 'Helle Sneaker', hex: '#DCC9B4', von: 'A' },
  { name: 'Braune Stiefel', hex: '#63493A', von: 'C' },
];

export const ANREDEN: ReadonlyArray<{ id: Appearance['anrede']; titel: string }> = [
  { id: 'sie', titel: 'Sie' }, { id: 'er', titel: 'Er' }, { id: 'neutral', titel: 'Neutral' },
];

export const GROESSE = { min: 1.58, max: 1.94 } as const;
export const STATUR = { min: -1, max: 1 } as const;
export const NAME_MAX = 16;
export const NAMENSVORSCHLAEGE: Record<TemplateId, readonly string[]> = {
  A: ['Jonas', 'Kerem', 'Lukas', 'Milan', 'Timo', 'Robin'],
  C: ['Lina', 'Aylin', 'Marie', 'Noa', 'Jule', 'Robin'],
};

export interface VorlageDef { id: TemplateId; titel: string; text: string; look: Appearance }
export const VORLAGEN: Record<TemplateId, VorlageDef> = {
  A: {
    id: 'A', titel: 'Vorlage A', text: 'Grüne Bomberjacke, dunkle Jeans, helle Schuhe.',
    look: { template: 'A', name: 'Jonas', anrede: 'er', haut: 2, frisur: 'locken_kurz', haarfarbe: 1, augen: 0, bart: 'vollbart_kurz', brille: false, statur: 0, groesse: 1.8, jacke: 0, hose: 0, schuhe: 0 },
  },
  C: {
    id: 'C', titel: 'Vorlage C', text: 'Rostroter Blouson, Petrolhose, braune Stiefel.',
    look: { template: 'C', name: 'Lina', anrede: 'sie', haut: 3, frisur: 'dutt', haarfarbe: 0, augen: 0, bart: 'kein', brille: false, statur: 0, groesse: 1.7, jacke: 1, hose: 1, schuhe: 1 },
  },
};
export const VORLAGEN_FOLGE: readonly TemplateId[] = ['A', 'C'];

/** Frische Kopie der Standardwerte einer Vorlage. */
export function standardLook(t: TemplateId): Appearance { return { ...VORLAGEN[t].look }; }

/** Die fünf Seiten des Editors. */
export const EDITOR_SEITEN = [
  { id: 'identitaet', titel: 'Identität' },
  { id: 'gesicht', titel: 'Gesicht und Haare' },
  { id: 'details', titel: 'Details' },
  { id: 'kleidung', titel: 'Kleidung' },
  { id: 'herkunft', titel: 'Herkunft' },
] as const;
export type EditorSeite = typeof EDITOR_SEITEN[number]['id'];

export const EDITOR_TEXTE = {
  titel: 'Deine Figur', weiter: 'Weiter', bestaetigen: 'Vergangenheit bestätigen', schnellstart: 'Schnellstart',
  zufall: 'Zufall', rueckgaengig: 'Rückgängig', spaeter: 'Kommt später', namensfeld: 'Dein Name',
  aendern: 'Aussehen übernehmen',
} as const;

/* ------------------------------ Prüfungen ------------------------------ */

const NAME_RE = /^[\p{L}](?:[\p{L} -]{0,14}[\p{L}])?$/u;

/** Name: 1–16 Zeichen, nur Buchstaben, Leerzeichen und Bindestrich; beginnt und endet mit einem Buchstaben. */
export function pruefeName(roh: string): { ok: true; name: string } | { ok: false; fehler: string } {
  if (typeof roh !== 'string') return { ok: false, fehler: 'Gib einen Namen ein.' };
  const name = roh.trim().replace(/\s+/g, ' ');
  if (name.length < 1) return { ok: false, fehler: 'Gib einen Namen ein.' };
  if (name.length > NAME_MAX) return { ok: false, fehler: `Der Name darf höchstens ${NAME_MAX} Zeichen haben.` };
  if (!NAME_RE.test(name)) return { ok: false, fehler: 'Im Namen gehen nur Buchstaben, Leerzeichen und Bindestrich.' };
  return { ok: true, name };
}

const istIndex = (v: unknown, n: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < n;
const istZahl = (v: unknown, a: number, b: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= a - 1e-9 && v <= b + 1e-9;

/** Prüft ein Aussehen vollständig und liefert eine saubere Kopie (nur bekannte Felder). */
export function pruefeLook(roh: unknown): { ok: true; look: Appearance } | { ok: false; fehler: string } {
  if (!roh || typeof roh !== 'object') return { ok: false, fehler: 'Das Aussehen fehlt.' };
  const l = roh as Record<string, unknown>;
  if (l.template !== 'A' && l.template !== 'C') return { ok: false, fehler: 'Unbekannte Vorlage.' };
  const n = pruefeName(l.name as string);
  if (!n.ok) return { ok: false, fehler: n.fehler };
  if (l.anrede !== 'sie' && l.anrede !== 'er' && l.anrede !== 'neutral') return { ok: false, fehler: 'Unbekannte Anrede.' };
  if (!istIndex(l.haut, HAUT.length)) return { ok: false, fehler: 'Unbekannter Hautton.' };
  if (typeof l.frisur !== 'string' || !Object.prototype.hasOwnProperty.call(FRISUREN, l.frisur)) return { ok: false, fehler: 'Unbekannte Frisur.' };
  if (!istIndex(l.haarfarbe, HAARFARBEN.length)) return { ok: false, fehler: 'Unbekannte Haarfarbe.' };
  if (!istIndex(l.augen, AUGENFARBEN.length)) return { ok: false, fehler: 'Unbekannte Augenfarbe.' };
  if (typeof l.bart !== 'string' || !Object.prototype.hasOwnProperty.call(BAERTE, l.bart)) return { ok: false, fehler: 'Unbekannter Bart.' };
  if (typeof l.brille !== 'boolean') return { ok: false, fehler: 'Angabe zur Brille fehlt.' };
  if (!istZahl(l.statur, STATUR.min, STATUR.max)) return { ok: false, fehler: 'Statur außerhalb des Bereichs.' };
  if (!istZahl(l.groesse, GROESSE.min, GROESSE.max)) return { ok: false, fehler: 'Größe außerhalb des Bereichs.' };
  if (!istIndex(l.jacke, JACKEN.length)) return { ok: false, fehler: 'Unbekannte Jacke.' };
  if (!istIndex(l.hose, HOSEN.length)) return { ok: false, fehler: 'Unbekannte Hose.' };
  if (!istIndex(l.schuhe, SCHUHE.length)) return { ok: false, fehler: 'Unbekannte Schuhe.' };
  return {
    ok: true,
    look: {
      template: l.template, name: n.name, anrede: l.anrede, haut: l.haut, frisur: l.frisur, haarfarbe: l.haarfarbe,
      augen: l.augen, bart: l.bart, brille: l.brille, statur: l.statur, groesse: l.groesse, jacke: l.jacke, hose: l.hose, schuhe: l.schuhe,
    },
  };
}

/* ------------------------------- Zufall ------------------------------- */

/** Kleiner, fester Zufallsgenerator (mulberry32). Gleicher Seed = gleiche Folge. */
export function zufall(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Zufälliges, immer gültiges Aussehen aus einem Seed. Mit `vorlage` bleibt die Vorlage fest. */
export function zufallsLook(seed: number, vorlage?: TemplateId): Appearance {
  const r = zufall(seed);
  const pick = (n: number) => Math.floor(r() * n);
  const template: TemplateId = vorlage ?? (r() < 0.5 ? 'A' : 'C');
  const fr = frisurenVon(template);
  const namen = NAMENSVORSCHLAEGE[template];
  return {
    template,
    name: namen[pick(namen.length)],
    anrede: template === 'A' ? 'er' : 'sie',
    haut: pick(HAUT.length),
    frisur: fr[pick(fr.length)].id,
    haarfarbe: pick(HAARFARBEN.length),
    augen: pick(AUGENFARBEN.length),
    bart: template === 'A' && r() < 0.6 ? 'vollbart_kurz' : 'kein',
    brille: false,
    statur: Math.round((r() * 2 - 1) * 10) / 10,
    groesse: Math.round((template === 'A' ? 1.72 + r() * 0.18 : 1.62 + r() * 0.16) * 100) / 100,
    jacke: pick(JACKEN.length),
    hose: pick(HOSEN.length),
    schuhe: pick(SCHUHE.length),
  };
}

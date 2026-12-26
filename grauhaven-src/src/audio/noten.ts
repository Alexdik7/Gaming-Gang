/**
 * Reine Teile des Tons: Tonhöhen, Motive, Lautstärke-Kurven, Variation, Schritt-Profile, Ziele der Dauergeräusche.
 * Kein WebAudio, kein Zufall – alles aus Zählern berechnet und darum prüfbar.
 */
import type { Weather } from '../domain/types';

export type Bus = 'musik' | 'stimmen' | 'umgebung';

/** Dauer der weichen Übergänge zwischen zwei Umgebungen in Sekunden. */
export const UEBERGANG = 0.8;

/** Grundpegel der drei Summen bei Regler 1. */
export const BUS_PEGEL: Record<Bus, number> = { musik: 0.8, stimmen: 0.9, umgebung: 0.9 };

/** MIDI-Nummer → Frequenz in Hertz (69 = a′ = 440 Hz). */
export function midiHz(n: number): number {
  return 440 * Math.pow(2, (n - 69) / 12);
}

/** Regler 0…1 → Verstärkung. Quadratisch, weil das Ohr Lautstärke nicht linear hört; alles außerhalb wird begrenzt. */
export function reglerKurve(v: number): number {
  if (!Number.isFinite(v)) return 0;
  const x = Math.min(1, Math.max(0, v));
  return x * x;
}

/** Goldener Schnitt: aus einem Zähler wird eine gut verteilte Zahl 0…1 (gleicher Zähler → gleiche Zahl). */
export function streuung(zaehler: number): number {
  const x = (Math.abs(Math.floor(zaehler)) + 1) * 0.6180339887498949;
  return x - Math.floor(x);
}

/** Tonhöhen-Faktor um 1 herum, z. B. spanne 0,06 → 0,94…1,06. */
export function variation(zaehler: number, spanne: number): number {
  return 1 + (streuung(zaehler) * 2 - 1) * spanne;
}

/* ------------------------------- Motive ------------------------------- */

export type Stimme = 'balg' | 'horn';
/** n = MIDI-Ton, t = Beginn in Schlägen, d = Dauer in Schlägen, v = Lautstärke 0…1 */
export interface Note { n: number; t: number; d: number; v: number; stimme: Stimme }
export interface Motiv { bpm: number; noten: Note[] }

/**
 * Eigene Motive (für dieses Spiel geschrieben).
 * wilhelm: ruhige Melodie in d-Moll, sieben Töne über einem liegenden Bass – wie ein altes Harmonium im Treppenhaus.
 * hafen: Hornquinte D–A wie ein Schiffshorn, darüber steigt eine kurze Figur zum hohen D.
 */
export const MOTIVE: Record<'wilhelm' | 'hafen', Motiv> = {
  wilhelm: {
    bpm: 66,
    noten: [
      { n: 50, t: 0, d: 4.5, v: 0.32, stimme: 'balg' },
      { n: 62, t: 0, d: 1, v: 0.5, stimme: 'balg' },
      { n: 65, t: 1, d: 1, v: 0.5, stimme: 'balg' },
      { n: 69, t: 2, d: 1.5, v: 0.55, stimme: 'balg' },
      { n: 67, t: 3.5, d: 0.5, v: 0.45, stimme: 'balg' },
      { n: 64, t: 4, d: 1, v: 0.48, stimme: 'balg' },
      { n: 45, t: 4.5, d: 1.5, v: 0.3, stimme: 'balg' },
      { n: 65, t: 5, d: 1, v: 0.46, stimme: 'balg' },
      { n: 50, t: 6, d: 2.5, v: 0.32, stimme: 'balg' },
      { n: 62, t: 6, d: 2.5, v: 0.5, stimme: 'balg' },
    ],
  },
  hafen: {
    bpm: 84,
    noten: [
      { n: 38, t: 0, d: 2.5, v: 0.5, stimme: 'horn' },
      { n: 45, t: 0, d: 2.5, v: 0.42, stimme: 'horn' },
      { n: 62, t: 1.5, d: 0.5, v: 0.42, stimme: 'balg' },
      { n: 69, t: 2, d: 1, v: 0.48, stimme: 'balg' },
      { n: 67, t: 3, d: 0.5, v: 0.42, stimme: 'balg' },
      { n: 69, t: 3.5, d: 0.5, v: 0.45, stimme: 'balg' },
      { n: 50, t: 4, d: 2.5, v: 0.4, stimme: 'horn' },
      { n: 57, t: 4, d: 2.5, v: 0.34, stimme: 'horn' },
      { n: 74, t: 4, d: 2.5, v: 0.52, stimme: 'balg' },
    ],
  },
};

export interface Einsatz { hz: number; start: number; dauer: number; vol: number; stimme: Stimme }

/** Motiv → Einsätze in Sekunden, nach Beginn sortiert. */
export function notenplan(id: 'wilhelm' | 'hafen'): Einsatz[] {
  const m = MOTIVE[id];
  const schlag = 60 / m.bpm;
  return m.noten
    .map((x) => ({ hz: midiHz(x.n), start: x.t * schlag, dauer: x.d * schlag, vol: x.v, stimme: x.stimme }))
    .sort((a, b) => a.start - b.start);
}

/** Gesamtdauer eines Motivs in Sekunden (ohne Ausklang). */
export function motivDauer(id: 'wilhelm' | 'hafen'): number {
  return notenplan(id).reduce((m, e) => Math.max(m, e.start + e.dauer), 0);
}

/* ------------------------------- Möwe ------------------------------- */

export interface Ruf { start: number; dauer: number; hz: number[]; vol: number }

/**
 * Möwenruf: zwei oder drei Rufe, jeder steigt kurz an und fällt dann ab. Zahl, Höhe und Länge hängen am Zähler,
 * damit kein Ruf wie der vorige klingt.
 */
export function moewenRufe(zaehler: number): Ruf[] {
  const anzahl = 2 + (streuung(zaehler * 3 + 1) > 0.5 ? 1 : 0);
  const grund = 1050 * variation(zaehler, 0.12);
  const rufe: Ruf[] = [];
  let t = 0;
  for (let i = 0; i < anzahl; i++) {
    const dauer = (i === 0 ? 0.34 : 0.24) * variation(zaehler * 7 + i, 0.15);
    const f = grund * (1 - i * 0.05);
    rufe.push({ start: t, dauer, hz: [f * 0.78, f * 1.32, f * 1.4, f * 1.18, f * 0.92], vol: 0.2 * (1 - i * 0.18) });
    t += dauer + 0.07 + 0.05 * streuung(zaehler * 11 + i);
  }
  return rufe;
}

/* ------------------------------ Schritte ------------------------------ */

export type Boden = 'holz' | 'fliese' | 'pflaster' | 'gehweg';

export interface SchrittProfil {
  boden: Boden;
  /** dumpfer Körper: Sinus von f nach f2 */
  koerperHz: number; koerperHz2: number; koerperVol: number; koerperDauer: number;
  /** Rauschanteil: Filterart, Mittenfrequenz, Güte */
  filter: 'lowpass' | 'bandpass' | 'highpass'; rauschHz: number; guete: number; rauschVol: number; rauschDauer: number;
  /** zweites Korn kurz danach (Pflaster, Gehweg) */
  korn: boolean;
  /** Spritzer auf nassem Boden */
  nass: boolean;
}

const BODEN: Record<Boden, Omit<SchrittProfil, 'boden' | 'nass'>> = {
  // Holz klingt hohl: tiefer Körper, wenig Höhen
  holz: { koerperHz: 118, koerperHz2: 72, koerperVol: 0.2, koerperDauer: 0.11, filter: 'bandpass', rauschHz: 210, guete: 3.5, rauschVol: 0.1, rauschDauer: 0.09, korn: false },
  // Fliese klingt hart: kurzer heller Klick
  fliese: { koerperHz: 340, koerperHz2: 210, koerperVol: 0.08, koerperDauer: 0.035, filter: 'highpass', rauschHz: 1900, guete: 0.7, rauschVol: 0.11, rauschDauer: 0.03, korn: false },
  // Pflaster und Gehweg klingen körnig: breites Rauschen mit einem zweiten Korn
  pflaster: { koerperHz: 150, koerperHz2: 95, koerperVol: 0.09, koerperDauer: 0.06, filter: 'bandpass', rauschHz: 720, guete: 0.8, rauschVol: 0.14, rauschDauer: 0.085, korn: true },
  gehweg: { koerperHz: 165, koerperHz2: 110, koerperVol: 0.08, koerperDauer: 0.05, filter: 'bandpass', rauschHz: 980, guete: 0.9, rauschVol: 0.12, rauschDauer: 0.065, korn: true },
};

/** Bodenart aus dem Material-Namen der Welt. Unbekanntes klingt wie Gehweg. „…_nass“ oder „nass“ erzwingt Spritzer. */
export function schrittProfil(mat: string, sprint: boolean, nass: boolean): SchrittProfil {
  const m = String(mat || '').toLowerCase();
  const feucht = nass || m.includes('nass');
  const boden: Boden = m.startsWith('holz') ? 'holz' : m.startsWith('fliese') ? 'fliese' : m.startsWith('pflaster') ? 'pflaster' : 'gehweg';
  const b = BODEN[boden];
  // Sprint: fester Auftritt, etwas kürzer und lauter
  const laut = sprint ? 1.25 : 1;
  const kurz = sprint ? 0.85 : 1;
  return {
    ...b, boden,
    koerperVol: b.koerperVol * laut, rauschVol: b.rauschVol * laut,
    koerperDauer: b.koerperDauer * kurz, rauschDauer: b.rauschDauer * kurz,
    nass: feucht && boden !== 'holz' && boden !== 'fliese',
  };
}

/* ---------------------------- Dauergeräusche ---------------------------- */

export interface Umgebung { weather: Weather; innen: boolean; zone: string; nacht: boolean }

/** Zielpegel der vier Dauerquellen und der Regenfilter. */
export interface UmgebungsZiel { regen: number; regenHz: number; wind: number; wasser: number; raum: number; hall: number }

export const STILLE: UmgebungsZiel = { regen: 0, regenHz: 6500, wind: 0, wasser: 0, raum: 0, hall: 0 };

/**
 * Was man wo hört: Regen draußen hell, drinnen dumpf (durchs Dach). Wind und Wasser kommen vom Hafen: an der Straße
 * deutlich, in der Gasse weniger, im Hof kaum. Drinnen bleibt ein leiser Raumton. Nachts ist alles ruhiger.
 */
export function umgebungsZiel(a: Umgebung): UmgebungsZiel {
  const regnet = a.weather === 'regen';
  const z: UmgebungsZiel = { ...STILLE };
  if (a.innen) {
    z.regen = regnet ? (a.zone === 'wohnung' ? 0.11 : 0.06) : 0;
    z.regenHz = a.zone === 'wohnung' ? 750 : 520;
    z.wind = a.zone === 'wohnung' ? 0.03 : 0.012;
    z.raum = 0.05;
    z.hall = a.zone === 'treppenhaus' ? 0.3 : 0.06;
  } else {
    z.regen = regnet ? 0.2 : 0;
    z.regenHz = 6500;
    const offen = a.zone === 'hof' ? 0.35 : a.zone === 'gasse' ? 0.6 : 1;
    z.wind = 0.1 * offen;
    z.wasser = 0.06 * offen;
    z.hall = a.zone === 'hof' ? 0.26 : a.zone === 'gasse' ? 0.16 : 0;
  }
  if (a.nacht) { z.wind *= 0.7; z.wasser *= 0.75; z.raum *= 0.8; z.regen *= 0.9; }
  return z;
}

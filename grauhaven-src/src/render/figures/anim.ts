/**
 * Figuren – reine Bewegungslogik ohne three.js und ohne DOM (prüfbar in tests/figuren.test.ts):
 * Tempo → Clip-Gewichte, Schritt-Takt passend zum Tempo (kein Rutschen), Hüllkurven für Gesten, Tabellen.
 */
import type { BasePose, Gesture } from '../../app/contracts';

/** Soll-Tempi der Gangarten in m/s (Gehen und Sprint aus dem Auftrag, Trab dazwischen). */
export const GANG = { gehen: 1.6, trab: 2.9, sprint: 4.2 } as const;

export interface GangGewichte { idle: number; gehen: number; trab: number; sprint: number }
export interface GangMass { gehen: number; trab: number; sprint: number }

/** Dauer der Gang-Clips in Sekunden (docs/FIGUREN-FORMAT.md Abschnitt 6). */
export const GANG_DAUER: GangMass = { gehen: 1.667, trab: 1.167, sprint: 0.833 };
/**
 * Eigentempo der Clips in m/s bei Figur 1,80 m (gemessen am Fußweg in der Standphase; wird beim Laden nachgemessen).
 * Die Quelle geht gemächlich (0,83 m/s) und läuft mit sehr langen Schritten (Trab 4,5 m/s, Sprint 6,9 m/s).
 */
export const GANG_EIGEN: GangMass = { gehen: 0.83, trab: 4.5, sprint: 6.9 };
/** Tempo, bis zu dem (gehen) bzw. bei dem (trab, sprint) ein Clip allein läuft – Vorgabe aus dem Auftrag. */
export const GANG_ANKER: GangMass = { gehen: GANG.gehen * 1.15, trab: GANG.trab, sprint: GANG.sprint };
/**
 * Anker passend zu gemessenen Clips: ein Clip läuft höchstens 1,45-fach schneller bzw. 0,75-fach langsamer als sein
 * Eigentempo, sonst mischt der Nachbar mit. So passt die Schrittlänge zum Tempo (Füße rutschen nicht).
 */
export function ankerAus(eigen: GangMass, out: GangMass): GangMass {
  out.gehen = Math.min(GANG.gehen * 1.15, eigen.gehen * 1.45);
  out.trab = Math.max(out.gehen + 0.6, Math.max(GANG.trab, eigen.trab * 0.8));
  out.sprint = Math.max(out.trab + 0.5, Math.max(GANG.sprint, eigen.sprint * 0.75));
  return out;
}

export const klemme = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
export const glatt = (t: number): number => { const k = klemme(t, 0, 1); return k * k * (3 - 2 * k); };
/** Nähert a dem Ziel exponentiell an (rate in 1/s), unabhängig von der Bildrate. */
export const naehern = (a: number, ziel: number, rate: number, dt: number): number => a + (ziel - a) * (1 - Math.exp(-rate * dt));

/**
 * Gewichte der vier Gang-Clips für ein Tempo. Summe ist immer 1.
 * 0 → Stand; bis 0,45 m/s weich ins Gehen; Gehen rein bis anker.gehen; dann Gehen ↔ Trab ↔ Sprint.
 * Ohne Sprint-Taste endet die Mischung beim Trab.
 */
export function gangGewichte(tempo: number, sprint: boolean, out: GangGewichte, anker: GangMass = GANG_ANKER): GangGewichte {
  const v = Math.max(0, tempo);
  out.idle = 0; out.gehen = 0; out.trab = 0; out.sprint = 0;
  const g0 = anker.gehen;
  if (v <= g0) { const k = glatt(v / 0.45); out.idle = 1 - k; out.gehen = k; return out; }
  if (v <= anker.trab) { const k = glatt((v - g0) / (anker.trab - g0)); out.gehen = 1 - k; out.trab = k; return out; }
  if (!sprint) { out.trab = 1; return out; }
  const k = glatt((v - anker.trab) / (anker.sprint - anker.trab)); out.trab = 1 - k; out.sprint = k;
  return out;
}

/**
 * Schrittzyklen je Sekunde. Der Takt folgt dem Tempo: Eigentakt der Mischung × (Tempo / Eigentempo der Mischung).
 * groesse = Maßstab der Figur (lange Beine → längerer Schritt), treppe = 0…1 (kürzere Schritte auf Stufen).
 */
export function taktRate(tempo: number, g: GangGewichte, eigen: GangMass = GANG_EIGEN, dauer: GangMass = GANG_DAUER,
  groesse = 1, treppe = 0): number {
  const b = g.gehen + g.trab + g.sprint;
  if (b < 1e-4 || tempo <= 0) return 0;
  const vEigen = (g.gehen * eigen.gehen + g.trab * eigen.trab + g.sprint * eigen.sprint) / b * groesse * (1 - 0.38 * treppe);
  const fEigen = (g.gehen / dauer.gehen + g.trab / dauer.trab + g.sprint / dauer.sprint) / b;
  return fEigen * klemme(tempo / vEigen, 0.5, 1.6);
}

/** Schrittlänge je Zyklus in Metern, die sich aus Takt und Tempo ergibt (für die Prüfung „rutscht nicht“). */
export function schrittLaenge(tempo: number, rate: number): number { return rate > 0 ? tempo / rate : 0; }

/** Hüllkurve einer einmaligen Geste: weich ein (ein s), halten, weich aus (aus s). Wert 0…1. */
export function huelle(t: number, dauer: number, ein: number, aus: number): number {
  if (t <= 0 || t >= dauer) return 0;
  return Math.min(glatt(t / ein), glatt((dauer - t) / aus));
}

/** Bringt Gewichte auf Summe 1 (Rest geht an den ersten Eintrag). Gibt die alte Summe zurück. */
export function normiere(w: number[]): number {
  let s = 0; for (let i = 0; i < w.length; i++) s += w[i];
  if (s <= 1e-6) { w[0] = 1; for (let i = 1; i < w.length; i++) w[i] = 0; return s; }
  for (let i = 0; i < w.length; i++) w[i] /= s;
  return s;
}

/** Namen der Clips in anim.glb, die die Laufzeit benutzt. */
export const CLIP = {
  idle: 'Idle_Loop', gehen: 'Walk_Loop', trab: 'Jog_Fwd_Loop', sprint: 'Sprint_Loop', tragen: 'Walk_Carry_Loop',
  reden: 'Idle_Talking_Loop', verschraenkt: 'Idle_FoldArms_Loop', sitzen: 'Sitting_Idle_Loop', liegen: 'LayToIdle',
  greifen: 'PickUp_Table', nehmen: 'Interact', nicken: 'Yes', nein: 'Idle_No_Loop',
} as const;
export type ClipId = keyof typeof CLIP;

/** Clip, der die Grundhaltung im Stand trägt. */
export const BASIS_CLIP: Record<BasePose, ClipId> = {
  stehen: 'idle', lehnen: 'verschraenkt', koffer: 'idle', pizza: 'idle', sitzen: 'sitzen', schlafen: 'liegen',
  rad: 'sitzen', schieben: 'idle',
};

/**
 * Zielpunkt einer Hand im Raum der Figur bei 1,80 m (x = zur eigenen Seite der Hand hin positiv, y = Höhe über dem Boden,
 * z = nach vorn ab Körpermitte). wink = seitliches Schwingen in m. f = Richtung der Finger, p = Richtung, in die die
 * Handfläche zeigt (gleicher Raum; fehlen sie, folgt die Hand dem Unterarm).
 */
export interface HandZiel { x: number; y: number; z: number; wink?: number; f?: readonly [number, number, number]; p?: readonly [number, number, number] }
export interface GesteDef {
  dauer: number; ein: number; aus: number;
  clip?: ClipId; tempo?: number; ab?: number;
  r?: HandZiel; l?: HandZiel;
  /** Blick senken (Bogenmaß, positiv = nach unten) */
  blick?: number; smile?: number; kiefer?: number; nick?: number; schulter?: number;
}

/** Brust liegt bei 1,80 m etwa 0,11 m vor der Körpermitte: „0,35 m vor der Brust“ = z 0,46. */
const OBEN = { f: [-0.3, 0.05, 1], p: [0, 1, 0] } as const;       // Handfläche nach oben, Finger nach vorn-innen
const ZUM_GESICHT = { f: [-0.45, 0.45, 0.75], p: [0.1, 0.75, -0.65] } as const;
export const GESTEN: Record<Gesture, GesteDef> = {
  greifen: { dauer: 1.04, ein: 0.18, aus: 0.24, clip: 'greifen' },
  nehmen: { dauer: 1.2, ein: 0.2, aus: 0.25, r: { x: 0.1, y: 1.08, z: 0.5, f: [0, -0.2, 1], p: [-0.5, -0.85, 0] }, blick: 0.2 },
  uebergeben: { dauer: 1.6, ein: 0.25, aus: 0.25, r: { x: 0.13, y: 1.05, z: 0.46, ...OBEN }, l: { x: 0.13, y: 1.05, z: 0.46, ...OBEN }, blick: 0.15 },
  nicken: { dauer: 1.1, ein: 0.15, aus: 0.2, nick: 1 },
  winken: { dauer: 1.8, ein: 0.22, aus: 0.25, r: { x: 0.34, y: 1.72, z: 0.2, wink: 0.09, f: [0.1, 1, 0], p: [0, 0, 1] }, smile: 0.6 },
  schulterzucken: { dauer: 1.2, ein: 0.2, aus: 0.25, r: { x: 0.36, y: 1.02, z: 0.26, f: [0.6, 0, 0.8], p: [0, 1, 0] }, l: { x: 0.36, y: 1.02, z: 0.26, f: [0.6, 0, 0.8], p: [0, 1, 0] }, schulter: 1 },
  lesen: { dauer: 2.6, ein: 0.25, aus: 0.25, r: { x: 0.11, y: 1.2, z: 0.36, ...ZUM_GESICHT }, l: { x: 0.11, y: 1.2, z: 0.36, ...ZUM_GESICHT }, blick: 0.42 },
  handy: { dauer: 2.2, ein: 0.22, aus: 0.25, r: { x: 0.05, y: 1.24, z: 0.36, ...ZUM_GESICHT }, blick: 0.4 },
  tuer: { dauer: 0.9, ein: 0.2, aus: 0.22, r: { x: 0.16, y: 1.05, z: 0.52, f: [0, 0, 1], p: [-0.7, -0.7, 0] } },
  foto: { dauer: 1.8, ein: 0.25, aus: 0.25, r: { x: 0.1, y: 1.56, z: 0.4, f: [0, 0.5, 0.85], p: [-1, 0, 0] }, l: { x: 0.1, y: 1.56, z: 0.4, f: [0, 0.5, 0.85], p: [-1, 0, 0] } },
  zeigen: { dauer: 1.4, ein: 0.22, aus: 0.25, r: { x: 0.2, y: 1.38, z: 0.66, f: [0, 0, 1], p: [0, -1, 0] } },
  lachen: { dauer: 1.6, ein: 0.18, aus: 0.3, clip: 'reden', tempo: 1.3, smile: 1, kiefer: 0.45 },
};

/** Dauerhafte Handziele einer Grundhaltung (gleiche Angaben wie bei Gesten). */
export const BASIS_HAND: Partial<Record<BasePose, { r?: HandZiel; l?: HandZiel }>> = {
  pizza: { r: { x: 0.14, y: 1.12, z: 0.36, ...OBEN }, l: { x: 0.14, y: 1.12, z: 0.36, ...OBEN } },
  // Rad: beide Hände am Lenker (Figur sitzt um RAD_SITZ angehoben); Schieben: rechte Hand am linken Lenkergriff
  rad: { r: { x: 0.25, y: 0.62, z: 0.5 }, l: { x: 0.25, y: 0.62, z: 0.5 } },
  schieben: { r: { x: 0.24, y: 0.99, z: 0.34 } },
};
/** So hoch sitzt die Figur auf dem Sattel über ihrer Sitzhöhe im Clip (m bei 1,80 m). */
export const RAD_SITZ = 0.4;

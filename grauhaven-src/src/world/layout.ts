/**
 * BAUPLAN des ersten Häuserblocks (Etappe 1) als reine Daten.
 * Einheit Meter. Osten +X, Süden +Z, oben +Y. Ursprung = südwestliche Ladenecke auf Straßenniveau.
 * Kollision, Wegfindung, Interaktion UND Darstellung lesen dieselben Zahlen – nichts hier doppelt pflegen.
 * Maße aus BAUBUCH Kapitel 5; Treppenschema, Möblierung und Straßenquerschnitt aus docs/STIL-BLOCK.md.
 * Bei Abweichungen zwischen STIL-BLOCK und dieser Datei gilt für Lage und Kollision DIESE Datei.
 */
import type { StopId, Vec3 } from '../domain/types';

export type Mat = 'gehweg' | 'asphalt' | 'pflaster' | 'holz' | 'fliese' | 'stein' | 'kies';

/** Begehbare Fläche. Ohne ramp ist sie eben auf Höhe y. Mit ramp steigt sie entlang z von yA (bei zA) nach yB (bei zB). */
export interface Surface {
  id: string;
  x0: number; x1: number; z0: number; z1: number;
  y: number;
  ramp?: { zA: number; yA: number; zB: number; yB: number };
  mat: Mat;
  zone: string;
}

/** Hindernis (achsenparalleler Quader). Sperrt Figuren, deren Körper (Füße+0,25 … Füße+1,7) den Höhenbereich schneidet. */
export interface Blocker {
  id: string;
  x0: number; x1: number; z0: number; z1: number;
  y0: number; y1: number;
  kind: 'wand' | 'moebel' | 'zaun' | 'tuer' | 'deko';
  /** nur massiv, solange diese Tür geschlossen ist */
  door?: string;
  /** false = Kamera darf hindurchsehen (niedrige Möbel). Standard: Wände true, Möbel false */
  cam: boolean;
}

export interface Door {
  id: string;
  /** Mitte der Öffnung auf Bodenhöhe */
  pos: Vec3;
  /** Wand verläuft entlang dieser Achse */
  along: 'x' | 'z';
  width: number;
  height: number;
  /** Regel, wann die Tür aufgeht: immer | Ladenöffnungszeit | nach M01 */
  rule: 'immer' | 'laden' | 'dach';
  /** Zonen auf beiden Seiten [außen, innen] */
  zones: [string, string];
  label: string;
}

export interface Zone { id: string; name: string; x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; innen: boolean }

export interface NavNode { id: string; pos: Vec3 }
export interface NavEdge { a: string; b: string; door?: string }

export const T = 0.3;            // Wandstärke außen
export const PLAYER_R = 0.3;     // Radius der Figur
export const STEP_UP = 0.45;     // höchste Stufe nach oben ohne Rampe
export const STEP_DOWN = 0.6;    // tiefster Absatz nach unten
export const FLOOR_H = 3;        // Geschosshöhe
export const SHOP_OPEN = { von: 6 * 60, bis: 2 * 60 };   // 06:00 bis 02:00 (über Mitternacht)

/** Maße der Bereiche (Mittellinien der Wände), wie im Baubuch Kapitel 5 und docs/STIL-BLOCK.md. */
export const B = {
  laden:      { x0: 0, x1: 8, z0: -12, z1: 0, hoehe: 2.8 },
  lager:      { x0: 0, x1: 2.9, z0: -12, z1: -8 },                 // geschlossenes Lager hinter der Theke
  treppe:     { x0: 8, x1: 12, z0: -8, z1: 0 },
  rueckbau:   { x0: 8, x1: 12, z0: -12, z1: -8 },
  wohnung:    { x0: 0, x1: 8, z0: -7, z1: -3, y: 9 },
  fenster:    { x: 0, z0: -6.1, z1: -3.9, bruestung: 0.9, hoehe: 1.4 },   // Westgiebel, Blick zum Hafen
  gasse:      { x0: -3, x1: 0, z0: -15, z1: 0 },
  hof:        { x0: -3, x1: 12, z0: -20, z1: -12 },
  werkstatt:  { x0: 0, x1: 8, z0: -27, z1: -20, tor: [2.8, 5.2] as const },
  strasse:    { x0: -30, x1: 30, z0: 0, z1: 16 },
  gehweg:     { z0: 0, z1: 6.5 },          // Platten 0…4, Bordstein 4…4,3 (bündig), Möblierungsstreifen bis 6,5
  gleisbett:  { z0: 6.5, z1: 12.5 },
  gleise:     [[7.28, 8.72], [10.28, 11.72]] as const,
  kai:        { z0: 12.5, z1: 16 },
  haus:       { x0: 0, x1: 12, z0: -12, z1: 0, traufe: 9.35 },
  nachbarn: [
    { id: 'hausB', x0: -27, x1: -15, z0: -12, z1: 0, traufe: 9 },
    { id: 'hausA', x0: -15, x1: -3, z0: -12, z1: 0, traufe: 6 },   // niedrig: Blick vom Dachfenster zum Hafen
    { id: 'hausC', x0: 12, x1: 24, z0: -12, z1: 0, traufe: 9 },
    { id: 'hausD', x0: 24, x1: 30, z0: -12, z1: 0, traufe: 9 },
  ],
  /** Bahn hält mit der Mitte hier; Länge 11, Breite 2,3 */
  bahnHalt: { x: 4, z: 8 },
} as const;

/**
 * Nordmarkt (Etappe 2): eigener Stadtteil, 300 m östlich im selben Koordinatenraum. Man erreicht ihn nur mit der Kiezbahn 1.
 * Straße und Gleise liegen wie in der Kiezstraße (Z 0 … 12,5), der Marktplatz nördlich davon.
 */
export const NM = {
  x: 300,
  strasse: { x0: 270, x1: 330 },
  platz: { x0: 280, x1: 320, z0: -24, z1: 0 },
  /** Fassaden am Platz: Café und Markthalle im Norden, Bäckerei im Westen */
  cafe: { x0: 284, x1: 300, tuer: 292.5, wand: 295.4 },
  halle: { x0: 300, x1: 320, tor: 310 },
  baeckerei: { z: -10 },
  uhr: { x: 300, z: -12 },
} as const;
/** So weit liegt die Haltestelle eines Stadtteils östlich der Kiezstraße (für die Bahn). */
export const HALT_OST: Record<StopId, number> = { kiezstrasse: 0, nordmarkt: NM.x, werftkai: 600, speicherbogen: 900, suedstrand: 1200, rummelpier: 1340, glasviertel: 1650 };

/**
 * Etappe 2 Teil 2: drei weitere Stadtteile im selben Koordinatenraum, je 300 m weiter östlich. Werftkai und Speicherbogen
 * haben einen Platz nördlich der Straße (wie der Nordmarkt), der Südstrand ist eine 190 m lange Promenade mit zwei
 * Haltestellen (Südstrand im Westen, Rummelpier im Osten). Gezeichnet in render/block/viertel.ts.
 */
export const WK = { x: 600, strasse: { x0: 570, x1: 630 }, platz: { x0: 584, x1: 616, z0: -22 }, kantine: { x1: 602, tuer: 593 }, halle: { tor: 609 }, kran: { x: 612.5, z: -7 } } as const;
export const SB = { x: 900, strasse: { x0: 872, x1: 928 }, platz: { x0: 886, x1: 914, z0: -18 }, atelier: { x1: 899, tuer: 893 }, bogen: { x: 902.5 }, galerie: { tuer: 908.5 } } as const;
/** Etappe 2 Teil 3: Glasviertel (Platz vor dem Bürohaus der Falkenberg-Gruppe), wieder 300 m weiter östlich. */
export const GV = { x: 1650, strasse: { x0: 1622, x1: 1678 }, platz: { x0: 1636, x1: 1664, z0: -18 }, buero: { tuer: 1650 }, dachbar: { tuer: 1658 }, becken: { x0: 1640, x1: 1646, z0: -9, z1: -5 } } as const;
export const SU = { x: 1200, strasse: { x0: 1176, x1: 1364 }, verleih: { x: 1205.5 }, pier: { x: 1340 } } as const;
/** Nummer des Stadtteils, in dem ein Punkt liegt: 0 Kiezstraße, 1 Nordmarkt, 2 Werftkai, 3 Speicherbogen, 4 Südstrand, 5 Glasviertel. */
export function viertelNr(x: number): number { return x < 150 ? 0 : x < 450 ? 1 : x < 750 ? 2 : x < 1050 ? 3 : x < 1500 ? 4 : 5; }
/** Nächste Haltestelle zu einem Punkt (am Südstrand gibt es zwei). */
export function haltBei(x: number): StopId {
  return x < 150 ? 'kiezstrasse' : x < 450 ? 'nordmarkt' : x < 750 ? 'werftkai' : x < 1050 ? 'speicherbogen' : x < 1270 ? 'suedstrand' : x < 1500 ? 'rummelpier' : 'glasviertel';
}
export const VIERTEL_ZONE: readonly string[] = ['strasse', 'nordmarkt', 'werftkai', 'speicherbogen', 'suedstrand', 'glasviertel'];

/**
 * Treppenhaus (Schema aus STIL-BLOCK 2.4): je Geschoss Flur im Süden, Lauf 1 an der Ostwand nach Norden hoch,
 * Zwischenpodest im Norden, Lauf 2 in der Mitte nach Süden hoch, Galerie im Westen (führt oben zur Wohnungstür).
 */
export const STAIR = {
  flurZ0: -2.6, flurZ1: -0.15,
  l1x0: 10.65, l1x1: 11.85,      // Lauf 1 (Ost)
  l2x0: 9.45, l2x1: 10.6,        // Lauf 2 (Mitte)
  laufZ0: -5.0, laufZ1: -2.6,    // Läufe liegen zwischen diesen Z-Werten (Rampe 1,5 m auf 2,4 m)
  podestX0: 9.4, podestZ0: -7.85,
  galerieX1: 9.4, galerieZ0: -5.8,
  geschosse: 3,
} as const;

const surfaces: Surface[] = [];
const blockers: Blocker[] = [];
const S = (s: Surface) => { surfaces.push(s); };
const Bk = (b: Omit<Blocker, 'cam'> & { cam?: boolean }) => {
  blockers.push({ ...b, cam: b.cam ?? (b.kind === 'wand' || b.kind === 'tuer' || b.kind === 'zaun') });
};

/** Wand entlang X bei festem z, mit Lücken [von, bis, door?]. */
function wallX(id: string, z: number, x0: number, x1: number, y0: number, y1: number, gaps: Array<[number, number, string?]> = []) {
  let cur = x0; let n = 0;
  for (const [g0, g1, door] of [...gaps].sort((a, b) => a[0] - b[0])) {
    if (g0 > cur) Bk({ id: `${id}.${n++}`, x0: cur, x1: g0, z0: z - T / 2, z1: z + T / 2, y0, y1, kind: 'wand' });
    if (door) Bk({ id: `${id}.t${n++}`, x0: g0, x1: g1, z0: z - T / 2, z1: z + T / 2, y0, y1, kind: 'tuer', door });
    cur = g1;
  }
  if (x1 > cur) Bk({ id: `${id}.${n++}`, x0: cur, x1, z0: z - T / 2, z1: z + T / 2, y0, y1, kind: 'wand' });
}
/** Wand entlang Z bei festem x. */
function wallZ(id: string, x: number, z0: number, z1: number, y0: number, y1: number, gaps: Array<[number, number, string?]> = []) {
  let cur = z0; let n = 0;
  for (const [g0, g1, door] of [...gaps].sort((a, b) => a[0] - b[0])) {
    if (g0 > cur) Bk({ id: `${id}.${n++}`, x0: x - T / 2, x1: x + T / 2, z0: cur, z1: g0, y0, y1, kind: 'wand' });
    if (door) Bk({ id: `${id}.t${n++}`, x0: x - T / 2, x1: x + T / 2, z0: g0, z1: g1, y0, y1, kind: 'tuer', door });
    cur = g1;
  }
  if (z1 > cur) Bk({ id: `${id}.${n++}`, x0: x - T / 2, x1: x + T / 2, z0: cur, z1, y0, y1, kind: 'wand' });
}

/* ------------------------------ Türen ------------------------------ */

export const DOORS: Door[] = [
  { id: 'tuer:haus', pos: { x: 10, y: 0, z: 0 }, along: 'x', width: 1.1, height: 2.2, rule: 'immer', zones: ['strasse', 'treppenhaus'], label: 'Kiezstraße 24 · Wohnungen' },
  { id: 'tuer:laden_vorn', pos: { x: 4, y: 0, z: 0 }, along: 'x', width: 1.6, height: 2.2, rule: 'laden', zones: ['strasse', 'laden'], label: 'Eck 24' },
  { id: 'tuer:laden_hinten', pos: { x: 4, y: 0, z: -12 }, along: 'x', width: 1.6, height: 2.2, rule: 'laden', zones: ['hof', 'laden'], label: 'Eck 24 · Hofausgang' },
  { id: 'tuer:dach', pos: { x: 8, y: 9, z: -5 }, along: 'z', width: 0.9, height: 2.05, rule: 'dach', zones: ['treppenhaus', 'wohnung'], label: 'Dachwohnung' },
];
const gapOf = (id: string): [number, number, string] => {
  const d = DOORS.find(x => x.id === id)!;
  const c = d.along === 'x' ? d.pos.x : d.pos.z;
  return [c - d.width / 2, c + d.width / 2, id];
};
/** Sturz über einer Tür (Wand oberhalb der Öffnung). */
function lintel(id: string, top: number) {
  const d = DOORS.find(x => x.id === id)!;
  const h = d.width / 2;
  if (d.along === 'x') Bk({ id: `w:sturz:${id}`, x0: d.pos.x - h, x1: d.pos.x + h, z0: d.pos.z - T / 2, z1: d.pos.z + T / 2, y0: d.pos.y + d.height, y1: top, kind: 'wand' });
  else Bk({ id: `w:sturz:${id}`, x0: d.pos.x - T / 2, x1: d.pos.x + T / 2, z0: d.pos.z - h, z1: d.pos.z + h, y0: d.pos.y + d.height, y1: top, kind: 'wand' });
}

/* --------------------------- Begehbare Flächen --------------------------- */

S({ id: 'f:gehweg', x0: -30, x1: 30, z0: -0.2, z1: 6.5, y: 0, mat: 'gehweg', zone: 'strasse' });
S({ id: 'f:gleisbett', x0: -30, x1: 30, z0: 6.5, z1: 12.5, y: 0, mat: 'pflaster', zone: 'strasse' });
S({ id: 'f:kai', x0: -30, x1: 30, z0: 12.5, z1: 15.8, y: 0, mat: 'gehweg', zone: 'strasse' });
S({ id: 'f:laden', x0: 0, x1: 8, z0: -12.2, z1: 0.2, y: 0, mat: 'holz', zone: 'laden' });
S({ id: 'f:gasse', x0: -3, x1: 0, z0: -15.2, z1: 0.2, y: 0, mat: 'pflaster', zone: 'gasse' });
S({ id: 'f:hof', x0: -3, x1: 12, z0: -20, z1: -11.8, y: 0, mat: 'pflaster', zone: 'hof' });
for (let g = 0; g <= STAIR.geschosse; g++) {
  const y = g * FLOOR_H;
  S({ id: `f:flur${g}`, x0: 8.15, x1: 11.85, z0: STAIR.flurZ0, z1: g === 0 ? 0.2 : STAIR.flurZ1, y, mat: g === 0 ? 'fliese' : 'holz', zone: 'treppenhaus' });
  S({ id: `f:galerie${g}`, x0: g === STAIR.geschosse ? 7.9 : 8.15, x1: STAIR.galerieX1, z0: STAIR.galerieZ0, z1: STAIR.flurZ0, y, mat: g === 0 ? 'fliese' : 'holz', zone: 'treppenhaus' });
  if (g === STAIR.geschosse) break;
  S({ id: `f:lauf1_${g}`, x0: STAIR.l1x0, x1: STAIR.l1x1, z0: STAIR.laufZ0, z1: STAIR.laufZ1, y, ramp: { zA: STAIR.laufZ1, yA: y, zB: STAIR.laufZ0, yB: y + 1.5 }, mat: 'holz', zone: 'treppenhaus' });
  S({ id: `f:podest${g}`, x0: STAIR.podestX0, x1: 11.85, z0: STAIR.podestZ0, z1: STAIR.laufZ0, y: y + 1.5, mat: 'holz', zone: 'treppenhaus' });
  S({ id: `f:lauf2_${g}`, x0: STAIR.l2x0, x1: STAIR.l2x1, z0: STAIR.laufZ0, z1: STAIR.laufZ1, y: y + 1.5, ramp: { zA: STAIR.laufZ0, yA: y + 1.5, zB: STAIR.laufZ1, yB: y + 3 }, mat: 'holz', zone: 'treppenhaus' });
}
S({ id: 'f:wohnung', x0: 0.15, x1: 8.1, z0: -6.85, z1: -3.15, y: 9, mat: 'holz', zone: 'wohnung' });
// Nordmarkt
S({ id: 'f:nm_gehweg', x0: NM.strasse.x0, x1: NM.strasse.x1, z0: -0.2, z1: 6.5, y: 0, mat: 'gehweg', zone: 'nordmarkt' });
S({ id: 'f:nm_gleis', x0: NM.strasse.x0, x1: NM.strasse.x1, z0: 6.5, z1: 12.5, y: 0, mat: 'pflaster', zone: 'nordmarkt' });
S({ id: 'f:nm_platz', x0: NM.platz.x0, x1: NM.platz.x1, z0: NM.platz.z0, z1: 0.2, y: 0, mat: 'pflaster', zone: 'nordmarkt' });

/* ------------------------------- Wände ------------------------------- */

const TOP = 14;
// Haus Eck 24
wallX('w:laden_sued', 0, 0, 8, 0, TOP, [gapOf('tuer:laden_vorn')]); lintel('tuer:laden_vorn', TOP);
wallX('w:laden_nord', -12, 0, 8, 0, TOP, [gapOf('tuer:laden_hinten')]); lintel('tuer:laden_hinten', TOP);
wallZ('w:haus_west', 0, -12, 0, 0, TOP);
wallZ('w:laden_ost', 8, -12, 0, 0, 9);
wallZ('w:wohnung_ost', 8, -8, 0, 9, TOP, [gapOf('tuer:dach')]); lintel('tuer:dach', TOP);
wallX('w:treppe_sued', 0, 8, 12, 0, TOP, [gapOf('tuer:haus')]); lintel('tuer:haus', TOP);
wallZ('w:treppe_ost', 12, -12, 0, 0, TOP);
wallX('w:treppe_nord', -8, 8, 12, 0, TOP);
Bk({ id: 'w:rueckbau', x0: 8, x1: 12, z0: -12, z1: -8, y0: 0, y1: TOP, kind: 'wand' });
// Treppenwangen/Geländer (für die Kamera durchsichtig)
Bk({ id: 'g:wange_ost', x0: 10.6, x1: 10.65, z0: STAIR.laufZ0, z1: STAIR.laufZ1, y0: 0, y1: TOP, kind: 'zaun', cam: false });
Bk({ id: 'g:wange_west', x0: 9.4, x1: 9.45, z0: STAIR.laufZ0, z1: STAIR.laufZ1, y0: 0, y1: TOP, kind: 'zaun', cam: false });
// Laden: Lager hinter der Theke ist zu
Bk({ id: 'w:lager', x0: B.lager.x0, x1: B.lager.x1, z0: B.lager.z0, z1: B.lager.z1, y0: 0, y1: 3, kind: 'wand' });
// Dachwohnung
wallX('w:wohnung_nord', -7, 0, 8, 9, TOP);
wallX('w:wohnung_sued', -3, 0, 8, 9, TOP);
// Nachbarn, Gasse, Hof
wallX('w:nachbarn_west', 0, -30, -3, 0, 6);
wallX('w:nachbarn_ost', 0, 12, 30, 0, 9);
wallZ('w:gasse_west', -3, -12, 0, 0, 6);
wallZ('w:hof_west', -3, -20, -12, 0, 3);
wallZ('w:hof_ost', 12, -20, -12, 0, 9);
wallX('w:hof_nord_w', -20, -3, 0, 0, 3);
wallX('w:werkstatt_front', -20, 0, 8, 0, 4.5, [[B.werkstatt.tor[0], B.werkstatt.tor[1]]]);
wallX('w:hof_nord_o', -20, 8, 12, 0, 3);
// Werkstatttor: offen sichtbar, aber mit Kette versperrt (Mira kommt in Etappe 2)
Bk({ id: 'z:werkstatt_kette', x0: 2.8, x1: 5.2, z0: -20.1, z1: -19.9, y0: 0, y1: 1.0, kind: 'zaun', cam: false });
Bk({ id: 'w:werkstatt_rueck', x0: 0, x1: 8, z0: -23.2, z1: -22.9, y0: 0, y1: 4.5, kind: 'wand' });
// Blockenden: Bauzäune (Wege enden sichtbar an einer Baustelle), Kaikante im Süden
Bk({ id: 'z:bau_west', x0: -30.2, x1: -29.8, z0: -0.2, z1: 16.2, y0: 0, y1: 2.0, kind: 'zaun', cam: false });
Bk({ id: 'z:bau_ost', x0: 29.8, x1: 30.2, z0: -0.2, z1: 16.2, y0: 0, y1: 2.0, kind: 'zaun', cam: false });
Bk({ id: 'z:kai', x0: -30, x1: 30, z0: 15.8, z1: 16.2, y0: 0, y1: 1.0, kind: 'zaun', cam: false });
// Nordmarkt: Häuser um den Platz, Parkmauer südlich der Gleise, Bauzäune an den Straßenenden
wallX('w:nm_west_s', 0, NM.strasse.x0, NM.platz.x0, 0, 9);
wallX('w:nm_ost_s', 0, NM.platz.x1, NM.strasse.x1, 0, 9);
wallZ('w:nm_west', NM.platz.x0, NM.platz.z0, 0, 0, 9);
wallZ('w:nm_ost', NM.platz.x1, NM.platz.z0, 0, 0, 9);
wallX('w:nm_nord', NM.platz.z0, NM.platz.x0, NM.platz.x1, 0, 7);
Bk({ id: 'w:nm_park', x0: NM.strasse.x0, x1: NM.strasse.x1, z0: 12.5, z1: 12.9, y0: 0, y1: 2.2, kind: 'wand', cam: false });
Bk({ id: 'z:nm_bau_west', x0: NM.strasse.x0 - 0.2, x1: NM.strasse.x0 + 0.2, z0: -0.2, z1: 12.7, y0: 0, y1: 2.0, kind: 'zaun', cam: false });
// Werftkai und Speicherbogen: Straße mit Gleisen, Platz, Wände wie am Nordmarkt
for (const [k, V, h] of [['wk', WK, 8], ['sb', SB, 9], ['gv', GV, 12]] as const) {
  const zone = k === 'wk' ? 'werftkai' : k === 'sb' ? 'speicherbogen' : 'glasviertel';
  S({ id: `f:${k}_gehweg`, x0: V.strasse.x0, x1: V.strasse.x1, z0: -0.2, z1: 6.5, y: 0, mat: 'gehweg', zone });
  S({ id: `f:${k}_gleis`, x0: V.strasse.x0, x1: V.strasse.x1, z0: 6.5, z1: 12.5, y: 0, mat: 'pflaster', zone });
  S({ id: `f:${k}_platz`, x0: V.platz.x0, x1: V.platz.x1, z0: V.platz.z0, z1: 0.2, y: 0, mat: 'pflaster', zone });
  wallX(`w:${k}_west_s`, 0, V.strasse.x0, V.platz.x0, 0, 9); wallX(`w:${k}_ost_s`, 0, V.platz.x1, V.strasse.x1, 0, 9);
  wallZ(`w:${k}_west`, V.platz.x0, V.platz.z0, 0, 0, 9); wallZ(`w:${k}_ost`, V.platz.x1, V.platz.z0, 0, 0, 9);
  wallX(`w:${k}_nord`, V.platz.z0, V.platz.x0, V.platz.x1, 0, h);
  Bk({ id: `w:${k}_kai`, x0: V.strasse.x0, x1: V.strasse.x1, z0: 12.5, z1: 12.9, y0: 0, y1: 1.1, kind: 'wand', cam: false });
  Bk({ id: `z:${k}_bau_west`, x0: V.strasse.x0 - 0.2, x1: V.strasse.x0 + 0.2, z0: -0.2, z1: 12.7, y0: 0, y1: 2.0, kind: 'zaun', cam: false });
  Bk({ id: `z:${k}_bau_ost`, x0: V.strasse.x1 - 0.2, x1: V.strasse.x1 + 0.2, z0: -0.2, z1: 12.7, y0: 0, y1: 2.0, kind: 'zaun', cam: false });
}
// Südstrand: Promenade ohne Platz, im Norden die Strandhütten, im Süden die Ufermauer
S({ id: 'f:su_gehweg', x0: SU.strasse.x0, x1: SU.strasse.x1, z0: -0.2, z1: 6.5, y: 0, mat: 'gehweg', zone: 'suedstrand' });
S({ id: 'f:su_gleis', x0: SU.strasse.x0, x1: SU.strasse.x1, z0: 6.5, z1: 12.5, y: 0, mat: 'pflaster', zone: 'suedstrand' });
wallX('w:su_nord', 0, SU.strasse.x0, SU.strasse.x1, 0, 4);
Bk({ id: 'w:su_ufer', x0: SU.strasse.x0, x1: SU.strasse.x1, z0: 12.5, z1: 12.9, y0: 0, y1: 1.1, kind: 'wand', cam: false });
Bk({ id: 'z:su_bau_west', x0: SU.strasse.x0 - 0.2, x1: SU.strasse.x0 + 0.2, z0: -0.2, z1: 12.7, y0: 0, y1: 2.0, kind: 'zaun', cam: false });
Bk({ id: 'z:su_bau_ost', x0: SU.strasse.x1 - 0.2, x1: SU.strasse.x1 + 0.2, z0: -0.2, z1: 12.7, y0: 0, y1: 2.0, kind: 'zaun', cam: false });
Bk({ id: 'z:nm_bau_ost', x0: NM.strasse.x1 - 0.2, x1: NM.strasse.x1 + 0.2, z0: -0.2, z1: 12.7, y0: 0, y1: 2.0, kind: 'zaun', cam: false });

/* ------------------------------- Möbel ------------------------------- */

/** Möbel und feste Gegenstände: Kollision UND Platzierung der Modelle (Darstellung nimmt dieselben Quader). */
export interface Furniture { id: string; x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; art: string }
export const FURNITURE: Furniture[] = [
  // Laden Eck 24: Theke (L-Form) im Westen, Regale im Osten, Mittelgang X 2,9 … 6,9 frei (Sichtachse Tür–Tür–Werkstatttor)
  { id: 'm:theke_lang', x0: 2.2, x1: 2.9, z0: -8.0, z1: -4.0, y0: 0, y1: 0.98, art: 'theke' },
  { id: 'm:theke_kopf', x0: 0.9, x1: 2.9, z0: -4.6, z1: -4.0, y0: 0, y1: 0.98, art: 'theke' },
  { id: 'm:regal_ost', x0: 7.5, x1: 7.85, z0: -11.0, z1: -1.0, y0: 0, y1: 2.4, art: 'wandregal' },
  { id: 'm:auslage_ost', x0: 6.9, x1: 7.5, z0: -7.0, z1: -3.0, y0: 0, y1: 0.9, art: 'brotauslage' },
  { id: 'm:obstregal', x0: 0.3, x1: 1.4, z0: -2.6, z1: -0.4, y0: 0, y1: 1.0, art: 'obststufen' },
  { id: 'm:obst_aussen', x0: 0.6, x1: 2.6, z0: 0.3, z1: 1.0, y0: 0, y1: 0.9, art: 'obstkisten' },
  { id: 'm:bank_strasse', x0: 5.4, x1: 7.2, z0: 0.3, z1: 0.8, y0: 0, y1: 0.5, art: 'bank' },
  // Dachwohnung „vorher“ (Boden Y = 9), Anordnung nach Bild 04-N
  { id: 'm:bett', x0: 0.55, x1: 2.55, z0: -4.1, z1: -3.15, y0: 9, y1: 9.45, art: 'bett' },
  { id: 'm:nachttisch', x0: 2.6, x1: 3.05, z0: -3.6, z1: -3.15, y0: 9, y1: 9.45, art: 'nachttisch' },
  { id: 'm:kueche', x0: 0.3, x1: 3.0, z0: -6.85, z1: -6.4, y0: 9, y1: 9.9, art: 'kuechenzeile' },
  { id: 'm:tisch', x0: 4.3, x1: 5.7, z0: -6.85, z1: -6.3, y0: 9, y1: 9.72, art: 'arbeitstisch' },
  { id: 'm:spiegel', x0: 6.9, x1: 7.5, z0: -6.85, z1: -6.7, y0: 9, y1: 10.5, art: 'spiegel' },
  { id: 'm:fensterbank', x0: 0.15, x1: 0.5, z0: -6.2, z1: -4.25, y0: 9, y1: 9.92, art: 'fensterbank_heizung' },
  // Gasse und Hof
  { id: 'm:tonnen', x0: -2.85, x1: -2.2, z0: -7.2, z1: -5.6, y0: 0, y1: 1.1, art: 'tonnen' },
  { id: 'm:getraenkekisten', x0: -0.6, x1: -0.15, z0: -10.6, z1: -9.4, y0: 0, y1: 0.9, art: 'getraenkekisten' },
  { id: 'm:kisten_benno', x0: 5.3, x1: 6.2, z0: -16.6, z1: -15.8, y0: 0, y1: 0.9, art: 'kisten_benno' },
  { id: 'm:bank_hof', x0: 0.9, x1: 2.4, z0: -12.5, z1: -12.15, y0: 0, y1: 0.85, art: 'bank' },
  { id: 'm:hortensie', x0: 2.5, x1: 3.1, z0: -12.8, z1: -12.2, y0: 0, y1: 1.0, art: 'kuebel' },
  { id: 'm:hofbaum', x0: -1.8, x1: -1.4, z0: -18.5, z1: -18.1, y0: 0, y1: 6, art: 'hofbaum' },
  { id: 'm:radstaender', x0: 6.2, x1: 8.0, z0: -19.6, z1: -19.1, y0: 0, y1: 1.0, art: 'radstaender' },
  { id: 'm:kisten_ost', x0: 11.0, x1: 11.8, z0: -14.6, z1: -13.4, y0: 0, y1: 0.9, art: 'kisten' },
  // Straße
  { id: 'm:laterne_w2', x0: -18.15, x1: -17.85, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'laterne' },
  { id: 'm:laterne_w1', x0: -6.15, x1: -5.85, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'laterne' },
  { id: 'm:laterne_o1', x0: 5.85, x1: 6.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'laterne' },
  { id: 'm:laterne_o2', x0: 17.85, x1: 18.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'laterne' },
  { id: 'm:baum_w', x0: -9.25, x1: -8.75, z0: 5.05, z1: 5.55, y0: 0, y1: 8, art: 'strassenbaum' },
  { id: 'm:baum_o', x0: 14.75, x1: 15.25, z0: 5.05, z1: 5.55, y0: 0, y1: 8, art: 'strassenbaum' },
  { id: 'm:haltestelle', x0: -2.15, x1: -1.85, z0: 5.9, z1: 6.2, y0: 0, y1: 2.8, art: 'haltestellenschild' },
  // Nordmarkt (eigene Arten mit „nm_“: gebaut in render/block/nordmarkt.ts)
  { id: 'm:nm_uhr', x0: NM.uhr.x - 0.3, x1: NM.uhr.x + 0.3, z0: NM.uhr.z - 0.3, z1: NM.uhr.z + 0.3, y0: 0, y1: 5.2, art: 'nm_uhr' },
  { id: 'm:nm_stand1', x0: 285, x1: 288, z0: -8.5, z1: -6.9, y0: 0, y1: 1.0, art: 'nm_stand' },
  { id: 'm:nm_stand2', x0: 285, x1: 288, z0: -17.5, z1: -15.9, y0: 0, y1: 1.0, art: 'nm_stand' },
  { id: 'm:nm_stand3', x0: 312, x1: 315, z0: -8.5, z1: -6.9, y0: 0, y1: 1.0, art: 'nm_stand' },
  { id: 'm:nm_stand4', x0: 312, x1: 315, z0: -17.5, z1: -15.9, y0: 0, y1: 1.0, art: 'nm_stand' },
  { id: 'm:nm_bank1', x0: 294.5, x1: 296.3, z0: -5.4, z1: -4.9, y0: 0, y1: 0.5, art: 'nm_bank' },
  { id: 'm:nm_bank2', x0: 303.7, x1: 305.5, z0: -5.4, z1: -4.9, y0: 0, y1: 0.5, art: 'nm_bank' },
  { id: 'm:nm_baum1', x0: 290.75, x1: 291.25, z0: -3.25, z1: -2.75, y0: 0, y1: 8, art: 'nm_baum' },
  { id: 'm:nm_baum2', x0: 308.75, x1: 309.25, z0: -3.25, z1: -2.75, y0: 0, y1: 8, art: 'nm_baum' },
  { id: 'm:nm_baum3', x0: 316.75, x1: 317.25, z0: -21.25, z1: -20.75, y0: 0, y1: 8, art: 'nm_baum' },
  { id: 'm:nm_laterne1', x0: 283.85, x1: 284.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'nm_laterne' },
  { id: 'm:nm_laterne2', x0: 315.85, x1: 316.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'nm_laterne' },
  { id: 'm:nm_laterne3', x0: 283.85, x1: 284.15, z0: -20.15, z1: -19.85, y0: 0, y1: 5.5, art: 'nm_laterne' },
  { id: 'm:nm_laterne4', x0: 306.85, x1: 307.15, z0: -20.65, z1: -20.35, y0: 0, y1: 5.5, art: 'nm_laterne' },
  { id: 'm:nm_halt', x0: 297.85, x1: 298.15, z0: 5.9, z1: 6.2, y0: 0, y1: 2.8, art: 'nm_halt' },
  // Werftkai („wk_“), Speicherbogen („sb_“), Südstrand („su_“): gebaut in render/block/viertel.ts
  { id: 'm:wk_kran', x0: WK.kran.x - 1.6, x1: WK.kran.x + 1.6, z0: WK.kran.z - 1.6, z1: WK.kran.z + 1.6, y0: 0, y1: 9, art: 'wk_kran' },
  { id: 'm:wk_container1', x0: 586.2, x1: 592.3, z0: -9.4, z1: -7.0, y0: 0, y1: 2.6, art: 'wk_container' },
  { id: 'm:wk_container2', x0: 586.2, x1: 592.3, z0: -6.6, z1: -4.2, y0: 0, y1: 2.6, art: 'wk_container' },
  { id: 'm:wk_paletten', x0: 604.2, x1: 605.6, z0: -20.9, z1: -19.7, y0: 0, y1: 1.0, art: 'wk_paletten' },
  { id: 'm:wk_bank1', x0: 596.6, x1: 598.4, z0: -21.3, z1: -20.8, y0: 0, y1: 0.5, art: 'wk_bank' },
  { id: 'm:wk_laterne1', x0: 577.85, x1: 578.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'wk_laterne' },
  { id: 'm:wk_laterne2', x0: 621.85, x1: 622.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'wk_laterne' },
  { id: 'm:wk_laterne3', x0: 603.85, x1: 604.15, z0: -12.15, z1: -11.85, y0: 0, y1: 5.5, art: 'wk_laterne' },
  { id: 'm:gv_halt', x0: 1647.85, x1: 1648.15, z0: 5.9, z1: 6.2, y0: 0, y1: 2.8, art: 'gv_halt' },
  { id: 'm:gv_laterne1', x0: 1629.85, x1: 1630.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'gv_laterne' },
  { id: 'm:gv_laterne2', x0: 1669.85, x1: 1670.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'gv_laterne' },
  { id: 'm:gv_laterne3', x0: 1655.85, x1: 1656.15, z0: -10.15, z1: -9.85, y0: 0, y1: 5.5, art: 'gv_laterne' },
  { id: 'm:gv_becken', x0: GV.becken.x0, x1: GV.becken.x1, z0: GV.becken.z0, z1: GV.becken.z1, y0: 0, y1: 0.45, art: 'gv_becken' },
  { id: 'm:gv_bank1', x0: 1654.1, x1: 1655.9, z0: -5.4, z1: -4.9, y0: 0, y1: 0.5, art: 'gv_bank' },
  { id: 'm:gv_baum1', x0: 1658.75, x1: 1659.25, z0: -3.25, z1: -2.75, y0: 0, y1: 8, art: 'gv_baum' },
  { id: 'm:gv_baum2', x0: 1658.75, x1: 1659.25, z0: -12.25, z1: -11.75, y0: 0, y1: 8, art: 'gv_baum' },
  { id: 'm:gv_strebe', x0: 1640.6, x1: 1641.4, z0: -17.2, z1: -16.4, y0: 0, y1: 3, art: 'gv_strebe' },
  { id: 'm:wk_halt', x0: 597.85, x1: 598.15, z0: 5.9, z1: 6.2, y0: 0, y1: 2.8, art: 'wk_halt' },
  { id: 'm:sb_staffelei', x0: 895.1, x1: 895.9, z0: -17.3, z1: -16.7, y0: 0, y1: 1.7, art: 'sb_staffelei' },
  { id: 'm:sb_stand', x0: 905.0, x1: 908.0, z0: -9.3, z1: -7.9, y0: 0, y1: 1.0, art: 'sb_stand' },
  { id: 'm:sb_bank1', x0: 889.6, x1: 891.4, z0: -5.4, z1: -4.9, y0: 0, y1: 0.5, art: 'sb_bank' },
  { id: 'm:sb_bank2', x0: 908.6, x1: 910.4, z0: -5.4, z1: -4.9, y0: 0, y1: 0.5, art: 'sb_bank' },
  { id: 'm:sb_baum1', x0: 893.75, x1: 894.25, z0: -3.25, z1: -2.75, y0: 0, y1: 8, art: 'sb_baum' },
  { id: 'm:sb_baum2', x0: 905.75, x1: 906.25, z0: -3.25, z1: -2.75, y0: 0, y1: 8, art: 'sb_baum' },
  { id: 'm:sb_laterne1', x0: 879.85, x1: 880.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'sb_laterne' },
  { id: 'm:sb_laterne2', x0: 919.85, x1: 920.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'sb_laterne' },
  { id: 'm:sb_laterne3', x0: 890.85, x1: 891.15, z0: -10.15, z1: -9.85, y0: 0, y1: 5.5, art: 'sb_laterne' },
  { id: 'm:sb_halt', x0: 897.85, x1: 898.15, z0: 5.9, z1: 6.2, y0: 0, y1: 2.8, art: 'sb_halt' },
  { id: 'm:su_halt1', x0: 1197.85, x1: 1198.15, z0: 5.9, z1: 6.2, y0: 0, y1: 2.8, art: 'su_halt' },
  { id: 'm:su_halt2', x0: 1337.85, x1: 1338.15, z0: 5.9, z1: 6.2, y0: 0, y1: 2.8, art: 'su_halt' },
  { id: 'm:su_raeder', x0: 1207.2, x1: 1209.8, z0: 0.3, z1: 1.2, y0: 0, y1: 1.1, art: 'su_raeder' },
  ...[1190, 1222, 1254, 1286, 1318, 1350].map((x, i) => ({ id: `m:su_laterne${i + 1}`, x0: x - 0.15, x1: x + 0.15, z0: 4.55, z1: 4.85, y0: 0, y1: 5.5, art: 'su_laterne' })),
  ...[1232, 1264, 1296, 1326].map((x, i) => ({ id: `m:su_bank${i + 1}`, x0: x - 0.9, x1: x + 0.9, z0: 0.5, z1: 1.0, y0: 0, y1: 0.5, art: 'su_bank' })),
  { id: 'm:nm_tisch1', x0: 286.6, x1: 287.4, z0: -22.6, z1: -21.8, y0: 0, y1: 0.75, art: 'nm_tisch' },
  { id: 'm:nm_tisch2', x0: 289.2, x1: 290.0, z0: -22.6, z1: -21.8, y0: 0, y1: 0.75, art: 'nm_tisch' },
  { id: 'm:nm_tisch3', x0: 297.4, x1: 298.2, z0: -22.6, z1: -21.8, y0: 0, y1: 0.75, art: 'nm_tisch' },
];
for (const m of FURNITURE) Bk({ id: m.id, x0: m.x0, x1: m.x1, z0: m.z0, z1: m.z1, y0: m.y0, y1: m.y1, kind: 'moebel', cam: m.y1 - m.y0 > 1.6 });

export const SURFACES: readonly Surface[] = surfaces;
export const BLOCKERS: readonly Blocker[] = blockers;

/* ------------------------------- Zonen ------------------------------- */

/** Reihenfolge = Vorrang (erste passende Zone gewinnt). */
export const ZONES: Zone[] = [
  { id: 'wohnung', name: 'Dachwohnung', x0: 0, x1: 8, z0: -7, z1: -3, y0: 8.5, y1: 14, innen: true },
  { id: 'treppenhaus', name: 'Treppenhaus', x0: 8, x1: 12, z0: -8, z1: 0, y0: -1, y1: 14, innen: true },
  { id: 'laden', name: 'Eck 24', x0: 0, x1: 8, z0: -12, z1: 0, y0: -1, y1: 3, innen: true },
  { id: 'hof', name: 'Innenhof', x0: -3, x1: 12, z0: -20, z1: -12, y0: -1, y1: 8, innen: false },
  { id: 'gasse', name: 'Seitengasse', x0: -3, x1: 0, z0: -12, z1: 0, y0: -1, y1: 8, innen: false },
  { id: 'strasse', name: 'Kiezstraße', x0: -30, x1: 30, z0: 0, z1: 16, y0: -1, y1: 8, innen: false },
  { id: 'werftkai', name: 'Werftkai', x0: WK.strasse.x0 - 2, x1: WK.strasse.x1 + 2, z0: WK.platz.z0 - 10, z1: 16, y0: -1, y1: 8, innen: false },
  { id: 'speicherbogen', name: 'Speicherbogen', x0: SB.strasse.x0 - 2, x1: SB.strasse.x1 + 2, z0: SB.platz.z0 - 10, z1: 16, y0: -1, y1: 8, innen: false },
  { id: 'glasviertel', name: 'Glasviertel', x0: GV.strasse.x0 - 2, x1: GV.strasse.x1 + 2, z0: GV.platz.z0 - 10, z1: 16, y0: -1, y1: 8, innen: false },
  { id: 'suedstrand', name: 'Südstrand', x0: SU.strasse.x0 - 2, x1: SU.strasse.x1 + 2, z0: -6, z1: 16, y0: -1, y1: 8, innen: false },
  { id: 'nordmarkt', name: 'Nordmarkt', x0: NM.strasse.x0 - 2, x1: NM.strasse.x1 + 2, z0: NM.platz.z0 - 10, z1: 16, y0: -1, y1: 8, innen: false },
];

/* ------------------------- Punkte (stabile IDs) ------------------------- */

export const POINTS: Record<string, Vec3> = {
  'p:start': { x: 4, y: 0, z: 4 },
  'p:briefkasten': { x: 11.78, y: 1.3, z: -1.3 },
  'p:dachtuer': { x: 8.0, y: 10.0, z: -5.0 },
  'p:spiegel': { x: 7.2, y: 10.0, z: -6.75 },
  'p:fenster': { x: 0.2, y: 10.6, z: -5.0 },
  'p:topf1': { x: 0.33, y: 9.92, z: -5.6 },
  'p:topf2': { x: 0.33, y: 9.92, z: -5.0 },
  'p:topf3': { x: 0.33, y: 9.92, z: -4.4 },
  'p:broetchen': { x: 0.33, y: 9.95, z: -5.95 },
  'p:tisch': { x: 5.0, y: 9.75, z: -6.55 },
  'p:bett': { x: 1.55, y: 9.5, z: -3.6 },
  'p:kueche': { x: 1.6, y: 9.95, z: -6.6 },
  'p:koffer': { x: 7.3, y: 9, z: -4.0 },
  'p:kasse': { x: 2.55, y: 1.05, z: -6.0 },
  'p:werkstatt_tor': { x: 4, y: 1.2, z: -19.9 },
  // Etappe 2 Teil 1
  'p:rad_werkstatt': { x: 3.1, y: 0, z: -18.7 },
  'p:halt': { x: -2, y: 1.6, z: 5.75 },
  'p:verkleidung': { x: 3.65, y: 10.0, z: -6.8 },
  'p:halt_nord': { x: 298, y: 1.6, z: 5.75 },
  // Etappe 2 Teil 2
  'p:halt_werft': { x: 598, y: 1.6, z: 5.75 }, 'p:ankunft_werft': { x: 604, y: 0, z: 4.2 },
  'p:halt_bogen': { x: 898, y: 1.6, z: 5.75 }, 'p:ankunft_bogen': { x: 904, y: 0, z: 4.2 },
  'p:halt_strand': { x: 1198, y: 1.6, z: 5.75 }, 'p:ankunft_strand': { x: 1204, y: 0, z: 4.2 },
  'p:halt_pier': { x: 1338, y: 1.6, z: 5.75 }, 'p:ankunft_pier': { x: 1344, y: 0, z: 4.2 },
  'p:schaufenster': { x: 6.3, y: 1.5, z: 0.2 },
  // Etappe 2 Teil 3
  'p:halt_glas': { x: 1648, y: 1.6, z: 5.75 }, 'p:ankunft_glas': { x: 1654, y: 0, z: 4.2 },
  'p:buero': { x: GV.buero.tuer, y: 1.2, z: GV.platz.z0 + 0.15 }, 'p:dachbar': { x: GV.dachbar.tuer, y: 1.2, z: GV.platz.z0 + 0.15 },
  'p:hof_tafel': { x: 11.75, y: 1.7, z: -16.9 },
  'n:benno_fenster': { x: 7.55, y: 0, z: 1.15 }, 'n:else_hof': { x: 1.65, y: 0, z: -13.35 }, 'n:juna': { x: 909.5, y: 0, z: -4.0 },
  'n:rika': { x: 1647.6, y: 0, z: -15.6 }, 'n:ede': { x: 597.5, y: 0, z: -20.1 },
  'p:kantine': { x: WK.kantine.tuer, y: 1.2, z: WK.platz.z0 + 0.15 }, 'p:werkhalle': { x: WK.halle.tor, y: 1.4, z: WK.platz.z0 + 0.15 },
  'p:atelier': { x: SB.atelier.tuer, y: 1.2, z: SB.platz.z0 + 0.15 }, 'p:galerie': { x: SB.galerie.tuer, y: 1.2, z: SB.platz.z0 + 0.15 },
  'p:pier_tor': { x: SU.pier.x, y: 1.4, z: 12.3 }, 'p:wette_start': { x: 1210, y: 0, z: 3.4 }, 'p:wette_ziel': { x: SU.pier.x - 3, y: 0, z: 3.4 },
  'p:marktstand': { x: 286.5, y: 1.0, z: -6.9 }, 'p:stand_platz': { x: 286.5, y: 0, z: -6.0 },
  'n:mo_hof': { x: 8.4, y: 0, z: -15.2 }, 'n:mo_stand': { x: 288.3, y: 0, z: -6.0 },
  'n:emre': { x: 595.2, y: 0, z: -20.7 }, 'n:yara': { x: 896.9, y: 0, z: -16.6 }, 'n:nico': { x: SU.verleih.x, y: 0, z: 1.7 }, 'n:nico_pier': { x: SU.pier.x - 1.6, y: 0, z: 4.6 },
  'n:levin': { x: 281.3, y: 0, z: -8.6 },
  'p:ankunft_nord': { x: NM.x + 4, y: 0, z: 4.2 },
  'p:fotowand': { x: NM.cafe.wand, y: 1.5, z: NM.platz.z0 + 0.2 },
  'p:cafe_tuer': { x: NM.cafe.tuer, y: 1.2, z: NM.platz.z0 + 0.15 },
  'p:markthalle': { x: NM.halle.tor, y: 1.4, z: NM.platz.z0 + 0.15 },
  'p:baeckerei': { x: NM.platz.x0 + 0.15, y: 1.2, z: NM.baeckerei.z },
  // Personen und Kalle
  'n:benno': { x: 5.0, y: 0, z: -16.0 },
  'n:mo_tuer': { x: 8.85, y: 9, z: -5.0 },
  'n:mo_wohnung': { x: 3.45, y: 9, z: -6.0 },
  'n:mo_halt': { x: 1.0, y: 0, z: 5.3 },
  'n:mira': { x: 4.9, y: 0, z: -19.15 },
  'n:else': { x: 302.0, y: 0, z: -11.6 },
  'n:kalle_aussen': { x: -0.22, y: 9.9, z: -5.3 },
  'n:kalle_sims': { x: 0.3, y: 9.93, z: -5.92 },
  'n:kalle_fluegel': { x: 0.05, y: 10.75, z: -3.95 },   // sitzt auf dem offenen Fensterflügel, schaut zur Tür
  'n:kalle_dach': { x: -0.1, y: 11.9, z: -5.0 },
  'n:kalle_laterne': { x: 6.0, y: 5.6, z: 4.7 },
};

/** Blickrichtung (yaw) der stehenden Personen: 0 = nach Norden (−Z), π/2 = nach Osten (+X), π = nach Süden. */
export const NPC_YAW: Record<string, number> = {
  'n:benno': Math.PI,
  'n:mo_tuer': -Math.PI / 2,
  'n:mo_wohnung': Math.PI * 0.62,
  'n:mo_halt': Math.PI * 1.6,
  'n:mira': Math.PI,
  'n:else': Math.PI,
  'n:mo_hof': -Math.PI / 2, 'n:mo_stand': Math.PI * 0.75, 'n:emre': Math.PI, 'n:yara': Math.PI, 'n:nico': Math.PI, 'n:nico_pier': -Math.PI / 2, 'n:levin': Math.PI / 2,
  'n:benno_fenster': -Math.PI / 2, 'n:else_hof': 0, 'n:juna': Math.PI, 'n:rika': Math.PI, 'n:ede': Math.PI,
};

/* --------------------------- Wegenetz (Routen) --------------------------- */

const nodes: NavNode[] = [];
const edges: NavEdge[] = [];
const N = (id: string, x: number, y: number, z: number) => { nodes.push({ id, pos: { x, y, z } }); return id; };
const E = (a: string, b: string, door?: string) => { edges.push({ a, b, door }); };

N('k:start', 4, 0, 3.2);
N('k:laden_vor', 4, 0, 1.6);
N('k:haus_vor', 10, 0, 1.4);
N('k:gasse_s', -1.5, 0, 1.6);
N('k:west', -14, 0, 3);
N('k:ost', 20, 0, 3);
N('k:kai', 4, 0, 14);
E('k:start', 'k:laden_vor'); E('k:start', 'k:haus_vor'); E('k:start', 'k:gasse_s'); E('k:laden_vor', 'k:haus_vor');
E('k:laden_vor', 'k:gasse_s'); E('k:gasse_s', 'k:west'); E('k:haus_vor', 'k:ost'); E('k:start', 'k:kai');
// Laden
N('k:laden_s', 4, 0, -1.2); N('k:laden_m', 4, 0, -6); N('k:laden_kasse', 3.55, 0, -6); N('k:laden_n', 4, 0, -10.8);
N('k:hof_tuer', 4, 0, -13.3);
E('k:laden_vor', 'k:laden_s', 'tuer:laden_vorn'); E('k:laden_s', 'k:laden_m'); E('k:laden_m', 'k:laden_kasse');
E('k:laden_m', 'k:laden_n'); E('k:laden_n', 'k:hof_tuer', 'tuer:laden_hinten');
// Gasse und Hof
N('k:gasse_m', -1.4, 0, -6.4); N('k:gasse_n', -1.5, 0, -13.6); N('k:hof_m', 3.2, 0, -14.6); N('k:benno', 4.75, 0, -14.75);
N('k:hof_ost', 9.5, 0, -16.5); N('k:werkstatt', 4, 0, -18.8);
E('k:gasse_s', 'k:gasse_m'); E('k:gasse_m', 'k:gasse_n'); E('k:gasse_n', 'k:hof_m'); E('k:hof_tuer', 'k:hof_m');
E('k:hof_m', 'k:benno'); E('k:hof_tuer', 'k:benno'); E('k:hof_m', 'k:werkstatt'); E('k:benno', 'k:hof_ost'); E('k:hof_tuer', 'k:hof_ost');
// Treppenhaus
let flur = N('k:flur0', 10, 0, -1.3);
E('k:haus_vor', flur, 'tuer:haus');
for (let g = 0; g < STAIR.geschosse; g++) {
  const y = g * FLOOR_H;
  const a0 = N(`k:l1_${g}_u`, 11.25, y, -2.3);
  const a1 = N(`k:l1_${g}_o`, 11.25, y + 1.5, -5.5);
  const b0 = N(`k:l2_${g}_u`, 10.02, y + 1.5, -5.5);
  const b1 = N(`k:l2_${g}_o`, 10.02, y + 3, -2.2);
  E(flur, a0); E(a0, a1); E(a1, b0); E(b0, b1);
  flur = N(`k:flur${g + 1}`, 10, y + 3, -1.4);
  E(b1, flur);
}
N('k:galerie_s', 8.8, 9, -1.9); N('k:galerie', 8.8, 9, -5.0);
E(flur, 'k:galerie_s'); E('k:galerie_s', 'k:galerie');
// Dachwohnung
N('k:wohnung_tuer', 7.3, 9, -5.0); N('k:wohnung_m', 4.4, 9, -5.0); N('k:spiegel', 7.2, 9, -5.9);
N('k:fenster', 1.15, 9, -5.0); N('k:tisch', 5.0, 9, -5.65); N('k:bett', 1.6, 9, -4.75); N('k:kueche', 2.6, 9, -5.75);
E('k:galerie', 'k:wohnung_tuer', 'tuer:dach'); E('k:wohnung_tuer', 'k:wohnung_m'); E('k:wohnung_tuer', 'k:spiegel');
E('k:wohnung_m', 'k:spiegel'); E('k:wohnung_m', 'k:fenster'); E('k:wohnung_m', 'k:tisch'); E('k:wohnung_m', 'k:bett');
E('k:wohnung_m', 'k:kueche'); E('k:fenster', 'k:kueche'); E('k:fenster', 'k:bett'); E('k:tisch', 'k:spiegel');

N('k:verkleidung', 3.65, 9, -5.75); E('k:wohnung_m', 'k:verkleidung'); E('k:kueche', 'k:verkleidung');
N('k:halt', -1.2, 0, 4.4); E('k:gasse_s', 'k:halt'); E('k:start', 'k:halt');
// Nordmarkt (keine Verbindung zur Kiezstraße: dazwischen fährt die Bahn)
N('k:nm_halt', NM.x + 4, 0, 4.2); N('k:nm_schild', 298.9, 0, 4.9); N('k:nm_platz_s', 300, 0, -3); N('k:nm_uhr', 302.0, 0, -10.2);
N('k:nm_mitte_w', 296, 0, -14); N('k:nm_mitte_o', 306, 0, -14); N('k:nm_cafe', 294.9, 0, -22.3); N('k:nm_cafe_t', 292.6, 0, -22.6); N('k:nm_halle', 310, 0, -22.2);
N('k:nm_west', 281.6, 0, -10.6); N('k:nm_ost', 317.5, 0, -12);
E('k:nm_halt', 'k:nm_schild'); E('k:nm_halt', 'k:nm_platz_s'); E('k:nm_schild', 'k:nm_platz_s'); E('k:nm_platz_s', 'k:nm_uhr');
E('k:nm_platz_s', 'k:nm_mitte_w'); E('k:nm_platz_s', 'k:nm_mitte_o'); E('k:nm_uhr', 'k:nm_mitte_o'); E('k:nm_mitte_w', 'k:nm_cafe'); E('k:nm_cafe', 'k:nm_cafe_t');
E('k:nm_mitte_o', 'k:nm_halle'); E('k:nm_mitte_w', 'k:nm_west'); E('k:nm_mitte_o', 'k:nm_ost'); E('k:nm_mitte_w', 'k:nm_mitte_o');

// Etappe 2 Teil 2: Hof-Ecke für Mo, Schaufenster, Marktstand, drei neue Stadtteile
N('k:mo_hof', 7.3, 0, -15.3); E('k:hof_ost', 'k:mo_hof'); E('k:benno', 'k:mo_hof'); N('k:schaufenster', 6.3, 0, 1.3); E('k:laden_vor', 'k:schaufenster'); E('k:start', 'k:schaufenster');
N('k:nm_stand', 286.5, 0, -5.9); E('k:nm_platz_s', 'k:nm_stand'); N('k:nm_stand_w', 283.6, 0, -5.9); E('k:nm_stand', 'k:nm_stand_w'); N('k:nm_levin', 282.5, 0, -8.6); E('k:nm_west', 'k:nm_levin'); E('k:nm_stand_w', 'k:nm_levin');
N('k:wk_halt', 604, 0, 4.2); N('k:wk_schild', 598.9, 0, 4.9); N('k:wk_platz', 600, 0, -3); N('k:wk_mitte', 599, 0, -14); N('k:wk_emre', 595.2, 0, -19.3); N('k:wk_halle', 609, 0, -20.3);
E('k:wk_halt', 'k:wk_schild'); E('k:wk_halt', 'k:wk_platz'); E('k:wk_schild', 'k:wk_platz'); E('k:wk_platz', 'k:wk_mitte'); E('k:wk_mitte', 'k:wk_emre'); E('k:wk_mitte', 'k:wk_halle'); N('k:wk_kantine', WK.kantine.tuer, 0, -20.7); E('k:wk_emre', 'k:wk_kantine'); E('k:wk_mitte', 'k:wk_kantine');
N('k:sb_halt', 904, 0, 4.2); N('k:sb_schild', 898.9, 0, 4.9); N('k:sb_platz', 900, 0, -3); N('k:sb_mitte', 900, 0, -12.5); N('k:sb_yara', 896.9, 0, -15.2); N('k:sb_galerie', 908.5, 0, -16.4);
E('k:sb_halt', 'k:sb_schild'); E('k:sb_halt', 'k:sb_platz'); E('k:sb_schild', 'k:sb_platz'); E('k:sb_platz', 'k:sb_mitte'); E('k:sb_mitte', 'k:sb_yara'); E('k:sb_mitte', 'k:sb_galerie'); N('k:sb_atelier', SB.atelier.tuer, 0, -16.7); E('k:sb_yara', 'k:sb_atelier'); E('k:sb_mitte', 'k:sb_atelier');
N('k:su_halt', 1204, 0, 4.2); N('k:su_schild', 1198.9, 0, 4.9); N('k:su_nico', SU.verleih.x, 0, 3.1); N('k:su_start', 1210, 0, 3.4);
E('k:su_halt', 'k:su_schild'); E('k:su_halt', 'k:su_nico'); E('k:su_schild', 'k:su_nico'); E('k:su_nico', 'k:su_start'); E('k:su_halt', 'k:su_start');
{ let vor = 'k:su_start'; for (const x of [1240, 1270, 1300, 1325]) { const id = N(`k:su_${x}`, x, 0, 3.4); E(vor, id); vor = id; }
  N('k:su_ziel', SU.pier.x - 3, 0, 3.4); E(vor, 'k:su_ziel'); N('k:su_pier_halt', 1344, 0, 4.2); N('k:su_pier_schild', 1338.9, 0, 4.9); N('k:su_tor', SU.pier.x, 0, 10.9);
  E('k:su_ziel', 'k:su_pier_schild'); E('k:su_ziel', 'k:su_pier_halt'); E('k:su_pier_schild', 'k:su_pier_halt'); E('k:su_pier_halt', 'k:su_tor'); }
// Etappe 2 Teil 3: Else im Hof, Tafel im Hof, Juna am Fleet, Ede an der Bank, Glasviertel
N('k:else_hof', 1.7, 0, -14.5); E('k:hof_m', 'k:else_hof'); N('k:hof_tafel', 10.6, 0, -16.9); E('k:hof_ost', 'k:hof_tafel');
N('k:sb_juna', 909.5, 0, -2.7); E('k:sb_halt', 'k:sb_juna'); N('k:wk_ede', 597.5, 0, -18.8); E('k:wk_mitte', 'k:wk_ede'); E('k:wk_emre', 'k:wk_ede');
N('k:gv_halt', 1654, 0, 4.2); N('k:gv_schild', 1648.9, 0, 4.9); N('k:gv_platz', 1650, 0, -3); N('k:gv_mitte', 1650, 0, -11); N('k:gv_rika', 1647.6, 0, -14.2); N('k:gv_buero', 1650, 0, -16.7); N('k:gv_dachbar', 1658, 0, -16.7);
E('k:gv_halt', 'k:gv_schild'); E('k:gv_halt', 'k:gv_platz'); E('k:gv_schild', 'k:gv_platz'); E('k:gv_platz', 'k:gv_mitte'); E('k:gv_mitte', 'k:gv_rika'); E('k:gv_mitte', 'k:gv_buero'); E('k:gv_rika', 'k:gv_buero'); E('k:gv_mitte', 'k:gv_dachbar');

export const NAV_NODES: readonly NavNode[] = nodes;
export const NAV_EDGES: readonly NavEdge[] = edges;

/** Standplatz der Figur, um ein Ziel zu bedienen (für „antippen = hinlaufen“). */
export const STAND: Record<string, string> = {
  'p:briefkasten': 'k:flur0', 'p:dachtuer': 'k:galerie', 'p:spiegel': 'k:spiegel', 'p:fenster': 'k:fenster',
  'p:topf1': 'k:fenster', 'p:topf2': 'k:fenster', 'p:topf3': 'k:fenster', 'p:tisch': 'k:tisch', 'p:bett': 'k:bett',
  'p:kasse': 'k:laden_kasse', 'n:benno': 'k:benno', 'p:werkstatt_tor': 'k:werkstatt', 'n:mo_wohnung': 'k:kueche',
  'n:mira': 'k:werkstatt', 'p:verkleidung': 'k:verkleidung', 'p:halt': 'k:halt', 'p:halt_nord': 'k:nm_schild', 'n:else': 'k:nm_uhr',
  'p:fotowand': 'k:nm_cafe', 'p:cafe_tuer': 'k:nm_cafe_t', 'p:markthalle': 'k:nm_halle', 'p:baeckerei': 'k:nm_west',
  'n:mo_hof': 'k:mo_hof', 'p:schaufenster': 'k:schaufenster', 'p:marktstand': 'k:nm_stand', 'n:mo_stand': 'k:nm_stand', 'n:levin': 'k:nm_levin',
  'p:halt_werft': 'k:wk_schild', 'n:emre': 'k:wk_emre', 'p:kantine': 'k:wk_kantine', 'p:werkhalle': 'k:wk_halle',
  'p:halt_bogen': 'k:sb_schild', 'n:yara': 'k:sb_yara', 'p:atelier': 'k:sb_atelier', 'p:galerie': 'k:sb_galerie',
  'p:halt_strand': 'k:su_schild', 'n:nico': 'k:su_nico', 'p:halt_pier': 'k:su_pier_schild', 'p:pier_tor': 'k:su_tor', 'n:nico_pier': 'k:su_ziel',
  'n:benno_fenster': 'k:schaufenster', 'n:else_hof': 'k:else_hof', 'p:hof_tafel': 'k:hof_tafel', 'n:juna': 'k:sb_juna', 'n:ede': 'k:wk_ede',
  'p:halt_glas': 'k:gv_schild', 'n:rika': 'k:gv_rika', 'p:buero': 'k:gv_buero', 'p:dachbar': 'k:gv_dachbar',
};

export function shopOpenAt(minuteOfDay: number): boolean {
  const m = ((minuteOfDay % 1440) + 1440) % 1440;
  return m >= SHOP_OPEN.von || m < SHOP_OPEN.bis;
}

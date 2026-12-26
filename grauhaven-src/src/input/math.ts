/**
 * EINGABE-MATHEMATIK ohne DOM: Stick, Tipp-/Halte-Erkennung, Tastenrichtung, Zoom-Gesten.
 * Maße aus BAUBUCH Kapitel 3 (Tabelle Eingabe) und docs/STIL-UI.md (Stick 120, Knauf 48, Totzone 10).
 * Bezug von MoveInput: x = rechts (+1), z = vorwärts (+1 = von der Kamera weg, auf dem Bildschirm nach oben).
 */
import type { MoveInput } from '../domain/types';

export const EIN = {
  /** Ring-Durchmesser, Knauf-Durchmesser, Totzone (CSS-Pixel) */
  stick: 120, knauf: 48, totzone: 10,
  /** Steuerkreuz: Durchmesser, Totzone in der Mitte, Fangrand außen herum (CSS-Pixel), Drehen in Grad je Sekunde (im Stand / im Lauf) */
  kreuz: 148, kreuzTot: 13, kreuzRand: 22, drehStand: 115, drehLauf: 85,
  /** Sprint: Ausschlag ab 90 % für mindestens 180 ms; fällt erst unter 80 % wieder ab */
  sprintAb: 0.9, sprintAus: 0.8, sprintMs: 180,
  /** Tipp: kürzer als 240 ms und weniger als 9 px Weg */
  tippMs: 240, tippPx: 9,
  /** Halten: 450 ms ohne Bewegung */
  haltMs: 450,
  /** Blick: Grad je CSS-Pixel bei Handy-Breite */
  gradJePx: 0.22,
  /** Zoom: Meter Kameraabstand je Pixel Fingerabstand und je Mausrad-Raste */
  zoomJePx: 0.0115, zoomJeRaste: 0.25,
  /** Stick-Zone: linke Bildhälfte, unterhalb dieses Anteils der Höhe (Hochformat / Querformat) */
  zoneObenHoch: 0.4, zoneObenQuer: 0.25,
  /** Ringmitte bleibt mindestens so weit vom Bildrand (CSS-Pixel). Bewusst kleiner als der Ringradius: wer nah am Rand
   *  aufsetzt, soll nicht sofort loslaufen – der Ring darf dort ein Stück aus dem Bild ragen, der Knauf bleibt sichtbar. */
  mitteRand: 44,
} as const;

/** Ergebnis der Stick-Rechnung. kx/ky = Lage des Knaufs relativ zur Ringmitte (Pixel, auf den Ring begrenzt). */
export interface StickWert { x: number; z: number; staerke: number; ausschlag: number; kx: number; ky: number }

/**
 * Stick: dx/dy = Finger relativ zur Ringmitte in Pixeln (dy nach unten positiv).
 * Innerhalb der Totzone 0; danach wächst die Stärke linear bis 1 am Ringrand. ausschlag = roher Anteil 0…1 (für Sprint).
 */
export function stick(dx: number, dy: number, out: StickWert, radius: number = EIN.stick / 2, tot: number = EIN.totzone): StickWert {
  const len = Math.hypot(dx, dy);
  const begr = len > radius ? radius / len : 1;
  out.kx = dx * begr; out.ky = dy * begr;
  out.ausschlag = Math.min(1, len / radius);
  if (len <= tot || radius <= tot) { out.x = 0; out.z = 0; out.staerke = 0; return out; }
  const m = Math.min(1, (len - tot) / (radius - tot));
  out.staerke = m; out.x = dx / len * m; out.z = -dy / len * m;
  return out;
}

/**
 * Steuerkreuz: Versatz zur Kreuzmitte → eine von acht Richtungen. x = −1/0/1 (links/rechts, dreht die Sicht),
 * z = −1/0/1 (zurück/vor). ausschlag wie beim Stick (für „weiter außen = rennen“).
 */
export function kreuzWert(dx: number, dy: number, out: StickWert, radius: number = EIN.kreuz / 2, tot: number = EIN.kreuzTot): StickWert {
  const len = Math.hypot(dx, dy);
  out.kx = 0; out.ky = 0; out.ausschlag = Math.min(1, len / radius);
  if (len <= tot) { out.x = 0; out.z = 0; out.staerke = 0; return out; }
  const w = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  const cx = Math.cos(w), cy = Math.sin(w);
  out.x = cx > 0.3 ? 1 : cx < -0.3 ? -1 : 0; out.z = cy > 0.3 ? -1 : cy < -0.3 ? 1 : 0; out.staerke = 1;
  return out;
}

/** Sprint-Schalter mit Zeitbedingung. seit = Zeitpunkt (ms), seit dem der Ausschlag über der Schwelle liegt, oder −1. */
export interface SprintZustand { seit: number; an: boolean }
export function sprintSchritt(st: SprintZustand, ausschlag: number, jetzt: number): boolean {
  if (ausschlag >= EIN.sprintAb) { if (st.seit < 0) st.seit = jetzt; }
  else if (ausschlag < EIN.sprintAus || !st.an) { st.seit = -1; st.an = false; }
  if (st.seit >= 0 && jetzt - st.seit >= EIN.sprintMs) st.an = true;
  return st.an;
}

/** Ist eine Berührung ein Tipp? */
export function istTipp(dauerMs: number, wegPx: number): boolean { return dauerMs < EIN.tippMs && wegPx < EIN.tippPx; }
/** Ist eine Berührung ein Halten? */
export function istHalten(dauerMs: number, wegPx: number): boolean { return dauerMs >= EIN.haltMs && wegPx < EIN.tippPx; }

/** Liegt der Punkt in der Stick-Zone (linke Bildhälfte unten)? */
export function inStickZone(x: number, y: number, breite: number, hoehe: number): boolean {
  const oben = (breite > hoehe ? EIN.zoneObenQuer : EIN.zoneObenHoch) * hoehe;
  return x < breite / 2 && y >= oben;
}

/** Ringmitte am Aufsetzpunkt, höchstens bis EIN.mitteRand an den Bildrand heran. */
export function ringMitte(v: number, groesse: number): number {
  const r = EIN.mitteRand;
  return groesse < 2 * r ? groesse / 2 : Math.min(groesse - r, Math.max(r, v));
}

/**
 * Grad je Pixel. Auf dem Handy (kurze Seite bis 430 px) gilt 0,22°; auf großen Flächen etwas weniger,
 * damit ein Wisch über die Bildbreite nicht mehrere Umdrehungen ergibt.
 */
export function gradJePixel(breite: number, hoehe: number): number {
  const kurz = Math.min(breite, hoehe);
  if (!(kurz > 0)) return EIN.gradJePx;
  return EIN.gradJePx * Math.min(1, Math.max(0.6, 430 / kurz));
}

/** Zoom aus zwei Fingern: Abstand wächst → näher heran (negativ). Liefert Meter Kameraabstand. */
export function zoomAusSpreizen(abstandAlt: number, abstandNeu: number): number { return (abstandAlt - abstandNeu) * EIN.zoomJePx; }
/** Zoom aus dem Mausrad: nach unten drehen → weiter weg. */
export function zoomAusRad(deltaY: number): number { return deltaY === 0 ? 0 : (deltaY > 0 ? 1 : -1) * EIN.zoomJeRaste; }

/** Richtung aus Tasten, normiert (schräg nicht schneller). */
export function tastenRichtung(vor: boolean, zurueck: boolean, links: boolean, rechts: boolean, out: { x: number; z: number }): { x: number; z: number } {
  let x = (rechts ? 1 : 0) - (links ? 1 : 0), z = (vor ? 1 : 0) - (zurueck ? 1 : 0);
  if (x !== 0 && z !== 0) { x *= Math.SQRT1_2; z *= Math.SQRT1_2; }
  out.x = x; out.z = z;
  return out;
}

/** Bewegung begrenzen: Länge höchstens 1. */
export function normiere(m: MoveInput): MoveInput {
  const l = Math.hypot(m.x, m.z);
  if (l > 1) { m.x /= l; m.z /= l; }
  return m;
}

/** Tasten → Absicht. Liefert null für Tasten ohne Bedeutung. */
export type TastenAbsicht = 'vor' | 'zurueck' | 'links' | 'rechts' | 'sprint' | 'action' | 'camera' | 'phone' | 'back' | 'manual';
export function tasteZuAbsicht(code: string): TastenAbsicht | null {
  switch (code) {
    case 'KeyW': case 'ArrowUp': return 'vor';
    case 'KeyS': case 'ArrowDown': return 'zurueck';
    case 'KeyA': case 'ArrowLeft': return 'links';
    case 'KeyD': case 'ArrowRight': return 'rechts';
    case 'ShiftLeft': case 'ShiftRight': return 'sprint';
    case 'KeyE': case 'Space': return 'action';
    case 'KeyV': case 'KeyC': return 'camera';
    case 'Tab': case 'KeyT': return 'phone';
    case 'Escape': return 'back';
    case 'F1': return 'manual';
    default: return null;
  }
}

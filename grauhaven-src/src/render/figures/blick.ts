/**
 * Figuren – Blick, Blinzeln und Sprechtakt als reine Rechnung (ohne three.js).
 * Winkel im Raum der Figur: gier > 0 = zur eigenen linken Seite (+X bei Blick nach +Z), nick > 0 = nach oben.
 */
import { klemme } from './anim';

const GRAD = Math.PI / 180;
export const BLICK = { kopfGier: 50 * GRAD, kopfNick: 25 * GRAD, auge: 20 * GRAD, halsAnteil: 0.4 } as const;

export interface BlickTeile { halsGier: number; halsNick: number; kopfGier: number; kopfNick: number; augeGier: number; augeNick: number }

/** Richtung (x, y, z im Raum der Figur, z nach vorn) → Gier und Nicken. */
export function richtungZuWinkel(x: number, y: number, z: number, out: { gier: number; nick: number }): { gier: number; nick: number } {
  out.gier = Math.atan2(x, z);
  out.nick = Math.atan2(y, Math.hypot(x, z));
  return out;
}

/**
 * Teilt einen Blick auf: Hals 40 % und Kopf 60 % des begrenzten Kopfanteils, die Augen holen den Rest (±20°).
 * kopfGier/kopfNick = bereits geglättete Kopfdrehung (hinkt dem Ziel nach) – die Augen sind dadurch zuerst am Ziel.
 */
export function teileBlick(zielGier: number, zielNick: number, kopfGier: number, kopfNick: number, out: BlickTeile): BlickTeile {
  const kg = klemme(kopfGier, -BLICK.kopfGier, BLICK.kopfGier), kn = klemme(kopfNick, -BLICK.kopfNick, BLICK.kopfNick);
  out.halsGier = kg * BLICK.halsAnteil; out.kopfGier = kg * (1 - BLICK.halsAnteil);
  out.halsNick = kn * BLICK.halsAnteil; out.kopfNick = kn * (1 - BLICK.halsAnteil);
  out.augeGier = klemme(zielGier - kg, -BLICK.auge, BLICK.auge);
  out.augeNick = klemme(zielNick - kn, -BLICK.auge, BLICK.auge);
  return out;
}

/** Ziel hinter der Figur (mehr als 115° zur Seite): nicht den Kopf verrenken, sondern geradeaus schauen. */
export function blickErreichbar(gier: number): boolean { return Math.abs(gier) < 115 * GRAD; }

export const BLINZEL_DAUER = 0.12;
/** Pause bis zum nächsten Blinzeln: 2,5–6 s. r = Zufall 0…1. */
export function blinzelPause(r: number): number { return 2.5 + 3.5 * klemme(r, 0, 1); }
/** Lidschluss 0…1 über 120 ms: 45 ms zu, 25 ms zu halten, 50 ms auf. */
export function lidWert(t: number): number {
  if (t <= 0 || t >= BLINZEL_DAUER) return 0;
  if (t < 0.045) return t / 0.045;
  if (t < 0.07) return 1;
  return (BLINZEL_DAUER - t) / 0.05;
}

export interface Silbe { dauer: number; weite: number }
/** Nächste Silbe: 4–6 Hz, Öffnung 0,2–0,8; etwa jede siebte ist eine kurze Pause. r1…r3 = Zufall 0…1. */
export function silbe(r1: number, r2: number, r3: number, out: Silbe): Silbe {
  if (r3 < 0.14) { out.dauer = 0.14 + 0.16 * r1; out.weite = 0; return out; }
  out.dauer = 1 / (4 + 2 * r1); out.weite = 0.2 + 0.6 * r2;
  return out;
}
/** Kieferöffnung innerhalb einer Silbe (t 0…dauer): auf und wieder zu. */
export function kieferWert(t: number, s: Silbe): number {
  if (s.weite <= 0 || t <= 0 || t >= s.dauer) return 0;
  const k = Math.sin(Math.PI * t / s.dauer);
  return s.weite * k * k;
}

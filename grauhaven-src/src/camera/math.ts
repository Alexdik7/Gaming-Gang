/**
 * KAMERA-MATHEMATIK ohne Three.js und ohne DOM – alles hier ist rein und wird in tests/camera-math.test.ts geprüft.
 * Winkel in Bogenmaß, außer wo „Grad“ im Namen steht. yaw 0 = Blick nach −Z (Norden), π/2 = +X (Osten).
 * pitch > 0 = Blick nach oben. Maße aus BAUBUCH Kapitel 3 (Tabelle Kamera) – dort nachschlagen, bevor hier etwas geändert wird.
 */
import type { CameraChoice } from '../domain/types';

export interface V3 { x: number; y: number; z: number }

const RAD = Math.PI / 180;

/** Feste Maße der Kamera. Höhen über dem Boden (m), Abstände (m), Sichtfeld senkrecht (Grad). */
export const KAM = {
  gehen: { hoehe: 1.70, abstand: 2.60, fov: 65 },
  sprint: { hoehe: 1.85, abstand: 3.30, fov: 72 },
  innen: { hoehe: 1.60, abstand: 1.65, fov: 68 },
  ich: { auge: 1.68, fov: 70 },
  gespraech: { abstand: 1.20, fov: 48 },
  arbeit: { hoehe: 1.45, abstand: 0.65, fov: 55 },
  /** Kamera sitzt so weit rechts neben der Figur */
  schulter: 0.38,
  /** Hochformat: Figur bei diesem Anteil der Bildbreite */
  figurBei: 0.36,
  /** Zwei Finger / Mausrad: Schulterabstand */
  zoomMin: 1.3, zoomMax: 3.6,
  /** Neigung in Grad [unten, oben] */
  neigungSchulter: [-65, 55] as const,
  neigungIch: [-70, 70] as const,
  /** Start-Neigung der Schulteransicht (leicht nach unten) */
  neigungStart: -6,
  /** Wandprüfung: Kugelradius, Erholzeit nach dem Heranziehen */
  radius: 0.18, erholSek: 0.25,
  /** Punkt in der Brust, von dem aus die Wandprüfung startet (bei Augenhöhe 1,68) */
  brust: 1.40,
  /** darunter wird die Figur ausgeblendet; die zweite Zahl verhindert Flackern beim Wiedererscheinen */
  nah: 0.55, nahAus: 0.62,
  /** Dauern in Sekunden */
  wahlSek: 0.45, fokusSek: 0.5, zurueckSek: 0.35, schnittSek: 0.12,
  /** Nachführen beim Laufen ohne Blick-Eingabe */
  folgeNach: 1.2, folgeRampe: 0.8, folgeRate: 0.8,
  /** Querformat: waagrechtes Sichtfeld höchstens so groß (Grad) */
  querMaxH: 95,
} as const;

export function clamp(v: number, lo: number, hi: number): number { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }

/** Winkel auf (−π, π] bringen. */
export function wrapPi(a: number): number {
  a = (a + Math.PI) % (2 * Math.PI);
  if (a <= 0) a += 2 * Math.PI;
  return a - Math.PI;
}
/** Kürzester Weg von a nach b (Vorzeichen = Drehrichtung). */
export function winkelDiff(a: number, b: number): number { return wrapPi(b - a); }

/** Weiches Ein- und Ausklingen (0…1 → 0…1, Steigung 0 an beiden Enden). */
export function glatt(t: number): number { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }

/** Zustand einer gedämpften Größe (Wert + Geschwindigkeit). */
export interface Daempfer { x: number; v: number }

/**
 * Kritisch gedämpfte Feder: nähert st.x dem Ziel an, ohne überzuschwingen. zeit = ungefähre Nachlaufzeit in Sekunden.
 * Stabil bei jedem dt (auch bei Rucklern). Verändert st und liefert den neuen Wert.
 */
export function daempfe(st: Daempfer, ziel: number, zeit: number, dt: number): number {
  if (zeit <= 1e-4 || dt <= 0) { if (zeit <= 1e-4) { st.x = ziel; st.v = 0; } return st.x; }
  const om = 2 / zeit, x = om * dt;
  const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const d = st.x - ziel;
  const tmp = (st.v + om * d) * dt;
  st.v = (st.v - om * tmp) * e;
  let out = ziel + (d + tmp) * e;
  // nie über das Ziel hinaus
  if ((ziel - st.x > 0) === (out > ziel)) { out = ziel; st.v = 0; }
  st.x = out;
  return out;
}

/** Neigungsgrenzen (Bogenmaß) je Ansicht; mix 0 = Schulter, 1 = Ich. */
export function neigungMin(mix: number): number { return lerp(KAM.neigungSchulter[0], KAM.neigungIch[0], clamp(mix, 0, 1)) * RAD; }
export function neigungMax(mix: number): number { return lerp(KAM.neigungSchulter[1], KAM.neigungIch[1], clamp(mix, 0, 1)) * RAD; }
export function begrenzeNeigung(pitch: number, mix: number): number { return clamp(pitch, neigungMin(mix), neigungMax(mix)); }
export function begrenzeZoom(d: number): number { return clamp(d, KAM.zoomMin, KAM.zoomMax); }
export function mixVon(c: CameraChoice): number { return c === 'ich' ? 1 : 0; }

/** Waagrechtes Sichtfeld (Bogenmaß) aus senkrechtem Sichtfeld (Grad) und Seitenverhältnis Breite/Höhe. */
export function hFov(fovGrad: number, aspect: number): number { return 2 * Math.atan(Math.tan(fovGrad * RAD / 2) * aspect); }

/**
 * Sichtfeld für das aktuelle Bildformat. Die Baubuch-Werte gelten senkrecht im Hochformat.
 * Im Querformat würde das Bild sonst extrem weit: dort wird das waagrechte Sichtfeld auf KAM.querMaxH begrenzt.
 */
export function sichtfeld(fovGrad: number, aspect: number): number {
  if (aspect <= 1) return fovGrad;
  const grenze = 2 * Math.atan(Math.tan(KAM.querMaxH * RAD / 2) / aspect) / RAD;
  return Math.min(fovGrad, grenze);
}

/**
 * Winkel, um den die Kamera zur Figur hin eindreht, damit die Figur im Hochformat bei 36 % der Bildbreite steht,
 * obwohl die Kamera 0,38 m neben ihr sitzt. Im Querformat steht die Figur ohnehin weiter innen → 0.
 */
export function eindrehen(fovGrad: number, aspect: number, seite: number, abstand: number): number {
  if (abstand <= 1e-3 || seite <= 0) return 0;
  const ist = Math.atan(seite / abstand);
  const soll = Math.atan((1 - 2 * KAM.figurBei) * Math.tan(hFov(fovGrad, aspect) / 2));
  return Math.max(0, ist - soll);
}

/** Anteil der Bildbreite (0 = links, 1 = rechts), an dem ein Punkt steht, der links um `winkel` neben der Blickachse liegt. */
export function bildAnteil(winkelLinks: number, fovGrad: number, aspect: number): number {
  return 0.5 - Math.tan(winkelLinks) / (2 * Math.tan(hFov(fovGrad, aspect) / 2));
}

/** Blickrichtung als Einheitsvektor. */
export function richtung(yaw: number, pitch: number, out: V3): V3 {
  const c = Math.cos(pitch);
  out.x = Math.sin(yaw) * c; out.y = Math.sin(pitch); out.z = -Math.cos(yaw) * c;
  return out;
}
/** yaw aus einer waagrechten Richtung. */
export function yawVon(dx: number, dz: number): number { return Math.atan2(dx, -dz); }
/** pitch aus einer Richtung. */
export function pitchVon(dx: number, dy: number, dz: number): number { return Math.atan2(dy, Math.hypot(dx, dz)); }

/** Maße der Schulteransicht für den aktuellen Zustand. */
export interface Profil { hoehe: number; abstand: number; fov: number }

/**
 * Mischt Gehen, Sprint und Innenraum. zoom = vom Nutzer gewählter Abstand (1,3…3,6; Grundwert 2,60),
 * sprint/innen = weiche Anteile 0…1, auge = Augenhöhe der Figur (größere Figuren → höhere Kamera).
 */
export function profil(zoom: number, sprint: number, innen: number, auge: number, out: Profil): Profil {
  const z = begrenzeZoom(zoom), sp = clamp(sprint, 0, 1) * (1 - clamp(innen, 0, 1)), inn = clamp(innen, 0, 1);
  const dh = auge - KAM.ich.auge;
  const dAussen = z + (KAM.sprint.abstand - KAM.gehen.abstand) * sp;
  const dInnen = clamp(KAM.innen.abstand * z / KAM.gehen.abstand, KAM.zoomMin, 2.3);
  out.abstand = lerp(dAussen, dInnen, inn);
  out.hoehe = lerp(lerp(KAM.gehen.hoehe, KAM.sprint.hoehe, sp), KAM.innen.hoehe, inn) + dh;
  out.fov = lerp(lerp(KAM.gehen.fov, KAM.sprint.fov, sp), KAM.innen.fov, inn);
  return out;
}

/**
 * Wandabstand: `frei` ist der gemessene freie Anteil (0…1). Hinein sofort, hinaus in KAM.erholSek.
 * Liefert den neuen Anteil.
 */
export function wandAnteil(alt: number, frei: number, dt: number): number {
  if (frei <= alt) return frei;
  return Math.min(frei, alt + dt / KAM.erholSek);
}

/** Soll die Figur ausgeblendet sein? Mit Abstand zwischen Ein- und Ausblenden (kein Flackern). */
export function zuNah(abstand: number, warAus: boolean): boolean { return abstand < (warAus ? KAM.nahAus : KAM.nah); }

/**
 * Sanftes Nachführen hinter die Figur: Drehrate (rad/s). 0, solange der Nutzer vor weniger als 1,2 s geschaut hat,
 * die Figur steht oder genau auf die Kamera zuläuft (sin = 0 bei 0° und 180° → kein Kreisel).
 */
export function folgeRate(yawKamera: number, yawFigur: number, tempo: number, seitBlick: number): number {
  if (tempo < 0.4 || seitBlick < KAM.folgeNach) return 0;
  const rampe = clamp((seitBlick - KAM.folgeNach) / KAM.folgeRampe, 0, 1);
  return Math.sin(winkelDiff(yawKamera, yawFigur)) * KAM.folgeRate * rampe;
}

/** Kopfnicken in der Ich-Ansicht: senkrechter Versatz (m) aus Schrittphase und Tempo. */
export function nicken(phase: number, tempo: number): number {
  const a = clamp(tempo / 1.6, 0, 1) * 0.022 + clamp((tempo - 1.6) / 2.6, 0, 1) * 0.014;
  return Math.sin(phase) * a;
}

/** Verlauf eines Übergangs: Gewicht des Ziels (0…1) und Blende (0…1 dunkel). */
export interface Verlauf { w: number; blende: number }

/**
 * Normale Fahrt: weich von 0 nach 1, keine Blende.
 * Weniger Bewegung: harter Schnitt in der Mitte eines kurzen Fensters, dazu eine kurze Blende (Dreieck 0 → 1 → 0).
 */
export function verlauf(t: number, dauer: number, hart: boolean, out: Verlauf): Verlauf {
  const k = dauer <= 1e-5 ? 1 : clamp(t / dauer, 0, 1);
  if (hart) { out.w = k < 0.5 ? 0 : 1; out.blende = k >= 1 ? 0 : 1 - Math.abs(2 * k - 1); }
  else { out.w = glatt(k); out.blende = 0; }
  return out;
}
/** Dauer eines Übergangs; bei „Weniger Bewegung“ höchstens 120 ms. */
export function dauerFuer(sek: number, hart: boolean): number { return hart ? Math.min(Math.max(sek, 0), KAM.schnittSek) : Math.max(sek, 0); }

/** Feste Kameralage: Standort, Blickpunkt, Sichtfeld (Grad, senkrecht im Hochformat). */
export interface Lage { pos: V3; look: V3; fov: number }

/**
 * Maße der Gesprächs-Einstellung über die Schulter. kopfRadius = angenommene halbe Kopfbreite;
 * kopfBis = der eigene Kopf reicht höchstens bis zu diesem Anteil der Bildbreite (Vordergrund am linken Rand),
 * gesichtBis = das Gesicht des Gegenübers steht zwischen Bildmitte und diesem Anteil.
 */
export const GESPRAECH = { hinten: 0.85, seite: 0.40, kopfRadius: 0.13, kopfBis: 0.25, gesichtBis: 0.72 } as const;

/**
 * Gesprächs-Kamera. gesicht = Augen des Gegenübers, kopf = eigene Augen.
 * Wahl „ich“: aus den eigenen Augen auf das Gesicht.
 * Wahl „schulter“: auf Augenhöhe des Gegenübers hinter der eigenen rechten Schulter, nie näher als 1,20 m am Gesicht;
 * der Blick liegt zwischen eigenem Kopf und Gesicht, damit beide im Bild sind (aspect = Breite/Höhe des Bildes).
 */
export function gespraechLage(gesicht: V3, kopf: V3, wahl: CameraChoice, out: Lage, aspect: number = 390 / 844): Lage {
  out.fov = KAM.gespraech.fov;
  if (wahl === 'ich') {
    out.pos.x = kopf.x; out.pos.y = kopf.y; out.pos.z = kopf.z;
    out.look.x = gesicht.x; out.look.y = gesicht.y; out.look.z = gesicht.z;
    return out;
  }
  let ux = kopf.x - gesicht.x, uz = kopf.z - gesicht.z;
  const d = Math.hypot(ux, uz);
  if (d < 1e-4) { ux = 0; uz = 1; } else { ux /= d; uz /= d; }
  // Blick läuft von der Kamera zum Gegenüber: vorwärts = −u, rechts davon = (uz, −ux)
  const rx = uz, rz = -ux;
  const hinten = Math.max(GESPRAECH.hinten, KAM.gespraech.abstand - d);
  const px = kopf.x + ux * hinten + rx * GESPRAECH.seite, pz = kopf.z + uz * hinten + rz * GESPRAECH.seite;
  out.pos.x = px; out.pos.y = gesicht.y; out.pos.z = pz;
  // Blick: der eigene Kopf bleibt als Vordergrund im linken Bildviertel, das Gesicht steht zwischen Mitte und 72 %.
  // Im schmalen Hochformat (waagrecht nur rund 23°) wäre der eigene Kopf mit der Winkelhalbierenden bildfüllend.
  const ax = gesicht.x - px, az = gesicht.z - pz, al = Math.hypot(ax, az) || 1;
  const bx = kopf.x - px, bz = kopf.z - pz, bl = Math.hypot(bx, bz) || 1;
  const yawG = yawVon(ax, az), yawK = yawVon(bx, bz);
  const zwischen = winkelDiff(yawK, yawG);                     // Gesicht liegt rechts vom eigenen Kopf → positiv
  const tanH = Math.tan(hFov(sichtfeld(KAM.gespraech.fov, aspect), aspect) / 2);
  const rK = Math.asin(Math.min(0.9, GESPRAECH.kopfRadius / bl));
  let th: number;
  if (zwischen <= 1e-4) th = zwischen / 2;
  else th = clamp(Math.atan((1 - 2 * GESPRAECH.kopfBis) * tanH) + rK, Math.max(0, zwischen - Math.atan((2 * GESPRAECH.gesichtBis - 1) * tanH)), zwischen);
  const yawL = yawK + th;
  out.look.x = px + Math.sin(yawL) * al; out.look.y = gesicht.y; out.look.z = pz - Math.cos(yawL) * al;
  return out;
}

/**
 * Arbeits-Kamera ohne feste Lage: 1,45 m über dem Boden, 0,65 m vor dem Gegenstand auf der Seite der Figur.
 */
export function arbeitLage(objekt: V3, fuss: V3, out: Lage): Lage {
  let ux = fuss.x - objekt.x, uz = fuss.z - objekt.z;
  const d = Math.hypot(ux, uz);
  if (d < 1e-4) { ux = 0; uz = 1; } else { ux /= d; uz /= d; }
  out.pos.x = objekt.x + ux * KAM.arbeit.abstand; out.pos.z = objekt.z + uz * KAM.arbeit.abstand;
  out.pos.y = fuss.y + KAM.arbeit.hoehe;
  out.look.x = objekt.x; out.look.y = objekt.y; out.look.z = objekt.z;
  out.fov = KAM.arbeit.fov;
  return out;
}

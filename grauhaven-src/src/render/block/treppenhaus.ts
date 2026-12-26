/**
 * Block innen · Treppenhaus über alle Etagen, exakt nach STAIR und den Flächen f:flur*, f:galerie*, f:lauf1_*, f:podest*, f:lauf2_*.
 * Je Geschoss: Flur im Süden, Lauf 1 an der Ostwand nach Norden hoch, Zwischenpodest im Norden, Lauf 2 in der Mitte nach
 * Süden hoch, Galerie im Westen. Sichtbare Stufen liegen über den Rampen der Kollision (9 Steigungen je Lauf).
 * Der Raum westlich des Podests (X < 9,4, Z < −5,8) ist ein geschlossener Schacht, unter Lauf 2 im Erdgeschoss ein Verschlag.
 */
import * as THREE from 'three';
import { bake } from '../kit';
import { B, DOORS, FLOOR_H, POINTS, STAIR, T } from '../../world/layout';
import {
  art, bild, ebene, flaeche, geoStab, mDielenLaden, Menge, mLeucht, mMessing, mPal, mPutz, mSchach, mTag, prisma, q, tint, wand, zarge,
  NAMEN_ZEILE, WUV_DIELEN_LADEN, WUV_PUTZ, WUV_SCHACH, type Farbe,
} from './innen-material';

const I = T / 2;
const X0 = B.treppe.x0 + I, X1 = B.treppe.x1 - I, ZN = B.treppe.z0 + I, ZS = B.treppe.z1 - I;
const G = STAIR.geschosse, STEIG = 9, HUB = FLOOR_H / 2;
/** Oberkante der Decke im obersten Geschoss */
export const TREPPE_DECKE = G * FLOOR_H + 2.9;
const PLATTE = 0.18;
/** Fensterbrüstungen zur Straße (wie an der Fassade, Achse X 10,5) */
const FENSTER_Y = [3.95, 6.85, 9.95], FENSTER_X = 10.5;

export function buildTreppenhaus(): THREE.Group {
  const g = new THREE.Group();
  const P = art.M(mPutz(), WUV_PUTZ), D = art.M(mDielenLaden(), WUV_DIELEN_LADEN), S = art.M(mSchach(), WUV_SCHACH), M = art.M(mMessing());
  const staebe = new Menge(geoStab(), mPal());
  const ht = DOORS.find(d => d.id === 'tuer:haus')!, dt = DOORS.find(d => d.id === 'tuer:dach')!;
  const ha = ht.pos.x - ht.width / 2, hb = ht.pos.x + ht.width / 2, da = dt.pos.z - dt.width / 2, db = dt.pos.z + dt.width / 2;
  const { l1x0, l1x1, l2x0, l2x1, laufZ0, laufZ1, flurZ0, podestX0, galerieX1, galerieZ0 } = STAIR;
  const SX = podestX0;                       // Schachtwand zwischen Galerie-Nische und Podest
  const sw0 = SX - 0.04, sw1 = SX + 0.04;

  /* ---------------- Wände und Decke ---------------- */
  wand(g, P, 'x', ZS, -1, X0, X1, 0, TREPPE_DECKE, [{ a0: ha, a1: hb, y0: 0, y1: 2.6 }], I);
  wand(g, P, 'z', X1, -1, ZN, ZS, 0, TREPPE_DECKE, [], I);
  wand(g, P, 'x', ZN, 1, sw0, X1, 0, TREPPE_DECKE, [], I);
  wand(g, P, 'z', X0, 1, galerieZ0, ZS, 0, TREPPE_DECKE, [{ a0: da, a1: db, y0: dt.pos.y, y1: dt.pos.y + dt.height }], I);
  wand(g, P, 'x', galerieZ0, 1, X0, sw0, 0, TREPPE_DECKE, [], 0.1);
  wand(g, P, 'z', sw1, 1, ZN, laufZ0, 0, TREPPE_DECKE, [], 0.08);
  ebene(g, P, X0, X1, ZN, ZS, TREPPE_DECKE, false);

  /* ---------------- Ölsockel (grün, 1,2 hoch) mit Trennleiste ---------------- */
  const sockX = (z: number, s: 1 | -1, a0: number, a1: number, y: number) => { q(g, 'oel', a0, a1, y, y + 1.2, z, z + s * 0.012); q(g, 'leiste', a0, a1, y + 1.2, y + 1.24, z, z + s * 0.022); };
  const sockZ = (x: number, s: 1 | -1, a0: number, a1: number, y: number) => { q(g, 'oel', x, x + s * 0.012, y, y + 1.2, a0, a1); q(g, 'leiste', x, x + s * 0.022, y + 1.2, y + 1.24, a0, a1); };
  for (let e = 0; e <= G; e++) {
    const y = e * FLOOR_H;
    if (e === 0) { sockX(ZS, -1, X0, ha - 0.1, y); sockX(ZS, -1, hb + 0.1, X1, y); } else sockX(ZS, -1, X0, X1, y);
    if (e === G) { sockZ(X0, 1, galerieZ0, da - 0.09, y); sockZ(X0, 1, db + 0.09, ZS, y); } else sockZ(X0, 1, galerieZ0, ZS, y);
    sockX(galerieZ0, 1, X0, sw0, y); sockZ(sw0, -1, galerieZ0, laufZ0, y); sockZ(X1, -1, flurZ0, ZS, y);
    if (e === G) break;
    const yp = y + HUB;
    sockX(ZN, 1, sw1, X1, yp); sockZ(X1, -1, ZN, laufZ0, yp); sockZ(sw1, 1, ZN, laufZ0, yp);
    // schräg entlang Lauf 1 an der Ostwand
    prisma(g, 'oel', [[laufZ1, y], [laufZ0, yp], [laufZ0, yp + 1.2], [laufZ1, y + 1.2]], X1 - 0.012, X1);
    prisma(g, 'leiste', [[laufZ1, y + 1.2], [laufZ0, yp + 1.2], [laufZ0, yp + 1.24], [laufZ1, y + 1.24]], X1 - 0.022, X1);
  }

  /* ---------------- Böden, Platten, Podeste ---------------- */
  ebene(g, S, X0, X1, flurZ0, ZS, 0.004); ebene(g, S, X0, galerieX1, galerieZ0, flurZ0, 0.004);
  q(g, 'blech', ha, hb, 0, 0.012, ZS, B.treppe.z1 + 0.14);
  q(g, 'matte', 9.5, 10.5, 0.004, 0.016, -1.05, -0.4);
  for (let e = 1; e <= G; e++) {
    const y = e * FLOOR_H;
    q(g, P, X0, X1, y - PLATTE, y - 0.004, flurZ0, ZS); ebene(g, D, X0, X1, flurZ0, ZS, y);
    q(g, P, X0, galerieX1, y - PLATTE, y - 0.004, galerieZ0, flurZ0); ebene(g, D, X0, galerieX1, galerieZ0, flurZ0, y);
    q(g, 'handlauf', galerieX1, galerieX1 + 0.012, y - PLATTE, y + 0.002, laufZ0, flurZ0);   // Stirnbrett der Galerie
  }
  for (let e = 0; e < G; e++) {
    const y = e * FLOOR_H + HUB;
    q(g, P, sw1, X1, y - PLATTE, y - 0.004, ZN, laufZ0); ebene(g, D, sw1, X1, ZN, laufZ0, y);
  }

  /* ---------------- Läufe: Stufen, Laufplatte, Wangen, Handläufe, Stäbe ---------------- */
  const steig = HUB / STEIG, tritt = (laufZ1 - laufZ0) / (STEIG - 1);
  /** zu = Z der untersten Stufenkante, dir = Laufrichtung (−1 nach Norden, +1 nach Süden) */
  const lauf = (xa: number, xb: number, zu: number, dir: 1 | -1, yu: number) => {
    const zo = zu + dir * (laufZ1 - laufZ0);
    for (let i = 0; i < STEIG - 1; i++) {
      const a = zu + dir * i * tritt, b = a + dir * tritt, yo = yu + (i + 1) * steig;
      q(g, 'diele', xa, xb, yo - steig, yo, a, b);
      q(g, 'dieleDunkel', xa, xb, yo - steig, yo - 0.035, a, a - dir * 0.008);
      q(g, 'dieleHell', xa, xb, yo - 0.035, yo + 0.004, a - dir * 0.028, a + dir * 0.03);
    }
    // letzte Steigung = Kante von Podest bzw. Flur
    q(g, 'dieleDunkel', xa, xb, yu + HUB - steig, yu + HUB - 0.035, zo, zo - dir * 0.008);
    q(g, 'dieleHell', xa, xb, yu + HUB - 0.035, yu + HUB + 0.004, zo - dir * 0.028, zo + dir * 0.03);
    prisma(g, 'cremeDunkel', [[zu, yu], [zo, yu + HUB - steig], [zo, yu + HUB - steig - 0.2], [zu, yu - 0.2]], xa, xb);
  };
  const wange = (xa: number, xb: number, zu: number, dir: 1 | -1, yu: number) => {
    const zo = zu + dir * (laufZ1 - laufZ0);
    prisma(g, 'handlauf', [[zu, yu - 0.22], [zo, yu + HUB - 0.22], [zo, yu + HUB + 0.08], [zu, yu + 0.08]], xa, xb);
  };
  /** Handlauf (0,95 über der Stufenkante) mit Stäben; deckel = Höhe, über die kein Stab hinausragt */
  const gelaender = (xm: number, zu: number, dir: 1 | -1, yu: number, handlauf: boolean, deckel = Infinity) => {
    const zo = zu + dir * (laufZ1 - laufZ0);
    if (handlauf) prisma(g, 'handlauf', [[zu, yu + 0.92], [zo, yu + HUB + 0.92], [zo, yu + HUB + 0.975], [zu, yu + 0.975]], xm - 0.025, xm + 0.025);
    for (let k = 0; k < 16; k++) {
      const s = 0.075 + k * 0.15; const yb = yu + s / (laufZ1 - laufZ0) * HUB + 0.08; const h = Math.min(yb + 0.85, deckel) - yb;
      if (h > 0.06) staebe.add(xm, yb, zu + dir * s, 1, h, 1);
    }
  };
  const xMitte = (l2x1 + l1x0) / 2;      // 10,625: Fuge zwischen den Läufen
  for (let e = 0; e < G; e++) {
    const y = e * FLOOR_H;
    lauf(l1x0, l1x1, laufZ1, -1, y); lauf(l2x0, l2x1, laufZ0, 1, y + HUB);
    wange(xMitte + 0.001, l1x0, laufZ1, -1, y); gelaender(xMitte + 0.024, laufZ1, -1, y, true);
    wange(l2x1, xMitte - 0.001, laufZ0, 1, y + HUB); gelaender(xMitte - 0.024, laufZ0, 1, y + HUB, true);
    wange(podestX0, l2x0, laufZ0, 1, y + HUB); gelaender(podestX0 + 0.025, laufZ0, 1, y + HUB, false, y + FLOOR_H - PLATTE);
    // Antrittspfosten am Podest
    q(g, 'handlauf', xMitte - 0.045, xMitte + 0.045, y + HUB, y + HUB + 1.08, laufZ0 - 0.07, laufZ0 + 0.02);
  }
  for (let e = 0; e <= G; e++) {
    const y = e * FLOOR_H;
    q(g, 'handlauf', xMitte - 0.045, xMitte + 0.045, y, y + 1.08, flurZ0 - 0.02, flurZ0 + 0.07);
    if (e === 0) continue;
    // Galerie-Geländer über Lauf 2 des Geschosses darunter
    const xg = podestX0 + 0.025;
    q(g, 'handlauf', xg - 0.025, xg + 0.025, y + 0.92, y + 0.975, laufZ0, flurZ0); q(g, 'eisen', xg - 0.012, xg + 0.012, y + 0.05, y + 0.08, laufZ0, flurZ0);
    q(g, 'handlauf', xg - 0.045, xg + 0.045, y, y + 1.08, flurZ0 - 0.02, flurZ0 + 0.07);
    for (let k = 0; k < 15; k++) staebe.add(xg, y + 0.08, laufZ0 + 0.15 + k * 0.15, 1, 0.84, 1);
  }
  // Oberstes Geschoss: Brüstung über dem Luftraum von Lauf 1
  { const y = G * FLOOR_H;
    q(g, 'handlauf', xMitte, X1, y + 0.92, y + 0.975, flurZ0 - 0.025, flurZ0 + 0.025); q(g, 'eisen', xMitte, X1, y + 0.05, y + 0.08, flurZ0 - 0.012, flurZ0 + 0.012);
    q(g, 'handlauf', xMitte, X1, y - PLATTE, y + 0.002, flurZ0 - 0.012, flurZ0);
    for (let k = 0; k < 7; k++) staebe.add(xMitte + 0.16 + k * 0.155, y + 0.08, flurZ0, 1, 0.84, 1);
  }

  /* ---------------- Erdgeschoss: Verschlag unter Lauf 2 ---------------- */
  { const zu = flurZ0, yo = FLOOR_H - 0.2;
    wand(g, 'oel', 'x', zu + 0.006, 1, podestX0 + 0.005, xMitte, 0, yo + 0.02, [], 0.06);
    prisma(g, 'oel', [[laufZ0, 0], [laufZ1, 0], [laufZ1, yo], [laufZ0, HUB - 0.2]], podestX0 + 0.005, podestX0 + 0.045);
    prisma(g, 'oel', [[laufZ1, 0], [laufZ1, yo], [laufZ0 + 0.16, HUB - 0.1]], xMitte - 0.02, xMitte - 0.002);
    // Kellertür (nur Bild)
    q(g, 'oelHell', 9.6, 10.4, 0, 1.95, zu, zu + 0.018); zarge(g, 'gruenTief', 'x', zu, 1, 9.6, 10.4, 0, 1.95, 0.07, 0.034);
    for (const [a, b] of [[0.2, 0.9], [1.0, 1.8]]) { q(g, 'oel', 9.7, 10.3, a, b, zu + 0.018, zu + 0.025); }
    q(g, 'messingAlt', 10.28, 10.33, 0.98, 1.08, zu + 0.015, zu + 0.05);
  }

  /* ---------------- Haustür innen: Rahmen, Kämpfer, Oberlicht ---------------- */
  zarge(g, 'regalDunkel', 'x', ZS, -1, ha, hb, 0, 2.6, 0.1, 0.03);
  q(g, 'regalDunkel', ha, hb, ht.height, ht.height + 0.07, ZS, B.treppe.z1);
  flaeche(g, art.M(mTag()), [[ha, ht.height + 0.07, ZS + 0.1], [hb, ht.height + 0.07, ZS + 0.1], [hb, 2.6, ZS + 0.1], [ha, 2.6, ZS + 0.1]], [0, 0, -1]);
  q(g, 'regalDunkel', ht.pos.x - 0.015, ht.pos.x + 0.015, ht.height + 0.07, 2.6, ZS + 0.06, ZS + 0.1);

  /* ---------------- Fenster zur Straße: leuchtendes Milchglas je Etage ---------------- */
  FENSTER_Y.forEach((v, i) => {
    const h = i === 2 ? 1.05 : 1.75, a = FENSTER_X - 0.55, b = FENSTER_X + 0.55, z = ZS - 0.02;
    flaeche(g, art.M(mTag()), [[a, v, z], [b, v, z], [b, v + h, z], [a, v + h, z]], [0, 0, -1]);
    zarge(g, 'rahmenWeiss', 'x', ZS, -1, a, b, v, v + h, 0.07, 0.035);
    q(g, 'rahmenWeiss', a - 0.1, b + 0.1, v - 0.05, v, ZS - 0.09, ZS);
    q(g, 'rahmenWeiss', FENSTER_X - 0.022, FENSTER_X + 0.022, v, v + h, ZS - 0.032, ZS - 0.02);
    q(g, 'rahmenWeiss', a, b, v + h * 0.64, v + h * 0.64 + 0.04, ZS - 0.032, ZS - 0.02);
  });

  /* ---------------- Briefkästen (Ostwand, Erdgeschoss) ---------------- */
  { const p = POINTS['p:briefkasten']; const b = 0.3, h = 0.35, t = 0.1;
    q(g, 'gruenTief', X1 - 0.02, X1, p.y - 1.05, p.y + 0.27, p.z - 0.21, p.z + 0.21);
    for (let i = 0; i < 3; i++) {
      const yc = p.y - i * (h + 0.04);
      q(g, M, X1 - t, X1 - 0.02, yc - h / 2, yc + h / 2, p.z - b / 2, p.z + b / 2);
      q(g, M, X1 - t - 0.012, X1 - t, yc + 0.075, yc + 0.115, p.z - b / 2 + 0.03, p.z + b / 2 - 0.03);     // Klappe
      q(g, 'schwarz', X1 - t - 0.004, X1 - t, yc + 0.062, yc + 0.074, p.z - b / 2 + 0.04, p.z + b / 2 - 0.04);
      bild(g, { feld: 'namen', teil: NAMEN_ZEILE(i) }, X1 - t - 0.003, yc - 0.075, p.z, 0.22, 0.073, -1, 0);
      q(g, 'schwarz', X1 - t - 0.006, X1 - t, yc - 0.135, yc - 0.115, p.z + 0.085, p.z + 0.105);
    }
  }

  /* ---------------- Wohnungstüren auf den Galerien (Etage 1 und 2: zu, nur Bild) und Fußmatten ---------------- */
  for (let e = 1; e <= G; e++) {
    const y = e * FLOOR_H;
    q(g, 'matte', X0 + 0.12, X0 + 0.62, y + 0.002, y + 0.014, dt.pos.z - 0.36, dt.pos.z + 0.36);
    if (e === G) { zarge(g, 'tuerGruen', 'z', X0, 1, da, db, y, y + dt.height, 0.09, 0.03); continue; }
    const f: Farbe = e === 1 ? 'gruen' : 'regalDunkel', fr: Farbe = e === 1 ? 'gruenHell' : 'regal', ff: Farbe = e === 1 ? 'gruenTief' : 'handlauf';
    q(g, f, X0, X0 + 0.02, y, y + 2.05, da, db); zarge(g, e === 1 ? 'gruenTief' : 'handlauf', 'z', X0, 1, da, db, y, y + 2.05, 0.09, 0.035);
    for (const [a, b] of [[0.18, 0.95], [1.05, 1.9]]) for (const [c, d] of [[da + 0.08, dt.pos.z - 0.04], [dt.pos.z + 0.04, db - 0.08]]) {
      q(g, fr, X0 + 0.02, X0 + 0.032, y + a, y + b, c, d); q(g, ff, X0 + 0.032, X0 + 0.036, y + a + 0.04, y + b - 0.04, c + 0.04, d - 0.04);
    }
    q(g, 'messing', X0 + 0.02, X0 + 0.07, y + 1.02, y + 1.06, da + 0.07, da + 0.18);
    bild(g, { feld: 'namen', teil: NAMEN_ZEILE(e) }, X0 + 0.038, y + 1.46, dt.pos.z, 0.2, 0.066, 1, 0);
    q(g, 'messingAlt', X0 + 0.02, X0 + 0.036, y + 1.45, y + 1.536, dt.pos.z - 0.11, dt.pos.z + 0.11);
  }

  /* ---------------- Deckenlampen (Kugel, leuchtet immer) ---------------- */
  const kugel = (x: number, yDecke: number, z: number) => {
    const k = new THREE.Mesh(tint(new THREE.SphereGeometry(0.1, 10, 7), 'lichtKugel'), mLeucht()); k.position.set(x, yDecke - 0.2, z); k.userData.cast = false; g.add(k);
    q(g, 'messingAlt', x - 0.012, x + 0.012, yDecke - 0.11, yDecke, z - 0.012, z + 0.012); q(g, 'messingAlt', x - 0.05, x + 0.05, yDecke - 0.02, yDecke, z - 0.05, z + 0.05);
  };
  for (let e = 0; e <= G; e++) kugel(10, e === G ? TREPPE_DECKE : (e + 1) * FLOOR_H - PLATTE, -1.4);
  for (let e = 0; e < G; e++) kugel(10.6, e === G - 1 ? TREPPE_DECKE : (e + 1) * FLOOR_H + HUB - PLATTE, -6.4);

  const out = bake(g, 'treppenhaus'); out.add(staebe.mesh('treppe.staebe'));
  return out;
}

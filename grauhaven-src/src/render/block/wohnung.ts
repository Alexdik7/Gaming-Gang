/**
 * Block innen · Dachwohnung „vorher“ (Boden Y = 9): eigene Innenhülle mit Kniestock, Dachschrägen und sichtbaren Sparren,
 * fleckiger Putz, Dielen, Westfenster mit zwei Flügeln, Fensterbank mit Heizkörper, Bett, Nachttisch, Küchenzeile,
 * Arbeitstisch, Spiegel, Pendelleuchte, Umzugskartons, Hafenbilder, loses Dielenbrett.
 * Kopfhöhe: Die Schrägen beginnen erst 2,0 m (Süd) bzw. 2,3 m (Nord) über dem Boden; First 3,2 m.
 * Keine Töpfe, kein Koffer, kein Brötchen – das sind Requisiten.
 */
import * as THREE from 'three';
import { bake } from '../kit';
import { B, DOORS, FURNITURE, POINTS, T } from '../../world/layout';
import {
  art, bild, ebene, flaeche, mDielenDach, mGlas, mPutzAlt, mSpiegel, pendel, prisma, q, wand, zarge, zyl,
  WUV_DIELEN_DACH, WUV_PUTZ_ALT, type Farbe,
} from './innen-material';

const I = T / 2;
const W = B.wohnung, F = B.fenster, Y = W.y;
const XA = W.x0 + I, XB = W.x1 - I, ZN = W.z0 + I, ZS = W.z1 - I;
/** Kniestock Süd/Nord, First, waagerechte Tiefe der Schrägen (45°) */
export const DACH = { knieS: 2.0, knieN: 2.3, first: 3.2 } as const;
const RS = DACH.first - DACH.knieS, RN = DACH.first - DACH.knieN;
const moebel = (id: string) => FURNITURE.find(m => m.id === id)!;

export interface WohnungTeile {
  /** starre Hülle und Möbel */
  readonly root: THREE.Group;
  /** die beiden Fensterflügel (auch von draußen sichtbar) */
  readonly fenster: THREE.Group;
  /** Öffnung 0 (zu) … 1 (ganz offen, nach innen) */
  setFenster(k: number): void;
  /** Verkleidung an der Nordwand: lose Latte ab, Fach offen, Foto noch drin */
  readonly fach: THREE.Group;
  setFach(offen: boolean, foto: boolean): void;
  /** Wandfarbe ('' = alter Putz) */
  setWand(hex: string): void;
}

/** Ein Fensterflügel mit 2×3 Scheiben. Angel bei Z = 0, Breite b entlang dir·Z, Unterkante Y = 0. */
function fluegel(b: number, h: number, dir: 1 | -1): THREE.Group {
  const t = new THREE.Group(); const Z = (a: number) => dir * a; const r = 0.055, d = 0.02;
  q(t, 'tuerGruen', -d, d, 0, h, Z(0), Z(r)); q(t, 'tuerGruen', -d, d, 0, h, Z(b - r), Z(b));
  q(t, 'tuerGruen', -d, d, 0, r, Z(r), Z(b - r)); q(t, 'tuerGruen', -d, d, h - r, h, Z(r), Z(b - r));
  q(t, 'tuerGruen', -0.012, 0.012, r, h - r, Z(b / 2 - 0.012), Z(b / 2 + 0.012));
  for (const y of [h / 3, h * 2 / 3]) q(t, 'tuerGruen', -0.012, 0.012, y - 0.012, y + 0.012, Z(r), Z(b - r));
  // abgeblätterte Stellen: blankes Holz
  for (const [y0, y1, a0, a1] of [[0.0, 0.05, 0.2, 0.55], [0.3, 0.62, b - 0.05, b], [h - 0.05, h, 0.5, 0.7], [0.75, 0.95, 0, 0.05]]) q(t, 'tuerBlank', d, d + 0.002, y0, y1, Z(a0), Z(a1));
  q(t, art.M(mGlas()), -0.003, 0.003, r, h - r, Z(r), Z(b - r));
  q(t, 'messingAlt', d, d + 0.035, h / 2 - 0.02, h / 2 + 0.02, Z(b - 0.045), Z(b - 0.015)); q(t, 'messing', d + 0.035, d + 0.05, h / 2 - 0.02, h / 2 + 0.09, Z(b - 0.042), Z(b - 0.018));
  return bake(t, 'fluegel');
}

/** Umzugskarton mit Klebeband, leicht verdreht. */
function karton(p: THREE.Object3D, x: number, y: number, z: number, b: number, h: number, t: number, dreh: number, f: Farbe = 'karton'): void {
  const k = new THREE.Group(); k.position.set(x, y, z); k.rotation.y = dreh; p.add(k);
  q(k, f, -b / 2, b / 2, 0, h, -t / 2, t / 2);
  q(k, 'band', -b / 2 - 0.002, b / 2 + 0.002, h * 0.25, h + 0.002, -0.03, 0.03);
  q(k, 'kartonDunkel', -b / 2, b / 2, h, h + 0.002, -t / 2, -0.031); q(k, 'kartonDunkel', -b / 2 - 0.001, b / 2 + 0.001, h - 0.012, h - 0.006, -t / 2 - 0.001, t / 2 + 0.001);
}

export function buildWohnung(): WohnungTeile {
  const g = new THREE.Group();
  const PA = art.M(mPutzAlt(), WUV_PUTZ_ALT), DD = art.M(mDielenDach(), WUV_DIELEN_DACH);
  const dt = DOORS.find(d => d.id === 'tuer:dach')!; const da = dt.pos.z - dt.width / 2, db = dt.pos.z + dt.width / 2;
  const f0 = Y + F.bruestung, f1 = f0 + F.hoehe, yF = Y + DACH.first, yS = Y + DACH.knieS, yN = Y + DACH.knieN;

  /* ---------------- Hülle ---------------- */
  ebene(g, DD, XA, XB, ZN, ZS, Y);
  q(g, 'dieleDunkel', XB, W.x1 + I, Y - 0.01, Y + 0.012, da, db);
  wand(g, PA, 'z', XA, 1, ZN, ZS, Y, yF, [{ a0: F.z0, a1: F.z1, y0: f0, y1: f1 }], I);
  wand(g, PA, 'z', XB, -1, ZN, ZS, Y, yF, [{ a0: da, a1: db, y0: Y, y1: Y + dt.height }], I);
  wand(g, PA, 'x', ZN, 1, XA, XB, Y, yN, [], I); wand(g, PA, 'x', ZS, -1, XA, XB, Y, yS, [], I);
  flaeche(g, PA, [[XA, yS, ZS], [XB, yS, ZS], [XB, yF, ZS - RS], [XA, yF, ZS - RS]], [0, -1, -1]);
  flaeche(g, PA, [[XA, yN, ZN], [XB, yN, ZN], [XB, yF, ZN + RN], [XA, yF, ZN + RN]], [0, -1, 1]);
  ebene(g, PA, XA, XB, ZN + RN, ZS - RS, yF, false);
  // Sparren, Kehlbalken und Fußpfetten
  for (const x of [1.6, 4.4, 7.2]) {
    prisma(g, 'balken', [[ZS, yS], [ZS - RS, yF], [ZS - RS, yF - 0.27], [ZS, yS - 0.27]], x - 0.08, x + 0.08);
    prisma(g, 'balken', [[ZN, yN], [ZN + RN, yF], [ZN + RN, yF - 0.27], [ZN, yN - 0.27]], x - 0.08, x + 0.08);
    q(g, 'balken', x - 0.08, x + 0.08, yF - 0.2, yF, ZN + RN, ZS - RS);
  }
  q(g, 'balkenHell', XA, XB, yS - 0.02, yS + 0.1, ZS - 0.1, ZS); q(g, 'balkenHell', XA, XB, yN - 0.02, yN + 0.1, ZN, ZN + 0.1);
  // Fußleisten
  q(g, 'sockelAlt', XA, XB, Y, Y + 0.1, ZN, ZN + 0.018); q(g, 'sockelAlt', XA, XB, Y, Y + 0.1, ZS - 0.018, ZS);
  q(g, 'sockelAlt', XA, XA + 0.018, Y, Y + 0.1, ZN, ZS); q(g, 'sockelAlt', XB - 0.018, XB, Y, Y + 0.1, ZN, da - 0.09); q(g, 'sockelAlt', XB - 0.018, XB, Y, Y + 0.1, db + 0.09, ZS);
  // Tür: Futter innen, Lichtschalter, Hakenleiste
  zarge(g, 'tuerGruen', 'z', XB, -1, da, db, Y, Y + dt.height, 0.09, 0.03);
  q(g, 'cremeDunkel', XB - 0.015, XB, Y + 1.08, Y + 1.17, db + 0.16, db + 0.25); q(g, 'schwarz', XB - 0.022, XB - 0.015, Y + 1.11, Y + 1.14, db + 0.195, db + 0.215);
  q(g, 'bettHolz', XB - 0.02, XB, Y + 1.6, Y + 1.68, -4.25, -3.45); for (const z of [-4.1, -3.85, -3.6]) q(g, 'eisen', XB - 0.08, XB - 0.02, Y + 1.63, Y + 1.65, z - 0.01, z + 0.01);

  /* ---------------- Fenster: Blendrahmen, Sims ---------------- */
  { const r = 0.05, xa = 0.05, xb = 0.11;
    q(g, 'tuerGruen', xa, xb, f0, f0 + 0.04, F.z0, F.z1); q(g, 'tuerGruen', xa, xb, f1 - 0.04, f1, F.z0, F.z1);
    q(g, 'tuerGruen', xa, xb, f0, f1, F.z0, F.z0 + r); q(g, 'tuerGruen', xa, xb, f0, f1, F.z1 - r, F.z1);
    zarge(g, 'tuerGruen', 'z', XA, 1, F.z0, F.z1, f0, f1, 0.07, 0.02);
    q(g, 'tuerBlank', 0.0, XA + 0.05, f0 - 0.04, f0, F.z0 - 0.07, F.z1 + 0.07);
  }

  /* ---------------- Fensterbank und Heizkörper ---------------- */
  { const m = moebel('m:fensterbank');
    q(g, 'rohholzDunkel', m.x0, m.x1 + 0.02, m.y1 - 0.045, m.y1, m.z0, m.z1);
    for (const z of [m.z0 + 0.12, m.z1 - 0.12]) { q(g, 'eisen', m.x0, m.x1 - 0.03, m.y1 - 0.07, m.y1 - 0.045, z - 0.015, z + 0.015); q(g, 'eisen', m.x0, m.x0 + 0.025, m.y1 - 0.3, m.y1 - 0.045, z - 0.015, z + 0.015); }
    const zm = (m.z0 + m.z1) / 2, n = 12, teil = 1.3 / n, hx0 = m.x0 + 0.05, hx1 = m.x0 + 0.19;
    for (let i = 0; i < n; i++) { const z = zm - 0.65 + i * teil; q(g, 'heizung', hx0, hx1, Y + 0.12, Y + 0.72, z + 0.012, z + teil - 0.012); }
    q(g, 'heizung', hx0 + 0.04, hx1 - 0.04, Y + 0.17, Y + 0.22, zm - 0.65, zm + 0.65); q(g, 'heizung', hx0 + 0.04, hx1 - 0.04, Y + 0.62, Y + 0.67, zm - 0.65, zm + 0.65);
    q(g, 'kuecheAb', hx0 + 0.05, hx0 + 0.08, Y, Y + 0.2, zm + 0.65, zm + 0.68); q(g, 'kuecheAb', hx0 + 0.05, hx0 + 0.08, Y + 0.63, Y + 0.66, zm + 0.65, zm + 0.74);
    q(g, 'messingAlt', hx0 + 0.035, hx0 + 0.095, Y + 0.615, Y + 0.675, zm + 0.74, zm + 0.8);
  }

  /* ---------------- Bett und Nachttisch ---------------- */
  { const m = moebel('m:bett');
    for (const [x, z] of [[m.x0 + 0.04, m.z0 + 0.04], [m.x1 - 0.04, m.z0 + 0.04], [m.x0 + 0.04, m.z1 - 0.04], [m.x1 - 0.04, m.z1 - 0.04]]) q(g, 'bettHolz', x - 0.035, x + 0.035, Y, Y + 0.14, z - 0.035, z + 0.035);
    q(g, 'bettHolz', m.x0, m.x1, Y + 0.12, Y + 0.27, m.z0, m.z1); q(g, 'bettHolz', m.x0, m.x0 + 0.05, Y + 0.12, Y + 0.74, m.z0, m.z1);
    q(g, 'matratze', m.x0 + 0.05, m.x1 - 0.02, Y + 0.27, Y + 0.42, m.z0 + 0.02, m.z1 - 0.01);
    // Karodecke über zwei Dritteln, hängt zur Raumseite über
    const k0 = m.x0 + 0.72, k1 = m.x1 + 0.01;
    q(g, 'matratze', k0, k1, Y + 0.3, Y + 0.447, m.z0 - 0.008, m.z1 - 0.01);
    flaeche(g, { feld: 'karo' }, [[k0, Y + 0.449, m.z0 - 0.01], [k1, Y + 0.449, m.z0 - 0.01], [k1, Y + 0.449, m.z1 - 0.01], [k0, Y + 0.449, m.z1 - 0.01]], [0, 1, 0]);
    flaeche(g, { feld: 'karo', teil: [0, 0, 1, 0.3] }, [[k0, Y + 0.2, m.z0 - 0.012], [k1, Y + 0.2, m.z0 - 0.012], [k1, Y + 0.449, m.z0 - 0.012], [k0, Y + 0.449, m.z0 - 0.012]], [0, 0, -1]);
    flaeche(g, { feld: 'karo', teil: [0, 0, 0.5, 0.3] }, [[k1 + 0.002, Y + 0.2, m.z0 - 0.012], [k1 + 0.002, Y + 0.2, m.z1 - 0.01], [k1 + 0.002, Y + 0.449, m.z1 - 0.01], [k1 + 0.002, Y + 0.449, m.z0 - 0.012]], [1, 0, 0]);
    q(g, 'kissen', m.x0 + 0.1, m.x0 + 0.58, Y + 0.42, Y + 0.54, m.z0 + 0.14, m.z1 - 0.1).rotation.z = 0.08;
    // zerwühlte graue Wolldecke: flache Lage und drei Faltenwülste
    q(g, 'decke', m.x0 + 0.95, m.x0 + 1.72, Y + 0.449, Y + 0.468, m.z0 + 0.14, m.z1 - 0.2).rotation.y = 0.2;
    for (const [x, z, r, l, dreh, f] of [[1.28, 0.46, 0.05, 0.6, 0.45, 0], [1.56, 0.52, 0.042, 0.52, 0.12, 1], [1.12, 0.62, 0.036, 0.42, 0.75, 1], [1.74, 0.38, 0.03, 0.4, -0.2, 0]]) {
      const w = zyl(g, f ? 'blech' : 'decke', r, r, l, m.x0 + x, 0, m.z0 + z, 8); w.position.y = Y + 0.462 + r * 0.45;
      w.rotation.order = 'YXZ'; w.rotation.set(Math.PI / 2, dreh, 0); w.scale.set(1.9, 1, 0.6);
    }
  }
  { const m = moebel('m:nachttisch'); const xm = (m.x0 + m.x1) / 2, zm = (m.z0 + m.z1) / 2;
    q(g, 'rohholzDunkel', m.x0, m.x1, Y + 0.06, m.y1, m.z0, m.z1); q(g, 'bettHolz', m.x0 + 0.03, m.x1 - 0.03, Y, Y + 0.06, m.z0 + 0.03, m.z1 - 0.03);
    q(g, 'rohholz', m.x0 + 0.04, m.x1 - 0.04, Y + 0.27, Y + 0.41, m.z0 - 0.012, m.z0); q(g, 'messingAlt', xm - 0.02, xm + 0.02, Y + 0.33, Y + 0.35, m.z0 - 0.03, m.z0 - 0.012);
    q(g, 'rohholz', m.x0 + 0.04, m.x1 - 0.04, Y + 0.1, Y + 0.24, m.z0 - 0.012, m.z0);
    // Leselampe: Fuß, Arm, warmer Schirm (leuchtet immer)
    zyl(g, 'lampeDunkel', 0.06, 0.07, 0.018, xm + 0.06, m.y1, zm + 0.06, 12); q(g, 'lampeDunkel', xm + 0.052, xm + 0.068, m.y1, m.y1 + 0.27, zm + 0.052, zm + 0.068);
    zyl(g, 'messingAlt', 0.03, 0.03, 0.04, xm + 0.06, m.y1 + 0.26, zm + 0.06, 8);
    zyl(g, art.L('schirmWarm'), 0.055, 0.105, 0.13, xm + 0.06, m.y1 + 0.28, zm + 0.06, 14, true);
    zyl(g, art.L('lichtHell'), 0.03, 0.03, 0.05, xm + 0.06, m.y1 + 0.29, zm + 0.06, 8);
    q(g, 'gruenTief', m.x0 + 0.04, m.x0 + 0.2, m.y1, m.y1 + 0.03, m.z0 + 0.06, m.z0 + 0.28); q(g, 'ton', m.x0 + 0.05, m.x0 + 0.19, m.y1 + 0.03, m.y1 + 0.055, m.z0 + 0.07, m.z0 + 0.27);
  }

  /* ---------------- Küchenzeile mit Fliesenspiegel und Borden ---------------- */
  { const m = moebel('m:kueche'); const n = 5, bw = (m.x1 - m.x0) / n;
    q(g, 'kuecheAb', m.x0 + 0.02, m.x1 - 0.02, Y, Y + 0.1, m.z0, m.z1 - 0.05);
    q(g, 'kueche', m.x0, m.x1, Y + 0.1, m.y1 - 0.04, m.z0, m.z1); q(g, 'rohholzDunkel', m.x0 - 0.01, m.x1 + 0.01, m.y1 - 0.04, m.y1, m.z0, m.z1 + 0.02);
    for (let i = 0; i < n; i++) {
      const x = m.x0 + i * bw;
      q(g, 'cremeDunkel', x + 0.02, x + bw - 0.02, Y + 0.14, m.y1 - 0.08, m.z1, m.z1 + 0.012);
      q(g, 'blech', x + bw - 0.07, x + bw - 0.045, Y + 0.56, Y + 0.68, m.z1 + 0.012, m.z1 + 0.03);
    }
    // abgeplatzter Lack
    for (const [x, y, b, h] of [[0.42, 0.16, 0.14, 0.08], [1.1, 0.5, 0.06, 0.16], [1.95, 0.15, 0.2, 0.05], [2.6, 0.62, 0.08, 0.1], [0.75, 0.7, 0.1, 0.04]]) q(g, 'kuecheAb', m.x0 + x, m.x0 + x + b, Y + y, Y + y + h, m.z1 + 0.012, m.z1 + 0.014);
    // Spüle, Herdplatte, Kessel
    q(g, 'blechHell', m.x0 + 0.5, m.x0 + 1.15, m.y1, m.y1 + 0.006, m.z0 + 0.05, m.z1 - 0.04); q(g, 'blech', m.x0 + 0.57, m.x0 + 1.08, m.y1 + 0.006, m.y1 + 0.008, m.z0 + 0.1, m.z1 - 0.09);
    q(g, 'blech', m.x0 + 0.81, m.x0 + 0.84, m.y1, m.y1 + 0.2, m.z0 + 0.03, m.z0 + 0.06); q(g, 'blech', m.x0 + 0.81, m.x0 + 0.84, m.y1 + 0.18, m.y1 + 0.2, m.z0 + 0.03, m.z0 + 0.19);
    q(g, 'schwarz', m.x1 - 0.72, m.x1 - 0.08, m.y1, m.y1 + 0.02, m.z0 + 0.03, m.z1 - 0.02);
    for (const x of [m.x1 - 0.56, m.x1 - 0.24]) zyl(g, 'blech', 0.1, 0.1, 0.006, x, m.y1 + 0.02, (m.z0 + m.z1) / 2, 14);
    zyl(g, 'schwarz', 0.065, 0.095, 0.11, m.x1 - 0.24, m.y1 + 0.026, (m.z0 + m.z1) / 2, 12); zyl(g, 'schwarz', 0.02, 0.02, 0.03, m.x1 - 0.24, m.y1 + 0.136, (m.z0 + m.z1) / 2, 8);
    q(g, 'schwarz', m.x1 - 0.32, m.x1 - 0.16, m.y1 + 0.2, m.y1 + 0.215, (m.z0 + m.z1) / 2 - 0.008, (m.z0 + m.z1) / 2 + 0.008);
    q(g, 'schwarz', m.x1 - 0.325, m.x1 - 0.31, m.y1 + 0.12, m.y1 + 0.2, (m.z0 + m.z1) / 2 - 0.008, (m.z0 + m.z1) / 2 + 0.008); q(g, 'schwarz', m.x1 - 0.17, m.x1 - 0.155, m.y1 + 0.12, m.y1 + 0.2, (m.z0 + m.z1) / 2 - 0.008, (m.z0 + m.z1) / 2 + 0.008);
    q(g, 'kissen', m.x0 + 1.32, m.x0 + 1.5, Y + 0.42, Y + 0.82, m.z1 + 0.014, m.z1 + 0.03);
    bild(g, { feld: 'kachel' }, (m.x0 + m.x1) / 2, m.y1, ZN + 0.006, m.x1 - m.x0, 0.63, 0, 1);
    // zwei Borde mit Töpfen (grau), Konsolen aus Eisen
    const bord = (y: number, a: number, b: number) => { q(g, 'rohholzDunkel', a, b, y, y + 0.03, ZN, ZN + 0.21); for (const x of [a + 0.12, b - 0.12]) { q(g, 'eisen', x - 0.012, x + 0.012, y - 0.16, y, ZN, ZN + 0.02); q(g, 'eisen', x - 0.012, x + 0.012, y - 0.02, y, ZN, ZN + 0.18); } };
    bord(Y + 1.58, m.x0 + 0.05, m.x1 - 0.05); bord(Y + 1.92, m.x0 + 0.05, m.x0 + 1.15);
    const topf = (x: number, y: number, r: number, h: number, f: Farbe) => { zyl(g, f, r, r, h, x, y + 0.03, ZN + 0.11, 12); q(g, f, x - r - 0.04, x + r + 0.04, y + 0.03 + h - 0.025, y + 0.03 + h - 0.01, ZN + 0.1, ZN + 0.12); };
    topf(0.62, Y + 1.58, 0.085, 0.1, 'blech'); topf(0.95, Y + 1.58, 0.07, 0.085, 'blechHell'); topf(1.3, Y + 1.58, 0.1, 0.12, 'blech'); topf(2.0, Y + 1.58, 0.06, 0.13, 'zink'); topf(2.3, Y + 1.58, 0.055, 0.1, 'blechHell'); topf(2.62, Y + 1.58, 0.09, 0.09, 'blech');
    topf(0.6, Y + 1.92, 0.075, 0.09, 'blechHell'); topf(0.95, Y + 1.92, 0.095, 0.11, 'blech');
    // Pfanne an der Wand
    const pf = zyl(g, 'schwarz', 0.11, 0.11, 0.02, 2.75, Y + 1.25, ZN + 0.03, 14); pf.rotation.x = Math.PI / 2; q(g, 'schwarz', 2.74, 2.76, Y + 1.36, Y + 1.54, ZN + 0.02, ZN + 0.035);
  }

  /* ---------------- Arbeitstisch ---------------- */
  { const m = moebel('m:tisch');
    q(g, 'rohholz', m.x0, m.x1, m.y1 - 0.04, m.y1, m.z0, m.z1); q(g, 'rohholzDunkel', m.x0 + 0.05, m.x1 - 0.05, m.y1 - 0.13, m.y1 - 0.04, m.z0 + 0.04, m.z1 - 0.04);
    for (const [x, z] of [[m.x0 + 0.06, m.z0 + 0.05], [m.x1 - 0.06, m.z0 + 0.05], [m.x0 + 0.06, m.z1 - 0.05], [m.x1 - 0.06, m.z1 - 0.05]]) q(g, 'rohholzDunkel', x - 0.03, x + 0.03, Y, m.y1 - 0.04, z - 0.03, z + 0.03);
  }

  /* ---------------- Spiegel, an die Nordwand gelehnt ---------------- */
  { const m = moebel('m:spiegel'); const xm = (m.x0 + m.x1) / 2, h = m.y1 - m.y0, neig = 0.09;
    const r = q(g, 'balken', m.x0, m.x1, Y, Y + h, -0.015, 0.015); r.position.set(xm, Y + h / 2, m.z1 - 0.032 - neig * (h / 2 - 0.05)); r.rotation.x = -neig;
    bild(g, { feld: 'spiegel', m: mSpiegel() }, xm, Y + 0.05, m.z1 - 0.005, m.x1 - m.x0 - 0.1, h - 0.1, 0, 1, neig);
  }

  /* ---------------- Pendelleuchte, Kartons, Bilder, loses Brett ---------------- */
  pendel(g, 4, Y + 2.3, -5, yF, 0.5, 'lampeDunkel');
  karton(g, 6.2, Y, ZN + 0.24, 0.55, 0.4, 0.42, 0.06); karton(g, 6.24, Y + 0.402, ZN + 0.25, 0.46, 0.32, 0.36, -0.2, 'kartonDunkel');
  karton(g, 4.6, Y, ZS - 0.23, 0.52, 0.4, 0.4, -0.05); karton(g, 5.22, Y, ZS - 0.22, 0.5, 0.34, 0.38, 0.12, 'kartonDunkel'); karton(g, 5.95, Y, ZS - 0.25, 0.6, 0.42, 0.42, -0.1);
  karton(g, 5.9, Y + 0.422, ZS - 0.24, 0.42, 0.3, 0.34, 0.3);
  q(g, 'gruenTief', 4.48, 4.72, Y + 0.402, Y + 0.44, ZS - 0.32, ZS - 0.14).rotation.y = 0.2; q(g, 'tonDunkel', 4.5, 4.72, Y + 0.44, Y + 0.47, ZS - 0.31, ZS - 0.15).rotation.y = -0.1;
  [['hafen1', 0.95, 1.3], ['hafen2', 1.5, 1.48], ['hafen3', 2.08, 1.24]].forEach(([feld, x, y]) => {
    const xx = x as number, yy = Y + (y as number);
    q(g, 'balken', xx - 0.165, xx + 0.165, yy - 0.015, yy + 0.255, ZS - 0.008, ZS); bild(g, { feld: feld as 'hafen1' }, xx, yy, ZS - 0.01, 0.3, 0.24, 0, -1);
  });
  q(g, 'fugeDunkel', 3.28, 3.94, Y + 0.001, Y + 0.004, ZS - 0.5, ZS - 0.3);
  { const b = q(g, 'dieleHell', 3.3, 3.92, Y + 0.004, Y + 0.026, ZS - 0.48, ZS - 0.32); b.rotation.y = 0.05; b.rotation.z = 0.012; }

  /* ---------------- Fensterflügel (beweglich) ---------------- */
  const fenster = new THREE.Group(); fenster.name = 'wohnung.fenster';
  const fb = (F.z1 - F.z0 - 0.1) / 2, fh = F.hoehe - 0.08;
  const nord = new THREE.Group(); nord.position.set(0.08, f0 + 0.04, F.z0 + 0.05); nord.add(fluegel(fb, fh, 1));
  const sued = new THREE.Group(); sued.position.set(0.08, f0 + 0.04, F.z1 - 0.05); sued.add(fluegel(fb, fh, -1));
  fenster.add(nord, sued);

  /* ---------------- Verkleidung mit loser Latte (M09) ---------------- */
  const fach = new THREE.Group(); fach.name = 'wohnung.fach';
  const vp = POINTS['p:verkleidung']; const vx = vp.x, v0 = Y + 0.1, v1 = Y + 1.32, lb = 0.2;
  // sieben stehende Latten, die mittlere ist lose (heller, steht einen Fingerbreit vor)
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    q(g, i % 2 ? 'rohholzDunkel' : 'regal', vx + i * lb - lb / 2 + 0.006, vx + i * lb + lb / 2 - 0.006, v0, v1, ZN, ZN + 0.022);
  }
  q(g, 'balkenHell', vx - 3.5 * lb, vx + 3.5 * lb, v1, v1 + 0.05, ZN, ZN + 0.035);
  const latte = new THREE.Group(); latte.position.set(vx, v0, ZN);
  q(latte, 'rohholz', -lb / 2 + 0.006, lb / 2 - 0.006, 0, v1 - v0, 0.006, 0.03);
  q(latte, 'messingAlt', -0.012, 0.012, v1 - v0 - 0.09, v1 - v0 - 0.066, 0.03, 0.036);
  const loch = new THREE.Group(); loch.position.set(vx, v0, ZN);
  q(loch, 'dunkelInnen', -lb / 2 + 0.004, lb / 2 - 0.004, 0, v1 - v0, 0.001, 0.004);
  q(loch, 'fugeDunkel', -lb / 2 + 0.004, lb / 2 - 0.004, 0.52, 0.535, 0.004, 0.02);
  const fotoM = new THREE.Group(); fotoM.position.set(vx, v0 + 0.535, ZN + 0.012);
  q(fotoM, 'papier', -0.06, 0.06, 0, 0.16, 0, 0.004); q(fotoM, 'kartonDunkel', -0.05, 0.05, 0.03, 0.15, 0.004, 0.005);
  fotoM.rotation.x = -0.14;
  fach.add(latte, loch, fotoM); loch.visible = false; fotoM.visible = false;
  const putz = mPutzAlt(); const putzAlt = putz.color.clone(); const putzGrund = new THREE.Color('#cdbba0'); const ziel = new THREE.Color();

  return {
    root: bake(g, 'wohnung'), fenster, fach,
    setFach(offen: boolean, foto: boolean): void {
      loch.visible = offen; fotoM.visible = offen && foto;
      // offen: die Latte lehnt daneben an der Wand
      if (offen) { latte.position.set(vx + 0.86, Y, ZN + 0.05); latte.rotation.set(-0.1, 0, 0.05); }
      else { latte.position.set(vx, v0, ZN); latte.rotation.set(0, 0, 0); }
    },
    setWand(hex: string): void {
      if (!hex) { putz.color.copy(putzAlt); return; }
      ziel.set(hex); putz.color.setRGB(Math.min(1.5, ziel.r / putzGrund.r), Math.min(1.5, ziel.g / putzGrund.g), Math.min(1.5, ziel.b / putzGrund.b));
    },
    setFenster(k: number): void { const e = k * k * (3 - 2 * k); nord.rotation.y = e * 1.5; sued.rotation.y = -e * 1.5; },
  };
}

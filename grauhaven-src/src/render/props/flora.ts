/**
 * Flora 001 „Kiez Kush“ – reine Fantasiepflanze in drei Stufen (eingerolltes Blatt, grüne Spiralen, drei blaue Glocken)
 * und der Tontopf mit eingeritztem Bodenzeichen. Blick im Raum: Kamera steht östlich (+X) und schaut nach Westen,
 * darum fächern die Pflanzen entlang Z auf und bleiben zur Scheibe hin (−X) kurz.
 */
import * as THREE from 'three';
import { bake } from '../kit';
import { glockenMat, propMat } from './atlas';
import { band, dreh, farbe, feld, kurve, roehre, teil } from './formen';

export const TOPF_H = 0.15;
export const TOPF_R = 0.056;      // Radius der Standfläche
const ERDE_Y = 0.132;

/** Ein Topf als EIN Mesh. Ursprung = Mitte der Standfläche. zeichen 1…3 = I, II, III unter dem Boden. */
export function baueTopf(zeichen: 1 | 2 | 3): THREE.Object3D {
  const m = propMat(); const g = new THREE.Group();
  const wand = dreh([[TOPF_R, 0], [0.06, 0.005], [0.0745, 0.112], [0.0835, 0.113], [0.0855, 0.119], [0.0855, 0.145], [0.082, 0.15]], 20);
  { // Höhe statt Profilpunkt als Bildkoordinate, sonst wird das Muster an der langen Wand verzerrt
    const p = wand.getAttribute('position'), uv = wand.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setY(i, Math.min(1, Math.max(0, p.getY(i) / TOPF_H)));
  }
  g.add(teil(feld(wand, 'topfwand'), m));
  g.add(teil(farbe(dreh([[0.082, 0.15], [0.073, 0.15], [0.0705, ERDE_Y - 0.004]], 20), 'ton', (_u, v) => 0.55 - v * 0.4), m));
  g.add(teil(farbe(dreh([[0.0001, ERDE_Y + 0.008], [0.03, ERDE_Y + 0.006], [0.055, ERDE_Y + 0.001], [0.0715, ERDE_Y - 0.004]], 14), 'erde',
    (u, v) => 0.25 + 0.5 * Math.abs(Math.sin(u * 37 + v * 9))), m));
  // Standfläche: zeigt nach unten; Schrift steht aufrecht, wenn der gekippte Topf seinen Boden nach Osten zeigt
  const boden = new THREE.CircleGeometry(TOPF_R, 22);
  boden.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)));
  g.add(teil(feld(boden, zeichen === 1 ? 'z1' : zeichen === 2 ? 'z2' : 'z3'), m));
  const out = bake(g, 'topf');
  for (const c of out.children) { c.castShadow = true; c.receiveShadow = true; }
  return out;
}

const blattBreite = (max: number, spitz = 1) => (t: number) => max * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, t * 1.02 + 0.03), 0.62)), 0.75) * (1 - 0.35 * spitz * t) + 0.0025;
/** Blatt-Schattierung: am Grund dunkel, zur Spitze hell, Mittelrippe heller */
const blattTon = (a: number, b: number) => (u: number, v: number) => a + (b - a) * u + (v === 0.5 ? 0.12 : 0);

interface Blatt { w: number; l: number; steil: number; bieg: number; rolle: number; ab: number; br: number; dreh?: number; neig?: number }

/**
 * Blatt als Band. neig dreht die Blattfläche am Grund zum Raum hin (+X), damit man von der Kamera aus die Fläche
 * und nicht die Kante sieht; im überhängenden Teil zeigt sie von selbst nach oben.
 */
function blatt(g: THREE.Group, b: Blatt, ton: [number, number], farbname: 'blatt' | 'spross' = 'blatt'): void {
  const dx = Math.cos(b.w), dz = Math.sin(b.w);
  const pts = kurve(b.l, b.steil, b.bieg, b.rolle, b.ab, dx, dz, 20);
  const tw = b.w + (b.neig ?? 0) * Math.sign(dz || 1);
  const seite = new THREE.Vector3(-Math.sin(tw), 0, Math.cos(tw));
  g.add(teil(farbe(band(pts, seite, blattBreite(b.br), 0.26, b.dreh ?? 0), farbname, blattTon(ton[0], ton[1])), propMat(), 0, ERDE_Y, 0));
}

interface Spirale { w: number; l: number; steil: number; bieg: number; rolle: number; ab: number; r: number }
/** Eingerollter Trieb: runder, sich verjüngender Stängel mit schmalem Blattsaum – von jeder Seite als Spirale lesbar. */
function spirale(g: THREE.Group, s: Spirale, ton: [number, number]): void {
  const dx = Math.cos(s.w), dz = Math.sin(s.w);
  const pts = kurve(s.l, s.steil, s.bieg, s.rolle, s.ab, dx, dz, 30);
  g.add(teil(farbe(roehre(pts, t => s.r * (1 - 0.5 * t), 6), 'spross', (u, v) => ton[0] + (ton[1] - ton[0]) * u + 0.1 * Math.sin(v * Math.PI * 2)), propMat(), 0, ERDE_Y, 0));
  g.add(teil(farbe(band(pts, new THREE.Vector3(-dz, 0, dx), t => s.r * 3.4 * Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.04)) + 0.002, 0.3), 'spross', (u) => ton[0] * 0.7 + (ton[1] - ton[0]) * u), propMat(), 0, ERDE_Y, 0));
}

/** Eine Glocke, Ursprung = Aufhängung oben, Öffnung nach unten. */
let GLOCKE: THREE.BufferGeometry | null = null;
export function glockeGeo(): THREE.BufferGeometry {
  if (GLOCKE) return GLOCKE;
  const S = 1.18; const g = new THREE.Group(); const m = glockenMat();
  const kelch = dreh([[0.004, 0], [0.0125, -0.004], [0.019, -0.013], [0.0225, -0.025], [0.0232, -0.036], [0.0262, -0.045], [0.0305, -0.0505], [0.036, -0.053]], 15);
  { // fünf geschwungene Zipfel am Saum
    const p = kelch.getAttribute('position') as THREE.BufferAttribute; const uv = kelch.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const v = uv.getY(i); if (v < 0.55) continue;
      const k = (v - 0.55) / 0.45; const w = Math.atan2(p.getZ(i), p.getX(i)); const zipfel = Math.cos(w * 5);
      const f = 1 + k * k * 0.17 * zipfel;
      p.setXYZ(i, p.getX(i) * f, p.getY(i) + k * k * (zipfel > 0 ? 0.0065 * zipfel : 0.003 * zipfel), p.getZ(i) * f);
    }
    kelch.computeVertexNormals();
  }
  g.add(teil(farbe(kelch, 'glocke', (u, v) => 0.12 + 0.72 * Math.pow(v, 1.4) + 0.1 * Math.cos(u * Math.PI * 10)), m));
  g.add(teil(farbe(dreh([[0.0001, 0.007], [0.007, 0.005], [0.0135, -0.003], [0.0125, -0.011], [0.009, -0.013]], 8), 'stiel', (_u, v) => 0.7 - v * 0.4), m));
  // Staubfäden mit leuchtenden Perlen
  for (let i = 0; i < 3; i++) {
    const w = i * 2.094 + 0.4, r = i === 0 ? 0.002 : 0.011, tief = i === 0 ? -0.066 : -0.056;
    const pts = [new THREE.Vector3(0, -0.018, 0), new THREE.Vector3(Math.cos(w) * r * 0.5, -0.04, Math.sin(w) * r * 0.5), new THREE.Vector3(Math.cos(w) * r, tief, Math.sin(w) * r)];
    g.add(teil(farbe(roehre(pts, () => 0.0011, 3), 'staub', 0.2), m));
    g.add(teil(farbe(new THREE.SphereGeometry(0.0042, 6, 4), 'staub', 0.9), m, pts[2]!.x, tief, pts[2]!.z));
  }
  g.scale.setScalar(S);
  const b = bake(g, 'glocke');
  GLOCKE = (b.children[0] as THREE.Mesh).geometry;
  return GLOCKE;
}

export interface Pflanze {
  root: THREE.Group;
  /** bewegliche Glocken (nur Stufe 3), Index 0 wird gepflückt */
  glocken: THREE.Mesh[];
  stufe: 1 | 2 | 3;
}

/** Baut die Pflanze einer Stufe. Ursprung = Mitte der Topf-Standfläche. */
export function bauePflanze(stufe: 1 | 2 | 3): Pflanze {
  const g = new THREE.Group(); const glocken: THREE.Mesh[] = []; const haken: THREE.Vector3[] = [];
  const m = propMat();
  if (stufe === 1) {
    // ein einzelner, kräftig eingerollter Trieb und zwei Keimblätter
    spirale(g, { w: 1.45, l: 0.235, steil: -0.2, bieg: 0.3, rolle: 7.4, ab: 0.36, r: 0.0125 }, [0.35, 1]);
    blatt(g, { w: -1.5, l: 0.062, steil: 0.7, bieg: 0.9, rolle: 0.5, ab: 0.6, br: 0.034, neig: 0.9 }, [0.35, 0.8], 'spross');
    blatt(g, { w: 0.5, l: 0.05, steil: 0.8, bieg: 0.9, rolle: 0.5, ab: 0.6, br: 0.03 }, [0.3, 0.75], 'spross');
  } else if (stufe === 2) {
    // fünf hohe Triebe, jede Spitze dreht sich zu einer Spirale; darunter junge Blätter
    const S: Spirale[] = [
      { w: 1.5, l: 0.37, steil: 0.3, bieg: 0.25, rolle: 7.6, ab: 0.5, r: 0.0105 },
      { w: -1.55, l: 0.4, steil: 0.36, bieg: 0.2, rolle: 7.8, ab: 0.52, r: 0.011 },
      { w: 1.2, l: 0.27, steil: 0.75, bieg: 0.3, rolle: 7.0, ab: 0.5, r: 0.0092 },
      { w: -1.25, l: 0.25, steil: 0.8, bieg: 0.35, rolle: 6.8, ab: 0.5, r: 0.009 },
      { w: -1.8, l: 0.44, steil: 0.04, bieg: 0.12, rolle: -7.6, ab: 0.58, r: 0.0105 },
    ];
    S.forEach((b, i) => spirale(g, b, i % 2 ? [0.25, 0.9] : [0.35, 1]));
    const L: Blatt[] = [
      { w: 0.5, l: 0.12, steil: 0.7, bieg: 1.0, rolle: 1.6, ab: 0.7, br: 0.05 },
      { w: -0.55, l: 0.11, steil: 0.75, bieg: 1.0, rolle: 1.4, ab: 0.7, br: 0.048 },
      { w: 2.2, l: 0.1, steil: 0.6, bieg: 0.9, rolle: 1.5, ab: 0.7, br: 0.044, neig: 0.6 },
      { w: -2.3, l: 0.1, steil: 0.6, bieg: 0.9, rolle: 1.5, ab: 0.7, br: 0.044, neig: 0.6 },
    ];
    L.forEach((b, i) => blatt(g, b, i % 2 ? [0.3, 0.8] : [0.4, 0.92]));
  } else {
    // breite Bandblätter, die überhängen und sich an der Spitze einrollen
    const L: Blatt[] = [
      { w: 1.5, l: 0.33, steil: 0.5, bieg: 1.5, rolle: 4.8, ab: 0.74, br: 0.092, neig: 0.85 },
      { w: -1.55, l: 0.34, steil: 0.55, bieg: 1.55, rolle: 5.0, ab: 0.74, br: 0.094, neig: 0.85 },
      { w: 0.6, l: 0.27, steil: 0.7, bieg: 1.5, rolle: 4.2, ab: 0.72, br: 0.084, neig: 0.3 },
      { w: -0.65, l: 0.26, steil: 0.65, bieg: 1.45, rolle: 4.4, ab: 0.72, br: 0.082, neig: 0.3 },
      { w: 2.3, l: 0.22, steil: 0.3, bieg: 1.1, rolle: 4.2, ab: 0.7, br: 0.076, neig: 0.9 },
      { w: -2.35, l: 0.21, steil: 0.35, bieg: 1.15, rolle: 4.0, ab: 0.7, br: 0.074, neig: 0.9 },
      { w: 1.05, l: 0.19, steil: 0.1, bieg: 0.5, rolle: -4.8, ab: 0.6, br: 0.056, neig: 0.9 },
      { w: -1.15, l: 0.18, steil: 0.14, bieg: 0.5, rolle: 5.2, ab: 0.6, br: 0.054, neig: 0.9 },
    ];
    L.forEach((b, i) => blatt(g, b, i < 6 ? (i % 2 ? [0.28, 0.82] : [0.36, 0.92]) : [0.45, 1]));
    // drei Stiele mit Haken, daran hängen die Glocken
    const ST = [
      { w: 0.95, l: 0.27, steil: 0.34, bieg: 0.55, rolle: 2.5, ab: 0.66 },
      { w: -0.2, l: 0.4, steil: 0.05, bieg: 0.3, rolle: 2.75, ab: 0.74 },
      { w: -1.25, l: 0.31, steil: 0.3, bieg: 0.5, rolle: 2.5, ab: 0.68 },
    ];
    for (const s of ST) {
      const pts = kurve(s.l, s.steil, s.bieg, s.rolle, s.ab, Math.cos(s.w), Math.sin(s.w), 16);
      g.add(teil(farbe(roehre(pts, t => 0.0042 - 0.0018 * t, 5), 'stiel', u => 0.3 + 0.55 * u), m, 0, ERDE_Y, 0));
      haken.push(pts[pts.length - 1]!.clone().add(new THREE.Vector3(0, ERDE_Y - 0.002, 0)));
    }
  }
  const root = bake(g, `flora001_${stufe}`);
  for (const c of root.children) c.castShadow = true;
  haken.forEach((p, i) => {
    const b = new THREE.Mesh(glockeGeo(), glockenMat()); b.position.copy(p); b.name = `glocke${i}`; b.castShadow = true;
    b.userData.keep = true; root.add(b); glocken.push(b);
  });
  root.userData.keep = true;
  return { root, glocken, stufe };
}

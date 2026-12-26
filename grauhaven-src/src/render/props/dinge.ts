/** Die einzelnen Gegenstände der ersten Etappe. Jeder Bau liefert EIN zusammengefasstes Mesh (Material des Farbbogens). */
import * as THREE from 'three';
import { bake } from '../kit';
import { glockenMat, propMat } from './atlas';
import type { Farbe, Feld } from './atlas';
import { farbe, feld, glatt, roehre, teil } from './formen';
import { glockeGeo } from './flora';

type Seite = Feld | [Farbe, number] | { feld: Feld; drehen?: number; spiegeln?: boolean };
/** Quader, dessen sechs Seiten (+x, −x, +y, −y, +z, −z) je eine Farbe oder ein gezeichnetes Feld bekommen. */
function kiste(b: number, h: number, t: number, seiten: [Seite, Seite, Seite, Seite, Seite, Seite]): THREE.BufferGeometry {
  const teile: THREE.BufferGeometry[] = [];
  const voll = new THREE.BoxGeometry(b, h, t).toNonIndexed();
  const pos = voll.getAttribute('position'), nor = voll.getAttribute('normal'), uv = voll.getAttribute('uv');
  for (let f = 0; f < 6; f++) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute((pos.array as Float32Array).slice(f * 18, f * 18 + 18), 3));
    g.setAttribute('normal', new THREE.BufferAttribute((nor.array as Float32Array).slice(f * 18, f * 18 + 18), 3));
    g.setAttribute('uv', new THREE.BufferAttribute((uv.array as Float32Array).slice(f * 12, f * 12 + 12), 2));
    const s = seiten[f]!;
    if (typeof s === 'string') feld(g, s); else if (Array.isArray(s)) farbe(g, s[0], s[1]); else feld(g, s.feld, s.drehen ?? 0, s.spiegeln ?? false);
    teile.push(g);
  }
  return glatt(teile);
}

const fertig = (g: THREE.Group, name: string): THREE.Object3D => {
  const out = bake(g, name);
  for (const c of out.children) { c.castShadow = true; c.receiveShadow = true; }
  return out;
};

/** Umschlag, liegt flach (Breite entlang X, Tiefe entlang Z), Vorderseite oben. Ursprung = Mitte. */
export function baueUmschlag(): THREE.Object3D {
  const g = new THREE.Group(); const p: Seite = ['papier', 0.55];
  g.add(teil(kiste(0.162, 0.005, 0.114, [p, p, { feld: 'umschlag', drehen: 0 }, ['papier', 0.8], p, p]), propMat()));
  return fertig(g, 'umschlag');
}

/** Koffer 0,70 × 0,45 × 0,25, steht aufrecht. Ursprung = Mitte der Standfläche; Griff oben bei y = 0,50. */
export function baueKoffer(): THREE.Object3D {
  const g = new THREE.Group(); const m = propMat(); const l: Seite = ['leder', 0.45];
  g.add(teil(kiste(0.7, 0.45, 0.25, [l, l, ['leder', 0.62], ['lederD', 0.3], 'koffer', { feld: 'koffer', spiegeln: true }]), m, 0, 0.225, 0));
  // dunkle Kantenbänder, damit die Form nicht wie ein Klotz wirkt
  for (const x of [-0.35, 0.35]) g.add(teil(farbe(new THREE.BoxGeometry(0.014, 0.456, 0.256), 'lederD', 0.35), m, x, 0.225, 0));
  for (const y of [0.003, 0.447]) g.add(teil(farbe(new THREE.BoxGeometry(0.704, 0.012, 0.256), 'lederD', 0.4), m, 0, y, 0));
  // Griff: Bügel aus Röhre auf zwei Messingsockeln
  const pts = [new THREE.Vector3(-0.085, 0.45, 0), new THREE.Vector3(-0.08, 0.492, 0), new THREE.Vector3(-0.04, 0.506, 0), new THREE.Vector3(0.04, 0.506, 0), new THREE.Vector3(0.08, 0.492, 0), new THREE.Vector3(0.085, 0.45, 0)];
  g.add(teil(farbe(roehre(new THREE.CatmullRomCurve3(pts).getPoints(12), () => 0.011, 6), 'lederD', u => 0.4 + 0.5 * Math.sin(u * Math.PI)), m));
  for (const x of [-0.085, 0.085]) g.add(teil(farbe(new THREE.BoxGeometry(0.04, 0.012, 0.03), 'messing', 0.7), m, x, 0.455, 0));
  // Schlösser vorn
  for (const x of [-0.182, 0.182]) g.add(teil(farbe(new THREE.BoxGeometry(0.05, 0.036, 0.012), 'messing', 0.75), m, x, 0.34, 0.128));
  // Füße
  for (const x of [-0.27, 0.27]) for (const z of [-0.08, 0.08]) g.add(teil(farbe(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 8), 'messing', 0.4), m, x, -0.004, z));
  return fertig(g, 'koffer');
}

/** Halbes Brötchen (0,10 m), Schnittfläche zeigt nach +X. Ursprung = Mitte der Auflage. */
export function baueBroetchen(): THREE.Object3D {
  const g = new THREE.Group(); const m = propMat();
  const kruste = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI);          // Halbkugel, offene Seite in der XY-Ebene
  kruste.rotateY(-Math.PI / 2);                                           // Öffnung nach +X, Wölbung nach −X
  kruste.scale(0.062, 0.034, 0.045);
  g.add(teil(farbe(kruste, 'kruste', (_u, _v, x, y, z) => 0.35 + 0.5 * Math.max(0, y / 0.034) + 0.12 * Math.sin(z * 190 + x * 60)), m, 0, 0.03, 0));
  const schnitt = new THREE.CircleGeometry(1, 12); schnitt.rotateY(Math.PI / 2); schnitt.scale(1, 0.034, 0.045);
  g.add(teil(farbe(schnitt, 'krume', (u, v) => 0.25 + 0.7 * (1 - Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 1.9))), m, 0.0005, 0.03, 0));
  // Einschnitt quer über die Kruste
  g.add(teil(farbe(new THREE.BoxGeometry(0.045, 0.004, 0.012), 'krume', 0.3), m, -0.028, 0.06, 0, 0, 0, 0.5));
  g.rotation.y = 0.5;
  return fertig(g, 'broetchen');
}

/** Krümel rund um den Brötchen-Platz (bleiben liegen). */
export function baueKruemel(): THREE.Object3D {
  const g = new THREE.Group(); const m = propMat();
  const P = [[0.02, 0.05, 1], [-0.03, 0.08, 0.7], [0.05, -0.02, 0.8], [0.0, 0.12, 0.6], [0.07, 0.07, 1.1], [-0.02, -0.05, 0.7], [0.04, 0.15, 0.5], [0.09, 0.02, 0.6], [0.01, 0.01, 0.9]] as const;
  P.forEach(([x, z, s], i) => g.add(teil(farbe(new THREE.TetrahedronGeometry(0.0065 * s), i % 3 ? 'krume' : 'kruste', 0.6), m, x, 0.004, z, i, i * 2, i * 3)));
  return fertig(g, 'kruemel');
}

/** Pizzakarton 0,30 × 0,04 × 0,30, Deckel nach hinten (−Z) aufgeklappt. Ursprung = Mitte der Unterseite. */
export function bauePizza(): THREE.Object3D {
  const g = new THREE.Group(); const m = propMat(); const k: Seite = ['karton', 0.5];
  g.add(teil(kiste(0.3, 0.006, 0.3, [k, k, ['karton', 0.7], ['karton', 0.35], k, k]), m, 0, 0.003, 0));
  for (const [x, z, b, t] of [[0, 0.147, 0.3, 0.006], [0, -0.147, 0.3, 0.006], [0.147, 0, 0.006, 0.3], [-0.147, 0, 0.006, 0.3]] as const) {
    g.add(teil(kiste(b, 0.04, t, [k, k, ['karton', 0.75], k, ['karton', 0.6], ['karton', 0.4]]), m, x, 0.02, z));
  }
  const belag = new THREE.CircleGeometry(0.13, 20); belag.rotateX(-Math.PI / 2);
  const f = feld(belag, 'pizza');
  { // nur die runde Pizza aus dem Feld nehmen (Feld ist quadratisch, Kreis füllt 93 %)
    const uv = f.getAttribute('uv') as THREE.BufferAttribute; const r = (uv.array as Float32Array);
    let u0 = 1, u1 = 0, v0 = 1, v1 = 0;
    for (let i = 0; i < uv.count; i++) { u0 = Math.min(u0, r[i * 2]!); u1 = Math.max(u1, r[i * 2]!); v0 = Math.min(v0, r[i * 2 + 1]!); v1 = Math.max(v1, r[i * 2 + 1]!); }
    const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, mu + (r[i * 2]! - mu) * 0.93, mv + (r[i * 2 + 1]! - mv) * 0.93);
  }
  g.add(teil(f, m, 0, 0.014, 0));
  g.add(teil(farbe(new THREE.TorusGeometry(0.126, 0.007, 5, 20), 'kruste', (u, v) => 0.45 + 0.4 * Math.sin(v * Math.PI * 2)), m, 0, 0.016, 0, Math.PI / 2));
  // Deckel: Scharnier an der hinteren Oberkante, 105° geöffnet
  const deckel = new THREE.Group(); deckel.position.set(0, 0.04, -0.15); deckel.rotation.x = -1.83;
  deckel.add(teil(kiste(0.3, 0.005, 0.3, [k, k, { feld: 'pizzakarton', drehen: 2 }, ['karton', 0.72], k, k]), m, 0, 0, 0.15));
  deckel.add(teil(kiste(0.3, 0.035, 0.005, [k, k, k, k, ['karton', 0.55], ['karton', 0.62]]), m, 0, -0.018, 0.3));
  g.add(deckel);
  return fertig(g, 'pizza');
}

export const SCHACHTEL = { b: 0.092, h: 0.086, t: 0.062 };
/** Kleine gefaltete Papierschachtel: Creme, tannengrüner Streifen, Möwen-Prägung. Ursprung = Mitte der Standfläche, Vorderseite +Z. */
export function baueSchachtel(): THREE.Object3D {
  const g = new THREE.Group(); const m = propMat(); const { b, h, t } = SCHACHTEL;
  g.add(teil(kiste(b, h, t, ['schachtelSeite', { feld: 'schachtelSeite', spiegeln: true }, 'schachtelDeckel', ['creme', 0.35], 'schachtel', { feld: 'schachtel', spiegeln: true }]), m, 0, h / 2, 0));
  // Deckel steht ringsum einen Hauch über, vorn eine kleine Einstecklasche
  g.add(teil(kiste(b + 0.003, 0.0025, t + 0.003, [['creme', 0.6], ['creme', 0.6], 'schachtelDeckel', ['creme', 0.5], ['creme', 0.7], ['creme', 0.6]]), m, 0, h + 0.0012, 0));
  g.add(teil(farbe(new THREE.CylinderGeometry(0.011, 0.011, 0.0016, 10, 1, false, 0, Math.PI), 'creme', 0.95), m, 0, h - 0.0005, t / 2 + 0.0009, Math.PI / 2, 0, -Math.PI / 2));
  return fertig(g, 'schachtel');
}

/** Brief: ein leicht gewölbtes Blatt (10,5 × 14,8 cm), steht aufrecht in der XY-Ebene, Schrift zeigt nach +Z. */
export function baueBrief(): THREE.Object3D {
  const g = new THREE.Group();
  const blatt = new THREE.PlaneGeometry(0.105, 0.148, 2, 4);
  const p = blatt.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, -0.006 * Math.cos(p.getY(i) * 21) + 0.004 * Math.abs(p.getX(i)) / 0.05);
  blatt.computeVertexNormals();
  g.add(teil(feld(blatt, 'brief'), propMat()));
  return fertig(g, 'brief');
}

/** Alter Messingschlüssel, hängt am Ring. Ursprung = Ringmitte, Bart unten. */
export function baueSchluessel(): THREE.Object3D {
  const g = new THREE.Group(); const m = propMat();
  g.add(teil(farbe(new THREE.TorusGeometry(0.011, 0.0028, 5, 12), 'messing', 0.7), m));
  g.add(teil(farbe(new THREE.CylinderGeometry(0.0026, 0.0026, 0.052, 6), 'messing', 0.6), m, 0, -0.037, 0));
  g.add(teil(farbe(new THREE.BoxGeometry(0.012, 0.011, 0.003), 'messing', 0.8), m, 0.007, -0.056, 0));
  g.add(teil(farbe(new THREE.BoxGeometry(0.007, 0.005, 0.003), 'messing', 0.5), m, 0.0045, -0.046, 0));
  g.add(teil(farbe(new THREE.CylinderGeometry(0.0042, 0.0042, 0.004, 6), 'messing', 0.9), m, 0, -0.013, 0));
  return fertig(g, 'schluessel');
}

/** Handy: schlichtes dunkles Gerät, Bildschirm (+Z) leuchtet. Ursprung = Mitte. */
export function baueHandy(): THREE.Object3D {
  const g = new THREE.Group(); const m = propMat(); const d: Seite = ['geraet', 0.5];
  g.add(teil(kiste(0.072, 0.15, 0.0085, [d, d, d, d, ['geraet', 0.15], ['geraet', 0.35]]), m));
  const schirm = new THREE.PlaneGeometry(0.066, 0.142);
  g.add(teil(feld(schirm, 'handy'), m, 0, 0, 0.0046));
  g.add(teil(farbe(new THREE.CylinderGeometry(0.006, 0.006, 0.001, 8), 'geraet', 0.9), m, -0.02, 0.055, -0.0047, Math.PI / 2));
  return fertig(g, 'handy');
}

/** Gepflückte Glocke, liegt auf der Seite. Ursprung = Auflage. */
export function baueGlockeLose(): THREE.Object3D {
  const g = new THREE.Group(); g.name = 'glocke_lose';
  const b = new THREE.Mesh(glockeGeo(), glockenMat()); b.rotation.set(0, 0.5, 1.92); b.position.set(-0.026, 0.0415, 0); b.castShadow = true;
  g.add(b);
  // kurzes Stück Stiel
  const st = teil(farbe(roehre([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.012, 0.008, 0.002), new THREE.Vector3(-0.03, 0.006, 0.006)], () => 0.0026, 4), 'stiel', 0.5), propMat(), -0.03, 0.04, 0);
  g.add(st);
  return g;
}


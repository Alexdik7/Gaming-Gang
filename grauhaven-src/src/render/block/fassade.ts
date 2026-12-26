/**
 * Baukasten für Fassaden: Wandscheiben mit Öffnungen, Fensterfeld (STIL-BLOCK Kap. 3), Gesimse, Dachflächen, Gauben.
 * Fassaden-Koordinaten: u läuft an der Wand entlang (X bei Süd/Nord, Z bei West/Ost), v ist die Höhe,
 * t die Tiefe nach außen ab der Wandachse c. Alles entsteht als einfache Meshes und wird später mit bake() zusammengefasst.
 */
import * as THREE from 'three';
import { am, SCHILD, type SchildId } from './aussen-material';

export type Seite = 'S' | 'N' | 'W' | 'O';
/** Lichtquelle am Boden (für Lichtstreifen bei Nässe): laden = leuchtet immer, sonst mit den Laternen. */
export interface Licht { x: number; z: number; laden: boolean }
/** Sammelstelle beim Bauen: rohe Meshes (werden am Ende gemeinsam gebacken), Dachkörper Eck 24, Lichter, Blätterschatten-Flächen. */
export interface BauCtx { roh: THREE.Group; dach: THREE.Group; kette: THREE.Group; lichter: Licht[]; flecken: Array<readonly [number, number, number, number]> }

/** Stab zwischen zwei Punkten (Quader mit quadratischem Querschnitt). */
const VZ = new THREE.Vector3(0, 0, 1);
export function stab(g: THREE.Object3D, ax: number, ay: number, az: number, bx: number, by: number, bz: number, d: number, m: THREE.Material): THREE.Mesh {
  const dir = new THREE.Vector3(bx - ax, by - ay, bz - az); const l = dir.length();
  const me = new THREE.Mesh(new THREE.BoxGeometry(d, d, l), m); me.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  me.quaternion.setFromUnitVectors(VZ, dir.normalize()); g.add(me); return me;
}
export type Loch = readonly [number, number, number, number];   // u0, u1, v0, v1

/** Quader in Fassaden-Koordinaten. wuv = Meter je Kachel (Textur über Weltkoordinaten). */
export function quader(g: THREE.Object3D, s: Seite, c: number, u0: number, u1: number, v0: number, v1: number, t0: number, t1: number,
  m: THREE.Material, wuv = 0): THREE.Mesh {
  const lu = u1 - u0, lv = v1 - v0, lt = t1 - t0, um = (u0 + u1) / 2, vm = (v0 + v1) / 2, tm = (t0 + t1) / 2;
  const laengs = s === 'S' || s === 'N';
  const me = new THREE.Mesh(new THREE.BoxGeometry(laengs ? lu : lt, lv, laengs ? lt : lu), m);
  if (s === 'S') me.position.set(um, vm, c + tm); else if (s === 'N') me.position.set(um, vm, c - tm);
  else if (s === 'W') me.position.set(c - tm, vm, um); else me.position.set(c + tm, vm, um);
  if (wuv) me.userData.wuv = wuv;
  g.add(me); return me;
}

/** Ebene Fläche, die nach außen schaut. uv = Ausschnitt der Textur [U0, V0, U1, V1]. */
export function flaeche(g: THREE.Object3D, s: Seite, c: number, u0: number, u1: number, v0: number, v1: number, t: number,
  m: THREE.Material, uv?: readonly [number, number, number, number]): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(u1 - u0, v1 - v0);
  if (uv) { const a = geo.getAttribute('uv') as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1])); }
  const me = new THREE.Mesh(geo, m); const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
  if (s === 'S') me.position.set(um, vm, c + t);
  else if (s === 'N') { me.position.set(um, vm, c - t); me.rotation.y = Math.PI; }
  else if (s === 'W') { me.position.set(c - t, vm, um); me.rotation.y = -Math.PI / 2; }
  else { me.position.set(c + t, vm, um); me.rotation.y = Math.PI / 2; }
  me.userData.cast = false; g.add(me); return me;
}

/** Ausschnitt eines Schilds im Atlas als UV-Rechteck. */
export function schildUV(id: SchildId): [number, number, number, number] {
  const r = SCHILD[id]; return [r[0] / 1024, 1 - (r[1] + r[3]) / 1024, (r[0] + r[2]) / 1024, 1 - r[1] / 1024];
}
/** Schild aus dem Atlas an einer Fassade. */
export function schild(g: THREE.Object3D, id: SchildId, s: Seite, c: number, u0: number, u1: number, v0: number, v1: number, t: number): THREE.Mesh {
  return flaeche(g, s, c, u0, u1, v0, v1, t, am().schild, schildUV(id));
}

/** Wandscheibe mit rechteckigen Öffnungen, zerlegt in Quader (Bänder über die Höhe, Stücke entlang u). */
export function lochwand(g: THREE.Object3D, s: Seite, c: number, u0: number, u1: number, v0: number, v1: number, t0: number, t1: number,
  loecher: readonly Loch[], m: THREE.Material, wuv = 0): void {
  const vs = [v0, v1]; for (const l of loecher) { if (l[2] > v0 && l[2] < v1) vs.push(l[2]); if (l[3] > v0 && l[3] < v1) vs.push(l[3]); }
  vs.sort((a, b) => a - b);
  for (let i = 0; i < vs.length - 1; i++) {
    const va = vs[i]!, vb = vs[i + 1]!; if (vb - va < 1e-4) continue;
    const hier = loecher.filter(l => l[2] <= va + 1e-4 && l[3] >= vb - 1e-4).sort((a, b) => a[0] - b[0]);
    let cur = u0;
    for (const l of hier) { if (l[0] > cur + 1e-4) quader(g, s, c, cur, l[0], va, vb, t0, t1, m, wuv); cur = Math.max(cur, l[1]); }
    if (u1 > cur + 1e-4) quader(g, s, c, cur, u1, va, vb, t0, t1, m, wuv);
  }
}

/** Gesims mit einer Fase: Hauptprofil plus zurückgesetzte Unterkante. */
export function gesims(g: THREE.Object3D, s: Seite, c: number, u0: number, u1: number, v0: number, v1: number, t0: number, vor: number, m: THREE.Material): void {
  const f = Math.min(0.08, (v1 - v0) * 0.4);
  quader(g, s, c, u0, u1, v0 + f, v1, t0, t0 + vor, m);
  quader(g, s, c, u0 + 0.03, u1 - 0.03, v0, v0 + f, t0, t0 + vor * 0.55, m);
}

const BLOB = new THREE.IcosahedronGeometry(1, 0);
/** Kleiner Klumpen (Blüte, Blatt, Frucht). */
export function klumpen(g: THREE.Object3D, x: number, y: number, z: number, r: number, m: THREE.Material, sy = 1): THREE.Mesh {
  const me = new THREE.Mesh(BLOB, m); me.position.set(x, y, z); me.scale.set(r, r * sy, r); me.rotation.set(x * 7, y * 5, z * 3);
  me.userData.cast = false; g.add(me); return me;
}

export interface FensterOpt {
  w?: number; h?: number;
  /** Tiefe der Wandoberfläche und der Scheibe (zurückgesetzt = echte Laibung) */
  tWand: number; tGlas?: number;
  kasten?: boolean; fasche?: boolean; r: () => number;
  /** Anteil dunkler Fenster 0…1 */
  dunkel?: number;
}
/** Ein Fensterfeld: Scheibe (leuchtet über f.glow), Fasche, Sohlbank, wahlweise Blumenkasten mit Geranien. u = Mitte, v = Unterkante. */
export function fenster(g: THREE.Object3D, s: Seite, c: number, u: number, v: number, o: FensterOpt): void {
  const m = am(); const w = o.w ?? 1.1, h = o.h ?? 1.75, tW = o.tWand, tG = o.tGlas ?? tW + 0.006, r = o.r;
  const k = Math.floor(r() * 4); const aus = r() < (o.dunkel ?? 0.3);
  const glas = aus ? m.glasAus : m.glas[Math.floor(r() * 3)]!;
  flaeche(g, s, c, u - w / 2, u + w / 2, v, v + h, tG, glas, [k / 4, 0, (k + 1) / 4, 1]);
  if (o.fasche !== false) {
    quader(g, s, c, u - w / 2 - 0.14, u - w / 2, v, v + h, tW, tW + 0.04, m.sandstein);
    quader(g, s, c, u + w / 2, u + w / 2 + 0.14, v, v + h, tW, tW + 0.04, m.sandstein);
    quader(g, s, c, u - w / 2 - 0.17, u + w / 2 + 0.17, v + h, v + h + 0.17, tW, tW + 0.055, m.sandstein);
  }
  quader(g, s, c, u - w / 2 - 0.15, u + w / 2 + 0.15, v - 0.08, v, tW, tW + 0.16, m.sandstein);
  if (o.kasten) {
    const leer = r() < 0.3;
    quader(g, s, c, u - 0.5, u + 0.5, v, v + 0.18, tW + 0.01, tW + 0.21, m.sattel);
    if (!leer) for (let i = 0; i < 6; i++) {
      const uu = u - 0.42 + i * 0.168 + (r() - 0.5) * 0.04, tt = tW + 0.11 + (r() - 0.5) * 0.06, mm = i % 3 === 1 ? m.laub[1] : r() < 0.3 ? m.orange : m.rot;
      const p = s === 'S' ? [uu, c + tt] : s === 'N' ? [uu, c - tt] : s === 'W' ? [c - tt, uu] : [c + tt, uu];
      klumpen(g, p[0]!, v + 0.24 + r() * 0.05, p[1]!, 0.1 + r() * 0.035, mm, 0.8);
    }
  }
}

/** Viereck aus vier Weltpunkten (gegen den Uhrzeigersinn von außen gesehen). */
export function viereck(g: THREE.Object3D, p: readonly number[], m: THREE.Material, wuv = 0): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.length === 12 ? [0, 0, 1, 0, 1, 1, 0, 1] : [0, 0, 1, 0, 0.5, 1]), 2));
  geo.setIndex(p.length === 12 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]); geo.computeVertexNormals();
  const me = new THREE.Mesh(geo, m); if (wuv) me.userData.wuv = wuv; g.add(me); return me;
}

/** Extrudierter Umriss (Punkte in u/v) als Wandscheibe an einer Süd- oder Westseite, wahlweise mit rechteckigem Loch. */
export function umrissWand(g: THREE.Object3D, s: 'S' | 'W', c: number, pts: ReadonlyArray<readonly [number, number]>, t0: number, t1: number,
  m: THREE.Material, wuv: number, loch?: Loch | THREE.Path): THREE.Mesh {
  // bei West: Drehung um −90° legt Form-X auf Welt-Z und die Extrusion nach −X (außen)
  const sh = new THREE.Shape(); const f = 1;
  pts.forEach((q, i) => { if (i === 0) sh.moveTo(q[0], q[1]); else sh.lineTo(q[0], q[1]); });
  if (loch) {
    if (loch instanceof THREE.Path) sh.holes.push(loch);
    else { const h = new THREE.Path(); const a = loch[0] * f, b = loch[1] * f; h.moveTo(a, loch[2]); h.lineTo(a, loch[3]); h.lineTo(b, loch[3]); h.lineTo(b, loch[2]); h.closePath(); sh.holes.push(h); }
  }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: t1 - t0, bevelEnabled: false, curveSegments: 10 });
  const me = new THREE.Mesh(geo, m);
  if (s === 'S') me.position.set(0, 0, c + t0);
  else { me.rotation.y = -Math.PI / 2; me.position.set(c - t0, 0, 0); }
  me.userData.wuv = wuv; g.add(me); return me;
}

/** Gaube an einer Südschräge: Körper, cremefarbene Front, Fenster, Segmentdach. x = Mitte, y0 = Unterkante, z = Vorderkante. */
export function gaube(g: THREE.Object3D, x: number, y0: number, z: number, r: () => number, kasten: boolean): void {
  const m = am(); const b = 1.3, h = 1.3, tiefe = 1.25;
  const korpus = new THREE.Mesh(new THREE.BoxGeometry(b, h, tiefe), m.schiefer); korpus.position.set(x, y0 + h / 2, z - tiefe / 2); korpus.userData.wuv = 1.2; g.add(korpus);
  quader(g, 'S', z, x - b / 2 - 0.03, x + b / 2 + 0.03, y0, y0 + h, 0, 0.04, m.rahmen);
  fenster(g, 'S', z, x, y0 + 0.2, { w: 0.9, h: 1.0, tWand: 0.04, fasche: false, kasten, r, dunkel: 0.4 });
  const R = 1.02, half = b / 2 + 0.08, cy = -Math.sqrt(R * R - half * half), a = Math.asin(half / R);
  const sh = new THREE.Shape(); sh.moveTo(-half, 0); sh.absarc(0, cy, R, Math.PI / 2 + a, Math.PI / 2 - a, true); sh.lineTo(-half, 0);
  const dach = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: tiefe + 0.1, bevelEnabled: false, curveSegments: 8 }), m.schiefer);
  dach.position.set(x, y0 + h, z - tiefe); g.add(dach);
  const blende = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false, curveSegments: 8 }), m.rahmen);
  blende.position.set(x, y0 + h, z + 0.08); blende.scale.set(0.97, 0.9, 1); g.add(blende);
}

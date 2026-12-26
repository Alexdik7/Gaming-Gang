/**
 * Kiezstraße: Gehweg, Bordstein, Möblierungsstreifen, Gleisbett mit zwei Gleisen, Kai mit Kante und Pollern,
 * Laternen, Bäume, Haltestelle, Bank, Obstkisten (Plätze aus FURNITURE), Oberleitung und die Baustellen an beiden Blockenden.
 * Dazu die geteilten Kleinteile (Kisten, Bank, Fahrrad, Baum), die auch der Hof benutzt.
 */
import * as THREE from 'three';
import type { SchildId } from './aussen-material';
import { rng } from '../kit';
import { B, FURNITURE, type Furniture } from '../../world/layout';
import { am } from './aussen-material';
import { flaeche, klumpen, schildUV, stab, type BauCtx } from './fassade';

const WEIT = 66;   // Straße läuft hinter den Bauzäunen sichtbar weiter

/** Liegende Fläche auf Höhe y. */
export function boden(g: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material, wuv = 0): THREE.Mesh {
  const me = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m); me.rotation.x = -Math.PI / 2; me.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  if (wuv) me.userData.wuv = wuv; me.userData.cast = false; g.add(me); return me;
}
export function kasten(g: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material, ry = 0): THREE.Mesh {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y + h / 2, z); me.rotation.y = ry; g.add(me); return me;
}
const mitte = (f: Furniture) => ({ x: (f.x0 + f.x1) / 2, z: (f.z0 + f.z1) / 2 });

const FRUCHT = new THREE.SphereGeometry(1, 6, 4);
/** Holzkiste mit Obst obenauf; kipp = Neigung zur Straße. */
export function obstkiste(g: THREE.Object3D, x: number, y: number, z: number, r: () => number, frucht: THREE.Material[], kipp = 0, ry = 0): void {
  const m = am(); const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.set(kipp, ry, 0); g.add(gr);
  kasten(gr, 0, 0, 0, 0.6, 0.2, 0.4, m.rohholz);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const f = new THREE.Mesh(FRUCHT, frucht[Math.floor(r() * frucht.length)]!); f.scale.setScalar(0.062 + r() * 0.012);
    f.position.set(-0.21 + i * 0.14 + (r() - 0.5) * 0.02, 0.21 + r() * 0.02, -0.12 + j * 0.12); f.userData.cast = false; gr.add(f);
  }
}

/** Sitzbank aus Latten; lehne = Seite der Rückenlehne. */
export function bank(g: THREE.Object3D, f: Furniture, lehne: 'N' | 'S' | null): void {
  const m = am(); const l = f.x1 - f.x0, t = f.z1 - f.z0, x = (f.x0 + f.x1) / 2, sitz = 0.45;
  const n = 3, lb = t / n;
  for (let i = 0; i < n; i++) kasten(g, x, sitz - 0.04, f.z0 + lb * (i + 0.5), l, 0.04, lb - 0.02, m.holz);
  for (const sx of [f.x0 + 0.12, f.x1 - 0.12]) { kasten(g, sx, 0, f.z0 + 0.05, 0.05, sitz - 0.04, 0.05, m.eisen); kasten(g, sx, 0, f.z1 - 0.05, 0.05, sitz - 0.04, 0.05, m.eisen); kasten(g, sx, sitz - 0.09, (f.z0 + f.z1) / 2, 0.05, 0.05, t, m.eisen); }
  if (lehne) {
    const z = lehne === 'S' ? f.z1 - 0.03 : f.z0 + 0.03;
    for (const y of [0.58, 0.72]) kasten(g, x, y, z, l, 0.1, 0.03, m.holz);
    for (const sx of [f.x0 + 0.12, f.x1 - 0.12]) kasten(g, sx, sitz, z + (lehne === 'S' ? 0.03 : -0.03), 0.05, 0.4, 0.03, m.eisen);
  }
}

const REIFEN = new THREE.TorusGeometry(0.33, 0.02, 5, 14);
/** Fahrrad (schwarz, brauner Sattel). ry = Fahrtrichtung, neig = seitliche Neigung zum Anlehnen. */
export function fahrrad(g: THREE.Object3D, x: number, y: number, z: number, ry: number, neig: number): void {
  const m = am(); const b = new THREE.Group(); b.rotation.order = 'YXZ'; b.position.set(x, y, z); b.rotation.set(neig, ry, 0); g.add(b);
  for (const wx of [-0.52, 0.52]) { const w = new THREE.Mesh(REIFEN, m.eisen); w.position.set(wx, 0.35, 0); b.add(w); stab(b, wx, 0.05, 0, wx, 0.65, 0, 0.012, m.stahl); stab(b, wx - 0.3, 0.35, 0, wx + 0.3, 0.35, 0, 0.012, m.stahl); }
  const d = 0.032;
  stab(b, -0.08, 0.33, 0, -0.2, 0.86, 0, d, m.eisen); stab(b, -0.17, 0.78, 0, 0.36, 0.82, 0, d, m.eisen); stab(b, -0.08, 0.33, 0, 0.36, 0.78, 0, d, m.eisen);
  stab(b, -0.08, 0.33, 0, -0.52, 0.35, 0, d * 0.8, m.eisen); stab(b, -0.18, 0.8, 0, -0.52, 0.35, 0, d * 0.7, m.eisen);
  stab(b, 0.34, 0.95, 0, 0.52, 0.35, 0, d, m.eisen); stab(b, 0.33, 0.97, -0.26, 0.33, 0.97, 0.26, 0.026, m.eisen);
  kasten(b, -0.22, 0.87, 0, 0.26, 0.05, 0.13, m.sattel);
}

const KRONE: THREE.BufferGeometry[] = [];
function kronenGeo(i: number): THREE.BufferGeometry {
  if (!KRONE.length) for (let k = 0; k < 3; k++) {
    const geo = new THREE.SphereGeometry(1, 14, 10); const p = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let v = 0; v < p.count; v++) { const x = p.getX(v), y = p.getY(v), z = p.getZ(v); const n = 1 + 0.13 * Math.sin(x * 5.1 + k * 2) * Math.cos(y * 4.3 + z * 3.7 + k) + 0.06 * Math.sin(x * 11 + z * 9 + k) * Math.sin(y * 10 + k * 3); p.setXYZ(v, x * n, y * n * 0.82, z * n); }
    geo.computeVertexNormals(); KRONE.push(geo);
  }
  return KRONE[i % 3]!;
}
/** Laubbaum: Stamm (wahlweise geneigt) und Krone aus Klumpen in drei Tönen. */
export function baum(g: THREE.Object3D, x: number, z: number, o: { h: number; r: number; kr: number; n: number; neig?: number; saat: number }): void {
  const m = am(); const r = rng(o.saat); const ne = o.neig ?? 0; const tx = x + Math.sin(ne) * o.h, ty = Math.cos(ne) * o.h;
  const st = new THREE.Mesh(new THREE.CylinderGeometry(o.r * 0.62, o.r, o.h + 0.3, 8), m.stamm); st.position.set((x + tx) / 2, ty / 2, z); st.rotation.z = -ne; g.add(st);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + r(), l = o.kr * 0.75; stab(g, tx, ty - 0.3, z, tx + Math.cos(a) * l, ty + o.kr * 0.55, z + Math.sin(a) * l, o.r * 0.55, m.stamm); }
  for (let i = 0; i < o.n; i++) {
    const a = (i / (o.n - 1)) * Math.PI * 2 + r() * 0.5, mid = i === o.n - 1; const d = mid ? 0 : o.kr * (0.5 + r() * 0.2), rad = o.kr * (mid ? 0.72 : 0.5 + r() * 0.16);
    const me = new THREE.Mesh(kronenGeo(i), m.laub[mid ? 0 : i % 3]!); me.position.set(tx + Math.cos(a) * d, ty + o.kr * (mid ? 1.05 : 0.5 + r() * 0.35), z + Math.sin(a) * d);
    me.scale.setScalar(rad); me.rotation.y = r() * 6; me.userData.cast = false; g.add(me);
  }
}

export function laterne(ctx: BauCtx, x: number, z: number): void {
  const m = am(); const g = ctx.roh; const zy = (r0: number, r1: number, y0: number, y1: number, seg: number, mm: THREE.Material) => {
    const me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg), mm); me.position.set(x, (y0 + y1) / 2, z); g.add(me); return me;
  };
  zy(0.13, 0.1, 0, 0.8, 8, m.eisen); zy(0.07, 0.05, 0.8, 4.9, 6, m.eisen); zy(0.1, 0.1, 4.9, 5.0, 6, m.eisen);
  zy(0.12, 0.19, 5.0, 5.42, 6, m.lampe).userData.cast = false; zy(0.23, 0.04, 5.42, 5.6, 6, m.eisen); zy(0.03, 0.02, 5.6, 5.75, 4, m.eisen);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; stab(g, x + Math.cos(a) * 0.125, 5.0, z + Math.sin(a) * 0.125, x + Math.cos(a) * 0.195, 5.42, z + Math.sin(a) * 0.195, 0.018, m.eisen); }
  const k = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), m.kegel); k.rotation.x = -Math.PI / 2; k.position.set(x, 0.022, z); k.userData.cast = false; k.userData.receive = false; g.add(k);
  ctx.lichter.push({ x, z: z + 0.4, laden: false });
}

export function haltestelle(g: THREE.Object3D, x: number, z: number, linie: SchildId = 'linie'): void {
  const m = am(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 6), m.eisen); p.position.set(x, 1.4, z); g.add(p);
  for (const s of ['O', 'W'] as const) {
    flaeche(g, s, x, z - 0.6, z - 0.06, 2.24, 2.78, 0.012, m.schild, schildUV('halt'));
    flaeche(g, s, x, z - 0.6, z - 0.06, 1.9, 2.17, 0.012, m.schild, schildUV(linie));
  }
  kasten(g, x, 1.9, z - 0.33, 0.016, 0.27, 0.54, m.eisen);
}

export function bauende(ctx: BauCtx, x: number, r: () => number, seite?: -1 | 1): void {
  const m = am(); const g = ctx.roh; const aus = seite ?? (x < 0 ? -1 : 1); const S = B.strasse; const n = 5, l = (S.z1 - S.z0) / n;
  for (let i = 0; i < n; i++) {
    const z0 = S.z0 + i * l + 0.05, z1 = z0 + l - 0.1, zm = (z0 + z1) / 2;
    const netz = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, 1.85), m.zaun); netz.rotation.y = Math.PI / 2; netz.position.set(x, 1.075, zm);
    (netz.geometry.getAttribute('uv') as THREE.BufferAttribute).set([0, 5, 10, 5, 0, 0, 10, 0]); netz.userData.cast = false; g.add(netz);
    for (const y of [0.15, 2.0]) stab(g, x, y, z0, x, y, z1, 0.04, m.stahl);
    for (const z of [z0, z1]) { stab(g, x, 0.1, z, x, 2.0, z, 0.04, m.stahl); }
    kasten(g, x, 0, z0 + 0.25, 0.24, 0.12, 0.6, m.beton); kasten(g, x, 0, z1 - 0.25, 0.24, 0.12, 0.6, m.beton);
  }
  for (const z of [1.2, 4.6, 9.4, 14.2]) {
    const bx = x - aus * 0.75; kasten(g, bx, 0, z, 0.4, 0.1, 0.3, m.rille); kasten(g, bx, 0.1, z, 0.03, 1.1, 0.26, m.rahmen);
    flaeche(g, aus < 0 ? 'O' : 'W', bx, z - 0.125, z + 0.125, 0.2, 1.2, 0.017, m.schild, schildUV('bake'));
    kasten(g, bx, 1.2, z, 0.08, 0.1, 0.1, m.lampe).userData.cast = false;
  }
  kasten(g, x - aus * 0.04, 1.02, 2.3, 0.03, 0.78, 1.08, m.rahmen);
  flaeche(g, aus < 0 ? 'O' : 'W', x - aus * 0.04, 1.8, 2.8, 1.06, 1.76, 0.017, m.schild, schildUV('bau'));
  // dahinter: aufgerissener Belag, Schotterhaufen, Palette mit Steinen
  boden(g, x + (aus > 0 ? 0.3 : -7), x + (aus > 0 ? 7 : -0.3), 0.3, 12.3, 0.006, m.asphalt);
  const haufen = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.3, 9), m.beton); haufen.position.set(x + aus * 3.2, 0.65, 3.2 + r()); g.add(haufen);
  kasten(g, x + aus * 2.6, 0, 9.4, 1.2, 0.14, 0.8, m.rohholz, 0.3); kasten(g, x + aus * 2.6, 0.14, 9.4, 1.0, 0.5, 0.7, m.granit, 0.3);
}

/** Baut die Straße in ctx.roh. */
export function bauStrasse(ctx: BauCtx): void {
  const m = am(); const g = ctx.roh; const r = rng(77); const G = B.gehweg, GB = B.gleisbett, K = B.kai;
  boden(g, -WEIT, WEIT, 0.1, 4.0, 0, m.gehweg, 2.4);
  boden(g, -WEIT, WEIT, 4.0, 4.3, 0, m.granit);
  boden(g, -WEIT, WEIT, 4.3, GB.z1, 0, m.klein, 1.0);
  boden(g, -WEIT, WEIT, G.z1 - 0.06, G.z1 + 0.06, 0.003, m.granit);
  boden(g, -WEIT, WEIT, K.z0, K.z1 - 0.2, 0, m.gehweg, 2.4);
  boden(g, -WEIT, WEIT, K.z0 - 0.08, K.z0 + 0.08, 0.003, m.granit);
  for (const paar of B.gleise) for (let i = 0; i < 2; i++) {
    const z = paar[i]!; kasten(g, 0, 0, z, WEIT * 2, 0.02, 0.07, m.stahl).userData.cast = false;
    boden(g, -WEIT, WEIT, z + (i ? -0.085 : 0.035), z + (i ? -0.035 : 0.085), 0.004, m.rille);
  }
  // Kaikante mit Pollern
  kasten(g, 0, -2.2, K.z1, WEIT * 2, 2.6, 0.4, m.granit);
  for (let x = -60; x <= 60; x += 6) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.6, 8), m.eisen); p.position.set(x, 0.7, K.z1); g.add(p);
    const kk = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), m.eisen); kk.position.set(x, 1.0, K.z1); kk.scale.y = 0.6; g.add(kk);
  }
  // Möbel an den Plätzen aus dem Bauplan
  for (const f of FURNITURE) {
    const c = mitte(f);
    if (f.art === 'laterne') laterne(ctx, c.x, c.z);
    else if (f.art === 'strassenbaum') {
      baum(g, c.x, c.z, { h: 3.6, r: 0.24, kr: 2.6, n: 7, saat: Math.round(c.x * 13) + 400 });
      const rost = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.8, 16), m.eisen); rost.rotation.x = -Math.PI / 2; rost.position.set(c.x, 0.012, c.z); rost.userData.cast = false; g.add(rost);
      ctx.flecken.push([c.x - 3.5, c.x + 7.5, 0.15, 6.4]);
    } else if (f.art === 'haltestellenschild') haltestelle(g, c.x, c.z);
    else if (f.art === 'bank' && f.z0 > 0) bank(g, f, null);
    else if (f.art === 'obstkisten') {
      const sorten = [[m.rot, m.rot, m.gelb], [m.gelb, m.laub[0]], [m.orange, m.orange, m.gelb]];
      for (let i = 0; i < 3; i++) {
        const x = f.x0 + 0.33 + i * ((f.x1 - f.x0 - 0.66) / 2);
        kasten(g, x, 0, c.z, 0.6, 0.3, 0.42, m.kiste); kasten(g, x, 0.3, c.z, 0.6, 0.3, 0.42, m.kiste);
        obstkiste(g, x, 0.63, c.z + 0.02, r, sorten[i]!, 0.2);
      }
    }
  }
  // Fahrrad an der Hauswand neben der Haustür (Detail 1)
  fahrrad(g, 11.35, 0, 0.42, 0.06, -0.2);
  // Oberleitung: Masten am Rand des Gleisbetts, Ausleger über beide Gleise, zwei Fahrdrähte
  for (const x of [-48, -24, 0, 24, 48]) {
    const z = G.z1 - 0.25; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7, 6), m.eisen); p.position.set(x, 3.5, z); g.add(p);
    stab(g, x, 6.45, z, x, 6.45, 11.9, 0.06, m.eisen); stab(g, x, 6.95, z, x, 6.47, 9.4, 0.03, m.eisen);
    for (const gl of B.gleise) { const zm = (gl[0] + gl[1]) / 2; stab(g, x, 6.45, zm, x, 5.76, zm, 0.02, m.eisen); }
  }
  for (const gl of B.gleise) { const zm = (gl[0] + gl[1]) / 2; kasten(g, 0, 5.74, zm, WEIT * 2, 0.022, 0.022, m.eisen).userData.cast = false; }
  bauende(ctx, B.strasse.x0, r); bauende(ctx, B.strasse.x1, r);
  // warmer Schein vor den Schaufenstern
  for (const x of [1.65, 6.35, 4]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.6), m.schein); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.02, 1.9); s.userData.cast = false; s.userData.receive = false; g.add(s); }
}

/** Blätterschatten: ein Mesh für alle Flächen, zum Rand hin ausgeblendet (Deckkraft je Eckpunkt), Textur über die Welt gekachelt. */
export function laubschatten(flecken: ReadonlyArray<readonly [number, number, number, number]>): THREE.Mesh {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = []; const nx = 8, nz = 6;
  for (const [x0, x1, z0, z1] of flecken) {
    const base = pos.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; pos.push(x, 0.016, z); uv.push(x / 5.5, z / 5.5);
      const a = Math.min(1, Math.min(i, nx - i) / 2) * Math.min(1, Math.min(j, nz - j) / 1.5); col.push(1, 1, 1, a);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); geo.setIndex(idx); geo.computeVertexNormals();
  const me = new THREE.Mesh(geo, am().schatten); me.name = 'laubschatten'; me.renderOrder = 2; me.userData.keep = true; return me;
}

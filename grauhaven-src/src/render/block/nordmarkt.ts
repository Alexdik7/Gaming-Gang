/**
 * NORDMARKT (Etappe 2): eigener Stadtteil 300 m östlich der Kiezstraße. Straße mit Gleisen wie in der Kiezstraße, davor
 * der Marktplatz mit grüner Uhr, Café Milchschaum (Fotowand), Markthalle, Bäckerei, Ständen, Bänken und Bäumen.
 * Maße und Plätze kommen aus world/layout.ts (NM, FURNITURE mit „nm_“). Starres wird je Material zusammengefasst.
 */
import * as THREE from 'three';
import { bake, rng, std } from '../kit';
import type { FrameCtx } from '../../app/contracts';
import type { GameState } from '../../domain/types';
import { B, FURNITURE, NM, POINTS, type Furniture } from '../../world/layout';
import { am, type SchildId } from './aussen-material';
import { fenster, flaeche, gesims, quader, schildUV, stab, viereck, type BauCtx, type Seite } from './fassade';
import { bank, bauende, baum, boden, haltestelle, kasten, laterne, laubschatten, obstkiste } from './strasse';
import { einheitlich, lichtstreifen } from './aussen';

export interface NordmarktApi { readonly root: THREE.Group; update(dt: number, f: FrameCtx): void; sync(s: GameState): void }

export interface HausStil { wand: THREE.Material; wuv: number; etagen: number; kasten?: boolean; dunkel?: number }

/** Hauskörper mit flachem Schieferdach. */
export function koerper(g: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, h: number, wand: THREE.Material, wuv: number): void {
  const m = am();
  const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), wand); b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.userData.wuv = wuv; g.add(b);
  const d = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.5, 0.22, z1 - z0 + 0.5), m.schiefer); d.position.set((x0 + x1) / 2, h + 0.11, (z0 + z1) / 2); g.add(d);
  const a = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 1.6, 1.5, z1 - z0 - 1.6), m.schiefer); a.position.set((x0 + x1) / 2, h + 0.95, (z0 + z1) / 2); g.add(a);
}
/** Fensterreihen auf einer Wandfläche. frei = Abschnitte im Erdgeschoss ohne Fenster [u0, u1]. */
export function fassade(g: THREE.Object3D, s: Seite, c: number, u0: number, u1: number, st: HausStil, r: () => number, frei: ReadonlyArray<readonly [number, number]> = []): void {
  const m = am(); const n = Math.max(1, Math.round((u1 - u0) / 3.2)); const schritt = (u1 - u0) / n;
  for (let e = 0; e < st.etagen; e++) for (let i = 0; i < n; i++) {
    const u = u0 + schritt * (i + 0.5);
    if (e === 0 && frei.some(f => u > f[0] - 0.9 && u < f[1] + 0.9)) continue;
    fenster(g, s, c, u, e * 3 + (e === 0 ? 0.85 : 0.9), { h: e === 0 ? 1.85 : 1.7, tWand: 0.002, r, dunkel: st.dunkel ?? 0.4, kasten: !!st.kasten && e > 0 });
  }
  quader(g, s, c, u0, u1, 0, 0.5, 0.002, 0.04, m.sockel);
  for (let e = 1; e < st.etagen; e++) gesims(g, s, c, u0, u1, e * 3 - 0.13, e * 3 + 0.02, 0.002, 0.1, m.sandstein);
  gesims(g, s, c, u0, u1, st.etagen * 3 - 0.3, st.etagen * 3, 0.002, 0.24, m.sandstein);
}
/** Ladentür mit Glasfeld und Sandsteinrahmen. */
export function tuer(g: THREE.Object3D, s: Seite, c: number, u: number, b = 1.1): void {
  const m = am();
  quader(g, s, c, u - b / 2, u + b / 2, 0, 2.2, 0.002, 0.035, m.holzwerk);
  flaeche(g, s, c, u - b / 2 + 0.14, u + b / 2 - 0.14, 0.95, 2.0, 0.04, m.glasAus, [0, 0.1, 0.25, 0.9]);
  quader(g, s, c, u - b / 2 + 0.1, u + b / 2 - 0.1, 0.12, 0.8, 0.035, 0.05, m.kassette);
  quader(g, s, c, u - b / 2 - 0.14, u - b / 2, 0, 2.5, 0.002, 0.07, m.sandstein); quader(g, s, c, u + b / 2, u + b / 2 + 0.14, 0, 2.5, 0.002, 0.07, m.sandstein);
  quader(g, s, c, u - b / 2 - 0.2, u + b / 2 + 0.2, 2.5, 2.66, 0.002, 0.1, m.sandstein);
  quader(g, s, c, u + b / 2 - 0.2, u + b / 2 - 0.14, 1.0, 1.16, 0.04, 0.09, m.messing);
}
/** Schaufenster mit Rahmen. */
export function schau(g: THREE.Object3D, s: Seite, c: number, u0: number, u1: number, v0 = 0.6, v1 = 2.4): void {
  const m = am();
  flaeche(g, s, c, u0, u1, v0, v1, 0.004, m.glas[1]!, [0.25, 0, 0.5, 1]);
  quader(g, s, c, u0 - 0.1, u1 + 0.1, v0 - 0.1, v0, 0.002, 0.12, m.sandstein); quader(g, s, c, u0 - 0.1, u1 + 0.1, v1, v1 + 0.1, 0.002, 0.07, m.rahmenGruen);
  quader(g, s, c, u0 - 0.1, u0, v0, v1, 0.002, 0.07, m.rahmenGruen); quader(g, s, c, u1, u1 + 0.1, v0, v1, 0.002, 0.07, m.rahmenGruen);
  quader(g, s, c, (u0 + u1) / 2 - 0.03, (u0 + u1) / 2 + 0.03, v0, v1, 0.004, 0.05, m.rahmenGruen);
}
function schildAn(g: THREE.Object3D, id: SchildId, s: Seite, c: number, u0: number, u1: number, v0: number, v1: number): void {
  const m = am(); quader(g, s, c, u0 - 0.06, u1 + 0.06, v0 - 0.06, v1 + 0.06, 0.002, 0.05, m.eisen);
  flaeche(g, s, c, u0, u1, v0, v1, 0.056, m.schild, schildUV(id));
}
/** Markise über einer Südfront (fällt nach Süden ab). */
export function markise(g: THREE.Object3D, x0: number, x1: number, z: number, y: number, tief: number): void {
  const m = am();
  const me = viereck(g, [x0, y - 0.55, z + tief, x1, y - 0.55, z + tief, x1, y, z + 0.05, x0, y, z + 0.05], m.markise);
  const uv = me.geometry.getAttribute('uv') as THREE.BufferAttribute | undefined; const n = Math.round((x1 - x0) / 0.8);
  if (uv) for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * n);
  for (const x of [x0 + 0.05, x1 - 0.05]) stab(g, x, y - 0.55, z + tief, x, y - 0.1, z + 0.05, 0.025, m.eisen);
}
export function stand(g: THREE.Object3D, f: Furniture, r: () => number, i: number): void {
  const m = am(); const x = (f.x0 + f.x1) / 2, z = (f.z0 + f.z1) / 2, l = f.x1 - f.x0, t = f.z1 - f.z0;
  kasten(g, x, 0.78, z, l, 0.06, t, m.rohholz); kasten(g, x, 0.1, z, l - 0.2, 0.68, t - 0.2, m.kiste);
  for (const px of [f.x0 + 0.06, f.x1 - 0.06]) for (const pz of [f.z0 + 0.06, f.z1 - 0.06]) stab(g, px, 0, pz, px, pz < z ? 2.5 : 2.15, pz, 0.05, m.rohholz);
  const dach = viereck(g, [f.x0 - 0.25, 2.1, f.z1 + 0.35, f.x1 + 0.25, 2.1, f.z1 + 0.35, f.x1 + 0.25, 2.56, f.z0 - 0.2, f.x0 - 0.25, 2.56, f.z0 - 0.2], m.markise);
  const uv = dach.geometry.getAttribute('uv') as THREE.BufferAttribute | undefined; if (uv) for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * 4);
  const sorten = [[m.rot, m.rot, m.gelb], [m.orange, m.gelb], [m.laub[0], m.laub[1]], [m.gelb, m.orange, m.rot]];
  for (let k = 0; k < 3; k++) obstkiste(g, f.x0 + 0.55 + k * ((l - 1.1) / 2), 0.84, z + 0.05, r, sorten[(i + k) % 4]!, 0.18);
}
function tisch(g: THREE.Object3D, f: Furniture): void {
  const m = am(); const x = (f.x0 + f.x1) / 2, z = (f.z0 + f.z1) / 2;
  const zy = (r: number, y0: number, y1: number, mm: THREE.Material, dx = 0, dz = 0) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 10), mm); me.position.set(x + dx, (y0 + y1) / 2, z + dz); g.add(me); };
  zy(0.36, 0.71, 0.75, m.rahmen); zy(0.035, 0.03, 0.71, m.eisen); zy(0.2, 0, 0.03, m.eisen);
  for (const dx of [-0.62, 0.62]) { zy(0.17, 0.43, 0.47, m.holz, dx, 0.12); zy(0.02, 0, 0.43, m.eisen, dx, 0.12); }
}

export function buildNordmarkt(): NordmarktApi {
  const m = am(); const root = new THREE.Group(); root.name = 'nordmarkt';
  const ctx: BauCtx = { roh: new THREE.Group(), dach: new THREE.Group(), kette: new THREE.Group(), lichter: [], flecken: [] };
  const g = ctx.roh; const r = rng(311);
  const S = NM.strasse, P = NM.platz; const W0 = S.x0 - 14, W1 = S.x1 + 14;

  /* ---------------- Boden: Gehweg, Gleise, Platz ---------------- */
  boden(g, W0, W1, 0.1, 4.0, 0, m.gehweg, 2.4);
  boden(g, W0, W1, 4.0, 4.3, 0, m.granit);
  boden(g, W0, W1, 4.3, 12.5, 0, m.klein, 1.0);
  for (const paar of B.gleise) for (let i = 0; i < 2; i++) {
    const z = paar[i]!; kasten(g, (W0 + W1) / 2, 0, z, W1 - W0, 0.02, 0.07, m.stahl).userData.cast = false;
    boden(g, W0, W1, z + (i ? -0.085 : 0.035), z + (i ? -0.035 : 0.085), 0.004, m.rille);
  }
  boden(g, P.x0, P.x1, P.z0, 0.1, 0, m.kopf, 1.6);
  boden(g, P.x0, P.x1, -0.12, 0.12, 0.004, m.granit);
  for (const z of [-8, -16]) boden(g, P.x0, P.x1, z - 0.12, z + 0.12, 0.004, m.granit);
  for (const x of [290, 310]) boden(g, x - 0.12, x + 0.12, P.z0, 0, 0.004, m.granit);
  // Oberleitung
  for (const x of [276, 300, 324]) {
    const z = 6.25; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7, 6), m.eisen); p.position.set(x, 3.5, z); g.add(p);
    stab(g, x, 6.45, z, x, 6.45, 11.9, 0.06, m.eisen);
    for (const gl of B.gleise) { const zm = (gl[0] + gl[1]) / 2; stab(g, x, 6.45, zm, x, 5.76, zm, 0.02, m.eisen); }
  }
  for (const gl of B.gleise) { const zm = (gl[0] + gl[1]) / 2; kasten(g, (W0 + W1) / 2, 5.74, zm, W1 - W0, 0.022, 0.022, m.eisen).userData.cast = false; }
  // Parkmauer südlich der Gleise, dahinter Bäume
  kasten(g, (W0 + W1) / 2, 0, 12.7, W1 - W0, 2.0, 0.4, m.ziegelHof).userData.wuv = 1.2;
  kasten(g, (W0 + W1) / 2, 2.0, 12.7, W1 - W0, 0.12, 0.52, m.sandstein);
  boden(g, W0, W1, 12.9, 30, 0, m.rasen, 4);
  for (let i = 0; i < 7; i++) baum(g, W0 + 8 + i * 13.5 + r() * 3, 16.5 + r() * 5, { h: 4.2 + r() * 1.5, r: 0.3, kr: 3.2 + r(), n: 7, saat: 900 + i });
  bauende(ctx, S.x0, r, -1); bauende(ctx, S.x1, r, 1);

  /* ---------------- Häuser ---------------- */
  // Westblock (Bäckerei zum Platz), Ostblock, Café-Haus, Markthalle
  koerper(g, W0, P.x0, P.z0 - 14, 0, 12, m.putzHell, 3);
  fassade(g, 'S', 0, W0, P.x0, { wand: m.putzHell, wuv: 3, etagen: 4, kasten: true }, r);
  const bz = NM.baeckerei.z;
  fassade(g, 'O', P.x0, P.z0, 0, { wand: m.putzHell, wuv: 3, etagen: 4, kasten: true }, r, [[bz - 3.4, bz + 1.2]]);
  tuer(g, 'O', P.x0, bz); schau(g, 'O', P.x0, bz - 3.6, bz - 1.0); schildAn(g, 'baecker', 'O', P.x0, bz - 3.4, bz + 0.8, 2.75, 3.4);
  koerper(g, P.x1, W1, P.z0 - 14, 0, 12, m.ziegel, 1.2);
  fassade(g, 'S', 0, P.x1, W1, { wand: m.ziegel, wuv: 1.2, etagen: 4 }, r);
  fassade(g, 'W', P.x1, P.z0, 0, { wand: m.ziegel, wuv: 1.2, etagen: 4, dunkel: 0.5 }, r);
  const C = NM.cafe, Hl = NM.halle;
  koerper(g, P.x0, C.x1, P.z0 - 12, P.z0, 9, m.putzGelb, 3);
  fassade(g, 'S', P.z0, P.x0, C.x1, { wand: m.putzGelb, wuv: 3, etagen: 3, kasten: true, dunkel: 0.2 }, r, [[C.x0 - 3, C.x1]]);
  // Café Milchschaum: Tür, zwei Schaufenster, Fotowand, Schild, Markise, Terrasse
  tuer(g, 'S', P.z0, C.tuer, 1.2);
  schau(g, 'S', P.z0, C.x0 + 1.6, C.tuer - 1.2); schau(g, 'S', P.z0, C.wand + 1.6, C.x1 - 0.8);
  schildAn(g, 'fotowand', 'S', P.z0, C.wand - 1.05, C.wand + 1.05, 1.05, 1.85);
  schildAn(g, 'cafe', 'S', P.z0, C.tuer - 3.1, C.tuer + 3.1, 3.3, 4.7);
  markise(g, C.x0 + 1.0, C.x1 - 0.4, P.z0, 3.1, 2.3);
  for (const x of [C.tuer - 1.4, C.tuer + 1.4]) { kasten(g, x, 0, P.z0 + 0.45, 0.5, 0.5, 0.5, m.sattel); for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + r() * 0.08, 0), m.laub[i % 3]!); k.position.set(x + (r() - 0.5) * 0.3, 0.62 + r() * 0.2, P.z0 + 0.45 + (r() - 0.5) * 0.3); g.add(k); } }
  // Markthalle: Backsteinhalle mit Giebel, hohem Tor und Rundfenster
  koerper(g, C.x1, P.x1, P.z0 - 14, P.z0, 7.5, m.ziegelHof, 1.2);
  const tx = Hl.tor;
  for (const dx of [-6.4, -3.9, 3.9, 6.4]) { quader(g, 'S', P.z0, tx + dx - 0.75, tx + dx + 0.75, 1.2, 5.2, 0.002, 0.05, m.sandstein); flaeche(g, 'S', P.z0, tx + dx - 0.6, tx + dx + 0.6, 1.35, 5.05, 0.056, m.glasAus, [0, 0, 0.25, 1]); for (const v of [2.5, 3.8]) quader(g, 'S', P.z0, tx + dx - 0.6, tx + dx + 0.6, v, v + 0.06, 0.056, 0.08, m.eisen); }
  quader(g, 'S', P.z0, tx - 2.0, tx + 2.0, 0, 4.2, 0.002, 0.06, m.sandstein);
  quader(g, 'S', P.z0, tx - 1.7, tx - 0.02, 0, 3.9, 0.06, 0.1, m.rahmenGruen); quader(g, 'S', P.z0, tx + 0.02, tx + 1.7, 0, 3.9, 0.06, 0.1, m.rahmenGruen);
  for (const dx of [-0.86, 0.86]) for (const v of [0.3, 1.5, 2.7]) quader(g, 'S', P.z0, tx + dx - 0.62, tx + dx + 0.62, v, v + 0.95, 0.1, 0.115, m.holzwerk);
  quader(g, 'S', P.z0, tx - 0.2, tx + 0.2, 1.6, 1.7, 0.1, 0.15, m.messing);
  schildAn(g, 'halle', 'S', P.z0, tx - 2.4, tx + 2.4, 4.6, 6.2);
  quader(g, 'S', P.z0, C.x1, P.x1, 0, 0.6, 0.002, 0.05, m.sockel);
  gesims(g, 'S', P.z0, C.x1, P.x1, 7.2, 7.5, 0.002, 0.24, m.sandstein);
  viereck(g, [tx - 5, 7.72, P.z0 + 0.01, tx + 5, 7.72, P.z0 + 0.01, tx, 10.4, P.z0 + 0.01], m.ziegelHof, 1.2);
  const rund = new THREE.Mesh(new THREE.CircleGeometry(0.75, 20), m.glasAus); rund.position.set(tx, 8.5, P.z0 + 0.03); rund.userData.cast = false; g.add(rund);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 20), m.sandstein); ring.position.set(tx, 8.5, P.z0 + 0.035); ring.userData.cast = false; g.add(ring);
  // Häuser hinter den Baustellen
  koerper(g, W0 - 14, W0, -14, 0, 9, m.putzGelb, 3); koerper(g, W1, W1 + 14, -14, 0, 9, m.putzHell, 3);

  /* ---------------- Möbel aus dem Bauplan ---------------- */
  let standNr = 0; const U = NM.uhr;
  for (const f of FURNITURE) {
    if (!f.art.startsWith('nm_')) continue;
    const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
    if (f.art === 'nm_laterne') laterne(ctx, cx, cz);
    else if (f.art === 'nm_baum') {
      baum(g, cx, cz, { h: 3.8, r: 0.25, kr: 2.7, n: 7, saat: Math.round(cx * 7) });
      const rost = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.85, 16), m.eisen); rost.rotation.x = -Math.PI / 2; rost.position.set(cx, 0.012, cz); rost.userData.cast = false; g.add(rost);
      ctx.flecken.push([cx - 4, cx + 5, cz - 3.2, Math.min(cz + 3.2, 3.8)]);
    } else if (f.art === 'nm_bank') bank(g, f, 'S');
    else if (f.art === 'nm_stand') stand(g, f, r, standNr++);
    else if (f.art === 'nm_tisch') tisch(g, f);
    else if (f.art === 'nm_halt') haltestelle(g, cx, cz, 'linieNord');
  }
  // Grüne Uhr: Sockel, Säule, Kopf mit zwei Zifferblättern (Zeiger folgen der Spielzeit)
  const zy = (r0: number, r1: number, y0: number, y1: number, mm: THREE.Material, seg = 10) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg), mm); me.position.set(U.x, (y0 + y1) / 2, U.z); g.add(me); };
  zy(0.42, 0.34, 0, 0.5, m.rahmenGruen); zy(0.2, 0.15, 0.5, 1.2, m.rahmenGruen); zy(0.11, 0.09, 1.2, 3.9, m.rahmenGruen, 8); zy(0.17, 0.12, 3.9, 4.05, m.messing);
  kasten(g, U.x, 4.05, U.z, 1.0, 1.0, 0.34, m.rahmenGruen); kasten(g, U.x, 5.05, U.z, 1.14, 0.1, 0.46, m.rahmenGruen); zy(0.05, 0.02, 5.15, 5.5, m.messing, 6);
  const ringB = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.5, 28), m.granit); ringB.rotation.x = -Math.PI / 2; ringB.position.set(U.x, 0.008, U.z); ringB.userData.cast = false; g.add(ringB);

  const nie = new Set<THREE.Material>([m.gehweg, m.klein, m.kopf, m.asphalt, m.grund, m.rasen, m.kegel, m.schein, m.schild, m.schaufenster, m.lampe, m.zaun, m.markise]);
  einheitlich(g, nie);
  root.add(bake(g, 'nordmarkt-starr'));
  root.add(laubschatten(ctx.flecken)); root.add(lichtstreifen(ctx.lichter));

  /* ---------------- Bewegliches: Zeiger, Elses Rahmen ---------------- */
  const blatt = std('nordmarkt:zifferblatt', { color: 0xf3ecd8, rough: 0.6, emissive: 0xffe2a8, emissiveIntensity: 0.0 });
  const zeigerM = std('nordmarkt:zeiger', { color: 0x1c2420, rough: 0.5 });
  const zeiger: Array<{ st: THREE.Group; mi: THREE.Group; s: number }> = [];
  for (const s of [1, -1]) {
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), blatt); face.position.set(U.x, 4.55, U.z + s * 0.172); if (s < 0) face.rotation.y = Math.PI; root.add(face);
    const mk = (l: number, b: number) => { const p = new THREE.Group(); p.position.set(U.x, 4.55, U.z + s * 0.18); const z = new THREE.Mesh(new THREE.BoxGeometry(b, l, 0.01), zeigerM); z.position.y = l / 2 - 0.04; p.add(z); root.add(p); return p; };
    zeiger.push({ st: mk(0.24, 0.045), mi: mk(0.36, 0.03), s });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; const t = new THREE.Mesh(new THREE.BoxGeometry(0.02, i % 3 ? 0.04 : 0.08, 0.004), zeigerM); t.position.set(U.x + Math.sin(a) * 0.36 * s, 4.55 + Math.cos(a) * 0.36, U.z + s * 0.176); t.rotation.z = -a * s; root.add(t); }
  }
  const fw = POINTS['p:fotowand']!;
  const rahmen = new THREE.Group(); rahmen.position.set(fw.x, 1.45, P.z0 + 0.075);
  const rr = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.03), std('nordmarkt:rahmen', { color: 0xb8862f, rough: 0.45, metal: 0.4 })); rahmen.add(rr);
  const bild = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), std('nordmarkt:bild', { color: 0xd9c7a2, rough: 0.8 })); bild.position.z = 0.017; rahmen.add(bild);
  rahmen.visible = false; root.add(rahmen);
  let letzte = -1;

  return {
    root,
    update(_dt: number, f: FrameCtx): void {
      if (!root.visible) return;
      const mi = Math.floor(f.minute);
      if (mi !== letzte) {
        letzte = mi; const am2 = (mi % 60) / 60 * Math.PI * 2, ah = ((mi / 60) % 12) / 12 * Math.PI * 2;
        for (const z of zeiger) { z.mi.rotation.z = -am2 * z.s; z.st.rotation.z = -ah * z.s; }
      }
      blatt.emissiveIntensity = 0.55 * (f.glow < 0 ? 0 : f.glow > 1 ? 1 : f.glow);
      rahmen.visible = f.state.flags['rahmenHaengt'] === true;
    },
    sync(_s: GameState): void { /* folgt dem Bild-Kontext */ },
  };
}

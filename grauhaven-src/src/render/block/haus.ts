/**
 * Häuser der Kiezstraße von außen: Eck 24 (Backstein, Ladenfront, Schild, Markise, Gauben, Westgiebel mit dem
 * Fenster der Dachwohnung, Hofseite) und die Nachbarhäuser als günstige Fassaden mit demselben Fenstermodul.
 * Lage und Maße aus world/layout.ts. Der Dachkörper von Eck 24 liegt in der eigenen Gruppe „dach“.
 */
import * as THREE from 'three';
import { rng } from '../kit';
import { B, DOORS, T } from '../../world/layout';
import { am } from './aussen-material';
import { fenster, flaeche, gaube, gesims, lochwand, quader, schild, umrissWand, viereck, type BauCtx, type Loch } from './fassade';

const A = T / 2;          // halbe Wandstärke: Außenfläche liegt 0,15 vor der Achse
const IN = -A + 0.01;     // Rückseite der Außenschale, knapp vor der Innenfläche des Innenausbaus
const ZW = 1.2;           // Meter je Ziegel-Kachel

const tuer = (id: string) => { const d = DOORS.find(x => x.id === id)!; return { a: d.pos.x - d.width / 2, b: d.pos.x + d.width / 2, h: d.height }; };

function zylinder(g: THREE.Object3D, x: number, y0: number, y1: number, z: number, r: number, m: THREE.Material, seg = 6): THREE.Mesh {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, seg), m); me.position.set(x, (y0 + y1) / 2, z); g.add(me); return me;
}

/** Wandleuchte: Arm, Schirm, leuchtende Birne und Lichtfleck am Boden. Richtung (dx, dz) zeigt von der Wand weg. */
export function wandlampe(ctx: BauCtx, x: number, y: number, z: number, dx: number, dz: number, fleck = 2.2): void {
  const m = am(); const g = ctx.roh; ctx.lichter.push({ x: x + dx * 0.6, z: z + dz * 0.6, laden: false }); const arm = new THREE.Mesh(new THREE.BoxGeometry(dx ? 0.5 : 0.04, 0.04, dz ? 0.5 : 0.04), m.eisen);
  arm.position.set(x + dx * 0.25, y + 0.25, z + dz * 0.25); g.add(arm);
  const px = x + dx * 0.48, pz = z + dz * 0.48;
  const schirm = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 8, 1, true), m.eisen); schirm.position.set(px, y + 0.14, pz); g.add(schirm);
  const birne = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), m.lampe); birne.position.set(px, y + 0.04, pz); birne.userData.cast = false; g.add(birne);
  const k = new THREE.Mesh(new THREE.PlaneGeometry(fleck * 2, fleck * 2), m.kegel); k.rotation.x = -Math.PI / 2; k.position.set(px + dx * 0.3, 0.025, pz + dz * 0.3);
  k.userData.cast = false; k.userData.receive = false; g.add(k);
}

function eck24(ctx: BauCtx): void {
  const g = ctx.roh, dach = ctx.dach;
  const m = am(); const r = rng(2401); const H = B.haus; const tr = H.traufe;
  const lv = tuer('tuer:laden_vorn'), lh = tuer('tuer:laden_hinten'), ht = tuer('tuer:haus');
  const x0 = H.x0 - A, x1 = H.x1 + A, lx1 = B.laden.x1;

  /* ---- Südseite: Ladenfront ---- */
  const sf: Loch[] = [[0.4, 2.9, 0.5, 2.5], [5.1, 7.6, 0.5, 2.5], [lv.a, lv.b, 0, lv.h]];
  lochwand(g, 'S', 0, x0, lx1, 0, 2.8, IN, A, sf, m.holzwerk);
  for (const [a, b] of [[x0, 0.24], [lv.a - 0.2, lv.a], [lv.b, lv.b + 0.2], [lx1 - 0.22, lx1]] as const) quader(g, 'S', 0, a, b, 0, 2.8, A, A + 0.05, m.holzwerk);
  for (const w of [sf[0]!, sf[1]!]) {
    const mi = (w[0] + w[1]) / 2;
    flaeche(g, 'S', 0, w[0], w[1], w[2], w[3], 0.02, m.schaufenster).userData.receive = false;
    quader(g, 'S', 0, mi - 0.03, mi + 0.03, w[2], w[3], -0.02, 0.07, m.holzwerk);
    quader(g, 'S', 0, w[0] - 0.06, w[1] + 0.06, w[2] - 0.05, w[2], A, A + 0.1, m.holzwerk);
    quader(g, 'S', 0, w[0] + 0.1, mi - 0.08, 0.09, 0.4, A, A + 0.025, m.kassette); quader(g, 'S', 0, mi + 0.08, w[1] - 0.1, 0.09, 0.4, A, A + 0.025, m.kassette);
    flaeche(g, 'S', 0, w[0], mi - 0.04, 2.56, 2.74, A + 0.004, m.oberlicht); flaeche(g, 'S', 0, mi + 0.04, w[1], 2.56, 2.74, A + 0.004, m.oberlicht);
  }
  flaeche(g, 'S', 0, lv.a + 0.04, lv.b - 0.04, lv.h + 0.08, 2.5, A + 0.004, m.oberlicht);
  // Schildband mit Schild, Gesims darüber
  quader(g, 'S', 0, x0, lx1, 2.8, 3.75, A, A + 0.25, m.holzwerk);
  schild(g, 'eck', 'S', 0, 1.5, 6.5, 2.925, 3.625, A + 0.256);
  gesims(g, 'S', 0, x0 - 0.05, lx1 + 0.12, 3.75, 3.9, A, 0.35, m.sandstein);

  /* ---- Südseite: Hausteil mit Haustür ---- */
  lochwand(g, 'S', 0, lx1, x1, 0, 2.8, IN, A, [[ht.a, ht.b, 0, ht.h]], m.ziegel, ZW);
  quader(g, 'S', 0, lx1, ht.a - 0.14, 0, 0.45, A, A + 0.03, m.sockel); quader(g, 'S', 0, ht.b + 0.14, x1, 0, 0.45, A, A + 0.03, m.sockel);
  quader(g, 'S', 0, ht.a - 0.14, ht.a, 0, 2.62, A, A + 0.05, m.sandstein); quader(g, 'S', 0, ht.b, ht.b + 0.14, 0, 2.62, A, A + 0.05, m.sandstein);
  quader(g, 'S', 0, ht.a - 0.2, ht.b + 0.2, 2.62, 2.8, A, A + 0.08, m.sandstein);
  flaeche(g, 'S', 0, ht.a, ht.b, ht.h + 0.05, 2.6, A + 0.004, m.oberlicht);
  quader(g, 'S', 0, ht.a, ht.b, ht.h, ht.h + 0.05, A - 0.05, A + 0.02, m.holzwerk);
  schild(g, 'klingel', 'S', 0, ht.a - 0.38, ht.a - 0.22, 1.24, 1.48, A + 0.006);
  schild(g, 'nummer', 'S', 0, ht.b + 0.3, ht.b + 0.58, 2.1, 2.38, A + 0.006);
  quader(g, 'S', 0, 8.27, 8.93, 1.07, 2.03, A, A + 0.02, m.holzwerk); schild(g, 'kalle', 'S', 0, 8.3, 8.9, 1.1, 2.0, A + 0.026);

  /* ---- Südseite: Obergeschosse ---- */
  const achsen = [1.5, 4.5, 7.5, 10.5], bruest = [3.95, 6.85];
  const og: Loch[] = []; for (const x of achsen) for (const v of bruest) og.push([x - 0.55, x + 0.55, v, v + 1.75]);
  lochwand(g, 'S', 0, x0, x1, 2.8, tr, IN, A, og, m.ziegel, ZW);
  for (const x of achsen) for (const v of bruest) fenster(g, 'S', 0, x, v, { tWand: A, tGlas: 0.03, kasten: true, r, dunkel: 0.25 });
  gesims(g, 'S', 0, lx1 + 0.12, x1, 2.82, 2.97, A, 0.1, m.sandstein);
  gesims(g, 'S', 0, x0, x1, 5.87, 6.02, A, 0.1, m.sandstein);
  gesims(g, 'S', 0, x0 - 0.3, x1, 9.0, tr, A, 0.3, m.sandstein);
  zylinder(g, 11.9, 0, 9, A + 0.09, 0.06, m.sockel); zylinder(g, lx1 + 0.02, 3.9, 9, A + 0.09, 0.06, m.sockel);

  /* ---- Markise ---- */
  const mk = viereck(g, [-0.2, 2.76, A, 8.2, 2.76, A, 8.2, 2.25, 1.6, -0.2, 2.25, 1.6], m.markise);
  (mk.geometry.getAttribute('uv') as THREE.BufferAttribute).set([0, 0, 14, 0, 14, 1, 0, 1]);
  const vol = viereck(g, [-0.2, 2.03, 1.6, 8.2, 2.03, 1.6, 8.2, 2.25, 1.6, -0.2, 2.25, 1.6], m.markise);
  (vol.geometry.getAttribute('uv') as THREE.BufferAttribute).set([0, 0, 14, 0, 14, 1, 0, 1]);
  quader(g, 'S', 0, -0.2, 8.2, 2.22, 2.26, 1.585, 1.625, m.eisen);
  for (const x of [-0.12, 8.12]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 1.55), m.eisen); arm.position.set(x, 2.45, 0.87); arm.rotation.x = Math.atan2(0.5, 1.45) * 0.85; g.add(arm);
  }

  /* ---- Westseite zur Gasse mit Giebel und Fenster der Dachwohnung ---- */
  const F = B.fenster; const fv0 = B.wohnung.y + F.bruestung, fv1 = fv0 + F.hoehe;
  lochwand(g, 'W', 0, H.z0 - A, -A + 0.01, 0, tr, IN, A, [], m.ziegel, ZW);
  const kS = -1.1, kN = H.z0 + 1.1, yK = 11.7, yF = 12.5, zF = (H.z0 + H.z1) / 2;
  const hS = tr + (0.3 / 1.55) * (yK - tr);   // Dachhöhe über der Außenwand (Traufe steht 0,3 vor)
  const giebel: Array<[number, number]> = [[A, tr], [A, hS], [kS, yK], [zF, yF], [kN, yK], [H.z0 - A, hS], [H.z0 - A, tr]];
  umrissWand(g, 'W', 0, giebel, IN, A, m.ziegel, ZW, [F.z0, F.z1, fv0, fv1]);
  umrissWand(g, 'W', H.x1 + A, giebel, 0, 0.29, m.ziegel, ZW);
  for (const z of [-3, -9]) for (const v of bruest) fenster(g, 'W', 0, z, v, { tWand: A, r, dunkel: 0.45 });
  gesims(g, 'W', 0, H.z0 - A, A + 0.1, 5.87, 6.02, A, 0.1, m.sandstein);
  gesims(g, 'W', 0, H.z0 - A - 0.3, A + 0.3, 9.0, tr, A, 0.12, m.sandstein);
  // Einfassung, Blendrahmen und Außensims (Kalles Platz)
  quader(g, 'W', 0, F.z0 - 0.14, F.z0, fv0, fv1, A, A + 0.04, m.sandstein); quader(g, 'W', 0, F.z1, F.z1 + 0.14, fv0, fv1, A, A + 0.04, m.sandstein);
  quader(g, 'W', 0, F.z0 - 0.18, F.z1 + 0.18, fv1, fv1 + 0.17, A, A + 0.06, m.sandstein);
  quader(g, 'W', 0, F.z0 - 0.16, F.z1 + 0.16, fv0 - 0.09, fv0, IN, A + 0.3, m.sandstein);
  quader(g, 'W', 0, F.z0, F.z0 + 0.06, fv0, fv1, 0.03, 0.1, m.rahmenGruen); quader(g, 'W', 0, F.z1 - 0.06, F.z1, fv0, fv1, 0.03, 0.1, m.rahmenGruen);
  quader(g, 'W', 0, F.z0, F.z1, fv1 - 0.06, fv1, 0.03, 0.1, m.rahmenGruen);

  /* ---- Nordseite zum Hof ---- */
  lochwand(g, 'N', H.z0, x0, x1, 0, tr, IN, A, [[lh.a, lh.b, 0, lh.h]], m.ziegel, ZW);
  quader(g, 'N', H.z0, lh.a - 0.16, lh.b + 0.16, lh.h, lh.h + 0.22, A, A + 0.05, m.sandstein);
  quader(g, 'N', H.z0, x0, lh.a, 0, 0.45, A, A + 0.03, m.sockel); quader(g, 'N', H.z0, lh.b, x1, 0, 0.45, A, A + 0.03, m.sockel);
  for (const x of [1.5, 6.5, 10]) for (const v of bruest) fenster(g, 'N', H.z0, x, v, { tWand: A, r, dunkel: 0.4 });
  fenster(g, 'N', H.z0, 10, 0.95, { tWand: A, r, h: 1.5, dunkel: 0.6 });
  gesims(g, 'N', H.z0, x0, x1, 9.0, tr, A, 0.3, m.sandstein);
  zylinder(g, 8.0, 0, 9, H.z0 - A - 0.09, 0.06, m.sockel);
  wandlampe(ctx, (lh.a + lh.b) / 2, 2.75, H.z0 - A, 0, -1);
  for (const w of sf) ctx.lichter.push({ x: (w[0] + w[1]) / 2, z: 0.5, laden: true });

  /* ---- Dachkörper (ausblendbar) ---- */
  const xa = x0 - 0.05, xb = x1 + 0.05, eS = A + 0.3, eN = H.z0 - A - 0.3, S = 1.2;
  viereck(dach, [xa, tr, eS, xb, tr, eS, xb, yK, kS, xa, yK, kS], m.schiefer, S);
  viereck(dach, [xa, yK, kS, xb, yK, kS, xb, yF, zF, xa, yF, zF], m.schiefer, S);
  viereck(dach, [xb, yK, kN, xa, yK, kN, xa, yF, zF, xb, yF, zF], m.schiefer, S);
  viereck(dach, [xb, tr, eN, xa, tr, eN, xa, yK, kN, xb, yK, kN], m.schiefer, S);
  const first = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 0.08, 0.2), m.sockel); first.position.set((xa + xb) / 2, yF + 0.02, zF); dach.add(first);
  for (const z of [kS, kN]) { const l = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 0.07, 0.14), m.sockel); l.position.set((xa + xb) / 2, yK + 0.01, z); dach.add(l); }
  achsen.forEach((x, i) => gaube(dach, x, 10.0, -0.08, r, i % 2 === 0));
  for (const [x, z] of [[9.7, -7.6], [2.3, -9.4]] as const) {
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.9, 0.55), m.ziegel); k.position.set(x, 12.6, z); k.userData.wuv = ZW; dach.add(k);
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.7), m.sandstein); d.position.set(x, 13.6, z); dach.add(d);
  }
}

interface Stil { front: THREE.Material; wuv: number; koerper: THREE.Material; dachH: number; balkone?: boolean; tuer: number; gauben?: boolean; saat: number }

function nachbar(g: THREE.Object3D, n: { x0: number; x1: number; z0: number; z1: number; traufe: number }, st: Stil): void {
  const m = am(); const r = rng(st.saat); const tr = n.traufe;
  const xa = n.x0 < B.haus.x0 ? n.x0 : Math.max(n.x0, B.haus.x1 + A), xb = n.x1 === B.gasse.x0 ? n.x1 + A : n.x1;
  const body = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, tr, n.z1 - n.z0 + A), st.koerper); body.position.set((xa + xb) / 2, tr / 2, (n.z0 + n.z1) / 2 - A / 2);
  body.userData.wuv = 3; g.add(body);
  quader(g, 'S', 0, xa, xb, 0, tr, 0.001, A, st.front, st.wuv);
  const achsen = Math.round((n.x1 - n.x0) / 3), etagen = Math.round(tr / 3);
  for (let i = 0; i < achsen; i++) {
    const xc = n.x0 + 1.5 + i * 3;
    for (let e = 0; e < etagen; e++) {
      const y = e * 3;
      if (e === 0 && i === st.tuer) {
        quader(g, 'S', 0, xc - 0.55, xc + 0.55, 0, 2.25, A, A + 0.03, m.holzwerk);
        quader(g, 'S', 0, xc - 0.42, xc - 0.05, 0.25, 1.1, A + 0.03, A + 0.045, m.kassette); quader(g, 'S', 0, xc + 0.05, xc + 0.42, 0.25, 1.1, A + 0.03, A + 0.045, m.kassette);
        quader(g, 'S', 0, xc - 0.42, xc - 0.05, 1.25, 2.05, A + 0.03, A + 0.045, m.kassette); quader(g, 'S', 0, xc + 0.05, xc + 0.42, 1.25, 2.05, A + 0.03, A + 0.045, m.kassette);
        quader(g, 'S', 0, xc - 0.7, xc - 0.55, 0, 2.7, A, A + 0.06, m.sandstein); quader(g, 'S', 0, xc + 0.55, xc + 0.7, 0, 2.7, A, A + 0.06, m.sandstein);
        quader(g, 'S', 0, xc - 0.76, xc + 0.76, 2.7, 2.86, A, A + 0.09, m.sandstein);
        flaeche(g, 'S', 0, xc - 0.55, xc + 0.55, 2.3, 2.7, A + 0.004, m.glasAus, [0, 0.72, 0.25, 1]);
      } else if (e === 0) fenster(g, 'S', 0, xc, 0.78, { h: 1.9, tWand: A, r, dunkel: 0.45 });
      else if (st.balkone && e === 1 && (i === 1 || i === 2)) {
        fenster(g, 'S', 0, xc, y + 0.12, { h: 2.3, tWand: A, r, dunkel: 0.3 });
        quader(g, 'S', 0, xc - 0.8, xc + 0.8, y - 0.02, y + 0.1, A, A + 0.9, m.sandstein);
        quader(g, 'S', 0, xc - 0.8, xc + 0.8, y + 1.02, y + 1.06, A + 0.86, A + 0.9, m.eisen);
        for (let b = 0; b <= 10; b++) quader(g, 'S', 0, xc - 0.8 + b * 0.158, xc - 0.78 + b * 0.158, y + 0.1, y + 1.02, A + 0.87, A + 0.89, m.eisen);
        for (const sx of [-0.8, 0.78]) { quader(g, 'S', 0, xc + sx, xc + sx + 0.02, y + 1.02, y + 1.06, A, A + 0.9, m.eisen); for (let b = 1; b < 5; b++) quader(g, 'S', 0, xc + sx, xc + sx + 0.02, y + 0.1, y + 1.02, A + b * 0.18, A + b * 0.18 + 0.02, m.eisen); }
      } else fenster(g, 'S', 0, xc, y + 0.85, { tWand: A, kasten: true, r, dunkel: 0.35 });
    }
  }
  const t = st.tuer >= 0 && st.tuer < achsen ? n.x0 + 1.5 + st.tuer * 3 : NaN;
  if (Number.isNaN(t)) quader(g, 'S', 0, xa, xb, 0, 0.45, A, A + 0.03, m.sockel);
  else { quader(g, 'S', 0, xa, t - 0.7, 0, 0.45, A, A + 0.03, m.sockel); quader(g, 'S', 0, t + 0.7, xb, 0, 0.45, A, A + 0.03, m.sockel); }
  for (let e = 1; e < etagen; e++) gesims(g, 'S', 0, xa, xb, e * 3 - 0.13, e * 3 + 0.02, A, 0.1, m.sandstein);
  gesims(g, 'S', 0, xa, xb, tr - 0.3, tr, A, 0.26, m.sandstein);
  // Dach: steile Schräge zur Straße, flache Decke, seitliche Dreiecke
  const eS = A + 0.26, kS = -1.1, yD = tr + st.dachH, zN = n.z0 - A;
  const aufbau = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, st.dachH, kS - zN), st.koerper); aufbau.position.set((xa + xb) / 2, tr + st.dachH / 2, (kS + zN) / 2); aufbau.userData.wuv = 3; g.add(aufbau);
  viereck(g, [xa, tr, eS, xb, tr, eS, xb, yD, kS, xa, yD, kS], m.schiefer, 1.2);
  viereck(g, [xa, yD + 0.01, kS, xb, yD + 0.01, kS, xb, yD + 0.01, zN, xa, yD + 0.01, zN], m.schiefer, 1.2);
  viereck(g, [xa, tr, kS, xa, tr, eS, xa, yD, kS], st.koerper, 3); viereck(g, [xb, tr, eS, xb, tr, kS, xb, yD, kS], st.koerper, 3);
  if (st.gauben) for (let i = 0; i < achsen; i += 2) gaube(g, n.x0 + 1.5 + i * 3 + (achsen % 2 ? 0 : 1.5), tr + 0.55, -0.1, r, false);
  const k = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.5), st.koerper); k.position.set(xa + 2.2, yD + 0.6, -6.5); g.add(k);
  const d = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.65), m.sandstein); d.position.set(xa + 2.2, yD + 1.28, -6.5); g.add(d);
}

/** Alle Häuser der Straße als rohe Meshes in ctx.roh; der Dachkörper von Eck 24 kommt nach ctx.dach. */
export function bauHaeuser(ctx: BauCtx): void {
  const m = am(); const roh = ctx.roh;
  eck24(ctx);
  const stile: Record<string, Stil> = {
    hausB: { front: m.ziegelHof, wuv: ZW, koerper: m.brandwand, dachH: 2.0, tuer: 2, gauben: true, saat: 101 },
    hausA: { front: m.putzGelb, wuv: 3, koerper: m.putzGelb, dachH: 1.3, tuer: 0, balkone: true, saat: 102 },
    hausC: { front: m.putzHell, wuv: 3, koerper: m.brandwand, dachH: 2.0, tuer: 1, gauben: true, saat: 103 },
    hausD: { front: m.putzGelb, wuv: 3, koerper: m.brandwand, dachH: 2.0, tuer: 0, gauben: true, saat: 104 },
  };
  for (const n of B.nachbarn) nachbar(roh, n, stile[n.id]!);
  // Häuser hinter den Baustellen: die Straße geht sichtbar weiter
  const S = B.strasse;
  nachbar(roh, { x0: S.x0 - 12, x1: S.x0, z0: -12, z1: 0, traufe: 9 }, { front: m.putzHell, wuv: 3, koerper: m.brandwand, dachH: 2.0, tuer: 1, gauben: true, saat: 105 });
  nachbar(roh, { x0: S.x1, x1: S.x1 + 12, z0: -12, z1: 0, traufe: 9 }, { front: m.ziegelHof, wuv: ZW, koerper: m.brandwand, dachH: 2.0, tuer: 2, gauben: true, saat: 106 });
  nachbar(roh, { x0: S.x1 + 12, x1: S.x1 + 24, z0: -12, z1: 0, traufe: 6 }, { front: m.putzHell, wuv: 3, koerper: m.brandwand, dachH: 1.5, tuer: 3, saat: 107 });
}

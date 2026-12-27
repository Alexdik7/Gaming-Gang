/**
 * Etappe 2 Teil 2: Werftkai, Speicherbogen und Südstrand. Jeder Stadtteil ist eine eigene Gruppe; gezeigt wird immer nur
 * der, in dem die Kamera steht (block/index.ts). Maße und Sperrflächen kommen aus world/layout.ts (WK, SB, SU, FURNITURE).
 * Schilder sind eigene kleine Zeichenflächen – der Schilderbogen der Kiezstraße ist voll.
 */
import * as THREE from 'three';
import { bake, canvasTex, rng, std } from '../kit';
import type { FrameCtx } from '../../app/contracts';
import { B, FURNITURE, POINTS, SB, SU, WK } from '../../world/layout';
import { SCHILD_FARBEN, istSchildFarbe } from '../../content/aufgaben';
import { am } from './aussen-material';
import { flaeche, gesims, klumpen, quader, schildUV, stab, viereck, type BauCtx, type Seite } from './fassade';
import { bank, bauende, baum, boden, fahrrad, kasten, laterne, laubschatten } from './strasse';
import { einheitlich, lichtstreifen } from './aussen';
import { fassade, koerper, markise, schau, stand, tuer } from './nordmarkt';

export interface ViertelApi {
  readonly root: THREE.Group; readonly werftkai: THREE.Group; readonly speicherbogen: THREE.Group; readonly suedstrand: THREE.Group;
  /** Entwurf im Schaufenster von Eck 24 – gehört zur Kiezstraße und ist nur dort sichtbar. */
  readonly ladenschild: THREE.Mesh;
  update(dt: number, f: FrameCtx): void;
}

const farbe = (key: string, color: number, rough = 0.85, metal = 0): THREE.MeshStandardMaterial => std('viertel:' + key, { color, rough, metal });

/** Schild mit eigener Schrift: dunkler Rahmen, darauf die Tafel. */
function tafel(g: THREE.Object3D, key: string, zeilen: readonly string[], bg: string, fg: string, s: Seite, c: number, u0: number, u1: number, v0: number, v1: number, t = 0.06, male?: (c: CanvasRenderingContext2D, w: number, h: number) => void): void {
  const w = 512, h = Math.max(64, Math.round((512 * (v1 - v0)) / (u1 - u0) / 16) * 16);
  const tex = canvasTex('viertel:' + key, w, h, cx => {
    cx.fillStyle = bg; cx.fillRect(0, 0, w, h);
    cx.strokeStyle = fg; cx.globalAlpha = 0.55; cx.lineWidth = 4; cx.strokeRect(8, 8, w - 16, h - 16); cx.globalAlpha = 1;
    if (male) male(cx, w, h);
    cx.fillStyle = fg; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    // Die Hauptzeile füllt das Schild (aus der Entfernung lesbar), die Unterzeile bekommt das untere Drittel.
    const n = zeilen.length; const links = male ? h * 0.9 : 0; const rand = h * 0.15; const H = h - 2 * rand;
    zeilen.forEach((z, i) => {
      let px = Math.min(H * (n === 1 ? 0.8 : i === 0 ? 0.56 : 0.3), 150);
      cx.font = `${i === 0 ? 700 : 600} ${px}px Georgia, 'Times New Roman', serif`;
      const breit = cx.measureText(z).width; const platz = w - 40 - links;
      if (breit > platz) { px *= platz / breit; cx.font = `${i === 0 ? 700 : 600} ${px}px Georgia, 'Times New Roman', serif`; }
      cx.fillText(z, links + (w - links) / 2, rand + H * (n === 1 ? 0.52 : i === 0 ? 0.34 : 0.82));
    });
  }, { repeat: false });
  quader(g, s, c, u0 - 0.06, u1 + 0.06, v0 - 0.06, v1 + 0.06, 0.002, t - 0.006, am().eisen);
  flaeche(g, s, c, u0, u1, v0, v1, t, std('viertel:' + key, { map: tex, rough: 0.7 }));
}

/** Haltestellenschild mit eigenem Linienschild. */
function halt(g: THREE.Object3D, x: number, z: number, key: string, linie: string, ziel: string, bg: string): void {
  const m = am(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 6), m.eisen); p.position.set(x, 1.4, z); g.add(p);
  for (const s of ['O', 'W'] as const) {
    flaeche(g, s, x, z - 0.6, z - 0.06, 2.24, 2.78, 0.012, m.schild, schildUV('halt'));
    tafel(g, 'halt-' + key, [linie, ziel], bg, '#fff3d6', s, x, z - 0.6, z - 0.06, 1.9, 2.17, 0.014);
  }
}

/** Gehweg, Bordstein, Gleise mit Oberleitung – wie in der Kiezstraße und am Nordmarkt. */
function strasse(g: THREE.Object3D, W0: number, W1: number, masten: readonly number[], gehweg: THREE.Material): void {
  const m = am();
  boden(g, W0, W1, 0.1, 4.0, 0, gehweg, 2.4);
  boden(g, W0, W1, 4.0, 4.3, 0, m.granit);
  boden(g, W0, W1, 4.3, 12.5, 0, m.klein, 1.0);
  for (const paar of B.gleise) for (let i = 0; i < 2; i++) {
    const z = paar[i]!; kasten(g, (W0 + W1) / 2, 0, z, W1 - W0, 0.02, 0.07, m.stahl).userData.cast = false;
    boden(g, W0, W1, z + (i ? -0.085 : 0.035), z + (i ? -0.035 : 0.085), 0.004, m.rille);
  }
  for (const x of masten) {
    const z = 6.25; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 7, 6), m.eisen); p.position.set(x, 3.5, z); g.add(p);
    stab(g, x, 6.45, z, x, 6.45, 11.9, 0.06, m.eisen);
    for (const gl of B.gleise) { const zm = (gl[0] + gl[1]) / 2; stab(g, x, 6.45, zm, x, 5.76, zm, 0.02, m.eisen); }
  }
  for (const gl of B.gleise) { const zm = (gl[0] + gl[1]) / 2; kasten(g, (W0 + W1) / 2, 5.74, zm, W1 - W0, 0.022, 0.022, m.eisen).userData.cast = false; }
}

/** Niedrige Kaimauer mit Pollern; dahinter beginnt das Wasser. */
function kaimauer(g: THREE.Object3D, W0: number, W1: number, wasser: THREE.Material, bis: number): void {
  const m = am();
  kasten(g, (W0 + W1) / 2, 0, 12.7, W1 - W0, 0.95, 0.4, m.granit); kasten(g, (W0 + W1) / 2, 0.95, 12.7, W1 - W0, 0.14, 0.54, m.sandstein);
  for (let x = W0 + 6; x < W1; x += 9) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8), m.eisen); p.position.set(x, 1.34, 12.7); g.add(p); const k = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 8), m.eisen); k.position.set(x, 1.62, 12.7); g.add(k); }
  kasten(g, (W0 + W1) / 2, -2.4, 12.95, W1 - W0, 2.4, 0.2, m.granit);
  const w = boden(g, W0 - 60, W1 + 60, 12.9, bis, -1.5, wasser); w.userData.cast = false;
}

function container(g: THREE.Object3D, x0: number, x1: number, z0: number, z1: number, y: number, mm: THREE.Material): void {
  const m = am(); const h = 2.6;
  kasten(g, (x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, mm);
  for (let x = x0 + 0.3; x < x1 - 0.1; x += 0.42) for (const z of [z0 - 0.02, z1 + 0.02]) kasten(g, x, y + 0.12, z, 0.14, h - 0.24, 0.04, mm);
  for (const z of [(z0 + z1) / 2 - 0.5, (z0 + z1) / 2 + 0.5]) kasten(g, x1 + 0.03, y + 0.3, z, 0.05, h - 0.6, 0.06, m.stahl);
}

/* ================================ Werftkai ================================ */
function bauWerftkai(): { g: THREE.Group; lichter: THREE.Group } {
  const m = am(); const root = new THREE.Group(); root.name = 'werftkai';
  const ctx: BauCtx = { roh: new THREE.Group(), dach: new THREE.Group(), kette: new THREE.Group(), lichter: [], flecken: [] };
  const g = ctx.roh; const r = rng(612); const S = WK.strasse, P = WK.platz; const W0 = S.x0 - 14, W1 = S.x1 + 14;
  const blau = farbe('kranblau', 0x2c6ea5, 0.55, 0.2), wasser = std('viertel:hafenwasser', { color: 0x2b5a6c, rough: 0.22, metal: 0.25 });
  const rumpf = farbe('rumpf', 0x1f2a33, 0.7), weiss = farbe('weiss', 0xece6d8, 0.7), gelbM = farbe('warngelb', 0xe0b23a, 0.8);
  strasse(g, W0, W1, [576, 600, 624], m.gehweg);
  kaimauer(g, W0, W1, wasser, 150);
  // Platz: Betonplatten mit Fugen, gelbe Warnstreifen um den Kran
  boden(g, P.x0, P.x1, P.z0, 0.1, 0, m.beton, 2.2);
  for (const z of [-5.5, -11, -16.5]) boden(g, P.x0, P.x1, z - 0.05, z + 0.05, 0.004, m.granit);
  for (const x of [592, 600, 608]) boden(g, x - 0.05, x + 0.05, P.z0, 0, 0.004, m.granit);
  const K = WK.kran;
  for (const [x0, x1, z0, z1] of [[K.x - 2.3, K.x + 2.3, K.z - 2.3, K.z - 2.05], [K.x - 2.3, K.x + 2.3, K.z + 2.05, K.z + 2.3], [K.x - 2.3, K.x - 2.05, K.z - 2.3, K.z + 2.3], [K.x + 2.05, K.x + 2.3, K.z - 2.3, K.z + 2.3]] as const) boden(g, x0, x1, z0, z1, 0.006, gelbM);
  bauende(ctx, S.x0, r, -1); bauende(ctx, S.x1, r, 1);
  // Lagerhäuser links und rechts
  koerper(g, W0, P.x0, P.z0 - 14, 0, 12, m.ziegelHof, 1.2); fassade(g, 'S', 0, W0, P.x0, { wand: m.ziegelHof, wuv: 1.2, etagen: 4, dunkel: 0.5 }, r);
  fassade(g, 'O', P.x0, P.z0, 0, { wand: m.ziegelHof, wuv: 1.2, etagen: 4, dunkel: 0.5 }, r);
  koerper(g, P.x1, W1, P.z0 - 14, 0, 12, m.ziegel, 1.2); fassade(g, 'S', 0, P.x1, W1, { wand: m.ziegel, wuv: 1.2, etagen: 4 }, r);
  fassade(g, 'W', P.x1, P.z0, 0, { wand: m.ziegel, wuv: 1.2, etagen: 4, dunkel: 0.5 }, r);
  tafel(g, 'wk-lager', ['SPEDITION HARMS', 'Lager 2'], '#1d2b33', '#e9dcc0', 'O', P.x0, -15, -8, 6.4, 7.6);
  // Werftkantine: heller Flachbau mit Fensterband und Markise
  const Kt = WK.kantine;
  koerper(g, P.x0, Kt.x1, P.z0 - 12, P.z0, 6, m.putzHell, 3);
  fassade(g, 'S', P.z0, P.x0, Kt.x1, { wand: m.putzHell, wuv: 3, etagen: 2, dunkel: 0.2 }, r, [[P.x0, Kt.x1]]);
  tuer(g, 'S', P.z0, Kt.tuer, 1.2); schau(g, 'S', P.z0, P.x0 + 1.0, Kt.tuer - 1.3); schau(g, 'S', P.z0, Kt.tuer + 1.3, Kt.x1 - 1.0);
  tafel(g, 'wk-kantine', ['WERFTKANTINE', 'Frühschicht ab fünf'], '#235a86', '#fff3d6', 'S', P.z0, Kt.tuer - 3.4, Kt.tuer + 3.4, 3.0, 4.1);
  markise(g, P.x0 + 0.8, Kt.x1 - 0.8, P.z0, 2.95, 1.8);
  // Freie Werkstatt: Backsteinhalle mit blauem Rolltor
  const tx = WK.halle.tor;
  koerper(g, Kt.x1, P.x1, P.z0 - 14, P.z0, 8, m.ziegelHof, 1.2);
  quader(g, 'S', P.z0, tx - 2.3, tx + 2.3, 0, 4.5, 0.002, 0.07, m.sandstein);
  quader(g, 'S', P.z0, tx - 2.0, tx + 2.0, 0, 4.2, 0.07, 0.12, blau);
  for (let v = 0.35; v < 4.1; v += 0.42) quader(g, 'S', P.z0, tx - 2.0, tx + 2.0, v, v + 0.05, 0.12, 0.14, m.stahl);
  for (const dx of [-4.6, 4.6]) { quader(g, 'S', P.z0, tx + dx - 0.8, tx + dx + 0.8, 1.6, 5.4, 0.002, 0.05, m.sandstein); flaeche(g, 'S', P.z0, tx + dx - 0.65, tx + dx + 0.65, 1.75, 5.25, 0.056, m.glasAus, [0, 0, 0.25, 1]); }
  tafel(g, 'wk-halle', ['FREIE WERKSTATT', 'Halle 3'], '#1d2b33', '#e0b23a', 'S', P.z0, tx - 2.6, tx + 2.6, 5.0, 6.3);
  quader(g, 'S', P.z0, Kt.x1, P.x1, 0, 0.6, 0.002, 0.05, m.sockel); gesims(g, 'S', P.z0, Kt.x1, P.x1, 7.7, 8, 0.002, 0.24, m.sandstein);
  koerper(g, W0 - 14, W0, -14, 0, 9, m.ziegel, 1.2); koerper(g, W1, W1 + 14, -14, 0, 9, m.ziegelHof, 1.2);
  // Blauer Kran: vier Beine, Brücke, Führerhaus, Ausleger zum Wasser
  for (const dx of [-1.4, 1.4]) for (const dz of [-1.4, 1.4]) { kasten(g, K.x + dx, 0, K.z + dz, 0.4, 8.6, 0.4, blau); kasten(g, K.x + dx, 0, K.z + dz, 0.7, 0.3, 0.7, m.eisen); }
  for (const dz of [-1.4, 1.4]) { stab(g, K.x - 1.4, 0.4, K.z + dz, K.x + 1.4, 4.3, K.z + dz, 0.14, blau); stab(g, K.x + 1.4, 4.3, K.z + dz, K.x - 1.4, 8.2, K.z + dz, 0.14, blau); }
  for (const dx of [-1.4, 1.4]) stab(g, K.x + dx, 4.3, K.z - 1.4, K.x + dx, 4.3, K.z + 1.4, 0.14, blau);
  kasten(g, K.x, 8.6, K.z, 3.6, 0.5, 3.6, blau);
  kasten(g, K.x, 9.1, K.z - 0.4, 2.2, 2.0, 2.2, blau); flaeche(g, 'S', K.z + 0.7, K.x - 0.9, K.x + 0.9, 9.9, 10.8, 0.01, m.glasAus, [0, 0, 0.25, 1]);
  stab(g, K.x, 10.6, K.z + 0.6, K.x - 3, 17.5, K.z + 17, 0.34, blau); stab(g, K.x, 11.1, K.z - 0.4, K.x, 14.6, K.z - 0.4, 0.3, blau);
  stab(g, K.x, 14.6, K.z - 0.4, K.x - 3, 17.5, K.z + 17, 0.06, m.eisen); stab(g, K.x, 14.6, K.z - 0.4, K.x, 9.6, K.z - 3.2, 0.2, blau); kasten(g, K.x, 8.9, K.z - 3.6, 1.6, 1.2, 1.2, m.eisen);
  stab(g, K.x - 2.6, 16.6, K.z + 14.8, K.x - 2.6, 6.2, K.z + 14.8, 0.035, m.eisen); kasten(g, K.x - 2.6, 5.7, K.z + 14.8, 0.34, 0.5, 0.34, gelbM);
  tafel(g, 'wk-kran', ['KRAN 3'], '#fff3d6', '#235a86', 'S', K.z + 1.81, K.x - 1.2, K.x + 1.2, 8.68, 9.02, 0.01);
  // Frachter am Kai, dahinter das andere Ufer
  kasten(g, 598, -1.4, 26, 58, 5.2, 9.5, rumpf); kasten(g, 598, -1.3, 26, 58.1, 0.9, 9.6, m.rot);
  kasten(g, 618, 3.8, 26, 9, 6.5, 8, weiss); kasten(g, 618, 10.3, 26, 10.5, 0.4, 9, weiss); kasten(g, 619, 10.7, 26, 2.2, 3.2, 2.2, m.orange);
  flaeche(g, 'N', 22, 614.2, 621.8, 8.3, 9.3, 0.02, m.glasAus, [0, 0, 0.25, 1]);
  const cm = [m.rot, m.blau, m.orange, gelbM, weiss];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2 + (i % 2); j++) kasten(g, 573 + i * 6.3, 3.8 + j * 2.6, 26, 6, 2.6, 7.6, cm[(i * 2 + j) % 5]!);
  kasten(g, 600, -1.5, 142, 320, 3.0, 16, m.granit); for (let i = 0; i < 9; i++) kasten(g, 480 + i * 30 + r() * 8, 1.5, 146, 18 + r() * 8, 6 + r() * 7, 10, i % 2 ? m.ziegelHof : m.schiefer);
  for (const x of [540, 668]) { for (const dx of [-3, 3]) stab(g, x + dx, 1.5, 138, x, 26, 138, 0.6, blau); stab(g, x, 26, 138, x - 16, 31, 132, 0.5, blau); }
  // Möbel aus dem Bauplan
  let cn = 0;
  for (const f of FURNITURE) {
    if (!f.art.startsWith('wk_')) continue;
    const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
    if (f.art === 'wk_laterne') laterne(ctx, cx, cz);
    else if (f.art === 'wk_container') { container(g, f.x0, f.x1, f.z0, f.z1, 0, cm[cn % 5]!); if (cn === 0) container(g, f.x0 + 0.4, f.x1 + 0.4, f.z0 + 0.3, f.z1 + 0.3, 2.6, cm[3]!); cn += 2; }
    else if (f.art === 'wk_paletten') { for (let i = 0; i < 6; i++) kasten(g, cx + (r() - 0.5) * 0.06, i * 0.16, cz + (r() - 0.5) * 0.06, 1.2, 0.13, 1.0, m.rohholz); }
    else if (f.art === 'wk_bank') bank(g, f, 'N');
    else if (f.art === 'wk_halt') halt(g, cx, cz, 'wk', 'Hafenbahn 2', 'Werftkai', '#235a86');
  }
  for (const [x, z] of [[589, -12.5], [597.5, -3.5], [606, -15]] as const) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 10), m.tonne); t.position.set(x, 0.45, z); g.add(t); }
  const nie = new Set<THREE.Material>([m.gehweg, m.klein, m.kopf, m.beton, m.kegel, m.schein, m.schild, m.lampe, m.zaun, m.markise, wasser]);
  einheitlich(g, nie); root.add(bake(g, 'werftkai-starr')); root.add(lichtstreifen(ctx.lichter));
  return { g: root, lichter: new THREE.Group() };
}

/* ============================== Speicherbogen ============================== */
function bauSpeicherbogen(): THREE.Group {
  const m = am(); const root = new THREE.Group(); root.name = 'speicherbogen';
  const ctx: BauCtx = { roh: new THREE.Group(), dach: new THREE.Group(), kette: new THREE.Group(), lichter: [], flecken: [] };
  const g = ctx.roh; const r = rng(913); const S = SB.strasse, P = SB.platz; const W0 = S.x0 - 14, W1 = S.x1 + 14;
  const wasser = std('viertel:fleetwasser', { color: 0x2a4f52, rough: 0.2, metal: 0.25 }), weiss = farbe('weiss', 0xece6d8, 0.7), dunkel = farbe('bogenschatten', 0x14181a, 1);
  const tuerkis = farbe('eisvogel', 0x1f9aa6, 0.6), pflaume = farbe('pflaume', 0x6b3a5b, 0.7);
  strasse(g, W0, W1, [878, 900, 922], m.gehweg);
  kaimauer(g, W0, W1, wasser, 24);
  // Fleet: gegenüber eine Reihe hoher Speicher mit Luken und Giebeln
  kasten(g, 900, -2.4, 24.1, W1 - W0 + 120, 2.4, 0.3, m.granit);
  for (let i = 0; i < 7; i++) {
    const x0 = W0 - 20 + i * 18, x1 = x0 + 17.6, h = 15 + (i % 3) * 1.5; const wand = i % 2 ? m.ziegel : m.ziegelHof;
    kasten(g, (x0 + x1) / 2, -1.2, 31, x1 - x0, h + 1.2, 13.6, wand).userData.wuv = 1.2;
    viereck(g, [x0, h, 24.19, x1, h, 24.19, (x0 + x1) / 2, h + 4.2, 24.19], wand, 1.2);
    for (let e = 0; e < 4; e++) { for (const dx of [-5.6, 5.6]) { quader(g, 'N', 24.2, (x0 + x1) / 2 + dx - 0.7, (x0 + x1) / 2 + dx + 0.7, 1.4 + e * 3.4, 3.4 + e * 3.4, 0.002, 0.04, m.sandstein); flaeche(g, 'N', 24.2, (x0 + x1) / 2 + dx - 0.55, (x0 + x1) / 2 + dx + 0.55, 1.55 + e * 3.4, 3.25 + e * 3.4, 0.05, m.glasAus, [0, 0, 0.25, 1]); }
      quader(g, 'N', 24.2, (x0 + x1) / 2 - 1.1, (x0 + x1) / 2 + 1.1, 0.9 + e * 3.4, 3.5 + e * 3.4, 0.002, 0.05, m.rahmenGruen); }
    stab(g, (x0 + x1) / 2, h + 2.6, 24.2, (x0 + x1) / 2, h + 2.6, 22.6, 0.14, m.eisen);
  }
  // Platz: Kopfsteinpflaster, in der Mitte ein helles Band zum Bogen
  boden(g, P.x0, P.x1, P.z0, 0.1, 0, m.kopf, 1.6);
  boden(g, SB.bogen.x - 1.6, SB.bogen.x + 1.6, P.z0, 0, 0.004, m.granit); boden(g, P.x0, P.x1, -0.12, 0.12, 0.005, m.granit);
  bauende(ctx, S.x0, r, -1); bauende(ctx, S.x1, r, 1);
  // Speicher links und rechts mit Ladeluken
  koerper(g, W0, P.x0, P.z0 - 14, 0, 15, m.ziegel, 1.2); fassade(g, 'S', 0, W0, P.x0, { wand: m.ziegel, wuv: 1.2, etagen: 5, dunkel: 0.5 }, r);
  fassade(g, 'O', P.x0, P.z0, 0, { wand: m.ziegel, wuv: 1.2, etagen: 5, dunkel: 0.5 }, r);
  koerper(g, P.x1, W1, P.z0 - 14, 0, 15, m.ziegelHof, 1.2); fassade(g, 'S', 0, P.x1, W1, { wand: m.ziegelHof, wuv: 1.2, etagen: 5, dunkel: 0.5 }, r);
  fassade(g, 'W', P.x1, P.z0, 0, { wand: m.ziegelHof, wuv: 1.2, etagen: 5, dunkel: 0.5 }, r);
  // Atelier am Eisvogel: weiß geschlämmter Speicher mit großem Atelierfenster
  const A = SB.atelier;
  koerper(g, P.x0, A.x1, P.z0 - 12, P.z0, 9, m.putzHell, 3);
  fassade(g, 'S', P.z0, P.x0, A.x1, { wand: m.putzHell, wuv: 3, etagen: 3, kasten: true, dunkel: 0.2 }, r, [[P.x0, A.x1]]);
  tuer(g, 'S', P.z0, A.tuer, 1.1); schau(g, 'S', P.z0, A.tuer + 1.2, A.x1 - 0.9, 0.5, 2.6); schau(g, 'S', P.z0, P.x0 + 0.9, A.tuer - 1.2, 0.5, 2.6);
  tafel(g, 'sb-atelier', ['ATELIER AM EISVOGEL', 'Schilder · Etiketten · Farben'], '#f4ecd9', '#1b6f78', 'S', P.z0, P.x0 + 1.4, A.x1 - 1.4, 3.05, 4.2, 0.06, (c, _w, h) => {
    // Eisvogel: türkiser Rücken, orange Brust, langer Schnabel
    const k = h / 160; c.save(); c.translate(h * 0.45, h * 0.52); c.scale(k, k);
    c.fillStyle = '#1f9aa6'; c.beginPath(); c.ellipse(0, 0, 44, 30, -0.35, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(30, -26, 22, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e8762b'; c.beginPath(); c.ellipse(8, 10, 30, 18, -0.35, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#22313a'; c.beginPath(); c.moveTo(46, -32); c.lineTo(96, -24); c.lineTo(46, -18); c.fill(); c.beginPath(); c.arc(36, -30, 4, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1b6f78'; c.beginPath(); c.moveTo(-34, 10); c.lineTo(-74, 34); c.lineTo(-30, 26); c.fill(); c.restore();
  });
  // Der Speicherbogen: Durchfahrt mit Sandsteinbogen (dahinter liegt der Hof im Schatten)
  const bx = SB.bogen.x, G = SB.galerie;
  koerper(g, A.x1, bx + 3.5, P.z0 - 14, P.z0, 12, m.ziegel, 1.2);
  quader(g, 'S', P.z0, bx - 2.2, bx + 2.2, 0, 3.6, 0.004, 0.012, dunkel);
  { const halb = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20, 0, Math.PI), dunkel); halb.position.set(bx, 3.6, P.z0 + 0.012); halb.userData.cast = false; g.add(halb);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.75, 20, 1, 0, Math.PI), m.sandstein); ring.position.set(bx, 3.6, P.z0 + 0.03); ring.userData.cast = false; g.add(ring); }
  for (const dx of [-2.48, 2.48]) quader(g, 'S', P.z0, bx + dx - 0.28, bx + dx + 0.28, 0, 3.6, 0.002, 0.08, m.sandstein);
  quader(g, 'S', P.z0, bx - 0.35, bx + 0.35, 6.0, 6.9, 0.03, 0.1, m.sandstein);
  tafel(g, 'sb-bogen', ['SPEICHERBOGEN', 'erbaut 1888'], '#3a2a22', '#e9dcc0', 'S', P.z0, bx - 2.6, bx + 2.6, 7.4, 8.5);
  for (let e = 0; e < 1; e++) for (const dx of [-1.6, 1.6]) { quader(g, 'S', P.z0, bx + dx - 0.6, bx + dx + 0.6, 9.2, 10.9, 0.002, 0.04, m.sandstein); flaeche(g, 'S', P.z0, bx + dx - 0.48, bx + dx + 0.48, 9.32, 10.78, 0.05, m.glasAus, [0, 0, 0.25, 1]); }
  gesims(g, 'S', P.z0, A.x1, bx + 3.5, 11.7, 12, 0.002, 0.24, m.sandstein);
  // Galerie: Backstein mit großer Glasfront
  koerper(g, bx + 3.5, P.x1, P.z0 - 12, P.z0, 9, m.ziegelHof, 1.2);
  fassade(g, 'S', P.z0, bx + 3.5, P.x1, { wand: m.ziegelHof, wuv: 1.2, etagen: 3, dunkel: 0.3 }, r, [[bx + 3.5, P.x1]]);
  tuer(g, 'S', P.z0, G.tuer, 1.1); schau(g, 'S', P.z0, G.tuer + 1.1, P.x1 - 0.8, 0.4, 2.7); schau(g, 'S', P.z0, bx + 4.1, G.tuer - 1.1, 0.4, 2.7);
  tafel(g, 'sb-galerie', ['GALERIE SPEICHER 5', 'Vernissage am Samstag'], '#6b3a5b', '#f4ecd9', 'S', P.z0, bx + 4.2, P.x1 - 0.7, 3.05, 4.1);
  koerper(g, W0 - 14, W0, -14, 0, 12, m.ziegelHof, 1.2); koerper(g, W1, W1 + 14, -14, 0, 12, m.ziegel, 1.2);
  // Lichterkette quer über den Platz
  for (const z of [-6, -12.5]) for (let i = 0; i <= 18; i++) {
    const t = i / 18, x = P.x0 + (P.x1 - P.x0) * t, y = 5.9 - Math.sin(t * Math.PI) * 1.1;
    if (i < 18) { const t2 = (i + 1) / 18; stab(g, x, y, z, P.x0 + (P.x1 - P.x0) * t2, 5.9 - Math.sin(t2 * Math.PI) * 1.1, z, 0.014, m.eisen); }
    if (i > 0 && i < 18) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), m.lampe); k.position.set(x, y - 0.1, z); k.userData.cast = false; g.add(k); }
  }
  // Möbel aus dem Bauplan
  let sn = 0;
  for (const f of FURNITURE) {
    if (!f.art.startsWith('sb_')) continue;
    const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
    if (f.art === 'sb_laterne') laterne(ctx, cx, cz);
    else if (f.art === 'sb_baum') { baum(g, cx, cz, { h: 3.6, r: 0.24, kr: 2.5, n: 7, saat: Math.round(cx * 5) }); ctx.flecken.push([cx - 4, cx + 4, cz - 3, Math.min(cz + 3, 3.8)]); }
    else if (f.art === 'sb_bank') bank(g, f, 'N');
    else if (f.art === 'sb_stand') stand(g, f, r, sn++);
    else if (f.art === 'sb_halt') halt(g, cx, cz, 'sb', 'Hafenbahn 2', 'Speicherbogen', '#235a86');
    else if (f.art === 'sb_staffelei') {
      for (const dx of [-0.32, 0.32]) stab(g, cx + dx, 0, cz + 0.22, cx + dx * 0.3, 1.75, cz - 0.05, 0.035, m.rohholz);
      stab(g, cx, 0, cz - 0.3, cx, 1.75, cz - 0.05, 0.035, m.rohholz); kasten(g, cx, 0.62, cz + 0.13, 0.76, 0.04, 0.08, m.rohholz);
      const bild = kasten(g, cx, 0.66, cz + 0.09, 0.66, 0.84, 0.03, weiss); bild.rotation.x = -0.14;
      const fl = (dx: number, dy: number, w: number, h: number, mm: THREE.Material): void => { const q = kasten(g, cx + dx, 0.66 + dy, cz + 0.115 - dy * 0.14, w, h, 0.012, mm); q.rotation.x = -0.14; };
      fl(0, 0.05, 0.56, 0.3, m.blau); fl(-0.1, 0.36, 0.3, 0.2, tuerkis); fl(0.14, 0.42, 0.2, 0.26, m.orange); fl(0.02, 0.68, 0.5, 0.1, pflaume);
    }
  }
  for (const x of [A.tuer - 1.9, G.tuer + 2.4]) { kasten(g, x, 0, P.z0 + 0.45, 0.5, 0.5, 0.5, m.sattel); for (let i = 0; i < 4; i++) klumpen(g, x + (r() - 0.5) * 0.3, 0.66 + r() * 0.2, P.z0 + 0.45 + (r() - 0.5) * 0.3, 0.22, m.laub[i % 3]!); }
  const nie = new Set<THREE.Material>([m.gehweg, m.klein, m.kopf, m.kegel, m.schein, m.schild, m.lampe, m.zaun, m.markise, wasser, dunkel]);
  einheitlich(g, nie); root.add(bake(g, 'speicherbogen-starr')); root.add(laubschatten(ctx.flecken)); root.add(lichtstreifen(ctx.lichter));
  return root;
}

/* ================================ Südstrand ================================ */
function bauSuedstrand(): { g: THREE.Group; rad: THREE.Group; gondeln: THREE.Object3D[] } {
  const m = am(); const root = new THREE.Group(); root.name = 'suedstrand';
  const ctx: BauCtx = { roh: new THREE.Group(), dach: new THREE.Group(), kette: new THREE.Group(), lichter: [], flecken: [] };
  const g = ctx.roh; const r = rng(1217); const S = SU.strasse; const W0 = S.x0 - 14, W1 = S.x1 + 14;
  const sand = farbe('sand', 0xe3cf9d, 0.95), meer = std('viertel:meer', { color: 0x2f7f93, rough: 0.18, metal: 0.2 }), weiss = farbe('weiss', 0xece6d8, 0.7);
  const radweg = farbe('radweg', 0x3f7d8c, 0.9), tuerkis = farbe('eisvogel', 0x1f9aa6, 0.6), rosa = farbe('huette-rosa', 0xd98a8a, 0.8), mint = farbe('huette-mint', 0x8fc4ab, 0.8);
  // Promenade: helle Platten, Radweg als blaues Band, Gleise, Ufermauer
  const masten: number[] = []; for (let x = S.x0 + 8; x < S.x1; x += 24) masten.push(x);
  strasse(g, W0, W1, masten, m.gehweg);
  boden(g, W0, W1, 1.9, 3.9, 0.004, radweg); for (let x = W0 + 2; x < W1; x += 6) boden(g, x, x + 2.2, 2.86, 2.94, 0.007, weiss);
  const ps = POINTS['p:wette_start']!, pz = POINTS['p:wette_ziel']!;
  boden(g, ps.x - 0.12, ps.x + 0.12, 1.9, 3.9, 0.008, weiss);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) boden(g, pz.x + j * 0.25, pz.x + j * 0.25 + 0.25, 1.9 + i * 0.25, 2.15 + i * 0.25, 0.008, weiss);
  kasten(g, (W0 + W1) / 2, 0, 12.7, W1 - W0, 1.0, 0.4, m.sandstein); kasten(g, (W0 + W1) / 2, 1.0, 12.7, W1 - W0, 0.1, 0.52, m.granit);
  bauende(ctx, S.x0, r, -1); bauende(ctx, S.x1, r, 1);
  // Strand und Meer
  boden(g, W0 - 30, W1 + 30, 12.9, 46, -0.5, sand).userData.cast = false; kasten(g, (W0 + W1) / 2, -0.5, 12.95, W1 - W0, 0.5, 0.1, m.sandstein);
  boden(g, W0 - 200, W1 + 200, 44, 420, -0.62, meer).userData.cast = false;
  for (let x = W0 + 6; x < W1; x += 7 + r() * 5) {
    const z = 17 + r() * 20; if (Math.abs(x - SU.pier.x) < 8) continue;
    if (r() < 0.55) { // Strandkorb
      const mm = [weiss, m.blau, m.rot, tuerkis][Math.floor(r() * 4)]!; const ry = (r() - 0.5) * 0.8;
      kasten(g, x, -0.5, z, 1.3, 0.55, 0.9, m.rohholz, ry); kasten(g, x, 0.05, z - 0.3, 1.3, 1.1, 0.3, mm, ry); kasten(g, x, 1.15, z - 0.1, 1.36, 0.1, 0.8, mm, ry);
    } else { // Sonnenschirm mit Handtuch
      const mm = [m.rot, m.gelb, m.orange, tuerkis][Math.floor(r() * 4)]!;
      stab(g, x, -0.5, z, x + 0.15, 1.7, z, 0.04, weiss); const k = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.5, 8), mm); k.position.set(x + 0.15, 1.9, z); g.add(k);
      kasten(g, x + 0.5, -0.49, z + 0.5, 0.8, 0.02, 1.7, [weiss, m.blau, rosa][Math.floor(r() * 3)]!, r());
    }
  }
  for (let i = 0; i < 5; i++) { // Segelboote
    const x = W0 + 20 + i * 44 + r() * 14, z = 80 + r() * 90; kasten(g, x, -0.6, z, 5, 0.8, 1.6, weiss);
    stab(g, x, 0.2, z, x, 7, z, 0.08, m.eisen); viereck(g, [x + 0.2, 0.8, z, x + 3.2, 0.8, z, x + 0.2, 6.6, z], weiss); viereck(g, [x - 0.2, 0.8, z, x - 0.2, 5.6, z, x - 2.4, 0.8, z], i % 2 ? m.rot : weiss);
  }
  // Strandhütten im Norden: Giebelhäuschen in wechselnden Farben, dahinter Dünen und der Leuchtturm
  const bunt = [m.blau, weiss, m.rot, mint, m.gelb, rosa, tuerkis, m.orange]; const V = SU.verleih;
  let hn = 0;
  for (let x = W0; x < W1 - 1; ) {
    const verleih = x <= V.x - 3.2 && x + 4.4 > V.x - 3.2;
    const x0 = verleih ? V.x - 3.2 : x, b = verleih ? 6.4 : 4.4, x1 = x0 + b - 0.4, h = verleih ? 3.0 : 2.5, mm = verleih ? m.orange : bunt[hn++ % bunt.length]!;
    kasten(g, (x0 + x1) / 2, 0, -2.3, x1 - x0, h, 4.6, mm); kasten(g, (x0 + x1) / 2, 0, 0.02, x1 - x0 + 0.1, 0.25, 0.08, weiss);
    viereck(g, [x0, h, 0.01, x1, h, 0.01, (x0 + x1) / 2, h + 1.15, 0.01], mm);
    const d = 0.25; viereck(g, [x0 - d, h - 0.12, 0.4, (x0 + x1) / 2, h + 1.25, 0.4, (x0 + x1) / 2, h + 1.25, -4.8, x0 - d, h - 0.12, -4.8], weiss); viereck(g, [(x0 + x1) / 2, h + 1.25, 0.4, x1 + d, h - 0.12, 0.4, x1 + d, h - 0.12, -4.8, (x0 + x1) / 2, h + 1.25, -4.8], weiss);
    for (const px of [x0, x1 - 0.12]) quader(g, 'S', 0, px, px + 0.12, 0, h, 0.002, 0.03, weiss);
    if (!verleih) {
      const tx = (x0 + x1) / 2; quader(g, 'S', 0, tx - 0.5, tx + 0.5, 0, 2.0, 0.002, 0.04, weiss); quader(g, 'S', 0, tx - 0.38, tx + 0.38, 0.12, 1.88, 0.04, 0.05, mm);
      quader(g, 'S', 0, tx + 0.26, tx + 0.32, 0.95, 1.07, 0.05, 0.08, m.messing);
      const fen = new THREE.Mesh(new THREE.CircleGeometry(0.24, 12), m.glasAus); fen.position.set(tx, h + 0.38, 0.03); fen.userData.cast = false; g.add(fen);
    } else {
      // Nicos Radverleih: offene Theke, Schild, Leihräder daneben
      quader(g, 'S', 0, x0 + 0.5, x1 - 2.3, 1.0, 2.3, 0.004, 0.012, farbe('bogenschatten', 0x14181a, 1)); quader(g, 'S', 0, x0 + 0.4, x1 - 2.2, 0.9, 1.0, 0.002, 0.3, m.rohholz);
      quader(g, 'S', 0, x1 - 1.7, x1 - 0.6, 0, 2.05, 0.002, 0.04, weiss);
      tafel(g, 'su-verleih', ['NICOS RADVERLEIH', 'Stunde 3 € · Tag 12 €'], '#f4ecd9', '#b9521a', 'S', 0, x0 + 0.5, x1 - 0.5, 2.36, 3.05, 0.05);
      markise(g, x0 + 0.3, x1 - 2.1, 0, 2.3, 1.2);
    }
    x = x0 + b;
  }
  for (const f of FURNITURE) {
    if (!f.art.startsWith('su_')) continue;
    const cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2;
    if (f.art === 'su_laterne') laterne(ctx, cx, cz);
    else if (f.art === 'su_bank') bank(g, f, 'N');
    else if (f.art === 'su_halt') halt(g, cx, cz, cx < 1270 ? 'su1' : 'su2', 'Kiezbahn 1', cx < 1270 ? 'Südstrand' : 'Rummelpier', '#2f6b4f');
    else if (f.art === 'su_raeder') { stab(g, f.x0, 0.75, cz + 0.1, f.x1, 0.75, cz + 0.1, 0.04, m.stahl); for (const px of [f.x0, f.x1]) stab(g, px, 0, cz + 0.1, px, 0.75, cz + 0.1, 0.04, m.stahl); for (let i = 0; i < 4; i++) fahrrad(g, f.x0 + 0.35 + i * 0.63, 0, cz - 0.05, Math.PI / 2 + 0.05, 0.1); }
  }
  for (let i = 0; i < 14; i++) { const x = W0 + i * 16 + r() * 8; klumpen(g, x, -0.6, -11 - r() * 9, 5 + r() * 4, sand, 0.45); for (let k = 0; k < 3; k++) klumpen(g, x + (r() - 0.5) * 6, 1.4 + r(), -9 - r() * 5, 0.5 + r() * 0.4, m.laub[k]!, 1.6); }
  { const lx = 1262, lz = -24; for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.7 - i * 0.16, 1.86 - i * 0.16, 4.2, 14), i % 2 ? weiss : m.rot); c.position.set(lx, 2.1 + i * 4.2, lz); g.add(c); }
    const gal = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.25, 14), m.eisen); gal.position.set(lx, 21.1, lz); g.add(gal);
    const lam = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.7, 10), m.lampe); lam.position.set(lx, 22.1, lz); lam.userData.cast = false; g.add(lam);
    const hut = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.2, 10), m.rot); hut.position.set(lx, 23.5, lz); g.add(hut); }
  // Rummelpier: Tor mit Lichterbogen, Steg auf Pfählen, Buden
  const px = SU.pier.x;
  for (const dx of [-3.4, 3.4]) { kasten(g, px + dx, 0, 12.7, 0.7, 5.2, 0.7, weiss); kasten(g, px + dx, 5.2, 12.7, 0.95, 0.3, 0.95, m.rot); const ku = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), m.lampe); ku.position.set(px + dx, 5.84, 12.7); ku.userData.cast = false; g.add(ku); }
  tafel(g, 'su-pier', ['RUMMELPIER'], '#a8322a', '#fff3d6', 'N', 12.7, px - 3.05, px + 3.05, 3.9, 5.1, 0.05);
  for (let i = 0; i <= 12; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), m.lampe); k.position.set(px - 3 + i * 0.5, 5.32 + Math.sin(i / 12 * Math.PI) * 0.5, 12.6); k.userData.cast = false; g.add(k); }
  { const gitter = new THREE.Mesh(new THREE.PlaneGeometry(6.1, 2.6), m.zaun); gitter.position.set(px, 1.3, 12.55); gitter.rotation.y = Math.PI; (gitter.geometry.getAttribute('uv') as THREE.BufferAttribute).set([0, 6, 14, 6, 0, 0, 14, 0]); gitter.userData.cast = false; g.add(gitter);
    stab(g, px - 3.05, 2.62, 12.55, px + 3.05, 2.62, 12.55, 0.05, m.eisen); stab(g, px, 0, 12.55, px, 2.62, 12.55, 0.05, m.eisen); }
  kasten(g, px, 0.55, 49, 9, 0.3, 72, m.rohholz); for (let z = 16; z < 86; z += 6) for (const dx of [-4, 4]) stab(g, px + dx, -1, z, px + dx, 0.6, z, 0.3, m.rohholz);
  for (let z = 14; z < 85; z += 2.4) for (const dx of [-4.4, 4.4]) stab(g, px + dx, 0.85, z, px + dx, 1.85, z, 0.05, weiss);
  for (const dx of [-4.4, 4.4]) stab(g, px + dx, 1.85, 13.2, px + dx, 1.85, 85, 0.06, weiss);
  for (const [z, mm] of [[24, m.rot], [33, tuerkis], [70, m.gelb]] as const) { kasten(g, px - 2.6, 0.85, z, 2.6, 2.3, 2.6, weiss); const d = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.5, 4), mm); d.rotation.y = Math.PI / 4; d.position.set(px - 2.6, 3.9, z); g.add(d); }
  { const karu = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.3, 14), m.rot); karu.position.set(px + 1.4, 1.0, 78); g.add(karu); const kd = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.8, 14), m.gelb); kd.position.set(px + 1.4, 4.6, 78); g.add(kd); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; stab(g, px + 1.4 + Math.cos(a) * 2.5, 1.1, 78 + Math.sin(a) * 2.5, px + 1.4 + Math.cos(a) * 2.5, 3.8, 78 + Math.sin(a) * 2.5, 0.06, weiss); } }
  // Riesenrad: Stützen starr, das Rad selbst dreht sich
  const ry = 13.2, rz = 52; for (const dx of [-5.2, 5.2]) for (const dz of [-1.4, 1.4]) stab(g, px + dx, 0.8, rz + dz, px, ry, rz + dz * 0.4, 0.3, weiss);
  const nie = new Set<THREE.Material>([m.gehweg, m.klein, m.kegel, m.schein, m.schild, m.lampe, m.zaun, m.markise, sand, meer, radweg]);
  einheitlich(g, nie); root.add(bake(g, 'suedstrand-starr')); root.add(lichtstreifen(ctx.lichter));
  const rad = new THREE.Group(); rad.position.set(px, ry, rz); const gondeln: THREE.Object3D[] = [];
  const reif = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.16, 6, 40), weiss); rad.add(reif); const reif2 = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.08, 5, 36), m.rot); rad.add(reif2);
  const nabe = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.2, 12), m.rot); nabe.rotation.x = Math.PI / 2; rad.add(nabe);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2; stab(rad, 0, 0, 0, Math.cos(a) * 10.5, Math.sin(a) * 10.5, 0, 0.07, weiss);
    const go = new THREE.Group(); go.position.set(Math.cos(a) * 10.5, Math.sin(a) * 10.5, 0);
    const k = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 1.3), bunt[i % bunt.length]!); k.position.y = -1.15; go.add(k);
    const da = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.5, 6), weiss); da.position.y = -0.3; go.add(da);
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), m.lampe); go.add(l);
    rad.add(go); gondeln.push(go);
  }
  root.add(rad);
  return { g: root, rad, gondeln };
}

/** Yaras Entwurf im Schaufenster: Möwe und Schriftzug auf der gewählten Farbe. */
function schildBild(hex: string): THREE.CanvasTexture {
  return canvasTex('viertel:laden-' + hex, 384, 256, (c, w, h) => {
    c.fillStyle = hex; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff3d6'; c.lineWidth = 6; c.strokeRect(12, 12, w - 24, h - 24);
    c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(112, 96); c.quadraticCurveTo(152, 44, 192, 92); c.quadraticCurveTo(232, 44, 272, 96); c.stroke();
    c.fillStyle = '#fff3d6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "700 54px Georgia, 'Times New Roman', serif"; c.fillText('KRAUTKIEZ', w / 2, 150);
    c.font = "600 26px Georgia, 'Times New Roman', serif"; c.fillText('Eck 24 · seit 1991', w / 2, 204);
  }, { repeat: false });
}

export function buildViertel(): ViertelApi {
  const root = new THREE.Group(); root.name = 'viertel';
  const wk = bauWerftkai(), sb = bauSpeicherbogen(), su = bauSuedstrand();
  root.add(wk.g, sb, su.g); wk.g.visible = false; sb.visible = false; su.g.visible = false;
  const sp = POINTS['p:schaufenster']!;
  const sm = new THREE.MeshStandardMaterial({ roughness: 0.75 });
  const ladenschild = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.52), sm); ladenschild.position.set(sp.x, 1.32, 0.085); ladenschild.visible = false; ladenschild.name = 'ladenschild';
  let farbeJetzt = '';
  return {
    root, werftkai: wk.g, speicherbogen: sb, suedstrand: su.g, ladenschild,
    update(dt: number, f: FrameCtx): void {
      const haengt = f.state.flags['schildHaengt'] === true; ladenschild.visible = haengt;
      if (haengt) {
        const id = String(f.state.flags['schildFarbe'] ?? '');
        if (id !== farbeJetzt) { farbeJetzt = id; sm.map = schildBild(istSchildFarbe(id) ? SCHILD_FARBEN[id].hex : '#2F5D7C'); sm.needsUpdate = true; }
      }
      if (su.g.visible) { su.rad.rotation.z += dt * 0.11; for (const go of su.gondeln) go.rotation.z = -su.rad.rotation.z; }
    },
  };
}

/**
 * Gasse und Innenhof: Pflaster mit Rinne, Mauern, Wandlaterne, Wegschild, Tonnen, Kisten, Bennos Kistenstapel, Bank,
 * Hofbaum, Radständer, Hortensie; Werkstatt-Front mit Torbogen, offenen Torflügeln, Kette mit Zettel, Hängelampe und
 * 3 m tiefer Innenraum-Kulisse; dazu die Umgebung hinter den Mauern (Hinterhaus, Gärten, Rückgebäude).
 * Lage und Maße aus world/layout.ts.
 */
import * as THREE from 'three';
import { rng, std } from '../kit';
import { B, DOORS, FURNITURE, T, type Furniture } from '../../world/layout';
import { am } from './aussen-material';
import { fenster, flaeche, klumpen, quader, schild, schildUV, stab, viereck, type BauCtx } from './fassade';
import { bank, baum, boden, fahrrad, kasten, obstkiste } from './strasse';
import { wandlampe } from './haus';

const A = T / 2;
const ZW = 1.2;
const moebel = (id: string): Furniture => FURNITURE.find(f => f.id === id)!;

function zyl(g: THREE.Object3D, x: number, y0: number, y1: number, z: number, r0: number, r1: number, m: THREE.Material, seg = 8): THREE.Mesh {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg), m); me.position.set(x, (y0 + y1) / 2, z); g.add(me); return me;
}

/** Stapel Kisten: n Stück übereinander, leicht verdreht. */
function stapel(g: THREE.Object3D, x: number, z: number, n: number, w: number, d: number, r: () => number, mats: THREE.Material[]): void {
  for (let i = 0; i < n; i++) kasten(g, x + (r() - 0.5) * 0.03, i * 0.3, z + (r() - 0.5) * 0.03, w, 0.295, d, mats[i % mats.length]!, (r() - 0.5) * 0.12);
}

function tonne(g: THREE.Object3D, x: number, z: number, deckel: THREE.Material): void {
  const m = am();
  kasten(g, x, 0.08, z, 0.54, 0.9, 0.62, m.tonne); kasten(g, x - 0.01, 0.98, z, 0.6, 0.07, 0.7, deckel);
  kasten(g, x + 0.3, 0.86, z, 0.05, 0.05, 0.5, m.rille);
  for (const dz of [-0.24, 0.24]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 8), m.rille); w.rotation.x = Math.PI / 2; w.position.set(x - 0.2, 0.09, z + dz); g.add(w); }
}

/** Gasse: Boden, Rinne, Flicken, Wandlaterne, Wegschild, Tonnen, Getränkekisten, Efeu. */
function gasse(ctx: BauCtx, r: () => number): void {
  const m = am(); const g = ctx.roh; const G = B.gasse;
  boden(g, G.x0 + A, G.x1 - A, B.haus.z0 - A, 0.1, 0, m.kopf, 1.0);
  boden(g, -1.65, -1.35, G.z0, 0.1, 0.004, m.granit);
  boden(g, -2.5, -1.95, -4.1, -3.3, 0.005, m.asphalt); boden(g, -1.15, -0.5, -9.6, -8.9, 0.005, m.asphalt);
  wandlampe(ctx, -A, 3.0, -7, -1, 0, 2.6);
  wandlampe(ctx, -A, 3.0, -1.6, -1, 0, 2.2);
  // Wegschild als Ausleger an der Hausecke, von der Straße aus lesbar
  kasten(g, -0.82, 2.12, 0.12, 1.34, 0.5, 0.035, m.holzwerk);
  schild(g, 'weg', 'S', 0.12, -1.45, -0.19, 2.16, 2.58, 0.02); schild(g, 'weg', 'N', 0.12, -1.45, -0.19, 2.16, 2.58, 0.02);
  stab(g, -0.15, 2.68, 0.12, -1.5, 2.68, 0.12, 0.03, m.eisen); stab(g, -0.15, 3.05, 0.12, -0.9, 2.7, 0.12, 0.02, m.eisen);
  const t = moebel('m:tonnen'); const tx = (t.x0 + t.x1) / 2;
  tonne(g, tx, t.z0 + 0.4, m.rille); tonne(g, tx, t.z1 - 0.4, m.gelb);
  const k = moebel('m:getraenkekisten'); const kx = (k.x0 + k.x1) / 2;
  stapel(g, kx, k.z0 + 0.2, 3, 0.4, 0.36, r, [m.kiste, m.kiste, m.rot]); stapel(g, kx, (k.z0 + k.z1) / 2, 2, 0.4, 0.36, r, [m.kiste, m.gelb]);
  stapel(g, kx, k.z1 - 0.2, 3, 0.4, 0.36, r, [m.rot, m.kiste, m.kiste]);
  // Efeu an der Westwand der Gasse und an der Hofmauer
  flaeche(g, 'O', G.x0, -11.6, -8.6, 0.1, 4.2, A + 0.03, m.efeu); flaeche(g, 'O', G.x0, -14.6, -12.3, 0, 3.1, A + 0.03, m.efeu);
  // Seitenwand von Haus A: Sockel, kleine Fenster, Regenrohr, Lüftungsgitter
  const r2 = rng(640);
  quader(g, 'O', G.x0, B.haus.z0, 0, 0, 0.5, A, A + 0.03, m.sockel);
  for (const z of [-9.2, -3.4]) fenster(g, 'O', G.x0, z, 3.7, { w: 0.8, h: 1.2, tWand: A, r: r2, dunkel: 0.5 });
  fenster(g, 'O', G.x0, -6.2, 1.5, { w: 0.7, h: 0.9, tWand: A, r: r2, dunkel: 0.8 });
  zyl(g, G.x0 + A + 0.08, 0, 6, -0.5, 0.05, 0.05, m.sockel, 6);
  quader(g, 'O', G.x0, -1.9, -1.4, 0.7, 1.0, A, A + 0.02, m.rille);
  quader(g, 'O', G.x0, B.haus.z0, 0.1, 5.7, 5.85, A, A + 0.08, m.sandstein);
  // Regenrohr und Kellerfenster an der Backsteinwand
  zyl(g, -A - 0.08, 0, 9, -11.6, 0.055, 0.055, m.sockel, 6);
  quader(g, 'W', 0, -5.2, -4.4, 0.25, 0.6, A, A + 0.02, m.rille);
}

/** Werkstatt: Körper, Front mit Bogen, Tor, Kette, Kulisse. */
function werkstatt(ctx: BauCtx): void {
  const m = am(); const g = ctx.roh; const W = B.werkstatt; const zf = W.z1; const [ta, tb] = W.tor; const tm = (ta + tb) / 2;
  const H = 4.5, kae = 2.6, stich = 0.5, halb = (tb - ta) / 2;
  const R = (halb * halb + stich * stich) / (2 * stich), cy = kae + stich - R, wk = Math.asin(halb / R);   // Bogenmitte und halber Öffnungswinkel
  const a0 = Math.PI / 2 + wk, a1 = Math.PI / 2 - wk;
  // Frontwand als Umriss mit Bogen- und Fensteröffnung
  const sh = new THREE.Shape(); sh.moveTo(W.x0 - A, 0); sh.lineTo(W.x1 + A, 0); sh.lineTo(W.x1 + A, H); sh.lineTo(W.x0 - A, H); sh.closePath();
  const tor = new THREE.Path(); tor.moveTo(ta, 0); tor.lineTo(ta, kae); tor.absarc(tm, cy, R, a0, a1, true); tor.lineTo(tb, 0); tor.closePath(); sh.holes.push(tor);
  const fe = new THREE.Path(); fe.moveTo(0.8, 1.0); fe.lineTo(0.8, 1.9); fe.absarc(1.3, 1.9, 0.5, Math.PI, 0, true); fe.lineTo(1.8, 1.0); fe.closePath(); sh.holes.push(fe);
  const wand = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false, curveSegments: 10 }), m.ziegelHof);
  wand.position.set(0, 0, zf - A); wand.userData.wuv = ZW; g.add(wand);
  // Rollschicht aus neun Keilen
  for (let i = 0; i < 9; i++) {
    const a = a0 + (a1 - a0) * (i + 0.5) / 9; const k = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.06), m.rollschicht);
    k.position.set(tm + Math.cos(a) * (R + 0.125), cy + Math.sin(a) * (R + 0.125), zf + A + 0.02); k.rotation.z = a - Math.PI / 2; g.add(k);
  }
  for (const x of [ta - 0.13, tb + 0.13]) quader(g, 'S', zf, x - 0.13, x + 0.13, kae - 0.12, kae + 0.04, A, A + 0.06, m.sandstein);
  // Schildfeld im Bogen (die Wand schneidet die Ecken ab), Kämpferbalken
  schild(g, 'werkstatt', 'S', zf, ta, tb, 2.2, 3.1, 0.02);
  quader(g, 'S', zf, ta, tb, 2.12, 2.22, -0.08, 0.1, m.kassette);
  // Rundbogenfenster mit grünen Sprossen
  flaeche(g, 'S', zf, 0.8, 1.8, 1.0, 2.4, -0.02, m.oberlicht);
  quader(g, 'S', zf, 1.27, 1.33, 1.0, 2.4, -0.03, 0.04, m.rahmenGruen); quader(g, 'S', zf, 0.8, 1.8, 1.86, 1.92, -0.03, 0.04, m.rahmenGruen);
  quader(g, 'S', zf, 0.8, 1.8, 1.42, 1.47, -0.03, 0.04, m.rahmenGruen); quader(g, 'S', zf, 0.72, 1.88, 0.92, 1.0, A, A + 0.1, m.sandstein);
  // Seiten, Rückwand, Dach
  quader(g, 'W', W.x0, W.z0, zf - A, 0, H, -A, A, m.ziegelHof, ZW); quader(g, 'O', W.x1, W.z0, zf - A, 0, H, -A, A, m.ziegelHof, ZW);
  quader(g, 'N', W.z0, W.x0 - A, W.x1 + A, 0, H, -A, A, m.ziegelHof, ZW);
  const xa = W.x0 - 0.35, xb = W.x1 + 0.35, eS = zf + 0.45, eN = W.z0 - 0.45, zF = (W.z0 + zf) / 2, yF = 6.1, tr = H - 0.02;
  viereck(g, [xa, tr, eS, xb, tr, eS, xb, yF, zF, xa, yF, zF], m.schiefer, 1.2); viereck(g, [xb, tr, eN, xa, tr, eN, xa, yF, zF, xb, yF, zF], m.schiefer, 1.2);
  viereck(g, [W.x0 - A, H, W.z0, W.x0 - A, H, zf, W.x0 - A, yF - 0.1, zF], m.ziegelHof, ZW); viereck(g, [W.x1 + A, H, zf, W.x1 + A, H, W.z0, W.x1 + A, yF - 0.1, zF], m.ziegelHof, ZW);
  quader(g, 'S', zf, xa, xb, H - 0.14, H, A, A + 0.3, m.holzwerk);
  // Torflügel, 100° nach außen offen: unten Kassetten, oben 2 × 4 Scheiben
  const torglas = std('aussen:torglas', { color: 0x4a5f62, rough: 0.2, metal: 0.1 });
  for (const li of [true, false]) {
    const fl = new THREE.Group(); fl.position.set(li ? ta : tb, 0, zf + A); fl.rotation.y = li ? -100 * Math.PI / 180 : -80 * Math.PI / 180; g.add(fl);
    kasten(fl, 0.6, 0.03, 0, 1.2, 2.17, 0.05, m.kassette);
    for (const px of [0.33, 0.87]) kasten(fl, px, 0.16, 0, 0.42, 0.86, 0.064, m.holzwerk);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) kasten(fl, 0.33 + i * 0.54, 1.18 + j * 0.245, 0, 0.44, 0.2, 0.058, torglas);
    kasten(fl, li ? 1.08 : 0.12, 1.02, 0.05, 0.03, 0.16, 0.04, m.messing);
  }
  // Kette mit Zettel (z:werkstatt_kette) – eigene Gruppe, verschwindet nach M06
  const kg = ctx.kette;
  const yk = (x: number) => 0.98 - 0.2 * (1 - ((x - tm) / halb) ** 2);
  for (let i = 0; i < 12; i++) { const xa2 = ta + (tb - ta) * i / 12, xb2 = ta + (tb - ta) * (i + 1) / 12; stab(kg, xa2, yk(xa2), zf, xb2, yk(xb2), zf, i % 2 ? 0.035 : 0.026, m.eisen); }
  for (const x of [ta + 0.02, tb - 0.02]) kasten(kg, x, 0.92, zf, 0.05, 0.12, 0.08, m.eisen);
  kasten(kg, tm, 0.3, zf + 0.008, 0.86, 0.44, 0.016, m.rohholz);
  schild(kg, 'mira', 'S', zf, tm - 0.4, tm + 0.4, 0.32, 0.72, 0.02); schild(kg, 'mira', 'N', zf, tm - 0.4, tm + 0.4, 0.32, 0.72, 0.004);
  for (const dx of [-0.33, 0.33]) stab(kg, tm + dx, 0.73, zf + 0.01, tm + dx * 1.1, yk(tm + dx * 1.1), zf, 0.012, m.eisen);
  boden(g, ta, tb, zf - A - 0.02, zf + A + 0.02, 0.006, m.granit);
  // Hängelampe über dem Bogen
  wandlampe(ctx, tm, 3.5, zf + A, 0, 1, 2.8);
  // Innenraum als Kulisse (3 m tief)
  const zi = zf - A, zr = zf - 2.9, hi = 4.3; const ix0 = W.x0 + A, ix1 = W.x1 - A;
  boden(g, ix0, ix1, zr, zi, 0.002, m.werkBoden);
  flaeche(g, 'S', zr, ix0, ix1, 0, hi, 0, m.putzHell).userData.wuv = 3;
  flaeche(g, 'O', ix0, zr, zi, 0, hi, 0, m.putzHell).userData.wuv = 3; flaeche(g, 'W', ix1, zr, zi, 0, hi, 0, m.putzHell).userData.wuv = 3;
  const decke = new THREE.Mesh(new THREE.PlaneGeometry(ix1 - ix0, zi - zr), m.holz); decke.rotation.x = Math.PI / 2; decke.position.set((ix0 + ix1) / 2, hi, (zr + zi) / 2); decke.userData.cast = false; g.add(decke);
  // Werkbank mit Lochwand
  kasten(g, tm + 0.1, 0.84, zr + 0.38, 2.4, 0.06, 0.7, m.holz); kasten(g, tm + 0.1, 0.25, zr + 0.38, 2.2, 0.04, 0.55, m.rohholz);
  for (const dx of [-1.1, 1.1]) for (const dz of [0.1, 0.66]) kasten(g, tm + 0.1 + dx, 0, zr + dz, 0.07, 0.84, 0.07, m.holz);
  kasten(g, tm - 0.6, 0.9, zr + 0.3, 0.34, 0.2, 0.24, m.rot); kasten(g, tm + 0.8, 0.9, zr + 0.34, 0.22, 0.12, 0.3, m.stahl);
  flaeche(g, 'S', zr, tm - 1.1, tm + 1.3, 1.2, 2.1, 0.02, m.schild, schildUV('lochwand'));
  // Rad am Montageständer, Reifen an der Wand, Regal
  fahrrad(g, tm + 1.9, 0.42, zr + 1.3, 0.5, 0); stab(g, tm + 1.9, 0, zr + 1.3, tm + 1.9, 1.25, zr + 1.3, 0.05, m.eisen); kasten(g, tm + 1.9, 0, zr + 1.3, 0.5, 0.04, 0.5, m.eisen);
  const reif = new THREE.TorusGeometry(0.31, 0.03, 5, 14);
  for (const [x, y] of [[ix0 + 1.0, 2.4], [ix0 + 1.7, 2.55], [ix1 - 0.9, 2.5]] as const) { const t = new THREE.Mesh(reif, m.rille); t.position.set(x, y, zr + 0.05); g.add(t); }
  kasten(g, ix0 + 1.3, 0, zr + 0.25, 1.5, 1.5, 0.4, m.rohholz); kasten(g, ix0 + 1.3, 1.5, zr + 0.25, 0.5, 0.25, 0.3, m.kiste);
  // Pendelleuchten mit warmem Schein auf Boden und Rückwand
  for (const x of [tm - 0.8, tm + 0.9]) {
    stab(g, x, hi, zr + 1.5, x, 3.12, zr + 1.5, 0.014, m.eisen);
    const sc = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 8, 1, true), m.eisen); sc.position.set(x, 3.08, zr + 1.5); g.add(sc);
    const bi = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), m.lampe); bi.position.set(x, 2.98, zr + 1.5); bi.userData.cast = false; g.add(bi);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.8), m.schein); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.03, zr + 1.5); s.userData.cast = false; s.userData.receive = false; g.add(s);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.0), m.schein); w.position.set(x, 2.2, zr + 0.03);
    const w2 = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), m.schein); w2.position.set(x, 2.5, zr + 0.035); w2.userData.cast = false; g.add(w2); w.userData.cast = false; w.userData.receive = false; g.add(w);
  }
  // Efeu beidseits der Front
  flaeche(g, 'S', zf, 5.5, 7.9, 0.2, 4.3, A + 0.03, m.efeu); flaeche(g, 'S', zf, -2.9, 0.5, 0, 3.4, A + 0.03, m.efeu);
}

/** Hof: Boden, Mauern, Möbel aus dem Bauplan, Schwellen. */
function hof(ctx: BauCtx, r: () => number): void {
  const m = am(); const g = ctx.roh; const H = B.hof;
  boden(g, H.x0 + A, H.x1 - A, H.z0 + A, B.haus.z0 - A, 0, m.kopf, 1.0);
  // Mauern West und Nord mit Abdeckstein
  quader(g, 'O', H.x0, H.z0 - A, H.z1 - A, 0, 3, -A, A, m.ziegelHof, ZW); quader(g, 'O', H.x0, H.z0 - A - 0.04, H.z1 - A, 3, 3.08, -A - 0.05, A + 0.05, m.sandstein);
  for (const [a, b] of [[H.x0 - A, B.werkstatt.x0 - A], [B.werkstatt.x1 + A, H.x1]] as const) {
    quader(g, 'S', H.z0, a, b, 0, 3, -A, A, m.ziegelHof, ZW); quader(g, 'S', H.z0, a - 0.04, b + 0.04, 3, 3.08, -A - 0.05, A + 0.05, m.sandstein);
  }
  // Hinterhaus im Osten: Brandwand 9 hoch
  const hh = new THREE.Mesh(new THREE.BoxGeometry(12 + A, 9, H.z1 - H.z0), m.brandwand); hh.position.set(H.x1 - A + (12 + A) / 2, 4.5, (H.z0 + H.z1) / 2 - A); hh.userData.wuv = 3; g.add(hh);
  kasten(g, H.x1 - A + (12 + A) / 2, 9, (H.z0 + H.z1) / 2 - A, 12.4, 0.12, H.z1 - H.z0 + 0.3, m.schiefer);
  zyl(g, H.x1 - A - 0.08, 0, 9, -19.2, 0.055, 0.055, m.sockel, 6);
  flaeche(g, 'W', H.x1, -18.6, -15.4, 0, 4.6, A + 0.03, m.efeu);
  // Möbel
  const kb = moebel('m:kisten_benno');
  kasten(g, kb.x0 + 0.32, 0, kb.z0 + 0.42, 0.6, 0.3, 0.4, m.kiste, 0.08); kasten(g, kb.x0 + 0.32, 0.3, kb.z0 + 0.42, 0.6, 0.3, 0.4, m.kiste, -0.05);
  obstkiste(g, kb.x0 + 0.32, 0.6, kb.z0 + 0.42, r, [m.rot, m.rot, m.gelb, m.laub[0]], 0, -0.05);
  kasten(g, kb.x1 - 0.22, 0, kb.z0 + 0.3, 0.4, 0.3, 0.55, m.kiste, 0.1); kasten(g, kb.x1 - 0.24, 0.3, kb.z0 + 0.3, 0.36, 0.2, 0.5, m.rohholz, -0.06);
  bank(g, moebel('m:bank_hof'), 'S');
  const ho = moebel('m:hortensie'); const hx = (ho.x0 + ho.x1) / 2, hz = (ho.z0 + ho.z1) / 2;
  kasten(g, hx, 0, hz, 0.56, 0.46, 0.56, m.rohholz); kasten(g, hx, 0.42, hz, 0.6, 0.05, 0.6, m.holz);
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; klumpen(g, hx + Math.cos(a) * 0.17, 0.62 + (i % 2) * 0.1, hz + Math.sin(a) * 0.17, 0.17, m.laub[2 - (i % 2)]!, 0.8); }
  for (let i = 0; i < 5; i++) { const a = i * 1.26; klumpen(g, hx + Math.cos(a) * 0.19, 0.78 + (i % 3) * 0.07, hz + Math.sin(a) * 0.19, 0.125, m.blau, 0.85); }
  const hb = moebel('m:hofbaum'); const bx = (hb.x0 + hb.x1) / 2, bz = (hb.z0 + hb.z1) / 2;
  baum(g, bx, bz, { h: 4.3, r: 0.2, kr: 3.0, n: 8, neig: 15 * Math.PI / 180, saat: 911 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.75, 14), m.grund); ring.rotation.x = -Math.PI / 2; ring.position.set(bx, 0.01, bz); ring.userData.cast = false; g.add(ring);
  ctx.flecken.push([H.x0 + A, 6.5, H.z0 + A, B.haus.z0 - A - 0.3]);
  const rs = moebel('m:radstaender'); const rz = (rs.z0 + rs.z1) / 2;
  for (let i = 0; i < 4; i++) {
    const x = rs.x0 + 0.15 + i * ((rs.x1 - rs.x0 - 0.3) / 3);
    stab(g, x, 0, rz - 0.22, x, 0.8, rz - 0.22, 0.035, m.eisen); stab(g, x, 0, rz + 0.22, x, 0.8, rz + 0.22, 0.035, m.eisen); stab(g, x, 0.8, rz - 0.235, x, 0.8, rz + 0.235, 0.035, m.eisen);
  }
  fahrrad(g, rs.x0 + 0.42, 0, rz + 0.32, Math.PI / 2 + 0.05, 0.12); fahrrad(g, rs.x0 + 1.25, 0, rz + 0.36, Math.PI / 2 - 0.08, -0.1);
  const ko = moebel('m:kisten_ost'); const kx = (ko.x0 + ko.x1) / 2;
  stapel(g, kx, ko.z0 + 0.22, 3, 0.6, 0.4, r, [m.kiste]); stapel(g, kx, (ko.z0 + ko.z1) / 2, 2, 0.6, 0.4, r, [m.kiste, m.rot]);
  kasten(g, kx, 0, ko.z1 - 0.2, 0.6, 0.3, 0.38, m.kiste, 0.1); obstkiste(g, kx, 0.3, ko.z1 - 0.2, r, [m.orange, m.gelb], 0, 0.1);
  // Schwellen in allen Türöffnungen (zwischen Außen- und Innenboden)
  for (const d of DOORS) if (d.pos.y === 0 && d.along === 'x') boden(g, d.pos.x - d.width / 2, d.pos.x + d.width / 2, d.pos.z - A - 0.03, d.pos.z + A + 0.03, 0.008, m.granit);
}

/** Was man über die Mauern und aus dem Dachfenster sieht: Untergrund, Gärten, Rückgebäude. */
function umgebung(ctx: BauCtx): void {
  const m = am(); const g = ctx.roh;
  boden(g, -70, 70, -48, 0.1, -0.03, m.grund);
  boden(g, -30, B.hof.x0 - A, -27, B.haus.z0 - A, -0.01, m.rasen);
  baum(g, -8.5, -17.5, { h: 3.2, r: 0.18, kr: 2.5, n: 6, saat: 301 }); baum(g, -17, -21, { h: 3.6, r: 0.2, kr: 2.8, n: 6, saat: 302 });
  kasten(g, -12, 0, -24.5, 5, 2.6, 3.5, m.rohholz); kasten(g, -12, 2.6, -24.5, 5.4, 0.12, 3.9, m.schiefer);
  // Rückgebäude im Norden schließen den Blick
  for (const [x0, x1, h, mm] of [[-34, -14, 10, m.brandwand], [-14, 4, 12.5, m.putzGelb], [4, 22, 10.5, m.brandwand], [22, 44, 12, m.putzHell]] as const) {
    const k = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, 10), mm); k.position.set((x0 + x1) / 2, h / 2, -36); k.userData.wuv = 3; g.add(k);
    kasten(g, (x0 + x1) / 2, h, -36, x1 - x0 + 0.3, 0.9, 10.3, m.schiefer);
    const r = rng(Math.round(x0) + 700);
    for (let x = x0 + 2; x < x1 - 1; x += 3) for (let y = 4.2; y < h - 2; y += 3) {
      const k = Math.floor(r() * 4) / 4;
      flaeche(g, 'S', -31, x - 0.5, x + 0.5, y, y + 1.6, 0.02, r() < 0.5 ? m.glasAus : m.glas[Math.floor(r() * 3)]!, [k, 0, k + 0.25, 1]);
    }
  }
}

/** Baut Gasse, Hof, Werkstatt und Umgebung in ctx.roh. */
export function bauHof(ctx: BauCtx): void {
  const r = rng(1220);
  gasse(ctx, r); hof(ctx, r); werkstatt(ctx); umgebung(ctx);
}

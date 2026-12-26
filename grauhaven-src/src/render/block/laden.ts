/**
 * Block innen · Laden „Eck 24“ (lichte Höhe 2,8): Dielen, Balkendecke, Innenwände mit Öffnungen, L-Theke mit Kassetten,
 * Vertrauenskasse mit Bennos Zettel, Tontöpfe mit Preisschild, Messingkasse, Rückwand mit Glasregal und Tafel,
 * Wandregal Ost, Brotauslage, Obst-Stufenregal, drei Pendelleuchten, Läufer.
 * Lage und Maße aus world/layout.ts (B, DOORS, FURNITURE, POINTS). Sichtachse Vordertür → Hintertür bei X = 4 bleibt frei.
 */
import * as THREE from 'three';
import { bake, rng } from '../kit';
import { B, DOORS, FURNITURE, POINTS, T } from '../../world/layout';
import {
  art, bild, ebene, flaeche, geoGlas, geoKiste, geoKugel, mDielenLaden, Menge, mGlas, mMessing, mPal, mPutz, mTag, pendel, q, wand, zarge, zyl,
  REGAL_BOEDEN, REGAL_BRETT, WUV_DIELEN_LADEN, WUV_PUTZ, type Farbe,
} from './innen-material';

const I = T / 2;   // Innenflächen liegen 0,15 innerhalb der Wandachsen
const moebel = (id: string) => FURNITURE.find(m => m.id === id)!;
const tuer = (id: string) => DOORS.find(d => d.id === id)!;

/** Kassette auf einer senkrechten Fläche (achse 'x': Fläche bei z = k, 'z': bei x = k), schaut nach `seite`. */
function kass(p: THREE.Object3D, achse: 'x' | 'z', k: number, seite: 1 | -1, a0: number, a1: number, y0: number, y1: number, rahmen: Farbe = 'gruenHell', feld: Farbe = 'gruenTief'): void {
  const r = 0.045; const k1 = k + seite * 0.014, kf = k + seite * 0.005;
  const st = (f: Farbe, s0: number, s1: number, u: number, o: number, kk: number) => { if (achse === 'x') q(p, f, s0, s1, u, o, k, kk); else q(p, f, k, kk, u, o, s0, s1); };
  st(rahmen, a0, a1, y0, y0 + r, k1); st(rahmen, a0, a1, y1 - r, y1, k1); st(rahmen, a0, a0 + r, y0 + r, y1 - r, k1); st(rahmen, a1 - r, a1, y0 + r, y1 - r, k1);
  st(feld, a0 + r, a1 - r, y0 + r, y1 - r, kf);
}

/** Offene Holzkiste (Rahmen + dunkles Inneres), Oberkante bei y1. */
function kiste(p: THREE.Object3D, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, f: Farbe = 'rohholz'): void {
  q(p, f, x0, x1, y0, y1 - 0.02, z0, z1);
  const w = 0.018;
  q(p, 'rohholzDunkel', x0, x1, y1 - 0.02, y1, z0, z0 + w); q(p, 'rohholzDunkel', x0, x1, y1 - 0.02, y1, z1 - w, z1);
  q(p, 'rohholzDunkel', x0, x0 + w, y1 - 0.02, y1, z0 + w, z1 - w); q(p, 'rohholzDunkel', x1 - w, x1, y1 - 0.02, y1, z0 + w, z1 - w);
  ebene(p, 'dunkelInnen', x0 + w, x1 - w, z0 + w, z1 - w, y1 - 0.018);
}

export function buildLaden(): THREE.Group {
  const g = new THREE.Group(); const L = B.laden, LG = B.lager, H = L.hoehe;
  const P = art.M(mPutz(), WUV_PUTZ); const r = rng(240);
  const kugeln = new Menge(geoKugel(), mPal()), glaeser = new Menge(geoGlas(), mPal()), kisten = new Menge(geoKiste(), mPal());
  const x0 = L.x0 + I, x1 = L.x1 - I, zN = L.z0 + I, zS = L.z1 - I;
  const tv = tuer('tuer:laden_vorn'), th = tuer('tuer:laden_hinten');
  const va = tv.pos.x - tv.width / 2, vb = tv.pos.x + tv.width / 2, ha = th.pos.x - th.width / 2, hb = th.pos.x + th.width / 2;

  /* ---------------- Hülle ---------------- */
  const D = art.M(mDielenLaden(), WUV_DIELEN_LADEN);
  ebene(g, D, x0, LG.x1, LG.z1, zS, 0.004); ebene(g, D, LG.x1, x1, zN, zS, 0.004);
  q(g, 'dieleDunkel', va, vb, 0, 0.012, zS, L.z1 + 0.14); q(g, 'dieleDunkel', ha, hb, 0, 0.012, L.z0 - 0.14, zN);
  ebene(g, P, x0, LG.x1, LG.z1, zS, H, false); ebene(g, P, LG.x1, x1, zN, zS, H, false);
  for (const z of [-2, -5]) q(g, 'balken', x0, x1, H - 0.22, H, z - 0.09, z + 0.09);
  for (const z of [-8, -11]) q(g, 'balken', LG.x1, x1, H - 0.22, H, z - 0.09, z + 0.09);
  // Wände: West, Rückwand zum Lager (Holz, grün), Lager-Ost, Nord mit Hintertür, Ost, Süd mit Schaufenstern und Vordertür
  wand(g, P, 'z', x0, 1, LG.z1, zS, 0, H, [], I);
  wand(g, 'gruen', 'x', LG.z1, 1, x0, LG.x1, 0, H, [], 0.1);
  wand(g, P, 'z', LG.x1, 1, zN, LG.z1 + 0.0, 0, H, [], 0.1);
  wand(g, P, 'x', zN, 1, LG.x1, x1, 0, H, [{ a0: ha, a1: hb, y0: 0, y1: 2.5 }], I);
  wand(g, P, 'z', x1, -1, zN, zS, 0, H, [], I);
  wand(g, P, 'x', zS, -1, x0, x1, 0, H, [{ a0: 0.4, a1: 2.9, y0: 0.5, y1: 2.5 }, { a0: 5.1, a1: 7.6, y0: 0.5, y1: 2.5 }, { a0: va, a1: vb, y0: 0, y1: 2.5 }], I);
  // Türrahmen, Kämpfer und leuchtendes Oberlicht (vorn zweiteilig, hinten siebenteilig wie in Bild 04-M)
  zarge(g, 'gruen', 'x', zS, -1, va, vb, 0, 2.5, 0.1, 0.03); zarge(g, 'gruen', 'x', zN, 1, ha, hb, 0, 2.5, 0.1, 0.03);
  for (const [a, b, z, s, teile] of [[va, vb, zS, -1, 2], [ha, hb, zN, 1, 7]] as const) {
    q(g, 'gruen', a, b, tv.height, tv.height + 0.07, z, z - s * I);
    flaeche(g, art.M(mTag()), [[a, tv.height + 0.07, z - s * 0.1], [b, tv.height + 0.07, z - s * 0.1], [b, 2.5, z - s * 0.1], [a, 2.5, z - s * 0.1]], [0, 0, s]);
    for (let i = 1; i < teile; i++) { const x = a + (b - a) * i / teile; q(g, 'gruen', x - 0.014, x + 0.014, tv.height + 0.07, 2.5, z - s * 0.1, z - s * 0.06); }
  }
  // Schaufenster: grüner Innenrahmen und Fensterbrett
  for (const [a, b] of [[0.4, 2.9], [5.1, 7.6]]) {
    zarge(g, 'gruen', 'x', zS, -1, a, b, 0.5, 2.5, 0.08, 0.025);
    q(g, 'eiche', a - 0.08, b + 0.08, 0.455, 0.5, zS - 0.16, zS + 0.02);
  }
  // Sockelleisten
  q(g, 'gruenTief', x0, x0 + 0.02, 0, 0.14, LG.z1, zS); q(g, 'gruenTief', LG.x1, LG.x1 + 0.02, 0, 0.14, zN, LG.z1);
  q(g, 'gruenTief', LG.x1, ha - 0.1, 0, 0.14, zN, zN + 0.02); q(g, 'gruenTief', hb + 0.1, x1, 0, 0.14, zN, zN + 0.02);
  // Lagertür (zu, nur Bild) in der Lagerwand Ost
  q(g, 'gruen', LG.x1, LG.x1 + 0.03, 0, 2.05, -10.45, -9.55); zarge(g, 'gruenTief', 'z', LG.x1, 1, -10.45, -9.55, 0, 2.05, 0.08, 0.04);
  kass(g, 'z', LG.x1 + 0.03, 1, -10.35, -9.65, 0.2, 0.95); kass(g, 'z', LG.x1 + 0.03, 1, -10.35, -9.65, 1.05, 1.9);
  q(g, 'messing', LG.x1 + 0.03, LG.x1 + 0.075, 1.0, 1.04, -9.72, -9.62);

  /* ---------------- Theke (L-Form) ---------------- */
  const tl = moebel('m:theke_lang'), tk = moebel('m:theke_kopf'); const ty = tl.y1;
  q(g, 'gruenTief', tl.x0 + 0.03, tl.x1 - 0.03, 0, 0.08, tl.z0, tl.z1 - 0.03); q(g, 'gruenTief', tk.x0 + 0.03, tl.x0 + 0.03, 0, 0.08, tk.z0 + 0.03, tk.z1 - 0.03);
  q(g, 'gruen', tl.x0, tl.x1, 0.08, ty - 0.05, tl.z0, tl.z1); q(g, 'gruen', tk.x0, tl.x0, 0.08, ty - 0.05, tk.z0, tk.z1);
  q(g, 'eiche', tl.x0 - 0.03, tl.x1 + 0.03, ty - 0.05, ty, tl.z0, tl.z1 + 0.03); q(g, 'eiche', tk.x0 - 0.03, tl.x0 - 0.03, ty - 0.05, ty, tk.z0 - 0.03, tk.z1 + 0.03);
  for (let i = 0; i < 5; i++) kass(g, 'z', tl.x1, 1, tl.z0 + 0.06 + i * 0.79, tl.z0 + 0.06 + i * 0.79 + 0.73, 0.14, ty - 0.11);
  for (let i = 0; i < 3; i++) kass(g, 'x', tk.z1, 1, tk.x0 + 0.06 + i * 0.64, tk.x0 + 0.06 + i * 0.64 + 0.6, 0.14, ty - 0.11);
  kass(g, 'z', tk.x0, -1, tk.z0 + 0.06, tk.z1 - 0.06, 0.14, ty - 0.11);
  // Innenseite: offene Fächer (dunkel)
  q(g, 'dunkelInnen', tl.x0 - 0.004, tl.x0, 0.14, ty - 0.11, tl.z0 + 0.1, tk.z0 - 0.1); q(g, 'regalDunkel', tl.x0 - 0.01, tl.x0, 0.5, 0.53, tl.z0 + 0.1, tk.z0 - 0.1);

  // Messingkasse auf dem Kopfteil (Tasten zur Verkäuferseite, Norden)
  { const M = art.M(mMessing()); const kx = 2.5, kz = -4.32;
    q(g, M, kx - 0.225, kx + 0.225, ty, ty + 0.15, kz - 0.2, kz + 0.2);
    q(g, M, kx - 0.2, kx + 0.2, ty + 0.15, ty + 0.3, kz - 0.02, kz + 0.19);
    const bo = zyl(g, M, 0.13, 0.13, 0.4, kx, ty + 0.3 - 0.2, kz + 0.085, 14); bo.rotation.z = Math.PI / 2; bo.scale.set(1, 1, 0.8);
    q(g, 'schwarz', kx - 0.13, kx + 0.13, ty + 0.33, ty + 0.4, kz - 0.03, kz - 0.022);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) q(g, 'creme', kx - 0.17 + i * 0.09, kx - 0.11 + i * 0.09, ty + 0.15, ty + 0.172 + j * 0.02, kz - 0.17 + j * 0.075, kz - 0.12 + j * 0.075);
    q(g, M, kx + 0.225, kx + 0.25, ty + 0.2, ty + 0.23, kz + 0.02, kz + 0.06); q(g, 'handlauf', kx + 0.235, kx + 0.275, ty + 0.19, ty + 0.3, kz + 0.02, kz + 0.06);
  }
  // Vertrauenskasse: Blechdose mit Schlitz, Glas mit Münzen, Bennos Zettel (zum Mittelgang)
  { const p = POINTS['p:kasse']; const M = art.M(mMessing());
    zyl(g, 'blechHell', 0.07, 0.07, 0.115, p.x, ty, p.z, 14); zyl(g, 'gruen', 0.072, 0.072, 0.05, p.x, ty + 0.03, p.z, 14, true);
    zyl(g, 'blech', 0.074, 0.074, 0.012, p.x, ty + 0.115, p.z, 14); q(g, 'schwarz', p.x - 0.035, p.x + 0.035, ty + 0.127, ty + 0.129, p.z - 0.006, p.z + 0.006);
    zyl(g, M, 0.034, 0.034, 0.035, p.x - 0.1, ty + 0.004, p.z + 0.22, 10); zyl(g, art.M(mGlas()), 0.045, 0.04, 0.1, p.x - 0.1, ty, p.z + 0.22, 12);
    q(g, 'rohholzDunkel', p.x + 0.13, p.x + 0.17, ty, ty + 0.03, p.z + 0.16, p.z + 0.4);
    bild(g, { feld: 'zettel' }, p.x + 0.18, ty + 0.02, p.z + 0.28, 0.26, 0.19, 1, 0, 0.22);
  }
  // Tontopf-Stapel mit Preisschild
  { const tx = 2.52, tz = -6.82;
    const topf = (x: number, y: number, z: number) => { zyl(g, 'ton', 0.085, 0.058, 0.13, x, y, z, 12); zyl(g, 'tonDunkel', 0.09, 0.09, 0.022, x, y + 0.115, z, 12); };
    for (let i = 0; i < 4; i++) topf(tx, ty + i * 0.05, tz); for (let i = 0; i < 2; i++) topf(tx - 0.02, ty + i * 0.05, tz - 0.21); topf(tx + 0.02, ty, tz - 0.42);
    q(g, 'regalDunkel', 2.74, 2.78, ty, ty + 0.02, tz - 0.1, tz + 0.1); bild(g, { feld: 'preis' }, 2.79, ty + 0.015, tz, 0.19, 0.12, 1, 0, 0.2);
  }
  // Papiertüten „ECK 24“ und Hortensien im Zinkeimer
  for (let i = 0; i < 3; i++) { const z = -7.72 + i * 0.03, x = 2.42 + i * 0.09; q(g, 'band', x, x + 0.07, ty, ty + 0.24 - i * 0.02, z - 0.085, z + 0.085); bild(g, { feld: 'tuete' }, x + 0.072, ty, z, 0.168, 0.24 - i * 0.02, 1, 0); }
  { const hx = 1.35, hz = -4.3; zyl(g, 'zink', 0.1, 0.08, 0.2, hx, ty, hz, 12);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i < 3 ? 0.03 : 0.1; kugeln.add(hx + Math.cos(a) * d, ty + 0.3 + (i % 3) * 0.045, hz + Math.sin(a) * d, 0.075, 0.07, 0.075, i % 3 ? '#7D8FD6' : '#A9B4E8'); }
    for (let i = 0; i < 4; i++) kugeln.add(hx + Math.cos(i * 1.7) * 0.12, ty + 0.22, hz + Math.sin(i * 1.7) * 0.12, 0.06, 0.03, 0.06, '#4E7A34');
  }

  /* ---------------- Rückwand zum Lager: Glasregal, Tafel, Innenschild ---------------- */
  { const z = LG.z1, ra = 0.3, rb = 1.9;
    q(g, 'regalDunkel', ra, rb, 0, 2.0, z, z + 0.03); q(g, 'regal', ra, ra + 0.04, 0, 2.0, z, z + 0.3); q(g, 'regal', rb - 0.04, rb, 0, 2.0, z, z + 0.3);
    q(g, 'regal', (ra + rb) / 2 - 0.02, (ra + rb) / 2 + 0.02, 0.8, 2.0, z, z + 0.28); q(g, 'regal', ra - 0.03, rb + 0.03, 2.0, 2.05, z, z + 0.33);
    q(g, 'regal', ra, rb, 0, 0.8, z + 0.03, z + 0.3); kass(g, 'x', z + 0.3, 1, ra + 0.05, (ra + rb) / 2 - 0.02, 0.1, 0.72, 'regalDunkel', 'regal'); kass(g, 'x', z + 0.3, 1, (ra + rb) / 2 + 0.02, rb - 0.05, 0.1, 0.72, 'regalDunkel', 'regal');
    const inhalt = ['#c98a2b', '#d9c7a0', '#8a5a2c', '#a3312a', '#d6a13a', '#6b4a2a', '#e3d3a8'];
    for (let i = 0; i < 4; i++) {
      const y = 0.8 + i * 0.3; q(g, 'regal', ra + 0.04, rb - 0.04, y, y + 0.025, z + 0.03, z + 0.29);
      for (let k = 0; k < 9; k++) { const x = ra + 0.14 + k * 0.165; if (Math.abs(x - (ra + rb) / 2) < 0.07) continue; const hh = 0.13 + r() * 0.07; glaeser.add(x, y + 0.025, z + 0.17, 0.052, hh, 0.052, inhalt[Math.floor(r() * inhalt.length)]); glaeser.add(x, y + 0.025 + hh, z + 0.17, 0.045, 0.018, 0.045, '#b89a55'); }
    }
    // Tafel mit Holzrahmen
    const ta = 2.02, tb = 2.82, t0 = 1.12, t1 = 2.22;
    bild(g, { feld: 'tafel' }, (ta + tb) / 2, t0, z + 0.022, tb - ta, t1 - t0, 0, 1);
    q(g, 'regalDunkel', ta - 0.04, tb + 0.04, t0 - 0.04, t0, z, z + 0.035); q(g, 'regalDunkel', ta - 0.04, tb + 0.04, t1, t1 + 0.04, z, z + 0.035);
    q(g, 'regalDunkel', ta - 0.04, ta, t0, t1, z, z + 0.035); q(g, 'regalDunkel', tb, tb + 0.04, t0, t1, z, z + 0.035);
    // Innenschild „ECK 24“
    bild(g, { feld: 'schild' }, 1.1, 2.12, z + 0.022, 1.74, 0.55, 0, 1); q(g, 'messingAlt', 0.21, 1.99, 2.1, 2.69, z, z + 0.018);
  }

  /* ---------------- Wandregal Ost ---------------- */
  { const m = moebel('m:regal_ost'); const xb = m.x1 - 0.02;
    flaeche(g, { feld: 'ware' }, [[xb, 0, m.z0], [xb, 0, m.z1], [xb, m.y1, m.z1], [xb, m.y1, m.z0]], [-1, 0, 0]);
    for (const b of REGAL_BOEDEN) q(g, 'regal', m.x0, m.x1, b, b + REGAL_BRETT, m.z0, m.z1);
    q(g, 'regal', m.x0 - 0.02, m.x1, m.y1 - 0.04, m.y1, m.z0 - 0.02, m.z1 + 0.02);
    for (let z = m.z0; z <= m.z1 + 0.01; z += 2) q(g, 'regalDunkel', m.x0, m.x1, 0, m.y1 - 0.04, z - 0.025, z + 0.025);
    const bunt = ['#7a2f26', '#a3312a', '#c98a2b', '#d6a13a', '#5b6f3a', '#d9c7a0', '#b55a2e', '#6d7f8a'];
    for (let i = 0; i < REGAL_BOEDEN.length; i++) {
      const y = REGAL_BOEDEN[i] + REGAL_BRETT; let z = m.z0 + 0.12 + r() * 0.3;
      while (z < m.z1 - 0.15) {
        const a = Math.floor(r() * 3); const x = m.x0 + 0.09 + r() * 0.05; const f = bunt[Math.floor(r() * bunt.length)];
        if (i === 0) { kisten.add(x + 0.06, y, z, 0.26, 0.2 + r() * 0.12, 0.34, r() < 0.5 ? '#c49a62' : '#a27a48'); z += 0.5 + r() * 0.5; continue; }
        if (a === 0) { glaeser.add(x, y, z, 0.035, 0.2, 0.035, r() < 0.5 ? '#2f4a33' : '#4a2c18'); glaeser.add(x, y + 0.2, z, 0.014, 0.09, 0.014, '#3a3a30'); }
        else if (a === 1) { glaeser.add(x, y, z, 0.045, 0.12, 0.045, f); glaeser.add(x, y + 0.12, z, 0.047, 0.016, 0.047, '#c9a24a'); }
        else kisten.add(x, y, z, 0.1, 0.17 + r() * 0.08, 0.13, r() < 0.5 ? '#c9a877' : f);
        z += 0.16 + r() * 0.55;
      }
    }
  }

  /* ---------------- Brotauslage Ost ---------------- */
  { const m = moebel('m:auslage_ost'); const brot = ['#b8793a', '#9c6230', '#c98f4e', '#a86c34'];
    q(g, 'rohholz', m.x0 - 0.02, m.x1, m.y1 - 0.04, m.y1, m.z0, m.z1);
    for (const y of [0.12, 0.38, 0.64]) q(g, 'rohholzDunkel', m.x0, m.x0 + 0.02, y, y + 0.2, m.z0, m.z1);
    for (let z = m.z0; z <= m.z1 + 0.01; z += 1) q(g, 'regalDunkel', m.x0, m.x1, 0, m.y1 - 0.04, Math.max(m.z0, z - 0.03), Math.min(m.z1, z + 0.03));
    q(g, 'dunkelInnen', m.x0 + 0.03, m.x1, 0, 0.86, m.z0 + 0.03, m.z1 - 0.03);
    for (let i = 0; i < 3; i++) {
      const z0 = m.z0 + 0.25 + i * 0.95, z1 = z0 + 0.72;
      q(g, 'korb', m.x0 + 0.06, m.x1 - 0.06, m.y1, m.y1 + 0.1, z0, z1); q(g, 'korbDunkel', m.x0 + 0.05, m.x1 - 0.05, m.y1 + 0.1, m.y1 + 0.125, z0 - 0.01, z1 + 0.01);
      ebene(g, 'dunkelInnen', m.x0 + 0.08, m.x1 - 0.08, z0 + 0.02, z1 - 0.02, m.y1 + 0.127);
      for (let k = 0; k < 5; k++) kugeln.add(m.x0 + 0.2 + (k % 2) * 0.2, m.y1 + 0.14 + (k > 3 ? 0.07 : 0), z0 + 0.12 + k * 0.12, 0.13, 0.085, 0.085, brot[Math.floor(r() * 4)], r() * 0.8 - 0.4);
    }
    zyl(g, 'kaese', 0.16, 0.16, 0.11, m.x0 + 0.3, m.y1, m.z1 - 0.3, 16); zyl(g, 'kaese', 0.11, 0.11, 0.08, m.x0 + 0.3, m.y1 + 0.11, m.z1 - 0.3, 14);
  }

  /* ---------------- Obst-Stufenregal am Schaufenster West ---------------- */
  { const m = moebel('m:obstregal'); const bw = (m.x1 - m.x0) / 3; const hoehen = [1.0, 0.72, 0.44];
    const sorten: string[][] = [['#C63B2E', '#B5332A', '#D0503A'], ['#E0B83C', '#D9A82E'], ['#E08A2A', '#EC9C3A'], ['#7FA03A', '#96B04A'], ['#C63B2E', '#E0B83C'], ['#5B3A6B', '#6E477E']];
    q(g, 'rohholzDunkel', m.x0, m.x0 + 0.03, 0, 1.0, m.z0, m.z0 + 0.04); q(g, 'rohholzDunkel', m.x0, m.x0 + 0.03, 0, 1.0, m.z1 - 0.04, m.z1);
    for (let s = 0; s < 3; s++) {
      const xa = m.x0 + s * bw, xb = xa + bw, h = hoehen[s];
      q(g, 'rohholzDunkel', xa, xb, h - 0.2, h - 0.17, m.z0, m.z1); q(g, 'rohholzDunkel', xb - 0.03, xb, 0, h - 0.2, m.z0, m.z0 + 0.04); q(g, 'rohholzDunkel', xb - 0.03, xb, 0, h - 0.2, m.z1 - 0.04, m.z1);
      if (s === 2) { for (const y of [0.04]) q(g, 'rohholzDunkel', xa, xb, y, y + 0.03, m.z0, m.z1); kiste(g, xa + 0.02, xb - 0.02, 0.07, 0.2, m.z0 + 0.1, m.z0 + 0.7); kiste(g, xa + 0.02, xb - 0.02, 0.07, 0.2, m.z0 + 0.9, m.z0 + 1.5); }
      for (let k = 0; k < 2; k++) {
        const z0 = m.z0 + 0.06 + k * 1.06, z1 = z0 + 1.0; const farben = sorten[s * 2 + k];
        kiste(g, xa + 0.015, xb - 0.015, h - 0.17, h, z0, z1);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) kugeln.add(xa + 0.075 + i * 0.105 + (j % 2) * 0.02, h - 0.012 + r() * 0.02, z0 + 0.075 + j * 0.106, 0.05, 0.048, 0.05, farben[Math.floor(r() * farben.length)]);
      }
    }
  }

  /* ---------------- Licht und Läufer ---------------- */
  pendel(g, 2.5, 2.2, -5, H, 0.45, 'lampeGruen'); pendel(g, 2.5, 2.2, -7, H, 0.45, 'lampeGruen'); pendel(g, 4, 2.2, -2, H - 0.22, 0.45, 'lampeGruen');
  flaeche(g, { feld: 'laeufer' }, [[4.7, 0.012, -4], [4.7, 0.012, -9], [3.3, 0.012, -9], [3.3, 0.012, -4]], [0, 1, 0]);

  const out = bake(g, 'laden');
  out.add(kugeln.mesh('laden.obst'), glaeser.mesh('laden.glaeser'), kisten.mesh('laden.kisten'));
  return out;
}

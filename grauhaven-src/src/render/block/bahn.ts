/**
 * Straßenbahn Linie 3 (grün-creme, 11 × 2,3 × 3,2 m): Türen zur Gehwegseite, Scheinwerfer, Zielanzeige „3 Hafen“,
 * einfacher Innenraum mit Sitzen und Haltestangen, Scheiben mit Regentropfen. Fährt auf Gleis 1 ein und ab (TramApi)
 * und kommt nach M01 gelegentlich als reines Bild auf Gleis 2 vorbei.
 * Lokale Achsen: X = Fahrtrichtung, −Z = Gehwegseite (Türen), Ursprung = Wagenmitte auf Schienenhöhe.
 */
import * as THREE from 'three';
import { bake, canvasTex, mat, rng, std } from '../kit';
import { B, HALT_OST } from '../../world/layout';
import type { FrameCtx, TramApi } from '../../app/contracts';
import type { Vec3 } from '../../domain/types';
import { am } from './aussen-material';
import { schildUV, stab } from './fassade';

export interface Bahn extends TramApi { update(dt: number, f: FrameCtx): void }

const L = 11, HB = 1.15;                 // Länge, halbe Breite
const START_X = -45, AB_WEG = 62;        // Einfahrt ab hier, Ausfahrt so weit nach Osten
const FARBEN = ['#1F5A44', '#EFE3C6', '#2B302F', '#1b1e1e', '#d9d0b9', '#2f6b52', '#5a554e', '#b9bec2', '#b8322a', '#e9b24a', '#17382c', '#101212', '#3b5258', '#8a6a44', '#ffffff', '#000000'];
const GRUEN = 0, CREME = 1, DACH = 2, FAHRWERK = 3, INNEN = 4, SITZ = 5, BODEN = 6, CHROM = 7, ROT = 8, RAHMEN = 10, GUMMI = 11, TUERGLAS = 12, HOLZ = 13;

export function createTram(): Bahn {
  const m = am();
  const palette = canvasTex('aussen:tex:bahn', 64, 4, (c, w, h) => { FARBEN.forEach((f, i) => { c.fillStyle = f; c.fillRect(i * (w / 16), 0, w / 16, h); }); }, { repeat: false });
  palette.magFilter = THREE.NearestFilter; palette.minFilter = THREE.NearestFilter; palette.generateMipmaps = false;
  const lack = std('aussen:bahn-lack', { map: palette, rough: 0.5, emissive: 0xffffff, emissiveIntensity: 0.1 }); lack.emissiveMap = palette;
  const tropfen = canvasTex('aussen:tex:tropfen', 256, 256, (c, w, h) => {
    const r = rng(303); c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(176,205,210,0.15)'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {   // Laufspuren
      const x = r() * w, y = r() * h, l = 30 + r() * 90; const g = c.createLinearGradient(0, y, 0, y + l);
      g.addColorStop(0, 'rgba(235,245,248,0)'); g.addColorStop(1, 'rgba(235,245,248,0.34)'); c.fillStyle = g; c.fillRect(x, y, 1.6 + r() * 1.4, l);
      c.fillStyle = 'rgba(245,250,252,0.7)'; c.beginPath(); c.ellipse(x + 1, y + l, 2.6, 3.6, 0, 0, 7); c.fill();
    }
    for (let i = 0; i < 260; i++) {  // Tropfen mit Glanzpunkt
      const x = r() * w, y = r() * h, s = 0.8 + r() * 2.4; c.fillStyle = `rgba(225,240,244,${0.22 + r() * 0.3})`; c.beginPath(); c.ellipse(x, y, s, s * 1.25, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(x - s * 0.4, y - s * 0.5, s * 0.5, s * 0.5);
    }
  });
  const glas = std('aussen:bahn-glas', { map: tropfen, color: 0xffffff, rough: 0.12, transparent: true, side: THREE.DoubleSide, emissive: 0x8fa6ad, emissiveIntensity: 0.25 });
  glas.emissiveMap = tropfen; glas.depthWrite = false;
  const licht = mat('aussen:bahn-licht', () => new THREE.MeshBasicMaterial({ color: 0xfff1cf, toneMapped: false }));
  const schein = mat('aussen:bahn-schein', () => new THREE.MeshBasicMaterial({
    map: canvasTex('aussen:tex:weich', 128, 128, () => { /* schon gezeichnet */ }, { repeat: false }), color: 0xffe2a8, transparent: true, opacity: 0.3,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false,
  }));

  const farbe = (geo: THREE.BufferGeometry, sw: number) => { const uv = geo.getAttribute('uv') as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (sw + 0.5) / 16, 0.5); return geo; };
  /** Quader aus Grenzen in der Palettenfarbe sw. */
  const q = (g: THREE.Object3D, sw: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const me = new THREE.Mesh(farbe(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), sw), lack); me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(me); return me;
  };
  /** Scheibe in der Seitenwand (z fest) oder in der Stirnwand (x fest). */
  const scheibe = (g: THREE.Object3D, quer: boolean, c: number, a: number, b: number, y0: number, y1: number) => {
    const geo = new THREE.PlaneGeometry(b - a, y1 - y0); const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, a * 0.8 + uv.getX(i) * (b - a) * 0.8, uv.getY(i) * (y1 - y0) * 0.8 + c);
    const me = new THREE.Mesh(geo, glas); if (quer) { me.rotation.y = Math.PI / 2; me.position.set(c, (y0 + y1) / 2, (a + b) / 2); } else me.position.set((a + b) / 2, (y0 + y1) / 2, c);
    me.userData.cast = false; g.add(me);
  };

  const roh = new THREE.Group(); const FU = 1.4;   // Unterkante der Fenster
  const xa = -L / 2, xb = L / 2, W = 0.06;
  const TUEREN: ReadonlyArray<readonly [number, number]> = [[-0.68, 0.68], [3.0, 4.3]];
  const FN: ReadonlyArray<readonly [number, number]> = [[-4.9, -3.6], [-3.5, -2.2], [-2.1, -0.85], [0.85, 2.85], [4.45, 5.1]];
  const FS: ReadonlyArray<readonly [number, number]> = [[-4.9, -3.6], [-3.5, -2.2], [-2.1, -0.8], [-0.7, 0.6], [0.7, 2.0], [2.1, 3.4], [3.5, 4.35], [4.45, 5.1]];
  // Fahrwerk, Boden, Dach
  q(roh, FAHRWERK, xa + 0.2, xb - 0.2, 0.14, 0.36, -HB + 0.08, HB - 0.08);
  for (const x of [-3.3, 3.3]) { q(roh, GUMMI, x - 1.1, x + 1.1, 0.02, 0.3, -HB + 0.14, HB - 0.14); }
  q(roh, BODEN, xa + W, xb - W, 0.36, 0.45, -HB + W, HB - W);
  q(roh, DACH, xa - 0.04, xb + 0.04, 2.85, 3.03, -HB - 0.02, HB + 0.02); q(roh, DACH, xa + 0.4, xb - 0.4, 3.03, 3.2, -HB + 0.3, HB - 0.3);
  q(roh, INNEN, xa + W, xb - W, 2.8, 2.85, -HB + W, HB - W);
  q(roh, DACH, -3.4, -1.2, 3.2, 3.34, -0.5, 0.5); q(roh, DACH, 1.0, 3.2, 3.2, 3.3, -0.45, 0.45);
  // Seitenwände: unten grün, darüber creme mit Fenstern; Nordseite mit Türöffnungen
  const seite = (z0: number, z1: number, fen: ReadonlyArray<readonly [number, number]>, tueren: ReadonlyArray<readonly [number, number]>) => {
    let cur = xa;
    for (const [a, b] of [...tueren, [xb, xb] as const]) {
      if (a > cur) {
        q(roh, GRUEN, cur, a, 0.36, 1.35, z0, z1); q(roh, CREME, cur, a, 1.35, FU, z0, z1); q(roh, CREME, cur, a, 2.5, 2.85, z0, z1);
        q(roh, RAHMEN, cur, a, 1.32, 1.37, z0 - 0.008, z1 + 0.008);
        let c2 = cur;
        for (const [fa, fb] of fen) {
          if (fa < cur || fb > a) continue; if (fa > c2) q(roh, CREME, c2, fa, FU, 2.5, z0, z1); scheibe(roh, false, (z0 + z1) / 2, fa, fb, FU, 2.5); c2 = fb;
          // Gummirahmen um die Scheibe, innen und außen sichtbar
          q(roh, GUMMI, fa, fa + 0.025, FU, 2.5, z0 - 0.006, z1 + 0.006); q(roh, GUMMI, fb - 0.025, fb, FU, 2.5, z0 - 0.006, z1 + 0.006);
          q(roh, GUMMI, fa, fb, FU, FU + 0.03, z0 - 0.006, z1 + 0.006); q(roh, GUMMI, fa, fb, 2.47, 2.5, z0 - 0.006, z1 + 0.006);
          if (fb - fa > 1) q(roh, RAHMEN, fa, fb, 2.2, 2.225, z0 - 0.004, z1 + 0.004);
        }
        if (a > c2) q(roh, CREME, c2, a, FU, 2.5, z0, z1);
      }
      if (b > a) q(roh, CREME, a, b, 2.5, 2.85, z0, z1);
      cur = b;
    }
  };
  seite(-HB, -HB + W, FN, TUEREN); seite(HB - W, HB, FS, []);
  // Stirnwände mit Scheiben, Bug leicht vorgezogen
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? xb - W : xa, x1 = x0 + W;
    q(roh, GRUEN, x0, x1, 0.36, 1.35, -HB, HB); q(roh, CREME, x0, x1, 1.35, 1.5, -HB, HB); q(roh, CREME, x0, x1, 2.5, 2.85, -HB, HB);
    q(roh, CREME, x0, x1, 1.5, 2.5, -HB, -HB + 0.14); q(roh, CREME, x0, x1, 1.5, 2.5, HB - 0.14, HB); q(roh, GUMMI, x0 - 0.004, x1 + 0.004, 1.5, 2.5, -0.04, 0.04);
    scheibe(roh, true, (x0 + x1) / 2, -HB + 0.14, -0.04, 1.5, 2.5); scheibe(roh, true, (x0 + x1) / 2, 0.04, HB - 0.14, 1.5, 2.5);
    const n0 = s > 0 ? xb : xa - 0.16;
    q(roh, GRUEN, n0, n0 + 0.16, 0.4, 1.3, -HB + 0.16, HB - 0.16); q(roh, FAHRWERK, n0 - (s > 0 ? 0 : 0.08), n0 + 0.16 + (s > 0 ? 0.08 : 0), 0.26, 0.44, -HB + 0.1, HB - 0.1);
    // Scheinwerfer vorn, Rücklichter hinten
    for (const z of [-0.72, 0.72]) {
      if (s > 0) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10), licht); l.rotation.z = Math.PI / 2; l.position.set(xb + 0.18, 0.95, z); l.userData.cast = false; roh.add(l); }
      else q(roh, ROT, xa - 0.18, xa - 0.15, 0.86, 1.0, z - 0.1, z + 0.1);
    }
    // Zielanzeige über der Frontscheibe
    const za = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.34), m.schild); const u = schildUV('ziel'); const a = za.geometry.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) a.setXY(i, u[0] + a.getX(i) * (u[2] - u[0]), u[1] + a.getY(i) * (u[3] - u[1]));
    za.position.set(s > 0 ? xb + 0.006 : xa - 0.006, 2.675, 0); za.rotation.y = s * Math.PI / 2; za.userData.cast = false; roh.add(za);
  }
  // seitliche Zielanzeige neben der mittleren Tür
  const zs = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.225), m.schild); { const u = schildUV('ziel'); const a = zs.geometry.getAttribute('uv') as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setXY(i, u[0] + a.getX(i) * (u[2] - u[0]), u[1] + a.getY(i) * (u[3] - u[1])); }
  zs.position.set(1.85, 2.675, -HB - 0.006); zs.rotation.y = Math.PI; zs.userData.cast = false; roh.add(zs);
  // Stromabnehmer aus drei Stäben
  stab(roh, -2.9, 3.34, 0, -1.7, 4.5, 0, 0.06, lack).geometry = farbe(new THREE.BoxGeometry(0.06, 0.06, Math.hypot(1.2, 1.16)), FAHRWERK);
  stab(roh, -1.7, 4.5, 0, -2.6, 5.68, 0, 0.05, lack).geometry = farbe(new THREE.BoxGeometry(0.05, 0.05, Math.hypot(0.9, 1.18)), FAHRWERK);
  q(roh, FAHRWERK, -2.66, -2.54, 5.67, 5.72, -0.55, 0.55);
  // Innenraum: Wandverkleidung, Sitze (Blick nach vorn), Haltestangen, Deckenleuchten
  q(roh, HOLZ, xa + W, TUEREN[0]![0], 0.45, 1.36, -HB + W, -HB + W + 0.015); q(roh, HOLZ, xa + W, xb - W, 0.45, 1.36, HB - W - 0.015, HB - W);
  q(roh, RAHMEN, xa + W, TUEREN[0]![0], 1.36, 1.4, -HB + W, -HB + W + 0.05); q(roh, RAHMEN, xa + W, xb - W, 1.36, 1.4, HB - W - 0.05, HB - W);
  q(roh, HOLZ, TUEREN[0]![1], TUEREN[1]![0], 0.45, 1.36, -HB + W, -HB + W + 0.015); q(roh, RAHMEN, TUEREN[0]![1], TUEREN[1]![0], 1.36, 1.4, -HB + W, -HB + W + 0.05);
  const sitz = (x: number, nord: boolean) => {
    const z0 = nord ? -HB + W + 0.03 : HB - W - 0.03 - 0.86, z1 = z0 + 0.86;
    q(roh, SITZ, x - 0.2, x + 0.24, 0.84, 0.94, z0, z1); q(roh, SITZ, x - 0.28, x - 0.2, 0.9, 1.6, z0, z1); q(roh, HOLZ, x - 0.3, x - 0.28, 0.6, 1.62, z0, z1);
    q(roh, FAHRWERK, x - 0.1, x + 0.1, 0.45, 0.84, z0 + 0.3, z0 + 0.56);
    q(roh, CHROM, x - 0.31, x - 0.27, 1.6, 1.66, nord ? z1 - 0.3 : z0, nord ? z1 : z0 + 0.3);
  };
  for (const x of [-4.55, -3.65, -2.75, -1.85]) { sitz(x, true); sitz(x, false); }
  for (const x of [1.35, 2.25]) sitz(x, true);
  for (const x of [0.2, 1.35, 2.25, 3.4]) sitz(x, false);
  const stange = (x: number, z: number) => { const s = new THREE.Mesh(farbe(new THREE.CylinderGeometry(0.016, 0.016, 2.35, 6), CHROM), lack); s.position.set(x, 1.625, z); roh.add(s); };
  stange(-0.82, -0.55); stange(0.82, -0.55); stange(2.86, -0.55); stange(-3.95, 0.24); stange(-2.61, -0.2); stange(-1.63, 0.2);
  q(roh, CHROM, xa + 0.5, -0.9, 2.42, 2.45, -0.26, -0.23); q(roh, CHROM, xa + 0.5, 3.6, 2.42, 2.45, 0.23, 0.26);
  for (const x of [-3.6, -1.2, 1.2, 3.4]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 0.16), licht); l.position.set(x, 2.79, 0); l.userData.cast = false; roh.add(l); }
  // Trennwand zum Fahrerstand
  q(roh, INNEN, 4.38, 4.42, 0.45, 2.8, -HB + W, -0.35); q(roh, INNEN, 4.38, 4.42, 0.45, 2.8, 0.35, HB - W);
  // Lichtschein der Scheinwerfer auf dem Pflaster
  const sch = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.2), schein); sch.rotation.x = -Math.PI / 2; sch.position.set(xb + 3.2, 0.03, 0); sch.userData.cast = false; sch.userData.receive = false; roh.add(sch);

  const root = new THREE.Group(); root.name = 'bahn'; root.userData.keep = true;
  root.add(bake(roh, 'bahn-starr'));
  // Türen: je Tür zwei Flügel; alle linken und alle rechten Flügel sind je ein Mesh und gleiten auseinander
  const fluegel = (links: boolean) => {
    const g = new THREE.Group();
    for (const [a, b] of TUEREN) {
      const mi = (a + b) / 2, x0 = links ? a : mi + 0.01, x1 = links ? mi - 0.01 : b, z0 = -HB - 0.012, z1 = -HB + 0.04;
      q(g, GRUEN, x0, x1, 0.4, 1.3, z0, z1); q(g, CREME, x0, x1, 1.3, 2.5, z0, z1); q(g, TUERGLAS, x0 + 0.07, x1 - 0.07, 1.42, 2.4, z0 - 0.006, z1 + 0.006);
      q(g, GUMMI, links ? x1 - 0.02 : x0, links ? x1 : x0 + 0.02, 0.4, 2.5, z0 - 0.004, z1); q(g, CHROM, links ? x1 - 0.14 : x0 + 0.1, links ? x1 - 0.1 : x0 + 0.14, 1.0, 1.5, z0 - 0.03, z0);
    }
    const f = bake(g, links ? 'bahn-tuer-l' : 'bahn-tuer-r'); f.userData.keep = true; root.add(f); return f;
  };
  const tl = fluegel(true), tr = fluegel(false);
  root.visible = false;

  const halt = B.bahnHalt; const z2 = (B.gleise[1][0] + B.gleise[1][1]) / 2;
  const SITZ_POS = { x: -2.6, y: 1.72, z: 0.45 }, SITZ_BLICK = { x: -0.9, y: 1.9, z: -8 };
  const seatCam: { pos: Vec3; look: Vec3 } = { pos: { x: 0, y: 0, z: 0 }, look: { x: 0, y: 0, z: 0 } };
  let modus: 'aus' | 'ein' | 'halt' | 'ab' | 'durch' = 'aus';
  let t = 0, dauer = 1, tuer = 0, tuerZiel = 0, fertig: (() => void) | null = null;
  let pause = 150, tempo = 0;
  let ost = 0;
  const stelle = (xl: number, z: number, rueck: boolean) => {
    const x = xl + ost; root.position.set(x, 0, z); root.rotation.y = rueck ? Math.PI : 0; const s = rueck ? -1 : 1;
    seatCam.pos.x = x + SITZ_POS.x * s; seatCam.pos.y = SITZ_POS.y; seatCam.pos.z = z + SITZ_POS.z * s;
    seatCam.look.x = x + SITZ_BLICK.x * s; seatCam.look.y = SITZ_BLICK.y; seatCam.look.z = z + SITZ_BLICK.z * s;
  };
  const tuerStellen = () => { const k = tuer * tuer * (3 - 2 * tuer); tl.position.set(-0.6 * k, 0, -0.07 * Math.min(1, k * 4)); tr.position.set(0.6 * k, 0, -0.07 * Math.min(1, k * 4)); };
  const schluss = () => { const f = fertig; fertig = null; if (f) f(); };
  stelle(halt.x, halt.z, false);

  return {
    root, seatCam,
    setOst(x: number): void { if (x === ost) return; const alt = root.position.x - ost; ost = x; root.position.x = alt + ost; if (modus === 'durch') { modus = 'aus'; root.visible = false; pause = 60; } },
    arrive(sec: number): Promise<void> {
      schluss(); modus = 'ein'; t = 0; dauer = Math.max(0.01, sec); tuerZiel = 0; tuer = 0; tuerStellen(); root.visible = true; stelle(START_X, halt.z, false);
      return new Promise<void>(res => { fertig = res; });
    },
    depart(sec: number): Promise<void> {
      schluss(); modus = 'ab'; t = 0; dauer = Math.max(0.01, sec); tuerZiel = 0; root.visible = true; stelle(halt.x, halt.z, false);
      return new Promise<void>(res => { fertig = res; });
    },
    park(doorsOpen: boolean): void {
      schluss(); modus = 'halt'; root.visible = true; stelle(halt.x, halt.z, false); tuerZiel = doorsOpen ? 1 : 0;
    },
    hide(): void { schluss(); modus = 'aus'; root.visible = false; tuer = tuerZiel = 0; tuerStellen(); pause = 170; },
    update(dt: number, f: FrameCtx): void {
      if (modus === 'aus') {
        // Durchfahrt auf Gleis 2: nur nach M01, alle 3–4 Minuten, nicht wenn die Figur im Gleisbett steht
        if (f.state.mission.done.indexOf('M01') < 0) return;
        pause -= dt; if (pause > 0) return;
        const pz = f.playerPos.z; if (pz > B.gleisbett.z0 - 0.3 && pz < B.gleisbett.z1 + 0.3) return;
        ost = f.playerPos.x > 150 ? HALT_OST.nordmarkt : 0;
        modus = 'durch'; tempo = 9; tuer = tuerZiel = 0; tuerStellen(); root.visible = true; stelle(78, z2, true); return;
      }
      const g = f.glow < 0 ? 0 : f.glow > 1 ? 1 : f.glow; lack.emissiveIntensity = 0.06 + 0.3 * g; schein.opacity = 0.12 + 0.4 * g;
      if (tuer !== tuerZiel) { const d = dt / 0.9; tuer = tuerZiel > tuer ? Math.min(tuerZiel, tuer + d) : Math.max(tuerZiel, tuer - d); tuerStellen(); }
      if (modus === 'ein') {
        t += dt; const u = Math.min(1, t / dauer); const e = 1 - Math.pow(1 - u, 2.4);
        stelle(START_X + (halt.x - START_X) * e, halt.z, false);
        if (u >= 1) { modus = 'halt'; schluss(); }
      } else if (modus === 'ab') {
        if (tuer > 0.02) return;   // erst fahren, wenn die Türen zu sind
        t += dt; const u = Math.min(1, t / dauer); stelle(halt.x + AB_WEG * Math.pow(u, 2.2), halt.z, false);
        if (u >= 1) { modus = 'halt'; schluss(); }
      } else if (modus === 'durch') {
        const x = root.position.x - ost; const px = f.playerPos.x - ost, pz = f.playerPos.z;
        const imWeg = pz > z2 - 1.7 && pz < z2 + 1.7 && x - px > -1 && x - px < 17;
        const ziel = imWeg ? 0 : 9; const dv = ziel - tempo; tempo += dv > 0 ? Math.min(dv, 2.5 * dt) : Math.max(dv, -7 * dt);
        stelle(x - tempo * dt, z2, true);
        if (x < -78) { modus = 'aus'; root.visible = false; pause = 180 + ((f.time * 7.3) % 60); }
      }
    },
  };
}

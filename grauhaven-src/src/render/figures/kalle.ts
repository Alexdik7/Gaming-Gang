/**
 * KALLE, die Silbermöwe (frei lebend, ohne Mütze). Länge 0,60 m, Spannweite 1,40 m.
 * Ein einziges Mesh mit Gelenken (Rumpf, Hals, Kopf, Unterschnabel, je Flügel zwei, zwei Beine, zwei Füße, Schwanz, zwei Lider),
 * Farben aus dem Farbbogen der Requisiten. Modell schaut nach −Z; root.rotation.y = −yaw.
 * update(dt) arbeitet ohne Speicheranforderung.
 */
import * as THREE from 'three';
import type { KalleApi } from '../../app/contracts';
import type { Vec3 } from '../../domain/types';
import { propMat } from '../props/atlas';
import { baueBroetchen } from '../props/dinge';
import { band, dreh, farbe, feld, roehre } from '../props/formen';

const enum K { rumpf, hals, kopf, unter, fr1, fr2, fl1, fl2, beinR, beinL, schwanz, lidR, lidL, fussR, fussL, N }
type Geste = 'schauen' | 'picken' | 'schnappen' | 'rufen' | 'schuetteln';
const DAUER: Record<Geste, number> = { schauen: 1.9, picken: 1.15, schnappen: 0.85, rufen: 1.6, schuetteln: 0.9 };

/** Gelenkpunkte im Modellraum (Stand, Flügel gespreizt) und Eltern */
const GELENK: Array<[number, number, number, number]> = [
  [0, 0.19, 0.02, -1], [0, 0.232, -0.085, K.rumpf], [0, 0.335, -0.135, K.hals], [0, 0.327, -0.176, K.kopf],
  [0.06, 0.228, -0.05, K.rumpf], [0.36, 0.228, -0.05, K.fr1], [-0.06, 0.228, -0.05, K.rumpf], [-0.36, 0.228, -0.05, K.fl1],
  [0.035, 0.118, 0.03, K.rumpf], [-0.035, 0.118, 0.03, K.rumpf], [0, 0.2, 0.16, K.rumpf],
  [0.0335, 0.347, -0.158, K.kopf], [-0.0335, 0.347, -0.158, K.kopf],
  [0.035, 0.012, 0.03, K.beinR], [-0.035, 0.012, 0.03, K.beinL],
];
const SCHULTER_ZU = { x: 0.064, y: 0.196, z: -0.045 };

type Haut = (x: number, y: number, z: number, u: number) => [number, number, number];   // [Gelenk A, Gelenk B, Anteil B]
const fest = (k: number): Haut => () => [k, k, 0];

function bauGeometrie(): THREE.BufferGeometry {
  const teile: Array<{ g: THREE.BufferGeometry; h: Haut }> = [];
  const T = (g: THREE.BufferGeometry, h: Haut) => { teile.push({ g, h }); };
  const hell = (lo: number, hi: number, y0: number, y1: number) => (_u: number, _v: number, _x: number, y: number) => lo + (hi - lo) * Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));

  // Rumpf: Drehkörper längs Z, vorn (Brust) angehoben
  const profil: Array<[number, number]> = [[0.0001, -0.168], [0.034, -0.156], [0.062, -0.12], [0.078, -0.06], [0.08, 0.0], [0.072, 0.07], [0.052, 0.13], [0.03, 0.175], [0.0001, 0.192]];
  const rumpf = dreh(profil, 14); rumpf.rotateX(Math.PI / 2); rumpf.scale(1, 0.9, 1); rumpf.rotateX(0.2); rumpf.translate(0, 0.19, 0.02);
  T(farbe(rumpf, 'weiss', hell(0.35, 1, 0.1, 0.26)), (_x, _y, z) => (z > 0.13 ? [K.rumpf, K.schwanz, Math.min(1, (z - 0.13) / 0.08) * 0.6] : [K.rumpf, K.rumpf, 0]));
  // grauer Mantel über dem Rücken
  const mantel = new THREE.LatheGeometry(profil.slice(2, 8).map(p => new THREE.Vector2(p[0] * 1.03 + 0.001, p[1])), 6, Math.PI * 0.5 - 1.15, 2.3);
  mantel.rotateX(Math.PI / 2); mantel.rotateZ(Math.PI); mantel.scale(1, 0.9, 1); mantel.rotateX(0.2); mantel.translate(0, 0.192, 0.02);
  T(farbe(mantel, 'grau', (u) => 0.45 + 0.4 * Math.sin(u * Math.PI)), fest(K.rumpf));
  // Hals
  const hp = [new THREE.Vector3(0, 0.2, -0.07), new THREE.Vector3(0, 0.245, -0.103), new THREE.Vector3(0, 0.29, -0.126), new THREE.Vector3(0, 0.332, -0.137)];
  const hals = roehre(new THREE.CatmullRomCurve3(hp).getPoints(5), t => 0.054 - 0.02 * t, 10);
  T(farbe(hals, 'weiss', (_u, _v, _x, _y, z) => 0.55 + 0.45 * Math.min(1, Math.max(0, (-z - 0.06) / 0.1))), (_x, _y, _z, u) => (u < 0.35 ? [K.rumpf, K.hals, u / 0.35] : [K.hals, K.kopf, (u - 0.35) / 0.65]));
  // Kopf
  const kopf = new THREE.SphereGeometry(0.044, 10, 8); kopf.scale(0.9, 0.93, 1.14); kopf.translate(0, 0.339, -0.146);
  T(farbe(kopf, 'weiss', hell(0.5, 1, 0.3, 0.37)), fest(K.kopf));
  // Schnabel: oben mit Haken, unten beweglich mit rotem Fleck
  const ob = roehre([new THREE.Vector3(0, 0.337, -0.178), new THREE.Vector3(0, 0.336, -0.204), new THREE.Vector3(0, 0.333, -0.228), new THREE.Vector3(0, 0.326, -0.244), new THREE.Vector3(0, 0.3165, -0.2475)],
    t => (t < 0.8 ? 0.0155 - 0.008 * t : 0.0091 * (1 - (t - 0.8) / 0.2) + 0.0012), 6);
  T(farbe(ob, 'schnabel', (u, v) => 0.75 - 0.3 * u + 0.2 * Math.sin(v * Math.PI * 2)), fest(K.kopf));
  const un = roehre([new THREE.Vector3(0, 0.3265, -0.178), new THREE.Vector3(0, 0.3235, -0.208), new THREE.Vector3(0, 0.321, -0.236)], t => 0.0115 - 0.0085 * t, 5);
  T(farbe(un, 'schnabel', u => 0.55 - 0.25 * u), fest(K.unter));
  for (const sx of [-1, 1]) { const f = new THREE.SphereGeometry(0.0052, 5, 4); f.scale(0.6, 1, 1.5); f.translate(sx * 0.0058, 0.3205, -0.2215); T(farbe(f, 'rot', 0.6), fest(K.unter)); }
  // Augen mit Lichtpunkt, Lider (schrumpfen im Gelenk auf null, solange das Auge offen ist)
  for (const sx of [-1, 1]) {
    const a = new THREE.SphereGeometry(0.0092, 6, 4); a.translate(sx * 0.0335, 0.347, -0.158); T(farbe(a, 'auge', 0.3), fest(K.kopf));
    const l = new THREE.SphereGeometry(0.003, 4, 3); l.translate(sx * 0.0405, 0.3508, -0.1625); T(farbe(l, 'glanz', 0.5), fest(K.kopf));
    const lid = new THREE.SphereGeometry(0.0108, 6, 4); lid.translate(sx * 0.0335, 0.347, -0.158); T(farbe(lid, 'weiss', 0.55), fest(sx > 0 ? K.lidR : K.lidL));
  }
  // Schwanz: flacher Fächer
  const sw = band([new THREE.Vector3(0, 0.186, 0.15), new THREE.Vector3(0, 0.172, 0.23), new THREE.Vector3(0, 0.158, 0.315)], new THREE.Vector3(1, 0, 0), t => 0.075 + 0.05 * t, -0.08);
  T(farbe(sw, 'weiss', (u, v) => 0.95 - 0.35 * Math.abs(v - 0.5) - 0.1 * u), fest(K.schwanz));
  // Beine und Schwimmfüße
  for (const sx of [-1, 1]) {
    const x = sx * 0.035; const k = sx > 0 ? K.beinR : K.beinL;
    T(farbe(roehre([new THREE.Vector3(x, 0.125, 0.03), new THREE.Vector3(x, 0.06, 0.036), new THREE.Vector3(x, 0.008, 0.026)], () => 0.0062, 5), 'fuss', u => 0.7 - 0.3 * u), fest(k));
    const fuss = new THREE.BufferGeometry();
    fuss.setAttribute('position', new THREE.Float32BufferAttribute([x, 0.012, 0.03, x - 0.034, 0.002, -0.03, x - 0.004, 0.003, -0.05, x, 0.012, 0.03, x - 0.004, 0.003, -0.05, x + 0.004, 0.003, -0.05, x, 0.012, 0.03, x + 0.004, 0.003, -0.05, x + 0.034, 0.002, -0.03], 3));
    fuss.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(18).fill(0), 2)); fuss.computeVertexNormals();
    T(farbe(fuss, 'fuss', 0.75), fest(sx > 0 ? K.fussR : K.fussL));
  }
  // Flügel: gewölbte Ober- und Unterseite über der Grundform, zwei Gelenke (Schulter, Handgelenk)
  const ST: Array<[number, number, number]> = [[0.045, -0.105, 0.05], [0.13, -0.122, 0.046], [0.22, -0.128, 0.04], [0.3, -0.13, 0.034], [0.36, -0.132, 0.03], [0.43, -0.122, 0.03], [0.5, -0.104, 0.032], [0.57, -0.078, 0.036], [0.64, -0.044, 0.04], [0.7, -0.004, 0.03]];
  const Q = 4;
  for (const sx of [-1, 1]) {
    for (const oben of [true, false]) {
      const pos: number[] = [], uv: number[] = [], idx: number[] = [];
      ST.forEach(([x, zv, zh], i) => {
        const s = i / (ST.length - 1); const dick = 0.016 * (1 - 0.8 * s);
        for (let q = 0; q <= Q; q++) {
          const c = q / Q; const w = Math.sin(Math.PI * Math.pow(c, 0.55));
          pos.push(sx * x, 0.228 + (oben ? dick * w : -dick * 0.35 * w) + 0.01 * s * s, zv + (zh - zv) * c);
          uv.push((x - 0.045) / 0.655, 1 - c);
        }
        if (i < ST.length - 1) for (let q = 0; q < Q; q++) { const a = i * (Q + 1) + q, b = a + Q + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const k1 = sx > 0 ? K.fr1 : K.fl1, k2 = sx > 0 ? K.fr2 : K.fl2;
      T(feld(g, oben ? 'fluegel' : 'fluegelUnten'), (x) => { const a = Math.abs(x); return [k1, k2, Math.min(1, Math.max(0, (a - 0.33) / 0.06))]; });
    }
  }

  // alles zu einer Geometrie mit Hautgewichten
  let n = 0; const flach = teile.map(t => { const g = t.g.index ? t.g.toNonIndexed() : t.g; if (!g.getAttribute('normal')) g.computeVertexNormals(); n += g.getAttribute('position').count; return { g, h: t.h, u: t.g.index ? null : null }; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), si = new Uint16Array(n * 4), sw4 = new Float32Array(n * 4);
  let o = 0;
  teile.forEach((t, ti) => {
    // Laufkoordinate u (für den Hals) stammt aus den Formkoordinaten vor dem Einfärben – hier aus der Höhe abgeleitet
    const g = flach[ti]!.g; const p = g.getAttribute('position'); const c = p.count;
    pos.set(p.array as Float32Array, o * 3); nor.set(g.getAttribute('normal').array as Float32Array, o * 3); uv.set(g.getAttribute('uv').array as Float32Array, o * 2);
    for (let i = 0; i < c; i++) {
      const y = p.getY(i); const lauf = Math.min(1, Math.max(0, (y - 0.2) / 0.132));
      const [a, b, w] = t.h(p.getX(i), y, p.getZ(i), lauf);
      si[(o + i) * 4] = a; si[(o + i) * 4 + 1] = b; sw4[(o + i) * 4] = 1 - w; sw4[(o + i) * 4 + 1] = w;
    }
    o += c;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); out.setAttribute('skinWeight', new THREE.BufferAttribute(sw4, 4));
  return out;
}

const klemme = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const weich = (t: number) => { const x = klemme(t, 0, 1); return x * x * (3 - 2 * x); };
/** Glocke 0 → 1 → 0 zwischen a und b */
const huegel = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));

export function createKalle(): KalleApi {
  const root = new THREE.Group(); root.name = 'kalle'; root.userData.keep = true;
  const geo = bauGeometrie();
  const mesh = new THREE.SkinnedMesh(geo, propMat()); mesh.name = 'kalle_koerper'; mesh.castShadow = true; mesh.frustumCulled = false;
  const bones: THREE.Bone[] = [];
  for (let i = 0; i < K.N; i++) { const b = new THREE.Bone(); b.name = `kalle_${i}`; bones.push(b); }
  GELENK.forEach(([x, y, z, eltern], i) => {
    const b = bones[i]!;
    if (eltern < 0) { b.position.set(x, y, z); mesh.add(b); }
    else { const e = GELENK[eltern]!; b.position.set(x - e[0], y - e[1], z - e[2]); bones[eltern]!.add(b); }
  });
  root.add(mesh); root.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));
  bones[K.kopf]!.rotation.order = 'YXZ';

  // halbes Brötchen quer im Schnabel
  const brot = baueBroetchen(); brot.position.set(0.012, -0.04, -0.118); brot.rotation.set(0.15, -0.4, 0.1); brot.scale.setScalar(0.8); brot.visible = false;
  bones[K.kopf]!.add(brot);

  /* --------------------------- Zustand (alles vorab angelegt) --------------------------- */
  const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), qZu = [new THREE.Quaternion(), new THREE.Quaternion()], qZu2 = [new THREE.Quaternion(), new THREE.Quaternion()];
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
  for (let s = 0; s < 2; s++) {
    const sx = s === 0 ? 1 : -1;
    // angelegt: nach hinten geschwenkt, dachförmig an die Flanke gerollt, Spitze leicht abwärts
    qZu[s]!.setFromAxisAngle(AZ, -1.02 * sx).multiply(qA.setFromAxisAngle(AX, 0.1)).multiply(qB.setFromAxisAngle(AY, -1.58 * sx));
    qZu2[s]!.setFromAxisAngle(AY, -0.1 * sx);
  }
  let modus: 'sitz' | 'flug' = 'sitz';
  let zeit = 0, saat = 12345;
  const zufall = () => { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; };
  let gier = 0;                                   // Blickrichtung des Körpers (yaw)
  // weiche Kanäle
  let zu = 1, kopfGier = 0, kopfNick = 0, kopfKipp = 0, halsNick = 0, rumpfNick = 0, rumpfRoll = 0, rumpfY = 0, schnabel = 0, bein = 0, lid = 0;
  // Leerlauf
  let ruckZeit = 1.2, ruckGier = 0, ruckKipp = 0, ruckNick = 0, blinzZeit = 2.5, blinz = 0;
  // Geste
  let geste: Geste | null = null, gT = 0, gFertig: (() => void) | null = null;
  // Blickziel
  const blick = new THREE.Vector3(); let hatBlick = false;
  // Flug
  const f0 = new THREE.Vector3(), f1 = new THREE.Vector3(), f2 = new THREE.Vector3();
  let fT = 0, fSek = 1, fGier0 = 0, fGier2 = 0, fFertig: (() => void) | null = null, feder = 9, traegt = false;

  function perch(p: Vec3, yaw: number): void {
    if (fFertig) { const r = fFertig; fFertig = null; r(); }
    modus = 'sitz'; root.position.set(p.x, p.y, p.z); gier = yaw; root.rotation.y = -yaw; feder = 9;
  }

  function flyTo(p: Vec3, yaw: number, sec: number): Promise<void> {
    if (fFertig) { const r = fFertig; fFertig = null; r(); }
    f0.copy(root.position); f2.set(p.x, p.y, p.z);
    const weit = Math.hypot(f2.x - f0.x, f2.z - f0.z);
    f1.copy(f0).add(f2).multiplyScalar(0.5); f1.y = Math.max(f0.y, f2.y) + klemme(weit * 0.22, 0.25, 1.6);
    fT = 0; fSek = Math.max(0.3, sec); fGier0 = gier; fGier2 = yaw; modus = 'flug';
    if (geste) beendeGeste();
    return new Promise<void>(res => { fFertig = res; });
  }

  function beendeGeste(): void { geste = null; const r = gFertig; gFertig = null; if (r) r(); }
  function play(g: Geste): Promise<void> {
    if (geste) beendeGeste();
    geste = g; gT = 0;
    return new Promise<void>(res => { gFertig = res; });
  }
  function carry(on: boolean): void { traegt = on; brot.visible = on; }
  function lookAt(p: Vec3 | null): void { hatBlick = p !== null; if (p) blick.set(p.x, p.y, p.z); }
  function setVisible(v: boolean): void { root.visible = v; }

  /** kürzester Weg zwischen zwei Winkeln */
  const dWinkel = (a: number, b: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

  function update(dt: number): void {
    // läuft auch unsichtbar weiter, damit Versprechen von flyTo/play nie hängen bleiben
    zeit += dt;
    // Ziele der Kanäle
    let zZu = 1, zKopfGier = 0, zKopfNick = 0, zKopfKipp = 0, zHals = 0, zRumpfNick = 0, zRoll = 0, zY = 0, zSchnabel = traegt ? 0.16 : 0, zBein = 0;
    let schlag = 0, schlagAussen = 0, flink = 22;

    if (modus === 'flug') {
      fT += dt; const u = klemme(fT / fSek, 0, 1);
      const ducken = Math.min(0.15 / fSek, 0.2);
      const v = u <= ducken ? 0 : (u - ducken) / (1 - ducken);
      // Bahn: Bogen über einen erhöhten Mittelpunkt, sanft los, sanft an
      const s = v * v * (3 - 2 * v) * 0.6 + v * 0.4, i = 1 - s;
      const px = i * i * f0.x + 2 * i * s * f1.x + s * s * f2.x, py = i * i * f0.y + 2 * i * s * f1.y + s * s * f2.y, pz = i * i * f0.z + 2 * i * s * f1.z + s * s * f2.z;
      // Hüpfer beim Abheben
      root.position.set(px, py + 0.06 * huegel(v, 0, 0.12), pz);
      // Blickrichtung: erst zur Flugrichtung, am Ende zur Zielrichtung
      const tx = 2 * i * (f1.x - f0.x) + 2 * s * (f2.x - f1.x), tz = 2 * i * (f1.z - f0.z) + 2 * s * (f2.z - f1.z), ty = 2 * i * (f1.y - f0.y) + 2 * s * (f2.y - f1.y);
      const flugGier = Math.hypot(tx, tz) > 0.05 ? Math.atan2(tx, -tz) : fGier2;
      const ein = weich(v / 0.18), aus = weich((v - 0.72) / 0.28);
      let g = fGier0 + dWinkel(fGier0, flugGier) * ein; g = g + dWinkel(g, fGier2) * aus; gier = g; root.rotation.y = -g;
      const landen = weich((v - 0.8) / 0.2);
      if (u <= ducken) { zY = -0.035; zRumpfNick = -0.12; zZu = 0.85; zHals = -0.2; }
      else {
        zZu = 0; flink = 14;
        const gleiten = weich((v - 0.5) / 0.14) * (1 - landen);
        const freq = 3.6 + 2.4 * landen, hub = 0.96 * (1 - 0.82 * gleiten) * (1 - 0.25 * landen);
        const ph = fT * freq * Math.PI * 2;
        schlag = Math.sin(ph) * hub + 0.12 + 0.2 * gleiten + 0.35 * landen;
        schlagAussen = Math.sin(ph - 1.0) * hub * 0.55 - 0.12 * gleiten;
        const steig = Math.atan2(ty, Math.hypot(tx, tz) + 0.001);
        zRumpfNick = klemme(steig * 0.5, -0.3, 0.45) + 0.62 * landen;
        zRoll = 0; zHals = -0.35 + 0.25 * landen; zKopfNick = -0.1 - 0.45 * landen;
        zBein = -1.5 * (1 - landen) + 0.5 * landen;
        zY = -0.012 * Math.sin(ph) * hub;
      }
      if (u >= 1) {
        modus = 'sitz'; root.position.copy(f2); gier = fGier2; root.rotation.y = -gier; feder = 0;
        const r = fFertig; fFertig = null; if (r) r();
      }
    }
    if (modus === 'sitz') {
      // Leerlauf: Kopf ruckt, Blinzeln, Atmen
      ruckZeit -= dt;
      if (ruckZeit <= 0) {
        ruckZeit = 1.1 + zufall() * 2.6;
        ruckGier = (Math.floor(zufall() * 5) - 2) * 0.48; ruckKipp = (zufall() - 0.5) * 0.4; ruckNick = (zufall() - 0.6) * 0.25;
      }
      zKopfGier = ruckGier; zKopfKipp = ruckKipp; zKopfNick = ruckNick;
      zY = 0.002 * Math.sin(zeit * 2.1);
      if (hatBlick) {
        // Blickziel in Körperkoordinaten
        const dx = blick.x - root.position.x, dz = blick.z - root.position.z, dy = blick.y - (root.position.y + 0.34);
        const c = Math.cos(gier), sn = Math.sin(gier);
        const lx = dx * c + dz * sn, lz = -dx * sn + dz * c;        // Welt → Modell (Drehung um +yaw)
        zKopfGier = klemme(Math.atan2(-lx, -lz), -2.0, 2.0) + ruckGier * 0.12;
        zKopfNick = klemme(Math.atan2(dy, Math.hypot(lx, lz) + 0.001), -0.75, 0.7);
        zKopfKipp = ruckKipp * 0.6;
      }
      // Ausfedern nach der Landung
      if (feder < 1.2) { feder += dt; const k = Math.exp(-feder * 6.5); zY += -0.04 * k * Math.cos(feder * 17); zRumpfNick += 0.25 * k * Math.cos(feder * 12); zZu = feder < 0.12 ? 0.25 : 1; zBein = 0.2 * k; }
      if (geste) {
        gT += dt; const t = gT; flink = 30;
        if (geste === 'schauen') {
          // drei Rucke: hin – weg – hin, Kopf 20° gekippt
          const stufe = t < 0.55 ? 0 : t < 1.15 ? 1 : 2;
          const basis = hatBlick ? zKopfGier : 0;
          zKopfGier = basis + (stufe === 1 ? (basis > 0 ? -0.95 : 0.95) : 0);
          zKopfKipp = stufe === 1 ? -0.3 : 0.35; zKopfNick += stufe === 1 ? -0.3 : 0.05; zHals = stufe === 1 ? -0.15 : 0.08;
        } else if (geste === 'picken') {
          const runter = weich(t / 0.22) * (1 - weich((t - 0.92) / 0.2));
          const pick = huegel(t, 0.3, 0.5) + huegel(t, 0.62, 0.82);
          zRumpfNick = -0.42 * runter; zHals = -0.75 * runter - 0.28 * pick; zKopfNick = -0.55 * runter - 0.35 * pick; zKopfGier = 0; zKopfKipp = 0;
          zSchnabel = Math.max(zSchnabel, 0.22 * pick);
        } else if (geste === 'schnappen') {
          const vor = weich(t / 0.16) * (1 - weich((t - 0.5) / 0.25));
          zRumpfNick = -0.45 * vor; zHals = -0.95 * vor; zKopfNick = -0.5 * vor + 0.35 * huegel(t, 0.55, 0.85); zKopfGier = 0; zKopfKipp = 0.1 * vor;
          zSchnabel = Math.max(zSchnabel, t < 0.3 ? 0.6 * weich(t / 0.14) : traegt ? 0.16 : 0);
        } else if (geste === 'rufen') {
          const hoch = weich(t / 0.25) * (1 - weich((t - 1.3) / 0.3));
          const ruf = Math.max(0, Math.sin((t - 0.25) * 9.5)) * hoch;
          zHals = 0.5 * hoch; zKopfNick = 0.55 * hoch + 0.12 * ruf; zKopfGier = 0; zKopfKipp = 0; zRumpfNick = 0.14 * hoch;
          zSchnabel = 0.2 * hoch + 0.5 * ruf; zY += 0.006 * ruf; zZu = 1 - 0.12 * hoch;
        } else {
          const st = huegel(t, 0, DAUER.schuetteln);
          zRoll = Math.sin(t * 46) * 0.13 * st; zKopfGier = Math.sin(t * 39 + 1) * 0.3 * st; zZu = 1 - 0.22 * st; zY += 0.012 * st; zKopfKipp = Math.sin(t * 46) * 0.2 * st;
          schlag = 0.25 * st * Math.abs(Math.sin(t * 46));
        }
        if (gT >= DAUER[geste]) beendeGeste();
      }
      blinzZeit -= dt;
      if (blinzZeit <= 0) { blinzZeit = 1.8 + zufall() * 3.4; blinz = 0.14; }
    }
    if (blinz > 0) blinz -= dt;

    // weich nachführen (Kopf ruckartig, Körper träger)
    const a = 1 - Math.exp(-dt * flink), b = 1 - Math.exp(-dt * 11), cF = 1 - Math.exp(-dt * 7);
    kopfGier += (zKopfGier - kopfGier) * a; kopfNick += (zKopfNick - kopfNick) * a; kopfKipp += (zKopfKipp - kopfKipp) * a;
    halsNick += (zHals - halsNick) * b; rumpfNick += (zRumpfNick - rumpfNick) * b; rumpfRoll += (zRoll - rumpfRoll) * (1 - Math.exp(-dt * 40));
    rumpfY += (zY - rumpfY) * b; schnabel += (zSchnabel - schnabel) * (1 - Math.exp(-dt * 30)); bein += (zBein - bein) * b; zu += (zZu - zu) * cF;
    lid += ((blinz > 0 ? 1 : 0) - lid) * (1 - Math.exp(-dt * 45));

    // Gelenke setzen
    const B = bones;
    B[K.rumpf]!.position.y = 0.19 + rumpfY; B[K.rumpf]!.rotation.set(rumpfNick, 0, rumpfRoll);
    B[K.hals]!.rotation.set(halsNick, kopfGier * 0.3, 0);
    B[K.kopf]!.rotation.set(kopfNick - halsNick * 0.55, kopfGier * 0.7, kopfKipp);
    B[K.unter]!.rotation.x = -schnabel;
    B[K.beinR]!.rotation.x = bein; B[K.beinL]!.rotation.x = bein;
    // Füße: im Flug zeigen die Zehen nach hinten, beim Aufsetzen bleiben die Sohlen waagrecht
    const fuss = bein < 0 ? bein : -bein; B[K.fussR]!.rotation.x = fuss; B[K.fussL]!.rotation.x = fuss;
    B[K.schwanz]!.rotation.x = -0.12 * (1 - zu) + rumpfNick * -0.2;
    const ls = 0.02 + 0.98 * lid; B[K.lidR]!.scale.setScalar(ls); B[K.lidL]!.scale.setScalar(ls);
    for (let s = 0; s < 2; s++) {
      const sx = s === 0 ? 1 : -1; const w1 = B[s === 0 ? K.fr1 : K.fl1]!, w2 = B[s === 0 ? K.fr2 : K.fl2]!;
      const k = weich(zu);
      qA.setFromAxisAngle(AZ, schlag * sx); w1.quaternion.copy(qA).slerp(qZu[s]!, k);
      qA.setFromAxisAngle(AZ, schlagAussen * sx); w2.quaternion.copy(qA).slerp(qZu2[s]!, k);
      w1.scale.set(1 - 0.39 * k, 1, 1 - 0.26 * k);
      w1.position.set((0.06 + (SCHULTER_ZU.x - 0.06) * k) * sx, 0.228 + (SCHULTER_ZU.y - 0.228) * k - 0.19, -0.05 + (SCHULTER_ZU.z + 0.05) * k - 0.02);
    }
  }

  perch({ x: 0, y: 0, z: 0 }, 0);
  update(0.0001);
  return { root, perch, flyTo, play, carry, lookAt, setVisible, update };
}

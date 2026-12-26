/** Formbausteine der Requisiten: einfärben über den Farbbogen, Bänder (Blätter), Röhren (Stiele), Drehkörper. */
import * as THREE from 'three';
import { farbUV, feldUV, type Farbe, type Feld } from './atlas';

const UV = { u: 0, v: 0 };

/**
 * Färbt eine Geometrie über einen Farbstreifen. schatt: fester Wert 0…1 oder Funktion der vorhandenen
 * Formkoordinaten (u, v) und der Lage → Helligkeit. Überschreibt die UVs.
 */
export function farbe<T extends THREE.BufferGeometry>(geo: T, name: Farbe, schatt: number | ((u: number, v: number, x: number, y: number, z: number) => number) = 0.5): T {
  const pos = geo.getAttribute('position'); const alt = geo.getAttribute('uv');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const s = typeof schatt === 'number' ? schatt : schatt(alt ? alt.getX(i) : 0, alt ? alt.getY(i) : 0, pos.getX(i), pos.getY(i), pos.getZ(i));
    farbUV(name, s, UV); uv[i * 2] = UV.u; uv[i * 2 + 1] = UV.v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

/** Legt die vorhandenen UVs (0…1) in ein gezeichnetes Feld des Bogens. */
export function feld<T extends THREE.BufferGeometry>(geo: T, name: Feld, drehen = 0, spiegeln = false): T {
  const r = feldUV(name); const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    let u = uv.getX(i), v = uv.getY(i);
    if (spiegeln) u = 1 - u;
    for (let k = 0; k < drehen; k++) { const t = u; u = 1 - v; v = t; }
    uv.setXY(i, r.u0 + u * (r.u1 - r.u0), r.v0 + v * (r.v1 - r.v0));
  }
  return geo;
}

/**
 * Ebene Kurve für Blätter und Stiele: startet im Ursprung, steigt unter dem Winkel w0 (0 = senkrecht) in Richtung
 * (dx, dz), biegt sich mit `biegung` (rad über die ganze Länge) und rollt sich ab `ab` (0…1) um `rolle` rad ein.
 * rolle > 0 rollt nach außen/unten, < 0 nach innen/oben.
 */
export function kurve(laenge: number, w0: number, biegung: number, rolle: number, ab: number, dx: number, dz: number, n = 18): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [new THREE.Vector3()];
  let w = w0, r = 0, y = 0; const ds = laenge / n;
  for (let i = 1; i <= n; i++) {
    const t = (i - 0.5) / n;
    w += biegung / n;
    if (t > ab) { const k = (t - ab) / (1 - ab); w += (rolle / n / (1 - ab)) * (0.35 + 1.3 * k); }
    // im eingerollten Teil kürzere Schritte: die Spirale wird enger
    const eng = t > ab ? 1 - 0.55 * ((t - ab) / (1 - ab)) : 1;
    r += Math.sin(w) * ds * eng; y += Math.cos(w) * ds * eng;
    pts.push(new THREE.Vector3(dx * r, y, dz * r));
  }
  return pts;
}

/**
 * Band entlang einer Punktfolge (Blatt): drei Punkte quer (Rand, Mittelrippe, Rand) mit leichter Rinne.
 * UV: u = Lauf 0…1, v = quer 0 / 0,5 / 1. seite = Richtung der Blattbreite.
 */
export function band(pts: THREE.Vector3[], seite: THREE.Vector3, breite: (t: number) => number, rinne = 0.22, dreh = 0): THREE.BufferGeometry {
  const n = pts.length; const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const T = new THREE.Vector3(), S = new THREE.Vector3(), Nn = new THREE.Vector3(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1); const p = pts[i]!;
    T.copy(pts[Math.min(n - 1, i + 1)]!).sub(pts[Math.max(0, i - 1)]!).normalize();
    S.copy(seite).addScaledVector(T, -seite.dot(T)).normalize();
    if (dreh) { q.setFromAxisAngle(T, dreh * t); S.applyQuaternion(q); }
    Nn.crossVectors(S, T).normalize();
    const w = breite(t) / 2;
    pos.push(p.x - S.x * w + Nn.x * w * rinne, p.y - S.y * w + Nn.y * w * rinne, p.z - S.z * w + Nn.z * w * rinne);
    pos.push(p.x, p.y, p.z);
    pos.push(p.x + S.x * w + Nn.x * w * rinne, p.y + S.y * w + Nn.y * w * rinne, p.z + S.z * w + Nn.z * w * rinne);
    uv.push(t, 0, t, 0.5, t, 1);
    if (i < n - 1) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Röhre entlang einer Punktfolge mit Radius je Lauf (Stiel). UV: u = Lauf, v = Umfang. */
export function roehre(pts: THREE.Vector3[], radius: (t: number) => number, ecken = 5): THREE.BufferGeometry {
  const n = pts.length; const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const T = new THREE.Vector3(), A = new THREE.Vector3(), Bv = new THREE.Vector3(), ref = new THREE.Vector3(0.31, 0.2, 0.93).normalize();
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1); const p = pts[i]!;
    T.copy(pts[Math.min(n - 1, i + 1)]!).sub(pts[Math.max(0, i - 1)]!).normalize();
    A.crossVectors(T, ref).normalize(); Bv.crossVectors(T, A).normalize();
    const r = radius(t);
    for (let k = 0; k <= ecken; k++) {
      const w = (k / ecken) * Math.PI * 2, c = Math.cos(w) * r, s = Math.sin(w) * r;
      pos.push(p.x + A.x * c + Bv.x * s, p.y + A.y * c + Bv.y * s, p.z + A.z * c + Bv.z * s); uv.push(t, k / ecken);
    }
    if (i < n - 1) for (let k = 0; k < ecken; k++) { const a = i * (ecken + 1) + k, b = a + ecken + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Drehkörper aus [Radius, Höhe]-Paaren. UV: u = Umfang, v = Lauf entlang des Profils. */
export function dreh(profil: Array<[number, number]>, ecken = 14): THREE.LatheGeometry {
  return new THREE.LatheGeometry(profil.map(p => new THREE.Vector2(p[0], p[1])), ecken);
}

/** Mesh mit verschobener/gedrehter Geometrie (spart Gruppen vor dem Zusammenfassen). */
export function teil(geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): THREE.Mesh {
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); return me;
}

/** Fügt gleichartige Geometrien (position, normal, uv; ohne Index) zu einer zusammen. */
export function glatt(teile: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let n = 0; for (const t of teile) n += t.getAttribute('position').count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const t of teile) {
    const g = t.index ? t.toNonIndexed() : t; const c = g.getAttribute('position').count;
    pos.set(g.getAttribute('position').array as Float32Array, o * 3); nor.set(g.getAttribute('normal').array as Float32Array, o * 3);
    uv.set(g.getAttribute('uv').array as Float32Array, o * 2); o += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}

/**
 * Gemeinsamer Werkzeugkasten der Darstellung: geteilte Materialien und Texturen (wenige Zeichenaufrufe),
 * Zusammenfassen starrer Teile, Farben des Stils „Kiezgold“. Alle Darstellungs-Bauteile benutzen diese Datei,
 * damit gleiche Flächen dasselbe Material teilen.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Grundfarben laut Baubuch Kapitel 2 (weitere Töne in docs/STIL-BLOCK.md). */
export const PAL = {
  terrakotta: 0xb95339, putz: 0xf3dfb9, markise: 0x174c40, laterne: 0xff9b42, fensterlicht: 0xffe3aa,
  messing: 0xb08d57, tanne: 0x023e24, creme: 0xfff3d6, gold: 0xefc14e, mint: 0x94e8b4,
} as const;

const MATS = new Map<string, THREE.Material>();
const TEXS = new Map<string, THREE.Texture>();

/** Geteiltes Material unter einem Schlüssel. Gleicher Schlüssel = dasselbe Objekt. */
export function mat<T extends THREE.Material>(key: string, make: () => T): T {
  let m = MATS.get(key) as T | undefined;
  if (!m) { m = make(); m.name = key; MATS.set(key, m); }
  return m;
}

export interface StdOpts {
  color?: number; rough?: number; metal?: number; map?: THREE.Texture | null; emissive?: number; emissiveIntensity?: number;
  transparent?: boolean; opacity?: number; side?: THREE.Side; flat?: boolean; normalMap?: THREE.Texture | null;
}
/** Standardmaterial (Stoff 0,85 · Holz 0,65 · Asphalt 0,85 · Messing metallisch 0,32). */
export function std(key: string, o: StdOpts): THREE.MeshStandardMaterial {
  return mat(key, () => new THREE.MeshStandardMaterial({
    color: o.color ?? 0xffffff, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0, map: o.map ?? null,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 1, transparent: o.transparent ?? false,
    opacity: o.opacity ?? 1, side: o.side ?? THREE.FrontSide, flatShading: o.flat ?? false, normalMap: o.normalMap ?? null,
  }));
}

/** Gezeichnete Textur (Canvas), einmal je Schlüssel. repeat = kachelbar. */
export function canvasTex(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  o: { repeat?: boolean; srgb?: boolean; aniso?: number } = {}): THREE.CanvasTexture {
  let t = TEXS.get(key) as THREE.CanvasTexture | undefined;
  if (t) return t;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!; draw(c, w, h);
  t = new THREE.CanvasTexture(cv);
  if (o.repeat !== false) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  if (o.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = o.aniso ?? 4;
  t.name = key; TEXS.set(key, t);
  return t;
}

/** Fester Pseudozufall (gleiche Eingabe = gleiche Welt). */
export function rng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** UV aus Weltkoordinaten (für über die Welt gekachelte Boden-/Wandtexturen). scale = Meter je Kachel. */
export function worldUV(geo: THREE.BufferGeometry, m: THREE.Matrix4, scale: number): void {
  const pos = geo.getAttribute('position'); const nor = geo.getAttribute('normal');
  const uv = new Float32Array(pos.count * 2); const v = new THREE.Vector3(); const n = new THREE.Vector3();
  const nm = new THREE.Matrix3().getNormalMatrix(m);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(m); n.fromBufferAttribute(nor, i).applyMatrix3(nm);
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    if (ay >= ax && ay >= az) { uv[i * 2] = v.x / scale; uv[i * 2 + 1] = v.z / scale; }
    else if (ax >= az) { uv[i * 2] = v.z / scale; uv[i * 2 + 1] = v.y / scale; }
    else { uv[i * 2] = v.x / scale; uv[i * 2 + 1] = v.y / scale; }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

/**
 * Fasst alle starren Meshes unter root je Material zu einem Mesh zusammen (Welt-Transformation eingerechnet).
 * Ausgenommen: Skinned/Instanced Meshes, Objekte mit userData.keep = true (bewegliche Teile) und deren Kinder.
 * userData.wuv = Meter je Kachel → UV aus Weltkoordinaten. Schatten: userData.cast / userData.receive (Standard: beides an).
 * Liefert eine neue Gruppe; root wird geleert, bewegliche Teile werden umgehängt.
 */
export function bake(root: THREE.Object3D, name = 'gebacken'): THREE.Group {
  root.updateMatrixWorld(true);
  const out = new THREE.Group(); out.name = name;
  const buckets = new Map<string, { m: THREE.Material; cast: boolean; recv: boolean; geos: THREE.BufferGeometry[] }>();
  const keep: THREE.Object3D[] = [];
  const walk = (o: THREE.Object3D) => {
    if (o.userData.keep) { keep.push(o); return; }
    const me = o as THREE.Mesh;
    if (me.isMesh && !(me as unknown as THREE.SkinnedMesh).isSkinnedMesh && !(me as unknown as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(me.material)) {
      const g = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
      if (!g.getAttribute('normal')) g.computeVertexNormals();
      if (me.userData.wuv) worldUV(g, me.matrixWorld, me.userData.wuv as number);
      else if (!g.getAttribute('uv')) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2));
      g.applyMatrix4(me.matrixWorld);
      const cast = me.userData.cast !== false, recv = me.userData.receive !== false;
      const key = me.material.uuid + (cast ? 'c' : '') + (recv ? 'r' : '');
      let b = buckets.get(key); if (!b) { b = { m: me.material, cast, recv, geos: [] }; buckets.set(key, b); }
      b.geos.push(g);
    } else if (me.isMesh) { keep.push(o); return; }
    for (const c of [...o.children]) walk(c);
  };
  for (const c of [...root.children]) walk(c);
  for (const b of buckets.values()) {
    const g = mergeGeometries(b.geos, false); if (!g) continue;
    for (const x of b.geos) x.dispose();
    const mesh = new THREE.Mesh(g, b.m); mesh.castShadow = b.cast; mesh.receiveShadow = b.recv; mesh.name = b.m.name || 'teil';
    mesh.matrixAutoUpdate = false; out.add(mesh);
  }
  for (const k of keep) { k.updateMatrixWorld(true); out.attach(k); }
  root.clear();
  return out;
}

/** Quader mit Mitte und Maßen als Mesh (für prozeduralen Bau). */
export function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); return me;
}
/** Quader aus Grenzen (wie in world/layout). */
export function boxAt(b: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }, m: THREE.Material): THREE.Mesh {
  return box(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0, m, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
}

/** Zählt Dreiecke und Meshes unter einem Objekt (für Budgets und Tests). */
export function count(root: THREE.Object3D): { tris: number; meshes: number; mats: number } {
  let tris = 0, meshes = 0; const ms = new Set<string>();
  root.traverse(o => {
    const me = o as THREE.Mesh; if (!me.isMesh) return; meshes++;
    const g = me.geometry; const n = g.index ? g.index.count : g.getAttribute('position').count;
    const inst = (me as unknown as THREE.InstancedMesh).isInstancedMesh ? (me as unknown as THREE.InstancedMesh).count : 1;
    tris += (n / 3) * inst;
    for (const m of Array.isArray(me.material) ? me.material : [me.material]) ms.add(m.uuid);
  });
  return { tris: Math.round(tris), meshes, mats: ms.size };
}

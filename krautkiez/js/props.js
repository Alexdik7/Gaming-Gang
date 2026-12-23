// Gegenstände der Welt (v6.0): runde Bäume, Autos, Bänke, Töpfe, Kiezbahn – und `bake`, das starre Teile je Material zusammenfasst.
import * as T from 'three';

const lc = {}, L = (c, o) => (lc[c + (o ? JSON.stringify(o) : '')] ||= new T.MeshLambertMaterial({ color: c, ...o }));
export const VC = new T.MeshLambertMaterial({ vertexColors: true });
let sd = 1; const R = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
/** mehrere Geometrien [geo, Matrix, Farbe?] zu einer verschmelzen (Farbe → Eckenfarben) */
export function merge(parts) {
  const P = [], N = [], C = [], v = new T.Vector3(), n3 = new T.Matrix3(), col = new T.Color(); let any = false;
  for (const [g0, m, c] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, vc = g.attributes.color; n3.getNormalMatrix(m); if (c != null || vc) any = true; if (c != null) col.set(c);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); if (vc && c == null) C.push(vc.getX(i), vc.getY(i), vc.getZ(i)); else C.push(col.r, col.g, col.b); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); if (any) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
const mat = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
/** starre Meshes einer Gruppe je Material zusammenfassen (viel weniger Zeichenaufrufe). Ausgenommen: Sprites, `userData.keep`, durchsichtige */
export function bake(g) {
  g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert(), by = new Map(), out = [];
  const walk = (o) => { if (o.userData.keep) return; if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.material.transparent && !(o.material.isMeshBasicMaterial && o.material.map)) { const k = o.material.uuid + (o.castShadow ? 1 : 0); if (!by.has(k)) by.set(k, { m: o.material, s: o.castShadow, a: [] }); by.get(k).a.push([o.geometry, inv.clone().multiply(o.matrixWorld)]); out.push(o); } for (const c of [...o.children]) walk(c); };
  walk(g); for (const o of out) { while (o.children.length) { const c = o.children[0]; o.parent.attach(c); } o.parent.remove(o); }
  for (const { m, s, a } of by.values()) { const q = new T.Mesh(merge(a), m); q.castShadow = s; q.receiveShadow = true; g.add(q); }
}

// Baum: Stamm mit Wurzelanlauf, Krone aus zerknautschten Kugeln mit Licht oben und Schatten unten
const TREES = [];
function treeGeo(v) {
  if (TREES[v]) return TREES[v]; sd = 11 + v * 97; const parts = [], ic = new T.IcosahedronGeometry(1, 3);
  const tr = new T.CylinderGeometry(0.11, 0.2, 1.7, 9, 4), tp = tr.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i); if (y < -0.6) { tp.setX(i, tp.getX(i) * 1.45); tp.setZ(i, tp.getZ(i) * 1.45); } else tp.setX(i, tp.getX(i) + Math.sin(y * 3 + v) * 0.05); } tr.computeVertexNormals();
  parts.push([tr, mat(0, 0.85, 0), 0x6b4a32]); for (const s of [-1, 1]) parts.push([new T.CylinderGeometry(0.04, 0.08, 0.9, 6), mat(s * 0.26, 1.65, 0, 1, 1, 1, 0, 0, -s * 0.7), 0x6b4a32]);
  const base = [[0.24, 0.5, 0.17], [0.3, 0.52, 0.16], [0.17, 0.42, 0.2]][v % 3], bl = [[0, 2.45, 0, 0.85]]; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + R(), r = 0.62 + R() * 0.22; bl.push([Math.sin(a) * r, 1.95 + R() * 0.75, Math.cos(a) * r, 0.5 + R() * 0.16]); } bl.push([0.15, 3.05, -0.1, 0.52]);
  for (const [x, y, z, r] of bl) { const g = ic.clone(), p = g.attributes.position, c = new Float32Array(p.count * 3), u = R() * 9, tone = 0.86 + R() * 0.26;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 + 0.1 * Math.sin(X * 9 + u) * Math.sin(Y * 8 + u * 2) + 0.09 * Math.sin(Z * 11 + u) * Math.cos(X * 7); p.setXYZ(i, X * k, Y * k * 0.9, Z * k); const h = (y + Y * r - 1.4) / 2.2, l = tone * (0.42 + 0.75 * Math.max(0, Math.min(1, h))) * (0.8 + 1.9 * Math.max(-0.12, k - 1)); c[i * 3] = base[0] * l * 0.86; c[i * 3 + 1] = base[1] * l * 0.8; c[i * 3 + 2] = base[2] * l * 0.45; }
    g.computeVertexNormals(); g.setAttribute('color', new T.BufferAttribute(c, 3)); parts.push([g, mat(x, y, z, r)]); }
  return (TREES[v] = merge(parts));
}
let tn = 0;
export function treeMesh() { const m = new T.Mesh(treeGeo(tn++ % 3), VC); m.rotation.y = tn * 1.7; m.castShadow = m.receiveShadow = true; return m; }

// Bank: Latten auf Eisenfüßen; Lehne hinten (−z), gesessen wird mit Blick nach +z
let BENCH = null;
export function bench(par, x, z, ry = 0) {
  if (!BENCH) { const b = new T.BoxGeometry(1, 1, 1), p = []; for (let i = 0; i < 4; i++) p.push([b, mat(0, 0.45, -0.14 + i * 0.12, 1.7, 0.04, 0.1), i % 2 ? 0x9a6a3e : 0xa87546]); for (let i = 0; i < 3; i++) p.push([b, mat(0, 0.6 + i * 0.13, -0.25 - i * 0.035, 1.7, 0.1, 0.035, -0.22), i % 2 ? 0x9a6a3e : 0xa87546]);
    for (const s of [-0.68, 0.68]) p.push([b, mat(s, 0.22, 0.18, 0.05, 0.44, 0.06), 0x2b2f34], [b, mat(s, 0.22, -0.16, 0.05, 0.44, 0.06), 0x2b2f34], [b, mat(s, 0.7, -0.28, 0.05, 0.56, 0.05, -0.22), 0x2b2f34], [b, mat(s, 0.64, 0.02, 0.05, 0.035, 0.42), 0x2b2f34]); BENCH = merge(p); }
  const m = new T.Mesh(BENCH, VC); m.position.set(x, 0, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; par.add(m); return m;
}

// Blumentopf aus Ton: gedrehtes Profil mit Wulst, Untersetzer
let POT = null;
export function clayPot() {
  if (!POT) { const V = (a) => a.map(([x, y]) => new T.Vector2(x, y)); POT = merge([
    [new T.LatheGeometry(V([[0, 0.05], [0.3, 0.05], [0.33, 0.09], [0.4, 0.4], [0.41, 0.42], [0.46, 0.43], [0.475, 0.46], [0.475, 0.55], [0.46, 0.575], [0.42, 0.575], [0.405, 0.55], [0.4, 0.5]]), 28), mat(0, 0, 0), 0xb8613a],
    [new T.LatheGeometry(V([[0, 0.0], [0.4, 0.0], [0.5, 0.03], [0.51, 0.07], [0.48, 0.075], [0.38, 0.04]]), 28), mat(0, 0, 0), 0x9a4f2e]]); }
  const m = new T.Mesh(POT, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}

// Auto: Seitenriss mit Fase ausgezogen; Front nach +x. kind: 0 Limousine, 1 Taxi, 2 Lieferwagen
const ext = (pts, w, bev = 0.07, cv = 4) => { const s = new T.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) pts[i].length === 4 ? s.quadraticCurveTo(...pts[i]) : s.lineTo(...pts[i]); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: cv }); g.translate(0, 0, -(w - bev * 2) / 2); return g; };
const CAR = {};
export function carBody(col, kind) {
  const k = kind + '_' + col; if (CAR[k]) return CAR[k]; const van = kind === 2, l = van ? 2.0 : 1.75, w = van ? 1.6 : 1.5, b = new T.BoxGeometry(1, 1, 1), p = [], I = mat(0, 0, 0), dk = 0x1b1f24;
  if (van) { p.push([ext([[-l, 0.34], [-l, 1.95], [-l + 0.1, 2.05, -l + 0.2, 2.05], [0.95, 2.05], [1.25, 2.0, 1.35, 1.75], [1.62, 1.12], [1.98, 1.02, 2.0, 0.8], [2.0, 0.34]], w), I, col]);
    p.push([ext([[0.35, 1.2], [0.35, 1.78], [1.12, 1.78], [1.44, 1.2]], w + 0.03, 0.02), I, 0x22303c], [ext([[1.18, 1.86], [1.27, 1.88], [1.6, 1.16], [1.5, 1.14]], w - 0.2, 0.02), I, 0x22303c]);
  } else { p.push([ext([[-l, 0.36], [-l - 0.03, 0.75, -l + 0.1, 0.86], [-1.0, 0.9], [0.75, 0.88], [1.6, 0.76, 1.74, 0.6], [1.76, 0.36]], w), I, col]);
    p.push([ext([[-1.32, 0.86], [-0.98, 1.3, -0.8, 1.34], [0.1, 1.36], [0.34, 1.34, 0.42, 1.25], [0.86, 0.86]], w - 0.18, 0.1), I, 0x22303c]);
    p.push([ext([[-1.02, 1.28], [-0.88, 1.38, -0.75, 1.39], [0.1, 1.4], [0.3, 1.39, 0.4, 1.28]], w - 0.22, 0.07), I, col]);
    for (const z of [-1, 1]) for (const x of [-0.42, -1.12]) p.push([b, mat(x + 0.1, 1.1, z * (w / 2 - 0.13), 0.06, 0.42, 0.03, z * 0.16, 0, x < -1 ? -0.5 : 0), col]); }
  p.push([b, mat(0, 0.3, 0, l * 2 - 0.1, 0.16, w - 0.12), dk], [b, mat(l + 0.01, 0.42, 0, 0.08, 0.16, w - 0.2), dk], [b, mat(-l - 0.01, 0.42, 0, 0.08, 0.16, w - 0.2), dk], [b, mat(l + 0.055, 0.45, 0, 0.02, 0.09, 0.42), 0xeef2f4], [b, mat(-l - 0.055, 0.5, 0, 0.02, 0.09, 0.42), 0xeef2f4]);
  for (const z of [-1, 1]) p.push([b, mat(van ? 1.25 : 0.55, van ? 1.25 : 0.98, z * (w / 2 + 0.08), 0.1, 0.1, 0.14), col], [b, mat(-0.2, van ? 1.1 : 0.76, z * (w / 2 + 0.012), 0.16, 0.03, 0.02), 0xd9dee2]);
  if (kind === 1) p.push([b, mat(-0.35, 1.48, 0, 0.2, 0.13, 0.42), 0xffe27a]);
  const wh = new T.CylinderGeometry(0.31, 0.31, 0.2, 18), rim = new T.CylinderGeometry(0.19, 0.19, 0.21, 10); for (const x of [-l * 0.62, l * 0.62]) for (const z of [-1, 1]) p.push([wh, mat(x, 0.31, z * (w / 2 - 0.08), 1, 1, 1, Math.PI / 2), 0x17181b], [rim, mat(x, 0.31, z * (w / 2 - 0.07), 1, 1, 1, Math.PI / 2), 0xb9c0c6]);
  return (CAR[k] = merge(p));
}

// Kiezbahn: zwei Wagen, cremefarben mit rotem Band; fährt auf der x-Achse
export function tramMesh() {
  const g = new T.Group(), p = [], b = new T.BoxGeometry(1, 1, 1);
  for (const s of [-1, 1]) { const x0 = s * 3.25, sh = ext([[-3.0, 0.35], [-3.05, 2.3], [-2.95, 2.62, -2.6, 2.66], [2.6, 2.66], [2.95, 2.62, 3.05, 2.3], [3.0, 0.35]], 2.1, 0.12); p.push([sh, mat(x0, 0, 0), 0xf3ead2]);
    p.push([b, mat(x0, 0.82, 0, 6.04, 0.5, 2.13), 0xc8372d], [b, mat(x0, 1.14, 0, 6.05, 0.05, 2.14), 0xf2c14e], [b, mat(x0, 0.28, 0, 5.4, 0.3, 1.8), 0x23262b], [b, mat(x0, 2.76, 0, 3.4, 0.2, 1.1), 0xb9b2a0]);
    for (let i = 0; i < 5; i++) for (const z of [-1, 1]) p.push([b, mat(x0 - 2.2 + i * 1.1, 1.72, z * 1.045, i % 2 ? 0.86 : 0.8, i % 2 ? 0.8 : 1.9 - 0.0, 0.03).multiply(mat(0, i % 2 ? 0 : -0.2, 0)), i % 2 ? 0x2d3f4e : 0x37505f]);
    p.push([b, mat(x0 + s * 3.04, 1.75, 0, 0.06, 0.85, 1.7), 0x24323e]); }
  p.push([b, mat(0, 1.4, 0, 0.6, 2.0, 1.7), 0x3a3f45], [b, mat(3.0, 3.2, 0, 0.05, 0.9, 0.05, 0, 0, 0.5), 0x2b2f34], [b, mat(3.25, 3.6, 0, 0.06, 0.05, 1.4), 0x2b2f34]);
  const m = new T.Mesh(merge(p), VC); m.castShadow = true; g.add(m);
  g.win = new T.MeshLambertMaterial({ color: 0x4a6474, emissive: 0xffd890, emissiveIntensity: 0 }); const w = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (const z of [-1, 1]) w.push([b, mat(s * 3.25 - 2.2 + i * 1.1, 1.78, z * 1.06, 0.74, 0.7, 0.03)]); g.add(new T.Mesh(merge(w), g.win));
  const li = new T.MeshBasicMaterial({ color: 0xfff3c0 }), q = []; for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) q.push([b, mat(s * 6.32, 0.8, z, 0.05, 0.16, 0.24)]); g.add(new T.Mesh(merge(q), li)); return g;
}

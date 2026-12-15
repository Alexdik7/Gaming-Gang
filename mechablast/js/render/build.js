// Baukasten für modulare 3D-Modelle: Gelenk-Hierarchie (Rig) + Bauteile, die je Gelenk zu einem Netz verschmolzen werden.
// So bleibt jedes Gelenk einzeln animierbar, kostet aber nur ein bis zwei Zeichenaufrufe.
import * as THREE from 'three';

const grad = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 4, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;

export const MAT = {
  body: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  ghostOk: new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.55, depthWrite: false }),
  ghostBad: new THREE.MeshBasicMaterial({ color: 0xff4a4a, transparent: true, opacity: 0.55, depthWrite: false }),
};
export const toonGrad = grad;

const UNIT = {
  box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(),
  cyl8: new THREE.CylinderGeometry(1, 1, 1, 8).toNonIndexed(),
  cyl12: new THREE.CylinderGeometry(1, 1, 1, 14).toNonIndexed(),
  sph: new THREE.SphereGeometry(1, 14, 10).toNonIndexed(),
  cone: new THREE.ConeGeometry(1, 1, 10).toNonIndexed(),
  tor: new THREE.TorusGeometry(1, 0.12, 6, 20).toNonIndexed(),
  wedge: (() => { // Keil: Box, deren Oberkante nach vorn abfällt
    const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getZ(i) > 0) p.setY(i, -0.2);
    g.computeVertexNormals(); return g;
  })(),
};
const taper = new Map(); // Kegelstümpfe nach Verhältnis oben/unten
function cylGeo(ratio, seg) {
  const k = seg + ':' + ratio.toFixed(2);
  if (!taper.has(k)) taper.set(k, new THREE.CylinderGeometry(ratio, 1, 1, seg).toNonIndexed());
  return taper.get(k);
}
const torGeo = new Map();
function torusGeo(tube) { const k = tube.toFixed(3); if (!torGeo.has(k)) torGeo.set(k, new THREE.TorusGeometry(1, tube, 6, 22).toNonIndexed()); return torGeo.get(k); }

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), N = new THREE.Matrix3(), C = new THREE.Color(), V2 = new THREE.Vector3();

export class Rig {
  constructor() { this.root = new THREE.Group(); this.j = { root: this.root }; this.rest = {}; this.buf = {}; this.mods = {}; this.meshes = []; this.names = []; }
  // Gelenk anlegen (Ruhelage wird gemerkt)
  joint(name, parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); g.rotation.set(rx, ry, rz);
    this.j[parent].add(g); this.j[name] = g; this.rest[name] = [x, y, z, rx, ry, rz]; this.names.push(name);
    return name;
  }
  // Modul = Gelenk, das beim Kauf sichtbar ausfährt (axis = Richtung, aus der es kommt)
  mod(name, parent, x = 0, y = 0, z = 0, axis = [0, -0.5, 0], rx = 0, ry = 0, rz = 0) { this.joint(name, parent, x, y, z, rx, ry, rz); this.mods[name] = axis; return name; }
  reset() {
    for (let i = 0; i < this.names.length; i++) { const n = this.names[i], r = this.rest[n], g = this.j[n]; g.position.set(r[0], r[1], r[2]); g.rotation.set(r[3], r[4], r[5]); if (g.scale.x !== 1) g.scale.set(1, 1, 1); }
  }
  add(j, geo, sx, sy, sz, pos, col, o) {
    o = o || {};
    const key = j + (o.glow ? '|g' : '|b'), b = this.buf[key] || (this.buf[key] = { p: [], n: [], c: [] });
    E.set(o.r ? o.r[0] : 0, o.r ? o.r[1] : 0, o.r ? o.r[2] : 0); Q.setFromEuler(E);
    M.compose(V.set(pos[0], pos[1], pos[2]), Q, S.set(sx, sy, sz)); N.getNormalMatrix(M);
    C.set(col); if (o.glow) C.multiplyScalar(typeof o.glow === 'number' ? o.glow : 1.6);
    const P = geo.attributes.position, Nn = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      V2.fromBufferAttribute(P, i).applyMatrix4(M); b.p.push(V2.x, V2.y, V2.z);
      V2.fromBufferAttribute(Nn, i).applyMatrix3(N).normalize(); b.n.push(V2.x, V2.y, V2.z);
      b.c.push(C.r, C.g, C.b);
    }
    return this;
  }
  box(j, w, h, d, pos, col, o) { return this.add(j, UNIT.box, w, h, d, pos, col, o); }
  wedge(j, w, h, d, pos, col, o) { return this.add(j, UNIT.wedge, w, h, d, pos, col, o); }
  cyl(j, rTop, rBot, h, pos, col, o) { const seg = o && o.seg || 10; return this.add(j, rTop === rBot ? (seg > 9 ? UNIT.cyl12 : UNIT.cyl8) : cylGeo(rTop / rBot, seg > 9 ? 14 : 8), rBot, h, rBot, pos, col, o); }
  sph(j, r, pos, col, o) { const s = o && o.s || [1, 1, 1]; return this.add(j, UNIT.sph, r * s[0], r * s[1], r * s[2], pos, col, o); }
  cone(j, r, h, pos, col, o) { return this.add(j, UNIT.cone, r, h, r, pos, col, o); }
  tor(j, R, tube, pos, col, o) { return this.add(j, torusGeo(tube / R), R, R, R, pos, col, o); }
  bake() {
    for (const key in this.buf) {
      const [j, kind] = key.split('|'), b = this.buf[key], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      const m = new THREE.Mesh(g, kind === 'g' ? MAT.glow : MAT.body); m.userData.glow = kind === 'g';
      this.j[j].add(m); this.meshes.push(m);
    }
    this.buf = {};
    return this;
  }
  // Alles in ein einziges Netz (für Gegner-Instancing): Gelenke werden aufgelöst
  merged(glow) {
    const p = [], n = [], c = []; this.root.updateMatrixWorld(true);
    for (const m of this.meshes) {
      if (!!m.userData.glow !== !!glow) continue;
      const g = m.geometry, P = g.attributes.position, Nn = g.attributes.normal, Cc = g.attributes.color; N.getNormalMatrix(m.matrixWorld);
      for (let i = 0; i < P.count; i++) { V2.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); p.push(V2.x, V2.y, V2.z); V2.fromBufferAttribute(Nn, i).applyMatrix3(N).normalize(); n.push(V2.x, V2.y, V2.z); c.push(Cc.getX(i), Cc.getY(i), Cc.getZ(i)); }
    }
    if (!p.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    return g;
  }
  setMaterial(mat) { for (const m of this.meshes) m.material = mat || (m.userData.glow ? MAT.glow : MAT.body); }
  dispose() { for (const m of this.meshes) m.geometry.dispose(); this.meshes = []; if (this.root.parent) this.root.parent.remove(this.root); }
}

export const ease = {
  out: t => 1 - (1 - t) * (1 - t), inOut: t => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2,
  back: t => { const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  bump: t => Math.sin(Math.min(1, Math.max(0, t)) * Math.PI),
};
export const clamp01 = t => t < 0 ? 0 : t > 1 ? 1 : t;
export const lerp = (a, b, t) => a + (b - a) * t;
export function angLerp(a, b, t) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; }

// Baukasten für modulare 3D-Modelle: Gelenk-Hierarchie (Rig) + Bauteile, die je Gelenk zu einem Netz verschmolzen werden.
// So bleibt jedes Gelenk einzeln animierbar. Roboter werden als EIN Skin-Netz gezeichnet (zwei Zeichenaufrufe je Roboter, `skin`).
// Fertige Bauteile (Kopf, Rumpf, Arme …) kommen aus assets/parts.bin – freie CC0-Modelle, zerlegt von tools/parts.py.
import * as THREE from 'three';

const grad = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 4, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;

// Lackiertes Metall mit weicher Umgebungsspiegelung (scene.environment = useEnv(renderer)) – für Roboter, Gegner und Hangar
const paint = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.22, envMapIntensity: 0.9, ...o });
export const MAT = {
  body: paint(),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  ghostOk: new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.55, depthWrite: false }),
  ghostBad: new THREE.MeshBasicMaterial({ color: 0xff4a4a, transparent: true, opacity: 0.55, depthWrite: false }),
  cloak: paint({ transparent: true, opacity: 0.42, depthWrite: false }),
};
// Studio-Umgebung: heller Himmel, Lichtstreifen, dunkler Boden – einmal je Renderer als Spiegelbild berechnet
const envs = new WeakMap(); // je WebGL-Kontext eine eigene Textur (scene.environment)
export function useEnv(renderer) {
  if (envs.has(renderer)) return envs.get(renderer);
  const sc = new THREE.Scene(), add = (g, c, k, x, y, z) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
  add(new THREE.SphereGeometry(20, 16, 12), '#7f93c4', 0.55, 0, 0, 0); add(new THREE.PlaneGeometry(40, 40), '#2b3048', 0.6, 0, -8, 0);
  add(new THREE.PlaneGeometry(16, 10), '#ffffff', 3.2, 2, 12, 4); add(new THREE.PlaneGeometry(3, 14), '#bfe4ff', 3, -12, 4, 6); add(new THREE.PlaneGeometry(3, 14), '#ffd9b0', 2.4, 12, 4, 2);
  const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(sc, 0.03).texture; pm.dispose();
  sc.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  envs.set(renderer, tex); return tex;
}

// ── fertige Bauteile ──
const PARTS = {};
export async function loadParts(url) {
  let err; for (let n = 0; n < 3; n++) try { // drei Versuche, falls das Netz hakt
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
    const b = await r.arrayBuffer(), hl = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl)));
    for (const k in head) {
      const h = head[k], v = h.v; let o = 4 + hl + h.o; const P = new Int16Array(b, o, v * 3); o += v * 6; const I = new Uint16Array(b, o, h.i); o += h.i * 2; const N = new Int8Array(b, o, v * 3); o += v * 3;
      PARTS[k] = { v, k: h.s / 32767, P, I, N, role: new Uint8Array(b, o, v), lum: new Uint8Array(b, o + v, v), ao: new Uint8Array(b, o + v * 2, v), at: h.at };
    }
    return;
  } catch (e) { err = e; await new Promise(f => setTimeout(f, 400 * (n + 1))); }
  throw err;
}
export const partAt = (name, s = 1) => PARTS[name].at.map(v => v * s); // Lage des Drehpunkts im Ursprungsmodell (Boden = 0)
// Farbschema: je Farbrolle [dunkel, hell, Leuchtstärke (0 = lackiert), Aufhellung]
export function pal(o) { return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [new THREE.Color(v[0]), new THREE.Color(v[1]), v[2] || 0, v[3] || 1.12]])); }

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

// Kasten mit Fase: fängt an den Kanten Licht. Grundform je Seitenverhältnis, 44 Dreiecke.
const boxGeo = new Map();
function chamfer(w, h, d) {
  const mn = Math.min(w, h, d); if (mn < 0.045) return null;
  const k = [w, h, d].map(v => v.toFixed(2)).join(); if (boxGeo.has(k)) return boxGeo.get(k);
  const b = Math.min(0.05, mn * 0.2), H = [w / 2, h / 2, d / 2], p = [], v = (s, ax) => s.map((q, i) => q * (i === ax ? H[i] : H[i] - b));
  const quad = (a, B, c, e) => { const n = [0, 0, 0], u = [], w2 = []; for (let i = 0; i < 3; i++) { u.push(B[i] - a[i]); w2.push(c[i] - a[i]); } n[0] = u[1] * w2[2] - u[2] * w2[1]; n[1] = u[2] * w2[0] - u[0] * w2[2]; n[2] = u[0] * w2[1] - u[1] * w2[0]; const f = n[0] * (a[0] + c[0]) + n[1] * (a[1] + c[1]) + n[2] * (a[2] + c[2]) > 0; if (f) p.push(...a, ...B, ...c, ...(e ? [...a, ...c, ...e] : [])); else p.push(...a, ...c, ...B, ...(e ? [...a, ...e, ...c] : [])); };
  for (let ax = 0; ax < 3; ax++) { const i = (ax + 1) % 3, j = (ax + 2) % 3, S3 = (a, b2, c) => { const s = [0, 0, 0]; s[ax] = a; s[i] = b2; s[j] = c; return s; };
    for (const s of [-1, 1]) quad(v(S3(s, -1, -1), ax), v(S3(s, 1, -1), ax), v(S3(s, 1, 1), ax), v(S3(s, -1, 1), ax));
    for (const a of [-1, 1]) for (const c of [-1, 1]) quad(v(S3(-1, a, c), i), v(S3(1, a, c), i), v(S3(1, a, c), j), v(S3(-1, a, c), j)); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) quad(v([x, y, z], 0), v([x, y, z], 1), v([x, y, z], 2));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); boxGeo.set(k, g); return g;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), N = new THREE.Matrix3(), C = new THREE.Color(), V2 = new THREE.Vector3();

// Fertige Roboter-Netze je Bauplan + Ausbau (gleich ausgebaute Roboter teilen sich ein Netz)
const GEO = new Map();
const GEO_MAX = 40;
function geoFree(e) { e.n--; if (GEO.size > GEO_MAX) for (const [k, g] of GEO) if (g.n <= 0) { g.geo.dispose(); GEO.delete(k); if (GEO.size <= GEO_MAX) break; } }

export class Rig {
  constructor(key) { this.key = key; this.hit = key && GEO.get(key); this.root = new THREE.Group(); this.j = { root: this.root }; this.rest = {}; this.buf = {}; this.mods = {}; this.meshes = []; this.names = []; }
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
  slot(j, glow) { const key = j + (glow ? '|g' : '|b'); return this.buf[key] || (this.buf[key] = { p: [], n: [], c: [], i: [] }); }
  // fertiges Bauteil einsetzen. o: { s: Maßstab (Zahl oder [x,y,z], negativ = gespiegelt), r: Drehung }, pl = Farbschema aus pal()
  part(j, name, pos, pl, o) {
    if (this.hit) return this;
    const q = PARTS[name]; if (!q) throw new Error('Bauteil fehlt: ' + name);
    o = o || {}; const s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s, r = o.r || [0, 0, 0], flip = s[0] * s[1] * s[2] < 0;
    M.compose(V.set(pos[0], pos[1], pos[2]), Q.setFromEuler(E.set(r[0], r[1], r[2])), S.set(s[0], s[1], s[2])); N.getNormalMatrix(M);
    const body = this.slot(j, false), glow = this.slot(j, true), map = new Int32Array(q.v), isG = new Uint8Array(q.v);
    for (let i = 0; i < q.v; i++) {
      const rl = pl[q.role[i]] || pl[0], L = q.lum[i] / 255, g = isG[i] = rl[2] ? 1 : 0, b = g ? glow : body; map[i] = b.p.length / 3;
      V2.set(q.P[i * 3] * q.k, q.P[i * 3 + 1] * q.k, q.P[i * 3 + 2] * q.k).applyMatrix4(M); b.p.push(V2.x, V2.y, V2.z);
      V2.set(q.N[i * 3], q.N[i * 3 + 1], q.N[i * 3 + 2]).applyMatrix3(N).normalize(); b.n.push(V2.x, V2.y, V2.z);
      C.copy(rl[0]).lerp(rl[1], g ? 1 : Math.min(1, L * rl[3])).multiplyScalar(g ? rl[2] : 0.34 + 0.66 * q.ao[i] / 255); b.c.push(C.r, C.g, C.b);
    }
    for (let t = 0; t < q.I.length; t += 3) { const a = q.I[t], b2 = q.I[t + (flip ? 2 : 1)], c = q.I[t + (flip ? 1 : 2)], g = isG[a]; if (isG[b2] === g && isG[c] === g) (g ? glow : body).i.push(map[a], map[b2], map[c]); }
    return this;
  }
  add(j, geo, sx, sy, sz, pos, col, o) {
    if (this.hit) return this;
    o = o || {};
    const b = this.slot(j, o.glow), base = b.p.length / 3;
    E.set(o.r ? o.r[0] : 0, o.r ? o.r[1] : 0, o.r ? o.r[2] : 0); Q.setFromEuler(E);
    M.compose(V.set(pos[0], pos[1], pos[2]), Q, S.set(sx, sy, sz)); N.getNormalMatrix(M);
    C.set(col); if (o.glow) C.multiplyScalar(typeof o.glow === 'number' ? o.glow : 1.6);
    const P = geo.attributes.position, Nn = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      V2.fromBufferAttribute(P, i).applyMatrix4(M); b.p.push(V2.x, V2.y, V2.z);
      V2.fromBufferAttribute(Nn, i).applyMatrix3(N).normalize(); b.n.push(V2.x, V2.y, V2.z);
      b.c.push(C.r, C.g, C.b); b.i.push(base + i);
    }
    return this;
  }
  box(j, w, h, d, pos, col, o) { const g = this.hit || o && o.glow ? null : chamfer(w, h, d); return g ? this.add(j, g, 1, 1, 1, pos, col, o) : this.add(j, UNIT.box, w, h, d, pos, col, o); }
  wedge(j, w, h, d, pos, col, o) { return this.add(j, UNIT.wedge, w, h, d, pos, col, o); }
  cyl(j, rTop, rBot, h, pos, col, o) { const seg = o && o.seg || 10; return this.add(j, rTop === rBot ? (seg > 9 ? UNIT.cyl12 : UNIT.cyl8) : cylGeo(rTop / rBot, seg > 9 ? 14 : 8), rBot, h, rBot, pos, col, o); }
  sph(j, r, pos, col, o) { const s = o && o.s || [1, 1, 1]; return this.add(j, UNIT.sph, r * s[0], r * s[1], r * s[2], pos, col, o); }
  cone(j, r, h, pos, col, o) { return this.add(j, UNIT.cone, r, h, r, pos, col, o); }
  tor(j, R, tube, pos, col, o) { return this.add(j, torusGeo(tube / R), R, R, R, pos, col, o); }
  bake() {
    if (this.key) return this.skin();
    for (const key in this.buf) {
      if (!this.buf[key].p.length) continue;
      const [j, kind] = key.split('|'), b = this.buf[key], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i);
      const m = new THREE.Mesh(g, kind === 'g' ? MAT.glow : MAT.body); m.userData.glow = kind === 'g';
      this.j[j].add(m); this.meshes.push(m);
    }
    this.buf = {};
    return this;
  }
  // Alles in ein Skin-Netz: jeder Eckpunkt hängt starr an seinem Gelenk (Eckpunkte liegen in Gelenk-Koordinaten → Bindematrizen = Einheit)
  skin() {
    const bones = ['root', ...this.names];
    if (!this.hit) {
      const p = [], n = [], c = [], ix = [], jt = [], g = new THREE.BufferGeometry();
      for (const kind of ['b', 'g']) {
        const start = ix.length;
        bones.forEach((nm, bi) => { const b = this.buf[nm + '|' + kind]; if (!b) return; const o = p.length / 3; for (let i = 0; i < b.p.length; i++) { p.push(b.p[i]); n.push(b.n[i]); c.push(b.c[i]); } for (const i of b.i) ix.push(i + o); for (let i = 0; i < b.p.length / 3; i++) jt.push(bi, 0, 0, 0); });
        g.addGroup(start, ix.length - start, kind === 'b' ? 0 : 1);
      }
      const nv = p.length / 3, w = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) w[i * 4] = 255;
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(n.map(v => Math.round(v * 127))), 3, true)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(jt), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); g.setIndex(ix);
      GEO.set(this.key, this.hit = { geo: g, n: 0 });
    }
    this.hit.n++; this.buf = {};
    const m = new THREE.SkinnedMesh(this.hit.geo, [MAT.body, MAT.glow]); m.frustumCulled = false; m.raycast = () => {};
    this.skeleton = new THREE.Skeleton(bones.map(k => this.j[k]), bones.map(() => new THREE.Matrix4())); m.bind(this.skeleton, new THREE.Matrix4());
    this.root.add(m); this.meshes.push(m);
    return this;
  }
  // Alles in ein einziges Netz (für Gegner-Instancing): Gelenke werden aufgelöst
  merged(glow) {
    const p = [], n = [], c = [], ix = []; this.root.updateMatrixWorld(true);
    for (const m of this.meshes) {
      if (!!m.userData.glow !== !!glow) continue;
      const g = m.geometry, P = g.attributes.position, Nn = g.attributes.normal, Cc = g.attributes.color, o = p.length / 3; N.getNormalMatrix(m.matrixWorld);
      for (let i = 0; i < P.count; i++) { V2.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); p.push(V2.x, V2.y, V2.z); V2.fromBufferAttribute(Nn, i).applyMatrix3(N).normalize(); n.push(V2.x, V2.y, V2.z); c.push(Cc.getX(i), Cc.getY(i), Cc.getZ(i)); }
      for (let i = 0; i < g.index.count; i++) ix.push(g.index.getX(i) + o);
    }
    if (!p.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
    return g;
  }
  setMaterial(mat) { for (const m of this.meshes) m.material = this.skeleton ? (mat || [MAT.body, MAT.glow]) : mat || (m.userData.glow ? MAT.glow : MAT.body); }
  dispose() { if (this.skeleton) { this.skeleton.dispose(); if (this.meshes.length) geoFree(this.hit); } else for (const m of this.meshes) m.geometry.dispose(); this.meshes = []; if (this.root.parent) this.root.parent.remove(this.root); }
}

export const ease = {
  out: t => 1 - (1 - t) * (1 - t), inOut: t => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2,
  back: t => { const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  bump: t => Math.sin(Math.min(1, Math.max(0, t)) * Math.PI),
};
export const clamp01 = t => t < 0 ? 0 : t > 1 ? 1 : t;
export const lerp = (a, b, t) => a + (b - a) * t;
export function angLerp(a, b, t) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; }

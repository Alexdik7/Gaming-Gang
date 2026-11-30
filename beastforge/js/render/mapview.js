// 3D-Karte aus dem Raster (Daten in data/maps.js). Viele gleiche Teile → InstancedMesh.
import * as THREE from 'three';
import { toon, glow, flat, mk, geo, merge, gradTex, optimize, anim } from './toon.js';
import { raftPos } from '../data/maps.js';
import { addSway } from './ambient.js';

const PI = Math.PI;
export const HEIGHT = { '.': 0, 'T': 0, 'R': 0, '#': -0.05, '~': -0.32, '^': 0.34, 'S': 0, 'L': -0.3, 'B': -0.05, 'V': -3 };
export const RAFT_TOP = 0.02;
// Instanz-Matrix mitnehmen, sonst landen alle Kacheln an derselben Stelle
const VS = 'varying vec3 vW; void main(){ vec4 p = vec4(position,1.0);\n#ifdef USE_INSTANCING\np = instanceMatrix*p;\n#endif\nvec4 w = modelMatrix*p; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';

function tileGeo(top, side, h = 1) {
  const g = new THREE.BoxGeometry(1, h, 1).toNonIndexed();
  g.translate(0, -h / 2, 0);
  const col = [], c1 = new THREE.Color(top), c2 = new THREE.Color(side), n = g.attributes.normal.array, p = g.attributes.position.array;
  for (let i = 0; i < n.length; i += 3) { const c = n[i + 1] > 0.5 ? c1 : (p[i + 1] > -0.12 ? c1.clone().lerp(c2, 0.55) : c2); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

export class MapView {
  constructor(scene, map) {
    this.map = map; this.scene = scene; this.root = new THREE.Group(); scene.add(this.root);
    this.H = map.grid.length; this.W = map.grid[0].length; this.rocks = new Map(); this.t = 0; this.paths = map.paths || [map.path];
    const th = map.theme;
    const vmat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradTex });
    const cells = { grass: [], path: [], water: [], high: [], lava: [], bridge: [] };
    map.grid.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === 'V') return; if (ch === 'B') { cells.bridge.push([x, y]); return; }
      if (ch === '#') cells.path.push([x, y]); else if (ch === 'L') cells.lava.push([x, y]); else if (ch === '~') cells.water.push([x, y]); else if (ch === '^') cells.high.push([x, y]); else cells.grass.push([x, y, ch]);
    }));
    const inst = (g, list, yOf, colFn) => {
      const m = new THREE.InstancedMesh(g, vmat, list.length); const M = new THREE.Matrix4(), c = new THREE.Color();
      list.forEach((cell, i) => { const [x, y] = cell; M.makeTranslation(this.wx(x), yOf(cell), this.wz(y)); m.setMatrixAt(i, M); m.setColorAt(i, colFn(cell, c)); });
      m.receiveShadow = true; this.root.add(m); return m;
    };
    const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
    const deep = th.isles ? 1.6 : 0.6;   // Himmelsinseln: tiefe Inselklippen
    if (cells.bridge.length) inst(tileGeo(th.bridge || 0xb08850, 0x6a4a2a, 0.1), cells.bridge, () => HEIGHT['B'], ([x, y], c) => c.setHSL(0, 0, (x + y) % 2 ? 1 : 0.82));
    inst(tileGeo(th.grass, th.isles ? th.cliff : 0x7a5a3a, deep), cells.grass, ([x, y]) => (rnd(x, y) - 0.5) * 0.02, ([x, y], c) => c.setHSL(0, 0, 0.92 + rnd(x + 3, y) * 0.12).lerp(new THREE.Color(th.grass2), (x + y) % 2 ? 0.08 : 0));
    const onIce = (x, y) => (this.map.ice || []).some(([a, b, c2, d]) => x >= a && x <= c2 && y >= b && y <= d);
    inst(tileGeo(th.dirt, th.isles ? th.cliff : 0x8a6a48, deep), cells.path, () => HEIGHT['#'], ([x, y], c) => onIce(x, y) ? c.setRGB(0.95 + rnd(x, y) * 0.15, 1.55, 2.0) : c.setHSL(0, 0, 0.94 + rnd(x, y + 7) * 0.08));
    inst(tileGeo(0x2a7a9a, 0x5a4a3a, 0.6), cells.water, () => -0.42, (_, c) => c.setRGB(1, 1, 1));
    if (cells.lava.length) inst(tileGeo(0x3a1a12, th.cliff, 0.6), cells.lava, () => -0.42, (_, c) => c.setRGB(1, 1, 1));
    inst(tileGeo(th.high || 0x88c85a, th.cliff, th.isles ? 2.0 : 1.0), cells.high, () => HEIGHT['^'], ([x, y], c) => c.setHSL(0, 0, 0.95 + rnd(x, y) * 0.08));
    if (th.roof) { // Dachziegel-Reihen + First auf den Dächern
      const rows = []; for (const [x, y] of cells.high) for (let k = 0; k < 3; k++) rows.push([this.wx(x), HEIGHT['^'] + 0.02, this.wz(y) - 0.33 + k * 0.33]);
      const rm = new THREE.InstancedMesh(geo.box(), toon(0x5a3a32), rows.length), RM = new THREE.Matrix4();
      rows.forEach(([x, y, z], i) => { RM.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.04, 0.06)); rm.setMatrixAt(i, RM); });
      this.root.add(rm);
    }
    // Ränder der Anhöhe: Steinkante
    for (const [x, y] of cells.high) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (map.grid[y + dy]?.[x + dx] === '^') continue;
        const e = mk(geo.box(), toon(0x9a8a78), { p: [this.wx(x) + dx * 0.47, HEIGHT['^'] + 0.01, this.wz(y) + dy * 0.47], s: [dy ? 1 : 0.07, 0.06, dx ? 1 : 0.07], ol: 0.01 });
        e.receiveShadow = true; this.root.add(e);
      }
    }
    // Pfad: Trittsteine + Randsteinchen
    const pebbles = [];
    cells.path.forEach(([x, y]) => { for (let i = 0; i < 3; i++) pebbles.push([this.wx(x) + (rnd(x * 3 + i, y) - 0.5) * 0.8, this.wz(y) + (rnd(x, y * 5 + i) - 0.5) * 0.8, 0.04 + rnd(i, x + y) * 0.05]); });
    const peb = new THREE.InstancedMesh(geo.sphere(6), toon(0xb09878), pebbles.length), M = new THREE.Matrix4();
    pebbles.forEach(([x, z, s], i) => { M.compose(new THREE.Vector3(x, HEIGHT['#'], z), new THREE.Quaternion(), new THREE.Vector3(s * 1.4, s * 0.45, s)); peb.setMatrixAt(i, M); });
    this.root.add(peb);
    // Gras-Büschel
    const tufts = [];
    cells.grass.forEach(([x, y, ch]) => { if (ch !== '.') return; const n = 2 + Math.floor(rnd(x, y) * 3); for (let i = 0; i < n; i++) tufts.push([this.wx(x) + (rnd(x + i, y * 2) - 0.5) * 0.85, this.wz(y) + (rnd(x * 2, y + i) - 0.5) * 0.85, rnd(i, y) * PI]); });
    cells.high.forEach(([x, y]) => { for (let i = 0; i < 2; i++) tufts.push([this.wx(x) + (rnd(x + i, y) - 0.5) * 0.8, this.wz(y) + (rnd(x, y + i) - 0.5) * 0.8, 0, HEIGHT['^']]); });
    const tg = merge([[geo.cone(4), th.grass2, [0, 0.06, 0], [0, 0, 0.2], [0.03, 0.14, 0.03]], [geo.cone(4), th.grass, [0.04, 0.05, 0.01], [0, 0, -0.3], [0.025, 0.11, 0.025]], [geo.cone(4), th.grass3 || 0x9ad86a, [-0.03, 0.045, -0.02], [0.2, 0, 0.1], [0.025, 0.1, 0.025]]]);
    const tm = new THREE.InstancedMesh(tg, addSway(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradTex }), 2.2, 2.4), tufts.length);
    tufts.forEach(([x, z, r, h = 0], i) => { M.compose(new THREE.Vector3(x, h, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r, 0)), new THREE.Vector3(1, 1, 1)); tm.setMatrixAt(i, M); });
    this.root.add(tm);
    // Blumen
    const fl = []; cells.grass.forEach(([x, y, ch]) => { if (ch === '.' && !th.ash && !th.snow && rnd(x * 7, y) > 0.72) fl.push([this.wx(x) + (rnd(x, y * 3) - 0.5) * 0.7, this.wz(y) + (rnd(x * 3, y) - 0.5) * 0.7, rnd(x, y) > 0.5 ? 0xffe14d : 0xffffff]); });
    const fm = new THREE.InstancedMesh(geo.sphere(6), toon(0xffffff), fl.length);
    fl.forEach(([x, z, c], i) => { M.compose(new THREE.Vector3(x, 0.05, z), new THREE.Quaternion(), new THREE.Vector3(0.035, 0.02, 0.035)); fm.setMatrixAt(i, M); fm.setColorAt(i, new THREE.Color(c)); });
    this.root.add(fm);
    this.buildWater(cells.water); this.buildLava(cells.lava); this.buildRafts(); this.buildEdges(cells.path); this.buildCloudShade();
    this.buildTrees(cells, rnd, th);
    // Felsen (räumbar)
    map.grid.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== 'R') return;
      const g = new THREE.Group(); g.position.set(this.wx(x), 0, this.wz(y));
      g.add(mk(geo.dodec(), toon(th.rock || 0x8a8a90), { p: [0, 0.2, 0], r: [0.3, 0.5, 0.2], s: [0.36, 0.28, 0.32] }));
      g.add(mk(geo.dodec(), toon(0x9a9aa0), { p: [0.2, 0.12, 0.15], r: [0.1, 1, 0.4], s: [0.18, 0.14, 0.16] }));
      g.add(mk(geo.sphere(8), toon(0x5aa040), { p: [-0.05, 0.38, 0], s: [0.2, 0.06, 0.18], ol: false }));
      this.root.add(g); this.rocks.set(x + ',' + y, g);
    }));
    this.buildShrine(); this.buildTorii(); this.buildLanterns(rnd);
    // Umgebung
    // Umgebung: vier Flächen rund um die Karte (nicht darüber – sonst verdecken sie Pfad und Wasser)
    const gm = toon(th.ground || 0x5a9a40), W2 = this.W / 2, H2 = this.H / 2, F = 40;
    if (th.isles) this.buildClouds(rnd); else for (const [x, z, w, h] of [[-W2 - F / 2, 0, F, 2 * F], [W2 + F / 2, 0, F, 2 * F], [0, -H2 - F / 2, this.W, F], [0, H2 + F / 2, this.W, F]]) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), gm); g.rotation.x = -PI / 2; g.position.set(x, -0.012, z); g.receiveShadow = true; this.root.add(g);
    }
    anim(this.heart, ...this.rocks.values(), ...this.raftG.map(r => r[1]));
    optimize(this.root);
  }
  // Wolkenmeer unter den Himmelsinseln + Brückenpfosten mit Seilen
  buildClouds(rnd) {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), toon(0x6aa8dc)); sea.rotation.x = -PI / 2; sea.position.y = -3.6; this.root.add(sea);
    const puffs = merge([[geo.ico(1), 0xc8dcf0, [0, 0, 0], 0, [1, 0.45, 0.8]], [geo.ico(1), 0xb8d0ea, [0.8, 0.1, 0.2], 0, [0.7, 0.4, 0.6]], [geo.ico(1), 0xd4e4f4, [-0.7, 0.05, -0.1], 0, [0.6, 0.35, 0.55]]]);
    const n = 70, m = new THREE.InstancedMesh(puffs, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradTex }), n), M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const x = (rnd(i, 7) - 0.5) * 50, z = (rnd(i, 8) - 0.5) * 34, s = 0.8 + rnd(i, 9) * 1.6; M.compose(new THREE.Vector3(x, -2.8 - rnd(i, 3) * 0.6, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd(i, 4) * 6, 0)), new THREE.Vector3(s, s, s)); m.setMatrixAt(i, M); }
    this.root.add(m);
    const wood = toon(0x6a4a2a), rope = toon(0xd8c8a0);
    this.map.grid.forEach((r, y) => [...r].forEach((c, x) => {
      if (c !== 'B') return;
      const horiz = r[x - 1] === 'B' || r[x + 1] === 'B' || r[x - 1] === '#' || r[x + 1] === '#';
      for (const sd of [-1, 1]) { const px = this.wx(x) + (horiz ? 0 : sd * 0.48), pz = this.wz(y) + (horiz ? sd * 0.48 : 0); this.root.add(mk(geo.cyl(5), wood, { p: [px, 0.12, pz], s: [0.04, 0.34, 0.04] })); this.root.add(mk(geo.cyl(4), rope, { p: [px, 0.26, pz], r: horiz ? [0, 0, PI / 2] : [PI / 2, 0, 0], s: [0.015, 1, 0.015], ol: false })); }
    }));
  }
  wx(x) { return x + 0.5 - this.W / 2; }
  wz(y) { return y + 0.5 - this.H / 2; }
  heightAt(cx, cy) { return HEIGHT[this.map.grid[cy]?.[cx]] ?? 0; }

  buildWater(list) {
    if (!list.length) return;
    // Wasser v2 (v0.59): Tiefenverlauf zur Mitte, wandernde Lichtnetze, Glitzern und Schaum am Ufer (aEdge = welche Seite ans Land grenzt)
    const base = new THREE.Color(this.map.theme.water || 0x3fb4d8);
    this.waterMat = new THREE.ShaderMaterial({
      transparent: true, uniforms: { uT: { value: 0 }, uA: { value: base.clone().multiplyScalar(0.7) }, uB: { value: base.clone().lerp(new THREE.Color(0xdffcff), 0.18) }, uIce: { value: this.map.theme.snow ? 1 : 0 } },
      vertexShader: 'attribute vec4 aEdge; varying vec3 vW; varying vec2 vU; varying vec4 vE; void main(){ vU = uv; vE = aEdge; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uT; uniform vec3 uA; uniform vec3 uB; uniform float uIce; varying vec3 vW; varying vec2 vU; varying vec4 vE;
        float net(vec2 p, float t){ vec2 q = p; q.x += sin(p.y*1.7 + t*0.9)*0.35; q.y += cos(p.x*1.3 - t*0.7)*0.35; float a = abs(sin(q.x*3.1 + t*0.6)) * abs(sin(q.y*2.9 - t*0.5)); return smoothstep(0.86, 1.0, 1.0 - a); }
        void main(){
          float t = uT * (1.0 - uIce * 0.8);
          float w = sin(vW.x*2.1 + t*1.1) * sin(vW.z*1.9 - t*0.9) * 0.5 + 0.5;
          vec3 c = mix(uA, uB, 0.25 + w * 0.3);
          c += net(vW.xz * 1.6, t) * 0.16 + net(vW.xz * 2.7 + 3.0, -t * 1.3) * 0.08;                     // Lichtnetze
          float sp = smoothstep(0.985, 1.0, sin(vW.x*17.0 + t*2.3) * sin(vW.z*19.0 - t*1.7)); c += sp * 0.6;  // Glitzern
          // Uferschaum: Abstand zu jeder Landkante, mit wandernder Wellenlinie
          float wob = sin((vW.x + vW.z) * 6.0 + t * 2.0) * 0.035 + sin(vW.x * 11.0 - t * 1.4) * 0.02;
          float d = 9.0;
          if (vE.x > 0.5) d = min(d, vU.x); if (vE.y > 0.5) d = min(d, 1.0 - vU.x); if (vE.z > 0.5) d = min(d, 1.0 - vU.y); if (vE.w > 0.5) d = min(d, vU.y);   // uv.y = 1 liegt im Norden
          float foam = 1.0 - smoothstep(0.07 + wob, 0.16 + wob, d);
          float ring = (1.0 - smoothstep(0.0, 0.03, abs(d - 0.27 - wob * 2.0 - fract(t * 0.25) * 0.12))) * (1.0 - fract(t * 0.25)) * step(d, 1.0);
          c = mix(c, vec3(1.0), clamp(foam * 0.85 + ring * 0.35, 0.0, 1.0));
          c = mix(c, uA * 0.75, smoothstep(0.0, 0.5, min(d, 0.5)) * 0.18 * step(d, 8.0));                   // zur Mitte hin tiefer
          gl_FragColor = vec4(c, 0.95); }`,
    });
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-PI / 2);
    const m = new THREE.InstancedMesh(g, this.waterMat, list.length), M = new THREE.Matrix4(), ed = new Float32Array(list.length * 4);
    const land = (x, y) => { const ch = this.map.grid[y]?.[x]; return ch !== undefined && ch !== '~' ? 1 : 0; };
    list.forEach(([x, y], i) => { M.makeTranslation(this.wx(x), -0.12, this.wz(y)); m.setMatrixAt(i, M); ed.set([land(x - 1, y), land(x + 1, y), land(x, y - 1), land(x, y + 1)], i * 4); });
    g.setAttribute('aEdge', new THREE.InstancedBufferAttribute(ed, 4));
    this.root.add(m);
    // Seerosen
    const pads = this.map.theme.snow ? [] : list.filter(([x, y]) => (x * 7 + y * 3) % 4 === 0);
    for (const [x, y] of pads) {
      this.root.add(mk(geo.cyl(10), toon(0x4aa040), { p: [this.wx(x) + 0.2, -0.11, this.wz(y) - 0.15], s: [0.16, 0.01, 0.16], ol: 0.008 }));
      this.root.add(mk(geo.sphere(8), toon(0xffb0d0), { p: [this.wx(x) + 0.22, -0.08, this.wz(y) - 0.12], s: [0.05, 0.035, 0.05], ol: 0.008 }));
    }
  }

  // Weiche Kante am Weg (v0.59): schmaler dunkler Verlauf entlang jeder Grenze Weg ↔ Wiese – der Weg wirkt eingelassen
  buildEdges(paths) {
    const list = []; const grid = this.map.grid, isLand = ch => ch !== undefined && ch !== '#' && ch !== 'B' && ch !== '~' && ch !== 'L' && ch !== 'V';
    for (const [x, y] of paths) for (const [dx, dy, rot] of [[-1, 0, PI / 2], [1, 0, -PI / 2], [0, -1, 0], [0, 1, PI]]) if (isLand(grid[y + dy]?.[x + dx])) list.push([x, y, dx, dy, rot]);
    if (!list.length) return;
    const g = new THREE.PlaneGeometry(1, 0.36); g.rotateX(-PI / 2); g.translate(0, 0, -0.32);   // Streifen an der „oberen“ Kante der Kachel
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vU; void main(){ float a = smoothstep(0.0, 1.0, vU.y); gl_FragColor = vec4(0.16, 0.1, 0.05, a * a * 0.5); }' });
    const m = new THREE.InstancedMesh(g, mat, list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(1, 1, 1);
    list.forEach(([x, y, dx, dy, rot], i) => { Q.setFromAxisAngle(UP, rot); M.compose(P3.set(this.wx(x), HEIGHT['#'] + 0.008, this.wz(y)), Q, S3); m.setMatrixAt(i, M); });
    m.renderOrder = 1; this.root.add(m);
  }
  // Ziehende Wolkenschatten (v0.59): eine einzige Fläche knapp über dem Boden, rein im Shader
  buildCloudShade() {
    const th = this.map.theme; if (th.isles) return;   // über den Wolken gibt es keine
    this.cloudMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uK: { value: th.snow ? 0.1 : 0.16 } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float uT; uniform float uK; varying vec3 vW;
        float blob(vec2 p){ return sin(p.x) * sin(p.y) * 0.5 + 0.5; }
        void main(){ vec2 p = vW.xz * 0.22 + vec2(uT * 0.035, uT * 0.018);
          float n = blob(p * 1.0) * 0.55 + blob(p * 2.3 + 1.7) * 0.3 + blob(p * 4.1 - 2.2) * 0.15;
          gl_FragColor = vec4(0.05, 0.08, 0.16, smoothstep(0.5, 0.78, n) * uK); }` });
    const g = new THREE.PlaneGeometry(this.W + 8, this.H + 8); g.rotateX(-PI / 2);
    const m = new THREE.Mesh(g, this.cloudMat); m.position.y = 0.03; m.renderOrder = 2; this.root.add(m);
  }
  buildLava(list) {
    if (!list.length) return;
    this.lavaMat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 } },
      vertexShader: VS,
      fragmentShader: `uniform float uT; varying vec3 vW;
        void main(){ float a = sin(vW.x*2.3+uT*0.7)*sin(vW.z*1.9-uT*0.5); float b = sin((vW.x-vW.z)*4.1+uT*1.3)*0.5+sin(vW.x*7.0+vW.z*5.0-uT)*0.25;
          float w = a + b; vec3 c = mix(vec3(0.75,0.12,0.02), vec3(1.0,0.55,0.08), smoothstep(-0.6, 0.8, w));
          c = mix(c, vec3(1.0,0.92,0.45), smoothstep(0.85, 1.2, w)); c = mix(c, vec3(0.16,0.05,0.04), smoothstep(0.3, 0.9, -w) * 0.75);
          gl_FragColor = vec4(c * 0.9, 1.0); }`,
    });
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-PI / 2);
    const m = new THREE.InstancedMesh(g, this.lavaMat, list.length), M = new THREE.Matrix4();
    list.forEach(([x, y], i) => { M.makeTranslation(this.wx(x), -0.2, this.wz(y)); m.setMatrixAt(i, M); });
    this.root.add(m);
    // Glut-Licht über größeren Lavaflächen
    const L = new THREE.PointLight(0xff6a20, 1.6, 6); const c = list.reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]);
    L.position.set(this.wx(c[0] / list.length), 0.8, this.wz(c[1] / list.length)); this.root.add(L); this.lavaLight = L;
    // Spalten (Ausbruchstellen): Kraterring aus Basalt
    for (const [x, y] of this.map.vents || []) {
      for (let i = 0; i < 6; i++) { const a = i * PI / 3; this.root.add(mk(geo.dodec(), toon(0x2e2426), { p: [this.wx(x) + Math.cos(a) * 0.42, -0.05, this.wz(y) + Math.sin(a) * 0.42], r: [a, i, 0], s: [0.16, 0.12 + (i % 2) * 0.05, 0.14] })); }
    }
  }
  buildRafts() {
    this.raftG = [];
    for (const r of this.map.rafts || []) {
      const g = new THREE.Group(), basalt = toon(0x3a3034), top = toon(0x4e4246);
      g.add(mk(geo.box(), basalt, { p: [0, -0.12, 0], s: [r.w, 0.24, r.h] }));
      g.add(mk(geo.box(), top, { p: [0, -0.005, 0], s: [r.w - 0.12, 0.03, r.h - 0.12], ol: false }));
      for (let i = 0; i < 6; i++) { const sx = (i % 3 - 1) * r.w * 0.36, sz = (i < 3 ? -1 : 1) * r.h * 0.42; g.add(mk(geo.dodec(), basalt, { p: [sx, -0.06, sz], r: [i, i * 2, 0], s: [0.2, 0.12, 0.14] })); }
      g.add(mk(geo.box(), glow(0xff8a2a, 0.9), { p: [r.w * 0.2, 0.012, 0.1], r: [0, 0.6, 0], s: [0.5, 0.01, 0.025], ol: false }));
      g.add(mk(geo.box(), glow(0xff8a2a, 0.9), { p: [-r.w * 0.25, 0.012, -0.15], r: [0, -0.4, 0], s: [0.4, 0.01, 0.02], ol: false }));
      const p = raftPos(r, 0); g.position.set(p.x - this.W / 2, 0, p.y - this.H / 2); this.root.add(g); this.raftG.push([r, g]);
    }
  }

  buildTrees(cells, rnd, th) {
    const spots = [];
    cells.grass.forEach(([x, y, ch]) => { if (ch === 'T') spots.push([this.wx(x), this.wz(y), rnd(x, y)]); });
    // Waldrand: links, rechts, hinten (vorne bleibt frei, damit die Kamera nichts verdeckt)
    for (let i = 0; i < (th.isles ? 0 : 160); i++) {
      const side = i % 3, a = rnd(i, 1), b = rnd(i, 2);
      let x, z;
      if (side === 0) { x = -this.W / 2 - 0.6 - a * 7; z = -this.H / 2 - 3 + b * (this.H + 2); }
      else if (side === 1) { x = this.W / 2 + 0.6 + a * 7; z = -this.H / 2 - 3 + b * (this.H + 2); }
      else { x = -this.W / 2 - 6 + a * (this.W + 12); z = -this.H / 2 - 0.7 - b * 6; }
      if (this.paths.some(P => Math.abs(z - this.wz(P[0][1])) < 1.2) && x < -this.W / 2 + 0.5) continue; // Pfad-Eingänge frei
      spots.push([x, z, rnd(i, 3)]);
    }
    const kinds = {
      pine: merge([[geo.cyl(6), 0x6a4a32, [0, 0.25, 0], 0, [0.07, 0.5, 0.07]], [geo.cone(7), 0x2f7a46, [0, 0.62, 0], 0, [0.42, 0.6, 0.42]], [geo.cone(7), 0x3a8a50, [0, 0.95, 0], 0, [0.33, 0.5, 0.33]], [geo.cone(7), 0x4a9a5a, [0, 1.22, 0], 0, [0.22, 0.4, 0.22]]]),
      round: merge([[geo.cyl(6), 0x6a4a32, [0, 0.3, 0], 0, [0.08, 0.6, 0.08]], [geo.ico(1), 0x4f9a3e, [0, 0.85, 0], 0, 0.42], [geo.ico(1), 0x63b04a, [0.18, 1.05, 0.08], 0, 0.28], [geo.ico(1), 0x5aa844, [-0.2, 0.95, -0.05], 0, 0.3]]),
      blossom: merge([[geo.cyl(6), 0x5a3a2a, [0, 0.3, 0], [0, 0, 0.1], [0.07, 0.6, 0.07]], [geo.ico(1), th.blossom, [0, 0.85, 0], 0, 0.4], [geo.ico(1), 0xffc8dc, [0.2, 1.0, 0.1], 0, 0.27], [geo.ico(1), 0xff98bc, [-0.2, 0.92, -0.08], 0, 0.28]]),
    };
    const mats = addSway(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradTex }), th.dead ? 0.012 : 0.035, 1.3);
    const buckets = { pine: [], round: [], blossom: [] };
    for (const [x, z, r] of spots) buckets[r < 0.4 ? 'pine' : r < 0.75 ? 'round' : 'blossom'].push([x, z, r]);
    const M = new THREE.Matrix4();
    if (th.snow) { // verschneite Tannen, Eiskristalle statt Blütenbäumen
      kinds.pine = merge([[geo.cyl(6), 0x5a4a3a, [0, 0.25, 0], 0, [0.07, 0.5, 0.07]], [geo.cone(7), 0x2f6a5a, [0, 0.62, 0], 0, [0.42, 0.6, 0.42]], [geo.cone(7), 0xf4f8ff, [0, 0.78, 0], 0, [0.3, 0.28, 0.3]], [geo.cone(7), 0x3a7a66, [0, 0.95, 0], 0, [0.33, 0.5, 0.33]], [geo.cone(7), 0xffffff, [0, 1.12, 0], 0, [0.2, 0.25, 0.2]]]);
      kinds.round = merge([[geo.ico(1), 0xf4f8ff, [0, 0.18, 0], 0, [0.42, 0.26, 0.36]], [geo.ico(1), 0xe0ecf8, [0.24, 0.12, 0.1], 0, 0.2]]);
      kinds.blossom = merge([[geo.cone(5), 0xbfeaff, [0, 0.45, 0], 0, [0.14, 0.9, 0.14]], [geo.cone(5), 0x9fd8ff, [0.15, 0.3, 0.05], [0, 0, -0.5], [0.08, 0.5, 0.08]], [geo.cone(5), 0xdff6ff, [-0.13, 0.28, -0.04], [0, 0, 0.6], [0.07, 0.45, 0.07]]]);
    }
    if (th.dead) { // verkohlte Bäume mit Glutspitzen
      kinds.pine = merge([[geo.cyl(6), 0x2a2224, [0, 0.45, 0], 0, [0.07, 0.9, 0.07]], [geo.cyl(5), 0x2a2224, [0.12, 0.7, 0], [0, 0, -0.8], [0.035, 0.35, 0.035]], [geo.cyl(5), 0x2a2224, [-0.1, 0.55, 0], [0, 0, 0.9], [0.03, 0.3, 0.03]], [geo.sphere(6), 0xff7a2a, [0, 0.92, 0], 0, 0.04]]);
      kinds.round = merge([[geo.dodec(), 0x3a3034, [0, 0.25, 0], [0.3, 0.5, 0.2], [0.4, 0.3, 0.36]], [geo.dodec(), 0x4a3e42, [0.25, 0.15, 0.15], [0.1, 1, 0.4], [0.22, 0.18, 0.2]]]);
      kinds.blossom = merge([[geo.cone(6), 0x3a2c2c, [0, 0.5, 0], 0, [0.32, 1.0, 0.32]], [geo.cone(6), 0xff6a1a, [0, 1.02, 0], 0, [0.09, 0.1, 0.09]], [geo.dodec(), 0x2a2224, [0.25, 0.1, 0.1], 0, 0.16]]);
    }
    for (const k in buckets) {
      const L = buckets[k]; if (!L.length) continue;
      const m = new THREE.InstancedMesh(kinds[k], mats, L.length);
      L.forEach(([x, z, r], i) => { const s = 0.8 + r * 0.6; M.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r * 6, 0)), new THREE.Vector3(s, s, s)); m.setMatrixAt(i, M); });
      m.castShadow = true; m.receiveShadow = true; this.root.add(m);
    }
  }

  buildShrine() {
    const S = []; this.map.grid.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'S') S.push([x, y]); }));
    const last = this.map.path[this.map.path.length - 1];
    const rev = this.map.reversed, cx = rev ? last[0] : S.reduce((a, s) => a + s[0], 0) / S.length + 0.5, cy = last[1];
    const g = new THREE.Group(); g.position.set(cx - this.W / 2 + (rev ? -0.25 : 0.25), 0, cy - this.H / 2); g.rotation.y = rev ? Math.PI / 2 : -Math.PI / 2; g.scale.setScalar(0.9); this.root.add(g);
    const stone = toon(0xd8d2c4), wood = toon(0xd8342c), roof = toon(0x3f9a86), gold = toon(0xffc94a, { emissive: 0x7a5a10, emissiveIntensity: 0.4 });
    g.add(mk(geo.box(), stone, { p: [0, 0.08, 0], s: [2.6, 0.16, 0.95] }));
    g.add(mk(geo.box(), stone, { p: [0, 0.2, -0.05], s: [2.2, 0.1, 0.8] }));
    for (const x of [-0.95, 0.95]) for (const z of [-0.3, 0.25]) g.add(mk(geo.cyl(8), wood, { p: [x, 0.65, z], s: [0.07, 0.9, 0.07] }));
    g.add(mk(geo.box(), wood, { p: [0, 1.1, -0.02], s: [2.3, 0.08, 0.75] }));
    g.add(mk(geo.box(), roof, { p: [0, 1.22, -0.02], s: [2.7, 0.08, 1.05] }));
    g.add(mk(geo.cone(4), roof, { p: [0, 1.38, -0.02], r: [0, PI / 4, 0], s: [1.75, 0.28, 0.8] }));
    for (const x of [-1.32, 1.32]) g.add(mk(geo.cone(6), roof, { p: [x, 1.32, -0.02], r: [0, 0, x > 0 ? -1.2 : 1.2], s: [0.07, 0.25, 0.07] }));
    g.add(mk(geo.sphere(8), gold, { p: [0, 1.72, -0.02], s: 0.08 }));
    // Herzkristall
    this.heart = new THREE.Group(); this.heart.position.set(0, 0.7, 0); g.add(this.heart);
    this.heartCore = mk(geo.oct(), toon(0x8ff6ff, { emissive: 0x3ad0ff, emissiveIntensity: 1.2 }), { s: [0.17, 0.3, 0.17], ol: 0.012 });
    this.heart.add(this.heartCore);
    this.heartGlow = mk(geo.sphere(12), glow(0x6ff6ff, 0.3).clone(), { s: 0.38, ol: false }); this.heart.add(this.heartGlow);
    this.heartLight = new THREE.PointLight(0x6ff6ff, 1.5, 3.5); this.heartLight.position.set(0, 0.7, 0.3); g.add(this.heartLight);
    for (const x of [-1.15, 1.15]) { g.add(mk(geo.box(), stone, { p: [x, 0.35, 0.4], s: [0.16, 0.5, 0.16] })); g.add(mk(geo.cone(4), roof, { p: [x, 0.68, 0.4], r: [0, PI / 4, 0], s: [0.2, 0.16, 0.2] })); g.add(mk(geo.sphere(6), glow(0xffd27a, 0.9), { p: [x, 0.5, 0.4], s: 0.05, ol: false })); }
  }
  buildTorii() { for (const P of this.paths) this.torii(P); }
  torii(P) {
    const [px, py] = P[0], [qx, qy] = P[1], a = Math.atan2(qy - py, qx - px);
    const g = new THREE.Group(); g.position.set(Math.min(this.W - 0.35, Math.max(0.35, px)) - this.W / 2, 0, Math.min(this.H - 0.35, Math.max(0.35, py)) - this.H / 2); g.rotation.y = Math.PI / 2 - a; this.root.add(g);
    const red = toon(0xd8342c), blk = toon(0x2a2a36);
    for (const x of [-0.48, 0.48]) { g.add(mk(geo.cyl(10), red, { p: [x, 0.65, 0], s: [0.06, 1.3, 0.06] })); g.add(mk(geo.cyl(10), blk, { p: [x, 0.06, 0], s: [0.08, 0.12, 0.08] })); }
    g.add(mk(geo.box(), red, { p: [0, 1.06, 0], s: [1.15, 0.07, 0.08] }));
    g.add(mk(geo.box(), blk, { p: [0, 1.32, 0], s: [1.45, 0.08, 0.13] }));
    g.add(mk(geo.box(), red, { p: [0, 1.25, 0], s: [1.3, 0.07, 0.1] }));
    g.add(mk(geo.box(), blk, { p: [0, 1.17, 0.05], s: [0.16, 0.14, 0.02] }));
  }
  buildLanterns(rnd) {
    // Laternen: in regelmäßigen Abständen neben dem Pfad, wo Gras ist
    const spots = [];
    for (const P of this.paths) for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L; for (let d = 2.5; d < L - 1; d += 5) { const side = (spots.length % 2) ? 1 : -1; spots.push([ax + (bx - ax) * d / L + nx * 0.7 * side, ay + (by - ay) * d / L + ny * 0.7 * side]); } }
    this.lanternLights = []; this.lanterns = [];
    for (const [x, y] of spots) {
      if (this.map.grid[Math.floor(y)]?.[Math.floor(x)] !== '.') continue;
      this.lanterns.push([x, y]);
      const g = new THREE.Group(); g.position.set(x - this.W / 2, 0, y - this.H / 2); g.scale.setScalar(0.75); this.root.add(g);
      const st = toon(0xa8a49a);
      g.add(mk(geo.cyl(6), st, { p: [0, 0.08, 0], s: [0.12, 0.08, 0.12] }));
      g.add(mk(geo.cyl(6), st, { p: [0, 0.28, 0], s: [0.05, 0.32, 0.05] }));
      g.add(mk(geo.box(), st, { p: [0, 0.48, 0], s: [0.18, 0.14, 0.18] }));
      g.add(mk(geo.cone(4), toon(0x7a766e), { p: [0, 0.63, 0], r: [0, PI / 4, 0], s: [0.2, 0.14, 0.2] }));
      const l = mk(geo.box(), glow(0xffc870, 0.95), { p: [0, 0.48, 0], s: [0.12, 0.09, 0.19], ol: false }); g.add(l); this.lanternLights.push(l);
    }
  }
  removeRock(cx, cy) { const g = this.rocks.get(cx + ',' + cy); if (g) { this.root.remove(g); this.rocks.delete(cx + ',' + cy); } }
  update(dt, livesFrac = 1) {
    this.t += dt;
    if (this.waterMat) this.waterMat.uniforms.uT.value = this.t;
    if (this.cloudMat) this.cloudMat.uniforms.uT.value = this.t;
    if (this.lavaMat) { this.lavaMat.uniforms.uT.value = this.t; this.lavaLight.intensity = 1.4 + Math.sin(this.t * 2.3) * 0.3; }
    if (this.raftG) for (const [r, g] of this.raftG) { const p = raftPos(r, this.wt ?? this.t); g.position.set(p.x - this.W / 2, Math.sin(this.t * 1.7 + r.period) * 0.012, p.y - this.H / 2); g.rotation.z = Math.sin(this.t * 1.1 + r.period) * 0.012; }
    if (this.heart) {
      this.heart.rotation.y = this.t * 0.8; this.heart.position.y = 0.72 + Math.sin(this.t * 2) * 0.05;
      const f = Math.max(0.15, livesFrac);
      this.heartCore.material.emissiveIntensity = 0.3 + f * 1.1;
      this.heartGlow.material.opacity = 0.12 + f * 0.25 + Math.sin(this.t * 3) * 0.04;
      this.heartLight.intensity = 0.5 + f * 1.2;
    }
  }
}

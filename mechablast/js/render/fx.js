// Effekte mit festen Pools (kein Speicher-Auf-und-Ab): Partikel, Trümmer, Ringe, Strahlen, Lichtblitze.
import * as THREE from 'three';

const VS = `attribute float size; attribute vec4 pcol; varying vec4 vc; uniform float uScale;
void main(){ vc = pcol; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`;
const FS = `varying vec4 vc; uniform float uSoft;
void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard; float a = mix(1.0 - r, smoothstep(1.0, 0.55, r), uSoft); gl_FragColor = vec4(vc.rgb, vc.a * a); }`;

class Particles {
  constructor(cap, additive) {
    this.cap = cap; this.n = 0;
    this.pos = new Float32Array(cap * 3); this.col = new Float32Array(cap * 4); this.size = new Float32Array(cap);
    this.vel = new Float32Array(cap * 3); this.life = new Float32Array(cap); this.max = new Float32Array(cap); this.sz0 = new Float32Array(cap); this.grow = new Float32Array(cap); this.grav = new Float32Array(cap); this.drag = new Float32Array(cap); this.a0 = new Float32Array(cap);
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('pcol', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uScale: { value: 500 }, uSoft: { value: additive ? 0 : 1 } }, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.mesh = new THREE.Points(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = additive ? 6 : 5;
  }
  spawn(x, y, z, vx, vy, vz, life, size, r, g, b, a = 1, grav = 0, drag = 0, grow = 0) {
    if (this.n >= this.cap) return;
    const i = this.n++; this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = this.max[i] = life; this.sz0[i] = size; this.grow[i] = grow; this.grav[i] = grav; this.drag[i] = drag; this.a0[i] = a;
    this.col[i * 4] = r; this.col[i * 4 + 1] = g; this.col[i * 4 + 2] = b; this.col[i * 4 + 3] = a; this.size[i] = size;
  }
  update(dt) {
    const { pos, vel, life, max, col, size } = this;
    for (let i = 0; i < this.n; i++) {
      life[i] -= dt;
      if (life[i] <= 0) { // letzten Eintrag hierher kopieren
        const l = --this.n;
        if (i !== l) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = pos[l * 3 + k]; vel[i * 3 + k] = vel[l * 3 + k]; } for (let k = 0; k < 4; k++) col[i * 4 + k] = col[l * 4 + k]; life[i] = life[l]; max[i] = max[l]; this.sz0[i] = this.sz0[l]; this.grow[i] = this.grow[l]; this.grav[i] = this.grav[l]; this.drag[i] = this.drag[l]; this.a0[i] = this.a0[l]; size[i] = size[l]; }
        i--; continue;
      }
      const d = Math.max(0, 1 - this.drag[i] * dt); vel[i * 3] *= d; vel[i * 3 + 1] = vel[i * 3 + 1] * d - this.grav[i] * dt; vel[i * 3 + 2] *= d;
      pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      if (pos[i * 3 + 1] < 0.03 && this.grav[i] > 0) { pos[i * 3 + 1] = 0.03; vel[i * 3 + 1] *= -0.35; vel[i * 3] *= 0.6; vel[i * 3 + 2] *= 0.6; }
      const k = life[i] / max[i]; col[i * 4 + 3] = this.a0[i] * Math.min(1, k * 2.2); size[i] = this.sz0[i] * (1 + this.grow[i] * (1 - k));
    }
    const g = this.geo; g.setDrawRange(0, this.n); g.attributes.position.needsUpdate = true; g.attributes.pcol.needsUpdate = true; g.attributes.size.needsUpdate = true;
  }
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), A = new THREE.Vector3(), B = new THREE.Vector3();
const rnd = (a = 1) => (Math.random() - 0.5) * 2 * a;
const hex = (h) => { C.set(h); return [C.r, C.g, C.b]; };

export class Fx {
  constructor(scene, level = 1) {
    this.scene = scene; this.level = level; // level: Partikel-Dichte 0.4 … 1
    this.add = new Particles(2600, true); this.sm = new Particles(900, false); scene.add(this.add.mesh, this.sm.mesh);
    // Trümmer
    const dg = new THREE.BoxGeometry(1, 1, 1); this.dCap = 260; this.dN = 0;
    this.deb = new THREE.InstancedMesh(dg, new THREE.MeshToonMaterial({ color: 0xffffff }), this.dCap); this.deb.frustumCulled = false; this.deb.instanceMatrix.setUsage(THREE.DynamicDrawUsage); M.makeScale(0, 0, 0); for (let i = 0; i < this.dCap; i++) { this.deb.setMatrixAt(i, M); this.deb.setColorAt(i, C.set('#fff')); } scene.add(this.deb);
    this.d = []; for (let i = 0; i < this.dCap; i++) this.d.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, wx: 0, wy: 0, s: 0, sx: 1, sz: 1, life: 0 });
    // Ringe (Schockwellen, Kaufringe) und Scheiben (Warnflächen, Brand)
    const rg = new THREE.RingGeometry(0.86, 1, 56); rg.rotateX(-Math.PI / 2); const cg = new THREE.CircleGeometry(1, 48); cg.rotateX(-Math.PI / 2);
    this.rings = []; for (let i = 0; i < 28; i++) { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.visible = false; m.renderOrder = 4; scene.add(m); this.rings.push({ m, t: 0, dur: 0 }); }
    this.discs = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 3; scene.add(m); this.discs.push({ m, t: 0, dur: 0, kind: '' }); }
    // Strahlen
    const bg = new THREE.BoxGeometry(1, 1, 1); this.beams = [];
    for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.visible = false; m.renderOrder = 7; scene.add(m); this.beams.push({ m, t: 0, dur: 0, w: 0 }); }
    // Lichtblitze
    this.lights = []; for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffffff, 0, 14, 1.6); scene.add(l); this.lights.push({ l, t: 0, dur: 1, i: 0 }); }
  }
  setScale(v) { this.add.mat.uniforms.uScale.value = v; this.sm.mat.uniforms.uScale.value = v; }
  n(k) { return Math.max(1, Math.round(k * this.level)); }

  // ── Bausteine ──
  sparks(x, y, z, n, col = '#ffd27a', sp = 5, up = 3) { const [r, g, b] = hex(col); for (let i = this.n(n); i--;) this.add.spawn(x, y, z, rnd(sp), Math.random() * up + 1, rnd(sp), 0.25 + Math.random() * 0.35, 0.1 + Math.random() * 0.08, r, g, b, 1, 14, 1.5); }
  smoke(x, y, z, n, size = 0.7, dark = 0.25, rise = 1.2) { for (let i = this.n(n); i--;) { const c = dark + Math.random() * 0.12; this.sm.spawn(x + rnd(0.3), y + rnd(0.2), z + rnd(0.3), rnd(0.8), rise * (0.5 + Math.random()), rnd(0.8), 0.7 + Math.random() * 0.8, size * (0.6 + Math.random() * 0.6), c, c, c * 1.1, 0.55, -0.3, 1.2, 1.4); } }
  oil(x, y, z, n) { for (let i = this.n(n); i--;) this.sm.spawn(x, y, z, rnd(2.5), 1 + Math.random() * 3, rnd(2.5), 0.6 + Math.random() * 0.4, 0.16 + Math.random() * 0.12, 0.05, 0.04, 0.07, 0.95, 12, 0.5); }
  flash(x, y, z, size, col = '#fff2c0', life = 0.12) { const [r, g, b] = hex(col); this.add.spawn(x, y, z, 0, 0, 0, life, size, r, g, b, 1, 0, 0, 0.6); }
  fire(x, y, z, n, size = 0.5, col = '#ff8a2a', sp = 1.5) { const [r, g, b] = hex(col); for (let i = this.n(n); i--;) this.add.spawn(x + rnd(0.2), y, z + rnd(0.2), rnd(sp), Math.random() * sp + 0.5, rnd(sp), 0.25 + Math.random() * 0.3, size * (0.6 + Math.random() * 0.7), r, g * (0.7 + Math.random() * 0.5), b, 0.9, -2, 2, -0.6); }
  debris(x, y, z, n, col = '#8a8fa8', sp = 5, size = 0.14) {
    for (let i = this.n(n); i--;) {
      const d = this.d[this.dN++ % this.dCap]; d.x = x; d.y = y; d.z = z; d.vx = rnd(sp); d.vy = 2 + Math.random() * sp; d.vz = rnd(sp); d.rx = rnd(3); d.ry = rnd(3); d.wx = rnd(12); d.wy = rnd(12);
      d.s = size * (0.6 + Math.random() * 0.9); d.sx = 0.5 + Math.random() * 1.6; d.sz = 0.4 + Math.random(); d.life = 1.1 + Math.random() * 0.8;
      C.set(col).offsetHSL(0, 0, rnd(0.08)); this.deb.setColorAt((this.dN - 1) % this.dCap, C);
    }
    this.deb.instanceColor.needsUpdate = true;
  }
  ring(x, z, r0, r1, dur, col = '#ffffff', y = 0.08, op = 0.9) { const o = this.rings.find(k => k.t <= 0) || this.rings[0]; o.t = o.dur = dur; o.r0 = r0; o.r1 = r1; o.op = op; o.m.material.color.set(col); o.m.position.set(x, y, z); o.m.visible = true; return o; }
  disc(x, z, r, dur, col, kind = 'warn', op = 0.35) { const o = this.discs.find(k => k.t <= 0) || this.discs[0]; o.t = o.dur = dur; o.r = r; o.kind = kind; o.op = op; o.m.material.color.set(col); o.m.material.blending = kind === 'fire' ? THREE.AdditiveBlending : THREE.NormalBlending; o.m.position.set(x, 0.05 + Math.random() * 0.01, z); o.m.scale.setScalar(r); o.m.visible = true; return o; }
  beam(a, b, w, dur, col = '#ffffff') {
    const o = this.beams.find(k => k.t <= 0) || this.beams[0]; o.t = o.dur = dur; o.w = w; o.m.material.color.set(col);
    A.copy(a); B.copy(b); o.m.position.copy(A).add(B).multiplyScalar(0.5); o.m.lookAt(B); o.len = A.distanceTo(B); o.m.scale.set(w, w, o.len); o.m.visible = true;
  }
  bolt(a, b, col = '#9fe8ff', w = 0.09, dur = 0.16, jag = 0.35) { // gezackter Lichtbogen aus Teilstücken
    const n = Math.max(2, Math.min(6, Math.round(a.distanceTo(b) / 1.2))); let px = a.x, py = a.y, pz = a.z;
    for (let i = 1; i <= n; i++) { const k = i / n, j = i === n ? 0 : jag; const x = a.x + (b.x - a.x) * k + rnd(j), y = a.y + (b.y - a.y) * k + rnd(j), z = a.z + (b.z - a.z) * k + rnd(j); this.beam(P.set(px, py, pz), S.set(x, y, z), w, dur, col); px = x; py = y; pz = z; }
  }
  light(x, y, z, col, intensity, dur = 0.25) { const o = this.lights.reduce((a, b) => a.t < b.t ? a : b); o.t = o.dur = dur; o.i = intensity; o.l.color.set(col); o.l.position.set(x, y, z); }

  // ── Zusammengesetzte Effekte ──
  explode(x, y, z, size = 1, col = '#ff9a3d') {
    this.flash(x, y + 0.2, z, 3.2 * size, '#fff4d0'); this.fire(x, y + 0.2, z, 12 * size, 0.9 * size, col, 3.2 * size); this.smoke(x, y + 0.4, z, 5 * size, 0.9 * size);
    this.sparks(x, y + 0.2, z, 8 * size, '#ffe08a', 6 * size, 5); this.ring(x, z, 0.2, 1.6 * size, 0.32, col); this.light(x, 1.5, z, col, 14 * size);
  }
  scrap(x, y, z, r = 0.4, col = '#8a8fa8', big = false) { // Gegner zerfällt: Trümmer, Öl, Funken, Rauch
    this.debris(x, y, z, big ? 26 : 4 + r * 8, col, big ? 8 : 4, big ? 0.3 : 0.1 + r * 0.12); this.oil(x, y, z, big ? 14 : 3); this.sparks(x, y, z, big ? 30 : 6, '#ffd27a'); this.smoke(x, y, z, big ? 10 : 2, big ? 1.6 : 0.6);
    this.flash(x, y, z, big ? 6 : 1.2 + r * 2, '#ffe6b0');
  }
  muzzle(p, dir, col, size = 1) { this.flash(p.x, p.y, p.z, 1.1 * size, col, 0.07); const [r, g, b] = hex(col); for (let i = this.n(3); i--;) this.add.spawn(p.x, p.y, p.z, dir.x * 6 + rnd(1.5), dir.y * 6 + rnd(1.5), dir.z * 6 + rnd(1.5), 0.12, 0.2 * size, r, g, b, 1, 0, 3); }

  update(dt) {
    this.add.update(dt); this.sm.update(dt);
    for (let i = 0; i < this.dCap; i++) {
      const d = this.d[i];
      if (d.life <= 0) { if (d.s) { d.s = 0; M.makeScale(0, 0, 0); this.deb.setMatrixAt(i, M); } continue; }
      d.life -= dt; d.vy -= 16 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.rx += d.wx * dt; d.ry += d.wy * dt;
      if (d.y < d.s * 0.5) { d.y = d.s * 0.5; d.vy *= -0.4; d.vx *= 0.6; d.vz *= 0.6; d.wx *= 0.5; d.wy *= 0.5; }
      const k = Math.min(1, d.life * 3) * d.s; E.set(d.rx, d.ry, 0); Q.setFromEuler(E); M.compose(P.set(d.x, d.y, d.z), Q, S.set(k * d.sx, k * 0.5, k * d.sz)); this.deb.setMatrixAt(i, M);
    }
    this.deb.instanceMatrix.needsUpdate = true;
    for (const o of this.rings) { if (o.t <= 0) continue; o.t -= dt; const k = 1 - Math.max(0, o.t) / o.dur; o.m.scale.setScalar(o.r0 + (o.r1 - o.r0) * (1 - (1 - k) * (1 - k))); o.m.material.opacity = o.op * (1 - k); if (o.t <= 0) o.m.visible = false; }
    for (const o of this.discs) {
      if (o.t <= 0) continue; o.t -= dt; const k = 1 - Math.max(0, o.t) / o.dur;
      if (o.kind === 'warn') o.m.material.opacity = o.op * (0.45 + 0.55 * Math.abs(Math.sin(k * 16))) + k * 0.25;
      else if (o.kind === 'fire') { o.m.material.opacity = o.op * Math.min(1, o.t * 2) * (0.75 + Math.random() * 0.25); if (Math.random() < 0.5 * this.level) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * o.r; this.fire(o.m.position.x + Math.cos(a) * r, 0.1, o.m.position.z + Math.sin(a) * r, 1, 0.55, Math.random() < 0.3 ? '#ffd23f' : '#ff6a1e', 0.6); } }
      else o.m.material.opacity = o.op * (1 - k);
      if (o.t <= 0) o.m.visible = false;
    }
    for (const o of this.beams) { if (o.t <= 0) continue; o.t -= dt; const k = Math.max(0, o.t) / o.dur; o.m.scale.set(o.w * k, o.w * k, o.len); o.m.material.opacity = k; if (o.t <= 0) o.m.visible = false; }
    for (const o of this.lights) { if (o.t > 0) { o.t -= dt; o.l.intensity = o.i * Math.max(0, o.t / o.dur); } else o.l.intensity = 0; }
  }
  clear() { this.add.n = 0; this.sm.n = 0; for (const d of this.d) d.life = 0; for (const o of [...this.rings, ...this.discs, ...this.beams]) { o.t = 0; o.m.visible = false; } }
}

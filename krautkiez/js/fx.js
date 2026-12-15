// Krautkiez – Effekte: Partikel (ein InstancedMesh) und Leben in der Umgebung.
import * as T from 'three';
import { PARK, POND, HARBOR } from './data.js';

// weiches Leuchten: ein runder Verlauf, additiv über den Boden gelegt (Laternen, Fenster, Schilder, Scheinwerfer)
let GLOW = null;
export function glowTex() {
  if (!GLOW) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, 1], [0.16, 0.6], [0.42, 0.22], [0.72, 0.06], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    GLOW = new T.CanvasTexture(c); GLOW.colorSpace = T.SRGBColorSpace; }
  return GLOW;
}
export class Fx {
  constructor(sc, n = 120) {
    const m = this.m = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshBasicMaterial(), n);
    m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.p = Array.from({ length: n }, () => ({ life: 0, on: false }));
    this.o = new T.Object3D(); this.c = new T.Color(); this.i = 0;
    this.o.scale.setScalar(0); this.o.updateMatrix();
    for (let i = 0; i < n; i++) { m.setMatrixAt(i, this.o.matrix); m.setColorAt(i, this.c.set(0xffffff)); }
    sc.add(m);
  }
  burst(x, y, z, { n = 8, col = 0xffffff, cols, spd = 2, up = 2.5, grav = 9, life = 0.5, size = 0.06, spread = 0.15 } = {}) {
    const R = Math.random;
    for (let k = 0; k < n; k++) {
      const p = this.p[this.i], a = R() * 6.283, v = spd * (0.4 + R() * 0.6);
      p.x = x + (R() - 0.5) * spread * 2; p.y = y + (R() - 0.5) * spread; p.z = z + (R() - 0.5) * spread * 2;
      p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v; p.vy = up * (0.5 + R() * 0.7); p.g = grav;
      p.life = p.max = life * (0.7 + R() * 0.6); p.size = size * (0.7 + R() * 0.6); p.on = true;
      this.m.setColorAt(this.i, this.c.set(cols ? cols[Math.floor(R() * cols.length)] : col));
      this.i = (this.i + 1) % this.p.length;
    }
    this.m.instanceColor.needsUpdate = true;
  }
  update(dt) {
    const o = this.o; let any = false;
    this.p.forEach((p, i) => {
      if (!p.on) return;
      any = true; p.life -= dt;
      if (p.life <= 0) { p.on = false; o.scale.setScalar(0); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); return; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.04 && p.g > 0) { p.y = 0.04; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; }
      o.position.set(p.x, p.y, p.z); o.scale.setScalar(p.size * Math.min(1, p.life / p.max * 2.2)); o.updateMatrix();
      this.m.setMatrixAt(i, o.matrix);
    });
    if (any) this.m.instanceMatrix.needsUpdate = true;
  }
}

// Fester Zufall, damit die Wiese bei jedem Start gleich aussieht
function rnd(seed) { let s = seed; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const onPath = (x, z) => (Math.abs(x) < 1.7 && z < 19.4) || (z > 11.9 && z < 13.7) || (z > 19.3 && z < 21.2) || (x > -15 && x < -13.1) || (x > 12.7 && x < 14.5)
  || Math.hypot(x - POND[0], z - POND[1]) < POND[2] + 0.6;

export class Ambient {
  constructor(sc, trees) {
    this.trees = trees; this.t = 0;
    const R = rnd(7), o = new T.Object3D(), c = new T.Color();
    // Grasbüschel + Blumen im Park und auf der Wiese dahinter
    const spots = [];
    while (spots.length < 300) {
      const x = -25 + R() * 50, z = PARK.z0 + 0.2 + R() * 15.5;
      const inPark = x > PARK.x0 && x < PARK.x1 && z < PARK.z1;
      if (inPark ? onPath(x, z) : !(z > PARK.z1 + 1.6 || Math.abs(x) > PARK.x1 + 1.6)) continue;
      if (x > 20.5 || z > 23.4) continue;
      spots.push([x, z, R()]);
    }
    const grass = this.grass = new T.InstancedMesh(new T.ConeGeometry(1, 1, 4), new T.MeshLambertMaterial(), spots.length * 2);
    grass.castShadow = false; grass.receiveShadow = true;
    spots.forEach(([x, z, r], i) => {
      for (let k = 0; k < 2; k++) {
        o.position.set(x + (k ? 0.09 : -0.05), 0.1 + r * 0.05, z + (k ? 0.04 : -0.03)); o.rotation.set(0, r * 6, (k ? 0.25 : -0.2));
        o.scale.set(0.065, 0.26 + r * 0.18, 0.065); o.updateMatrix(); grass.setMatrixAt(i * 2 + k, o.matrix);
        grass.setColorAt(i * 2 + k, c.set(r > 0.5 ? 0x62b050 : 0x8fd06a));
      }
    });
    sc.add(grass);
    const fl = spots.filter((s) => s[2] > 0.78), cols = [0xff6f91, 0xffd23f, 0xffffff, 0xb48cff];
    const flowers = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshLambertMaterial(), fl.length);
    flowers.castShadow = false;
    fl.forEach(([x, z, r], i) => { o.rotation.set(0, 0, 0); o.position.set(x + 0.14, 0.2, z + 0.1); o.scale.set(0.075, 0.06, 0.075); o.updateMatrix(); flowers.setMatrixAt(i, o.matrix); flowers.setColorAt(i, c.set(cols[i % 4])); });
    sc.add(flowers);
    // Schmetterlinge
    this.flies = [0, 1, 2, 3, 4].map((i) => {
      const g = new T.Group(), m = new T.MeshBasicMaterial({ color: [0xffd23f, 0xff8fb0, 0xffffff, 0x9fd0ff, 0xffb347][i], side: T.DoubleSide });
      g.w = [-1, 1].map((s) => { const p = new T.Group(); const w = new T.Mesh(new T.PlaneGeometry(0.16, 0.2), m); w.position.x = s * 0.08; w.rotation.x = -Math.PI / 2; p.add(w); g.add(p); return p; });
      g.c = [[-8, 15.5], [3, 15], [10.5, 18.5], [-4, 23.5], [-11, 21.5]][i]; g.ph = i * 1.7;
      sc.add(g); return g;
    });
    // Glühwürmchen (nachts)
    this.glowM = new T.MeshBasicMaterial({ color: 0xf6ff8a, transparent: true, opacity: 0, depthWrite: false });
    this.glow = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(0.05, 6, 5), this.glowM); m.c = [-13 + R() * 26, 12.5 + R() * 9]; m.ph = i * 2.1; sc.add(m); return m; });
    // Wellenringe auf dem Teich
    this.rings = [0, 1, 2].map((i) => {
      const m = new T.Mesh(new T.RingGeometry(0.86, 1, 28), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.ph = i / 3; m.c = [POND[0] + [-1, 0.9, 0.2][i], POND[1] + [0.6, -0.8, 1.4][i]]; m.position.set(m.c[0], 0.135, m.c[1]); sc.add(m); return m;
    });
    // Hafen: Wellenstreifen und Möwen
    this.waveM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false });
    this.waves = Array.from({ length: 16 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(2.2 + R() * 2.5, 0.12), this.waveM); m.rotation.x = -Math.PI / 2; m.c = i < 11 ? [HARBOR.x0 - 2 + R() * 38, HARBOR.z1 + 1.6 + R() * 12] : [HARBOR.x1 + 1.8 + R() * 10, R() * 20]; m.ph = R() * 6; m.position.set(m.c[0], -0.24, m.c[1]); sc.add(m); return m; });
    const gm = new T.MeshBasicMaterial({ color: 0xf6f6f2, side: T.DoubleSide });
    this.gulls = [0, 1, 2].map((i) => {
      const g = new T.Group(); g.w = [-1, 1].map((s) => { const p = new T.Group(); const w = new T.Mesh(new T.PlaneGeometry(0.55, 0.16), gm); w.position.x = s * 0.27; w.rotation.x = -Math.PI / 2; p.add(w); g.add(p); return p; });
      const b = new T.Mesh(new T.SphereGeometry(0.09, 6, 5), gm); b.scale.z = 2.2; g.add(b); g.ph = i * 2.1; g.r = 4 + i * 1.6; sc.add(g); return g;
    });
    // Autos auf der Straße: zwei Spuren, bremsen vor Leuten, Licht bei Nacht
    this.obst = []; this.honk = false;
    this.lightM = new T.MeshBasicMaterial({ color: 0xfff0b0 }); this.beamM = new T.MeshBasicMaterial({ color: 0xffe9a0, map: glowTex(), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const tail = new T.MeshBasicMaterial({ color: 0xd8342a }), glass = new T.MeshLambertMaterial({ color: 0x24303c }), tyre = new T.MeshLambertMaterial({ color: 0x1c1d21 });
    const wheelG = new T.CylinderGeometry(0.2, 0.2, 0.16, 10), beamG = new T.CircleGeometry(1, 16);
    const B = (g, m, sx, sy, sz, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(sx, sy, sz), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
    this.cars = [[0xd9483b, 1, -20, 0], [0x3f8fd0, -1, 6, 0], [0xf2c14e, 1, 9, 1], [0xe9e6dc, -1, -17, 2], [0x4fae6a, 1, 38, 0]].map(([col, dir, x, kind]) => {
      const g = new T.Group(), m = new T.MeshLambertMaterial({ color: col }), L = kind === 2 ? 2.5 : 2, h = kind === 2 ? 0.95 : 0.42;
      B(g, m, L, h, 1, 0, 0.3 + h / 2, 0);
      if (kind === 2) B(g, glass, 0.06, 0.4, 0.8, L / 2, 0.85, 0); else { B(g, glass, L * 0.5, 0.36, 0.86, -0.12, 0.9, 0); B(g, m, L * 0.46, 0.05, 0.9, -0.12, 1.1, 0); }
      if (kind === 1) B(g, new T.MeshLambertMaterial({ color: 0x23262b }), 0.3, 0.12, 0.4, -0.12, 1.18, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new T.Mesh(wheelG, tyre); w.rotation.x = Math.PI / 2; w.position.set(sx * L * 0.31, 0.2, sz * 0.46); g.add(w); }
      for (const sz of [-0.32, 0.32]) { B(g, this.lightM, 0.05, 0.12, 0.2, L / 2, 0.5, sz).castShadow = false; B(g, tail, 0.05, 0.1, 0.2, -L / 2, 0.52, sz).castShadow = false; }
      const beam = new T.Mesh(beamG, this.beamM); beam.rotation.x = -Math.PI / 2; beam.scale.set(3.2, 1.5, 1); beam.position.set(L / 2 + 2.2, 0.03, 0); beam.renderOrder = 1; g.add(beam);
      g.rotation.y = dir > 0 ? 0 : Math.PI; g.dir = dir; g.vmax = 3.4 + (x * 7 % 5 + 5) % 5 * 0.25; g.v = g.vmax; g.wait = 0; g.L = L;
      g.position.set(x, -0.01, dir > 0 ? 6.5 : 4.3); sc.add(g); return g;
    });
    // Pfützen bei Regen: glänzende Flecken mit Tropfenringen
    this.wet = 0; this.pudM = new T.MeshBasicMaterial({ color: 0xa9cdea, transparent: true, opacity: 0, depthWrite: false });
    this.dropM = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const pg = new T.CircleGeometry(1, 18), rg = new T.RingGeometry(0.8, 1, 18);
    this.puddles = Array.from({ length: 16 }, (_, i) => {
      const band = i % 3, x = -24 + R() * 44, z = band === 0 ? 0.9 + R() * 1.8 : band === 1 ? 3.7 + R() * 3.4 : 8.1 + R() * 1.6;
      const m = new T.Mesh(pg, this.pudM); m.rotation.x = -Math.PI / 2; m.rotation.z = R() * 3; m.position.set(x, 0.014, z); m.scale.set(0.5 + R() * 0.7, 0.3 + R() * 0.35, 1); m.renderOrder = 1; m.visible = false; sc.add(m);
      m.ring = new T.Mesh(rg, this.dropM); m.ring.position.z = 0.002; m.ring.ph = R(); m.ring.o = [R() * 1.2 - 0.6, R() * 1.2 - 0.6]; m.add(m.ring); return m;
    });
    // Wolkenschatten
    this.cloudM = new T.MeshBasicMaterial({ color: 0x10202a, transparent: true, opacity: 0, depthWrite: false });
    this.clouds = [0, 1, 2].map((i) => {
      const m = new T.Mesh(new T.CircleGeometry(1, 24), this.cloudM); m.rotation.x = -Math.PI / 2; m.scale.set(7 + i * 2, 4.5 + i, 1);
      m.position.set(-30 + i * 34, 0.07, [6, 18, 12][i]); m.renderOrder = 1; sc.add(m); return m;
    });
  }
  update(dt, day, rain) {
    const t = (this.t += dt);
    for (const g of this.trees) { g.rotation.z = Math.sin(t * 0.9 + g.position.x) * 0.022; g.rotation.x = Math.cos(t * 0.7 + g.position.z) * 0.016; }
    const fly = day > 0.5 && !rain;
    for (const g of this.flies) {
      g.visible = fly; if (!fly) continue;
      const a = t * 0.5 + g.ph, x = g.c[0] + Math.sin(a) * 2.6 + Math.sin(a * 2.3) * 0.7, z = g.c[1] + Math.cos(a * 0.8) * 1.8;
      g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z); g.position.set(x, 0.9 + Math.sin(t * 2.2 + g.ph) * 0.3, z);
      const f = Math.sin(t * 22 + g.ph) * 1.0; g.w[0].rotation.z = f; g.w[1].rotation.z = -f;
    }
    const night = 1 - day;
    this.glowM.opacity = night * (0.65 + Math.sin(t * 3) * 0.25);
    for (const m of this.glow) { m.visible = night > 0.05; m.position.set(m.c[0] + Math.sin(t * 0.4 + m.ph) * 1.2, 0.7 + Math.sin(t * 0.9 + m.ph * 2) * 0.35, m.c[1] + Math.cos(t * 0.33 + m.ph) * 1.2); }
    for (const m of this.rings) { const k = (t * 0.28 + m.ph) % 1; m.scale.setScalar(0.25 + k * (rain ? 0.8 : 1.3)); m.material.opacity = (1 - k) * 0.4 * (0.4 + day * 0.6); }
    for (const m of this.waves) { m.position.x = m.c[0] + Math.sin(t * 0.35 + m.ph) * 0.8; m.scale.x = 0.6 + 0.4 * Math.sin(t * 0.7 + m.ph); }
    this.waveM.opacity = 0.12 + 0.22 * day;
    for (const g of this.gulls) {
      const a = t * 0.32 + g.ph, x = 35 + Math.cos(a) * g.r * 1.5, z = 19 + Math.sin(a) * g.r;
      g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z); g.position.set(x, 6.5 + Math.sin(t * 0.5 + g.ph) * 0.6, z);
      const f = Math.sin(t * 5 + g.ph) * 0.45; g.w[0].rotation.z = f; g.w[1].rotation.z = -f; g.visible = day > 0.3;
    }
    this.beamM.opacity = (1 - day) * 0.75; this.lightM.color.setHex(day < 0.5 ? 0xfff0b0 : 0xd9d6c8);
    for (const g of this.cars) {
      const x = g.position.x, z = g.position.z; let stop = false;
      for (const o of this.obst) { const d = (o[0] - x) * g.dir; if (d > -1.3 && d < 3.6 && Math.abs(o[1] - z) < 1.15) stop = true; }
      for (const o of this.cars) if (o !== g && o.dir === g.dir) { const d = (o.position.x - x) * g.dir; if (d > 0 && d < 4.2) stop = true; }
      g.v += ((stop ? 0 : g.vmax) - g.v) * Math.min(1, dt * (stop ? 6 : 1.6));
      g.wait = stop && g.v < 0.3 ? g.wait + dt : 0; if (g.wait > 1.6) { g.wait = -4; this.honk = true; }
      g.position.x += g.v * g.dir * dt; if (g.dir > 0 ? g.position.x > 28 : g.position.x < -78) g.position.x = g.dir > 0 ? -78 : 28;
      const k = Math.max(0, Math.min(1, Math.min(25.5 - g.position.x, g.position.x + 75.5) / 2.5)); g.visible = k > 0; g.scale.setScalar(k || 0.001);
      g.position.y = -0.01 + Math.abs(Math.sin(this.t * 9 + g.L)) * 0.012 * (g.v / g.vmax);
    }
    this.wet += ((rain ? 1 : 0) - this.wet) * Math.min(1, dt * 0.5);
    this.pudM.opacity = this.wet * 0.42; this.dropM.opacity = this.wet * 0.5;
    for (const m of this.puddles) {
      m.visible = this.wet > 0.02; if (!m.visible) continue;
      const k = (t * 1.3 + m.ring.ph) % 1, r = 0.08 + k * 0.3; m.ring.visible = rain && k < 0.8;
      m.ring.scale.set(r / m.scale.x, r / m.scale.y, 1); m.ring.position.x = m.ring.o[0] * (((t * 1.3 + m.ring.ph) | 0) % 3 - 1) * 0.5; m.ring.position.y = m.ring.o[1] * 0.4;
    }
    this.cloudM.opacity = 0.085 * day * (rain ? 0 : 1);
    for (const m of this.clouds) { m.position.x += dt * 0.9; if (m.position.x > 62) m.position.x = -42; }
  }
}

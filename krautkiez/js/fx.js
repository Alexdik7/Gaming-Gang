// Krautkiez – Effekte: Partikel (ein InstancedMesh) und Leben in der Umgebung.
import * as T from 'three';
import { PARK, POND, HARBOR } from './data.js';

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
      if (x > 20.5) continue;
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
    this.cloudM.opacity = 0.085 * day * (rain ? 0 : 1);
    for (const m of this.clouds) { m.position.x += dt * 0.9; if (m.position.x > 62) m.position.x = -42; }
  }
}

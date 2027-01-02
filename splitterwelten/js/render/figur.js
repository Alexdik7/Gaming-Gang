// Die Hauptfigur: Splitterwanderer mit Kapuze, Schal und Laterne auf dem Rücken. Dazu Hände und Werkzeug der Ich-Sicht.
import * as THREE from 'three';
import { figurMaterial } from './licht.js';
const hex = h => [(h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const E = new THREE.Euler();
// weicher Quader: Ecken rund gezogen
export function quader(w, h, d, f, r = .03, { x = 0, y = 0, z = 0, glut = 0, oben = 1, seg = 3, rx = 0, rz = 0 } = {}) {
  const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), gl = new Float32Array(p.count).fill(glut), F = hex(f), v = new THREE.Vector3(), i = new THREE.Vector3(); r = Math.min(r, w / 2, h / 2, d / 2);
  for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); i.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); v.sub(i); if (v.lengthSq() > 1e-9) { v.normalize(); n.setXYZ(k, v.x, v.y, v.z); } v.multiplyScalar(r).add(i); const q = oben + (1 - oben) * (.5 - v.y / h); const e = oben === 1 ? 1 : q; v.x *= e; v.z *= e; if (rx || rz) { E.set(rx, 0, rz); v.applyEuler(E); i.fromBufferAttribute(n, k).applyEuler(E); n.setXYZ(k, i.x, i.y, i.z); } p.setXYZ(k, v.x + x, v.y + y, v.z + z); c.set(F, k * 3); }
  g.setAttribute('farbe', new THREE.BufferAttribute(c, 3)); g.setAttribute('glut', new THREE.BufferAttribute(gl, 1)); g.deleteAttribute('uv'); return g;
}
export function zusammen(l) { const g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['farbe', 3], ['glut', 1]]) { const a = new Float32Array(l.reduce((n, q) => n + q.attributes[k].array.length, 0)); let o = 0; for (const q of l) { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, s)); } return g; }
export const TRACHT = [{ m: 0x2f6f73, s: 0xf0a03c }, { m: 0x8a3f4e, s: 0xf1d9a0 }, { m: 0x4d5a9c, s: 0x8fe0d0 }, { m: 0x6a7a3a, s: 0xe8724a }];
const HAUT = 0xe0ab86, DUNK = 0x3a2f38, LEDER = 0x7a5238;
export class Figur {
  constructor(nr = 0) {
    const m = this.m = figurMaterial(), o = this.o = new THREE.Group(), teil = (l, x, y, z, in_ = o) => { const g = new THREE.Group(), n = new THREE.Mesh(zusammen(l), m); n.layers.enable(1); g.position.set(x, y, z); g.add(n); in_.add(g); return g; };
    this.k = new THREE.Group(); o.add(this.k); this.bau(nr, teil);
    this.hand = new THREE.Group(); this.hand.position.set(0, -.24, -.03); this.uR.add(this.hand); this.ph = 0; this.s = 0;
  }
  bau(nr, teil) {
    const Q = quader, T = TRACHT[nr % 4];
    this.rumpf = teil([Q(.46, .5, .28, T.m, .09, { y: .27 }), Q(.5, .2, .33, T.m, .07, { y: .02, oben: .86 }), Q(.48, .06, .31, LEDER, .02, { y: .13 }), Q(.09, .08, .04, 0xf0c860, .015, { y: .13, z: -.16 }), Q(.44, .13, .36, T.s, .06, { y: .53 }), Q(.11, .3, .05, T.s, .02, { x: -.13, y: .38, z: -.17 }),
      Q(.3, .32, .14, LEDER, .04, { y: .3, z: .2 }), Q(.2, .05, .16, 0x5b3c2a, .02, { y: .48, z: .2 }), Q(.13, .17, .11, 0xffd27a, .03, { x: .1, y: .3, z: .32, glut: 1 }), Q(.15, .03, .13, DUNK, .01, { x: .1, y: .4, z: .32 }), Q(.15, .03, .13, DUNK, .01, { x: .1, y: .2, z: .32 })], 0, .66, 0, this.k);
    this.kopf = teil([Q(.4, .38, .38, HAUT, .12, { y: .2 }), Q(.5, .5, .4, T.m, .15, { y: .22, z: .09 }), Q(.5, .16, .5, T.m, .08, { y: .41, z: .02 }), Q(.08, .4, .16, T.m, .035, { x: -.21, y: .2, z: -.13 }), Q(.08, .4, .16, T.m, .035, { x: .21, y: .2, z: -.13 }), Q(.22, .24, .16, T.m, .07, { y: .24, z: .29 }), Q(.44, .035, .05, T.s, .015, { y: .385, z: -.22 }),
      Q(.32, .07, .05, 0x5a3626, .02, { y: .325, z: -.18 }), Q(.055, .085, .03, 0x2a1f2a, .012, { x: -.09, y: .2, z: -.19 }), Q(.055, .085, .03, 0x2a1f2a, .012, { x: .09, y: .2, z: -.19 }), Q(.02, .025, .02, 0xffffff, .005, { x: -.08, y: .22, z: -.205, glut: .4 }), Q(.02, .025, .02, 0xffffff, .005, { x: .1, y: .22, z: -.205, glut: .4 }), Q(.06, .05, .05, 0xd6997a, .02, { y: .13, z: -.2 })], 0, 1.22, 0, this.k);
    const arm = s => { const a = teil([Q(.17, .3, .19, T.m, .06, { y: -.1 })], s * .31, 1.14, 0, this.k), b = teil([Q(.15, .2, .16, T.m, .05, { y: -.07 }), Q(.17, .06, .18, T.s, .02, { y: -.15 }), Q(.14, .13, .15, LEDER, .05, { y: -.23 })], 0, -.22, 0, a); return [a, b]; };
    const bein = s => { const a = teil([Q(.19, .34, .21, DUNK, .06, { y: -.13 })], s * .12, .66, 0, this.k), b = teil([Q(.17, .24, .19, DUNK, .05, { y: -.08 }), Q(.2, .17, .28, LEDER, .05, { y: -.26, z: -.03 })], 0, -.3, 0, a); return [a, b]; };
    [this.aL, this.uL] = arm(-1); [this.aR, this.uR] = arm(1); [this.bL, this.wL] = bein(-1); [this.bR, this.wR] = bein(1);
  }
  halte(o) { this.hand.clear(); if (o) { o.traverse(k => k.layers.enable(1)); this.hand.add(o); } }
  // z: { yaw, kopf, tempo, boden, nass, ab, schlag 0–1, baut 0–1 }
  // Gleiter über den Händen, null = zugeklappt
  gleit(g) { if (!g) { if (this.gm) this.gm.visible = false; return; } if (!this.gm) { this.gm = new THREE.Mesh(g, this.m); this.gm.userData.teil = 1; this.gm.layers.enable(1); this.o.add(this.gm); } this.gm.geometry = g; this.gm.visible = true; this.gm.position.set(0, 1.72, -.72); }
  update(dt, z) {
    const k = 1 - Math.exp(-dt * 12), w = (g, x, y = 0, zz = 0) => { g.rotation.x += (x - g.rotation.x) * k; g.rotation.y += (y - g.rotation.y) * k; g.rotation.z += (zz - g.rotation.z) * k; }, v = (g, x, y, q) => w(g, -x, y, q); /* Glieder: Minus = nach vorn */ this.zt = (this.zt || 0) + dt;
    this.s += (Math.min(1.3, z.tempo / 4.5) - this.s) * k; this.ph += dt * (4 + z.tempo * 1.75) * (z.tempo > .2 ? 1 : 0); const s = Math.sin(this.ph), c = Math.cos(this.ph), g = this.s, at = Math.sin(this.zt * 1.8);
    this.o.rotation.y = z.yaw; this.k.position.y = Math.abs(c) * .05 * g - (z.ab ? .12 : 0); this.k.rotation.x = -g * .07; w(this.kopf, z.kopf * .75, 0, 0);
    if (z.sitzt || z.reit) { v(this.bL, -1.45, 0, -.08); v(this.bR, -1.45, 0, .08); v(this.wL, 1.4); v(this.wR, 1.4); v(this.aL, -.5, .1, -.05); v(this.aR, -.5, -.1, .05); v(this.uL, -.5); v(this.uR, -.5); if (z.reit) { v(this.bL, -1.05, .35, -.55); v(this.bR, -1.05, -.35, .55); v(this.wL, .9); v(this.wR, .9); this.k.position.y = Math.abs(s) * .05 * Math.min(1, z.tempo / 5); this.k.rotation.x = -.05 * g; } }
    else if (z.nass && !z.boden) { const q = Math.sin(this.zt * 5); v(this.bL, .5 + q * .5); v(this.bR, .5 - q * .5); v(this.wL, .3); v(this.wR, .3); v(this.aL, -1.9 + q * .5, 0, -.5); v(this.aR, -1.9 - q * .5, 0, .5); this.k.rotation.x = -.5 * g; }
    else if (z.gleitet) { const q = Math.sin(this.zt * 2.2) * .05; v(this.bL, .55 + q); v(this.bR, .7 - q); v(this.wL, .25); v(this.wR, .15); v(this.aL, -2.75, 0, -.25); v(this.aR, -2.75, 0, .25); v(this.uL, -.1); v(this.uR, -.1); this.k.rotation.x = -.75; this.k.position.y = .05 + q; }
    else if (!z.boden) { v(this.bL, -.55); v(this.bR, .35); v(this.wL, .9); v(this.wR, .5); v(this.aL, -.5, 0, -.5); v(this.aR, -.5, 0, .5); }
    else { v(this.bL, -s * .85 * g - (z.ab ? .5 : 0)); v(this.bR, s * .85 * g - (z.ab ? .5 : 0)); v(this.wL, Math.max(0, c) * 1.1 * g + (z.ab ? .8 : .03)); v(this.wR, Math.max(0, -c) * 1.1 * g + (z.ab ? .8 : .03)); v(this.aL, s * .7 * g + at * .03, 0, -.08 - at * .015); v(this.aR, -s * .7 * g - .12, 0, .08 + at * .015); v(this.uL, -.25 - g * .5); v(this.uR, -.35 - g * .4); }
    this.rumpf.rotation.y = s * .09 * g; this.rumpf.scale.y = 1 + at * .008;
    if (z.schlag > 0) { const t = z.schlag, a = t < .38 ? -2.5 * (t / .38) : -2.5 + 2.1 * Math.min(1, (t - .38) / .2); this.aR.rotation.set(.2 - a, .25, .1); this.uR.rotation.x = .5 + (t < .38 ? .5 * t : -.1); this.rumpf.rotation.y = .28 * (t < .38 ? t / .38 : 1 - (t - .38) * 2.4); this.k.rotation.x -= t > .38 ? .1 : -.04; }
    if (z.hieb > 0) { const t = z.hieb, q = t < .3 ? t / .3 : 1 - Math.min(1, (t - .3) / .25), n = t < .3 ? 0 : Math.min(1, (t - .3) / .25) * (1 - Math.max(0, t - .7) / .3); this.aR.rotation.set(2.3 * q + 1.1 * n, .5 * q - .9 * n, .7 * q - .5 * n); this.uR.rotation.x = .5 * q + .15; this.rumpf.rotation.y = -.45 * q + .5 * n; this.k.rotation.x -= n * .12; }
    if (z.baut > 0) { const q = Math.sin(z.baut * Math.PI); this.aR.rotation.x = .3 + q * 1.2; this.uR.rotation.x = .2; this.rumpf.rotation.y = q * .2; }
  }
}
export function ichHand(nr = 0) { const T = TRACHT[nr % 4]; return zusammen([quader(.17, .17, .42, T.m, .06, { z: .26 }), quader(.19, .19, .07, T.s, .03, { z: .07 }), quader(.15, .15, .17, LEDER, .055, { z: -.04 }), quader(.06, .07, .12, LEDER, .025, { x: -.085, y: .03, z: -.06 })]); }

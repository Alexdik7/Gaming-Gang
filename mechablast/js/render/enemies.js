// Gegner-Darstellung: je Typ wenige InstancedMeshes (Rumpf, Leuchtteile, bewegte Teile), Bosse als eigene Rigs.
import * as THREE from 'three';
import { Rig, MAT, toonGrad, ease, clamp01 } from './build.js';
import { ENEMIES } from '../data/enemies.js';

const PI = Math.PI, H = PI / 2, sin = Math.sin, cos = Math.cos, Zr = [H, 0, 0];
const RU = '#b0683a', RD = '#7a4630', DK = '#2c2233', VI = '#8a5cff', EYE = '#ff3b3b', ST = '#9aa3b8', GO = '#e0b040', GRN = '#59f08a', WH = '#e8e4f0', YE = '#ffd23f';

// Bauplan je Typ: main(r) baut den starren Rumpf in Gelenk 'b'; parts = bewegte Teile
const leg = (w, h, col) => (r) => r.box('b', w, h, w * 1.3, [0, -h / 2, 0], col).box('b', w * 1.3, w * 0.6, w * 2.2, [0, -h, w * 0.4], DK);
const DEF = {
  swirl: { y: 1.0, sc: 1, col: VI, main: r => r.cyl('b', 0.3, 0.22, 0.12, [0, 0, 0], VI).sph('b', 0.16, [0, 0.06, 0], DK, { s: [1, 0.7, 1] }).sph('b', 0.07, [0, 0, 0.24], EYE, { glow: 2 }),
    parts: [{ k: 'rotor', pos: [0, 0.16, 0], sp: 30, geo: r => r.box('b', 0.7, 0.02, 0.07, [0, 0, 0], ST).box('b', 0.07, 0.02, 0.7, [0, 0, 0], ST) }] },
  runner: { y: 0.5, sc: 1, col: RU, main: r => r.box('b', 0.42, 0.36, 0.5, [0, 0.14, 0], RU).box('b', 0.3, 0.2, 0.26, [0, 0.4, 0.1], RD).box('b', 0.22, 0.07, 0.04, [0, 0.42, 0.24], EYE, { glow: 2 }).cyl('b', 0.03, 0.03, 0.2, [0.12, 0.56, -0.05], DK),
    parts: [{ k: 'leg', x: 0.16, geo: leg(0.1, 0.44, DK) }] },
  armor: { y: 0.55, sc: 1.1, col: ST, main: r => r.box('b', 0.5, 0.44, 0.6, [0, 0.16, 0], RD).box('b', 0.6, 0.3, 0.08, [0, 0.2, 0.32], ST).box('b', 0.08, 0.36, 0.5, [0.29, 0.18, 0], ST).box('b', 0.08, 0.36, 0.5, [-0.29, 0.18, 0], ST).box('b', 0.5, 0.08, 0.6, [0, 0.42, 0], ST).box('b', 0.3, 0.06, 0.04, [0, 0.3, 0.37], EYE, { glow: 2 }),
    parts: [{ k: 'leg', x: 0.2, geo: leg(0.14, 0.48, DK) }] },
  colossus: { y: 0.95, sc: 1.25, col: RD, main: r => r.box('b', 0.9, 0.8, 0.9, [0, 0.3, 0], RD).box('b', 1.2, 0.3, 0.6, [0, 0.62, 0], DK).box('b', 0.5, 0.3, 0.3, [0, 0.82, 0.2], RU).box('b', 0.34, 0.1, 0.05, [0, 0.84, 0.36], EYE, { glow: 2.2 }).cyl('b', 0.1, 0.12, 0.5, [0.3, 1.0, -0.25], DK).cyl('b', 0.1, 0.12, 0.5, [-0.3, 1.0, -0.25], DK).box('b', 0.6, 0.5, 0.06, [0, 0.2, 0.46], ST),
    parts: [{ k: 'leg', x: 0.34, geo: leg(0.24, 0.9, DK) }] },
  phantom: { y: 0.7, sc: 1, col: VI, ghost: true, main: r => r.wedge('b', 0.44, 0.3, 0.9, [0, 0, 0], VI).box('b', 0.5, 0.06, 0.5, [0, -0.1, -0.2], DK).box('b', 0.3, 0.04, 0.5, [0, 0.03, 0.05], '#c8b0ff', { glow: 1.6 }).sph('b', 0.07, [0, -0.04, 0.4], EYE, { glow: 2 }), parts: [] },
  glider: { y: 2.5, sc: 1.1, col: ST, main: r => r.wedge('b', 0.34, 0.22, 0.9, [0, 0, 0], ST).box('b', 0.2, 0.14, 0.3, [0, 0.02, -0.4], RD).sph('b', 0.07, [0, -0.03, 0.42], EYE, { glow: 2 }).sph('b', 0.09, [0, 0, -0.58], '#ff9a3d', { glow: 2 }),
    parts: [{ k: 'wing', geo: r => r.box('b', 0.8, 0.04, 0.44, [0.4, 0, 0], RU).box('b', 0.3, 0.05, 0.2, [0.86, 0, -0.1], DK) }] },
  mender: { y: 1.0, sc: 1, col: WH, main: r => r.sph('b', 0.34, [0, 0, 0], WH).box('b', 0.1, 0.3, 0.06, [0, 0, 0.32], GRN, { glow: 1.8 }).box('b', 0.3, 0.1, 0.06, [0, 0, 0.32], GRN, { glow: 1.8 }).cyl('b', 0.16, 0.08, 0.2, [0, -0.36, 0], DK).sph('b', 0.06, [0, -0.46, 0], GRN, { glow: 2 }),
    parts: [{ k: 'rotor', pos: [0, 0, 0], sp: 3, geo: r => r.tor('b', 0.52, 0.03, [0, 0, 0], GRN, { r: Zr }).sph('b', 0.06, [0.52, 0, 0], GRN, { glow: 2 }).sph('b', 0.06, [-0.52, 0, 0], GRN, { glow: 2 }) }] },
  jammer: { y: 0.55, sc: 1.05, col: YE, main: r => r.box('b', 0.5, 0.36, 0.56, [0, 0.14, 0], DK).box('b', 0.54, 0.08, 0.6, [0, 0.34, 0], YE).box('b', 0.3, 0.07, 0.04, [0, 0.2, 0.29], EYE, { glow: 2 }).cyl('b', 0.04, 0.04, 0.34, [0, 0.54, 0], ST),
    parts: [{ k: 'leg', x: 0.2, geo: leg(0.12, 0.46, DK) }, { k: 'rotor', pos: [0, 0.74, 0], sp: 4, geo: r => r.cyl('b', 0.3, 0.06, 0.12, [0, 0.02, 0.1], YE, { r: [H - 0.5, 0, 0] }).sph('b', 0.06, [0, 0.08, 0.2], YE, { glow: 2.2 }) }] },
  centurion: { y: 0.85, sc: 1.2, col: GO, main: r => r.box('b', 0.6, 0.7, 0.5, [0, 0.3, 0], DK).box('b', 0.66, 0.2, 0.54, [0, 0.5, 0], GO).box('b', 0.3, 0.3, 0.3, [0, 0.82, 0.04], DK).box('b', 0.08, 0.3, 0.36, [0, 1.0, 0], EYE).box('b', 0.24, 0.07, 0.04, [0, 0.84, 0.2], EYE, { glow: 2.2 }).sph('b', 0.24, [0.46, 0.56, 0], GO).sph('b', 0.24, [-0.46, 0.56, 0], GO).box('b', 0.1, 0.6, 0.1, [0.5, 0.2, 0.1], ST).box('b', 0.1, 0.6, 0.1, [-0.5, 0.2, 0.1], ST).box('b', 0.3, 0.3, 0.04, [0, 0.2, 0.27], GO),
    parts: [{ k: 'leg', x: 0.22, geo: leg(0.16, 0.8, DK) }] },
  brood: { y: 0.7, sc: 1.2, col: VI, main: r => { r.sph('b', 0.6, [0, 0.3, -0.1], DK, { s: [1, 0.8, 1.3] }).box('b', 0.4, 0.3, 0.3, [0, 0.3, 0.66], RD).box('b', 0.28, 0.07, 0.04, [0, 0.32, 0.82], EYE, { glow: 2 }); for (let i = 0; i < 5; i++) r.sph('b', 0.16, [cos(i * 1.256) * 0.36, 0.72, -0.1 + sin(i * 1.256) * 0.44], VI, { glow: 1.3 }); },
    parts: [{ k: 'leg', x: 0.44, geo: leg(0.12, 0.62, DK) }, { k: 'leg', x: 0.44, z: -0.5, ph: PI, geo: leg(0.12, 0.62, DK) }] },
};

function geoOf(fn) { const r = new Rig(); r.joint('b', 'root'); fn(r); r.bake(); const g = [r.merged(false), r.merged(true)]; r.dispose(); return g; }

// ───────── Bosse ─────────
function breaker() {
  const r = new Rig(); r.joint('base', 'root', 0, 2.0, 0); r.joint('torso', 'base', 0, 0.3, 0); r.joint('head', 'torso', 0, 1.25, 0.5); r.joint('vent', 'torso', 0, 0.7, 1.02);
  r.box('base', 1.6, 0.6, 1.3, [0, 0, 0], DK);
  r.box('torso', 2.4, 1.5, 2.0, [0, 0.7, 0], '#5a2424').box('torso', 2.6, 0.3, 2.1, [0, 1.3, 0], DK).box('torso', 1.6, 0.9, 0.12, [0, 0.6, 1.0], ST).cyl('torso', 0.22, 0.28, 1.1, [0.8, 1.9, -0.6], DK).cyl('torso', 0.22, 0.28, 1.1, [-0.8, 1.9, -0.6], DK).box('torso', 1.4, 1.0, 0.5, [0, 0.8, -1.2], DK);
  for (let i = -1; i <= 1; i++) r.box('vent', 1.2, 0.1, 0.05, [0, i * 0.22, 0], '#ff5a1e', { glow: 2.2 });
  r.box('head', 0.9, 0.6, 0.7, [0, 0, 0], DK).sph('head', 0.26, [0, 0, 0.32], EYE, { glow: 2.5, s: [1, 1, 0.5] }).box('head', 1.0, 0.14, 0.8, [0, 0.36, 0], '#5a2424');
  for (const [s, x] of [['R', -1], ['L', 1]]) {
    r.joint('arm' + s, 'torso', 1.55 * x, 1.1, 0); r.joint('fist' + s, 'arm' + s, 0, -1.3, 0.2); r.joint('leg' + s, 'base', 0.75 * x, -0.2, 0); r.joint('shin' + s, 'leg' + s, 0, -0.9, 0.1);
    r.sph('arm' + s, 0.5, [0, 0, 0], ST).box('arm' + s, 0.44, 1.2, 0.5, [0, -0.7, 0.05], '#5a2424').box('fist' + s, 0.8, 0.8, 0.9, [0, -0.2, 0.1], DK).box('fist' + s, 0.84, 0.2, 0.94, [0, -0.2, 0.1], YE).cyl('fist' + s, 0.2, 0.2, 0.3, [0, -0.2, 0.62], ST, { r: Zr });
    r.box('leg' + s, 0.6, 1.0, 0.7, [0, -0.45, 0], '#5a2424').cyl('leg' + s, 0.34, 0.34, 0.7, [0, 0, 0], ST, { r: [0, 0, H] }).box('shin' + s, 0.5, 0.9, 0.6, [0, -0.4, 0], DK).box('shin' + s, 0.8, 0.26, 1.1, [0, -0.86, 0.15], ST);
  }
  return r.bake();
}
function breakerAnim(r, e, t, v) {
  const j = r.j, sp = e.stun > 0 ? 0 : e.speed * e.spMul * 2.6, w = v.walk = (v.walk || 0) + sp * v.dt, ph = e.b.phase, tele = clamp01(v.tele || 0);
  j.base.position.y += Math.abs(sin(w)) * 0.12 - tele * 0.2; j.base.rotation.z = sin(w) * 0.05;
  j.torso.rotation.x = 0.08 + (ph === 3 ? 0.12 : 0) - tele * 0.25 + (e.stun > 0 ? 0.3 : 0); j.torso.rotation.y = sin(w) * 0.08;
  j.head.rotation.y = sin(t * 0.7) * 0.3;
  for (const [s, x, o] of [['R', -1, 0], ['L', 1, PI]]) { const k = sin(w + o); j['leg' + s].rotation.x = k * 0.5; j['shin' + s].rotation.x = Math.max(0, -k) * 0.7; j['arm' + s].rotation.x = -k * 0.35 - tele * 2.4 + (v.slam || 0) * 1.2; j['arm' + s].rotation.z = x * (0.12 + tele * 0.3); }
  j.vent.scale.setScalar(ph === 3 ? 1.3 + sin(t * 14) * 0.2 : ph === 2 ? 1.1 : 0.8);
}
function leviathan() {
  const r = new Rig(); r.joint('hull', 'root', 0, 4.2, 0); r.joint('ring1', 'hull', 0, 0, 1.2); r.joint('ring2', 'hull', 0, 0, -1.4); r.joint('eye', 'hull', 0, -0.55, 1.0); r.joint('eng', 'hull', 0, 0, -2.7);
  r.box('hull', 1.7, 0.9, 5.0, [0, 0, 0], '#3a2c5c').wedge('hull', 1.5, 0.7, 1.4, [0, 0.05, 3.0], '#3a2c5c').box('hull', 2.1, 0.2, 4.2, [0, 0.4, -0.2], DK).box('hull', 0.9, 0.6, 1.2, [0, 0.8, -0.6], DK).box('hull', 0.7, 0.16, 0.06, [0, 0.9, 0.02], EYE, { glow: 2.2 })
    .box('hull', 3.6, 0.12, 1.2, [0, 0.1, -1.6], ST, { r: [0, 0, 0] }).box('hull', 0.2, 0.7, 0.9, [1.8, 0.3, -1.6], VI).box('hull', 0.2, 0.7, 0.9, [-1.8, 0.3, -1.6], VI).box('hull', 1.3, 0.3, 3.4, [0, -0.5, 0], ST);
  for (let i = 0; i < 6; i++) r.box('hull', 0.05, 0.14, 0.3, [0.86, 0.05, -1.8 + i * 0.75], '#c8b0ff', { glow: 2 }).box('hull', 0.05, 0.14, 0.3, [-0.86, 0.05, -1.8 + i * 0.75], '#c8b0ff', { glow: 2 });
  r.tor('ring1', 1.7, 0.09, [0, 0, 0], VI, { glow: 1.4 }).tor('ring2', 1.5, 0.09, [0, 0, 0], VI, { glow: 1.4 }); for (let i = 0; i < 4; i++) r.box('ring1', 0.3, 0.3, 0.3, [cos(i * H) * 1.7, sin(i * H) * 1.7, 0], DK).box('ring2', 0.26, 0.26, 0.26, [cos(i * H) * 1.5, sin(i * H) * 1.5, 0], DK);
  r.sph('eye', 0.42, [0, 0, 0], DK).sph('eye', 0.28, [0, -0.2, 0.12], EYE, { glow: 2.6 });
  for (const x of [-0.5, 0.5]) r.cyl('eng', 0.34, 0.26, 0.5, [x, 0, 0], DK, { r: Zr }).sph('eng', 0.26, [x, 0, -0.26], '#6ab8ff', { glow: 2.4 });
  return r.bake();
}
function leviathanAnim(r, e, t, v) {
  const j = r.j, ph = e.b.phase;
  j.hull.position.y += sin(t * 0.9) * 0.2; j.hull.rotation.z = sin(t * 0.6) * 0.04; j.hull.rotation.x = sin(t * 0.45) * 0.02;
  j.ring1.rotation.z = t * (0.8 + ph * 0.5); j.ring2.rotation.z = -t * (1.0 + ph * 0.5);
  j.eye.scale.setScalar(1 + clamp01(v.tele || 0) * 0.5 + sin(t * 5) * 0.04); j.eng.scale.set(1, 1, 1 + sin(t * 23) * 0.2);
}
const BOSS = { breaker: [breaker, breakerAnim, 3.6], leviathan: [leviathan, leviathanAnim, 4.2] };

const M = new THREE.Matrix4(), B = new THREE.Matrix4(), L = new THREE.Matrix4(), V = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), C = new THREE.Color(), E = new THREE.Euler();

export class EnemyView {
  constructor(scene) {
    this.scene = scene; this.types = {}; this.bosses = new Map();
    const ghostMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGrad, transparent: true, opacity: 0.42, depthWrite: false });
    const mk = (geo, mat, cap) => { const m = new THREE.InstancedMesh(geo, mat, cap); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, C.set('#fff')); m.instanceColor.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
    for (const id in DEF) {
      const d = DEF[id], cap = id === 'swirl' || id === 'runner' ? 420 : id === 'glider' || id === 'armor' ? 260 : 140, [gb, gg] = geoOf(d.main);
      const T = this.types[id] = { d, cap, body: mk(gb, d.ghost ? ghostMat : MAT.body, cap), glow: gg ? mk(gg, MAT.glow, cap) : null, parts: [] };
      for (const p of d.parts) { const [pb, pg] = geoOf(p.geo), per = p.k === 'rotor' ? 1 : 2; T.parts.push({ p, per, body: pb ? mk(pb, MAT.body, cap * per) : null, glow: pg ? mk(pg, MAT.glow, cap * per) : null }); }
    }
    this.mk = mk;
    // Lebensbalken, Schilde, Schatten
    const pg = new THREE.PlaneGeometry(1, 1); pg.translate(0.5, 0, 0);
    this.bars = mk(pg, new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }), 900); this.bars.renderOrder = 9;
    this.shields = mk(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }), 80); this.shields.renderOrder = 6;
    const sg = new THREE.CircleGeometry(1, 20); sg.rotateX(-H);
    this.shadows = mk(sg, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }), 700); this.shadows.renderOrder = 1;
    this.height = {}; for (const id in ENEMIES) this.height[id] = DEF[id] ? DEF[id].y : BOSS[id][2];
  }
  // Mittelpunkt eines Gegners in der Welt (für Geschosse und Effekte)
  center(e, out) { const d = DEF[e.type]; out.set(e.x, d ? d.y + 0.2 : BOSS[e.type][2] * 0.6, e.y); return out; }
  bossFx(id, k, v) { const b = this.bosses.get(id); if (b) b.v[k] = v; }
  update(enemies, t, dt, camQuat) {
    for (const id in this.types) { const T = this.types[id]; T.n = 0; }
    let nb = 0, ns = 0, nsh = 0; const alive = new Set();
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i]; if (e.dead) continue;
      const grow = Math.min(1, e.t * 4), bob = e.fly || !DEF[e.type] || DEF[e.type].parts.every(p => p.k !== 'leg') ? sin(t * 3 + e.id) * 0.08 : Math.abs(sin(e.d * 3.2 + e.id)) * 0.05;
      if (e.boss) {
        alive.add(e.id); let b = this.bosses.get(e.id);
        if (!b) { const [mk, an] = BOSS[e.type]; b = { rig: mk(), an, v: { dt: 0 } }; this.scene.add(b.rig.root); this.bosses.set(e.id, b); }
        b.v.dt = dt; if (b.v.tele > 0) b.v.tele -= dt / 1.6; if (b.v.slam > 0) b.v.slam -= dt * 3;
        b.rig.reset(); b.an(b.rig, e, t, b.v); b.rig.root.position.set(e.x, 0, e.y); b.rig.root.rotation.y = H - e.a; b.rig.root.scale.setScalar(grow * (e.hitT > 0 ? 1.03 : 1));
      } else {
        const T = this.types[e.type], d = T.d, n = T.n; if (n >= T.cap) continue; T.n++;
        const sc = d.sc * grow * (e.hitT > 0 ? 1.12 : 1), y = d.y + bob;
        B.makeRotationY(H - e.a); if (e.stun > 0) { L.makeRotationZ(0.3); B.multiply(L); } B.scale(S.set(sc, sc, sc)); B.setPosition(e.x, y, e.y);
        const f = e.hitT > 0 ? 2.6 : 1; C.setRGB(f, f, f); if (e.burn > 0 && e.hitT <= 0) C.setRGB(1.7, 0.85, 0.5); if (e.stun > 0) C.setRGB(0.6, 0.85, 1.7); if (e.healT > 0) { e.healT -= dt; C.setRGB(0.8, 1.8, 0.9); } if (d.ghost && e.revealed) C.setRGB(2.4, 2.4, 2.4);
        T.body.setMatrixAt(n, B); T.body.setColorAt(n, C); if (T.glow) { T.glow.setMatrixAt(n, B); T.glow.setColorAt(n, C); }
        for (const P of T.parts) {
          const p = P.p;
          for (let k = 0; k < P.per; k++) {
            const side = k ? 1 : -1;
            if (p.k === 'rotor') { L.makeRotationY(t * p.sp + e.id); L.setPosition(p.pos[0], p.pos[1], p.pos[2]); }
            else if (p.k === 'leg') { L.makeRotationX(e.stun > 0 ? 0 : sin(e.d * 3.2 / d.sc + e.id + (k ? PI : 0) + (p.ph || 0)) * 0.7); L.setPosition(p.x * side, 0, p.z || 0); }
            else { E.set(0, k ? PI : 0, 0); Q.setFromEuler(E); L.makeRotationFromQuaternion(Q); M.makeRotationZ(sin(t * 9 + e.id) * 0.45 * (k ? -1 : 1)); L.multiply(M); }
            M.multiplyMatrices(B, L); const idx = n * P.per + k;
            if (P.body) { P.body.setMatrixAt(idx, M); P.body.setColorAt(idx, C); } if (P.glow) { P.glow.setMatrixAt(idx, M); P.glow.setColorAt(idx, C); }
          }
        }
      }
      // Schatten
      if (nsh < 700) { const r = e.def.r * (e.fly ? 0.8 : 1.2); M.makeScale(r, 1, r); M.setPosition(e.x, 0.03, e.y); this.shadows.setMatrixAt(nsh++, M); }
      // Schild
      if ((e.shield > 0 || e.inv) && ns < 80) { const r = e.def.r * (e.boss ? 2.4 : 1.9); M.makeScale(r, r, r); M.setPosition(e.x, this.height[e.type] * (e.boss ? 0.55 : 1) + 0.1, e.y); this.shields.setMatrixAt(ns, M); this.shields.setColorAt(ns++, e.inv ? C.setRGB(1.6, 1.4, 0.6) : C.setRGB(0.3, 0.9, 1.4)); }
      // Lebensbalken (nur wenn beschädigt, Bosse haben eine eigene Leiste im HUD)
      if (!e.boss && (e.hp < e.max || e.shield > 0) && nb < 896) {
        const w = 0.5 + e.def.r * 0.9, hy = this.height[e.type] + e.def.r * 1.4 + 0.45, fr = clamp01(e.hp / e.max);
        V.set(-w / 2, 0, 0).applyQuaternion(camQuat); const ox = V.x, oy = V.y, oz = V.z;
        M.compose(V.set(e.x + ox, hy + oy, e.y + oz), camQuat, S.set(w, 0.13, 1)); this.bars.setMatrixAt(nb, M); this.bars.setColorAt(nb++, C.setRGB(0.05, 0.05, 0.08));
        M.compose(V.set(e.x + ox, hy + oy, e.y + oz), camQuat, S.set(Math.max(0.001, w * fr), 0.09, 1)); this.bars.setMatrixAt(nb, M); this.bars.setColorAt(nb++, C.setRGB(1 - fr * 0.8, 0.25 + fr * 0.7, 0.2));
        if (e.shield > 0) { M.compose(V.set(e.x + ox, hy + oy + 0.13, e.y + oz), camQuat, S.set(w * clamp01(e.shield / e.shieldMax), 0.07, 1)); this.bars.setMatrixAt(nb, M); this.bars.setColorAt(nb++, C.setRGB(0.3, 0.85, 1)); }
      }
    }
    for (const id in this.types) {
      const T = this.types[id];
      for (const m of [T.body, T.glow]) if (m) { m.count = T.n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
      for (const P of T.parts) for (const m of [P.body, P.glow]) if (m) { m.count = T.n * P.per; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    }
    for (const [m, n] of [[this.bars, nb], [this.shields, ns], [this.shadows, nsh]]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    for (const [id, b] of this.bosses) if (!alive.has(id)) { b.rig.dispose(); this.bosses.delete(id); }
  }
  dispose() { for (const [, b] of this.bosses) b.rig.dispose(); this.bosses.clear(); }
}

// Einzelmodell für Codex und Menü
export function enemyModel(type) {
  if (BOSS[type]) { const r = BOSS[type][0](); r.root.scale.setScalar(0.42); return { root: r.root, tick: (t) => { r.reset(); BOSS[type][1](r, { stun: 0, speed: 0.7, spMul: 1, b: { phase: 1 } }, t, { dt: 0.016 }); }, dispose: () => r.dispose() }; }
  const d = DEF[type], g = new THREE.Group(), geos = [], add = (fn) => { const [b, gl] = geoOf(fn), o = new THREE.Group(); if (b) { o.add(new THREE.Mesh(b, MAT.body)); geos.push(b); } if (gl) { o.add(new THREE.Mesh(gl, MAT.glow)); geos.push(gl); } return o; };
  const body = add(d.main); body.position.y = d.y; g.add(body); const parts = [];
  for (const p of d.parts) for (let k = 0; k < (p.k === 'rotor' ? 1 : 2); k++) { const o = add(p.geo); body.add(o); parts.push([p, k, o]); }
  g.scale.setScalar(d.sc * 1.5);
  return { root: g, tick: (t) => { body.position.y = d.y + sin(t * 3) * 0.05; for (const [p, k, o] of parts) { const side = k ? 1 : -1; if (p.k === 'rotor') { o.position.set(...p.pos); o.rotation.y = t * p.sp; } else if (p.k === 'leg') { o.position.set(p.x * side, 0, p.z || 0); o.rotation.x = sin(t * 6 + (k ? PI : 0) + (p.ph || 0)) * 0.6; } else { o.rotation.set(0, k ? PI : 0, sin(t * 9) * 0.45); } } }, dispose: () => geos.forEach(x => x.dispose()) };
}
void ease;

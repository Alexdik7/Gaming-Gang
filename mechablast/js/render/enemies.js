// Gegner-Darstellung: je Typ wenige InstancedMeshes (Rumpf, Leuchtteile, bewegte Teile), Bosse als eigene Rigs.
import * as THREE from 'three';
import { Rig, MAT, clamp01, pal, partAt } from './build.js';
import { ENEMIES } from '../data/enemies.js';

const MQ = new THREE.Quaternion(), ROT45 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 4);
const PI = Math.PI, H = PI / 2, sin = Math.sin, cos = Math.cos, Zr = [H, 0, 0];
const RU = '#b0683a', RD = '#7a4630', DK = '#2c2233', VI = '#8a5cff', EYE = '#ff3b3b', ST = '#9aa3b8', GO = '#e0b040', GRN = '#59f08a', WH = '#e8e4f0', YE = '#ffd23f';

// Farbschemata der Legion: verbeultes Eisen + eine Warnfarbe je Typ (nie die Leitfarben der Brigade)
const N0 = ['#2a2630', '#8d8794'], FE = ['#1c1a24', '#5a5566'];
const tint = (dark, light, base = N0, glow = EYE) => pal({ 0: base, 1: [dark, light], 2: [glow, glow, 2.2], 3: [dark, light], 4: [dark, light], 5: [glow, glow, 2.4] });
const RUST = tint('#5c1a13', '#d84a2a'), ARM = tint('#4a2a22', '#a8563a', ['#3b3a46', '#aab0c4']), HEAVY = tint('#4a1717', '#b03a2a', ['#241c22', '#7d6a66']), SHADE = tint('#33205e', '#8a5cff', ['#1c1730', '#5b4d8c']),
  JET = tint('#5c2413', '#e07a34', ['#33303c', '#a39daf']), MED = tint('#0f5a32', '#4fe08a', ['#5a5f6c', '#f2f4f8'], GRN), JAM = tint('#8a5a08', '#ffce3a', FE), GOLD = tint('#7a4a10', '#f0b43c', ['#241f2c', '#6d6478']), HIVE = tint('#4a2a8c', '#a878ff', ['#231c33', '#6a5c86'], '#c48aff');
const use = (r, n, s, pl, wd = 1, rx = 0) => { const a = partAt(n, s); return r.part('b', n, [a[0] * wd, a[1], a[2] * wd], pl, { s: [s * wd, s, s * wd], r: [rx, 0, 0] }); };
// Kuppel-Rumpf mit zwei runden Augen
const DOME = pl => ({ ...pl, 5: [new THREE.Color('#15121c'), new THREE.Color('#15121c'), 0, 1] });
const dome = (r, s, pl, col) => { use(r, 'lBody', s, DOME(pl)); for (const x of [-1, 1]) r.sph('b', 0.07 * s, [0.2 * s * x, 0.575 * s, 0.235 * s], col, { glow: 2.3 }); return r; };
// Beinpaar: Teil hängt am Drehpunkt seines Modells; ohne eigenes rechtes Teil wird das linke gespiegelt
const legs = (L, R, s, pl, o = {}) => [1, -1].map(side => ({ k: 'leg', amp: o.amp || 0.5, ph: (side > 0 ? 0 : PI) + (o.ph || 0), pos: () => { const a = partAt(side < 0 && R || L, s), m = side < 0 && !R; return [(m ? -a[0] : a[0]) * (o.wd || 1) + (o.x || 0) * side, a[1], a[2] * (o.wd || 1) + (o.z || 0)]; },
  geo: r => r.part('b', side < 0 && R || L, [0, 0, 0], pl, { s: [(side < 0 && !R ? -s : s) * (o.wd || 1), s, s * (o.wd || 1)], r: [0, (o.ry || 0) * side, 0] }) }));

// Bauplan je Typ: main(r) baut den starren Rumpf (Boden = 0); parts = bewegte Teile; y = Schwebehöhe, c = Mitte, h = Oberkante über y
const DEF = {
  swirl: { y: 0.85, sc: 1.25, c: 0.1, h: 0.3, main: r => r.part('b', 'disc', [0, 0, 0], HIVE, { s: 0.125 }).sph('b', 0.15, [0, 0.08, 0], '#2a2140', { s: [1, 0.8, 1] }).sph('b', 0.075, [0, 0.09, 0.12], EYE, { glow: 2.4 }).sph('b', 0.1, [0, -0.06, 0], '#c48aff', { glow: 1.6, s: [1, 0.5, 1] }),
    parts: [{ k: 'rotor', pos: [0, 0.24, 0], sp: 30, geo: r => r.box('b', 0.72, 0.02, 0.08, [0, 0, 0], ST).box('b', 0.08, 0.02, 0.72, [0, 0, 0], ST).cyl('b', 0.04, 0.05, 0.1, [0, -0.03, 0], DK) }] },
  runner: { y: 0, sc: 1.2, c: 0.45, h: 0.8, main: r => { use(r, 'rBody', 0.78, RUST).cyl('b', 0.02, 0.025, 0.26, [0.13, 0.86, -0.08], DK, { r: [-0.3, 0, 0] }).sph('b', 0.03, [0.13, 0.99, -0.12], EYE, { glow: 2 }); }, parts: legs('rLeg', null, 0.78, RUST) },
  armor: { y: 0, sc: 1.1, c: 0.35, h: 0.75, main: r => r.part('b', 'tank', [0, 0, 0], ARM, { s: 0.68, r: [0, H, 0] }).box('b', 0.86, 0.2, 0.07, [0, 0.24, 0.76], ST, { r: [-0.35, 0, 0] }).box('b', 0.3, 0.05, 0.05, [0, 0.36, 0.72], EYE, { glow: 2.2 }).box('b', 0.07, 0.24, 0.9, [0.5, 0.26, 0], ST).box('b', 0.07, 0.24, 0.9, [-0.5, 0.26, 0], ST), parts: [] },
  colossus: { y: 0, sc: 1.1, c: 0.9, h: 1.85, main: r => { dome(r, 1.62, HEAVY, EYE); use(r, 'lGun', 1.62, HEAVY); r.cyl('b', 0.09, 0.12, 0.5, [0.32, 1.35, -0.62], DK).cyl('b', 0.09, 0.12, 0.5, [-0.32, 1.35, -0.62], DK).sph('b', 0.07, [0.32, 1.6, -0.62], '#ff8a3a', { glow: 1.8 }).sph('b', 0.07, [-0.32, 1.6, -0.62], '#ff8a3a', { glow: 1.8 }); }, parts: legs('lLeg', null, 1.62, HEAVY, { amp: 0.42 }) },
  phantom: { y: 0, sc: 1.15, c: 0.75, h: 1.4, ghost: true, main: r => { use(r, 'gBody', 1.42, SHADE); for (const n of ['gArmL', 'gArmR']) r.part('b', n, partAt(n, 1.42), SHADE, { s: 1.42, r: [0.55, 0, 0] }); r.box('b', 0.13, 0.045, 0.05, [0.02, 1.13, 0.05], EYE, { glow: 2.6 }); }, parts: legs('gLegL', 'gLegR', 1.42, SHADE, { amp: 0.6 }) },
  glider: { y: 2.3, sc: 1.2, c: 0.15, h: 0.4, bank: true, main: r => r.part('b', 'jet', [0, 0, 0], JET, { s: 0.38 }).sph('b', 0.1, [0.13, 0.02, -0.46], '#ff9a3d', { glow: 2.4, s: [1, 1, 1.8] }).sph('b', 0.1, [-0.13, 0.02, -0.46], '#ff9a3d', { glow: 2.4, s: [1, 1, 1.8] }).box('b', 0.16, 0.04, 0.05, [0, -0.03, 0.55], EYE, { glow: 2.2 }), parts: [] },
  mender: { y: 0.5, sc: 1.15, c: 0.45, h: 0.9, main: r => { dome(r, 0.98, MED, GRN); r.cyl('b', 0.2, 0.08, 0.2, [0, 0.1, 0], DK).sph('b', 0.09, [0, -0.02, 0], GRN, { glow: 2.2 }).box('b', 0.09, 0.3, 0.09, [0, 0.98, -0.05], GRN, { glow: 1.8 }).box('b', 0.3, 0.09, 0.09, [0, 0.98, -0.05], GRN, { glow: 1.8 }); },
    parts: [{ k: 'rotor', pos: [0, 0.45, 0], sp: 3, geo: r => r.tor('b', 0.62, 0.03, [0, 0, 0], GRN, { r: Zr }).box('b', 0.12, 0.12, 0.12, [0.62, 0, 0], WH).box('b', 0.12, 0.12, 0.12, [-0.62, 0, 0], WH).sph('b', 0.06, [0.72, 0, 0], GRN, { glow: 2 }).sph('b', 0.06, [-0.72, 0, 0], GRN, { glow: 2 }) }] },
  jammer: { y: 0, sc: 1.1, c: 0.5, h: 1.35, main: r => { use(r, 'rBody', 0.88, JAM).box('b', 0.34, 0.3, 0.26, [0, 0.56, -0.36], DK).box('b', 0.36, 0.06, 0.28, [0, 0.62, -0.36], YE).cyl('b', 0.04, 0.05, 0.42, [0, 1.02, -0.05], ST); }, parts: [...legs('rLeg', null, 0.88, JAM),
    { k: 'rotor', pos: [0, 1.22, -0.05], sp: 4, geo: r => r.cyl('b', 0.4, 0.08, 0.16, [0, 0.04, 0.12], YE, { r: [H - 0.5, 0, 0], seg: 12 }).cyl('b', 0.36, 0.06, 0.02, [0, 0.1, 0.2], DK, { r: [H - 0.5, 0, 0], seg: 12 }).sph('b', 0.08, [0, 0.15, 0.3], YE, { glow: 2.4 }) }] },
  centurion: { y: 0, c: 1.0, h: 1.95, main: r => { use(r, 'sBody', 1.85, GOLD, 1.4); use(r, 'sArmL', 1.85, GOLD, 1.4, -0.5); use(r, 'sArmR', 1.85, GOLD, 1.4, -0.35);
      r.box('b', 0.07, 0.2, 0.5, [0.02, 1.9, -0.12], '#d8342c').box('b', 0.24, 0.06, 0.05, [0.02, 1.7, 0.04], EYE, { glow: 2.6 }).box('b', 0.62, 0.9, 0.09, [0.56, 0.98, 0.62], GO).box('b', 0.5, 0.78, 0.09, [0.56, 0.98, 0.64], '#5a2030').box('b', 0.1, 0.5, 0.1, [0.56, 0.98, 0.67], '#6ad0ff', { glow: 1.7 })
        .cyl('b', 0.04, 0.04, 1.7, [-0.66, 1.0, 0.55], DK, { r: [0.25, 0, 0] }).cone('b', 0.1, 0.36, [-0.66, 1.98, 0.8], ST, { r: [0.25, 0, 0] }).sph('b', 0.06, [-0.66, 1.78, 0.75], '#6ad0ff', { glow: 2 }); }, parts: legs('sLegL', 'sLegR', 1.85, GOLD, { amp: 0.55, wd: 1.4 }) },
  brood: { y: 0, sc: 0.85, c: 0.75, h: 1.3, main: r => { r.part('b', 'disc', [0, 0.72, 0], HIVE, { s: 0.36 }).sph('b', 0.62, [0, 0.8, -0.05], '#2a2140', { s: [1, 0.6, 1] }).sph('b', 0.3, [0, 0.6, 0], '#c48aff', { glow: 1.3, s: [1, 0.5, 1] }).box('b', 0.4, 0.26, 0.24, [0, 0.76, 0.84], '#3a2c5c').box('b', 0.3, 0.09, 0.05, [0, 0.78, 0.97], EYE, { glow: 2.4 });
      for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 0.5; r.sph('b', 0.17, [cos(a) * 0.46, 1.04, sin(a) * 0.46 - 0.05], '#b478ff', { glow: 1.5 }).tor('b', 0.17, 0.03, [cos(a) * 0.46, 1.0, sin(a) * 0.46 - 0.05], DK, { r: Zr }); } r.sph('b', 0.2, [0, 1.16, -0.05], '#d0a0ff', { glow: 1.6 }); },
    parts: [...legs('rLeg', null, 1.15, HIVE, { x: 0.12, z: 0.42, ry: -0.5 }), ...legs('rLeg', null, 1.15, HIVE, { x: 0.12, z: -0.42, ph: PI, ry: 0.5 })] },
};

function geoOf(fn) { const r = new Rig(); r.joint('b', 'root'); fn(r); r.bake(); const g = [r.merged(false), r.merged(true)]; r.dispose(); return g; }

// ───────── Bosse ─────────
const BRK = pal({ 0: ['#2b1a20', '#a08a88', 0, 1.2], 1: ['#6a1a14', '#ff6a2a'], 2: ['#5a1414', '#d03a2a'], 3: ['#5a1414', '#d03a2a'], 4: ['#5a1414', '#d03a2a'] }), BRR = pal({ 0: ['#3c1016', '#c23a30', 0, 1.25], 1: ['#8a5a08', '#ffc23a'], 2: ['#5a1414', '#d03a2a'], 3: ['#8a5a08', '#ffc23a'], 4: ['#8a5a08', '#ffc23a'] });
const LEV = pal({ 0: ['#1f1838', '#8878c0', 0, 1.2], 1: ['#5a2aa8', '#b98cff'], 2: ['#5a2aa8', '#b98cff'], 3: ['#5a2aa8', '#b98cff'], 4: ['#5a2aa8', '#b98cff'] });
function breaker() {
  const r = new Rig(), s = 4.3, A = n => partAt(n, s), T = A('bTorso'), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; r.joint('base', 'root', ...T); r.joint('torso', 'base'); r.joint('head', 'torso', ...sub(A('bHead'), T)); r.joint('vent', 'torso', 0, 0.95, 0.62);
  r.part('torso', 'bTorso', [0, 0, 0], BRR, { s }).part('head', 'bHead', [0, 0, 0], BRK, { s: s * 1.25 });
  for (const x of [-1, 1]) r.sph('head', 0.13, [x * 0.19 + 0.02, 0.24, 0.5], EYE, { glow: 2.6 }).box('head', 0.3, 0.09, 0.14, [x * 0.2, 0.42, 0.48], DK, { r: [0, 0, x * 0.35] })
    .cyl('torso', 0.17, 0.24, 1.2, [x * 0.55, 1.9, -0.85], DK, { r: [-0.2, 0, 0] }).tor('torso', 0.18, 0.05, [x * 0.55, 2.46, -0.97], '#ffc23a', { r: [H - 0.2, 0, 0] }).sph('torso', 0.13, [x * 0.55, 2.5, -0.98], '#ff7a2a', { glow: 2 });
  r.box('torso', 1.3, 1.1, 0.5, [0, 1.15, -0.95], DK).box('torso', 1.36, 0.12, 0.54, [0, 1.35, -0.95], '#ffc23a').box('torso', 0.92, 0.72, 0.16, [0, 0.95, 0.54], DK);
  for (let i = -1; i <= 1; i++) r.box('vent', 0.74, 0.1, 0.06, [0, i * 0.2, 0.02], '#ff5a1e', { glow: 2.3 });
  for (const [q, x, m] of [['R', -1, 'R'], ['L', 1, 'L']]) {
    const up = A('bUp' + m), lo = A('bLow' + m), lg = A('bLeg' + m);
    r.joint('arm' + q, 'torso', ...sub(up, T)); r.joint('fist' + q, 'arm' + q, ...sub(lo, up)); r.joint('leg' + q, 'base', ...sub(lg, T)); r.joint('shin' + q, 'leg' + q, 0, 0, 0);
    r.part('arm' + q, 'bUp' + m, [0, 0, 0], BRR, { s: s * 1.12 }).part('fist' + q, 'bLow' + m, [0, 0, 0], BRK, { s: s * 1.35 }).part('leg' + q, 'bLeg' + m, [0, 0, 0], BRR, { s: s * 1.05 });
    r.tor('fist' + q, 0.4, 0.09, [x * 0.42, -0.42, 0.18], '#ffc23a', { r: [H, 0, x * 0.5] }).cone('arm' + q, 0.16, 0.5, [x * 0.5, 0.42, 0], ST, { r: [0, 0, -x * 0.5] });
    // eigene schwere Stampf-Füße statt der dünnen Spitzen der Vorlage
    r.joint('foot' + q, 'shin' + q, 0, -1.15, 0.1); r.cyl('foot' + q, 0.24, 0.32, 0.72, [0, -0.36, 0], DK).tor('foot' + q, 0.3, 0.06, [0, -0.3, 0], '#ffc23a', { r: Zr }).box('foot' + q, 0.86, 0.3, 1.15, [0, -0.84, 0.16], '#7a2420').box('foot' + q, 0.94, 0.12, 1.24, [0, -0.94, 0.16], DK); for (const t of [-1, 0, 1]) r.box('foot' + q, 0.22, 0.24, 0.26, [t * 0.28, -0.86, 0.8], ST);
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
  const r = new Rig(); r.joint('hull', 'root', 0, 4.0, 0); r.joint('ring1', 'hull', 0, 0.1, 1.5); r.joint('ring2', 'hull', 0, 0.2, -1.3); r.joint('eye', 'hull', 0, -0.62, 0.9); r.joint('eng', 'hull', 0, 0.2, -3.0);
  r.part('hull', 'ship', [0, 0, -1.25], LEV, { s: [1.75, 1.6, 1.68] });
  for (let i = 0; i < 6; i++) for (const x of [-1, 1]) r.box('hull', 0.06, 0.1, 0.26, [x * (0.5 + (i < 3 ? 0.12 : 0)), 0.16, -0.6 + i * 0.6], '#d8b8ff', { glow: 2.2 });
  for (const x of [-1, 1]) r.wedge('hull', 0.12, 0.9, 1.3, [x * 1.75, 0.3, -1.9], '#4a3488').box('hull', 0.07, 0.07, 1.0, [x * 1.76, 0.6, -2.0], '#d8b8ff', { glow: 2 });
  r.tor('ring1', 1.75, 0.09, [0, 0, 0], VI, { glow: 1.4 }).tor('ring2', 2.05, 0.09, [0, 0, 0], VI, { glow: 1.4 });
  for (let i = 0; i < 4; i++) for (const [k, R] of [['ring1', 1.75], ['ring2', 2.05]]) r.box(k, 0.34, 0.34, 0.4, [cos(i * H) * R, sin(i * H) * R, 0], '#3a2c5c', { r: [0, 0, i * H] }).box(k, 0.12, 0.36, 0.42, [cos(i * H) * R, sin(i * H) * R, 0], GO, { r: [0, 0, i * H] });
  r.sph('eye', 0.5, [0, 0, 0], '#2a2140').tor('eye', 0.42, 0.08, [0, -0.2, 0.14], GO, { r: [H - 0.6, 0, 0] }).sph('eye', 0.34, [0, -0.2, 0.16], EYE, { glow: 2.6 });
  for (const x of [-0.6, 0.6]) r.cyl('eng', 0.36, 0.28, 0.5, [x, 0, 0], DK, { r: Zr }).sph('eng', 0.28, [x, 0, -0.26], '#6ab8ff', { glow: 2.4, s: [1, 1, 1.6] });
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
    const ghostMat = MAT.cloak;
    const mk = (geo, mat, cap) => { const m = new THREE.InstancedMesh(geo, mat, cap); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, C.set('#fff')); m.instanceColor.setUsage(THREE.DynamicDrawUsage); scene.add(m); return m; };
    for (const id in DEF) {
      const d = DEF[id], cap = id === 'swirl' || id === 'runner' ? 420 : id === 'glider' || id === 'armor' ? 260 : 140, [gb, gg] = geoOf(d.main);
      const T = this.types[id] = { d, cap, body: mk(gb, d.ghost ? ghostMat : MAT.body, cap), glow: gg ? mk(gg, MAT.glow, cap) : null, parts: [] };
      for (const p of d.parts) { const [pb, pg] = geoOf(p.geo); T.parts.push({ p, pos: typeof p.pos === 'function' ? p.pos() : p.pos, body: pb ? mk(pb, MAT.body, cap) : null, glow: pg ? mk(pg, MAT.glow, cap) : null }); }
    }
    this.mk = mk;
    // Lebensbalken, Schilde, Schatten
    const pg = new THREE.PlaneGeometry(1, 1); pg.translate(0.5, 0, 0);
    this.bars = mk(pg, new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }), 900); this.bars.renderOrder = 9;
    this.shields = mk(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }), 80); this.shields.renderOrder = 6;
    const sg = new THREE.CircleGeometry(1, 20); sg.rotateX(-H);
    this.shadows = mk(sg, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }), 700); this.shadows.renderOrder = 1;
    this.height = {}; for (const id in ENEMIES) this.height[id] = DEF[id] ? DEF[id].y + DEF[id].h * (DEF[id].sc || 1) : BOSS[id][2];
  }
  // Mittelpunkt eines Gegners in der Welt (für Geschosse und Effekte)
  center(e, out) { const d = DEF[e.type]; out.set(e.x, d ? d.y + d.c * (d.sc || 1) : BOSS[e.type][2] * 0.6, e.y); return out; }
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
        const sc = (d.sc || 1) * grow * (e.hitT > 0 ? 1.12 : 1), y = d.y + bob;
        B.makeRotationY(H - e.a); if (e.stun > 0) { L.makeRotationZ(0.3); B.multiply(L); } if (d.bank) { L.makeRotationZ(sin(t * 2.2 + e.id) * 0.28); B.multiply(L); } B.scale(S.set(sc, sc, sc)); B.setPosition(e.x, y, e.y);
        const f = e.hitT > 0 ? 2.6 : 1; C.setRGB(f, f, f); if (e.burn > 0 && e.hitT <= 0) C.setRGB(1.7, 0.85, 0.5); if (e.stun > 0) C.setRGB(0.6, 0.85, 1.7); if (e.healT > 0) { e.healT -= dt; C.setRGB(0.8, 1.8, 0.9); } if (d.ghost && e.revealed) C.setRGB(2.4, 2.4, 2.4);
        T.body.setMatrixAt(n, B); T.body.setColorAt(n, C); if (T.glow) { T.glow.setMatrixAt(n, B); T.glow.setColorAt(n, C); }
        for (const P of T.parts) {
          const p = P.p;
          {
            if (p.k === 'rotor') L.makeRotationY(t * p.sp + e.id); else L.makeRotationX(e.stun > 0 ? 0 : sin(e.d * 3.2 / Math.max(1, d.c) + e.id + p.ph) * p.amp);
            L.setPosition(P.pos[0], P.pos[1], P.pos[2]);
            M.multiplyMatrices(B, L); const idx = n;
            if (P.body) { P.body.setMatrixAt(idx, M); P.body.setColorAt(idx, C); } if (P.glow) { P.glow.setMatrixAt(idx, M); P.glow.setColorAt(idx, C); }
          }
        }
      }
      // Schatten
      if (nsh < 700) { const r = e.def.r * (e.fly ? 0.8 : 1.2); M.makeScale(r, 1, r); M.setPosition(e.x, 0.03, e.y); this.shadows.setMatrixAt(nsh++, M); }
      if (e.markT > 0 && nb < 890) { const y = this.height[e.type] + 0.62; for (const [w, h, c] of [[0.42, 0.42, 0], [0.28, 0.28, 1]]) { M.compose(V.set(e.x, y, e.y), MQ.copy(camQuat).multiply(ROT45), S.set(w, h, 1)); this.bars.setMatrixAt(nb, M); this.bars.setColorAt(nb++, c ? C.setRGB(1, 0.3, 0.7) : C.setRGB(0.12, 0.02, 0.08)); } } // Zielmarkierung
      // Schild
      const d0 = DEF[e.type];
      if ((e.shield > 0 || e.inv) && ns < 80) { const r = e.def.r * (e.boss ? 2.4 : 1.9); M.makeScale(r, r, r); M.setPosition(e.x, e.boss ? this.height[e.type] * 0.55 + 0.1 : d0.y + d0.c, e.y); this.shields.setMatrixAt(ns, M); this.shields.setColorAt(ns++, e.inv ? C.setRGB(1.6, 1.4, 0.6) : C.setRGB(0.3, 0.9, 1.4)); }
      // Lebensbalken (nur wenn beschädigt, Bosse haben eine eigene Leiste im HUD)
      if (!e.boss && (e.hp < e.max || e.shield > 0) && nb < 896) {
        const w = 0.5 + e.def.r * 0.9, hy = this.height[e.type] + 0.4, fr = clamp01(e.hp / e.max);
        V.set(-w / 2, 0, 0).applyQuaternion(camQuat); const ox = V.x, oy = V.y, oz = V.z;
        M.compose(V.set(e.x + ox, hy + oy, e.y + oz), camQuat, S.set(w, 0.13, 1)); this.bars.setMatrixAt(nb, M); this.bars.setColorAt(nb++, C.setRGB(0.05, 0.05, 0.08));
        M.compose(V.set(e.x + ox, hy + oy, e.y + oz), camQuat, S.set(Math.max(0.001, w * fr), 0.09, 1)); this.bars.setMatrixAt(nb, M); this.bars.setColorAt(nb++, C.setRGB(1 - fr * 0.8, 0.25 + fr * 0.7, 0.2));
        if (e.shield > 0) { M.compose(V.set(e.x + ox, hy + oy + 0.13, e.y + oz), camQuat, S.set(w * clamp01(e.shield / e.shieldMax), 0.07, 1)); this.bars.setMatrixAt(nb, M); this.bars.setColorAt(nb++, C.setRGB(0.3, 0.85, 1)); }
      }
    }
    for (const id in this.types) {
      const T = this.types[id];
      for (const m of [T.body, T.glow]) if (m) { m.count = T.n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
      for (const P of T.parts) for (const m of [P.body, P.glow]) if (m) { m.count = T.n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    }
    for (const [m, n] of [[this.bars, nb], [this.shields, ns], [this.shadows, nsh]]) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    for (const [id, b] of this.bosses) if (!alive.has(id)) { b.rig.dispose(); this.bosses.delete(id); }
  }
  dispose() { for (const [, b] of this.bosses) b.rig.dispose(); this.bosses.clear(); }
}

// Einzelmodell für Codex und Menü
export function enemyModel(type) {
  if (BOSS[type]) { const r = BOSS[type][0](); r.root.scale.setScalar(type === 'breaker' ? 0.52 : 0.42); return { root: r.root, tick: (t) => { r.reset(); BOSS[type][1](r, { stun: 0, speed: 0.7, spMul: 1, b: { phase: 1 } }, t, { dt: 0.016 }); }, dispose: () => r.dispose() }; }
  const d = DEF[type], g = new THREE.Group(), geos = [], add = (fn) => { const [b, gl] = geoOf(fn), o = new THREE.Group(); if (b) { o.add(new THREE.Mesh(b, MAT.body)); geos.push(b); } if (gl) { o.add(new THREE.Mesh(gl, MAT.glow)); geos.push(gl); } return o; };
  const body = add(d.main); const hv = Math.min(d.y, 0.7); body.position.y = hv; g.add(body); const parts = [];
  for (const p of d.parts) { const o = add(p.geo); o.position.set(...(typeof p.pos === 'function' ? p.pos() : p.pos)); body.add(o); parts.push([p, o]); }
  g.scale.setScalar(d.h > 1.2 ? 1.25 : 1.75);
  return { root: g, tick: (t) => { body.position.y = hv + (hv ? sin(t * 3) * 0.05 : 0); if (d.bank) body.rotation.z = sin(t * 1.6) * 0.25; for (const [p, o] of parts) if (p.k === 'rotor') o.rotation.y = t * p.sp; else o.rotation.x = sin(t * 5 + p.ph) * p.amp; }, dispose: () => geos.forEach(x => x.dispose()) };
}

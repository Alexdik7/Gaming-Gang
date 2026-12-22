// Baupläne und Animationen der Roboter. Körper aus fertigen Bauteilen (`r.part`, assets/parts.bin), eingesetzt in ein eigenes
// Gelenk-Rig je Roboter; dazu eigene Bauteile je Upgrade-Stufe
// (Module fahren beim Kauf sichtbar aus), eigene Bewegungen. Neuer Roboter = Eintrag in BLUEPRINTS.
import { Rig, pal, ease, clamp01, lerp } from './build.js';

const PI = Math.PI, H = PI / 2, sin = Math.sin, cos = Math.cos;
const W = '#eef4ff', DK = '#273049', MID = '#5d6c96', YE = '#ffd23f', RE = '#ff5a4e', CY = '#3fe0ff', MG = '#ff4fd8', OR = '#ff9a3d', GR = '#59f08a', CR = '#f6f0df', BL = '#6ab8ff', RU = '#b0683a';
const Z = [H, 0, 0]; // Zylinder entlang der Z-Achse

// ───────────────────────── FLITZ (Scout) ─────────────────────────
const FL = pal({ 0: ['#26304f', '#ffffff', 0, 1.7], 1: ['#0a5f8f', '#35d4ff'], 5: ['#0a5f8f', '#5fe8ff', 1.5] });
const FD = pal({ 0: ['#161c30', '#7f90bd'], 1: ['#0a5f8f', '#35d4ff'], 5: ['#0a5f8f', CY, 1.6] });
const YEL = pal({ 0: ['#2a2f45', '#d9e2f5'], 1: ['#8a5a00', YE], 2: ['#8a5a00', YE], 3: ['#8a5a00', YE], 4: ['#8a5a00', YE] });
const RED = pal({ 0: ['#20263c', '#c3cde6'], 1: ['#7a1420', RE], 2: ['#7a1420', RE], 3: ['#7a1420', RE], 4: ['#7a1420', RE] });
const MAG = pal({ 0: ['#20263c', '#dfe6fa'], 1: ['#7a1460', MG], 2: ['#7a1460', MG], 3: ['#7a1460', MG], 4: ['#7a1460', MG] });
const CYA = pal({ 0: ['#20263c', '#dfe6fa'], 1: ['#0a5f8f', CY], 2: ['#0a5f8f', CY], 3: ['#0a5f8f', CY], 4: ['#0a5f8f', CY] });

function flitz(r, [A, B, C]) {
  r.joint('base', 'root', 0, 0.78, 0); r.joint('torso', 'base', 0, 0.12, 0); r.joint('head', 'torso', 0, 0.68, 0.02);
  for (const [s, x] of [['R', -1], ['L', 1]]) {
    r.joint('arm' + s, 'torso', 0.36 * x, 0.5, 0); r.joint('fore' + s, 'arm' + s, 0, -0.29, 0.02); r.joint('muzzle' + s, 'fore' + s, 0, 0, 0.8);
    r.joint('leg' + s, 'base', 0.22 * x, 0, 0); r.joint('shin' + s, 'leg' + s, 0, -0.34, 0.01); r.joint('foot' + s, 'shin' + s, 0, -0.21, -0.04);
    r.part('leg' + s, 'kLeg', [0, 0, 0], FL, { s: [1.5 * x, 1.5, 1.7] }).part('shin' + s, 'kShin', [0, 0, 0], FL, { s: [1.5 * x, 1.5, 1.7] }).part('foot' + s, 'kFoot', [0, 0, 0], FD, { s: [2.1 * x, 1.5, 1.5] });
    r.part('arm' + s, x < 0 ? 'kArmR' : 'kArmL', [0, 0, 0], FL, { s: 1.2, r: [0, 0, -H * x] });
  }
  r.part('base', 'kHips', [0, -0.12, 0], FD, { s: 1.15 }).part('torso', 'kTorso', [0, 0, 0], FL, { s: [1.18, 1.06, 1.15] }).part('head', 'kHead', [0, 0, 0], FL, { s: 0.8 });
  r.sph('torso', C >= 5 ? 0.04 : 0.075, [0, 0.3, 0.265], CY, { glow: 1.6 });
  r.part('foreR', 'kGun', [0, 0, 0], FL, { s: 1.22, r: [0, H, 0] }).tor('foreR', 0.155, 0.022, [0, 0, 0.74], CY, { glow: 1.6 });
  if (A >= 3) { r.mod('a3', 'foreL', 0, 0, 0, [0, 0, -0.5]); r.part('a3', 'kGun', [0, 0, 0], FL, { s: [-1.22, 1.22, 1.22], r: [0, -H, 0] }).tor('a3', 0.155, 0.022, [0, 0, 0.74], YE, { glow: 1.6 }); }
  else r.part('foreL', 'kHand', [0, 0, 0], FL, { s: 1.2, r: [0, -H, 0] });
  // Pfad A – Schussfolge (Gelb)
  if (A >= 1) { r.mod('a1', 'head', -0.42, 0.42, 0.12, [-0.3, 0, 0]); r.cyl('a1', 0.085, 0.085, 0.34, [0, 0, 0.06], DK, { r: Z }).cyl('a1', 0.1, 0.1, 0.06, [0, 0, 0.22], YE, { r: Z }).sph('a1', 0.075, [0, 0, 0.24], YE, { glow: 1.7 }).box('a1', 0.12, 0.09, 0.14, [0.07, 0, 0], YE); }
  if (A >= 2) { r.mod('a2', 'foreR', 0, -0.27, 0.3, [0, -0.4, 0]); r.cyl('a2', 0.16, 0.16, 0.18, [0, 0, 0], YE, { r: [0, 0, H], seg: 12 }).cyl('a2', 0.07, 0.07, 0.22, [0, 0, 0], DK, { r: [0, 0, H] }); for (let i = 0; i < 6; i++) r.box('a2', 0.2, 0.05, 0.05, [0, sin(i * PI / 3) * 0.15, cos(i * PI / 3) * 0.15], DK, { r: [-i * PI / 3, 0, 0] }); }
  if (A >= 4) for (const s of ['R', 'L']) { const n = r.mod('a4' + s, 'muzzle' + s, 0, 0, 0, [0, 0, -0.4]); r.part(n, 'gatling', [0, 0, 0.1], YEL, { s: 0.46 }).tor(n, 0.17, 0.03, [0, 0, 0.12], YE); }
  if (A >= 5) { r.mod('a5', 'torso', 0, 0.42, -0.26, [0, 0, -0.5]); for (const x of [-1, 1]) r.part('a5', 'mWing', [0.24 * x, 0.2, -0.02], YEL, { s: [1.5 * x, 1.35, 1.35], r: [0.45, 1.0 * x, 0.35 * x] }).cyl('a5', 0.1, 0.13, 0.24, [0.17 * x, -0.16, -0.12], DK, { r: [0.4, 0, 0] }).sph('a5', 0.09, [0.17 * x, -0.3, -0.18], YE, { glow: 1.8 }); }
  // Pfad B – Durchschlag (Rot)
  if (B >= 1) { r.mod('b1', 'foreR', 0, 0, 0.56, [0, 0, 0.4]); r.cyl('b1', 0.2, 0.2, 0.16, [0, 0, 0], RE, { r: Z, seg: 12 }).cyl('b1', 0.215, 0.215, 0.04, [0, 0, 0.08], DK, { r: Z, seg: 12 }).box('b1', 0.1, 0.12, 0.42, [0, 0.21, -0.18], RE); }
  if (B >= 2) { r.mod('b2', 'muzzleR', 0, 0, 0, [0, 0, -0.4]); r.part('b2', 'barrel', [0, 0, 0.28], RED, { s: [1.5, 1.5, 0.8] }).cone('b2', 0.11, 0.24, [0, 0, 0.74], RE, { r: Z, glow: 1.2 }); }
  if (B >= 3) { r.mod('b3', 'foreR', 0, -0.26, 0.3, [0, -0.4, 0]); r.cyl('b3', 0.13, 0.13, 0.34, [0, 0, 0], DK, { r: Z, seg: 12 }).cyl('b3', 0.07, 0.07, 0.42, [0, 0, 0], RE, { r: Z }).cyl('b3', 0.145, 0.145, 0.05, [0, 0, 0.12], RE, { r: Z, seg: 12 });
    r.mod('b3c', 'torso', 0, 0.42, 0.22, [0, 0, 0.4]); r.box('b3c', 0.6, 0.14, 0.14, [0, 0.06, 0], RE).box('b3c', 0.2, 0.26, 0.1, [0, -0.08, 0.04], RE); for (const x of [-1, 1]) r.box('b3c', 0.2, 0.24, 0.34, [0.42 * x, 0.12, -0.2], RE); }
  if (B >= 4) { r.mod('b4', 'torso', 0, 0.42, -0.36, [0, -0.3, -0.4]); for (const x of [-1, 1]) r.cyl('b4', 0.13, 0.13, 0.46, [0.18 * x, 0, 0], MG, { glow: 1.25, seg: 12 }).cyl('b4', 0.155, 0.155, 0.1, [0.18 * x, 0.25, 0], DK, { seg: 12 }).cyl('b4', 0.155, 0.155, 0.1, [0.18 * x, -0.25, 0], DK, { seg: 12 }); r.box('b4', 0.42, 0.12, 0.16, [0, 0, 0.1], DK); }
  if (B >= 5) {
    r.mod('b5', 'torso', -0.6, 0.86, -0.12, [0, 0.6, -0.4]); r.joint('muzzleB', 'b5', 0, 0.06, 1.05);
    r.part('b5', 'gunR', [0, 0, 0.24], MAG, { s: [2, 1.7, 1.9], r: [0, PI, 0] }).cyl('b5', 0.1, 0.13, 0.5, [0, 0.06, 0.78], DK, { r: Z, seg: 12 }).sph('b5', 0.09, [0, 0.06, 1.02], MG, { glow: 1.8 }).box('b5', 0.16, 0.34, 0.24, [0.12, -0.24, 0], DK);
    for (let i = 0; i < 3; i++) r.tor('b5', 0.17, 0.03, [0, 0.06, 0.62 + i * 0.16], MG, { glow: 1.6 });
  }
  // Pfad C – Spezial (Cyan)
  if (C >= 1) { r.mod('c1', 'head', 0, 0.42, 0, [0, 0.4, 0]); for (const x of [-1, 1]) r.cyl('c1', 0.19, 0.22, 0.1, [0.4 * x, -0.02, 0], CY, { r: [0, 0, -H * x], seg: 12 }).sph('c1', 0.09, [0.46 * x, -0.02, 0], CY, { glow: 1.7 }).box('c1', 0.05, 0.42, 0.12, [0.42 * x, 0.3, -0.08], W, { r: [-0.25, 0, -0.12 * x] }).box('c1', 0.055, 0.1, 0.13, [0.445 * x, 0.5, -0.13], CY, { glow: 1.6, r: [-0.25, 0, -0.12 * x] }); }
  if (C >= 2) { r.mod('c2', 'base', 0, 0.02, 0, [0, -0.3, 0]); r.tor('c2', 0.5, 0.04, [0, 0, 0], CY, { r: Z, glow: 1.6 }); for (let i = 0; i < 4; i++) r.box('c2', 0.15, 0.15, 0.15, [cos(i * H) * 0.5, 0, sin(i * H) * 0.5], W); }
  if (C >= 3) { r.mod('c3', 'torso', 0, 0.62, 0, [0, 0.4, 0]); for (const x of [-1, 1]) r.box('c3', 0.32, 0.12, 0.4, [0.5 * x, 0, 0], W).box('c3', 0.34, 0.05, 0.3, [0.5 * x, -0.03, 0], CY).cone('c3', 0.13, 0.28, [0.5 * x, 0.2, 0], CY, { glow: 1.5 }); }
  if (C >= 4) { r.mod('c4', 'torso', 0, 0.5, -0.3, [0, 0, -0.4]); r.box('c4', 0.62, 0.4, 0.22, [0, -0.02, 0], FD[0][1]).box('c4', 0.5, 0.08, 0.24, [0, 0.06, -0.01], CY, { glow: 1.4 }); for (const x of [-1, 1]) r.cyl('c4', 0.05, 0.07, 0.5, [0.36 * x, 0.32, -0.04], W, { r: [-0.2, 0, -0.35 * x] }).sph('c4', 0.09, [0.45 * x, 0.6, -0.1], CY, { glow: 1.8 }); }
  if (C >= 5) { r.mod('c5', 'head', 0, 0.78, -0.04, [0, 0.4, 0]); for (const [z, h] of [[0.18, 0.2], [0, 0.32], [-0.2, 0.42]]) r.box('c5', 0.06, h, 0.2, [0, h * 0.3, z], CY, { glow: 1.6, r: [-0.45, 0, 0] }); r.mod('c5c', 'torso', 0, 0.32, 0.27, [0, 0, 0.3]); r.sph('c5c', 0.13, [0, 0, 0], CY, { glow: 1.9 }).tor('c5c', 0.17, 0.035, [0, 0, 0.02], W); }
  return r.bake();
}
function flitzAnim(r, s) {
  const j = r.j, t = s.t, f = s.fold, al = s.alert * (1 - f), wk = s.walk;
  j.base.position.y += sin(t * 2.3) * 0.025 * (1 - f) - f * 0.3 + ease.bump(s.up) * 0.4 - s.land * 0.12;
  j.torso.rotation.x = sin(t * 1.15) * 0.04 + f * 0.95 + s.stun * 0.25 + s.land * 0.2;
  j.torso.rotation.y = sin(t * 0.6) * 0.12 * (1 - al) + (s.up >= 0 ? ease.inOut(s.up) * PI * 2 : 0);
  j.torso.rotation.z = s.stun * sin(t * 38) * 0.03;
  j.head.rotation.y = sin(t * 0.8 + 1) * 0.5 * (1 - al); j.head.rotation.x = f * 0.7 + s.stun * 0.5 - al * 0.05;
  for (const [sd, x, ph] of [['R', -1, 0], ['L', 1, PI]]) {
    const leg = j['leg' + sd], shin = j['shin' + sd], foot = j['foot' + sd], w = sin(t * 11 + ph) * wk;
    leg.rotation.x = -0.16 - f * 1.2 + w * 0.75 - s.land * 0.4 + sin(t * 2.3) * 0.02; shin.rotation.x = 0.3 + f * 1.9 + Math.max(0, -w) * 0.9 + s.land * 0.7; foot.rotation.x = -0.14 - f * 0.7 - s.land * 0.3 + Math.max(0, w) * 0.3;
    leg.rotation.z = x * (0.1 + s.hyper * 0.12);
    const arm = j['arm' + sd], fore = j['fore' + sd], armed = sd === 'R' || r.j.a3, k = s.kick[sd === 'R' ? 0 : 1] || 0;
    if (armed) { arm.rotation.x = lerp(0.55 + sin(t * 1.3 + ph) * 0.06, -s.pitch, al) - k * 0.14 + f * 0.9 - wk * w * 0.4; fore.position.z -= k * 0.16; fore.rotation.x = -k * 0.1; arm.rotation.z = x * (0.08 - f * 0.2) + x * ease.bump(s.up) * 0.9; }
    else { arm.rotation.x = 0.75 + sin(t * 1.3) * 0.08 - al * 0.5 + f * 0.6 + wk * w * 0.5; arm.rotation.z = x * 0.12 + x * ease.bump(s.up) * 0.9; }
  }
  if (j.a2) j.a2.rotation.x = t * (2 + al * 14);
  if (j.a4R) j.a4R.rotation.z = j.a4L.rotation.z = t * (1 + al * 26);
  if (j.c2) j.c2.rotation.y = t * 3;
  if (j.b5) j.b5.position.z -= (s.kick[2] || 0) * 0.3;
  if (s.ab) { // Fähigkeiten: eigene Posen
    const k = s.abK, b = ease.bump(k);
    if (s.ab === 'hyperspeed' || s.ab === 'overdrive') { j.torso.rotation.x += 0.18; j.base.position.y -= 0.08; if (j.a5) j.a5.rotation.x = -0.5 - sin(t * 30) * 0.05; }
    if (s.ab === 'phase') { j.armR.rotation.z -= ease.bump(clamp01(k * 4)) * 1.1; j.armL.rotation.z += ease.bump(clamp01(k * 4)) * 1.1; j.torso.position.y += sin(t * 20) * 0.01; }
    if (s.ab === 'plasmaburst') { const c = clamp01(k / 0.45), rc = clamp01((k - 0.45) / 0.2); j.torso.rotation.x -= c * 0.2 - ease.bump(rc) * 0.35; j.base.position.y -= c * 0.15; j.legR.rotation.x -= c * 0.3; j.legL.rotation.x += c * 0.25; }
    void b;
  }
}

// ───────────────────────── BOLLWERK (Heavy) ─────────────────────────
const BO = pal({ 0: ['#5a2408', '#ffab40'], 1: ['#5a3c00', YE], 2: ['#5a2408', '#ff9a2e'], 3: ['#141a2c', '#5a6890'], 5: ['#8a4a00', '#ffc45a', 1.6] });
const BD = pal({ 0: ['#141a2c', '#8b98bd'], 1: ['#7a4200', OR], 2: ['#141a2c', '#5a6890'], 3: ['#141a2c', '#5a6890'], 5: ['#8a4a00', '#ffc45a', 1.6] });
const HU = pal({ 0: ['#1a2136', '#8b98bd'], 2: ['#6a2c08', '#ffa238'] });
const TR = pal({ 0: ['#0f1422', '#4c5676'], 2: ['#0f1422', '#4c5676'] });

function bollwerk(r, [A, B, C]) {
  r.joint('base', 'root', 0, 0.52, 0); r.joint('torso', 'base', 0, 0.2, 0); r.joint('head', 'torso', 0, 0.92, 0.12);
  // Fahrwerk: echte Panzerwanne mit Kettengliedern
  r.part('base', 'hull', [0, -0.16, 0], HU, { s: [2.35, 1.9, 2.05] });
  for (const x of [-1, 1]) { r.part('base', 'track', [0.6 * x, -0.33, 0], TR, { s: [2.5 * x, 2.1, 2.05] }); for (let i = -2; i <= 2; i++) r.cyl('base', 0.13, 0.13, 0.1, [0.72 * x, -0.33, i * 0.33], MID, { r: [0, 0, H], seg: 12 }).cyl('base', 0.055, 0.055, 0.14, [0.72 * x, -0.33, i * 0.33], OR, { r: [0, 0, H] }); }
  r.cyl('base', 0.44, 0.52, 0.16, [0, 0.14, 0], DK, { seg: 12 });
  r.part('torso', 'mChest', [0, -0.06, 0], BO, { s: [2.1, 1.25, 1.6] }).part('torso', 'mHips', [0, -0.02, 0], BD, { s: [1.2, 0.7, 1.2] });
  r.part('head', 'hHead', [0, -0.06, 0.02], BD, { s: [0.62, 0.54, 0.62] });
  for (const x of [-1, 1]) r.cyl('torso', 0.07, 0.08, 0.44, [0.24 * x, 0.74, -0.52], DK).cyl('torso', 0.085, 0.085, 0.06, [0.24 * x, 0.96, -0.52], OR);
  for (const [s, x] of [['R', -1], ['L', 1]]) {
    const pod = r.joint('pod' + s, 'torso', 0.86 * x, 0.92, -0.05); r.joint('m' + s, pod, 0, 0, 0.5); r.joint('lid' + s, pod, 0, 0.26, 0.47);
    r.box(pod, 0.5, 0.5, 0.84, [0, 0, 0], OR).box(pod, 0.57, 0.57, 0.16, [0, 0, 0.38], DK).box(pod, 0.57, 0.12, 0.9, [0, -0.25, 0], DK).box(pod, 0.57, 0.12, 0.3, [0, 0.22, -0.16], DK).cyl(pod, 0.17, 0.2, 0.16, [0, 0, -0.46], DK, { r: Z, seg: 12 }).sph(pod, 0.1, [0, 0, -0.5], '#ffb040', { glow: 1.3 });
    for (const y of [-1, 1]) r.box(pod, 0.04, 0.1, 0.5, [0.26 * x, 0.1 * y, -0.06], W);
    for (const a of [-1, 1]) for (const b of [-1, 1]) r.cyl(pod, 0.095, 0.095, 0.04, [0.13 * a, 0.13 * b, 0.45], '#0a0d16', { r: Z }).tor(pod, 0.1, 0.018, [0.13 * a, 0.13 * b, 0.465], MID);
    r.box('lid' + s, 0.54, 0.54, 0.05, [0, -0.26, 0.02], DK).box('lid' + s, 0.4, 0.1, 0.06, [0, -0.26, 0.03], OR);
    r.cyl('torso', 0.17, 0.17, 0.26, [0.6 * x, 0.76, -0.05], DK, { r: [0, 0, H], seg: 12 });
    if (s === 'L' || C < 2) { const arm = r.joint('arm' + s, 'torso', 0.74 * x, 0.5, 0.1); r.part(arm, 'mArm', [0, 0, 0], BD, { s: [1.5 * x, 1.6, 1.6], r: [0, 0, -H * x] }).part(arm, 'mFore', [0, -0.3, 0.02], BO, { s: [1.35 * x, 1.7, 1.7], r: [0.5, -H * x, 0] }); }
    // Pfad A – Raketen
    if (A >= 1) { const n = r.mod('a1' + s, pod, 0, 0, 0, [0, 0, -0.3]); for (const a of [-1, 1]) for (const b of [-1, 1]) r.cone(n, 0.08, 0.2, [0.13 * a, 0.13 * b, 0.5], RE, { r: Z, glow: 1.1 }); r.box(n, 0.08, 0.4, 0.6, [0.28 * x, 0, -0.06], YE); }
    if (A >= 2) { const n = r.mod('a2' + s, pod, 0, 0.38, 0, [0, -0.3, 0]); r.box(n, 0.5, 0.24, 0.84, [0, 0, 0], OR).box(n, 0.57, 0.28, 0.14, [0, 0, 0.38], DK).box(n, 0.2, 0.06, 0.6, [0, 0.13, -0.06], YE); for (const a of [-1, 1]) r.cyl(n, 0.095, 0.095, 0.04, [0.13 * a, 0, 0.445], '#0a0d16', { r: Z }).cone(n, 0.08, 0.2, [0.13 * a, 0, 0.5], RE, { r: Z, glow: 1.1 }); }
    if (A >= 3) { const n = r.mod('a3' + s, pod, 0.4 * x, -0.02, 0.1, [-0.3 * x, 0, 0]); r.box(n, 0.2, 0.44, 0.6, [0, 0, 0], YE).box(n, 0.22, 0.48, 0.1, [0, 0, 0.26], DK); for (let i = -1; i <= 1; i++) r.cone(n, 0.06, 0.18, [0, i * 0.14, 0.38], RE, { r: Z, glow: 1.1 }); }
  }
  if (A >= 4) { r.mod('a4', 'torso', 0, 1.0, -0.62, [0, -0.6, 0]); r.box('a4', 0.84, 0.66, 0.42, [0, 0, 0], DK).box('a4', 0.88, 0.12, 0.46, [0, 0.16, 0], OR); for (let i = 0; i < 6; i++) r.cyl('a4', 0.1, 0.1, 0.12, [-0.26 + (i % 3) * 0.26, 0.35, -0.1 + (i / 3 | 0) * 0.2], MID).cone('a4', 0.075, 0.2, [-0.26 + (i % 3) * 0.26, 0.44, -0.1 + (i / 3 | 0) * 0.2], RE, { glow: 1.2 }); }
  if (A >= 5) { r.mod('a5', 'torso', 0, 1.32, -0.42, [0, -0.5, -0.5]); for (const x of [-1, 1]) { r.box('a5', 0.6, 0.78, 0.46, [0.9 * x, 0.12, 0], OR, { r: [-0.5, 0, 0.2 * x] }).box('a5', 0.65, 0.12, 0.5, [0.9 * x, 0.12, 0], YE, { r: [-0.5, 0, 0.2 * x] }).box('a5', 0.65, 0.1, 0.5, [0.84 * x, 0.4, 0.18], DK, { r: [-0.5, 0, 0.2 * x] }); for (let i = 0; i < 4; i++) r.cone('a5', 0.1, 0.26, [(0.76 + (i % 2) * 0.28) * x, 0.4 + (i > 1 ? 0.12 : -0.02), 0.2 + (i > 1 ? 0.2 : 0.02)], RE, { r: [-0.5 + H, 0, 0], glow: 1.3 }); } r.box('a5', 1.3, 0.16, 0.18, [0, -0.2, 0], DK); }
  // Pfad B – Kanone (sitzt in der Brust)
  if (B >= 1) {
    r.mod('cannon', 'torso', 0, 0.44, 0.6, [0, 0, -0.6]); r.joint('mC', 'cannon', 0, 0, B >= 4 ? 1.7 : B >= 2 ? 1.36 : 0.95);
    r.cyl('cannon', 0.27, 0.3, 0.2, [0, 0, -0.06], DK, { r: Z, seg: 12 }).tor('cannon', 0.27, 0.05, [0, 0, 0.05], RE).part('cannon', 'barrel', [0, 0, 0.42], RED, { s: [2.6, 2.6, 1.05] });
    if (B >= 2) { r.mod('b2', 'cannon', 0, 0, 0.84, [0, 0, -0.5]); r.cyl('b2', 0.115, 0.13, 0.5, [0, 0, 0.16], MID, { r: Z, seg: 12 }).box('b2', 0.36, 0.2, 0.18, [0, 0, 0.42], RE).box('b2', 0.4, 0.09, 0.08, [0, 0, 0.42], DK); }
    if (B >= 3) { r.mod('b3', 'cannon', 0, -0.3, 0.12, [0, -0.4, 0]); r.cyl('b3', 0.22, 0.22, 0.26, [0, 0, 0], RE, { r: [0, 0, H], seg: 12 }).cyl('b3', 0.1, 0.1, 0.32, [0, 0, 0], DK, { r: [0, 0, H] }); for (let i = 0; i < 3; i++) r.tor('b3', 0.19, 0.03, [0, 0.3, 0.3 + i * 0.2], BL, { glow: 1.7 }); }
    if (B >= 4) { r.mod('b4', 'cannon', 0, 0, 0.95, [0, 0, -0.8]); for (const y of [-1, 1]) r.box('b4', 0.13, 0.12, 1.4, [0, 0.19 * y, 0], W).box('b4', 0.17, 0.14, 0.2, [0, 0.19 * y, 0.62], RE); r.box('b4', 0.05, 0.2, 1.35, [0, 0, 0], RE, { glow: 1.5 }).box('b4', 0.3, 0.56, 0.12, [0, 0, -0.5], DK).box('b4', 0.3, 0.56, 0.12, [0, 0, 0.3], DK); }
    if (B >= 5) { r.mod('b5', 'cannon', 0, 0, 0.5, [0, 0, -0.3]); for (let i = 0; i < 4; i++) r.box('b5', 0.07, 0.36, 0.56, [cos(i * H + H / 2) * 0.36, sin(i * H + H / 2) * 0.36, 0], YE, { r: [0, 0, i * H + H / 2 + H] }); r.mod('b5s', 'torso', 0, 1.0, -0.62, [0, 0.4, 0]); r.box('b5s', 0.9, 0.2, 0.36, [0, -0.2, 0], DK); for (let i = -1; i <= 1; i++) r.cyl('b5s', 0.11, 0.11, 0.42, [i * 0.28, 0.08, 0], RE, { glow: 1.4, seg: 12 }).cyl('b5s', 0.135, 0.135, 0.09, [i * 0.28, 0.32, 0], DK, { seg: 12 }); }
  }
  // Pfad C – Brand
  if (C >= 1) { r.mod('c1', 'torso', 0, 0.66, -0.36, [0, 0, -0.4]); for (const x of [-1, 1]) r.cyl('c1', 0.19, 0.19, 0.62, [0.42 * x, 0, -0.34], RE, { seg: 12 }).sph('c1', 0.19, [0.42 * x, 0.31, -0.34], RE, { s: [1, 0.6, 1] }).cyl('c1', 0.21, 0.21, 0.08, [0.42 * x, 0.16, -0.34], DK, { seg: 12 }).cyl('c1', 0.21, 0.21, 0.08, [0.42 * x, -0.2, -0.34], DK, { seg: 12 }).box('c1', 0.2, 0.12, 0.06, [0.42 * x, -0.02, -0.53], YE); }
  if (C >= 2) {
    r.mod('throw', 'torso', -0.8, 0.5, 0.1, [-0.5, 0, 0]); r.joint('throw2', 'throw', 0, -0.5, 0); r.joint('scoop', 'throw2', 0, -0.62, 0.06); r.joint('can', 'scoop', 0, 0.02, 0.1);
    r.sph('throw', 0.23, [0, 0, 0], DK).box('throw', 0.24, 0.5, 0.26, [0, -0.26, 0], OR).box('throw', 0.27, 0.14, 0.29, [0, -0.2, 0], RE).cyl('throw2', 0.15, 0.15, 0.3, [0, 0, 0], DK, { r: [0, 0, H], seg: 12 }).box('throw2', 0.18, 0.56, 0.2, [0, -0.3, 0], MID).cyl('throw2', 0.05, 0.05, 0.4, [0.1, -0.28, 0.12], W)
      .box('scoop', 0.4, 0.1, 0.42, [0, -0.13, 0.1], DK).box('scoop', 0.09, 0.26, 0.42, [0.19, 0, 0.1], DK).box('scoop', 0.09, 0.26, 0.42, [-0.19, 0, 0.1], DK).box('scoop', 0.4, 0.26, 0.09, [0, 0, -0.1], DK)
      .cyl('can', 0.13, 0.13, 0.3, [0, 0, 0], RE, { r: Z, seg: 12 }).cyl('can', 0.137, 0.137, 0.07, [0, 0, 0], YE, { r: Z, seg: 12 });
  }
  if (C >= 3) { r.mod('c3', 'torso', 0, 0.2, 0.62, [0, 0, 0.3]); for (const x of [-1, 1]) r.cyl('c3', 0.09, 0.12, 0.24, [0.34 * x, 0, 0.06], DK, { r: Z, seg: 12 }).cone('c3', 0.08, 0.24, [0.34 * x, 0, 0.26], '#ffb040', { r: Z, glow: 1.8 }).box('c3', 0.09, 0.5, 0.09, [0.62 * x, 0.2, -0.24], RE); }
  if (C >= 4) { r.mod('c4', 'base', 0, -0.1, 0, [0, 0.5, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) r.box('c4', 0.3, 0.2, 0.26, [0.96 * x, 0.12, 0.6 * z], OR).cyl('c4', 0.1, 0.1, 0.5, [1.02 * x, -0.1, 0.6 * z], MID).cyl('c4', 0.2, 0.24, 0.1, [1.02 * x, -0.36, 0.6 * z], DK, { seg: 12 }).tor('c4', 0.2, 0.03, [1.02 * x, -0.3, 0.6 * z], YE, { r: Z }); }
  if (C >= 5) { r.mod('c5', 'torso', 0, 1.0, -0.6, [0, -0.6, 0]); r.box('c5', 0.9, 0.3, 0.4, [0, -0.34, 0], DK); for (const x of [-1, 1]) r.cyl('c5', 0.16, 0.2, 1.0, [0.28 * x, 0.1, 0], DK, { seg: 12 }).tor('c5', 0.19, 0.045, [0.28 * x, 0.56, 0], '#ffb040', { r: Z, glow: 1.8 }).tor('c5', 0.2, 0.045, [0.28 * x, 0.2, 0], '#ff5a1e', { r: Z, glow: 1.8 }); r.mod('c5v', 'torso', 0, 0.44, 0.62, [0, 0, 0.2]); r.box('c5v', 0.62, 0.36, 0.08, [0, 0, -0.02], DK); for (let i = -1; i <= 1; i++) r.box('c5v', 0.52, 0.055, 0.04, [0, i * 0.1, 0.03], '#ff7a1e', { glow: 1.8 }); }
  return r.bake();
}
function bollwerkAnim(r, s) {
  const j = r.j, t = s.t, f = s.fold, al = s.alert * (1 - f);
  j.base.position.y += sin(t * 13) * 0.004 * (1 - f) + s.walk * sin(t * 18) * 0.02 - s.land * 0.1;
  j.base.rotation.x = s.walk * 0.05 + s.land * 0.06;
  j.torso.rotation.y = s.yaw + (s.up >= 0 ? ease.inOut(s.up) * PI * 2 : 0);
  j.torso.position.y += -f * 0.34 + ease.bump(s.up) * 0.22;
  j.torso.rotation.x = s.stun * 0.22 + sin(t * 0.9) * 0.012 - (s.kick[0] || 0) * 0.03 - (s.kick[1] || 0) * 0.03 - (s.kick[2] || 0) * 0.07;
  j.head.rotation.y = sin(t * 0.55) * 0.5 * (1 - al); j.head.position.y -= f * 0.2 + s.stun * 0.06;
  const open = clamp01(Math.max(s.wind.rocket || 0, s.salvo, s.ab === 'barrage' ? 1 : 0)), rel = s.reload.rocket === undefined ? 1 : s.reload.rocket; // rel: 0 direkt nach dem Schuss → 1 bereit
  const dip = ease.bump(clamp01(rel / 0.7)) * (1 - open) * al;                                                                     // Nachladen: Werfer senken sich und kommen wieder hoch
  for (const [sd, x, i] of [['R', -1, 0], ['L', 1, 1]]) {
    const pod = j['pod' + sd], lid = j['lid' + sd], k = s.kick[i] || 0;
    pod.rotation.x = -al * 0.22 + dip * 0.4 + f * 0.5 + s.stun * 0.3 - (s.ab === 'barrage' ? ease.out(clamp01(s.abK * 5)) * (1 - clamp01((s.abK - 0.85) / 0.15)) * 1.0 : 0);
    pod.rotation.z = -x * f * 0.5 + x * ease.bump(s.up) * 0.3; pod.position.z -= k * 0.16; pod.position.y -= f * 0.25;
    lid.rotation.x = -open * 1.7;
    const arm = j['arm' + sd]; if (arm) { arm.rotation.x = sin(t * 1.1 + i * 2) * 0.06 - al * 0.3 + f * 0.6; arm.rotation.z = x * ease.bump(s.up) * 0.7; }
  }
  if (j.cannon) j.cannon.position.z -= (s.kick[2] || 0) * 0.3 + (s.wind.cannon || 0) * 0.06;
  if (j.b5) j.b5.rotation.z = t * (1 + (s.wind.cannon || 0) * 20);
  if (j.throw) { // Wurfbewegung: ausholen (Vorlauf) → nach vorn schnellen → zurück
    const wu = s.wind.napalm || 0, th = s.throwT, back = ease.out(wu) * 1.5, fw = th > 0 ? ease.bump(1 - th) : 0;
    j.throw.rotation.x = 0.25 + back - fw * 2.4 + f * 0.5; j.throw2.rotation.x = -0.5 - back * 0.5 + fw * 0.4; j.scoop.rotation.x = -0.6 + back * 0.4;
    j.can.scale.setScalar(Math.max(0.001, s.reload.napalm === undefined ? 1 : th > 0 || s.reload.napalm < 0.5 ? 0 : ease.back(clamp01((s.reload.napalm - 0.5) * 4))));
  }
  if (s.ab === 'shockwave') { const k = s.abK; j.base.position.y += ease.bump(clamp01(k / 0.4)) * 0.5 - (k > 0.4 ? ease.bump(clamp01((k - 0.4) / 0.3)) * 0.12 : 0); if (j.c4) j.c4.position.y -= k > 0.4 ? ease.bump(clamp01((k - 0.4) / 0.5)) * 0.2 : 0; }
  if (s.ab === 'titan') { const k = s.abK; j.torso.rotation.x -= ease.out(clamp01(k / 0.5)) * 0.12 * (k < 0.5 ? 1 : 0) - (k >= 0.5 ? ease.bump(clamp01((k - 0.5) / 0.3)) * 0.2 : 0); }
}

// ───────────────────────── FUNKE (Support) ─────────────────────────
const FU = pal({ 0: ['#0b4a30', '#3fdc7c'], 1: ['#4a4f63', '#fff9ea', 0, 1.5], 2: ['#0c6a3c', GR, 1.8] });
const FG = pal({ 0: ['#2c3550', '#f4f2ea', 0, 1.3], 1: ['#0c6a3c', '#4be082'] });

function funke(r, [A, B, C]) {
  r.joint('base', 'root', 0, 1.5, 0); r.joint('body', 'base', 0, 0, 0); r.joint('eye', 'body', 0, 0.12, 0.47); r.joint('ring', 'base', 0, 0, 0, 0.3, 0, 0); r.joint('ant', 'body', 0, 0.5, 0); r.joint('thr', 'body', 0, -0.68, 0);
  r.part('body', 'ball', [0, 0, 0], FU, { s: 1.22, r: [0.1, 0, 0] }).cyl('body', 0.34, 0.2, 0.2, [0, -0.54, 0], DK, { seg: 12 }).tor('body', 0.3, 0.035, [0, -0.6, 0], GR, { r: Z, glow: 1.4 });
  r.sph('eye', 0.2, [0, 0, 0.02], GR, { glow: 1.5, s: [1, 1, 0.5] }).sph('eye', 0.075, [0.05, 0.06, 0.1], W, { glow: 1.6 });
  r.sph('thr', 0.17, [0, -0.06, 0], CY, { glow: 1.6, s: [1, 1.5, 1] });
  r.cyl('body', 0.2, 0.27, 0.12, [0, 0.58, 0], GR, { seg: 12 }).cyl('ant', 0.03, 0.05, 0.46, [0, 0.3, 0], W).sph('ant', 0.09, [0, 0.56, 0], GR, { glow: 1.8 });
  r.tor('ring', 0.98, 0.035, [0, 0, 0], GR, { r: Z, glow: 1.1 }); for (let i = 0; i < 3; i++) { const a = i * 2.094; r.box('ring', 0.2, 0.13, 0.13, [cos(a) * 0.98, 0, sin(a) * 0.98], W, { r: [0, H - a, 0] }).sph('ring', 0.06, [cos(a) * 1.06, 0, sin(a) * 1.06], GR, { glow: 1.7 }); }
  for (const [s, x] of [['R', -1], ['L', 1]]) {
    r.joint('arm' + s, 'body', 0.6 * x, 0.12, 0.02); r.joint('fore' + s, 'arm' + s, 0.5 * x, -0.2, 0); r.joint('muzzle' + s, 'fore' + s, -0.12 * x, -0.2, 0.74);
    r.part('arm' + s, 'fArm', [0, 0, 0], FG, { s: [0.83 * x, 0.83, 0.83] }).part('fore' + s, 'fFore', [0, 0, 0], FG, { s: [0.83 * x, 0.83, 0.83] }).sph('fore' + s, 0.08, [-0.12 * x, -0.2, 0.62], GR, { glow: 1.7 });
    if (C >= 2) { const n = r.mod('c2' + s, 'fore' + s, 0.1 * x, -0.1, 0.24, [0.3 * x, 0, 0]); r.cyl(n, 0.36, 0.36, 0.05, [0, 0, 0], CY, { r: [0, 0, H], seg: 6, glow: 1.1 }).cyl(n, 0.4, 0.4, 0.03, [-0.02 * x, 0, 0], W, { r: [0, 0, H], seg: 6 }).cyl(n, 0.14, 0.14, 0.09, [0, 0, 0], W, { r: [0, 0, H], seg: 12 }); }
  }
  // Pfad A – Verstärker (Gelb)
  if (A >= 1) { r.mod('a1', 'ant', 0, 0.6, 0, [0, 0.4, 0]); r.cyl('a1', 0.27, 0.07, 0.18, [0, 0.06, 0], YE, { seg: 12 }).tor('a1', 0.26, 0.03, [0, 0.15, 0], W, { r: Z }).sph('a1', 0.07, [0, 0.2, 0], YE, { glow: 1.8 }); }
  if (A >= 2) { r.mod('ring2', 'base', 0, 0, 0, [0, 0.5, 0], 0, 0, H); r.tor('ring2', 0.86, 0.035, [0, 0, 0], YE, { r: Z, glow: 1.3 }).sph('ring2', 0.09, [0.86, 0, 0], W, { glow: 1.6 }).sph('ring2', 0.09, [-0.86, 0, 0], W, { glow: 1.6 }); }
  if (A >= 3) { r.mod('orbit', 'base', 0, 0.25, 0, [0, 0.6, 0]); for (let i = 0; i < 3; i++) { const x = cos(i * 2.094) * 1.3, z = sin(i * 2.094) * 1.3; r.cone('orbit', 0.12, 0.26, [x, 0.13, z], YE, { glow: 1.5 }).cone('orbit', 0.12, 0.26, [x, -0.13, z], YE, { glow: 1.5, r: [PI, 0, 0] }).tor('orbit', 0.15, 0.025, [x, 0, z], W, { r: Z }); } }
  if (A >= 4) { r.mod('a4', 'body', 0, 0.42, 0, [0, -0.3, 0]); for (const x of [-1, 1]) r.cyl('a4', 0.05, 0.11, 0.5, [0.42 * x, 0.2, -0.06], YE, { r: [0, 0, -0.6 * x], seg: 12 }).tor('a4', 0.1, 0.025, [0.46 * x, 0.26, -0.06], W, { r: [H, -0.6 * x, 0] }).sph('a4', 0.11, [0.58 * x, 0.42, -0.06], YE, { glow: 1.8 }); }
  if (A >= 5) { r.mod('a5', 'body', 0, 0, 0, [0, 0, -0.6]); r.tor('a5', 0.5, 0.05, [0, 1.0, 0], YE, { r: Z, glow: 1.8 }); for (const x of [-1, 1]) { r.part('a5', 'mWing', [0.4 * x, 0.34, -0.34], YEL, { s: [1.4 * x, 1.4, 1.4], r: [0.3, 1.0 * x, 0.3 * x] }); for (let i = 0; i < 3; i++) r.box('a5', 0.42, 0.05, 0.05, [0.98 * x, 0.1 + i * 0.18, -0.74], YE, { r: [0, 0.68 * x, 0], glow: 1.5 }); } }
  // Pfad B – Störfeld (Rot)
  if (B >= 1) { r.mod('b1', 'body', 0, -0.76, 0, [0, 0.3, 0]); r.cyl('b1', 0.2, 0.46, 0.2, [0, 0, 0], RE, { seg: 12 }).tor('b1', 0.46, 0.04, [0, -0.1, 0], RE, { r: Z, glow: 1.5 }).cyl('b1', 0.22, 0.22, 0.08, [0, 0.1, 0], DK, { seg: 12 }); }
  if (B >= 2) { r.mod('radar', 'body', 0, 0.52, -0.3, [0, -0.3, 0]); r.cyl('radar', 0.045, 0.06, 0.44, [0, 0.2, 0], DK).box('radar', 0.62, 0.26, 0.08, [0, 0.5, 0], RE).box('radar', 0.5, 0.14, 0.04, [0, 0.5, 0.05], DK).sph('radar', 0.06, [0, 0.5, 0.14], W, { glow: 1.5 }); }
  if (B >= 3) { r.mod('b3', 'body', 0, -0.3, -0.3, [0, 0, -0.4]); for (const x of [-1, 1]) r.cyl('b3', 0.14, 0.14, 0.44, [0.48 * x, 0, 0], RU, { seg: 12 }).sph('b3', 0.14, [0.48 * x, 0.22, 0], RU).cyl('b3', 0.155, 0.155, 0.07, [0.48 * x, 0.1, 0], DK, { seg: 12 }).cyl('b3', 0.05, 0.09, 0.28, [0.48 * x, -0.08, 0.26], DK, { r: [H, 0, 0] }); }
  if (B >= 4) { r.mod('b4', 'ant', 0, 0.1, 0, [0, 0.5, 0]); for (let i = 0; i < 3; i++) r.tor('b4', 0.32 - i * 0.07, 0.04, [0, 0.06 + i * 0.13, 0], BL, { r: Z, glow: 1.6 }); }
  if (B >= 5) { r.mod('clock', 'base', 0, -0.1, 0, [0, -0.8, 0]); r.tor('clock', 1.4, 0.045, [0, 0, 0], RE, { r: Z, glow: 1.6 }); for (let i = 0; i < 12; i++) r.box('clock', 0.07, 0.07, i % 3 ? 0.14 : 0.28, [cos(i * PI / 6) * 1.4, 0, sin(i * PI / 6) * 1.4], W, { r: [0, -i * PI / 6 + H, 0], glow: 1.3 }); r.joint('hand', 'clock', 0, 0, 0); r.box('hand', 0.05, 0.05, 1.2, [0, 0, 0.7], RE, { glow: 1.8 }); }
  // Pfad C – Versorgung (Cyan)
  if (C >= 1) { r.mod('c1', 'body', 0, -0.66, 0.1, [0, 0.4, 0]); r.cyl('c1', 0.05, 0.05, 0.3, [0, -0.06, 0], DK).box('c1', 0.42, 0.13, 0.15, [0, -0.24, 0], RE).box('c1', 0.12, 0.2, 0.15, [0.15, -0.38, 0], W).box('c1', 0.12, 0.2, 0.15, [-0.15, -0.38, 0], W); }
  if (C >= 3) { r.mod('c3', 'body', 0, 0.1, -0.58, [0, 0, -0.4]); r.cyl('c3', 0.24, 0.24, 0.5, [0, 0, 0], W, { seg: 12 }).cyl('c3', 0.26, 0.26, 0.08, [0, 0.24, 0], DK, { seg: 12 }).cyl('c3', 0.26, 0.26, 0.08, [0, -0.24, 0], DK, { seg: 12 }).box('c3', 0.09, 0.3, 0.05, [0, 0, -0.24], GR, { glow: 1.5 }).box('c3', 0.3, 0.09, 0.05, [0, 0, -0.24], GR, { glow: 1.5 }); }
  if (C >= 4) { r.mod('c4', 'body', 0, -0.36, 0.4, [0, 0, 0.3]); r.cyl('c4', 0.25, 0.2, 0.16, [0, 0, 0], DK, { r: [H + 0.5, 0, 0], seg: 12 }).sph('c4', 0.17, [0, -0.02, 0.07], GR, { glow: 1.7, s: [1, 1, 0.5] }); }
  if (C >= 5) { r.mod('c5', 'body', 0, 0.2, -0.66, [0, 0, -0.5]); r.box('c5', 0.8, 0.6, 0.38, [0, 0, -0.08], DK).box('c5', 0.84, 0.14, 0.42, [0, 0.2, -0.08], CY).cyl('c5', 0.1, 0.13, 0.56, [0.26, 0.5, -0.1], MID, { seg: 12 }).cyl('c5', 0.13, 0.13, 0.08, [0.26, 0.76, -0.1], CY, { seg: 12 }); r.joint('gear', 'c5', -0.16, 0.0, -0.31); r.cyl('gear', 0.24, 0.24, 0.08, [0, 0, 0], YE, { r: Z, seg: 12 }).cyl('gear', 0.1, 0.1, 0.11, [0, 0, 0], DK, { r: Z }); for (let i = 0; i < 8; i++) r.box('gear', 0.1, 0.1, 0.08, [cos(i * PI / 4) * 0.27, sin(i * PI / 4) * 0.27, 0], YE, { r: [0, 0, i * PI / 4] }); }
  return r.bake();
}
function funkeAnim(r, s) {
  const j = r.j, t = s.t, f = s.fold, al = s.alert * (1 - f), spin = 1 + (s.ab ? 5 : 0) + al;
  j.base.position.y += sin(t * 1.7) * 0.09 * (1 - f) - f * 1.0 - s.stun * 0.55 + ease.bump(s.up) * 0.35 - s.land * 0.25;
  j.body.rotation.z = sin(t * 0.9) * 0.05 + s.stun * 0.35 + (s.up >= 0 ? ease.inOut(s.up) * PI * 2 : 0);
  j.body.rotation.x = sin(t * 1.3) * 0.04 + s.walk * 0.3 + f * 0.3 - (s.kick[0] || 0) * 0.08;
  j.body.rotation.y = s.ab && s.ab !== 'overload' ? ease.inOut(clamp01(s.abK * 2)) * PI * 2 : 0;
  j.ring.rotation.y = s.spin; j.ring.rotation.x = lerp(0.3 + sin(t * 0.7) * 0.1, H * 0.0, f) + s.stun * 0.5; j.ring.scale.setScalar(1 - f * 0.45);
  j.eye.scale.setScalar(1 + (s.kick[0] || 0) * 0.3 - (Math.sin(t * 0.8) > 0.985 ? 0.7 : 0)); j.eye.rotation.y = sin(t * 0.5) * 0.2 * (1 - al);
  j.thr.scale.set(1, 1 + sin(t * 31) * 0.25 + s.walk, 1);
  j.ant.rotation.z = sin(t * 2.6) * 0.08;
  for (const [sd, x, i] of [['R', -1, 0], ['L', 1, 1]]) {
    const arm = j['arm' + sd], fore = j['fore' + sd], k = s.kick[i] || s.kick[0] || 0, up = s.ab ? ease.bump(clamp01(s.abK * 1.5)) : 0;
    arm.rotation.z = x * (-0.12 + sin(t * 1.4 + i) * 0.08 + up * 1.1 + ease.bump(s.up) * 0.9 - f * 0.7); arm.rotation.x = f * 0.5 + sin(t * 1.1 + i * 2) * 0.05;
    fore.rotation.x = lerp(0.45, -0.1 - s.pitch, al) - up * 0.8; fore.rotation.y = -x * al * 0.15; fore.position.z -= k * 0.08;
  }
  if (j.ring2) j.ring2.rotation.x = -s.spin * 1.3;
  if (j.orbit) { j.orbit.rotation.y = s.spin * 0.6; j.orbit.position.y += sin(t * 2.2) * 0.08; }
  if (j.radar) j.radar.rotation.y = t * 2.4;
  if (j.clock) { j.clock.rotation.y = -t * 0.25; j.hand.rotation.y = t * 1.6; }
  if (j.gear) j.gear.rotation.z = t * 2;
  if (j.a4) j.a4.scale.setScalar(1 + (s.ab === 'overload' ? sin(t * 40) * 0.08 : 0));
  void spin;
}

// ───────────────────────── LUCHS (Sniper) ─────────────────────────
const PK = '#ff6fc0';
const LU = pal({ 0: ['#3a3350', '#f7efff', 0, 1.5], 1: ['#7a1850', PK], 5: ['#8a1a5a', '#ff9ad6', 1.6] });
const LD = pal({ 0: ['#191527', '#857aa8'], 1: ['#7a1850', PK], 5: ['#8a1a5a', PK, 1.6] });
const LG = pal({ 0: ['#1d1a2b', '#cfc6e6'], 1: ['#7a1850', PK], 2: ['#7a1850', PK], 3: ['#7a1850', PK], 4: ['#7a1850', PK] });

function luchs(r, [A, B, C]) {
  r.joint('base', 'root', 0, 0.98, 0); r.joint('neck', 'base', 0, 0.06, 0.66); r.joint('head', 'neck', 0, 0.06, 0.12); r.joint('gun', 'base', 0, 0.74, -0.02); r.joint('rec', 'gun', 0, 0, 0);
  // Rumpf: Brust vorn, Hüfte hinten, Rückenplatte, Bauch
  r.part('base', 'kTorso', [0, 0.02, -0.02], LU, { s: [1.12, 1.08, 1.25], r: [H, 0, 0] }).part('base', 'kTorso', [0, 0.02, 0.1], LD, { s: [0.95, 0.95, 1.12], r: [H, PI, 0] });
  r.cyl('base', 0.25, 0.25, 0.95, [0, 0.03, -0.08], '#8f83b5', { r: Z, seg: 12 }).cyl('base', 0.27, 0.27, 0.1, [0, 0.03, -0.02], DK, { r: Z, seg: 12 }).cyl('base', 0.22, 0.29, 0.26, [0, 0.04, -0.5], '#efe4ff', { r: Z, seg: 12 }).box('base', 0.2, 0.1, 0.7, [0, -0.22, -0.05], DK);
  r.box('base', 0.34, 0.07, 1.0, [0, 0.27, -0.02], PK).box('base', 0.2, 0.05, 0.86, [0, 0.31, -0.02], DK).cyl('base', 0.09, 0.12, 0.42, [0, 0.48, -0.02], DK, { seg: 12 }).tor('base', 0.12, 0.03, [0, 0.62, -0.02], PK, { r: Z, glow: 1.5 });
  for (const x of [-1, 1]) r.sph('base', 0.05, [0.25 * x, 0.08, 0.12], PK, { glow: 1.7 }).sph('base', 0.05, [0.25 * x, 0.08, -0.16], PK, { glow: 1.7 });
  // vier Beine
  for (const [n, x, z] of [['FR', -1, 1], ['FL', 1, 1], ['BR', -1, -1], ['BL', 1, -1]]) {
    r.joint('l' + n, 'base', 0.34 * x, 0, z > 0 ? 0.5 : -0.5); r.joint('s' + n, 'l' + n, 0.02 * x, -0.4, 0); r.joint('f' + n, 's' + n, 0, -0.3, 0);
    r.sph('l' + n, 0.17, [0, 0.02, 0], '#d9cdf0', { s: [0.8, 1.1, 1.1] }).part('l' + n, 'kLeg', [0.02 * x, 0, 0], LU, { s: [1.5 * x, 1.75, z > 0 ? 1.9 : 2.3] }).part('s' + n, 'kShin', [0, 0, 0], LU, { s: [1.5 * x, 1.9, 1.7] }).part('f' + n, 'kFoot', [0, 0.02, -0.04], LD, { s: [2.3 * x, 1.6, 1.35] });
    for (const c of [-1, 0, 1]) r.cone('f' + n, 0.04, 0.16, [0.07 * c, -0.02, 0.29], PK, { r: Z, glow: 1.2 });
  }
  // Kopf: Visier, Schnauze, große Pinselohren
  r.cyl('neck', 0.13, 0.17, 0.3, [0, 0.0, 0.0], DK, { r: [H - 0.5, 0, 0], seg: 12 });
  r.part('head', 'hHead', [0, -0.12, 0.08], LU, { s: [0.66, 0.6, 0.66] }).box('head', 0.24, 0.13, 0.2, [0, 0.02, 0.36], '#e9dcfb').box('head', 0.1, 0.05, 0.05, [0, 0.09, 0.46], PK, { glow: 1.3 });
  for (const x of [-1, 1]) {
    r.joint('ear' + (x < 0 ? 'R' : 'L'), 'head', 0.19 * x, 0.36, 0.02); const e = 'ear' + (x < 0 ? 'R' : 'L');
    r.cone(e, 0.12, 0.36, [0, 0.14, 0], '#efe4ff', { s: [1, 1, 0.6] }).cone(e, 0.07, 0.26, [0, 0.12, 0.045], PK, { glow: 1.2, s: [1, 1, 0.5] }).cyl(e, 0.012, 0.012, 0.22, [0.01 * x, 0.4, 0], DK).sph(e, 0.035, [0.01 * x, 0.52, 0], PK, { glow: 1.8 });
    r.box('head', 0.05, 0.2, 0.16, [0.29 * x, 0.02, 0.1], PK, { r: [0.3, 0, 0.15 * x] });
  }
  // Schweif aus drei Gliedern
  r.joint('t0', 'base', 0, 0.12, -0.72); r.joint('t1', 't0', 0, 0, -0.26); r.joint('t2', 't1', 0, 0, -0.24);
  r.cyl('t0', 0.07, 0.09, 0.26, [0, 0, -0.12], DK, { r: Z, seg: 12 }).cyl('t1', 0.055, 0.07, 0.24, [0, 0, -0.11], '#d9cdf0', { r: Z, seg: 12 }).cyl('t2', 0.09, 0.05, 0.2, [0, 0, -0.12], PK, { r: Z, seg: 12, glow: 1.2 });
  // Gewehr auf dem Rücken
  const x0 = B >= 4 ? 0.15 : 0, tip = 1.5 + (A >= 1 ? 0.35 : 0);
  r.part('rec', 'gunR', [0, -0.12, 0.05], LG, { s: [2.1, 1.75, 2.1], r: [0, PI, 0] }).box('rec', 0.13, 0.26, 0.36, [0, -0.02, -0.72], DK).box('rec', 0.15, 0.3, 0.08, [0, -0.02, -0.92], PK);
  for (const x of x0 ? [-1, 1] : [0]) {
    r.part('rec', 'barrel', [x0 * x, 0.06, 1.0], LG, { s: [1.05, 1.05, 1.05] }).cyl('rec', 0.085, 0.085, 0.16, [x0 * x, 0.06, 1.46], DK, { r: Z, seg: 12 }).tor('rec', 0.085, 0.022, [x0 * x, 0.06, 1.52], PK, { glow: 1.7 });
    if (A >= 1) r.cyl('rec', 0.055, 0.055, 0.36, [x0 * x, 0.06, 1.68], LG[0][1], { r: Z, seg: 12 });
  }
  r.joint('muzzleR', 'rec', -x0, 0.06, tip + 0.1); r.joint('muzzleL', 'rec', x0, 0.06, tip + 0.1);
  r.cyl('gun', 0.085, 0.085, 0.4, [0, 0.36, 0.06], DK, { r: Z, seg: 12 }).cyl('gun', 0.11, 0.09, 0.12, [0, 0.36, 0.3], '#d9cdf0', { r: Z, seg: 12 }).sph('gun', 0.085, [0, 0.36, 0.34], PK, { glow: 1.8, s: [1, 1, 0.4] }).box('gun', 0.06, 0.14, 0.1, [0, 0.26, 0.06], DK);
  // Pfad A – Kaliber (Gelb)
  if (A >= 1) { r.mod('a1', 'rec', 0, 0.06, 1.86, [0, 0, -0.5]); for (const x of x0 ? [-1, 1] : [0]) r.cyl('a1', 0.095, 0.095, 0.14, [x0 * x, 0, 0], YE, { r: Z, seg: 12 }).cyl('a1', 0.06, 0.06, 0.17, [x0 * x, 0, 0], DK, { r: Z }); }
  if (A >= 2) { r.mod('a2', 'rec', 0, 0.06, 0.66, [0, 0.4, 0]); r.box('a2', 0.32 + x0 * 2, 0.24, 0.34, [0, 0, 0], YE).box('a2', 0.34 + x0 * 2, 0.08, 0.36, [0, 0, 0], DK); for (const x of [-1, 1]) r.box('a2', 0.05, 0.34, 0.5, [(0.2 + x0) * x, 0.02, -0.1], '#efe4ff'); }
  if (A >= 3) { r.mod('a3', 'rec', 0, 0.06, 0.98, [0, 0, 0.5]); for (let i = 0; i < 3; i++) r.tor('a3', 0.19 + x0 * 0.8, 0.035, [0, 0, i * 0.17], YE, { glow: 1.6 }).box('a3', 0.06, 0.1, 0.09, [0, 0.21 + x0 * 0.8, i * 0.17], DK); }
  if (A >= 4) { r.mod('a4', 'gun', 0, 0.36, 0.06, [0, 0.5, 0]); for (const x of [-1, 1]) r.cyl('a4', 0.06, 0.06, 0.34, [0.17 * x, 0, 0.02], YE, { r: Z, seg: 12 }).sph('a4', 0.055, [0.17 * x, 0, 0.2], YE, { glow: 1.9 }); r.box('a4', 0.36, 0.05, 0.1, [0, 0.1, 0], DK).cone('a4', 0.06, 0.22, [0, 0.22, 0], YE, { glow: 1.5 }); }
  if (A >= 5) { r.mod('a5', 'base', 0, 0.3, -0.42, [0, -0.4, 0]); for (const x of [-1, 1]) { r.part('a5', 'mWing', [0.34 * x, 0.26, 0], YEL, { s: [0.95 * x, 0.95, 0.95], r: [0.4, 1.0 * x, 0.4 * x] }).cyl('a5', 0.11, 0.11, 0.4, [0.3 * x, 0, 0], YE, { seg: 12, glow: 1.2 }).cyl('a5', 0.13, 0.13, 0.08, [0.3 * x, 0.2, 0], DK, { seg: 12 }); } r.mod('a5b', 'rec', 0, 0.06, 1.5, [0, 0, -0.6]); for (const x of [-1, 1]) r.box('a5b', 0.05, 0.13, 0.95, [(0.17 + x0) * x, 0, 0], YE).box('a5b', 0.03, 0.05, 0.9, [(0.135 + x0) * x, 0, 0], W, { glow: 1.8 }); }
  // Pfad B – Automatik (Rot)
  if (B >= 1) { r.mod('b1', 'rec', 0, -0.22, 0.24, [0, -0.3, 0]); r.box('b1', 0.12, 0.32, 0.2, [0, -0.02, 0], RE, { r: [-0.2, 0, 0] }).box('b1', 0.13, 0.05, 0.21, [0, -0.12, 0.02], DK, { r: [-0.2, 0, 0] }); }
  if (B >= 2) { r.mod('b2', 'rec', 0, 0.06, tip, [0, 0, -0.4]); for (const x of x0 ? [-1, 1] : [0]) for (let i = 0; i < 3; i++) r.box('b2', 0.05, 0.14, 0.2, [x0 * x + sin(i * 2.094) * 0.11, cos(i * 2.094) * 0.11, 0], RE, { r: [0, 0, -i * 2.094], glow: 1.1 }); }
  if (B >= 3) { r.mod('b3', 'rec', 0.3 + x0 * 0.4, -0.02, 0.2, [0.5, 0, 0]); r.joint('drum', 'b3', 0, 0, 0); r.cyl('drum', 0.22, 0.22, 0.24, [0, 0, 0], RE, { r: [0, 0, H], seg: 12 }).cyl('drum', 0.1, 0.1, 0.28, [0, 0, 0], DK, { r: [0, 0, H], seg: 12 }); for (let i = 0; i < 6; i++) r.cyl('drum', 0.035, 0.035, 0.27, [0, sin(i * PI / 3) * 0.16, cos(i * PI / 3) * 0.16], YE, { r: [0, 0, H] }); }
  if (B >= 4) { r.mod('b4', 'rec', 0, 0.06, 1.24, [0, 0.4, 0]); r.box('b4', 0.52, 0.16, 0.14, [0, 0, 0], RE).box('b4', 0.54, 0.05, 0.16, [0, 0, 0], DK).box('b4', 0.42, 0.12, 0.12, [0, 0, -0.4], RE); }
  if (B >= 5) { r.mod('b5', 'base', 0, 0.28, -0.4, [0, 0, -0.5]); for (const x of [-1, 1]) { r.cyl('b5', 0.2, 0.2, 0.36, [0.34 * x, 0.1, 0], RE, { r: [0, 0, H], seg: 12 }).cyl('b5', 0.21, 0.21, 0.06, [0.34 * x, 0.1, 0], DK, { r: [0, 0, H], seg: 12 }); for (let i = 0; i < 5; i++) r.box('b5', 0.12, 0.05, 0.1, [0.4 * x - 0.012 * i * x, 0.3 + i * 0.075, 0.08 + i * 0.09], YE, { r: [-0.75, 0, 0] }); } for (const n of ['R', 'L']) { const g = r.mod('b5' + n, 'muzzle' + n, 0, 0, 0.02, [0, 0, -0.4]); r.part(g, 'gatling', [0, 0, 0], RED, { s: 0.34 }); } }
  // Pfad C – Aufklärung (Cyan)
  if (C >= 1) { r.mod('c1', 'head', 0, 0.16, 0.4, [0, 0.3, 0.2]); for (const x of [-1, 0, 1]) r.cyl('c1', 0.075, 0.075, 0.14, [0.13 * x, x ? 0 : 0.13, 0.02], DK, { r: Z, seg: 12 }).sph('c1', 0.065, [0.13 * x, x ? 0 : 0.13, 0.09], CY, { glow: 1.9, s: [1, 1, 0.5] }); }
  if (C >= 2) { r.mod('c2', 'gun', 0.26, 0.3, 0.12, [0.4, 0, 0]); r.box('c2', 0.16, 0.16, 0.32, [0, 0, 0], CY).cyl('c2', 0.05, 0.05, 0.1, [0, 0, 0.2], DK, { r: Z }).sph('c2', 0.045, [0, 0, 0.25], CY, { glow: 2 }).box('c2', 0.18, 0.05, 0.34, [0, 0, 0], '#efe4ff'); }
  if (C >= 3) { r.mod('c3', 'base', 0, 0.34, -0.56, [0, -0.3, 0]); r.cyl('c3', 0.04, 0.06, 0.74, [0, 0.36, 0], DK); r.joint('dish', 'c3', 0, 0.78, 0, -0.5, 0, 0); r.cyl('dish', 0.4, 0.1, 0.16, [0, 0.05, 0], W, { seg: 12 }).tor('dish', 0.4, 0.03, [0, 0.13, 0], CY, { r: Z, glow: 1.6 }).cyl('dish', 0.015, 0.015, 0.3, [0, 0.22, 0], DK).sph('dish', 0.05, [0, 0.38, 0], CY, { glow: 2 }); }
  if (C >= 4) for (const x of [-1, 1]) { const n = r.mod('c4' + (x < 0 ? 'R' : 'L'), 'base', 0.42 * x, 0.3, 0.42, [0.4 * x, 0, 0]); r.box(n, 0.12, 0.34, 0.5, [0, 0.02, 0], '#efe4ff', { r: [0, 0, -0.5 * x] }).box(n, 0.13, 0.12, 0.44, [0.02 * x, 0.04, 0], CY, { r: [0, 0, -0.5 * x], glow: 1.3 }).cyl(n, 0.02, 0.02, 0.5, [0.06 * x, 0.36, -0.16], DK, { r: [-0.2, 0, -0.2 * x] }).sph(n, 0.05, [0.11 * x, 0.6, -0.21], CY, { glow: 2 }); }
  if (C >= 5) { r.mod('halo', 'base', 0, 1.62, -0.05, [0, 0.8, 0]); r.tor('halo', 0.72, 0.035, [0, 0, 0], CY, { r: Z, glow: 1.7 }); for (let i = 0; i < 4; i++) r.box('halo', i % 2 ? 0.34 : 0.05, 0.05, i % 2 ? 0.05 : 0.34, [cos(i * H + H) * 0.72, 0, sin(i * H + H) * 0.72], W, { glow: 1.6 }).cone('halo', 0.07, 0.2, [cos(i * H + PI / 4) * 0.72, -0.12, sin(i * H + PI / 4) * 0.72], CY, { r: [PI, 0, 0], glow: 1.5 }); }
  return r.bake();
}
function luchsAnim(r, s) {
  const j = r.j, t = s.t, f = s.fold, al = s.alert * (1 - f), wk = s.walk, k = s.kick[0] || 0, up = ease.bump(s.up), ch = s.wind.rifle || 0;
  const low = al * 0.16 + f * 0.5 + s.land * 0.16 - up * 0.35; // Lauerstellung: Körper tief, Vorderbeine weit
  j.base.position.y += sin(t * 1.9) * 0.018 * (1 - f) - low; j.base.position.z -= k * 0.08;
  j.base.rotation.x = al * 0.05 - k * 0.07 - up * 0.45 + sin(t * 22) * wk * 0.02; j.base.rotation.z = s.stun * sin(t * 38) * 0.03; j.base.rotation.y = sin(t * 0.7) * 0.05 * (1 - al);
  for (const [n, x, z, ph] of [['FR', -1, 1, 0], ['BL', 1, -1, 0.6], ['FL', 1, 1, PI], ['BR', -1, -1, PI + 0.6]]) {
    const w = sin(t * 12 + ph) * wk, b = clamp01(low / 0.6) * 1.05, front = z > 0;
    j['l' + n].rotation.x = (front ? -0.28 : 0.3) + (front ? -b : -b * 0.9) + w * 0.7 + (front ? up * 0.5 : 0); j['l' + n].rotation.z = x * (0.07 + al * 0.13 + f * 0.1);
    j['s' + n].rotation.x = (front ? 0.5 : -0.05) + b * 1.75 + Math.max(0, -w) * 0.8; j['f' + n].rotation.x = -j['l' + n].rotation.x - j['s' + n].rotation.x - j.base.rotation.x + Math.max(0, w) * 0.4;
  }
  j.neck.rotation.x = f * 0.5 + s.stun * 0.5 - al * 0.1 - up * 0.4; j.head.rotation.y = sin(t * 0.7) * 0.45 * (1 - al); j.head.rotation.z = sin(t * 0.43) * 0.1 * (1 - al) + s.stun * 0.2; j.head.rotation.x = al * 0.12 + low * 0.1;
  const tw = Math.max(0, sin(t * 1.3) - 0.93) * 6; j.earR.rotation.set(-0.12 - al * 0.35 - s.stun * 0.6, 0, 0.22 + tw + f * 0.5); j.earL.rotation.set(-0.12 - al * 0.35 - s.stun * 0.6, 0, -0.22 - Math.max(0, sin(t * 1.1 + 2) - 0.93) * 6 - f * 0.5);
  j.t0.rotation.x = 0.55 - al * 0.35 - f * 0.9; j.t0.rotation.y = sin(t * 1.6) * 0.35; j.t1.rotation.x = 0.35 - al * 0.3; j.t1.rotation.y = sin(t * 1.6 - 0.7) * 0.4; j.t2.rotation.x = 0.3; j.t2.rotation.y = sin(t * 1.6 - 1.4) * 0.45;
  j.gun.rotation.x = lerp(-0.12 + sin(t * 0.8) * 0.03, s.pitch, al) - k * 0.09 + f * 0.1; j.gun.rotation.y = sin(t * 0.5) * 0.15 * (1 - al) * (1 - f); j.gun.position.y -= f * 0.3;
  j.rec.position.z -= Math.max(k, s.kick[1] || 0) * 0.3 - ch * 0.05;
  if (j.a3) j.a3.scale.setScalar(1 + ch * 0.12); if (j.drum) j.drum.rotation.x = t * (0.6 + al * 9); if (j.b5R) j.b5R.rotation.z = j.b5L.rotation.z = t * (1 + al * 24);
  if (j.dish) j.dish.rotation.y = t * 0.9; if (j.halo) { j.halo.rotation.y = t * 0.8; j.halo.position.y += sin(t * 2) * 0.05; }
  if (s.ab) { const q = ease.bump(clamp01(s.abK)); j.neck.rotation.x -= q * 0.6; j.base.rotation.x -= q * 0.16; j.gun.rotation.x -= s.ab === 'orbital' ? q * 0.7 : 0; if (j.halo) j.halo.scale.setScalar(1 + q * 0.5); }
}

// Minidrohne des FLITZ
export function buildDrone() {
  const r = new Rig(); r.joint('d', 'root', 0, 0, 0); r.joint('rot', 'd', 0, 0.12, 0);
  r.sph('d', 0.16, [0, 0, 0], W, { s: [1, 0.7, 1.2] }).sph('d', 0.07, [0, 0, 0.16], CY, { glow: 2 }).box('d', 0.5, 0.03, 0.08, [0, 0.03, 0], MID).cyl('d', 0.03, 0.03, 0.14, [0, -0.02, 0.2], DK, { r: Z });
  r.box('rot', 0.5, 0.012, 0.05, [0, 0, 0], CY, { glow: 1.2 }).box('rot', 0.05, 0.012, 0.5, [0, 0, 0], CY, { glow: 1.2 });
  return r.bake();
}

export const BLUEPRINTS = {
  flitz: { build: flitz, anim: flitzAnim, turret: false, height: 2.45, muzzle: (r, w, barrel) => r.j.muzzleB && w === 'blaster' ? 'muzzleB' : barrel === 1 && r.j.a3 ? 'muzzleL' : 'muzzleR', kickSlot: (r, w, barrel) => r.j.muzzleB ? 2 : barrel },
  bollwerk: { build: bollwerk, anim: bollwerkAnim, turret: true, height: 2.4, muzzle: (r, w, barrel) => w === 'cannon' ? 'mC' : w === 'napalm' ? 'scoop' : barrel ? 'mL' : 'mR', kickSlot: (r, w, barrel) => w === 'cannon' ? 2 : w === 'napalm' ? 3 : barrel },
  funke: { build: funke, anim: funkeAnim, turret: false, height: 2.6, muzzle: (r, w, barrel) => barrel ? 'muzzleL' : 'muzzleR', kickSlot: () => 0 },
  luchs: { build: luchs, anim: luchsAnim, turret: false, height: 2.3, muzzle: (r, w, barrel) => barrel ? 'muzzleL' : 'muzzleR', kickSlot: (r, w, barrel) => barrel },
};

// Neutraler Animationszustand; die Ansicht füllt ihn je Bild.
export function newAnimState() {
  return { t: Math.random() * 10, alert: 0, pitch: 0, yaw: 0, fold: 1, stun: 0, up: -1, land: 0, walk: 0, kick: [0, 0, 0, 0], wind: {}, reload: {}, salvo: 0, throwT: 0, ab: null, abK: 0, hyper: 0, spin: 0 };
}

export function buildRobot(type, tiers) {
  const bp = BLUEPRINTS[type], rig = bp.build(new Rig(type + tiers.join('')), tiers);
  return { type, tiers: tiers.slice(), rig, root: rig.root, bp };
}

// Ein Bild animieren: Ruhelage → Roboter-Animation → ausfahrende Module
export function animateRobot(model, s, modAge) {
  const r = model.rig; r.reset(); model.bp.anim(r, s);
  if (modAge) for (const n in r.mods) {
    const a = modAge[n]; if (a === undefined || a >= 0.75) continue;
    const k = a < 0 ? 0 : ease.back(clamp01(a / 0.75)), ax = r.mods[n], g = r.j[n];
    g.scale.setScalar(Math.max(0.001, k)); g.position.x += ax[0] * (1 - k); g.position.y += ax[1] * (1 - k); g.position.z += ax[2] * (1 - k);
  }
}

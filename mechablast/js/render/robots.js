// Baupläne und Animationen der Roboter. Jeder Roboter: eigenes Gelenk-Rig, eigene Bauteile je Upgrade-Stufe
// (Module fahren beim Kauf sichtbar aus), eigene Bewegungen. Neuer Roboter = Eintrag in BLUEPRINTS.
import { Rig, ease, clamp01, lerp } from './build.js';

const PI = Math.PI, H = PI / 2, sin = Math.sin, cos = Math.cos;
const W = '#eef4ff', DK = '#273049', MID = '#5d6c96', YE = '#ffd23f', RE = '#ff5a4e', CY = '#3fe0ff', MG = '#ff4fd8', OR = '#ff9a3d', GR = '#59f08a', CR = '#f6f0df', BL = '#6ab8ff', RU = '#b0683a';
const Z = [H, 0, 0]; // Zylinder entlang der Z-Achse

// ───────────────────────── FLITZ (Scout) ─────────────────────────
function flitz([A, B, C]) {
  const r = new Rig();
  r.joint('base', 'root', 0, 1.15, 0); r.joint('torso', 'base', 0, 0.12, 0); r.joint('head', 'torso', 0, 0.8, 0.04);
  for (const [s, x] of [['R', -1], ['L', 1]]) {
    r.joint('arm' + s, 'torso', 0.5 * x, 0.56, 0); r.joint('fore' + s, 'arm' + s, 0, -0.42, 0.04); r.joint('muzzle' + s, 'fore' + s, 0, -0.05, 0.78);
    r.joint('leg' + s, 'base', 0.24 * x, -0.05, 0); r.joint('shin' + s, 'leg' + s, 0, -0.5, 0.2); r.joint('foot' + s, 'shin' + s, 0, -0.52, -0.2);
    // Beine: Rückwärtsknie
    r.box('leg' + s, 0.17, 0.6, 0.22, [0, -0.25, 0.1], W, { r: [-0.38, 0, 0] }).cyl('leg' + s, 0.1, 0.1, 0.2, [0, 0, 0], CY, { r: [0, 0, H] });
    r.box('shin' + s, 0.13, 0.62, 0.15, [0, -0.26, -0.1], MID, { r: [0.36, 0, 0] }).cyl('shin' + s, 0.08, 0.08, 0.18, [0, 0, 0], DK, { r: [0, 0, H] });
    r.box('foot' + s, 0.2, 0.1, 0.44, [0, -0.02, 0.1], DK).box('foot' + s, 0.2, 0.06, 0.14, [0, 0.02, 0.3], CY);
    r.box('arm' + s, 0.14, 0.4, 0.16, [0, -0.2, 0], MID).sph('arm' + s, 0.17, [0, 0, 0], CY);
  }
  r.box('base', 0.52, 0.22, 0.34, [0, 0, 0], DK).box('base', 0.3, 0.06, 0.36, [0, 0.02, 0], CY, { glow: 1.2 });
  r.cyl('torso', 0.2, 0.16, 0.26, [0, 0.12, 0], DK).box('torso', 0.72, 0.5, 0.42, [0, 0.5, 0], W).wedge('torso', 0.6, 0.3, 0.2, [0, 0.52, 0.3], W)
    .box('torso', 0.34, 0.1, 0.05, [0, 0.68, 0.22], CY, { glow: true }).sph('torso', C >= 5 ? 0.05 : 0.11, [0, 0.42, 0.33], CY, { glow: true }).box('torso', 0.42, 0.4, 0.16, [0, 0.5, -0.28], MID);
  r.box('head', 0.36, 0.25, 0.36, [0, 0.14, 0], W).box('head', 0.32, 0.09, 0.06, [0, 0.16, 0.17], CY, { glow: true }).box('head', 0.2, 0.06, 0.3, [0, 0.29, -0.02], MID)
    .cyl('head', 0.015, 0.015, 0.42, [0.15, 0.45, -0.1], MID).sph('head', 0.04, [0.15, 0.67, -0.1], CY, { glow: true });
  const blaster = (j) => r.box(j, 0.2, 0.2, 0.52, [0, -0.05, 0.25], W).box(j, 0.22, 0.06, 0.3, [0, 0.06, 0.22], CY).cyl(j, 0.06, 0.06, 0.34, [0, -0.05, 0.62], DK, { r: Z }).cyl(j, 0.08, 0.08, 0.05, [0, -0.05, 0.78], CY, { r: Z, glow: true });
  blaster('foreR');
  if (A >= 3) { r.mod('a3', 'foreL', 0, 0, 0, [0, 0, -0.5]); blaster('a3'); }
  else r.box('foreL', 0.14, 0.14, 0.36, [0, -0.05, 0.18], MID).box('foreL', 0.05, 0.05, 0.16, [0.05, -0.05, 0.42], DK).box('foreL', 0.05, 0.05, 0.16, [-0.05, -0.05, 0.42], DK);
  // Pfad A – Schussfolge (Gelb)
  if (A >= 1) { r.mod('a1', 'head', -0.22, 0.16, 0.06, [-0.3, 0, 0]); r.cyl('a1', 0.06, 0.06, 0.24, [0, 0, 0], DK, { r: Z }).sph('a1', 0.055, [0, 0, 0.13], YE, { glow: true }).box('a1', 0.06, 0.04, 0.1, [0.06, 0, 0], YE); }
  if (A >= 2) { r.mod('a2', 'foreR', 0, -0.2, 0.24, [0, -0.4, 0]); r.cyl('a2', 0.13, 0.13, 0.14, [0, 0, 0], YE, { r: [0, 0, H] }).cyl('a2', 0.05, 0.05, 0.17, [0, 0, 0], DK, { r: [0, 0, H] }); for (let i = 0; i < 3; i++) r.box('a2', 0.24, 0.1, 0.02, [0, 0.3, -0.08 + i * 0.08], YE); }
  if (A >= 4) for (const s of A >= 3 ? ['R', 'L'] : ['R']) { const n = r.mod('a4' + s, 'muzzle' + s, 0, 0, 0, [0, 0, -0.3]); for (let i = 0; i < 3; i++) r.cyl(n, 0.035, 0.035, 0.26, [cos(i * 2.1 + H) * 0.09, sin(i * 2.1 + H) * 0.09, 0.08], DK, { r: Z }); r.cyl(n, 0.14, 0.14, 0.05, [0, 0, -0.04], YE, { r: Z }); }
  if (A >= 5) { r.mod('a5', 'torso', 0, 0.55, -0.38, [0, 0, -0.5]); for (const x of [-1, 1]) r.box('a5', 0.07, 0.7, 0.3, [0.34 * x, 0.25, -0.08], YE, { r: [-0.3, 0, -0.5 * x] }).cyl('a5', 0.07, 0.1, 0.2, [0.16 * x, -0.12, -0.05], DK, { r: [0.5, 0, 0] }).sph('a5', 0.07, [0.16 * x, -0.2, -0.11], YE, { glow: true }); }
  // Pfad B – Durchschlag (Rot)
  if (B >= 1) { r.mod('b1', 'foreR', 0, -0.05, 0.5, [0, 0, 0.4]); r.cyl('b1', 0.1, 0.1, 0.16, [0, 0, 0], RE, { r: Z }).box('b1', 0.06, 0.08, 0.3, [0, 0.13, -0.2], RE); }
  if (B >= 2) { r.mod('b2', 'muzzleR', 0, 0, 0, [0, 0, -0.4]); r.cyl('b2', 0.05, 0.05, 0.4, [0, 0, 0.2], DK, { r: Z }).cone('b2', 0.09, 0.2, [0, 0, 0.48], RE, { r: Z }); }
  if (B >= 3) { r.mod('b3', 'foreR', 0, -0.25, 0.3, [0, -0.4, 0]); r.cyl('b3', 0.12, 0.12, 0.2, [0, 0, 0], DK, { r: Z }).cyl('b3', 0.06, 0.06, 0.24, [0, 0, 0], RE, { r: Z }); r.mod('b3c', 'torso', 0, 0.74, 0.2, [0, 0, 0.4]); r.box('b3c', 0.56, 0.16, 0.1, [0, 0, 0], RE).box('b3c', 0.1, 0.3, 0.08, [0, -0.1, 0.03], RE); }
  if (B >= 4) { r.mod('b4', 'torso', -0.2, 0.5, -0.42, [0, -0.3, -0.4]); r.cyl('b4', 0.15, 0.15, 0.5, [0, 0, 0], MG, { glow: 1.3 }).cyl('b4', 0.17, 0.17, 0.08, [0, 0.27, 0], DK).cyl('b4', 0.17, 0.17, 0.08, [0, -0.27, 0], DK).box('b4', 0.3, 0.06, 0.06, [-0.16, 0.2, 0.2], MG, { r: [0, -0.6, 0] }); }
  if (B >= 5) {
    r.mod('b5', 'torso', -0.42, 1.0, -0.1, [0, 0.6, -0.4]); r.joint('muzzleB', 'b5', 0, 0, 1.0);
    r.cyl('b5', 0.17, 0.2, 1.0, [0, 0, 0.3], W, { r: Z }).cyl('b5', 0.22, 0.22, 0.14, [0, 0, 0.84], DK, { r: Z }).sph('b5', 0.13, [0, 0, 0.9], MG, { glow: true }).box('b5', 0.14, 0.3, 0.3, [0, -0.2, 0], DK);
    for (let i = 0; i < 3; i++) r.tor('b5', 0.22, 0.035, [0, 0, 0.1 + i * 0.22], MG, { glow: true });
  }
  // Pfad C – Spezial (Cyan)
  if (C >= 1) { r.mod('c1', 'head', 0, 0.2, 0, [0, 0.4, 0]); for (const x of [-1, 1]) r.cyl('c1', 0.13, 0.13, 0.05, [0.21 * x, -0.04, 0], CY, { r: [0, 0, H] }).sph('c1', 0.05, [0.24 * x, -0.04, 0], CY, { glow: true }); r.cyl('c1', 0.02, 0.02, 0.6, [-0.1, 0.36, -0.12], MID).sph('c1', 0.06, [-0.1, 0.68, -0.12], CY, { glow: true }); }
  if (C >= 2) { r.mod('c2', 'base', 0, 0.02, 0, [0, -0.3, 0]); r.tor('c2', 0.44, 0.04, [0, 0, 0], CY, { r: Z, glow: true }).box('c2', 0.12, 0.12, 0.12, [0.44, 0, 0], DK).box('c2', 0.12, 0.12, 0.12, [-0.44, 0, 0], DK); }
  if (C >= 3) { r.mod('c3', 'torso', 0, 0.78, 0, [0, 0.4, 0]); for (const x of [-1, 1]) r.box('c3', 0.26, 0.06, 0.3, [0.5 * x, 0, 0], DK).cone('c3', 0.11, 0.26, [0.5 * x, 0.16, 0], CY, { glow: true }); }
  if (C >= 4) { r.mod('c4', 'torso', 0, 0.84, -0.3, [0, 0, -0.4]); r.box('c4', 0.6, 0.1, 0.12, [0, 0, 0], MID); for (const x of [-1, 1]) r.cyl('c4', 0.04, 0.04, 0.2, [0.26 * x, 0.12, 0], CY).sph('c4', 0.05, [0.26 * x, 0.24, 0], CY, { glow: true }); }
  if (C >= 5) { r.mod('c5', 'head', 0, 0.36, -0.04, [0, 0.4, 0]); r.box('c5', 0.05, 0.32, 0.44, [0, 0.06, 0], CY, { glow: true, r: [-0.3, 0, 0] }); r.mod('c5c', 'torso', 0, 0.42, 0.3, [0, 0, 0.3]); r.sph('c5c', 0.17, [0, 0, 0], CY, { glow: 2 }).tor('c5c', 0.2, 0.03, [0, 0, 0], W); }
  return r.bake();
}
function flitzAnim(r, s) {
  const j = r.j, t = s.t, f = s.fold, al = s.alert * (1 - f), wk = s.walk;
  j.base.position.y += sin(t * 2.3) * 0.025 * (1 - f) - f * 0.58 + ease.bump(s.up) * 0.4 - s.land * 0.18;
  j.torso.rotation.x = sin(t * 1.15) * 0.04 + f * 0.95 + s.stun * 0.25 + s.land * 0.2;
  j.torso.rotation.y = sin(t * 0.6) * 0.12 * (1 - al) + (s.up >= 0 ? ease.inOut(s.up) * PI * 2 : 0);
  j.torso.rotation.z = s.stun * sin(t * 38) * 0.03;
  j.head.rotation.y = sin(t * 0.8 + 1) * 0.5 * (1 - al); j.head.rotation.x = f * 0.7 + s.stun * 0.5 - al * 0.05;
  for (const [sd, x, ph] of [['R', -1, 0], ['L', 1, PI]]) {
    const leg = j['leg' + sd], shin = j['shin' + sd], foot = j['foot' + sd], w = sin(t * 11 + ph) * wk;
    leg.rotation.x = -f * 1.15 + w * 0.75 - s.land * 0.4 + sin(t * 2.3) * 0.02; shin.rotation.x = f * 2.0 + Math.max(0, -w) * 0.9 + s.land * 0.7; foot.rotation.x = -f * 0.85 - s.land * 0.3 + Math.max(0, w) * 0.3;
    leg.rotation.z = x * (0.06 + s.hyper * 0.12);
    const arm = j['arm' + sd], fore = j['fore' + sd], armed = sd === 'R' || r.j.a3, k = s.kick[sd === 'R' ? 0 : 1] || 0;
    if (armed) { arm.rotation.x = lerp(0.55 + sin(t * 1.3 + ph) * 0.06, -s.pitch, al) - k * 0.14 + f * 0.9 - wk * w * 0.4; fore.position.z -= k * 0.16; fore.rotation.x = -k * 0.1; arm.rotation.z = x * (0.08 - f * 0.2) + x * ease.bump(s.up) * 0.9; }
    else { arm.rotation.x = 0.75 + sin(t * 1.3) * 0.08 - al * 0.5 + f * 0.6 + wk * w * 0.5; arm.rotation.z = x * 0.12 + x * ease.bump(s.up) * 0.9; }
  }
  if (j.a2) j.a2.rotation.x = t * (2 + al * 14);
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
function bollwerk([A, B, C]) {
  const r = new Rig();
  r.joint('base', 'root', 0, 0.52, 0); r.joint('torso', 'base', 0, 0.28, 0); r.joint('head', 'torso', 0, 0.86, 0.18);
  for (const x of [-1, 1]) {
    r.box('base', 0.42, 0.44, 1.5, [0.64 * x, -0.2, 0], DK).cyl('base', 0.22, 0.22, 0.42, [0.64 * x, -0.2, 0.75], DK, { r: [0, 0, H] }).cyl('base', 0.22, 0.22, 0.42, [0.64 * x, -0.2, -0.75], DK, { r: [0, 0, H] })
      .box('base', 0.48, 0.1, 1.4, [0.64 * x, 0.06, 0], OR);
    for (let i = -1; i <= 1; i++) r.cyl('base', 0.15, 0.15, 0.06, [0.86 * x, -0.22, i * 0.55], MID, { r: [0, 0, H] }).cyl('base', 0.06, 0.06, 0.08, [0.87 * x, -0.22, i * 0.55], OR, { r: [0, 0, H] });
  }
  r.box('base', 0.9, 0.3, 1.2, [0, -0.08, 0], MID).cyl('base', 0.46, 0.5, 0.14, [0, 0.16, 0], DK, { seg: 12 });
  r.box('torso', 1.1, 0.66, 0.82, [0, 0.42, 0], OR).wedge('torso', 0.9, 0.5, 0.3, [0, 0.42, 0.52], OR).box('torso', 0.7, 0.14, 0.06, [0, 0.3, 0.66], DK)
    .box('torso', 0.74, 0.5, 0.3, [0, 0.4, -0.52], DK).box('torso', 1.14, 0.1, 0.86, [0, 0.1, 0], DK);
  for (const x of [-1, 1]) r.cyl('torso', 0.06, 0.06, 0.4, [0.26 * x, 0.72, -0.6], MID).box('torso', 0.16, 0.05, 0.04, [0.3 * x, 0.52, 0.56], '#ffb040', { glow: true });
  r.box('head', 0.36, 0.24, 0.32, [0, 0.1, 0], DK).box('head', 0.26, 0.07, 0.05, [0, 0.12, 0.16], '#ffb040', { glow: true }).box('head', 0.4, 0.06, 0.36, [0, 0.24, -0.02], OR);
  for (const [s, x] of [['R', -1], ['L', 1]]) {
    const pod = r.joint('pod' + s, 'torso', 0.76 * x, 0.92, -0.05); r.joint('m' + s, pod, 0, 0, 0.5); r.joint('lid' + s, pod, 0, 0.26, 0.47);
    r.box(pod, 0.52, 0.52, 0.9, [0, 0, 0], OR).box(pod, 0.56, 0.56, 0.1, [0, 0, 0.4], DK).box(pod, 0.56, 0.1, 0.94, [0, -0.28, 0], DK).box(pod, 0.3, 0.3, 0.12, [0, 0, -0.48], DK);
    for (const a of [-1, 1]) for (const b of [-1, 1]) r.cyl(pod, 0.09, 0.09, 0.06, [0.12 * a, 0.12 * b, 0.445], '#10141f', { r: Z });
    r.box('lid' + s, 0.52, 0.52, 0.05, [0, -0.26, 0], DK).box('lid' + s, 0.4, 0.08, 0.06, [0, -0.26, 0.01], OR);
    r.cyl('torso', 0.14, 0.14, 0.2, [0.6 * x, 0.72, -0.05], DK, { r: [0, 0, H] });
    if (s === 'L' || C < 2) { const arm = r.joint('arm' + s, 'torso', 0.72 * x, 0.36, 0.14); r.box(arm, 0.2, 0.36, 0.24, [0, -0.16, 0], DK).box(arm, 0.28, 0.3, 0.34, [0, -0.46, 0.1], OR).box(arm, 0.08, 0.14, 0.2, [0.08, -0.62, 0.26], DK).box(arm, 0.08, 0.14, 0.2, [-0.08, -0.62, 0.26], DK); }
    if (A >= 1) { const n = r.mod('a1' + s, pod, 0, 0, 0, [0, 0, -0.3]); for (const a of [-1, 1]) for (const b of [-1, 1]) r.cone(n, 0.075, 0.16, [0.12 * a, 0.12 * b, 0.46], RE, { r: Z, glow: 1.1 }); r.box(n, 0.06, 0.44, 0.74, [0.29 * x, 0, -0.04], YE); }
    if (A >= 2) { const n = r.mod('a2' + s, pod, 0, 0.37, 0, [0, -0.3, 0]); r.box(n, 0.52, 0.24, 0.9, [0, 0, 0], OR).box(n, 0.56, 0.26, 0.1, [0, 0, 0.4], DK); for (const a of [-1, 1]) r.cyl(n, 0.09, 0.09, 0.06, [0.12 * a, 0, 0.445], '#10141f', { r: Z }).cone(n, 0.075, 0.16, [0.12 * a, 0, 0.46], RE, { r: Z, glow: 1.1 }); }
    if (A >= 3) { const n = r.mod('a3' + s, pod, 0.36 * x, -0.04, 0.1, [-0.3 * x, 0, 0]); r.box(n, 0.16, 0.34, 0.5, [0, 0, 0], YE); for (let i = -1; i <= 1; i++) r.cone(n, 0.05, 0.14, [0, i * 0.1, 0.28], RE, { r: Z }); }
  }
  if (A >= 4) { r.mod('a4', 'torso', 0, 1.0, -0.5, [0, -0.6, 0]); r.box('a4', 0.74, 0.56, 0.34, [0, 0, 0], DK); for (let i = 0; i < 6; i++) r.cyl('a4', 0.08, 0.08, 0.1, [-0.24 + (i % 3) * 0.24, 0.3, -0.08 + (i / 3 | 0) * 0.16], MID).cone('a4', 0.06, 0.14, [-0.24 + (i % 3) * 0.24, 0.36, -0.08 + (i / 3 | 0) * 0.16], RE, { glow: 1.2 }); }
  if (A >= 5) { r.mod('a5', 'torso', 0, 1.32, -0.42, [0, -0.5, -0.5]); for (const x of [-1, 1]) { r.box('a5', 0.56, 0.74, 0.42, [0.86 * x, 0.1, 0], OR, { r: [-0.5, 0, 0.2 * x] }).box('a5', 0.6, 0.1, 0.46, [0.86 * x, 0.1, 0], YE, { r: [-0.5, 0, 0.2 * x] }); for (let i = 0; i < 4; i++) r.cone('a5', 0.08, 0.2, [(0.72 + (i % 2) * 0.28) * x, 0.36 + (i > 1 ? 0.12 : -0.02), 0.2 + (i > 1 ? 0.2 : 0.02)], RE, { r: [-0.5 + H, 0, 0], glow: 1.3 }); } r.box('a5', 1.3, 0.12, 0.14, [0, -0.2, 0], DK); }
  // Pfad B – Kanone
  if (B >= 1) {
    r.mod('cannon', 'torso', 0, 0.5, 0.56, [0, 0, -0.6]); r.joint('mC', 'cannon', 0, 0, B >= 4 ? 1.6 : B >= 2 ? 1.2 : 0.74);
    r.box('cannon', 0.34, 0.32, 0.3, [0, 0, 0], DK).cyl('cannon', 0.1, 0.12, 0.6, [0, 0, 0.42], MID, { r: Z }).cyl('cannon', 0.13, 0.13, 0.06, [0, 0, 0.7], RE, { r: Z });
    if (B >= 2) { r.mod('b2', 'cannon', 0, 0, 0.7, [0, 0, -0.5]); r.cyl('b2', 0.08, 0.08, 0.5, [0, 0, 0.22], MID, { r: Z }).box('b2', 0.26, 0.14, 0.14, [0, 0, 0.46], RE); }
    if (B >= 3) { r.mod('b3', 'cannon', 0, -0.24, 0.08, [0, -0.4, 0]); r.cyl('b3', 0.19, 0.19, 0.2, [0, 0, 0], RE, { r: [0, 0, H] }).cyl('b3', 0.08, 0.08, 0.24, [0, 0, 0], DK, { r: [0, 0, H] }); r.tor('b3', 0.15, 0.03, [0, 0.24, 0.36], BL, { glow: true }).tor('b3', 0.15, 0.03, [0, 0.24, 0.54], BL, { glow: true }); }
    if (B >= 4) { r.mod('b4', 'cannon', 0, 0, 0.9, [0, 0, -0.8]); for (const y of [-1, 1]) r.box('b4', 0.08, 0.08, 1.3, [0, 0.13 * y, 0], W); r.box('b4', 0.035, 0.12, 1.25, [0, 0, 0], RE, { glow: 1.5 }).box('b4', 0.2, 0.4, 0.08, [0, 0, -0.5], DK).box('b4', 0.2, 0.4, 0.08, [0, 0, 0.3], DK); }
    if (B >= 5) { r.mod('b5', 'cannon', 0, 0, 0.5, [0, 0, -0.3]); for (let i = 0; i < 4; i++) r.box('b5', 0.05, 0.4, 0.5, [cos(i * H + H / 2) * 0.24, sin(i * H + H / 2) * 0.24, 0], YE, { r: [0, 0, i * H + H / 2 + H] }); r.mod('b5s', 'torso', 0, 0.86, -0.3, [0, 0.4, 0]); for (let i = -1; i <= 1; i++) r.cyl('b5s', 0.09, 0.09, 0.3, [i * 0.22, 0, 0], RE, { glow: 1.4 }).cyl('b5s', 0.11, 0.11, 0.06, [i * 0.22, 0.16, 0], DK); }
  }
  // Pfad C – Brand
  if (C >= 1) { r.mod('c1', 'torso', 0, 0.34, -0.36, [0, 0, -0.4]); for (const x of [-1, 1]) r.cyl('c1', 0.16, 0.16, 0.6, [0.46 * x, 0, -0.3], RE).cyl('c1', 0.18, 0.18, 0.07, [0.46 * x, 0.28, -0.3], DK).box('c1', 0.2, 0.06, 0.06, [0.46 * x, 0.1, -0.13], YE); }
  if (C >= 2) {
    r.mod('throw', 'torso', -0.76, 0.42, 0.1, [-0.5, 0, 0]); r.joint('throw2', 'throw', 0, -0.5, 0); r.joint('scoop', 'throw2', 0, -0.62, 0.06); r.joint('can', 'scoop', 0, 0.02, 0.1);
    r.sph('throw', 0.19, [0, 0, 0], DK).box('throw', 0.16, 0.46, 0.18, [0, -0.26, 0], OR).cyl('throw2', 0.1, 0.1, 0.22, [0, 0, 0], DK, { r: [0, 0, H] }).box('throw2', 0.12, 0.56, 0.14, [0, -0.3, 0], MID)
      .box('scoop', 0.3, 0.06, 0.34, [0, -0.1, 0.1], DK).box('scoop', 0.06, 0.2, 0.34, [0.15, 0, 0.1], DK).box('scoop', 0.06, 0.2, 0.34, [-0.15, 0, 0.1], DK).box('scoop', 0.3, 0.2, 0.06, [0, 0, -0.07], DK)
      .cyl('can', 0.1, 0.1, 0.24, [0, 0, 0], RE, { r: Z }).cyl('can', 0.105, 0.105, 0.05, [0, 0, 0], YE, { r: Z });
  }
  if (C >= 3) { r.mod('c3', 'torso', 0, 0.2, 0.6, [0, 0, 0.3]); for (const x of [-1, 1]) r.cyl('c3', 0.06, 0.08, 0.16, [0.34 * x, 0, 0.06], DK, { r: Z }).cone('c3', 0.05, 0.16, [0.34 * x, 0, 0.2], '#ffb040', { r: Z, glow: 2 }).box('c3', 0.05, 0.5, 0.05, [0.52 * x, 0.2, -0.3], RE); }
  if (C >= 4) { r.mod('c4', 'base', 0, -0.1, 0, [0, 0.5, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) r.cyl('c4', 0.09, 0.09, 0.44, [0.92 * x, -0.1, 0.5 * z], MID).cyl('c4', 0.17, 0.17, 0.07, [0.92 * x, -0.36, 0.5 * z], YE); }
  if (C >= 5) { r.mod('c5', 'torso', 0, 1.0, -0.56, [0, -0.6, 0]); for (const x of [-1, 1]) r.cyl('c5', 0.13, 0.16, 0.9, [0.26 * x, 0.1, 0], DK).tor('c5', 0.16, 0.035, [0.26 * x, 0.5, 0], '#ffb040', { r: Z, glow: 2 }).tor('c5', 0.17, 0.035, [0.26 * x, 0.2, 0], '#ff5a1e', { r: Z, glow: 2 }); r.mod('c5v', 'torso', 0, 0.42, 0.68, [0, 0, 0.2]); for (let i = -1; i <= 1; i++) r.box('c5v', 0.5, 0.04, 0.03, [0, i * 0.08, 0], '#ff7a1e', { glow: 2 }); }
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
function funke([A, B, C]) {
  const r = new Rig();
  r.joint('base', 'root', 0, 1.55, 0); r.joint('body', 'base', 0, 0, 0); r.joint('eye', 'body', 0, 0.08, 0.46); r.joint('ring', 'base', 0, 0, 0, 0.3, 0, 0); r.joint('ant', 'body', 0, 0.5, 0); r.joint('thr', 'body', 0, -0.62, 0);
  r.sph('body', 0.56, [0, 0, 0], CR, { s: [1, 0.92, 1] }).tor('body', 0.555, 0.05, [0, 0, 0], GR, { r: Z }).cyl('body', 0.36, 0.14, 0.3, [0, -0.52, 0], DK).cyl('body', 0.2, 0.26, 0.1, [0, 0.5, 0], GR);
  r.sph('eye', 0.21, [0, 0, 0], DK, { s: [1, 1, 0.5] }).sph('eye', 0.13, [0, 0, 0.07], GR, { glow: 1.8, s: [1, 1, 0.5] }).sph('eye', 0.04, [0.04, 0.04, 0.13], W, { glow: 2 });
  r.sph('thr', 0.15, [0, -0.06, 0], CY, { glow: 1.7, s: [1, 1.4, 1] });
  r.cyl('ant', 0.02, 0.02, 0.46, [0, 0.27, 0], MID).sph('ant', 0.07, [0, 0.54, 0], GR, { glow: 1.8 });
  r.tor('ring', 0.86, 0.035, [0, 0, 0], GR, { r: Z }); for (let i = 0; i < 3; i++) r.sph('ring', 0.07, [cos(i * 2.094) * 0.86, 0, sin(i * 2.094) * 0.86], W, { glow: 1.6 });
  for (const [s, x] of [['R', -1], ['L', 1]]) {
    r.joint('arm' + s, 'body', 0.56 * x, -0.06, 0.05); r.joint('fore' + s, 'arm' + s, 0, -0.36, 0); r.joint('muzzle' + s, 'fore' + s, 0, 0, 0.44);
    r.sph('arm' + s, 0.1, [0, 0, 0], GR).cyl('arm' + s, 0.045, 0.045, 0.34, [0, -0.18, 0], MID).sph('fore' + s, 0.07, [0, 0, 0], DK).cyl('fore' + s, 0.04, 0.04, 0.32, [0, 0, 0.17], MID, { r: Z });
    for (let i = 0; i < 3; i++) r.box('fore' + s, 0.03, 0.03, 0.14, [cos(i * 2.094) * 0.07, sin(i * 2.094) * 0.07, 0.38], DK); r.sph('fore' + s, 0.055, [0, 0, 0.4], GR, { glow: 1.8 });
    if (C >= 2) { const n = r.mod('c2' + s, 'fore' + s, 0.1 * x, 0, 0.2, [0.3 * x, 0, 0]); r.cyl(n, 0.24, 0.24, 0.03, [0, 0, 0], CY, { r: [0, 0, H], seg: 6, glow: 1.2 }).cyl(n, 0.1, 0.1, 0.05, [0, 0, 0], W, { r: [0, 0, H], seg: 6 }); }
  }
  // Pfad A – Verstärker (Gelb)
  if (A >= 1) { r.mod('a1', 'ant', 0, 0.62, 0, [0, 0.4, 0]); r.cyl('a1', 0.2, 0.05, 0.14, [0, 0.06, 0], YE).sph('a1', 0.04, [0, 0.16, 0], YE, { glow: 2 }); }
  if (A >= 2) { r.mod('ring2', 'base', 0, 0, 0, [0, 0.5, 0], 0, 0, H); r.tor('ring2', 0.74, 0.03, [0, 0, 0], YE, { r: Z, glow: 1.3 }).sph('ring2', 0.06, [0.74, 0, 0], W, { glow: 2 }); }
  if (A >= 3) { r.mod('orbit', 'base', 0, 0.25, 0, [0, 0.6, 0]); for (let i = 0; i < 3; i++) { const x = cos(i * 2.094) * 1.15, z = sin(i * 2.094) * 1.15; r.cone('orbit', 0.09, 0.2, [x, 0.1, z], YE, { glow: 1.6 }).cone('orbit', 0.09, 0.2, [x, -0.1, z], YE, { glow: 1.6, r: [PI, 0, 0] }); } }
  if (A >= 4) { r.mod('a4', 'body', 0, 0.42, 0, [0, -0.3, 0]); for (const x of [-1, 1]) r.cyl('a4', 0.03, 0.08, 0.4, [0.36 * x, 0.18, 0], MID, { r: [0, 0, -0.6 * x] }).sph('a4', 0.08, [0.48 * x, 0.36, 0], YE, { glow: 2 }); }
  if (A >= 5) { r.mod('a5', 'body', 0, 0, 0, [0, 0, -0.6]); r.tor('a5', 0.42, 0.04, [0, 1.05, 0], YE, { r: Z, glow: 2 }); for (const x of [-1, 1]) { r.box('a5', 0.5, 0.74, 0.04, [0.86 * x, 0.2, -0.42], DK, { r: [0, -0.5 * x, 0] }); for (let i = 0; i < 4; i++) r.box('a5', 0.4, 0.04, 0.05, [0.86 * x, -0.04 + i * 0.16, -0.4], YE, { r: [0, -0.5 * x, 0], glow: 1.5 }); } }
  // Pfad B – Störfeld (Rot)
  if (B >= 1) { r.mod('b1', 'body', 0, -0.74, 0, [0, 0.3, 0]); r.cyl('b1', 0.16, 0.38, 0.16, [0, 0, 0], RE).tor('b1', 0.38, 0.03, [0, -0.08, 0], RE, { r: Z, glow: 1.6 }); }
  if (B >= 2) { r.mod('radar', 'body', 0, 0.52, -0.26, [0, -0.3, 0]); r.cyl('radar', 0.025, 0.025, 0.3, [0, 0.15, 0], MID).box('radar', 0.4, 0.16, 0.04, [0, 0.36, 0], RE).box('radar', 0.06, 0.06, 0.12, [0, 0.36, 0.07], W, { glow: 1.5 }); }
  if (B >= 3) { r.mod('b3', 'body', 0, -0.3, -0.26, [0, 0, -0.4]); for (const x of [-1, 1]) r.cyl('b3', 0.1, 0.1, 0.4, [0.5 * x, 0, 0], RU).cyl('b3', 0.11, 0.11, 0.05, [0.5 * x, 0.1, 0], DK).cone('b3', 0.06, 0.16, [0.5 * x, -0.02, 0.28], DK, { r: [-H, 0, 0] }); }
  if (B >= 4) { r.mod('b4', 'ant', 0, 0.1, 0, [0, 0.5, 0]); for (let i = 0; i < 3; i++) r.tor('b4', 0.17 - i * 0.03, 0.03, [0, 0.08 + i * 0.1, 0], BL, { r: Z, glow: 1.8 }); }
  if (B >= 5) { r.mod('clock', 'base', 0, -0.1, 0, [0, -0.8, 0]); r.tor('clock', 1.25, 0.04, [0, 0, 0], RE, { r: Z, glow: 1.8 }); for (let i = 0; i < 12; i++) r.box('clock', 0.05, 0.05, i % 3 ? 0.12 : 0.24, [cos(i * PI / 6) * 1.25, 0, sin(i * PI / 6) * 1.25], W, { r: [0, -i * PI / 6 + H, 0], glow: 1.4 }); r.joint('hand', 'clock', 0, 0, 0); r.box('hand', 0.04, 0.04, 1.1, [0, 0, 0.6], RE, { glow: 2 }); }
  // Pfad C – Versorgung (Cyan)
  if (C >= 1) { r.mod('c1', 'body', 0, -0.62, -0.34, [0, 0.4, 0]); r.cyl('c1', 0.03, 0.03, 0.3, [0, -0.1, 0], MID).box('c1', 0.3, 0.08, 0.1, [0, -0.28, 0], RE).box('c1', 0.08, 0.16, 0.1, [0.11, -0.38, 0], W).box('c1', 0.08, 0.16, 0.1, [-0.11, -0.38, 0], W); }
  if (C >= 3) { r.mod('c3', 'body', 0, 0.12, -0.56, [0, 0, -0.4]); r.cyl('c3', 0.17, 0.17, 0.42, [0, 0, 0], W).box('c3', 0.06, 0.22, 0.04, [0, 0, -0.17], GR, { glow: 1.6 }).box('c3', 0.22, 0.06, 0.04, [0, 0, -0.17], GR, { glow: 1.6 }); }
  if (C >= 4) { r.mod('c4', 'body', 0, -0.32, 0.42, [0, 0, 0.3]); r.cyl('c4', 0.2, 0.16, 0.12, [0, 0, 0], DK, { r: [H + 0.5, 0, 0] }).sph('c4', 0.13, [0, -0.02, 0.05], GR, { glow: 2, s: [1, 1, 0.5] }); }
  if (C >= 5) { r.mod('c5', 'body', 0, 0.2, -0.62, [0, 0, -0.5]); r.box('c5', 0.64, 0.5, 0.3, [0, 0, -0.06], DK).cyl('c5', 0.08, 0.1, 0.5, [0.2, 0.46, -0.08], MID).box('c5', 0.5, 0.06, 0.04, [0, -0.12, 0.1], CY, { glow: 1.5 }); r.joint('gear', 'c5', -0.14, 0.06, -0.24); r.cyl('gear', 0.2, 0.2, 0.06, [0, 0, 0], YE, { r: Z, seg: 8 }); for (let i = 0; i < 8; i++) r.box('gear', 0.07, 0.07, 0.06, [cos(i * PI / 4) * 0.23, sin(i * PI / 4) * 0.23, 0], YE, { r: [0, 0, i * PI / 4] }); }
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
    arm.rotation.z = x * (0.25 + sin(t * 1.4 + i) * 0.08 + up * 1.9 + ease.bump(s.up) * 1.2 - f * 0.2); arm.rotation.x = -al * 0.5 + f * 1.2;
    fore.rotation.x = lerp(0.9, -0.1 - s.pitch, al) - up * 0.8; fore.position.z -= k * 0.08;
  }
  if (j.ring2) j.ring2.rotation.x = -s.spin * 1.3;
  if (j.orbit) { j.orbit.rotation.y = s.spin * 0.6; j.orbit.position.y += sin(t * 2.2) * 0.08; }
  if (j.radar) j.radar.rotation.y = t * 2.4;
  if (j.clock) { j.clock.rotation.y = -t * 0.25; j.hand.rotation.y = t * 1.6; }
  if (j.gear) j.gear.rotation.z = t * 2;
  if (j.a4) j.a4.scale.setScalar(1 + (s.ab === 'overload' ? sin(t * 40) * 0.08 : 0));
  void spin;
}

// Minidrohne des FLITZ
export function buildDrone() {
  const r = new Rig(); r.joint('d', 'root', 0, 0, 0); r.joint('rot', 'd', 0, 0.12, 0);
  r.sph('d', 0.16, [0, 0, 0], W, { s: [1, 0.7, 1.2] }).sph('d', 0.07, [0, 0, 0.16], CY, { glow: 2 }).box('d', 0.5, 0.03, 0.08, [0, 0.03, 0], MID).cyl('d', 0.03, 0.03, 0.14, [0, -0.02, 0.2], DK, { r: Z });
  r.box('rot', 0.5, 0.012, 0.05, [0, 0, 0], CY, { glow: 1.2 }).box('rot', 0.05, 0.012, 0.5, [0, 0, 0], CY, { glow: 1.2 });
  return r.bake();
}

export const BLUEPRINTS = {
  flitz: { build: flitz, anim: flitzAnim, turret: false, height: 2.3, muzzle: (r, w, barrel) => r.j.muzzleB && w === 'blaster' ? 'muzzleB' : barrel === 1 && r.j.a3 ? 'muzzleL' : 'muzzleR', kickSlot: (r, w, barrel) => r.j.muzzleB ? 2 : barrel },
  bollwerk: { build: bollwerk, anim: bollwerkAnim, turret: true, height: 2.4, muzzle: (r, w, barrel) => w === 'cannon' ? 'mC' : w === 'napalm' ? 'scoop' : barrel ? 'mL' : 'mR', kickSlot: (r, w, barrel) => w === 'cannon' ? 2 : w === 'napalm' ? 3 : barrel },
  funke: { build: funke, anim: funkeAnim, turret: false, height: 2.6, muzzle: (r, w, barrel) => barrel ? 'muzzleL' : 'muzzleR', kickSlot: () => 0 },
};

// Neutraler Animationszustand; die Ansicht füllt ihn je Bild.
export function newAnimState() {
  return { t: Math.random() * 10, alert: 0, pitch: 0, yaw: 0, fold: 1, stun: 0, up: -1, land: 0, walk: 0, kick: [0, 0, 0, 0], wind: {}, reload: {}, salvo: 0, throwT: 0, ab: null, abK: 0, hyper: 0, spin: 0 };
}

export function buildRobot(type, tiers) {
  const bp = BLUEPRINTS[type], rig = bp.build(tiers);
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

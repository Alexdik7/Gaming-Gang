// Aufwendige prozedurale Kreaturen (kein passendes CC0-Modell): Eisenschildkröte und Mantisklinge.
// Jede Form hat eine eigene Silhouette; Gelenke sind Gruppen und werden in tick() animiert.
import * as THREE from 'three';
import { toon, glow, flat, mk, geo, anim } from './toon.js';

const PI = Math.PI;
const S = (n = 14) => geo.sphere(n), C = (n = 10) => geo.cone(n), Y = (n = 10) => geo.cyl(n), B = () => geo.box(), D = () => geo.dodec();
const add = (par, g, m, o = {}) => { const x = mk(g, m, o); par.add(x); return x; };
const grp = (par, p = [0, 0, 0], r = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); par.add(g); return g; };
const UP = new THREE.Vector3(0, 1, 0);
// Glänzendes Anime-Auge (Weiß, Iris, Pupille, zwei Glanzpunkte)
function eye(par, p, s, iris, sd, glowIt = false) {
  const g = grp(par, p, [0, sd * 0.45, 0]);
  add(g, S(), flat(glowIt ? iris : 0xfffaf4), { s: [s, s * 1.2, s * 0.5], ol: 0.006 });
  if (!glowIt) { add(g, S(), flat(iris), { p: [0, -s * 0.05, s * 0.3], s: [s * 0.72, s * 0.9, s * 0.3], ol: false }); add(g, S(8), flat(0x10101a), { p: [0, -s * 0.05, s * 0.44], s: [s * 0.36, s * 0.5, s * 0.12], ol: false }); }
  add(g, S(8), flat(0xffffff), { p: [s * 0.25, s * 0.32, s * 0.5], s: s * 0.2, ol: false });
  add(g, S(8), flat(0xffffff), { p: [-s * 0.2, -s * 0.3, s * 0.48], s: s * 0.1, ol: false });
  return g;
}
// Teil auf eine Ellipsoid-Oberfläche setzen, Achse +Y entlang der Normalen
function onShell(par, g, m, th, ph, R, size, o = {}) {
  const n = new THREE.Vector3(Math.sin(ph) * Math.cos(th) / R[0], Math.cos(ph) / R[1], Math.sin(ph) * Math.sin(th) / R[2]).normalize();
  const p = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * R[0], R[3] + Math.cos(ph) * R[1], Math.sin(ph) * Math.sin(th) * R[2]);
  const x = mk(g, m, { ol: o.ol ?? 0.006 }); x.position.copy(p).addScaledVector(n, o.lift || 0); x.quaternion.setFromUnitVectors(UP, n); x.scale.set(...size); par.add(x); return x;
}
const skinOf = s => s === 1 || s === 'moon' ? 1 : s === 2 || s === 'star' ? 2 : 0;

// ───────────────────────── EISENSCHILDKRÖTE ─────────────────────────
const TPAL = [
  { shell: 0x3f86a8, plate: 0x6fb8d4, edge: 0x2a5a78, rim: 0xe0b860, skin: 0x3aa088, skin2: 0x9ae0c0, belly: 0xf0d898, iris: 0x2a8a6a },
  { shell: 0x3a4250, plate: 0x8c98ac, edge: 0x262c38, rim: 0xd0a040, skin: 0x2f8070, skin2: 0x86d0b0, belly: 0xe0c888, iris: 0x2a7a8a },
  { shell: 0x6a6052, plate: 0x8a806c, edge: 0x4a4236, rim: 0x6e8a4a, skin: 0x4a8a62, skin2: 0xa0d0a8, belly: 0xd8c898, iris: 0x3ad0a0 },
];
export function turtle(o) {
  const st = o.stage || 0, tiers = o.tiers || [0, 0, 0], sk = skinOf(o.skin);
  const P = { ...TPAL[st] };
  if (sk === 1) Object.assign(P, { shell: 0xc8d8f0, plate: 0xf0f6ff, edge: 0x8aa0c8, rim: 0xffffff });
  if (sk === 2) Object.assign(P, { shell: 0x26305e, plate: 0x4a5aa8, edge: 0x141838, rim: 0x9fb4ff });
  const root = new THREE.Group(), body = grp(root), sc = [0.95, 1.12, 1.32][st]; body.scale.setScalar(sc);
  const shellM = toon(P.shell), plateM = toon(P.plate), edgeM = toon(P.edge), rimM = toon(P.rim), skin = toon(P.skin), skin2 = toon(P.skin2), belly = toon(P.belly), claw = toon(0xf0e8d8);
  const R = [0.44, 0.34, 0.5, 0.17]; // Panzer-Ellipsoid (rx, ry, rz, y)
  add(body, new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI / 2), shellM, { p: [0, R[3], 0], s: [R[0], R[1], R[2]], ol: 0.012 });
  add(body, S(), belly, { p: [0, 0.14, 0], s: [0.4, 0.07, 0.46] });
  add(body, geo.torus(0.12), rimM, { p: [0, R[3], 0], r: [PI / 2, 0, 0], s: [R[0] + 0.01, R[2] + 0.01, 0.55], ol: 0.008 });
  // Randschilde
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; add(body, B(), i % 2 ? rimM : edgeM, { p: [Math.cos(a) * (R[0] + 0.035), R[3] - 0.01, Math.sin(a) * (R[2] + 0.035)], r: [0, -a, 0.25], s: [0.05, 0.05, 0.1], ol: false }); }
  // Rückenschuppen: Mitte + zwei Ringe (Sechsecke mit dunkler Kante)
  const scutes = [[0, 0, 0.15], ...Array.from({ length: 6 }, (_, i) => [i / 6 * PI * 2 + PI / 6, 0.72, 0.12]), ...Array.from({ length: 9 }, (_, i) => [i / 9 * PI * 2, 1.18, 0.095])];
  if (st < 2) for (const [th, ph, s] of scutes) {
    onShell(body, Y(6), edgeM, th, ph, R, [s * 1.15, 0.03, s * 1.15], { ol: false });
    onShell(body, Y(6), plateM, th, ph, R, [s, 0.045, s], { lift: 0.012, ol: false });
    if (st === 1) { onShell(body, S(8), toon(0xd0d6e0), th, ph, R, [0.018, 0.018, 0.018], { lift: 0.04, ol: false }); if (ph > 0.5 && ph < 1) onShell(body, C(), toon(0xe8ecf2), th, ph, R, [0.04, 0.14, 0.04], { lift: 0.06 }); }
  }
  if (st === 1) { // Stahlband + Schulterplatten
    add(body, geo.torus(0.06), toon(0x5a6272), { p: [0, R[3] + 0.06, 0], r: [PI / 2, 0, 0], s: [R[0] - 0.02, R[2] - 0.02, 0.6], ol: 0.006 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; add(body, S(8), toon(0xffd257), { p: [Math.cos(a) * (R[0] - 0.02), R[3] + 0.07, Math.sin(a) * (R[2] - 0.02)], s: 0.016, ol: false }); }
  }
  const drops = [];
  if (st === 2) { // Der Panzer ist ein Berg: Gipfel, Schnee, Kiefern, Wasserfall, Schrein
    const rock = toon(0x8a8274), rock2 = toon(0x6e675c), snow = toon(0xf4f8ff), pine = toon(0x2f7a46), pine2 = toon(0x3f9a56), moss = toon(0x5a9a40);
    for (const [x, y, z, s, r] of [[0, 0.62, -0.04, 0.24, 0], [-0.2, 0.5, 0.08, 0.17, 1], [0.21, 0.5, -0.1, 0.18, 2], [0.02, 0.48, 0.2, 0.14, 3], [-0.1, 0.46, -0.26, 0.15, 4]]) {
      add(body, D(), r % 2 ? rock2 : rock, { p: [x, y, z], r: [r, r * 1.7, r * 0.6], s: [s, s * 1.25, s], ol: 0.01 });
      add(body, C(7), snow, { p: [x, y + s * 1.05, z], r: [0, r, 0], s: [s * 0.55, s * 0.5, s * 0.55], ol: 0.006 });
    }
    add(body, C(7), snow, { p: [0, 0.98, -0.04], s: [0.09, 0.16, 0.09], ol: 0.006 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.3, r = 0.33 + (i % 3) * 0.03; const pg = grp(body, [Math.cos(a) * r, 0.36, Math.sin(a) * r * 1.1]); add(pg, C(7), i % 2 ? pine : pine2, { p: [0, 0.07, 0], s: [0.05, 0.12, 0.05], ol: 0.005 }); add(pg, C(7), i % 2 ? pine2 : pine, { p: [0, 0.13, 0], s: [0.035, 0.09, 0.035], ol: 0.005 }); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; add(body, S(8), moss, { p: [Math.cos(a) * (R[0] + 0.02), R[3] + 0.04, Math.sin(a) * (R[2] + 0.02)], s: [0.06, 0.03, 0.06], ol: false }); }
    add(body, B(), glow(0x7fd8ff, 0.75), { p: [0.26, 0.44, 0.16], r: [0, -0.6, -0.15], s: [0.05, 0.3, 0.01] });   // Wasserfall
    add(body, S(10), glow(0xbff4ff, 0.6), { p: [0.3, 0.29, 0.22], s: [0.07, 0.02, 0.06] });
    for (let i = 0; i < 4; i++) drops.push(add(body, S(6), glow(0xdff8ff, 0.9), { p: [0.27, 0.55, 0.17], s: 0.012 }));
    const sh = grp(body, [-0.16, 0.66, 0.12]); // kleiner Schrein auf einem Felsvorsprung
    add(sh, B(), toon(0xd8342c), { p: [0, 0.04, 0], s: [0.07, 0.07, 0.06], ol: 0.004 }); add(sh, C(4), toon(0x2a2a36), { p: [0, 0.1, 0], r: [0, PI / 4, 0], s: [0.075, 0.05, 0.075], ol: 0.004 });
    add(sh, S(8), glow(0xffd27a, 0.9), { p: [0, 0.04, 0.035], s: 0.012 });
  }
  // Hals + Kopf
  const neck = grp(body, [0, 0.19, 0.42]);
  add(neck, Y(), skin, { p: [0, 0.03, 0.05], r: [1.1, 0, 0], s: [0.085, 0.16, 0.085], ol: 0.008 });
  for (let i = 0; i < 3; i++) add(neck, geo.torus(0.25), skin2, { p: [0, 0.01 + i * 0.03, 0.02 + i * 0.03], r: [1.1, 0, 0], s: 0.085, ol: false });
  const head = grp(neck, [0, 0.1, 0.15]);
  add(head, S(), skin, { s: [0.16, 0.135, 0.17], ol: 0.01 });
  add(head, S(), skin2, { p: [0, -0.05, 0.06], s: [0.12, 0.07, 0.12], ol: false });
  add(head, C(4), toon(st === 2 ? 0x8a8274 : 0xe0d098), { p: [0, -0.02, 0.165], r: [PI / 2, PI / 4, 0], s: [0.055, 0.06, 0.035], ol: 0.006 });
  for (const sd of [-1, 1]) {
    eye(head, [sd * 0.085, 0.04, 0.115], 0.042, P.iris, sd, st === 2);
    add(head, S(8), flat(0xff9aa8), { p: [sd * 0.11, -0.025, 0.11], s: [0.025, 0.012, 0.01], ol: false });
  }
  if (st === 1) { // Stahlhelm mit Nasenhorn
    add(head, new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), toon(0x5a6272), { p: [0, 0.035, -0.01], s: [0.17, 0.12, 0.175], ol: 0.008 });
    add(head, B(), toon(0xffd257), { p: [0, 0.07, 0.12], r: [0.5, 0, 0], s: [0.025, 0.06, 0.02], ol: 0.004 });
    add(head, C(6), toon(0xe8ecf2), { p: [0, 0.04, 0.2], r: [1.1, 0, 0], s: [0.025, 0.08, 0.025], ol: 0.006 });
  }
  if (st === 2) { add(head, D(), toon(0x8a8274), { p: [0, 0.09, 0.02], r: [0.3, 0.5, 0], s: [0.14, 0.05, 0.12], ol: 0.008 }); for (const sd of [-1, 1]) add(head, S(8), toon(0x5a9a40), { p: [sd * 0.09, 0.1, -0.03], s: [0.04, 0.02, 0.04], ol: false }); }
  // Beine mit Gelenk
  const legs = [];
  for (const [x, z] of [[-0.31, 0.25], [0.31, 0.25], [-0.31, -0.25], [0.31, -0.25]]) {
    const L = grp(body, [x, 0.13, z]);
    add(L, CP(), skin, { p: [0, -0.04, 0], r: [0, 0, Math.sign(x) * 0.5], s: [0.085, 0.09, 0.085], ol: 0.008 });
    const foot = grp(L, [Math.sign(x) * 0.03, -0.09, 0]);
    add(foot, S(), skin, { s: [0.08, 0.045, 0.095], ol: 0.008 });
    for (const k of [-1, 0, 1]) add(foot, C(6), claw, { p: [k * 0.035, -0.01, 0.08 * Math.sign(z)], r: [Math.sign(z) * PI / 2, 0, 0], s: [0.012, 0.035, 0.012], ol: false });
    if (st >= 1) add(L, Y(8), toon(st === 1 ? 0x5a6272 : 0x6e675c), { p: [0, -0.02, 0], s: [0.1, 0.04, 0.1], ol: 0.005 });
    L.userData.ph = (x > 0) !== (z > 0) ? 0 : PI; legs.push(L);
  }
  const tail = grp(body, [0, 0.13, -0.5]); add(tail, C(), skin, { p: [0, 0, -0.04], r: [-PI / 2, 0, 0], s: [0.045, 0.11, 0.045], ol: 0.006 });
  // Pfad 2 (Festung): Kanone auf dem Panzer
  let cannon = null;
  if (tiers[1] >= 1) {
    cannon = grp(body, [0, st === 2 ? 0.72 : 0.55, -0.05]);
    add(cannon, S(), toon(0x4a4f5a), { s: [0.12, 0.1, 0.12], ol: 0.008 });
    add(cannon, Y(), toon(0x3a3e48), { p: [0, 0.07, 0.12], r: [PI / 2.6, 0, 0], s: [0.05 + tiers[1] * 0.008, 0.28, 0.05 + tiers[1] * 0.008], ol: 0.008 });
    add(cannon, geo.torus(0.3), toon(0xc8a060), { p: [0, 0.12, 0.25], r: [PI / 2.6 - PI / 2, 0, 0], s: 0.06, ol: false });
    if (tiers[1] >= 4) add(cannon, Y(), toon(0x3a3e48), { p: [0.09, 0.07, 0.12], r: [PI / 2.6, 0, 0], s: [0.04, 0.26, 0.04], ol: 0.006 });
  }
  anim(body, neck, head, tail, cannon, ...legs);
  const tick = (t, dt, s) => {
    const a = s.atk || 0, br = Math.sin(t * 1.6);
    // Angriff: aufbäumen (a≈1) und stampfen (a→0) – Stauchung beim Aufsetzen
    const lift = a > 0.5 ? (1 - a) * 0.16 : a * 0.16, squash = a > 0 && a < 0.35 ? (0.35 - a) * 0.25 : 0;
    body.position.y = lift; body.rotation.x = -lift * 1.2;
    body.scale.set(sc * (1 + squash + br * 0.008), sc * (1 - squash * 1.4 + br * 0.012), sc * (1 + squash + br * 0.008));
    neck.rotation.x = Math.sin(t * 0.9) * 0.08 - a * 0.25; head.rotation.y = Math.sin(t * 0.6) * 0.25; head.rotation.z = Math.sin(t * 0.7) * 0.05;
    legs.forEach(L => { L.rotation.x = Math.sin(t * 2.2 + L.userData.ph) * 0.12; L.rotation.z = a * 0.3 * Math.sign(L.position.x); });
    tail.rotation.y = Math.sin(t * 2.5) * 0.35;
    drops.forEach((d, i) => { const f = (t * 0.8 + i / drops.length) % 1; d.position.set(0.27 + f * 0.03, 0.55 - f * 0.26, 0.17 + f * 0.04); });
    if (cannon) cannon.rotation.y = s.cannon || 0;
  };
  return { root, tick, height: [0.72, 0.8, 1.25][st] * sc };
}
const CP = () => geo.caps();

// ───────────────────────── MANTISKLINGE ─────────────────────────
const MPAL = [
  { body: 0x5ac84a, body2: 0x8ae86a, belly: 0xd0f8a8, dark: 0x2a5a2a, blade: 0xe8fff0, eye: 0xffe14d, wing: 0xb8ffb0, acc: 0xffe14d },
  { body: 0x2aa88e, body2: 0x5ad8b8, belly: 0xb8f8e8, dark: 0x1a4a40, blade: 0xfff4c8, eye: 0xff6a9a, wing: 0x9ff0e0, acc: 0xffd257 },
  { body: 0x8a1a3a, body2: 0xc02a50, belly: 0xff9ab0, dark: 0x2a0a14, blade: 0xff4a6a, eye: 0xff3a3a, wing: 0xff6a8a, acc: 0xff2a5a },
];
export function mantis(o) {
  const st = o.stage || 0, sk = skinOf(o.skin), P = { ...MPAL[st] };
  if (sk === 1) Object.assign(P, { body: 0xd8f0e0, body2: 0xffffff, dark: 0x8aa8a0 });
  if (sk === 2) Object.assign(P, { body: 0x26305e, body2: 0x4a5aa8, dark: 0x141838, belly: 0x8fa0ff });
  const root = new THREE.Group(), body = grp(root), sc = [0.95, 1.08, 1.2][st]; body.scale.setScalar(sc);
  const bM = toon(P.body), b2 = toon(P.body2), bel = toon(P.belly), dark = toon(P.dark), acc = toon(P.acc, { emissive: P.acc, emissiveIntensity: st === 2 ? 0.6 : 0.25 });
  const bladeM = toon(P.blade, st === 2 ? { emissive: 0xff1a4a, emissiveIntensity: 0.9 } : {});
  // Laufbeine (2 Paare, Ober- + Unterschenkel)
  const legs = [];
  for (const [z, sp] of [[-0.02, 1], [-0.16, 1.15]]) for (const sd of [-1, 1]) {
    const L = grp(body, [sd * 0.05, 0.2, z], [0, 0, 0]);
    add(L, Y(6), bM, { p: [sd * 0.06, 0.03, 0], r: [0, 0, -sd * 1.15], s: [0.02, 0.15 * sp, 0.02], ol: 0.006 });
    const knee = grp(L, [sd * 0.13 * sp, 0.065, 0]);
    add(knee, Y(6), b2, { p: [sd * 0.05, -0.13, 0], r: [0, 0, sd * 0.4], s: [0.016, 0.29, 0.016], ol: 0.006 });
    L.userData.sd = sd; L.userData.ph = z * 9 + sd; legs.push(L);
  }
  // Hinterleib: Segmente schräg nach hinten oben
  const abd = grp(body, [0, 0.23, -0.06], [0.25, 0, 0]);
  for (let i = 0; i < 5; i++) {
    const s = 0.085 - i * 0.008 + (i === 1 ? 0.01 : 0);
    add(abd, S(), i % 2 ? b2 : bM, { p: [0, 0, -0.07 - i * 0.075], s: [s * 1.05, s * 0.85, s * 0.9], ol: 0.008 });
    add(abd, S(10), bel, { p: [0, -s * 0.45, -0.07 - i * 0.075], s: [s * 0.8, s * 0.35, s * 0.7], ol: false });
    if (st === 2 && i < 4) add(abd, C(6), dark, { p: [0, s * 0.85, -0.07 - i * 0.075], r: [-0.5, 0, 0], s: [0.02, 0.07, 0.02], ol: 0.005 });
  }
  // Flügel: angelegt (Stufe 0/1) bzw. ausgebreitet (Purpur)
  const wings = [];
  const wingMat = new THREE.MeshToonMaterial({ color: P.wing, transparent: true, opacity: st === 2 ? 0.75 : 0.55, side: THREE.DoubleSide, emissive: st === 2 ? 0x6a0a20 : 0x000000 });
  for (const sd of [-1, 1]) for (let j = 0; j < (st === 2 ? 2 : 1); j++) {
    const w = grp(body, [sd * 0.035, 0.32 - j * 0.02, -0.08]);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(sd * 0.14, -0.12, sd * 0.06, -0.44 + j * 0.08); sh.quadraticCurveTo(sd * 0.0, -0.3, 0, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8), wingMat); m.rotation.x = -PI / 2 + 0.35; w.add(m);
    add(w, B(), dark, { p: [sd * 0.05, -0.02, -0.18 + j * 0.03], r: [0.35, 0, -sd * 0.15], s: [0.004, 0.004, 0.34], ol: false }); // Ader
    w.userData.sd = sd; w.userData.j = j; wings.push(w);
  }
  // Brust (lang, aufrecht) + Kopf
  const chest = grp(body, [0, 0.25, 0.02], [-0.55, 0, 0]);
  add(chest, CP(), bM, { p: [0, 0.13, 0], s: [0.05, 0.14, 0.05], ol: 0.008 });
  add(chest, S(10), bel, { p: [0, 0.1, 0.03], s: [0.035, 0.11, 0.03], ol: false });
  const head = grp(chest, [0, 0.3, 0.02], [0.55, 0, 0]);
  add(head, S(), bM, { p: [0, 0, 0.02], s: [0.1, 0.075, 0.07], ol: 0.008 });
  add(head, C(3), b2, { p: [0, -0.06, 0.06], r: [PI, 0, 0], s: [0.06, 0.08, 0.04], ol: 0.006 });
  for (const sd of [-1, 1]) {
    // Facettenauge: groß, glänzend, mit Pupille
    add(head, S(), toon(P.eye, { emissive: P.eye, emissiveIntensity: st === 2 ? 0.8 : 0.2 }), { p: [sd * 0.085, 0.02, 0.02], s: [0.045, 0.055, 0.045], ol: 0.006 });
    add(head, S(8), flat(0x10101a), { p: [sd * 0.1, 0.02, 0.055], s: [0.015, 0.025, 0.01], ol: false });
    add(head, S(8), flat(0xffffff), { p: [sd * 0.095, 0.045, 0.058], s: 0.01, ol: false });
    add(head, C(5), dark, { p: [sd * 0.02, -0.11, 0.07], r: [PI - 0.3, 0, sd * 0.4], s: [0.012, 0.035, 0.012], ol: false });
    const an = grp(head, [sd * 0.03, 0.06, 0.03], [-0.5, 0, sd * 0.5]); add(an, Y(5), dark, { p: [0, 0.08, 0], s: [0.006, 0.16, 0.006], ol: false });
    const an2 = grp(an, [0, 0.16, 0], [0.9, 0, 0]); add(an2, Y(5), dark, { p: [0, 0.07, 0], s: [0.005, 0.14, 0.005], ol: false }); add(an2, S(6), acc, { p: [0, 0.14, 0], s: 0.012, ol: false });
  }
  if (st === 1) { // Krone der Sichelkönigin
    const cr = grp(head, [0, 0.07, 0.0]); add(cr, geo.torus(0.25), acc, { r: [PI / 2, 0, 0], s: 0.05, ol: 0.004 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; add(cr, C(4), acc, { p: [Math.cos(a) * 0.05, 0.025, Math.sin(a) * 0.05], s: [0.012, 0.04, 0.012], ol: 0.004 }); }
    add(cr, geo.oct(), toon(0xff6a9a, { emissive: 0xff2a6a, emissiveIntensity: 0.7 }), { p: [0, 0.03, 0.05], s: [0.014, 0.022, 0.01], ol: false });
  }
  // Fangarme mit Sicheln (Purpur/Königin: zwei Paare)
  const arms = [];
  const mkArm = (sd, y, z, k) => {
    const A = grp(chest, [sd * 0.05, y, z], [0, 0, 0]);
    add(A, S(10), b2, { p: [0, -0.03, 0.07], r: [1.2, 0, 0], s: [0.035 * k, 0.1 * k, 0.03 * k], ol: 0.006 });
    const fore = grp(A, [0, -0.06 * k, 0.14 * k], [-2.2, 0, 0]);
    add(fore, S(10), bM, { p: [0, 0.07 * k, 0], s: [0.03 * k, 0.09 * k, 0.026 * k], ol: 0.006 });
    const bl = add(fore, C(4), bladeM, { p: [0, 0.24 * k, 0.02], r: [0.15, 0, 0], s: [0.016 * k, 0.26 * k, 0.05 * k], ol: 0.006 });
    for (let i = 0; i < 3; i++) add(fore, C(4), dark, { p: [0, 0.03 * k + i * 0.04 * k, -0.018 * k], r: [-0.6, 0, 0], s: [0.006, 0.02 * k, 0.006], ol: false });
    if (st >= 1) add(fore, geo.torus(0.3), acc, { p: [0, 0.11 * k, 0], r: [PI / 2, 0, 0], s: 0.025 * k, ol: false });
    if (st === 2) add(fore, C(4), glow(0xff2a5a, 0.5), { p: [0, 0.24 * k, 0.02], r: [0.15, 0, 0], s: [0.03 * k, 0.3 * k, 0.08 * k], ol: false });
    A.userData.sd = sd; A.userData.k = k; A.userData.fore = fore; arms.push(A); return bl;
  };
  for (const sd of [-1, 1]) { mkArm(sd, 0.2, 0.03, 1.15); if (st >= 1) mkArm(sd, 0.1, 0.03, 0.9); }
  let aura = null;
  if (st === 2) { aura = add(root, geo.torus(0.03), glow(0xff2a5a, 0.5), { p: [0, 0.03, 0], r: [PI / 2, 0, 0], s: 0.45, ol: false }); for (let i = 0; i < 3; i++) add(body, C(5), dark, { p: [0, 0.38 - i * 0.03, -0.02 - i * 0.07], r: [-0.4, 0, 0], s: [0.02, 0.07, 0.02], ol: 0.004 }); }
  anim(body, abd, chest, head, ...legs, ...wings, ...arms, ...arms.map(a => a.userData.fore));
  const tick = (t, dt, s) => {
    const a = s.atk || 0, sway = Math.sin(t * 1.4);
    body.position.y = Math.abs(Math.sin(t * 2.8)) * 0.006; body.rotation.y = sway * 0.06;
    chest.rotation.x = -0.55 + sway * 0.04 - a * 0.25; head.rotation.x = 0.55 + Math.sin(t * 1.1) * 0.1 + a * 0.2; head.rotation.y = Math.sin(t * 0.7) * 0.3;
    abd.rotation.x = 0.25 + Math.sin(t * 1.4 + 1) * 0.04;
    legs.forEach(L => { L.rotation.x = Math.sin(t * 3 + L.userData.ph) * 0.06; });
    // „Betende“ Haltung, Angriff: Sicheln schnellen nach vorn (zweites Paar versetzt)
    arms.forEach((A, i) => { const hit = Math.max(0, a - (A.userData.k < 1 ? 0.25 : 0)); A.rotation.x = -hit * 1.4 + Math.sin(t * 1.4 + i) * 0.05; A.userData.fore.rotation.x = -2.2 + hit * 1.9; });
    wings.forEach(w => { const open = st === 2 ? 0.7 + Math.sin(t * 9 + w.userData.j) * 0.15 : a * 0.8 + Math.max(0, Math.sin(t * 0.7) - 0.9) * 3; w.rotation.z = w.userData.sd * open * (1 - w.userData.j * 0.3); w.rotation.y = w.userData.sd * open * 0.4; });
    if (aura) aura.material.opacity = 0.35 + Math.sin(t * 4) * 0.12;
  };
  return { root, tick, height: [0.8, 0.88, 0.98][st] * sc };
}

// ───────────────────────── PHÖNIX ─────────────────────────
// Form 0 Glutküken (rund, sitzt im Nest) · 1 Feuervogel (schwebt, Federfächer) · 2 Sonnenphönix (golden, Sonnenrad)
const PPAL = [
  { body: [0xff7a2a, 0xe8461a, 0xfff0d8], wing: [0xc8281a, 0xff6a1a, 0xffb43a], tip: 0xffe27a, glowC: 0xff8a2a, beak: 0xffc83a, iris: 0x7a2a10 },
  { body: [0x6ab8ff, 0x3a6ae8, 0xf0f8ff], wing: [0x2a48c8, 0x4a8aff, 0x9ad8ff], tip: 0xdff6ff, glowC: 0x6ad0ff, beak: 0xdfe8ff, iris: 0x1a2a6a },
  { body: [0xb07bff, 0x6a3ad8, 0xfff4d8], wing: [0x4a2aa8, 0x8a5aff, 0xffd257], tip: 0xfff2a8, glowC: 0xc8a0ff, beak: 0xffd257, iris: 0x3a1a6a },
];
export function phoenix(o = {}) {
  const st = o.stage || 0, pal = PPAL[skinOf(o.skin)], sc = [0.9, 1.0, 1.1][st];
  const gold = st === 2 && !skinOf(o.skin);
  const bodyC = gold ? [0xffc84a, 0xff8a2a, 0xfffaf0] : pal.body, wingC = gold ? [0xff8a2a, 0xffb43a, 0xfff0a0] : pal.wing;
  const root = new THREE.Group(), stone = toon(0x8a8478), stone2 = toon(0x5a544c);
  // Sockel: Nest (Küken) bzw. Feuerschale
  if (st === 0) {
    add(root, Y(10), stone, { p: [0, 0.05, 0], s: [0.2, 0.1, 0.2], ol: 0.01 });
    const twig = toon(0x8a5a32);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; add(root, Y(5), twig, { p: [Math.cos(a) * 0.15, 0.13, Math.sin(a) * 0.15], r: [PI / 2, 0, a + 0.6], s: [0.018, 0.17, 0.018], ol: 0.004 }); }
  } else {
    add(root, Y(8), stone2, { p: [0, 0.03, 0], s: [0.2, 0.06, 0.2], ol: 0.01 });
    add(root, Y(8), stone, { p: [0, 0.14, 0], s: [0.07, 0.18, 0.07], ol: 0.01 });
    add(root, C(10), stone, { p: [0, 0.28, 0], r: [PI, 0, 0], s: [0.17, 0.1, 0.17], ol: 0.01 });
    add(root, Y(12), toon(gold ? 0xffd257 : 0xc8a060, { emissive: 0x3a2000, emissiveIntensity: 0.4 }), { p: [0, 0.335, 0], s: [0.175, 0.02, 0.175], ol: 0.006 });
  }
  const fire = [];
  for (let i = 0; i < 3; i++) fire.push(add(root, C(6), glow(i ? pal.tip : pal.glowC, 0.75), { p: [(i - 1) * 0.05, st ? 0.38 : 0.2, (i % 2) * 0.03], s: [0.04, 0.12, 0.04], ol: false }));

  const body = grp(root, [0, st ? 0.62 : 0.3, 0]);
  const mB = toon(bodyC[0], { emissive: bodyC[1], emissiveIntensity: st ? 0.35 : 0.2 }), mB2 = toon(bodyC[1]), mBelly = toon(bodyC[2]);
  const k = [1.25, 1, 1.1][st];
  // Rumpf
  if (st === 0) { add(body, S(), mB, { s: [0.17, 0.16, 0.17], ol: 0.012 }); add(body, S(), mBelly, { p: [0, -0.03, 0.08], s: [0.12, 0.11, 0.09], ol: false }); }
  else { add(body, S(), mB, { r: [0.45, 0, 0], s: [0.085 * k, 0.1 * k, 0.17 * k], ol: 0.01 }); add(body, S(), mBelly, { p: [0, -0.01, 0.06 * k], r: [0.5, 0, 0], s: [0.065 * k, 0.08 * k, 0.09 * k], ol: false }); }
  // Hals + Kopf
  const head = grp(body, st === 0 ? [0, 0.15, 0.04] : [0, 0.16 * k, 0.12 * k]);
  if (st) add(body, Y(8), mB, { p: [0, 0.09 * k, 0.08 * k], r: [0.5, 0, 0], s: [0.05 * k, 0.12 * k, 0.05 * k], ol: 0.008 });
  const hs = st === 0 ? 0.13 : 0.085 * k;
  add(head, S(), mB, { s: [hs, hs * 0.95, hs], ol: 0.01 });
  add(head, C(8), toon(pal.beak), { p: [0, -hs * 0.1, hs * 1.0], r: [PI / 2 + 0.25, 0, 0], s: [hs * 0.28, hs * 0.55, hs * 0.22], ol: 0.006 });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.48, hs * 0.18, hs * 0.72], hs * (st === 0 ? 0.32 : 0.24), st === 2 ? pal.tip : pal.iris, sd, st === 2);
  // Federkrone: flackernde Flammen
  const crest = [], nC = [3, 3, 5][st];
  for (let i = 0; i < nC; i++) {
    const a = (i / (nC - 1) - 0.5) * 0.9, c = grp(head, [Math.sin(a) * hs * 0.4, hs * 0.75, -hs * 0.15], [-0.5 - Math.abs(a) * 0.3, 0, -a * 0.9]);
    add(c, C(6), toon(wingC[1], { emissive: wingC[1], emissiveIntensity: 0.5 }), { p: [0, hs * 0.5, 0], s: [hs * 0.14, hs * (st ? 1.1 : 0.7), hs * 0.1], ol: 0.005 });
    const tipF = add(c, S(8), glow(pal.tip, 0.85), { p: [0, hs * (st ? 1.1 : 0.75), 0], s: hs * 0.14, ol: false }); tipF.userData.c = c; crest.push(c);
  }
  // Schwingen: Federfächer am Schultergelenk
  const wings = [], nF = [4, 7, 9][st], wl = [0.13, 0.4, 0.5][st];
  for (const sd of [-1, 1]) {
    const W = grp(body, st === 0 ? [sd * 0.15, 0.02, -0.02] : [sd * 0.08 * k, 0.07 * k, 0.02]);
    for (let row = 0; row < (st === 2 ? 2 : 1); row++) for (let i = 0; i < nF; i++) {
      const u = i / (nF - 1), b = (st ? -0.25 : 0.05) + u * (st ? 1.35 : 1.0), len = wl * (row ? 0.6 : 1) * (0.55 + 0.45 * Math.sin((1 - u * 0.75) * PI * 0.6 + 0.4));
      const F = grp(W, [0, row * 0.012, 0], [0, sd > 0 ? b : PI - b, 0]);
      const col = row ? wingC[2] : u < 0.35 ? wingC[0] : wingC[1];
      add(F, S(8), toon(col, { emissive: col, emissiveIntensity: st ? 0.35 : 0.15 }), { p: [len * 0.5, 0, 0], s: [len * 0.5, 0.012, 0.03 + 0.012 * st], ol: 0.004 });
      if (st && !row) add(F, S(6), glow(pal.tip, 0.7), { p: [len * 0.95, 0, 0], s: [0.035, 0.012, 0.02], ol: false });
    }
    W.userData.sd = sd; wings.push(W);
  }
  // Schwanzfedern
  const tail = [], nT = [2, 3, 5][st];
  for (let i = 0; i < nT; i++) {
    const a = (i / Math.max(1, nT - 1) - 0.5) * (nT > 1 ? 0.9 : 0), T = grp(body, [0, st ? -0.03 : 0, st ? -0.15 * k : -0.14], [0.6 + (st ? 0.25 : -0.2), a, 0]);
    const L = [0.08, 0.3, 0.42][st] * (1 - Math.abs(a) * 0.3);
    add(T, S(8), toon(wingC[0], { emissive: wingC[0], emissiveIntensity: 0.25 }), { p: [0, -L * 0.15, -L * 0.45], s: [0.025, 0.012, L * 0.5], ol: 0.004 });
    add(T, S(8), glow(i % 2 ? pal.tip : pal.glowC, 0.8), { p: [0, -L * 0.28, -L * 0.95], s: [0.04, 0.015, 0.06], ol: false });
    T.userData.a = a; T.userData.i = i; tail.push(T);
  }
  // Sonnenrad (Form 2) hinter dem Körper
  let sun = null;
  if (st === 2) {
    sun = grp(body, [0, 0.12, -0.16]);
    add(sun, geo.torus(0.06), glow(pal.tip, 0.8), { s: 0.3, ol: false });
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; add(sun, C(4), glow(i % 2 ? pal.glowC : pal.tip, 0.7), { p: [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0], r: [0, 0, a - PI / 2], s: [0.025, 0.09, 0.01], ol: false }); }
  }
  // Glühende Funken, die um den Vogel kreisen (Form 1+)
  const embers = [];
  if (st) for (let i = 0; i < 4 + st * 2; i++) embers.push(add(root, S(6), glow(i % 2 ? pal.tip : pal.glowC, 0.85), { s: 0.022, ol: false }));
  anim(body, head, ...wings, ...tail, ...crest, ...fire, ...embers, ...(sun ? [sun] : []));
  const baseY = body.position.y;
  const tick = (t, dt, s) => {
    const a = s.atk || 0, fl = st === 0 ? 14 : 6;
    body.position.y = baseY + (st ? Math.sin(t * 2.2) * 0.035 : Math.abs(Math.sin(t * 3)) * 0.01);
    body.rotation.x = -a * 0.25; head.rotation.x = -a * 0.35 + Math.sin(t * 1.3) * 0.06; head.rotation.y = Math.sin(t * 0.6) * 0.25 * (1 - a);
    // Flügelschlag; beim Angriff schlagen die Schwingen nach vorn
    const flap = st === 0 ? 0.3 + Math.sin(t * fl) * 0.35 : 0.2 + Math.sin(t * fl) * 0.45;
    wings.forEach(W => { const sd = W.userData.sd; W.rotation.z = sd * (flap - a * 0.9); W.rotation.y = -sd * a * 0.75; });
    tail.forEach(T => { T.rotation.y = T.userData.a + Math.sin(t * 1.6 + T.userData.i) * 0.12; T.rotation.x = (st ? 0.85 : 0.4) + Math.sin(t * 2.2 + T.userData.i) * 0.08 + a * 0.2; });
    crest.forEach((c, i) => { const f = 1 + Math.sin(t * 11 + i * 1.7) * 0.12 + a * 0.3; c.scale.set(1, f, 1); });
    fire.forEach((f, i) => { const q = 1 + Math.sin(t * 13 + i * 2.1) * 0.25; f.scale.set(0.04 * (2 - q) * 0.9 + 0.01, 0.12 * q, 0.04); f.rotation.y = t * 2 + i; });
    embers.forEach((e, i) => { const ang = t * (1.2 + i * 0.13) + i * 1.9, r = 0.32 + (i % 3) * 0.06; e.position.set(Math.cos(ang) * r, baseY + 0.1 + Math.sin(t * 2.5 + i) * 0.15, Math.sin(ang) * r); });
    if (sun) { sun.rotation.z = t * 0.5; const p = 1 + Math.sin(t * 3) * 0.04 + a * 0.15; sun.scale.setScalar(p); }
  };
  return { root, tick, height: [0.55, 0.95, 1.1][st] * sc };
}

// ───────────────────────── SCHLANGENMAGIERIN ─────────────────────────
// Form 0 Natter (zusammengerollt) · 1 Kobra-Magierin (Haube, Giftkugel) · 2 Hohepriesterin (Krone, Fluchrunen, goldene Ringe)
const NPAL = [
  { body: 0x3fae6a, body2: 0x2a7a4a, belly: 0xf0e4a0, hood: 0x1f5a3a, mark: 0xb8f070, orb: 0x8aff6a, rune: 0xc08aff, iris: 0xffd23a },
  { body: 0xdfe8f4, body2: 0x9ab0d0, belly: 0xffffff, hood: 0x6a80b0, mark: 0x9fd8ff, orb: 0x9fe8ff, rune: 0xdfe8ff, iris: 0x6ab8ff },
  { body: 0x2a2a5a, body2: 0x161638, belly: 0x8a8aff, hood: 0x101030, mark: 0xffd257, orb: 0xffd257, rune: 0xff9af0, iris: 0xffd257 },
];
export function naga(o = {}) {
  const st = o.stage || 0, pal = NPAL[skinOf(o.skin)], k = [0.85, 1, 1.12][st];
  const root = new THREE.Group(), mB = toon(pal.body), mB2 = toon(pal.body2), mBelly = toon(pal.belly), gold = toon(0xffd257, { emissive: 0x3a2000, emissiveIntensity: 0.4 });
  // Sockel: flacher Tempelstein mit Runenring
  add(root, Y(10), toon(0x6a7a70), { p: [0, 0.03, 0], s: [0.24, 0.06, 0.24], ol: 0.01 });
  add(root, geo.torus(0.05), glow(pal.rune, 0.5), { p: [0, 0.065, 0], r: [PI / 2, 0, 0], s: 0.2, ol: false });
  // Zusammengerollter Schwanz (Spirale aus Kugeln)
  const nCoil = 16 + st * 4;
  for (let i = 0; i < nCoil; i++) {
    const u = i / nCoil, a = u * PI * 3.2, r = (0.19 - u * 0.09) * k, sz = (0.075 - u * 0.022) * k;
    add(root, S(10), i % 3 === 0 ? mB2 : mB, { p: [Math.cos(a) * r, 0.09 + u * 0.1 * k, Math.sin(a) * r], s: [sz, sz * 0.85, sz], ol: 0.008 });
    if (st === 2 && i % 4 === 2) add(root, Y(10), gold, { p: [Math.cos(a) * r, 0.09 + u * 0.1 * k, Math.sin(a) * r], r: [PI / 2, 0, a], s: [sz * 1.05, sz * 0.4, sz * 1.05], ol: 0.004 });
  }
  // Aufgerichteter Oberkörper als Gelenkkette
  const segs = [], nS = 5; let par = grp(root, [0.02, 0.2 * k, 0.02]);
  for (let i = 0; i < nS; i++) {
    const seg = grp(par, i ? [0, 0.075 * k, 0] : [0, 0, 0]); const sz = (0.07 - i * 0.004) * k;
    add(seg, S(10), mB, { p: [0, 0.035 * k, 0], s: [sz, sz * 1.15, sz * 0.95], ol: 0.008 });
    add(seg, S(8), mBelly, { p: [0, 0.035 * k, sz * 0.55], s: [sz * 0.7, sz * 0.9, sz * 0.4], ol: false });
    segs.push(seg); par = seg;
  }
  const head = grp(par, [0, 0.1 * k, 0.02]), hs = 0.085 * k;
  // Haube (Kobra) ab Form 1
  if (st) {
    const hood = grp(head, [0, -hs * 0.3, -hs * 0.35]);
    add(hood, S(12), toon(pal.hood), { s: [hs * 2.1, hs * 2.0, hs * 0.35], ol: 0.008 });
    add(hood, S(10), mB, { p: [0, 0, hs * 0.12], s: [hs * 1.6, hs * 1.6, hs * 0.3], ol: false });
    for (const sd of [-1, 1]) add(hood, S(8), glow(pal.mark, 0.85), { p: [sd * hs * 0.75, hs * 0.35, hs * 0.25], s: [hs * 0.25, hs * 0.32, hs * 0.08], ol: false });
  }
  add(head, S(12), mB, { s: [hs, hs * 0.85, hs * 1.15], ol: 0.01 });
  add(head, S(10), mB, { p: [0, -hs * 0.18, hs * 0.75], s: [hs * 0.7, hs * 0.5, hs * 0.6], ol: 0.008 });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.5, hs * 0.2, hs * 0.72], hs * 0.3, pal.iris, sd, st === 2);
  const tongue = grp(head, [0, -hs * 0.35, hs * 1.25]);
  for (const sd of [-1, 1]) add(tongue, Y(5), flat(0xff3a5a), { p: [sd * hs * 0.06, 0, hs * 0.12], r: [PI / 2, 0, sd * 0.35], s: [hs * 0.04, hs * 0.3, hs * 0.04], ol: false });
  // Krone (Form 2)
  if (st === 2) for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 1.6; add(head, C(5), gold, { p: [Math.sin(a) * hs * 0.6, hs * 0.85, -Math.cos(a) * hs * 0.15], r: [0, 0, -a * 0.6], s: [hs * 0.12, hs * (i === 2 ? 0.6 : 0.4), hs * 0.12], ol: 0.004 }); }
  // Schwebende Giftkugel (Form 1+) bzw. Fluchrunen (Form 2)
  const orb = st ? grp(root, [0.22, 0.6 * k, 0.18]) : null, runes = [];
  if (orb) { add(orb, S(12), glow(pal.orb, 0.9), { s: 0.065, ol: false }); add(orb, geo.torus(0.08), glow(pal.rune, 0.8), { s: 0.1, ol: false }); }
  if (st === 2) for (let i = 0; i < 3; i++) { const r = grp(root, [0, 0.7, 0]); add(r, B(), glow(pal.rune, 0.85), { s: [0.05, 0.07, 0.01], r: [0, 0, PI / 4], ol: false }); runes.push(r); }
  anim(head, tongue, ...segs, ...(orb ? [orb] : []), ...runes);
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    segs.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.6 - i * 0.7) * 0.09; g.rotation.x = (i > 2 ? -a * 0.35 : 0) + Math.sin(t * 1.2 - i * 0.5) * 0.05 + (i === 4 ? 0.15 : 0); });
    head.rotation.x = -a * 0.4 + Math.sin(t * 2) * 0.05; head.rotation.y = Math.sin(t * 0.7) * 0.25 * (1 - a);
    tongue.scale.z = 0.4 + Math.max(0, Math.sin(t * 7)) * 0.9; tongue.visible = Math.sin(t * 3.5) > 0.2;
    if (orb) { orb.position.y = 0.6 * k + Math.sin(t * 2.3) * 0.04 + a * 0.06; orb.rotation.y = t * 2; orb.scale.setScalar(1 + a * 0.4 + Math.sin(t * 5) * 0.05); }
    runes.forEach((r, i) => { const ang = t * 1.1 + i * PI * 2 / 3; r.position.set(Math.cos(ang) * 0.34, 0.45 + Math.sin(t * 2 + i) * 0.08, Math.sin(ang) * 0.34); r.rotation.y = -ang; });
  };
  return { root, tick, height: [0.6, 0.85, 1.0][st] };
}

// ───────────────────────── WINDMÖNCH ─────────────────────────
// Form 0 Windäffchen (Kissen) · 1 Windmönch (Wolke, Stab) · 2 Sturmerleuchteter (schwebt, Windringe, Stirnband)
const WMPAL = [
  { fur: 0xa8703a, face: 0xffd8b0, robe: 0xff9a3a, robe2: 0xd8641a, sash: 0x8fe0ff, bead: 0x6a3a1a, iris: 0x3a2410, wind: 0xdff8ff },
  { fur: 0xeef2f8, face: 0xffe4e4, robe: 0x7ab0ff, robe2: 0x4a78d8, sash: 0xffffff, bead: 0x2a3a6a, iris: 0x2a4a8a, wind: 0xdff4ff },
  { fur: 0x3a2a5a, face: 0xd8c0ff, robe: 0x2a1a4a, robe2: 0xffd257, sash: 0xff9af0, bead: 0xffd257, iris: 0xffd257, wind: 0xffd8ff },
];
export function monk(o = {}) {
  const st = o.stage || 0, pal = WMPAL[skinOf(o.skin)], k = [0.9, 1, 1.08][st];
  const root = new THREE.Group(), mF = toon(pal.fur), mFace = toon(pal.face), mR = toon(pal.robe), mR2 = toon(pal.robe2);
  // Unterlage: Kissen bzw. Wolke
  const cloud = grp(root, [0, st === 2 ? 0.2 : 0.1, 0]);
  if (st === 0) { add(cloud, S(14), toon(0xc83a3a), { s: [0.2, 0.06, 0.2], ol: 0.01 }); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) add(cloud, S(6), toon(0xffd257), { p: [x * 0.13, 0, z * 0.13], s: 0.022, ol: false }); }
  else for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; add(cloud, S(10), toon(0xffffff, { emissive: 0xbfe8ff, emissiveIntensity: 0.25 }), { p: [Math.cos(a) * 0.15, (i % 2) * 0.02, Math.sin(a) * 0.15], s: [0.11, 0.07, 0.11], ol: 0.008 }); }
  const body = grp(cloud, [0, 0.06, 0]);
  // Robe (Kegel + Bauch), gekreuzte Beine
  add(body, C(14), mR, { p: [0, 0.11 * k, 0], s: [0.16 * k, 0.24 * k, 0.15 * k], ol: 0.01 });
  add(body, S(12), mR2, { p: [0, 0.03, 0.02], s: [0.17 * k, 0.06, 0.15 * k], ol: 0.01 });
  add(body, Y(10), toon(pal.sash), { p: [0, 0.12 * k, 0], s: [0.105 * k, 0.025, 0.1 * k], ol: 0.005 });
  // Gebetskette
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; add(body, S(6), toon(pal.bead), { p: [Math.cos(a) * 0.075 * k, 0.21 * k - Math.abs(Math.sin(a)) * 0.0, Math.sin(a) * 0.075 * k + 0.01], s: 0.018 * k, ol: 0.003 }); }
  // Kopf
  const head = grp(body, [0, 0.31 * k, 0.01]), hs = 0.11 * k;
  add(head, S(14), mF, { s: [hs, hs * 0.95, hs * 0.95], ol: 0.01 });
  add(head, S(12), mFace, { p: [0, -hs * 0.1, hs * 0.55], s: [hs * 0.75, hs * 0.65, hs * 0.5], ol: false });
  add(head, S(10), mFace, { p: [0, -hs * 0.35, hs * 0.72], s: [hs * 0.45, hs * 0.3, hs * 0.3], ol: false });
  for (const sd of [-1, 1]) { add(head, S(10), mF, { p: [sd * hs * 1.0, 0, 0], s: [hs * 0.38, hs * 0.42, hs * 0.2], ol: 0.008 }); add(head, S(8), mFace, { p: [sd * hs * 1.03, 0, hs * 0.05], s: [hs * 0.24, hs * 0.28, hs * 0.12], ol: false }); }
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.32, hs * 0.08, hs * 0.92], hs * 0.24, pal.iris, sd, st === 2);
  add(head, S(6), flat(0x3a2410), { p: [0, -hs * 0.42, hs * 0.98], s: [hs * 0.16, hs * 0.04, hs * 0.04], ol: false });
  if (st === 2) { add(head, Y(14), toon(pal.sash), { p: [0, hs * 0.45, 0], s: [hs * 1.02, hs * 0.16, hs * 1.02], ol: 0.004 }); }
  const ribbons = [];
  if (st === 2) for (const sd of [-1, 1]) { const rb = grp(head, [sd * hs * 0.3, hs * 0.45, -hs * 0.9]); add(rb, B(), toon(pal.sash), { p: [0, -0.06, -0.04], s: [0.03, 0.14, 0.01], ol: 0.003 }); ribbons.push(rb); }
  // Arme (Schulter → Hand)
  const arms = [];
  for (const sd of [-1, 1]) {
    const A = grp(body, [sd * 0.11 * k, 0.21 * k, 0.02], [0, 0, sd * 0.4]);
    add(A, S(10), mR, { p: [0, -0.06, 0], s: [0.04, 0.08, 0.04], ol: 0.008 });
    add(A, S(8), mFace, { p: [0, -0.14, 0.02], s: 0.035, ol: 0.006 });
    A.userData.sd = sd; arms.push(A);
  }
  // Stab (Form 1+)
  let staff = null;
  if (st) { staff = grp(arms[1], [0, -0.14, 0.02], [0.1, 0, -0.5]); add(staff, Y(6), toon(0x8a5a32), { s: [0.012, 0.5, 0.012], ol: 0.004 }); add(staff, geo.torus(0.12), glow(pal.wind, 0.85), { p: [0, 0.27, 0], s: 0.06, ol: false }); }
  // Schwanz (Kette, eingerollt)
  const tail = grp(body, [0, 0.04, -0.13]); let tp = tail;
  for (let i = 0; i < 6; i++) { const g = grp(tp, [0, 0.03, -0.03], [0.45, 0, 0]); add(g, S(8), mF, { s: 0.025 - i * 0.002, ol: 0.004 }); tp = g; }
  // Windringe (Form 2)
  const rings = [];
  if (st === 2) for (let i = 0; i < 2; i++) rings.push(add(root, geo.torus(0.04), glow(pal.wind, 0.55), { p: [0, 0.25 + i * 0.25, 0], r: [PI / 2, 0, 0], s: 0.32 + i * 0.06, ol: false }));
  anim(cloud, body, head, tail, ...arms, ...ribbons, ...rings, ...(staff ? [staff] : []));
  const cy = cloud.position.y;
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    cloud.position.y = cy + (st ? Math.sin(t * 1.8) * 0.03 : 0);
    body.rotation.z = Math.sin(t * 1.1) * 0.04; head.rotation.y = Math.sin(t * 0.8) * 0.2 * (1 - a); head.rotation.x = Math.sin(t * 1.5) * 0.04 - a * 0.15;
    // Handflächen-Stoß nach vorn beim Angriff, sonst Meditation
    arms.forEach(A => { const sd = A.userData.sd; A.rotation.x = -a * 1.4 - 0.25; A.rotation.z = sd * (0.4 - a * 0.25) + Math.sin(t * 2 + sd) * 0.03; });
    tail.rotation.y = Math.sin(t * 1.7) * 0.4;
    ribbons.forEach((r, i) => { r.rotation.x = 0.4 + Math.sin(t * 6 + i) * 0.25; });
    rings.forEach((r, i) => { r.rotation.z = t * (i ? -1.2 : 1.5); r.scale.setScalar(0.32 + i * 0.06 + Math.sin(t * 2 + i) * 0.015 + a * 0.05); });
  };
  return { root, tick, height: [0.6, 0.75, 0.95][st] };
}

// ───────────────────────── LEERENKATZE ─────────────────────────
// Form 0 Schattenkätzchen · 1 Leerenkatze (zwei Schweife, Sichelmond) · 2 Sternenschlingerin (schwebt, kosmische Mähne, Schwarzes Loch)
const VPAL = [
  { fur: 0x1e1838, fur2: 0x2e2458, inner: 0xff7ad8, star: 0xffffff, eye: 0x7af6ff, glowC: 0xa070ff, moon: 0xe8e0ff },
  { fur: 0xe8ecf8, fur2: 0xc8d0f0, inner: 0x9fd8ff, star: 0x8fa0ff, eye: 0x6a8aff, glowC: 0x9fd8ff, moon: 0xffffff },
  { fur: 0x3a1a0a, fur2: 0x6a2a10, inner: 0xffb43a, star: 0xffe27a, eye: 0xffd257, glowC: 0xff8a2a, moon: 0xffd257 },
];
export function voidcat(o = {}) {
  const st = o.stage || 0, pal = VPAL[skinOf(o.skin)], k = [0.85, 1, 1.08][st];
  const root = new THREE.Group(), mF = toon(pal.fur, { emissive: pal.glowC, emissiveIntensity: 0.12 }), mF2 = toon(pal.fur2), mIn = glow(pal.inner, 0.85);
  // Sockel: Sternenportal
  add(root, Y(12), toon(0x2a2440), { p: [0, 0.03, 0], s: [0.22, 0.06, 0.22], ol: 0.01 });
  const portal = add(root, geo.torus(0.06), glow(pal.glowC, 0.6), { p: [0, 0.065, 0], r: [PI / 2, 0, 0], s: 0.2, ol: false });
  const body = grp(root, [0, st === 2 ? 0.2 : 0.08, 0]);
  // Sitzender Körper
  add(body, S(14), mF, { p: [0, 0.13 * k, -0.02], r: [-0.35, 0, 0], s: [0.11 * k, 0.15 * k, 0.12 * k], ol: 0.01 });
  add(body, S(10), mF2, { p: [0, 0.16 * k, 0.07 * k], s: [0.06 * k, 0.09 * k, 0.04 * k], ol: false });
  for (const sd of [-1, 1]) { add(body, S(10), mF, { p: [sd * 0.08 * k, 0.05, 0.02], s: [0.06 * k, 0.05, 0.08 * k], ol: 0.008 }); add(body, Y(8), mF, { p: [sd * 0.045 * k, 0.08, 0.08 * k], s: [0.025, 0.08, 0.025], ol: 0.006 }); add(body, S(8), mF2, { p: [sd * 0.045 * k, 0.03, 0.1 * k], s: [0.032, 0.025, 0.04], ol: 0.005 }); }
  // Sterne im Fell
  for (let i = 0; i < 8 + st * 4; i++) { const th = i * 2.4, ph = 0.5 + (i % 5) * 0.28; add(body, S(5), glow(pal.star, 0.9), { p: [Math.sin(ph) * Math.cos(th) * 0.112 * k, 0.13 * k + Math.cos(ph) * 0.14 * k, Math.sin(ph) * Math.sin(th) * 0.12 * k - 0.02], s: 0.008 + (i % 3) * 0.004, ol: false }); }
  // Kopf
  const head = grp(body, [0, 0.31 * k, 0.04]), hs = 0.1 * k;
  add(head, S(14), mF, { s: [hs * 1.05, hs * 0.92, hs * 0.95], ol: 0.01 });
  add(head, S(10), mF2, { p: [0, -hs * 0.3, hs * 0.65], s: [hs * 0.45, hs * 0.32, hs * 0.35], ol: false });
  add(head, S(6), flat(pal.inner), { p: [0, -hs * 0.18, hs * 0.95], s: [hs * 0.12, hs * 0.08, hs * 0.06], ol: false });
  for (const sd of [-1, 1]) {
    const ear = grp(head, [sd * hs * 0.55, hs * 0.65, -hs * 0.05], [0, 0, -sd * 0.3]);
    add(ear, C(4), mF, { s: [hs * 0.38, hs * 0.75, hs * 0.22], ol: 0.008 }); add(ear, C(4), mIn, { p: [0, -hs * 0.05, hs * 0.08], s: [hs * 0.22, hs * 0.5, hs * 0.08], ol: false });
    eye(head, [sd * hs * 0.42, hs * 0.05, hs * 0.75], hs * 0.3, pal.eye, sd, true);
    for (let w = 0; w < 2; w++) add(head, Y(4), flat(pal.star), { p: [sd * hs * 0.6, -hs * (0.25 + w * 0.12), hs * 0.7], r: [0, 0, PI / 2 + sd * (0.1 - w * 0.15)], s: [0.003, hs * 0.55, 0.003], ol: false });
  }
  // Mähne (Form 2)
  if (st === 2) for (let i = 0; i < 10; i++) { const a = (i / 9 - 0.5) * 2.6; add(head, C(5), glow(i % 2 ? pal.glowC : pal.inner, 0.75), { p: [Math.sin(a) * hs * 0.95, -hs * 0.4 + Math.cos(a) * hs * 0.1, -hs * 0.3 - Math.cos(a) * hs * 0.3], r: [-0.9, 0, -a * 0.8], s: [hs * 0.15, hs * 0.7, hs * 0.15], ol: false }); }
  // Schweife: Gelenkketten mit leuchtender Spitze
  const tails = [];
  for (let n = 0; n < (st ? 2 : 1); n++) {
    const T = grp(body, [(n ? 0.03 : -0.03) * (st ? 1 : 0), 0.06, -0.13 * k], [0, (n ? 0.35 : -0.35) * (st ? 1 : 0), 0]); let tp = T; const links = [];
    for (let i = 0; i < 7; i++) { const g = grp(tp, i ? [0, 0.035, -0.01] : [0, 0, 0], [0.32, 0, 0]); add(g, S(8), mF, { s: 0.026 - i * 0.002, ol: 0.004 }); links.push(g); tp = g; }
    add(tp, S(8), glow(pal.glowC, 0.9), { p: [0, 0.03, 0], s: 0.03, ol: false });
    tails.push(links);
  }
  // Sichelmond (Form 1+) und Schwarzes Loch (Form 2)
  let moon = null, hole = null;
  if (st) { moon = grp(body, [0, 0.42 * k, -0.18]); add(moon, new THREE.TorusGeometry(1, 0.13, 8, 24, PI * 1.25), glow(pal.moon, 0.8), { r: [0, 0, PI * 0.9], s: 0.13, ol: false }); }
  if (st === 2) { hole = grp(root, [0.26, 0.75, 0]); add(hole, S(12), flat(0x05030a), { s: 0.05, ol: false }); add(hole, geo.torus(0.12), glow(pal.glowC, 0.9), { r: [PI / 2.4, 0, 0], s: 0.085, ol: false }); }
  anim(body, head, portal, ...tails.flat(), ...(moon ? [moon] : []), ...(hole ? [hole] : []));
  const by = body.position.y;
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = by + (st === 2 ? Math.sin(t * 1.7) * 0.04 : 0);
    head.rotation.y = Math.sin(t * 0.6) * 0.3 * (1 - a); head.rotation.x = -a * 0.3 + Math.sin(t * 1.4) * 0.04; head.rotation.z = Math.sin(t * 0.9) * 0.06;
    body.rotation.x = -a * 0.12;
    tails.forEach((L, n) => L.forEach((g, i) => { g.rotation.z = Math.sin(t * 2 - i * 0.6 + n * 1.5) * 0.18; g.rotation.x = 0.32 + Math.sin(t * 1.3 - i * 0.4 + n) * 0.06; }));
    portal.rotation.z = t * 0.8; portal.scale.setScalar(0.2 + a * 0.05);
    if (moon) { moon.rotation.z = Math.sin(t * 0.8) * 0.15; moon.position.y = 0.42 * k + Math.sin(t * 1.6) * 0.02; }
    if (hole) { const ang = t * 0.9; hole.position.set(Math.cos(ang) * 0.3, 0.75 + Math.sin(t * 2) * 0.05, Math.sin(ang) * 0.3); hole.rotation.y = t * 3; hole.scale.setScalar(1 + a * 0.4); }
  };
  return { root, tick, height: [0.55, 0.75, 0.95][st] };
}

// ───────────────────────── KAPPA ─────────────────────────
// Form 0 Kappa-Kind · 1 Flusskappa (Kieselpanzer) · 2 Wasserfall-Kappa (Wasserfall auf dem Rücken)
const KPAL = [
  { skin: 0x5fc88a, skin2: 0x3a9a6a, belly: 0xf0e8a0, shell: 0x6a8a3a, rim: 0xc8a050, beak: 0xffc83a, water: 0x7ad8ff },
  { skin: 0xbfe4ff, skin2: 0x8ab0d8, belly: 0xffffff, shell: 0x6a7ab0, rim: 0xdfe8ff, beak: 0xdfe8ff, water: 0xdff4ff },
  { skin: 0x2a3a6a, skin2: 0x1a2448, belly: 0x9fb4ff, shell: 0x3a2a6a, rim: 0xffd257, beak: 0xffd257, water: 0xffd8ff },
];
export function kappa(o = {}) {
  const st = o.stage || 0, pal = KPAL[skinOf(o.skin)], k = [0.9, 1, 1.1][st];
  const root = new THREE.Group(), mS = toon(pal.skin), mS2 = toon(pal.skin2), mB = toon(pal.belly);
  add(root, Y(10), toon(0x8a9aa0), { p: [0, 0.03, 0], s: [0.2, 0.06, 0.2], ol: 0.01 });   // Flussstein
  const body = grp(root, [0, 0.06, 0]);
  add(body, S(14), mS, { p: [0, 0.17 * k, 0], s: [0.12 * k, 0.13 * k, 0.11 * k], ol: 0.01 });
  add(body, S(12), mB, { p: [0, 0.16 * k, 0.06 * k], s: [0.085 * k, 0.1 * k, 0.06 * k], ol: false });
  // Panzer auf dem Rücken
  const shell = grp(body, [0, 0.18 * k, -0.07 * k], [0.25, 0, 0]);
  add(shell, S(14), toon(pal.shell), { s: [0.13 * k, 0.14 * k, 0.07 * k], ol: 0.008 });
  add(shell, geo.torus(0.06), toon(pal.rim), { r: [0, 0, 0], s: [0.125 * k, 0.135 * k, 0.1], ol: 0.004 });
  if (st >= 1) for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; add(shell, D(), toon(0x9aa0a8), { p: [Math.cos(a) * 0.07 * k, Math.sin(a) * 0.08 * k, -0.06 * k], s: 0.025 * k, ol: 0.004 }); }
  // Beine + Arme
  for (const sd of [-1, 1]) { add(body, S(8), mS2, { p: [sd * 0.07 * k, 0.04, 0.02], s: [0.045, 0.04, 0.06], ol: 0.006 }); }
  const arms = []; for (const sd of [-1, 1]) { const A = grp(body, [sd * 0.11 * k, 0.2 * k, 0.02], [0, 0, sd * 0.5]); add(A, S(8), mS, { p: [0, -0.05, 0], s: [0.03, 0.07, 0.03], ol: 0.006 }); add(A, S(8), mS2, { p: [0, -0.11, 0.01], s: 0.03, ol: 0.005 }); A.userData.sd = sd; arms.push(A); }
  // Kopf mit Schnabel, Haarkranz und Wasserschale
  const head = grp(body, [0, 0.37 * k, 0.01]), hs = 0.11 * k;
  add(head, S(14), mS, { s: [hs, hs * 0.95, hs], ol: 0.01 });
  add(head, C(8), toon(pal.beak), { p: [0, -hs * 0.2, hs * 0.95], r: [PI / 2 + 0.15, 0, 0], s: [hs * 0.35, hs * 0.5, hs * 0.2], ol: 0.006 });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.42, hs * 0.15, hs * 0.75], hs * 0.3, 0x2a4a3a, sd);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; add(head, C(4), mS2, { p: [Math.cos(a) * hs * 0.82, hs * 0.55, Math.sin(a) * hs * 0.82], r: [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6], s: [hs * 0.12, hs * 0.35, hs * 0.12], ol: 0.004 }); }
  add(head, Y(14), toon(0xe8e0c8), { p: [0, hs * 0.75, 0], s: [hs * 0.6, hs * 0.1, hs * 0.6], ol: 0.004 });
  const dish = add(head, Y(14), glow(pal.water, 0.85), { p: [0, hs * 0.81, 0], s: [hs * 0.5, hs * 0.03, hs * 0.5], ol: false });
  // Wasserfall (Form 2): Säule aus Tropfen über dem Panzer
  const drops = [];
  if (st === 2) for (let i = 0; i < 10; i++) drops.push(add(root, S(6), glow(pal.water, 0.8), { s: [0.025, 0.05, 0.025], ol: false }));
  anim(body, head, shell, dish, ...arms, ...drops);
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = 0.06 + Math.abs(Math.sin(t * 3)) * 0.012; head.rotation.z = Math.sin(t * 1.4) * 0.08; head.rotation.x = -a * 0.25;
    arms.forEach(A => { const sd = A.userData.sd; A.rotation.x = sd > 0 ? -a * 2.2 - 0.1 : Math.sin(t * 2) * 0.1; A.rotation.z = sd * (0.5 - (sd > 0 ? a * 0.3 : 0)); });
    dish.scale.y = hs * 0.03 * (1 + Math.sin(t * 5) * 0.3);
    drops.forEach((d, i) => { const f = (t * 0.9 + i / drops.length) % 1; d.position.set(Math.sin(i * 2.3) * 0.04, 0.62 * k - f * 0.45, -0.16 * k - f * 0.05); d.scale.set(0.025 * (1 - f * 0.4), 0.05 * (1 - f * 0.4), 0.025 * (1 - f * 0.4)); });
  };
  return { root, tick, height: [0.6, 0.7, 0.8][st] };
}

// ───────────────────────── KIRIN ─────────────────────────
// Form 0 Fohlen · 1 Kirin (Mähne, Geweih) · 2 Himmelskirin (schwebt auf Wolken, Heiligenschein)
const QPAL = [
  { body: 0xfff2c8, body2: 0xe8c878, mane: 0xffd257, horn: 0xffe27a, hoof: 0xffb43a, scale: 0x9fe8c8, eye: 0x3a5a8a },
  { body: 0xeef4ff, body2: 0xb8c8e8, mane: 0x9fd8ff, horn: 0xdff4ff, hoof: 0x8ab0d8, scale: 0xc8b8ff, eye: 0x3a4a8a },
  { body: 0x2a2a5a, body2: 0x1a1a3a, mane: 0xff9af0, horn: 0xffd257, hoof: 0xffd257, scale: 0x9fb4ff, eye: 0xffd257 },
];
export function kirin(o = {}) {
  const st = o.stage || 0, pal = QPAL[skinOf(o.skin)], k = [0.85, 1, 1.08][st];
  const root = new THREE.Group(), mB = toon(pal.body, { emissive: pal.mane, emissiveIntensity: st ? 0.15 : 0.05 }), mB2 = toon(pal.body2), mM = toon(pal.mane, { emissive: pal.mane, emissiveIntensity: 0.45 });
  const base = grp(root, [0, st === 2 ? 0.16 : 0, 0]);
  if (st === 2) for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; add(root, S(10), toon(0xffffff, { emissive: 0xfff2c8, emissiveIntensity: 0.3 }), { p: [Math.cos(a) * 0.16, 0.08, Math.sin(a) * 0.12], s: [0.1, 0.06, 0.1], ol: 0.006 }); }
  else add(root, Y(10), toon(0xd8d0c0), { p: [0, 0.03, 0], s: [0.2, 0.06, 0.2], ol: 0.01 });
  const body = grp(base, [0, 0.3 * k, 0]);
  add(body, S(14), mB, { s: [0.09 * k, 0.09 * k, 0.17 * k], ol: 0.01 });
  for (let i = 0; i < 8; i++) add(body, S(6), toon(pal.scale, { emissive: pal.scale, emissiveIntensity: 0.3 }), { p: [(i % 2 ? 0.07 : -0.07) * k, 0.02 * k, (0.1 - i * 0.03) * k], s: [0.02, 0.025, 0.02], ol: false });
  // Beine mit leuchtenden Hufen
  const legs = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const L = grp(body, [x * 0.05 * k, -0.04 * k, z * 0.1 * k]); add(L, Y(8), mB2, { p: [0, -0.1 * k, 0], s: [0.022, 0.2 * k, 0.022], ol: 0.005 }); add(L, Y(8), glow(pal.hoof, 0.9), { p: [0, -0.2 * k, 0], s: [0.03, 0.03, 0.03], ol: false }); legs.push(L); }
  // Hals + Kopf
  add(body, Y(10), mB, { p: [0, 0.09 * k, 0.12 * k], r: [-0.5, 0, 0], s: [0.04 * k, 0.16 * k, 0.04 * k], ol: 0.008 });
  const head = grp(body, [0, 0.18 * k, 0.18 * k]), hs = 0.07 * k;
  add(head, S(12), mB, { s: [hs, hs * 0.95, hs * 1.3], ol: 0.01 });
  add(head, S(10), mB, { p: [0, -hs * 0.25, hs * 1.1], s: [hs * 0.6, hs * 0.5, hs * 0.6], ol: 0.008 });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.55, hs * 0.15, hs * 0.75], hs * 0.3, pal.eye, sd, st === 2);
  // Horn bzw. Geweih
  if (st === 0) add(head, C(6), glow(pal.horn, 0.9), { p: [0, hs * 1.1, hs * 0.2], r: [-0.3, 0, 0], s: [hs * 0.15, hs * 0.6, hs * 0.15], ol: false });
  else for (const sd of [-1, 1]) { const A = grp(head, [sd * hs * 0.35, hs * 0.8, -hs * 0.1], [-0.4, 0, -sd * 0.35]); add(A, Y(6), glow(pal.horn, 0.9), { p: [0, hs * 0.5, 0], s: [hs * 0.08, hs, hs * 0.08], ol: false }); add(A, Y(6), glow(pal.horn, 0.9), { p: [sd * hs * 0.2, hs * 0.7, 0], r: [0, 0, -sd * 0.8], s: [hs * 0.06, hs * 0.5, hs * 0.06], ol: false }); }
  // Mähne + Schweif aus Lichtflammen
  const flames = [];
  for (let i = 0; i < (st ? 7 : 4); i++) { const f = add(body, C(6), mM, { p: [0, 0.12 * k - i * 0.01, (0.14 - i * 0.035) * k], r: [-1.1, 0, 0], s: [0.025, 0.09 * k, 0.025], ol: 0.004 }); flames.push(f); }
  const tail = grp(body, [0, 0.03, -0.17 * k], [0.9, 0, 0]); add(tail, C(6), mM, { p: [0, 0.08 * k, 0], s: [0.04, 0.16 * k, 0.04], ol: 0.004 });
  // Heiligenschein (Form 2)
  const halo = st === 2 ? add(body, geo.torus(0.05), glow(pal.horn, 0.8), { p: [0, 0.3 * k, 0.1 * k], r: [PI / 2.4, 0, 0], s: 0.12, ol: false }) : null;
  anim(base, body, head, tail, ...legs, ...flames, ...(halo ? [halo] : []));
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    base.position.y = (st === 2 ? 0.16 : 0) + (st === 2 ? Math.sin(t * 1.6) * 0.03 : 0);
    head.rotation.x = -a * 0.4 + Math.sin(t * 1.2) * 0.05; head.rotation.y = Math.sin(t * 0.7) * 0.2 * (1 - a);
    body.rotation.x = -a * 0.15;
    legs.forEach((L, i) => { L.rotation.x = (i < 2 ? -a * 0.6 : 0) + Math.sin(t * 2 + i) * 0.05; });
    flames.forEach((f, i) => { f.scale.y = 0.09 * k * (1 + Math.sin(t * 9 + i * 1.3) * 0.2); });
    tail.rotation.z = Math.sin(t * 2.4) * 0.3;
    if (halo) halo.rotation.z = t;
  };
  return { root, tick, height: [0.55, 0.7, 0.85][st] };
}

// ───────────────────────── KOMAINU ─────────────────────────
// Form 0 Welpe · 1 Tempelwächter (Lockenmähne) · 2 Steinlöwe (goldene Mähne, Glutaugen)
const LPAL = [
  { stone: 0xd8c8a8, stone2: 0xa89878, mane: 0x8a7a68, glowC: 0xff8a2a, base: 0x8a8478 },
  { stone: 0x9ad8b0, stone2: 0x6aa888, mane: 0x4a8a6a, glowC: 0x9ff6ff, base: 0x6a7a70 },
  { stone: 0x3a3a5a, stone2: 0x2a2a44, mane: 0xffd257, glowC: 0xff9af0, base: 0x2a2a3a },
];
export function komainu(o = {}) {
  const st = o.stage || 0, pal = LPAL[skinOf(o.skin)], k = [0.85, 1, 1.12][st];
  const gold = st === 2 && !skinOf(o.skin);
  const root = new THREE.Group(), mS = toon(pal.stone), mS2 = toon(pal.stone2), mMane = toon(gold ? 0xffc84a : pal.mane, { emissive: gold ? 0x6a3a00 : 0, emissiveIntensity: 0.4 });
  // Steinsockel
  add(root, B(), toon(pal.base), { p: [0, 0.05, 0], s: [0.36, 0.1, 0.36], ol: 0.01 });
  add(root, B(), toon(pal.base), { p: [0, 0.12, 0], s: [0.3, 0.04, 0.3], ol: 0.008 });
  const body = grp(root, [0, 0.14, 0]);
  // sitzender Löwenhund
  add(body, S(14), mS, { p: [0, 0.14 * k, -0.04], r: [-0.4, 0, 0], s: [0.11 * k, 0.15 * k, 0.12 * k], ol: 0.01 });
  for (const sd of [-1, 1]) { add(body, Y(8), mS, { p: [sd * 0.06 * k, 0.07 * k, 0.07 * k], s: [0.035, 0.14 * k, 0.035], ol: 0.006 }); add(body, S(8), mS2, { p: [sd * 0.06 * k, 0.01, 0.09 * k], s: [0.045, 0.03, 0.05], ol: 0.005 }); add(body, S(10), mS, { p: [sd * 0.09 * k, 0.04, -0.06], s: [0.06, 0.05, 0.08], ol: 0.006 }); }
  // Pfote auf einer Kugel (Wächterpose)
  add(body, S(12), toon(gold ? 0xffd257 : pal.stone2), { p: [0.1 * k, 0.03, 0.12 * k], s: 0.04 * k, ol: 0.005 });
  // Kopf mit Lockenmähne
  const head = grp(body, [0, 0.33 * k, 0.04]), hs = 0.1 * k;
  const nMane = [8, 14, 18][st];
  for (let i = 0; i < nMane; i++) { const a = i / nMane * PI * 2; add(head, S(8), mMane, { p: [Math.cos(a) * hs * 1.05, Math.sin(a) * hs * 1.0, -hs * 0.25], s: hs * (st ? 0.38 : 0.3), ol: 0.004 }); }
  add(head, S(14), mS, { s: [hs, hs * 0.92, hs * 0.95], ol: 0.01 });
  add(head, S(10), mS2, { p: [0, -hs * 0.3, hs * 0.75], s: [hs * 0.55, hs * 0.4, hs * 0.4], ol: 0.006 });
  add(head, S(6), toon(0x2a2a2a), { p: [0, -hs * 0.15, hs * 1.05], s: [hs * 0.14, hs * 0.1, hs * 0.08], ol: false });
  const jaw = grp(head, [0, -hs * 0.55, hs * 0.55]); add(jaw, S(8), mS2, { s: [hs * 0.4, hs * 0.15, hs * 0.35], ol: 0.004 });
  for (const sd of [-1, 1]) add(jaw, C(4), toon(0xffffff), { p: [sd * hs * 0.18, hs * 0.08, hs * 0.2], r: [PI, 0, 0], s: [hs * 0.06, hs * 0.14, hs * 0.06], ol: false });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.42, hs * 0.18, hs * 0.75], hs * 0.26, st === 2 ? pal.glowC : 0x3a2a1a, sd, st === 2);
  for (const sd of [-1, 1]) add(head, S(8), mS2, { p: [sd * hs * 0.75, hs * 0.65, -hs * 0.1], s: [hs * 0.2, hs * 0.28, hs * 0.1], ol: 0.004 });
  // Schweif-Flamme
  const tail = grp(body, [0, 0.12 * k, -0.15 * k], [-0.6, 0, 0]);
  for (let i = 0; i < 3; i++) add(tail, S(8), mMane, { p: [0, i * 0.05 * k, -i * 0.02], s: (0.045 - i * 0.008) * k, ol: 0.004 });
  const embers = []; if (st === 2) for (let i = 0; i < 5; i++) embers.push(add(root, S(6), glow(pal.glowC, 0.85), { s: 0.02, ol: false }));
  anim(body, head, jaw, tail, ...embers);
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    head.rotation.x = -a * 0.35 + Math.sin(t * 1.1) * 0.04; head.rotation.y = Math.sin(t * 0.6) * 0.2 * (1 - a);
    jaw.rotation.x = a * 0.7; body.position.z = a * 0.05; tail.rotation.z = Math.sin(t * 2) * 0.25;
    embers.forEach((e, i) => { const q = t * 1.3 + i * 1.26; e.position.set(Math.cos(q) * 0.3, 0.3 + Math.sin(t * 2 + i) * 0.1, Math.sin(q) * 0.3); });
  };
  return { root, tick, height: [0.55, 0.65, 0.8][st] };
}

// ═══════════════════════ v0.55: neue Kreaturen ═══════════════════════
// ───── TANUKI: runder Marderhund, Blatt auf dem Kopf · 1 Strohhut + Sake · 2 Teekessel-Bauch ─────
const TNPAL = [
  { fur: 0xb8844a, fur2: 0x6a4a2a, belly: 0xf0dcb8, mask: 0x3a2a1a, leaf: 0x7be07a },
  { fur: 0xd8e0f0, fur2: 0x8a96b0, belly: 0xffffff, mask: 0x5a6480, leaf: 0x9fe8ff },
  { fur: 0x3a2a5a, fur2: 0x1e1638, belly: 0x9fb4ff, mask: 0x120c22, leaf: 0xffd257 },
];
export function tanuki(o = {}) {
  const st = o.stage || 0, pal = TNPAL[skinOf(o.skin)], k = [0.9, 1, 1.1][st];
  const root = new THREE.Group(), mF = toon(pal.fur), mF2 = toon(pal.fur2), mB = toon(pal.belly), mM = toon(pal.mask);
  add(root, Y(10), toon(0x8a7a60), { p: [0, 0.03, 0], s: [0.21, 0.06, 0.21], ol: 0.01 });
  const body = grp(root, [0, 0.06, 0]);
  add(body, S(16), mF, { p: [0, 0.17 * k, 0], s: [0.15 * k, 0.15 * k, 0.13 * k], ol: 0.01 });
  if (st === 2) { add(body, S(16), toon(0x5a6a7a, { emissive: 0x1a2028, emissiveIntensity: 0.3 }), { p: [0, 0.15 * k, 0.03], s: [0.14 * k, 0.12 * k, 0.12 * k], ol: 0.008 }); add(body, Y(10), toon(0x3a4450), { p: [0.12 * k, 0.2 * k, 0.05], r: [0, 0, -1.1], s: [0.025, 0.1, 0.025], ol: 0.005 }); }
  else add(body, S(14), mB, { p: [0, 0.15 * k, 0.07 * k], s: [0.1 * k, 0.11 * k, 0.07 * k], ol: false });
  for (const sd of [-1, 1]) add(body, S(8), mF2, { p: [sd * 0.08 * k, 0.03, 0.04], s: [0.05, 0.04, 0.06], ol: 0.006 });
  const arms = []; for (const sd of [-1, 1]) { const A = grp(body, [sd * 0.13 * k, 0.2 * k, 0.03], [0, 0, sd * 0.6]); add(A, S(8), mF2, { p: [0, -0.05, 0], s: [0.035, 0.07, 0.035], ol: 0.006 }); A.userData.sd = sd; arms.push(A); }
  // dicker gestreifter Schwanz
  const tail = grp(body, [0, 0.1 * k, -0.12 * k], [-0.9, 0, 0]);
  for (let i = 0; i < 4; i++) add(tail, S(10), i % 2 ? mF2 : mF, { p: [0, i * 0.05 * k, 0], s: [0.06 * k, 0.04 * k, 0.06 * k], ol: 0.006 });
  // Kopf mit Augenmaske und Blatt
  const head = grp(body, [0, 0.38 * k, 0.02]), hs = 0.11 * k;
  add(head, S(14), mF, { s: [hs * 1.1, hs, hs], ol: 0.01 });
  for (const sd of [-1, 1]) { add(head, S(10), mM, { p: [sd * hs * 0.45, hs * 0.05, hs * 0.68], s: [hs * 0.42, hs * 0.32, hs * 0.2], ol: false }); add(head, S(8), mF2, { p: [sd * hs * 0.7, hs * 0.8, -hs * 0.1], s: [hs * 0.28, hs * 0.3, hs * 0.14], ol: 0.004 }); }
  add(head, S(10), mB, { p: [0, -hs * 0.3, hs * 0.75], s: [hs * 0.45, hs * 0.32, hs * 0.35], ol: 0.004 });
  add(head, S(6), toon(0x1a1410), { p: [0, -hs * 0.15, hs * 1.05], s: [hs * 0.14, hs * 0.1, hs * 0.1], ol: false });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.45, hs * 0.08, hs * 0.85], hs * 0.24, 0x3a2a10, sd);
  const leaf = grp(head, [0, hs * 1.0, 0], [0.3, 0, 0.3]); add(leaf, S(8), glow(pal.leaf, 0.6), { s: [hs * 0.3, hs * 0.04, hs * 0.55], ol: 0.003 });
  if (st >= 1) { add(head, Y(12), toon(0xe8c870), { p: [0, hs * 0.85, 0], s: [hs * 1.6, hs * 0.08, hs * 1.6], ol: 0.004 }); add(head, C(10), toon(0xe8c870), { p: [0, hs * 1.05, 0], s: [hs * 0.8, hs * 0.4, hs * 0.8], ol: 0.004 }); }
  if (st >= 1) { const sake = grp(body, [-0.13 * k, 0.08 * k, 0.07], [0, 0, 0.3]); add(sake, S(10), toon(0xf0e8d8), { s: [0.04, 0.05, 0.04], ol: 0.004 }); add(sake, Y(8), toon(0xf0e8d8), { p: [0, 0.06, 0], s: [0.015, 0.04, 0.015], ol: 0.003 }); add(sake, Y(8), toon(0xd8342c), { p: [0, 0.01, 0.035], s: [0.025, 0.02, 0.005], ol: false }); }
  anim(body, head, tail, leaf, ...arms);
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = 0.06 + Math.abs(Math.sin(t * 2.6)) * 0.015; body.scale.y = 1 - a * 0.06;
    head.rotation.z = Math.sin(t * 1.3) * 0.1; head.rotation.x = -a * 0.2; tail.rotation.z = Math.sin(t * 2.2) * 0.35;
    leaf.rotation.y = Math.sin(t * 3) * 0.4;
    arms.forEach(A => { const sd = A.userData.sd; A.rotation.x = sd > 0 ? -a * 2.4 : Math.sin(t * 2) * 0.1; });
  };
  return { root, tick, height: [0.62, 0.72, 0.82][st] };
}

// ───── SCHNEEHASE: lange Ohren · 1 Eisrüstung + Schärpe · 2 Mondhase mit Mörserkeule und Mondscheibe ─────
const USPAL = [
  { fur: 0xf8fbff, fur2: 0xc8dcf0, inner: 0xffb8d0, eye: 0xd8342c, ice: 0x9fe8ff },
  { fur: 0xe0e8ff, fur2: 0xa8b8e0, inner: 0xc8b8ff, eye: 0x3a4a8a, ice: 0xdff4ff },
  { fur: 0x2a3060, fur2: 0x1a1e40, inner: 0x9fb4ff, eye: 0xffd257, ice: 0xffd8ff },
];
export function usagi(o = {}) {
  const st = o.stage || 0, pal = USPAL[skinOf(o.skin)], k = [0.88, 1, 1.1][st];
  const root = new THREE.Group(), mF = toon(pal.fur), mF2 = toon(pal.fur2), mI = toon(pal.inner);
  add(root, Y(10), toon(0xdff4ff, { emissive: 0x9fe8ff, emissiveIntensity: 0.2 }), { p: [0, 0.03, 0], s: [0.2, 0.06, 0.2], ol: 0.01 });
  const body = grp(root, [0, 0.06, 0]);
  add(body, S(14), mF, { p: [0, 0.15 * k, -0.02], s: [0.11 * k, 0.13 * k, 0.12 * k], ol: 0.01 });
  for (const sd of [-1, 1]) add(body, S(10), mF2, { p: [sd * 0.07 * k, 0.05, -0.03], s: [0.05, 0.05, 0.09], ol: 0.006 });
  add(body, S(8), mF, { p: [0, 0.12 * k, -0.14 * k], s: 0.045 * k, ol: 0.005 });
  if (st >= 1) { add(body, S(12), glow(pal.ice, 0.45), { p: [0, 0.2 * k, 0.04], s: [0.1 * k, 0.07 * k, 0.07 * k], ol: 0.005 }); add(body, geo.torus(0.2), toon(0x5a7ad8), { p: [0, 0.15 * k, 0], r: [PI / 2, 0.6, 0], s: [0.11 * k, 0.11 * k, 0.3], ol: 0.003 }); }
  const arm = grp(body, [0.09 * k, 0.2 * k, 0.05]); add(arm, S(8), mF, { p: [0, -0.04, 0], s: [0.03, 0.06, 0.03], ol: 0.005 });
  // Eiszapfen bzw. Mörserkeule in der Pfote
  if (st === 2) { add(arm, Y(8), toon(0xc8a070), { p: [0, 0.04, 0.03], s: [0.018, 0.22, 0.018], ol: 0.004 }); add(arm, Y(10), toon(0xe8d8b0), { p: [0, 0.16, 0.03], s: [0.035, 0.06, 0.035], ol: 0.004 }); }
  else add(arm, C(6), glow(pal.ice, 0.8), { p: [0, 0.05, 0.03], s: [0.02, 0.1, 0.02], ol: false });
  const head = grp(body, [0, 0.33 * k, 0.03]), hs = 0.09 * k;
  add(head, S(14), mF, { s: [hs, hs * 0.95, hs * 1.05], ol: 0.01 });
  add(head, S(8), mI, { p: [0, -hs * 0.2, hs * 0.95], s: [hs * 0.15, hs * 0.1, hs * 0.1], ol: false });
  for (const sd of [-1, 1]) { eye(head, [sd * hs * 0.45, hs * 0.1, hs * 0.75], hs * 0.26, pal.eye, sd, st === 2); add(head, S(8), mI, { p: [sd * hs * 0.6, -hs * 0.25, hs * 0.65], s: [hs * 0.16, hs * 0.1, hs * 0.05], ol: false }); }
  const ears = []; for (const sd of [-1, 1]) { const E = grp(head, [sd * hs * 0.35, hs * 0.7, -hs * 0.1], [0, 0, -sd * 0.15]); add(E, S(10), mF, { p: [0, hs * 1.1, 0], s: [hs * 0.25, hs * 1.2, hs * 0.14], ol: 0.006 }); add(E, S(10), mI, { p: [0, hs * 1.1, hs * 0.07], s: [hs * 0.14, hs * 0.95, hs * 0.05], ol: false }); E.userData.sd = sd; ears.push(E); }
  const moon = st === 2 ? add(root, new THREE.TorusGeometry(1, 0.2, 8, 24, PI * 1.25), glow(0xfff2c8, 0.85), { p: [0, 0.55, -0.22], r: [0, 0, PI * 0.4], s: 0.16, ol: false }) : null;
  const flakes = []; if (st >= 1) for (let i = 0; i < 5; i++) flakes.push(add(root, D(), glow(pal.ice, 0.85), { s: 0.014, ol: false }));
  anim(body, head, arm, ...ears, ...flakes, ...(moon ? [moon] : []));
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = 0.06 + Math.max(0, Math.sin(t * 2.2)) * 0.02 + a * 0.03;
    head.rotation.x = -a * 0.25; head.rotation.y = Math.sin(t * 0.8) * 0.2 * (1 - a);
    arm.rotation.x = -a * 2.6;
    ears.forEach(E => { E.rotation.z = -E.userData.sd * (0.15 + Math.sin(t * 2.5 + E.userData.sd) * 0.08); E.rotation.x = -a * 0.4; });
    flakes.forEach((f, i) => { const q = t * 0.9 + i * 1.26; f.position.set(Math.cos(q) * 0.28, 0.3 + Math.sin(t * 1.5 + i) * 0.12, Math.sin(q) * 0.28); f.rotation.set(t, t * 1.3, 0); });
    if (moon) moon.position.y = 0.55 + Math.sin(t * 1.4) * 0.03;
  };
  return { root, tick, height: [0.7, 0.8, 0.92][st] };
}

// ───── KODAMA: weißer Baumgeist mit Klapperkopf · 1 Moosmantel + Blätterkrone · 2 wandelnder Baum ─────
const KDPAL = [
  { body: 0xf4f6ea, dark: 0x2a2a22, moss: 0x7ad04a, bark: 0x7a5a3a, leaf: 0x8ad070, bloom: 0xffb8d4 },
  { body: 0xe8f0ff, dark: 0x2a3050, moss: 0x9fd8ff, bark: 0x6a7a9a, leaf: 0xbfe8ff, bloom: 0xffffff },
  { body: 0x2a2a48, dark: 0xffd257, moss: 0xb07bff, bark: 0x1a1a30, leaf: 0x9fb4ff, bloom: 0xff9af0 },
];
export function kodama(o = {}) {
  const st = o.stage || 0, pal = KDPAL[skinOf(o.skin)], k = [0.85, 1, 1.15][st];
  const root = new THREE.Group(), mB = toon(pal.body, { emissive: pal.body, emissiveIntensity: 0.08 }), mD = toon(pal.dark), mMoss = toon(pal.moss), mBark = toon(pal.bark), mL = toon(pal.leaf);
  add(root, Y(10), mBark, { p: [0, 0.04, 0], s: [0.22, 0.08, 0.22], ol: 0.01 });   // Baumstumpf
  add(root, Y(10), mMoss, { p: [0, 0.085, 0], s: [0.2, 0.02, 0.2], ol: false });
  const body = grp(root, [0, 0.09, 0]);
  if (st === 2) { add(body, Y(10), mBark, { p: [0, 0.18 * k, 0], s: [0.07 * k, 0.36 * k, 0.07 * k], ol: 0.008 }); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; add(body, C(6), mBark, { p: [Math.cos(a) * 0.08, 0.04, Math.sin(a) * 0.08], r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], s: [0.03, 0.12, 0.03], ol: 0.004 }); } }
  add(body, Y(12), mB, { p: [0, 0.11 * k, 0], s: [0.07 * k, 0.16 * k, 0.07 * k], ol: 0.008 });
  if (st >= 1) add(body, Y(12), mMoss, { p: [0, 0.16 * k, 0], s: [0.085 * k, 0.07 * k, 0.085 * k], ol: 0.005 });
  const arms = []; for (const sd of [-1, 1]) { const A = grp(body, [sd * 0.07 * k, 0.14 * k, 0], [0, 0, sd * 0.7]); add(A, Y(6), mB, { p: [0, -0.04, 0], s: [0.016, 0.08, 0.016], ol: 0.004 }); A.userData.sd = sd; arms.push(A); }
  const head = grp(body, [0, (st === 2 ? 0.42 : 0.28) * k, 0]), hs = 0.1 * k;
  add(head, S(14), mB, { s: [hs, hs * 1.05, hs * 0.95], ol: 0.01 });
  for (const sd of [-1, 1]) add(head, S(8), mD, { p: [sd * hs * 0.35, hs * 0.1, hs * 0.85], s: [hs * 0.16, hs * 0.2, hs * 0.08], ol: false });
  add(head, S(8), mD, { p: [0, -hs * 0.35, hs * 0.85], s: [hs * 0.18, hs * 0.12, hs * 0.08], ol: false });
  const leaves = [];
  const nL = [0, 6, 10][st]; for (let i = 0; i < nL; i++) { const a = i / nL * PI * 2; leaves.push(add(head, S(8), i % 3 === 0 ? toon(pal.bloom) : mL, { p: [Math.cos(a) * hs * 0.7, hs * 0.9, Math.sin(a) * hs * 0.7], r: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], s: [hs * 0.35, hs * 0.08, hs * 0.22], ol: 0.003 })); }
  if (st === 0) leaves.push(add(head, S(8), mL, { p: [0, hs * 1.05, 0], r: [0, 0, 0.4], s: [hs * 0.3, hs * 0.06, hs * 0.18], ol: 0.003 }));
  const motes = []; for (let i = 0; i < 3 + st * 2; i++) motes.push(add(root, S(6), glow(0xdfffc8, 0.8), { s: 0.015, ol: false }));
  anim(body, head, ...arms, ...leaves, ...motes);
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    head.rotation.z = Math.sin(t * 6) * 0.04 * (1 + a * 3) + Math.sin(t * 0.9) * 0.15;   // Klapperkopf
    head.position.y = (st === 2 ? 0.42 : 0.28) * k + a * 0.02;
    arms.forEach(A => { A.rotation.z = A.userData.sd * (0.7 + Math.sin(t * 2) * 0.1 + a * 0.8); });
    motes.forEach((m, i) => { const q = t * 0.6 + i * 2.1; m.position.set(Math.cos(q) * 0.25, 0.15 + ((t * 0.15 + i * 0.3) % 1) * 0.5, Math.sin(q) * 0.25); });
  };
  return { root, tick, height: [0.5, 0.6, 0.8][st] };
}

// ───── KOI: Karpfen springt aus einem Teich · 1 Goldkoi mit langen Flossen · 2 Koi-Drache (schwebt, Hörner, Barteln) ─────
const KOPAL = [
  { body: 0xfff4ec, spot: 0xff6a2a, fin: 0xffb08a, eye: 0x1a1a2a, water: 0x5ab8ff },
  { body: 0xf0f4ff, spot: 0x5a7ad8, fin: 0xbfd0ff, eye: 0x1a1a3a, water: 0x9fd8ff },
  { body: 0x2a2a5a, spot: 0xffd257, fin: 0xff9af0, eye: 0xffd257, water: 0x9f7bff },
];
export function koi(o = {}) {
  const st = o.stage || 0, pal = KOPAL[skinOf(o.skin)], k = [0.9, 1, 1.1][st];
  const gold = st >= 1 && !skinOf(o.skin);
  const root = new THREE.Group(), mB = toon(gold ? 0xffe8a8 : pal.body, { emissive: gold ? 0x6a4000 : 0, emissiveIntensity: 0.25 }), mS = toon(gold ? 0xff9a2a : pal.spot), mFin = toon(pal.fin, { emissive: pal.fin, emissiveIntensity: 0.15, transparent: true, opacity: 0.85 });
  // Teich mit Seerose
  add(root, Y(16), toon(0x8a9aa0), { p: [0, 0.03, 0], s: [0.24, 0.06, 0.24], ol: 0.01 });
  const pond = add(root, Y(16), glow(pal.water, 0.6), { p: [0, 0.062, 0], s: [0.2, 0.01, 0.2], ol: false });
  add(root, Y(10), toon(0x6ad04a), { p: [0.12, 0.07, 0.08], s: [0.06, 0.008, 0.06], ol: 0.003 });
  const fish = grp(root, [0, 0.25, 0]);
  const body = grp(fish, [0, 0, 0], [0.5, 0, 0]);
  add(body, S(16), mB, { s: [0.08 * k, 0.09 * k, 0.17 * k], ol: 0.01 });
  for (let i = 0; i < 4; i++) add(body, S(8), mS, { p: [(i % 2 ? 0.05 : -0.04) * k, 0.05 * k, (0.08 - i * 0.05) * k], s: [0.04 * k, 0.03 * k, 0.05 * k], ol: false });
  const tail = grp(body, [0, 0, -0.17 * k]); for (const sd of [-1, 1]) add(tail, S(8), mFin, { p: [0, sd * 0.05 * k, -0.06 * k], r: [sd * 0.6, 0, 0], s: [0.01, 0.07 * k * (st ? 1.5 : 1), 0.09 * k * (st ? 1.4 : 1)], ol: 0.003 });
  for (const sd of [-1, 1]) add(body, S(8), mFin, { p: [sd * 0.08 * k, -0.03, 0.04], r: [0, sd * 0.6, sd * 0.5], s: [0.01, 0.04 * k * (st ? 1.6 : 1), 0.06 * k], ol: 0.003 });
  add(body, S(8), mFin, { p: [0, 0.09 * k, 0], s: [0.01, 0.05 * k, 0.09 * k], ol: 0.003 });
  const head = grp(body, [0, 0.01, 0.15 * k]), hs = 0.07 * k;
  add(head, S(12), mB, { s: [hs, hs * 0.95, hs * 0.9], ol: 0.008 });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.6, hs * 0.2, hs * 0.5], hs * 0.25, pal.eye, sd, st === 2);
  add(head, geo.torus(0.3), toon(0xff8a8a), { p: [0, -hs * 0.2, hs * 0.9], s: hs * 0.25, ol: false });
  const whisk = []; if (st >= 1) for (const sd of [-1, 1]) { const w = add(head, Y(4), mS, { p: [sd * hs * 0.4, -hs * 0.4, hs * 0.8], r: [0.9, 0, sd * 0.8], s: [0.006, 0.12 * k * (st === 2 ? 1.8 : 1), 0.006], ol: false }); whisk.push(w); }
  if (st === 2) for (const sd of [-1, 1]) add(head, C(6), toon(0xffd257, { emissive: 0xa07010, emissiveIntensity: 0.4 }), { p: [sd * hs * 0.4, hs * 0.85, -hs * 0.1], r: [-0.5, 0, -sd * 0.3], s: [hs * 0.12, hs * 0.6, hs * 0.12], ol: 0.004 });
  const drops = []; for (let i = 0; i < 6; i++) drops.push(add(root, S(6), glow(pal.water, 0.8), { s: 0.018, ol: false }));
  anim(fish, body, tail, head, pond, ...whisk, ...drops);
  const tick = (t, dt, s) => {
    const a = s.atk || 0, hover = st === 2 ? 0.1 : 0;
    fish.position.y = 0.22 + hover + Math.sin(t * 2) * 0.03 + a * 0.05; body.rotation.x = 0.5 - a * 0.4 + Math.sin(t * 2) * 0.1;
    tail.rotation.y = Math.sin(t * 7) * 0.4; fish.rotation.y = Math.sin(t * 0.7) * 0.2;
    whisk.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.8 + Math.sin(t * 3 + i) * 0.2); });
    drops.forEach((d, i) => { const f = (t * 0.7 + i / drops.length) % 1, q = i * 1.05; d.position.set(Math.cos(q) * 0.12, 0.08 + Math.sin(f * PI) * 0.25, Math.sin(q) * 0.12 + f * 0.05); });
  };
  return { root, tick, height: [0.5, 0.58, 0.7][st] };
}

// ───── HOTARU: Glühwürmchen-Schwarm um eine Papierlaterne · 1 größere Laterne · 2 Nordlicht-Wirbel ─────
const HTPAL = [
  { paper: 0xfff0d0, frame: 0x8a3a2a, light: 0xffd257, fly: 0xe8ff6a },
  { paper: 0xe8f0ff, frame: 0x3a4a8a, light: 0x9fe8ff, fly: 0xbfe8ff },
  { paper: 0x3a2a5a, frame: 0xffd257, light: 0xff9af0, fly: 0xff9af0 },
];
export function hotaru(o = {}) {
  const st = o.stage || 0, pal = HTPAL[skinOf(o.skin)], k = [0.85, 1, 1.1][st];
  const root = new THREE.Group();
  add(root, Y(10), toon(0x6a5a48), { p: [0, 0.03, 0], s: [0.18, 0.06, 0.18], ol: 0.01 });
  // Laterne auf einem Bambusstab
  add(root, Y(6), toon(0x9ab060), { p: [0, 0.2, 0], s: [0.015, 0.34, 0.015], ol: 0.004 });
  const lan = grp(root, [0, 0.4 * k, 0]);
  add(lan, S(14), toon(pal.paper, { emissive: pal.light, emissiveIntensity: 0.7 }), { s: [0.08 * k, 0.1 * k, 0.08 * k], ol: 0.006 });
  for (const y of [-1, 1]) add(lan, Y(10), toon(pal.frame), { p: [0, y * 0.095 * k, 0], s: [0.05 * k, 0.015, 0.05 * k], ol: 0.003 });
  for (let i = 0; i < 4; i++) add(lan, geo.torus(0.2), toon(pal.frame), { p: [0, (i - 1.5) * 0.04 * k, 0], r: [PI / 2, 0, 0], s: [0.085 * k * Math.cos((i - 1.5) * 0.4), 0.085 * k * Math.cos((i - 1.5) * 0.4), 0.2], ol: false });
  if (st >= 1) add(lan, B(), toon(0xd8342c), { p: [0, -0.15 * k, 0], s: [0.02, 0.06, 0.005], ol: false });
  // Schwarm
  const n = [8, 14, 22][st], flies = [];
  for (let i = 0; i < n; i++) { const f = grp(root); add(f, S(6), glow(st === 2 ? [0x9fffcf, 0xff9af0, 0x9fb4ff, 0xfff27a][i % 4] : pal.fly, 0.95), { s: 0.022, ol: false }); add(f, S(6), toon(0x2a2a1a), { p: [0, 0.006, 0.012], s: [0.012, 0.01, 0.014], ol: false }); flies.push(f); }
  // Gesicht auf der Laterne (Lampion-Geist)
  for (const sd of [-1, 1]) add(lan, S(6), toon(0x2a1a10), { p: [sd * 0.025 * k, 0.01, 0.077 * k], s: [0.01, 0.016, 0.005], ol: false });
  add(lan, geo.torus(0.3), toon(0x2a1a10), { p: [0, -0.025, 0.077 * k], r: [0, 0, PI], s: 0.025, ol: false });
  anim(lan, ...flies);
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    lan.position.y = 0.4 * k + Math.sin(t * 1.5) * 0.015; lan.rotation.z = Math.sin(t * 1.2) * 0.08;
    flies.forEach((f, i) => { const q = t * (1 + (i % 3) * 0.35) + i * 2.399, r = 0.14 + (i % 4) * 0.05 + a * 0.08; f.position.set(Math.cos(q) * r, 0.3 * k + Math.sin(t * 2.3 + i) * 0.15 + (i % 5) * 0.04, Math.sin(q) * r); f.scale.setScalar(0.8 + 0.4 * Math.max(0, Math.sin(t * 6 + i))); });
  };
  return { root, tick, height: [0.62, 0.7, 0.78][st] };
}

// ───── JORŌGUMO: Spinne mit Kimono-Torso · 1 goldgestreifte Beine + Netz im Rücken · 2 Königin mit Krone ─────
const SPPAL = [
  { body: 0x2a1a3a, stripe: 0xffd257, kimono: 0x8a2a5a, skin: 0xf0d8e0, eye: 0xff3a6a, silk: 0xf0e8ff },
  { body: 0x3a4460, stripe: 0xdff4ff, kimono: 0x5a7ad8, skin: 0xe8f0ff, eye: 0x9fe8ff, silk: 0xffffff },
  { body: 0x120c22, stripe: 0xff9af0, kimono: 0x3a1a6a, skin: 0x9fb4ff, eye: 0xffd257, silk: 0xffd8ff },
];
export function kumo(o = {}) {
  const st = o.stage || 0, pal = SPPAL[skinOf(o.skin)], k = [0.85, 1, 1.12][st];
  const root = new THREE.Group(), mB = toon(pal.body), mSt = toon(pal.stripe, { emissive: pal.stripe, emissiveIntensity: 0.2 }), mK = toon(pal.kimono), mSk = toon(pal.skin);
  add(root, Y(10), toon(0x5a4a5a), { p: [0, 0.03, 0], s: [0.22, 0.06, 0.22], ol: 0.01 });
  const body = grp(root, [0, 0.08, 0]);
  // Spinnenleib hinten + acht Beine
  add(body, S(14), mB, { p: [0, 0.1 * k, -0.1 * k], s: [0.12 * k, 0.1 * k, 0.14 * k], ol: 0.01 });
  if (st >= 1) for (let i = 0; i < 3; i++) add(body, S(10), mSt, { p: [0, 0.18 * k, (-0.04 - i * 0.06) * k], s: [0.05 * k, 0.02, 0.025], ol: false });
  const legs = [];
  for (let i = 0; i < 8; i++) { const sd = i < 4 ? -1 : 1, j = i % 4, L = grp(body, [sd * 0.08 * k, 0.1 * k, (0.04 - j * 0.06) * k], [0, sd * (0.5 - j * 0.35), 0]);
    const up = grp(L, [0, 0, 0], [0, 0, -sd * 0.9]); add(up, Y(6), mB, { p: [0, 0.09 * k, 0], s: [0.016, 0.18 * k, 0.016], ol: 0.004 });
    const lo = grp(up, [0, 0.18 * k, 0], [0, 0, -sd * 1.7]); add(lo, Y(6), st >= 1 && j % 2 ? mSt : mB, { p: [0, 0.11 * k, 0], s: [0.012, 0.22 * k, 0.012], ol: 0.004 });
    L.userData = { sd, j }; legs.push(L); }
  // Oberkörper im Kimono
  const torso = grp(body, [0, 0.16 * k, 0.05 * k]);
  add(torso, C(10), mK, { p: [0, 0.08 * k, 0], s: [0.075 * k, 0.16 * k, 0.07 * k], ol: 0.008 });
  add(torso, geo.torus(0.2), toon(0xffd257), { p: [0, 0.06 * k, 0], r: [PI / 2, 0, 0], s: [0.06 * k, 0.06 * k, 0.2], ol: false });
  const head = grp(torso, [0, 0.2 * k, 0]), hs = 0.06 * k;
  add(head, S(12), mSk, { s: [hs, hs * 1.05, hs], ol: 0.008 });
  add(head, S(12), toon(0x1a1020), { p: [0, hs * 0.25, -hs * 0.2], s: [hs * 1.1, hs * 0.9, hs * 1.05], ol: 0.006 });
  add(head, S(10), toon(0x1a1020), { p: [0, hs * 0.9, -hs * 0.4], s: [hs * 0.5, hs * 0.45, hs * 0.5], ol: 0.004 });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.4, hs * 0.05, hs * 0.8], hs * 0.26, pal.eye, sd, st === 2);
  if (st === 2) for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.35; add(head, C(4), glow(pal.stripe, 0.85), { p: [Math.sin(a) * hs * 0.7, hs * 1.2, Math.cos(a) * hs * 0.2], s: [hs * 0.1, hs * (i === 2 ? 0.6 : 0.4), hs * 0.1], ol: false }); }
  // Netz im Rücken (Form 1+)
  let web = null;
  if (st >= 1) { web = grp(root, [0, 0.42 * k, -0.24 * k]); const R = 0.2 * k; for (let i = 0; i < 6; i++) add(web, Y(3), glow(pal.silk, 0.5), { p: [Math.cos(i / 6 * PI * 2) * R / 2, Math.sin(i / 6 * PI * 2) * R / 2, 0], r: [0, 0, i / 6 * PI * 2 + PI / 2], s: [0.004, R, 0.004], ol: false }); for (let j = 1; j <= 3; j++) add(web, geo.torus(0.02), glow(pal.silk, 0.45), { s: R * j / 3, ol: false }); }
  anim(body, torso, head, ...legs, ...(web ? [web] : []));
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = 0.08 + Math.sin(t * 2.2) * 0.008; torso.rotation.x = -a * 0.3; head.rotation.y = Math.sin(t * 0.8) * 0.25 * (1 - a);
    legs.forEach(L => { const { sd, j } = L.userData; L.rotation.x = Math.sin(t * 4 + j * 1.6 + (sd > 0 ? PI : 0)) * 0.12 + (j === 0 ? -a * 0.5 : 0); });
    if (web) web.rotation.z = Math.sin(t * 0.8) * 0.1;
  };
  return { root, tick, height: [0.55, 0.65, 0.75][st] };
}

// ═══════════════════════ v0.61: sechs weitere Kreaturen ═══════════════════════
const arc = (R, tube, ang) => new THREE.TorusGeometry(R, tube, 6, 16, ang);
const lit = (c, k = 0.35) => toon(c, { emissive: c, emissiveIntensity: k });

// ───── KAMAITACHI: Wiesel mit Sichelschwanz · 1 zwei Sicheln + Halstuch · 2 Trio im Wirbel ─────
const ITPAL = [
  { fur: 0xc8a070, fur2: 0x8a6238, belly: 0xfff4e0, blade: 0xe8f4ff, scarf: 0x3fb48a },
  { fur: 0xe8eef8, fur2: 0xa8b4cc, belly: 0xffffff, blade: 0xdff4ff, scarf: 0x5a7ad8 },
  { fur: 0x2a2a56, fur2: 0x18183a, belly: 0x9fb4ff, blade: 0xffe9a0, scarf: 0xffd257 },
];
export function itachi(o = {}) {
  const st = o.stage || 0, pal = ITPAL[skinOf(o.skin)], k = [0.9, 1, 1.08][st];
  const root = new THREE.Group(), mF = toon(pal.fur), mF2 = toon(pal.fur2), mB = toon(pal.belly), mK = lit(pal.blade, 0.45);
  add(root, Y(10), toon(0xbfe8d8, { emissive: 0x6ac8a8, emissiveIntensity: 0.2 }), { p: [0, 0.03, 0], s: [0.2, 0.06, 0.2], ol: 0.01 });
  const body = grp(root, [0, 0.06, 0], [0.25, 0, 0]);
  add(body, S(14), mF, { p: [0, 0.2 * k, 0], s: [0.085 * k, 0.2 * k, 0.085 * k], ol: 0.01 });
  add(body, S(12), mB, { p: [0, 0.2 * k, 0.04 * k], s: [0.06 * k, 0.17 * k, 0.055 * k], ol: false });
  for (const sd of [-1, 1]) add(body, S(8), mF2, { p: [sd * 0.06 * k, 0.03, 0.02], s: [0.04, 0.035, 0.065], ol: 0.005 });
  const arms = []; for (const sd of [-1, 1]) { const A = grp(body, [sd * 0.08 * k, 0.3 * k, 0.03], [-0.6, 0, sd * 0.3]); add(A, S(8), mF2, { p: [0, -0.045, 0], s: [0.026, 0.06, 0.026], ol: 0.005 }); A.userData.sd = sd; arms.push(A); }
  if (st >= 1) add(body, geo.torus(0.22), toon(pal.scarf), { p: [0, 0.35 * k, 0], r: [PI / 2, 0, 0], s: [0.07 * k, 0.07 * k, 0.14], ol: 0.004 });
  const scarf = st >= 1 ? grp(body, [0, 0.35 * k, -0.07 * k]) : null; if (scarf) add(scarf, B(), toon(pal.scarf), { p: [0, 0, -0.07], s: [0.05, 0.012, 0.14], ol: 0.004 });
  const head = grp(body, [0, 0.43 * k, 0.03], [-0.25, 0, 0]), hs = 0.075 * k;
  add(head, S(14), mF, { s: [hs, hs * 0.85, hs * 1.15], ol: 0.01 });
  add(head, S(10), mB, { p: [0, -hs * 0.25, hs * 0.8], s: [hs * 0.5, hs * 0.38, hs * 0.5], ol: 0.004 });
  add(head, S(6), toon(0x2a1a14), { p: [0, -hs * 0.12, hs * 1.28], s: hs * 0.13, ol: false });
  for (const sd of [-1, 1]) { eye(head, [sd * hs * 0.5, hs * 0.15, hs * 0.85], hs * 0.24, 0x2a6a4a, sd); add(head, S(8), mF2, { p: [sd * hs * 0.65, hs * 0.7, -hs * 0.1], s: [hs * 0.3, hs * 0.3, hs * 0.14], ol: 0.004 }); add(head, S(8), mF2, { p: [sd * hs * 0.5, hs * 0.2, hs * 0.72], s: [hs * 0.36, hs * 0.26, hs * 0.2], ol: false }); }
  // Sichelschwänze
  const tails = []; const nT = st >= 1 ? 2 : 1;
  for (let i = 0; i < nT; i++) { const sd = nT > 1 ? (i ? 1 : -1) : 0; const T = grp(body, [sd * 0.04, 0.08 * k, -0.07 * k], [-1.1, sd * 0.5, 0]);
    for (let j = 0; j < 3; j++) add(T, S(8), j % 2 ? mF2 : mF, { p: [0, j * 0.05 * k, 0], s: [0.035 * k, 0.04 * k, 0.035 * k], ol: 0.005 });
    add(T, arc(0.11 * k, 0.014, PI * 0.95), mK, { p: [0, 0.2 * k, 0.06 * k], r: [0, PI / 2, 0.3], ol: 0.004 }); T.userData.sd = sd || 1; tails.push(T); }
  // Trio: zwei kleine Windwiesel kreisen im Wirbel
  const minis = [], ringW = st === 2 ? add(root, geo.torus(0.03), glow(0xdffff0, 0.45), { p: [0, 0.28, 0], r: [PI / 2, 0, 0], s: 0.36, ol: false }) : null;
  if (st === 2) for (let i = 0; i < 2; i++) { const M = grp(root); add(M, S(10), mF, { s: [0.04, 0.04, 0.085], ol: 0.005 }); add(M, S(8), mF, { p: [0, 0.015, 0.08], s: 0.036, ol: 0.004 }); add(M, arc(0.05, 0.008, PI * 0.9), mK, { p: [0, 0.03, -0.1], r: [0, PI / 2, 0.4], ol: false }); add(M, S(8), i ? toon(0x7be07a) : toon(0xff9a4a), { p: [0, 0.045, 0.02], s: [0.025, 0.012, 0.03], ol: false }); minis.push(M); }
  anim(body, head, ...arms, ...tails, ...minis, ...(scarf ? [scarf] : []), ...(ringW ? [ringW] : []));
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = 0.06 + Math.abs(Math.sin(t * 3.4)) * 0.012; body.rotation.x = 0.25 + a * 0.35; body.rotation.y = Math.sin(t * 1.7) * 0.12;
    head.rotation.y = Math.sin(t * 2.3) * 0.25 * (1 - a); head.rotation.x = -0.25 - a * 0.3;
    tails.forEach((T, i) => { T.rotation.x = -1.1 + Math.sin(t * 3 + i) * 0.15 + a * 1.9; T.rotation.z = Math.sin(t * 2.4 + i * 2) * 0.3; });
    arms.forEach(A => { A.rotation.x = -0.6 - a * 1.2 + Math.sin(t * 3 + A.userData.sd) * 0.08; });
    if (scarf) scarf.rotation.x = Math.sin(t * 5) * 0.25 - 0.2;
    if (ringW) { ringW.rotation.z = t * 4; ringW.position.y = 0.28 + Math.sin(t * 2) * 0.03; }
    minis.forEach((M, i) => { const q = t * 2.6 + i * PI; M.position.set(Math.cos(q) * 0.34, 0.3 + Math.sin(q * 2) * 0.06, Math.sin(q) * 0.34); M.rotation.y = -q; });
  };
  return { root, tick, height: [0.62, 0.7, 0.78][st] };
}

// ───── AKABEKO: rote Kuh mit Wackelkopf · 1 Goldhörner + Glocke · 2 Gozu-Stier mit Flammenmähne ─────
const AKPAL = [
  { red: 0xd8342c, dark: 0x8a1a18, mark: 0x1a1414, white: 0xfff4e0, horn: 0xf0e8d8, gold: 0xffd257 },
  { red: 0xe8ecf8, dark: 0x8a96b0, mark: 0x3a4a8a, white: 0xffffff, horn: 0xc8d8ff, gold: 0x9fe8ff },
  { red: 0x2a2458, dark: 0x16123a, mark: 0xffd257, white: 0x9fb4ff, horn: 0xffe9a0, gold: 0xffd257 },
];
export function akabeko(o = {}) {
  const st = o.stage || 0, pal = AKPAL[skinOf(o.skin)], k = [0.85, 1, 1.15][st];
  const root = new THREE.Group(), mR = toon(pal.red), mD = toon(pal.dark), mM = toon(pal.mark), mW = toon(pal.white), mH = st >= 1 ? lit(pal.gold, 0.3) : toon(pal.horn);
  add(root, Y(10), toon(0xa08a68), { p: [0, 0.03, 0], s: [0.23, 0.06, 0.23], ol: 0.01 });
  const body = grp(root, [0, 0.06, 0]);
  add(body, S(16), mR, { p: [0, 0.22 * k, -0.02], s: [0.14 * k, 0.13 * k, 0.2 * k], ol: 0.011 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(body, Y(8), sz > 0 ? mR : mD, { p: [sx * 0.08 * k, 0.07 * k, sz * 0.11 * k - 0.02], s: [0.04 * k, 0.14 * k, 0.04 * k], ol: 0.006 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(body, Y(8), mM, { p: [sx * 0.08 * k, 0.012, sz * 0.11 * k - 0.02], s: [0.043 * k, 0.03, 0.043 * k], ol: false });
  // Glückskreise auf den Flanken
  for (const sx of [-1, 1]) for (let i = 0; i < (st ? 3 : 2); i++) { add(body, S(8), mM, { p: [sx * 0.135 * k, 0.24 * k, (i - (st ? 1 : 0.5)) * 0.1 * k - 0.02], s: [0.012, 0.04 * k, 0.04 * k], ol: false }); add(body, S(8), st ? lit(pal.gold, 0.25) : mW, { p: [sx * 0.14 * k, 0.24 * k, (i - (st ? 1 : 0.5)) * 0.1 * k - 0.02], s: [0.012, 0.026 * k, 0.026 * k], ol: false }); }
  if (st === 2) { add(body, B(), toon(0x6a2aa8), { p: [0, 0.33 * k, -0.03], s: [0.2 * k, 0.03, 0.2 * k], ol: 0.005 }); for (const sx of [-1, 1]) add(body, B(), lit(pal.gold, 0.3), { p: [sx * 0.1 * k, 0.325 * k, -0.03], s: [0.015, 0.035, 0.21 * k], ol: false }); }
  const tail = grp(body, [0, 0.27 * k, -0.2 * k], [0.5, 0, 0]); add(tail, Y(6), mD, { p: [0, -0.06, 0], s: [0.012, 0.13, 0.012], ol: 0.004 }); add(tail, S(8), mM, { p: [0, -0.13, 0], s: 0.025, ol: 0.004 });
  // Wackelkopf an eigenem Gelenk
  const neck = grp(body, [0, 0.27 * k, 0.15 * k]), head = grp(neck, [0, 0.02, 0.06 * k]), hs = 0.1 * k;
  add(head, S(14), mR, { s: [hs, hs * 0.95, hs * 1.1], ol: 0.011 });
  add(head, S(12), mW, { p: [0, -hs * 0.3, hs * 0.75], s: [hs * 0.68, hs * 0.5, hs * 0.5], ol: 0.005 });
  for (const sd of [-1, 1]) { add(head, S(6), mM, { p: [sd * hs * 0.25, -hs * 0.3, hs * 1.2], s: hs * 0.09, ol: false }); eye(head, [sd * hs * 0.5, hs * 0.2, hs * 0.82], hs * 0.25, 0x2a1a14, sd, st === 2);
    add(head, S(8), mR, { p: [sd * hs * 1.0, hs * 0.35, -hs * 0.1], r: [0, 0, sd * 0.5], s: [hs * 0.34, hs * 0.16, hs * 0.2], ol: 0.004 });
    add(head, C(8), mH, { p: [sd * hs * 0.62, hs * (0.95 + st * 0.12), 0], r: [0, 0, -sd * (0.55 - st * 0.1)], s: [hs * 0.2, hs * (0.55 + st * 0.3), hs * 0.2], ol: 0.005 }); }
  if (st >= 1) { add(neck, geo.torus(0.18), toon(0x3a2a6a), { p: [0, -0.02, 0], r: [PI / 2 - 0.5, 0, 0], s: [0.09 * k, 0.09 * k, 0.16], ol: 0.004 }); add(neck, S(8), lit(pal.gold, 0.4), { p: [0, -0.1 * k, 0.07 * k], s: 0.032 * k, ol: 0.004 }); }
  if (st === 2) add(head, geo.torus(0.2), lit(pal.gold, 0.4), { p: [0, -hs * 0.5, hs * 1.15], r: [0.3, 0, 0], s: hs * 0.24, ol: false });
  const mane = []; if (st === 2) for (let i = 0; i < 6; i++) { const m = add(body, C(6), lit(i % 2 ? 0xff7a2a : 0xffd257, 0.7), { p: [0, 0.36 * k, 0.12 * k - i * 0.055 * k], r: [-0.5, 0, 0], s: [0.035, 0.11, 0.035], ol: false }); m.userData.keep = true; mane.push(m); }
  const puffs = []; for (let i = 0; i < 2; i++) puffs.push(add(head, S(8), glow(0xffffff, 0.5), { p: [(i ? 1 : -1) * hs * 0.25, -hs * 0.3, hs * 1.4], s: 0.001, ol: false }));
  anim(body, neck, head, tail, ...mane, ...puffs);
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = 0.06 + Math.sin(t * 2) * 0.004; body.rotation.x = -a * 0.12;
    head.rotation.x = Math.sin(t * 3.2) * 0.16 + a * 0.35; head.rotation.z = Math.sin(t * 2.1) * 0.08; head.position.z = 0.06 * k + a * 0.05;
    tail.rotation.z = Math.sin(t * 2.6) * 0.5;
    mane.forEach((m, i) => { m.scale.y = 0.11 * (1 + Math.sin(t * 9 + i * 1.3) * 0.25 + a * 0.5); });
    puffs.forEach((p, i) => { const f = (t * 1.4 + i * 0.5) % 1; p.scale.setScalar(0.001 + (a > 0.1 ? 0.035 : 0.012) * f * (1 - f) * 4); p.position.z = hs * (1.4 + f * 0.8); });
  };
  return { root, tick, height: [0.56, 0.66, 0.8][st] };
}

// ───── DARUMA: Stehaufmännchen · 1 ein Auge ausgemalt + Goldzeichen · 2 beide Augen, Seil, Rauch ─────
const DAPAL = [
  { red: 0xd8342c, dark: 0x9a1c1a, face: 0xfff0d8, gold: 0xffd257, brow: 0x1a1414 },
  { red: 0xe8ecf8, dark: 0xa0acc8, face: 0xffffff, gold: 0x9fe8ff, brow: 0x3a4a8a },
  { red: 0x2a2458, dark: 0x16123a, face: 0xc8d0ff, gold: 0xffd257, brow: 0x0c0a20 },
];
export function daruma(o = {}) {
  const st = o.stage || 0, pal = DAPAL[skinOf(o.skin)], k = [0.85, 1, 1.18][st];
  const root = new THREE.Group(), mR = toon(pal.red), mD = toon(pal.dark), mF = toon(pal.face), mG = lit(pal.gold, 0.3), mB = toon(pal.brow);
  add(root, Y(10), toon(0x8a7a60), { p: [0, 0.03, 0], s: [0.22, 0.06, 0.22], ol: 0.01 });
  const body = grp(root, [0, 0.06, 0]), R = 0.2 * k;
  add(body, S(18), mR, { p: [0, R * 0.92, 0], s: [R, R * 1.02, R * 0.96], ol: 0.012 });
  add(body, S(14), mD, { p: [0, R * 0.25, 0], s: [R * 0.8, R * 0.3, R * 0.78], ol: false });
  // Gesichtsfeld
  add(body, S(14), mF, { p: [0, R * 1.16, R * 0.56], s: [R * 0.74, R * 0.56, R * 0.48], ol: 0.006 });
  const eyes = [];
  for (const sd of [-1, 1]) { const E = grp(body, [sd * R * 0.26, R * 1.22, R * 0.96]); add(E, S(10), flat(0xffffff), { s: [R * 0.17, R * 0.19, R * 0.06], ol: 0.004 });
    const open = st === 2 || (st === 1 && sd > 0); if (open) { add(E, S(8), flat(0x10101a), { p: [0, 0, R * 0.04], s: [R * 0.09, R * 0.11, R * 0.04], ol: false }); add(E, S(6), flat(0xffffff), { p: [R * 0.03, R * 0.04, R * 0.07], s: R * 0.03, ol: false }); } eyes.push(E);
    add(body, arc(R * 0.24, R * 0.045, PI * 0.8), mB, { p: [sd * R * 0.28, R * 1.38, R * 0.86], r: [0.3, 0, sd > 0 ? 0.25 : PI * 0.2 + 0.4], ol: false });          // Brauen (Kranich)
    add(body, arc(R * 0.2, R * 0.04, PI * 0.9), mB, { p: [sd * R * 0.2, R * 0.98, R * 0.93], r: [0.2, 0, sd > 0 ? PI + 0.5 : PI + 1.0], ol: false }); }                // Bart (Schildkröte)
  add(body, S(8), toon(0xc86a5a), { p: [0, R * 1.1, R * 1.0], s: [R * 0.07, R * 0.06, R * 0.05], ol: false });
  // Bauchzeichen
  add(body, B(), mG, { p: [0, R * 0.55, R * 0.92], r: [-0.25, 0, 0], s: [R * 0.08, R * 0.4, 0.012], ol: false });
  if (st >= 1) { for (const sd of [-1, 1]) add(body, B(), mG, { p: [sd * R * 0.2, R * 0.55, R * 0.88], r: [-0.25, 0, sd * 0.5], s: [R * 0.06, R * 0.3, 0.012], ol: false }); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) add(body, B(), mG, { p: [sd * R * (0.72 + i * 0.07), R * (0.75 + i * 0.22), R * (0.55 - i * 0.12)], r: [0, sd * 0.9, sd * 0.5], s: [R * 0.05, R * 0.26, 0.012], ol: false }); }
  if (st === 2) { add(body, geo.torus(0.1), toon(0xe8d8a8), { p: [0, R * 0.42, 0], r: [PI / 2, 0, 0], s: [R * 0.95, R * 0.93, 0.22], ol: 0.005 }); for (let i = 0; i < 4; i++) { const q = i / 4 * PI * 2 + 0.4; add(body, B(), flat(0xffffff), { p: [Math.cos(q) * R * 0.98, R * 0.3, Math.sin(q) * R * 0.96], r: [0, -q, 0], s: [0.012, 0.08, 0.04], ol: false }); } add(body, Y(10), toon(0x2a2a30), { p: [0, R * 1.98, 0], s: [R * 0.22, R * 0.1, R * 0.22], ol: 0.005 }); }
  const smoke = []; if (st === 2) for (let i = 0; i < 4; i++) smoke.push(add(root, S(8), toon(0xd8d8e0, { transparent: true, opacity: 0.7 }), { s: 0.03, ol: false }));
  anim(body, ...eyes, ...smoke);
  let wob = 0;
  const tick = (t, dt, s) => {
    const a = s.atk || 0; wob = Math.max(wob * (1 - dt * 2.2), a);
    // Stehauf: kippt beim Schuss zurück und pendelt aus
    body.rotation.x = -a * 0.45 + Math.sin(t * 7) * wob * 0.22 + Math.sin(t * 1.3) * 0.03; body.rotation.z = Math.sin(t * 1.7) * 0.05 + Math.cos(t * 6) * wob * 0.1;
    body.scale.y = 1 + a * 0.06;
    smoke.forEach((p, i) => { const f = (t * 0.5 + i * 0.25) % 1; p.position.set(Math.sin(i * 3 + t) * 0.03, 0.06 + R * 2.05 + f * 0.3, 0); p.scale.setScalar((0.02 + f * 0.06) * Math.min(1, (1 - f) * 3)); });
  };
  return { root, tick, height: [0.42, 0.5, 0.62][st] };
}

// ───── BAKU: Traumfresser mit Rüssel · 1 Stoßzähne, Wolkenmähne, Stirnmond · 2 auf Traumwolke, Sterne ─────
const BKPAL = [
  { hide: 0x8272c8, hide2: 0x4a3c8a, belly: 0xe8dcff, cloud: 0xffffff, moon: 0xffe9a0, star: 0xffb8f0 },
  { hide: 0xc8d4f0, hide2: 0x8a9ac8, belly: 0xffffff, cloud: 0xdff4ff, moon: 0xffffff, star: 0x9fe8ff },
  { hide: 0x1e1a48, hide2: 0x100e2c, belly: 0x9fb4ff, cloud: 0x6a5aff, moon: 0xffd257, star: 0xffd257 },
];
export function baku(o = {}) {
  const st = o.stage || 0, pal = BKPAL[skinOf(o.skin)], k = [0.85, 1, 1.1][st];
  const root = new THREE.Group(), mH = toon(pal.hide), mH2 = toon(pal.hide2), mB = toon(pal.belly), mC = toon(pal.cloud, { emissive: pal.cloud, emissiveIntensity: 0.15 });
  add(root, Y(10), toon(0x8a7ac8, { emissive: 0x4a3a9a, emissiveIntensity: 0.25 }), { p: [0, 0.03, 0], s: [0.22, 0.06, 0.22], ol: 0.01 });
  const body = grp(root, [0, st === 2 ? 0.16 : 0.06, 0]);
  add(body, S(16), mH, { p: [0, 0.2 * k, -0.03], s: [0.14 * k, 0.13 * k, 0.18 * k], ol: 0.011 });
  add(body, S(12), mB, { p: [0, 0.14 * k, -0.02], s: [0.11 * k, 0.08 * k, 0.15 * k], ol: false });
  for (let i = 0; i < 3; i++) add(body, S(8), mH2, { p: [0, 0.31 * k - Math.abs(i - 1) * 0.012, (i - 1) * 0.09 * k - 0.03], s: [0.1 * k, 0.02, 0.025 * k], ol: false });   // Tigerstreifen
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { add(body, Y(8), mH2, { p: [sx * 0.08 * k, 0.06 * k, sz * 0.1 * k - 0.03], s: [0.042 * k, 0.12 * k, 0.042 * k], ol: 0.006 }); add(body, S(8), mB, { p: [sx * 0.08 * k, 0.012, sz * 0.1 * k - 0.01], s: [0.045 * k, 0.02, 0.05 * k], ol: false }); }
  const tail = grp(body, [0, 0.24 * k, -0.2 * k], [0.7, 0, 0]); add(tail, Y(6), mH2, { p: [0, -0.04, 0], s: [0.012, 0.08, 0.012], ol: 0.004 }); add(tail, S(8), mC, { p: [0, -0.09, 0], s: 0.03, ol: 0.004 });
  const head = grp(body, [0, 0.3 * k, 0.15 * k]), hs = 0.105 * k;
  add(head, S(14), mH, { s: [hs, hs * 0.95, hs], ol: 0.011 });
  for (const sd of [-1, 1]) { eye(head, [sd * hs * 0.5, hs * 0.12, hs * 0.78], hs * 0.24, 0x9a6aff, sd, st === 2); add(head, S(10), mH2, { p: [sd * hs * 0.95, hs * 0.45, -hs * 0.2], r: [0, 0, sd * 0.4], s: [hs * 0.32, hs * 0.42, hs * 0.12], ol: 0.005 }); add(head, S(8), toon(0xffb8d0), { p: [sd * hs * 0.66, -hs * 0.18, hs * 0.72], s: [hs * 0.16, hs * 0.1, hs * 0.05], ol: false }); }
  // Rüssel aus Gliedern
  const trunk = []; let par = grp(head, [0, -hs * 0.15, hs * 0.85], [0.9, 0, 0]);
  for (let i = 0; i < 4; i++) { add(par, S(8), i % 2 ? mH2 : mH, { p: [0, hs * 0.2, 0], s: [hs * (0.3 - i * 0.04), hs * 0.26, hs * (0.3 - i * 0.04)], ol: 0.005 }); trunk.push(par); if (i < 3) par = grp(par, [0, hs * 0.38, 0], [0.35, 0, 0]); }
  if (st >= 1) { for (const sd of [-1, 1]) add(head, C(6), toon(0xfff4e0), { p: [sd * hs * 0.38, -hs * 0.45, hs * 0.85], r: [1.9, 0, sd * 0.3], s: [hs * 0.1, hs * 0.5, hs * 0.1], ol: 0.004 });
    add(head, new THREE.TorusGeometry(1, 0.22, 6, 14, PI * 1.2), lit(pal.moon, 0.6), { p: [0, hs * 0.55, hs * 0.82], r: [0, 0, PI * 0.4], s: hs * 0.2, ol: false });
    for (let i = 0; i < 5; i++) add(body, S(10), mC, { p: [(i % 2 ? 1 : -1) * 0.03, 0.33 * k - i * 0.006, 0.12 * k - i * 0.065 * k], s: 0.05 * k - i * 0.004, ol: 0.005 }); }
  const cloud = st === 2 ? grp(root, [0, 0.1, 0]) : null; if (cloud) for (let i = 0; i < 7; i++) { const q = i / 7 * PI * 2; add(cloud, S(10), mC, { p: [Math.cos(q) * 0.18, Math.sin(i * 2) * 0.015, Math.sin(q) * 0.2], s: [0.09, 0.06, 0.09], ol: 0.006 }); }
  const stars = []; for (let i = 0; i < [2, 3, 6][st]; i++) stars.push(add(root, geo.oct(), glow(i % 2 ? pal.star : pal.moon, 0.9), { s: [0.018, 0.028, 0.018], ol: false }));
  anim(body, head, tail, ...trunk, ...stars, ...(cloud ? [cloud] : []));
  const y0 = body.position.y;
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = y0 + Math.sin(t * 1.6) * (st === 2 ? 0.02 : 0.006); if (cloud) { cloud.position.y = 0.1 + Math.sin(t * 1.6) * 0.02; cloud.rotation.y = t * 0.3; }
    head.rotation.z = Math.sin(t * 1.1) * 0.1; head.rotation.x = -a * 0.3;
    trunk.forEach((g, i) => { g.rotation.x = (i ? 0.35 : 0.9) + Math.sin(t * 2 + i * 0.8) * 0.12 - a * (i ? 0.75 : 1.1); g.rotation.z = Math.sin(t * 1.4 + i) * 0.1; });
    tail.rotation.z = Math.sin(t * 2.4) * 0.4;
    stars.forEach((x, i) => { const q = -t * 0.8 + i * PI * 2 / stars.length; x.position.set(Math.cos(q) * 0.3, y0 + 0.42 * k + Math.sin(t * 1.7 + i) * 0.08, Math.sin(q) * 0.3); x.rotation.y = t * 2; });
  };
  return { root, tick, height: [0.52, 0.62, 0.8][st] };
}

// ───── TSURU: Kranich · 1 rote Krone, schwarze Schwingen · 2 Senbazuru mit Papierkranich-Schleppe ─────
const TSPAL = [
  { w: 0xffffff, b: 0x1e1e2a, red: 0xe83a3a, beak: 0xe8c860, leg: 0x3a3a44, paper: [0xffffff, 0xffb8c8, 0xffe9a0, 0x9fe8ff] },
  { w: 0xdfe8ff, b: 0x3a4a8a, red: 0x9fb4ff, beak: 0xc8d8ff, leg: 0x4a5a8a, paper: [0xffffff, 0xc8d8ff, 0x9fe8ff, 0xdff4ff] },
  { w: 0x2a2a5e, b: 0x0e0e26, red: 0xffd257, beak: 0xffe9a0, leg: 0x16163a, paper: [0xffd257, 0x9fb4ff, 0xffe9a0, 0xb89aff] },
];
export function tsuru(o = {}) {
  const st = o.stage || 0, pal = TSPAL[skinOf(o.skin)], k = [0.85, 1, 1.1][st];
  const root = new THREE.Group(), mW = toon(pal.w), mB = toon(pal.b), mR = lit(pal.red, 0.35), mL = toon(pal.leg);
  add(root, Y(10), toon(0xdff4ff, { emissive: 0x9fe8ff, emissiveIntensity: 0.2 }), { p: [0, 0.03, 0], s: [0.2, 0.06, 0.2], ol: 0.01 });
  const body = grp(root, [0, 0.06, 0]);
  const legs = []; for (const sd of [-1, 1]) { const L = grp(body, [sd * 0.035 * k, 0.3 * k, -0.01]); add(L, Y(6), mL, { p: [0, -0.15 * k, 0], s: [0.01, 0.3 * k, 0.01], ol: 0.004 }); add(L, S(6), mL, { p: [0, -0.15 * k, 0], s: 0.016, ol: false }); add(L, B(), mL, { p: [0, -0.295 * k, 0.025], s: [0.035, 0.008, 0.06], ol: 0.003 }); L.userData.sd = sd; legs.push(L); }
  const torso = grp(body, [0, 0.36 * k, 0], [-0.25, 0, 0]);
  add(torso, S(14), mW, { s: [0.085 * k, 0.085 * k, 0.14 * k], ol: 0.01 });
  for (let i = -1; i <= 1; i++) add(torso, S(8), mB, { p: [i * 0.03, 0.01, -0.15 * k], r: [-0.5, i * 0.3, 0], s: [0.025, 0.02, 0.09 * k], ol: 0.005 });   // schwarze Schwanzfedern
  // Flügel: drei Federreihen je Seite
  const wings = []; for (const sd of [-1, 1]) { const W = grp(torso, [sd * 0.07 * k, 0.03, 0], [0, 0, 0]); const n = 3 + st;
    for (let i = 0; i < n; i++) add(W, S(8), i >= n - (st ? 2 : 1) ? mB : mW, { p: [sd * (0.03 + i * 0.04) * k, 0, -0.02 - i * 0.012], r: [0, sd * (0.2 + i * 0.12), 0], s: [0.03 * k, 0.01, (0.11 - i * 0.008) * k], ol: 0.005 }); W.userData.sd = sd; wings.push(W); }
  // S-Hals aus Gliedern
  const neck = []; let par = grp(torso, [0, 0.04, 0.1 * k], [0.6, 0, 0]);
  for (let i = 0; i < 4; i++) { add(par, Y(6), i === 1 || i === 2 ? mB : mW, { p: [0, 0.04 * k, 0], s: [0.017 * k, 0.085 * k, 0.017 * k], ol: 0.005 }); neck.push(par); if (i < 3) par = grp(par, [0, 0.075 * k, 0], [[-0.5, -0.45, 0.25][i], 0, 0]); }
  const head = grp(par, [0, 0.09 * k, 0], [0.45, 0, 0]), hs = 0.04 * k;
  add(head, S(12), mW, { s: [hs, hs, hs * 1.15], ol: 0.008 });
  add(head, S(8), mR, { p: [0, hs * 0.75, -hs * 0.1], s: [hs * (0.6 + st * 0.12), hs * (0.3 + st * 0.12), hs * 0.75], ol: 0.003 });
  add(head, C(6), toon(pal.beak), { p: [0, -hs * 0.1, hs * 2.2], r: [PI / 2, 0, 0], s: [hs * 0.26, hs * 2.4, hs * 0.26], ol: 0.004 });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.7, hs * 0.15, hs * 0.6], hs * 0.3, 0x2a1a14, sd, st === 2);
  const halo = st === 2 ? add(root, geo.torus(0.03), lit(0xffe9a0, 0.8), { p: [0, 0.52, -0.14], r: [0, 0, 0], s: 0.2, ol: false }) : null; if (halo) halo.userData.keep = true;
  const paper = []; for (let i = 0; i < [0, 3, 9][st]; i++) { const P = grp(root); const m = toon(pal.paper[i % 4], { emissive: pal.paper[i % 4], emissiveIntensity: 0.25 }); add(P, B(), m, { r: [0, 0, 0.5], s: [0.05, 0.004, 0.022], ol: false }); add(P, B(), m, { r: [0, 0, -0.5], s: [0.05, 0.004, 0.022], ol: false }); add(P, B(), m, { p: [0, 0.008, 0.02], r: [0.5, 0, 0], s: [0.008, 0.006, 0.05], ol: false }); paper.push(P); }
  anim(body, torso, head, ...legs, ...wings, ...neck, ...paper, ...(halo ? [halo] : []));
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = 0.06 + Math.sin(t * 1.5) * 0.006 + a * 0.03; torso.rotation.x = -0.25 - a * 0.2;
    wings.forEach(W => { const sd = W.userData.sd; W.rotation.z = sd * (-1.15 + (st === 2 ? 0.75 : 0) + a * 1.4 + Math.sin(t * 1.8) * 0.05); W.rotation.y = sd * (0.9 - (st === 2 ? 0.6 : 0) - a * 0.8); });
    neck.forEach((g, i) => { g.rotation.x = [0.6, -0.5, -0.45, 0.25][i] + Math.sin(t * 1.3 + i * 0.7) * 0.06 + (i === 0 ? -a * 0.5 : a * 0.3); });
    head.rotation.y = Math.sin(t * 0.9) * 0.3 * (1 - a);
    legs.forEach(L => { L.rotation.x = L.userData.sd > 0 ? Math.max(0, Math.sin(t * 0.6)) * 0.25 : 0; });
    if (halo) halo.rotation.z = t * 0.4;
    paper.forEach((P, i) => { const q = t * (0.9 + (i % 3) * 0.15) + i * PI * 2 / paper.length, r = 0.26 + (i % 3) * 0.07; P.position.set(Math.cos(q) * r, 0.3 + (i % 4) * 0.12 + Math.sin(t * 2 + i) * 0.04, Math.sin(q) * r); P.rotation.y = -q; P.rotation.z = Math.sin(t * 6 + i) * 0.3; });
  };
  return { root, tick, height: [0.72, 0.84, 0.94][st] };
}

// ───── NAMAZU: Erdbeben-Wels · 1 Steinplatten, lange Barteln · 2 Ōnamazu mit Schlussstein und Insel ─────
const NZPAL = [
  { skin: 0x5a6aa8, skin2: 0x3a4478, belly: 0xf0e8d0, lip: 0xc8b8a0, stone: 0x8a8274 },
  { skin: 0xc8d8f0, skin2: 0x8a9ac8, belly: 0xffffff, lip: 0xdfe8ff, stone: 0xa8b4cc },
  { skin: 0x1e1a48, skin2: 0x100e2c, belly: 0x9fb4ff, lip: 0x6a5aff, stone: 0x3a3a6a },
];
export function namazu(o = {}) {
  const st = o.stage || 0, pal = NZPAL[skinOf(o.skin)], k = [0.85, 1, 1.15][st];
  const root = new THREE.Group(), mS = toon(pal.skin), mS2 = toon(pal.skin2), mB = toon(pal.belly), mL = toon(pal.lip), mK = toon(pal.stone);
  add(root, Y(12), toon(0x5ab8e8, { emissive: 0x2a6aa8, emissiveIntensity: 0.25 }), { p: [0, 0.03, 0], s: [0.24, 0.06, 0.24], ol: 0.01 });
  const body = grp(root, [0, 0.07, 0]);
  add(body, S(16), mS, { p: [0, 0.1 * k, 0.02], s: [0.17 * k, 0.1 * k, 0.19 * k], ol: 0.011 });
  add(body, S(12), mB, { p: [0, 0.06 * k, 0.04], s: [0.15 * k, 0.06 * k, 0.17 * k], ol: false });
  // breiter Kopf mit Maul
  const head = grp(body, [0, 0.1 * k, 0.15 * k]), hs = 0.13 * k;
  add(head, S(14), mS, { s: [hs * 1.15, hs * 0.72, hs], ol: 0.011 });
  const jaw = grp(head, [0, -hs * 0.25, hs * 0.2]); add(jaw, S(12), mL, { p: [0, 0, hs * 0.45], s: [hs * 1.0, hs * 0.2, hs * 0.6], ol: 0.005 });
  add(head, S(10), toon(0x6a2a3a), { p: [0, -hs * 0.12, hs * 0.72], s: [hs * 0.8, hs * 0.1, hs * 0.3], ol: false });
  for (const sd of [-1, 1]) eye(head, [sd * hs * 0.62, hs * 0.5, hs * 0.5], hs * 0.2, 0xffd257, sd, st === 2);
  const barb = []; for (const sd of [-1, 1]) for (let j = 0; j < (st >= 1 ? 2 : 1); j++) { const W = grp(head, [sd * hs * (0.75 - j * 0.3), -hs * 0.1, hs * (0.75 + j * 0.15)], [0, sd * (0.9 - j * 0.4), 0]); let q = W;
    for (let i = 0; i < (st === 2 ? 4 : 3); i++) { add(q, Y(5), mS2, { p: [0, 0, 0.022], r: [PI / 2, 0, 0], s: [0.011 - i * 0.002, 0.045, 0.011 - i * 0.002], ol: 0.003 }); q = grp(q, [0, 0, 0.042]); q.userData.b = 1; barb.push(q); } }
  // Rückenflosse + Schwanz
  for (let i = 0; i < 3; i++) add(body, C(4), mS2, { p: [0, 0.2 * k - i * 0.01, -0.02 - i * 0.07 * k], r: [-0.5, 0, 0], s: [0.012, 0.07 * k, 0.05 * k], ol: 0.004 });
  const tail = grp(body, [0, 0.1 * k, -0.14 * k], [-0.5, 0, 0]); add(tail, S(10), mS, { p: [0, 0.01, -0.07 * k], s: [0.09 * k, 0.07 * k, 0.11 * k], ol: 0.008 });
  const tail2 = grp(tail, [0, 0.03, -0.15 * k], [-0.7, 0, 0]); add(tail2, S(10), mS, { p: [0, 0, -0.05 * k], s: [0.05 * k, 0.045 * k, 0.08 * k], ol: 0.007 });
  add(tail2, S(8), mS2, { p: [0, 0.01, -0.13 * k], s: [0.11 * k, 0.012, 0.07 * k], ol: 0.005 });
  for (const sd of [-1, 1]) add(body, S(8), mS2, { p: [sd * 0.17 * k, 0.05 * k, 0.05], r: [0, sd * 0.5, sd * 0.4], s: [0.07 * k, 0.012, 0.05 * k], ol: 0.004 });
  if (st === 1) for (let i = 0; i < 4; i++) add(body, D(), mK, { p: [(i % 2 ? 0.05 : -0.05) * k, 0.19 * k, 0.06 - i * 0.05 * k], r: [i, i * 2, 0], s: [0.05 * k, 0.03, 0.05 * k], ol: 0.005 });
  if (st === 2) { // Schlussstein mit Seil + Insel
    const isle = grp(body, [0, 0.19 * k, -0.02]);
    add(isle, S(12), toon(0x6a9a4a), { s: [0.13 * k, 0.045, 0.13 * k], ol: 0.007 });
    add(isle, B(), mK, { p: [0.02, 0.09, 0.03], r: [0, 0.3, 0.05], s: [0.075, 0.13, 0.065], ol: 0.007 });
    add(isle, geo.torus(0.1), toon(0xe8d8a8), { p: [0.02, 0.1, 0.03], r: [PI / 2, 0, 0], s: [0.055, 0.05, 0.15], ol: 0.004 });
    for (let i = 0; i < 3; i++) add(isle, B(), flat(0xffffff), { p: [0.02 + (i - 1) * 0.03, 0.075, 0.068], s: [0.012, 0.035, 0.004], ol: false });
    for (const [x, z, h] of [[-0.07, -0.03, 0.09], [-0.04, 0.06, 0.06], [0.08, -0.05, 0.07]]) { add(isle, Y(5), toon(0x6a4a2a), { p: [x, 0.04, z], s: [0.008, 0.05, 0.008], ol: false }); add(isle, C(6), toon(0x2f7a46), { p: [x, 0.06 + h / 2, z], s: [0.03, h, 0.03], ol: 0.004 }); }
  }
  const drops = []; for (let i = 0; i < 4; i++) drops.push(add(root, S(6), glow(0x9fe8ff, 0.7), { s: 0.012, ol: false }));
  anim(body, head, jaw, tail, tail2, ...barb, ...drops);
  const tick = (t, dt, s) => {
    const a = s.atk || 0;
    body.position.y = 0.07 + Math.sin(t * 1.4) * 0.005 - a * 0.015; body.rotation.y = Math.sin(t * 0.9) * 0.08;
    jaw.rotation.x = 0.08 + Math.max(0, Math.sin(t * 1.1)) * 0.12 + a * 0.3;
    tail.rotation.x = -0.5 - Math.sin(t * 1.8) * 0.12 + a * 0.9; tail2.rotation.x = -0.7 + Math.sin(t * 1.8 + 1) * 0.2 + a * 0.9; tail.rotation.y = Math.sin(t * 1.2) * 0.3;
    barb.forEach((q, i) => { q.rotation.y = Math.sin(t * 2 + i * 0.9) * 0.25; q.rotation.x = Math.cos(t * 1.6 + i) * 0.15 - a * 0.2; });
    drops.forEach((d, i) => { const f = (t * 0.7 + i * 0.25) % 1, q = i * 1.9; d.position.set(Math.cos(q) * 0.2, 0.08 + Math.sin(f * PI) * 0.12, Math.sin(q) * 0.2); d.scale.setScalar(0.012 * (1 - f) + 0.004); });
  };
  return { root, tick, height: [0.34, 0.42, 0.62][st] };
}

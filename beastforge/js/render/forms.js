// Eigene Gestalt + eigener Angriff je Entwicklungsstufe (nur Optik, kein Einfluss auf die Simulation).
// FORMS[cid][stufe] = { gear(c) → (t, a, ch) => …, pose, rel(V, c), pj: [vonGeschoss, zuGeschoss] }
//   gear: baut das „Werkzeug“ dieser Stufe (Trommeln, Klingen, Bogen …) und liefert seine Animation
//         a  = Schlag (1 → 0 direkt nach dem Auslösen), ch = Ausholen (0 → 1 kurz vor dem Auslösen)
//   pose: Körperbewegung in view.atkPose · rel: Effekt beim Auslösen (wie REL in signatures.js)
// c: { root, H (Höhe), W (Breite), X (halbe Breite seitlich), F (Vorderkante) } – das Modell schaut nach +z.
import * as THREE from 'three';
import { toon, glow, mk, geo } from './toon.js';

const PI = Math.PI, R = () => Math.random();
const put = (par, g, m, o) => { const x = mk(g, m, o); par.add(x); return x; };
const grp = (par, p = [0, 0, 0], r = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); par.add(g); return g; };
const lit = (col, i = 0.5) => toon(col, { emissive: col, emissiveIntensity: i });
const OL = 0.004;
const side = (c, k) => [c.x + c.dz * k, c.z - c.dx * k];

// ───────── Bausteine ─────────
function drum(par, p, col) {   // Taiko mit Schlägel
  const g = grp(par, p);
  put(g, geo.cyl(12), toon(0xc8283a), { r: [PI / 2, 0, 0], s: [0.1, 0.09, 0.1], ol: OL });
  for (const z of [-0.05, 0.05]) put(g, geo.cyl(12), lit(0xf4ead8, 0.15), { p: [0, 0, z], r: [PI / 2, 0, 0], s: [0.088, 0.012, 0.088], ol: false });
  put(g, geo.torus(0.1), lit(col, 0.7), { p: [0, 0, 0.06], s: 0.045, ol: false });
  const st = grp(g, [0, 0.13, 0.1]); put(st, geo.cyl(6), toon(0x8a5a32), { p: [0, 0, 0.06], r: [PI / 2, 0, 0], s: [0.012, 0.14, 0.012], ol: OL }); put(st, geo.sphere(8), toon(0xf4ead8), { p: [0, 0, 0.13], s: 0.025, ol: OL });
  return { g, st };
}
function spear(par, col, len = 0.42) {   // Blitzspeer, Spitze zeigt nach +z
  const g = grp(par);
  put(g, geo.cyl(6), lit(0xfff6c0, 0.9), { r: [PI / 2, 0, 0], s: [0.012, len, 0.012], ol: false });
  put(g, geo.cone(4), lit(col, 1), { p: [0, 0, len / 2 + 0.05], r: [PI / 2, 0, 0], s: [0.035, 0.12, 0.035], ol: OL });
  put(g, geo.box(), glow(col, 0.8), { p: [0.03, 0, -len * 0.2], r: [0, 0, 0.6], s: [0.05, 0.012, 0.03], ol: false });
  return g;
}
function crescent(par, col, r = 0.2, w = 0.035, edge = 0xffffff) {   // Sichelklinge in der xz-Ebene, Bogen nach +z
  const g = grp(par);
  for (let i = 0; i < 5; i++) { const q = (i - 2) * 0.42, k = 1 - Math.abs(i - 2) * 0.28; put(g, geo.box(), i === 2 ? lit(edge, 0.6) : lit(col, 0.45), { p: [Math.sin(q) * r, 0, Math.cos(q) * r], r: [0, q, 0], s: [r * 0.5, 0.012, w * k], ol: OL }); }
  return g;
}
function shard(par, col, p, r, s) { return put(par, geo.oct(), lit(col, 0.55), { p, r, s, ol: OL }); }

// ───────── Formen ─────────
export const FORMS = {
  // ── Donnertiger: Funkenpfote → Sturmtrommler → Speerkönig auf der Gewitterwolke
  tiger: [
    { pose: 'pounce',
      gear(c) {
        const bell = grp(c.root, [0.14, 0.3, c.F]); for (const k of [-1, 1]) put(bell, geo.box(), glow(0xfff27a, 0.9), { p: [k * 0.015, k * 0.035, 0], r: [0, 0, 0.6 * k], s: [0.022, 0.09, 0.022], ol: false });
        const orb = grp(c.root, [0.14, 0.1, c.F]); put(orb, geo.sphere(10), glow(0xfff27a, 0.95), { s: 0.055, ol: false }); put(orb, geo.sphere(10), glow(0x9fd8ff, 0.4), { s: 0.095, ol: false });
        return (t, a, ch) => { bell.visible = ch > 0.05 || a > 0.05 || Math.sin(t * 11) > 0.5; bell.position.y = 0.26 + ch * 0.22; bell.rotation.y = t * 3; orb.position.set(0.14, 0.1 + ch * 0.22 + Math.sin(t * 9) * 0.01, c.F + a * 0.25 - ch * 0.08); orb.scale.setScalar(1 + ch * 0.7 + a * 0.5); };
      },
      rel(V, c) { V.sparks.fan(c.mx, c.h + 0.2, c.mz, c.dx, c.dz, [0xfff27a, 0xffffff], 5, 4, 0.6, { len: 0.04, life: 0.16, up: 0.5 }); V.bolts.add([{ x: c.mx, y: c.h + 0.2, z: c.mz }, { x: c.mx + c.dx * 0.3 + (R() - 0.5) * 0.2, y: c.h + 0.35, z: c.mz + c.dz * 0.3 }, { x: c.mx + c.dx * 0.6, y: c.h + 0.15, z: c.mz + c.dz * 0.6 }], 0xfff6c0, 0.03, 0.1); } },
    { pose: 'rear',
      gear(c) {
        const D = [-1, 1].map(sd => { const d = drum(c.root, [sd * (c.X + 0.1), c.H * 0.75, 0.12], 0xffe14d); d.g.rotation.y = sd * 0.5; d.sd = sd; return d; });
        return (t, a, ch) => D.forEach((d, i) => { const k = i ? a : Math.max(0, a * 1.4 - 0.4); d.g.position.y = c.H * 0.75 + Math.sin(t * 2.2 + i * 2) * 0.025; d.st.rotation.x = -1.1 * ch + 1.25 * k + 0.1; d.g.scale.setScalar(1 + k * 0.22); });
      },
      rel(V, c) { for (const k of [-1, 1]) { const [x, z] = side(c, k * 0.42); V.rings.add(x, c.h + 0.62, z, 0.05, 0.3 * c.pw, 0xffe14d, 0.2, { alpha: 0.8 }); V.bolts.add([{ x, y: c.h + 0.62, z }, { x: (x + c.mx) / 2 + (R() - 0.5) * 0.2, y: c.h + 0.8, z: (z + c.mz) / 2 }, { x: c.mx, y: c.my, z: c.mz }], 0xfff6c0, 0.035, 0.12); } } },
    { pose: 'roar',
      gear(c) {
        const cl = grp(c.root, [0, 0.06, 0]); for (let i = 0; i < 9; i++) { const q = i / 9 * PI * 2, r = c.X * (i % 2 ? 0.95 : 0.7); put(cl, geo.sphere(10), toon(i % 2 ? 0x8a94b4 : 0xa8b0cc, { emissive: 0x3a4060, emissiveIntensity: 0.4 }), { p: [Math.cos(q) * r, (i % 2) * 0.03, Math.sin(q) * r], s: [0.12, 0.085, 0.12], ol: OL }); }
        const fl = grp(cl); for (let i = 0; i < 3; i++) put(fl, geo.box(), glow(0xfff27a, 0.9), { p: [Math.cos(i * 2.1) * (c.X + 0.08), 0.02, Math.sin(i * 2.1) * (c.X + 0.08)], r: [0, 0, 0.6], s: [0.02, 0.1, 0.02], ol: false });
        const S = [-1, 0, 1].map(i => { const h = grp(c.root); const s = spear(h, 0xffe14d, i ? 0.36 : 0.46); s.rotation.x = 0.5; h.userData.i = i; return h; });
        return (t, a, ch) => { cl.rotation.y = t * 0.35; fl.visible = Math.sin(t * 13) > 0.2 || a > 0.2;
          S.forEach(h => { const i = h.userData.i; h.position.set(i * 0.2, c.H + 0.12 + Math.sin(t * 2 + i) * 0.025 + ch * 0.14 - a * 0.3 - Math.abs(i) * 0.05, -0.08 - ch * 0.14 + a * 0.45); h.rotation.set(0.25 * ch + a * 0.5, i * -0.22, 0); }); };
      },
      rel(V, c) { V.rings.add(c.x, c.h + 0.06, c.z, 0.2, 0.85 * c.pw, 0xffe14d, 0.3, { alpha: 0.85 }); for (const k of [-0.2, 0, 0.2]) { const [x, z] = side(c, k); V.bolts.add([{ x: x + (R() - 0.5) * 0.3, y: c.h + 2.2, z }, { x, y: c.h + 1.2, z }, { x: x + c.dx * 0.5, y: c.h + 0.6, z: z + c.dz * 0.5 }], 0xfff6c0, 0.045, 0.14); } V.flashes.add(c.x, c.h + 1.1, c.z, 0xfff6c0, 0.5, 0.1, { k: 0.8 }); } },
  ],
  // ── Eisenschildkröte: Kettenkugel → Bollwerk-Schilde → schwebende Felsbrocken
  turtle: [
    { pose: 'slam',
      gear(c) {
        const arm = grp(c.root, [0, c.H * 0.5, -c.F * 0.9]);
        for (let i = 0; i < 4; i++) put(arm, geo.torus(0.3), toon(0x6a7080), { p: [0, 0.05 + i * 0.05, -i * 0.03], r: [i % 2 ? 0 : PI / 2, 0, 0], s: 0.022, ol: false });
        const ball = grp(arm, [0, 0.3, -0.12]); put(ball, geo.sphere(12), toon(0x4a5060), { s: 0.09, ol: OL }); for (let i = 0; i < 6; i++) { const q = i / 6 * PI * 2; put(ball, geo.cone(5), toon(0xc8d0dc), { p: [Math.cos(q) * 0.09, Math.sin(q) * 0.09, 0], r: [0, 0, q - PI / 2], s: [0.022, 0.06, 0.022], ol: false }); }
        return (t, a, ch) => { arm.rotation.x = Math.sin(t * 1.5) * 0.06 + ch * 0.5 - a * 1.5; ball.rotation.z = t * 2; };
      },
      rel(V, c) { V.rings.add(c.x, c.h + 0.04, c.z, 0.15, 0.8 * c.pw, 0x9ad0ff, 0.28, { alpha: 0.75 }); V.parts.burst(c.x - c.dx * 0.1, c.h + 0.1, c.z - c.dz * 0.1, [0xc8d0dc, 0x7ad8ff], 6, 2, 0.07, 0.4, { grav: 7, up: 1.8 }); } },
    { pose: 'stomp',
      gear(c) {
        const S = [-1, 1].map(sd => { const g = grp(c.root, [sd * (c.X + 0.04), c.H * 0.36, c.F * 0.35], [0, sd * 0.5, 0]);
          put(g, geo.box(), toon(0x6c7a90), { s: [0.05, 0.3, 0.26], ol: OL }); put(g, geo.box(), toon(0xc8a050), { p: [sd * 0.028, 0, 0], s: [0.012, 0.22, 0.04], ol: false }); put(g, geo.box(), toon(0xc8a050), { p: [sd * 0.028, 0.02, 0], s: [0.012, 0.04, 0.2], ol: false });
          for (const z of [-0.09, 0.09]) put(g, geo.cone(5), toon(0xe0e6f0), { p: [sd * 0.05, 0.08, z], r: [0, 0, -sd * PI / 2], s: [0.03, 0.08, 0.03], ol: false }); g.userData.sd = sd; return g; });
        return (t, a, ch) => S.forEach(g => { const sd = g.userData.sd; g.position.set(sd * (c.X + 0.04 + a * 0.14), c.H * 0.36 + ch * 0.16 - a * 0.16, c.F * 0.35); g.rotation.z = -sd * (ch * 0.25 - a * 0.3); });
      },
      rel(V, c) { for (const k of [-0.5, 0.5]) { const [x, z] = side(c, k); V.rings.add(x, c.h + 0.04, z, 0.1, 0.55 * c.pw, 0x9ad0ff, 0.25, { alpha: 0.8 }); V.parts.burst(x, c.h + 0.1, z, [0x8a96a8, 0xc8a050], 4, 2, 0.08, 0.4, { grav: 8, up: 1.6 }); } V.rings.add(c.x, c.h + 0.04, c.z, 0.3, 1.0 * c.pw, 0x5fd6ff, 0.34, { alpha: 0.6 }); } },
    { pose: 'quake',
      gear(c) {
        const B = [0, 1, 2, 3, 4].map(i => { const b = put(c.root, geo.dodec(), toon(i % 2 ? 0x7a7468 : 0x9a9488, { emissive: 0x3a8aff, emissiveIntensity: 0.12 }), { s: 0.07 + (i % 3) * 0.02, ol: OL }); put(b, geo.oct(), glow(0x5fd6ff, 0.9), { p: [0, 0.9, 0], s: [0.25, 0.4, 0.25], ol: false }); return b; });
        return (t, a, ch) => B.forEach((b, i) => { const q = t * 0.6 + i * PI * 2 / 5, r = c.X + 0.12 + a * 0.3; b.position.set(Math.cos(q) * r, c.H * 0.55 + Math.sin(t * 1.3 + i) * 0.05 + ch * 0.4 - a * (c.H * 0.55 + 0.3), Math.sin(q) * r); b.rotation.set(t + i, t * 0.7, 0); });
      },
      rel(V, c) { V.rings.add(c.x, c.h + 0.04, c.z, 0.3, 1.25 * c.pw, 0x5fd6ff, 0.4, { alpha: 0.8 }); for (let i = 0; i < 5; i++) { const q = V.t * 0.6 + i * PI * 2 / 5; V.pillars.add(c.x + Math.cos(q) * 0.75, c.z + Math.sin(q) * 0.75, 0.07, 0.45, 0x8a8478, 0.35); } V.parts.burst(c.x, c.h + 0.1, c.z, [0x8a8478, 0xc8b090, 0x7ad8ff], 9, 2.6, 0.1, 0.5, { grav: 8, up: 2.2 }); } },
  ],
  // ── Geisthirsch: Blütenknospe → Blütenfächer → Lichtbogen
  deer: [
    { pose: 'hop',
      gear(c) {
        const v = grp(c.root, [0.16, c.H * 0.8, c.F * 0.5]); put(v, geo.cyl(5), toon(0x5a9a3a), { p: [0, -0.08, 0], r: [0, 0, 0.3], s: [0.008, 0.18, 0.008], ol: false });
        const bud = grp(v); put(bud, geo.sphere(8), lit(0xffb8d4, 0.4), { s: [0.035, 0.045, 0.035], ol: OL }); for (const sd of [-1, 1]) put(bud, geo.sphere(8), lit(0x9af070, 0.3), { p: [sd * 0.035, -0.02, 0], r: [0, 0, sd * 0.8], s: [0.04, 0.01, 0.022], ol: false });
        return (t, a, ch) => { v.rotation.z = Math.sin(t * 2) * 0.12; bud.position.set(0, 0.02 + ch * 0.04, a * 0.22 - ch * 0.1); bud.scale.setScalar(1 + ch * 0.5 - a * 0.4); };
      },
      rel(V, c) { for (let i = 0; i < 3; i++) V.parts.spawn(c.mx, c.my + 0.2, c.mz, c.dx * (1.5 + i * 0.5) + (R() - 0.5), 0.6, c.dz * (1.5 + i * 0.5) + (R() - 0.5), i ? 0x9af070 : 0xffb8d4, 0.07, 0.4, { drag: 2 }); } },
    { pose: 'bow', pj: ['leaf', 'petal'],
      gear(c) {
        const Fn = [-1, 1].map(sd => { const g = grp(c.root, [sd * 0.24, c.H + 0.02, c.F * 0.2]); for (let i = 0; i < 5; i++) { const q = i / 5 * PI * 2; put(g, geo.sphere(8), lit(i % 2 ? 0xffd2e4 : 0xff9ac8, 0.45), { p: [Math.cos(q) * 0.06, Math.sin(q) * 0.06, 0], r: [0, 0, q], s: [0.05, 0.028, 0.012], ol: false }); } put(g, geo.sphere(8), lit(0xffe27a, 0.8), { s: 0.025, ol: false }); g.userData.sd = sd; return g; });
        const gar = grp(c.root, [0, c.H * 0.55, c.F * 0.45]); for (let i = 0; i < 7; i++) { const q = (i - 3) * 0.32; put(gar, geo.sphere(8), lit(i % 2 ? 0xff9ac8 : 0x9af070, 0.35), { p: [Math.sin(q) * 0.17, -Math.cos(q) * 0.12, 0], s: 0.026, ol: false }); }
        return (t, a, ch) => Fn.forEach(g => { const sd = g.userData.sd; g.rotation.z = sd * t * 1.2 + sd * (ch * 3 + a * 9); g.position.set(sd * (0.24 + ch * 0.05), c.H + 0.02 + Math.sin(t * 2 + sd) * 0.02, c.F * 0.2 + a * 0.2); g.scale.setScalar(1 + ch * 0.35); });
      },
      rel(V, c) { for (const k of [-0.24, 0.24]) { const [x, z] = side(c, k); for (let i = 0; i < 3; i++) { const q = V.t * 6 + i * 2.1; V.parts.spawn(x, c.h + 1.0, z, c.dx * 2 + Math.cos(q) * 0.8, Math.sin(q) * 0.8, c.dz * 2, i % 2 ? 0xffd2e4 : 0xff9ac8, 0.07, 0.45, { drag: 1.5 }); } } } },
    { pose: 'rear', pj: ['leaf', 'lightarrow'],
      gear(c) {
        const bow = grp(c.root, [0, c.H * 0.62, c.F + 0.1]);
        for (let i = 0; i < 7; i++) { const q = (i - 3) * 0.3; put(bow, geo.box(), glow(i % 2 ? 0xfff2a8 : 0xffffff, 0.9), { p: [Math.sin(q) * 0.3, 0, Math.cos(q) * 0.12 - 0.12], r: [0, q, 0], s: [0.1, 0.03, 0.03], ol: false }); }
        const str = put(bow, geo.box(), glow(0xdffaff, 0.8), { p: [0, 0, -0.07], s: [0.52, 0.008, 0.008], ol: false });
        const arr = grp(bow); put(arr, geo.cyl(5), glow(0xfff6c8, 0.95), { r: [PI / 2, 0, 0], s: [0.01, 0.3, 0.01], ol: false }); put(arr, geo.cone(4), glow(0xffffff, 0.95), { p: [0, 0, 0.18], r: [PI / 2, 0, 0], s: [0.03, 0.08, 0.03], ol: false });
        const halo = put(c.root, geo.torus(0.03), glow(0xfff2a8, 0.8), { p: [0, c.H + 0.2, 0], r: [PI / 2, 0, 0], s: 0.2, ol: false });
        return (t, a, ch) => { bow.position.y = c.H * 0.62 + Math.sin(t * 1.8) * 0.02; str.position.z = -0.07 - ch * 0.13; str.scale.x = 0.52 - ch * 0.05; arr.position.z = -ch * 0.13; arr.visible = a < 0.55; bow.scale.setScalar(1 + a * 0.15); halo.rotation.z = t; halo.scale.setScalar(0.2 + a * 0.06); };
      },
      rel(V, c) { V.flashes.add(c.mx, c.my + 0.1, c.mz, 0xfff6c8, 0.4 * c.pw, 0.1, { k: 0.85 }); for (let i = 0; i < 6; i++) { const q = c.rot + (i - 2.5) * 0.25; V.sparks.add(c.mx, c.my + 0.1, c.mz, Math.sin(q) * 6, 0.6, Math.cos(q) * 6, i % 2 ? 0xffffff : 0xfff2a8, 0.16, 0.06); } V.rings.add(c.mx, c.my + 0.1, c.mz, 0.04, 0.3, 0xfff2a8, 0.2, { alpha: 0.7 }); } },
  ],
  // ── Schattenrabe: Federpfeil → Tengu-Fächer → Leerentor
  raven: [
    { pose: 'peck',
      gear(c) {
        const q = grp(c.root, [-0.12, c.H * 0.6, -c.F * 0.6], [0.5, 0, 0]); for (let i = 0; i < 3; i++) put(q, geo.sphere(6), toon(0x2a2038), { p: [(i - 1) * 0.04, 0.05, 0], r: [0, 0, (i - 1) * -0.3], s: [0.014, 0.1, 0.03], ol: OL });
        const d = grp(c.root); put(d, geo.sphere(6), toon(0x3a2a5a), { s: [0.045, 0.016, 0.15], ol: OL }); put(d, geo.cone(4), lit(0xb07bff, 0.7), { p: [0, 0, 0.16], r: [PI / 2, 0, 0], s: [0.02, 0.06, 0.02], ol: false });
        return (t, a, ch) => { d.position.set(0.15, c.H * 0.78 + Math.sin(t * 3) * 0.015, c.F * 0.5 - ch * 0.22 + a * 0.3); d.visible = a < 0.5; d.rotation.z = t * 2 + ch * 6; };
      },
      rel(V, c) { V.sparks.fan(c.mx, c.my + 0.15, c.mz, c.dx, c.dz, [0x3a2a5a, 0xb07bff], 3, 3.5, 0.25, { len: 0.05, life: 0.18 }); } },
    { pose: 'whirl', pj: ['feather', 'shadowkunai'],
      gear(c) {
        const arm = grp(c.root, [0, c.H * 0.7, 0]), fan = grp(arm, [0.24, 0, 0.1]);
        for (let i = 0; i < 6; i++) { const q = (i - 2.5) * 0.3; put(fan, geo.box(), i % 2 ? toon(0xf0e8f4) : lit(0xb03a6a, 0.3), { p: [Math.sin(q) * 0.13, Math.cos(q) * 0.13, 0], r: [0, 0, -q], s: [0.05, 0.2, 0.01], ol: OL }); }
        put(fan, geo.cyl(6), toon(0x2a2038), { p: [0, -0.05, 0], s: [0.012, 0.12, 0.012], ol: false });
        const mask = put(c.root, geo.cone(6), toon(0xf4f0f8), { p: [0, c.H * 0.86, c.F * 0.55], r: [PI / 2, 0, 0], s: [0.05, 0.16, 0.04], ol: OL });
        return (t, a, ch) => { arm.rotation.y = -ch * 1.1 + a * 2.2; fan.rotation.set(0.2 + Math.sin(t * 2) * 0.08, 0, -0.3 + ch * 0.5 - a * 0.6); mask.rotation.x = PI / 2 + a * 0.2; };
      },
      rel(V, c) { V.arcs.add(c.mx, c.my + 0.15, c.mz, c.rot, 0xf0e8f4, 0.5 * c.pw, 0.16, 0.5, 1); V.arcs.add(c.mx, c.my + 0.05, c.mz, c.rot, 0xb07bff, 0.38 * c.pw, 0.12, 0.5, -1); V.sparks.fan(c.x, c.h + 0.7, c.z, -c.dx, -c.dz, [0x3a2a5a, 0xb07bff], 4, 2.4, 1, { len: 0.05, life: 0.22, up: 0.4 }); } },
    { pose: 'summon', pj: ['feather', 'voidfeather'],
      gear(c) {
        const g = grp(c.root, [0, c.H + 0.18, c.F * 0.6], [0.25, 0, 0]);
        put(g, geo.cyl(20), new THREE.MeshBasicMaterial({ color: 0x07040e }), { r: [PI / 2, 0, 0], s: [0.15, 0.005, 0.15], ol: false }).userData.keep = true;
        const r1 = put(g, geo.torus(0.1), glow(0xb07bff, 0.95), { s: 0.16, ol: false }), r2 = put(g, geo.torus(0.05), glow(0xff5a8a, 0.8), { s: 0.21, ol: false });
        const F = [0, 1, 2, 3].map(i => put(g, geo.sphere(6), lit(0x6a4aff, 0.6), { s: [0.016, 0.07, 0.03], ol: false }));
        return (t, a, ch) => { g.scale.setScalar(0.8 + ch * 0.45 + a * 0.3); g.position.y = c.H + 0.18 + Math.sin(t * 1.7) * 0.03; r1.rotation.z = t * 2; r2.rotation.z = -t * 1.3; F.forEach((f, i) => { const q = t * 2.6 + i * PI / 2, r = 0.24 - ch * 0.12; f.position.set(Math.cos(q) * r, Math.sin(q) * r, 0); f.rotation.z = q; }); };
      },
      rel(V, c) { const x = c.x + c.dx * 0.25, z = c.z + c.dz * 0.25, y = c.h + 1.25; V.rings.add(x, y, z, 0.35, 0.05, 0xb07bff, 0.18, { alpha: 0.85 }); V.flashes.add(x, y, z, 0xd0a8ff, 0.4 * c.pw, 0.1, { k: 0.8 }); V.sparks.fan(x, y, z, c.dx, c.dz, [0x6a4aff, 0xff5a8a, 0xffffff], 6, 5, 0.35, { len: 0.06, life: 0.18 }); } },
  ],
  // ── Drachenwolf: Frosthauch → Eisfänge → Eisschwingen
  dragonwolf: [
    { pose: 'bark',
      gear(c) {
        for (let i = 0; i < 3; i++) shard(c.root, 0xbff4ff, [0, c.H * 0.78 - i * 0.03, -i * 0.11], [-0.5, 0, 0], [0.025, 0.07 - i * 0.012, 0.025]);
        const puff = grp(c.root); for (let i = 0; i < 3; i++) put(puff, geo.sphere(8), glow(i ? 0x9fe8ff : 0xffffff, 0.55), { p: [(i - 1) * 0.04, (i % 2) * 0.03, 0], s: 0.04, ol: false });
        return (t, a, ch) => { puff.position.set(0, c.H * 0.78, c.F + 0.06 + a * 0.2); puff.scale.setScalar(0.5 + ch * 0.9 + a * 1.2 + Math.sin(t * 6) * 0.06); };
      },
      rel(V, c) { for (let i = 0; i < 3; i++) V.parts.spawn(c.mx, c.my, c.mz, c.dx * (1.5 + i) + (R() - 0.5), 0.2, c.dz * (1.5 + i) + (R() - 0.5), i ? 0x9fe8ff : 0xffffff, 0.14 + i * 0.04, 0.4, { drag: 2, grow: 1.2 }); } },
    { pose: 'bite',
      gear(c) {
        const Fg = [-1, 1].map(sd => { const g = grp(c.root); shard(g, 0xdffaff, [0, -0.08, 0], [PI, 0, 0], [0.035, 0.17, 0.035]); shard(g, 0x9fe8ff, [0, 0.03, -0.03], [0, 0, 0], [0.03, 0.06, 0.03]); g.userData.sd = sd; return g; });
        for (let i = 0; i < 5; i++) shard(c.root, i % 2 ? 0x9fe8ff : 0xdffaff, [0, c.H * 0.82 - i * 0.02, 0.1 - i * 0.12], [-0.6, 0, 0], [0.03, 0.11 - i * 0.012, 0.03]);
        return (t, a, ch) => Fg.forEach(g => { const sd = g.userData.sd; g.position.set(sd * (0.13 + ch * 0.1 - a * 0.1), c.H * 0.84 + ch * 0.08 - a * 0.1, c.F + 0.04 + a * 0.16); g.rotation.z = sd * (0.25 + ch * 0.4 - a * 0.5); });
      },
      rel(V, c) { for (let i = 0; i < 5; i++) { const q = c.rot + (i - 2) * 0.22; V.sparks.add(c.mx, c.my, c.mz, Math.sin(q) * 5, 0.4, Math.cos(q) * 5, i % 2 ? 0xffffff : 0x9fe8ff, 0.16, 0.07); } V.parts.spawn(c.mx, c.my, c.mz, c.dx * 2, 0.2, c.dz * 2, 0xdffaff, 0.2, 0.4, { drag: 2, grow: 1.3 }); } },
    { pose: 'rear',
      gear(c) {
        const Wg = [-1, 1].map(sd => { const w = grp(c.root, [sd * 0.08, c.H * 0.72, -0.05]); for (let i = 0; i < 4; i++) shard(w, i % 2 ? 0x9fe8ff : 0xdffaff, [sd * (0.1 + i * 0.1), 0.05 + i * 0.03, -i * 0.03], [0, 0, -sd * (1.0 - i * 0.14)], [0.04, 0.2 - i * 0.02, 0.016]); w.userData.sd = sd; return w; });
        const rn = grp(c.root, [0, c.H * 0.8, c.F + 0.12]); put(rn, geo.torus(0.06), glow(0x9fe8ff, 0.85), { s: 0.1, ol: false }); for (let i = 0; i < 6; i++) { const q = i / 6 * PI * 2; put(rn, geo.oct(), glow(0xffffff, 0.9), { p: [Math.cos(q) * 0.1, Math.sin(q) * 0.1, 0], s: [0.012, 0.03, 0.012], ol: false }); }
        return (t, a, ch) => { Wg.forEach(w => { const sd = w.userData.sd; w.rotation.set(0, sd * (-0.3 - ch * 0.5 + a * 0.9), sd * (Math.sin(t * 2) * 0.06 + ch * 0.45 - a * 0.35)); }); rn.rotation.z = t * 1.5 + a * 4; rn.scale.setScalar(0.7 + ch * 0.8 + a * 0.6); };
      },
      rel(V, c) { V.rings.add(c.mx, c.my, c.mz, 0.05, 0.4 * c.pw, 0x9fe8ff, 0.22, { alpha: 0.8 }); for (let i = 0; i < 7; i++) { const q = c.rot + (i - 3) * 0.2; V.sparks.add(c.mx, c.my, c.mz, Math.sin(q) * 6.5, 0.5, Math.cos(q) * 6.5, i % 2 ? 0xffffff : 0xbff4ff, 0.18, 0.08); } for (const k of [-0.4, 0.4]) { const [x, z] = side(c, k); V.parts.spawn(x, c.h + 0.8, z, (x - c.x) * 2, 0.4, (z - c.z) * 2, 0xdffaff, 0.12, 0.4, { drag: 2, grow: 0.8 }); } } },
  ],
  // ── Mantisklinge: Windsichel → vier kreisende Sicheln → Purpur-Kreuzklingen
  mantis: [
    { pose: 'peck',
      gear(c) {
        const arm = grp(c.root, [0, c.H * 0.55, 0]); const b = crescent(arm, 0xbff0d0, 0.26, 0.04); b.position.set(0.02, 0, c.F * 0.5 + 0.06);
        return (t, a, ch) => { arm.rotation.y = 0.9 + ch * 0.7 - a * 2.4; arm.rotation.z = Math.sin(t * 3) * 0.05; b.scale.setScalar(0.8 + a * 0.5); };
      },
      rel(V, c) { V.arcs.add(c.mx, c.my, c.mz, c.rot, 0xd8fff0, 0.36 * c.pw, 0.12, 0.5, 1); } },
    { pose: 'spin',
      gear(c) {
        const ring = grp(c.root, [0, c.H * 0.55, 0]);
        for (let i = 0; i < 4; i++) { const q = i / 4 * PI * 2, h = grp(ring, [Math.cos(q) * (c.X + 0.16), 0, Math.sin(q) * (c.X + 0.16)], [0, -q + PI / 2, 0]); const b = crescent(h, 0x7be0c8, 0.14, 0.035, 0xffe9a0); b.rotation.x = 0.3; put(h, geo.cyl(5), toon(0x5a3a2a), { p: [0, 0, 0.02], r: [PI / 2, 0, 0], s: [0.01, 0.12, 0.01], ol: false }); }
        let sp = 0, last = 0;
        return (t, a, ch) => { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; sp += dt * (1.6 + ch * 5 + a * 16); ring.rotation.y = sp; ring.scale.setScalar(1 + a * 0.22); ring.position.y = c.H * 0.55 + Math.sin(t * 2) * 0.03; };
      },
      rel(V, c) { for (let i = 0; i < 4; i++) V.arcs.add(c.x, c.h + 0.5, c.z, c.rot + i * PI / 2, i % 2 ? 0xffe9a0 : 0x7be0c8, 0.5 * c.pw, 0.14, 0.5, 1); } },
    { pose: 'cross',
      gear(c) {
        const B = [-1, 1].map(sd => { const arm = grp(c.root, [0, c.H * 0.7, -0.02]); const b = crescent(arm, 0xff3a6a, 0.3, 0.05, 0xffd0dc); b.position.set(0, 0, 0.02); b.rotation.z = sd * 0.5; put(b, geo.box(), glow(0xff7aa0, 0.5), { p: [0, 0, 0.3], s: [0.3, 0.006, 0.05], ol: false }); arm.userData.sd = sd; return arm; });
        return (t, a, ch) => B.forEach(arm => { const sd = arm.userData.sd; arm.rotation.set(-0.5 + a * 0.9, sd * (2.3 + ch * 0.4 - a * 2.6), sd * 0.5 * (1 - a)); arm.scale.setScalar(1 + a * 0.3); });
      },
      rel(V, c) { for (const f of [-1, 1]) { V.arcs.add(c.mx, c.my + 0.05, c.mz, c.rot + f * 0.45, 0xff3a6a, 0.62 * c.pw, 0.18, 0.5, f); V.arcs.add(c.mx, c.my + 0.05, c.mz, c.rot + f * 0.45, 0xffffff, 0.45 * c.pw, 0.1, 0.5, f); } V.sparks.fan(c.mx, c.my, c.mz, c.dx, c.dz, [0xff3a6a, 0xffd0dc], 6, 5, 0.8, { len: 0.05, life: 0.18 }); } },
  ],
};

export const formOf = (cid, stage) => { const L = FORMS[cid]; return L ? L[Math.min(stage || 0, L.length - 1)] : null; };

// Legt das Werkzeug der Stufe auf ein fertiges Modell (GLB oder prozedural)
export function formLayer(m, cid, stage) {
  const f = formOf(cid, stage); if (!f?.gear) return m;
  const box = new THREE.Box3().setFromObject(m.root), size = box.getSize(new THREE.Vector3()), K = 1.4;   // K: Werkzeug kräftig genug für die steile Spielkamera
  const H = size.y / K, root = new THREE.Group(); root.scale.setScalar(K); m.root.add(root);
  const anim = f.gear({ root, H, W: Math.min(Math.max(size.x, size.z), size.y * 0.9) / K, X: Math.min(size.x * 0.5, size.y * 0.8) / K, F: Math.min(box.max.z, size.y * 0.9) / K }), tick = m.tick;
  m.tick = (t, dt, s) => { tick?.(t, dt, s); anim?.(t, s?.atk || 0, s?.chg || 0); };
  anim?.(0.3, 0, 0);
  return m;
}

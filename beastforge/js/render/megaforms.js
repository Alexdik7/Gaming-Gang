// Sichtbare Endformen als Schichten über dem Grundmodell (Vision: jede Entwicklung verändert die Silhouette).
// apexLayer = 4. Entwicklungsstufe (Sonnenrad im Rücken, Runenring, Perlen) · megaLayer = Mega-Form je Art:
// A Zorn (Hornklingen, Flammenkrone) · B Bann (Kristallflügel, Kreiselringe, Schilde) · C Klinge (Schwertschwingen, Kamm).
import * as THREE from 'three';
import { toon, glow, mk, geo, anim } from './toon.js';

const PI = Math.PI;
export const MEGA_COL = [0xff6a2a, 0x5fe6ff, 0xb07bff];
const add = (par, g, m, o) => { const x = mk(g, m, o); par.add(x); return x; };
const grp = (par, p = [0, 0, 0], r = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(...r); par.add(g); anim(g); return g; };
// Körper leicht in der Formfarbe glühen lassen (Materialien werden geklont, damit andere Figuren unberührt bleiben)
function tintBody(root, col, k) {
  const c = new THREE.Color(col), seen = new Map();
  root.traverse(m => { if (!m.isMesh || !m.material?.emissive || m.material.transparent) return;
    if (m.material.onBeforeCompile && m.material.userData?.keep !== false && String(m.material.onBeforeCompile).length > 30) return;   // Shader-Muster (z. B. Tigerstreifen) nicht anfassen
    if ((m.material.emissiveIntensity || 0) > 0.2) return;   // leuchtende Teile behalten ihre Farbe
    if (!seen.has(m.material)) { const n = m.material.clone(); n.emissive = c.clone(); n.emissiveIntensity = k; seen.set(m.material, n); }
    m.material = seen.get(m.material); });
}
// Echte Maße des Körpers (ohne durchsichtige Effekte wie Säulen): Höhe H, Rückseite zB, halbe Breite W
function wrap(m, scale) {
  const root = new THREE.Group(); root.add(m.root); m.root.scale.multiplyScalar(scale); root.updateMatrixWorld(true);
  const box = new THREE.Box3(), one = new THREE.Box3();
  m.root.traverse(o => { if (!o.isMesh || o.material?.transparent || o.material?.blending === THREE.AdditiveBlending) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (one.max.y - one.min.y < 3) box.union(one); });
  const nom = (m.height || 0.85) * scale, H = box.isEmpty() ? nom : Math.min(Math.max(box.max.y, nom), nom * 1.7);
  return { root, H, zB: box.isEmpty() ? -0.22 : Math.max(-0.6, Math.min(-0.2, box.min.z * 0.75)), W: box.isEmpty() ? 0.3 : Math.min(0.6, Math.max(0.22, (box.max.x - box.min.x) / 2)) };
}

// ───────── 4. Stufe (Urform): Sonnenrad hinter der Kreatur, Runenring am Boden, drei kreisende Perlen ─────────
export function apexLayer(m, def) {
  const col = new THREE.Color(def.color).getHex(), { root, H, zB } = wrap(m, 1.12);
  tintBody(m.root, col, 0.05);
  const gold = toon(0xffd257, { emissive: 0xa07010, emissiveIntensity: 0.5 }), eC = toon(col, { emissive: col, emissiveIntensity: 0.45 });
  const wheel = grp(root, [0, H * 0.62, zB - 0.08]); wheel.scale.setScalar(1); const wS = Math.max(1, H / 0.85);
  add(wheel, new THREE.TorusGeometry(0.34, 0.022, 6, 36), gold, { ol: 0.004 });
  add(wheel, new THREE.TorusGeometry(0.26, 0.012, 6, 30), eC, { ol: false });
  const rays = []; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; rays.push(add(wheel, geo.cone(4), i % 2 ? gold : eC, { p: [Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0], r: [0, 0, a - PI / 2], s: [0.035, i % 2 ? 0.12 : 0.17, 0.02], ol: false })); }
  const ring = grp(root, [0, 0.03, 0]); add(ring, new THREE.TorusGeometry(0.5, 0.012, 4, 40), eC, { r: [PI / 2, 0, 0], ol: false });
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; add(ring, geo.box(), i % 2 ? gold : eC, { p: [Math.cos(a) * 0.5, 0.03, Math.sin(a) * 0.5], r: [0, -a, 0], s: [0.06, 0.07, 0.012], ol: false }); }
  const beads = []; for (let i = 0; i < 3; i++) beads.push(add(root, geo.sphere(10), toon(col, { emissive: col, emissiveIntensity: 0.7 }), { s: 0.045, ol: 0.004 }));
  anim(...beads);
  return { ...m, root, height: H, tick(t, dt, st) {
    m.tick?.(t, dt, st); const a = st?.atk || 0;
    wheel.rotation.z = t * 0.5; wheel.scale.setScalar(wS * (1 + a * 0.18 + Math.sin(t * 2.4) * 0.03)); ring.rotation.y = -t * 0.7;
    beads.forEach((b, i) => { const q = t * 1.3 + i * PI * 2 / 3; b.position.set(Math.cos(q) * 0.42, H * 0.45 + Math.sin(t * 2 + i * 2) * 0.07, Math.sin(q) * 0.42); });
  } };
}

// ───────── Mega-Formen ─────────
export function megaLayer(m, kind, def) {
  const col = MEGA_COL[kind] ?? MEGA_COL[0], own = def ? new THREE.Color(def.color).getHex() : col;
  const { root, H, zB, W } = wrap(m, [1.28, 1.22, 1.22][kind] || 1.22), K = Math.max(1, Math.min(1.6, H / 0.9));
  tintBody(m.root, col, 0.1);
  const eC = toon(col, { emissive: col, emissiveIntensity: 0.45 }), eW = toon(0xf4f8ff, { emissive: col, emissiveIntensity: 0.2 }), line = glow(col, 0.7), steel = toon(0xe8eef8, { emissive: col, emissiveIntensity: 0.45 }), dark = toon(0x1a1626, { emissive: col, emissiveIntensity: 0.25 }), ownM = toon(own, { emissive: own, emissiveIntensity: 0.5 });
  const base = grp(root, [0, 0.03, 0]); add(base, new THREE.TorusGeometry(0.56, 0.016, 4, 44), line, { r: [PI / 2, 0, 0], ol: false });
  const upd = [];
  if (kind === 0) {   // ZORN: vier Hornklingen aus dem Rücken, Flammenkrone, Glutbrocken
    const back = grp(root, [0, H * 0.5, zB]); back.scale.setScalar(K);
    for (const [sd, up, len] of [[-1, 0.6, 0.78], [1, 0.6, 0.78], [-1, 1.2, 0.55], [1, 1.2, 0.55]]) {
      const b = grp(back, [sd * (0.06 + W * 0.35), 0, 0], [-0.3, 0, -sd * up]);
      add(b, geo.cone(4), dark, { p: [0, len / 2, 0], s: [0.1, len, 0.04], ol: 0.006 }); add(b, geo.cone(4), eC, { p: [0, len * 0.56, 0.015], s: [0.055, len * 0.92, 0.03], ol: false }); add(b, geo.cone(4), toon(0xffd257, { emissive: 0xff8a10, emissiveIntensity: 0.5 }), { p: [0, len * 0.62, 0.02], s: [0.02, len * 0.8, 0.02], ol: false });
      upd.push((t, a) => { b.rotation.z = -sd * (up + Math.sin(t * 2 + up) * 0.06 + a * 0.25); });
    }
    const crown = grp(root, [0, H + 0.1, 0]), fl = []; crown.scale.setScalar(K);
    for (let i = 0; i < 7; i++) { const q = i / 7 * PI * 2; fl.push(add(crown, geo.cone(6), i % 2 ? toon(0xffd257, { emissive: 0xff8a10, emissiveIntensity: 0.5 }) : eC, { p: [Math.cos(q) * 0.13, 0, Math.sin(q) * 0.13], s: [0.045, 0.2, 0.045], ol: false })); }
    upd.push((t, a) => { crown.rotation.y = t * 1.2; fl.forEach((f, i) => { f.scale.y = 0.2 * (1 + Math.sin(t * 11 + i * 1.7) * 0.3 + a * 0.6); }); });
    const emb = []; for (let i = 0; i < 6; i++) emb.push(add(root, geo.dodec(), i % 2 ? dark : ownM, { s: 0.04 + (i % 3) * 0.012, ol: 0.004 })); anim(...emb);
    upd.push(t => emb.forEach((e, i) => { const q = t * 0.8 + i * PI / 3; e.position.set(Math.cos(q) * 0.52, 0.18 + ((t * 0.25 + i * 0.17) % 1) * H * 0.9, Math.sin(q) * 0.52); e.rotation.set(t + i, t * 1.3, 0); }));
  } else if (kind === 1) {   // BANN: Kristallflügel, zwei gekreuzte Kreiselringe, drei schwebende Schilde
    const back = grp(root, [0, H * 0.58, zB]); back.scale.setScalar(K);
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
      const w = grp(back, [sd * (0.04 + W * 0.3), 0, 0], [0, 0, -sd * (0.5 + i * 0.36)]), len = 0.72 - i * 0.1;
      add(w, geo.cone(4), i % 2 ? eW : eC, { p: [0, len / 2, 0], s: [0.085, len, 0.02], ol: 0.004 }); add(w, geo.cone(4), ownM, { p: [0, 0.04, 0], r: [PI, 0, 0], s: [0.05, 0.1, 0.02], ol: false });
      upd.push((t, a) => { w.rotation.z = -sd * (0.5 + i * 0.36 + Math.sin(t * 1.6 + i * 0.5) * 0.08 - a * 0.2); });
    }
    const g1 = grp(root, [0, H * 0.5, 0], [0.5, 0, 0.3]), g2 = grp(root, [0, H * 0.5, 0], [-0.5, 0, -0.3]);
    add(g1, new THREE.TorusGeometry(0.5, 0.012, 5, 44), line, { r: [PI / 2, 0, 0], ol: false }); add(g2, new THREE.TorusGeometry(0.44, 0.01, 5, 40), line, { r: [PI / 2, 0, 0], ol: false });
    upd.push(t => { g1.rotation.y = t * 1.1; g2.rotation.y = -t * 1.4; });
    const sh = []; for (let i = 0; i < 3; i++) { const s = grp(root); add(s, geo.cyl(6), eC, { r: [PI / 2, 0, 0], s: [0.13, 0.02, 0.15], ol: 0.004 }); add(s, geo.cyl(6), eW, { r: [PI / 2, 0, 0], s: [0.06, 0.03, 0.07], ol: false }); sh.push(s); }
    upd.push((t, a) => sh.forEach((s, i) => { const q = t * 0.9 + i * PI * 2 / 3, r = 0.56 + a * 0.12; s.position.set(Math.cos(q) * r, H * 0.42 + Math.sin(t * 1.7 + i) * 0.05, Math.sin(q) * r); s.rotation.y = -q + PI / 2; }));
    add(root, new THREE.TorusGeometry(0.15 * K, 0.014, 5, 24), eW, { p: [0, H + 0.12, 0], r: [PI / 2, 0, 0], ol: false });
  } else {   // KLINGE: sechs schwebende Schwerter als Schwingen, scharfer Kamm, Klingenring
    const back = grp(root, [0, H * 0.55, zB - 0.04]), sw = []; back.scale.setScalar(K);
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      const s = grp(back, [sd * (0.16 + i * 0.1), i * 0.05, 0], [0, 0, -sd * (0.45 + i * 0.5)]), len = 0.6 - i * 0.07;
      add(s, geo.box(), steel, { p: [0, len / 2 + 0.06, 0], s: [0.045, len, 0.012], ol: 0.005 }); add(s, geo.cone(4), steel, { p: [0, len + 0.1, 0], s: [0.045, 0.09, 0.012], ol: 0.005 });
      add(s, geo.box(), dark, { p: [0, 0.05, 0], s: [0.12, 0.022, 0.03], ol: 0.004 }); add(s, geo.box(), eC, { p: [0, len / 2 + 0.06, 0.008], s: [0.012, len * 0.9, 0.006], ol: false }); add(s, geo.sphere(8), ownM, { p: [0, 0, 0], s: 0.03, ol: 0.003 });
      sw.push({ s, sd, i });
    }
    upd.push((t, a) => sw.forEach(({ s, sd, i }) => { s.rotation.z = -sd * (0.45 + i * 0.5 + Math.sin(t * 2.2 + i * 0.8) * 0.07) * (1 - a * 0.75); s.rotation.x = -a * 1.25; s.position.y = i * 0.05 + Math.sin(t * 3 + i + sd) * 0.02; }));
    const crest = grp(root, [0, H + 0.02, -0.02]); crest.scale.setScalar(K); for (let i = 0; i < 5; i++) add(crest, geo.cone(4), i === 2 ? eC : steel, { p: [0, 0.07 + (2 - Math.abs(i - 2)) * 0.035, (i - 2) * 0.06], r: [-(i - 2) * 0.28, 0, 0], s: [0.02, 0.16 + (2 - Math.abs(i - 2)) * 0.07, 0.035], ol: false });
    const br = grp(root, [0, 0.1, 0]); for (let i = 0; i < 8; i++) { const q = i / 8 * PI * 2; add(br, geo.cone(4), i % 2 ? eC : steel, { p: [Math.cos(q) * 0.5, 0, Math.sin(q) * 0.5], r: [PI / 2, 0, -q + PI / 2], s: [0.02, 0.12, 0.008], ol: false }); }
    upd.push(t => { br.rotation.y = t * 2.2; });
  }
  return { ...m, root, height: H + 0.15, tick(t, dt, st) { m.tick?.(t, dt, st); const a = st?.atk || 0; base.rotation.y = t * 0.8; for (const f of upd) f(t, a); } };
}

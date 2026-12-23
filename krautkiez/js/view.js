// Krautkiez – Darstellung mit three.js: schräge Draufsicht, alles aus Grundkörpern gebaut.
import * as T from 'three';
import { Fx, Ambient, glowTex } from './fx.js';
import { human, hasPeople, CROWD } from './people.js';
import { treeMesh, carBody, clayPot, VC, bake } from './props.js';
import { buildNorth, updateNorth } from './north.js';
import { ALLEYS, SCOUT, TURFS, GANG, TEAM, PLAZA, STALLS, WOODS, WOOD_TREES, BEACH, UMBRELLAS, BBLOCKS, ISLE, PALMS, FAIR, FBLOCKS } from './data.js';
import { BAL, STRAINS, PEOPLE, ROOM, STREET, POT_POS, SINK, TABLE, BED, SPOTS, MIXER, ROOM2, CREW, PARK, POND, PARK_TREES, HARBOR, HBLOCKS, SHOP, PAL, GARDEN, PLOTS, potPos } from './data.js';

const HOLD = { water: 'can', fill: 'can', harvest: 'scis', pack: 'bag', deal: 'bag', sample: 'bag', mix: 'bag', plant: 'seed', pest: 'spray', fert: 'fert', coffee: 'cup', whole: 'bag' };
const DO = { coffee: 'drink', whole: 'deal', ride: 'phone', gift: 'deal' };   // Handgriff → Pose in people.js
const EL = 52 * Math.PI / 180, TMP = new T.Color(), STEM = new T.CylinderGeometry(0.55, 1.25, 1, 8);
const mats = new Map();
export const M = (c, o) => {
  const k = c + (o ? JSON.stringify(o) : '');
  if (!mats.has(k)) mats.set(k, new T.MeshLambertMaterial({ color: c, ...o }));
  return mats.get(k);
};
// v5.0: Oberflächen – Muster einmal auf eine Leinwand gemalt und über Weltkoordinaten gekachelt (unabhängig von der Größe des Körpers)
const TEX = {}, PLANE = new T.PlaneGeometry(1, 1);
function tex(kind) {
  if (TEX[kind]) return TEX[kind];
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const x = cv.getContext('2d'); let sd = 7 + kind.length * 977 + kind.charCodeAt(0) * 131, rep = 0.25;
  const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, R = (a, b) => a + r() * (b - a);
  const wrap = (px, py, rad, fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (px + ox > -rad && px + ox < S + rad && py + oy > -rad && py + oy < S + rad) fn(px + ox, py + oy); };
  const blob = (n, r0, r1, col, a) => { for (let i = 0; i < n; i++) { const px = r() * S, py = r() * S, rad = R(r0, r1); wrap(px, py, rad, (u, v) => { const g = x.createRadialGradient(u, v, 0, u, v, rad); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(u - rad, v - rad, rad * 2, rad * 2); }); } };
  const speck = (n, col, a, s = 1) => { x.fillStyle = `rgba(${col},${a})`; for (let i = 0; i < n; i++) x.fillRect(r() * S | 0, r() * S | 0, s, s); };
  const base = (v) => { x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, 0, S, S); };
  const rect = (col, a, u, v, w, h) => { x.fillStyle = `rgba(${col},${a})`; x.fillRect(u, v, w, h); };
  if (kind === 'grass') {
    base(234); blob(40, 18, 46, '30,70,20', 0.11); blob(28, 14, 38, '255,255,170', 0.2); rep = 1 / 5;
    for (let i = 0; i < 300; i++) { const px = r() * S, py = 6 + r() * (S - 6), l = R(3, 6); x.strokeStyle = i % 3 ? 'rgba(30,80,20,.2)' : 'rgba(255,255,190,.34)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + R(-2, 2), py - l); x.stroke(); }
  } else if (kind === 'asphalt') {
    base(228); blob(10, 24, 60, '0,0,0', 0.08); blob(7, 20, 50, '255,255,255', 0.1); speck(650, '0,0,0', 0.17); speck(420, '255,255,255', 0.25); rep = 1 / 4;
  } else if (kind === 'pave') {
    base(238); rep = 1 / 3.2;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const u = i * 64 + (j % 2) * 32, v = j * 64, a = R(0, 0.1);
      for (const o of [0, -S]) { rect('0,0,0', a, u + o, v, 64, 64); rect('0,0,0', 0.26, u + o, v, 2, 64); rect('255,255,255', 0.4, u + o + 2, v + 2, 1, 62); } rect('0,0,0', 0.26, 0, v, S, 2); rect('255,255,255', 0.4, 0, v + 2, S, 1); }
    speck(240, '0,0,0', 0.1);
  } else if (kind === 'dirt') {
    base(232); blob(28, 14, 40, '70,40,10', 0.1); blob(16, 12, 30, '255,240,200', 0.16); rep = 1 / 3;
    for (let i = 0; i < 70; i++) { x.fillStyle = i % 2 ? 'rgba(60,40,20,.24)' : 'rgba(255,250,230,.5)'; x.beginPath(); x.ellipse(r() * S, r() * S, R(1.2, 3), R(1, 2.2), r() * 3, 0, 7); x.fill(); }
  } else if (kind === 'sand') {
    base(240); rep = 1 / 4; x.lineWidth = 2;
    for (let k = 0; k < 10; k++) { const ph = r() * 7; for (const [dy, st] of [[0, 'rgba(120,90,40,.12)'], [2.5, 'rgba(255,255,255,.45)']]) { x.strokeStyle = st; x.beginPath(); for (let u = 0; u <= S; u += 8) x.lineTo(u, k * 25.6 + 8 + dy + Math.sin(u / S * Math.PI * 4 + ph) * 4); x.stroke(); } }
    speck(220, '120,90,40', 0.14);
  } else if (kind === 'soil') {
    base(228); rep = 1 / 1.6; for (let i = 0; i < 8; i++) { rect('40,20,0', 0.17, i * 32, 0, 11, S); rect('255,230,190', 0.14, i * 32 + 16, 0, 4, S); } blob(20, 6, 16, '40,20,0', 0.12); speck(200, '255,240,210', 0.2, 2);
  } else if (kind === 'planks') {
    base(238); rep = 1 / 3.2;
    for (let i = 0; i < 8; i++) { const u = i * 32; rect('70,35,0', R(0, 0.13), u, 0, 32, S);
      for (let k = 0; k < 4; k++) rect('60,30,0', 0.07, u + R(4, 28), 0, 1, S);
      const jy = r() * S | 0; rect('40,20,0', 0.32, u, jy, 32, 2); rect('40,20,0', 0.34, u, 0, 1.5, S); rect('255,255,255', 0.3, u + 2, 0, 1, S); rect('30,15,0', 0.4, u + 5, jy + 5, 2, 2); rect('30,15,0', 0.4, u + 25, jy + 5, 2, 2); }
  } else if (kind === 'concrete') {
    base(234); rep = 1 / 4; blob(9, 20, 60, '0,0,0', 0.07); speck(380, '0,0,0', 0.09);
    for (const p of [0, 128]) { rect('0,0,0', 0.22, p, 0, 2, S); rect('0,0,0', 0.22, 0, p, S, 2); rect('255,255,255', 0.35, p + 2, 0, 1, S); rect('255,255,255', 0.35, 0, p + 2, S, 1); }
  } else if (kind === 'roof') {
    base(240); rep = 1 / 3.2;
    for (let j = 0; j < 16; j++) { for (let i = -1; i < 8; i++) { const u = i * 32 + (j % 2) * 16; rect('0,0,0', R(0, 0.15), u, j * 16, 32, 16); rect('0,0,0', 0.22, u, j * 16, 1, 16); } rect('0,0,0', 0.3, 0, j * 16 + 13, S, 3); rect('255,255,255', 0.3, 0, j * 16, S, 1.5); }
  } else if (kind === 'wall') {
    base(242); rep = 1 / 1.6; blob(8, 20, 50, '0,0,0', 0.06); speck(260, '0,0,0', 0.05);
    for (let j = 0; j < 8; j++) { rect('0,0,0', 0.11, 0, j * 32, S, 1.5); rect('255,255,255', 0.25, 0, j * 32 + 2, S, 1); }
  } else {   // water
    base(200); rep = 1 / 6; blob(12, 20, 50, '255,255,255', 0.16); x.lineWidth = 2.2; x.lineCap = 'round';
    for (let i = 0; i < 30; i++) { const px = r() * S, py = r() * S, l = R(12, 30), b = R(-5, 5); x.strokeStyle = `rgba(255,255,255,${R(0.35, 0.7)})`; wrap(px, py, 34, (u, v) => { x.beginPath(); x.moveTo(u - l, v); x.quadraticCurveTo(u, v + b, u + l, v); x.stroke(); }); }
  }
  const t = TEX[kind] = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 4;
  return t;
}
function worldUV(mat, wall) {
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>\n  vec4 wuv = modelMatrix * vec4( position, 1.0 ); vMapUv = ( mapTransform * vec3( ${wall ? 'wuv.x + wuv.z, wuv.y' : 'wuv.xz'}, 1.0 ) ).xy;`); };
  mat.customProgramCacheKey = () => (wall ? 'wuvW' : 'wuvG');
  return mat;
}
const GKIND = { 0x6fa85c: 'grass', 0x7dba62: 'grass', 0x5c9650: 'grass', 0xb9b4a8: 'pave', 0xd8cfbb: 'pave', 0x4a4d55: 'asphalt', 0xc7b08a: 'dirt', 0xd9c9a0: 'dirt', 0x9a7f55: 'soil', 0xe8d6a0: 'sand', 0xf3e6b8: 'sand', 0xb08a5a: 'planks', 0x9a7648: 'planks', 0xc79a62: 'planks', 0x8d9299: 'concrete' };
export const G = (c, kind, wall) => {
  const k = 'G' + c + kind;
  if (!mats.has(k)) mats.set(k, worldUV(new T.MeshLambertMaterial({ color: new T.Color(c).multiplyScalar(1.07), map: tex(kind) }), wall));
  return mats.get(k);
};
// weiches Leuchten: ein runder Verlauf, additiv über den Boden gelegt (Laternen, Fenster, Schilder)
export const glowMat = (col) => new T.MeshBasicMaterial({ color: col, map: glowTex(), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
export function glowDisc(par, mat, r, x, y, z, up) { const m = new T.Mesh(PLANE, mat); if (!up) m.rotation.x = -Math.PI / 2; m.scale.set(r * 2, r * 2, 1); m.position.set(x, y, z); m.renderOrder = 5; par.add(m); return m; }
const GEO = { box: new T.BoxGeometry(1, 1, 1), sph: new T.SphereGeometry(1, 14, 10), cyl: new T.CylinderGeometry(1, 1, 1, 14), cone: new T.ConeGeometry(1, 1, 8) };
export function mesh(g, mat, sx, sy, sz, x = 0, y = 0, z = 0, par) {
  const m = new T.Mesh(GEO[g], typeof mat === 'number' ? M(mat) : mat);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (par) par.add(m);
  return m;
}
const turn = (f, to, dt) => { let d = to - f.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); f.rotation.y += d * Math.min(1, dt * 9); };
// Gefingertes Blatt als eine flache Geometrie (zeigt nach +Y, Fläche nach +Z)
const LEAF = (() => {
  const pos = [], F = [[-1.25, 0.5], [-0.62, 0.82], [0, 1], [0.62, 0.82], [1.25, 0.5]];
  for (const [a, len] of F) {
    const dx = Math.sin(a), dy = Math.cos(a), w = 0.1 * len, m = 0.42 * len, px = dy, py = -dx;
    const A = [0, 0], B = [dx * m + px * w, dy * m + py * w], C = [dx * len, dy * len], D = [dx * m - px * w, dy * m - py * w];
    for (const q of [A, B, C, A, C, D]) pos.push(q[0], q[1], Math.hypot(q[0], q[1]) * -0.12);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
})();
export const box = (par, c, sx, sy, sz, x, y, z) => mesh('box', c, sx, sy, sz, x, y, z, par);

export function marker(ch, bg, fg = '#fff') {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(48, 52, 40, 0, 7); g.fill();
  g.fillStyle = bg; g.beginPath(); g.arc(48, 46, 40, 0, 7); g.fill();
  g.lineWidth = 6; g.strokeStyle = '#14181c'; g.stroke();
  g.fillStyle = fg; g.font = '900 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(ch, 48, 50);
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false }));
  s.scale.set(0.8, 0.8, 1); s.renderOrder = 10;
  return s;
}

const ACC = [0xd9603b, 0x3fa7a0, 0xe2b33a, 0x4f78b8, 0x8a4fd0, 0xf2f0ea, 0x30343a];
// Werkzeug in der Hand (auch für die Menschen aus people.js)
const TOOL = {
  cup: (t) => { mesh('cyl', 0xfaf7ee, 0.06, 0.12, 0.06, 0, 0.05, 0.08, t); mesh('cyl', 0x4a2a18, 0.05, 0.02, 0.05, 0, 0.105, 0.08, t); mesh('cyl', 0xb5793f, 0.063, 0.05, 0.063, 0, 0.04, 0.08, t); },
  cash: (t) => { box(t, 0x8fd06a, 0.2, 0.11, 0.02, 0, 0.06, 0.1); box(t, 0xdff3d0, 0.07, 0.07, 0.025, 0, 0.06, 0.1); },
  can: (t) => { mesh('cyl', 0x3f8fd0, 0.11, 0.2, 0.11, 0, 0.02, 0.06, t); const sp = box(t, 0x3f8fd0, 0.045, 0.045, 0.24, 0, 0.08, 0.24); sp.rotation.x = -0.5; box(t, 0x2f6fa8, 0.1, 0.03, 0.06, 0, 0.14, 0.34); box(t, 0x2f6fa8, 0.03, 0.16, 0.03, 0, 0.1, -0.08); t.rotation.x = 0.45; },
  scis: (t) => { for (const s of [-1, 1]) { const b = box(t, 0xd5d9de, 0.025, 0.02, 0.26, 0, 0.02, 0.16); b.rotation.y = s * 0.28; mesh('cyl', 0xf08a3c, 0.035, 0.02, 0.035, s * 0.05, 0.02, 0.0, t); } },
  bag: (t) => { box(t, 0xeef4f0, 0.15, 0.17, 0.045, 0, 0.04, 0.1); box(t, 0x3a8fd0, 0.15, 0.03, 0.05, 0, 0.115, 0.1); mesh('sph', 0x6fae3f, 0.05, 0.055, 0.03, 0, 0.02, 0.1, t); mesh('sph', 0xe8842a, 0.014, 0.02, 0.012, 0.02, 0.04, 0.125, t); },
  seed: (t) => { box(t, 0xb98a55, 0.14, 0.17, 0.1, 0, 0.03, 0.08); box(t, 0x6dbb58, 0.08, 0.06, 0.105, 0, 0.03, 0.08); },
  spray: (t) => { mesh('cyl', 0xf2f0ea, 0.055, 0.2, 0.055, 0, 0.04, 0.08, t); box(t, 0xd8342a, 0.07, 0.06, 0.13, 0, 0.17, 0.11); },
  fert: (t) => { box(t, 0xf08a3c, 0.15, 0.2, 0.1, 0, 0.04, 0.08); box(t, 0xfff3c4, 0.09, 0.07, 0.105, 0, 0.06, 0.08); },
};
/** Figur: ein Mensch aus people.js; ohne geladenes Modell die einfache Figur aus Grundkörpern. id = Schlüssel fürs Aussehen */
export function figure(look, cap, seed = -1, id = '') {
  if (hasPeople()) return human(look, id, Math.max(0, seed), TOOL);
  const g = new T.Group(), skin = look.skin;
  g.body = box(g, look.top, 0.52, 0.62, 0.3, 0, 0.98, 0);
  const hg = new T.Group(); g.add(hg);
  const head = mesh('sph', skin, 0.23, 0.24, 0.23, 0, 1.52, 0, hg);
  const hair = mesh('sph', look.hair, 0.25, 0.2, 0.25, 0, 1.6, -0.03, hg);
  if (cap) { hair.scale.set(0.25, 0.16, 0.25); box(hg, look.hair, 0.3, 0.05, 0.22, 0, 1.6, 0.2); }
  const eyes = [-0.09, 0.09].map((sx) => { const e = mesh('sph', 0x1a1a22, 0.035, 0.045, 0.03, sx, 1.54, 0.21, hg); e.castShadow = false; return e; });
  box(g, look.leg, 0.53, 0.07, 0.31, 0, 0.7, 0);
  box(hg, 0x7a2f2f, 0.09, 0.016, 0.02, 0, 1.44, 0.222).castShadow = false;
  g.hs = 1;
  if (seed >= 0) {
    const hs = seed % 5, ac = Math.floor(seed / 5) % 4, c = ACC[seed % ACC.length];
    if (hs === 1) mesh('sph', look.hair, 0.26, 0.32, 0.2, 0, 1.4, -0.1, hg);
    else if (hs === 2) mesh('sph', look.hair, 0.12, 0.12, 0.12, 0, 1.82, -0.08, hg);
    else if (hs === 3) { mesh('cyl', c, 0.34, 0.03, 0.34, 0, 1.68, 0, hg); mesh('cyl', c, 0.2, 0.16, 0.2, 0, 1.76, 0, hg); }
    else if (hs === 4) mesh('sph', c, 0.255, 0.17, 0.255, 0, 1.65, -0.01, hg);
    if (ac === 1) box(g, c, 0.36, 0.42, 0.16, 0, 1.02, -0.22);
    else if (ac === 2) { box(g, c, 0.14, 0.24, 0.3, 0.34, 0.74, 0); const st = box(g, 0x3a2a1c, 0.04, 0.72, 0.32, 0.05, 1.05, 0); st.rotation.z = 0.5; st.castShadow = false; }
    else if (ac === 3) box(g, c, 0.42, 0.1, 0.34, 0, 1.31, 0);
    g.hs = 0.94 + (seed % 7) * 0.02;
  }
  g.legs = [-1, 1].map((s) => {
    const p = new T.Group(); p.position.set(s * 0.14, 0.68, 0); g.add(p);
    box(p, look.leg, 0.2, 0.62, 0.22, 0, -0.31, 0); box(p, 0x2a2a2e, 0.21, 0.1, 0.3, 0, -0.63, 0.04);
    return p;
  });
  g.arms = [-1, 1].map((s) => {
    const p = new T.Group(); p.position.set(s * 0.34, 1.24, 0); g.add(p);
    box(p, look.top, 0.15, 0.36, 0.18, 0, -0.16, 0); box(p, skin, 0.13, 0.2, 0.15, 0, -0.42, 0);
    return p;
  });
  g.head = head; g.ph = Math.random() * 6; g.mv = 0; g.bz = 0; g.sq = 0; g.sqT = 9; g.k = 1; g.blink = 1 + Math.random() * 4;
  g.pop = (k = 1) => { g.sq = k; g.sqT = 0; };
  // Werkzeug in der rechten Hand – wird beim ersten Gebrauch gebaut
  const hand = new T.Group(); hand.position.set(0.1, -0.6, 0.02); hand.rotation.x = 1.3; hand.scale.setScalar(1.7); g.arms[1].add(hand); g.tools = {}; g.tool = '';
  g.hold = (n) => {
    if (n === g.tool) return; g.tool = n;
    if (n && !g.tools[n]) { const t = new T.Group(); TOOL[n](t); t.traverse((o) => (o.castShadow = false)); hand.add(t); g.tools[n] = t; }
    for (const k in g.tools) g.tools[k].visible = k === n;
  };
  g.anim = (dt, moving, busy) => {
    const e = Math.min(1, dt * 10);
    g.mv += ((moving ? 1 : 0) - g.mv) * e; g.bz += ((busy ? 1 : 0) - g.bz) * e;
    g.ph += dt * (2.2 + 8.8 * g.mv);
    const sw = Math.sin(g.ph) * 0.7 * g.mv, wk = Math.sin(g.ph * 6) * 0.25;
    g.legs[0].rotation.x = sw; g.legs[1].rotation.x = -sw;
    g.arms[0].rotation.x = -sw * 0.8 * (1 - g.bz) + (-1.3 + wk) * g.bz;
    g.arms[1].rotation.x = sw * 0.8 * (1 - g.bz) + (-1.3 - wk) * g.bz;
    g.arms[0].rotation.z = -0.06 - 0.05 * g.mv; g.arms[1].rotation.z = 0.06 + 0.05 * g.mv;
    g.wv = (g.wv || 0) + ((g.wave ? 1 : 0) - (g.wv || 0)) * e;
    if (g.wv > 0.01) { g.arms[1].rotation.x += (Math.PI - g.arms[1].rotation.x) * g.wv; g.arms[1].rotation.z += (0.3 + Math.sin(g.ph * 3.2) * 0.4) * g.wv; }
    const by = Math.abs(Math.sin(g.ph)) * 0.045 * g.mv + Math.sin(g.ph) * 0.01 * (1 - g.mv);
    g.body.position.y = 0.98 + by; g.body.rotation.x = 0.13 * g.mv + 0.1 * g.bz;
    hg.position.set(0, by * 1.2, 0.07 * g.mv + 0.05 * g.bz); hg.rotation.x = 0.16 * g.bz; hg.rotation.z = Math.sin(g.ph * 0.5) * 0.04 * (1 - g.mv);
    if ((g.blink -= dt) < 0) g.blink = 2.2 + Math.random() * 3.5;
    const ey = g.blink < 0.11 ? 0.006 : 0.045; eyes[0].scale.y = eyes[1].scale.y = ey;
    g.sqT += dt;
    const s = g.sqT < 1.2 ? g.sq * Math.exp(-g.sqT * 6) * Math.cos(g.sqT * 17) : 0;
    const kk = g.k * g.hs;
    g.scale.set(kk * (1 - s * 0.1), kk * (1 + s * 0.2), kk * (1 - s * 0.1));
  };
  return g;
}

function tree(par, x, z, s = 1) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); (par.trees ||= []).push(g);
  g.add(treeMesh());
}
function house(par, x0, x1, col, roof, h) {
  const w = x1 - x0, g = new T.Group(); g.position.set((x0 + x1) / 2, 0, -3); par.add(g); par.houses.push(g);
  box(g, G(col, 'wall', 1), w - 0.2, h, 6, 0, h / 2, 0);
  box(g, G(roof, 'roof'), w, 0.3, 6.3, 0, h + 0.15, 0); box(g, G(roof, 'roof'), w * 0.94, 0.16, 2.6, 0, h + 0.38, 0);
  box(g, 0x6a5a50, 0.6, 0.9, 0.6, w * 0.26, h + 0.7, -1.2); box(g, 0x3a3430, 0.72, 0.1, 0.72, w * 0.26, h + 1.18, -1.2);
  box(g, 0x00000, w - 0.18, 0.5, 0.04, 0, 0.25, 3.0).material = M(new T.Color(col).multiplyScalar(0.72).getHex());
  par.glowM ||= glowMat(0xffc670); par.haloM ||= glowMat(0xffb45a);
  const n = Math.max(1, Math.floor(w / 2.4));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * (w / n);
    if (i === Math.floor(n / 2)) {
      box(g, 0x4a3426, 0.9, 1.8, 0.1, x, 0.9, 3.02); box(g, 0xe9e2d2, 1.08, 0.1, 0.14, x, 1.86, 3.03); box(g, 0xb9b4a8, 1.3, 0.12, 0.44, x, 0.06, 3.2);
      mesh('sph', 0xffd23f, 0.045, 0.045, 0.045, x + 0.3, 0.95, 3.09, g).castShadow = false; box(g, 0x3a2a1e, 0.5, 0.5, 0.03, x, 1.3, 3.08).castShadow = false;
      continue;
    }
    box(g, 0xe9e2d2, 0.05, 0.9, 0.1, x, 1.6, 3.03).castShadow = false; box(g, 0xe9e2d2, 0.9, 0.05, 0.1, x, 1.6, 3.03).castShadow = false;
    if ((i + Math.round(x0)) % 2 === 0) { box(g, 0x7a5a3c, 0.98, 0.14, 0.22, x, 0.98, 3.14); for (let k = 0; k < 4; k++) mesh('sph', [0xff6f91, 0xffd23f, 0xf2f2f2, 0xb48cff][(k + i) % 4], 0.09, 0.09, 0.09, x - 0.33 + k * 0.22, 1.1, 3.14, g).castShadow = false; }
    glowDisc(g, par.glowM, 1.5, x, 0.05, 4.5).scale.y = 4.4; glowDisc(g, par.haloM, 0.95, x, 1.6, 3.14, 1);
    const win = box(g, new T.MeshLambertMaterial({ color: 0x9fc6d8, emissive: 0xffc860, emissiveIntensity: 0 }), 0.9, 0.9, 0.08, x, 1.6, 3.02);
    win.castShadow = false; (par.wins ||= []).push(win);
    box(g, 0xe9e2d2, 1.05, 0.1, 0.16, x, 1.1, 3.04);
  }
}

export class View {
  constructor(canvas, sim) {
    this.sim = sim;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const sc = this.sc = new T.Scene();
    sc.background = new T.Color(0x7fb36a);
    this.cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 120);
    this.ct = new T.Vector3(0, 0, -2);
    this.hemi = new T.HemisphereLight(0xdfefff, 0x6a7a55, 1.25); sc.add(this.hemi);
    const sun = this.sun = new T.DirectionalLight(0xfff0d8, 2.0);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    sc.add(sun, sun.target);
    this.pls = [0, 1, 2].map(() => { const l = new T.PointLight(0xffb866, 0, 12, 2); sc.add(l); return l; });   // Laternenlicht: wandert zu den drei nächsten Lichtquellen
    this.buildWorld();
    this.pots = []; this.npcs = new Map(); this.cops = [];
    const pl = this.player = figure({ top: 0x2f9e5b, leg: 0x2c3447, hair: 0x23262b, skin: 0xe6b58f }, true, -1, 'player');
    sc.add(pl);
    this.ring = mesh('cyl', new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85, depthWrite: false }), 0.5, 0.02, 0.5);
    this.ring.castShadow = this.ring.receiveShadow = false; sc.add(this.ring);
    this.lampG = null;
    this.t = 0; this.lead = new T.Vector3(); this.zoom = 1; this.shake = 0; this.stepT = 0;
    this.fx = new Fx(sc); this.amb = new Ambient(sc, this.world.trees || []);
    // Wegweiser: Pfeile am Boden vor der Figur + Ring am Ziel
    { const gm = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.92, depthTest: false, side: T.DoubleSide });
      const sh = new T.Shape(); [[0, 0.3], [0.28, -0.05], [0.28, -0.22], [0, 0.1], [-0.28, -0.22], [-0.28, -0.05]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
      const cg = new T.ShapeGeometry(sh); this.way = new T.Group(); this.way.visible = false; sc.add(this.way);
      this.way.ch = [0, 1, 2].map(() => { const m = new T.Mesh(cg, gm.clone()); m.rotation.x = -Math.PI / 2; m.renderOrder = 20; this.way.add(m); return m; });
      this.wayT = new T.Mesh(new T.RingGeometry(0.5, 0.64, 28), gm); this.wayT.rotation.x = -Math.PI / 2; this.wayT.renderOrder = 20; this.wayT.visible = false; sc.add(this.wayT); this.guide = null; }
    this.resize();
  }

  addLamp(x, lz) {
    const w = this.world;
      const b = mesh('sph', new T.MeshLambertMaterial({ color: 0xfff2c0, emissive: 0xffd070, emissiveIntensity: 0 }), 0.2, 0.2, 0.2, x, 3.05, lz, w);
      b.castShadow = false;
      const glow = glowDisc(w, this.lampM ||= glowMat(0xffc878), 4.6, x, 0.04, lz);
      const halo = new T.Sprite(this.haloM ||= new T.SpriteMaterial({ map: glowTex(), color: 0xffd28a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); halo.position.set(x, 3.05, lz); halo.scale.setScalar(2.4); w.add(halo);
      this.lamps.push({ b, glow, x, z: lz });
  }
  buildWorld() {
    const sc = this.sc, w = new T.Group(); sc.add(w); this.world = w; w.houses = [];
    this.glows = []; const hedgeM = G(0x3f7a40, 'grass');
    const flat = (c, x0, z0, x1, z1, y = 0) => { const m = box(w, typeof c === 'number' && GKIND[c] ? G(c, GKIND[c]) : c, x1 - x0, 0.1, z1 - z0, (x0 + x1) / 2, y - 0.05, (z0 + z1) / 2); m.castShadow = false; return m; };
    flat(0x6fa85c, -96, -56, 60, 62, -0.02);                               // Wiese
    flat(0xb9b4a8, -76, 0, 26, STREET.roadZ0);                              // Gehweg vorn
    flat(0x4a4d55, -76, STREET.roadZ0, 26, STREET.roadZ1, -0.008);           // Straße
    flat(0xb9b4a8, -76, STREET.roadZ1, 26, STREET.z1 + 0.3);                // Gehweg hinten
    for (let x = -74.4; x < 26; x += 2.6) {                                   // Fugen + Mittelstreifen
      box(w, 0xe8e2c6, 1.3, 0.02, 0.16, x, -0.012, (STREET.roadZ0 + STREET.roadZ1) / 2).castShadow = false;
      box(w, 0xa39e92, 0.05, 0.02, STREET.roadZ0, x, 0.005, STREET.roadZ0 / 2).castShadow = false;
    }
    box(w, 0x8e8a80, 102, 0.14, 0.2, -25, 0.02, STREET.roadZ0); box(w, 0x8e8a80, 102, 0.14, 0.2, -25, 0.02, STREET.roadZ1);
    box(w, hedgeM, 26 - PARK.gate, 0.7, 0.6, PARK.gate + (26 - PARK.gate) / 2, 0.35, STREET.z1 + 0.7); // Hecke mit Tor
    { const G = GARDEN, hz = STREET.z1 + 0.7, a = G.gx - G.gate, b = G.gx + G.gate;   // linke Hecke mit Gartentor
      box(w, hedgeM, a + 25.2, 0.7, 0.6, (a - 25.2) / 2, 0.35, hz); box(w, hedgeM, -PARK.gate - b, 0.7, 0.6, (b - PARK.gate) / 2, 0.35, hz);
      flat(0xc7b08a, a, STREET.z1, b, G.z0, -0.012); flat(0x9a7f55, G.x0, G.z0, G.x1, G.z1, -0.012); flat(0xc7b08a, G.gx - 0.6, G.z0, G.gx + 0.6, G.z1 - 0.9, -0.006); flat(0xc7b08a, G.x0 + 0.5, 13.28, G.x1 - 0.5, 13.88, -0.006);
      for (const x of [a - 0.08, b + 0.08]) { box(w, 0x7a5a3c, 0.16, 1.5, 0.16, x, 0.75, hz); } box(w, 0x7a5a3c, G.gate * 2 + 0.4, 0.14, 0.2, G.gx, 1.55, hz);
      const F = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), m = box(w, 0xd9c9a0, x1 === x0 ? 0.08 : L, 0.08, z1 === z0 ? 0.08 : L, (x0 + x1) / 2, 0.55, (z0 + z1) / 2); const m2 = m.clone(); m2.position.y = 0.28; w.add(m2); const n = Math.round(L / 0.9); for (let k = 0; k <= n; k++) box(w, 0xc9b78a, 0.1, 0.75, 0.1, x0 + (x1 - x0) * k / n, 0.37, z0 + (z1 - z0) * k / n); };
      F(G.x0 - 0.3, G.z0 - 0.1, G.x0 - 0.3, G.z1 + 0.3); F(G.x0 - 0.3, G.z1 + 0.3, G.x1 + 0.3, G.z1 + 0.3); F(G.x1 + 0.3, G.z0 - 0.1, G.x1 + 0.3, G.z1 + 0.3);
      const sx = (G.shed[0] + G.shed[2]) / 2, sz = (G.shed[1] + G.shed[3]) / 2;   // Laube + Regentonne
      box(w, 0xb5524a, 1.2, 1.05, 0.7, sx, 0.52, sz); const rf = box(w, 0x5a3a2e, 1.45, 0.12, 0.95, sx, 1.14, sz); rf.rotation.x = -0.14; box(w, 0x3a2a22, 0.4, 0.8, 0.06, sx + 0.2, 0.4, G.shed[1] - 0.02); box(w, 0xbfe3f2, 0.3, 0.26, 0.06, sx - 0.32, 0.7, G.shed[1] - 0.02);
      mesh('cyl', 0x3f6f9a, 0.36, 0.8, 0.36, G.barrel[0], 0.4, G.barrel[1], w); mesh('cyl', 0x7fc4ea, 0.31, 0.04, 0.31, G.barrel[0], 0.8, G.barrel[1], w).castShadow = false;
      mesh('cyl', 0xf2c14e, 0.16, 0.5, 0.16, G.x1 - 0.6, 0.25, G.z1 - 0.5, w); mesh('sph', 0xffd23f, 0.22, 0.22, 0.22, G.x1 - 0.6, 0.62, G.z1 - 0.5, w);
      const gt = this.gGate = new T.Group(); w.add(gt); box(gt, 0xc9b78a, G.gate * 2, 0.7, 0.1, G.gx, 0.4, hz); box(gt, 0xf6f1e4, 1.0, 0.4, 0.06, G.gx, 1.1, hz + 0.08); box(gt, 0xd8342a, 0.8, 0.08, 0.07, G.gx, 1.12, hz + 0.1); }
    for (const s of [-1, 1]) { box(w, 0x8e8a80, 0.4, 1.3, 0.4, s * (PARK.gate + 0.2), 0.65, STREET.z1 + 0.7); mesh('sph', 0xc9c4b8, 0.26, 0.26, 0.26, s * (PARK.gate + 0.2), 1.45, STREET.z1 + 0.7, w); }
    // Park
    flat(0x7dba62, PARK.x0 - 0.6, PARK.z0 - 0.4, PARK.x1 + 0.6, PARK.z1 + 0.6, 0.0);
    flat(0xd9c9a0, -1.3, STREET.z1, 1.3, BEACH.z0, 0.012); flat(0xd9c9a0, -14, 12.2, 14, 13.4, 0.012); flat(0xd9c9a0, -14, 19.6, 14, 20.9, 0.012); flat(0xd9c9a0, -14.6, 12.2, -13.4, 20.9, 0.012); flat(0xd9c9a0, 13, 12.2, 14.2, 20.9, 0.012);
    const rim = mesh('cyl', 0xcfc7b0, POND[2] + 0.3, 0.12, POND[2] + 0.3, POND[0], 0.05, POND[1], w); rim.castShadow = false;
    this.pond = mesh('cyl', worldUV(new T.MeshLambertMaterial({ color: 0x66b6ea, emissive: 0x1f4f7a, emissiveIntensity: 0.22, map: tex('water') })), POND[2], 0.14, POND[2], POND[0], 0.05, POND[1], w); this.pond.castShadow = false;
    for (const [x, z] of [[5.2, 16], [7.6, 18.1], [8.2, 15.6]]) { const l = mesh('cyl', 0x4f9a4a, 0.36, 0.16, 0.36, x, 0.06, z, w); l.castShadow = false; }
    for (const [i, [x, z]] of PARK_TREES.entries()) tree(w, x, z, 0.85 + (i % 3) * 0.12);
    for (const [x, z] of [[-9, 12.3], [1.5, 19.2]]) { mesh('cyl', 0xcfc7b0, 0.7, 0.3, 0.7, x, 0.15, z, w); for (let k = 0; k < 6; k++) mesh('sph', [0xff6f91, 0xffd23f, 0xf2f2f2][k % 3], 0.16, 0.16, 0.16, x + Math.sin(k) * 0.4, 0.42, z + Math.cos(k) * 0.4, w); }
    for (const s of [-1, 1]) { box(w, hedgeM, 17 - BEACH.gate, 0.7, 0.6, s * (BEACH.gate + (17 - BEACH.gate) / 2), 0.35, PARK.z1 + 0.9); box(w, 0x8e8a80, 0.4, 1.3, 0.4, s * (BEACH.gate + 0.2), 0.65, PARK.z1 + 0.9); mesh('sph', 0xc9c4b8, 0.26, 0.26, 0.26, s * (BEACH.gate + 0.2), 1.45, PARK.z1 + 0.9, w); } box(w, hedgeM, 0.6, 0.7, 11.6, PARK.x0 - 0.9, 0.35, 17); box(w, hedgeM, 0.6, 0.7, 11.6, PARK.x1 + 0.9, 0.35, 17);
    // Südufer: Strand, Steg, Promenade
    { const B = BEACH, pr = B.prom, pi = B.pier, sea = this.sea0 = worldUV(new T.MeshLambertMaterial({ color: 0x3f97d2, emissive: 0x123a5a, emissiveIntensity: 0.3, map: tex('water') }));
      flat(0xe8d6a0, B.x0 - 0.6, B.z0 - 0.3, B.x1 + 0.9, B.z1 + 1.2, 0.002); flat(0xe8d6a0, pr[0] - 0.6, pr[3], B.x0, B.z1 + 1.2, 0.002);
      flat(0xf3e6b8, pr[0] - 0.6, B.z1 + 0.2, B.x1 + 0.9, B.z1 + 1.2, 0.006);
      flat(sea, -100, B.z1 + 1.0, 64, 62, -0.004).receiveShadow = true;
      this.foam = flat(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }), pr[0] - 0.6, B.z1 + 0.95, B.x1 + 0.9, B.z1 + 1.35, 0.004);
      flat(0xb08a5a, pr[0], pr[1], pr[2], pr[3], 0.012); for (let x = pr[0] + 1; x < pr[2]; x += 1) box(w, 0x9a7648, 0.05, 0.02, pr[3] - pr[1], x, 0.016, (pr[1] + pr[3]) / 2).castShadow = false;
      for (let x = pr[0] + 0.5; x <= pr[2]; x += 2.5) box(w, 0xf6f1e4, 0.1, 0.8, 0.1, x, 0.4, pr[3] + 0.15); box(w, 0xf6f1e4, pr[2] - pr[0], 0.08, 0.08, (pr[0] + pr[2]) / 2, 0.8, pr[3] + 0.15);
      box(w, hedgeM, pr[2] - pr[0] - 1.4, 0.7, 0.6, (pr[0] + pr[2]) / 2 + 0.7, 0.35, pr[1] - 0.45); box(w, hedgeM, 0.6, 0.7, pr[1] - PLAZA.z1 - 1.6, pr[0] + 0.1, 0.35, (pr[1] + PLAZA.z1 + 1.6) / 2 - 0.2);
      for (const x of [pr[0] + 5, pr[0] + 13, pr[0] + 21]) { box(w, 0x23262b, 0.12, 2.6, 0.12, x, 1.3, pr[1] + 0.2); mesh('sph', 0xfff3c4, 0.22, 0.22, 0.22, x, 2.7, pr[1] + 0.2, w); box(w, 0x7a5a3c, 1.6, 0.1, 0.45, x + 3, 0.45, pr[3] - 0.1); }
      box(w, hedgeM, 0.6, 0.7, B.z1 - 17.4, B.x0 - 0.9, 0.35, (B.z0 + pr[1]) / 2 + 0.2).scale.z = (pr[1] - B.z0) / (B.z1 - 17.4);
      box(w, hedgeM, 0.6, 0.7, B.z0 - PARK.z1 + 0.6, B.x1 + 1.2, 0.35, (B.z0 + PARK.z1) / 2);
      flat(0x9a7648, pi[0], pi[1] - 0.4, pi[2], pi[3], 0.14); for (let z = pi[1] + 0.4; z < pi[3]; z += 2) for (const x of [pi[0] + 0.1, pi[2] - 0.1]) box(w, 0x6a5038, 0.16, 0.9, 0.16, x, 0.1, z);
      const boat = this.boat = new T.Group(); boat.position.set(pi[2] + 1.3, 0.05, pi[3] - 1.6); w.add(boat); box(boat, 0xf2c14e, 1.1, 0.3, 2, 0, 0.12, 0); box(boat, 0xfff8e0, 0.9, 0.08, 1.6, 0, 0.3, 0); box(boat, 0xd0432f, 0.9, 0.3, 0.12, 0, 0.45, -0.5);
      { // Rummelpier
        const F = FAIR, [wx, wz, wr] = F.wheel, [kx, kz, kr] = F.caro, wood = 0x9a7648, dark = 0x6a5038;
        for (const q of [flat(this.sea0, 21.6, HARBOR.z1 + 0.8, 64, 62, -0.004), flat(this.sea0, HARBOR.x1 + 0.8, -56, 64, HARBOR.z1 + 0.8, -0.004)]) q.receiveShadow = true;   // Hafenbecken sichtbar machen (lag unter der Wiese)
        flat(wood, F.x0, F.z0, F.x1, F.z1, 0.14); flat(wood, F.gx - F.gate, HARBOR.z1 - 0.2, F.gx + F.gate, F.z0, 0.14);
        for (let x = F.x0 + 0.5; x < F.x1; x += 1) flat(0x8a6a40, x, F.z0, x + 0.06, F.z1, 0.145).castShadow = false;
        for (let x = F.x0; x <= F.x1; x += 2) for (const z of [F.z0, F.z1]) if (z > F.z0 || Math.abs(x - F.gx) > F.gate) { box(w, dark, 0.16, 1.5, 0.16, x, 0.2, z); mesh('sph', new T.MeshBasicMaterial({ color: [0xfff3a0, 0xff8a8a, 0x8ad0ff][(x / 2) % 3 | 0] }), 0.1, 0.1, 0.1, x, 1.05, z, w).castShadow = false; }
        for (let z = F.z0; z <= F.z1; z += 2) for (const x of [F.x0, F.x1]) box(w, dark, 0.16, 1.5, 0.16, x, 0.2, z);
        box(w, dark, F.x1 - F.x0, 0.08, 0.08, (F.x0 + F.x1) / 2, 0.8, F.z1); for (const x of [F.x0, F.x1]) box(w, dark, 0.08, 0.08, F.z1 - F.z0, x, 0.8, (F.z0 + F.z1) / 2);
        for (const sx of [-1, 1]) box(w, dark, (F.x1 - F.x0) / 2 - F.gate, 0.08, 0.08, F.gx + sx * ((F.x1 - F.x0) / 4 + F.gate / 2), 0.8, F.z0);
        // Eingangsbogen
        for (const sx of [-1, 1]) box(w, 0xd0432f, 0.22, 3, 0.22, F.gx + sx * F.gate, 1.5, F.z0); box(w, 0xf2c14e, F.gate * 2 + 0.5, 0.5, 0.2, F.gx, 3.1, F.z0);
        const gm = marker('🎡', '#fff8e0', '#14181c'); gm.position.set(F.gx, 4, F.z0); w.add(gm);
        // Buden
        FBLOCKS.forEach((b, i) => { const bx = (b[0] + b[2]) / 2, bz = (b[1] + b[3]) / 2, sw = b[2] - b[0], sd = b[3] - b[1];
          box(w, 0xfff8e0, sw, 1.1, sd, bx, 0.7, bz); for (const dx of [-1, 1]) box(w, dark, 0.1, 2.3, 0.1, bx + dx * (sw / 2 - 0.05), 1.3, b[3]);
          for (let k = 0; k < 6; k++) box(w, k % 2 ? 0xfff8e0 : (i ? 0x3a6fd0 : 0xd0432f), sw / 6, 0.1, sd + 0.6, b[0] + sw / 12 + k * sw / 6, 2.45, bz + 0.2).rotation.x = 0.14;
          const m = marker(i ? '🍭' : '🎟️', '#fff8e0', '#14181c'); m.position.set(bx, 3.3, bz); w.add(m);
          if (!i) for (const [dx, dy] of [[-0.22, 0], [0, 0], [0.22, 0], [-0.11, 0.24], [0.11, 0.24], [0, 0.48]]) box(w, dy === 0.24 ? 0xd0432f : 0xc9ced4, 0.18, 0.22, 0.18, bx + dx, 1.36 + dy, b[3] - 0.3); });
        // Riesenrad
        for (const sx of [-1, 1]) { const l = box(w, 0xe8e4da, 0.16, 4.4, 0.16, wx + sx * 0.9, 2.2, wz); l.rotation.z = sx * 0.4; }
        const wh = this.wheel = new T.Group(); wh.position.set(wx, 4.1, wz); w.add(wh);
        const ring = new T.Mesh(new T.TorusGeometry(3, 0.07, 6, 28), M(0xd0432f)); ring.castShadow = true; wh.add(ring); mesh('sph', 0xf2c14e, 0.28, 0.28, 0.28, 0, 0, 0, wh);
        this.gond = []; this.glows.push({ m: glowDisc(w, glowMat(0xff6ac8), 6.5, wx, 0.2, wz), k: 0.5 }, { m: glowDisc(w, glowMat(0xffc060), 4.6, kx, 0.2, kz), k: 0.6 });
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, sp = box(wh, 0xe8e4da, 0.06, 3, 0.06, Math.sin(a) * 1.5, Math.cos(a) * 1.5, 0); sp.rotation.z = -a;
          const g = box(wh, [0xf2c14e, 0x3a6fd0, 0x4fae6a, 0xf29ac0][k % 4], 0.5, 0.42, 0.5, Math.sin(a) * 3, Math.cos(a) * 3 - 0.3, 0); this.gond.push(g); }
        // Karussell
        mesh('cyl', 0xd0432f, kr, 0.2, kr, kx, 0.25, kz, w); mesh('cyl', 0xf2c14e, 0.14, 2.6, 0.14, kx, 1.5, kz, w);
        const roof = new T.Mesh(new T.ConeGeometry(kr + 0.25, 1.1, 12), M(0xd0432f)); roof.position.set(kx, 3.3, kz); roof.castShadow = true; w.add(roof); mesh('sph', 0xf2c14e, 0.16, 0.16, 0.16, kx, 3.95, kz, w);
        const ca = this.caro = new T.Group(); ca.position.set(kx, 0, kz); w.add(ca);
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, x = Math.sin(a) * (kr - 0.5), z = Math.cos(a) * (kr - 0.5); mesh('cyl', 0xfff8e0, 0.04, 2.4, 0.04, x, 1.55, z, ca);
          const h = box(ca, [0xfff8e0, 0x8a5cd6, 0x3a6fd0][k % 3], 0.22, 0.3, 0.6, x, 1.0, z); h.rotation.y = a + Math.PI / 2; h.userData.k = k; }
      }
      { // Möweninsel
        const I = ISLE, cx = (I.x0 + I.x1) / 2, cz = (I.z0 + I.z1) / 2, b = I.bar, bx = (b[0] + b[2]) / 2, bz = (b[1] + b[3]) / 2, [lx, lz] = I.tower;
        flat(0xf3e6b8, I.x0 - 1.1, I.z0 - 0.5, I.x1 + 1.1, I.z1 + 1.1, 0.004); flat(0xe8d6a0, I.x0 - 0.3, I.z0 - 0.1, I.x1 + 0.3, I.z1 + 0.4, 0.008);
        for (const [x, z, r] of [[I.x0 - 0.6, cz, 1.6], [I.x1 + 0.6, cz + 1, 1.8], [cx - 2, I.z1 + 0.7, 2.2], [cx + 3, I.z1 + 0.5, 1.7]]) mesh('cyl', 0xf3e6b8, r, 0.02, r, x, 0.0, z, w).castShadow = false;
        PALMS.forEach(([x, z], i) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.z = (i % 2 ? 1 : -1) * 0.09; w.add(g);
          for (let k = 0; k < 5; k++) mesh('cyl', k % 2 ? 0x8a6a48 : 0x7a5a3c, 0.17 - k * 0.012, 0.62, 0.17 - k * 0.012, 0, 0.3 + k * 0.6, 0, g);
          for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + i, l = box(g, k % 2 ? 0x3f9a48 : 0x2f7f3c, 0.42, 0.05, 1.7, Math.sin(a) * 0.8, 3.08, Math.cos(a) * 0.8); l.rotation.y = a; l.rotation.x = 0.42; }
          mesh('sph', 0x6a4a2a, 0.14, 0.14, 0.14, 0.12, 2.95, 0.1, g); mesh('sph', 0x6a4a2a, 0.14, 0.14, 0.14, -0.13, 2.9, -0.05, g); });
        // Strandbar
        box(w, 0x8a6a48, b[2] - b[0], 1.05, b[3] - b[1], bx, 0.52, bz); box(w, 0xfff8e0, b[2] - b[0] + 0.3, 0.08, b[3] - b[1] + 0.3, bx, 1.09, bz);
        for (const dx of [-1, 1]) for (const dz of [-1, 1]) box(w, 0x6a5038, 0.12, 2.5, 0.12, bx + dx * ((b[2] - b[0]) / 2 - 0.1), 1.25, bz + dz * ((b[3] - b[1]) / 2 - 0.1));
        const rf = box(w, 0xd9b46a, b[2] - b[0] + 1.0, 0.16, b[3] - b[1] + 1.1, bx, 2.6, bz); rf.rotation.x = 0.12; box(w, 0xc79a4e, b[2] - b[0] + 0.6, 0.14, b[3] - b[1] + 0.6, bx, 2.76, bz);
        for (let i = 0; i < 3; i++) { mesh('cyl', 0xf6f1e4, 0.2, 0.06, 0.2, b[0] + 0.6 + i * 1.1, 0.62, b[3] + 0.75, w); box(w, 0x6a5038, 0.07, 0.6, 0.07, b[0] + 0.6 + i * 1.1, 0.3, b[3] + 0.75); mesh('cyl', [0xff6f91, 0x39c1c1, 0xf2c14e][i], 0.07, 0.2, 0.07, b[0] + 0.7 + i * 1.0, 1.23, bz + 0.3, w); }
        const bm = marker('🍹', '#fff8e0', '#14181c'); bm.position.set(bx, 3.6, bz); w.add(bm);
        // Leuchtturm
        mesh('cyl', 0x8e8a80, 1.05, 0.3, 1.05, lx, 0.15, lz, w); for (let k = 0; k < 5; k++) mesh('cyl', k % 2 ? 0xd0432f : 0xf6f1e4, 0.82 - k * 0.07, 1.0, 0.82 - k * 0.07, lx, 0.8 + k, lz, w);
        mesh('cyl', 0x23262b, 0.7, 0.1, 0.7, lx, 5.35, lz, w); this.beacon = mesh('cyl', new T.MeshBasicMaterial({ color: 0xfff3a0 }), 0.36, 0.6, 0.36, lx, 5.7, lz, w); this.beacon.castShadow = false; { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: 0xfff0a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); sp.position.set(lx, 5.7, lz); sp.scale.setScalar(5); w.add(sp); this.glows.push({ m: sp, k: 0.9, fl: 1.4 }); } mesh('cyl', 0xd0432f, 0.55, 0.3, 0.02, lx, 6.15, lz, w); box(w, 0x4a3a2a, 0.4, 0.8, 0.08, lx, 0.7, lz - 0.83);
        // Liegen, Feuerstelle, Ruderboot
        for (const [x, z, c] of [[5.2, 49.6, 0x39c1c1], [6.6, 49.9, 0xff8a3c]]) { box(w, c, 0.7, 0.1, 1.6, x, 0.22, z); box(w, 0xfff8e0, 0.7, 0.1, 0.5, x, 0.36, z - 0.7).rotation.x = -0.5; }
        for (let k = 0; k < 6; k++) mesh('sph', 0x8e8a80, 0.16, 0.12, 0.16, 10.4 + Math.sin(k) * 0.42, 0.08, 48.9 + Math.cos(k) * 0.42, w); box(w, 0x5a3a22, 0.5, 0.1, 0.12, 10.4, 0.12, 48.9).rotation.y = 0.7; box(w, 0x5a3a22, 0.5, 0.1, 0.12, 10.4, 0.14, 48.9).rotation.y = -0.7;
        this.fire = mesh('sph', new T.MeshBasicMaterial({ color: 0xff9a3c }), 0.16, 0.26, 0.16, 10.4, 0.3, 48.9, w); this.fire.castShadow = false; this.glows.push({ m: glowDisc(w, glowMat(0xff8a30), 2.8, 10.4, 0.05, 48.9), k: 0.85, fl: 9 });
      }
      UMBRELLAS.forEach(([x, z], i) => { const c = [0xd0432f, 0x2f80c4, 0xf2c14e, 0x39c16c, 0xff6f91, 0xf08a3c][i];
        box(w, 0xf6f1e4, 0.08, 2.1, 0.08, x, 1.05, z); const u = mesh('cyl', c, 1.25, 0.16, 1.25, x, 2.1, z, w); u.rotation.z = 0.08; mesh('sph', 0xf6f1e4, 0.1, 0.1, 0.1, x, 2.25, z, w);
        box(w, [0x39c1c1, 0xfff8e0, 0xff8a3c][i % 3], 0.7, 0.04, 1.5, x + 0.9, 0.03, z + 0.3).castShadow = false; });
      const [k0, k1, k2] = BBLOCKS, kx = (k0[0] + k0[2]) / 2, kz = (k0[1] + k0[3]) / 2;
      box(w, 0xf6f1e4, k0[2] - k0[0], 1.9, k0[3] - k0[1], kx, 0.95, kz); const ka = box(w, 0x2f80c4, k0[2] - k0[0] + 0.4, 0.1, 1.3, kx, 2.0, k0[3] + 0.4); ka.rotation.x = 0.2; for (let i = 0; i < 4; i++) box(w, 0xfff8e0, 0.5, 0.11, 1.3, k0[0] + 0.45 + i * 1.05, 2.003, k0[3] + 0.4).rotation.x = 0.2;
      box(w, 0x14181c, k0[2] - k0[0] - 0.8, 0.7, 0.06, kx, 1.25, k0[3] + 0.02); box(w, 0x8a6a48, k0[2] - k0[0] - 0.4, 0.1, 0.4, kx, 0.9, k0[3] + 0.2); const km = marker('🍦', '#fff8e0', '#14181c'); km.position.set(kx, 3, kz); w.add(km);
      const tx = (k1[0] + k1[2]) / 2, tz = (k1[1] + k1[3]) / 2; for (const dx of [-0.55, 0.55]) for (const dz of [-0.55, 0.55]) box(w, 0xf6f1e4, 0.1, 2.2, 0.1, tx + dx, 1.1, tz + dz); box(w, 0xd0432f, 1.4, 0.12, 1.4, tx, 2.2, tz); box(w, 0xf6f1e4, 1.5, 0.1, 1.5, tx, 3.3, tz); for (const dx of [-0.6, 0.6]) box(w, 0xf6f1e4, 0.08, 1.1, 0.08, tx + dx, 2.75, tz - 0.6);
      box(w, 0x8e8a80, k2[2] - k2[0], 0.5, 0.08, (k2[0] + k2[2]) / 2, 0.25, (k2[1] + k2[3]) / 2);
      for (const [x, z] of [[-7, 26.5], [-5, 26.5]]) box(w, 0xf6f1e4, 0.08, 1.6, 0.08, x, 0.8, z); box(w, 0xfff8e0, 2, 0.6, 0.03, -6, 1.3, 26.5); mesh('sph', 0xf6f1e4, 0.2, 0.2, 0.2, -4.2, 0.2, 27.4, w);
      for (const [x, z] of [[-18, 23.2], [-9, 23.3], [9, 23.2], [19, 23.4], [B.x1 + 2.4, 27], [B.x1 + 2.2, 32]]) tree(w, x, z, 0.9);
    }
    for (const x of [-24.5, -23.6, 19.5]) tree(w, x, 14 + (x % 3) * 2, 1);
    // Zimmer
    const R = ROOM;
    flat(0xc79a62, R.x0, R.z0, R.x1, R.z1, 0.02);
    for (let x = R.x0 + 0.8; x < R.x1; x += 0.8) box(w, 0xb3854f, 0.03, 0.02, 6, x, 0.025, -3).castShadow = false;
    box(w, 0xe7ddc8, 8.4, 2.8, 0.2, 0, 1.4, R.z0 - 0.1);                    // Rückwand
    box(w, 0xddd2bb, 0.2, 2.8, 6, R.x0 - 0.1, 1.4, -3); box(w, 0xddd2bb, 0.2, 2.8, 1.4, R.x1 + 0.1, 1.4, -5.3); box(w, 0xddd2bb, 0.2, 2.8, 3.1, R.x1 + 0.1, 1.4, -1.55);
    this.plug = box(w, 0xddd2bb, 0.2, 2.8, 1.5, R.x1 + 0.1, 1.4, -3.85);
    for (const s of [-1, 1]) box(w, 0xcfc4ad, 4 - R.door, 0.4, 0.2, s * (R.door + (4 - R.door) / 2), 0.2, 0.02);
    box(w, 0x7a5a3c, 0.12, 0.5, 0.26, -R.door, 0.25, 0.02); box(w, 0x7a5a3c, 0.12, 0.5, 0.26, R.door, 0.25, 0.02);
    const win = box(w, new T.MeshLambertMaterial({ color: 0xa9d6ec, emissive: 0x88bbdd, emissiveIntensity: 0.25 }), 1.8, 1.0, 0.06, 2.0, 1.8, R.z0 + 0.02);
    win.castShadow = false; box(w, 0xf4efe2, 2.0, 0.08, 0.14, 2.0, 1.26, R.z0 + 0.05);
    box(w, 0x9b4a3f, 2.4, 0.02, 1.5, 0.2, 0.03, -2.2).castShadow = false;   // Teppich
    box(w, 0x8a6a48, 4.6, 0.08, 0.5, -1.0, 2.2, R.z0 + 0.25);               // Wandbrett über den Töpfen
    [[0xd9603b, 0.12, 0.34], [0x4f78b8, 0.1, 0.4], [0xe2b33a, 0.12, 0.3], [0x3fa7a0, 0.1, 0.36]].forEach(([c, bw, bh], k) => box(w, c, bw, bh, 0.3, -3.0 + k * 0.14, 2.24 + bh / 2, R.z0 + 0.25));
    for (const [x, c] of [[-1.9, 0xb5d9a0], [-1.5, 0xe8c98a], [0.6, 0xd9a0c8]]) { mesh('cyl', c, 0.1, 0.24, 0.1, x, 2.36, R.z0 + 0.25, w); mesh('cyl', 0x8a6a48, 0.105, 0.04, 0.105, x, 2.5, R.z0 + 0.25, w); }
    mesh('cyl', 0xb5623c, 0.12, 0.16, 0.12, -0.4, 2.32, R.z0 + 0.25, w); mesh('sph', 0x4f9a4a, 0.13, 0.2, 0.13, -0.4, 2.52, R.z0 + 0.25, w);
    for (const [x, c, c2] of [[-3.64, 0x2f5a7a, 0xffd23f], [3.52, 0x7a2f5a, 0x8fd06a]]) { box(w, 0xf4efe2, 0.64, 0.84, 0.03, x, 1.5, R.z0 + 0.02).castShadow = false; box(w, c, 0.56, 0.76, 0.03, x, 1.5, R.z0 + 0.035).castShadow = false; mesh('sph', c2, 0.17, 0.17, 0.02, x, 1.58, R.z0 + 0.05, w).castShadow = false; }
    for (const x of [1.0, 3.0]) box(w, 0xd9603b, 0.26, 1.16, 0.08, x, 1.78, R.z0 + 0.08).castShadow = false;
    box(w, 0x6a5038, 2.3, 0.06, 0.1, 2.0, 2.4, R.z0 + 0.08).castShadow = false;
    const ck = mesh('cyl', 0xf4efe2, 0.2, 0.04, 0.2, 3.55, 2.35, R.z0 + 0.04, w); ck.rotation.x = Math.PI / 2; ck.castShadow = false;
    box(w, 0x14181c, 0.03, 0.15, 0.02, 3.55, 2.41, R.z0 + 0.07).castShadow = false; box(w, 0x14181c, 0.1, 0.03, 0.02, 3.6, 2.35, R.z0 + 0.07).castShadow = false;
    box(w, 0x6f8f5a, 1.3, 0.02, 0.6, 0, 0.012, 0.75).castShadow = false; box(w, 0x86a86e, 1.1, 0.02, 0.4, 0, 0.016, 0.75).castShadow = false; // Fußmatte
    mesh('cyl', 0x30343a, 0.05, 0.2, 0.05, BED[0] - 0.8, 0.9, BED[1] - 0.85, w);
    this.bedLamp = mesh('sph', new T.MeshLambertMaterial({ color: 0xfff2c0, emissive: 0xffc860, emissiveIntensity: 0 }), 0.14, 0.14, 0.14, BED[0] - 0.8, 1.08, BED[1] - 0.85, w); this.bedLamp.castShadow = false;
    this.bedGlow = mesh('cyl', glowMat(0xffc670), 2.6, 0.01, 2.6, BED[0] - 0.4, 0.05, BED[1], w); this.bedGlow.castShadow = this.bedGlow.receiveShadow = false;
    // Straße: Zebrastreifen, Gullys, Hydrant, Briefkasten
    for (let x = -1.2; x <= 1.21; x += 0.6) box(w, 0xf2f0ea, 0.34, 0.02, STREET.roadZ1 - STREET.roadZ0 - 0.5, x, -0.012, (STREET.roadZ0 + STREET.roadZ1) / 2).castShadow = false;
    for (const [x, z] of [[-9, 4.3], [12.5, 6.6], [-17, 6.2]]) { mesh('cyl', 0x34373e, 0.42, 0.02, 0.42, x, -0.048, z, w).castShadow = false; mesh('cyl', 0x4a4d55, 0.3, 0.022, 0.3, x, -0.047, z, w).castShadow = false; }
    mesh('cyl', 0xd9342b, 0.13, 0.5, 0.13, 9.2, 0.25, 0.2, w); mesh('sph', 0xd9342b, 0.15, 0.12, 0.15, 9.2, 0.52, 0.2, w); box(w, 0xd9342b, 0.4, 0.1, 0.1, 9.2, 0.34, 0.2);
    box(w, 0xe2b33a, 0.5, 0.6, 0.3, -5.4, 0.9, 0.16); box(w, 0x30343a, 0.08, 0.6, 0.08, -5.4, 0.3, 0.16); box(w, 0x14181c, 0.3, 0.04, 0.02, -5.4, 1.0, 0.32).castShadow = false;
    // Spüle
    box(w, 0xe9e4d8, 1.6, 0.9, 1.1, SINK[0], 0.45, SINK[1] - 0.05); box(w, 0x9aa7b0, 0.9, 0.06, 0.7, SINK[0], 0.92, SINK[1] - 0.05);
    mesh('cyl', 0xc9d2d8, 0.04, 0.4, 0.04, SINK[0], 1.1, SINK[1] - 0.45, w);
    this.can = new T.Group(); this.can.position.set(SINK[0] - 0.5, 0.92, SINK[1] + 0.2); w.add(this.can);
    mesh('cyl', 0x3f8fd0, 0.14, 0.26, 0.14, 0, 0.13, 0, this.can); box(this.can, 0x3f8fd0, 0.3, 0.04, 0.04, 0.2, 0.2, 0);
    // Packtisch
    box(w, 0x8a6a48, 1.4, 0.08, 1.5, TABLE[0], 0.8, TABLE[1]);
    for (const [a, b] of [[-0.6, -0.65], [0.6, -0.65], [-0.6, 0.65], [0.6, 0.65]]) box(w, 0x6a5038, 0.1, 0.8, 0.1, TABLE[0] + a, 0.4, TABLE[1] + b);
    box(w, 0x2f3238, 0.4, 0.06, 0.4, TABLE[0], 0.87, TABLE[1] - 0.3); box(w, 0xd8dde2, 0.3, 0.02, 0.3, TABLE[0], 0.91, TABLE[1] - 0.3);
    this.pile = mesh('sph', 0x8fd060, 0.2, 0.1, 0.2, TABLE[0] - 0.1, 0.9, TABLE[1] + 0.3, w);
    this.bagPile = new T.Group(); this.bagPile.position.set(TABLE[0] + 0.3, 0.86, TABLE[1] + 0.15); w.add(this.bagPile);
    // Bett
    box(w, 0x6a5038, 2.0, 0.3, 1.7, BED[0], 0.2, BED[1]); box(w, 0x4f78b8, 1.9, 0.2, 1.2, BED[0], 0.42, BED[1] + 0.2);
    box(w, 0xf2f0ea, 1.3, 0.16, 0.4, BED[0], 0.45, BED[1] - 0.6); box(w, 0x6a5038, 2.0, 0.8, 0.12, BED[0], 0.4, BED[1] - 0.85);
    // Nachbarhäuser
    const H = [[-22.8, -19, 0xd9a273, 0x8a4a3a, 3.2], [-19, -12, 0xb9c7d0, 0x4f5a66, 3.8], [-12, -4.2, 0xe6d59a, 0x7a5a3c, 3.0], [4.2, 11, 0xcfa3a3, 0x6a3f3f, 3.6], [11, 18, 0xa9c9a0, 0x4a6a4a, 3.1], [21.2, 26, 0xd0c1e0, 0x5a4a6a, 3.9]];
    for (const h of H) house(w, ...h);
    // Weststadt: Häuserzeile, Marktplatz, Stadtwald
    { const cols = [[0xcfd8c0, 0x5a6a4a], [0xe0b48a, 0x7a3f2f], [0xb9c7d0, 0x3f4f66], [0xe6d59a, 0x6a4a3a], [0xd9a2a2, 0x5a3a4a], [0xa9c9c0, 0x3f6a6a], [0xd9c1a0, 0x8a4a3a]];
      cols.forEach(([c, r], i) => house(w, -75 + i * 7, -68 + i * 7, c, r, 3 + (i * 7 % 5) * 0.28));
      box(w, hedgeM, 0.7, 0.9, 11.4, -72.8, 0.45, 5.2);
      const P = PLAZA, [fx, fz, fr] = P.fountain;
      flat(0xd8cfbb, P.x0, STREET.z1 + 0.3, P.x1, P.z1 + 0.4, 0.004);
      for (let x = P.x0 + 2.5; x < P.x1; x += 2.5) box(w, 0xc4baa4, 0.07, 0.02, P.z1 - STREET.z1, x, 0.008, (P.z1 + STREET.z1) / 2 + 0.3).castShadow = false;
      for (let z = STREET.z1 + 2.5; z < P.z1; z += 2.5) box(w, 0xc4baa4, P.x1 - P.x0, 0.02, 0.07, (P.x0 + P.x1) / 2, 0.008, z).castShadow = false;
      mesh('cyl', 0xb9b4a8, fr, 0.5, fr, fx, 0.25, fz, w); this.fount = mesh('cyl', new T.MeshLambertMaterial({ color: 0x4f9fd8, emissive: 0x123a5a, emissiveIntensity: 0.35 }), fr - 0.25, 0.06, fr - 0.25, fx, 0.5, fz, w); this.fount.castShadow = false;
      mesh('cyl', 0xcfc7b0, 0.28, 1.3, 0.28, fx, 0.9, fz, w); mesh('cyl', 0xb9b4a8, 0.7, 0.12, 0.7, fx, 1.5, fz, w); mesh('sph', 0x7fc4ea, 0.3, 0.3, 0.3, fx, 1.75, fz, w);
      STALLS.forEach(([x0, z0, x1, z1], i) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, c = [0xd0432f, 0x2f80c4, 0x39c16c][i];
        box(w, 0x8a6a48, x1 - x0, 0.9, z1 - z0, cx, 0.45, cz); for (const sx of [x0 + 0.1, x1 - 0.1]) for (const sz of [z0 + 0.1, z1 - 0.1]) box(w, 0x6a5038, 0.1, 2.1, 0.1, sx, 1.05, sz);
        const aw = box(w, c, x1 - x0 + 0.5, 0.1, z1 - z0 + 0.7, cx, 2.15, cz + 0.1); aw.rotation.x = 0.16; for (let k = 0; k < 3; k++) box(w, 0xfff8e0, (x1 - x0 + 0.5) / 7, 0.11, z1 - z0 + 0.7, x0 + 0.25 + (k * 2 + 1.5) * (x1 - x0) / 7, 2.152, cz + 0.1).rotation.x = 0.16;
        for (let k = 0; k < 7; k++) mesh('sph', [0xf2c14e, 0xd0432f, 0x6fcf4a, 0xff8a3c][(k + i) % 4], 0.15, 0.15, 0.15, x0 + 0.35 + k * (x1 - x0 - 0.7) / 6, 0.98, cz + (k % 2 ? 0.25 : -0.2), w); });
      for (const x of [P.x0 + 4, P.x0 + 10.5, P.x1 - 4]) { box(w, 0x7a5a3c, 1.6, 0.1, 0.45, x, 0.45, P.z1 + 0.75); box(w, 0x7a5a3c, 1.6, 0.4, 0.08, x, 0.7, P.z1 + 0.97); }
      box(w, hedgeM, P.x1 - P.x0 + 1, 0.7, 0.6, (P.x0 + P.x1) / 2, 0.35, P.z1 + 1.5); box(w, hedgeM, 0.6, 0.7, P.z1 - STREET.z1 + 0.2, P.x1 + 0.5, 0.35, (P.z1 + STREET.z1) / 2 + 0.8);
      for (const [x, z] of [[P.x0 + 1.2, P.z1 + 3], [P.x0 + 8, P.z1 + 3.6], [P.x1 - 7, P.z1 + 3.2], [P.x1 - 1, P.z1 + 3.8]]) tree(w, x, z, 1.1);
      for (const x of [P.x0 + 0.8, P.x1 - 0.8]) for (const z of [STREET.z1 + 1.2, P.z1 - 0.8]) { box(w, 0x23262b, 0.12, 2.6, 0.12, x, 1.3, z); mesh('sph', 0xfff3c4, 0.22, 0.22, 0.22, x, 2.7, z, w); }
      const W = WOODS, [lx, lz, lr] = W.lake;
      flat(0x5c9650, W.x0 - 0.8, STREET.z1 + 0.3, W.x1, W.z1 + 0.8, 0.0);
      flat(0xc7b08a, -59, STREET.z1, -57.6, 18, 0.01); flat(0xc7b08a, -59, 17, -55.4, 18.2, 0.01);
      const lk = mesh('cyl', this.fount.material, lr, 0.06, lr, lx, 0.0, lz, w); lk.castShadow = false; mesh('cyl', 0xd9c9a0, lr + 0.35, 0.04, lr + 0.35, lx, -0.012, lz, w).castShadow = false;
      box(w, 0x8a6a48, 0.9, 0.12, 2.6, lx + lr - 0.4, 0.12, lz); for (const dz of [-1.1, 1.1]) box(w, 0x6a5038, 0.12, 0.5, 0.12, lx + lr - 1.2, 0, lz + dz);
      for (let k = 0; k < 9; k++) { const a = k * 0.7 + 2.2; box(w, 0x6f9a3a, 0.05, 0.6 + (k % 3) * 0.15, 0.05, lx + Math.cos(a) * (lr - 0.2), 0.3, lz + Math.sin(a) * (lr - 0.2)); }
      WOOD_TREES.forEach(([x, z], i) => tree(w, x, z, 0.95 + (i % 4) * 0.13));
      for (let i = 0; i < 9; i++) tree(w, W.x0 - 2.2 - (i % 2) * 1.2, STREET.z1 + 2 + i * 2.5, 1.2);
      for (let i = 0; i < 9; i++) tree(w, W.x0 + 1 + i * 3, W.z1 + 2.3 + (i % 2) * 1.1, 1.25);
      const [hx0, hz0, hx1, hz1] = W.hut, hx = (hx0 + hx1) / 2, hz = (hz0 + hz1) / 2;
      box(w, 0x7a5a3c, hx1 - hx0, 1.7, hz1 - hz0, hx, 0.85, hz); const r1 = box(w, 0x4a3426, hx1 - hx0 + 0.5, 0.14, (hz1 - hz0) / 2 + 0.5, hx, 2.05, hz - 0.62); r1.rotation.x = -0.5; const r2 = box(w, 0x4a3426, hx1 - hx0 + 0.5, 0.14, (hz1 - hz0) / 2 + 0.5, hx, 2.05, hz + 0.62); r2.rotation.x = 0.5;
      box(w, 0x3a2a22, 0.7, 1.2, 0.06, hx + 0.4, 0.6, hz1 + 0.02); box(w, 0xffe9a0, 0.5, 0.4, 0.06, hx - 0.8, 1.05, hz1 + 0.02);
      const [cx, cz] = W.fire; for (let k = 0; k < 7; k++) mesh('sph', 0x8e8a80, 0.16, 0.12, 0.16, cx + Math.cos(k * 0.9) * 0.45, 0.06, cz + Math.sin(k * 0.9) * 0.45, w);
      this.fire = mesh('sph', new T.MeshBasicMaterial({ color: 0xff8a3c }), 0.22, 0.34, 0.22, cx, 0.24, cz, w); this.fire.castShadow = false; this.glows.push({ m: glowDisc(w, glowMat(0xff8a30), 3.2, cx, 0.05, cz), k: 0.85, fl: 8 });
      for (const [x, z, r] of [[cx - 1.5, cz + 0.4, 0.4], [cx + 1.3, cz + 1.0, -0.5]]) { const l = mesh('cyl', 0x6a5038, 0.2, 1.3, 0.2, x, 0.2, z, w); l.rotation.z = Math.PI / 2; l.rotation.y = r; }
    }
    // Hafen
    const HB = HARBOR;
    flat(0x8d9299, HB.x0, -0.2, HB.x1 + 0.8, HB.z1 + 0.8, 0.016);
    for (let x = HB.x0 + 3; x < HB.x1; x += 3) box(w, 0x7b8087, 0.05, 0.02, HB.z1, x, 0.022, HB.z1 / 2).castShadow = false;
    box(w, 0xf2c544, HB.x1 - HB.x0, 0.02, 0.25, (HB.x0 + HB.x1) / 2, 0.024, HB.z1 + 0.5).castShadow = false;
    this.sea = flat(worldUV(new T.MeshLambertMaterial({ color: 0x3f97d2, emissive: 0x123a5a, emissiveIntensity: 0.3, map: tex('water') })), HB.x0 - 4, HB.z1 + 0.8, 64, 40, -0.25);
    flat(this.sea.material, HB.x1 + 0.8, -16, 64, HB.z1 + 0.8, -0.25);
    const CC = [0xd9603b, 0x3fa7a0, 0xe2b33a, 0x4f78b8, 0x8a4fd0, 0x5c9a4a];
    HBLOCKS.slice(0, 4).forEach((b, i) => {
      const wd = b[2] - b[0], dp = b[3] - b[1], long = wd > dp, n = Math.round((long ? dp : wd) / 2.4) || 1;
      for (let k = 0; k < n; k++) for (let l = 0; l < 1; l++) { // nur eine Lage: höhere Stapel verdecken die Figur
        const c = box(w, CC[(i * 2 + k + l) % 6], long ? wd : 2.3, 1.9, long ? 2.3 : dp, long ? (b[0] + b[2]) / 2 : b[0] + 1.2 + k * 2.4, 0.95 + l * 2.32, long ? b[1] + 1.2 + k * 2.4 : (b[1] + b[3]) / 2);
        box(c, 0x14181c, long ? 0.02 : 1.01, 0.9, long ? 1.01 : 0.02, long ? 0.5 : 0, 0, long ? 0 : 0.5).castShadow = false;
      }
    });
    for (const z of [9.5, 17.5]) box(w, 0xf2a23a, 0.7, 9, 0.7, 43.5, 4.5, z);
    box(w, 0xf2a23a, 1, 0.8, 9.5, 43.5, 9.2, 13.5); box(w, 0xf2a23a, 0.6, 0.6, 12, 43.5, 9.9, 16); box(w, 0x30343a, 0.08, 4, 0.08, 43.5, 7.6, 21.2);
    const ship = this.ship = new T.Group(); ship.position.set(34, -0.2, 37.4); w.add(ship);
    box(ship, 0x7a2f2a, 16, 2.2, 4.4, 0, 1.0, 0); box(ship, 0xf2f0ea, 4, 2.4, 3.2, -5, 3.2, 0); box(ship, 0x30343a, 0.9, 1.6, 0.9, -5.5, 5.1, 0);
    for (let k = 0; k < 4; k++) box(ship, CC[k], 2.3, 1.4, 3.4, -1 + k * 2.6, 2.8, 0);
    for (let x = HB.x0 + 2; x < HB.x1; x += 4) mesh('cyl', 0x30343a, 0.2, 0.5, 0.2, x, 0.25, HB.z1 + 0.3, w);
    house(w, 26.4, 36, 0x9aa3a8, 0x5a6a7a, 4.4); house(w, 36, 47, 0xb9856a, 0x6a4a3a, 5);
    // Laternen
    this.lamps = [];
    for (const [x, lz] of [[-66, 2.9], [-54, 2.9], [-42, 2.9], [-30, 2.9], [-18, 2.9], [-6, 2.9], [6, 2.9], [18, 2.9], [-7, 16.6], [0.2, 20.2], [11.5, 13.6]]) {
      mesh('cyl', 0x30343a, 0.06, 3, 0.06, x, 1.5, lz, w); this.addLamp(x, lz);
    }
    buildNorth(this);
    // Bank + Mülltonne
    box(w, 0x7a5a3c, 1.6, 0.1, 0.45, -11, 0.45, STREET.z1 + 0.05); box(w, 0x7a5a3c, 1.6, 0.4, 0.08, -11, 0.7, STREET.z1 + 0.28);
    mesh('cyl', 0x3a6a4a, 0.28, 0.8, 0.28, 12, 0.4, 0.5, w);
  }

  potView(i) {
    const g = new T.Group(); g.position.set(potPos(i)[0], 0, potPos(i)[1]); this.sc.add(g);
    if (i >= 100) { box(g, 0x8a6a45, 1.3, 0.3, 1.3, 0, 0.15, 0); box(g, 0x4a3626, 1.14, 0.06, 1.14, 0, 0.3, 0).castShadow = false; for (const [x, z] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]]) box(g, 0x6e5234, 0.12, 0.42, 0.12, x, 0.21, z); }
    g.add(clayPot());
    g.soil = mesh('cyl', new T.MeshLambertMaterial({ color: 0x5a3f2a }), 0.38, 0.04, 0.38, 0, 0.52, 0, g);
    g.plant = new T.Group(); g.plant.position.y = 0.54; g.add(g.plant);
    const bar = new T.Group(); bar.position.set(0, 0.16, 0.56); bar.rotation.x = -(Math.PI / 2 - EL); g.add(bar);
    const bm = (c, w, z) => { const m = new T.Mesh(GEO.box, new T.MeshBasicMaterial({ color: c })); m.scale.set(w, 0.1, 0.01); m.position.z = z; bar.add(m); return m; };
    bm(0x14181c, 0.78, 0); g.fill = bm(0x4fb4ff, 0.7, 0.01); g.bar = bar;
    g.mark = marker('✂', '#ffd23f', '#3a2a00'); g.mark.position.y = 2.1; g.add(g.mark);
    g.bug = marker('!', '#ff5a4f'); g.bug.position.y = 2.1; g.add(g.bug);
    g.bugs = new T.Group(); g.bugs.position.y = 1.0; g.add(g.bugs);
    for (let k = 0; k < 5; k++) mesh('sph', 0x2a1f1a, 0.05, 0.04, 0.05, Math.sin(k * 1.3) * 0.34, (k % 3) * 0.22, Math.cos(k * 1.3) * 0.34, g.bugs).castShadow = false;
    g.sign = box(g, 0xf2f0ea, 0.16, 0.2, 0.03, 0.3, 0.68, 0.22); box(g.sign, 0x39c16c, 0.6, 0.5, 1.2, 0, 0, 0.2).castShadow = false;
    g.strain = null;
    return g;
  }
  buildPlant(g, k) {
    g.plant.clear(); g.strain = k;
    if (!k) return;
    const st = STRAINS[k];
    g.leafM = new T.MeshLambertMaterial({ color: st.col, side: T.DoubleSide });
    const form = st.form || 'cola', shroom = form === 'shroom';
    g.leaves = [];
    if (shroom) {   // Pilzkultur: Substrat und kleine Stifte statt Stängel und Blättern
      for (const [x, z, r] of [[0, 0, 0.2], [0.14, 0.1, 0.12], [-0.13, -0.1, 0.13]]) mesh('sph', 0x5a4030, r, 0.06, r, x, 0.03, z, g.plant);
      for (const [x, z] of [[0.1, -0.12], [-0.16, 0.08], [0.02, 0.17], [0.2, 0.02]]) { mesh('cyl', 0xf3ead8, 0.014, 0.12, 0.014, x, 0.08, z, g.plant); mesh('sph', 0xd9c9a0, 0.03, 0.022, 0.03, x, 0.15, z, g.plant); }
    } else { const stem = mesh('cyl', 0x4f7a34, 0.035, 1.2, 0.035, 0, 0.6, 0, g.plant); stem.geometry = STEM; }
    for (let l = 0; l < (shroom ? 0 : 5); l++) for (let a = 0; a < 4; a++) {
      const ang = a * 1.571 + l * 0.8, y = 0.2 + l * 0.24, sc = 0.52 - l * 0.065;
      const leaf = new T.Mesh(LEAF, g.leafM); leaf.castShadow = true; leaf.receiveShadow = true;
      leaf.position.set(Math.sin(ang) * 0.03, y, Math.cos(ang) * 0.03); leaf.scale.set(sc, sc, sc);
      leaf.rotation.order = 'YXZ'; leaf.rotation.y = ang; leaf.tilt = 1.02 - l * 0.09; leaf.rotation.x = leaf.tilt; leaf.l = l; leaf.ph = a + l * 1.7;
      g.plant.add(leaf); g.leaves.push(leaf);
    }
    g.buds = [];
    const bm = new T.MeshLambertMaterial({ color: st.bud, emissive: st.bud, emissiveIntensity: 0.15 });
    // Frucht je Sorte: Blütenstand mit Härchen, Pilz, Blüte oder Schote (Gruppe wird in update skaliert)
    const hair = new T.MeshLambertMaterial({ color: 0xe8842a }), white = new T.MeshLambertMaterial({ color: 0xfff6e6 });
    const P = shroom ? [[0, 0.04, 0, 0.13], [0.2, 0.04, 0.1, 0.09], [-0.18, 0.04, -0.08, 0.1], [0.05, 0.04, -0.2, 0.08], [-0.1, 0.04, 0.2, 0.075]]
      : [[0, 1.28, 0, 0.13], [0.16, 1.0, 0.1, 0.09], [-0.15, 0.95, -0.08, 0.09], [0.05, 0.75, -0.18, 0.08], [-0.1, 0.7, 0.17, 0.08]];
    P.forEach(([x, y, z, s], n) => {
      const b = new T.Group(); b.position.set(x, y, z); b.bs = s; b.material = bm; b.scale.set(s, s * 1.5, s); g.plant.add(b); g.buds.push(b);
      if (shroom) {
        mesh('cyl', white, 0.3, 1.7, 0.3, 0, 0.85, 0, b); mesh('sph', bm, 1.15, 0.6, 1.15, 0, 1.8, 0, b); mesh('cyl', white, 1.0, 0.08, 1.0, 0, 1.68, 0, b);
        for (let i = 0; i < 5; i++) { const a = i * 1.257 + n; mesh('sph', white, 0.17, 0.08, 0.17, Math.sin(a) * 0.6, 2.2 - (i % 2) * 0.08, Math.cos(a) * 0.6, b); }
      } else if (form === 'pod') {
        b.rotation.z = (n % 2 ? 1 : -1) * 0.35; mesh('sph', 0x3f7a2a, 0.34, 0.2, 0.34, 0, 0.1, 0, b);
        mesh('cone', bm, 0.42, 2.0, 0.42, 0, -0.95, 0, b).rotation.x = Math.PI; mesh('sph', bm, 0.42, 0.3, 0.42, 0, 0.02, 0, b);
      } else if (form === 'bloom') {
        for (let i = 0; i < 6; i++) { const a = i * 1.047; const p = mesh('sph', bm, 0.6, 0.12, 0.34, Math.sin(a) * 0.62, 0.05, Math.cos(a) * 0.62, b); p.rotation.y = a + 1.571; }
        mesh('sph', 0xf2c544, 0.36, 0.26, 0.36, 0, 0.1, 0, b);
      } else {
        mesh('sph', bm, 0.8, 1, 0.8, 0, 0, 0, b);
        for (let i = 0; i < 6; i++) { const a = i * 1.047 + n, yy = -0.55 + (i % 3) * 0.5; mesh('sph', bm, 0.48, 0.42, 0.48, Math.sin(a) * 0.55, yy, Math.cos(a) * 0.55, b); mesh('sph', hair, 0.13, 0.2, 0.13, Math.sin(a + 0.5) * 0.78, yy + 0.25, Math.cos(a + 0.5) * 0.78, b); }
        mesh('cone', 0x4f7a34, 0.5, 0.5, 0.5, 0, -1.05, 0, b).rotation.x = Math.PI;
      }
    });
  }

  npcView(id) {
    let n = this.npcs.get(id);
    if (!n) {
      n = figure(PEOPLE.find((p) => p.id === id).look, false, PEOPLE.findIndex((p) => p.id === id) * 7 + 3, id);
      n.q = marker('?', '#8f96a3'); n.q.position.y = 2.25; n.add(n.q);
      n.e = marker('€', '#39c16c'); n.e.position.y = 2.25; n.add(n.e);
      n.lx = null;
      this.sc.add(n); this.npcs.set(id, n);
    }
    return n;
  }

  resize() {
    const w = innerWidth, h = innerHeight, a = w / h;
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.maxPr ?? 2));
    this.r.setSize(w, h, false);
    const hh = Math.max(6.2, 4.5 / a), c = this.cam;
    c.left = -hh * a; c.right = hh * a; c.top = hh; c.bottom = -hh;
    c.updateProjectionMatrix();
    this.hh = hh; CROWD.w = hh * a + 2.2; CROWD.d = hh / Math.sin(EL) + 3;
    if (this.sun) { const s = this.sun.shadow.camera, k = Math.min(17, hh * a + 4); s.left = -k; s.right = k; s.updateProjectionMatrix(); }
  }
  // Grafikstufe senken, wenn das Gerät nicht hinterherkommt: 2 → 1.5 → 1 (ohne weiche Schatten)
  lower() {
    const pr = this.maxPr ?? 2;
    if (pr <= 1) return false;
    this.maxPr = pr > 1.5 ? 1.5 : 1;
    if (this.maxPr === 1) { this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.resize();
    return true;
  }
  // Rückmeldung zu Ereignissen aus der Simulation (Partikel, Nachfedern, Kamera)
  on(e) {
    const p = this.sim.p, fx = this.fx, fxp = [p.x + Math.sin(p.dir) * 0.8, 0, p.z + Math.cos(p.dir) * 0.8];
    if (e.t === 'gang' && e.punch) { fx.burst(e.x, 1.0, e.z, { n: 12, cols: [0xffd23f, 0xff7a3d, 0xffffff], spd: 2.4, up: 1.6, life: 0.35, size: 0.07 }); this.shake = Math.max(this.shake || 0, 0.25); this.player.pop(0.4); for (const f of this.raiders || []) f.pop && f.pop(0.5); }
    if (e.t === 'done') {
      this.player.pop(0.5);
      if (e.do === 'plant') fx.burst(fxp[0], 0.6, fxp[2], { n: 9, cols: [0x5a3f2a, 0x7a5a3c, 0x6dbb58], spd: 1.3, up: 2.2, life: 0.5, size: 0.06 });
      else if (e.do === 'harvest') fx.burst(fxp[0], 1.3, fxp[2], { n: 16, cols: [0x5aa84a, 0x8fd06a, 0xffd23f], spd: 1.8, up: 2.6, grav: 6, life: 0.7, size: 0.07, spread: 0.3 });
      else if (e.do === 'pack' || e.do === 'mix') fx.burst(fxp[0], 1.1, fxp[2], { n: 6, cols: [0xffffff, 0xdff3d0], spd: 0.9, up: 1.6, life: 0.4, size: 0.045 });
      else if (e.do === 'fill') fx.burst(fxp[0], 1.1, fxp[2], { n: 10, cols: [0x7fd0ff, 0xbfe8ff], spd: 1, up: 1.8, life: 0.5, size: 0.05 });
      else if (e.do === 'pest') fx.burst(fxp[0], 1.2, fxp[2], { n: 8, col: 0x2a1f1a, spd: 2, up: 2, life: 0.5, size: 0.04 });
    } else if (e.t === 'cash' && !e.runner) {
      fx.burst(e.x, 1.4, e.z, { n: 18, cols: [0xffd23f, 0xfff2a0, 0x39c16c], spd: 2.2, up: 4, grav: 10, life: 0.8, size: 0.07 });
      this.npcs.get(e.who)?.pop(1); this.zoom = 1.045;
    } else if (e.t === 'bust' || e.t === 'rob') this.shake = 1;
    else if (e.t === 'alarm' || e.t === 'thug') this.shake = 0.6;
    else if (e.t === 'pal') { const m = this.sim?.cw.pal; if (this.palF && m) { this.palF.pop(1); fx.burst(m.x, 1.9, m.z, { n: 18, cols: [0xffd23f, 0xfff3c4, 0x39c16c], spd: 2.2, up: 3.6, grav: 7, life: 0.9, size: 0.06, spread: 0.3 }); } }
    else if (e.t === 'rank' || e.t === 'quest' || e.t === 'friend' || e.t === 'turf' || e.t === 'contact') {
      fx.burst(p.x, 2.2, p.z, { n: e.t === 'contact' ? 14 : 34, cols: [0xff6f91, 0xffd23f, 0x39c16c, 0x4fb4ff, 0xb48cff], spd: 2.6, up: 4.5, grav: 7, life: 1.1, size: 0.07, spread: 0.3 });
      this.player.pop(1); if (e.t !== 'contact') this.zoom = 1.06;
    }
  }
  /** Bildschirmpunkt → Boden */
  ground(px, py) { const a = new T.Vector3(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, -1).unproject(this.cam), d = new T.Vector3(); this.cam.getWorldDirection(d); const k = -a.y / d.y; return [a.x + d.x * k, a.z + d.z * k]; }
  /** Zielring beim Antippen; null blendet ihn aus */
  tapMark(q) { if (!this.tapM) { this.tapM = new T.Mesh(new T.RingGeometry(0.3, 0.42, 32), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, depthWrite: false })); this.tapM.rotation.x = -Math.PI / 2; this.sc.add(this.tapM); } this.tapM.visible = !!q; if (q) this.tapM.position.set(q[0], 0.09, q[1]); }
  project(x, y, z) {
    const v = new T.Vector3(x, y, z).project(this.cam);
    return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
  }

  update(dt, rdt = dt) {
    CROWD.x = this.ct.x; CROWD.z = this.ct.z;
    if (this.tapM?.visible) { const k = 1 + Math.sin(this.rt * 8) * 0.12; this.tapM.scale.set(k, k, 1); }
    const sim = this.sim, s = sim.s, p = sim.p;
    this.t += dt; this.rt = (this.rt || 0) + rdt;
    if (this.wheel) { this.wheel.rotation.z = this.rt * 0.25; for (const g of this.gond) g.rotation.z = -this.wheel.rotation.z; this.caro.rotation.y = this.rt * 0.9; for (const h of this.caro.children) if (h.userData.k !== undefined) h.position.y = 1.0 + 0.18 * Math.sin(this.rt * 3 + h.userData.k * 2); }
    if (this.beacon) { const k = 0.5 + 0.5 * Math.sin(this.rt * 2.2); this.beacon.material.color.setRGB(1, 0.85 + 0.15 * k, 0.3 + 0.6 * k); this.beacon.scale.x = this.beacon.scale.z = 0.36 * (0.85 + 0.3 * k); this.fire.scale.y = 0.26 * (0.8 + 0.35 * Math.sin(this.rt * 13) * Math.sin(this.rt * 7.3)); this.fire.scale.x = this.fire.scale.z = 0.16 * (0.9 + 0.2 * Math.sin(this.rt * 9.1)); }
    // Spieler
    const pl = this.player;
    pl.position.set(p.x, 0, p.z);
    let d = p.dir - pl.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
    pl.rotation.y += d * Math.min(1, dt * 14);
    pl.anim(dt, p.moving, !!sim.busy && sim.busy.do !== 'dance', sim.busy ? DO[sim.busy.do] || sim.busy.do : (p.sit ? 'sit' : this.actP) || (s.ups.bike && sim.outside && p.moving ? 'bike' : ''));
    { const gd = this.guide, way = this.way; let show = false;
      if (gd && !sim.busy) {
        let tx = gd.x, tz = gd.z; // Weg über Haustür oder Gasse
        const zone = (x, z) => (z < -6.2 ? 2 : z < 0.25 && !ALLEYS.some((a) => Math.abs(x - a[0]) < a[1]) ? 1 : 0), zp = zone(p.x, p.z), zt = zone(tx, tz);
        if (zp !== zt) { if (zp === 1 || (zt === 1 && zp === 0)) { tx = 0; tz = 0.35; } else { const a = [...ALLEYS].sort((a, b) => Math.abs(a[0] - p.x) + Math.abs(a[0] - tx) - Math.abs(b[0] - p.x) - Math.abs(b[0] - tx))[0], up = zp === 0; const inA = Math.abs(p.x - a[0]) < 0.9; tx = a[0]; tz = up ? (inA ? -9.6 : 1.2) : (inA ? 1.4 : -9.6); } }
        const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1, far = Math.hypot(gd.x - p.x, gd.z - p.z);
        if (far > 2.6 && d > 0.5) {
          show = true; way.position.set(p.x + dx / d * 1.0, 0.09, p.z + dz / d * 1.0); way.rotation.y = Math.atan2(-dx, -dz);
          way.ch.forEach((m, i) => { const k = (this.rt * 1.4 + i / 3) % 1; m.position.z = -k * 1.1; m.material.opacity = Math.sin(k * Math.PI) * 0.95; m.scale.setScalar(0.75 + k * 0.35); });
        }
        this.wayT.visible = far > 1.5; this.wayT.position.set(gd.x, 0.07, gd.z); this.wayT.scale.setScalar(0.85 + Math.sin(this.rt * 4) * 0.15);
      } else this.wayT.visible = false;
      way.visible = show; }
    { const b = sim.busy, n = b ? HOLD[b.do] || '' : ''; pl.hold(n);
      if (n === 'can' || n === 'spray') { const h = pl.tools[n]; if (h) h.rotation.z = Math.sin(this.t * 9) * 0.12; }
      if (b && (b.do === 'water' || b.do === 'pest') && b.tg && b.tg.kind === 'pot' && (this.dripT = (this.dripT || 0) - dt) < 0) {
        this.dripT = 0.07; const q = potPos(b.tg.i), k = 0.6, x = p.x + (q[0] - p.x) * k, z = p.z + (q[1] - p.z) * k;
        this.fx.burst(x, b.do === 'water' ? 1.0 : 1.15, z, b.do === 'water' ? { n: 2, cols: [0x7fd0ff, 0xbfe8ff], spd: 0.35, up: 0.2, grav: 7, life: 0.4, size: 0.045, spread: 0.06 } : { n: 2, cols: [0xffffff, 0xe6f4ff], spd: 0.7, up: 0.4, grav: 1, life: 0.35, size: 0.04, spread: 0.1 });
      } }
    const out = sim.outside, fast = out && s.ups.bike;
    if (p.moving && (this.stepT += dt * (fast ? 1.7 : 1)) > 0.27) { this.stepT = 0; if (out) this.fx.burst(p.x, 0.06, p.z, { n: fast ? 3 : 2, col: 0xe2dccd, spd: 0.5, up: 0.7, grav: 1.6, life: 0.42, size: 0.075 }); }
    if (s.ups.bike && !this.bike) {
      const b = this.bike = new T.Group(); pl.add(b);
      for (const z of [-0.5, 0.5]) { const wh = mesh('cyl', 0x1a1a1f, 0.3, 0.06, 0.3, 0, 0.3, z, b); wh.rotation.z = Math.PI / 2; (b.wheels ||= []).push(wh); }
      box(b, 0xd9603b, 0.06, 0.06, 1.0, 0, 0.55, 0); box(b, 0xd9603b, 0.06, 0.5, 0.06, 0, 0.75, 0.45); box(b, 0x30343a, 0.5, 0.05, 0.05, 0, 1.0, 0.45); box(b, 0x30343a, 0.16, 0.05, 0.26, 0, 0.72, -0.2);
    }
    if (this.bike) { this.bike.visible = !!s.ups.bike && sim.outside && !p.sit; if (p.moving) for (const wh of this.bike.wheels) wh.rotation.x += dt * 14; }
    // Hafenbande
    sim.thugs.forEach((t, i) => {
      let f = (this.thugV ||= [])[i];
      if (!f) {
        f = this.thugV[i] = figure({ top: 0x5a1f2a, leg: 0x1a1a1f, hair: 0x1a1a1f, skin: 0xd9a57c }, true, i, 'thug');
        const C = BAL.cop, pts = [0, 0, 0], idx = [];
        for (let k = 0; k <= 14; k++) { const a = -C.half + 2 * C.half * k / 14; pts.push(Math.sin(a) * C.range, 0, Math.cos(a) * C.range); if (k) idx.push(0, k, k + 1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex(idx);
        f.cone = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xc23bd0, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }));
        f.cone.position.y = 0.07; f.cone.renderOrder = 2; f.add(f.cone);
        f.ex = marker('!', '#c23bd0'); f.ex.position.y = 2.3; f.add(f.ex);
        this.sc.add(f);
      }
      const ch = sim.rob === t;
      f.visible = t.on; f.position.set(t.x, 0, t.z); turn(f, t.dir || 0, dt); f.anim(dt, !!t.moving, false);
      f.cone.visible = t.cool <= 0 && !ch; f.ex.visible = ch; f.ex.position.y = 2.3 + Math.abs(Math.sin(this.t * 9)) * 0.15;
    });
    // Kamera
    const home = sim.atHome, tz = home ? Math.max(p.z, -3.4) : p.z;
    const ld = p.moving && !home ? 1.5 : 0, ce = 1 - Math.exp(-dt * 5);
    this.lead.x += (Math.sin(p.dir) * ld - this.lead.x) * (1 - Math.exp(-dt * 2.2));
    this.lead.z += (Math.cos(p.dir) * ld - this.lead.z) * (1 - Math.exp(-dt * 2.2));
    if (this.snap) { this.snap = false; this.ct.x = p.x; this.ct.z = tz; } this.ct.x += (p.x + this.lead.x - this.ct.x) * ce;
    this.ct.z += (tz + this.lead.z - 0.6 - this.ct.z) * ce;
    if (this.demo) { this.ct.x = Math.sin(this.rt * 0.12) * 9; this.ct.z = 5 + Math.cos(this.rt * 0.09) * 3; }
    this.shake = Math.max(0, this.shake - dt * 1.8);
    const sh = this.shake * this.shake * 0.5, sx0 = Math.sin(this.t * 61) * sh, sz0 = Math.cos(this.t * 47) * sh;
    this.cam.position.set(this.ct.x + sx0, Math.sin(EL) * 40, this.ct.z + sz0 + Math.cos(EL) * 40);
    this.cam.lookAt(this.ct.x + sx0, 0, this.ct.z + sz0);
    this.zoom += (1 - this.zoom) * (1 - Math.exp(-dt * 5));
    const zk = this.zoom + (sim.chase ? 0.0 : 0);
    if (Math.abs(this.cam.zoom - zk) > 0.0005) { this.cam.zoom = zk; this.cam.updateProjectionMatrix(); }
    // Töpfe
    while (this.pots.length < s.pots.length) this.pots.push(this.potView(this.pots.length));
    const bl = s.beds || []; this.bedV ||= []; while (this.bedV.length < bl.length) this.bedV.push(this.potView(100 + this.bedV.length));
    this.gGate.visible = !s.ups.garden;
    [...s.pots, ...bl].forEach((pot, j) => {
      const i = j < s.pots.length ? j : 100 + j - s.pots.length, g = i >= 100 ? this.bedV[i - 100] : this.pots[i];
      if (g.strain !== pot.strain) this.buildPlant(g, pot.strain);
      g.bar.visible = !!pot.strain; g.mark.visible = pot.g >= 1;
      g.bug.visible = g.bugs.visible = !!pot.pest && pot.g < 1; g.sign.visible = !!pot.fert;
      g.bugs.rotation.y = this.t * 2.5; g.bug.position.y = 2.1 + Math.abs(Math.sin(this.t * 6)) * 0.12;
      g.soil.material.color.lerp(TMP.setHex(pot.water > BAL.dryAt ? 0x3f2a1c : 0x6e5238), Math.min(1, dt * 4));
      if (g.lw !== undefined && pot.water > g.lw + 0.04 && dt) { g.pp = 0; this.fx.burst(g.position.x, 1.1, g.position.z, { n: 10, cols: [0x7fd0ff, 0xbfe8ff, 0x4fb4ff], spd: 0.9, up: 1.2, grav: 7, life: 0.55, size: 0.05, spread: 0.25 }); }
      g.lw = pot.water; g.pp = Math.min(2, (g.pp ?? 2) + dt);
      if (!pot.strain) { g.gs = 0; return; }
      g.fill.scale.x = 0.7 * pot.water + 0.001; g.fill.position.x = -0.35 * (1 - pot.water);
      g.fill.material.color.setHex(pot.water < BAL.dryAt ? 0xff5a4f : 0x4fb4ff);
      g.gs = g.gs === undefined ? pot.g : g.gs + (pot.g - g.gs) * Math.min(1, dt * 3);
      const pk = g.pp < 1.2 ? Math.exp(-g.pp * 5) * Math.cos(g.pp * 15) * 0.16 : 0;
      const sc = 0.22 + 0.78 * g.gs;
      g.plant.scale.set(sc * (1 - pk * 0.6), sc * (1 + pk + Math.sin(this.t * 1.7 + i) * 0.015), sc * (1 - pk * 0.6));
      if (pot.g >= 1) { const gl = 0.25 + Math.sin(this.t * 3 + i) * 0.2; g.buds[0].material.emissiveIntensity = gl; if (dt && Math.random() < dt * 1.4) this.fx.burst(g.position.x, 1.5, g.position.z, { n: 1, col: 0xfff2a0, spd: 0.25, up: 0.8, grav: -0.6, life: 0.8, size: 0.045, spread: 0.35 }); }
      g.plant.rotation.z = Math.sin(this.t * 1.3 + i * 2) * 0.03;
      const dry = pot.water < BAL.dryAt && pot.g < 1;
      g.leafM.color.lerp(new T.Color(dry ? 0xb8a94a : STRAINS[pot.strain].col), Math.min(1, dt * 2));
      const bs = Math.max(0, (pot.g - 0.7) / 0.3);
      for (const b of g.buds) { b.visible = bs > 0; const k = b.bs * (0.4 + 0.6 * bs); b.scale.set(k, k * 1.5, k); }
      g.dr = (g.dr || 0) + ((dry ? 1 : 0) - (g.dr || 0)) * Math.min(1, dt * 2);
      for (const lf of g.leaves) { lf.visible = g.gs >= lf.l * 0.17 - 0.02; lf.rotation.x = lf.tilt + g.dr * 0.5 + Math.sin(this.t * 1.6 + lf.ph) * 0.045; }
      g.mark.position.y = 2.1 + Math.sin(this.t * 4) * 0.08;
    });
    // Aktionsring
    const tg = sim.target();
    this.ring.visible = !!tg;
    if (tg) { const rp = this.ring.position, re = this.ringOn ? 1 - Math.exp(-dt * 18) : 1; rp.set(rp.x + (tg.x - rp.x) * re, 0.04, rp.z + (tg.z - rp.z) * re); const k = 0.55 + Math.sin(this.t * 5) * 0.05; this.ring.scale.set(k, 0.02, k); }
    this.ringOn = !!tg;
    // Leute
    const seen = new Set();
    const bz = sim.busy, dealId = bz && bz.tg ? (bz.do === 'deal' ? bz.tg.o?.who : bz.do === 'sample' ? bz.tg.w?.id : null) : null;
    const place = (id, x, z, moving, dirX, kind) => {
      if (!this.npcs.has(id) && (Math.abs(x - this.ct.x) > CROWD.w || Math.abs(z - this.ct.z) > CROWD.d)) return;
      const n = this.npcView(id); seen.add(id);
      const ry = moving ? (dirX > 0 ? Math.PI / 2 : -Math.PI / 2) : Math.atan2(p.x - x, p.z - z);
      if (Math.abs(x - this.ct.x) > CROWD.w || Math.abs(z - this.ct.z) > CROWD.d) { n.visible = false; return; }
      if (!n.visible) { n.rotation.y = ry; n.k = 0.01; }
      n.visible = true; n.position.set(x, 0, z); n.k += (1 - n.k) * Math.min(1, dt * 9);
      let dr = ry - n.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); n.rotation.y += dr * Math.min(1, dt * 8);
      n.wave = kind === 'e' && Math.hypot(p.x - x, p.z - z) > 2.2 && Math.hypot(p.x - x, p.z - z) < 9;
      const give = id === dealId; n.anim(dt, moving && !give, give, 'deal'); n.hold(give ? (sim.busy.do === 'deal' ? 'cash' : '') : '');
      n.q.visible = kind === 'q'; n.e.visible = kind === 'e';
      const bob = 2.25 + Math.sin(this.t * 4 + x) * 0.07; n.q.position.y = n.e.position.y = bob;
    };
    for (const w of sim.walkers) place(w.id, w.x, w.z, w.stop <= 0, w.v, s.cust[w.id].tried === s.day ? '' : 'q');
    for (const o of s.orders) if (o.st === 'on') place(o.who, SPOTS[o.spot][0], SPOTS[o.spot][1], false, 0, 'e');
    for (const [id, n] of this.npcs) if (!seen.has(id)) n.visible = false;
    // Polizei
    this.cops.forEach((f, i) => (f.visible = i < sim.cops.length));
    while (this.cops.length < sim.cops.length) {
      const f = figure({ top: 0x2b4a9a, leg: 0x1c2a4a, hair: 0x3a2c20, skin: 0xe2b08c }, true, this.cops.length, 'police');
      if (!hasPeople()) box(f, 0xf2d23a, 0.12, 0.12, 0.04, 0.12, 1.1, 0.16);
      const C = BAL.cop, pts = [0, 0, 0], idx = [];
      for (let i = 0; i <= 14; i++) { const a = -C.half + 2 * C.half * i / 14; pts.push(Math.sin(a) * C.range, 0, Math.cos(a) * C.range); if (i) idx.push(0, i, i + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex(idx);
      f.cone = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }));
      f.cone.position.y = 0.06; f.cone.renderOrder = 2; f.add(f.cone);
      f.ex = marker('!', '#ff5a4f'); f.ex.position.y = 2.3; f.add(f.ex);
      this.sc.add(f); this.cops.push(f);
    }
    sim.cops.forEach((c, i) => {
      const f = this.cops[i], ch = c.mode === 'chase';
      f.position.set(c.x, 0, c.z); turn(f, c.dir, dt); f.anim(dt, c.moving, false);
      f.cone.visible = c.cool <= 0;
      f.cone.material.color.setHex(ch ? 0xff3b30 : c.sees && sim.heat > 0 ? 0xff9a3b : 0xfff2a0);
      f.cone.material.opacity = ch ? 0.3 + Math.sin(this.t * 14) * 0.12 : c.sees ? 0.34 : 0.2;
      f.ex.visible = ch; f.ex.position.y = 2.3 + Math.abs(Math.sin(this.t * 9)) * 0.15;
    });
    // Zubehör
    this.pile.visible = sim.total(s.buds) > 0;
    if (this.mixG) this.mixG.visible = !!s.ups.mixer;
    const nb = Math.min(8, sim.total(s.bags));
    while (this.bagPile.children.length < nb) { const i = this.bagPile.children.length; box(this.bagPile, 0xdff3d0, 0.14, 0.05, 0.18, (i % 2) * 0.17, 0.03 + Math.floor(i / 2) * 0.055, 0); }
    while (this.bagPile.children.length > nb) this.bagPile.remove(this.bagPile.children.at(-1));
    if (s.ups.mixer && !this.mixG) {
      const g = this.mixG = new T.Group(); g.position.set(MIXER[0], 0, MIXER[1]); this.sc.add(g);
      box(g, 0x5a6a7a, 1.5, 0.86, 1.3, 0, 0.43, 0); box(g, 0xd9dee2, 1.6, 0.06, 1.4, 0, 0.89, 0);
      mesh('cyl', 0xf2f0ea, 0.26, 0.16, 0.26, -0.25, 1.0, 0.1, g); mesh('cyl', 0x8fd060, 0.21, 0.04, 0.21, -0.25, 1.08, 0.1, g);
      [0xf5e04a, 0x6fe0c0, 0xf0a030, 0xf0503a].forEach((c, i) => { mesh('cyl', c, 0.09, 0.24, 0.09, 0.45, 1.04, -0.42 + i * 0.27, g); mesh('cyl', 0x30343a, 0.095, 0.04, 0.095, 0.45, 1.18, -0.42 + i * 0.27, g); });
    }
    if (s.ups.room2 && !this.room2) {
      const g = this.room2 = new T.Group(); this.sc.add(g);
      const A = ROOM2.x0, B = ROOM2.x1, cx = (A + B) / 2, wd = B - A;
      box(g, 0x9aa3a8, wd, 0.1, 6, cx, -0.03, -3).castShadow = false;
      for (let x = A + 1; x < B; x += 1) box(g, 0x858e94, 0.03, 0.02, 6, x, 0.025, -3).castShadow = false;
      box(g, 0xcfd6d8, wd + 0.2, 2.8, 0.2, cx, 1.4, ROOM.z0 - 0.1); box(g, 0xc3cacd, 0.2, 2.8, 6, B + 0.1, 1.4, -3);
      box(g, 0xb9c0c3, wd + 0.2, 0.4, 0.2, cx, 0.2, 0.02);
      box(g, 0x7a5a3c, 0.3, 0.06, 1.5, ROOM.x1 + 0.1, 2.77, -3.85);
      box(g, 0x30343a, 5.0, 0.08, 0.5, 7.4, 2.1, -5.1); box(g, new T.MeshBasicMaterial({ color: 0xff9ae8 }), 4.8, 0.03, 0.4, 7.4, 2.05, -5.1).castShadow = false;
      this.world.houses[3].visible = false; this.plug.visible = false;
    }
    for (const k in CREW) {
      const on = !!s.crew[k]; let f = (this.crew ||= {})[k];
      if (!f && on) { f = this.crew[k] = figure(CREW[k].look, k === 'runner', 3, k); this.sc.add(f); }
      if (!f) continue;
      f.visible = on; if (!on) continue;
      const m = sim.cw[k];
      f.position.set(m.x, 0, m.z);
      if (k === 'packer') f.rotation.y = Math.PI / 2; else turn(f, m.dir ?? 0, dt);
      f.anim(dt, !!m.moving, k === 'packer' || k === 'mixer' ? !!m.busy : k === 'gardener' && !m.moving && m.tg >= 0, k === 'packer' ? 'pack' : k === 'mixer' ? 'mix' : m.job);
      f.hold(k === 'gardener' ? (m.job === 'harvest' ? 'scis' : m.job === 'fert' ? 'fert' : m.job === 'plant' ? 'seed' : m.job === 'pest' ? 'spray' : 'can') : k === 'packer' && m.busy ? 'bag' : '');
    }
    // Fließband des Abpackers
    { const m = sim.cw.packer, on = !!s.crew.packer && m.belt;
      if (on && !this.belt) {
        const g = this.belt = new T.Group(); g.position.set(TABLE[0] + 0.05, 0, TABLE[1] + 1.15); this.sc.add(g);
        box(g, 0x30343a, 1.9, 0.5, 0.5, 0, 0.25, 0); box(g, 0x14181c, 1.86, 0.06, 0.42, 0, 0.53, 0); box(g, 0xffd23f, 0.12, 0.62, 0.56, -0.95, 0.31, 0); box(g, 0xffd23f, 0.12, 0.62, 0.56, 0.95, 0.31, 0);
        box(g, 0x7a5a3c, 0.5, 0.34, 0.5, 1.3, 0.17, 0);
        g.bags = [0, 1, 2, 3, 4].map(() => box(g, 0xdfe8d0, 0.16, 0.1, 0.2, 0, 0.61, 0)); g.ph = 0;
      }
      if (this.belt) { this.belt.visible = on; if (on) { if (m.busy) this.belt.ph += dt * 1.6; this.belt.bags.forEach((b, i) => { const u = (this.belt.ph + i / 5) % 1; b.position.x = -0.85 + u * 1.7; b.visible = m.busy; }); } }
    }
    { // Reviere: Aufpasser stehen am Posten, bei einem Angriff kommen die Angreifer
      this.guards ||= {}; this.raiders ||= [];
      for (const T of TURFS) { const o = sim.owns(T.id), n = o && s.gang.strike?.id !== T.id ? o.g : 0, a = this.guards[T.id] ||= [];
        while (a.length < n) { const f = figure(GANG.look, true, a.length * 5 + 2, 'guard'); f.k = 0.01; f.position.set(T.at[0] + (a.length - 1.5) * 0.9, 0, T.at[1] + (a.length % 2) * 0.5); this.sc.add(f); a.push(f); }
        while (a.length > n) this.sc.remove(a.pop());
        const raid = s.gang.raid?.id === T.id;
        for (const f of a) { f.k += (1 - f.k) * Math.min(1, dt * 6); turn(f, raid ? 0 : Math.atan2(p.x - f.position.x, p.z - f.position.z), dt); f.anim(dt, false, raid && s.gang.raid.t < GANG.fightT, 'punch'); f.hold(o.gear ? 'bag' : ''); } }
      const r = s.gang.raid, T = r && TURFS.find((t) => t.id === r.id), want = r ? 3 : 0;
      while (this.raiders.length < want) { const f = figure({ top: 0x5a1f2a, leg: 0x1a1a1f, hair: 0x1a1a1f, skin: 0xd9a57c }, true, this.raiders.length, 'thug'); this.sc.add(f); this.raiders.push(f); }
      while (this.raiders.length > want) this.sc.remove(this.raiders.pop());
      this.raiders.forEach((f, i) => { const d = 1.6 + Math.max(0, r.t - GANG.fightT) * 0.25 + (r.hits || 0) * 0.12; f.position.set(T.at[0] + (i - 1) * 1.1 + (r.fight ? Math.sin(this.rt * 9 + i * 2) * 0.06 : 0), 0, T.at[1] + d); f.rotation.y = Math.PI; f.anim(dt, r.t > GANG.fightT, r.t <= GANG.fightT, 'punch'); const bs = r.boss && i === 1 ? 1.45 : 1; f.scale.setScalar(bs * (f.k ?? 1)); if (bs > 1) f.position.z -= 0.5; });
    }
    if (s.scout) {   // Späherin steht vor der Haustür und schaut zur nächsten Streife
      let f = this.scoutF; if (!f) { f = this.scoutF = figure(SCOUT.look, false, 11, 'juna'); f.hs *= hasPeople() ? 1 : 0.92; f.k = 0.01; f.position.set(SCOUT.post[0], 0, SCOUT.post[1]); this.sc.add(f); }
      f.k += (1 - f.k) * Math.min(1, dt * 6);
      let c = null, cd = 1e9; for (const q of sim.cops) { const d = Math.hypot(q.x - f.position.x, q.z - f.position.z); if (d < cd) { cd = d; c = q; } }
      const near = Math.hypot(p.x - f.position.x, p.z - f.position.z) < 3, t = near || !c ? p : c;
      turn(f, Math.atan2(t.x - f.position.x, t.z - f.position.z), dt); f.wave = near || cd < 9; f.anim(dt, false, false);
    }
    if (s.pal) {
      let f = this.palF; if (!f) { f = this.palF = figure(PAL.look, true, 3, 'mo'); f.hs *= hasPeople() ? 1 : 0.8; f.k = 0.01; this.sc.add(f); }
      const m = sim.cw.pal, pd = Math.hypot(p.x - m.x, p.z - m.z); f.k += (1 - f.k) * Math.min(1, dt * 6);
      f.position.set(m.x, 0, m.z); const ry = m.moving || m.w ? (m.dir ?? 0) : Math.atan2(p.x - m.x, p.z - m.z); let dr = ry - f.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); f.rotation.y += dr * Math.min(1, dt * 8);
      f.wave = !m.moving && !m.o && !m.w && pd > 1.6 && pd < 6; f.anim(dt, !!m.moving, !!m.w && !m.moving, 'sample'); f.hold(m.o || m.w ? 'bag' : '');
      const ride = PAL.lv[sim.palLv].ride;
      if (this.rideK !== ride) {
        if (this.ride) this.sc.remove(this.ride); this.ride = null; this.rideK = ride;
        if (ride) {
          const g = this.ride = new T.Group(); this.sc.add(g);
          const wheel = (z, r = 0.2) => { const w = mesh('cyl', 0x14181c, r, 0.1, r, 0, r, z, g); w.rotation.z = Math.PI / 2; return w; };
          if (ride === 'car') {
            { const c = new T.Mesh(carBody(0xf2c14e, 0), VC); c.rotation.y = -Math.PI / 2; c.castShadow = true; g.add(c); }
          } else {
            const col = ride === 'bike' ? 0x2f80c4 : ride === 'scooter' ? 0x39c16c : 0xd0432f, r = ride === 'scooter' ? 0.12 : 0.2;
            wheel(0.5, r); wheel(-0.5, r);
            if (ride === 'scooter') box(g, col, 0.16, 0.05, 0.9, 0, 0.16, 0); else box(g, col, 0.07, 0.07, 0.9, 0, 0.42, 0);
            if (ride === 'moped') { box(g, col, 0.26, 0.3, 0.6, 0, 0.42, -0.1); box(g, 0x14181c, 0.24, 0.08, 0.4, 0, 0.62, -0.2); }
            box(g, 0x30343a, 0.06, ride === 'scooter' ? 0.95 : 0.5, 0.06, 0, ride === 'scooter' ? 0.6 : 0.6, 0.48); box(g, 0x30343a, 0.5, 0.05, 0.05, 0, ride === 'scooter' ? 1.05 : 0.85, 0.48);
          }
        }
      }
      if (this.ride) { const car = ride === 'car'; this.ride.visible = !!m.moving || car; this.ride.position.set(m.x, 0, m.z); this.ride.rotation.y = f.rotation.y; f.visible = !car; f.position.y = m.moving ? (ride === 'scooter' ? 0.16 : 0.22) : 0; if (m.moving) f.anim(0, false, false); }
    }
    for (const it of SHOP) if (it.kind === 'biz' && s.ups[it.id] && !(this.biz ||= {})[it.id]) {
      const g = this.biz[it.id] = new T.Group(); g.position.set(it.x, 0, 0); this.sc.add(g);
      const aw = box(g, it.col, 5.4, 0.1, 1.1, 0, 2.3, 0.5); aw.rotation.x = 0.32;
      for (let i = -2; i <= 2; i++) box(g, 0xfff8e0, 0.54, 0.11, 1.1, i * 1.08, 2.305, 0.5).rotation.x = 0.32;
      box(g, 0x30343a, 3.4, 0.5, 0.1, 0, 2.82, 0.06); box(g, new T.MeshBasicMaterial({ color: it.col }), 3.1, 0.3, 0.06, 0, 2.82, 0.12).castShadow = false;
      box(g, 0x7a5a3c, 1.5, 0.7, 0.5, -1.7, 0.35, 0.5); box(g, it.col, 1.3, 0.2, 0.4, -1.7, 0.8, 0.5);
      const m = marker(it.icon, '#fff8e0', '#14181c'); m.position.set(0, 3.7, 0.3); g.add(m);
      const nm = glowMat(it.col); glowDisc(g, nm, 2.3, 0, 2.82, 0.2, 1).scale.y = 2.4; glowDisc(g, nm, 2.6, 0, 0.05, 2.2); this.glows.push({ m: { material: nm }, k: 0.7, base: 0.12 });
    }
    if (s.ups.lamp && !this.lampG) {
      const g = this.lampG = new T.Group(); this.sc.add(g);
      box(g, 0x30343a, 4.4, 0.08, 0.5, -1.0, 2.1, -5.1);
      box(g, new T.MeshBasicMaterial({ color: 0xff9ae8 }), 4.2, 0.03, 0.4, -1.0, 2.05, -5.1).castShadow = false;
    }
    // Tageslicht
    const h = this.demo ? 19.5 : (s.t / 60) % 24, day = Math.max(0, Math.min(1, Math.min(h - 5.5, 21.5 - h) / 2));
    const dusk = Math.max(0, 1 - Math.abs(h - 19.6) / 2.4), dawn = Math.max(0, 1 - Math.abs(h - 6.6) / 1.7);
    const sunC = new T.Color(0xffedcc).lerp(TMP.set(0xff8440), dusk * 0.85).lerp(TMP.set(0xffb48a), dawn * 0.7).lerp(TMP.set(0x8fa8ff), 1 - day);
    const rain = s.event === 'regen';
    if (rain && !this.rain) {
      const n = 260, pos = new Float32Array(n * 6);
      this.rainP = Array.from({ length: n }, () => [Math.random() * 30 - 15, Math.random() * 14, Math.random() * 34 - 17]);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
      this.rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.55 })); this.rain.frustumCulled = false; this.sc.add(this.rain);
    }
    if (this.rain) {
      this.rain.visible = rain;
      if (rain) {
        const a = this.rain.geometry.attributes.position;
        this.rainP.forEach((d, i) => { d[1] -= dt * 16; const x = this.ct.x + d[0], z = this.ct.z + d[2]; if (d[1] < 0) { d[1] += 14; if (i % 7 === 0 && z > 0.4) this.fx.burst(x, 0.05, z, { n: 2, cols: [0xdff0ff, 0xbcdcf5], spd: 0.7, up: 1.1, grav: 7, life: 0.22, size: 0.035 }); } a.setXYZ(i * 2, x, d[1], z); a.setXYZ(i * 2 + 1, x + 0.08, d[1] + 0.7, z); });
        a.needsUpdate = true;
      }
    }
    const dim = rain ? 0.6 : s.event === 'hitze' ? 1.12 : 1;
    this.sun.color.copy(sunC); this.sun.intensity = (0.55 + 2.05 * day) * dim;
    this.hemi.intensity = 0.62 + 0.36 * day;
    this.hemi.color.set(0x5f78d8).lerp(TMP.set(0xc6dcff), day).lerp(TMP.set(0xffb0a0), Math.max(dusk, dawn * 0.7) * 0.45 * day);
    this.hemi.groundColor.set(0x1e2638).lerp(TMP.set(0x7f8f62), day);
    this.sc.background.set(0x121c2e).lerp(TMP.set(0x6fa85c), day);
    const sx = -8 + (h - 13) * 1.2;
    const el = Math.max(0.22, Math.sin(Math.PI * Math.max(0, Math.min(1, (h - 5.5) / 16)))), sy = 20 + (9 + 19 * el - 20) * day;
    this.sun.position.set(this.ct.x + sx, sy, this.ct.z + 14); this.sun.target.position.set(this.ct.x, 0, this.ct.z); this.sun.target.updateMatrixWorld();
    const night = 1 - day;
    for (const l of this.lamps) l.b.material.emissiveIntensity = night * 2;
    this.lampM.opacity = night * 0.5; this.haloM.opacity = night * 0.9;
    { const L = this.lampPos ||= [...this.lamps.map((l) => [l.x, 2.8, l.z, 1, 0, 12]), [0.4, 2.5, -2.7, 1.15, 0, 8.5], ...(this.roomLights || [])], srt = this.lampSort ||= L.slice();
      for (const q of L) q[4] = Math.hypot(q[0] - this.ct.x, q[2] - this.ct.z);
      srt.sort((a, b) => a[4] - b[4]);
      this.pls.forEach((pl, i) => { const q = srt[i]; pl.position.set(q[0], q[1], q[2]); pl.distance = q[5]; pl.intensity = night * 17 * q[3] * Math.max(0, Math.min(1, 1 - (q[4] - 12) / 6)); }); }
    for (const g of this.glows) g.m.material.opacity = ((g.base || 0) + night * g.k) * (g.fl ? 0.82 + 0.18 * Math.sin(this.rt * g.fl) : 1);
    { const wt = TEX.water; if (wt) wt.offset.set(this.rt * 0.012, Math.sin(this.rt * 0.25) * 0.04); }
    updateNorth(this, dt, rdt, night, h);
    for (const wn of this.world.wins || []) wn.material.emissiveIntensity = night * 0.9;
    { const ob = this.amb.obst; ob.length = 0; ob.push([sim.p.x, sim.p.z]); for (const w of sim.walkers) ob.push([w.x, w.z]); for (const c of sim.cops) ob.push([c.x, c.z]); }
    this.fx.update(dt); this.amb.update(rdt, day, rain);
    this.world.glowM.opacity = night * 0.5; this.world.haloM.opacity = night * 0.55; this.bedLamp.material.emissiveIntensity = night * 2.2; this.bedGlow.material.opacity = night * 0.5;
    this.ship.position.y = -0.2 + Math.sin(this.rt * 0.8) * 0.07; this.ship.rotation.z = Math.sin(this.rt * 0.6) * 0.01;
    this.r.render(this.sc, this.cam);
  }
}

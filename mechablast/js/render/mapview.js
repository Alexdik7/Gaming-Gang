// Karte: Boden, Weg mit Leuchtkanten, Sperrflächen, Kulisse je Thema, Tore, Bauplatz-Maske.
import * as THREE from 'three';
import { Rig, MAT } from './build.js';
import { MAP_W, MAP_H } from '../data/maps.js';
import { BAL } from '../config.js';

const H = Math.PI / 2;
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const LIQ_VS = `varying vec2 vp; void main(){ vp = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const LIQ_FS = `varying vec2 vp; uniform float t; uniform vec3 a; uniform vec3 b;
void main(){ float w = sin(vp.x*1.7 + t*1.3) * sin(vp.y*2.1 - t*0.9) + sin((vp.x+vp.y)*3.3 + t*2.1)*0.5; gl_FragColor = vec4(mix(a, b, smoothstep(-0.6, 1.2, w)), 1.0); }`;

export class MapView {
  constructor(scene, map, path) {
    this.scene = scene; this.map = map; this.path = path; this.group = new THREE.Group(); scene.add(this.group); this.disp = []; this.t = 0;
    const T = map.theme, rnd = rng(map.name.length * 977 + 13);
    scene.background = new THREE.Color(T.sky); scene.fog = new THREE.Fog(T.fog, 70, 190);
    this.hemi = new THREE.HemisphereLight(new THREE.Color(T.amb).lerp(new THREE.Color('#ffffff'), 0.55), '#2a2438', T.ambI * 2.3); this.sun = new THREE.DirectionalLight(new THREE.Color(T.sun).lerp(new THREE.Color('#ffffff'), 0.5), T.sunI * 1.9); this.sun.position.set(-8, 16, 10);
    this.group.add(this.hemi, this.sun);

    // Boden mit gemalter Textur
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const g = cv.getContext('2d'), U = 1024 / 64; // Fläche 64 × 40 Einheiten
    g.fillStyle = T.ground; g.fillRect(0, 0, 1024, 640);
    const fx = (64 - MAP_W) / 2 * U, fy = (40 - MAP_H) / 2 * U;
    g.fillStyle = T.ground2; g.fillRect(fx, fy, MAP_W * U, MAP_H * U);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.04})`; const s = 2 + rnd() * 10; g.fillRect(rnd() * 1024, rnd() * 640, s, T.deco === 'desert' ? s * 0.3 : s); }
    if (T.deco !== 'desert') { g.strokeStyle = 'rgba(255,255,255,0.045)'; g.lineWidth = 1; for (let x = 0; x <= 64; x += 2) { g.beginPath(); g.moveTo(x * U, 0); g.lineTo(x * U, 640); g.stroke(); } for (let y = 0; y <= 40; y += 2) { g.beginPath(); g.moveTo(0, y * U); g.lineTo(1024, y * U); g.stroke(); } }
    g.strokeStyle = T.edge; g.globalAlpha = 0.22; g.lineWidth = 2; g.strokeRect(fx, fy, MAP_W * U, MAP_H * U); g.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(64, 40).rotateX(-H), new THREE.MeshToonMaterial({ map: tex })); this.group.add(ground); this.disp.push(ground.geometry, ground.material, tex);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-H), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.ground).multiplyScalar(0.55) })); far.position.y = -0.05; this.group.add(far); this.disp.push(far.geometry, far.material);

    // Weg als Band + Leuchtkanten
    const hw = BAL.pathHalf, n = path.n, pos = [], e1 = [], e2 = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = path.xs[b] - path.xs[a], dy = path.ys[b] - path.ys[a], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, x = path.xs[i], y = path.ys[i];
      pos.push(x + nx * hw, 0.03, y + ny * hw, x - nx * hw, 0.03, y - ny * hw);
      e1.push(x + nx * hw, 0.05, y + ny * hw, x + nx * (hw - 0.12), 0.05, y + ny * (hw - 0.12)); e2.push(x - nx * hw, 0.05, y - ny * hw, x - nx * (hw - 0.12), 0.05, y - ny * (hw - 0.12));
    }
    const strip = (arr, mat) => { const idx = []; for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); ge.setIndex(idx); ge.computeVertexNormals(); const m = new THREE.Mesh(ge, mat); this.group.add(m); this.disp.push(ge, mat); return m; };
    strip(pos, new THREE.MeshToonMaterial({ color: T.path, side: THREE.DoubleSide }));
    const em = new THREE.MeshBasicMaterial({ color: T.edge, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }); strip(e1, em); strip(e2, em.clone());
    // Laufrichtungs-Pfeile
    const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.Float32BufferAttribute([-0.45, 0, -0.3, 0, 0, 0.25, 0, 0, -0.05, 0.45, 0, -0.3, 0, 0, -0.05, 0, 0, 0.25], 3));
    const cnt = Math.floor(path.len / 3); this.arrows = new THREE.InstancedMesh(ag, new THREE.MeshBasicMaterial({ color: T.edge, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }), cnt); this.arrows.frustumCulled = false; this.arrowAt = [];
    const M = new THREE.Matrix4(), P = { x: 0, y: 0, a: 0 }, C = new THREE.Color();
    for (let i = 0; i < cnt; i++) { path.posAt(i * 3 + 1.5, P); M.makeRotationY(H - P.a); M.setPosition(P.x, 0.06, P.y); this.arrows.setMatrixAt(i, M); this.arrows.setColorAt(i, C.set(T.edge)); }
    this.group.add(this.arrows); this.disp.push(ag, this.arrows.material); this.edgeCol = new THREE.Color(T.edge);

    // Sperrflächen
    this.liquids = [];
    const deco = new Rig(); deco.joint('d', 'root');
    for (const b of map.blocks) {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      if (b.kind === 'building') {
        const hgt = 2.6 + rnd() * 1.6; deco.box('d', b.w, hgt, b.h, [cx, hgt / 2, cy], '#2a3350').box('d', b.w + 0.3, 0.25, b.h + 0.3, [cx, hgt, cy], '#1a2038').box('d', b.w * 0.4, 0.6, b.h * 0.4, [cx - b.w * 0.15, hgt + 0.4, cy], '#394468');
        for (let i = 0; i < 3; i++) for (let k = 0; k < Math.floor(b.w / 0.9); k++) if (rnd() < 0.75) deco.box('d', 0.5, 0.34, 0.06, [b.x + 0.6 + k * 0.9, 0.7 + i * 0.8, b.y + b.h + 0.01], rnd() < 0.5 ? T.accent : T.edge, { glow: 1.3 });
        for (let i = 0; i < 3; i++) for (let k = 0; k < Math.floor(b.h / 0.9); k++) if (rnd() < 0.6) { deco.box('d', 0.06, 0.34, 0.5, [b.x + b.w + 0.01, 0.7 + i * 0.8, b.y + 0.6 + k * 0.9], T.edge, { glow: 1.1 }); deco.box('d', 0.06, 0.34, 0.5, [b.x - 0.01, 0.7 + i * 0.8, b.y + 0.6 + k * 0.9], T.accent, { glow: 1.1 }); }
      } else {
        const lava = b.kind === 'lava', mat = new THREE.ShaderMaterial({ vertexShader: LIQ_VS, fragmentShader: LIQ_FS, uniforms: { t: { value: 0 }, a: { value: new THREE.Color(lava ? '#c02a08' : '#0a2a6a') }, b: { value: new THREE.Color(lava ? '#ffd040' : '#2ab8ff') } } });
        const m = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.h).rotateX(-H), mat); m.position.set(cx, 0.04, cy); this.group.add(m); this.liquids.push(mat); this.disp.push(m.geometry, mat);
        const rim = lava ? '#3a2a2a' : '#2a3a66';
        deco.box('d', b.w + 0.5, 0.3, 0.3, [cx, 0.12, b.y - 0.1], rim).box('d', b.w + 0.5, 0.3, 0.3, [cx, 0.12, b.y + b.h + 0.1], rim).box('d', 0.3, 0.3, b.h + 0.5, [b.x - 0.1, 0.12, cy], rim).box('d', 0.3, 0.3, b.h + 0.5, [b.x + b.w + 0.1, 0.12, cy], rim);
        if (lava) this.lava = (this.lava || []).concat([[cx, cy, b.w, b.h]]);
      }
    }
    for (const k of map.rocks) { deco.sph('d', k.r, [k.x, k.r * 0.2, k.y], '#b0834a', { s: [1, 0.75, 1] }).sph('d', k.r * 0.6, [k.x + k.r * 0.5, k.r * 0.15, k.y - k.r * 0.4], '#9a6f3c', { s: [1, 0.8, 1] }).sph('d', k.r * 0.45, [k.x - k.r * 0.5, k.r * 0.1, k.y + k.r * 0.5], '#c49a5c'); }

    // Kulisse außerhalb des Spielfelds
    const out = () => { for (;;) { const x = (rnd() - 0.5) * 62, z = (rnd() - 0.5) * 40; if (Math.abs(x) > MAP_W / 2 + 2 || Math.abs(z) > MAP_H / 2 + 2) if (path.dist(x, z) > 3.5) return [x, z]; } };
    if (T.deco === 'city') for (let i = 0; i < 34; i++) { const [x, z] = out(), w = 2 + rnd() * 2.5, hgt = 2 + rnd() * 7; deco.box('d', w, hgt, w, [x, hgt / 2, z], rnd() < 0.5 ? '#1c2544' : '#232d52'); for (let k = 0; k < hgt - 1; k += 0.9) if (rnd() < 0.8) deco.box('d', w * 0.7, 0.3, 0.05, [x, 0.8 + k, z + w / 2 + 0.01], rnd() < 0.4 ? T.accent : rnd() < 0.5 ? T.edge : '#ffd23f', { glow: 1.2 }); deco.box('d', 0.1, 1.2, 0.1, [x, hgt + 0.6, z], '#394468').sph('d', 0.12, [x, hgt + 1.25, z], '#ff3b3b', { glow: 2 }); }
    if (T.deco === 'factory') for (let i = 0; i < 26; i++) { const [x, z] = out(), k = rnd(); if (k < 0.4) { const r = 1 + rnd() * 1.2, hgt = 2 + rnd() * 3; deco.cyl('d', r, r, hgt, [x, hgt / 2, z], '#5a4a48').cyl('d', r * 1.05, r * 1.05, 0.2, [x, hgt, z], '#3a2c2c').tor('d', r * 1.02, 0.08, [x, hgt * 0.5, z], T.edge, { r: [H, 0, 0] }); } else if (k < 0.7) { const hgt = 5 + rnd() * 4; deco.cyl('d', 0.5, 0.8, hgt, [x, hgt / 2, z], '#4a3a3a').tor('d', 0.6, 0.1, [x, hgt - 0.5, z], '#ff5a1e', { r: [H, 0, 0], glow: 1.6 }); (this.stacks = this.stacks || []).push([x, hgt, z]); } else { const w = 3 + rnd() * 3; deco.box('d', w, 1.8, 2.5, [x, 0.9, z], '#3c3238').box('d', w + 0.2, 0.2, 2.7, [x, 1.8, z], '#2a2226').cyl('d', 0.25, 0.25, w, [x, 2.2, z], T.edge, { r: [0, 0, H] }); } }
    if (T.deco === 'desert') for (let i = 0; i < 40; i++) { const [x, z] = out(), k = rnd(); if (k < 0.45) { const r = 1 + rnd() * 2.5; deco.sph('d', r, [x, r * 0.15, z], rnd() < 0.5 ? '#b0834a' : '#c49a5c', { s: [1.3, 0.6 + rnd() * 0.5, 1] }); } else if (k < 0.8) { const hgt = 1 + rnd() * 1.4; deco.cyl('d', 0.2, 0.24, hgt, [x, hgt / 2, z], '#4a9a5a').cyl('d', 0.12, 0.12, 0.5, [x + 0.32, hgt * 0.6, z], '#4a9a5a').cyl('d', 0.12, 0.12, 0.3, [x + 0.2, hgt * 0.45, z], '#4a9a5a', { r: [0, 0, H] }); } else { deco.box('d', 0.2, 2.2, 0.2, [x, 1.1, z], '#8a8fa8').box('d', 1.4, 0.7, 0.1, [x, 2.0, z], '#394468').box('d', 1.0, 0.1, 0.12, [x, 2.0, z + 0.02], T.accent, { glow: 1.4 }); } }

    // Tore: Einfall (rot) und Reaktor (cyan)
    const inside = (i) => Math.abs(path.xs[i]) < MAP_W / 2 + 0.6 && Math.abs(path.ys[i]) < MAP_H / 2 + 0.6;
    let a = 0; while (!inside(a)) a++; let z = n - 1; while (!inside(z)) z--;
    const gate = (i, col, core) => {
      const x = path.xs[i], y = path.ys[i], ang = Math.atan2(path.ys[Math.min(n - 1, i + 2)] - path.ys[Math.max(0, i - 2)], path.xs[Math.min(n - 1, i + 2)] - path.xs[Math.max(0, i - 2)]), px = -Math.sin(ang), py = Math.cos(ang), ry = -ang;
      for (const s of [-1, 1]) deco.box('d', 0.5, 3.2, 0.5, [x + px * 1.6 * s, 1.6, y + py * 1.6 * s], '#273049').box('d', 0.56, 0.2, 0.56, [x + px * 1.6 * s, 2.4, y + py * 1.6 * s], col, { glow: 1.6 }).box('d', 0.56, 0.2, 0.56, [x + px * 1.6 * s, 0.9, y + py * 1.6 * s], col, { glow: 1.6 });
      deco.box('d', 0.5, 0.5, 3.7, [x, 3.2, y], '#273049', { r: [0, ry, 0] }).box('d', 0.2, 0.2, 2.6, [x, 3.2, y], col, { r: [0, ry, 0], glow: 2 });
      if (core) { deco.sph('d', 0.55, [x, 4.2, y], col, { glow: 2.2 }).tor('d', 0.85, 0.07, [x, 4.2, y], '#eef4ff', { r: [H, 0, 0] }); }
      return [x, y];
    };
    this.entry = gate(a, '#ff3b3b', false); this.exit = gate(z, '#3fe0ff', true);
    deco.bake(); this.group.add(deco.root); this.deco = deco;

    // Bauplatz-Maske (nur beim Ziehen sichtbar)
    this.maskCv = document.createElement('canvas'); this.maskCv.width = 160; this.maskCv.height = 96; this.maskTex = new THREE.CanvasTexture(this.maskCv); this.maskTex.colorSpace = THREE.SRGBColorSpace;
    this.mask = new THREE.Mesh(new THREE.PlaneGeometry(MAP_W, MAP_H).rotateX(-H), new THREE.MeshBasicMaterial({ map: this.maskTex, transparent: true, depthWrite: false, opacity: 0 })); this.mask.position.y = 0.07; this.mask.renderOrder = 2; this.mask.visible = false; this.group.add(this.mask);
    this.maskT = 0; this.disp.push(this.mask.geometry, this.mask.material, this.maskTex);
  }
  showMask(world, type, ignoreId) {
    const g = this.maskCv.getContext('2d'), w = 160, h = 96, img = g.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const why = world.whyNot(type, (x + 0.5) / w * MAP_W - MAP_W / 2, (y + 0.5) / h * MAP_H - MAP_H / 2, ignoreId), i = (y * w + x) * 4;
      if (!why) { d[i] = 90; d[i + 1] = 255; d[i + 2] = 150; d[i + 3] = 26; } else if (why === 'weg') { d[i] = 255; d[i + 1] = 60; d[i + 2] = 60; d[i + 3] = 40; } else { d[i] = 255; d[i + 1] = 50; d[i + 2] = 50; d[i + 3] = (x + y) % 4 < 2 ? 110 : 60; }
    }
    g.putImageData(img, 0, 0); this.maskTex.needsUpdate = true; this.mask.visible = true; this.maskOn = true;
  }
  hideMask() { this.maskOn = false; }
  update(dt, fx) {
    this.t += dt; for (const m of this.liquids) m.uniforms.t.value = this.t;
    const mo = this.mask.material; mo.opacity += ((this.maskOn ? 1 : 0) - mo.opacity) * Math.min(1, dt * 12); if (!this.maskOn && mo.opacity < 0.02) this.mask.visible = false;
    // Lauflicht über die Pfeile
    const C = this._c || (this._c = new THREE.Color()), n = this.arrows.count, head = (this.t * 4) % n;
    for (let i = 0; i < n; i++) { const k = ((i - head) % n + n) % n, b = k < 3 ? 1.6 - k * 0.4 : 0.35; this.arrows.setColorAt(i, C.copy(this.edgeCol).multiplyScalar(b)); }
    this.arrows.instanceColor.needsUpdate = true;
    if (fx) {
      if (this.stacks && Math.random() < dt * 5) { const s = this.stacks[Math.floor(Math.random() * this.stacks.length)]; fx.smoke(s[0], s[1], s[2], 1, 1.6, 0.16, 2.2); }
      if (this.lava && Math.random() < dt * 6) { const l = this.lava[Math.floor(Math.random() * this.lava.length)]; fx.fire(l[0] + (Math.random() - 0.5) * l[2], 0.1, l[1] + (Math.random() - 0.5) * l[3], 1, 0.4, '#ffb040', 0.8); }
    }
  }
  dispose() { for (const d of this.disp) d.dispose(); this.deco.dispose(); this.scene.remove(this.group); }
}
void MAT;

// Menschen (v6.0): eine echte Figur mit Skelett (CC0, Quaternius) wird je Person angezogen – Kleidung ist eine geglättete Hülle über dem Körper,
// Farben stehen in den Ecken, alle teilen sich ein Material. Bewegung entsteht aus Knochen-Winkeln (Gang, Lauf, Handgriffe, Ruhe).
import * as T from 'three';

let D = null;   // Modelldaten aus models/mensch.bin
export async function loadPeople() {
  const b = await (await fetch('models/mensch.bin')).arrayBuffer(), n = new DataView(b).getUint32(0, true);
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), TA = { i2: Int16Array, u2: Uint16Array, u1: Uint8Array, i1: Int8Array };
  for (const k in j) for (const a in j[k]) { const v = j[k][a]; if (Array.isArray(v) && typeof v[2] === 'string') j[k][a] = new TA[v[2]](b, 4 + n + v[0], v[1]); }
  D = j; return true;
}
export const hasPeople = () => !!D;

const B = { pel: 0, sp: 1, ch: 2, nk: 3, hd: 4, ual: 5, lal: 6, hal: 7, uar: 8, lar: 9, har: 10, thl: 11, cal: 12, fol: 13, thr: 14, car: 15, for: 16 };
// Aussehen je Person: Geschlecht, Frisur, Oberteil (tee/shirt/hoodie/jacket/coat/tank), Extras
const ST = {
  benno: { top: 'hoodie', ex: ['beanie'] }, mira: { sex: 'f', hair: 'lang', top: 'jacket', ex: ['bag'] }, kalle: { hair: 'kurz', beard: 1, top: 'jacket', fat: 0.7 }, suse: { sex: 'f', hair: 'dutt', top: 'tee' },
  tarek: { hair: 'kurz', beard: 1, top: 'hoodie' }, omaelse: { sex: 'f', hair: 'buzz', top: 'coat', ex: ['bun', 'glasses', 'bag'], h: 0.92, fat: 0.5 }, jo: { hair: 'buzz', top: 'jacket', ex: ['shades', 'chain'] },
  frieda: { sex: 'f', hair: 'dutt', top: 'shirt', ex: ['apron'], fat: 0.7 }, jimi: { hair: 'lang', beard: 1, top: 'shirt', ex: ['hat', 'guitar'] }, gerda: { sex: 'f', hair: 'buzz', top: 'coat', ex: ['bun', 'glasses', 'scarf'], h: 0.9, fat: 0.4 },
  ines: { sex: 'f', hair: 'lang', top: 'jacket', ex: ['hat', 'pack'] }, pit: { hair: 'kurz', beard: 1, top: 'vest', ex: ['bucket'] }, vito: { hair: 'kurz', top: 'shirt', ex: ['apron', 'cap'], fat: 0.8 },
  maya: { sex: 'f', hair: 'lang', top: 'tank', leg: 'short' }, rolf: { hair: 'buzz', top: 'tank', leg: 'short', ex: ['shades'] }, achim: { hair: 'none', beard: 1, top: 'tee', ex: ['cap'], fat: 1 }, luzie: { sex: 'f', hair: 'lang', top: 'dress', ex: ['sunhat'] },
  fiete: { hair: 'kurz', beard: 1, top: 'coat', ex: ['beanie'] }, coco: { sex: 'f', hair: 'dutt', top: 'tank', leg: 'short' }, rita: { sex: 'f', hair: 'lang', top: 'jacket', ex: ['hat'] }, bodo: { hair: 'none', beard: 1, top: 'vest', fat: 1 },
  zuck: { sex: 'f', hair: 'dutt', top: 'dress', ex: ['apron'] }, tauchi: { hair: 'buzz', top: 'tight' }, kapitaen: { hair: 'kurz', beard: 1, top: 'jacket', ex: ['captain'], fat: 0.6 }, bruno: { hair: 'buzz', top: 'tank', leg: 'short', ex: ['band'] },
  lena: { sex: 'f', hair: 'dutt', top: 'tight', ex: ['band'] }, kim: { sex: 'f', hair: 'buzz', top: 'hoodie', ex: ['phones'] }, prof: { hair: 'kurz', beard: 1, top: 'coat', ex: ['glasses'] }, vera: { sex: 'f', hair: 'lang', top: 'coat', ex: ['scarf'] },
  graf: { hair: 'kurz', beard: 1, top: 'coat', ex: ['tophat', 'scarf'] }, hinnerk: { hair: 'none', beard: 1, top: 'jacket', ex: ['captain'], fat: 0.7 }, dana: { sex: 'f', hair: 'dutt', top: 'vest', ex: ['shades'] }, olli: { hair: 'buzz', top: 'shirt', ex: ['apron'], fat: 0.9 },
  zoe: { sex: 'f', hair: 'lang', top: 'jacket', ex: ['phones', 'shades'] }, doc: { hair: 'kurz', top: 'coat', ex: ['glasses'] },
  lale: { sex: 'f', hair: 'lang', top: 'shirt', ex: ['apron'] }, ben: { hair: 'kurz', beard: 1, top: 'vest', ex: ['cap'], fat: 0.5 }, nadja: { sex: 'f', hair: 'dutt', top: 'coat', ex: ['scarf', 'glasses'] }, sprayer: { hair: 'kurz', top: 'hoodie', ex: ['cap', 'pack'] },
  flo: { sex: 'f', hair: 'dutt', top: 'dress', ex: ['apron'] }, knut: { hair: 'kurz', beard: 1, top: 'jacket', ex: ['captain'], fat: 0.5 },
  gustav: { hair: 'none', beard: 1, top: 'coat', ex: ['hat', 'glasses'], fat: 0.4 }, ayla: { sex: 'f', hair: 'lang', top: 'jacket', ex: ['shades'] },
  player: { hair: 'kurz', top: 'hoodie', ex: ['cap'] }, police: { hair: 'buzz', top: 'police', ex: ['police'] }, thug: { hair: 'buzz', beard: 1, top: 'jacket', ex: ['beanie'], fat: 0.5 }, guard: { hair: 'buzz', top: 'jacket', ex: ['shades'], fat: 0.5 },
  mo: { hair: 'kurz', top: 'hoodie', ex: ['cap', 'pack'], h: 0.92 }, juna: { sex: 'f', hair: 'dutt', top: 'hoodie', ex: ['phones'], h: 0.94 }, gardener: { sex: 'f', hair: 'dutt', top: 'shirt', ex: ['apron', 'sunhat'] }, packer: { hair: 'kurz', beard: 1, top: 'tee', ex: ['cap'] }, mixer: { sex: 'f', hair: 'dutt', top: 'coat', ex: ['glasses'] }, runner: { hair: 'kurz', top: 'tight', ex: ['pack', 'cap'] },
};
const lin = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const LUM = (h) => ((h >> 16 & 255) * 0.3 + (h >> 8 & 255) * 0.59 + (h & 255) * 0.11) / 255;
const lm = {}, L = (c) => (lm[c] ||= new T.MeshLambertMaterial({ color: c })), BM = new T.MeshLambertMaterial({ vertexColors: true }), HM = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const SOFT = (() => { const g = new T.BoxGeometry(1, 1, 1, 6, 6, 6), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), r = 0.2; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.copy(v).clampScalar(-0.5 + r, 0.5 - r); v.sub(c).normalize().multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })();
const GE = { soft: SOFT, sph: new T.SphereGeometry(1, 18, 12), dome: new T.SphereGeometry(1, 20, 8, 0, 7, 0, Math.PI / 2), cyl: new T.CylinderGeometry(1, 1, 1, 20), tor: new T.TorusGeometry(1, 0.2, 8, 22), thin: new T.TorusGeometry(1, 0.1, 6, 20), cone: new T.CylinderGeometry(0.82, 1, 1, 24, 3, true) };
const add = (par, g, c, sx, sy, sz, x, y, z, rx = 0) => { const m = new T.Mesh(GE[g], typeof c === 'number' ? L(c) : c); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; par.add(m); return m; };

// Körper anziehen: Ecken wandern auf die Kleider-Hülle; welche Farbe wo sitzt, entscheidet der Shader (`cloth`) – so bleiben Säume scharf
const cutOf = (o) => ({ tank: 9, dress: 9, tee: 1.3, police: 1.3, vest: 1.3, shirt: 1.19 })[o.kind] ?? 0.985;
const HEM = 0.95;
function dress(S, o) {
  const M = D[S], n = M.n, P = new Float32Array(n * 3), C = new Float32Array(n * 3), A = new Float32Array(n), skin = lin(o.skin), brow = mul(lin(o.hair), 0.7), c = new T.Color();
  const ref = S === 'm' ? [0.36, 0.17, 0.11] : [0.4, 0.2, 0.14], k = o.kind, cut = cutOf(o), tight = k === 'tight', bare = k === 'tank' || k === 'dress', TH = { tee: 0.011, tank: 0.006, tight: 0.004, dress: 0.008, shirt: 0.013, vest: 0.022, hoodie: 0.024, jacket: 0.022, coat: 0.022, police: 0.02 }[k] ?? 0.013;
  for (let i = 0; i < n; i++) {
    const a = i * 3, b = M.si[i * 4], x = M.pos[a] / 1e4, y = M.pos[a + 1] / 1e4, z = M.pos[a + 2] / 1e4, cx = M.cloth[a] / 1e4, cy = M.cloth[a + 1] / 1e4, cz = M.cloth[a + 2] / 1e4;
    let arm = 0; for (let q = 0; q < 3; q++) { const w = M.si[i * 4 + q]; if (w >= B.ual && w <= B.har) arm += M.sw[i * 4 + q] / 255; }
    A[i] = M.reg[i] ? -1 : arm;
    c.setRGB(M.col[a] / 255, M.col[a + 1] / 255, M.col[a + 2] / 255, T.SRGBColorSpace);
    const col = M.reg[i] === 1 ? [c.r, c.g, c.b] : M.reg[i] === 2 ? brow : [skin[0] * Math.min(1.35, c.r / ref[0]), skin[1] * Math.min(1.35, c.g / ref[1]), skin[2] * Math.min(1.35, c.b / ref[2])];
    C[a] = col[0]; C[a + 1] = col[1]; C[a + 2] = col[2];
    let th = -1, f = 0, bl = tight ? 0.4 : 0.92;
    if (M.reg[i]) {} else if (b === B.fol || b === B.for) th = -0.03;   // Fuß verschwindet im Schuh
    else if (b >= B.thl || (b === B.pel && y < HEM)) { if (y > (o.short ? 0.6 : 0.05)) { th = tight ? 0.004 : o.short ? 0.026 : 0.014 + 0.016 * Math.max(0, 1 - y / 0.3); f = 0.018; } }
    else if (b >= B.ual && b <= B.har) { if (y > cut && b !== B.hal && b !== B.har) { th = k === 'vest' || k === 'tee' ? 0.014 : TH * (y > 1.36 ? 0.55 : 1); f = 0.012; } else f = 0; }
    else if (b <= B.ch) { th = TH + (y < HEM + 0.1 && !tight && k !== 'tank' ? 0.01 : 0); f = b === B.ch ? 0.03 : 0.055 * (z > 0 ? 1.5 : 0.7); if (bare) { bl = 0.35; if (y > 1.4) th = -1; } }
    else if (b === B.nk && y < 1.5 && !bare) { th = k === 'hoodie' ? 0.02 : 0.008; }
    if (th === -1) { P[a] = x; P[a + 1] = y; P[a + 2] = z; continue; }
    let ax, az, ay = cy; if (b <= B.ch || b === B.nk) { ax = cx * 0.55; az = cz * 0.2 - 0.01; } else { ax = M.bones[b][0]; az = M.bones[b][2]; if (th < 0) { ay = 0.07; az = -0.05; } }
    const dx = cx - ax, dy = cy - ay, dz = cz - az, kk = th < 0 ? -0.45 : (th + f * o.fat) / (Math.hypot(dx, dy, dz) || 1);
    P[a] = x + (cx - x) * bl + dx * kk; P[a + 1] = y + (cy - y) * bl + dy * kk; P[a + 2] = z + (cz - z) * bl + dz * kk;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('arm', new T.BufferAttribute(A, 1)); g.setIndex(new T.BufferAttribute(M.idx, 1));
  g.setAttribute('skinIndex', new T.BufferAttribute(M.si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(M.sw, 4, true)); g.computeVertexNormals(); g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.5); return g;
}
const KIND = { tee: 0, shirt: 1, hoodie: 2, jacket: 3, coat: 3, vest: 4, tank: 5, dress: 5, police: 6, tight: 7 };
function cloth(o) {
  const m = new T.MeshLambertMaterial({ vertexColors: true }), col = (h) => ({ value: new T.Color(h) }), dy = o.sex === 'f' ? 0.035 : 0;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { cTop: col(o.top), cLeg: col(o.leg), cInn: col(o.inner), cAcc: col(o.acc), uCut: { value: cutOf(o) }, uLeg: { value: o.short ? 0.6 : 0.05 }, uK: { value: KIND[o.kind] ?? 0 }, uDy: { value: dy } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float arm; varying float vA; varying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = arm; vR = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA; varying vec3 vR; uniform vec3 cTop, cLeg, cInn, cAcc; uniform float uCut, uLeg, uK, uDy;').replace('#include <color_fragment>', `
    vec3 sk = vColor; vec3 q = sk; float y = vR.y, x = abs(vR.x), Y = vR.y + uDy; bool fr = vR.z > 0.0; bool bare = uK > 4.5 && uK < 5.5;
    if (vA > -0.5) {
      if (vA > 0.5) { if (Y > uCut) { q = uK > 3.5 && uK < 4.5 ? cInn : cTop; if (Y < uCut + 0.03) q *= 0.72; } }
      else if (y > ${HEM.toFixed(3)}) {
        float nk = fr ? 1.55 - 0.085 * (1.0 - smoothstep(0.0, 0.085, x)) : 1.535; if (uK > 1.5 && uK < 2.5) nk += 0.02;
        q = cTop; if (Y > nk - 0.014) q *= 0.75; if (Y > nk) q = sk;
        if (bare) { if (Y > 1.40 && !(x > 0.055 && x < 0.088 && Y < 1.5)) q = sk; if (vA > 0.3 && Y > 1.3) q = sk; }
        if (uK > 2.5 && uK < 4.5 && fr) { float w = mix(0.016, 0.075, smoothstep(1.14, 1.46, Y)); if (x < w && Y < nk) q = cInn; else if (x < w + 0.024 && Y > 1.16 && Y < nk + 0.02) q = cTop * 0.62; }
        if (uK > 0.5 && uK < 1.5 && fr && Y < nk) { if (x < 0.013) q = cTop * 0.8; if (x < 0.0055 && fract(Y * 11.0) < 0.14) q = vec3(0.9); if (x > 0.055 && x < 0.115 && Y > 1.27 && Y < 1.35 && vR.x > 0.0) q = cTop * 0.86; }
        if (uK > 1.5 && uK < 2.5) { if (fr && x < 0.11 && Y > 1.02 && Y < 1.13 && x < 0.13 - (Y - 1.02) * 0.4) q = cTop * 0.82; if (fr && x > 0.028 && x < 0.036 && Y > 1.34 && Y < nk) q = vec3(0.85); }
        if (uK > 5.5 && uK < 6.5 && Y > 1.06 && Y < 1.42 && x < 0.15) { q = vec3(0.012, 0.018, 0.04); if (Y > 1.27 && Y < 1.33 && !fr) q = vec3(0.8, 0.85, 0.9); if (fr && x < 0.005) q *= 2.5; }
        if (uK > 6.5) { if (x > 0.115) q = cAcc; if (fr && x < 0.006) q = cTop * 0.5; }
        if (y < ${(HEM + 0.035).toFixed(3)} && uK > 1.5 && uK < 4.5) q *= 0.75;
      } else if (y > uLeg) { q = cLeg; if (y > ${(HEM - 0.03).toFixed(3)} && uK < 6.5) q = vec3(0.022, 0.016, 0.012); else { float sd = abs(vR.x) - 0.1143; if (abs(vR.z + 0.03) < 0.006 && sd > 0.02) q *= 0.72; if (y < uLeg + 0.025) q *= 0.78; if (fr && x > 0.09 && y > 0.84 && y < 0.852 + (x - 0.09) * 0.7 && y > 0.84 + (x - 0.09) * 0.7) q *= 0.65; } }
      else if (y < 0.17) q = vec3(0.8);
    }
    diffuseColor.rgb *= q;`);
  };
  m.customProgramCacheKey = () => 'kk-cloth'; return m;
}
// Schuh: weiche Kappe vorn, Sohle hell – eine Geometrie je Farbe
const SH = {};
function shoeGeo(col) {
  if (SH[col]) return SH[col]; const parts = [[col, 0.1, 0.1, 0.27, 0.062, 0], [0xe9e6de, 0.106, 0.034, 0.285, 0.017, 1]], P = [], C = [], N = [], I = []; let base = 0;
  for (const [c, w, h, l, y, s] of parts) { const p = SOFT.attributes.position, q = lin(col === 0xe8e4da && s ? 0x8a8f98 : c); for (let i = 0; i < p.count; i++) { const zz = p.getZ(i), t = zz + 0.5, wd = 0.78 + 0.32 * Math.sin(Math.min(1, t * 1.25) * 1.9), hh = s ? 1 : 1 - 0.45 * Math.max(0, (t - 0.35) / 0.65) ** 1.2; P.push(p.getX(i) * w * wd, s ? y + p.getY(i) * h : 0.012 + (p.getY(i) + 0.5) * h * hh, 0.035 + zz * l); C.push(q[0], q[1], q[2]); } for (const k of SOFT.index.array) I.push(k + base); base += p.count; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return (SH[col] = g);
}
const hc = {};
function hairGeo(k, col) {
  const key = k + col; if (hc[key]) return hc[key]; const M = D['h_' + k], g = new T.BufferGeometry(), P = new Float32Array(M.pos.length), C = new Float32Array(M.pos.length), h = lin(col);
  for (let i = 0; i < P.length; i++) { P[i] = M.pos[i] / 1e4; C[i] = h[i % 3] * (0.55 + 0.75 * M.col[Math.floor(i / 3)] / 255); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(M.idx, 1)); g.computeVertexNormals(); return (hc[key] = g);
}

const EX = {   // hd = Kopf (Ursprung am Halsansatz des Kopfes), ch = Brustkorb (Ursprung = Weltnull, y in Metern)
  cap: (h, c, o) => { add(h, 'dome', o.acc, 0.108, 0.115, 0.122, 0, 0.115, 0.012); add(h, 'soft', o.acc, 0.15, 0.018, 0.13, 0, 0.122, 0.155, 0.16); },
  police: (h, c) => { add(h, 'cyl', 0x1d2a4a, 0.112, 0.08, 0.12, 0, 0.145, 0.012); add(h, 'dome', 0x1d2a4a, 0.15, 0.06, 0.155, 0, 0.18, 0.015); add(h, 'cyl', 0x1d2a4a, 0.15, 0.018, 0.155, 0, 0.178, 0.015); add(h, 'soft', 0x0d1118, 0.15, 0.016, 0.1, 0, 0.11, 0.145, 0.3); add(h, 'soft', 0xe8c84a, 0.035, 0.04, 0.02, 0, 0.145, 0.135); add(c, 'soft', 0xe8c84a, 0.05, 0.05, 0.02, 0.09, 1.33, 0.155); add(c, 'soft', 0xe9eef2, 0.2, 0.05, 0.03, 0, 1.3, -0.185); add(c, 'soft', 0x14181c, 0.05, 0.1, 0.05, -0.12, 1.32, 0.14); },
  captain: (h) => { add(h, 'cyl', 0x1c2438, 0.112, 0.05, 0.12, 0, 0.125, 0.012); add(h, 'dome', 0xf2f0ea, 0.145, 0.075, 0.15, 0, 0.155, 0.01); add(h, 'soft', 0x0d1118, 0.15, 0.016, 0.1, 0, 0.11, 0.145, 0.3); add(h, 'soft', 0xe8c84a, 0.045, 0.03, 0.02, 0, 0.135, 0.132); },
  beanie: (h, c, o) => { add(h, 'dome', o.acc, 0.112, 0.14, 0.122, 0, 0.1, 0.006); add(h, 'tor', o.acc, 0.098, 0.106, 0.09, 0, 0.105, 0.008, Math.PI / 2); },
  bucket: (h, c, o) => { add(h, 'cyl', o.acc, 0.105, 0.09, 0.112, 0, 0.155, 0.01); add(h, 'cone', o.acc, 0.17, 0.05, 0.18, 0, 0.1, 0.012).material = new T.MeshLambertMaterial({ color: o.acc, side: T.DoubleSide }); },
  hat: (h, c, o) => { add(h, 'cyl', o.acc, 0.175, 0.012, 0.19, 0, 0.12, 0.012); add(h, 'cyl', o.acc, 0.103, 0.1, 0.11, 0, 0.17, 0.01); add(h, 'cyl', 0x2a2420, 0.105, 0.025, 0.112, 0, 0.135, 0.01); },
  sunhat: (h) => { add(h, 'cyl', 0xe6cf95, 0.23, 0.012, 0.24, 0, 0.125, 0.01); add(h, 'dome', 0xe6cf95, 0.112, 0.11, 0.12, 0, 0.125, 0.01); add(h, 'cyl', 0xc8553d, 0.114, 0.025, 0.122, 0, 0.142, 0.01); },
  tophat: (h) => { add(h, 'cyl', 0x16161c, 0.17, 0.012, 0.185, 0, 0.125, 0.01); add(h, 'cyl', 0x16161c, 0.105, 0.19, 0.112, 0, 0.215, 0.01); add(h, 'cyl', 0x8a2430, 0.107, 0.03, 0.114, 0, 0.145, 0.01); },
  band: (h, c, o) => add(h, 'cyl', o.acc, 0.105, 0.028, 0.118, 0, 0.125, 0.008),
  glasses: (h) => { for (const s of [-1, 1]) add(h, 'thin', 0x1c1c22, 0.024, 0.021, 0.02, s * 0.032, 0.095, 0.115); add(h, 'soft', 0x1c1c22, 0.02, 0.006, 0.006, 0, 0.098, 0.118); for (const s of [-1, 1]) add(h, 'soft', 0x1c1c22, 0.006, 0.006, 0.1, s * 0.068, 0.098, 0.065); },
  shades: (h) => { for (const s of [-1, 1]) add(h, 'soft', 0x101014, 0.052, 0.034, 0.012, s * 0.032, 0.095, 0.112); for (const s of [-1, 1]) add(h, 'soft', 0x101014, 0.006, 0.008, 0.1, s * 0.068, 0.1, 0.065); add(h, 'soft', 0x101014, 0.02, 0.008, 0.01, 0, 0.102, 0.115); },
  phones: (h, c, o) => { const b = add(h, 'thin', 0x23262b, 0.106, 0.12, 0.1, 0, 0.09, -0.005); for (const s of [-1, 1]) add(h, 'soft', o.acc, 0.032, 0.066, 0.056, s * 0.092, 0.07, -0.005); },
  scarf: (h, c, o) => { add(c, 'tor', o.acc, 0.085, 0.09, 0.16, 0, 1.49, -0.012, Math.PI / 2); add(c, 'soft', o.acc, 0.06, 0.24, 0.025, 0.045, 1.35, 0.14, 0.05); },
  chain: (h, c) => add(c, 'thin', 0xe8c84a, 0.075, 0.1, 0.05, 0, 1.43, 0.045, -0.95),
  apron: (h, c, o) => { const a = o.kind === 'coat' ? 0x4a6a8a : LUM(o.top) > 0.6 ? 0x3d5a50 : 0xefe9dc; add(c, 'soft', a, 0.26, 0.36, 0.02, 0, 1.18, 0.15 + o.fat * 0.07, 0.04); add(o.pel, 'cone', a, 0.2, 0.36, 0.17, 0, 0.8, 0.03 + o.fat * 0.04).material = new T.MeshLambertMaterial({ color: a, side: T.DoubleSide }); },
  pack: (h, c, o) => { add(c, 'soft', o.acc, 0.29, 0.4, 0.15, 0, 1.24, -0.215); add(c, 'soft', o.acc2, 0.2, 0.15, 0.06, 0, 1.14, -0.3); for (const s of [-1, 1]) { const t = add(c, 'soft', o.acc, 0.032, 0.3, 0.018, s * 0.1, 1.3, 0.112, -0.12); t.castShadow = false; }; },
  bag: (h, c, o) => { const st = add(c, 'soft', 0x4a3524, 0.03, 0.62, 0.025, 0.0, 1.2, 0.15); st.rotation.z = 0.62; add(o.pel, 'soft', o.acc, 0.1, 0.2, 0.24, 0.24, 0.9, 0); },
  guitar: (h, c) => { const g = new T.Group(); g.position.set(0, 1.2, -0.2); g.rotation.z = 0.6; c.add(g); add(g, 'cyl', 0xb5712f, 0.17, 0.08, 0.17, 0, -0.16, 0, Math.PI / 2); add(g, 'cyl', 0xb5712f, 0.13, 0.08, 0.13, 0, 0.06, 0, Math.PI / 2); add(g, 'soft', 0x4a2f1c, 0.05, 0.6, 0.035, 0, 0.42, 0); },
};
const ACC = [0xc8553d, 0x2f7f7a, 0xd9a52f, 0x3f64a0, 0x6d4aa0, 0xe6e2d6, 0x2b2f36, 0x4d6b3a];
/** Beschreibung einer Person → vollständiges Aussehen. id = Schlüssel in ST, sonst Zufall aus seed */
export function lookOf(look, id, seed = 0) {
  const s = ST[id] || { sex: seed % 2 ? 'f' : 'm', hair: seed % 2 ? ['lang', 'dutt'][(seed >> 1) % 2] : ['kurz', 'buzz'][(seed >> 1) % 2], top: ['hoodie', 'jacket', 'tee', 'shirt'][seed % 4], beard: seed % 3 === 0 };
  const q = [...(id || 'x')].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, seed + 7);
  return { sex: s.sex || 'm', kind: s.top || 'tee', short: s.leg === 'short' || s.top === 'dress', hairK: s.hair === 'none' ? '' : s.hair || 'kurz', beard: s.beard && s.sex !== 'f', ex: s.ex || [], fat: s.fat || 0, h: s.h || 1, top: look.top, leg: look.leg === look.top ? 0x3a4150 : look.leg, hair: look.hair, skin: look.skin,
    shoe: id === 'police' ? 0x15171c : [0x2b2b30, 0xe8e4da, 0x6a4a30, 0x3a4a6a, 0xa8322c][q % 5], inner: LUM(look.top) > 0.55 ? 0x39424f : [0xece8df, 0xd9d2c0, 0x9aa7b4][q % 3], acc: ({ player: 0x1f6f42, mo: 0x2b2f36, runner: 0xd8432f, packer: 0x2b2f36 })[id] || ACC[q % 8], acc2: ACC[(q >> 3) % 8] };
}

// Haltungen für Handgriffe: [Rücken, Kopf, Oberarm R x, R z, Unterarm R, Oberarm L x, L z, Unterarm L, Knie]
const POSE = {
  '': [0.12, 0.25, -0.75, 0, -0.9, -0.75, 0, -0.9, 0], water: [0.22, 0.35, -0.95, -0.05, -0.5, -0.3, 0.1, -0.5, 0.12], fill: [0.25, 0.4, -0.9, 0, -0.5, -0.8, 0, -0.6, 0.1], harvest: [0.42, 0.25, -1.0, -0.15, -0.45, -1.05, 0.15, -0.5, 0.35], plant: [0.55, 0.3, -0.85, -0.1, -0.25, -0.85, 0.1, -0.3, 0.6], fert: [0.4, 0.3, -1.0, -0.05, -0.3, -0.4, 0.1, -0.5, 0.35], pest: [0.18, 0.2, -1.15, -0.1, -0.35, -0.2, 0.1, -0.4, 0.1],
  pack: [0.16, 0.5, -0.65, -0.3, -1.0, -0.65, 0.3, -1.0, 0], mix: [0.16, 0.5, -0.7, -0.25, -0.95, -0.6, 0.3, -1.05, 0], deal: [0.06, 0.05, -1.15, -0.1, -0.3, 0, 0.06, -0.25, 0], sample: [0.06, 0.05, -1.1, -0.1, -0.35, -0.2, 0.1, -0.9, 0], phone: [0.08, 0.5, -0.55, -0.35, -1.5, -0.25, 0.15, -1.25, 0], punch: [0.2, 0, -1.4, -0.1, -0.2, -0.9, 0.3, -1.8, 0.25],
  cross: [-0.03, 0.02, -0.5, -0.55, -1.75, -0.45, 0.6, -1.7, 0], hips: [-0.02, 0, 0.25, 0.75, -1.35, 0.25, -0.75, -1.35, 0], drink: [0, -0.1, -0.7, -0.25, -1.9, 0, 0.06, -0.2, 0], dance: [0.05, 0.05, -1.5, 0.35, -1.3, -1.5, -0.35, -1.3, 0.25], sit: [0.02, 0.05, -0.45, -0.1, -0.7, -0.45, 0.1, -0.7, 0], bike: [0.42, -0.25, -0.95, 0.05, -0.25, -0.95, -0.05, -0.25, 0], booth: [-0.05, 0, -2.6, 0.1, -0.7, -0.6, -0.2, -0.4, 0.1],
};
const SHAKE = { harvest: [9, 0.13], plant: [7, 0.12], pack: [11, 0.14], mix: [12, 0.16], fert: [10, 0.1], pest: [16, 0.05], water: [3, 0.05], punch: [14, 0.7], '': [8, 0.12], deal: [2.5, 0.05], drink: [1.2, 0.25] };
const IDLE = ['', 'phone', 'cross', 'hips', ''];

/** Bildausschnitt: Leute außerhalb werden weder bewegt noch gezeichnet (view.js setzt die Werte) */
export const CROWD = { x: 0, z: 0, w: 1e9, d: 1e9 };
export function human(look, id, seed, tools) {
  const o = lookOf(look, id, seed), M = D[o.sex], g = new T.Group(), rig = new T.Group(); g.add(rig);
  const b = M.bones.map((p, i) => { const q = new T.Bone(), a = D.par[i], r = a < 0 ? [0, 0, 0] : M.bones[a]; q.position.set(p[0] - r[0], p[1] - r[1], p[2] - r[2]); q.rotation.order = 'YXZ'; return q; });
  b.forEach((q, i) => (D.par[i] < 0 ? rig : b[D.par[i]]).add(q));
  rig.updateMatrixWorld(true);
  const mesh = new T.SkinnedMesh(dress(o.sex, o), cloth(o)); mesh.castShadow = mesh.receiveShadow = true; mesh.boundingSphere = mesh.geometry.boundingSphere; rig.add(mesh); mesh.bind(new T.Skeleton(b), new T.Matrix4());
  const at = (i) => { const k = new T.Group(), p = M.bones[i]; k.position.set(-p[0], -p[1], -p[2]); b[i].add(k); return k; };
  for (const i of [B.fol, B.for]) { const m = new T.Mesh(shoeGeo(o.shoe), BM), p = M.bones[i]; m.position.set(0, -p[1], -p[2] - 0.035); m.castShadow = true; b[i].add(m); }
  const chest = at(B.ch); o.pel = at(B.pel); if (o.sex === 'f') { chest.position.y -= 0.035; chest.position.z -= 0.012; }
  const hat = o.ex.some((e) => ['cap', 'police', 'captain', 'beanie', 'bucket', 'hat', 'sunhat', 'tophat'].includes(e));
  if (o.hairK) { let k = o.hairK; const m = new T.Mesh(hairGeo(k, o.hair), HM); if (hat && k !== 'buzz') { m.scale.set(0.93, k === 'kurz' ? 0.72 : 0.9, 0.93); if (k === 'dutt') { m.visible = false; const f = new T.Mesh(hairGeo('buzz', o.hair), HM); b[B.hd].add(f); } } b[B.hd].add(m); }
  if (o.ex.includes('bun')) add(b[B.hd], 'sph', o.hair, 0.052, 0.048, 0.05, 0, 0.2, -0.06);
  if (o.beard) b[B.hd].add(new T.Mesh(hairGeo('bart', o.hair), HM));
  if (o.kind === 'hoodie') { add(chest, 'tor', o.top, 0.105, 0.1, 0.24, 0, 1.475, -0.07, 1.25); }
  if (o.kind === 'coat' || o.kind === 'dress') { const ln = o.kind === 'coat' ? 0.5 : 0.46, m = new T.MeshLambertMaterial({ color: o.top, side: T.DoubleSide }); g.skirt = add(o.pel, 'cone', m, (o.sex === 'f' ? 0.228 : 0.234) + o.fat * 0.05, ln, 0.18 + o.fat * 0.07, 0, 1.03 - ln / 2, -0.02); g.skz = g.skirt.scale.z; }
  for (const e of o.ex) EX[e]?.(b[B.hd], chest, o);
  b[B.hd].scale.setScalar(1.1);
  const R = (i, x, y = 0, z = 0) => b[i].rotation.set(x, y, z);
  g.rig = rig; g.bones = b; g.look = o; g.hs = o.h * 0.97; g.k = 1; g.ph = Math.random() * 6; g.mv = g.bz = 0; g.sq = 0; g.sqT = 9; g.v = 0; g.run = 0; g.cur = POSE[''].slice(); g.idle = IDLE[(seed + (o.h * 10 | 0)) % IDLE.length]; g.it = 2 + Math.random() * 6; g.ib = 0; g.look0 = 0;
  rig.scale.x = o.sex === 'm' ? 0.92 : 0.97; g.lp = new T.Vector3(NaN); g.pop = (k = 1) => { g.sq = k; g.sqT = 0; };
  const hand = new T.Group(); hand.position.set(0, -0.09, 0.02); b[B.har].add(hand); g.tools = {}; g.tool = '';
  g.hold = (n) => { if (n === g.tool) return; g.tool = n; if (n && !g.tools[n]) { const t = new T.Group(); tools[n](t); t.traverse((q) => (q.castShadow = false)); hand.add(t); g.tools[n] = t; } for (const k in g.tools) g.tools[k].visible = k === n; };
  const base = b[0].position.clone();
  g.anim = (dt, moving, busy, act) => {
    if (!g.always && (Math.abs(g.position.x - CROWD.x) > CROWD.w || Math.abs(g.position.z - CROWD.z) > CROWD.d)) { rig.visible = false; return; } rig.visible = true;
    const e = Math.min(1, dt * 9), t = (g.tt = (g.tt || g.ph) + dt);
    // echtes Tempo aus der Bewegung: davon hängen Schrittlänge, Takt und Haltung ab
    if (dt > 0) { const d = Math.hypot(g.position.x - g.lp.x, g.position.z - g.lp.z); if (d < 1.5) g.v += (Math.min(6, d / dt) - g.v) * Math.min(1, dt * 8); g.lp.copy(g.position); }
    const v = moving ? Math.max(0.7, g.v) : 0, ride = act === 'bike'; g.mv += ((moving && !ride ? 1 : 0) - g.mv) * e; g.run += ((v > 2.4 ? 1 : 0) - g.run) * e; g.bz += ((busy ? 1 : 0) - g.bz) * e;
    const mv = g.mv, run = g.run; g.ph += dt * (moving ? 6.283 * v / (0.95 + 0.42 * v) : 0);
    const s = Math.sin(g.ph), c = Math.cos(g.ph), A = (0.4 + 0.2 * run) * mv, leg = (th, ca, fo, s, c) => { const f = Math.max(0, c); R(th, -A * s - 0.12 * run * mv); R(ca, (0.1 + (0.75 + 0.65 * run) * f * f + 0.15 * run) * mv); R(fo, (0.28 * s * (1 - run) - 0.12 * f + (s < 0 ? 0.35 * -s * run : 0)) * mv); };
    leg(B.thl, B.cal, B.fol, s, c); leg(B.thr, B.car, B.for, -s, -c);
    // Ruhe: Atmen, Gewicht verlagern, ab und zu umsehen, Handy, Arme verschränken
    if (!moving && !busy) { if ((g.it -= dt) < 0) { g.ib = g.ib ? 0 : 1; g.it = 3 + Math.random() * 6; g.look0 = (Math.random() - 0.5) * 1.1; } } else g.ib = 0;
    const idl = !moving && !busy && g.ib ? g.idle : '', kind = busy ? act ?? '' : ride ? 'bike' : act === 'sit' || act === 'dance' ? act : idl, want = POSE[kind] || POSE['']; const w = (g.pw = (g.pw || 0) + ((busy || ride || act === 'sit' || act === 'dance' || idl ? 1 : 0) - (g.pw || 0)) * Math.min(1, dt * 7));
    for (let i = 0; i < 9; i++) g.cur[i] += (want[i] - g.cur[i]) * Math.min(1, dt * (g.pw < 0.15 ? 30 : 9));
    const q = g.cur, sk = SHAKE[kind], wb = sk ? Math.sin(t * sk[0]) * sk[1] * w : 0, br = Math.sin(t * 1.7) * 0.012, ws = Math.sin(t * 0.55 + seed) * 0.03 * (1 - mv);
    const el = 0.16 + 0.12 * mv + 1.15 * run * mv, sa = A * (0.85 + 0.25 * run);
    const arm = (u, l, sg, x, z, f, s, wob) => { R(u, (sa * s - 0.05) * (1 - w) + (x + wob) * w, 0, sg * (0.05 + 0.05 * mv) * (1 - w) * -1 + z * w); R(l, (-el - Math.max(0, -s) * 0.3 * mv) * (1 - w) + (f - wob * 0.6) * w); };
    arm(B.uar, B.lar, 1, q[2], q[3], q[4], -s, wb); arm(B.ual, B.lal, -1, q[5], q[6], q[7], s, kind === 'punch' ? -wb : wb * 0.8);
    g.wv = (g.wv || 0) + ((g.wave && !busy ? 1 : 0) - (g.wv || 0)) * e; if (g.wv > 0.01) { const u = b[B.uar].rotation, l = b[B.lar].rotation; u.x += (-0.35 - u.x) * g.wv; u.z += (-2.2 - u.z) * g.wv; l.x += (-0.35 - l.x) * g.wv; l.z += ((Math.sin(t * 8) * 0.42 - 0.35) - l.z) * g.wv; }
    if (g.wv < 0.01) b[B.lar].rotation.z = 0;
    const knee = q[8] * w; if (knee > 0.01) { b[B.thl].rotation.x -= knee; b[B.thr].rotation.x -= knee * 0.8; b[B.cal].rotation.x += knee * 1.8; b[B.car].rotation.x += knee * 1.7; b[B.fol].rotation.x -= knee * 0.8; b[B.for].rotation.x -= knee * 0.9; }
    let py = Math.abs(c) * (0.022 + 0.035 * run) * mv - 0.02 * run * mv - knee * knee * 0.22 - knee * 0.03, pz = -knee * 0.12;
    if (kind === 'dance') { const d = Math.sin(t * 7.5); py += Math.abs(d) * 0.04 * w; b[0].rotation.z = d * 0.1; b[B.ch].rotation.z = -d * 0.14; }
    if (act === 'sit') { g.sit = Math.min(1, (g.sit || 0) + dt * 5); } else g.sit = Math.max(0, (g.sit || 0) - dt * 6);
    if (g.sit > 0) { const k = g.sit; for (const [a, d, f] of [[B.thl, B.cal, B.fol], [B.thr, B.car, B.for]]) { b[a].rotation.x += (-1.5 - b[a].rotation.x) * k; b[d].rotation.x += (1.5 - b[d].rotation.x) * k; b[f].rotation.x *= 1 - k; } py -= 0.43 * k; }
    if (ride) { g.pd = (g.pd || 0) + dt * (moving ? 3 + v * 1.4 : 0); const pe = (a, d, f, p) => { const u = Math.sin(p); b[a].rotation.x = -1.05 - u * 0.42; b[d].rotation.x = 1.25 + Math.cos(p + 0.6) * 0.45; b[f].rotation.x = -0.1; }; pe(B.thl, B.cal, B.fol, g.pd); pe(B.thr, B.car, B.for, g.pd + Math.PI); py += 0.0; pz = -0.12; }
    b[0].position.set(base.x + ws * 0.5, base.y + py, base.z + pz); R(0, 0, -0.1 * s * mv, kind === 'dance' ? b[0].rotation.z : ws * 0.8 + 0.035 * c * mv);
    const lean = (0.05 + 0.13 * run) * mv; R(B.sp, lean * 0.6 + q[0] * 0.5 * w, 0.1 * s * mv, -ws * 0.5); R(B.ch, lean * 0.4 + q[0] * 0.5 * w + br, 0.12 * s * mv, kind === 'dance' ? b[B.ch].rotation.z : -ws * 0.4);
    g.hy = (g.hy || 0) + ((moving || busy || idl === 'phone' ? 0 : g.look0) - (g.hy || 0)) * Math.min(1, dt * 3); R(B.nk, q[1] * 0.4 * w - lean * 0.3, g.hy * 0.4 - 0.1 * s * mv); R(B.hd, q[1] * 0.6 * w - lean * 0.4, g.hy * 0.6, 0);
    if (g.skirt) g.skirt.scale.z = g.skz * (1 + Math.abs(s) * A * 1.5 + (g.sit || 0) * 0.5);
    hand.rotation.x = -(b[B.sp].rotation.x + b[B.ch].rotation.x + b[B.uar].rotation.x + b[B.lar].rotation.x);
    g.sqT += dt; const sq = g.sqT < 1.2 ? g.sq * Math.exp(-g.sqT * 6) * Math.cos(g.sqT * 17) : 0, kk = g.k * g.hs; g.scale.set(kk * (1 - sq * 0.05), kk * (1 + sq * 0.09), kk * (1 - sq * 0.05));
  };
  g.anim(0.001, false, false);
  return g;
}

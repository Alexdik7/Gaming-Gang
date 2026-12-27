// Baukasten: sammelt einfache Formen zu EINER Geometrie je Figur (Farbe, Glanz, Leuchten und Gelenk pro Eckpunkt).
import * as THREE from 'three';
import { leicht, LEICHT } from './leicht.js';
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(), v = new THREE.Vector3(), n3 = new THREE.Matrix3();
const SPH = [new THREE.SphereGeometry(1, 22, 15), new THREE.SphereGeometry(1, 13, 9)], SPL = [new THREE.SphereGeometry(1, 12, 8), new THREE.SphereGeometry(1, 7, 5)], CYL = {}, TOR = {}, KUG = {};
// Karte: so viele Ecken, dass ein Kreis vom Radius r höchstens einen halben Bildpunkt vom runden abweicht
const eck = (r, max, fein = 1) => Math.max(4, Math.min(max, Math.ceil(Math.PI / Math.acos(Math.max(.3, 1 - LEICHT.bogen * fein / Math.max(r, .001))))));
const kugel = (r, max, fein) => { const n = eck(r, max, fein), h = Math.max(3, Math.round(n * .64)); return KUG[n + '|' + h] ||= new THREE.SphereGeometry(1, n, h); };

export class Kit {
  // tausch = Farbtausch eines Kostüms, grob = Kostümteile auf der Karte mit wenigen Flächen (dort ist die Figur nur 60 Punkte hoch)
  constructor(lod = 0, fein = 1) { this.lod = lod; this.fein = fein; /* unter 1: große Figuren wie die Endformen */ this.P = []; this.N = []; this.C = []; this.J = []; this.G = []; this.I = []; }
  // Rohdaten anhängen: geo mit Matrix m, Farbe, Gelenk j, Glanz g, Leuchten e
  geo(j, geo, m, col, o = {}) {
    const F = this.tausch; if (F) { const f = h => F[j + h] || F[h] || h; if (o.col2) o = { ...o, col2: F[col + '/' + o.col2] || f(o.col2) }; col = f(col); } // Kostüm: Farbe gegen Farbe, auf Wunsch nur an einem Gelenk oder nur in einem Verlauf
    const b = this.P.length / 3, p = geo.attributes.position, n = geo.attributes.normal; n3.getNormalMatrix(m); C.set(col); const c2 = o.col2 ? new THREE.Color(o.col2) : null;
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i), ly = p.getY(i), lz = p.getZ(i); v.set(lx, ly, lz).applyMatrix4(m); this.P.push(v.x, v.y, v.z); v.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(n3).normalize(); this.N.push(v.x, v.y, v.z);
      let r = C.r, g = C.g, bl = C.b; if (c2) { const f = o.mix ? o.mix(lx, ly, lz) : ly * .5 + .5; r += (c2.r - r) * f; g += (c2.g - g) * f; bl += (c2.b - bl) * f; } this.C.push(r, g, bl); this.J.push(j, 0, 0, 0); this.G.push(o.gloss || 0, o.glow || 0);
    }
    const flip = m.determinant() < 0; if (geo.index) for (let i = 0; i < geo.index.count; i += 3) { const a = geo.index.getX(i), c = geo.index.getX(i + 1), d = geo.index.getX(i + 2); if (flip) this.I.push(b + a, b + d, b + c); else this.I.push(b + a, b + c, b + d); }
    return this;
  }
  mat(pos, rot, s) { E.set(...(rot || [0, 0, 0])); Q.setFromEuler(E); return M.compose(V(pos), Q, V(s)); }
  ball(j, col, pos, r, o = {}) { const s = typeof r === 'number' ? [r, r, r] : r; const R = Math.max(...s), lo = o.lo || this.grob || R < .128; return this.geo(j, this.lod && LEICHT.bogen ? kugel(R, lo ? 7 : 13, this.fein) : (lo ? SPL : SPH)[this.lod], this.mat(pos, o.rot, s), col, o); }
  // Kugelschale mit Öffnung nach vorn (Weste, Schürze): arc = Breite der Öffnung, th = [oben, unten] 0…1
  shell(j, col, pos, s, arc, th = [0, 1], o = {}) { const g = new THREE.SphereGeometry(1, this.lod ? 16 : 26, this.lod ? 8 : 12, -Math.PI * 1.5 + arc / 2, Math.PI * 2 - arc, th[0] * Math.PI, (th[1] - th[0]) * Math.PI); return this.geo(j, g, this.mat(pos, o.rot, s), col, o); }
  cyl(j, col, pos, r1, r2, h, o = {}) { const N = this.lod && LEICHT.bogen && !(o.seg < 9) ? eck(Math.max(r1, r2), o.seg || 18, this.fein) : o.seg || 18, k = r1.toFixed(3) + '|' + r2.toFixed(3) + '|' + h.toFixed(3) + (o.open ? 'o' : '') + N; const g = CYL[k] ||= new THREE.CylinderGeometry(r2, r1, h, N, 1, !!o.open); return this.geo(j, g, this.mat(pos, o.rot, o.s || [1, 1, 1]), col, o); }
  cone(j, col, pos, r, h, o = {}) { return this.cyl(j, col, pos, r, .001, h, { seg: 10, ...o }); }
  spike(j, col, base, dir, r, h, o = {}) { const d = V(dir).normalize(), p = V(base).addScaledVector(d, h / 2); Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); const g = CYL['s' + r + h + (o.seg || 9)] ||= new THREE.CylinderGeometry(.001, r, h, o.seg || 9, 1); return this.geo(j, g, M.compose(p, Q, V([1, 1, 1])), col, o); }
  ring(j, col, pos, R, r, o = {}) { const B = this.lod && LEICHT.bogen, A = B ? eck(r, this.grob ? 4 : 6, this.fein) : this.grob ? 4 : this.lod ? 6 : 8, D = B ? Math.max(8, eck(R + r, this.grob ? 14 : 18, this.fein)) : this.grob ? R > .15 ? 14 : 8 : this.lod ? 18 : 28, g = TOR[R.toFixed(3) + '|' + r.toFixed(3) + '|' + A + '|' + D] ||= new THREE.TorusGeometry(R, r, A, D); return this.geo(j, g, this.mat(pos, o.rot, o.s || [1, 1, 1]), col, o); }
  // Schlauch durch Punkte mit Radiusverlauf, flat drückt ihn platt (Blätter, Haarbüschel, Schwanz)
  tube(j, col, pts, rad, o = {}) {
    const cv = new THREE.CatmullRomCurve3(pts.map(V)), S = this.lod ? Math.max(2, Math.round((o.seg || 10) * (this.grob ? .45 : .65))) : o.seg || 10, K = this.lod ? eck(LEICHT.bogen ? Math.max(...[0, .3, .6, 1].map(u => typeof rad === 'function' ? rad(u) : Array.isArray(rad) ? rad[0] + (rad[1] - rad[0]) * u : rad)) : 9, Math.min(this.grob ? 4 : 6, o.ring || 7), this.fein) : o.ring || 7, flat = o.flat ?? 1, P = [], N = [], I = [], fr = o.up ? null : cv.computeFrenetFrames(S, false), up = o.up && V(o.up);
    for (let i = 0; i <= S; i++) {
      const u = i / S, c = cv.getPointAt(u), t = cv.getTangentAt(u), r = Math.max(.001, typeof rad === 'function' ? rad(u) : Array.isArray(rad) ? rad[0] + (rad[1] - rad[0]) * u : rad); let a, b; if (up) { a = new THREE.Vector3().crossVectors(up, t).normalize(); b = new THREE.Vector3().crossVectors(t, a).normalize(); } else { a = fr.normals[i]; b = fr.binormals[i]; }
      for (let k = 0; k < K; k++) { const w = k / K * Math.PI * 2, x = Math.cos(w), y = Math.sin(w); P.push(c.x + a.x * x * r + b.x * y * r * flat, c.y + a.y * x * r + b.y * y * r * flat, c.z + a.z * x * r + b.z * y * r * flat); const nx = a.x * x * flat + b.x * y, ny = a.y * x * flat + b.y * y, nz = a.z * x * flat + b.z * y, l = Math.hypot(nx, ny, nz) || 1; N.push(nx / l, ny / l, nz / l); }
    }
    for (let i = 0; i < S; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K, c = a + K, d = b + K; I.push(a, b, c, b, d, c); }
    for (const [i0, s] of [[0, 1], [S, -1]]) for (let k = 1; k < K - 1; k++) { const q = i0 * K; if (s > 0) I.push(q, q + k + 1, q + k); else I.push(q, q + k, q + k + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return this.geo(j, g, M.identity(), col, o);
  }
  limb(j, col, pts, r1, r2, o = {}) { this.tube(j, col, pts, [r1, r2], { seg: 8, ring: 9, ...o }); this.ball(j, o.col2 || col, pts[pts.length - 1], r2, { lo: 1 }); return this.ball(j, col, pts[0], r1, { lo: 1 }); }
  leaf(j, col, base, dir, len, w, o = {}) { // Blatt mit Mittelrippe
    const d = V(dir).normalize(), up = V(o.up || [0, 0, 1]), b = V(base), bend = o.bend ?? .18, q = k => b.clone().addScaledVector(d, len * k).addScaledVector(up, -bend * len * k * k), pts = [0, .35, .7, 1].map(k => q(k).toArray());
    const side = new THREE.Vector3().crossVectors(d, up).normalize(), nrm = new THREE.Vector3().crossVectors(side, d);
    this.tube(j, col, pts, u => w * Math.sin(Math.PI * Math.min(1, u * .92 + .08)) ** .8 * (1 - u * .25) + .004, { up: nrm.toArray(), flat: .2, seg: 9, ring: 8, gloss: .25, ...o, up: nrm.toArray() });
    if (this.grob) return this; return this.tube(j, o.rib || '#c8f06a', pts.map(p => [p[0] + nrm.x * w * .17, p[1] + nrm.y * w * .17, p[2] + nrm.z * w * .17]), u => w * .1 * (1 - u) + .003, { seg: 6, ring: 5, gloss: .2 });
  }
  tuft(j, col, pts, w, o = {}) { return this.tube(j, col, pts, u => w * Math.min(1, .62 + u * 1.6) * (1 - u ** 1.7) ** .85 + .002, { seg: 10, ring: 8, flat: .62, ...o }); }
  // Lachender Mund auf einer Ellipsoid-Fläche: Zähne, Rachen, Zunge
  // Loft zwischen Ellipsen: rings = [[y, rx, rz, dz]]
  loft(j, col, pos, rings, o = {}) {
    const n = this.lod && LEICHT.bogen ? Math.max(10, eck(Math.max(...rings.map(q => Math.max(q[1], q[2]))), 26, this.fein)) : 26, P = [], I = []; rings.forEach(([y, rx, rz, dz = 0]) => { for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2; P.push(Math.cos(w) * rx, y + (o.tilt ? Math.sin(w) * o.tilt * (y > 0 ? 1 : 0) : 0), Math.sin(w) * rz + dz); } });
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n); } const t = (rings.length - 1) * n; for (let i = 1; i < n - 1; i++) I.push(t, t + i + 1, t + i);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return this.geo(j, g, this.mat(pos, o.rot, [1, 1, 1]), col, o);
  }
  smile(j, c, s, y, w, h, o = {}) {
    const N = 12, col = [o.teeth || '#fffdf4', '#6b1420', '#6b1420', '#ff7d86'], P = [], z = (x, yy) => { const q = 1 - ((x - c[0]) / s[0]) ** 2 - ((yy - c[1]) / s[1]) ** 2; return c[2] + s[2] * Math.sqrt(Math.max(.02, q)) + .008; };
    for (let b = 0; b < 3; b++) { const g = new THREE.BufferGeometry(), p = [], nn = [], id = [], f0 = b === 0 ? 0 : b === 1 ? .3 : .68, f1 = b === 0 ? .3 : b === 1 ? .68 : 1; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, x = c[0] + (o.x || 0) + u * w, top = y + u * u * h * .38 + (o.tilt || 0) * u, bot = y - h * Math.sqrt(Math.max(0, 1 - u * u)) * .98 + u * u * h * .38 + (o.tilt || 0) * u; for (const f of [f0, f1]) { const yy = top + (bot - top) * f; p.push(x, yy, z(x, yy) + b * .001); nn.push(0, .1, 1); } } for (let i = 0; i < N; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(id); this.geo(j, g, M.identity(), b === 0 && o.teeth !== 0 ? col[0] : col[b + 1], {}); }
    return this;
  }
  build(skin = true) {
    if (skin && this.lod) return leicht(this.P, this.N, this.C, this.G, this.J, this.I, LEICHT.zelle * this.fein); // Karte: sparsam, Menü und Vorschaubilder: volle Feinheit
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(this.G, 2));
    if (skin) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.J, 4)); const w = new Float32Array(this.J.length); for (let i = 0; i < w.length; i += 4) w[i] = 1; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); }
    g.setIndex(this.I); return g;
  }
}

// Ein gemeinsames Material: weiches Licht, Randlicht, Glanz und Leuchten aus den Eckpunkten
export function figureMaterial(o = {}) {
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 46, specular: 0xffffff, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aM; varying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aM;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;')
      .replace('#include <specularmap_fragment>', 'float specularStrength = vM.x * 0.55;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vM.y;')
      .replace('#include <opaque_fragment>', 'float rim = pow(1.0 - saturate(normal.z), 2.6); outgoingLight += (diffuseColor.rgb * .55 + vec3(.10, .12, .16)) * rim * saturate(normal.y * .6 + .55);\n#include <opaque_fragment>');
  };
  return m;
}

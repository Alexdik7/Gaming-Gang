// Modelle der Dinge: gleiche Form in der Hand, am Boden und als Bildchen
import * as THREE from 'three';
import { I, D, AB } from '../data/dinge.js';
import { quader as Q, zusammen } from './figur.js';
const KL = [0, [0xc79a64, 0xd9b17c, 0xe8c896], [0x7e858d, 0x969ca3, 0xb4b9be], [0xc9683c, 0xe48c58, 0xf7b488], [0xa9b4bf, 0xced8e0, 0xf2f7fa], [0x8f7bff, 0x7ff0e6, 0xe6fbff]], BAND = [0, 0x6a4a30, 0x4a4658, 0x2f6f73, 0x8a3f4e, 0x3a2f5c];
const stiel = (l, band) => { const t = []; for (let i = 0; i < 6; i++) t.push(Q(.05, l / 5 + .03, .05, i === 1 || i === 2 ? band : 0x8b6238, .02, { y: -.12 + i * l / 5, x: Math.sin(i * .5) * .025 })); return t; };
const klotz = (l, o = {}) => l.map(([x, y, z, w, h, d, f, g = 0, r = .03]) => Q(w, h, d, f, r, { x, y, z, glut: g, seg: 2, ...o }));
const brocken = (a, b, g = 0) => klotz([[0, 0, 0, .24, .2, .22, a, g], [.1, .06, .05, .14, .16, .15, b, g], [-.1, .04, -.04, .12, .13, .14, b, g], [.02, .12, -.03, .13, .1, .12, a, g]]), barren = (a, b) => [Q(.36, .11, .18, a, .025, { oben: .86 }), Q(.28, .03, .11, b, .012, { y: .055 })];
function bau(d) {
  if (d.wz) { const [a, b, c] = KL[d.stufe], g = d.stufe === 5 ? .22 : 0, band = BAND[d.stufe], K = (x, y, w, h, f, q = .07) => Q(w, h, q, f, .02, { x, y, glut: g });
    if (d.wz === 'hacke') return [...stiel(.625, band), Q(.13, .12, .08, 0x4a4658, .02, { y: .6 }), K(.13, .6, .17, .1, a), K(.26, .565, .13, .075, b), K(.35, .51, .08, .06, c), K(-.12, .62, .13, .13, b), K(-.2, .6, .07, .09, c)];
    if (d.wz === 'axt') return [...stiel(.625, band), Q(.11, .16, .08, 0x4a4658, .02, { y: .53 }), K(.13, .53, .15, .18, a), K(.21, .53, .09, .28, b, .05), K(.26, .53, .05, .34, c, .03), K(-.09, .53, .08, .1, a)];
    if (d.wz === 'schaufel') return [...stiel(.56, band), Q(.16, .045, .05, 0x6b4c35, .015, { y: -.13 }), K(.02, .5, .1, .07, a), K(.02, .6, .2, .2, b, .05), K(.02, .71, .15, .08, c, .035), K(.02, .76, .08, .05, c, .03)];
    return [Q(.05, .2, .05, band, .02, { y: -.05 }), Q(.08, .06, .08, 0xf0c860, .02, { y: -.17 }), Q(.26, .05, .08, 0xf0c860, .02, { y: .07 }), K(0, .2, .1, .24, a, .035), K(.005, .4, .1, .22, b, .03), K(.012, .56, .08, .14, b, .026), K(.02, .66, .045, .09, c, .02), K(.045, .3, .02, .44, c, .02)]; }
  switch (d.k) {
    case 'stock': return stiel(.55, 0x7a5738); case 'faser': return [-2, -1, 0, 1, 2].map(i => Q(.035, .46, .035, i % 2 ? 0x9fbf62 : 0x7ea24a, .012, { x: i * .045, z: Math.abs(i) * .02 })).concat(Q(.25, .06, .12, 0xd9b17c, .02));
    case 'fell': return klotz([[0, 0, 0, .4, .1, .32, 0xefe3cc, 0, .05], [.1, .05, .05, .2, .08, .16, 0xf9f1e0, 0, .04], [-.1, .05, -.05, .18, .08, .15, 0xe2d3b8, 0, .04]]);
    case 'kohle_d': return brocken(0x2a2a32, 0x42424e); case 'kupfer_d': return brocken(0xc9683c, 0x58b09a); case 'eisen_d': return brocken(0xa98a78, 0xd9bca8); case 'gold_d': return brocken(0xe0a92c, 0xfff0a0);
    case 'kupfer_b': return barren(0xd97b47, 0xf7b488); case 'eisen_b': return barren(0xbcc6cf, 0xf2f7fa); case 'gold_b': return barren(0xf0bd3c, 0xfff0a8);
    case 'quarz_d': return klotz([[0, .03, 0, .12, .4, .12, 0xffd766, .5, .05], [.11, -.04, .03, .09, .26, .09, 0xff9f38, .5, .04], [-.1, -.06, -.02, .09, .2, .09, 0xfff0b0, .5, .04]]); case 'azur_d': return brocken(0x2f6fd6, 0x8fd0ff, .1); case 'splitter_d': return [Q(.16, .34, .13, 0x7ff0e6, .05, { y: .05, glut: .5, oben: .35 }), Q(.16, .16, .13, 0x8f7bff, .05, { y: -.17, glut: .4 }), Q(.07, .2, .06, 0xe6fbff, .02, { x: .12, y: -.06, glut: .6, oben: .3 })];
    case 'staub': return klotz([[0, -.06, 0, .32, .08, .26, 0x8f7bff, .35], [.03, 0, .02, .2, .08, .16, 0x7ff0e6, .45], [0, .06, 0, .09, .07, .08, 0xe6fbff, .6], [.17, -.07, .1, .06, .05, .06, 0xe6fbff, .6]]);
    case 'beere': return klotz([[-.08, 0, 0, .15, .15, .15, 0xb33a5c, .05, .07], [.08, -.02, .05, .15, .15, .15, 0xd0486a, .05, .07], [.02, .03, -.1, .14, .14, .14, 0x8e2c4c, .05, .06], [0, .12, 0, .05, .08, .05, 0x5b8f43]]).concat(Q(.16, .03, .08, 0x6fa84c, .01, { x: .06, y: .14 }));
    case 'apfel': case 'bratapfel': { const b = d.k[0] === 'b'; return [Q(.3, .28, .3, b ? 0xb9622c : 0xcf4436, .12), Q(.2, .12, .06, b ? 0xe09a50 : 0xf0a04a, .05, { y: .03, z: -.13 }), Q(.03, .1, .03, 0x5a3f2c, .01, { y: .17 }), Q(.12, .025, .07, b ? 0xf0d8a0 : 0x6fa84c, .01, { x: .07, y: .18 })]; }
    case 'dattel': return klotz([[-.08, 0, 0, .1, .22, .1, 0x7a4326, .03, .045], [.05, -.03, .05, .1, .22, .1, 0x955a34, .03, .045], [.05, .03, -.08, .1, .2, .1, 0x6a3820, .03, .045]]);
    case 'fleisch': case 'braten': { const b = d.k[0] === 'b'; return [Q(.32, .2, .22, b ? 0x8f4f2a : 0xd8606a, .08), Q(.24, .05, .16, b ? 0xb9733f : 0xf2a6a4, .02, { y: .09 }), Q(.07, .07, .2, 0xf4ead6, .03, { x: .2, z: 0 }), Q(.06, .12, .07, 0xf4ead6, .025, { x: .25 })]; }
    case 'pilz': return [Q(.13, .2, .13, 0xf0dcb8, .04, { y: -.07 }), Q(.34, .14, .34, 0xa8683a, .06, { y: .08, oben: .7 }), Q(.06, .03, .06, 0xe0b078, .01, { x: .06, y: .15 })];
    case 'eintopf': return [Q(.38, .2, .38, 0x7a5238, .08, { y: -.04 }), Q(.42, .05, .42, 0x8f6446, .02, { y: .06 }), Q(.32, .04, .32, 0xc97b34, .01, { y: .075 }), ...klotz([[.07, .11, .05, .1, .06, .1, 0xa8683a], [-.08, .11, -.03, .08, .06, .08, 0xb33a5c], [.03, .11, -.1, .07, .05, .07, 0x6fa84c]])];
  } throw Error('Modell fehlt: ' + d.k);
}
const geo = {}, bilder = {};
export const dingGeo = id => geo[id] ||= zusammen(bau(I(id)));
// Bildchen: einmal mit dem Renderer gemalt, dann als Bild gemerkt
let sz, cam, mat, rt;
export function dingBild(r, id) {
  if (bilder[id]) return bilder[id]; const N = 112;
  if (!sz) { sz = new THREE.Scene(); cam = new THREE.OrthographicCamera(-.5, .5, .5, -.5, .1, 10); cam.position.set(1.4, 1.5, -3); cam.lookAt(0, 0, 0); mat = new THREE.ShaderMaterial({ vertexShader: 'attribute vec3 farbe; attribute float glut; varying vec3 n,f; varying float g; void main(){ n=normalize(mat3(modelMatrix)*normal); f=farbe; g=glut; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 n,f; varying float g; void main(){ vec3 c=f*f; float d=max(dot(normalize(n),normalize(vec3(.5,1.1,-.7))),0.); c*=.42+d*.95+g*.7; gl_FragColor=vec4(sqrt(min(c,1.)),1.); }' }); rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }); }
  const d = I(id), g = dingGeo(id); g.computeBoundingBox(); const m = new THREE.Mesh(g, mat), c = g.boundingBox.getCenter(new THREE.Vector3()), s = new THREE.Group(); m.position.copy(c).negate(); s.add(m); s.rotation.set(0, d.wz || d.k === 'stock' ? -.35 : .2, d.wz || d.k === 'stock' ? .75 : 0); const q = g.boundingBox.getSize(new THREE.Vector3()); s.scale.setScalar(d.wz || d.k === 'stock' ? .9 / Math.max(q.x, q.y) : .8 / Math.max(q.x, q.y, q.z)); sz.add(s);
  const alt = r.getRenderTarget(), ca = r.getClearAlpha(); r.setRenderTarget(rt); r.setClearAlpha(0); r.clear(); r.render(sz, cam); const a = new Uint8Array(N * N * 4); r.readRenderTargetPixels(rt, 0, 0, N, N, a); r.setRenderTarget(alt); r.setClearAlpha(ca); sz.remove(s);
  const k = document.createElement('canvas'); k.width = k.height = N; const x = k.getContext('2d'), b = x.createImageData(N, N); for (let y = 0; y < N; y++) b.data.set(a.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4); for (let i = 3; i < b.data.length; i += 4) if (b.data[i] && b.data[i] < 255) for (let j = 1; j < 4; j++) b.data[i - j] = Math.min(255, b.data[i - j] * Math.sqrt(255 / b.data[i])); x.putImageData(b, 0, 0); return bilder[id] = k.toDataURL();
}
export const alleDinge = () => D.map((_, i) => i + AB);

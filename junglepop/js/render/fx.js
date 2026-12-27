// Gebündelte Zeichner: Gelees, Teilchen und Bodenmarken – je EIN Zeichenaufruf, Formen entstehen im Shader.
import * as THREE from 'three';
import { TILT } from './stage.js';
const CU = `vec3(0., ${Math.cos(TILT).toFixed(5)}, ${(-Math.sin(TILT)).toFixed(5)})`, HEAD = 'precision highp float;';
export const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

class Batch { // attrs: { name: Größe }
  constructor(scene, max, attrs, plane, mat, order) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', plane.attributes.position); g.setAttribute('uv', plane.attributes.uv); g.setIndex(plane.index); this.A = {}; this.max = max; this.n = 0; this.S = attrs;
    for (const k in attrs) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * attrs[k]), attrs[k]); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.A[k] = a; } g.instanceCount = 0;
    const m = this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, ...mat })); m.frustumCulled = false; m.renderOrder = order; scene.add(m);
  }
  begin() { this.n = 0; }
  end() { this.g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) for (const k in this.A) { const a = this.A[k]; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * this.S[k]); a.needsUpdate = true; } }
}

export class Gels extends Batch {
  constructor(scene, tex) {
    tex.colorSpace = THREE.NoColorSpace; tex.premultiplyAlpha = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 2;
    super(scene, 900, { iP: 4, iS: 4, iF: 4 }, new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, .5, 0), {
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { map: { value: tex }, t: { value: 0 } },
      vertexShader: `attribute vec4 iP, iS, iF; varying vec2 u; varying vec4 vF; varying vec2 vC; void main(){ u = uv; vF = iF; float nah = step(50., iP.w); vC = vec2(iP.w - nah * 100., iS.w); vec2 q = vec2(position.x * iS.x, position.y * iS.y); float c = cos(iS.z), s = sin(iS.z); q.y -= .42 * iS.y; q = vec2(q.x * c - q.y * s, q.x * s + q.y * c); q.y += .42 * iS.y; vec3 w = vec3(iP.x, 0., iP.y) + vec3(q.x, 0., 0.) + ${CU} * (q.y + iP.z); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); gl_Position.z -= nah * .0375; }`,   // cell + 100 = auf einer Brücke, also vor dem Holz
      fragmentShader: `${HEAD} uniform sampler2D map; uniform float t; varying vec2 u; varying vec4 vF; varying vec2 vC; void main(){ float cell = floor(vC.x + .5);
        vec2 cl = cell < 11.5 ? vec2(mod(cell, 6.), floor(cell / 6.)) : vec2(mod(cell - 12., 3.), 1. + floor((cell - 11.5) / 3.)); float sz = cell < 11.5 ? 6. : 3.; vec2 uu = clamp(u, .012, .988); vec4 c = texture2D(map, vec2((cl.x + uu.x) / sz, 1. - (cl.y + 1. - uu.y) / sz)); vec2 p = u - vec2(.5, .47); float r = length(p) * 2.; vec3 k = c.rgb;
        if (vF.y > .01) { float ice = smoothstep(.35, 1., r) * .75 + .32; float cr = abs(sin(p.x * 17. + vF.w) * sin(p.y * 15. - p.x * 9.)); ice += smoothstep(.75, 1., cr) * .35; k = mix(k, vec3(.80, .95, 1.) * c.a, clamp(ice * vF.y, 0., .9)); }
        float cz = vF.z; if (cell > 11.5 && cell < 16.5) { float ph = floor(cz + .05); cz = step(.3, cz - ph); for (int i = 0; i < 3; i++) { if (float(i) >= ph) break; vec3 b = cell > 15.5 ? (i == 0 ? vec3(.90, .36, .15) : i == 1 ? vec3(.17, .50, .15) : vec3(.68, .10, .14)) : cell > 14.5 ? (i == 0 ? vec3(.84, .50, .15) : i == 1 ? vec3(.17, .32, .14) : vec3(.70, .07, .14)) : i == 0 ? vec3(.88, .55, .15) : i == 1 ? vec3(.10, .34, .15) : vec3(.30, .72, .13); vec2 e = u - b.xy; float w = atan(e.y, e.x), d = length(e) - b.z * (1. + .09 * sin(w * 5. + float(i) * 2.1)); if (d < 0.) discard; k = mix(k, k * .5, smoothstep(.05, .0, d)); k = mix(k, min(k * 1.5 + .22 * c.a, vec3(c.a)), smoothstep(.016, .0, d)); } k = mix(k, k * vec3(.86, .82, .9), ph * .12); }
        if (cz > .01) { float a = atan(p.y, p.x), l = abs(fract(a * .9549 + .22 * sin(r * 8. + vF.w)) - .5) * r; k = mix(k, vec3(.06, .22, .38) * c.a, smoothstep(.07, .02, l) * smoothstep(.06, .2, r) * .75 * cz); k = mix(k, vec3(1.) * c.a, smoothstep(.035, .0, abs(l - .085)) * .5 * cz); }
        float al = vC.y; if (al > 1.5) { float w = sin(u.x * 21. + u.y * 9. + vF.w * 3.) + sin(u.y * 17. - u.x * 12. + vF.w * 5.); float sp = step(14.5, cell); k = mix(k, vec3(dot(k, vec3(.33))), .35 * (1. - sp)); k = mix(k, vec3(.30, .52, .24) * c.a, smoothstep(.25, .5, w) * (.55 - .33 * sp)); al = mix(.36 + .3 * smoothstep(.62, 1., r), .74, sp); }
        k = mix(k, vec3(1., .98, .9) * c.a, vF.x); gl_FragColor = vec4(k, c.a) * al; if (gl_FragColor.a < .01) discard; }` }, 3);
  }
  put(x, y, lift, cell, sx, sy, rot, al, fl, fr, cr, seed) { const i = this.n; if (i >= this.max) return; this.n++; const a = this.A.iP.array, b = this.A.iS.array, c = this.A.iF.array, k = i * 4; a[k] = x; a[k + 1] = y; a[k + 2] = lift; a[k + 3] = cell; b[k] = sx; b[k + 1] = sy; b[k + 2] = rot; b[k + 3] = al; c[k] = fl; c[k + 1] = fr; c[k + 2] = cr; c[k + 3] = seed; }
}

// Formen: 0 Tropfen, 1 Ring, 2 Stern, 3 Wolke, 4 Streif, 5 Flocke, 6 Blatt, 7 Note, 8 Flamme, 9 Münze, 10 Herz-Funke
export const SH = { drop: 0, ring: 1, star: 2, puff: 3, streak: 4, flake: 5, leaf: 6, note: 7, flame: 8, coin: 9, glow: 10, seil: 11, kette: 12, netz: 13, blitz: 14, honig: 15, bern: 16, zzz: 17, blase: 18, wurm: 19 };
export class Parts extends Batch {
  constructor(scene) {
    super(scene, 640, { iP: 4, iS: 4, iC: 3 }, new THREE.PlaneGeometry(1, 1), { uniforms: { t: { value: 0 }, nah: { value: 24 } },
      vertexShader: `uniform float nah; attribute vec4 iP, iS; attribute vec3 iC; varying vec2 u; varying vec3 c; varying vec2 k; varying float z; void main(){ u = position.xy * 2.; c = iC; k = iS.zw; z = iS.x; float a = cos(iP.w), s = sin(iP.w); vec2 q = position.xy * iS.xy; q = vec2(q.x * a - q.y * s, q.x * s + q.y * a); vec3 w = vec3(iP.x + q.x, iP.z, iP.y) + ${CU} * q.y + vec3(0., .848, .53) * nah; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
      fragmentShader: `${HEAD} varying vec2 u; varying vec3 c; varying vec2 k; varying float z; float sm(float d, float w){ return smoothstep(w, -w, d); } void main(){ float s = k.x + .5, a = 0., r = length(u); vec3 o = c;
        if (s < 1.) { a = sm(r - .92, .08); o = mix(c * .72, c * 1.12 + .06, smoothstep(-.7, .6, u.y - u.x * .3)); o = mix(o, vec3(1.), sm(length(u - vec2(-.3, .38)) - .2, .12) * .85); }
        else if (s < 2.) { a = sm(abs(r - .82) - .13, .06); }
        else if (s < 3.) { float d = pow(abs(u.x), .55) + pow(abs(u.y), .55); a = sm(d - .95, .12); o = mix(c, vec3(1.), sm(r - .28, .2)); }
        else if (s < 4.) { float b = r + .1 * sin(atan(u.y, u.x) * 5. + 1.3); a = sm(b - .82, .14); o = mix(c * .84, min(c * 1.12, vec3(1.)), smoothstep(-.6, .5, u.y)); }
        else if (s < 5.) { a = (1. - smoothstep(.2, 1., abs(u.y))) * smoothstep(-1., .8, u.x) * step(u.x, .98); }
        else if (s < 6.) { float g = atan(u.y, u.x), q = abs(mod(g + .5236, 1.0472) - .5236); vec2 p = r * vec2(cos(q), sin(q)); a = max(sm(p.y - .075, .05) * step(p.x, .92), sm(abs(p.y - (p.x - .5) * .9 ) - .05, .05) * step(.5, p.x) * step(p.x, .8)); }
        else if (s < 7.) { float w = .5 * (1. - u.x * u.x); a = sm(abs(u.y) - w, .06); o = mix(c, c * 1.3 + .1, step(0., u.y)); o = mix(o, c * .7, sm(abs(u.y) - .03, .04)); }
        else if (s < 8.) { float d = length((u - vec2(-.25, -.5)) * vec2(.85, 1.15)) - .36; d = min(d, max(abs(u.x - .1) - .07, abs(u.y - .15) - .65)); d = min(d, max(abs(u.y - .62 + (u.x - .1) * .5) - .16, abs(u.x - .33) - .28)); a = sm(d, .06); }
        else if (s < 9.) { float y = u.y * .5 + .5, w = .62 * sqrt(max(0., 1. - y)) * smoothstep(-.02, .3, y); a = sm(abs(u.x) - w, .12); o = mix(vec3(1., .95, .55), c, smoothstep(.0, .75, y + abs(u.x) * .5)); }
        else if (s < 10.) { a = sm(r - .9, .08); o = mix(vec3(1., .82, .2), vec3(.86, .52, .06), sm(abs(r - .82) - .1, .05)); o = mix(o, vec3(1., .96, .7), sm(length(u - vec2(-.25, .3)) - .22, .15)); }
        else if (s < 11.) { a = pow(max(0., 1. - r), 1.8); o = mix(c, vec3(1.), a * .6); }
        else if (s < 12.) { a = sm(abs(u.y) - .8, .2); o = mix(c * .62, c * 1.1, smoothstep(-.7, .5, u.y)); }
        else if (s < 13.) { float x = fract(u.x * .5 * z / 13.) - .5; float d = abs(length(vec2(x * 2.2, u.y)) - .62) - .24; a = max(sm(d, .14), sm(max(abs(u.y) - .24, .3 - abs(x)), .08)); o = mix(c * .55, c * 1.25, smoothstep(-.6, .5, u.y)); }
        else if (s < 14.) { vec2 q = vec2(u.x + u.y * .5, u.y - u.x * .5) * 3.1; q += .35 * sin(u.yx * 3.); vec2 f = abs(fract(q) - .5); float l = min(f.x, f.y); a = sm(l - .075, .05) * sm(r - .94, .03); a = max(a, sm(abs(r - .9) - .055, .03)); o = mix(c * .7, c, smoothstep(.12, .0, l)); }
        else if (s > 19.) { float b = length((u - vec2(0., -.14)) * vec2(1.45, 1.15)) - .46, w = length(mat2(.8, .6, -.6, .8) * (vec2(abs(u.x), u.y) - vec2(.44, .3)) * vec2(1.1, 2.)) - .36, e = length(vec2(abs(u.x), u.y) - vec2(.15, .02)) - .075; a = max(pow(max(0., 1. - r), 1.5) * .75, max(sm(w, .1) * .8, sm(b, .07))); o = mix(c, vec3(1., .99, .86), max(sm(w, .1) * (1. - sm(b, .07)) * .8, smoothstep(.1, -.4, b) * .45)); o = mix(o, vec3(.24, .12, .02), max(sm(e, .05), sm(abs(b) - .05, .05) * .6)); }
        else if (s > 18.) { float g = atan(u.y, u.x), h = max(sm(length((u - vec2(-.34, .42)) * vec2(1., 1.3)) - .17, .08), sm(length(u - vec2(.4, -.42)) - .07, .05) * .8); a = sm(r - .93, .05) * max(max(.2 + .3 * r * r, sm(abs(r - .86) - .055, .06) * .95), h); o = mix(c, mix(vec3(1., .72, .93), vec3(.66, .94, 1.), .5 + .5 * sin(g * 2. + r * 4.)), .5); o = mix(o, vec3(1.), h); }
        else if (s > 17.) { float d = max(abs(abs(u.y) - .55) - .15, abs(u.x) - .6); d = min(d, max(abs(u.x - u.y * .9) * .74 - .16, abs(u.y) - .6)); a = sm(d - .1, .07); o = mix(c * 1.1, c * .42, smoothstep(0., .05, d)); }
        else if (s > 16.) { vec2 q = abs(u); float e = max(q.x * .866 + q.y * .5, q.y) - .84; a = sm(e, .04) * (.36 + .5 * smoothstep(-.17, -.03, e)); o = mix(c * .8, c * 1.15 + .1, smoothstep(-.8, .8, u.y - u.x * .4)); o = mix(o, vec3(1., .96, .8), max(sm(abs(u.x + u.y * .35 + .3) - .07, .04) * step(-.5, u.y), sm(abs(e + .07) - .03, .03)) * .75); }
        else if (s > 15.) { float b = .4 + .17 * sin(u.x * 8.4 + .9) + .09 * sin(u.x * 15.), e = max(r - .93, b - u.y); a = sm(e, .06) * .93; o = mix(c * .78, c * 1.12 + .05, smoothstep(-.2, .85, u.y)); o = mix(o, c * .62, sm(abs(b - u.y + .07) - .04, .05) * .6); o = mix(o, vec3(1., .98, .85), max(sm(length((u - vec2(-.36, .56)) * vec2(1., 1.4)) - .16, .06), sm(length(u - vec2(-.08, .74)) - .06, .04)) * .9); }
        else { float w = .22 * sin(u.x * 9. + 1.) + .16 * sin(u.x * 21.), e = abs(u.y - w); a = sm(e - .1, .06) * smoothstep(1., .75, abs(u.x)); a = max(a, (1. - smoothstep(0., .5, e)) * .45 * smoothstep(1., .5, abs(u.x))); o = mix(c, vec3(1.), sm(e - .06, .05)); }
        a *= k.y; if (a < .01) discard; gl_FragColor = vec4(o, a); }` }, 4);
  }
  put(p, w, h, al) { const i = this.n; if (i >= this.max) return; this.n++; const a = this.A.iP.array, b = this.A.iS.array, c = this.A.iC.array, k = i * 4; a[k] = p.x; a[k + 1] = p.y; a[k + 2] = p.h; a[k + 3] = p.rot; b[k] = w; b[k + 1] = h; b[k + 2] = p.sh; b[k + 3] = al; c[i * 3] = p.c[0]; c[i * 3 + 1] = p.c[1]; c[i * 3 + 2] = p.c[2]; }
}

// Bodenmarken: 0 Schatten, 1 Reichweite, 2 Stoßwelle, 3 Feuerfläche, 4 Frostfläche, 5 Bauplatz, 6 Pfeil, 7 Strahl, 8 Häkchen, 9 Kreuz, 10 Schleier, 11 Klecks
export const DE = { shadow: 0, range: 1, wave: 2, fire: 3, frost: 4, spot: 5, arrow: 6, beam: 7, ok: 8, no: 9, veil: 10, splat: 11, netz: 12, honig: 13, bogen: 14 };
export class Decals extends Batch {
  constructor(scene) {
    super(scene, 460, { iP: 4, iR: 4, iC: 3 }, new THREE.PlaneGeometry(1, 1), {
      vertexShader: `attribute vec4 iP, iR; attribute vec3 iC; varying vec2 u; varying vec3 c, k; varying vec2 z; void main(){ u = position.xy * 2.; c = iC; k = iR.yzw; z = iP.zw; float a = cos(iR.x), s = sin(iR.x); vec2 q = position.xy * iP.zw; q = vec2(q.x * a - q.y * s, q.x * s + q.y * a); gl_Position = projectionMatrix * viewMatrix * vec4(iP.x + q.x, .6, iP.y - q.y, 1.); }`,
      fragmentShader: `${HEAD} uniform float t; varying vec2 u; varying vec3 c, k; varying vec2 z; float sm(float d, float w){ return smoothstep(w, -w, d); } float ns(vec2 p){ return sin(p.x) * sin(p.y); } void main(){ float s = k.x + .5, p = k.y, a = 0., r = length(u), R = z.x * .5, d = r * R; vec3 o = c; float an = atan(u.y, u.x);
        if (s < 1.) a = smoothstep(1., .25, r) * .42;
        else if (s < 2.) { a = sm(d - R + 1., .8) * .17; a = max(a, sm(abs(d - R + 3.) - 2.2, .9) * .95); o = mix(c, vec3(1.), sm(abs(d - R + 3.) - .9, .8) * .75); }
        else if (s < 3.) { float q = p * R, w = 5. + 9. * (1. - p); a = sm(abs(d - q + w) - w, 2.) * (1. - p) ; a = max(a, step(d, q) * .16 * (1. - p)); o = mix(c, vec3(1.), sm(abs(d - q + 3.) - 2., 2.) * .7); }
        else if (s < 4.) { vec2 q = u * R * .062 + vec2(c.r, k.z) * 3.; q += .85 * vec2(sin(q.y * 1.7 + t * 1.9), cos(q.x * 1.5 - t * 1.6)); q += .5 * vec2(sin(q.y * 3.1 - t * 2.3), cos(q.x * 2.7 + t * 2.1)); float n = .8 * sin(q.x * 1.6 + q.y * 1.1) + .45 * sin(q.y * 2.9 - q.x * 1.3 + t) + .5 * sin(an * 7. + t * 6.) * smoothstep(.5, 1., r); float e = r + n * .09; a = sm(e - .9, .06) * .72; o = mix(vec3(1., .9, .35), vec3(1., .42, .06), smoothstep(.1, .75, e + n * .2)); o = mix(o, vec3(.86, .16, .05), smoothstep(.74, .92, e)); }
        else if (s < 5.) { float n = .05 * sin(an * 9.) + .04 * sin(an * 17. + 2.); float e = r + n; a = sm(e - .92, .05) * .5; o = mix(vec3(.93, 1., 1.), vec3(.55, .86, 1.), smoothstep(.2, .9, e)); float g = abs(mod(an + .5236, 1.0472) - .5236) * r; a = max(a, sm(g - .02, .02) * step(e, .86) * .8); o = mix(o, vec3(1.), sm(abs(e - .88) - .035, .03)); }
        else if (s < 6.) { a = sm(abs(d - R + 3.) - 2., 1.) * step(.38, fract(an * 1.9099 + t * .5)) * .95; a = max(a, step(d, R - 3.) * .34); o = mix(c, vec3(1.), sm(abs(d - R + 3.) - .8, .8) * .8); }
        else if (s < 7.) { vec2 q = vec2(u.x, abs(u.y)); float e = abs(q.x + q.y * .8 - .35) - .22; a = sm(max(e, q.y - .8), .06); }
        else if (s < 8.) { float w = abs(u.y); a = (1. - smoothstep(.35, 1., w)); o = mix(c, vec3(1.), 1. - smoothstep(.0, .45, w)); a *= smoothstep(1., .9, abs(u.x)); }
        else if (s < 9.) { float e = min(max(abs(u.x + u.y + .55) - .17, abs(u.x - u.y + .35) - .42), max(abs(u.x - u.y - .02 + .55 -.35) - .17, abs(u.x + u.y - .1) - .82)); a = sm(e, .06); }
        else if (s < 10.) { float e = min(max(abs(u.x + u.y) - .2, abs(u.x - u.y) - 1.05), max(abs(u.x - u.y) - .2, abs(u.x + u.y) - 1.05)); a = sm(e, .06); }
        else if (s < 11.) { a = .8 + .2 * ns(u * vec2(30., 17.) + t); }
        else if (s > 14.) { float f = smoothstep(.02, .55, u.x), e = abs(r - .72) - .22 * smoothstep(-.1, .9, u.x); a = sm(e, .06) * f; a = max(a, smoothstep(.15, .76, r) * step(r, .76) * .4 * f); o = mix(c, vec3(1.), sm(abs(r - .84) - .05, .06) * .85); }
        else if (s > 13.) { float e = r + .07 * sin(an * 5. + p * 6.28) + .045 * sin(an * 9. - p * 11. + t * .8); a = sm(e - .86, .05) * .9; o = mix(c * 1.12 + .04, c * .62, smoothstep(.35, .92, e)); float g = sm(length((u - vec2(-.28, .4)) * vec2(1., 1.9)) - .17, .06) + sm(length((u - vec2(.14, .56)) * vec2(1., 1.7)) - .07, .05) + sm(abs(e - .72) - .02, .03) * step(0., u.y) * .6; o = mix(o, vec3(1., .97, .82), min(1., g) * .85); }
        else if (s > 12.) { vec2 q = u * vec2(z.x, z.y) / 13.; q = vec2(q.x + q.y, q.x - q.y) * .5; vec2 f = abs(fract(q) - .5); float l = min(f.x, f.y), b = max(abs(u.x), abs(u.y)); a = sm(l - .1, .06) * sm(b - .93, .02); a = max(a, sm(abs(b - .9) - .05, .02)); vec2 g = abs(f - .5); a = max(a, .16 * step(b, .9)); o = mix(mix(c, vec3(1., .9, .5), .35 + .25 * p), vec3(1.), smoothstep(.06, .0, l) * .6); float n = length(fract(q + .5) - .5); o = mix(o, vec3(1., .82, .22), sm(n - .17, .04)); a = max(a, sm(n - .17, .04) * step(b, .9)); }
        else { float e = r + .16 * sin(an * 5. + c.r * 9.) + .08 * sin(an * 11.); a = sm(e - .78, .06) * .7; o = mix(c * .8, c * 1.1, smoothstep(-.5, .6, u.y)); o = mix(o, vec3(1.), sm(length(u - vec2(-.2, .3)) - .14, .08) * .6); }
        a *= k.z; if (a < .01) discard; gl_FragColor = vec4(o, a); }` }, 1);
  }
  put(ty, x, y, w, h, c, al = 1, p = 0, rot = 0) { const i = this.n; if (i >= this.max) return; this.n++; const a = this.A.iP.array, b = this.A.iR.array, d = this.A.iC.array, k = i * 4; a[k] = x; a[k + 1] = y; a[k + 2] = w; a[k + 3] = h; b[k] = rot; b[k + 1] = ty; b[k + 2] = p; b[k + 3] = al; d[i * 3] = c[0]; d[i * 3 + 1] = c[1]; d[i * 3 + 2] = c[2]; }
}

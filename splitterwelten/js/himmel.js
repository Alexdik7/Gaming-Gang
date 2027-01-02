// Fliegen und alles, was auf den Himmelsinseln anders ist: Gleiter, Aufwind, Flugtier, Wolken, der Wind, der einen zurückträgt, und Aurun.
// Gleiten und Aufwind gehen in jeder Welt. Hauchwolken lösen sich nur im eigenen Bild auf und werden nie gespeichert.
import * as THREE from 'three';
import { S, ID, stoff, fest } from './data/blocks.js'; import { WESEN } from './data/wesen.js'; import { HIMMEL, weltVon } from './data/welten.js'; import { AURUN } from './sim/himmel.js'; import { U } from './render/licht.js'; import { quader, zusammen } from './render/figur.js'; import { nimmWeg } from './sim/regeln.js'; import { passt } from './sim/koerper.js'; import { ton } from './audio.js'; import { SP } from './config.js';
const $ = s => document.querySelector(s), B = Math.floor, AUF = 21, HAUCH = .65, WEG = 5, FLUG = [null, { v: 8.6, sink: 1.9 }, { v: 11.5, sink: 1.25 }], gleitG = [];
// Segel aus Streifen, nach hinten gepfeilt. Nullpunkt = Hände
export function gleiterGeo(n) {
  if (gleitG[n]) return gleitG[n]; const [a, b, c, st] = n === 2 ? [0xdfeaf6, 0x8fc4e6, 0xb9a6ff, 0xc9d4e2] : [0xe9dcc0, 0xc4553f, 0xf0a03c, 0x7a5738], l = []; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const w = .2, x = s * (.1 + i * w), d = 1.05 - i * .085, z = .08 + i * .075, y = .34 - i * i * .0055; l.push(quader(w + .01, .03, d, i === 7 ? c : i % 3 === 1 ? b : a, .01, { x, y, z, seg: 1 }), quader(w + .01, .045, .05, st, .01, { x, y: y + .006, z: z - d / 2, seg: 1 })); }
  l.push(quader(.06, .06, 1.35, st, .02, { y: .36, z: .1 }), quader(.7, .045, .045, st, .015, { y: .0 }), quader(.04, .36, .04, st, .012, { x: -.3, y: .18 }), quader(.04, .36, .04, st, .012, { x: .3, y: .18 }), quader(.34, .03, .34, b, .01, { y: .3, z: .78 }), ...(n === 2 ? [quader(.09, .09, .09, 0x9fe6ff, .03, { y: .39, z: -.5, glut: 1 }), quader(.05, .05, .5, 0x9fe6ff, .02, { x: -1.5, y: .1, z: .6, glut: .8 }), quader(.05, .05, .5, 0x9fe6ff, .02, { x: 1.5, y: .1, z: .6, glut: .8 })] : [])); return gleitG[n] = zusammen(l);
}
const ring = f => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uZeit: U.uZeit, k: { value: 0 }, f: { value: new THREE.Color(f) } }, vertexShader: 'varying vec2 u; void main(){ u=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float uZeit,k; uniform vec3 f; void main(){ float d=length(u); if(d>1.) discard; float a=smoothstep(.86,.95,d)+.28*step(d,k)+.5*smoothstep(.05,.0,abs(d-k)); gl_FragColor=vec4(f*(1.+.5*sin(uZeit*18.)*step(.7,k)),a*.85); }' });
const M = {
  himmelBau() {
    // Wolkenmeer
    const g = new THREE.CircleGeometry(520, 48); g.rotateX(-Math.PI / 2); this.meerM = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uZeit: U.uZeit, uRau: this.hi.m.uniforms.uRau, uRand: U.uRand, uUmgeb: U.uUmgeb, uSonnFarbe: U.uSonnFarbe }, vertexShader: 'out vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: `out vec4 o; in vec3 w; uniform float uZeit; uniform sampler2D uRau; uniform vec3 uRand,uUmgeb,uSonnFarbe; void main(){ vec2 p=mod(w.xz,4096.)*.0075; float t=uZeit*.0045; float n=texture(uRau,p*.6+t).r*.6+texture(uRau,p*1.7-t*1.3).r*.28+texture(uRau,p*4.3+t*2.).r*.12; float n2=texture(uRau,p*.6+t+vec2(.02,.012)).r*.6+texture(uRau,p*1.7-t*1.3+vec2(.02,.012)).r*.28+.06; float h=smoothstep(.3,.75,n); vec3 c=uUmgeb*(.78+.5*h)+uSonnFarbe*(.16+.5*clamp(.5+(n-n2)*5.,0.,1.)); float d=length(w.xz-cameraPosition.xz); c=mix(c,uRand*1.04,smoothstep(40.,300.,d)); c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.9)*.6); o=vec4(pow(max(c,0.),vec3(1./2.2)),mix(.86+.14*h,1.,smoothstep(20.,120.,d))); }` })); this.meerM.visible = false; this.meerM.frustumCulled = false; this.meerM.renderOrder = -5; this.sz.add(this.meerM);
    const kg = new THREE.CircleGeometry(1, 40); kg.rotateX(-Math.PI / 2); this.kreisM = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(kg, ring(0x8fd0ff)); m.visible = false; m.renderOrder = 8; this.sz.add(m); return m; }); this.kreisL = [];
    this.blitzM = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); m.visible = false; m.frustumCulled = false; m.renderOrder = 9; m.userData.t = 0; this.sz.add(m); return m; });
    this.glI = new THREE.Mesh(gleiterGeo(1), this.hm); this.glI.visible = false; this.glI.frustumCulled = false; this.sz.add(this.glI); this.himmelStart();
  },
  himmelStart() { this.gl = 0; this.halt = null; this.trag = null; this.hauchL = []; this.hauchT = {}; this.schubV = null; this.aufT = this.wqT = 0; this.quellen = []; this.fliegSperre = 0; for (const m of this.kreisM || []) m.visible = false; this.kreisL = []; },
  imHimmel() { return !!this.p && weltVon(this.p.x, this.p.z) === 'himmel'; },
  flugTier() { const r = this.reitTier(); return !!r && !!WESEN[r.art].flieger; },
  // ---- Gleiter ----
  gleiterArt() { const b = this.p.beutel; return b[ID.gleiter2] ? 2 : b[ID.gleiter] ? 1 : this.frei ? 2 : 0; },
  gleiterTipp() {
    const p = this.p; if (p.tot || p.boden || p.nass || p.leiter || p.reit || p.fahr || p.sitz || p.lift || p.flug || this.ank || this.trag) return false; if (this.gl) { this.gl = 0; ton('feder'); return true; } const n = this.gleiterArt(); if (!n) return false;
    this.gl = n; this.satzT = 0; p.vy = Math.max(p.vy, n === 2 ? 2.5 : -.5); ton('segel'); this.tat('gleiter'); if (!p.tat.gleitTipp) { p.tat.gleitTipp = 1; this.hud.sag('Du gleitest dorthin, wohin du schaust. Nach unten sehen macht schneller, noch einmal springen klappt den Gleiter zu.', 6500); } return true;
  },
  // Wünsche für bewege(): w ist schon in Weltrichtung gedreht
  himmelKraefte(w, e) {
    const p = this.p; if (this.gl && (p.boden || p.nass || p.leiter || p.reit || p.tot || p.flug || !this.gleiterArt())) { if (p.boden) { this.sanft = 1; ton('tuch'); } this.gl = 0; }
    if (p.reit && this.flugTier()) { w.hub = e.sprung ? 6.5 : e.ab ? -6.5 : p.boden ? -.5 : Math.sin(this.zeit * 1.6) * .25; if (p.y > 92) w.hub = Math.min(w.hub, 0); if (this.imHimmel() && p.y < HIMMEL.wolken + 5) w.hub = Math.max(w.hub, 2.5); w.ab = false; w.auto = 0; if (!p.boden) this.tat('flugritt'); }
    else if (this.gl) { const F = FLUG[this.gl], tief = Math.max(0, -p.pitch), q = -e.z, v = (F.v + tief * 7) * (q < -.3 ? .45 : 1), s = -Math.sin(p.yaw), c = -Math.cos(p.yaw), x = s + Math.cos(p.yaw) * e.x * .7, z = c - Math.sin(p.yaw) * e.x * .7, l = Math.hypot(x, z) || 1; w.x = x / l; w.z = z / l; w.v = v; w.fall = -(F.sink + tief * tief * 9); w.auto = 0; if (this.gl === 2 && e.lauf && p.vy < 0 && (this.gzT || 0) < this.zeit) { this.gzT = this.zeit + 3.5; p.vy = 5; ton('satz'); } }
    if (this.wind && !p.reit && !p.flug && !e.ab) { w.hub = Math.max(-1.5, Math.min(this.gl ? 11 : 8, (this.wind[1] + AUF - p.y) * 1.6)); this.sanft = 1; if (p.boden && w.hub > 0) { p.boden = false; p.vy = 4; } }
    if (this.schubV) { if (this.zeit > this.schubV[2]) this.schubV = null; else { const v = (w.v || (w.lauf ? SP.lauf : e.ab ? SP.schleich : SP.geh)), x = w.x * v + this.schubV[0], z = w.z * v + this.schubV[1], l = Math.hypot(x, z) || 1; w.x = x / l; w.z = z / l; w.v = l; } }
  },
  // ---- Wolken, Aufwind und der Wind, der einen zurückträgt ----
  himmelTick(dt) {
    const p = this.p, W = this.welt, H = W.hol, X = B(p.x), Y = B(p.y + .1), Z = B(p.z); if (p.tot) { this.gl = 0; this.trag = null; return; } const imH = this.imHimmel(), da = W.da(p.x, p.z);
    // Windquellen: höchstens alle zehntel Sekunde suchen
    if ((this.wqT -= dt) < 0) { this.wqT = .1; this.wind = null; for (let a = -1; a < 2 && !this.wind; a++) for (let c = -1; c < 2 && !this.wind; c++) { if (a && c) continue; for (let h = 0; h < AUF + 2; h++) { const v = H(X + a, Y - h, Z + c); if (stoff(v) === ID.windquell) { this.wind = [X + a, Y - h + 1, Z + c]; break; } if (v && S[stoff(v)].art !== 'kraut') break; } } if (this.wind && !p.boden) this.tat('aufwind'); if (this.wind && !this.windW) ton('feder'); this.windW = !!this.wind; }
    if (this.wind && Math.random() < dt * 26) this.mb.auf([this.wind[0] + .5, p.y - 1, this.wind[2] + .5], 'feder', 1, .7, 2.4);
    if (this.gl && (this.luftT = (this.luftT || 0) - dt) < 0) { this.luftT = .55; ton('luft'); }
    // Hauchwolken
    const u = [X, B(p.y - .1), Z], uv = H(...u), uk = stoff(uv); if (p.boden && S[uk]?.hauch && !p.reit) { const k = u.join(), t = this.hauchT[k] = (this.hauchT[k] || 0) + dt; if (t - dt === 0) ton('tritt', 'schnee'); if (Math.random() < dt * 30) this.mb.auf([p.x, p.y - .1, p.z], 'feder', 1, .6, .4); if (t > HAUCH) { delete this.hauchT[k]; const l = []; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) if (!(a && c) && S[stoff(H(X + a, u[1], Z + c))]?.hauch) { const q = [X + a, u[1], Z + c]; this.hauchL.push({ q, v: H(...q), t: WEG }); l.push([...q, 0]); this.mb.auf([q[0] + .5, q[1] + .6, q[2] + .5], 'feder', 7, .8, .7); } W.nurBild(l); ton('feder'); } } else for (const k in this.hauchT) if ((this.hauchT[k] -= dt * .7) <= 0) delete this.hauchT[k];
    if (this.hauchL.length) { const zur = []; this.hauchL = this.hauchL.filter(h => { if ((h.t -= dt) > 0) return true; const [x, y, z] = h.q; if (!W.da(x, z)) return false; if (H(x, y, z)) return false; if (Math.abs(p.x - x - .5) < .85 && Math.abs(p.z - z - .5) < .85 && p.y < y + 1.05 && p.y > y - 1.9) { h.t = .4; return true; } zur.push([x, y, z, h.v]); return false; }); if (zur.length) W.nurBild(zur); }
    if (!imH) { this.halt = null; return; }
    if (p.boden && !p.nass && fest(uv) && !S[uk].hauch && da) this.halt = [p.x, p.y, p.z];
    if (p.y < HIMMEL.tief && !this.trag && !p.reit && !this.ank) this.windZurueck();
    if (this.teil.length < 110 && Math.random() < dt * 5) { const a = Math.random() * 6.283, d = 5 + Math.random() * 11; this.mb.auf([p.x + Math.cos(a) * d, p.y + Math.random() * 6 - 1, p.z + Math.sin(a) * d], 'feder', 1, .2, .25); }
  },
  windZurueck() {
    const p = this.p, A = this.gen.himmel.ankunft; let z = this.halt && passt(this.welt.hol, ...this.halt) && this.welt.da(this.halt[0], this.halt[2]) ? this.halt : null; if (!z || !fest(this.welt.hol(B(z[0]), B(z[1] - .1), B(z[2])))) z = [A.x + .5, A.y + .05, A.z + .5]; const fern = Math.hypot(z[0] - p.x, z[2] - p.z) > 70;
    this.gl = 0; this.satzT = 0; this.trag = { t: 0, d: fern ? 2.2 : 1.5, von: [p.x, p.y, p.z], zu: [...z] }; ton('sturmwind'); $('#sog').classList.add('wind'); this.tat('gefallen'); if (fern) this.welt.mitte(z[0], z[2]);
  },
  // trägt den Spieler im Bogen zurück. Läuft statt bewege()
  tragTick(dt) {
    const p = this.p, T = this.trag; T.t += dt; const u = Math.min(1, T.t / T.d), s = u * u * (3 - 2 * u), y = T.von[1] + (T.zu[1] - T.von[1]) * Math.min(1, s * 1.5) + Math.sin(u * Math.PI) * 7; p.x = T.von[0] + (T.zu[0] - T.von[0]) * s; p.z = T.von[2] + (T.zu[2] - T.von[2]) * s; p.y = Math.max(y, T.von[1]); p.vx = p.vz = 0; p.vy = .01; p.boden = false; this.unv = Math.max(this.unv, .5); if (Math.random() < dt * 60) this.mb.auf([p.x, p.y, p.z], 'feder', 2, 1, 1); if (u < 1) return; if (!this.welt.da(T.zu[0], T.zu[2]) && T.t < 12) return;
    Object.assign(p, { x: T.zu[0], y: T.zu[1] + .02, z: T.zu[2], vy: 0, landung: 0 }); this.trag = null; this.sanft = 1; $('#sog').classList.remove('wind'); ton('landung'); this.mb.auf([p.x, p.y, p.z], 'feder', 24, 1, 1.4); const n = Math.min(4, p.leben - 1); if (!this.frei && n > 0) { this.unv = 0; this.schaden(n, null, 0, ''); } this.unv = 2; if (!p.tat.windTipp) { p.tat.windTipp = 1; this.hud.sag('Der Wind hat dich zurückgetragen. Das kostet ein paar Herzen, aber nie deine Sachen.', 6000); }
  },
  // ---- Die Glocke auf dem Sturmhorst ----
  glocke() {
    if (this.herde.l.some(w => w.art === 'aurun' && !w.tot)) return this.hud.sag('Die Glocke klingt noch nach. Er ist schon da!'); const [k, n] = AURUN.opfer, hat = this.p.beutel[ID[k]] || 0, frei = this.frei || this.w.opferH;
    this.fenster.glocke(frei, hat, n, () => { if (!frei) { if (hat < n) return; nimmWeg(this.p.beutel, ID[k], n); this.hud.zeig(); } this.menue.zu(); ton('glocke'); this.magieBitte({ a: 'ruf', b: 'aurun', gab: frei ? 0 : 1 }); });
  },
  himmelTun(wer, m) { const w = this.w, K = this.gen.himmel.krater, zur = () => this.gibAn(wer, [[ID[AURUN.opfer[0]], AURUN.opfer[1]]]); if (!this.herde.rufAurun(K.x + .5, K.y + 1.02, K.z + .5)) { if (m.gab) zur(); this.sagAn(wer, 'Er ist schon da.'); return; } if (w.opferH && m.gab) zur(); w.opferH = 1; this.glutMeld(); },
  himmelBoss(e) {
    const q = e.w; if (e.was === 'da') { this.bossV = 0; ton('glocke'); setTimeout(() => this.an && ton('ruf', 'aurun'), 900); this.hud.ort('Aurun, der Sturmvogel'); }
    else if (e.was === 'geht') this.hud.sag('Aurun steigt in die Wolken. Die Glocke ist noch warm vom Läuten, du kannst ihn jederzeit wieder rufen.', 7000);
    else if (e.was === 'einschlag') { ton('rums'); this.ruck = Math.max(.4, 2 - Math.hypot(e.x - this.p.x, e.z - this.p.z) / 12); this.mb.ring([e.x, e.y + .1, e.z], 0xbfe6ff, 5, .6); this.spritz(e.x, e.y + .4, e.z, [0xdfeaf6, 0x57627f, 0xffffff], 26, 2); } void q;
  },
  himmelTot(e) { this.w.opferH = this.ko?.gast ? this.w.opferH : 0; this.tat('aurun'); ton('glocke'); ton('fertig'); this.mb.ring([e.w.x, e.w.y + .2, e.w.z], 0xffffff, 14, 1.8); this.mb.auf([e.w.x, e.w.y + 1, e.w.z], 'feder', 60, 3, 3); if (!this.ko?.gast) this.glutMeld(); setTimeout(() => this.an && this.hud.sag('Aurun legt dir etwas vor die Füße, das er achtzig Jahre lang bewacht hat. Dann breitet er die Flügel aus und fliegt davon, zum ersten Mal ohne umzukehren.', 9500), 1500); },
  himmelEreignis(e, d) {
    const p = this.p;
    if (e.t === 'einschlag' && e.art === 'kristall') { if (d < 40) { ton('splitter'); ton('rums'); } if (d < 12) this.ruck = Math.max(this.ruck || 0, 1 - d / 14); this.mb.ring([e.x, e.y + .1, e.z], 0xb07cff, e.r * 1.3, .4); this.spritz(e.x, e.y + .4, e.z, [0xb07cff, 0xff7ab8, 0x7fb4ff, 0xffffff], 22, 1.2); return; }
    if (e.t === 'mal') { const m = this.kreisM.find(q => !q.visible); if (m) { m.visible = true; m.position.set(e.x, e.y + .06, e.z); m.scale.set(e.r, 1, e.r); m.material.uniforms.f.value.set(e.art === 'sturz' ? 0xffb84a : e.art === 'kristall' ? 0xd08aff : 0x8fd0ff); m.material.uniforms.k.value = 0; this.kreisL.push({ m, t: 0, d: e.d }); } if (d < 20) ton('summt'); }
    else if (e.t === 'einschlag') { if (e.art === 'sturz') return; if (d < 40) ton('blitz'); if (d < 14) this.ruck = Math.max(this.ruck || 0, 1.3 - d / 14); this.blitzAn(e.x, e.y, e.z); this.mb.ring([e.x, e.y + .1, e.z], 0xbfe6ff, e.r * 1.3, .4); this.spritz(e.x, e.y + .3, e.z, [0xffffff, 0xbfe6ff, 0x8f9fff], 16, 1); }
    else if (e.t === 'schub') { if (this.frei || p.tot) return; this.schubV = [e.x, e.z, this.zeit + .4]; if (p.boden === false) { p.vx += e.x * .12; p.vz += e.z * .12; } }
    else if (e.t === 'boe') { if (d > 34) return; ton('sturmwind'); for (let i = 0; i < (e.r ? 20 : 12); i++) { const a = e.r ? Math.atan2(e.r[1], e.r[0]) + (Math.random() - .5) * .8 : Math.random() * 6.283, v = 9 + Math.random() * 9, f = .7 + Math.random() * .3; if (this.teil.length < 250) this.teil.push({ p: new THREE.Vector3(e.x + Math.cos(a), e.y + Math.random() * 1.2 - .6, e.z + Math.sin(a)), v: new THREE.Vector3(Math.cos(a) * v, .6 + Math.random(), Math.sin(a) * v), f: [f, f + .05, 1], g: .05 + Math.random() * .09, t: .45 + Math.random() * .35, l: 1, w: Math.random() * 6, steigt: 1 }); } }
    else if (e.t === 'satz0') ton('sturmwind');
  },
  blitzAn(x, y, z) { const m = this.blitzM.find(q => !q.visible); if (!m) return; const P = [], n = 9, pt = []; for (let i = 0; i <= n; i++) pt.push([(Math.random() - .5) * 2.2 * (i / n), i / n * 26, (Math.random() - .5) * 2.2 * (i / n)]); const str = (a, b, w) => { for (const [u, v] of [[w, 0], [0, w]]) P.push(a[0] - u, a[1], a[2] - v, a[0] + u, a[1], a[2] + v, b[0] + u, b[1], b[2] + v, a[0] - u, a[1], a[2] - v, b[0] + u, b[1], b[2] + v, b[0] - u, b[1], b[2] - v); }; for (let i = 0; i < n; i++) { str(pt[i], pt[i + 1], .1); if (i % 3 === 1) { const e = [pt[i][0] + (Math.random() - .5) * 5, pt[i][1] - 2.5, pt[i][2] + (Math.random() - .5) * 5]; str(pt[i], e, .05); } } m.geometry.dispose(); m.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.position.set(x, y, z); m.visible = true; m.userData.t = .28; },
  // ---- jedes Bild ----
  himmelBild(dt) {
    const p = this.p, C = this.cam, imH = this.an && this.imHimmel(); this.meerM.visible = imH; if (imH) this.meerM.position.set(C.position.x, HIMMEL.wolken - 2, C.position.z);
    this.kreisL = this.kreisL.filter(q => { q.t += dt; q.m.material.uniforms.k.value = Math.min(1, q.t / q.d); if (q.t < q.d + .08 && this.an) return true; q.m.visible = false; return false; }); for (const m of this.blitzM) if (m.visible) { m.userData.t -= dt; m.material.opacity = m.userData.t > .2 || m.userData.t < .12 ? 1 : .35; if (m.userData.t <= 0) m.visible = false; }
    this.neig = (this.neig || 0) + ((this.gl ? Math.max(-.5, Math.min(.5, -(this.ein?.x || 0) * .4)) : 0) - (this.neig || 0)) * (1 - Math.exp(-dt * 5)); this.fig.gleit(this.gl ? gleiterGeo(this.gl) : null);
    const I = this.glI; I.visible = !!this.gl && this.zoom < .25 && this.an; if (I.visible) { I.geometry = gleiterGeo(this.gl); I.position.set(p.x - Math.sin(p.yaw) * .42, p.y + SP.auge + .2 + this.blickY, p.z - Math.cos(p.yaw) * .42); I.rotation.set(-.1, p.yaw, this.neig, 'YXZ'); }
  },
};
export function himmel(K) { for (const k in M) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }

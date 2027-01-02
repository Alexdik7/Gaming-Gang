import * as THREE from 'three';
import { SP, TAG, SICHT, SEE } from './config.js';
import { S, ID, stoff, griff, pack } from './data/blocks.js';
import { generator, BIOME } from './world/gen.js';
import { einzel } from './world/mesh.js';
import { textSaat } from './world/noise.js';
import { Welt, netzGeo } from './world/welt.js';
import { bewege, strahl, bauplatz, imWeg, folgen } from './sim/koerper.js';
import { U, bildlagen, blockMaterial, wasserMaterial, figurMaterial, Himmel } from './render/licht.js';
import { Figur, ichHand, quader } from './render/figur.js';
import { Hud } from './ui/hud.js'; import { Menue } from './ui/menue.js'; import { Eingabe } from './ui/eingabe.js';
import { Herde } from './sim/wesen.js'; import { besteWahl, abnutzen } from './sim/regeln.js'; import { I, AB, dauer, beute, braucht, werkArt } from './data/dinge.js'; import { dingGeo } from './render/dinge.js';
import { Fenster } from './ui/werk.js'; import { abenteuer } from './abenteuer.js';
import * as DB from './save.js'; import { ton, musik } from './audio.js';
const $ = s => document.querySelector(s), opt = DB.opt, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k;
const neuP = () => ({ x: 0, y: 60, z: 0, vx: 0, vy: 0, vz: 0, yaw: .6, pitch: -.1, boden: false, flug: false, beutel: {}, guertel: [0, 0, 0, 0, 0, 0, 0], leben: 20, satt: 20, luft: 1, abnutz: {}, tat: {} }), MERK = ['x', 'y', 'z', 'yaw', 'pitch', 'flug', 'beutel', 'guertel', 'leben', 'satt', 'luft', 'abnutz', 'tat'];

class Spiel {
  constructor() {
    const r = this.r = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: devicePixelRatio < 2, powerPreference: 'high-performance' }); r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
    this.sz = new THREE.Scene(); this.vorn = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(70, 2, .06, 700); this.camV = new THREE.PerspectiveCamera(52, 2, .01, 10); this.hi = new Himmel(); this.sz.add(this.hi.o);
    this.tex = bildlagen(); this.mf = blockMaterial(this.tex); this.welt = new Welt(this.mf, wasserMaterial()); this.sz.add(this.welt.g);
    // Schatten
    this.schCam = new THREE.OrthographicCamera(-46, 46, 46, -46, 1, 220); this.schCam.layers.set(1); this.schMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }' });
    this.schT = new THREE.WebGLRenderTarget(1536, 1536, { depthTexture: new THREE.DepthTexture(1536, 1536, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); U.uSch.value = this.schT.depthTexture; U.uSchPix.value = 1 / 1536;
    this.fig = new Figur(0); this.sz.add(this.fig.o); this.hm = figurMaterial(); this.hm.uniforms.uWeit = { value: 1e6 }; this.hm.uniforms.uSchAn = { value: 0 };
    this.hm.uniforms.uTief = { value: 0 }; this.hm.uniforms.uUnter = { value: 0 };
    this.hand = new THREE.Group(); this.hand.add(new THREE.Mesh(ichHand(0), this.hm)); this.griff = new THREE.Group(); this.hand.add(this.griff); this.vorn.add(this.hand);
    this.hbm = blockMaterial(this.tex); Object.assign(this.hbm.uniforms, { uWeit: { value: 1e6 }, uSchAn: { value: 0 }, uTief: { value: 0 }, uUnter: { value: 0 } }); this.hbm.uniforms.uEigen.value.set(1, 0);
    this.fbm = blockMaterial(this.tex); this.fbm.uniforms.uEigen.value.set(1, 0);
    // Zielrahmen, Risse, Bauvorschau
    const e = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)); this.rahmen = new THREE.LineSegments(e, new THREE.LineBasicMaterial({ color: 0xfff3d0, transparent: true, opacity: .75 })); this.sz.add(this.rahmen);
    this.riss = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform float k; varying vec2 u; vec2 h(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5); } void main(){ vec2 p=floor(u*32.)/32.*4.; vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(float(x),float(y)); float d=length(g+h(i+g)-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } float r=length(u-.5)*1.5; float s=(1.-smoothstep(.02,.05+k*.07,b-a))*step(r,k*1.25+.05); vec3 c=mix(vec3(.05,.04,.08),vec3(1.,.72,.3),smoothstep(k*1.25-.25,k*1.25+.05,r)*.85); gl_FragColor=vec4(c,s*.85); }` })); this.riss.visible = false; this.sz.add(this.riss);
    this.geist = new THREE.Mesh(new THREE.BufferGeometry(), blockMaterial(this.tex)); this.geist.material.transparent = true; this.geist.material.depthWrite = false; this.geist.material.uniforms.uDeck.value = .42; this.geist.material.uniforms.uEigen.value.set(1, .3); this.geist.scale.setScalar(1 / 16.05); this.geist.renderOrder = 6; this.geist.visible = false; this.sz.add(this.geist);
    // Splitter aus Blöcken + Fundstücke, die zu dir fliegen
    const q = quader(1, 1, 1, 0xffffff, 0, { seg: 1 }); this.pm = figurMaterial(); this.pm.vertexShader = this.pm.vertexShader.replace('vec4 w=modelMatrix*vec4(position,1.)', 'vec4 w=modelMatrix*instanceMatrix*vec4(position,1.)').replace('vF=farbe', 'vF=instanceColor').replace('attribute vec3 farbe;', 'attribute vec3 farbe;'); this.pi = new THREE.InstancedMesh(q, this.pm, 260); this.pi.setColorAt(0, new THREE.Color()); this.pi.frustumCulled = false; this.pi.count = 0; this.sz.add(this.pi); this.teil = []; this.fund = [];
    // ferne Bruchstücke am Himmel
    this.fern = new THREE.Group(); const fm = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 n; varying float y; void main(){ n=normalize(mat3(modelMatrix)*normal); y=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 uSonne,uSonnFarbe,uUmgeb,uRand,uHimmel; varying vec3 n; varying float y; void main(){ vec3 c=(y>.0?vec3(.2,.3,.16):vec3(.22,.2,.24))*(uUmgeb*.9+uSonnFarbe*max(dot(n,uSonne),0.)); c=mix(c,mix(uRand,uHimmel,.35),.66); gl_FragColor=vec4(sqrt(c),1.); }' });
    for (let i = 0; i < 9; i++) { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), a = Math.sin(x * 5 + i * 3) * Math.cos(z * 4 + i) * .22; p.setXYZ(j, x * (1 + a), y > 0 ? y * .16 + a * .25 : y * (1.15 + a) * (1 - Math.hypot(x, z) * .35), z * (1 + a)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, fm), w = i * .7 + Math.sin(i * 9) * .2, d = 330 + i % 3 * 70; m.position.set(Math.cos(w) * d, 95 + (i * 53 % 90), Math.sin(w) * d); m.scale.setScalar(13 + i * 29 % 24); m.rotation.y = i; m.userData.y = m.position.y; this.fern.add(m); } this.sz.add(this.fern);
    this.p = neuP(); this.w = null; this.an = false; this.pause = false; this.bps = 60; this.mal = 1; this.zeit = 0; this.zoom = 0; this.ich = true; this.schlagT = this.baut = 0; this.abbau = null; this.blickY = 0;
    this.menue = new Menue(this); this.hud = new Hud(this); this.fenster = new Fenster(this); this.herde = new Herde(this.welt.hol, { licht: (x, y, z) => this.welt.licht(x, y, z), da: (x, z) => this.welt.da(x, z), biom: (x, z) => this.gen.saeule(x, z).b }); this.abenteuerBau(); this.ein = new Eingabe(this); this.groesse(); addEventListener('resize', () => this.groesse()); addEventListener('orientationchange', () => setTimeout(() => this.groesse(), 350));
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.sichern(); this.letzt = 0; }); addEventListener('pagehide', () => this.sichern());
  }
  get frei() { return this.w?.art === 'frei'; }
  groesse() { const b = $('#gl').parentElement.getBoundingClientRect(), w = Math.max(1, b.width), h = Math.max(1, b.height); this.pr = Math.min(devicePixelRatio || 1, 2) * this.mal; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); for (const c of [this.cam, this.camV]) { c.aspect = w / h; c.updateProjectionMatrix(); } this.gr = [w, h]; }
  optNeu() { U.uSchAn.value = opt.schatten ? 1 : 0; const r = SICHT[opt.sicht]; U.uWeit.value = (r + .2) * 16; if (this.welt.m) this.welt.mitte(this.p.x, this.p.z, r); document.body.classList.toggle('kreuz', opt.kreuz); }
  // ---- Welten ----
  kulisse() { this.an = false; this.w = { saat: 90210, zeit: .07, art: '' }; this.raeumAuf(); this.gen = generator(90210); const s = this.gen.start(); Object.assign(this.p = neuP(), { x: s.x, y: s.y, z: s.z }); this.optNeu(); this.welt.start(90210, [], s.x | 0, s.z | 0, SICHT[opt.sicht]); this.hud.zeig(); this.menue.start(); }
  erschaffe(name, saat, art) { const s = saat ? (/^\d{1,9}$/.test(saat) ? +saat : textSaat(saat)) : Math.random() * 1e9 | 0, p = neuP(), g = generator(s).start(); Object.assign(p, g); if (art === 'frei') p.guertel = ['ziegel', 'fachwerk', 'schindel', 'linde_br', 'glas', 'laterne', 'marmor'].map(k => ID[k]); return this.laden({ id: 'w' + Date.now().toString(36) + (Math.random() * 1e4 | 0), name, saat: s, art, zeit: .06, p, start: g, zuletzt: Date.now(), tipp: 0 }); }
  async laden(w) {
    $('#start').classList.remove('an'); $('#lade').classList.add('an'); let e = []; try { e = await DB.teile(w.id); } catch (f) { console.error(f); }
    this.w = w; this.p = { ...neuP(), ...w.p, vx: 0, vy: 0, vz: 0 }; this.gen = generator(w.saat); this.optNeu(); this.welt.start(w.saat, e, Math.floor(this.p.x), Math.floor(this.p.z), SICHT[opt.sicht]); this.camP = null; this.biom = ''; this.teil = []; this.raeumAuf(); this.herde.laden(w.wesen); this.hud.platz = this.frei ? 0 : -1; this.hud.form = 0; this.hud.zeig(); this.handNeu(); this.wartet = true;
  }
  bereit() { this.wartet = false; $('#lade').classList.remove('an'); document.body.classList.add('spielt'); this.an = true; this.ein.leer(); this.sichern(); this.ab10 = 10; for (const k in this.p.beutel) this.tat(k); if (this.p.leben <= 0) this.aufwachen(); this.tipps(); }
  async sichern() { if (!this.an || this.sichert) return; this.sichert = true; Object.assign(this.w, { p: Object.fromEntries(MERK.map(k => [k, this.p[k]])), wesen: this.herde.sichern(), zuletzt: Date.now() }); try { await DB.sichern(structuredClone(this.w), this.welt.edits, this.welt.neu); } catch (e) { console.error(e); this.hud.sag('Speichern ging nicht. Ist der Speicher voll?'); } this.sichert = false; }
  async beenden() { await this.sichern(); this.kulisse(); }
  haltAn(b) { this.pause = b; this.ein?.leer(); if (b && document.pointerLockElement) document.exitPointerLock(); document.body.classList.toggle('pausiert', b); }
  // ---- Hinweise für den Anfang ----
  tipps() { const T = ['Linker Daumen: laufen. Rechts wischen: umsehen.', 'Halte „Abbauen“ gedrückt oder den Finger auf einen Block, um ihn abzubauen.', 'Tippe auf die Welt oder auf „Bauen“, um einen Block zu setzen.', 'Mit „Form“ machst du aus jedem Baustoff Treppen, Schrägen, Säulen und mehr.']; if (this.w.tipp < 4) this.hud.sag(T[this.w.tipp], 9000); }
  tippFertig(n) { if (this.w?.tipp === n) { this.w.tipp++; setTimeout(() => { if (this.an) this.tipps(); }, 900); if (this.w.tipp === 4) this.hud.sag('Gut so! Die Welt gehört dir.'); } }
  // ---- Handgriffe ----
  handNeu() { const m = this.hud.wahl, k = m + ':' + this.hud.form; if (k === this.hk) return; this.hk = k; this.wechsel = 1; this.zeigHand(); }
  formNeu() { this.hk = ''; this.handNeu(); this.tippFertig(3); }
  zeigHand() {
    // In der Hand liegt, was gewählt ist. Nur beim Arbeiten greift die Figur kurz zum passenden Werkzeug, sofern sie eins hat.
    const m = this.grabT > 0 && this.wkz ? this.wkz : this.hud.wahl, dd = m >= AB ? I(m) : null; this.griff.clear(); this.zh = m; let g; this.handGeo?.dispose(); this.handGeo = null;
    if (!m) g = null;
    else if (dd?.wz) { const G = dingGeo(m), a = new THREE.Mesh(G, this.hm); a.rotation.set(dd.wz === 'klinge' ? -.75 : -1.15, dd.wz === 'klinge' ? .55 : 1.45, .25); a.position.set(0, .02, -.06); this.griff.add(a); g = new THREE.Mesh(G, this.fig.m); g.rotation.set(-1.5, Math.PI / 2, 0); }
    else if (dd) { const G = dingGeo(m), a = new THREE.Mesh(G, this.hm); a.scale.setScalar(.5); a.position.set(-.03, .11, -.12); a.rotation.set(.2, .5, 0); this.griff.add(a); g = new THREE.Mesh(G, this.fig.m); g.scale.setScalar(.6); g.position.set(0, -.08, -.1); }
    else { const v = pack(m, S[m].form ? this.hud.form : 0); this.handGeo = netzGeo(einzel(v)); const a = new THREE.Mesh(this.handGeo, this.hbm); a.frustumCulled = false; a.scale.setScalar(.145 / 16); a.position.set(-.11, .06, -.2); a.rotation.set(.1, .55, 0); const h = new THREE.Group(); h.add(a); this.griff.add(h); g = new THREE.Mesh(this.handGeo, this.fbm); g.frustumCulled = false; g.scale.setScalar(.26 / 16); g.position.set(-.13, -.12, -.3); const q = new THREE.Group(); q.add(g); g = q; }
    this.fig.halte(g);
  }
  richtung(z) { const d = z ? V(z[0] / this.gr[0] * 2 - 1, 1 - z[1] / this.gr[1] * 2, .5).unproject(this.cam).sub(this.cam.position).normalize() : V(0, 0, -1).applyQuaternion(this.cam.quaternion); return d; }
  ziel(z) { const d = this.richtung(z), a = V(this.p.x, this.p.y + SP.auge + this.blickY - (this.sl && this.p.boden ? .16 : 0), this.p.z), o = this.zoom < .03 ? a : this.cam.position, /* ohne Kamerawackeln, sonst springt das Ziel */ ab = this.ich ? 0 : Math.max(0, d.dot(a.clone().sub(o)) - .3), s = o.clone().addScaledVector(d, ab), t = strahl(this.welt.hol, s.toArray(), d.toArray(), SP.weite + 2); if (!t) return null; const P = V(t.x + t.p[0], t.y + t.p[1], t.z + t.p[2]); return P.distanceTo(a) <= SP.weite ? t : null; }
  platzFuer(t) { const a = ((Math.round((-this.p.yaw - Math.PI / 2) / (Math.PI / 2)) % 4) + 4) % 4; return bauplatz(this.welt.hol, t, this.hud.stoff, this.hud.form, a); }
  bauen(z) {
    if (!this.an || this.pause || this.p.tot) return; const w = z && this.zielTier(z); if (w) { this.hieb(w); return; } const t = this.ziel(z); if (t && S[stoff(t.v)].nutz && !this.sl) { this.nutze(t); return; } if (this.hud.ding?.satt) { this.essen(); return; }
    const m = this.hud.stoff; if (!m || !this.hud.menge(m)) { if (!z) { ton('nein'); this.hud.sag(m ? 'Davon hast du nichts mehr.' : this.hud.ding ? I(this.hud.ding.id).name + ' lässt sich nicht hinstellen.' : 'Deine Hand ist leer. Wähle unten etwas zum Bauen aus.', 1900); } return; }
    const b = this.platzFuer(t); if (!b) return; if (imWeg(this.p, b)) { ton('nein'); return; }
    this.welt.setz([[b.x, b.y, b.z, b.v], ...(m === ID.tuer_u ? [[b.x, b.y + 1, b.z, b.v - ID.tuer_u + ID.tuer_o]] : [])]); this.tat('bau' + m); this.baut = 1; if (this.grabT > 0) { this.grabT = 0; this.zeigHand(); } ton('setz', S[m].ton); this.staub(b, m, 7, .5); if (!this.frei) { if (--this.p.beutel[m] <= 0) delete this.p.beutel[m]; this.hud.zeig(); this.handNeu(); } this.tippFertig(2);
  }
  graben(dt, t) {
    if (!t) { this.abbau = null; return; } const s = S[stoff(t.v)], k = t.x + ',' + t.y + ',' + t.z, war = this.schlagT; if (this.abbau?.k !== k) this.abbau = { k, n: 0, t }; this.abbau.t = t; this.grabT = .6; const wz = this.frei ? null : besteWahl(this.p.beutel, s, this.hud.wahl); this.wkz = wz?.id || 0; if (this.zh !== (this.wkz || this.hud.wahl)) this.zeigHand();
    this.schlagT = (this.schlagT + dt * 2.9) % 1; if ((war < .55 && this.schlagT >= .55)) { ton('schlag', s.ton); this.staub({ x: t.x + t.p[0] - .5, y: t.y + t.p[1] - .5, z: t.z + t.p[2] - .5 }, stoff(t.v), 4, .12); this.ruck = .6; }
    if (s.hart === Infinity) { if (this.abbau.n === 0) { this.hud.sag('Das ist zu hart für jedes Werkzeug.', 1500); this.abbau.n = .001; } return; }
    this.abbau.n += dt / (this.frei ? .16 : dauer(s, wz)); if (this.abbau.n < 1) return; const n = braucht(s); if (!this.frei && n && !(wz?.wz === 'hacke' && wz.stufe >= n)) this.hud.sag(['', 'Ohne Hacke zerbröselt es. Bau dir am Werktisch eine.', 'Dafür brauchst du mindestens eine Steinhacke.', 'Dafür brauchst du mindestens eine Kupferhacke.', 'Dafür brauchst du mindestens eine Eisenhacke.'][n], 2600);
    const F = folgen(this.welt.hol, t.x, t.y, t.z), tm = stoff(t.v); if (tm === ID.tuer_u || tm === ID.tuer_o) F.push([t.x, t.y + (tm === ID.tuer_u ? 1 : -1), t.z, 0]); if (s.nutz) this.ausraeumen(t); let erst = true; for (const [x, y, z, v] of F) { const a = this.welt.hol(x, y, z), m = stoff(a); if (m && S[m].art !== 'wasser' && a !== v) { this.staub({ x, y, z }, m, 18, .9); if (!this.frei && (erst || !S[m].nutz)) for (const [g, k] of beute(a, wz)) this.wirf(g, k, x + .5, y + .4, z + .5); erst = false; } }
    this.welt.setz(F); ton('bruch', s.ton); this.abbau = null; if (wz && werkArt(s) === wz.wz && abnutzen(this.p, wz)) { ton('bruch', 'holz'); this.hud.sag(wz.name + ' ist zerbrochen.'); this.wkz = 0; this.zeigHand(); } this.hud.zeig(); this.ruck = 1; this.tippFertig(1);
  }
  staub(b, m, n, weit) { const k = this.farben ||= {}; if (!k[m]) { const c = document.createElement('canvas').getContext('2d'); k[m] = this.farbVon(m); } for (let i = 0; i < n && this.teil.length < 260; i++) { const f = k[m][Math.random() * k[m].length | 0], r = () => (Math.random() - .5); this.teil.push({ p: V(b.x + .5 + r() * weit, b.y + .5 + r() * weit, b.z + .5 + r() * weit), v: V(r() * 3, 1 + Math.random() * 2.6, r() * 3), f, g: .05 + Math.random() * .08, t: .5 + Math.random() * .5, l: 1, w: Math.random() * 6 }); } }
  farbVon(m) { const d = this.tex.image.data, o = S[m].t[1] * 4096, a = []; for (let i = 0; i < 400 && a.length < 10; i++) { const q = o + (Math.random() * 1024 | 0) * 4; if (d[q + 3] > 90) { const t = d[q + 3] < 230 ? [.5, .7, .36] : [1, 1, 1]; a.push([d[q] / 255 * t[0], d[q + 1] / 255 * t[1], d[q + 2] / 255 * t[2]]); } } return a.length ? a : [[1, 1, 1]]; }
  blick() { this.ich = !this.ich; ton('tipp'); }
  sprungTipp() { if (!this.frei || this.pause || !this.an) return; const t = performance.now(); if (t - (this.st || 0) < 320) { this.p.flug = !this.p.flug; this.p.vy = 0; this.hud.sag(this.p.flug ? 'Du fliegst. Zweimal Springen beendet es.' : 'Gelandet.', 1800); this.st = 0; } else this.st = t; }
  taste(c) { if (!this.an) return; if (this.pause) { if (c === 'Escape' || c === 'KeyE') this.menue.zu(); return; } if (/^Digit[1-7]$/.test(c)) this.hud.waehl(+c[5] - 1); else if (c === 'KeyE') this.fenster.beutel(); else if (c === 'KeyF') this.hud.formen(); else if (c === 'KeyV') this.blick(); else if (c === 'Escape' || c === 'KeyP') this.menue.pause(); }
  // ---- Ablauf ----
  schritt(dt) {
    this.zeit += dt; U.uZeit.value = this.zeit; const p = this.p, W = this.welt;
    if (this.wartet) { const n = 9; let d = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (W.da(p.x + a * 16, p.z + b * 16)) d++; $('#lade i').style.width = d / n * 100 + '%'; if (d === n) { if (!this.w.gestartet) { this.w.gestartet = 1; } while (p.y < 94 && S[stoff(W.hol(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z)))]?.art === 'voll') p.y++; this.bereit(); } }
    if (this.an && (!this.pause || this.menue.art === 'ofen')) this.oefen(dt);
    if (this.an && !this.pause) {
      this.w.zeit += dt / TAG; const e = this.ein.lies(dt); if (p.tot || this.schlafT) Object.assign(e, { x: 0, z: 0, sprung: 0, ab: 0, abbau: false, dyaw: 0, dpitch: 0 }); p.yaw += e.dyaw; p.pitch = Math.max(-1.5, Math.min(1.5, p.pitch + e.dpitch)); this.gedreht = (this.gedreht || 0) + Math.abs(e.dyaw);
      const s = Math.sin(p.yaw), c = Math.cos(p.yaw), w = { x: e.x * c + e.z * s, z: -e.x * s + e.z * c, lauf: e.lauf && (this.frei || p.satt > 3), sprung: e.sprung, ab: e.ab, auto: opt.auto }; this.sl = e.ab;
      if (W.da(p.x, p.z)) for (let r = Math.min(dt, .12); r > 1e-5; r -= 1 / 60) { const q = Math.min(r, 1 / 60), nass = p.nass; bewege(W.hol, p, w, q); if (p.nass !== nass && Math.abs(p.vy) > 1.5) ton('wasser'); if (p.flug && p.boden) p.flug = false; }
      if (p.hoch) { this.blickY -= p.hoch; p.hoch = 0; } if (p.landung) { ton('landung'); this.ruck = Math.min(1.6, p.landung / 9); this.sturz(p.landung); p.landung = 0; }
      if ((p.weg | 0) * 1 !== this.weg0 && p.boden) { const m = stoff(W.hol(Math.floor(p.x), Math.floor(p.y - .1), Math.floor(p.z))); if (Math.floor(p.weg / 1.9) !== this.trt) { this.trt = Math.floor(p.weg / 1.9); if (m && !e.ab) ton('tritt', S[m].ton); } }
      if (p.weg > 5 && this.gedreht > .5) this.tippFertig(0);
      this.z = this.ziel(e.zeiger); this.zt = this.zielTier(e.zeiger); this.hiebTick(dt, e.zeiger); if (e.abbau && !this.essT) { if (this.zt || !this.z || this.hiebT > 0) { this.abbau = null; this.hieb(this.zt); } else this.graben(dt, this.z); } else { this.abbau = null; this.schlagT = 0; if (this.grabT > 0 && (this.grabT -= dt) <= 0) this.zeigHand(); }
      this.leben(dt, w, e);
      const b = this.gen.saeule(Math.floor(p.x), Math.floor(p.z)).b, unten = p.y < 30 && W.licht(p.x, p.y + 1, p.z)[0] < .2 ? 'Höhlen' : BIOME[b]; if (unten !== this.biom && (this.bt = (this.bt || 0) + dt) > 1.2) { this.biom = unten; this.bt = 0; this.hud.ort(unten); } else if (unten === this.biom) this.bt = 0;
      W.mitte(p.x, p.z); if ((this.ab10 -= dt) < 0) { this.ab10 = 10; this.sichern(); }
    } else if (!this.an) this.w.zeit = .1 + Math.sin(this.zeit * .02) * .04;
    this.bild(dt); this.tiereBild(dt);
    this.zeichne(this.an && this.zoom < .25 && !p.tot);
  }
  bild(dt) {
    const p = this.p, W = this.welt, C = this.cam, k = 1 - Math.exp(-dt * 11), tag = this.hi.zeit(this.w.zeit % 1); this.tag = tag; this.blickY *= Math.exp(-dt * 13); this.ruck = (this.ruck || 0) * Math.exp(-dt * 10);
    const aug = V(p.x, p.y + SP.auge + this.blickY - (this.sl && p.boden ? .16 : 0), p.z), tempo = Math.hypot(p.vx, p.vz), spielt = this.an || this.wartet;
    if (!spielt) { const a = this.zeit * .035 + .4, h = this.gen.saeule(Math.round(p.x), Math.round(p.z)).h, q = V(p.x + Math.cos(a) * 30, 0, p.z + Math.sin(a) * 30); let m = h; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) m = Math.max(m, this.gen.saeule(Math.round(q.x + i * 7), Math.round(q.z + j * 7)).h); this.kh = lerp(this.kh ?? m, m, 1 - Math.exp(-dt * .6)); C.position.set(q.x, this.kh + 13, q.z); C.lookAt(p.x - Math.cos(a) * 30, h + 7, p.z - Math.sin(a) * 30); this.fig.o.visible = false; }
    else {
      C.rotation.set(p.pitch, p.yaw, 0, 'YXZ'); this.zoom += ((this.ich ? 0 : 1) - this.zoom) * k; const gang = p.boden && this.an ? Math.min(1, tempo / 5) : 0; this.gang = lerp(this.gang || 0, gang, k); const f = p.weg * 1.65 || 0;
      if (this.zoom < .03) { C.position.copy(aug); C.position.y += Math.abs(Math.sin(f)) * .05 * this.gang - this.ruck * .03; C.rotation.z = Math.sin(f) * .004 * this.gang; }
      else { const h = V(0, 0, 1).applyQuaternion(C.quaternion), r = V(1, 0, 0).applyQuaternion(C.quaternion), z = V().addScaledVector(h, 3.7 * this.zoom).addScaledVector(r, .75 * this.zoom).add(V(0, .18, 0)), l = z.length(); z.normalize(); const t = strahl(W.hol, aug.toArray(), z.toArray(), l + .25); C.position.copy(aug).addScaledVector(z, t && S[stoff(t.v)].art !== 'kraut' ? Math.max(.2, t.d - .25) : l); }
      const fov = 70 + (tempo > SP.geh + .6 ? 7 : 0); if (Math.abs(C.fov - fov) > .05) { C.fov += (fov - C.fov) * k; C.updateProjectionMatrix(); } this.fig.o.visible = this.zoom > .25;
    }
    C.updateMatrixWorld(); const l = W.licht(p.x, p.y + 1, p.z), cl = W.licht(...C.position.toArray()); this.hell = (this.hell || [1, 0]).map((a, i) => lerp(a, l[i], k)); this.fig.m.uniforms.uOrt.value.set(...this.hell); this.hm.uniforms.uOrt.value.set(...this.hell); this.hbm.uniforms.uEigen.value.set(...this.hell); this.fbm.uniforms.uEigen.value.set(...this.hell);
    const unten = C.position.y < 40 && cl[0] < .25; U.uTief.value = lerp(U.uTief.value, unten ? 1 : 0, 1 - Math.exp(-dt * 2)); const cw = W.hol(Math.floor(C.position.x), Math.floor(C.position.y + .12), Math.floor(C.position.z)); U.uUnter.value = stoff(cw) === ID.wasser ? 1 : 0; document.body.classList.toggle('unter', !!U.uUnter.value); W.sparen(C.position.x, C.position.z, unten || C.position.y < SEE - 3);
    this.fig.o.position.set(p.x, p.y + this.blickY, p.z); this.baut = Math.max(0, this.baut - dt * 4.2); this.fig.update(dt, { yaw: p.yaw, kopf: p.pitch, tempo, boden: p.boden, nass: p.nass, ab: this.sl, schlag: this.abbau ? this.schlagT || .01 : 0, baut: this.baut, hieb: this.hiebT || 0 });
    for (const m of this.fern.children) m.position.y = m.userData.y + Math.sin(this.zeit * .12 + m.userData.y) * 3; this.fern.position.set(C.position.x, 0, C.position.z); this.fern.visible = !unten && !U.uUnter.value;
    // Zielrahmen, Risse, Vorschau
    const z = this.an && !this.pause ? this.z : null; this.rahmen.visible = !!z; this.riss.visible = this.geist.visible = false;
    if (z) { const K = griff(z.v), a = [16, 16, 16], b = [0, 0, 0]; for (const q of K) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], q[i]); b[i] = Math.max(b[i], q[i + 3]); } const s = b.map((q, i) => (q - a[i]) / 16 + .006), m = a.map((q, i) => (q + b[i]) / 32); for (const o of [this.rahmen, this.riss]) { o.position.set(z.x + m[0], z.y + m[1], z.z + m[2]); o.scale.set(...s); } if (this.abbau?.n > .02) { this.riss.visible = true; this.riss.material.uniforms.k.value = this.abbau.n; }
      const B = !this.abbau && this.hud.stoff && this.hud.menge(this.hud.stoff) && !(this.grabT > 0) && !this.zt && !(S[stoff(z.v)].nutz && !this.sl) ? this.platzFuer(z) : null; if (B && !imWeg(p, B)) { if (B.v !== this.gv) { this.gv = B.v; this.geist.geometry.dispose(); this.geist.geometry = netzGeo(einzel(B.v)); this.geist.frustumCulled = false; } this.geist.visible = true; this.geist.position.set(B.x + .0015, B.y + .0015, B.z + .0015); } }
    // lose Teile
    let n = 0; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), col = new THREE.Color(); this.teil = this.teil.filter(t => (t.t -= dt) > 0);
    for (const t of this.teil) { t.v.y -= 14 * dt; const y = t.p.y + t.v.y * dt; if (S[stoff(W.hol(Math.floor(t.p.x), Math.floor(y), Math.floor(t.p.z)))]?.art === 'voll') { t.v.multiplyScalar(.3); t.v.y = 0; } else t.p.y = y; t.p.x += t.v.x * dt; t.p.z += t.v.z * dt; t.w += dt * 5; const g = t.g * Math.min(1, t.t * 4); M.compose(t.p, Q.setFromEuler(E.set(t.w, t.w * .7, 0)), V(g, g, g)); this.pi.setMatrixAt(n, M); this.pi.setColorAt(n++, col.setRGB(...t.f)); } this.pi.count = n; if (n) { this.pi.instanceMatrix.needsUpdate = true; this.pi.instanceColor.needsUpdate = true; this.pm.uniforms.uOrt.value.set(...this.hell); }
    this.fund = this.fund.filter(f => { if (!f.o) { const d = f.m >= AB; f.g = d ? dingGeo(f.m) : netzGeo(einzel(f.m)); f.o = new THREE.Mesh(f.g, d ? this.fm : this.fbm); f.o.frustumCulled = false; this.sz.add(f.o); } f.t += dt; const zu = V(p.x, p.y + .9, p.z); if (f.t < .35) { f.v.y -= 9 * dt; f.p.addScaledVector(f.v, dt); } else f.p.lerp(zu, 1 - Math.exp(-dt * (5 + f.t * 9))); const d = f.p.distanceTo(zu), g = .24 * Math.min(1, d + .25); f.o.scale.setScalar(f.m >= AB ? g * 1.5 : g / 16); f.o.rotation.y = f.t * 4; f.o.position.copy(f.p).sub(f.m >= AB ? V() : V(g / 2, g / 2, g / 2)); if (f.t > .4 && (d < .35 || f.t > 2)) { this.sz.remove(f.o); if (f.m < AB) f.g.dispose(); ton('nimm'); this.hud.nimm(f.m, f.n || 1); return false; } return true; });
    // Ich-Hand
    this.fm.uniforms.uOrt.value.set(...this.hell);
    const ichSicht = this.an && this.zoom < .25; if (ichSicht) { this.wechsel = Math.max(0, (this.wechsel || 0) - dt * 5); const t = this.abbau ? this.schlagT : 0, f = p.weg * 1.65 || 0, g = this.gang || 0, h = this.hand, breit = Math.min(1, this.gr[0] / this.gr[1] / 2); let hx = .47 * breit + .05, hy = -.33, hz = -.62, rx = .28, ry = .16, rz = 0; hx += Math.sin(f) * .018 * g; hy += -Math.abs(Math.cos(f)) * .022 * g - this.wechsel * .35 + Math.sin(this.zeit * 1.6) * .004 + Math.max(-.05, Math.min(.05, -p.vy * .006));
      if (t > 0) { const a = t < .4 ? t / .4 : t < .56 ? 1 - (t - .4) / .16 * 1.55 : -.55 * (1 - (t - .56) / .44), e = a; rx += e * .95; hy += e * .13; hz -= Math.max(0, -e) * .2; hx -= Math.max(0, -e) * .2; ry += Math.max(0, -e) * .5; } if (this.baut > 0) { const q = Math.sin(this.baut * Math.PI); hz -= q * .22; hy += q * .07; rx -= q * .35; } if (this.hiebT > 0) { const q = this.hiebT, a = q < .28 ? q / .28 : 1 - Math.min(1, (q - .28) / .22), n = q < .28 ? 0 : Math.min(1, (q - .28) / .22) * (1 - Math.max(0, q - .55) / .45); hx += a * .1 - n * .52; hy += a * .26 - n * .04; hz -= n * .22; rz += -a * .5 + n * 1.05; rx += a * .55 - n * .45; ry += n * .7; } if (this.essT > 0) { hx -= .3 * breit; hy += .1 + Math.sin(this.zeit * 22) * .025; hz += .08; rx += .35; } h.position.set(hx, hy, hz); h.rotation.set(rx, ry, rz); }
    musik(dt, { tag, tief: unten });
  }
  zeichne(hand) {
    const r = this.r; r.info.reset(); this.fn = (this.fn || 0) + 1;
    if (opt.schatten && U.uTief.value < .9 && (this.fn & 1 || !this.schDa)) { this.schDa = 1; const S = this.schCam, c = this.cam.position, v = V(0, 0, -1).applyQuaternion(this.cam.quaternion), m = V(c.x + v.x * 24, Math.min(c.y, 74), c.z + v.z * 24), L = U.uSonne.value; S.position.copy(m).addScaledVector(L, 110); S.up.set(0, 0, 1); S.lookAt(m); S.updateMatrixWorld(); const q = m.clone().applyMatrix4(S.matrixWorldInverse.copy(S.matrixWorld).invert()), g = 92 / 1536, o = V(0, 0, 0).applyMatrix4(S.matrixWorldInverse), dx = o.x - Math.round(o.x / g) * g, dy = o.y - Math.round(o.y / g) * g; S.position.add(V(dx, dy, 0).applyQuaternion(S.quaternion)); S.updateMatrixWorld(); S.matrixWorldInverse.copy(S.matrixWorld).invert();
      U.uSchM.value.multiplyMatrices(S.projectionMatrix, S.matrixWorldInverse); const sch = U.uSch.value; U.uSch.value = null; this.sz.overrideMaterial = this.schMat; r.setRenderTarget(this.schT); r.clear(); r.render(this.sz, S); r.setRenderTarget(null); this.sz.overrideMaterial = null; U.uSch.value = sch; }
    r.clear(); r.render(this.sz, this.cam); if (hand) { r.clearDepth(); const q = U.uSonne.value, alt = q.clone(); q.applyQuaternion(this.cam.quaternion.clone().invert()); r.render(this.vorn, this.camV); q.copy(alt); }
  }
  lauf() {
    const f = t => { requestAnimationFrame(f); if (this.manuell || document.hidden) return; const dt = Math.min(.1, this.letzt ? (t - this.letzt) / 1000 : .016); this.letzt = t; this.zs = (this.zs || 0) + dt; this.zn = (this.zn || 0) + 1; if (this.zs > 1.5) { this.bps = Math.round(this.zn / this.zs); this.zs = this.zn = 0; this.lahm = this.an && this.bps < 42 ? (this.lahm || 0) + 1 : 0; if (this.lahm > 2 && this.mal > .55) { this.mal -= .15; this.lahm = 0; this.groesse(); } } this.schritt(dt); }; requestAnimationFrame(f);
  }
}
abenteuer(Spiel); const s = window.SPW = new Spiel(); s.I = I; s.DB = DB; s.ID = ID; s.S = S; s.pack = pack; s.kulisse(); if (new URLSearchParams(location.search).has('test')) s.manuell = true; s.lauf();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });

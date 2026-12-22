// Hauptmenü-Szene (Hangar mit den Robotern) und kleine 3D-Vorschau für Upgrade-Fenster und Symbole.
import * as THREE from 'three';
import { Rig, useEnv, clamp01 } from './build.js';
import { buildRobot, animateRobot, newAnimState } from './robots.js';
import { enemyModel } from './enemies.js';
import { ROBOT_IDS, ROBOTS, buildStats } from '../data/robots.js';

const H = Math.PI / 2, botX = i => (i - 1) * 3.3; // Podeste der Roboter in der Hangar-Szene

// Vorführ-Animation: Roboter zeigt abwechselnd Leerlauf und seinen Angriff
export function demo(s, dt, type, stats) {
  s.t += dt; s.spin += dt * (1.2 + s.alert * 2); s.demoT = (s.demoT || 0) + dt;
  const cyc = s.demoT % 5.2, on = cyc > 2.2 && cyc < 4.6; s.alert += ((on ? 1 : 0) - s.alert) * Math.min(1, dt * 8);
  for (let i = 0; i < 4; i++) s.kick[i] = Math.max(0, s.kick[i] - dt * (type === 'flitz' ? 14 : 5));
  s.salvo = Math.max(0, s.salvo - dt * 2.2); s.throwT = Math.max(0, s.throwT - dt * 2.6);
  if (s.up >= 0) { s.up += dt / 0.8; if (s.up >= 1) s.up = -1; }
  const W = stats.weapons; let fired = null;
  s.demoN = s.demoN || {};
  for (const k in W) {
    const cd = Math.max(0.18, W[k].cd), wu = Math.max(0.12, W[k].windup * 1.5), ph = on ? (cyc - 2.2) % cd : -1;
    s.wind[k] = on && ph > cd - wu ? clamp01((ph - (cd - wu)) / wu) : 0; s.reload[k] = on ? clamp01(ph / cd) : 1;
    const n = on ? Math.floor((cyc - 2.2) / cd) : -1;
    if (on && n !== s.demoN[k] && n > 0) { fired = k; if (k === 'napalm') s.throwT = 1; else if (k === 'cannon') s.kick[2] = 1; else if (k === 'rocket') { s.kick[n % 2] = 1; s.salvo = 1; } else { const b = (W[k].barrels || 1) > 1 ? n % 2 : 0; s.kick[stats.weapons.blaster && type === 'flitz' && W[k].splash > 2 ? 2 : b] = 1; } }
    s.demoN[k] = n;
  }
  return fired;
}

export class MenuScene {
  constructor() {
    const sc = this.scene = new THREE.Scene(); sc.background = new THREE.Color('#070b1a'); sc.fog = new THREE.Fog('#070b1a', 18, 60);
    sc.add(new THREE.HemisphereLight('#9fb8ff', '#1a1430', 1.7)); const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(5, 9, 7); sc.add(sun);
    this.spot = []; for (const [x, col] of [[-6, '#3fe0ff'], [6, '#ff4fd8']]) { const l = new THREE.PointLight(col, 60, 30, 1.6); l.position.set(x, 5, 4); sc.add(l); this.spot.push(l); }
    // Hangar: Boden, Podeste, Ringe, Lichtleisten
    const r = new Rig(); r.joint('d', 'root');
    r.cyl('d', 16, 16, 0.3, [0, -0.15, 0], '#131c36', { seg: 12 }).tor('d', 16, 0.12, [0, 0.02, 0], '#3fe0ff', { r: [H, 0, 0], glow: 1.6 }).tor('d', 9, 0.05, [0, 0.02, 0], '#2b3a66', { r: [H, 0, 0] });
    for (let i = 0; i <= ROBOT_IDS.length; i++) { const foe = i === ROBOT_IDS.length, x = foe ? 12 : botX(i), z = foe ? -1 : 0; r.cyl('d', 1.5, 1.7, 0.3, [x, 0.15, z], '#273049', { seg: 12 }).tor('d', 1.5, 0.05, [x, 0.31, z], foe ? '#ff5a4e' : ROBOTS[ROBOT_IDS[i]].col, { r: [H, 0, 0], glow: 1.8 }); }
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.65, x = Math.sin(a) * 17, z = -Math.cos(a) * 12 - 2, h = 6 + (i % 3) * 3; r.box('d', 1.6, h, 1.6, [x, h / 2, z], '#161f3c').box('d', 0.12, h * 0.8, 0.12, [x, h / 2, z + 0.82], i % 2 ? '#ff4fd8' : '#3fe0ff', { glow: 1.5 }); }
    for (let i = 0; i < 5; i++) r.box('d', 26 - i * 3, 0.1, 0.1, [0, 9 + i * 0.9, -13 - i], '#2b3a66');
    r.bake(); sc.add(r.root);
    this.ringA = new Rig(); this.ringA.joint('d', 'root'); this.ringA.tor('d', 9, 0.14, [0, 0, 0], '#2b3a66').tor('d', 7.6, 0.06, [0, 0, 0], '#3fe0ff', { glow: 1.2 }); for (let i = 0; i < 8; i++) this.ringA.box('d', 0.5, 0.5, 0.5, [Math.cos(i * 0.785) * 9, Math.sin(i * 0.785) * 9, 0], '#394468'); this.ringA.bake(); this.ringA.root.position.set(0, 5, -11); sc.add(this.ringA.root);
    // Sterne/Funken
    const n = 300, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 70; p[i * 3 + 1] = Math.random() * 26; p[i * 3 + 2] = -6 - Math.random() * 40; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: '#9fd8ff', size: 0.12, transparent: true, opacity: 0.8 })); sc.add(this.stars);
    this.bots = ROBOT_IDS.map((id, i) => this.makeBot(id, [0, 0, 0], botX(i), i));
    this.enemy = null; this.t = 0;
  }
  makeBot(id, tiers, x, i) {
    const model = buildRobot(id, tiers), g = new THREE.Group(); g.add(model.root); g.position.set(x, 0.3, 0); g.rotation.y = -x * 0.08; this.scene.add(g);
    const s = newAnimState(); s.fold = 0; s.demoT = i * 1.7;
    return { id, g, model, s, x, i, stats: buildStats(id, tiers), modAge: {}, spin: g.rotation.y };
  }
  setTiers(id, tiers) { // Hangar: Ausbaustufe zeigen, neue Module fahren sichtbar aus
    const b = this.bots.find(o => o.id === id), had = b.model.rig.mods; b.model.rig.dispose();
    b.model = buildRobot(id, tiers); b.g.add(b.model.root); b.stats = buildStats(id, tiers);
    let k = 0; for (const n in b.model.rig.mods) if (!(n in had)) b.modAge[n] = -0.05 - 0.08 * k++; else if (b.modAge[n] === undefined) b.modAge[n] = 9;
    b.s.up = 0;
  }
  rotate(id, d) { const b = this.bots.find(o => o.id === id); if (b) b.spin += d; }
  showEnemy(type) {
    if (this.enemy) { this.scene.remove(this.enemy.root); this.enemy.dispose(); this.enemy = null; }
    if (type) { this.enemy = enemyModel(type); this.enemy.root.position.set(12, 0.3, -1); this.scene.add(this.enemy.root); this.enemy.spin = 0.5; }
  }
  rotateEnemy(d) { if (this.enemy) this.enemy.spin += d; }
  update(dt) {
    this.t += dt; this.ringA.root.rotation.z = this.t * 0.06; this.stars.rotation.y = Math.sin(this.t * 0.05) * 0.05;
    this.spot[0].intensity = 50 + Math.sin(this.t * 0.9) * 20; this.spot[1].intensity = 50 + Math.cos(this.t * 0.7) * 20;
    for (const b of this.bots) {
      demo(b.s, dt, b.id, b.stats); for (const n in b.modAge) if (b.modAge[n] < 9) b.modAge[n] += dt;
      if (b.model.bp.turret) { b.s.yaw = Math.sin(this.t * 0.5 + b.i) * 0.5 * b.s.alert; }
      b.g.rotation.y += (b.spin + Math.sin(this.t * 0.4 + b.i * 2) * 0.12 - b.g.rotation.y) * Math.min(1, dt * 8);
      animateRobot(b.model, b.s, b.modAge);
    }
    if (this.enemy) { this.enemy.tick(this.t); this.enemy.root.rotation.y = this.enemy.spin + this.t * 0.4; }
  }
}

// Kleine Vorschau mit eigenem Renderer (Upgrade-Fenster, Symbolbilder)
export class Preview {
  constructor(size = 256) {
    this.cv = document.createElement('canvas'); this.cv.className = 'pv';
    this.ren = new THREE.WebGLRenderer({ canvas: this.cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); this.ren.outputColorSpace = THREE.SRGBColorSpace; this.ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.ren.setSize(size, size, false);
    this.scene = new THREE.Scene(); this.scene.environment = useEnv(this.ren); this.scene.add(new THREE.HemisphereLight('#cfe0ff', '#2a2f4a', 1.9)); const sun = new THREE.DirectionalLight('#ffffff', 2.3); sun.position.set(3, 7, 6); this.scene.add(sun);
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60); this.g = new THREE.Group(); this.scene.add(this.g);
    const ped = new Rig(); ped.joint('d', 'root'); ped.cyl('d', 1.35, 1.5, 0.16, [0, -0.08, 0], '#273049', { seg: 12 }).tor('d', 1.35, 0.04, [0, 0.01, 0], '#3fe0ff', { r: [H, 0, 0], glow: 1.6 }); ped.bake(); this.scene.add(ped.root);
    this.model = null; this.en = null; this.spin = 0.6; this.auto = true; this.s = newAnimState(); this.modAge = {};
  }
  resize(w, h) { this.ren.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  frame(height = 2.6) { this.cam.position.set(0, height * 0.62, height * 3.0); this.cam.lookAt(0, height * 0.46, 0); }
  setRobot(type, tiers, animate) {
    const had = this.model ? this.model.rig.mods : null; this.clear(true);
    this.model = buildRobot(type, tiers); this.g.add(this.model.root); this.type = type; this.stats = buildStats(type, tiers);
    if (animate && had) { let k = 0; for (const n in this.model.rig.mods) if (!(n in had)) this.modAge[n] = -0.1 - 0.1 * k++; this.s.up = 0; } else { this.modAge = {}; this.s = newAnimState(); this.s.fold = 0; }
    this.frame(this.model.bp.height + 0.5);
  }
  setEnemy(type) { this.clear(); this.en = enemyModel(type); this.g.add(this.en.root); this.frame(type === 'breaker' || type === 'leviathan' ? 3.2 : 2.2); }
  clear(keepState) { if (this.model) { this.model.rig.dispose(); this.model = null; } if (this.en) { this.g.remove(this.en.root); this.en.dispose(); this.en = null; } if (!keepState) this.modAge = {}; }
  rotate(d) { this.spin += d; this.auto = false; clearTimeout(this.autoT); this.autoT = setTimeout(() => this.auto = true, 2500); }
  render(dt) {
    if (this.auto) this.spin += dt * 0.5;
    this.g.rotation.y = this.spin;
    if (this.model) { demo(this.s, dt, this.type, this.stats); for (const n in this.modAge) if (this.modAge[n] < 9) this.modAge[n] += dt; if (this.model.bp.turret) this.s.yaw = 0; animateRobot(this.model, this.s, this.modAge); }
    if (this.en) this.en.tick(performance.now() / 1000);
    this.ren.render(this.scene, this.cam);
  }
  // Standbild als Bild-URL (für Karten in der Roboterleiste und im Codex)
  snap(kind, id, tiers = [0, 0, 0]) {
    const spin = this.spin; this.spin = 0.55; if (kind === 'robot') { this.setRobot(id, tiers); this.s.alert = 1; this.s.t = 1; } else this.setEnemy(id);
    this.auto = false; this.render(0); const url = this.cv.toDataURL('image/png'); this.auto = true; this.spin = spin; return url;
  }
}

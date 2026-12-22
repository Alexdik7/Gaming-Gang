// Spielansicht: übersetzt Simulation + Ereignisse in 3D-Bilder, Animationen, Effekte und Töne.
import * as THREE from 'three';
import { MAT, useEnv, clamp01, angLerp, ease } from './build.js';
import { buildRobot, animateRobot, newAnimState, buildDrone } from './robots.js';
import { EnemyView } from './enemies.js';
import { MapView } from './mapview.js';
import { Fx } from './fx.js';
import { ROBOTS, ABILITIES, buildStats } from '../data/robots.js';
import { PATH_COL } from '../config.js';

const H = Math.PI / 2, V = new THREE.Vector3(), V2 = new THREE.Vector3(), D = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), C = new THREE.Color(), ZA = new THREE.Vector3(0, 0, 1);
const SHOT = { bolt: ['#7df0ff', 0.09, 0.42], blast: ['#ffb040', 0.13, 0.3], plasma: ['#ff5ae0', 0.24, 0.3], shell: ['#ffe9a0', 0.1, 0.5] };
const WCOL = { bolt: '#7df0ff', blast: '#ffb040', plasma: '#ff5ae0', rocket: '#ffb040', shell: '#ffe9a0', canister: '#ff7a2a', arc: '#9dffb8', rail: '#ff6a5a', snipe: '#ff9ad6' };

const RS = 1.18; // Roboter etwas größer als ihr Platzbedarf zeichnen – sie sind die Hauptdarsteller
export class GameView {
  constructor(stage, world, audio, o = {}) {
    this.stage = stage; this.world = world; this.audio = audio; this.scene = new THREE.Scene(); this.scene.environment = useEnv(stage.renderer); this.t = 0;
    this.map = new MapView(this.scene, world.map, world.path); this.fx = new Fx(this.scene, o.fxLevel ?? 1); this.en = new EnemyView(this.scene);
    this.tv = new Map(); this.rec = new Map(); this.sky = []; this.teles = []; this.onFloat = () => {}; this.onBanner = () => {};
    const mk = (geo, mat, cap) => { const m = new THREE.InstancedMesh(geo, mat, cap); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, C.set('#fff')); this.scene.add(m); return m; };
    this.sGlow = mk(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), 700);
    const rg = new THREE.CylinderGeometry(0.1, 0.12, 0.6, 8).rotateX(H), cone = new THREE.ConeGeometry(0.1, 0.24, 8).rotateX(H).translate(0, 0, 0.42);
    this.sRocket = mk(rg, new THREE.MeshToonMaterial({ color: '#e8e4f0' }), 260); this.sTip = mk(cone, new THREE.MeshBasicMaterial({ color: '#ff5a4e' }), 260);
    this.sCan = mk(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 8), new THREE.MeshToonMaterial({ color: '#ff5a4e' }), 40);
    // Reichweite + Auswahl
    const ring = new THREE.RingGeometry(0.985, 1, 72).rotateX(-H), disc = new THREE.CircleGeometry(1, 64).rotateX(-H);
    this.range = new THREE.Group(); this.rangeRing = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false })); this.rangeDisc = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.13, depthWrite: false }));
    this.range.add(this.rangeDisc, this.rangeRing); this.range.position.y = 0.09; this.range.visible = false; this.range.renderOrder = 3; this.scene.add(this.range);
    this.selRing = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40).rotateX(-H), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false })); this.selRing.visible = false; this.selRing.position.y = 0.1; this.scene.add(this.selRing);
    this.shadowGeo = new THREE.CircleGeometry(1, 24).rotateX(-H); this.shadowMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.3, depthWrite: false });
    this.ghost = null; this.selected = 0;
    for (const t of world.towers) this.addTower(t, true);
    this.onResize();
  }
  onResize() { const cam = this.stage.camera; this.fx.setScale(cam.projectionMatrix.elements[5] * this.stage.h * this.stage.renderer.getPixelRatio() / 2); }

  // ───────── Roboter ─────────
  addTower(t, instant) {
    const g = new THREE.Group(), model = buildRobot(t.type, t.tiers), sh = new THREE.Mesh(this.shadowGeo, this.shadowMat); sh.position.y = 0.04; sh.scale.setScalar(1.05); sh.renderOrder = 1;
    g.add(sh, model.root); g.position.set(t.x, 0, t.y); g.scale.setScalar(RS); this.scene.add(g);
    const tv = { id: t.id, type: t.type, g, sh, model, s: newAnimState(), modAge: {}, yaw: H - t.aim, born: instant ? 9 : 0, lastFire: {}, cd: {}, windT: {}, stunT: 0, sellT: -1, drones: [], hot: 0, sparkT: 0 };
    for (const n in model.rig.mods) tv.modAge[n] = 9;
    if (instant) tv.s.fold = 0;
    this.tv.set(t.id, tv); return tv;
  }
  rebuild(tv, t, p) { // Upgrade: Modell neu aufbauen, neue Module fahren aus
    const old = tv.model, had = old.rig.mods; old.rig.dispose();
    tv.model = buildRobot(t.type, t.tiers); tv.g.add(tv.model.root);
    let i = 0; for (const n in tv.model.rig.mods) if (!(n in had)) tv.modAge[n] = -0.12 - 0.1 * i++; else if (tv.modAge[n] === undefined) tv.modAge[n] = 9;
    tv.s.up = 0;
    const col = PATH_COL[p]; this.fx.ring(t.x, t.y, 0.4, 2.6, 0.6, col); this.fx.ring(t.x, t.y, 0.2, 1.8, 0.45, '#ffffff', 0.5); this.fx.sparks(t.x, 1.4, t.y, 26, col, 4, 5); this.fx.light(t.x, 2, t.y, col, 10, 0.5);
    this.audio.play('upgrade', { tier: t.tiers[p] });
  }
  muzzle(tv, w, barrel, out) { tv.g.updateWorldMatrix(true, true); const j = tv.model.rig.j[tv.model.bp.muzzle(tv.model.rig, w, barrel)]; return j ? j.getWorldPosition(out) : out.set(tv.g.position.x, 1.5, tv.g.position.z); }
  pick(gx, gy) { let best = null, bd = 1.25; for (const t of this.world.towers) { const d = Math.hypot(t.x - gx, t.y - gy); if (d < bd) { bd = d; best = t; } } return best; }
  select(id) { this.selected = id || 0; }
  setGhost(type, x, y, ok, tiers, rangeMul = 1) {
    if (!type) { if (this.ghost) { this.ghost.model.rig.dispose(); this.scene.remove(this.ghost.g); this.ghost = null; } return; }
    if (!this.ghost || this.ghost.type !== type) {
      this.setGhost(null); const g = new THREE.Group(), model = buildRobot(type, tiers || [0, 0, 0]); g.add(model.root); g.scale.setScalar(RS); this.scene.add(g);
      this.ghost = { type, g, model, s: newAnimState(), ok: null, r: buildStats(type, tiers || [0, 0, 0]).range * rangeMul }; this.ghost.s.fold = 0;
    }
    const gh = this.ghost; gh.g.position.set(x, 0.05, y); gh.x = x; gh.y = y;
    if (gh.ok !== ok) { gh.ok = ok; gh.model.rig.setMaterial(ok ? MAT.ghostOk : MAT.ghostBad); }
  }

  // ───────── Ereignisse der Simulation ─────────
  events(evs) {
    const fx = this.fx, au = this.audio, w = this.world;
    for (const e of evs) {
      const tv = e.id ? this.tv.get(e.id) : null;
      switch (e.t) {
        case 'place': { const t = w.tower(e.id); if (t) this.addTower(t); au.play('drop'); break; }
        case 'upgrade': { const t = w.tower(e.id); if (tv && t) this.rebuild(tv, t, e.p); break; }
        case 'sell': if (tv) { tv.sellT = 0; au.play('sell'); this.onFloat(e.x, 2, e.y, '+' + e.v, 'coin'); } break;
        case 'move': if (tv) { tv.s.walk = 1; tv.yaw = H - Math.atan2(e.y - tv.g.position.z, e.x - tv.g.position.x); au.play('move', { type: tv.type }); } break;
        case 'arrive': if (tv) { tv.s.walk = 0; tv.s.land = 0.6; fx.smoke(tv.g.position.x, 0.2, tv.g.position.z, 4, 0.6, 0.5); } break;
        case 'windup': if (tv) { tv.windT[e.w] = { t: 0, dur: Math.max(0.02, e.dur) }; if (e.w === 'cannon' && tv.model.rig.j.b4) au.play('charge'); } break;
        case 'fire': if (tv) this.onFire(tv, e); break;
        case 'hit': this.onHit(e); break;
        case 'fizz': this.rec.delete(e.sid); fx.sparks(e.x, 0.8, e.y, 2, '#7df0ff', 2, 1); break;
        case 'field': fx.disc(e.x, e.y, e.r, e.dur, '#ff5a1e', 'fire', 0.3); fx.ring(e.x, e.y, 0.3, e.r, 0.4, '#ffb040'); au.play('burn'); break;
        case 'kill': {
          const big = !!e.boss, y = e.fly ? 2.5 : 0.6;
          fx.scrap(e.x, y, e.y, e.r, e.type === 'phantom' || e.type === 'swirl' || e.type === 'brood' ? '#8a5cff' : e.type === 'armor' || e.type === 'glider' ? '#9aa3b8' : '#b0683a', big);
          if (big) { fx.explode(e.x, 1.5, e.y, 3.2, '#ff5a1e'); fx.explode(e.x + 1, 2.5, e.y - 1, 2, '#ffd23f'); this.stage.shake = 1.4; au.play('bossDie'); this.onBanner(e.type === 'leviathan' ? 'LEVIATHAN ZERSTÖRT' : 'BRECHER ZERSTÖRT', 'good'); }
          else if (e.r > 0.55) { fx.explode(e.x, y, e.y, 1.1); au.play('boomS'); } else au.play('pop');
          if (e.rw >= 12) this.onFloat(e.x, y + 0.8, e.y, '+' + e.rw, 'coin');
          break;
        }
        case 'leak': fx.ring(this.map.exit[0], this.map.exit[1], 0.5, 3.5, 0.5, '#ff3b3b'); fx.flash(this.map.exit[0], 2, this.map.exit[1], 5, '#ff3b3b', 0.2); this.stage.shake = Math.max(this.stage.shake, 0.35); au.play('leak'); this.onFloat(this.map.exit[0], 3, this.map.exit[1], '−' + e.n, 'bad'); break;
        case 'tele': {
          fx.disc(e.x, e.y, e.r, e.dur, e.k === 'jam' ? '#ffd23f' : '#ff3b3b', 'warn', e.k === 'stomp' ? 0.28 : 0.4);
          const o = fx.ring(e.x, e.y, e.r, e.r, e.dur, e.k === 'jam' ? '#ffd23f' : '#ff3b3b', 0.1, 1);
          this.teles.push({ k: e.k, t: e.dur, dur: e.dur, x: e.x, y: e.y, from: e.from, follow: e.follow, ring: o, acc: 0 });
          if (e.k === 'stomp') { this.en.bossFx(e.follow, 'tele', 1); au.play('warn'); } else if (e.k === 'lock') { this.en.bossFx(e.from, 'tele', 1); au.play('lock'); } else au.play('jam');
          break;
        }
        case 'stun': if (tv) { tv.stunT = e.dur; fx.sparks(tv.g.position.x, 1.6, tv.g.position.z, 14, '#ffe08a'); fx.bolt(V.set(tv.g.position.x - 0.5, 2.2, tv.g.position.z), V2.set(tv.g.position.x + 0.5, 0.6, tv.g.position.z), '#ffe08a', 0.07, 0.25); au.play('stun'); } break;
        case 'wake': if (tv) { tv.stunT = 0; fx.ring(tv.g.position.x, tv.g.position.z, 0.3, 1.4, 0.3, '#59f08a'); au.play('wake'); } break;
        case 'resist': if (tv) { fx.ring(tv.g.position.x, tv.g.position.z, 1.3, 0.5, 0.3, '#3fe0ff', 1.2); au.play('resist'); } break;
        case 'orbital': { const a = new THREE.Vector3(e.x, 30, e.y), b = new THREE.Vector3(e.x, 0, e.y); fx.beam(a, b, 1.5, 0.7, '#ff6fc0'); fx.beam(a, b, 0.6, 0.9, '#ffffff'); fx.explode(e.x, 0.8, e.y, 2.6, '#ff9ad6'); fx.ring(e.x, e.y, 0.4, e.r * 1.6, 0.6, '#ffffff'); fx.light(e.x, 2, e.y, '#ff6fc0', 22, 0.6); this.stage.shake = 0.9; au.play('beam'); au.play('boomL'); break; }
        case 'hunt': fx.ring(e.x, e.y, 0.5, 26, 1.1, '#ff6fc0'); fx.ring(e.x, e.y, 0.5, 18, 0.9, '#ffffff'); break;
        case 'ability': if (tv) this.onAbility(tv, e); break;
        case 'shock': fx.ring(e.x, e.y, 0.5, e.r, 0.5, '#ffd23f', 0.1, 1); fx.ring(e.x, e.y, 0.3, e.r * 0.7, 0.4, '#ffffff'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; fx.smoke(e.x + Math.cos(a) * e.r * 0.6, 0.2, e.y + Math.sin(a) * e.r * 0.6, 1, 0.9, 0.45); } this.stage.shake = 0.7; au.play('shock'); break;
        case 'emp': fx.ring(e.x, e.y, 0.5, e.r, 0.45, '#6ab8ff', 0.4, 1); fx.ring(e.x, e.y, 0.5, e.r, 0.7, '#ffffff', 1.2, 0.6); for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283; fx.bolt(V.set(e.x, 2, e.y), V2.set(e.x + Math.cos(a) * e.r, 0.5, e.y + Math.sin(a) * e.r), '#9dd0ff', 0.08, 0.3, 0.6); } fx.light(e.x, 2, e.y, '#6ab8ff', 16, 0.4); au.play('emp'); break;
        case 'repair': fx.ring(e.x, e.y, 0.5, 9, 0.9, '#59f08a', 0.3, 0.9); for (const [, o] of this.tv) fx.ring(o.g.position.x, o.g.position.z, 0.2, 1.3, 0.5, '#59f08a'); fx.sparks(e.x, 2, e.y, 30, '#59f08a', 3, 6); au.play('repair'); this.onFloat(this.map.exit[0], 4, this.map.exit[1], '+' + e.n, 'good'); break;
        case 'skyfall': this.sky.push({ x: e.x, y: e.y, t: 0, dur: e.dur }); fx.disc(e.x, e.y, 2.2, e.dur, '#ff9a3d', 'warn', 0.18); break;
        case 'bossPhase': fx.ring(e.x, e.y, 1, 9, 0.8, '#ff3b3b', 0.5, 1); fx.flash(e.x, 2.5, e.y, 9, '#ff5a4e', 0.25); this.stage.shake = 1; au.play('bossPhase'); this.onBanner(`${e.name} – PHASE ${e.phase}`, 'bad'); break;
        case 'bossShield': fx.ring(e.x, e.y, 0.5, 5, 0.5, e.on ? '#ffd23f' : '#3fe0ff', 3); au.play(e.on ? 'shieldUp' : 'shieldDown'); if (e.on) this.onBanner('SCHILD AKTIV – FEUER HALTEN LOHNT NICHT', 'warn'); break;
        case 'bossSpawn': fx.ring(e.x, e.y, 0.5, 3, 0.4, '#8a5cff', 3); au.play('spawn'); break;
        case 'block': fx.sparks(e.x, 3, e.y, 2, '#ffe9a0', 3, 2); break;
        case 'shieldBreak': fx.ring(e.x, e.y, 0.3, 2, 0.35, '#3fe0ff', 1); fx.sparks(e.x, 1.2, e.y, 12, '#7df0ff'); au.play('shieldDown'); break;
        case 'stomp': fx.ring(e.x, e.y, 0.5, e.r, 0.45, '#ff3b3b', 0.1, 1); fx.smoke(e.x, 0.3, e.y, 12, 1.4, 0.4); fx.debris(e.x, 0.3, e.y, 14, '#6b5a52', 7); this.stage.shake = 1.1; au.play('stomp'); for (const [id] of this.en.bosses) this.en.bossFx(id, 'slam', 1); break;
        case 'lockhit': fx.explode(e.x, 1.2, e.y, 1, '#ff3b3b'); au.play('boomS'); break;
        case 'wave': if (e.boss) { au.play('bossWarn'); this.onBanner('WARNUNG – BOSS IM ANMARSCH', 'bad'); } else au.play('wave'); fx.ring(this.map.entry[0], this.map.entry[1], 0.5, 3, 0.6, '#ff3b3b'); break;
        case 'waveEnd': au.play('waveEnd'); break;
      }
    }
  }
  onFire(tv, e) {
    const fx = this.fx, au = this.audio, s = tv.s, slot = e.drone >= 0 ? -1 : tv.model.bp.kickSlot(tv.model.rig, e.w, e.barrel), now = this.t;
    let p;
    if (e.drone >= 0 && tv.drones[e.drone]) p = tv.drones[e.drone].root.getWorldPosition(V).clone(); else p = this.muzzle(tv, e.w, e.barrel, V).clone();
    if (slot >= 0) s.kick[slot] = 1;
    tv.lastFire[e.w] = now; tv.hot = 1;
    D.set(Math.cos(this.world.tower(tv.id)?.aim ?? 0), 0, Math.sin(this.world.tower(tv.id)?.aim ?? 0));
    const col = WCOL[e.kind] || '#fff';
    switch (e.kind) {
      case 'arc': { let a = p; for (const pt of e.pts) { const b = new THREE.Vector3(pt[0], pt[2] ? 2.5 : 0.7, pt[1]); fx.bolt(a, b, '#9dffb8', 0.08, 0.16); fx.sparks(b.x, b.y, b.z, 3, '#9dffb8', 2, 2); a = b; } fx.flash(p.x, p.y, p.z, 0.8, '#9dffb8', 0.1); au.play('arc'); break; }
      case 'snipe': {
        let a = p, k = 0; for (const pt of e.pts) { const b = new THREE.Vector3(pt[0], pt[2] ? 2.5 : 0.7, pt[1]); fx.beam(a, b, (e.crit ? 0.3 : 0.13) * (k ? 0.7 : 1), e.crit ? 0.35 : 0.2, e.crit ? '#ffd23f' : '#ff6fc0'); fx.beam(a, b, 0.05, 0.28, '#ffffff'); fx.sparks(b.x, b.y, b.z, e.crit ? 8 : 4, e.crit ? '#ffd23f' : '#ff9ad6', 3, 3); a = b; k++; }
        fx.muzzle(p, D, '#ffc4e6', e.crit ? 2.2 : 1.3); if (e.crit) { fx.ring(e.pts[0][0], e.pts[0][1], 0.2, 1.6, 0.3, '#ffd23f'); this.stage.shake = Math.max(this.stage.shake, 0.12); } au.play('snipe', { crit: e.crit }); break;
      }
      case 'rail': { const b = new THREE.Vector3(e.x2, p.y * 0.6, e.y2); fx.beam(p, b, 0.34, 0.35, '#ff6a5a'); fx.beam(p, b, 0.12, 0.5, '#ffffff'); fx.muzzle(p, D, '#ff9a8a', 2.2); fx.smoke(p.x, p.y, p.z, 3, 0.6, 0.5); fx.light(p.x, p.y, p.z, '#ff6a5a', 9); this.stage.shake = Math.max(this.stage.shake, 0.2); au.play('rail'); break; }
      case 'beam': { const b = new THREE.Vector3(e.x2, 0.8, e.y2); fx.beam(p, b, 1.3, 0.6, '#ff5ae0'); fx.beam(p, b, 0.5, 0.8, '#ffffff'); fx.muzzle(p, D, '#ff5ae0', 3); fx.light(p.x, p.y, p.z, '#ff5ae0', 18, 0.5); this.stage.shake = 0.6; for (let i = 0; i < 10; i++) { const k = Math.random(); fx.sparks(p.x + (b.x - p.x) * k, 1, p.z + (b.z - p.z) * k, 3, '#ff9af0', 3, 3); } au.play('beam'); break; }
      case 'titan': { const b = new THREE.Vector3(e.x2, 1, e.y2); fx.beam(p, b, 0.7, 0.5, '#ffd23f'); fx.beam(p, b, 0.25, 0.8, '#ffffff'); fx.muzzle(p, D, '#ffe9a0', 3.5); fx.light(p.x, p.y, p.z, '#ffd23f', 20, 0.5); this.stage.shake = 0.9; au.play('titan'); break; }
      default: {
        this.rec.set(e.sid, { mx: p.x, my: p.y, mz: p.z, tx: tv.g.position.x, tz: tv.g.position.z, px: p.x, py: p.y, pz: p.z });
        if (e.kind === 'rocket') { fx.muzzle(p, D, '#ffd27a', 1.4); fx.smoke(p.x - D.x * 0.6, p.y, p.z - D.z * 0.6, 3, 0.55, 0.6); s.salvo = 1; au.play('rocket'); }
        else if (e.kind === 'canister') { s.throwT = 1; au.play('throw'); }
        else if (e.kind === 'shell') { fx.muzzle(p, D, '#ffe9a0', 1.8); fx.smoke(p.x, p.y, p.z, 2, 0.5, 0.55); fx.light(p.x, p.y, p.z, '#ffd27a', 5, 0.15); au.play('cannon'); }
        else { fx.muzzle(p, D, col, e.kind === 'plasma' ? 1.5 : 0.8); au.play(e.drone >= 0 ? 'pewS' : e.kind === 'plasma' ? 'plasma' : 'pew', { type: tv.type }); }
      }
    }
  }
  onHit(e) {
    const fx = this.fx, au = this.audio, y = e.fly ? 2.5 : 0.6; this.rec.delete(e.sid);
    switch (e.kind) {
      case 'bolt': fx.sparks(e.x, y, e.y, 4, '#7df0ff', 3, 2); fx.flash(e.x, y, e.y, 0.7, '#bff6ff', 0.08); au.play('tick'); break;
      case 'blast': fx.explode(e.x, y, e.y, 0.55, '#ffb040'); au.play('boomS'); break;
      case 'plasma': fx.flash(e.x, y, e.y, 2.2 + e.r, '#ff9af0', 0.14); fx.fire(e.x, y, e.y, 8, 0.6, '#ff5ae0', 2.5); fx.ring(e.x, e.y, 0.2, Math.max(1, e.r), 0.3, '#ff5ae0'); fx.sparks(e.x, y, e.y, 6, '#ffc0ff'); au.play('plasmaHit'); break;
      case 'rocket': fx.explode(e.x, y, e.y, 0.6 + e.r * 0.3); fx.debris(e.x, 0.2, e.y, 3, '#5d6c96', 4); this.stage.shake = Math.max(this.stage.shake, 0.12); au.play('boom'); break;
      case 'mini': fx.explode(e.x, 0.5, e.y, 0.5, '#ffd23f'); au.play('boomS'); break;
      case 'shell': fx.explode(e.x, y, e.y, e.r ? 0.7 : 0.4, e.r ? '#6ab8ff' : '#ffe9a0'); if (e.r) fx.ring(e.x, e.y, 0.2, e.r, 0.3, '#6ab8ff'); au.play('boomS'); break;
      case 'canister': fx.explode(e.x, 0.4, e.y, 0.9, '#ff5a1e'); fx.fire(e.x, 0.3, e.y, 16, 0.8, '#ff8a2a', 3); au.play('boom'); break;
      case 'titan': fx.explode(e.x, 1, e.y, 2.4, '#ffd23f'); fx.ring(e.x, e.y, 0.4, 4, 0.5, '#ffffff'); au.play('boomL'); break;
    }
  }
  onAbility(tv, e) {
    const fx = this.fx, s = tv.s, A = ABILITIES[e.a], col = ROBOTS[tv.type].col; s.ab = e.a; tv.abT = 0; tv.abDur = Math.max(0.8, Math.min(A.dur, 2.4));
    fx.ring(e.x, e.y, 0.3, 2.4, 0.5, col); fx.ring(e.x, e.y, 2.4, 0.4, 0.35, '#ffffff', 1.4, 0.7); fx.light(e.x, 2, e.y, col, 12, 0.5); // sichtbarer Energieaufbau
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; fx.add.spawn(e.x + Math.cos(a) * 2, 0.3, e.y + Math.sin(a) * 2, -Math.cos(a) * 5, 3, -Math.sin(a) * 5, 0.4, 0.3, ...[C.set(col).r, C.g, C.b], 1, 0, 0); }
    if (e.a === 'overload' || e.a === 'emp' || e.a === 'shockwave') fx.ring(e.x, e.y, 0.5, e.r, 0.6, col, 0.3, 0.6);
    this.audio.play('ab_' + e.a); this.onBanner(A.name.toUpperCase(), 'ab');
  }

  // ───────── Bild für Bild ─────────
  update(dt, rdt) {
    const w = this.world, fx = this.fx, cam = this.stage.camera; this.t += dt;
    this.map.update(rdt, fx);
    // Roboter
    for (const [id, tv] of this.tv) {
      const t = w.tower(id), s = tv.s;
      if (!t && tv.sellT < 0) tv.sellT = 0;
      if (tv.sellT >= 0) { // Verkauf: einklappen, abheben, weg
        tv.sellT += rdt; s.fold = clamp01(tv.sellT / 0.35); s.t += rdt; animateRobot(tv.model, s, null);
        const k = clamp01((tv.sellT - 0.3) / 0.45); tv.model.root.position.y = k * k * 9; tv.model.root.scale.setScalar(1 - k * 0.7); tv.sh.scale.setScalar(1.05 * (1 - k));
        if (tv.sellT > 0.35 && tv.sellT - rdt <= 0.35) { fx.smoke(tv.g.position.x, 0.3, tv.g.position.z, 6, 0.7, 0.5); fx.fire(tv.g.position.x, 0.4, tv.g.position.z, 8, 0.5, '#7df0ff', 2); }
        if (tv.sellT > 0.8) { tv.model.rig.dispose(); for (const d of tv.drones) d.dispose(); this.scene.remove(tv.g); this.tv.delete(id); }
        continue;
      }
      tv.g.position.set(t.x, 0, t.y); s.t += dt;
      // Landung als Kapsel, dann entfalten
      if (tv.born < 9) {
        const b0 = tv.born; tv.born += dt; const fall = clamp01(tv.born / 0.3);
        tv.model.root.position.y = (1 - fall * fall) * 9; s.fold = 1 - ease.out(clamp01((tv.born - 0.3) / 0.55));
        if (b0 < 0.3 && tv.born >= 0.3) { s.land = 1; fx.ring(t.x, t.y, 0.3, 2.2, 0.4, '#ffffff'); fx.smoke(t.x, 0.2, t.y, 8, 0.8, 0.5); fx.debris(t.x, 0.2, t.y, 5, '#6b7390', 4); this.stage.shake = Math.max(this.stage.shake, 0.25); this.audio.play('land', { type: t.type }); }
        if (b0 < 0.4 && tv.born >= 0.4) this.audio.play('unfold', { type: t.type });
        if (tv.born >= 0.9) { tv.born = 9; tv.model.root.position.y = 0; s.fold = 0; }
      }
      s.land = Math.max(0, s.land - dt * 3);
      const stunned = t.stun > 0; s.stun += ((stunned ? 1 : 0) - s.stun) * Math.min(1, dt * 10);
      if (stunned) { tv.sparkT -= dt; if (tv.sparkT <= 0) { tv.sparkT = 0.25 + Math.random() * 0.3; fx.sparks(t.x + (Math.random() - 0.5), 1.2 + Math.random(), t.y + (Math.random() - 0.5), 3, '#ffe08a', 2, 2); if (Math.random() < 0.4) fx.smoke(t.x, 1.8, t.y, 1, 0.5, 0.2); } }
      tv.hot = Math.max(0, tv.hot - dt * 0.6); s.alert += ((tv.hot > 0 && !stunned ? 1 : 0) - s.alert) * Math.min(1, dt * 9);
      for (let i = 0; i < 4; i++) s.kick[i] = Math.max(0, s.kick[i] - dt * (tv.type === 'flitz' ? 14 : 5));
      s.salvo = Math.max(0, s.salvo - dt * 2.2); s.throwT = Math.max(0, s.throwT - dt * 2.6);
      for (const k in t.stats.weapons) {
        const wt = tv.windT[k]; if (wt) { wt.t += dt; s.wind[k] = clamp01(wt.t / wt.dur); if (t.w[k].wind < 0 && wt.t > wt.dur + 0.05) { delete tv.windT[k]; s.wind[k] = 0; } } else s.wind[k] = 0;
        s.reload[k] = tv.lastFire[k] === undefined ? 1 : clamp01(1 - Math.max(0, t.w[k].t) / t.stats.weapons[k].cd);
      }
      if (s.up >= 0) { s.up += dt / 0.8; if (s.up >= 1) s.up = -1; }
      if (s.ab) { tv.abT += dt; s.abK = clamp01(tv.abT / tv.abDur); if (tv.abT >= tv.abDur) { s.ab = null; s.abK = 0; } }
      s.hyper = (t.ab.hyperspeed && t.ab.hyperspeed.act > 0) || (t.ab.overdrive && t.ab.overdrive.act > 0) || t.overT > 0 ? 1 : 0;
      if (s.hyper && Math.random() < dt * 14) fx.add.spawn(t.x + (Math.random() - 0.5) * 1.2, 0.2, t.y + (Math.random() - 0.5) * 1.2, 0, 3 + Math.random() * 2, 0, 0.4, 0.22, 1, 0.85, 0.3, 1, 0, 0);
      if (t.ab.phase && t.ab.phase.act > 0 && Math.random() < dt * 20) fx.add.spawn(t.x + (Math.random() - 0.5) * 1.4, Math.random() * 2.4, t.y + (Math.random() - 0.5) * 1.4, 0, 1, 0, 0.35, 0.3, 0.3, 0.9, 1, 0.9, 0, 0);
      s.spin += dt * (1.2 + s.alert * 2 + (s.ab ? 8 : 0)) * (stunned ? 0.05 : 1);
      // Ausrichtung: Roboter drehen sich zum Ziel (BOLLWERK nur mit dem Oberkörper)
      const want = H - t.aim, turn = Math.min(1, dt * 12);
      if (tv.model.bp.turret) { if (t.move) { tv.yaw = angLerp(tv.yaw, want, turn); s.yaw = angLerp(s.yaw, 0, turn); } else s.yaw = angLerp(s.yaw, want - tv.yaw, turn); }
      else if (tv.hot > 0 || t.move) tv.yaw = angLerp(tv.yaw, want, turn);
      tv.model.root.rotation.y = tv.yaw;
      for (const n in tv.modAge) if (tv.modAge[n] < 9) { const a0 = tv.modAge[n]; tv.modAge[n] += dt; if (a0 < 0 && tv.modAge[n] >= 0) { this.audio.play('clank'); const j = tv.model.rig.j[n]; if (j) { tv.g.updateWorldMatrix(true, true); j.getWorldPosition(V); fx.sparks(V.x, V.y, V.z, 8, '#ffe08a', 3, 3); } } }
      animateRobot(tv.model, s, tv.modAge);
      // Minidrohnen
      const nd = t.stats.drones || 0;
      while (tv.drones.length < nd) { const d = buildDrone(); this.scene.add(d.root); tv.drones.push(d); }
      while (tv.drones.length > nd) tv.drones.pop().dispose();
      for (let i = 0; i < tv.drones.length; i++) { const d = tv.drones[i], a = s.t * (1.3 + s.hyper * 2) + i / nd * 6.283, r = 1.5; d.root.position.set(t.x + Math.cos(a) * r, 2.7 + Math.sin(s.t * 3 + i) * 0.15 - s.stun * 2, t.y + Math.sin(a) * r); d.root.rotation.y = H - t.aim; d.reset(); d.j.rot.rotation.y = s.t * 40 * (1 - s.stun); }
    }
    // Gegner, Geschosse
    this.en.update(w.enemies, this.t, dt, cam.quaternion);
    this.drawShots(dt);
    for (let i = this.sky.length; i--;) { const k = this.sky[i]; k.t += dt; if (k.t >= k.dur) this.sky.splice(i, 1); }
    // Warnungen: Ring zieht sich zu, Strahlen zum Ziel
    for (let i = this.teles.length; i--;) {
      const T = this.teles[i]; T.t -= dt; const k = 1 - Math.max(0, T.t) / T.dur;
      if (T.follow) { const e = w.enemies.find(o => o.id === T.follow); if (e) { T.x = e.x; T.y = e.y; T.ring.m.position.set(e.x, 0.1, e.y); for (const d of fx.discs) if (d.t > 0 && d.kind === 'warn' && Math.abs(d.dur - T.dur) < 0.01 && d.r > 3) d.m.position.set(e.x, 0.05, e.y); } }
      T.ring.m.scale.setScalar(T.ring.r0 * (1 - k * 0.85)); T.ring.m.material.opacity = 1;
      T.acc -= dt; if (T.from && T.acc <= 0) { T.acc = 0.07; const e = w.enemies.find(o => o.id === T.from); if (e) { this.en.center(e, V); if (T.k === 'lock') V.y -= 1.2; fx.beam(V, V2.set(T.x, 1.2, T.y), T.k === 'lock' ? 0.1 + k * 0.25 : 0.07, 0.1, T.k === 'lock' ? '#ff3b3b' : '#ffd23f'); } }
      if (T.t <= 0) this.teles.splice(i, 1);
    }
    // Auswahl / Reichweite
    const sel = this.selected && w.tower(this.selected), gh = this.ghost;
    if (gh) { gh.s.t += rdt; gh.s.spin += rdt; animateRobot(gh.model, gh.s, null); this.range.visible = true; this.range.position.set(gh.x, 0.09, gh.y); this.range.scale.setScalar(gh.r); const c = gh.ok ? '#ffffff' : '#ff4a4a'; this.rangeRing.material.color.set(c); this.rangeDisc.material.color.set(c); this.rangeDisc.material.opacity = gh.ok ? 0.13 : 0.2; }
    else if (sel) { this.range.visible = true; this.range.position.set(sel.x, 0.09, sel.y); this.range.scale.setScalar(w.range(sel)); this.rangeRing.material.color.set(ROBOTS[sel.type].col); this.rangeDisc.material.color.set('#ffffff'); this.rangeDisc.material.opacity = 0.1; }
    else this.range.visible = false;
    this.selRing.visible = !!sel; if (sel) { this.selRing.position.set(sel.x, 0.1, sel.y); this.selRing.scale.setScalar(1.25 + Math.sin(this.t * 5) * 0.06); this.selRing.rotation.y = this.t; }
    fx.update(dt);
  }
  drawShots(dt) {
    const w = this.world, fx = this.fx; let ng = 0, nr = 0, nc = 0;
    for (const s of w.shots) {
      if (s.dead) continue;
      let r = this.rec.get(s.id); if (!r) { r = { mx: s.sx, my: 1.5, mz: s.sy, tx: s.sx, tz: s.sy, px: s.sx, py: 1.5, pz: s.sy }; this.rec.set(s.id, r); }
      const total = Math.max(0.01, Math.hypot(s.tx - s.sx, s.ty - s.sy)), p = clamp01(1 - Math.hypot(s.tx - s.x, s.ty - s.y) / total), th = s.tgt ? this.en.height[s.tgt.type] + 0.2 : s.tfly ? 2.6 : 0.4;
      const arc = s.kind === 'rocket' ? 1.4 : s.kind === 'canister' ? 3.4 : 0;
      const x = s.x + (r.mx - r.tx) * (1 - p), z = s.y + (r.mz - r.tz) * (1 - p), y = r.my + (th - r.my) * p + arc * 4 * p * (1 - p);
      D.set(x - r.px, y - r.py, z - r.pz); const moved = D.lengthSq() > 1e-8; if (moved) D.normalize(); else D.set(0, 0, 1);
      r.px = x; r.py = y; r.pz = z; Q.setFromUnitVectors(ZA, D);
      if (s.kind === 'rocket') { if (nr < 260) { M.compose(V.set(x, y, z), Q, S.set(1, 1, 1)); this.sRocket.setMatrixAt(nr, M); this.sTip.setMatrixAt(nr++, M); } if (Math.random() < 0.7 * fx.level) fx.smoke(x - D.x * 0.4, y - D.y * 0.4, z - D.z * 0.4, 1, 0.34, 0.75, 0.3); fx.add.spawn(x - D.x * 0.4, y - D.y * 0.4, z - D.z * 0.4, 0, 0, 0, 0.1, 0.5, 1, 0.7, 0.3, 1); }
      else if (s.kind === 'canister') { if (nc < 40) { E.set(this.t * 9, 0, this.t * 6); Q.setFromEuler(E); M.compose(V.set(x, y, z), Q, S.set(1, 1, 1)); this.sCan.setMatrixAt(nc++, M); } if (Math.random() < 0.5) fx.add.spawn(x, y, z, 0, 0.5, 0, 0.25, 0.3, 1, 0.5, 0.15, 0.8); }
      else if (ng < 700) { const k = SHOT[s.kind] || SHOT.bolt, big = s.kind === 'plasma' ? Math.min(2, 0.8 + s.splash * 0.5) : 1; M.compose(V.set(x, y, z), Q, S.set(k[1] * big, k[1] * big, k[2] * big)); this.sGlow.setMatrixAt(ng, M); this.sGlow.setColorAt(ng++, C.set(s.drone >= 0 ? '#bff6ff' : k[0])); if (s.kind === 'plasma' && Math.random() < 0.6) fx.add.spawn(x, y, z, 0, 0, 0, 0.18, 0.5 * big, 1, 0.4, 0.9, 0.7); }
    }
    for (const k of this.sky) { if (nr >= 260) break; const p = k.t / k.dur; D.set(0.25, -1, 0.1).normalize(); Q.setFromUnitVectors(ZA, D); const y = 16 * (1 - p) + 0.4; M.compose(V.set(k.x - 4 * (1 - p), y, k.y - 1.6 * (1 - p)), Q, S.set(1.5, 1.5, 1.5)); this.sRocket.setMatrixAt(nr, M); this.sTip.setMatrixAt(nr++, M); if (Math.random() < 0.8) fx.smoke(k.x - 4 * (1 - p), y + 0.5, k.y - 1.6 * (1 - p), 1, 0.5, 0.8, 0.2); }
    this.sGlow.count = ng; this.sRocket.count = this.sTip.count = nr; this.sCan.count = nc;
    for (const m of [this.sGlow, this.sRocket, this.sTip, this.sCan]) m.instanceMatrix.needsUpdate = true; if (this.sGlow.instanceColor) this.sGlow.instanceColor.needsUpdate = true;
    if (this.rec.size > 1500) this.rec.clear();
  }
  render(rdt) { this.stage.render(this.scene, rdt); }
  dispose() {
    for (const [, tv] of this.tv) { tv.model.rig.dispose(); for (const d of tv.drones) d.dispose(); }
    this.setGhost(null); this.en.dispose(); this.map.dispose(); this.fx.clear();
    this.scene.traverse(o => { if (o.isInstancedMesh || o.isPoints) { o.geometry.dispose(); if (o.material.dispose) o.material.dispose(); } });
  }
}
const E = new THREE.Euler();

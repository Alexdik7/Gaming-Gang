// Bühne: Kamera, Licht und die Landschaft der gewählten Karte. Kartenpunkte (x, y) liegen in der Welt bei (x, 0, y).
import * as THREE from 'three';
import { mapOf, KW, KH } from '../data/map.js';
import { Kit, figureMaterial } from './kit.js';
import { lights } from './monkeys.js';
import { boden, kulisse } from './landschaft.js';
export const TILT = 58 * Math.PI / 180, ST = Math.sin(TILT), CT = Math.cos(TILT);

export class Stage {
  constructor(canvas, map) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }); r.outputColorSpace = THREE.SRGBColorSpace; this.pr = Math.min(1.5, devicePixelRatio || 1);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#2c7f35'); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000); lights(this.scene); this.mat = figureMaterial(); this.t = 0; this.wt = { value: 0 }; this.gk = 0; this.deco = true;
    this.falter(); this.load(map);
  }
  // Karte wechseln: alte Landschaft freigeben, neue malen
  load(id) {
    const M = id?.path ? id : mapOf(id); if (this.map === M) return false; if (this.land) { this.scene.remove(this.land); this.land.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (o.material !== this.mat) { o.material.map?.dispose(); o.material.uniforms?.m?.value.dispose?.(); o.material.dispose(); } }); if (this.groundCanvas) this.groundCanvas.width = this.groundCanvas.height = 1; }
    this.map = M; this.land = new THREE.Group(); this.scene.add(this.land); this.sway = []; this.see = null; this.hind = new Map(); this.nebel = new Map(); boden(this, M); kulisse(this, M); return true;
  }
  // ins = belegte Ränder in px: die Karte passt immer vollständig in den freien Bereich
  fit(W, H, ins) {
    this.W = W; this.H = H; const aw = W - ins.l - ins.r, ah = H - ins.t - ins.b, z = this.z = Math.min(aw / (KW + 6), ah / (KH * ST + 4)), c = this.cam; this.cx = KW / 2 - (ins.l + aw / 2 - W / 2) / z; this.cy = KH / 2 - (ins.t + ah / 2 - H / 2) / z / ST;
    this.r.setPixelRatio(this.pr); this.r.setSize(W, H, false); c.left = -W / 2 / z; c.right = W / 2 / z; c.top = H / 2 / z; c.bottom = -H / 2 / z; c.position.set(this.cx, ST * 1800, this.cy + CT * 1800); c.lookAt(this.cx, 0, this.cy); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  // Kamerafahrt am Anfang: u = 0 etwas höher und weiter weg, u = 1 genau die normale Ansicht
  fahrt(u) { const v = 1 - u, T = TILT + v * .2, c = this.cam; c.zoom = 1 - v * .1; c.position.set(this.cx, Math.sin(T) * 1800, this.cy + Math.cos(T) * 1800); c.lookAt(this.cx, 0, this.cy); c.updateProjectionMatrix(); c.updateMatrixWorld(); }
  // Weggeräumte Hindernisse ausblenden. sofort = ohne Bewegung (Laden, neue Partie)
  raeumen(weg, sofort) { for (const [id, m] of this.hind || []) { const fort = weg.has(id); if (sofort) { m.visible = !fort; m.scale.setScalar(1); m.rotation.set(0, 0, 0); m.weg = 0; } else if (fort && m.visible && !m.weg) m.weg = .45; } for (const h of this.map.hind || []) if (h.nebel) { const m = this.nebel.get(h.nebel), fort = weg.has(h.id); m.zu = fort; if (sofort) { m.material.uniforms.a.value = fort ? 0 : 1; m.visible = !fort; } } }
  toMap(px, py) { return [this.cx + (px - this.W / 2) / this.z, this.cy + (py - this.H / 2) / this.z / ST]; }
  toPx(x, y, h = 0) { return [this.W / 2 + (x - this.cx) * this.z, this.H / 2 + ((y - this.cy) * ST - h * CT) * this.z]; }
  falter() { const bf = this.fly = new THREE.Group(); for (const s of [-1, 1]) { const w = new Kit(1); w.ball(0, '#ff8fd0', [s * 5, 0, -2], [5, .5, 5]); w.ball(0, '#ffd23a', [s * 4, 0, 4], [3.6, .5, 3.6]); const m = new THREE.Mesh(w.build(false), this.mat); m.side = s; bf.add(m); } bf.visible = false; this.scene.add(bf); }
  leak() { this.gk = .3; }
  update(dt) {
    const t = this.t += dt; for (const m of this.hind?.values() || []) if (m.weg > 0) { m.weg -= dt; const u = Math.max(0, m.weg / .45); m.scale.set(u, u * (1 + (1 - u) * 1.4), u); m.rotation.y = (1 - u) * 1.2; if (m.weg <= 0) { m.visible = false; m.weg = 0; } } for (const m of this.nebel?.values() || []) if (m.zu && m.visible) { const a = m.material.uniforms.a; a.value -= dt * .7; if (a.value <= 0) m.visible = false; } if (this.gk > 0) { this.gk -= dt; const e = Math.sin(this.gk * 70) * 3 * Math.max(0, this.gk / .3); this.bolt.position.z = 45 + e; this.bolt.rotation.z = e * .05; if (this.gate) this.gate.position.z = e * .5; }
    if (!this.deco) { this.fly.visible = false; return; } this.wt.value = t; for (const [m, p, a] of this.sway) { m.rotation.z = Math.sin(t * 1.309 + p) * a; m.rotation.x = Math.cos(t * 1.1 + p) * a * .6; }
    const f = t % 16, b = this.fly; b.visible = f < 2.6; if (b.visible) { const u = f / 2.6, n = Math.floor(t / 16) % 2; b.position.set(n ? 930 - u * 130 : 60 + u * 140, 46 + Math.sin(u * 14) * 8, n ? 512 + Math.sin(u * 5) * 14 : 40 + Math.sin(u * 5) * 16); b.rotation.set(-.6, n ? 1.4 : -1.4, 0); for (const m of b.children) m.rotation.z = m.side * (.2 + Math.sin(t * 24) * .8); }
  }
  render() { if (!this.skip) this.r.render(this.scene, this.cam); }
}

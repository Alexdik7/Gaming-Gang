// Renderer + Kamera. Die Karte wird in den freien Bereich zwischen den HUD-Leisten eingepasst.
import * as THREE from 'three';
import { MAP_W, MAP_H } from '../data/maps.js';

// iPhone als Web-App meldet innerWidth/innerHeight teils falsch → Bildschirmmaße nehmen
export function appSize() {
  let w = innerWidth, h = innerHeight;
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  if (standalone && screen.width && screen.height && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
    const land = typeof window.orientation === 'number' ? Math.abs(window.orientation) === 90 : matchMedia('(orientation: landscape)').matches;
    const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height);
    [w, h] = land ? [a, b] : [b, a];
  }
  const r = document.documentElement.style; r.setProperty('--appW', w + 'px'); r.setProperty('--appH', h + 'px');
  return [w, h];
}

const V = new THREE.Vector3(), RC = new THREE.Raycaster(), NDC = new THREE.Vector2(), GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.5, 300);
    this.quality = 2; this.insets = { l: 0, r: 0, t: 0, b: 0 }; this.portrait = false; this.mode = 'menu';
    this.camPos = new THREE.Vector3(0, 4, 14); this.camLook = new THREE.Vector3(0, 1.2, 0); this.camPosT = this.camPos.clone(); this.camLookT = this.camLook.clone();
    this.shake = 0; this.slow = 0; this.frames = 0;
    this.resize();
  }
  resize() {
    const [w, h] = appSize(), dpr = Math.min(devicePixelRatio || 1, [1, 1.5, 2][this.quality]);
    this.w = w; this.h = h; this.portrait = h > w * 1.05;
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, true);
    this.fit();
  }
  setInsets(i) { Object.assign(this.insets, i); this.fit(); }
  setMode(m) { this.mode = m; this.fit(); }
  fit() {
    const cam = this.camera, W = this.w, H = this.h;
    if (this.mode === 'menu') { cam.clearViewOffset(); cam.fov = W < H ? 46 : 32; cam.aspect = W / H; cam.updateProjectionMatrix(); return; }
    const I = this.insets, fw = Math.max(80, W - I.l - I.r), fh = Math.max(80, H - I.t - I.b), el = 1.02; // ≈58° Neigung
    cam.clearViewOffset(); cam.fov = 26; cam.aspect = fw / fh; cam.updateProjectionMatrix();
    const dir = this.portrait ? V.set(Math.cos(el), Math.sin(el), 0) : V.set(0, Math.sin(el), Math.cos(el)), d0 = dir.clone();
    const hx = MAP_W / 2 + 0.3, hz = MAP_H / 2 + 0.3, pts = [];
    for (const x of [-hx, hx]) for (const z of [-hz, hz]) { pts.push([x, 0, z]); pts.push([x, 2.6, z]); }
    let lo = 10, hi = 260;
    for (let i = 0; i < 22; i++) {
      const d = (lo + hi) / 2; cam.position.copy(d0).multiplyScalar(d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
      let ok = true;
      for (const p of pts) { V.set(p[0], p[1], p[2]).project(cam); if (Math.abs(V.x) > 1 || Math.abs(V.y) > 1) { ok = false; break; } }
      if (ok) hi = d; else lo = d;
    }
    // senkrecht mittig ausrichten: Mittelwert der projizierten Ober-/Unterkante ausgleichen
    cam.position.copy(d0).multiplyScalar(hi); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    let mn = 1, mx = -1; for (const p of pts) { V.set(p[0], p[1], p[2]).project(cam); mn = Math.min(mn, V.y); mx = Math.max(mx, V.y); }
    const shift = (mn + mx) / 2 * fh / 2;
    cam.setViewOffset(fw, fh, -I.l, -I.t - shift, W, H); cam.updateProjectionMatrix();
    this.gamePos = cam.position.clone();
  }
  menuCam(pos, look, snap) { this.camPosT.set(...pos); this.camLookT.set(...look); if (snap) { this.camPos.copy(this.camPosT); this.camLook.copy(this.camLookT); } }
  update(dt) {
    const cam = this.camera;
    if (this.mode === 'menu') {
      const k = 1 - Math.exp(-dt * 3.2); this.camPos.lerp(this.camPosT, k); this.camLook.lerp(this.camLookT, k);
      cam.position.copy(this.camPos); cam.lookAt(this.camLook);
    } else if (this.gamePos) {
      cam.position.copy(this.gamePos);
      if (this.shake > 0.001) { cam.position.x += (Math.random() - 0.5) * this.shake; cam.position.z += (Math.random() - 0.5) * this.shake; this.shake *= Math.exp(-dt * 7); }
    }
  }
  render(scene, dtReal) {
    this.renderer.render(scene, this.camera);
    // Auto-Qualität: dauerhaft langsame Bilder → Auflösung senken
    if (dtReal > 0.034) this.slow++; this.frames++;
    if (this.frames >= 150) { if (this.slow > 90 && this.quality > 0 && this.autoQ !== false) { this.quality--; this.resize(); } this.slow = 0; this.frames = 0; }
  }
  // Bildschirm → Boden (Simulationskoordinaten)
  ground(cx, cy, out) {
    NDC.set(cx / this.w * 2 - 1, -(cy / this.h) * 2 + 1); RC.setFromCamera(NDC, this.camera);
    if (!RC.ray.intersectPlane(GROUND, V)) return null;
    out.x = V.x; out.y = V.z; return out;
  }
  ray(cx, cy) { NDC.set(cx / this.w * 2 - 1, -(cy / this.h) * 2 + 1); RC.setFromCamera(NDC, this.camera); return RC; }
  project(x, y, z, out) { V.set(x, y, z).project(this.camera); out.x = (V.x + 1) / 2 * this.w; out.y = (1 - V.y) / 2 * this.h; return out; }
}

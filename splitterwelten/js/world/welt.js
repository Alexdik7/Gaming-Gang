// Welt auf der Spielseite: eigene Kopie der Blöcke, Netze aus dem Worker
import * as THREE from 'three';
import { CH, H } from '../config.js';
let idx = new THREE.BufferAttribute(new Uint32Array(0), 1);
function index(n) { if (idx.count < n * 6) { const q = Math.ceil(n * 1.5) + 2048, a = new Uint32Array(q * 6); for (let i = 0, o = 0; i < q; i++) { const b = i * 4; a[o++] = b; a[o++] = b + 1; a[o++] = b + 2; a[o++] = b; a[o++] = b + 2; a[o++] = b + 3; } idx = new THREE.BufferAttribute(a, 1); } return idx; }
export function netzGeo(d) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(d.p, 4)); g.setAttribute('aI', new THREE.BufferAttribute(d.i, 4)); g.setAttribute('aL', new THREE.BufferAttribute(d.l, 4)); g.setAttribute('aC', new THREE.BufferAttribute(d.c, 4)); g.setIndex(index(d.n)); g.setDrawRange(0, d.n * 6); return g; }
export class Welt {
  constructor(matFest, matWasser) { this.g = new THREE.Group(); this.mf = matFest; this.mw = matWasser; this.w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); this.w.onmessage = e => this.an(e.data); this.w.onerror = e => console.error('Worker', e.message); this.lauf = 0; this.leer(); this.hol = (x, y, z) => { if (y < 0) return 1; if (y >= H) return 0; const t = this.t.get((x >> 4) + ',' + (z >> 4)); return t ? t.v[(x & 15) + (z & 15) * CH + y * 256] : 0; }; }
  leer() { if (this.t) for (const t of this.t.values()) this.weg(t); this.t = new Map(); this.edits = new Map(); this.neu = new Set(); this.fertig = 0; this.neben = []; }
  start(saat, edits, x, z, r, ohne = []) { this.leer(); this.edits = new Map(edits.map(([k, e]) => [k, new Map(e)])); this.r = r; this.m = [x >> 4, z >> 4]; this.w.postMessage({ t: 'start', saat, ohne, lauf: ++this.lauf, edits: edits.map(([k, e]) => [k, e.flat()]), mitte: this.m, r }); }
  // neben = Teilstücke, in denen Mitspieler stehen: dort braucht der Gastgeber Blöcke und Licht, aber kein Bild
  mitte(x, z, r = this.r, neben = this.neben) { const a = Math.floor(x) >> 4, b = Math.floor(z) >> 4; if (a === this.m[0] && b === this.m[1] && r === this.r && neben.join() === this.neben.join()) return; this.m = [a, b]; this.r = r; this.neben = neben; this.w.postMessage({ t: 'mitte', mitte: this.m, r, neben }); for (const [k, t] of this.t) if (Math.max(Math.abs(t.x - a), Math.abs(t.z - b)) > r + 3) { this.weg(t); if (!neben.some(m => Math.max(Math.abs(t.x - m[0]), Math.abs(t.z - m[1])) < 6)) this.t.delete(k); } }
  weg(t) { for (const k of ['fest', 'wasser']) if (t[k]) { this.g.remove(t[k]); t[k].geometry.index = null; t[k].geometry.dispose(); t[k] = null; } }
  an(d) {
    if (d.lauf !== this.lauf) return;
    if (d.t === 'teil') { const o = this.t.get(d.k); if (o) { o.v = d.v; return; } const e = this.edits.get(d.k); if (e) for (const [i, v] of e) d.v[i] = v; this.t.set(d.k, { x: d.x, z: d.z, v: d.v }); return; }
    const t = this.t.get(d.k); if (!t) return; if (d.t === 'licht') { t.L = d.L; t.netz ||= 1; return; } this.weg(t); t.L = d.L; if (!t.netz) { t.netz = 1; t.auf = 0; this.fertig++; }
    for (const [k, mat, q] of [['fest', this.mf, d.m.fest], ['wasser', this.mw, d.m.wasser]]) { if (!q.n) continue; const m = new THREE.Mesh(netzGeo(q), mat); m.scale.setScalar(1 / 128); m.position.set(d.x * CH, 0, d.z * CH); m.matrixAutoUpdate = false; m.updateMatrix(); const h = d.m.oben * 8; m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(1024, h * 8, 1024), (Math.hypot(182, h) + 16) * 8); if (k === 'fest') m.layers.enable(1); else m.renderOrder = 5; t[k] = m; this.g.add(m); }
    t.hell = d.m.hell; t.n = d.m.fest.n;
  }
  // Höhlenflächen nur zeichnen, wenn man nah dran oder selbst unten ist
  sparen(x, z, unten) { for (const t of this.t.values()) if (t.fest) { const d = Math.max(Math.abs(t.x * 16 + 8 - x), Math.abs(t.z * 16 + 8 - z)); t.fest.geometry.setDrawRange(0, (unten || d < 30 ? t.n : t.hell) * 6); } }
  da(x, z) { return this.t.get((Math.floor(x) >> 4) + ',' + (Math.floor(z) >> 4))?.netz; }
  licht(x, y, z) { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); if (y >= H) return [1, 0]; const t = this.t.get((x >> 4) + ',' + (z >> 4)); if (!t?.L || y < 0) return [1, 0]; const l = t.L[(x & 15) + (z & 15) * CH + y * 256]; return [(l >> 4) / 15, (l & 15) / 15]; }
  // Wert einer Stelle, auch wenn das Teilstück gerade nicht geladen ist. null = unbekannt
  wert(x, y, z) { const k = (x >> 4) + ',' + (z >> 4); return this.t.has(k) ? this.hol(x, y, z) : this.edits.get(k)?.get((x & 15) + (z & 15) * CH + y * 256) ?? null; }
  // EINZIGER Weg, die Blöcke zu ändern. Im Spiel immer über spiel.aendere(), damit Mitspieler es mitbekommen
  // nur im eigenen Bild: nichts davon wird gespeichert oder gemeldet
  nurBild(l) { for (const [x, y, z, v] of l) { const t = this.t.get((x >> 4) + ',' + (z >> 4)); if (t) t.v[(x & 15) + (z & 15) * CH + y * 256] = v; } this.w.postMessage({ t: 'setz', l, fluechtig: 1 }); }
  setz(l) { for (const [x, y, z, v] of l) { const k = (x >> 4) + ',' + (z >> 4), i = (x & 15) + (z & 15) * CH + y * 256; let e = this.edits.get(k); if (!e) this.edits.set(k, e = new Map()); e.set(i, v); this.neu.add(k); const t = this.t.get(k); if (t) t.v[i] = v; } this.w.postMessage({ t: 'setz', l }); }
}

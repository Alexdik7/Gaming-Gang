/**
 * Sicht und Kamera – Strahlen gegen die Quader des Bauplans.
 * lineOfSight: Blick von Augenhöhe zu Augenhöhe. castCamera: wie weit die Schulterkamera frei zurückfahren darf.
 */
import type { GameState, Vec3 } from '../domain/types';
import { BLOCKERS, SURFACES, type Blocker } from './layout';
import { isOpen } from './kollision';

/** Augenhöhe über dem Boden, auf dem ein Punkt steht. */
export const EYE = 1.5;
/** Möbel sperren den Blick erst ab dieser Höhe. */
export const SICHT_MOEBEL = 1.4;
/** Größter Höhenunterschied zweier Augenpunkte, bei dem noch Sicht möglich ist (Decken sind dicht). */
export const SICHT_EBENE = 2.2;

const fin = (p: Vec3) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);

/** Boden direkt unter einem Punkt (höchste Fläche, die nicht über ihm liegt). */
function floorBelow(p: Vec3): number | null {
  let best: number | null = null;
  for (const f of SURFACES) {
    if (p.x < f.x0 || p.x > f.x1 || p.z < f.z0 || p.z > f.z1) continue;
    let h = f.y;
    if (f.ramp) {
      const t = Math.min(1, Math.max(0, (p.z - f.ramp.zA) / (f.ramp.zB - f.ramp.zA)));
      h = f.ramp.yA + (f.ramp.yB - f.ramp.yA) * t;
    }
    if (h <= p.y + 0.3 && (best === null || h > best)) best = h;
  }
  return best;
}

/**
 * Augenhöhe zu einem Punkt. Fußpunkte (Figur, Person) und Punkte bis Kopfhöhe bekommen Boden + EYE.
 * Punkte ohne Boden darunter oder hoch über dem Boden (Möwe auf dem Dach, Laterne) gelten so, wie sie sind.
 */
export function eyeOf(p: Vec3): number {
  const h = floorBelow(p);
  if (h === null || p.y - h > 2.0) return p.y;
  return h + EYE;
}

/**
 * Eintritt einer Strecke a→a+d in einen Quader (um pad vergrößert). Liefert den Anteil 0…1, 0 wenn a schon darin liegt,
 * oder -1, wenn die Strecke den Quader nicht trifft.
 */
function segBox(ax: number, ay: number, az: number, dx: number, dy: number, dz: number, b: Blocker, pad: number): number {
  let t0 = 0; let t1 = 1;
  const lo = [b.x0 - pad, b.y0 - pad, b.z0 - pad];
  const hi = [b.x1 + pad, b.y1 + pad, b.z1 + pad];
  const o = [ax, ay, az];
  const d = [dx, dy, dz];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-12) {
      if (o[i] < lo[i] || o[i] > hi[i]) return -1;
      continue;
    }
    let ta = (lo[i] - o[i]) / d[i];
    let tb = (hi[i] - o[i]) / d[i];
    if (ta > tb) { const q = ta; ta = tb; tb = q; }
    if (ta > t0) t0 = ta;
    if (tb < t1) t1 = tb;
    if (t0 > t1) return -1;
  }
  return t0;
}

/** Sperrt dieser Quader den Blick? Wände immer, Türen solange sie zu sind, Möbel ab 1,4 m Höhe. Zäune und Geländer nie. */
function sperrtBlick(b: Blocker, s: GameState | null): boolean {
  if (b.kind === 'wand') return true;
  if (b.kind === 'tuer') return !(b.door && isOpen(s, b.door));
  if (b.kind === 'moebel') return b.y1 - b.y0 > SICHT_MOEBEL;
  return false;
}

/** Liegt der Punkt im Quader oder direkt an ihm (5 cm)? Geprüft mit der angegebenen und mit der Augenhöhe. */
function haelt(k: Blocker, p: Vec3, auge: number): boolean {
  const e = 0.05;
  if (p.x < k.x0 - e || p.x > k.x1 + e || p.z < k.z0 - e || p.z > k.z1 + e) return false;
  return (p.y >= k.y0 - e && p.y <= k.y1 + e) || (auge >= k.y0 - e && auge <= k.y1 + e);
}

/**
 * Freie Sicht zwischen zwei Punkten? a und b sind Fußpunkte (wie player.pos, npcPos) oder Punkte an Gegenständen.
 * Ohne Spielstand gelten nur Türen mit Regel „immer“ als offen.
 */
export function lineOfSight(a: Vec3, b: Vec3, s: GameState | null = null): boolean {
  if (!fin(a) || !fin(b)) return false;
  const ya = eyeOf(a); const yb = eyeOf(b);
  if (Math.abs(ya - yb) > SICHT_EBENE) return false;
  const dx = b.x - a.x; const dy = yb - ya; const dz = b.z - a.z;
  const x0 = Math.min(a.x, b.x); const x1 = Math.max(a.x, b.x);
  const z0 = Math.min(a.z, b.z); const z1 = Math.max(a.z, b.z);
  for (const k of BLOCKERS) {
    if (k.x1 < x0 || k.x0 > x1 || k.z1 < z0 || k.z0 > z1) continue;
    if (!sperrtBlick(k, s)) continue;
    // Das Möbel oder die Tür, an der ein Endpunkt selbst sitzt (Spiegel, Wohnungstür), verdeckt diesen Punkt nicht
    if (k.kind !== 'wand' && (haelt(k, a, ya) || haelt(k, b, yb))) continue;
    if (segBox(a.x, ya, a.z, dx, dy, dz, k, 0) >= 0) return false;
  }
  return true;
}

/**
 * Kamera-Strahl von a (Brustpunkt) nach b (Wunschposition) mit Kugelradius r.
 * Liefert den Anteil 0…1 der Strecke, den die Kugel frei zurücklegt (1 = frei).
 * Geprüft werden Quader mit cam ≠ false (geschlossene Türen zählen, offene nicht) sowie Böden und Decken.
 */
export function castCamera(a: Vec3, b: Vec3, r: number, s: GameState | null): number {
  if (!fin(a) || !fin(b)) return 0;
  const rad = Number.isFinite(r) && r > 0 ? r : 0;
  const dx = b.x - a.x; const dy = b.y - a.y; const dz = b.z - a.z;
  const x0 = Math.min(a.x, b.x) - rad; const x1 = Math.max(a.x, b.x) + rad;
  const z0 = Math.min(a.z, b.z) - rad; const z1 = Math.max(a.z, b.z) + rad;
  let best = 1;
  for (const k of BLOCKERS) {
    if (!k.cam) continue;
    if (k.x1 < x0 || k.x0 > x1 || k.z1 < z0 || k.z0 > z1) continue;
    if (k.kind === 'tuer' && k.door && isOpen(s, k.door)) continue;
    const t = segBox(a.x, a.y, a.z, dx, dy, dz, k, rad);
    if (t < 0 || t >= best) continue;
    if (t === 0) {
      // Start liegt schon im Randbereich des Quaders: nur sperren, wenn der Strahl auf ihn zuläuft
      const cx = Math.min(k.x1, Math.max(k.x0, a.x));
      const cy = Math.min(k.y1, Math.max(k.y0, a.y));
      const cz = Math.min(k.z1, Math.max(k.z0, a.z));
      const nx = a.x - cx; const ny = a.y - cy; const nz = a.z - cz;
      const aussen = nx * nx + ny * ny + nz * nz > 1e-12;
      if (aussen && nx * dx + ny * dy + nz * dz >= 0) continue;
    }
    best = t;
  }
  // Böden und Decken: die Kugel darf keine begehbare Fläche durchstoßen
  for (const f of SURFACES) {
    if (f.x1 < x0 || f.x0 > x1 || f.z1 < z0 || f.z0 > z1) continue;
    const k = f.ramp ? (f.ramp.yB - f.ramp.yA) / (f.ramp.zB - f.ramp.zA) : 0;
    const hA = f.ramp ? f.ramp.yA + (a.z - f.ramp.zA) * k : f.y;
    const hB = f.ramp ? f.ramp.yA + (b.z - f.ramp.zA) * k : f.y;
    const fa = a.y - hA; const fb = b.y - hB;
    let t = -1;
    if (fa >= rad && fb < rad) t = (fa - rad) / (fa - fb);          // von oben auf den Boden
    else if (fa <= -rad && fb > -rad) t = (-rad - fa) / (fb - fa);  // von unten an die Decke
    if (t < 0 || t >= best) continue;
    const x = a.x + dx * t; const z = a.z + dz * t;
    if (x < f.x0 - rad || x > f.x1 + rad || z < f.z0 - rad || z > f.z1 + rad) continue;
    best = t;
  }
  return best < 0 ? 0 : best > 1 ? 1 : best;
}

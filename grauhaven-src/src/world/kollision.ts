/**
 * Kollision und Bodenhöhe – reine Rechnung auf dem Bauplan (layout.ts), ohne DOM und ohne Three.js.
 * Die Figur ist ein Kreis (Radius PLAYER_R) auf einer begehbaren Fläche. Quader sperren, wenn ihr Höhenbereich
 * den Körper (Fuß + BODY_LO … Fuß + BODY_HI) schneidet. Türen sperren nur, solange doorOpen() falsch ist.
 */
import type { GameState, Vec3 } from '../domain/types';
import { doorOpen } from '../domain/tueren';
import { BLOCKERS, DOORS, PLAYER_R, POINTS, STEP_DOWN, STEP_UP, SURFACES, type Surface } from './layout';

/** Körper der Figur über den Füßen: niedrige Schwellen (< 0,3 m) sperren nicht. */
export const BODY_LO = 0.3;
export const BODY_HI = 1.7;
/** Längster Teilschritt einer Bewegung. Kleiner als der Radius – so tunnelt nichts, auch nicht durch 5 cm Geländer. */
export const SUBSTEP = 0.1;
/** Längste Strecke je Aufruf von move (alles darüber wird gekürzt, niemand teleportiert durch die Welt). */
export const MAX_MOVE = 6;

const TOL = 1e-7;
const EDGE = 1e-9;

/** Quader, wie die Kollision ihn braucht (Blocker aus dem Bauplan oder eine stehende Person). */
export interface Box { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number; door?: string }

const fin = (n: number) => typeof n === 'number' && Number.isFinite(n);

/* ------------------------------ Boden ------------------------------ */

/** Höhe einer Fläche bei z (Rampen steigen linear entlang z). */
export function surfaceY(f: Surface, z: number): number {
  if (!f.ramp) return f.y;
  const { zA, yA, zB, yB } = f.ramp;
  let t = (z - zA) / (zB - zA);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return yA + (yB - yA) * t;
}

const inside = (f: Surface, x: number, z: number) => x >= f.x0 - EDGE && x <= f.x1 + EDGE && z >= f.z0 - EDGE && z <= f.z1 + EDGE;

/** Fläche unter (x,z), die yHint am nächsten liegt (höchstens maxDist entfernt). */
export function surfaceNear(x: number, z: number, yHint: number, maxDist = Infinity): Surface | null {
  let best: Surface | null = null;
  let bd = maxDist;
  for (const f of SURFACES) {
    if (!inside(f, x, z)) continue;
    const d = Math.abs(surfaceY(f, z) - yHint);
    if (d < bd || (best === null && d <= bd)) { best = f; bd = d; }
  }
  return best;
}

/** Bodenhöhe unter (x,z) nahe yHint, sonst null. */
export function groundNear(x: number, z: number, yHint: number, maxDist = Infinity): number | null {
  const f = surfaceNear(x, z, yHint, maxDist);
  return f ? surfaceY(f, z) : null;
}

/** Bodenhöhe, die ein Schritt von Höhe y aus erreicht: höchstens STEP_UP hinauf, STEP_DOWN hinab. Sonst null. */
export function groundStep(x: number, z: number, y: number): number | null {
  let best: number | null = null;
  let bd = Infinity;
  for (const f of SURFACES) {
    if (!inside(f, x, z)) continue;
    const h = surfaceY(f, z);
    if (h - y > STEP_UP + 1e-6 || y - h > STEP_DOWN + 1e-6) continue;
    const d = Math.abs(h - y);
    if (d < bd) { best = h; bd = d; }
  }
  return best;
}

/* ------------------------------ Quader ------------------------------ */

/** Türregel auch ohne Spielstand: nur Türen mit Regel „immer“ gelten dann als offen. */
export function isOpen(s: GameState | null, door: string): boolean {
  if (s) return doorOpen(s, door);
  const d = DOORS.find(t => t.id === door);
  return !d || d.rule === 'immer';
}

const bodyHits = (b: Box, y: number) => y + BODY_LO < b.y1 && y + BODY_HI > b.y0;

/** Quadrat des Abstands von (x,z) zum Quader in der Ebene (0 = Punkt liegt im Grundriss). */
function dist2(b: Box, x: number, z: number): number {
  const dx = x < b.x0 ? b.x0 - x : x > b.x1 ? x - b.x1 : 0;
  const dz = z < b.z0 ? b.z0 - z : z > b.z1 ? z - b.z1 : 0;
  return dx * dx + dz * dz;
}

/** Steht ein Kreis (Radius r) auf Fußhöhe y frei von allen Quadern der Liste? */
export function free(x: number, z: number, y: number, boxes: readonly Box[], r = PLAYER_R): boolean {
  const rr = (r - TOL) * (r - TOL);
  for (const b of boxes) {
    if (!bodyHits(b, y)) continue;
    if (dist2(b, x, z) < rr) return false;
  }
  return true;
}

/**
 * Sammelt die sperrenden Quader im Rechteck (mit Höhenfenster für die Füße).
 * Offene Türen fehlen. `tuerFrei` nennt eine Stelle: Türen, in denen die Figur dort bereits steht, klemmen sie nicht ein.
 */
export function collect(
  s: GameState | null, x0: number, x1: number, z0: number, z1: number, yLo: number, yHi: number,
  extra: readonly Box[] = [], tuerFrei: Vec3 | null = null,
): Box[] {
  const out: Box[] = [];
  const rr = (PLAYER_R - TOL) * (PLAYER_R - TOL);
  for (const b of BLOCKERS) {
    if (b.x1 < x0 || b.x0 > x1 || b.z1 < z0 || b.z0 > z1) continue;
    if (b.y1 <= yLo + BODY_LO || b.y0 >= yHi + BODY_HI) continue;
    if (b.kind === 'tuer' && b.door) {
      if (isOpen(s, b.door)) continue;
      if (tuerFrei && bodyHits(b, tuerFrei.y) && dist2(b, tuerFrei.x, tuerFrei.z) < rr) continue;
    }
    out.push(b);
  }
  for (const b of extra) {
    if (b.x1 < x0 || b.x0 > x1 || b.z1 < z0 || b.z0 > z1) continue;
    if (b.y1 <= yLo + BODY_LO || b.y0 >= yHi + BODY_HI) continue;
    out.push(b);
  }
  return out;
}

/**
 * Schiebt einen Kreis aus allen Quadern heraus (kürzester Weg je Quader, wiederholt bis Ruhe).
 * Liefert null, wenn es keine ruhige Lage gibt (Spalt enger als die Figur).
 */
export function resolve(x: number, z: number, y: number, boxes: readonly Box[], r = PLAYER_R): { x: number; z: number } | null {
  const rr = (r - TOL) * (r - TOL);
  for (let it = 0; it < 6; it++) {
    let moved = false;
    for (const b of boxes) {
      if (!bodyHits(b, y)) continue;
      const cx = x < b.x0 ? b.x0 : x > b.x1 ? b.x1 : x;
      const cz = z < b.z0 ? b.z0 : z > b.z1 ? b.z1 : z;
      const dx = x - cx; const dz = z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= rr) continue;
      if (d2 > 1e-18) {
        const d = Math.sqrt(d2);
        x = cx + (dx / d) * r; z = cz + (dz / d) * r;
      } else {
        // Mittelpunkt liegt im Grundriss: zur nächsten Seite hinaus
        const l = x - b.x0; const rgt = b.x1 - x; const n = z - b.z0; const sd = b.z1 - z;
        const m = Math.min(l, rgt, n, sd);
        if (m === l) x = b.x0 - r; else if (m === rgt) x = b.x1 + r; else if (m === n) z = b.z0 - r; else z = b.z1 + r;
      }
      moved = true;
    }
    if (!moved) return { x, z };
  }
  return free(x, z, y, boxes, r) ? { x, z } : null;
}

/* ----------------------------- Bewegung ----------------------------- */

/**
 * Nächste freie, begehbare Stelle zu p. Für alte Spielstände, deren Lage in einem Quader oder neben der Welt liegt.
 * Bevorzugt dieselbe Ebene; findet sich nichts, gilt der Startpunkt.
 */
export function settle(p: Vec3, s: GameState | null, extra: readonly Box[] = []): Vec3 {
  const st = POINTS['p:start'];
  const x = fin(p.x) ? p.x : st.x; const z = fin(p.z) ? p.z : st.z; const y = fin(p.y) ? p.y : st.y;
  const R = 8;
  const all = collect(s, x - R - 1, x + R + 1, z - R - 1, z + R + 1, -Infinity, Infinity, extra);
  const ok = (cx: number, cz: number, maxDy: number): Vec3 | null => {
    const h = groundNear(cx, cz, y, maxDy);
    if (h === null) return null;
    return free(cx, cz, h, all) ? { x: cx, y: h, z: cz } : null;
  };
  for (const maxDy of [1.0, Infinity]) {
    const direkt = ok(x, z, maxDy);
    if (direkt) return direkt;
    const h = groundNear(x, z, y, maxDy);
    if (h !== null) {
      const q = resolve(x, z, h, all);
      const r = q && Math.hypot(q.x - x, q.z - z) < 1.2 ? ok(q.x, q.z, maxDy) : null;
      if (r) return r;
    }
    for (let rad = 0.05; rad <= R; rad += 0.05) {
      const n = Math.max(8, Math.ceil((2 * Math.PI * rad) / 0.1));
      for (let k = 0; k < n; k++) {
        const w = (k / n) * Math.PI * 2;
        const r = ok(x + Math.sin(w) * rad, z - Math.cos(w) * rad, maxDy);
        if (r) return r;
      }
    }
  }
  return { x: st.x, y: st.y, z: st.z };
}

/**
 * Bewegung mit Kollision und Bodenhöhe. Große Schritte werden unterteilt, an Wänden gleitet die Figur entlang,
 * an Kanten ohne Boden bleibt sie stehen oder gleitet achsweise weiter. Ergebnis ist immer eine gültige Lage.
 */
export function moveBody(from: Vec3, dx: number, dz: number, s: GameState | null, extra: readonly Box[] = [], tiefe = 0): Vec3 {
  if (!from || !fin(from.x) || !fin(from.y) || !fin(from.z)) return settle(POINTS['p:start'], s, extra);
  if (!fin(dx)) dx = 0;
  if (!fin(dz)) dz = 0;
  let len = Math.hypot(dx, dz);
  if (len > MAX_MOVE) { const k = MAX_MOVE / len; dx *= k; dz *= k; len = MAX_MOVE; }

  let x = from.x; let z = from.z;
  const y0 = groundStep(x, z, from.y);
  const pad = len + PLAYER_R + 0.02;
  const yPad = len * 0.7 + 0.1;
  const yRef = y0 ?? from.y;
  const boxes = collect(s, x - pad, x + pad, z - pad, z + pad, yRef - yPad, yRef + yPad, extra, { x, y: yRef, z });
  if (y0 === null || !free(x, z, y0, boxes, PLAYER_R - 1e-4)) {
    // Ausgangslage ungültig (alter Spielstand, verschobenes Möbel): erst befreien, dann einmal weiterlaufen
    const p = settle(from, s, extra);
    return tiefe > 0 ? p : moveBody(p, dx, dz, s, extra, 1);
  }
  let y = y0;
  if (len < 1e-9) return { x, y, z };

  const versuch = (tx: number, tz: number): Vec3 | null => {
    const r = resolve(tx, tz, y, boxes);
    if (!r) return null;
    const h = groundStep(r.x, r.z, y);
    if (h === null) return null;
    if (!free(r.x, r.z, h, boxes)) return null;
    return { x: r.x, y: h, z: r.z };
  };

  const n = Math.max(1, Math.ceil(len / SUBSTEP));
  const sx = dx / n; const sz = dz / n;
  for (let i = 0; i < n; i++) {
    let c = versuch(x + sx, z + sz);
    if (!c) {
      // Achsen getrennt: die größere Richtung zuerst (Gleiten an Kanten ohne Boden und in engen Ecken)
      const xZuerst = Math.abs(sx) >= Math.abs(sz);
      const a = xZuerst ? (sx !== 0 ? versuch(x + sx, z) : null) : (sz !== 0 ? versuch(x, z + sz) : null);
      c = a ?? (xZuerst ? (sz !== 0 ? versuch(x, z + sz) : null) : (sx !== 0 ? versuch(x + sx, z) : null));
    }
    if (!c) break;
    const still = Math.abs(c.x - x) < 1e-9 && Math.abs(c.z - z) < 1e-9;
    x = c.x; y = c.y; z = c.z;
    if (still) break;
  }
  return { x, y, z };
}

/**
 * Gerade Strecke begehbar? Tastet die Strecke in 10-cm-Schritten ab: durchgehend Boden (Stufenregel),
 * kein Quader im Weg, Ankunft auf der Ebene von b. r etwas kleiner als die Figur, damit Wege dicht an Wänden gelten.
 * Eine Tür, in der a gerade steht, zählt nicht (wie bei move: wer in der Ladentür steht, wenn sie schließt, kommt weiter).
 */
export function segmentClear(a: Vec3, b: Vec3, s: GameState | null, r = PLAYER_R - 0.02, extra: readonly Box[] = []): boolean {
  if (!fin(a.x) || !fin(a.y) || !fin(a.z) || !fin(b.x) || !fin(b.y) || !fin(b.z)) return false;
  let y = groundNear(a.x, a.z, a.y, 1.0);
  const yb = groundNear(b.x, b.z, b.y, 1.0);
  if (y === null || yb === null) return false;
  const lo = Math.min(y, yb) - 0.5; const hi = Math.max(y, yb) + 0.5;
  const boxes = collect(s, Math.min(a.x, b.x) - PLAYER_R, Math.max(a.x, b.x) + PLAYER_R,
    Math.min(a.z, b.z) - PLAYER_R, Math.max(a.z, b.z) + PLAYER_R, lo, hi, extra, { x: a.x, y, z: a.z });
  if (!free(a.x, a.z, y, boxes, r)) return false;
  const len = Math.hypot(b.x - a.x, b.z - a.z);
  const n = Math.max(1, Math.ceil(len / 0.1));
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = a.x + (b.x - a.x) * t; const z = a.z + (b.z - a.z) * t;
    const h = groundStep(x, z, y);
    if (h === null) return false;
    y = h;
    if (!free(x, z, y, boxes, r)) return false;
  }
  return Math.abs(y - yb) < 0.05;
}

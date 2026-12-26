/**
 * Hilfen für die Welt-Tests: ein vollständiger Spielstand ohne Simulation, simuliertes Laufen entlang einer Route
 * und die Rasterflut (alle von einem Punkt aus mit move erreichbaren Zellen).
 */
import type { GameState, StepId, Vec3 } from '../src/domain/types';
import { SCHEMA_VERSION, STEP, WORLD_ID } from '../src/domain/types';
import { FLAG_DACH_OFFEN } from '../src/domain/tueren';
import { POINTS } from '../src/world/layout';
import type { World } from '../src/app/contracts';

export interface ZustandOpt { minute?: number; step?: StepId; dachOffen?: boolean; zone?: string; total?: number; pos?: Vec3 }

/** Spielstand wie nach dem Start (17:20, Regen), mit den für die Welt wichtigen Stellschrauben. */
export function zustand(o: ZustandOpt = {}): GameState {
  const pos = o.pos ?? { ...POINTS['p:start'] };
  return {
    schemaVersion: SCHEMA_VERSION, worldId: WORLD_ID, slotId: 'test', mode: 'einzel', revision: 0, seed: 1,
    clock: { day: 1, minute: o.minute ?? 17 * 60 + 20, total: o.total ?? 0 },
    weather: 'regen',
    player: { pos: { ...pos }, yaw: 0, safe: { ...pos }, zone: o.zone ?? 'strasse', look: null, origin: null },
    camera: 'ich', cent: 0, inventory: {}, pots: [],
    mission: { current: 'M01', step: o.step ?? 'm01.haustuer', done: [], hofWeg: null },
    flags: o.dachOffen ? { [FLAG_DACH_OFFEN]: true } : {},
    contacts: [], messages: [], orders: [], receipts: [], seenCommands: [], album: [],
    phone: { freigeschaltet: false, apps: [] },
    today: { start: 0, einnahmen: 0, ausgaben: 0, uebergaben: 0 },
    stats: { schritte: 0, spielSek: 0 },
    settings: { musik: 1, stimmen: 1, umgebung: 1, untertitel: true, wenigerBewegung: false, testmodus: true },
  };
}

export interface Lauf { ende: Vec3; zonen: string[]; meter: number; ticks: number; angekommen: boolean; spur: Vec3[] }

/**
 * Läuft wie die Spielfigur: je Logikschritt (1/30 s) ein move in Richtung des nächsten Wegpunkts von route().
 * Die Zone der Figur wird wie in der Simulation nach jedem Schritt nachgeführt (wichtig für die Ladentüren).
 */
export function laufe(w: World, s: GameState, ziel: Vec3, tempo = 2.4, maxTicks = 4000): Lauf {
  let p = { ...s.player.pos };
  const zonen = [w.zoneAt(p)];
  const spur: Vec3[] = [{ ...p }];
  let meter = 0; let ticks = 0;
  const weg = w.route(p, ziel, s);
  if (!weg) return { ende: p, zonen, meter, ticks, angekommen: false, spur };
  let i = 0;
  while (i < weg.length && ticks < maxTicks) {
    const q = weg[i];
    const dx = q.x - p.x; const dz = q.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.06) { i++; continue; }
    const schritt = Math.min(d, tempo * STEP);
    const n = w.move(p, (dx / d) * schritt, (dz / d) * schritt, s);
    meter += Math.hypot(n.x - p.x, n.z - p.z);
    p = n; ticks++;
    s.player.pos = { ...p };
    const zone = w.zoneAt(p);
    s.player.zone = zone;
    if (zone !== zonen[zonen.length - 1]) zonen.push(zone);
    spur.push({ ...p });
  }
  const letzter = weg[weg.length - 1];
  const angekommen = i >= weg.length && Math.hypot(letzter.x - p.x, letzter.z - p.z) < 0.1 && Math.abs(letzter.y - p.y) < 0.2;
  return { ende: p, zonen, meter, ticks, angekommen, spur };
}

export const RASTER = 0.15;

export interface Zelle { x: number; y: number; z: number; zone: string }
export interface Flut {
  zellen: Zelle[];
  /** Zellen ohne Rückweg zum Start */
  sackgassen: Zelle[];
  /** nächste erreichte Zelle zu p auf derselben Ebene (Abstand in der Ebene), sonst null */
  nah(p: Vec3, maxDist?: number): Zelle | null;
  hat(fn: (c: Zelle) => boolean): boolean;
}

/**
 * Rasterflut mit move: von start aus in 15-cm-Schritten nach Norden, Osten, Süden, Westen. Ein Schritt zählt nur,
 * wenn move genau auf dem Nachbarpunkt ankommt (kein Gleiten). Zellen sind nach Rasterpunkt und Höhe getrennt
 * (im Treppenhaus liegen Ebenen übereinander).
 */
export function flute(w: World, s: GameState, start: Vec3): Flut {
  const key = (ix: number, iz: number, y: number) => `${ix},${iz},${Math.round(y / 0.5)}`;
  const zellen: Zelle[] = [];
  const index = new Map<string, number>();
  const ix: number[] = []; const iz: number[] = [];
  const vor: number[][] = [];   // rückwärts gerichtete Kanten: vor[j] = alle i mit i → j
  const y0 = w.groundAt(start.x, start.z, start.y);
  if (y0 === null) throw new Error('Start der Flut liegt nicht auf dem Boden');
  const neu = (cx: number, cz: number, y: number) => {
    const x = start.x + cx * RASTER; const z = start.z + cz * RASTER;
    const p = { x, y, z };
    zellen.push({ ...p, zone: w.zoneAt(p) }); ix.push(cx); iz.push(cz); vor.push([]);
    index.set(key(cx, cz, y), zellen.length - 1);
    return zellen.length - 1;
  };
  neu(0, 0, y0);
  const R = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (let i = 0; i < zellen.length; i++) {
    const c = zellen[i];
    for (const [ax, az] of R) {
      const n = w.move(c, ax * RASTER, az * RASTER, s);
      if (Math.abs(n.x - (c.x + ax * RASTER)) > 1e-6 || Math.abs(n.z - (c.z + az * RASTER)) > 1e-6) continue;
      const k = key(ix[i] + ax, iz[i] + az, n.y);
      let j = index.get(k);
      if (j === undefined) j = neu(ix[i] + ax, iz[i] + az, n.y);
      vor[j].push(i);
    }
  }
  // Rückweg: rückwärts vom Start aus fluten
  const zurueck = new Uint8Array(zellen.length);
  const stapel = [0]; zurueck[0] = 1;
  while (stapel.length) {
    const j = stapel.pop()!;
    for (const i of vor[j]) if (!zurueck[i]) { zurueck[i] = 1; stapel.push(i); }
  }
  const sackgassen = zellen.filter((_, i) => !zurueck[i]);
  return {
    zellen, sackgassen,
    nah(p, maxDist = 0.16) {
      let best: Zelle | null = null; let bd = maxDist;
      for (const c of zellen) {
        if (Math.abs(c.y - p.y) > 0.3) continue;
        const d = Math.hypot(c.x - p.x, c.z - p.z);
        if (d <= bd) { bd = d; best = c; }
      }
      return best;
    },
    hat(fn) { return zellen.some(fn); },
  };
}

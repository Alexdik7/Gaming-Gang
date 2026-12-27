/**
 * WELT – Kollision, Bodenhöhe, Zonen, Sicht und Wege für die Simulation, die Kamera und die Eingabe.
 * Einzige Grundlage ist der Bauplan (layout.ts) und die Türregel (domain/tueren.ts). Kein DOM, kein Three.js.
 */
import type { GameState, NpcId, StepId, Vec3 } from '../domain/types';
import type { World } from '../app/contracts';
import { doorOpen } from '../domain/tueren';
import { DOORS, POINTS, ZONES, type Zone } from './layout';
import { groundNear, moveBody, segmentClear, surfaceNear, type Box } from './kollision';
import { castCamera, lineOfSight } from './sicht';
import { route } from './wege';

/** Reihenfolge der Schritte – für „vor“, „während“ und „nach“ einem Schritt. */
const SCHRITTE: readonly StepId[] = [
  'm01.bahn', 'm01.haustuer', 'm01.brief', 'm01.dach', 'm02.spiegel', 'm03.fenster', 'm03.blick', 'm03.tuer',
  'm04.toepfe', 'm04.paula', 'm05.glocke', 'm05.tisch', 'm06.auftrag', 'm06.hof', 'm06.benno',
  'm07.mira', 'm07.rad', 'm08.fahrt', 'm08.else', 'm08.cafe', 'm09.heim', 'm09.verkleidung', 'm09.foto', 'm10.benno',
  'm11.mo', 'm11.plan', 'm11.liefern', 'm11.quittung', 'm12.fahrt', 'm12.emre', 'm12.karten', 'm13.fahrt', 'm13.yara', 'm13.farbe', 'm13.schild',
  'm14.fahrt', 'm14.nico', 'm14.wette', 'm15.fahrt', 'm15.buchen', 'm15.stand', 'm16.besucher', 'm16.sortiment',
  'm17.umschlag', 'm17.termin', 'm18.fahrt', 'm18.juna', 'm18.foto', 'm19.fahrt', 'm19.rika', 'm19.pruefen',
  'm20.heim', 'm20.klingeln', 'm21.versammlung', 'm21.wahl', 'm22.fahrt', 'm22.ede', 'm22.foto', 'frei',
];
const nr = (step: StepId) => SCHRITTE.indexOf(step);
const NR_BLICK = nr('m03.blick');
const NR_TUER = nr('m03.tuer');
const NR_TISCH = nr('m05.tisch');
const NR_MIRA = nr('m07.mira');
const NR_RAD = nr('m07.rad');
const NR_HOF = nr('m11.mo'); const NR_WETTE = nr('m14.wette'); const NR_STAND = nr('m15.stand');
const NR_UMSCHLAG = nr('m17.umschlag'); const NR_HEIM = nr('m20.heim'); const NR_WERFT = nr('m22.fahrt');

/** Halbe Kantenlänge und Höhe des Quaders, mit dem eine stehende Person die Spielfigur aufhält. */
export const NPC_HALB = 0.2;
export const NPC_HOCH = 1.75;
/** Größter Abstand zur nächsten Fläche, bei dem groundAt noch eine Höhe nennt (halbes Geschoss). */
export const BODEN_NAH = 1.5;

/** Zone eines Punktes: erste passende Zone gewinnt (Vorrang laut Bauplan), mit Höhe. Sonst die nächstgelegene. */
export function zoneAt(p: Vec3): string {
  for (const z of ZONES) {
    if (p.x >= z.x0 && p.x <= z.x1 && p.z >= z.z0 && p.z <= z.z1 && p.y >= z.y0 && p.y <= z.y1) return z.id;
  }
  let best: Zone | null = null; let bd = Infinity;
  for (const z of ZONES) {
    const dx = Math.max(z.x0 - p.x, 0, p.x - z.x1);
    const dy = Math.max(z.y0 - p.y, 0, p.y - z.y1);
    const dz = Math.max(z.z0 - p.z, 0, p.z - z.z1);
    const d = Math.hypot(dx, dy, dz);
    if (d < bd) { bd = d; best = z; }
  }
  return best ? best.id : 'strasse';
}

export function pointPos(id: string): Vec3 | null {
  const p = POINTS[id];
  return p ? { x: p.x, y: p.y, z: p.z } : null;
}

/**
 * Standort einer Person im aktuellen Zustand (Fußpunkt), null = nicht in der Welt.
 * Benno steht immer im Hof. Mo klopft während m03.tuer vor der Tür und bleibt danach in der Wohnung, solange M04/M05
 * laufen, sonst bis zum Schlafen am ersten Tag. Kalle sitzt außen am Fenster, während m03.blick/m03.tuer
 * auf dem Fensterflügel, danach auf dem Dach.
 */
export function npcPos(npc: NpcId, s: GameState): Vec3 | null {
  const i = nr(s.mission.step);
  switch (npc) {
    // M17: Benno steht mit dem roten Umschlag vor dem Schaufenster, sonst im Hof
    case 'benno': return pointPos(i === NR_UMSCHLAG || i === NR_UMSCHLAG + 1 ? 'n:benno_fenster' : 'n:benno');
    case 'mira': return i >= NR_MIRA ? pointPos('n:mira') : null;
    // M20/M21: Else sitzt im Hof (ihre Bank), bis du zur Werft aufbrichst
    case 'else': return pointPos(i >= NR_HEIM && i <= NR_WERFT ? 'n:else_hof' : 'n:else');
    case 'juna': return s.mission.done.includes('M17') ? pointPos('n:juna') : null;
    case 'rika': return s.mission.done.includes('M18') ? pointPos('n:rika') : null;
    case 'ede': return s.mission.done.includes('M21') ? pointPos('n:ede') : null;
    case 'levin': return pointPos('n:levin');
    case 'emre': return pointPos('n:emre');
    case 'yara': return pointPos('n:yara');
    case 'nico': {
      // Wette: Nico fährt den Radweg entlang (Stelle aus der Simulation); danach steht er am Tor, solange du am Pier bist
      if (i === NR_WETTE) return { x: typeof s.flags['nicoX'] === 'number' ? s.flags['nicoX'] : 1210, y: 0, z: 2.5 };
      return s.mission.done.includes('M14') && s.player.pos.x > 1270 ? pointPos('n:nico_pier') : pointPos('n:nico');
    }
    case 'mo': {
      // Kapitel 2: Mo packt mit an – im Hof (M11), unterwegs beim Ausliefern, später am Marktstand
      if (i >= NR_HOF && i <= NR_HOF + 1) return pointPos('n:mo_hof');
      if (i === NR_HOF + 2) return null;
      if (i === NR_HOF + 3 || i === NR_HOF + 4) return pointPos('n:mo_hof');
      if (i >= NR_HEIM && i <= NR_WERFT) return pointPos('n:mo_hof');   // Hausversammlung
      if (i >= NR_STAND && (i < SCHRITTE.length - 1 || s.mission.done.includes('M16'))) return pointPos('n:mo_stand');
      if (i > NR_HOF + 4 && i < NR_STAND) return null;
      if (i === NR_TUER) return pointPos('n:mo_tuer');
      // M07: Mo wartet an der Haltestelle, bis das Rad da ist
      if (i === NR_RAD || i === NR_RAD + 1) return pointPos('n:mo_halt');
      // danach ist Mo unterwegs (er schreibt dir) – erst nach dem Ankerschlüssel sitzt er wieder oben
      if (i > NR_RAD + 1 && i < SCHRITTE.length - 1) return null;
      // nach dem Gespräch bleibt Mo, solange M04/M05 laufen – und am ersten Tag, bis du schläfst (Schlafen zählt den Tag hoch)
      if (i > NR_TUER && (i <= NR_TISCH || s.clock.day <= 1)) return pointPos('n:mo_wohnung');
      return null;
    }
    case 'kalle': {
      if (i < NR_BLICK) return pointPos('n:kalle_aussen');
      if (i <= NR_TUER) return pointPos('n:kalle_fluegel');
      return pointPos('n:kalle_dach');
    }
    default: return null;
  }
}

/** Quader der Personen, die gerade in der Welt stehen (Kalle ist ein Vogel und sperrt nichts). */
function npcBoxes(s: GameState): Box[] {
  const out: Box[] = [];
  for (const id of ['benno', 'mo', 'mira', 'else', 'emre', 'yara', 'levin', 'nico', 'juna', 'rika', 'ede'] as const) {
    if (id === 'nico' && s.mission.step === 'm14.wette') continue;   // auf dem Radweg sperrt Nico nichts
    const p = npcPos(id, s);
    if (p) out.push({ x0: p.x - NPC_HALB, x1: p.x + NPC_HALB, z0: p.z - NPC_HALB, z1: p.z + NPC_HALB, y0: p.y, y1: p.y + NPC_HOCH });
  }
  return out;
}

/** Alles, wovon ein Weg abhängt: Startzelle, Ziel, offene Türen, Schritt und Tag (Standorte der Personen). */
function wegSchluessel(a: Vec3, b: Vec3, s: GameState): string {
  let t = '';
  for (const d of DOORS) t += doorOpen(s, d.id) ? '1' : '0';
  return `${Math.round(a.x / 0.3)},${Math.round(a.y * 2)},${Math.round(a.z / 0.3)}|${b.x},${b.y},${b.z}|${t}|${s.mission.step}|${s.clock.day}`;
}

/** Erweiterung der Vertragsschnittstelle: Sicht mit ausdrücklichem Spielstand (Türen). */
export interface WorldImpl extends World {
  lineOfSight(a: Vec3, b: Vec3, s?: GameState): boolean;
}

export function createWorld(): WorldImpl {
  // lineOfSight bekommt laut Vertrag keinen Spielstand. Die Welt merkt sich darum den zuletzt gesehenen (für die Türen).
  let zuletzt: GameState | null = null;
  const merke = (s: GameState) => { if (s) zuletzt = s; return s; };
  let merkKey = ''; let merkErster: Vec3 | null = null; let merkRest = 0;

  return {
    zoneAt,
    pointPos,
    npcPos(npc, s) { return npcPos(npc, merke(s)); },
    doorOpen(door, s) { return doorOpen(merke(s), door); },
    lineOfSight(a, b, s) { return lineOfSight(a, b, s ? merke(s) : zuletzt); },
    move(from, dx, dz, s) { merke(s); return moveBody(from, dx, dz, s, s ? npcBoxes(s) : []); },
    groundAt(x, z, yHint) { return groundNear(x, z, yHint, BODEN_NAH); },
    castCamera(a, b, r, s) { return castCamera(a, b, r, merke(s)); },
    segmentClear(a, b, s) { return segmentClear(a, b, merke(s)); },
    route(a, b, s) { return route(a, b, merke(s), s ? npcBoxes(s) : []); },
    routeLength(a, b, s) {
      // Die Anzeige fragt in jedem Bild: solange Start (30-cm-Zelle), Ziel, Türen und Schritt gleich bleiben,
      // gilt der gemerkte Weg – nur das erste Stück bis zum ersten Wegpunkt wird neu gemessen.
      merke(s);
      const key = wegSchluessel(a, b, s);
      const ya = groundNear(a.x, a.z, a.y, BODEN_NAH) ?? a.y;
      if (key !== merkKey) {
        const r = route(a, b, s, s ? npcBoxes(s) : []);
        merkKey = key;
        merkErster = r && r.length ? r[0] : null;
        merkRest = 0;
        if (r) for (let i = 1; i < r.length; i++) merkRest += Math.hypot(r[i].x - r[i - 1].x, r[i].y - r[i - 1].y, r[i].z - r[i - 1].z);
      }
      const d = merkErster
        ? Math.hypot(merkErster.x - a.x, merkErster.y - ya, merkErster.z - a.z) + merkRest
        : Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);   // kein Weg: Luftlinie, damit die Anzeige eine Zahl hat
      return Number.isFinite(d) ? d : 0;
    },
    matAt(p) { return surfaceNear(p.x, p.z, p.y)?.mat ?? 'stein'; },
  };
}

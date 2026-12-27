/**
 * Welt-Double für die Tests der Simulation: Zonen aus ZONES, Punkte aus POINTS, Türen über doorOpen aus tueren.ts,
 * Bewegung ohne Kollision, Sicht einstellbar. Dazu Helfer, die einen kompletten Durchlauf bis zu einem Schritt spielen.
 */
import type { CmdResult, CommandBody, GameEvent, GameState, NpcId, StepId, Vec3, WorldQuery } from '../../src/domain/types';
import { STEP } from '../../src/domain/types';
import { doorOpen } from '../../src/domain/tueren';
import { NAV_NODES, POINTS, STAND, ZONES } from '../../src/world/layout';
import { SIM } from '../../src/domain/sim';
import { SCHRITT_FOLGE, schrittIndex } from '../../src/content/missionen';
import { standardLook } from '../../src/content/editor';
import { AUFTRAG_BENNO } from '../../src/content/shop';
import { radOrt } from '../../src/domain/regeln';
import type { Appearance, CameraChoice, HofWeg, OriginId } from '../../src/domain/types';

export interface WeltDouble extends WorldQuery {
  /** false = niemand ist zu sehen (Wand dazwischen) */
  sicht: boolean;
  /** Zahl der move-Aufrufe (zum Prüfen, dass die Figur wirklich stillsteht) */
  bewegungen: number;
}

const START_MINUTE = 17 * 60 + 20;

export function weltDouble(): WeltDouble {
  const nr = (s: GameState) => schrittIndex(s.mission.step);
  const w: WeltDouble = {
    sicht: true,
    bewegungen: 0,
    zoneAt(p: Vec3): string {
      for (const z of ZONES) {
        if (p.x >= z.x0 && p.x <= z.x1 && p.z >= z.z0 && p.z <= z.z1 && p.y >= z.y0 && p.y <= z.y1) return z.id;
      }
      let best = ZONES[0].id; let bd = Infinity;
      for (const z of ZONES) {
        const d = Math.hypot(Math.max(z.x0 - p.x, 0, p.x - z.x1), Math.max(z.y0 - p.y, 0, p.y - z.y1), Math.max(z.z0 - p.z, 0, p.z - z.z1));
        if (d < bd) { bd = d; best = z.id; }
      }
      return best;
    },
    npcPos(npc: NpcId, s: GameState): Vec3 | null {
      const i = nr(s);
      if (npc === 'benno') return { ...POINTS[s.mission.step === 'm17.umschlag' || s.mission.step === 'm17.termin' ? 'n:benno_fenster' : 'n:benno'] };
      const imHof = i >= schrittIndex('m20.heim') && i <= schrittIndex('m22.fahrt');
      if (npc === 'juna') return s.mission.done.includes('M17') ? { ...POINTS['n:juna'] } : null;
      if (npc === 'rika') return s.mission.done.includes('M18') ? { ...POINTS['n:rika'] } : null;
      if (npc === 'ede') return s.mission.done.includes('M21') ? { ...POINTS['n:ede'] } : null;
      if (npc === 'mira') return i >= schrittIndex('m07.mira') ? { ...POINTS['n:mira'] } : null;
      if (npc === 'else') return { ...POINTS[imHof ? 'n:else_hof' : 'n:else'] };
      if (npc === 'emre' || npc === 'yara' || npc === 'levin') return { ...POINTS['n:' + npc] };
      if (npc === 'nico') {
        if (s.mission.step === 'm14.wette') return { x: typeof s.flags['nicoX'] === 'number' ? s.flags['nicoX'] : 1210, y: 0, z: 2.5 };
        return { ...POINTS[s.mission.done.includes('M14') && s.player.pos.x > 1270 ? 'n:nico_pier' : 'n:nico'] };
      }
      if (npc === 'mo') {
        if (i >= schrittIndex('m11.mo') && i <= schrittIndex('m12.fahrt')) return i === schrittIndex('m11.liefern') ? null : { ...POINTS['n:mo_hof'] };
        if (imHof) return { ...POINTS['n:mo_hof'] };
        if (i >= schrittIndex('m15.stand') && (s.mission.step !== 'frei' || s.mission.done.includes('M16'))) return { ...POINTS['n:mo_stand'] };
        if (i > schrittIndex('m12.fahrt') && i < schrittIndex('m15.stand')) return null;
        if (i === schrittIndex('m03.tuer')) return { ...POINTS['n:mo_tuer'] };
        if (i === schrittIndex('m07.rad') || i === schrittIndex('m08.fahrt')) return { ...POINTS['n:mo_halt'] };
        if (i > schrittIndex('m03.tuer') && (i <= schrittIndex('m05.tisch') || START_MINUTE + s.clock.total < 1440)) return { ...POINTS['n:mo_wohnung'] };
        return null;
      }
      if (npc === 'kalle') {
        if (i < schrittIndex('m03.blick')) return { ...POINTS['n:kalle_aussen'] };
        if (i <= schrittIndex('m03.tuer')) return { ...POINTS['n:kalle_fluegel'] };
        return { ...POINTS['n:kalle_dach'] };
      }
      return null;
    },
    pointPos(id: string): Vec3 | null { const p = POINTS[id]; return p ? { ...p } : null; },
    lineOfSight(): boolean { return w.sicht; },
    move(from: Vec3, dx: number, dz: number): Vec3 { w.bewegungen++; return { x: from.x + dx, y: from.y, z: from.z + dz }; },
    doorOpen(door: string, s: GameState): boolean { return doorOpen(s, door); },
  };
  return w;
}

/* --------------------------------- Helfer --------------------------------- */

let lfd = 0;
/** Sendet einen Befehl mit frischer (oder vorgegebener) Befehls-ID. */
export function befehl(s: GameState, w: WorldQuery, body: CommandBody, id?: string): CmdResult {
  return SIM.apply(s, { ...body, id: id ?? `t${++lfd}` }, w);
}

/** Wie befehl, wirft aber, wenn der Befehl abgelehnt wird. */
export function muss(s: GameState, w: WorldQuery, body: CommandBody, id?: string): CmdResult {
  const r = befehl(s, w, body, id);
  if (!r.ok) throw new Error(`${body.t} im Schritt ${s.mission.step} abgelehnt: ${r.reason} – ${r.hint}`);
  return r;
}

export function knoten(id: string): Vec3 {
  const n = NAV_NODES.find(k => k.id === id);
  if (!n) throw new Error(`Kein Wegknoten ${id}`);
  return { ...n.pos };
}
/** Standplatz der Figur vor einem Ziel (aus dem Bauplan). */
export function standplatz(ziel: string): Vec3 { return knoten(STAND[ziel]); }

/** Stellt die Figur an einen Ort und rechnet einen Logikschritt (Zone, Auslöser). */
export function stelle(s: GameState, w: WorldQuery, pos: Vec3): GameEvent[] {
  s.player.pos = { ...pos };
  return SIM.tick(s, w, STEP, null, 0, false);
}

export function tiefeKopie<T>(x: T): T { return JSON.parse(JSON.stringify(x)) as T; }

export interface Lauf {
  kamera?: CameraChoice;
  hofWeg?: HofWeg;
  /** kauft in M01 einen Topf an der Vertrauenskasse (800 Cent) */
  vorkauf?: boolean;
  origin?: OriginId;
  look?: Appearance;
  seed?: number;
  /** Wahl in M21 (Standard: Genossenschaft) */
  haus?: 'benno' | 'eigen' | 'falkenberg' | 'genossenschaft';
  /** Verteilung der zwei Aufträge in M11 (Standard: du trägst das Muster zu Mira) */
  m11?: string[];
  /** wird nach jeder Zustandsänderung gerufen (für Prüfungen an jedem Zwischenstand) */
  nach?: (s: GameState) => void;
}

/** Ein Schritt des Durchlaufs: bringt den Stand vom genannten Schritt zum nächsten. */
function spieleSchritt(s: GameState, w: WorldQuery, o: Lauf, ids: { n: number }): void {
  // Eigene, feste Befehls-IDs je Durchlauf: gleicher Durchlauf = gleicher Zustand (Determinismus).
  const tu = (b: CommandBody): void => { muss(s, w, b, `lauf-${++ids.n}`); o.nach?.(s); };
  const geh = (p: Vec3): void => { stelle(s, w, p); o.nach?.(s); };
  switch (s.mission.step) {
    case 'm01.bahn':
      tu({ t: 'FinishScene', scene: 's01_bahn' });
      if (o.kamera && o.kamera !== s.camera) tu({ t: 'SetCamera', choice: o.kamera });
      return;
    case 'm01.haustuer': geh(knoten('k:haus_vor')); geh(knoten('k:flur0')); return;
    case 'm01.brief':
      geh(standplatz('p:briefkasten')); tu({ t: 'OpenEnvelope' });
      if (o.vorkauf) {
        geh(knoten('k:haus_vor')); geh(knoten('k:laden_s')); geh(standplatz('p:kasse'));
        tu({ t: 'BuyItem', item: 'topf' });
        geh(knoten('k:laden_s')); geh(knoten('k:haus_vor')); geh(knoten('k:flur0'));
      }
      return;
    case 'm01.dach': geh(standplatz('p:dachtuer')); tu({ t: 'OpenAtticDoor' }); return;
    case 'm02.spiegel':
      geh(knoten('k:wohnung_tuer')); geh(standplatz('p:spiegel'));
      tu({ t: 'ConfirmCharacter', look: o.look ?? standardLook('A'), origin: o.origin ?? 'neuanfang' });
      return;
    case 'm03.fenster': geh(standplatz('p:fenster')); tu({ t: 'OpenWindow' }); tu({ t: 'FinishScene', scene: 's03_kalle' }); return;
    case 'm03.blick': tu({ t: 'FollowGaze' }); return;
    case 'm03.tuer': geh(knoten('k:wohnung_tuer')); tu({ t: 'OpenDoorForMo' }); tu({ t: 'FinishScene', scene: 's03_mo' }); return;
    case 'm04.toepfe':
      geh(standplatz('p:topf1'));
      for (const p of ['topf2', 'topf3', 'topf1']) { tu({ t: 'ExaminePot', pot: p }); tu({ t: 'PhotographPot', pot: p }); }
      return;
    case 'm04.paula': tu({ t: 'ReadMessage', msg: 'msg:paula:2' }); return;
    case 'm05.glocke': geh(standplatz('p:topf3')); tu({ t: 'PickBell', pot: 'topf3' }); return;
    case 'm05.tisch': geh(standplatz('p:tisch')); tu({ t: 'PackSample', box: 'original', aroma: 'ohne' }); return;
    case 'm06.auftrag': tu({ t: 'AcceptOrder', order: AUFTRAG_BENNO.id }); return;
    case 'm06.hof':
      geh(knoten('k:wohnung_tuer')); geh(knoten('k:galerie')); geh(knoten('k:flur0')); geh(knoten('k:haus_vor'));
      if ((o.hofWeg ?? 'laden') === 'laden') { geh(knoten('k:laden_s')); geh(knoten('k:laden_n')); geh(knoten('k:hof_tuer')); }
      else { geh(knoten('k:gasse_s')); geh(knoten('k:gasse_m')); geh(knoten('k:gasse_n')); }
      return;
    case 'm06.benno': geh(standplatz('n:benno')); tu({ t: 'DeliverSample', order: AUFTRAG_BENNO.id }); tu({ t: 'FinishScene', scene: 's06_benno' }); return;
    // Etappe 2 Teil 1
    case 'm07.mira': geh(standplatz('n:mira')); tu({ t: 'MeetMira' }); tu({ t: 'FinishScene', scene: 's07_mira' }); return;
    case 'm07.rad': tu({ t: 'Bike', tun: 'nehmen' }); geh(standplatz('p:halt')); tu({ t: 'FinishScene', scene: 's07_mo' }); return;
    case 'm08.fahrt': tu({ t: 'RideTram', nach: 'nordmarkt' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm08.else': geh(standplatz('n:else')); tu({ t: 'MeetElse' }); tu({ t: 'FinishScene', scene: 's08_else' }); return;
    case 'm08.cafe': geh(standplatz('p:fotowand')); tu({ t: 'HangFrame' }); return;
    case 'm09.heim':
      geh(standplatz('p:halt_nord')); tu({ t: 'RideTram', nach: 'kiezstrasse' }); tu({ t: 'FinishScene', scene: 's_fahrt' });
      tu({ t: 'Bike', tun: 'abstellen' }); geh(standplatz('p:verkleidung')); return;
    case 'm09.verkleidung': tu({ t: 'OpenPanel' }); return;
    case 'm09.foto': tu({ t: 'TurnPhoto' }); return;
    case 'm10.benno': geh(standplatz('n:benno')); tu({ t: 'AcceptAnchorKey' }); tu({ t: 'FinishScene', scene: 's10_benno' }); return;
    // Etappe 2 Teil 2
    case 'm11.mo': geh(standplatz('n:mo_hof')); tu({ t: 'Meet', npc: 'mo' }); return;
    case 'm11.plan': tu({ t: 'Assign', was: 'm11', wahl: o.m11 ?? ['du', 'mo'] }); return;
    case 'm11.liefern': geh(standplatz(s.flags['m11Du'] === 'haus' ? 'p:briefkasten' : 'n:mira')); tu({ t: 'Act', was: 'liefern' }); return;
    case 'm11.quittung': geh(standplatz('n:benno')); tu({ t: 'Meet', npc: 'benno' }); tu({ t: 'FinishScene', scene: 's11_mo' }); return;
    case 'm12.fahrt':
      geh(standplatz('p:halt')); tu({ t: 'RideTram', nach: 'nordmarkt' }); tu({ t: 'FinishScene', scene: 's_fahrt' });
      geh(standplatz('p:halt_nord')); tu({ t: 'RideTram', nach: 'werftkai' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm12.emre': geh(standplatz('n:emre')); tu({ t: 'Meet', npc: 'emre' }); tu({ t: 'FinishScene', scene: 's12_emre' }); return;
    case 'm12.karten': tu({ t: 'Assign', was: 'm12', wahl: ['mo', 'mi', 'fr'] }); return;
    case 'm13.fahrt': geh(standplatz('p:halt_werft')); tu({ t: 'RideTram', nach: 'speicherbogen' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm13.yara': geh(standplatz('n:yara')); tu({ t: 'Meet', npc: 'yara' }); tu({ t: 'FinishScene', scene: 's13_yara' }); return;
    case 'm13.farbe': tu({ t: 'Assign', was: 'm13', wahl: ['ankergold'] }); return;
    case 'm13.schild':
      geh(standplatz('p:halt_bogen')); tu({ t: 'RideTram', nach: 'nordmarkt' }); tu({ t: 'FinishScene', scene: 's_fahrt' });
      geh(standplatz('p:halt_nord')); tu({ t: 'RideTram', nach: 'kiezstrasse' }); tu({ t: 'FinishScene', scene: 's_fahrt' });
      geh(standplatz('p:schaufenster')); tu({ t: 'Act', was: 'schild' }); return;
    case 'm14.fahrt':
      geh(radOrt(s)); tu({ t: 'Bike', tun: 'nehmen' }); geh(standplatz('p:halt'));
      tu({ t: 'RideTram', nach: 'suedstrand' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm14.nico': geh(standplatz('n:nico')); tu({ t: 'Meet', npc: 'nico' }); tu({ t: 'FinishScene', scene: 's14_nico' }); return;
    case 'm14.wette': geh(standplatz('n:nico_pier')); tu({ t: 'FinishScene', scene: 's14_ziel' }); return;
    case 'm15.fahrt': geh(standplatz('p:halt_pier')); tu({ t: 'RideTram', nach: 'nordmarkt' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm15.buchen': geh(standplatz('p:markthalle')); tu({ t: 'Act', was: 'buchen' }); return;
    case 'm15.stand': geh(standplatz('p:marktstand')); tu({ t: 'Act', was: 'stand' }); tu({ t: 'FinishScene', scene: 's15_mo' }); return;
    case 'm16.besucher': geh(standplatz('n:else')); tu({ t: 'Meet', npc: 'else' }); geh(standplatz('n:levin')); tu({ t: 'Meet', npc: 'levin' }); return;
    case 'm16.sortiment': geh(standplatz('p:marktstand')); tu({ t: 'Assign', was: 'm16', wahl: ['001', '007'] }); return;
    case 'm17.umschlag':
      geh(standplatz('p:halt_nord')); tu({ t: 'RideTram', nach: 'kiezstrasse' }); tu({ t: 'FinishScene', scene: 's_fahrt' });
      geh(standplatz('p:schaufenster')); tu({ t: 'Act', was: 'umschlag' }); tu({ t: 'FinishScene', scene: 's17_benno' }); return;
    case 'm17.termin': tu({ t: 'Assign', was: 'm17', wahl: ['do'] }); return;
    case 'm18.fahrt':
      geh(standplatz('p:halt')); tu({ t: 'RideTram', nach: 'nordmarkt' }); tu({ t: 'FinishScene', scene: 's_fahrt' });
      geh(standplatz('p:halt_nord')); tu({ t: 'RideTram', nach: 'speicherbogen' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm18.juna': geh(standplatz('n:juna')); tu({ t: 'Meet', npc: 'juna' }); tu({ t: 'FinishScene', scene: 's18_juna' }); return;
    case 'm18.foto': tu({ t: 'Assign', was: 'm18', wahl: ['fluegel'] }); return;
    case 'm19.fahrt': geh(standplatz('p:halt_bogen')); tu({ t: 'RideTram', nach: 'glasviertel' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm19.rika': geh(standplatz('n:rika')); tu({ t: 'Meet', npc: 'rika' }); tu({ t: 'FinishScene', scene: 's19_rika' }); return;
    case 'm19.pruefen': tu({ t: 'Assign', was: 'm19', wahl: ['ja', 'nein', 'nein'] }); return;
    case 'm20.heim':
      geh(standplatz('p:halt_glas')); tu({ t: 'RideTram', nach: 'nordmarkt' }); tu({ t: 'FinishScene', scene: 's_fahrt' });
      geh(standplatz('p:halt_nord')); tu({ t: 'RideTram', nach: 'kiezstrasse' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm20.klingeln':
      geh(standplatz('n:else_hof')); tu({ t: 'Meet', npc: 'else' }); geh(standplatz('n:benno')); tu({ t: 'Meet', npc: 'benno' });
      geh(standplatz('n:mo_hof')); tu({ t: 'Meet', npc: 'mo' }); return;
    case 'm21.versammlung': geh(standplatz('n:benno')); tu({ t: 'Meet', npc: 'benno' }); tu({ t: 'FinishScene', scene: 's21_benno' }); return;
    case 'm21.wahl': tu({ t: 'Assign', was: 'm21', wahl: [o.haus ?? 'genossenschaft'] }); tu({ t: 'FinishScene', scene: 's21_wahl' }); return;
    case 'm22.fahrt':
      geh(standplatz('p:halt')); tu({ t: 'RideTram', nach: 'nordmarkt' }); tu({ t: 'FinishScene', scene: 's_fahrt' });
      geh(standplatz('p:halt_nord')); tu({ t: 'RideTram', nach: 'werftkai' }); tu({ t: 'FinishScene', scene: 's_fahrt' }); geh(s.player.pos); return;
    case 'm22.ede': geh(standplatz('n:ede')); tu({ t: 'Meet', npc: 'ede' }); return;
    case 'm22.foto': tu({ t: 'Act', was: 'foto' }); tu({ t: 'FinishScene', scene: 's22_ede' }); return;
    case 'frei': return;
  }
}

/** Neues Spiel, gespielt bis der genannte Schritt erreicht ist (Szenen sind dann beendet). */
export function spieleBis(ziel: StepId, o?: Lauf): { s: GameState; w: WeltDouble };
export function spieleBis<W extends WorldQuery>(ziel: StepId, o: Lauf, welt: W): { s: GameState; w: W };
export function spieleBis(ziel: StepId, o: Lauf = {}, welt?: WorldQuery): { s: GameState; w: WorldQuery } {
  const w = welt ?? weltDouble();
  const s = SIM.newGame(o.seed ?? 7, 'test');
  o.nach?.(s);
  let wache = 0; const ids = { n: 0 };
  while (schrittIndex(s.mission.step) < schrittIndex(ziel)) {
    const vorher = s.mission.step;
    spieleSchritt(s, w, o, ids);
    if (s.mission.step === vorher) throw new Error(`Durchlauf hängt im Schritt ${vorher}`);
    if (++wache > SCHRITT_FOLGE.length * 2) throw new Error('Durchlauf endet nicht');
  }
  return { s, w };
}

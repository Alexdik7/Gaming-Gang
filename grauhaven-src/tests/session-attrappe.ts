/**
 * Kleine Attrappen-Simulation und -Welt für die Tests von Speicher und Sitzung.
 * Sie hält sich an den Vertrag (SimApi, World), kennt aber nur wenige Befehle – genug, um Geld, Besitz,
 * Quittungen, Doppel-Eingaben, Zonenwechsel und die Uhr zu prüfen. Die echte Simulation liegt in src/domain/sim.ts.
 */
import type { SimApi, World } from '../src/app/contracts';
import type { CmdResult, Command, GameEvent, GameState, Vec3, WorldQuery } from '../src/domain/types';
import { GAME_MIN_PER_SEC, SCHEMA_VERSION, WORLD_ID } from '../src/domain/types';

export const HOF_X = 10;   // x ≥ 10 ist „hof“, davor „strasse“

export function neuerZustand(seed = 1, slotId = 'slot1'): GameState {
  return {
    schemaVersion: SCHEMA_VERSION,
    worldId: WORLD_ID,
    slotId,
    mode: 'einzel',
    revision: 0,
    seed,
    clock: { day: 1, minute: 17 * 60 + 20, total: 0 },
    weather: 'regen',
    player: { pos: { x: 0, y: 0, z: 0 }, yaw: 0, safe: { x: 0, y: 0, z: 0 }, zone: 'strasse', look: null, origin: null },
    camera: 'ich',
    cent: 0,
    inventory: {},
    pots: [],
    mission: { current: 'M01', step: 'm01.brief', done: [], hofWeg: null },
    flags: {},
    contacts: [{ id: 'benno', bekannt: true, stamm: false }],
    messages: [{ id: 'msg:paula:1', von: 'paula', kontakt: 'paula', text: 'Das sind die Zeichen von Wilhelm.', day: 1, minute: 1050, gelesen: false }],
    orders: [{ id: 'order:benno-001', von: 'benno', item: 'muster001', menge: 1, preisCent: 1300, ort: 'hof', status: 'aktiv' }],
    receipts: [],
    seenCommands: [],
    album: [],
    phone: { freigeschaltet: true, apps: ['chat'] },
    today: { start: 0, einnahmen: 0, ausgaben: 0, uebergaben: 0 },
    stats: { schritte: 0, spielSek: 0 },
    settings: { musik: 0.6, stimmen: 1, umgebung: 0.8, untertitel: true, wenigerBewegung: false, testmodus: false },
  };
}

export interface AttrappenSim extends SimApi {
  /** Zahl der Aufrufe von apply (auch abgelehnte) */
  applies: number;
  /** Reihenfolge der angewendeten Befehle (Typ) */
  log: string[];
  /** IDs aller gesehenen Befehle */
  ids: string[];
}

function bucht(s: GameState, id: string, cent: number, text: string, ev: GameEvent[]): void {
  s.receipts.push({ id, cent, text, day: s.clock.day, minute: s.clock.minute });
  s.cent += cent;
  if (cent >= 0) s.today.einnahmen += cent; else s.today.ausgaben -= cent;
  ev.push({ t: 'money', delta: cent, total: s.cent, receipt: id });
}

export function createAttrappenSim(): AttrappenSim {
  const nein = (reason: CmdResult['reason'], hint: string): CmdResult => ({ ok: false, reason, hint, events: [] });

  const sim: AttrappenSim = {
    applies: 0,
    log: [],
    ids: [],

    newGame: (seed, slotId) => neuerZustand(seed, slotId),

    apply(s: GameState, cmd: Command, _world: WorldQuery): CmdResult {
      sim.applies++;
      sim.ids.push(cmd.id);
      if (s.seenCommands.includes(cmd.id)) return { ok: true, repeated: true, events: [] };
      const ev: GameEvent[] = [];
      switch (cmd.t) {
        case 'OpenEnvelope': {
          if (s.receipts.some(r => r.id === 'rcpt:m01:umschlag')) return { ok: true, repeated: true, events: [] };
          bucht(s, 'rcpt:m01:umschlag', 8000, 'Umschlag von Wilhelm', ev);
          s.inventory.schluessel = 1;
          s.inventory.brief = 1;
          ev.push({ t: 'item', item: 'schluessel', delta: 1 }, { t: 'letter' });
          s.mission.step = 'm01.dach';
          ev.push({ t: 'step', step: 'm01.dach', mission: 'M01' });
          break;
        }
        case 'PackSample': {
          if ((s.inventory.muster001 ?? 0) > 0) return nein('schon_erledigt', 'Das Muster ist schon gepackt.');
          s.inventory.muster001 = 1;
          ev.push({ t: 'item', item: 'muster001', delta: 1 });
          break;
        }
        case 'DeliverSample': {
          if (s.receipts.some(r => r.id === 'rcpt:order:benno-001')) return { ok: true, repeated: true, events: [] };
          if ((s.inventory.muster001 ?? 0) < 1) return nein('fehlt', 'Du hast kein Muster dabei.');
          s.inventory.muster001 = (s.inventory.muster001 ?? 0) - 1;
          ev.push({ t: 'item', item: 'muster001', delta: -1 });
          bucht(s, 'rcpt:order:benno-001', 1300, 'Muster 001 an Benno', ev);
          s.today.uebergaben++;
          const o = s.orders.find(x => x.id === cmd.order);
          if (o) o.status = 'erledigt';
          s.mission.step = 'frei';
          ev.push({ t: 'delivered', order: cmd.order, cent: 1300, npc: 'benno' }, { t: 'step', step: 'frei', mission: null });
          break;
        }
        case 'BuyItem': {
          if (s.cent < 800) return nein('kein_geld', 'Dafür reicht dein Geld nicht.');
          const n = s.receipts.filter(r => r.id.startsWith('rcpt:shop:topf:')).length + 1;
          bucht(s, `rcpt:shop:topf:${n}`, -800, 'Topf', ev);
          s.inventory.topf = (s.inventory.topf ?? 0) + 1;
          ev.push({ t: 'bought', item: 'topf', cent: 800 });
          break;
        }
        case 'SetCamera':
          s.camera = cmd.choice;
          ev.push({ t: 'camera', choice: cmd.choice });
          break;
        case 'SetSetting':
          (s.settings as Record<string, number | boolean>)[cmd.key] = cmd.value;
          break;
        case 'Talk':
          ev.push({ t: 'line', sprecher: cmd.npc, text: 'Moin.', key: `talk:${cmd.npc}` });
          break;
        case 'ReadMessage': {
          const m = s.messages.find(x => x.id === cmd.msg);
          if (!m) return nein('unbekannt', 'Diese Nachricht gibt es nicht.');
          if (!m.gelesen && m.id === 'msg:paula:1' && s.mission.step === 'm04.paula') {
            s.mission.step = 'm05.glocke';
            ev.push({ t: 'step', step: 'm05.glocke', mission: 'M05' });
          }
          m.gelesen = true;
          break;
        }
        case 'Sleep':
          s.clock.day++;
          ev.push({ t: 'day', day: s.clock.day, report: { ...s.today, ende: s.cent } });
          break;
        default:
          return nein('unbekannt', 'Das geht hier nicht.');
      }
      sim.log.push(cmd.t);
      s.seenCommands.push(cmd.id);
      if (s.seenCommands.length > 200) s.seenCommands.shift();
      return { ok: true, events: ev };
    },

    tick(s, world, dt, move, _moveYaw, paused) {
      const ev: GameEvent[] = [];
      if (move && (move.x !== 0 || move.z !== 0)) {
        const v = move.sprint ? 5 : 2.5;
        s.player.pos = world.move(s.player.pos, move.x * v * dt, move.z * v * dt, s);
        s.stats.schritte++;
      }
      const zone = world.zoneAt(s.player.pos);
      if (zone !== s.player.zone) {
        ev.push({ t: 'zone', zone, from: s.player.zone });
        s.player.zone = zone;
      }
      if (!paused) {
        s.clock.total += dt * GAME_MIN_PER_SEC;
        s.stats.spielSek += dt;
      }
      return ev;
    },

    targets: () => [],
    waypoint: () => null,
    goal: s => ({ mission: s.mission.current ?? 'frei', titel: 'Probe', text: 'Probe' }),

    validate(raw) {
      const s = raw as Partial<GameState> | null;
      if (typeof s !== 'object' || s === null) return { ok: false, fehler: 'Kein Objekt.' };
      if (s.schemaVersion !== SCHEMA_VERSION) return { ok: false, fehler: `Version ${String(s.schemaVersion)} statt ${SCHEMA_VERSION}.` };
      if (!Number.isInteger(s.cent)) return { ok: false, fehler: 'Geld ist keine ganze Zahl.' };
      if (!s.player || typeof s.player.pos?.x !== 'number') return { ok: false, fehler: 'Position fehlt.' };
      if (!Array.isArray(s.receipts) || !Array.isArray(s.seenCommands)) return { ok: false, fehler: 'Buchungen fehlen.' };
      const summe = s.receipts.reduce((a, r) => a + r.cent, 0);
      if (summe !== s.cent) return { ok: false, fehler: 'Geld passt nicht zu den Buchungen.' };
      return { ok: true, state: s as GameState };
    },
  };
  return sim;
}

export function createAttrappenWelt(): World {
  const zoneAt = (p: Vec3) => (p.x >= HOF_X ? 'hof' : 'strasse');
  return {
    zoneAt,
    npcPos: () => null,
    pointPos: () => null,
    lineOfSight: () => true,
    move: (from, dx, dz) => ({ x: from.x + dx, y: from.y, z: from.z + dz }),
    doorOpen: () => true,
    groundAt: () => 0,
    castCamera: () => 1,
    segmentClear: () => true,
    route: (_a, b) => [b],
    routeLength: (a, b) => Math.hypot(b.x - a.x, b.z - a.z),
    matAt: () => 'gehweg',
  };
}

/** Wartet, bis alle anstehenden Mikroaufgaben und Zeitgeber mit 0 ms gelaufen sind. */
export function atem(ms = 0): Promise<void> {
  return new Promise(ok => setTimeout(ok, ms));
}

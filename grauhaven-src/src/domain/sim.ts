/**
 * SIMULATION der Etappen 1 und 2 (Missionen M01–M22). Rein: kein DOM, kein Three, kein Date.now, kein Math.random.
 * Zeit kommt nur aus state.clock, Zufall nur aus state.seed. Jede Änderung läuft über apply() oder tick().
 * apply() prüft zuerst alles und ändert erst danach – bei einer Ablehnung bleibt der Zustand unberührt.
 */
import type {
  CmdResult, Command, CommandBody, GameEvent, GameState, ItemId, MissionId, MoveInput, NpcId, PhoneApp, Reason,
  SceneId, StepId, Target, Vec3, Waypoint, WorldQuery, IconId, TargetAction, TargetKind, HofWeg, StopId, AssignId, HausWahl,
} from './types';
import { SCHEMA_VERSION, STEP, WORLD_ID } from './types';
import type { GoalInfo, SimApi } from '../app/contracts';
import { FLAG_DACH_OFFEN } from './tueren';
import { DOORS, NAV_NODES, POINTS, VIERTEL_ZONE, ZONES, haltBei, shopOpenAt, viertelNr } from '../world/layout';
import { buchbar, buche } from './geld';
import {
  FLAG, GEH_TEMPO, MAX_GESEHEN, REICHWEITE_KALLE, REICHWEITE_OBJEKT, REICHWEITE_PERSON, SCHRITTE_JE_2_MIN, SCHRITT_LAENGE,
  SPRINT_TEMPO, START_MINUTE, TUER_ABSTAND, WECK_MINUTE, abstand, augen, hat, inReichweite, quittung, szeneOffen, zahl,
  BAHN_MINUTEN, HALT_NAH, RAD, WETTE, radModus, radOrt,
} from './regeln';
import { validate } from './pruefung';
import { MISSIONEN, SCHRITTE, ZIEL_SONDER, missionVon, schrittIndex } from '../content/missionen';
import { FLORA, ROEMISCH, neueToepfe, topfPunkt } from '../content/flora';
import { AUFTRAG_BENNO, QUITTUNG, SHOP, neuerAuftragBenno } from '../content/shop';
import { KONTAKTE } from '../content/kontakte';
import { istHerkunft } from '../content/herkunft';
import { pruefeLook } from '../content/editor';
import { FINISH, HALTE, HINWEIS, NACHRICHTEN, RAENGE, SZENEN_IDS, ZEILEN, ZIEL_TEXT, gespraech, istRedner, linieZwischen } from '../content/texte';
import { pruefeAufgabe } from '../content/aufgaben';
import type { NachrichtDef, NachrichtId, ZeilenKey } from '../content/texte';

/* ------------------------------ Bausteine ------------------------------ */

const nein = (reason: Reason, hint: string): CmdResult => ({ ok: false, reason, hint, events: [] });
const ja = (events: GameEvent[]): CmdResult => ({ ok: true, events });
/** Schon erledigt (gleiche Befehls-ID oder gleiche Quittung): kein zweiter Effekt. */
const schon = (): CmdResult => ({ ok: true, repeated: true, events: [] });

/** Geldbetrag als Text, ohne Fließkomma: 1300 → „13,00 €“. */
export function euroText(cent: number): string {
  const c = Math.abs(Math.trunc(cent));
  return `${cent < 0 ? '−' : ''}${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')} €`;
}

const idx = (step: StepId): number => schrittIndex(step);
const fertig = (s: GameState, m: MissionId): boolean => s.mission.done.includes(m);
const istSzene = (x: unknown): x is SceneId => typeof x === 'string' && (SZENEN_IDS as readonly string[]).includes(x);
const punkt = (world: WorldQuery, id: string): Vec3 | null => world.pointPos(id) ?? POINTS[id] ?? null;
const kopie = (p: Vec3): Vec3 => ({ x: p.x, y: p.y, z: p.z });

function gib(s: GameState, item: ItemId, delta: number, ev: GameEvent[]): void {
  const n = hat(s, item) + delta;
  if (n > 0) s.inventory[item] = n; else delete s.inventory[item];
  ev.push({ t: 'item', item, delta });
}

function setzeSchritt(s: GameState, step: StepId, ev: GameEvent[]): void {
  s.mission.step = step;
  s.mission.current = missionVon(step);
  ev.push({ t: 'step', step, mission: s.mission.current });
}

function schliesseAb(s: GameState, m: MissionId, ev: GameEvent[]): void {
  if (!s.mission.done.includes(m)) s.mission.done.push(m);
  ev.push({ t: 'missionDone', mission: m });
}

function sende(s: GameState, id: NachrichtId, gelesen: boolean, ev: GameEvent[]): void {
  if (s.messages.some(m => m.id === id)) return;
  const d: NachrichtDef = NACHRICHTEN[id];
  s.messages.push({
    id: d.id, von: d.von, kontakt: d.kontakt, text: d.text, day: s.clock.day, minute: s.clock.minute, gelesen,
    ...(d.order ? { order: d.order } : {}), ...(d.fotos ? { fotos: [...d.fotos] } : {}),
  });
  ev.push({ t: 'message', msg: d.id, kontakt: d.kontakt });
}

function kenne(s: GameState, npc: NpcId, ev: GameEvent[]): void {
  let c = s.contacts.find(k => k.id === npc);
  if (!c) { c = { id: npc, bekannt: false, stamm: false }; s.contacts.push(c); }
  if (!c.bekannt) { c.bekannt = true; ev.push({ t: 'contact', npc }); }
}

function schalteApp(s: GameState, app: PhoneApp, ev: GameEvent[]): void {
  if (s.phone.apps.includes(app)) return;
  s.phone.apps.push(app);
  ev.push({ t: 'phone', app });
}

function zeile(key: ZeilenKey): GameEvent {
  const z = ZEILEN[key];
  return { t: 'line', sprecher: z.sprecher as NpcId | 'du', text: z.text, key };
}

/** Solange die Bahn fährt oder eine Szene läuft, geht nichts anderes. */
function sperre(s: GameState): CmdResult | null {
  if (s.mission.step === 'm01.bahn') return nein('falscher_schritt', HINWEIS.bahn);
  if (szeneOffen(s)) return nein('falscher_schritt', HINWEIS.mussWarten);
  return null;
}

/** Ablehnung „noch zu früh“ mit dem, was zuerst dran ist. */
function zuFrueh(s: GameState, eigener?: string): CmdResult {
  return nein('falscher_schritt', eigener ?? HINWEIS.schrittVorher(SCHRITTE[s.mission.step].weg));
}

function nah(s: GameState, world: WorldQuery, id: string, hint: string): CmdResult | null {
  const p = punkt(world, id);
  if (!p) return nein('unbekannt', HINWEIS.unbekannt);
  return inReichweite(s.player.pos, p, REICHWEITE_OBJEKT) ? null : nein('zu_weit', hint);
}

/** Person in Reichweite und zu sehen? Liefert sonst den passenden Ablehnungsgrund. */
function beiPerson(s: GameState, world: WorldQuery, npc: NpcId, weit: string, sicht: string): CmdResult | null {
  const p = world.npcPos(npc, s);
  if (!p) return nein('fehlt', HINWEIS.personFehlt(KONTAKTE[npc].name));
  if (npc === 'kalle') {
    // Kalle sitzt hoch am Fenster oder auf dem Dach: größere Reichweite, auch nach oben. Sicht wird nicht verlangt
    // (Fensterrahmen und Dachkante lägen sonst dazwischen) – wie beim Blickfolgen zählt nur die Nähe.
    const dy = p.y - s.player.pos.y;
    return dy < -0.6 || dy > 3.4 || abstand(s.player.pos, p) > REICHWEITE_KALLE ? nein('zu_weit', weit) : null;
  }
  if (!inReichweite(s.player.pos, p, REICHWEITE_PERSON)) return nein('zu_weit', weit);
  if (!world.lineOfSight(augen(s.player.pos), { x: p.x, y: p.y + 1.5, z: p.z })) return nein('keine_sicht', sicht);
  return null;
}

const bennoAuftrag = (s: GameState) => s.orders.find(o => o.id === AUFTRAG_BENNO.id) ?? null;
/** Das Muster fehlt, obwohl M06 es noch braucht (M05 fertig, M06 offen). */
const musterFehlt = (s: GameState): boolean => fertig(s, 'M05') && !fertig(s, 'M06') && hat(s, 'muster001') < 1;

/* ------------------------- Etappe 2: Rad und Bahn ------------------------- */

const istInnen = (zone: string): boolean => ZONES.some(z => z.id === zone && z.innen);
/** Haltestelle des Stadtteils, in dem ein Punkt liegt. */
const halteVon = (p: Vec3): StopId => haltBei(p.x);
const HALT_PUNKT: Record<StopId, { schild: string; ankunft: string }> = {
  kiezstrasse: { schild: 'p:halt', ankunft: 'p:start' }, nordmarkt: { schild: 'p:halt_nord', ankunft: 'p:ankunft_nord' },
  werftkai: { schild: 'p:halt_werft', ankunft: 'p:ankunft_werft' }, speicherbogen: { schild: 'p:halt_bogen', ankunft: 'p:ankunft_bogen' },
  suedstrand: { schild: 'p:halt_strand', ankunft: 'p:ankunft_strand' }, rummelpier: { schild: 'p:halt_pier', ankunft: 'p:ankunft_pier' },
  glasviertel: { schild: 'p:halt_glas', ankunft: 'p:ankunft_glas' },
};
const radDabei = (s: GameState): boolean => { const m = radModus(s); return m === 'schiebt' || m === 'faehrt'; };
function setzeRad(s: GameState, mode: 'steht' | 'schiebt' | 'faehrt', ev: GameEvent[]): void {
  s.flags[FLAG.rad] = mode; s.flags[FLAG.radTempo] = 0;
  ev.push({ t: 'bike', mode });
}
/** Stellt das Rad rechts neben die Figur. */
function parkeRad(s: GameState, ev: GameEvent[]): void {
  const p = s.player.pos, y = s.player.yaw;
  s.flags[FLAG.radX] = p.x + Math.cos(y) * RAD.seite; s.flags[FLAG.radY] = p.y; s.flags[FLAG.radZ] = p.z + Math.sin(y) * RAD.seite; s.flags[FLAG.radYaw] = y;
  setzeRad(s, 'steht', ev);
}
function einmal(s: GameState, flag: string, text: string, ev: GameEvent[]): void {
  if (s.flags[flag]) return;
  s.flags[flag] = true; ev.push({ t: 'hint', text, key: flag });
}

/* ------------------------------ Neues Spiel ------------------------------ */

function newGame(seed: number, slotId: string): GameState {
  const start = kopie(POINTS['p:start']);
  return {
    schemaVersion: SCHEMA_VERSION, worldId: WORLD_ID, slotId, mode: 'einzel', revision: 0,
    seed: (Number.isFinite(seed) ? Math.trunc(seed) : 0) >>> 0,
    clock: { day: 1, minute: START_MINUTE, total: 0 },
    weather: 'regen',
    player: { pos: start, yaw: 0, safe: kopie(start), zone: 'strasse', look: null, origin: null },
    camera: 'ich',
    cent: 0,
    inventory: { broetchen: 1 },
    pots: neueToepfe(),
    mission: { current: 'M01', step: 'm01.bahn', done: [], hofWeg: null },
    flags: { [FLAG.uhr]: false, [FLAG.uhrRest]: 0, [FLAG.szene]: 's01_bahn' },
    contacts: [
      { id: 'mo', bekannt: false, stamm: false }, { id: 'paula', bekannt: false, stamm: false }, { id: 'benno', bekannt: false, stamm: false },
    ],
    messages: [], orders: [], receipts: [], seenCommands: [], album: [],
    // Das Handy bleibt bis zum Ende von M03 in der Tasche; diese Apps sind dann sofort da.
    phone: { freigeschaltet: false, apps: ['ziele', 'rucksack', 'einstellungen'] },
    today: { start: 0, einnahmen: 0, ausgaben: 0, uebergaben: 0 },
    stats: { schritte: 0, spielSek: 0 },
    settings: { musik: 0.7, stimmen: 1, umgebung: 0.8, untertitel: true, wenigerBewegung: false, testmodus: false },
  };
}

/* -------------------------------- Befehle -------------------------------- */

function apply(s: GameState, cmd: Command, world: WorldQuery): CmdResult {
  if (!cmd || typeof cmd !== 'object' || typeof cmd.id !== 'string' || cmd.id.length < 1 || cmd.id.length > 96 || typeof cmd.t !== 'string') {
    return nein('ungueltig', HINWEIS.befehlKaputt);
  }
  if (cmd.worldId !== undefined && cmd.worldId !== s.worldId) return nein('ungueltig', HINWEIS.andereWelt);
  if (s.seenCommands.includes(cmd.id)) return schon();
  const r = fuehreAus(s, cmd, world);
  if (r.ok && !r.repeated) {
    s.seenCommands.push(cmd.id);
    if (s.seenCommands.length > MAX_GESEHEN) s.seenCommands.splice(0, s.seenCommands.length - MAX_GESEHEN);
    s.revision += 1;
  }
  return r;
}

function fuehreAus(s: GameState, c: CommandBody, w: WorldQuery): CmdResult {
  switch (c.t) {
    case 'FinishScene': return finishScene(s, c.scene);
    case 'OpenEnvelope': return openEnvelope(s, w);
    case 'OpenAtticDoor': return openAtticDoor(s, w);
    case 'ConfirmCharacter': return confirmCharacter(s, w, c.look, c.origin);
    case 'OpenWindow': return openWindow(s, w);
    case 'FollowGaze': return followGaze(s, w);
    case 'OpenDoorForMo': return openDoorForMo(s, w);
    case 'ExaminePot': return examinePot(s, w, c.pot);
    case 'PhotographPot': return photographPot(s, w, c.pot);
    case 'ReadMessage': return readMessage(s, c.msg);
    case 'PickBell': return pickBell(s, w, c.pot);
    case 'PackSample': return packSample(s, w, c.box, c.aroma);
    case 'ReplaceSample': return replaceSample(s, w);
    case 'AcceptOrder': return acceptOrder(s, c.order);
    case 'DeliverSample': return deliverSample(s, w, c.order);
    case 'BuyItem': return buyItem(s, w, c.item);
    case 'Talk': return talk(s, w, c.npc);
    case 'Sleep': return sleep(s, w);
    case 'MeetMira': return meetMira(s, w);
    case 'Bike': return bike(s, w, c.tun);
    case 'RideTram': return rideTram(s, w, c.nach);
    case 'MeetElse': return meetElse(s, w);
    case 'HangFrame': return hangFrame(s, w);
    case 'OpenPanel': return openPanel(s, w);
    case 'TurnPhoto': return turnPhoto(s, w);
    case 'ChooseFinish': return chooseFinish(s, c.farbe);
    case 'AcceptAnchorKey': return acceptAnchorKey(s, w);
    case 'Assign': return assign(s, w, c.was, c.wahl);
    case 'Meet': return meet(s, w, c.npc);
    case 'Act': return act(s, w, c.was);
    case 'SetCamera': return setCamera(s, c.choice);
    case 'SetSetting': return setSetting(s, c.key, c.value);
    default: return nein('unbekannt', HINWEIS.unbekannt);
  }
}

function finishScene(s: GameState, scene: SceneId): CmdResult {
  if (!istSzene(scene)) return nein('unbekannt', HINWEIS.szeneUnbekannt);
  const offen = szeneOffen(s);
  const ev: GameEvent[] = [];
  switch (scene) {
    case 's01_bahn': {
      if (s.mission.step !== 'm01.bahn') return schon();
      // Steuerung frei: die Figur steht an der Haltestelle und schaut nach Norden zum Haus.
      const start = kopie(POINTS['p:start']);
      s.player.pos = start; s.player.safe = kopie(start); s.player.yaw = 0; s.player.zone = 'strasse';
      s.flags[FLAG.szene] = '';
      setzeSchritt(s, 'm01.haustuer', ev);
      return ja(ev);
    }
    case 's03_kalle': {
      if (offen !== 's03_kalle') return idx(s.mission.step) >= idx('m03.blick') ? schon() : nein('falscher_schritt', HINWEIS.szeneNochNicht);
      s.flags[FLAG.szene] = '';
      return ja(ev);
    }
    case 's03_mo': {
      if (offen !== 's03_mo') return fertig(s, 'M03') ? schon() : nein('falscher_schritt', HINWEIS.szeneNochNicht);
      s.flags[FLAG.szene] = '';
      // Ende M03: Mo ist Kontakt, das Handy ist frei, die Uhr läuft, der Regen hört auf.
      kenne(s, 'mo', ev);
      sende(s, 'msg:mo:1', true, ev);
      s.phone.freigeschaltet = true;
      ev.push({ t: 'phone', app: 'freigeschaltet' });
      schalteApp(s, 'chat', ev); schalteApp(s, 'kontakte', ev);
      s.flags[FLAG.uhr] = true; s.flags[FLAG.uhrRest] = 0;
      s.weather = 'klar';
      schliesseAb(s, 'M03', ev);
      setzeSchritt(s, 'm04.toepfe', ev);
      return ja(ev);
    }
    case 's06_benno': {
      if (offen !== 's06_benno') return fertig(s, 'M06') ? schon() : nein('falscher_schritt', HINWEIS.szeneNochNicht);
      s.flags[FLAG.szene] = '';
      return ja(ev);
    }
    default: {
      // Etappe 2: Die Wirkung steht schon im Zustand, die Szene gibt nur die Steuerung zurück.
      if (offen !== scene) return offen === '' ? schon() : nein('falscher_schritt', HINWEIS.szeneNochNicht);
      s.flags[FLAG.szene] = '';
      return ja(ev);
    }
  }
}

function openEnvelope(s: GameState, w: WorldQuery): CmdResult {
  if (quittung(s, QUITTUNG.umschlag.id)) return schon();
  const g = sperre(s); if (g) return g;
  if (idx(s.mission.step) < idx('m01.brief')) return zuFrueh(s);
  if (s.mission.step !== 'm01.brief') return nein('schon_erledigt', HINWEIS.umschlagWeg);
  const n = nah(s, w, 'p:briefkasten', HINWEIS.briefkastenWeit); if (n) return n;
  if (buchbar(s, QUITTUNG.umschlag.id, QUITTUNG.umschlag.cent)) return nein('schon_erledigt', HINWEIS.umschlagWeg);
  const ev: GameEvent[] = [];
  const b = buche(s, QUITTUNG.umschlag.id, QUITTUNG.umschlag.cent, QUITTUNG.umschlag.text, true);
  if (!b.ok) return nein('schon_erledigt', HINWEIS.umschlagWeg);
  ev.push(b.event);
  gib(s, 'schluessel', 1, ev);
  gib(s, 'brief', 1, ev);
  s.flags[FLAG.brief] = true;
  ev.push({ t: 'letter' });
  ev.push(zeile('m01.wilhelm.schluessel'));
  setzeSchritt(s, 'm01.dach', ev);
  return ja(ev);
}

function openAtticDoor(s: GameState, w: WorldQuery): CmdResult {
  if (s.flags[FLAG_DACH_OFFEN]) return schon();
  const g = sperre(s); if (g) return g;
  if (s.mission.step !== 'm01.dach') return hat(s, 'schluessel') < 1 ? nein('fehlt', HINWEIS.schluesselFehlt) : zuFrueh(s);
  const n = nah(s, w, 'p:dachtuer', HINWEIS.dachtuerWeit); if (n) return n;
  if (hat(s, 'schluessel') < 1) return nein('fehlt', HINWEIS.schluesselFehlt);
  const ev: GameEvent[] = [];
  s.flags[FLAG_DACH_OFFEN] = true;
  ev.push({ t: 'door', door: 'tuer:dach', open: true });
  ev.push({ t: 'hint', text: HINWEIS.wohnrecht, key: 'wohnrecht' });
  schliesseAb(s, 'M01', ev);
  setzeSchritt(s, 'm02.spiegel', ev);
  return ja(ev);
}

function confirmCharacter(s: GameState, w: WorldQuery, look: unknown, origin: unknown): CmdResult {
  const g = sperre(s); if (g) return g;
  if (idx(s.mission.step) < idx('m02.spiegel')) return zuFrueh(s);
  const l = pruefeLook(look);
  if (!l.ok) return nein('ungueltig', HINWEIS.lookUngueltig(l.fehler));
  if (!istHerkunft(origin)) return nein('ungueltig', HINWEIS.herkunftUnbekannt);
  const erste = s.mission.step === 'm02.spiegel';
  // Später am Spiegel: nur das Aussehen ändert sich, die Vergangenheit steht fest.
  if (!erste && origin !== s.player.origin) return nein('ungueltig', HINWEIS.herkunftFest);
  if (!erste && !fertig(s, 'M03')) return nein('falscher_schritt', HINWEIS.editorSpaeter);
  const n = nah(s, w, 'p:spiegel', HINWEIS.spiegelWeit); if (n) return n;
  const ev: GameEvent[] = [];
  s.player.look = l.look;
  ev.push({ t: 'character' });
  if (erste) {
    s.player.origin = origin;
    ev.push(zeile('m02.du.blick'));
    schliesseAb(s, 'M02', ev);
    setzeSchritt(s, 'm03.fenster', ev);
  }
  return ja(ev);
}

function openWindow(s: GameState, w: WorldQuery): CmdResult {
  if (s.flags[FLAG.fenster]) return schon();
  const g = sperre(s); if (g) return g;
  if (s.mission.step !== 'm03.fenster') return zuFrueh(s);
  const n = nah(s, w, 'p:fenster', HINWEIS.fensterWeit); if (n) return n;
  const ev: GameEvent[] = [];
  s.flags[FLAG.fenster] = true;
  ev.push({ t: 'window' });
  // Kalle holt sich das halbe Brötchen von der Fensterbank.
  if (hat(s, 'broetchen') > 0) gib(s, 'broetchen', -hat(s, 'broetchen'), ev);
  setzeSchritt(s, 'm03.blick', ev);
  s.flags[FLAG.szene] = 's03_kalle';
  ev.push({ t: 'scene', scene: 's03_kalle' });
  return ja(ev);
}

function followGaze(s: GameState, w: WorldQuery): CmdResult {
  if (idx(s.mission.step) > idx('m03.blick')) return schon();
  const g = sperre(s); if (g) return g;
  if (s.mission.step !== 'm03.blick') return zuFrueh(s);
  // Kalle sitzt auf dem offenen Fensterflügel. Sicht wird hier nicht verlangt (Fensterrahmen), nur die Nähe.
  const p = w.npcPos('kalle', s) ?? punkt(w, 'n:kalle_fluegel');
  if (!p || abstand(s.player.pos, p) > REICHWEITE_KALLE || Math.abs(p.y - s.player.pos.y) > 3.4) return nein('zu_weit', HINWEIS.kalleWeit);
  const ev: GameEvent[] = [];
  setzeSchritt(s, 'm03.tuer', ev);
  ev.push({ t: 'door', door: 'tuer:dach', open: false });
  ev.push({ t: 'hint', text: HINWEIS.klopfen, key: 'klopfen' });
  return ja(ev);
}

function openDoorForMo(s: GameState, w: WorldQuery): CmdResult {
  if (szeneOffen(s) === 's03_mo' || fertig(s, 'M03')) return schon();
  const g = sperre(s); if (g) return g;
  if (s.mission.step !== 'm03.tuer') return zuFrueh(s);
  const n = nah(s, w, 'p:dachtuer', HINWEIS.tuerWeit); if (n) return n;
  // Der Schritt endet hier (die Tür ist wieder passierbar). M03 selbst schließt erst mit dem Ende der Szene ab.
  s.mission.step = 'm04.toepfe';
  s.flags[FLAG.szene] = 's03_mo';
  return ja([{ t: 'door', door: 'tuer:dach', open: true }, { t: 'scene', scene: 's03_mo' }]);
}

function examinePot(s: GameState, w: WorldQuery, pot: string): CmdResult {
  const p = s.pots.find(x => x.id === pot);
  const ort = topfPunkt(pot);
  if (!p || !ort) return nein('unbekannt', HINWEIS.topfUnbekannt);
  const g = sperre(s); if (g) return g;
  if (idx(s.mission.step) < idx('m04.toepfe')) return zuFrueh(s, idx(s.mission.step) >= idx('m03.fenster') ? HINWEIS.topfNochNicht : undefined);
  if (p.untersucht) return schon();
  if (s.mission.step !== 'm04.toepfe') return nein('falscher_schritt', HINWEIS.toepfeSpaeter);
  const n = nah(s, w, ort, HINWEIS.topfWeit); if (n) return n;
  const ev: GameEvent[] = [];
  const erster = !s.pots.some(x => x.untersucht);
  p.untersucht = true;
  if (erster) {
    // Mo schickt Paulas Kontakt; Paula meldet sich mit der Bitte um die Bodenzeichen.
    sende(s, 'msg:mo:2', false, ev);
    kenne(s, 'paula', ev);
    sende(s, 'msg:du:1', true, ev);
    sende(s, 'msg:paula:1', false, ev);
    ev.push({ t: 'hint', text: HINWEIS.kontaktPaula, key: 'kontaktPaula' });
  }
  return ja(ev);
}

function photographPot(s: GameState, w: WorldQuery, pot: string): CmdResult {
  const p = s.pots.find(x => x.id === pot);
  const ort = topfPunkt(pot);
  if (!p || !ort) return nein('unbekannt', HINWEIS.topfUnbekannt);
  if (p.fotografiert) return schon();
  const g = sperre(s); if (g) return g;
  if (idx(s.mission.step) < idx('m04.toepfe')) return zuFrueh(s, idx(s.mission.step) >= idx('m03.fenster') ? HINWEIS.topfNochNicht : undefined);
  if (s.mission.step !== 'm04.toepfe') return nein('schon_erledigt', HINWEIS.fotosFertig);
  if (!p.untersucht) return nein('fehlt', HINWEIS.erstUntersuchen);
  const n = nah(s, w, ort, HINWEIS.topfWeit); if (n) return n;
  const ev: GameEvent[] = [];
  p.fotografiert = true;
  const zahlFotos = s.pots.filter(x => x.fotografiert).length;
  const eintrag = `foto:${p.id}`;
  if (!s.album.some(a => a.id === eintrag)) s.album.push({ id: eintrag, art: 'foto', titel: `Bodenzeichen ${ROEMISCH[p.zeichen]}`, day: s.clock.day });
  schalteApp(s, 'album', ev);
  ev.push({ t: 'photo', pot: p.id, n: zahlFotos });
  ev.push({ t: 'album', entry: eintrag });
  if (zahlFotos >= s.pots.length) {
    sende(s, 'msg:du:2', true, ev);
    sende(s, 'msg:paula:2', false, ev);
    ev.push({ t: 'hint', text: HINWEIS.fotosGesendet, key: 'fotosGesendet' });
    setzeSchritt(s, 'm04.paula', ev);
  }
  return ja(ev);
}

function readMessage(s: GameState, msg: string): CmdResult {
  const g = sperre(s); if (g) return g;
  if (!s.phone.freigeschaltet) return nein('falscher_schritt', HINWEIS.handyZu);
  const m = s.messages.find(x => x.id === msg);
  if (!m) return nein('unbekannt', HINWEIS.nachrichtUnbekannt);
  const schluss = m.id === 'msg:paula:2' && s.mission.step === 'm04.paula';
  if (m.gelesen && !schluss) return schon();
  const ev: GameEvent[] = [];
  m.gelesen = true;
  if (schluss) {
    const eintrag = 'flora:001';
    if (!s.album.some(a => a.id === eintrag)) s.album.push({ id: eintrag, art: 'flora', titel: `Lexikon 001 · ${FLORA['001'].name}`, day: s.clock.day });
    ev.push({ t: 'album', entry: eintrag });
    ev.push({ t: 'hint', text: HINWEIS.lexikon, key: 'lexikon' });
    schliesseAb(s, 'M04', ev);
    setzeSchritt(s, 'm05.glocke', ev);
    if (s.player.origin === 'rueckkehrer') sende(s, 'msg:mo:rueckkehrer', false, ev);
  }
  return ja(ev);
}

function pickBell(s: GameState, w: WorldQuery, pot: string): CmdResult {
  const p = s.pots.find(x => x.id === pot);
  const ort = topfPunkt(pot);
  if (!p || !ort) return nein('unbekannt', HINWEIS.topfUnbekannt);
  if (p.gepflueckt) return schon();
  const g = sperre(s); if (g) return g;
  if (idx(s.mission.step) < idx('m05.glocke')) return zuFrueh(s, idx(s.mission.step) >= idx('m04.toepfe') ? HINWEIS.glockeNochNicht : undefined);
  if (p.stage !== 3) return nein('nicht_reif', HINWEIS.nichtReif(FLORA[p.flora].stufen[p.stage - 1]));
  if (s.mission.step !== 'm05.glocke') return nein('schon_erledigt', HINWEIS.glockeSchon);
  const n = nah(s, w, ort, HINWEIS.topfWeit); if (n) return n;
  const ev: GameEvent[] = [];
  p.gepflueckt = true;
  gib(s, 'glocke001', 1, ev);
  setzeSchritt(s, 'm05.tisch', ev);
  return ja(ev);
}

function packSample(s: GameState, w: WorldQuery, box: unknown, aroma: unknown): CmdResult {
  const g = sperre(s); if (g) return g;
  if (box !== 'original') return nein('ungueltig', HINWEIS.schachtelGesperrt);
  if (aroma !== 'ohne') return nein('ungueltig', HINWEIS.aromaGesperrt);
  if (fertig(s, 'M05')) return nein('schon_erledigt', HINWEIS.musterSchon);   // M05 ist kein Geldgenerator
  if (s.mission.step === 'm05.glocke') return nein('fehlt', HINWEIS.glockeFehlt);
  if (s.mission.step !== 'm05.tisch') return zuFrueh(s, idx(s.mission.step) >= idx('m04.toepfe') ? HINWEIS.packenNochNicht : undefined);
  const n = nah(s, w, 'p:tisch', HINWEIS.tischWeit); if (n) return n;
  if (hat(s, 'glocke001') < 1) return nein('fehlt', HINWEIS.glockeFehlt);
  const ev: GameEvent[] = [];
  gib(s, 'glocke001', -1, ev);
  gib(s, 'muster001', 1, ev);
  ev.push(zeile('m05.mo.kern'));
  schliesseAb(s, 'M05', ev);
  // Benno schreibt: Der Auftrag liegt mit festem Preis im Handy.
  if (!bennoAuftrag(s)) s.orders.push(neuerAuftragBenno());
  s.flags[FLAG.preisFest] = true;
  ev.push({ t: 'order', order: AUFTRAG_BENNO.id, status: 'angeboten' });
  kenne(s, 'benno', ev);
  sende(s, 'msg:benno:1', false, ev);
  schalteApp(s, 'auftraege', ev);
  ev.push({ t: 'hint', text: HINWEIS.bennoSchreibt, key: 'bennoSchreibt' });
  setzeSchritt(s, 'm06.auftrag', ev);
  return ja(ev);
}

function replaceSample(s: GameState, w: WorldQuery): CmdResult {
  const g = sperre(s); if (g) return g;
  if (fertig(s, 'M06')) return nein('schon_erledigt', HINWEIS.ersatzVorbei);
  if (!fertig(s, 'M05')) return zuFrueh(s, idx(s.mission.step) >= idx('m05.glocke') ? HINWEIS.ersatzZuFrueh : undefined);
  if (hat(s, 'muster001') >= 1) return nein('schon_erledigt', HINWEIS.ersatzNichtNoetig);
  const n = nah(s, w, 'p:tisch', HINWEIS.tischWeit); if (n) return n;
  const ev: GameEvent[] = [];
  gib(s, 'muster001', 1, ev);
  s.flags[FLAG.ersatz] = zahl(s, FLAG.ersatz) + 1;
  ev.push({ t: 'hint', text: HINWEIS.ersatz, key: 'ersatz' });
  return ja(ev);
}

/** Über welchen Weg kam die Figur in den Hof? */
function hofWegAus(von: unknown): HofWeg { return von === 'laden' ? 'laden' : 'gasse'; }

function acceptOrder(s: GameState, order: string): CmdResult {
  const g = sperre(s); if (g) return g;
  const o = s.orders.find(x => x.id === order);
  if (!o) return s.orders.length === 0 ? zuFrueh(s, idx(s.mission.step) >= idx('m05.glocke') ? HINWEIS.auftragNochNicht : undefined) : nein('unbekannt', HINWEIS.auftragUnbekannt);
  if (o.status !== 'angeboten') return schon();
  if (!s.phone.freigeschaltet) return nein('falscher_schritt', HINWEIS.handyZu);
  const ev: GameEvent[] = [];
  o.status = 'aktiv';   // der Preis steht seit dem Angebot fest und ändert sich nicht mehr
  ev.push({ t: 'order', order: o.id, status: 'aktiv' });
  for (const m of s.messages) if (m.order === o.id) m.gelesen = true;
  if (s.mission.step === 'm06.auftrag') {
    if (s.player.zone === 'hof') {
      s.mission.hofWeg = hofWegAus(s.flags[FLAG.vorZone]);
      setzeSchritt(s, 'm06.benno', ev);
    } else setzeSchritt(s, 'm06.hof', ev);
  }
  return ja(ev);
}

/**
 * M06 als EINE Änderung (Baubuch): aktiver Auftrag, Benno als Absender, ≤ 1,6 m, freie Sicht, Muster da, keine Quittung.
 * Erst wenn alles stimmt: Muster −1, +1300, Auftrag erledigt, Stammkunde, M06 fertig, Quittung. Sonst ändert sich nichts.
 */
function deliverSample(s: GameState, w: WorldQuery, order: string): CmdResult {
  const o = s.orders.find(x => x.id === order);
  if (!o) return s.orders.length === 0 ? zuFrueh(s, idx(s.mission.step) >= idx('m05.glocke') ? HINWEIS.auftragNochNicht : undefined) : nein('unbekannt', HINWEIS.auftragUnbekannt);
  const beleg = `rcpt:${o.id}`;
  if (quittung(s, beleg) || o.status === 'erledigt') return schon();
  const g = sperre(s); if (g) return g;
  if (o.status !== 'aktiv') return nein('falscher_schritt', HINWEIS.auftragErstAnnehmen);
  const n = beiPerson(s, w, o.von, HINWEIS.bennoWeit, HINWEIS.bennoSicht); if (n) return n;
  if (hat(s, o.item) < o.menge) return nein('fehlt', HINWEIS.musterFehlt);
  if (buchbar(s, beleg, o.preisCent)) return nein('ungueltig', HINWEIS.auftragErledigt);
  // Ab hier kann nichts mehr scheitern.
  const ev: GameEvent[] = [];
  gib(s, o.item, -o.menge, ev);
  const b = buche(s, beleg, o.preisCent, AUFTRAG_BENNO.quittungText);
  if (b.ok) ev.push(b.event);
  s.today.uebergaben += 1;
  o.status = 'erledigt';
  ev.push({ t: 'delivered', order: o.id, cent: o.preisCent, npc: o.von });
  ev.push({ t: 'order', order: o.id, status: 'erledigt' });
  kenne(s, o.von, ev);
  const c = s.contacts.find(k => k.id === o.von);
  if (c && !c.stamm) { c.stamm = true; ev.push({ t: 'contact', npc: o.von }); }
  if (s.mission.hofWeg === null) s.mission.hofWeg = hofWegAus(s.flags[FLAG.vorZone]);
  sende(s, 'msg:benno:2', true, ev);
  if (s.player.origin === 'kiezkind') sende(s, 'msg:benno:3', true, ev);
  sende(s, 'msg:mo:rad', false, ev);
  if (s.player.origin === 'unternehmer' && !s.flags[FLAG.kassenbon]) { s.flags[FLAG.kassenbon] = true; sende(s, 'msg:mo:unternehmer', false, ev); }
  schliesseAb(s, 'M06', ev);
  setzeSchritt(s, 'm07.mira', ev);
  s.flags[FLAG.szene] = 's06_benno';
  ev.push({ t: 'scene', scene: 's06_benno' });
  return ja(ev);
}

function buyItem(s: GameState, w: WorldQuery, item: string): CmdResult {
  const g = sperre(s); if (g) return g;
  const a = Object.prototype.hasOwnProperty.call(SHOP, item) ? SHOP[item as keyof typeof SHOP] : null;
  if (!a) return nein('unbekannt', HINWEIS.artikelUnbekannt);
  if (!shopOpenAt(s.clock.minute)) return nein('geschlossen', HINWEIS.ladenZuKasse);
  const n = nah(s, w, 'p:kasse', HINWEIS.kasseWeit); if (n) return n;
  if (s.cent < a.cent) return nein('kein_geld', HINWEIS.keinGeld(euroText(a.cent), euroText(s.cent)));
  const nr = zahl(s, FLAG.topfKaeufe) + 1;
  const beleg = `${QUITTUNG.topf.prefix}${nr}`;
  if (buchbar(s, beleg, -a.cent)) return nein('ungueltig', HINWEIS.unbekannt);
  const ev: GameEvent[] = [];
  const b = buche(s, beleg, -a.cent, QUITTUNG.topf.text);
  if (b.ok) ev.push(b.event);
  s.flags[FLAG.topfKaeufe] = nr;
  gib(s, a.item, 1, ev);
  ev.push({ t: 'bought', item: a.id, cent: a.cent });
  return ja(ev);
}

function talk(s: GameState, w: WorldQuery, npc: NpcId): CmdResult {
  const g = sperre(s); if (g) return g;
  if (!istRedner(npc)) return nein('unbekannt', HINWEIS.personStumm);
  if (npc === 'mo' && s.mission.step === 'm03.tuer') return nein('falscher_schritt', HINWEIS.moKlopft);
  const name = KONTAKTE[npc].name;
  const n = beiPerson(s, w, npc, HINWEIS.personWeit(name), HINWEIS.personSicht(name)); if (n) return n;
  const merker = `rede_${npc}`;
  const mal = zahl(s, merker);
  const lage = npc !== 'kalle' && musterFehlt(s) && bennoAuftrag(s)?.status === 'aktiv' ? 'kein_muster' : s.mission.step;
  // Mit welcher Zeile das Gespräch beginnt, hängt am Seed; danach wechseln sich die Zeilen ab.
  const z = gespraech(npc, lage, mal + (s.seed % 7));
  s.flags[merker] = mal + 1;
  return ja([{ t: 'line', sprecher: z.sprecher, text: z.text, key: `rede.${npc}.${lage}.${mal}` }]);
}

/* ------------------------ Etappe 2 Teil 1: Befehle ------------------------ */

function meetMira(s: GameState, w: WorldQuery): CmdResult {
  const g = sperre(s); if (g) return g;
  if (idx(s.mission.step) > idx('m07.mira')) return schon();
  if (s.mission.step !== 'm07.mira') return nein('falscher_schritt', HINWEIS.miraNochNicht);
  const n = beiPerson(s, w, 'mira', HINWEIS.miraWeit, HINWEIS.miraSicht); if (n) return n;
  const ev: GameEvent[] = [];
  kenne(s, 'mira', ev);
  const p = punkt(w, 'p:rad_werkstatt') ?? s.player.pos;
  s.flags[FLAG.radX] = p.x; s.flags[FLAG.radY] = p.y; s.flags[FLAG.radZ] = p.z; s.flags[FLAG.radYaw] = Math.PI / 2;
  setzeRad(s, 'steht', ev);
  setzeSchritt(s, 'm07.rad', ev);
  s.flags[FLAG.szene] = 's07_mira'; ev.push({ t: 'scene', scene: 's07_mira' });
  return ja(ev);
}

function bike(s: GameState, w: WorldQuery, tun: unknown): CmdResult {
  const g = sperre(s); if (g) return g;
  const m = radModus(s);
  if (m === '') return nein('fehlt', HINWEIS.radKeins);
  const ev: GameEvent[] = [];
  switch (tun) {
    case 'nehmen': {
      if (m !== 'steht') return nein('schon_erledigt', HINWEIS.radSchon);
      const o = radOrt(s);
      if (Math.abs(o.y - s.player.pos.y) > 1.2 || abstand(s.player.pos, o) > RAD.greif) return nein('zu_weit', HINWEIS.radWeit);
      if (istInnen(w.zoneAt(s.player.pos))) return nein('zu_weit', HINWEIS.radDrinnen);
      setzeRad(s, 'schiebt', ev);
      einmal(s, FLAG.erklaertAuf, HINWEIS.radAufsteigen, ev);
      return ja(ev);
    }
    case 'auf': {
      if (m === 'faehrt') return schon();
      if (m !== 'schiebt') return nein('fehlt', HINWEIS.radNichtDabei);
      setzeRad(s, 'faehrt', ev);
      einmal(s, FLAG.erklaertBremse, HINWEIS.radBremsen, ev);
      return ja(ev);
    }
    case 'ab': {
      if (m === 'schiebt') return schon();
      if (m !== 'faehrt') return nein('fehlt', HINWEIS.radNichtDabei);
      setzeRad(s, 'schiebt', ev);
      einmal(s, FLAG.erklaertAb, HINWEIS.radAbstellen, ev);
      return ja(ev);
    }
    case 'abstellen': {
      if (m === 'steht') return schon();
      parkeRad(s, ev);
      ev.push({ t: 'hint', text: HINWEIS.radSteht, key: 'rad.steht' });
      return ja(ev);
    }
    default: return nein('ungueltig', HINWEIS.befehlKaputt);
  }
}

function rideTram(s: GameState, w: WorldQuery, nach: unknown): CmdResult {
  const g = sperre(s); if (g) return g;
  if (typeof nach !== 'string' || !Object.prototype.hasOwnProperty.call(HALT_PUNKT, nach)) return nein('unbekannt', HINWEIS.bahnUnbekannt);
  const zielHalt = nach as StopId;
  if (idx(s.mission.step) < idx('m08.fahrt')) return nein('falscher_schritt', HINWEIS.bahnNochNicht);
  if (s.mission.step === 'm14.wette') return nein('falscher_schritt', HINWEIS.bahnWette);
  const von = halteVon(s.player.pos);
  if (von === zielHalt) return nein('schon_erledigt', HINWEIS.bahnHier);
  // Die Strecken zu Werftkai, Speicherbogen und Südstrand werden mit Kapitel 2 frei (nach den Aufträgen mit Mo).
  if (zielHalt !== 'kiezstrasse' && zielHalt !== 'nordmarkt' && idx(s.mission.step) < idx('m12.fahrt')) return nein('falscher_schritt', HINWEIS.bahnSpaeter);
  if (zielHalt === 'glasviertel' && idx(s.mission.step) < idx('m19.fahrt')) return nein('falscher_schritt', HINWEIS.bahnGlas);
  if (!linieZwischen(von, zielHalt)) return nein('ungueltig', HINWEIS.bahnLinie);
  const schild = punkt(w, HALT_PUNKT[von].schild), ziel = punkt(w, HALT_PUNKT[zielHalt].ankunft);
  if (!schild || !ziel) return nein('unbekannt', HINWEIS.unbekannt);
  if (Math.abs(s.player.pos.y) > 1 || abstand(s.player.pos, schild) > HALT_NAH + 2) return nein('zu_weit', HINWEIS.bahnWeit);
  const ev: GameEvent[] = [];
  // Das Rad kommt mit, wenn du es in der Hand hast; ein abgestelltes Rad bleibt, wo es steht.
  if (radModus(s) === 'faehrt') setzeRad(s, 'schiebt', ev);
  s.player.pos = kopie(ziel); s.player.safe = kopie(ziel); s.player.yaw = 0;
  if (s.flags[FLAG.uhr] === true) { s.clock.minute = (s.clock.minute + BAHN_MINUTEN) % 1440; s.clock.total += BAHN_MINUTEN; }
  ev.push({ t: 'tram', von, nach: zielHalt });
  s.flags[FLAG.szene] = 's_fahrt'; ev.push({ t: 'scene', scene: 's_fahrt' });
  return ja(ev);
}

function meetElse(s: GameState, w: WorldQuery): CmdResult {
  const g = sperre(s); if (g) return g;
  if (idx(s.mission.step) > idx('m08.else')) return schon();
  if (s.mission.step !== 'm08.else') return nein('falscher_schritt', HINWEIS.elseNochNicht);
  const n = beiPerson(s, w, 'else', HINWEIS.elseWeit, HINWEIS.elseSicht); if (n) return n;
  const ev: GameEvent[] = [];
  kenne(s, 'else', ev);
  gib(s, 'rahmen', 1, ev);
  setzeSchritt(s, 'm08.cafe', ev);
  s.flags[FLAG.szene] = 's08_else'; ev.push({ t: 'scene', scene: 's08_else' });
  return ja(ev);
}

function hangFrame(s: GameState, w: WorldQuery): CmdResult {
  if (quittung(s, QUITTUNG.rahmen.id)) return schon();
  const g = sperre(s); if (g) return g;
  if (s.mission.step !== 'm08.cafe') return idx(s.mission.step) > idx('m08.cafe') ? schon() : zuFrueh(s, HINWEIS.rahmenFehlt);
  const n = nah(s, w, 'p:fotowand', HINWEIS.cafeWeit); if (n) return n;
  if (hat(s, 'rahmen') < 1) return nein('fehlt', HINWEIS.rahmenFehlt);
  if (buchbar(s, QUITTUNG.rahmen.id, QUITTUNG.rahmen.cent)) return nein('ungueltig', HINWEIS.rahmenSchon);
  const ev: GameEvent[] = [];
  gib(s, 'rahmen', -1, ev);
  const b = buche(s, QUITTUNG.rahmen.id, QUITTUNG.rahmen.cent, QUITTUNG.rahmen.text);
  if (b.ok) ev.push(b.event);
  s.flags[FLAG.rahmen] = true;
  sende(s, 'msg:else:1', false, ev);
  schliesseAb(s, 'M08', ev);
  setzeSchritt(s, 'm09.heim', ev);
  return ja(ev);
}

function openPanel(s: GameState, w: WorldQuery): CmdResult {
  if (s.flags[FLAG.fach] === true) return schon();
  const g = sperre(s); if (g) return g;
  if (s.mission.step !== 'm09.verkleidung') return nein('falscher_schritt', HINWEIS.verkleidungNochNicht);
  const n = nah(s, w, 'p:verkleidung', HINWEIS.verkleidungWeit); if (n) return n;
  const ev: GameEvent[] = [];
  s.flags[FLAG.fach] = true; ev.push({ t: 'panel' });
  setzeSchritt(s, 'm09.foto', ev);
  return ja(ev);
}

function turnPhoto(s: GameState, w: WorldQuery): CmdResult {
  if (fertig(s, 'M09')) return schon();
  const g = sperre(s); if (g) return g;
  if (s.mission.step !== 'm09.foto') return nein('falscher_schritt', HINWEIS.fotoNochNicht);
  const n = nah(s, w, 'p:verkleidung', HINWEIS.verkleidungWeit); if (n) return n;
  const ev: GameEvent[] = [];
  gib(s, 'gruenderfoto', 1, ev);
  ev.push(zeile('m09.du.kern'));
  sende(s, 'msg:mo:foto', false, ev);
  schliesseAb(s, 'M09', ev);
  setzeSchritt(s, 'm10.benno', ev);
  return ja(ev);
}

function chooseFinish(s: GameState, farbe: unknown): CmdResult {
  if (typeof farbe !== 'string' || !Object.prototype.hasOwnProperty.call(FINISH, farbe)) return nein('unbekannt', HINWEIS.finishUnbekannt);
  const g = sperre(s); if (g) return g;
  if (!fertig(s, 'M09')) return nein('falscher_schritt', HINWEIS.finishNochNicht);
  if (s.player.zone !== 'wohnung') return nein('zu_weit', HINWEIS.verkleidungWeit);
  s.flags[FLAG.wand] = farbe;
  return ja([{ t: 'finish', farbe: farbe as keyof typeof FINISH }]);
}

function acceptAnchorKey(s: GameState, w: WorldQuery): CmdResult {
  if (hat(s, 'ankerschluessel') > 0 || fertig(s, 'M10')) return schon();
  const g = sperre(s); if (g) return g;
  if (s.mission.step !== 'm10.benno') return nein('falscher_schritt', HINWEIS.ankerNochNicht);
  const n = beiPerson(s, w, 'benno', HINWEIS.bennoWeit, HINWEIS.bennoSicht); if (n) return n;
  if (hat(s, 'gruenderfoto') < 1) return nein('fehlt', HINWEIS.fotoFehlt);
  const ev: GameEvent[] = [];
  gib(s, 'ankerschluessel', 1, ev);
  s.flags[FLAG.rang] = 2; ev.push({ t: 'rank', rang: 2, titel: RAENGE[1] });
  schliesseAb(s, 'M10', ev);
  setzeSchritt(s, 'm11.mo', ev);
  sende(s, 'msg:mo:hof', false, ev);
  s.flags[FLAG.szene] = 's10_benno'; ev.push({ t: 'scene', scene: 's10_benno' });
  return ja(ev);
}

/* ------------------------ Etappe 2 Teil 2: Befehle ------------------------ */

/** Erstes Ansprechen in M11–M16: Mo im Hof, Benno (Quittungen), Emre, Yara, Nico, die zwei Besucher am Markt. */
function meet(s: GameState, w: WorldQuery, npc: unknown): CmdResult {
  const g = sperre(s); if (g) return g;
  if (npc !== 'mo' && npc !== 'benno' && npc !== 'emre' && npc !== 'yara' && npc !== 'nico' && npc !== 'else' && npc !== 'levin' && npc !== 'juna' && npc !== 'rika' && npc !== 'ede') return nein('unbekannt', HINWEIS.personStumm);
  if (idx(s.mission.step) >= idx('m17.umschlag') || npc === 'juna' || npc === 'rika' || npc === 'ede') return meet3(s, w, npc);
  const st = s.mission.step; const name = KONTAKTE[npc].name; const ev: GameEvent[] = [];
  /** null = du bist dran und stehst davor; sonst der Grund, warum es (noch) nicht geht */
  const dran = (soll: StepId, frueh?: string): CmdResult | null => {
    if (st !== soll) return idx(st) > idx(soll) ? schon() : zuFrueh(s, frueh);
    return beiPerson(s, w, npc, HINWEIS.personWeit(name), HINWEIS.personSicht(name));
  };
  const szene = (id: SceneId): void => { s.flags[FLAG.szene] = id; ev.push({ t: 'scene', scene: id }); };
  switch (npc) {
    case 'mo': {
      const d = dran('m11.mo', HINWEIS.moNochNicht); if (d) return d;
      setzeSchritt(s, 'm11.plan', ev); ev.push(zeile('m11.mo.los'));
      return ja(ev);
    }
    case 'benno': {
      const d = dran('m11.quittung', HINWEIS.quittungFrueh); if (d) return d;
      if (buchbar(s, QUITTUNG.muster2.id, QUITTUNG.muster2.cent)) return schon();
      const b = buche(s, QUITTUNG.muster2.id, QUITTUNG.muster2.cent, QUITTUNG.muster2.text);
      if (b.ok) ev.push(b.event);
      s.flags[FLAG.lehrling] = true;
      sende(s, 'msg:mo:werft', false, ev);
      schliesseAb(s, 'M11', ev); setzeSchritt(s, 'm12.fahrt', ev); szene('s11_mo');
      return ja(ev);
    }
    case 'emre': {
      const d = dran('m12.emre'); if (d) return d;
      kenne(s, 'emre', ev); setzeSchritt(s, 'm12.karten', ev); szene('s12_emre');
      return ja(ev);
    }
    case 'yara': {
      const d = dran('m13.yara'); if (d) return d;
      kenne(s, 'yara', ev); setzeSchritt(s, 'm13.farbe', ev); szene('s13_yara');
      return ja(ev);
    }
    case 'nico': {
      const d = dran('m14.nico'); if (d) return d;
      kenne(s, 'nico', ev);
      s.flags[FLAG.nicoX] = POINTS['p:wette_start']!.x + WETTE.vorsprung; s.flags[FLAG.wetteT] = 0;
      setzeSchritt(s, 'm14.wette', ev); szene('s14_nico');
      return ja(ev);
    }
    default: {
      const bit = npc === 'else' ? 1 : 2; const bisher = zahl(s, FLAG.wunsch);
      if (st !== 'm16.besucher') return idx(st) > idx('m16.besucher') ? schon() : zuFrueh(s);
      if (bisher & bit) return nein('schon_erledigt', HINWEIS.wunschSchon(name));
      const n = beiPerson(s, w, npc, HINWEIS.personWeit(name), HINWEIS.personSicht(name)); if (n) return n;
      kenne(s, npc, ev);
      s.flags[FLAG.wunsch] = bisher | bit;
      ev.push(zeile(npc === 'else' ? 'm16.else.wunsch' : 'm16.levin.wunsch'));
      if ((bisher | bit) === 3) setzeSchritt(s, 'm16.sortiment', ev);
      return ja(ev);
    }
  }
}

/* ------------------------ Etappe 2 Teil 3: Befehle ------------------------ */

const HAUS_WAHL: readonly HausWahl[] = ['benno', 'eigen', 'falkenberg', 'genossenschaft'];
const istHaus = (v: unknown): v is HausWahl => typeof v === 'string' && (HAUS_WAHL as readonly string[]).includes(v);
const ZUSAGE_BIT: Partial<Record<NpcId, number>> = { else: 1, benno: 2, mo: 4 };

/** Erstes Ansprechen in M17–M22: Juna, Rika, die drei Zusagen im Hof, Benno zur Versammlung, Ede. */
function meet3(s: GameState, w: WorldQuery, npc: NpcId): CmdResult {
  const st = s.mission.step; const name = KONTAKTE[npc].name; const ev: GameEvent[] = [];
  const bei = (): CmdResult | null => beiPerson(s, w, npc, HINWEIS.personWeit(name), HINWEIS.personSicht(name));
  const dran = (soll: StepId): CmdResult | null => (st !== soll ? (idx(st) > idx(soll) ? schon() : zuFrueh(s)) : bei());
  const szene = (id: SceneId): void => { s.flags[FLAG.szene] = id; ev.push({ t: 'scene', scene: id }); };
  if (st === 'm20.klingeln') {
    const bit = ZUSAGE_BIT[npc]; if (!bit) return zuFrueh(s);
    const bisher = zahl(s, FLAG.zusage);
    if (bisher & bit) return nein('schon_erledigt', HINWEIS.zusageSchon(name));
    const n = bei(); if (n) return n;
    s.flags[FLAG.zusage] = bisher | bit;
    if (npc === 'else') { ev.push(zeile('m20.else.kern')); ev.push(zeile('m20.else.zusage')); }
    else if (npc === 'benno') { ev.push(zeile('m20.benno.zusage')); if (s.player.origin === 'kiezkind') ev.push(zeile('m20.benno.kiezkind')); }
    else ev.push(zeile('m20.mo.zusage'));
    if ((bisher | bit) === 7) {
      s.flags[FLAG.mieterrat] = true; ev.push(zeile('m20.du.rat'));
      schliesseAb(s, 'M20', ev); setzeSchritt(s, 'm21.versammlung', ev);
    }
    return ja(ev);
  }
  switch (npc) {
    case 'juna': {
      const d = dran('m18.juna'); if (d) return d;
      setzeSchritt(s, 'm18.foto', ev); szene('s18_juna');
      return ja(ev);
    }
    case 'rika': {
      const d = dran('m19.rika'); if (d) return d;
      kenne(s, 'rika', ev); setzeSchritt(s, 'm19.pruefen', ev); szene('s19_rika');
      return ja(ev);
    }
    case 'benno': {
      const d = dran('m21.versammlung'); if (d) return d;
      setzeSchritt(s, 'm21.wahl', ev); szene('s21_benno');
      return ja(ev);
    }
    case 'ede': {
      const d = dran('m22.ede'); if (d) return d;
      kenne(s, 'ede', ev); setzeSchritt(s, 'm22.foto', ev); ev.push(zeile('m22.ede.1'));
      return ja(ev);
    }
    default: return idx(st) >= idx('m17.umschlag') ? schon() : zuFrueh(s);
  }
}

/** Antworten auf die Aufgaben von Teil 3: Termin (M17), Fotovergleich (M18), Exposé (M19), Hauswahl (M21). */
function assign3(s: GameState, was: 'm17' | 'm18' | 'm19' | 'm21', antwort: string[], ev: GameEvent[]): void {
  if (was === 'm17') {
    s.flags[FLAG.termin] = antwort[0]!; s.flags[FLAG.akte] = true;
    sende(s, 'msg:benno:akte', false, ev); sende(s, 'msg:else:juna', false, ev);
    schliesseAb(s, 'M17', ev); setzeSchritt(s, 'm18.fahrt', ev); ev.push(zeile('m17.du.termin')); ev.push(zeile('m17.benno.akte'));
  } else if (was === 'm18') {
    s.flags[FLAG.fotovergleich] = true; kenne(s, 'juna', ev);
    sende(s, 'msg:juna:foto', false, ev); sende(s, 'msg:benno:buero', false, ev);
    schliesseAb(s, 'M18', ev); setzeSchritt(s, 'm19.fahrt', ev); ev.push(zeile('m18.juna.kern')); ev.push(zeile('m18.juna.danke'));
  } else if (was === 'm19') {
    s.flags[FLAG.angebote] = true;
    sende(s, 'msg:rika:angebote', false, ev); sende(s, 'msg:else:hof', false, ev);
    schliesseAb(s, 'M19', ev); setzeSchritt(s, 'm20.heim', ev); ev.push(zeile('m19.rika.angebote')); ev.push(zeile('m19.du.angebote'));
  } else {
    const wahl = antwort[0] as HausWahl;
    s.flags[FLAG.haus] = wahl; s.flags[FLAG.wohnrecht] = true;
    if (wahl === 'eigen') s.flags[FLAG.mietkauf] = 0;
    sende(s, `msg:haus:${wahl}`, false, ev); sende(s, 'msg:emre:ede', false, ev);
    schliesseAb(s, 'M21', ev); setzeSchritt(s, 'm22.fahrt', ev);
    s.flags[FLAG.szene] = 's21_wahl'; ev.push({ t: 'scene', scene: 's21_wahl' });
  }
}

const AUFGABE_SCHRITT: Record<AssignId, StepId> = { m11: 'm11.plan', m12: 'm12.karten', m13: 'm13.farbe', m16: 'm16.sortiment', m17: 'm17.termin', m18: 'm18.foto', m19: 'm19.pruefen', m21: 'm21.wahl' };
const AUFGABE_BEI: Record<AssignId, NpcId | null> = { m11: 'mo', m12: 'emre', m13: 'yara', m16: null, m17: 'benno', m18: 'juna', m19: 'rika', m21: 'benno' };

/** Karten-Aufgaben (content/aufgaben.ts). Eine falsche Antwort ändert nichts und kostet nichts. */
function assign(s: GameState, w: WorldQuery, was: unknown, wahl: unknown): CmdResult {
  const g = sperre(s); if (g) return g;
  if (typeof was !== 'string' || !Object.prototype.hasOwnProperty.call(AUFGABE_SCHRITT, was)) return nein('unbekannt', HINWEIS.unbekannt);
  if (!Array.isArray(wahl) || wahl.length > 6 || wahl.some(x => typeof x !== 'string')) return nein('ungueltig', HINWEIS.unbekannt);
  const st = s.mission.step; const soll = AUFGABE_SCHRITT[was as AssignId];
  if (st !== soll) return idx(st) > idx(soll) ? schon() : zuFrueh(s);
  const wer = AUFGABE_BEI[was as AssignId];
  const n = wer ? beiPerson(s, w, wer, HINWEIS.personWeit(KONTAKTE[wer].name), HINWEIS.personSicht(KONTAKTE[wer].name)) : nah(s, w, 'p:marktstand', HINWEIS.standWeit);
  if (n) return n;
  const antwort = wahl as string[];
  const fehler = pruefeAufgabe(was as AssignId, antwort); if (fehler) return nein('ungueltig', fehler);
  const ev: GameEvent[] = [];
  if (was === 'm17' || was === 'm18' || was === 'm19' || was === 'm21') assign3(s, was, antwort, ev);
  else if (was === 'm11') {
    s.flags[FLAG.m11Du] = antwort[0] === 'du' ? 'mira' : 'haus';
    setzeSchritt(s, 'm11.liefern', ev); ev.push(zeile('m11.mo.ab'));
  } else if (was === 'm12') {
    s.flags[FLAG.plan] = true;
    sende(s, 'msg:emre:plan', false, ev); sende(s, 'msg:emre:yara', false, ev);
    schliesseAb(s, 'M12', ev); setzeSchritt(s, 'm13.fahrt', ev); ev.push(zeile('m12.emre.danke'));
  } else if (was === 'm13') {
    s.flags[FLAG.schildFarbe] = antwort[0]!;
    gib(s, 'schildentwurf', 1, ev);
    setzeSchritt(s, 'm13.schild', ev); ev.push(zeile('m13.yara.kern')); ev.push(zeile('m13.yara.entwurf'));
  } else {
    if (buchbar(s, QUITTUNG.auslage.id, QUITTUNG.auslage.cent)) return schon();
    const b = buche(s, QUITTUNG.auslage.id, QUITTUNG.auslage.cent, QUITTUNG.auslage.text);
    if (b.ok) ev.push(b.event);
    s.flags[FLAG.auslage] = [...antwort].sort().join('+'); s.flags[FLAG.bewertung] = true;
    sende(s, 'msg:yara:auslage', false, ev);
    sende(s, 'msg:benno:umschlag', false, ev);
    schliesseAb(s, 'M16', ev); setzeSchritt(s, 'm17.umschlag', ev); ev.push(zeile('m16.mo.fertig'));
  }
  return ja(ev);
}

/** Handgriffe ohne Auswahl: Muster abgeben (M11), Entwurf ans Schaufenster (M13), Probeschicht buchen und Stand besetzen (M15). */
function act(s: GameState, w: WorldQuery, was: unknown): CmdResult {
  const g = sperre(s); if (g) return g;
  const st = s.mission.step; const ev: GameEvent[] = [];
  const dran = (soll: StepId, frueh?: string): CmdResult | null => (st === soll ? null : idx(st) > idx(soll) ? schon() : zuFrueh(s, frueh));
  switch (was) {
    case 'liefern': {
      const d = dran('m11.liefern'); if (d) return d;
      const n = s.flags[FLAG.m11Du] === 'haus' ? nah(s, w, 'p:briefkasten', HINWEIS.liefernWeit) : beiPerson(s, w, 'mira', HINWEIS.liefernWeit, HINWEIS.personSicht('Mira'));
      if (n) return n;
      setzeSchritt(s, 'm11.quittung', ev); ev.push(zeile('m11.du.geliefert'));
      return ja(ev);
    }
    case 'schild': {
      if (s.flags[FLAG.schild] === true) return schon();
      const d = dran('m13.schild', HINWEIS.schildFehlt); if (d) return d;
      const n = nah(s, w, 'p:schaufenster', HINWEIS.schaufensterWeit); if (n) return n;
      if (hat(s, 'schildentwurf') < 1) return nein('fehlt', HINWEIS.schildFehlt);
      gib(s, 'schildentwurf', -1, ev);
      s.flags[FLAG.schild] = true; s.flags[FLAG.etiketten] = true;
      sende(s, 'msg:yara:schild', false, ev); sende(s, 'msg:yara:nico', false, ev);
      schliesseAb(s, 'M13', ev); setzeSchritt(s, 'm14.fahrt', ev); ev.push(zeile('m13.du.haengt'));
      return ja(ev);
    }
    case 'buchen': {
      const d = dran('m15.buchen', HINWEIS.buchenNochNicht); if (d) return d;
      const n = nah(s, w, 'p:markthalle', HINWEIS.marktamtWeit); if (n) return n;
      kenne(s, 'marktmeister', ev);
      s.flags[FLAG.stand] = 'gebucht';
      sende(s, 'msg:markt:1', false, ev);
      setzeSchritt(s, 'm15.stand', ev); ev.push(zeile('m15.du.gebucht'));
      return ja(ev);
    }
    case 'stand': {
      const d = dran('m15.stand'); if (d) return d;
      const n = nah(s, w, 'p:marktstand', HINWEIS.standWeit); if (n) return n;
      s.flags[FLAG.stand] = 'besetzt';
      s.flags[FLAG.rang] = 3; ev.push({ t: 'rank', rang: 3, titel: RAENGE[2] });
      schliesseAb(s, 'M15', ev); setzeSchritt(s, 'm16.besucher', ev);
      s.flags[FLAG.szene] = 's15_mo'; ev.push({ t: 'scene', scene: 's15_mo' });
      return ja(ev);
    }
    case 'umschlag': {
      const d = dran('m17.umschlag'); if (d) return d;
      const n = nah(s, w, 'p:schaufenster', HINWEIS.umschlagWeit); if (n) return n;
      setzeSchritt(s, 'm17.termin', ev);
      s.flags[FLAG.szene] = 's17_benno'; ev.push({ t: 'scene', scene: 's17_benno' });
      return ja(ev);
    }
    case 'foto': {
      const d = dran('m22.foto'); if (d) return d;
      const n = beiPerson(s, w, 'ede', HINWEIS.personWeit('Ede'), HINWEIS.personSicht('Ede')); if (n) return n;
      if (hat(s, 'gruenderfoto') < 1) return nein('fehlt', HINWEIS.fotoFehlt);
      s.flags[FLAG.werft] = true;
      s.flags[FLAG.rang] = 4; ev.push({ t: 'rank', rang: 4, titel: RAENGE[3] });
      sende(s, 'msg:ede:werft', false, ev);
      schliesseAb(s, 'M22', ev); setzeSchritt(s, 'frei', ev);
      s.flags[FLAG.szene] = 's22_ede'; ev.push({ t: 'scene', scene: 's22_ede' });
      return ja(ev);
    }
    default: return nein('unbekannt', HINWEIS.unbekannt);
  }
}

/** Nicos Wette: Er fährt den Radweg entlang; wer zuerst am Tor ist, gewinnt. Die Mission endet in beiden Fällen. */
function wetteTick(s: GameState, dt: number, ev: GameEvent[]): void {
  const ziel = POINTS['p:wette_ziel']!.x;
  // Nico wartet mit seinem Vorsprung, bis es wirklich losgeht – niemand verliert, während er noch aufsteigt.
  const los = zahl(s, FLAG.wetteT) > 0 || radModus(s) === 'faehrt' || s.player.pos.x > POINTS['p:wette_start']!.x + 4;
  const nx = zahl(s, FLAG.nicoX);
  if (los) {
    s.flags[FLAG.wetteT] = zahl(s, FLAG.wetteT) + dt;
    if (nx < ziel) s.flags[FLAG.nicoX] = Math.min(ziel, nx + WETTE.tempo * dt);
  }
  if (s.player.zone !== 'suedstrand' || s.player.pos.x < ziel - WETTE.nah) return;
  const sieg = zahl(s, FLAG.nicoX) < ziel;
  s.flags[FLAG.wette] = sieg ? 'sieg' : 'revanche';
  if (radModus(s) === 'faehrt') setzeRad(s, 'schiebt', ev);
  s.flags[FLAG.kurier] = true;
  sende(s, sieg ? 'msg:nico:sieg' : 'msg:nico:revanche', false, ev); sende(s, 'msg:mo:markt', false, ev);
  schliesseAb(s, 'M14', ev); setzeSchritt(s, 'm15.fahrt', ev);
  s.flags[FLAG.szene] = 's14_ziel'; ev.push({ t: 'scene', scene: 's14_ziel' });
}

function sleep(s: GameState, w: WorldQuery): CmdResult {
  const g = sperre(s); if (g) return g;
  if (!fertig(s, 'M03')) return nein('falscher_schritt', HINWEIS.schlafNochNicht);
  const n = nah(s, w, 'p:bett', HINWEIS.bettWeit); if (n) return n;
  const report = { ...s.today, ende: s.cent };
  const bis = (WECK_MINUTE - s.clock.minute + 1440) % 1440 || 1440;
  s.clock.day += 1;
  s.clock.minute = WECK_MINUTE;
  s.clock.total += bis;
  s.flags[FLAG.uhrRest] = 0;
  s.weather = 'klar';
  s.today = { start: s.cent, einnahmen: 0, ausgaben: 0, uebergaben: 0 };
  return ja([{ t: 'day', day: s.clock.day, report }]);
}

function setCamera(s: GameState, choice: unknown): CmdResult {
  if (choice !== 'schulter' && choice !== 'ich') return nein('ungueltig', HINWEIS.kameraUnbekannt);
  if (s.camera === choice) return schon();
  s.camera = choice;
  return ja([{ t: 'camera', choice }]);
}

function setSetting(s: GameState, key: unknown, value: unknown): CmdResult {
  if (typeof key !== 'string' || !Object.prototype.hasOwnProperty.call(s.settings, key)) return nein('unbekannt', HINWEIS.einstellung);
  const k = key as keyof GameState['settings'];
  const alt = s.settings[k];
  if (typeof alt === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) return nein('ungueltig', HINWEIS.einstellungWert);
  } else if (typeof value !== 'boolean') return nein('ungueltig', HINWEIS.einstellungWert);
  if (alt === value) return schon();
  (s.settings as Record<string, number | boolean>)[k] = value;
  return ja([]);
}

/* ------------------------------ Logikschritt ------------------------------ */

const DREH_TEMPO = 10;   // rad/s: so schnell dreht sich die Figur in die Laufrichtung
const WEG_REST = 'wegRest';

/** Dreht `von` um höchstens `max` auf dem kürzesten Weg nach `nach`. Ergebnis in (−π, π]. */
function dreh(von: number, nach: number, max: number): number {
  let d = (nach - von) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
  let y = von + Math.max(-max, Math.min(max, d));
  y %= 2 * Math.PI;
  if (y > Math.PI) y -= 2 * Math.PI; else if (y <= -Math.PI) y += 2 * Math.PI;
  return y;
}

/** Fester Boden (Geschoss oder Treppenpodest) und nicht in einer Tür. */
function sicherePosition(p: Vec3): boolean {
  if (Math.abs(p.y - Math.round(p.y / 1.5) * 1.5) > 0.02) return false;
  for (const d of DOORS) {
    if (Math.abs(d.pos.y - p.y) < 2.5 && abstand(d.pos, p) < TUER_ABSTAND) return false;
  }
  return true;
}

function tick(s: GameState, world: WorldQuery, dt: number, move: MoveInput | null, moveYaw: number, paused: boolean): GameEvent[] {
  const ev: GameEvent[] = [];
  if (!Number.isFinite(dt) || dt <= 0) return ev;
  if (!paused) s.stats.spielSek += dt;

  // Bewegung: Eingabe (x = rechts, z = vorwärts) gedreht um die Blickrichtung der Kamera.
  const rad = radModus(s);
  let rx = 0, rz = 0, schub = 0, eile = false;
  if (move && s.mission.step !== 'm01.bahn') {
    let mx = Number.isFinite(move.x) ? move.x : 0, mz = Number.isFinite(move.z) ? move.z : 0;
    const len = Math.hypot(mx, mz);
    if (len > 1e-4) {
      const k = Math.min(1, len) / len; mx *= k; mz *= k;
      const yaw = Number.isFinite(moveYaw) ? moveYaw : 0;
      const sin = Math.sin(yaw), cos = Math.cos(yaw);
      rx = mx * cos + mz * sin; rz = mx * sin - mz * cos; schub = Math.min(1, len); eile = !!move.sprint;
    }
  }
  /** Mit dem Rad geht es nicht ins Haus: Schritt zurücknehmen und (höchstens alle 4 s) sagen, warum. */
  const draussen = (von: Vec3, nach: Vec3): Vec3 => {
    if (!istInnen(world.zoneAt(nach))) return nach;
    s.flags[FLAG.radTempo] = 0;
    if (s.stats.spielSek - zahl(s, FLAG.radHinweis) > 4 || zahl(s, FLAG.radHinweis) === 0) { s.flags[FLAG.radHinweis] = s.stats.spielSek || 0.01; ev.push({ t: 'hint', text: HINWEIS.radDrinnen, key: 'rad.drinnen' }); }
    return von;
  };
  if (rad === 'faehrt' && s.mission.step !== 'm01.bahn' && !szeneOffen(s)) {
    // Rad: lenken in Richtung der Eingabe, Tempo baut sich auf, rollt aus oder wird gebremst (Eingabe nach hinten).
    let v = zahl(s, FLAG.radTempo); let yaw = s.player.yaw;
    if (schub > 0) {
      const ziel = Math.atan2(rx, -rz); let d = ziel - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) > 2.2 && v > 0.6) v = Math.max(0, v - RAD.bremse * dt);
      else {
        yaw = dreh(yaw, ziel, (RAD.lenk - 0.12 * v) * dt * (v < 0.6 ? 1.6 : 1));
        const max = (eile ? RAD.eile : RAD.tempo) * (0.45 + 0.55 * schub) * (Math.abs(d) > 1.2 ? 0.5 : 1);
        v = v < max ? Math.min(max, v + RAD.schub * dt) : Math.max(max, v - RAD.rollen * 2 * dt);
      }
    } else v = Math.max(0, v - RAD.rollen * dt);
    if (v > 0.01) {
      const von = s.player.pos; const soll = v * dt;
      const nach = draussen(von, world.move(von, Math.sin(yaw) * soll, -Math.cos(yaw) * soll, s));
      const weg = Math.hypot(nach.x - von.x, nach.z - von.z);
      if (nach === von) v = 0; else if (weg < soll * 0.4) v = Math.min(v, 1.2);
      s.player.pos = kopie(nach);
    }
    s.player.yaw = yaw; s.flags[FLAG.radTempo] = v;
  } else if (schub > 0) {
    const schieben = rad === 'schiebt';
    const tempo = schieben ? (eile ? RAD.schiebenEile : RAD.schieben) : eile ? SPRINT_TEMPO : GEH_TEMPO;
    const von = s.player.pos;
    let nach = world.move(von, rx * tempo * dt, rz * tempo * dt, s);
    if (schieben) nach = draussen(von, nach);
    const weg = Math.hypot(nach.x - von.x, nach.z - von.z);
    s.player.pos = kopie(nach);
    s.player.yaw = dreh(s.player.yaw, Math.atan2(rx, -rz), (schieben ? 5 : DREH_TEMPO) * dt);
    const rest = zahl(s, WEG_REST) + weg;
    const schritte = Math.floor(rest / SCHRITT_LAENGE);
    if (schritte > 0) s.stats.schritte += schritte;
    s.flags[WEG_REST] = rest - schritte * SCHRITT_LAENGE;
  }

  // Zone nachführen (auch wenn die Figur von außen versetzt wurde) und Auslöser prüfen.
  const zone = world.zoneAt(s.player.pos);
  if (zone !== s.player.zone) {
    const from = s.player.zone;
    s.flags[FLAG.vorZone] = from;
    s.player.zone = zone;
    ev.push({ t: 'zone', zone, from });
  }
  if (!szeneOffen(s)) {
    if (s.mission.step === 'm01.haustuer' && s.player.zone === 'treppenhaus') setzeSchritt(s, 'm01.brief', ev);
    else if (s.mission.step === 'm06.hof' && s.player.zone === 'hof') {
      s.mission.hofWeg = hofWegAus(s.flags[FLAG.vorZone]);
      setzeSchritt(s, 'm06.benno', ev);
    } else if (s.mission.step === 'm07.mira') {
      // auch für Spielstände aus Etappe 1, die hier weitermachen
      if (!s.messages.some(m => m.id === 'msg:mo:rad')) sende(s, 'msg:mo:rad', false, ev);
    } else if (s.mission.step === 'm07.rad') {
      const h = punkt(world, 'p:halt');
      if (h && radDabei(s) && s.player.zone === 'strasse' && abstand(s.player.pos, h) <= HALT_NAH) {
        if (radModus(s) === 'faehrt') setzeRad(s, 'schiebt', ev);
        gib(s, 'rad', 1, ev);
        schliesseAb(s, 'M07', ev);
        setzeSchritt(s, 'm08.fahrt', ev);
        s.flags[FLAG.szene] = 's07_mo'; ev.push({ t: 'scene', scene: 's07_mo' });
      }
    } else if (s.mission.step === 'm08.fahrt' && s.player.zone === 'nordmarkt') setzeSchritt(s, 'm08.else', ev);
    else if (s.mission.step === 'm09.heim' && s.player.zone === 'wohnung') setzeSchritt(s, 'm09.verkleidung', ev);
    // Etappe 2 Teil 2
    else if (s.mission.step === 'm11.mo') { if (!s.messages.some(m => m.id === 'msg:mo:hof')) sende(s, 'msg:mo:hof', false, ev); }
    else if (s.mission.step === 'm12.fahrt' && s.player.zone === 'werftkai') setzeSchritt(s, 'm12.emre', ev);
    else if (s.mission.step === 'm13.fahrt' && s.player.zone === 'speicherbogen') setzeSchritt(s, 'm13.yara', ev);
    else if (s.mission.step === 'm14.fahrt' && s.player.zone === 'suedstrand') setzeSchritt(s, 'm14.nico', ev);
    else if (s.mission.step === 'm15.fahrt' && s.player.zone === 'nordmarkt') setzeSchritt(s, 'm15.buchen', ev);
    else if (s.mission.step === 'm14.wette' && !paused) wetteTick(s, dt, ev);
    // Etappe 2 Teil 3
    else if (s.mission.step === 'm17.umschlag') { if (!s.messages.some(m => m.id === 'msg:benno:umschlag')) sende(s, 'msg:benno:umschlag', false, ev); }
    else if (s.mission.step === 'm18.fahrt' && s.player.zone === 'speicherbogen') setzeSchritt(s, 'm18.juna', ev);
    else if (s.mission.step === 'm19.fahrt' && s.player.zone === 'glasviertel') setzeSchritt(s, 'm19.rika', ev);
    else if (s.mission.step === 'm20.heim' && viertelNr(s.player.pos.x) === 0) setzeSchritt(s, 'm20.klingeln', ev);
    else if (s.mission.step === 'm22.fahrt' && s.player.zone === 'werftkai') setzeSchritt(s, 'm22.ede', ev);
  }

  // Sichere Position für Speichern und Laden.
  const p = s.player.pos;
  if ((p.x !== s.player.safe.x || p.y !== s.player.safe.y || p.z !== s.player.safe.z) && s.mission.step !== 'm01.bahn' && sicherePosition(p)) {
    s.player.safe = kopie(p);
  }

  // Uhr: ganze Logikschritte, 75 Schritte = 2 Spielminuten. Der Tag wechselt nur am Bett.
  if (s.flags[FLAG.uhr] === true && !paused && !szeneOffen(s)) {
    const halb = Math.ceil(SCHRITTE_JE_2_MIN / 2);
    for (let i = 0, n = Math.max(1, Math.round(dt / STEP)); i < n; i++) {
      const r = zahl(s, FLAG.uhrRest) + 1;
      if (r === halb || r >= SCHRITTE_JE_2_MIN) {
        s.clock.minute = (s.clock.minute + 1) % 1440;
        s.clock.total += 1;
      }
      s.flags[FLAG.uhrRest] = r >= SCHRITTE_JE_2_MIN ? 0 : r;
    }
  }
  return ev;
}

/* --------------------------------- Ziele --------------------------------- */

const knoten = (id: string): Vec3 | null => NAV_NODES.find(n => n.id === id)?.pos ?? null;

function targets(s: GameState, world: WorldQuery): Target[] {
  const out: Target[] = [];
  const st = s.mission.step;
  if (st === 'm01.bahn' || szeneOffen(s)) return out;
  const i = idx(st);
  const add = (id: string, kind: TargetKind, pos: Vec3 | null, range: number, label: string, icon: IconId, action: TargetAction, ziel = false, sicht = false): void => {
    if (pos && !out.some(t => t.id === id)) out.push({ id, kind, pos: kopie(pos), range, label, icon, action, ziel, sicht });
  };
  const objekt = (id: string, p: string, label: string, icon: IconId, action: TargetAction, ziel = false, kind: TargetKind = 'objekt'): void =>
    add(id, kind, punkt(world, p), REICHWEITE_OBJEKT, label, icon, action, ziel);
  const cmd = (c: CommandBody): TargetAction => ({ do: 'cmd', cmd: c });
  const offen = shopOpenAt(s.clock.minute);
  const auftrag = bennoAuftrag(s);
  const ohneMuster = musterFehlt(s);

  // --- Ziel des aktuellen Schritts ---
  switch (st) {
    case 'm01.haustuer': {
      const d = DOORS.find(x => x.id === 'tuer:haus');
      if (d) add('ziel:haustuer', 'tuer', { x: d.pos.x, y: d.pos.y + 1.2, z: d.pos.z }, 1.8, ZIEL_TEXT.haustuer, 'tuer', { do: 'hint', text: HINWEIS.haustuer }, true);
      break;
    }
    case 'm01.brief': objekt('ziel:briefkasten', 'p:briefkasten', ZIEL_TEXT.briefkasten, 'brief', { do: 'ui', screen: 'brief' }, true); break;
    case 'm01.dach': objekt('ziel:dachtuer', 'p:dachtuer', ZIEL_TEXT.dachtuerAuf, 'schluessel', cmd({ t: 'OpenAtticDoor' }), true, 'tuer'); break;
    case 'm02.spiegel': objekt('ziel:spiegel', 'p:spiegel', ZIEL_TEXT.spiegel, 'spiegel', { do: 'ui', screen: 'editor' }, true); break;
    case 'm03.fenster': objekt('ziel:fenster', 'p:fenster', ZIEL_TEXT.fenster, 'fenster', cmd({ t: 'OpenWindow' }), true); break;
    case 'm03.blick':
      add('ziel:kalle', 'objekt', world.npcPos('kalle', s) ?? punkt(world, 'n:kalle_fluegel'), REICHWEITE_KALLE, ZIEL_TEXT.kalleBlick, 'hand', cmd({ t: 'FollowGaze' }), true);
      break;
    case 'm03.tuer':
      objekt('ziel:dachtuer', 'p:dachtuer', ZIEL_TEXT.tuerMo, 'tuer', cmd({ t: 'OpenDoorForMo' }), true, 'tuer');
      add('ziel:kalle', 'objekt', world.npcPos('kalle', s), REICHWEITE_KALLE, ZIEL_TEXT.kalle, 'sprechen', cmd({ t: 'Talk', npc: 'kalle' }));
      break;
    case 'm04.toepfe':
      for (const p of s.pots) {
        const o = topfPunkt(p.id);
        if (o) objekt(`ziel:${p.id}`, o, ZIEL_TEXT.toepfe, p.untersucht && !p.fotografiert ? 'kamera' : 'pflanze', { do: 'ui', screen: 'fensterbank', arg: p.id }, !p.fotografiert);
      }
      break;
    case 'm05.glocke':
      for (const p of s.pots) {
        const o = topfPunkt(p.id);
        const reif = p.stage === 3 && !p.gepflueckt;
        if (o) objekt(`ziel:${p.id}`, o, reif ? ZIEL_TEXT.glocke : ZIEL_TEXT.fensterbank, 'pflanze', { do: 'ui', screen: 'fensterbank', arg: p.id }, reif);
      }
      break;
    case 'm05.tisch': objekt('ziel:tisch', 'p:tisch', ZIEL_TEXT.tisch, 'tisch', { do: 'ui', screen: 'tisch' }, true); break;
    case 'm08.cafe': objekt('ziel:fotowand', 'p:fotowand', ZIEL_TEXT.fotowand, 'foto', cmd({ t: 'HangFrame' }), true); break;
    case 'm09.verkleidung':
    case 'm09.foto': objekt('ziel:verkleidung', 'p:verkleidung', ZIEL_TEXT.verkleidung, 'hand', { do: 'ui', screen: 'bau' }, true); break;
    default: break;
  }

  // --- Etappe 2 Teil 1: Mira, Rad, Bahn, Nordmarkt ---
  const hier = halteVon(s.player.pos);
  // --- Etappe 2 Teil 2 (steht vor den freien Zielen: Das erste Ziel mit einer ID gewinnt) ---
  const person = (id: string, p: Vec3 | null, label: string, icon: IconId, action: TargetAction, ziel: boolean): void => { if (p) add(id, 'person', p, REICHWEITE_PERSON, label, icon, action, ziel, true); };
  const ui2 = (arg: AssignId): TargetAction => ({ do: 'ui', screen: 'zuordnen', arg });
  if (st === 'm11.mo') person('ziel:mo', world.npcPos('mo', s), ZIEL_TEXT.moTreffen, 'sprechen', cmd({ t: 'Meet', npc: 'mo' }), true);
  else if (st === 'm11.plan') person('ziel:mo', world.npcPos('mo', s), ZIEL_TEXT.moPlan, 'paket', ui2('m11'), true);
  else if (st === 'm11.liefern') {
    if (s.flags[FLAG.m11Du] === 'haus') objekt('ziel:briefkasten', 'p:briefkasten', ZIEL_TEXT.liefernHaus, 'paket', cmd({ t: 'Act', was: 'liefern' }), true);
    else person('ziel:mira', world.npcPos('mira', s), ZIEL_TEXT.liefernMira, 'paket', cmd({ t: 'Act', was: 'liefern' }), true);
  } else if (st === 'm11.quittung') person('ziel:benno', world.npcPos('benno', s), ZIEL_TEXT.quittung, 'kasse', cmd({ t: 'Meet', npc: 'benno' }), true);
  // --- Etappe 2 Teil 3 ---
  else if (st === 'm17.termin') person('ziel:benno', world.npcPos('benno', s), ZIEL_TEXT.termin, 'brief', ui2('m17'), true);
  else if (st === 'm20.klingeln') {
    const offenZ = 7 & ~zahl(s, FLAG.zusage);
    if (offenZ & 1) person('ziel:else', world.npcPos('else', s), ZIEL_TEXT.zusage, 'sprechen', cmd({ t: 'Meet', npc: 'else' }), true);
    if (offenZ & 2) person('ziel:benno', world.npcPos('benno', s), ZIEL_TEXT.zusage, 'sprechen', cmd({ t: 'Meet', npc: 'benno' }), true);
    if (offenZ & 4) person('ziel:mo', world.npcPos('mo', s), ZIEL_TEXT.zusage, 'sprechen', cmd({ t: 'Meet', npc: 'mo' }), true);
  } else if (st === 'm21.versammlung') person('ziel:benno', world.npcPos('benno', s), ZIEL_TEXT.versammlung, 'sprechen', cmd({ t: 'Meet', npc: 'benno' }), true);
  else if (st === 'm21.wahl') person('ziel:benno', world.npcPos('benno', s), ZIEL_TEXT.hausWahl, 'schluessel', ui2('m21'), true);
  if (hier === 'werftkai') {
    person('ziel:emre', world.npcPos('emre', s), st === 'm12.karten' ? ZIEL_TEXT.emreKarten : ZIEL_TEXT.emre, st === 'm12.karten' ? 'paket' : 'sprechen',
      st === 'm12.emre' ? cmd({ t: 'Meet', npc: 'emre' }) : st === 'm12.karten' ? ui2('m12') : cmd({ t: 'Talk', npc: 'emre' }), st === 'm12.emre' || st === 'm12.karten');
    person('ziel:ede', world.npcPos('ede', s), st === 'm22.foto' ? ZIEL_TEXT.edeFoto : ZIEL_TEXT.ede, st === 'm22.foto' ? 'foto' : 'sprechen',
      cmd(st === 'm22.ede' ? { t: 'Meet', npc: 'ede' } : st === 'm22.foto' ? { t: 'Act', was: 'foto' } : { t: 'Talk', npc: 'ede' }), st === 'm22.ede' || st === 'm22.foto');
    objekt('ziel:kantine', 'p:kantine', ZIEL_TEXT.kantine, 'tuer', { do: 'hint', text: HINWEIS.kantine }, false, 'tuer');
    objekt('ziel:werkhalle', 'p:werkhalle', ZIEL_TEXT.werkhalle, 'tuer', { do: 'hint', text: HINWEIS.werkhalle }, false, 'tuer');
  } else if (hier === 'speicherbogen') {
    person('ziel:yara', world.npcPos('yara', s), st === 'm13.farbe' ? ZIEL_TEXT.yaraFarbe : ZIEL_TEXT.yara, st === 'm13.farbe' ? 'foto' : 'sprechen',
      st === 'm13.yara' ? cmd({ t: 'Meet', npc: 'yara' }) : st === 'm13.farbe' ? ui2('m13') : cmd({ t: 'Talk', npc: 'yara' }), st === 'm13.yara' || st === 'm13.farbe');
    person('ziel:juna', world.npcPos('juna', s), st === 'm18.foto' ? ZIEL_TEXT.junaFoto : ZIEL_TEXT.juna, st === 'm18.foto' ? 'foto' : 'sprechen',
      st === 'm18.juna' ? cmd({ t: 'Meet', npc: 'juna' }) : st === 'm18.foto' ? ui2('m18') : cmd({ t: 'Talk', npc: 'juna' }), st === 'm18.juna' || st === 'm18.foto');
    objekt('ziel:atelier', 'p:atelier', ZIEL_TEXT.atelier, 'tuer', { do: 'hint', text: HINWEIS.atelier }, false, 'tuer');
    objekt('ziel:galerie', 'p:galerie', ZIEL_TEXT.galerie, 'tuer', { do: 'hint', text: HINWEIS.galerie }, false, 'tuer');
  } else if (hier === 'suedstrand' || hier === 'rummelpier') {
    if (st !== 'm14.wette') person('ziel:nico', world.npcPos('nico', s), ZIEL_TEXT.nico, 'sprechen', cmd(st === 'm14.nico' ? { t: 'Meet', npc: 'nico' } : { t: 'Talk', npc: 'nico' }), st === 'm14.nico');
    objekt('ziel:pier', 'p:pier_tor', ZIEL_TEXT.pierTor, 'tuer', { do: 'hint', text: HINWEIS.pierTor }, false, 'tuer');
  } else if (hier === 'glasviertel') {
    person('ziel:rika', world.npcPos('rika', s), st === 'm19.pruefen' ? ZIEL_TEXT.rikaExpose : ZIEL_TEXT.rika, st === 'm19.pruefen' ? 'brief' : 'sprechen',
      st === 'm19.rika' ? cmd({ t: 'Meet', npc: 'rika' }) : st === 'm19.pruefen' ? ui2('m19') : cmd({ t: 'Talk', npc: 'rika' }), st === 'm19.rika' || st === 'm19.pruefen');
    objekt('ziel:buero', 'p:buero', ZIEL_TEXT.buero, 'tuer', { do: 'hint', text: HINWEIS.buero }, false, 'tuer');
    objekt('ziel:dachbar', 'p:dachbar', ZIEL_TEXT.dachbar, 'tuer', { do: 'hint', text: HINWEIS.dachbar }, false, 'tuer');
  } else if (hier === 'kiezstrasse') {
    const haus = s.flags[FLAG.haus];
    if (st === 'm17.umschlag') objekt('ziel:schaufenster', 'p:schaufenster', ZIEL_TEXT.umschlag, 'brief', cmd({ t: 'Act', was: 'umschlag' }), true);
    else if (istHaus(haus)) objekt('ziel:schaufenster', 'p:schaufenster', ZIEL_TEXT.schaufenster, 'fenster', { do: 'hint', text: haus === 'benno' ? HINWEIS.hausBenno : haus === 'eigen' ? HINWEIS.hausEigen : haus === 'falkenberg' ? HINWEIS.hausFalkenberg : HINWEIS.hausGenossenschaft });
    if (haus === 'genossenschaft') objekt('ziel:hoftafel', 'p:hof_tafel', ZIEL_TEXT.hofTafel, 'brief', { do: 'hint', text: HINWEIS.hofTafel });
    const elseHof = i >= idx('m20.heim') && i <= idx('m22.fahrt') ? world.npcPos('else', s) : null;
    if (elseHof && !(st === 'm20.klingeln' && !(zahl(s, FLAG.zusage) & 1))) person('ziel:else', elseHof, ZIEL_TEXT.else, 'sprechen', cmd({ t: 'Talk', npc: 'else' }), false);
    if (st === 'm13.schild') objekt('ziel:schaufenster', 'p:schaufenster', ZIEL_TEXT.schaufensterSchild, 'foto', cmd({ t: 'Act', was: 'schild' }), true);
    else if (i >= idx('m11.mo')) objekt('ziel:schaufenster', 'p:schaufenster', ZIEL_TEXT.schaufenster, 'fenster', { do: 'hint', text: s.flags[FLAG.schild] === true ? HINWEIS.schaufensterSchild : HINWEIS.schaufenster });
  } else if (hier === 'nordmarkt' && i >= idx('m11.mo')) {
    if (st === 'm15.buchen') objekt('ziel:markthalle', 'p:markthalle', ZIEL_TEXT.standBuchen, 'kasse', cmd({ t: 'Act', was: 'buchen' }), true, 'tuer');
    const standTun: TargetAction = st === 'm15.stand' ? cmd({ t: 'Act', was: 'stand' }) : st === 'm16.sortiment' ? ui2('m16')
      : { do: 'hint', text: s.flags[FLAG.stand] === 'besetzt' ? HINWEIS.standDein : HINWEIS.standFrei };
    objekt('ziel:stand', 'p:marktstand', st === 'm15.stand' ? ZIEL_TEXT.standBesetzen : st === 'm16.sortiment' ? ZIEL_TEXT.standAuslage : ZIEL_TEXT.stand,
      st === 'm16.sortiment' ? 'paket' : 'hand', standTun, st === 'm15.stand' || st === 'm16.sortiment');
    const offenW = st === 'm16.besucher' ? 3 & ~zahl(s, FLAG.wunsch) : 0;
    if (offenW & 1) person('ziel:else', world.npcPos('else', s), ZIEL_TEXT.wunsch, 'sprechen', cmd({ t: 'Meet', npc: 'else' }), true);
    person('ziel:levin', world.npcPos('levin', s), offenW & 2 ? ZIEL_TEXT.wunsch : ZIEL_TEXT.levin, 'sprechen', cmd(offenW & 2 ? { t: 'Meet', npc: 'levin' } : { t: 'Talk', npc: 'levin' }), !!(offenW & 2));
  }
  const mira = world.npcPos('mira', s);
  if (mira) {
    if (st === 'm07.mira') add('ziel:mira', 'person', mira, REICHWEITE_PERSON, ZIEL_TEXT.mira, 'sprechen', cmd({ t: 'MeetMira' }), true, true);
    else add('ziel:mira', 'person', mira, REICHWEITE_PERSON, ZIEL_TEXT.mira, 'sprechen', cmd({ t: 'Talk', npc: 'mira' }), false, true);
  }
  if (radModus(s) === 'steht') {
    const o = radOrt(s);
    if (halteVon(o) === hier) add('ziel:rad', 'objekt', { x: o.x, y: o.y + 0.9, z: o.z }, RAD.greif, ZIEL_TEXT.radNehmen, 'rad', cmd({ t: 'Bike', tun: 'nehmen' }), st === 'm07.rad');
  }
  if (i >= idx('m07.mira')) {
    const bahn: TargetAction = i >= idx('m08.fahrt') ? { do: 'ui', screen: 'bahn' } : { do: 'hint', text: HINWEIS.bahnNochNicht };
    const schild = punkt(world, HALT_PUNKT[hier].schild); const wp = i >= idx('m11.mo') ? waypoint(s, world) : null;
    const zurBahn = st === 'm08.fahrt' || ((st === 'm09.heim' || st === 'm10.benno') && hier === 'nordmarkt') || (!!wp && !!schild && abstand(wp.pos, schild) < 0.5);
    const name = hier === 'werftkai' || hier === 'speicherbogen' || hier === 'glasviertel' ? ZIEL_TEXT.halt2 : hier === 'nordmarkt' && i >= idx('m12.fahrt') ? ZIEL_TEXT.haltBeide : ZIEL_TEXT.halt;
    add('ziel:halt', 'objekt', schild, 3.4, name, 'bahn', bahn, zurBahn);
  }
  if (hier === 'nordmarkt') {
    const el = world.npcPos('else', s);
    if (el) {
      if (st === 'm08.else') add('ziel:else', 'person', el, REICHWEITE_PERSON, ZIEL_TEXT.else, 'sprechen', cmd({ t: 'MeetElse' }), true, true);
      else add('ziel:else', 'person', el, REICHWEITE_PERSON, ZIEL_TEXT.else, 'sprechen', cmd({ t: 'Talk', npc: 'else' }), false, true);
    }
    if (st !== 'm08.cafe') objekt('ziel:fotowand', 'p:fotowand', ZIEL_TEXT.fotowandFrei, 'foto', { do: 'hint', text: HINWEIS.fotowand });
    objekt('ziel:cafe', 'p:cafe_tuer', ZIEL_TEXT.cafe, 'tuer', { do: 'hint', text: HINWEIS.cafeTuer }, false, 'tuer');
    objekt('ziel:markthalle', 'p:markthalle', ZIEL_TEXT.markthalle, 'tuer', { do: 'hint', text: HINWEIS.marktZu }, false, 'tuer');
    objekt('ziel:baeckerei', 'p:baeckerei', ZIEL_TEXT.baeckerei, 'tuer', { do: 'hint', text: HINWEIS.baeckerei }, false, 'tuer');
  }
  if (fertig(s, 'M09')) objekt('ziel:verkleidung', 'p:verkleidung', ZIEL_TEXT.wand, 'hand', { do: 'ui', screen: 'bau', arg: 'wand' });

  // --- Benno im Hof ---
  const benno = world.npcPos('benno', s);
  if (benno) {
    if (st === 'm10.benno') add('ziel:benno', 'person', benno, REICHWEITE_PERSON, ZIEL_TEXT.bennoFoto, 'foto', { do: 'ui', screen: 'vergleich' }, true, true);
    else if (auftrag && auftrag.status === 'aktiv' && !ohneMuster) {
      add('ziel:benno', 'person', benno, REICHWEITE_PERSON, ZIEL_TEXT.benno, 'paket', { do: 'ui', screen: 'uebergabe', arg: auftrag.id }, true, true);
    } else {
      add('ziel:benno', 'person', benno, REICHWEITE_PERSON, ZIEL_TEXT.benno, 'sprechen', cmd({ t: 'Talk', npc: 'benno' }), false, true);
    }
  }

  // --- Wohnung: freie Ziele ---
  if (i >= idx('m04.toepfe')) {
    const mo = world.npcPos('mo', s);
    if (mo) add('ziel:mo', 'person', mo, REICHWEITE_PERSON, ZIEL_TEXT.mo, 'sprechen', cmd({ t: 'Talk', npc: 'mo' }), false, true);
    objekt('ziel:bett', 'p:bett', ZIEL_TEXT.bett, 'bett', { do: 'ui', screen: 'bett' });
    objekt('ziel:spiegel', 'p:spiegel', ZIEL_TEXT.spiegelFrei, 'spiegel', { do: 'ui', screen: 'editor', arg: 'aendern' });
    if (st !== 'm04.toepfe' && st !== 'm05.glocke') objekt('ziel:fensterbank', 'p:topf2', ZIEL_TEXT.fensterbank, 'pflanze', { do: 'ui', screen: 'fensterbank' });
    if (ohneMuster) objekt('ziel:tisch', 'p:tisch', ZIEL_TEXT.tischErsatz, 'tisch', { do: 'ui', screen: 'tisch', arg: 'ersatz' }, auftrag?.status === 'aktiv');
    else if (fertig(s, 'M05')) objekt('ziel:tisch', 'p:tisch', ZIEL_TEXT.tischFrei, 'tisch', { do: 'ui', screen: 'tisch' });
  }

  // --- Eck 24 und Hof ---
  if (offen) objekt('ziel:kasse', 'p:kasse', ZIEL_TEXT.kasse, 'kasse', { do: 'ui', screen: 'shop' });
  else {
    objekt('ziel:kasse', 'p:kasse', ZIEL_TEXT.kasse, 'kasse', { do: 'hint', text: HINWEIS.ladenZuKasse });
    if (s.player.zone !== 'laden') {
      for (const d of DOORS) {
        if (d.rule !== 'laden') continue;
        add(`ziel:${d.id}`, 'tuer', { x: d.pos.x, y: d.pos.y + 1.2, z: d.pos.z }, 1.8, ZIEL_TEXT.ladenZu, 'tuer', { do: 'hint', text: d.id === 'tuer:laden_vorn' ? HINWEIS.ladenZuWeg : HINWEIS.ladenZu });
      }
    }
  }
  if (i < idx('m07.mira')) objekt('ziel:werkstatt', 'p:werkstatt_tor', ZIEL_TEXT.werkstatt, 'tuer', { do: 'hint', text: HINWEIS.werkstatt }, false, 'tuer');
  return out;
}

/* --------------------------- Wegpunkt und Ziel --------------------------- */

function waypoint(s: GameState, world: WorldQuery): Waypoint | null {
  const st = s.mission.step;
  if (st === 'm01.bahn' || st === 'frei' || szeneOffen(s)) return null;
  const text = SCHRITTE[st].weg;
  const stadtteil = halteVon(s.player.pos);
  /** Liegt das Ziel im anderen Stadtteil, zeigt der Wegpunkt zur Haltestelle. */
  const an = (p: Vec3 | null, zone: string, t = text): Waypoint | null => {
    if (!p) return null;
    if (viertelNr(p.x) !== viertelNr(s.player.pos.x)) {
      // anderer Stadtteil: zur Haltestelle; ohne direkte Linie erst zum Nordmarkt (dort halten beide Linien)
      const dort = halteVon(p); const direkt = linieZwischen(stadtteil, dort);
      const naechster: StopId = direkt ? dort : 'nordmarkt';
      const linie = direkt ?? linieZwischen(stadtteil, 'nordmarkt') ?? HALTE[naechster].name;
      const h = punkt(world, HALT_PUNKT[stadtteil].schild);
      return h ? { text: `Fahr mit der ${linie}: ${HALTE[naechster].name}${direkt ? '' : ', dort umsteigen'}`, pos: kopie(h), zone: VIERTEL_ZONE[viertelNr(s.player.pos.x)] ?? 'strasse' } : null;
    }
    return { text: t, pos: kopie(p), zone };
  };
  const hier = (t = text): Waypoint => ({ text: t, pos: kopie(s.player.pos), zone: s.player.zone });
  switch (st) {
    case 'm01.haustuer': return an(knoten('k:flur0') ?? punkt(world, 'p:briefkasten'), 'treppenhaus');
    case 'm01.brief': return an(punkt(world, 'p:briefkasten'), 'treppenhaus');
    case 'm01.dach': return an(punkt(world, 'p:dachtuer'), 'treppenhaus');
    case 'm02.spiegel': return an(punkt(world, 'p:spiegel'), 'wohnung');
    case 'm03.fenster': return an(punkt(world, 'p:fenster'), 'wohnung');
    case 'm03.blick': return an(world.npcPos('kalle', s) ?? punkt(world, 'n:kalle_fluegel'), 'wohnung');
    case 'm03.tuer': return an(punkt(world, 'p:dachtuer'), 'wohnung');
    case 'm04.toepfe': {
      const p = s.pots.find(x => !x.fotografiert) ?? s.pots[0];
      return an(punkt(world, topfPunkt(p.id) ?? 'p:topf2'), 'wohnung');
    }
    case 'm04.paula': return hier();
    case 'm05.glocke': {
      const p = s.pots.find(x => x.stage === 3 && !x.gepflueckt) ?? s.pots[s.pots.length - 1];
      return an(punkt(world, topfPunkt(p.id) ?? 'p:topf3'), 'wohnung');
    }
    case 'm05.tisch': return an(punkt(world, 'p:tisch'), 'wohnung');
    case 'm06.auftrag': return hier();
    case 'm06.hof':
    case 'm06.benno': {
      if (musterFehlt(s)) return an(punkt(world, 'p:tisch'), 'wohnung', ZIEL_SONDER.musterFehlt.weg);
      const zu = st === 'm06.hof' && !shopOpenAt(s.clock.minute);
      return an(world.npcPos('benno', s) ?? punkt(world, 'n:benno'), 'hof', zu ? ZIEL_SONDER.ladenZu.weg : text);
    }
    case 'm07.mira': return an(world.npcPos('mira', s) ?? punkt(world, 'n:mira'), 'hof');
    case 'm07.rad': return radModus(s) === 'steht' ? an(radOrt(s), 'hof', ZIEL_SONDER.radHolen.weg) : an(punkt(world, 'p:halt'), 'strasse');
    case 'm08.fahrt': return an(punkt(world, 'p:halt'), 'strasse');
    case 'm08.else': return an(world.npcPos('else', s) ?? punkt(world, 'n:else'), 'nordmarkt');
    case 'm08.cafe': return an(punkt(world, 'p:fotowand'), 'nordmarkt');
    case 'm09.heim': return an(knoten('k:wohnung_m') ?? punkt(world, 'p:dachtuer'), 'wohnung');
    case 'm09.verkleidung':
    case 'm09.foto': return an(punkt(world, 'p:verkleidung'), 'wohnung');
    case 'm10.benno': return an(world.npcPos('benno', s) ?? punkt(world, 'n:benno'), 'hof');
    case 'm11.mo':
    case 'm11.plan': return an(world.npcPos('mo', s) ?? punkt(world, 'n:mo_hof'), 'hof');
    case 'm11.liefern': return s.flags[FLAG.m11Du] === 'haus' ? an(punkt(world, 'p:briefkasten'), 'treppenhaus') : an(world.npcPos('mira', s) ?? punkt(world, 'n:mira'), 'hof');
    case 'm11.quittung': return an(world.npcPos('benno', s) ?? punkt(world, 'n:benno'), 'hof');
    case 'm12.fahrt':
    case 'm12.emre':
    case 'm12.karten': return an(punkt(world, 'n:emre'), 'werftkai');
    case 'm13.fahrt':
    case 'm13.yara':
    case 'm13.farbe': return an(punkt(world, 'n:yara'), 'speicherbogen');
    case 'm13.schild': return an(punkt(world, 'p:schaufenster'), 'strasse');
    case 'm14.fahrt':
    case 'm14.nico': return an(punkt(world, 'n:nico'), 'suedstrand');
    case 'm14.wette': return an(punkt(world, 'p:wette_ziel'), 'suedstrand');
    case 'm15.fahrt':
    case 'm15.buchen': return an(punkt(world, 'p:markthalle'), 'nordmarkt');
    case 'm15.stand':
    case 'm16.sortiment': return an(punkt(world, 'p:marktstand'), 'nordmarkt');
    case 'm16.besucher': return an(punkt(world, zahl(s, FLAG.wunsch) & 1 ? 'n:levin' : 'n:else'), 'nordmarkt');
    case 'm17.umschlag': return an(punkt(world, 'p:schaufenster'), 'strasse');
    case 'm17.termin': return an(world.npcPos('benno', s) ?? punkt(world, 'n:benno_fenster'), 'strasse');
    case 'm18.fahrt':
    case 'm18.juna':
    case 'm18.foto': return an(punkt(world, 'n:juna'), 'speicherbogen');
    case 'm19.fahrt':
    case 'm19.rika':
    case 'm19.pruefen': return an(punkt(world, 'n:rika'), 'glasviertel');
    case 'm20.heim': return an(punkt(world, 'n:benno'), 'hof');
    case 'm20.klingeln': { const z = zahl(s, FLAG.zusage); return an(punkt(world, !(z & 1) ? 'n:else_hof' : !(z & 2) ? 'n:benno' : 'n:mo_hof'), 'hof'); }
    case 'm21.versammlung':
    case 'm21.wahl': return an(punkt(world, 'n:benno'), 'hof');
    case 'm22.fahrt':
    case 'm22.ede':
    case 'm22.foto': return an(punkt(world, 'n:ede'), 'werftkai');
    default: return null;
  }
}

function goal(s: GameState): GoalInfo {
  const st = s.mission.step;
  const offen = szeneOffen(s);
  if (st === 'frei') return { mission: '', titel: ZIEL_SONDER.freiTitel, text: SCHRITTE.frei.ziel };
  // Während Mos Szene gehört der Schritt schon zu M04, die Mission M03 läuft aber noch.
  const m: MissionId = offen === 's03_mo' ? 'M03' : (s.mission.current ?? missionVon(st) ?? 'M01');
  const titel = MISSIONEN[m].titel;
  if (offen === 's03_mo') return { mission: m, titel, text: ZIEL_SONDER.moZuhoeren.ziel };
  if ((st === 'm06.hof' || st === 'm06.benno') && musterFehlt(s)) return { mission: m, titel, text: ZIEL_SONDER.musterFehlt.ziel };
  if (st === 'm06.hof' && !shopOpenAt(s.clock.minute)) return { mission: m, titel, text: ZIEL_SONDER.ladenZu.ziel };
  if (st === 'm07.rad' && radModus(s) === 'steht' && abstand(s.player.pos, radOrt(s)) > 12) return { mission: m, titel, text: ZIEL_SONDER.radHolen.ziel };
  if (st === 'm14.wette' && !radDabei(s)) return { mission: m, titel, text: ZIEL_SONDER.radFehlt.ziel };
  if (st === 'm16.besucher') { const w = zahl(s, FLAG.wunsch); return { mission: m, titel, text: SCHRITTE[st].ziel, fortschritt: `${(w & 1) + ((w >> 1) & 1)}/2` }; }
  if (st === 'm20.klingeln') { const z = zahl(s, FLAG.zusage); return { mission: m, titel, text: SCHRITTE[st].ziel, fortschritt: `${(z & 1) + ((z >> 1) & 1) + ((z >> 2) & 1)}/3` }; }
  if (st === 'm04.toepfe') return { mission: m, titel, text: SCHRITTE[st].ziel, fortschritt: `${s.pots.filter(p => p.fotografiert).length}/${s.pots.length}` };
  return { mission: m, titel, text: SCHRITTE[st].ziel };
}

export const SIM: SimApi = { newGame, apply, tick, targets, waypoint, goal, validate };

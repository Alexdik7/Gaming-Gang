/**
 * SIMULATION der Etappe 1 (Missionen M01–M06). Rein: kein DOM, kein Three, kein Date.now, kein Math.random.
 * Zeit kommt nur aus state.clock, Zufall nur aus state.seed. Jede Änderung läuft über apply() oder tick().
 * apply() prüft zuerst alles und ändert erst danach – bei einer Ablehnung bleibt der Zustand unberührt.
 */
import type {
  CmdResult, Command, CommandBody, GameEvent, GameState, ItemId, MissionId, MoveInput, NpcId, PhoneApp, Reason,
  SceneId, StepId, Target, Vec3, Waypoint, WorldQuery, IconId, TargetAction, TargetKind, HofWeg,
} from './types';
import { SCHEMA_VERSION, STEP, WORLD_ID } from './types';
import type { GoalInfo, SimApi } from '../app/contracts';
import { FLAG_DACH_OFFEN } from './tueren';
import { DOORS, NAV_NODES, POINTS, shopOpenAt } from '../world/layout';
import { buchbar, buche } from './geld';
import {
  FLAG, GEH_TEMPO, MAX_GESEHEN, REICHWEITE_KALLE, REICHWEITE_OBJEKT, REICHWEITE_PERSON, SCHRITTE_JE_2_MIN, SCHRITT_LAENGE,
  SPRINT_TEMPO, START_MINUTE, TUER_ABSTAND, WECK_MINUTE, abstand, augen, hat, inReichweite, quittung, szeneOffen, zahl,
} from './regeln';
import { validate } from './pruefung';
import { MISSIONEN, SCHRITTE, ZIEL_SONDER, missionVon, schrittIndex } from '../content/missionen';
import { FLORA, ROEMISCH, neueToepfe, topfPunkt } from '../content/flora';
import { AUFTRAG_BENNO, QUITTUNG, SHOP, neuerAuftragBenno } from '../content/shop';
import { KONTAKTE } from '../content/kontakte';
import { istHerkunft } from '../content/herkunft';
import { pruefeLook } from '../content/editor';
import { HINWEIS, NACHRICHTEN, SZENEN_IDS, ZEILEN, ZIEL_TEXT, gespraech } from '../content/texte';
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
  if (s.player.origin === 'unternehmer' && !s.flags[FLAG.kassenbon]) { s.flags[FLAG.kassenbon] = true; sende(s, 'msg:mo:unternehmer', false, ev); }
  schliesseAb(s, 'M06', ev);
  setzeSchritt(s, 'frei', ev);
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
  if (npc !== 'mo' && npc !== 'benno' && npc !== 'kalle') return nein('unbekannt', HINWEIS.personStumm);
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
  if (move && s.mission.step !== 'm01.bahn') {
    let mx = Number.isFinite(move.x) ? move.x : 0, mz = Number.isFinite(move.z) ? move.z : 0;
    const len = Math.hypot(mx, mz);
    if (len > 1e-4) {
      const k = Math.min(1, len) / len; mx *= k; mz *= k;
      const yaw = Number.isFinite(moveYaw) ? moveYaw : 0;
      const sin = Math.sin(yaw), cos = Math.cos(yaw);
      const rx = mx * cos + mz * sin, rz = mx * sin - mz * cos;
      const tempo = move.sprint ? SPRINT_TEMPO : GEH_TEMPO;
      const von = s.player.pos;
      const nach = world.move(von, rx * tempo * dt, rz * tempo * dt, s);
      const weg = Math.hypot(nach.x - von.x, nach.z - von.z);
      s.player.pos = kopie(nach);
      s.player.yaw = dreh(s.player.yaw, Math.atan2(rx, -rz), DREH_TEMPO * dt);
      const rest = zahl(s, WEG_REST) + weg;
      const schritte = Math.floor(rest / SCHRITT_LAENGE);
      if (schritte > 0) s.stats.schritte += schritte;
      s.flags[WEG_REST] = rest - schritte * SCHRITT_LAENGE;
    }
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
    }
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
    default: break;
  }

  // --- Benno im Hof ---
  const benno = world.npcPos('benno', s);
  if (benno) {
    if (auftrag && auftrag.status === 'aktiv' && !ohneMuster) {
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
  objekt('ziel:werkstatt', 'p:werkstatt_tor', ZIEL_TEXT.werkstatt, 'tuer', { do: 'hint', text: HINWEIS.werkstatt }, false, 'tuer');
  return out;
}

/* --------------------------- Wegpunkt und Ziel --------------------------- */

function waypoint(s: GameState, world: WorldQuery): Waypoint | null {
  const st = s.mission.step;
  if (st === 'm01.bahn' || st === 'frei' || szeneOffen(s)) return null;
  const text = SCHRITTE[st].weg;
  const an = (p: Vec3 | null, zone: string, t = text): Waypoint | null => (p ? { text: t, pos: kopie(p), zone } : null);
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
  if (st === 'm04.toepfe') return { mission: m, titel, text: SCHRITTE[st].ziel, fortschritt: `${s.pots.filter(p => p.fotografiert).length}/${s.pots.length}` };
  return { mission: m, titel, text: SCHRITTE[st].ziel };
}

export const SIM: SimApi = { newGame, apply, tick, targets, waypoint, goal, validate };

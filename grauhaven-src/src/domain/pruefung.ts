/**
 * Prüfung eines geladenen oder importierten Spielstands: Version, jeder Typ, jeder Wertebereich, bekannte IDs
 * und die Zusammenhänge (Quittungen = Kontostand, Missionen passen zum Schritt). Liefert eine saubere Kopie,
 * in der nur bekannte Felder stehen. Rein – kein DOM, kein Speicher.
 */
import type {
  AlbumEntry, ChatMessage, Contact, GameState, ItemId, MissionId, NpcId, Order, PhoneApp, PotState, Receipt, StepId, Vec3,
} from './types';
import { SCHEMA_VERSION, WORLD_ID } from './types';
import { ZONES } from '../world/layout';
import { FLAG, MAX_GESEHEN } from './regeln';
import { quittungsSumme } from './geld';
import { MISSION_FOLGE, SCHRITT_FOLGE, erledigtVor, missionVon, schrittIndex } from '../content/missionen';
import { START_TOEPFE } from '../content/flora';
import { QUITTUNG } from '../content/shop';
import { istHerkunft } from '../content/herkunft';
import { pruefeLook } from '../content/editor';
import { SZENEN_IDS } from '../content/texte';

class Fehler extends Error {}
const fehl = (text: string): never => { throw new Fehler(text); };

type Obj = Record<string, unknown>;
const NPCS: readonly NpcId[] = ['mo', 'benno', 'kalle', 'paula', 'wilhelm', 'mira', 'else', 'emre', 'yara', 'nico', 'levin', 'marktmeister', 'juna', 'rika', 'ede'];
const ITEMS: readonly ItemId[] = ['schluessel', 'brief', 'broetchen', 'glocke001', 'muster001', 'topf', 'rad', 'rahmen', 'gruenderfoto', 'ankerschluessel', 'schildentwurf'];
const APPS: readonly PhoneApp[] = ['chat', 'auftraege', 'kontakte', 'ziele', 'rucksack', 'album', 'karte', 'einstellungen'];
const ZONEN: readonly string[] = ZONES.map(z => z.id);

function obj(v: unknown, wo: string): Obj {
  if (!v || typeof v !== 'object' || Array.isArray(v)) fehl(`${wo} fehlt oder ist kein Objekt.`);
  return v as Obj;
}
function liste(v: unknown, wo: string, max: number): unknown[] {
  if (!Array.isArray(v)) return fehl(`${wo} ist keine Liste.`);
  if (v.length > max) fehl(`${wo} hat zu viele Einträge (${v.length}, erlaubt ${max}).`);
  return v;
}
function ganz(v: unknown, wo: string, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) fehl(`${wo} muss eine ganze Zahl von ${min} bis ${max} sein.`);
  return v as number;
}
function zahl(v: unknown, wo: string, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) fehl(`${wo} muss eine Zahl von ${min} bis ${max} sein.`);
  return v as number;
}
function text(v: unknown, wo: string, max: number, min = 0): string {
  if (typeof v !== 'string' || v.length < min || v.length > max) fehl(`${wo} muss ein Text mit ${min} bis ${max} Zeichen sein.`);
  return v as string;
}
function bool(v: unknown, wo: string): boolean {
  if (typeof v !== 'boolean') fehl(`${wo} muss ja oder nein sein.`);
  return v as boolean;
}
function aus<T extends string>(v: unknown, wo: string, erlaubt: readonly T[]): T {
  if (typeof v !== 'string' || !(erlaubt as readonly string[]).includes(v)) fehl(`${wo} hat einen unbekannten Wert: ${typeof v === 'string' ? v : typeof v}.`);
  return v as T;
}
function vec(v: unknown, wo: string): Vec3 {
  const o = obj(v, wo);
  return { x: zahl(o.x, `${wo}.x`, -500, 2000), y: zahl(o.y, `${wo}.y`, -20, 100), z: zahl(o.z, `${wo}.z`, -500, 500) };
}
function einmalig(ids: string[], wo: string): void {
  const s = new Set<string>();
  for (const id of ids) { if (s.has(id)) fehl(`${wo}: ${id} kommt doppelt vor.`); s.add(id); }
}
const MAX_TAG = 100000;
const MAX_CENT = 1_000_000_000;

function pruefe(raw: unknown): GameState {
  const r = obj(raw, 'Der Spielstand');
  if (typeof r.schemaVersion !== 'number') fehl('Im Spielstand fehlt die Version.');
  if (r.schemaVersion !== SCHEMA_VERSION) fehl(`Der Spielstand hat Version ${String(r.schemaVersion)}. Dieses Spiel liest Version ${SCHEMA_VERSION}.`);
  if (r.worldId !== WORLD_ID) fehl(`Unbekannte Welt: ${typeof r.worldId === 'string' ? r.worldId : 'fehlt'}.`);
  const slotId = text(r.slotId, 'slotId', 64, 1);
  if (r.mode !== 'einzel') fehl('Unbekannte Spielart.');
  const revision = ganz(r.revision, 'revision', 0, Number.MAX_SAFE_INTEGER);
  const seed = ganz(r.seed, 'seed', 0, 0xffffffff);

  const c = obj(r.clock, 'clock');
  const clock = { day: ganz(c.day, 'clock.day', 1, MAX_TAG), minute: ganz(c.minute, 'clock.minute', 0, 1439), total: ganz(c.total, 'clock.total', 0, MAX_TAG * 1440) };
  const weather = aus(r.weather, 'weather', ['regen', 'klar'] as const);

  const p = obj(r.player, 'player');
  let look = null;
  if (p.look !== null) {
    const l = pruefeLook(p.look);
    if (!l.ok) return fehl(`player.look: ${l.fehler}`);
    look = l.look;
  }
  if (p.origin !== null && !istHerkunft(p.origin)) fehl('player.origin: unbekannte Herkunft.');
  const player = {
    pos: vec(p.pos, 'player.pos'), yaw: zahl(p.yaw, 'player.yaw', -1000, 1000), safe: vec(p.safe, 'player.safe'),
    zone: aus(p.zone, 'player.zone', ZONEN), look, origin: p.origin as GameState['player']['origin'],
  };
  const camera = aus(r.camera, 'camera', ['schulter', 'ich'] as const);
  const cent = ganz(r.cent, 'cent', 0, MAX_CENT);

  const inv = obj(r.inventory, 'inventory');
  const inventory: GameState['inventory'] = {};
  for (const k of Object.keys(inv)) {
    const item = aus(k, 'inventory', ITEMS);
    const n = ganz(inv[k], `inventory.${k}`, 0, 9999);
    if (n > 0) inventory[item] = n;
  }

  const potsRoh = liste(r.pots, 'pots', START_TOEPFE.length);
  if (potsRoh.length !== START_TOEPFE.length) fehl(`pots: es müssen ${START_TOEPFE.length} Töpfe sein.`);
  const pots: PotState[] = potsRoh.map((v, i) => {
    const o = obj(v, `pots[${i}]`);
    if (o.id !== START_TOEPFE[i].id) fehl(`pots[${i}]: erwartet wird ${START_TOEPFE[i].id}.`);
    if (o.flora !== '001') fehl(`pots[${i}].flora: unbekannte Pflanze.`);
    return {
      id: START_TOEPFE[i].id, flora: '001', stage: ganz(o.stage, `pots[${i}].stage`, 1, 3) as 1 | 2 | 3,
      zeichen: ganz(o.zeichen, `pots[${i}].zeichen`, 1, 3) as 1 | 2 | 3, untersucht: bool(o.untersucht, `pots[${i}].untersucht`),
      fotografiert: bool(o.fotografiert, `pots[${i}].fotografiert`), gepflueckt: bool(o.gepflueckt, `pots[${i}].gepflueckt`),
    };
  });

  const m = obj(r.mission, 'mission');
  let step = aus(m.step, 'mission.step', SCHRITT_FOLGE) as StepId;
  let current = m.current === null ? null : aus(m.current, 'mission.current', MISSION_FOLGE);
  // Stände aus Etappe 1 endeten nach M06 im freien Erkunden. Sie machen bei Mira weiter (einzige Umwandlung, verlustfrei).
  if (step === 'frei' && Array.isArray(m.done) && m.done.includes('M06') && !m.done.includes('M07')) { step = 'm07.mira'; current = 'M07'; }
  // Stände aus Etappe 2 Teil 1 endeten nach M10. Sie machen bei Mo im Hof weiter.
  if (step === 'frei' && Array.isArray(m.done) && m.done.includes('M10') && !m.done.includes('M11')) { step = 'm11.mo'; current = 'M11'; }
  // Stände aus Etappe 2 Teil 2 endeten nach M16. Sie machen beim roten Umschlag weiter.
  if (step === 'frei' && Array.isArray(m.done) && m.done.includes('M16') && !m.done.includes('M17')) { step = 'm17.umschlag'; current = 'M17'; }
  const done = liste(m.done, 'mission.done', MISSION_FOLGE.length).map((v, i) => aus(v, `mission.done[${i}]`, MISSION_FOLGE));
  einmalig(done, 'mission.done');
  const hofWeg = m.hofWeg === null ? null : aus(m.hofWeg, 'mission.hofWeg', ['laden', 'gasse'] as const);

  const f = obj(r.flags, 'flags');
  const flagNamen = Object.keys(f);
  if (flagNamen.length > 200) fehl('flags hat zu viele Einträge.');
  const flags: GameState['flags'] = {};
  for (const k of flagNamen) {
    const v = f[k];
    if (k.length < 1 || k.length > 48) fehl('flags: ungültiger Name.');
    if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= 96)) flags[k] = v;
    else fehl(`flags.${k} hat einen ungültigen Wert.`);
  }
  const szene = flags[FLAG.szene];
  if (szene !== undefined && szene !== '' && !(typeof szene === 'string' && (SZENEN_IDS as readonly string[]).includes(szene))) fehl('flags.szene: unbekannte Szene.');

  const contacts: Contact[] = liste(r.contacts, 'contacts', NPCS.length).map((v, i) => {
    const o = obj(v, `contacts[${i}]`);
    return { id: aus(o.id, `contacts[${i}].id`, NPCS), bekannt: bool(o.bekannt, `contacts[${i}].bekannt`), stamm: bool(o.stamm, `contacts[${i}].stamm`) };
  });
  einmalig(contacts.map(k => k.id), 'contacts');

  const messages: ChatMessage[] = liste(r.messages, 'messages', 2000).map((v, i) => {
    const o = obj(v, `messages[${i}]`); const wo = `messages[${i}]`;
    const n: ChatMessage = {
      id: text(o.id, `${wo}.id`, 64, 1), von: aus(o.von, `${wo}.von`, [...NPCS, 'du'] as const), kontakt: aus(o.kontakt, `${wo}.kontakt`, NPCS),
      text: text(o.text, `${wo}.text`, 2000), day: ganz(o.day, `${wo}.day`, 1, MAX_TAG), minute: ganz(o.minute, `${wo}.minute`, 0, 1439),
      gelesen: bool(o.gelesen, `${wo}.gelesen`),
    };
    if (o.order !== undefined) n.order = text(o.order, `${wo}.order`, 64, 1);
    if (o.fotos !== undefined) n.fotos = liste(o.fotos, `${wo}.fotos`, 12).map((x, j) => aus(x, `${wo}.fotos[${j}]`, START_TOEPFE.map(t => t.id)));
    return n;
  });
  einmalig(messages.map(x => x.id), 'messages');

  const orders: Order[] = liste(r.orders, 'orders', 200).map((v, i) => {
    const o = obj(v, `orders[${i}]`); const wo = `orders[${i}]`;
    return {
      id: text(o.id, `${wo}.id`, 64, 1), von: aus(o.von, `${wo}.von`, NPCS), item: aus(o.item, `${wo}.item`, ITEMS),
      menge: ganz(o.menge, `${wo}.menge`, 1, 9999), preisCent: ganz(o.preisCent, `${wo}.preisCent`, 0, MAX_CENT),
      ort: aus(o.ort, `${wo}.ort`, ZONEN), status: aus(o.status, `${wo}.status`, ['angeboten', 'aktiv', 'erledigt'] as const),
    };
  });
  einmalig(orders.map(x => x.id), 'orders');

  const receipts: Receipt[] = liste(r.receipts, 'receipts', 100000).map((v, i) => {
    const o = obj(v, `receipts[${i}]`); const wo = `receipts[${i}]`;
    const cnt = ganz(o.cent, `${wo}.cent`, -MAX_CENT, MAX_CENT);
    if (cnt === 0) fehl(`${wo}.cent darf nicht 0 sein.`);
    return { id: text(o.id, `${wo}.id`, 64, 1), cent: cnt, text: text(o.text, `${wo}.text`, 200), day: ganz(o.day, `${wo}.day`, 1, MAX_TAG), minute: ganz(o.minute, `${wo}.minute`, 0, 1439) };
  });
  einmalig(receipts.map(x => x.id), 'receipts');
  for (const q of receipts) {
    const soll = q.id === QUITTUNG.umschlag.id ? QUITTUNG.umschlag.cent
      : q.id === QUITTUNG.benno.id ? QUITTUNG.benno.cent
      : q.id === QUITTUNG.rahmen.id ? QUITTUNG.rahmen.cent
      : q.id === QUITTUNG.muster2.id ? QUITTUNG.muster2.cent
      : q.id === QUITTUNG.auslage.id ? QUITTUNG.auslage.cent
        : q.id.startsWith(QUITTUNG.topf.prefix) && /^[1-9]\d{0,5}$/.test(q.id.slice(QUITTUNG.topf.prefix.length)) ? QUITTUNG.topf.cent : null;
    if (soll === null) fehl(`receipts: unbekannte Buchung ${q.id}.`);
    if (soll !== q.cent) fehl(`receipts: ${q.id} hat den falschen Betrag (${q.cent} statt ${String(soll)} Cent).`);
  }

  const seenCommands = liste(r.seenCommands, 'seenCommands', MAX_GESEHEN).map((v, i) => text(v, `seenCommands[${i}]`, 96, 1));

  const album: AlbumEntry[] = liste(r.album, 'album', 2000).map((v, i) => {
    const o = obj(v, `album[${i}]`); const wo = `album[${i}]`;
    return { id: text(o.id, `${wo}.id`, 64, 1), art: aus(o.art, `${wo}.art`, ['foto', 'szene', 'flora'] as const), titel: text(o.titel, `${wo}.titel`, 120), day: ganz(o.day, `${wo}.day`, 1, MAX_TAG) };
  });
  einmalig(album.map(x => x.id), 'album');

  const ph = obj(r.phone, 'phone');
  const apps = liste(ph.apps, 'phone.apps', APPS.length).map((v, i) => aus(v, `phone.apps[${i}]`, APPS));
  einmalig(apps, 'phone.apps');
  const phone = { freigeschaltet: bool(ph.freigeschaltet, 'phone.freigeschaltet'), apps };

  const t = obj(r.today, 'today');
  const today = {
    start: ganz(t.start, 'today.start', 0, MAX_CENT), einnahmen: ganz(t.einnahmen, 'today.einnahmen', 0, MAX_CENT),
    ausgaben: ganz(t.ausgaben, 'today.ausgaben', 0, MAX_CENT), uebergaben: ganz(t.uebergaben, 'today.uebergaben', 0, 1_000_000),
  };
  const st = obj(r.stats, 'stats');
  const stats = { schritte: ganz(st.schritte, 'stats.schritte', 0, Number.MAX_SAFE_INTEGER), spielSek: zahl(st.spielSek, 'stats.spielSek', 0, 1e12) };
  const se = obj(r.settings, 'settings');
  const settings = {
    musik: zahl(se.musik, 'settings.musik', 0, 1), stimmen: zahl(se.stimmen, 'settings.stimmen', 0, 1), umgebung: zahl(se.umgebung, 'settings.umgebung', 0, 1),
    untertitel: bool(se.untertitel, 'settings.untertitel'), wenigerBewegung: bool(se.wenigerBewegung, 'settings.wenigerBewegung'), testmodus: bool(se.testmodus, 'settings.testmodus'),
  };

  /* ----------------------------- Zusammenhänge ----------------------------- */
  const summe = quittungsSumme({ receipts });
  if (summe !== cent) fehl(`Kontostand (${cent} Cent) und Summe der Quittungen (${summe} Cent) passen nicht zusammen.`);
  if (today.start + today.einnahmen - today.ausgaben !== cent) fehl('Der Tagesbericht passt nicht zum Kontostand.');

  // Während Mos Szene (nach dem Öffnen der Tür) steht der Schritt schon auf m04.toepfe, M03 schließt erst mit dem Szenenende ab.
  const moSzene = step === 'm04.toepfe' && szene === 's03_mo';
  const sollFertig: MissionId[] = moSzene ? ['M01', 'M02'] : erledigtVor(step);
  const sollAktuell: MissionId | null = moSzene ? 'M03' : missionVon(step);
  if (done.length !== sollFertig.length || sollFertig.some(x => !done.includes(x))) {
    fehl(`Abgeschlossene Missionen (${done.join(', ') || 'keine'}) passen nicht zum Schritt ${step}.`);
  }
  if (current !== sollAktuell) fehl(`Aktuelle Mission (${String(current)}) passt nicht zum Schritt ${step}.`);
  const i = schrittIndex(step);
  const hatUmschlag = receipts.some(q => q.id === QUITTUNG.umschlag.id);
  if (hatUmschlag !== (i >= schrittIndex('m01.dach'))) fehl('Die Buchung von Wilhelms Umschlag passt nicht zum Schritt.');
  const hatBenno = receipts.some(q => q.id === QUITTUNG.benno.id);
  if (hatBenno !== (i >= schrittIndex('m07.mira'))) fehl('Die Buchung von Bennos Auftrag passt nicht zum Schritt.');
  const hatRahmen = receipts.some(q => q.id === QUITTUNG.rahmen.id);
  if (hatRahmen !== (i >= schrittIndex('m09.heim'))) fehl('Die Buchung von Elses Rahmen passt nicht zum Schritt.');
  if (phone.freigeschaltet !== done.includes('M03')) fehl('Das Handy passt nicht zum Stand der Missionen.');

  return {
    schemaVersion: SCHEMA_VERSION, worldId: WORLD_ID, slotId, mode: 'einzel', revision, seed, clock, weather, player, camera, cent,
    inventory, pots, mission: { current, step, done: MISSION_FOLGE.filter(x => done.includes(x)), hofWeg }, flags, contacts, messages, orders,
    receipts, seenCommands, album, phone, today, stats, settings,
  };
}

/** Prüft einen geladenen oder importierten Zustand vollständig. Der übergebene Wert wird nie verändert. */
export function validate(raw: unknown): { ok: true; state: GameState } | { ok: false; fehler: string } {
  try {
    return { ok: true, state: pruefe(raw) };
  } catch (e) {
    if (e instanceof Fehler) return { ok: false, fehler: e.message };
    return { ok: false, fehler: 'Der Spielstand ist beschädigt und lässt sich nicht lesen.' };
  }
}

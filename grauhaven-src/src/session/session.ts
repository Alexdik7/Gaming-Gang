/**
 * Sitzung: hält GENAU EINE gültige Zustandsinstanz und ist der einzige Weg, sie zu ändern.
 *
 * Kritische Befehle (Geld, Besitz, Missionsschritte, Figur, Schlafen …) laufen so:
 *   Kopie des Zustands → SIM.apply auf der Kopie → Kopie speichern (revision + 1) →
 *   ERST nach gelungenem Schreiben wird die Kopie zur gültigen Instanz und die Ereignisse gehen hinaus.
 * Scheitert das Schreiben, bleibt alles beim Alten: kein Geld, kein Ereignis, das Muster ist noch im Rucksack.
 * Dadurch zeigt ein Neuladen zu jedem Zeitpunkt entweder den Stand davor oder den Stand danach – nie etwas dazwischen.
 *
 * Leichte Befehle (SetCamera, SetSetting, Talk, ReadMessage ohne Folgen) gelten sofort und werden gebündelt gespeichert.
 * Alle Befehle, Sicherungen und Importe laufen streng nacheinander durch eine Warteschlange.
 * Kein DOM, kein Three.js; Simulation und Welt kommen von außen (nur als Typen bekannt).
 */
import type { SaveMeta, SessionApi, SessionBoot, SimApi, StoreApi, World } from '../app/contracts';
import type { CmdResult, Command, CommandBody, GameEvent, GameState, MoveInput, Reason, Vec3 } from '../domain/types';
import { SCHEMA_VERSION } from '../domain/types';
import { SpeicherFehler, TEXT_SCHREIBEN, istSpeicherFehler } from '../storage/fehler';
import { klon, pruefsumme, stabilJson } from '../storage/pruefsumme';
import { baueExport, pruefeImport } from './austausch';

/** Standard-Slot der ersten Etappe. */
export const SLOT_STANDARD = 'slot1';
/** Prüf-Slot für den Import. Wird nach der Prüfung wieder geleert. */
export const SLOT_IMPORT = 'import-pruefung';
/** Ablehnungsgrund, wenn das Schreiben scheitert (steht nicht im Vertrag `Reason`, siehe Abschlussbericht). */
export const GRUND_SPEICHERN = 'speichern' as unknown as Reason;
export const HINWEIS_SPEICHERN = TEXT_SCHREIBEN;
/** Vorsilbe im Ereignis `save`, wenn das Schreiben gescheitert ist: { t: 'save', grund: 'fehler:<anlass>' }. */
export const SAVE_FEHLER = 'fehler:';

/** true, wenn ein `save`-Ereignis einen gescheiterten Schreibvorgang meldet. */
export function saveFehlgeschlagen(e: GameEvent): boolean {
  return e.t === 'save' && e.grund.startsWith(SAVE_FEHLER);
}

/** Fehler beim Laden oder Anlegen eines Spielstands, mit deutschem Text für die Anzeige. */
export class SpielstandFehler extends Error {
  readonly code: 'kein_stand' | 'beschaedigt' | 'version';
  constructor(code: SpielstandFehler['code'], text: string) {
    super(text);
    this.name = 'SpielstandFehler';
    this.code = code;
  }
}

export interface Zeiten {
  /** höchstens so oft wird bei Bewegung von selbst gespeichert */
  autoMs: number;
  /** leichte Befehle werden so lange gesammelt */
  buendelMs: number;
  /** dauert ein Schreibvorgang länger, gilt er als gescheitert */
  schreibFristMs: number;
}
const ZEITEN: Zeiten = { autoMs: 20000, buendelMs: 1500, schreibFristMs: 12000 };

export interface BootDeps {
  sim: SimApi;
  world: World;
  store: StoreApi;
  /** Uhr in Millisekunden (Standard Date.now) */
  now?: () => number;
  slotId?: string;
  /** Feinheiten, vor allem für Tests */
  zeiten?: Partial<Zeiten>;
}

/** Was die Sitzung über den Vertrag hinaus anbietet. */
export interface Sitzung extends SessionApi {
  /** Woher der Stand kam. 'sicherung' = der Hauptstand war beschädigt, die letzte Sicherung wurde geladen. */
  readonly herkunft: 'neu' | 'stand' | 'sicherung';
  /** Sitzung beenden: Zeitgeber lösen, keine Befehle mehr annehmen. */
  schliessen(): void;
  /** true, solange ein kritischer Befehl oder ein Import schreibt (die Simulation ruht so lange). */
  readonly schreibt: boolean;
}

export interface Boot extends SessionBoot {
  continueGame(): Promise<Sitzung>;
  newGame(): Promise<Sitzung>;
}

/** Diese Befehle ändern nichts Unwiederbringliches und werden gebündelt gespeichert … */
const LEICHT: ReadonlySet<CommandBody['t']> = new Set(['SetCamera', 'SetSetting', 'Talk', 'ReadMessage']);
/** … außer sie lösen eines dieser Ereignisse aus (z. B. ReadMessage bei Paulas Antwort schließt M04 ab). */
const WICHTIG: ReadonlySet<GameEvent['t']> = new Set([
  'money', 'item', 'step', 'missionDone', 'order', 'delivered', 'bought', 'character', 'day', 'contact', 'album', 'photo',
]);

function istKritisch(body: CommandBody, ereignisse: readonly GameEvent[]): boolean {
  return !LEICHT.has(body.t) || ereignisse.some(e => WICHTIG.has(e.t));
}

function zufall32(): number | null {
  const c = (globalThis as { crypto?: { getRandomValues?: <T extends ArrayBufferView>(a: T) => T } }).crypto;
  if (!c || typeof c.getRandomValues !== 'function') return null;
  const a = new Uint32Array(1);
  c.getRandomValues(a);
  return a[0];
}

function metaVon(s: GameState, slotId: string, jetzt: number): SaveMeta {
  return {
    slotId,
    revision: s.revision,
    day: s.clock.day,
    minute: s.clock.minute,
    cent: s.cent,
    mission: s.mission.current ?? (s.mission.step === 'frei' ? 'frei' : ''),
    name: s.player.look?.name ?? '',
    savedAt: jetzt,
    schemaVersion: s.schemaVersion,
  };
}

function text(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function createSession(deps: BootDeps, start: GameState, herkunft: Sitzung['herkunft'], gespeichert: boolean): Sitzung {
  const { sim, world, store } = deps;
  const now = deps.now ?? (() => Date.now());
  const slotId = deps.slotId ?? SLOT_STANDARD;
  const zeiten: Zeiten = { ...ZEITEN, ...deps.zeiten };

  /** die eine gültige Instanz */
  let state = start;
  let zu = false;
  const hoerer = new Set<(e: GameEvent) => void>();
  const gruende = new Set<string>();

  /** zählt jede Änderung an der Instanz; `gesichert` merkt, bis wohin der Speicher sie kennt */
  let aenderung = 0;
  let gesichert = gespeichert ? 0 : -1;
  let letzterVersuch = now();
  /** > 0: ein kritischer Befehl oder ein Import schreibt gerade – die Simulation ruht */
  let sperre = 0;
  /** Pose, die während eines Schreibvorgangs gemeldet wurde und danach in die neue Instanz muss */
  let spaetePose: { pos: Vec3; yaw: number } | null = null;

  let kette: Promise<unknown> = Promise.resolve();
  const offen = new Map<string, Promise<CmdResult>>();
  let wartendeSicherung: Promise<boolean> | null = null;
  let buendel: ReturnType<typeof setTimeout> | null = null;
  let lfd = 0;

  /** hängt eine Aufgabe hinten an; Aufgaben laufen streng nacheinander */
  function reihe<T>(fn: () => Promise<T>): Promise<T> {
    const p = kette.then(fn, fn);
    kette = p.then(() => undefined, () => undefined);
    return p;
  }

  function verteile(ereignisse: readonly GameEvent[]): void {
    for (const e of ereignisse) {
      for (const fn of [...hoerer]) {
        try {
          fn(e);
        } catch (err) {
          // Ein fehlerhafter Zuhörer darf weder den Befehl noch die anderen Zuhörer aufhalten.
          console.error('[sitzung] Zuhörer wirft bei Ereignis', e.t, err);
        }
      }
    }
  }

  function neueId(): string {
    lfd++;
    const z = zufall32();
    return `${state.worldId}:${lfd}:${z === null ? 'n' + lfd.toString(36) + now().toString(36) : z.toString(36)}`;
  }

  /** Schreibt einen fertigen Schnappschuss. Wirft bei Fehler, Abbruch oder Fristablauf. */
  function schreibe(snap: GameState): Promise<void> {
    let lauf: Promise<void>;
    try {
      lauf = store.write(slotId, snap, metaVon(snap, slotId, now()));
    } catch (e) {
      return Promise.reject(e);
    }
    if (!(zeiten.schreibFristMs > 0) || !Number.isFinite(zeiten.schreibFristMs)) return lauf;
    return new Promise<void>((ok, nein) => {
      const frist = setTimeout(
        () => nein(new SpeicherFehler('frist', TEXT_SCHREIBEN)),
        zeiten.schreibFristMs,
      );
      (frist as { unref?: () => void }).unref?.();
      lauf.then(
        () => { clearTimeout(frist); ok(); },
        e => { clearTimeout(frist); nein(e); },
      );
    });
  }

  function uebernimm(neu: GameState): void {
    state = neu;
    gesichert = aenderung;
    letzterVersuch = now();
    if (spaetePose) {
      setzePose(spaetePose.pos, spaetePose.yaw);
      spaetePose = null;
    }
  }

  function setzePose(pos: Vec3, yaw: number): void {
    const p = state.player;
    p.pos = { x: pos.x, y: pos.y, z: pos.z };
    p.safe = { x: pos.x, y: pos.y, z: pos.z };
    p.yaw = yaw;
    aenderung++;
  }

  function planeBuendel(): void {
    if (buendel !== null || zu) return;
    buendel = setTimeout(() => {
      buendel = null;
      void api.save('einstellung');
    }, zeiten.buendelMs);
    (buendel as { unref?: () => void }).unref?.();
  }

  async function fuehreAus(body: CommandBody): Promise<CmdResult> {
    if (zu) return { ok: false, reason: 'ungueltig', hint: 'Diese Sitzung ist beendet.', events: [] };
    const cmd = { ...body, id: neueId(), worldId: state.worldId, actorId: 'lokal' } as Command;
    // Die Simulation arbeitet nie auf der gültigen Instanz, sondern auf einer Kopie.
    const kopie = klon(state);
    let r: CmdResult;
    try {
      r = sim.apply(kopie, cmd, world);
    } catch (e) {
      console.error('[sitzung] Befehl', body.t, 'wirft', e);
      return { ok: false, reason: 'ungueltig', hint: 'Das hat gerade nicht geklappt.', events: [] };
    }
    if (!r.ok || r.repeated) {
      // Abgelehnt oder schon erledigt: nichts ändert sich. Hinweise der Simulation gehen trotzdem hinaus.
      verteile(r.events);
      return r;
    }
    if (!istKritisch(body, r.events)) {
      state = kopie;
      aenderung++;
      verteile(r.events);
      planeBuendel();
      return r;
    }
    kopie.revision = Math.max(kopie.revision, state.revision + 1);
    sperre++;
    try {
      await schreibe(kopie);
    } catch (e) {
      sperre--;
      spaetePose = null;
      console.warn('[sitzung] Schreiben gescheitert bei', body.t, text(e));
      verteile([{ t: 'save', grund: SAVE_FEHLER + 'befehl' }]);
      return { ok: false, reason: GRUND_SPEICHERN, hint: istSpeicherFehler(e) && e.code === 'voll' ? e.message : HINWEIS_SPEICHERN, events: [] };
    }
    sperre--;
    uebernimm(kopie);
    verteile(r.events);
    if (!r.events.some(e => e.t === 'save')) verteile([{ t: 'save', grund: 'befehl' }]);
    return r;
  }

  async function sichere(grund: string): Promise<boolean> {
    if (zu) return false;
    if (aenderung === gesichert) return true;   // der Speicher kennt diesen Stand schon
    const stand = aenderung;
    const snap = klon(state);
    snap.revision = state.revision + 1;
    letzterVersuch = now();
    try {
      await schreibe(snap);
    } catch (e) {
      console.warn('[sitzung] Sichern gescheitert:', grund, text(e));
      verteile([{ t: 'save', grund: SAVE_FEHLER + grund }]);
      return false;
    }
    state.revision = Math.max(state.revision, snap.revision);
    gesichert = stand;
    letzterVersuch = now();
    verteile([{ t: 'save', grund }]);
    return true;
  }

  async function importiere(roh: string): Promise<{ ok: true } | { ok: false; fehler: string }> {
    if (zu) return { ok: false, fehler: 'Diese Sitzung ist beendet.' };
    const p = pruefeImport(roh, sim);
    if (!p.ok) return p;
    sperre++;
    try {
      // 1) In einen getrennten Slot schreiben und zurücklesen – erst dann gilt die Datei als ladbar.
      const probe = klon(p.state);
      probe.slotId = SLOT_IMPORT;
      let gelesen: { state: unknown; meta: SaveMeta } | null;
      try {
        await store.write(SLOT_IMPORT, probe, metaVon(probe, SLOT_IMPORT, now()));
        gelesen = await store.read(SLOT_IMPORT);
      } catch (e) {
        return { ok: false, fehler: `Die Datei konnte nicht geprüft werden: ${text(e)} Dein Stand ist unverändert.` };
      } finally {
        void store.remove(SLOT_IMPORT).catch(() => undefined);
      }
      const v = gelesen ? sim.validate(gelesen.state) : null;
      if (!v || !v.ok || pruefsumme(gelesen?.state) !== pruefsumme(probe)) {
        return { ok: false, fehler: 'Die Datei hat die Prüfung im Speicher nicht bestanden. Dein Stand ist unverändert.' };
      }
      // 2) Den aktuellen Stand sichern (er wandert beim Ersetzen in die Sicherung).
      if (aenderung !== gesichert && !(await sichere('vor-import'))) {
        return { ok: false, fehler: 'Dein aktueller Stand konnte nicht gesichert werden. Der Import wurde abgebrochen.' };
      }
      // 3) Ersetzen. Schlägt das fehl, bleibt der aktuelle Stand gültig.
      const neu = v.state;
      neu.slotId = slotId;
      neu.revision = Math.max(neu.revision, state.revision + 1);
      try {
        await schreibe(neu);
      } catch (e) {
        verteile([{ t: 'save', grund: SAVE_FEHLER + 'import' }]);
        return { ok: false, fehler: `Der Import konnte nicht gespeichert werden: ${text(e)} Dein Stand ist unverändert.` };
      }
      spaetePose = null;
      uebernimm(neu);
      verteile([{ t: 'save', grund: 'import' }]);
      return { ok: true };
    } finally {
      sperre--;
    }
  }

  const api: Sitzung = {
    get state() { return state; },
    world,
    herkunft,
    get schreibt() { return sperre > 0; },

    send(body: CommandBody): Promise<CmdResult> {
      // Doppeltes Antippen: derselbe Befehl, während der erste noch wartet oder schreibt → Ergebnis des ersten.
      const sig = stabilJson(body);
      const laeuft = offen.get(sig);
      if (laeuft) return laeuft;
      const p: Promise<CmdResult> = reihe(() => fuehreAus(body)).finally(() => {
        if (offen.get(sig) === p) offen.delete(sig);
      });
      offen.set(sig, p);
      return p;
    },

    step(dt: number, move: MoveInput | null, moveYaw: number): void {
      // Während ein kritischer Befehl schreibt, ruht die Simulation: sonst gingen ihre Schritte beim Übernehmen verloren.
      if (zu || sperre > 0) return;
      const p = state.player.pos;
      const x = p.x, y = p.y, z = p.z, total = state.clock.total;
      const ereignisse = sim.tick(state, world, dt, move, moveYaw, gruende.size > 0);
      const q = state.player.pos;
      if (ereignisse.length > 0 || q.x !== x || q.y !== y || q.z !== z || state.clock.total !== total) aenderung++;
      if (ereignisse.length > 0) {
        verteile(ereignisse);
        // Auslöser über Ort/Zone ändern den Stand ohne Befehl – gleich sichern.
        if (ereignisse.some(e => WICHTIG.has(e.t))) void api.save('schritt');
        else if (ereignisse.some(e => e.t === 'zone')) void api.save('zone');
      }
      if (aenderung !== gesichert && wartendeSicherung === null) {
        const t = now();
        if (t - letzterVersuch >= zeiten.autoMs) {
          letzterVersuch = t;
          void api.save('auto');
        }
      }
    },

    on(fn: (e: GameEvent) => void): () => void {
      hoerer.add(fn);
      return () => { hoerer.delete(fn); };
    },

    pause(grund: string, an: boolean): void {
      if (an) gruende.add(grund); else gruende.delete(grund);
    },
    get paused() { return gruende.size > 0; },

    save(grund: string): Promise<boolean> {
      if (zu) return Promise.resolve(false);
      // Wartet schon eine Sicherung in der Schlange, deckt sie diesen Wunsch mit ab (sie liest den Stand erst beim Start).
      if (wartendeSicherung) return wartendeSicherung;
      if (buendel !== null) { clearTimeout(buendel); buendel = null; }
      const p: Promise<boolean> = reihe(() => {
        if (wartendeSicherung === p) wartendeSicherung = null;
        return sichere(grund);
      });
      wartendeSicherung = p;
      return p;
    },

    exportJson(): string {
      return baueExport(state, now());
    },

    importJson(roh: string): Promise<{ ok: true } | { ok: false; fehler: string }> {
      return reihe(() => importiere(roh));
    },

    setPlayerPose(pos: Vec3, yaw: number): void {
      setzePose(pos, yaw);
      if (sperre > 0) spaetePose = { pos: { x: pos.x, y: pos.y, z: pos.z }, yaw };
    },

    schliessen(): void {
      zu = true;
      if (buendel !== null) { clearTimeout(buendel); buendel = null; }
      hoerer.clear();
    },
  };
  return api;
}

/**
 * Start: prüft den Speicher, lädt oder legt an und liefert die Sitzung.
 * Ist der Speicher nicht erreichbar (privater Modus), scheitern alle drei Wege mit einem `SpeicherFehler`
 * (deutscher Text in `message`) – es wird nie still ohne Speicher weitergespielt.
 */
export function createBoot(deps: BootDeps): Boot {
  const { sim, store } = deps;
  const now = deps.now ?? (() => Date.now());
  const slotId = deps.slotId ?? SLOT_STANDARD;
  let aktiv: Sitzung | null = null;

  function starte(state: GameState, herkunft: Sitzung['herkunft']): Sitzung {
    aktiv?.schliessen();
    state.slotId = slotId;
    aktiv = createSession(deps, state, herkunft, true);
    // Dauerhaften Speicher erbitten (iOS räumt sonst bei Platzmangel). Antwort ist für den Start unerheblich.
    void Promise.resolve().then(() => store.persistRequest()).catch(() => false);
    return aktiv;
  }

  function version(roh: unknown): number | null {
    const v = (roh as { schemaVersion?: unknown } | null)?.schemaVersion;
    return typeof v === 'number' ? v : null;
  }

  return {
    async hasSave(): Promise<SaveMeta | null> {
      const liste = await store.list();
      return liste.find(m => m.slotId === slotId) ?? null;
    },

    async continueGame(): Promise<Sitzung> {
      let hauptDa = false, grund = '';
      try {
        const haupt = await store.read(slotId);
        if (haupt) {
          hauptDa = true;
          const v0 = version(haupt.state);
          if (v0 !== null && v0 !== SCHEMA_VERSION) {
            // Keine stille Umwandlung: eine andere Version wird weder geladen noch durch die Sicherung ersetzt.
            const art = v0 > SCHEMA_VERSION
              ? 'Er stammt aus einer neueren Fassung. Lade die App neu.'
              : 'Er stammt aus einer älteren Fassung und wird nicht ungeprüft umgewandelt.';
            throw new SpielstandFehler(
              'version',
              `Dein Spielstand hat Version ${v0}, dieses Spiel braucht Version ${SCHEMA_VERSION}. ${art} Es wurde nichts überschrieben.`,
            );
          }
          const v = sim.validate(haupt.state);
          if (v.ok) return starte(v.state, 'stand');
          grund = v.fehler;
        }
      } catch (e) {
        if (e instanceof SpielstandFehler) throw e;
        if (istSpeicherFehler(e) && e.code === 'nicht_verfuegbar') throw e;
        hauptDa = true;
        grund = text(e);
      }
      // Hauptstand fehlt oder ist kaputt → letzte gültige Sicherung versuchen.
      let sicherungDa = false;
      try {
        const sich = await store.readBackup(slotId);
        if (sich) {
          sicherungDa = true;
          const v = sim.validate(sich.state);
          if (v.ok) {
            // Sicherung über den kaputten Hauptstand legen, damit die nächste Sicherung wieder einen gültigen Vorgänger hat.
            const hebe = (store as StoreApi & { restoreBackup?: (slot: string) => Promise<boolean> }).restoreBackup;
            if (typeof hebe === 'function') await hebe.call(store, slotId).catch(() => false);
            return starte(v.state, 'sicherung');
          }
        }
      } catch (e) {
        if (istSpeicherFehler(e) && e.code === 'nicht_verfuegbar') throw e;
        sicherungDa = true;
      }
      if (!hauptDa && !sicherungDa) throw new SpielstandFehler('kein_stand', 'Es gibt noch keinen Spielstand. Starte ein neues Spiel.');
      throw new SpielstandFehler(
        'beschaedigt',
        `Der Spielstand ist beschädigt und die Sicherung lässt sich auch nicht laden${grund ? ` (${grund})` : ''}. Es wurde nichts überschrieben. Du kannst einen exportierten Stand einlesen oder neu beginnen.`,
      );
    },

    async newGame(): Promise<Sitzung> {
      const seed = zufall32() ?? (now() >>> 0);
      const state = sim.newGame(seed, slotId);
      state.slotId = slotId;
      // Die Revision bleibt im Slot aufsteigend, auch über einen Neuanfang hinweg.
      let vorher: SaveMeta | null = null;
      try {
        vorher = (await store.list()).find(m => m.slotId === slotId) ?? null;
      } catch (e) {
        if (istSpeicherFehler(e)) throw e;
        throw new SpeicherFehler('lesen', text(e), e);
      }
      if (vorher && vorher.revision >= state.revision) state.revision = vorher.revision + 1;
      // Sofort speichern. Ein vorhandener Stand wandert dabei in die Sicherung (Sache des Speichers).
      try {
        await store.write(slotId, state, metaVon(state, slotId, now()));
      } catch (e) {
        if (istSpeicherFehler(e)) throw e;
        throw new SpeicherFehler('schreiben', TEXT_SCHREIBEN, e);
      }
      return starte(state, 'neu');
    },
  };
}

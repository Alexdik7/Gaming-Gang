/**
 * Speicher-Attrappe für Tests und als Vorbild für das Verhalten des echten Speichers:
 * gleiche Regeln (ein Schreibvorgang = alles oder nichts, Sicherung des vorigen gültigen Stands, Prüfsumme),
 * dazu Stellschrauben, um Fehler und hängende Schreibvorgänge nachzustellen.
 */
import type { SaveMeta, StoreApi } from '../app/contracts';
import type { GameState } from '../domain/types';
import { SpeicherFehler, TEXT_BESCHAEDIGT, TEXT_NICHT_VERFUEGBAR, TEXT_SCHREIBEN } from './fehler';
import { klon, pruefsumme } from './pruefsumme';

export interface MemoryEintrag { state: unknown; meta: SaveMeta; pruefsumme: string }

export interface MemoryStore extends StoreApi {
  /** Die nächsten n Schreibvorgänge schlagen fehl (Standard 1). Nichts wird dabei verändert. */
  failNext(n?: number): void;
  /** aktuelle Stände je Slot – Tests dürfen hier direkt lesen und beschädigen */
  raw: Map<string, MemoryEintrag>;
  /** Sicherungen je Slot */
  backups: Map<string, MemoryEintrag>;
  /** Ab jetzt hängen Schreibvorgänge, bis die zurückgegebene Funktion gerufen wird. */
  hold(): () => void;
  /** Zahl der gelungenen Schreibvorgänge */
  writes: number;
  /** Zahl aller Schreibversuche (auch fehlgeschlagene und hängende) */
  attempts: number;
  /** false = verhält sich wie ein Browser ohne IndexedDB */
  available: boolean;
  restoreBackup(slotId: string): Promise<boolean>;
}

export function createMemoryStore(): MemoryStore {
  let fehler = 0;
  let riegel: Promise<void> | null = null;

  const gueltig = (e: MemoryEintrag | undefined): e is MemoryEintrag => !!e && pruefsumme(e.state) === e.pruefsumme;
  const pruefe = () => {
    if (!store.available) throw new SpeicherFehler('nicht_verfuegbar', TEXT_NICHT_VERFUEGBAR);
  };
  const liefere = (e: MemoryEintrag | undefined) => {
    if (!e) return null;
    if (!gueltig(e)) throw new SpeicherFehler('beschaedigt', TEXT_BESCHAEDIGT);
    return { state: klon(e.state), meta: { ...e.meta } };
  };

  const store: MemoryStore = {
    raw: new Map(),
    backups: new Map(),
    writes: 0,
    attempts: 0,
    available: true,

    failNext(n = 1) { fehler += n; },

    hold() {
      let los!: () => void;
      const p = new Promise<void>(ok => { los = ok; });
      riegel = p;
      return () => { if (riegel === p) riegel = null; los(); };
    },

    async write(slotId: string, state: GameState, meta: SaveMeta) {
      store.attempts++;
      pruefe();
      // Wie IndexedDB: der Klon entsteht sofort, spätere Änderungen am Zustand wirken nicht mehr.
      const neu: MemoryEintrag = { state: klon(state), meta: { ...meta, slotId }, pruefsumme: pruefsumme(state) };
      if (riegel) await riegel;
      if (fehler > 0) {
        fehler--;
        throw new SpeicherFehler('schreiben', TEXT_SCHREIBEN);
      }
      // „Transaktion“: beide Ablagen ändern sich im selben Atemzug.
      const alt = store.raw.get(slotId);
      if (gueltig(alt)) store.backups.set(slotId, alt);
      store.raw.set(slotId, neu);
      store.writes++;
    },

    async read(slotId) { pruefe(); return liefere(store.raw.get(slotId)); },
    async readBackup(slotId) { pruefe(); return liefere(store.backups.get(slotId)); },
    async list() { pruefe(); return [...store.raw.values()].map(e => ({ ...e.meta })); },
    async remove(slotId) { pruefe(); store.raw.delete(slotId); store.backups.delete(slotId); },
    async persistRequest() { return false; },

    async restoreBackup(slotId) {
      pruefe();
      const b = store.backups.get(slotId);
      if (!gueltig(b)) return false;
      store.raw.set(slotId, { state: klon(b.state), meta: { ...b.meta }, pruefsumme: b.pruefsumme });
      return true;
    },
  };
  return store;
}

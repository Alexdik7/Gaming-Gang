/**
 * Speicher in IndexedDB. Datenbank „krautkiez-grauhaven“, Version 1.
 * Ablagen (Schlüssel jeweils die slotId):
 *   saves    aktueller Stand (strukturierter Klon des Spielzustands)
 *   backups  letzter gültiger Stand davor, samt seinen Metadaten
 *   meta     Metadaten des aktuellen Stands mit Prüfsumme (klein, für die Startseite getrennt lesbar)
 * Jeder Schreibvorgang ist GENAU EINE Transaktion und gilt erst bei oncomplete als gelungen.
 * Kein localStorage, kein Zugriff auf Classic (kk.save). Kein DOM-Zugriff beim Import dieser Datei.
 */
import type { SaveMeta, StoreApi } from '../app/contracts';
import type { GameState } from '../domain/types';
import {
  SpeicherFehler, TEXT_BESCHAEDIGT, TEXT_LESEN, TEXT_NICHT_VERFUEGBAR, TEXT_SCHREIBEN, TEXT_VOLL, istSpeicherFehler,
} from './fehler';
import { pruefsumme } from './pruefsumme';

export const DB_NAME = 'krautkiez-grauhaven';
export const DB_VERSION = 1;
const SAVES = 'saves', BACKUPS = 'backups', META = 'meta';
const ALLE = [SAVES, BACKUPS, META];

type MetaMitSumme = SaveMeta & { pruefsumme: string };
interface Sicherung { state: unknown; meta: MetaMitSumme }

export interface IdbStore extends StoreApi {
  /** Kopiert die Sicherung über den (beschädigten) Hauptstand. Die Sicherung selbst bleibt. false = keine gültige Sicherung. */
  restoreBackup(slotId: string): Promise<boolean>;
  /** Verbindung schließen (Tests, Update). Der nächste Zugriff öffnet neu. */
  close(): void;
}

/** Zeichen dafür, dass die Verbindung weg war, bevor etwas geschrieben wurde – dann darf einmal wiederholt werden. */
class VerbindungWeg extends Error {}

function ohneSumme(m: MetaMitSumme): SaveMeta {
  const { pruefsumme: _weg, ...rest } = m;
  return rest;
}

function uebersetze(e: unknown, beimLesen: boolean): SpeicherFehler {
  if (istSpeicherFehler(e)) return e;
  const name = (e as { name?: string } | null)?.name ?? '';
  if (name === 'QuotaExceededError') return new SpeicherFehler('voll', TEXT_VOLL, e);
  return beimLesen ? new SpeicherFehler('lesen', TEXT_LESEN, e) : new SpeicherFehler('schreiben', TEXT_SCHREIBEN, e);
}

/**
 * @param dbName  Name der Datenbank (Tests nehmen eigene Namen)
 * @param fabrik  nur für Tests: eigene IDBFactory; null = „IndexedDB fehlt“
 */
export function createIdbStore(dbName: string = DB_NAME, fabrik?: IDBFactory | null): IdbStore {
  let offen: Promise<IDBDatabase> | null = null;
  let verbindung: IDBDatabase | null = null;

  function vergiss(db?: IDBDatabase): void {
    if (db && verbindung !== db) return;
    verbindung = null;
    offen = null;
  }

  function oeffne(): Promise<IDBDatabase> {
    if (offen) return offen;
    const p = new Promise<IDBDatabase>((ok, nein) => {
      let idb: IDBFactory | null | undefined;
      try {
        idb = fabrik !== undefined ? fabrik : (globalThis as { indexedDB?: IDBFactory }).indexedDB;
      } catch (e) {
        nein(new SpeicherFehler('nicht_verfuegbar', TEXT_NICHT_VERFUEGBAR, e));
        return;
      }
      if (!idb) {
        nein(new SpeicherFehler('nicht_verfuegbar', TEXT_NICHT_VERFUEGBAR));
        return;
      }
      let req: IDBOpenDBRequest;
      try {
        req = idb.open(dbName, DB_VERSION);
      } catch (e) {
        nein(new SpeicherFehler('nicht_verfuegbar', TEXT_NICHT_VERFUEGBAR, e));
        return;
      }
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const name of ALLE) if (!db.objectStoreNames.contains(name)) db.createObjectStore(name);
      };
      req.onsuccess = () => {
        const db = req.result;
        verbindung = db;
        // Eine neuere App-Version will die Datenbank ändern: Verbindung freigeben statt blockieren.
        db.onversionchange = () => { db.close(); vergiss(db); };
        // iOS trennt die Verbindung nach langer Zeit im Hintergrund gelegentlich.
        db.onclose = () => vergiss(db);
        ok(db);
      };
      req.onerror = () => nein(new SpeicherFehler('nicht_verfuegbar', TEXT_NICHT_VERFUEGBAR, req.error));
    });
    offen = p;
    p.catch(() => { if (offen === p) offen = null; });
    return p;
  }

  /**
   * Eine Transaktion. `arbeit` läuft synchron beim Anlegen und darf nur IDB-Anfragen stellen (kein await auf Fremdes).
   * Erfüllt sich erst bei oncomplete; jeder Fehler oder Abbruch lässt das Versprechen scheitern.
   */
  function transaktion<T>(db: IDBDatabase, modus: IDBTransactionMode, arbeit: (t: IDBTransaction, setze: (v: T) => void) => void): Promise<T> {
    return new Promise<T>((ok, nein) => {
      let t: IDBTransaction;
      try {
        t = db.transaction(ALLE, modus);
      } catch (e) {
        nein(new VerbindungWeg(String(e)));
        return;
      }
      let wert: T | undefined, fertig = false, eigener: unknown = null;
      const scheitere = (e: unknown) => {
        if (fertig) return;
        fertig = true;
        nein(uebersetze(eigener ?? e, modus === 'readonly'));
      };
      t.oncomplete = () => { if (!fertig) { fertig = true; ok(wert as T); } };
      t.onabort = () => scheitere(t.error);
      t.onerror = () => scheitere(t.error);
      const abbruch = (e: unknown) => {
        eigener = e;
        try { t.abort(); } catch { scheitere(e); }
      };
      // Fehler in den Rückrufen der Anfragen brechen die Transaktion ebenfalls ab (siehe sicher()).
      (t as IDBTransaction & { __abbruch?: (e: unknown) => void }).__abbruch = abbruch;
      try {
        arbeit(t, v => { wert = v; });
      } catch (e) {
        abbruch(e);
      }
    });
  }

  /** Rückruf einer Anfrage so einpacken, dass ein Fehler darin die ganze Transaktion zurückrollt. */
  function sicher(t: IDBTransaction, fn: () => void): () => void {
    return () => {
      try {
        fn();
      } catch (e) {
        (t as IDBTransaction & { __abbruch?: (e: unknown) => void }).__abbruch?.(e);
      }
    };
  }

  async function mitDb<T>(beimLesen: boolean, fn: (db: IDBDatabase) => Promise<T>): Promise<T> {
    for (let versuch = 0; ; versuch++) {
      const db = await oeffne();
      try {
        return await fn(db);
      } catch (e) {
        if (e instanceof VerbindungWeg) {
          vergiss(db);
          if (versuch === 0) continue;   // genau einmal neu öffnen und wiederholen
          throw new SpeicherFehler(beimLesen ? 'lesen' : 'schreiben', beimLesen ? TEXT_LESEN : TEXT_SCHREIBEN, e);
        }
        throw e;
      }
    }
  }

  function gueltig(state: unknown, meta: MetaMitSumme | undefined): boolean {
    return state !== undefined && !!meta && typeof meta.pruefsumme === 'string' && pruefsumme(state) === meta.pruefsumme;
  }

  function write(slotId: string, state: GameState, meta: SaveMeta): Promise<void> {
    return mitDb(false, db => transaktion<void>(db, 'readwrite', t => {
      const saves = t.objectStore(SAVES), backups = t.objectStore(BACKUPS), metas = t.objectStore(META);
      const alt = saves.get(slotId);
      const altMeta = metas.get(slotId);
      // Anfragen werden in Reihenfolge beantwortet: beim zweiten Erfolg liegen beide Ergebnisse vor.
      altMeta.onsuccess = sicher(t, () => {
        const a: unknown = alt.result, m = altMeta.result as MetaMitSumme | undefined;
        // Nur ein unbeschädigter alter Stand darf die bisherige Sicherung ersetzen.
        if (gueltig(a, m)) backups.put({ state: a, meta: m } as Sicherung, slotId);
        // Summe und Klon entstehen im selben Augenblick – der Zustand kann sich danach ändern, ohne zu stören.
        const summe = pruefsumme(state);
        saves.put(state, slotId);
        metas.put({ ...meta, slotId, pruefsumme: summe } as MetaMitSumme, slotId);
      });
    }));
  }

  function lies(ablage: 'haupt' | 'sicherung', slotId: string): Promise<{ state: unknown; meta: SaveMeta } | null> {
    return mitDb(true, db => transaktion<{ state: unknown; meta: SaveMeta } | null>(db, 'readonly', (t, setze) => {
      setze(null);
      if (ablage === 'haupt') {
        const s = t.objectStore(SAVES).get(slotId);
        const m = t.objectStore(META).get(slotId);
        m.onsuccess = sicher(t, () => {
          const state: unknown = s.result, meta = m.result as MetaMitSumme | undefined;
          if (state === undefined && !meta) return;
          if (!gueltig(state, meta)) throw new SpeicherFehler('beschaedigt', TEXT_BESCHAEDIGT);
          setze({ state, meta: ohneSumme(meta as MetaMitSumme) });
        });
      } else {
        const b = t.objectStore(BACKUPS).get(slotId);
        b.onsuccess = sicher(t, () => {
          const e = b.result as Sicherung | undefined;
          if (!e) return;
          if (!gueltig(e.state, e.meta)) throw new SpeicherFehler('beschaedigt', TEXT_BESCHAEDIGT);
          setze({ state: e.state, meta: ohneSumme(e.meta) });
        });
      }
    }));
  }

  return {
    write,
    read: slotId => lies('haupt', slotId),
    readBackup: slotId => lies('sicherung', slotId),

    list() {
      return mitDb(true, db => transaktion<SaveMeta[]>(db, 'readonly', (t, setze) => {
        setze([]);
        const alle = t.objectStore(META).getAll();
        alle.onsuccess = sicher(t, () => setze((alle.result as MetaMitSumme[]).map(ohneSumme)));
      }));
    },

    remove(slotId) {
      return mitDb(false, db => transaktion<void>(db, 'readwrite', t => {
        for (const name of ALLE) t.objectStore(name).delete(slotId);
      }));
    },

    restoreBackup(slotId) {
      return mitDb(false, db => transaktion<boolean>(db, 'readwrite', (t, setze) => {
        setze(false);
        const b = t.objectStore(BACKUPS).get(slotId);
        b.onsuccess = sicher(t, () => {
          const e = b.result as Sicherung | undefined;
          if (!e || !gueltig(e.state, e.meta)) return;
          t.objectStore(SAVES).put(e.state, slotId);
          t.objectStore(META).put(e.meta, slotId);
          setze(true);
        });
      }));
    },

    async persistRequest() {
      try {
        const nav = (globalThis as { navigator?: { storage?: { persist?: () => Promise<boolean>; persisted?: () => Promise<boolean> } } }).navigator;
        const st = nav?.storage;
        if (!st || typeof st.persist !== 'function') return false;
        if (typeof st.persisted === 'function' && (await st.persisted())) return true;
        return !!(await st.persist());
      } catch {
        return false;
      }
    },

    close() {
      const db = verbindung;
      vergiss();
      try { db?.close(); } catch { /* schon zu */ }
    },
  };
}

/** Lage des Browser-Speichers für die Einstellungen: dauerhaft zugesagt? wie viel Platz ist frei? null = unbekannt. */
export async function speicherLage(): Promise<{ dauerhaft: boolean | null; freiBytes: number | null }> {
  try {
    const st = (globalThis as { navigator?: { storage?: { persisted?: () => Promise<boolean>; estimate?: () => Promise<{ quota?: number; usage?: number }> } } }).navigator?.storage;
    const dauerhaft = st && typeof st.persisted === 'function' ? await st.persisted() : null;
    const e = st && typeof st.estimate === 'function' ? await st.estimate() : null;
    const freiBytes = e && typeof e.quota === 'number' && typeof e.usage === 'number' ? Math.max(0, e.quota - e.usage) : null;
    return { dauerhaft, freiBytes };
  } catch {
    return { dauerhaft: null, freiBytes: null };
  }
}

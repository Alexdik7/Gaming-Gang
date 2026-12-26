import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import type { SaveMeta } from '../src/app/contracts';
import type { GameState } from '../src/domain/types';
import { DB_NAME, createIdbStore } from '../src/storage/idb';
import { SpeicherFehler } from '../src/storage/fehler';
import { hashText, pruefsumme, stabilJson } from '../src/storage/pruefsumme';
import { neuerZustand } from './session-attrappe';

let nr = 0;
const frisch = () => createIdbStore(`test-${++nr}-${Date.now()}`);

function meta(s: GameState, savedAt = 1000): SaveMeta {
  return { slotId: s.slotId, revision: s.revision, day: s.clock.day, minute: s.clock.minute, cent: s.cent, mission: 'M01', name: '', savedAt, schemaVersion: s.schemaVersion };
}
function stand(cent: number, revision: number): GameState {
  const s = neuerZustand(7);
  s.cent = cent;
  s.revision = revision;
  return s;
}
/** roher Zugriff an der Ablage vorbei, um Schäden nachzustellen */
function roh(name: string, ablage: string, slot: string, wert: unknown): Promise<void> {
  return new Promise((ok, nein) => {
    const req = indexedDB.open(name);
    req.onsuccess = () => {
      const db = req.result;
      const t = db.transaction(ablage, 'readwrite');
      t.objectStore(ablage).put(wert, slot);
      t.oncomplete = () => { db.close(); ok(); };
      t.onerror = () => nein(t.error);
    };
    req.onerror = () => nein(req.error);
  });
}

describe('Prüfsumme', () => {
  it('hängt nicht von der Reihenfolge der Schlüssel ab', () => {
    expect(stabilJson({ b: 1, a: [1, { d: 2, c: 3 }] })).toBe('{"a":[1,{"c":3,"d":2}],"b":1}');
    expect(pruefsumme({ a: 1, b: { x: 1, y: 2 } })).toBe(pruefsumme({ b: { y: 2, x: 1 }, a: 1 }));
  });
  it('verhält sich bei undefined, NaN und −0 wie JSON', () => {
    const o = { a: undefined, b: NaN, c: -0, d: [undefined, 1], e: 'ä"\n' };
    expect(stabilJson(o)).toBe(stabilJson(JSON.parse(JSON.stringify(o))));
  });
  it('erkennt jede kleine Änderung am Stand', () => {
    const a = stand(8000, 3), b = stand(8001, 3);
    expect(pruefsumme(a)).not.toBe(pruefsumme(b));
    expect(pruefsumme(a)).toBe(pruefsumme(structuredClone(a)));
    expect(hashText('abc')).toMatch(/^[0-9a-f]{14}$/);
  });
});

describe('IndexedDB-Speicher', () => {
  it('heißt krautkiez-grauhaven und hat die drei Ablagen', async () => {
    expect(DB_NAME).toBe('krautkiez-grauhaven');
    const fabrik = new IDBFactory();
    const st = createIdbStore(undefined, fabrik);
    await st.write('slot1', stand(0, 1), meta(stand(0, 1)));
    st.close();
    const namen = await new Promise<string[]>(ok => {
      const r = fabrik.open(DB_NAME);
      r.onsuccess = () => { ok([...r.result.objectStoreNames]); r.result.close(); };
    });
    expect(namen.sort()).toEqual(['backups', 'meta', 'saves']);
  });

  it('schreibt, liest und hält den vorigen Stand als Sicherung', async () => {
    const st = frisch();
    expect(await st.read('slot1')).toBeNull();
    expect(await st.readBackup('slot1')).toBeNull();
    expect(await st.list()).toEqual([]);

    const a = stand(0, 1);
    await st.write('slot1', a, meta(a, 111));
    const gelesen = await st.read('slot1');
    expect(gelesen?.state).toEqual(a);
    expect(gelesen?.state).not.toBe(a);
    expect(gelesen?.meta).toEqual(meta(a, 111));
    expect(await st.readBackup('slot1')).toBeNull();

    const b = stand(8000, 2);
    await st.write('slot1', b, meta(b, 222));
    expect((await st.read('slot1'))?.state).toEqual(b);
    const sich = await st.readBackup('slot1');
    expect(sich?.state).toEqual(a);
    expect(sich?.meta.revision).toBe(1);
    expect(sich?.meta.savedAt).toBe(111);

    const c = stand(9300, 3);
    await st.write('slot1', c, meta(c, 333));
    expect((await st.readBackup('slot1'))?.state).toEqual(b);
    expect(await st.list()).toEqual([meta(c, 333)]);
  });

  it('legt einen Klon ab: spätere Änderungen am Zustand wirken nicht', async () => {
    const st = frisch();
    const a = stand(100, 1);
    const p = st.write('slot1', a, meta(a));
    await p;
    a.cent = 999;
    a.inventory.muster001 = 5;
    const g = (await st.read('slot1'))?.state as GameState;
    expect(g.cent).toBe(100);
    expect(g.inventory.muster001).toBeUndefined();
  });

  it('trennt Slots, list und remove', async () => {
    const st = frisch();
    const a = stand(1, 1), b = stand(2, 1);
    b.slotId = 'hand1';
    await st.write('slot1', a, meta(a));
    await st.write('hand1', b, meta(b));
    await st.write('hand1', b, meta(b));
    expect((await st.list()).map(m => m.slotId).sort()).toEqual(['hand1', 'slot1']);
    await st.remove('hand1');
    expect(await st.read('hand1')).toBeNull();
    expect(await st.readBackup('hand1')).toBeNull();
    expect((await st.list()).map(m => m.slotId)).toEqual(['slot1']);
    expect((await st.read('slot1'))?.state).toEqual(a);
  });

  it('abgebrochene Transaktion: Versprechen scheitert, alter Stand UND alte Sicherung bleiben', async () => {
    const st = frisch();
    const a = stand(0, 1), b = stand(8000, 2);
    await st.write('slot1', a, meta(a, 1));
    await st.write('slot1', b, meta(b, 2));

    // Ein Zustand, der sich nicht ablegen lässt: die Sicherungskopie ist in der Transaktion schon angefordert,
    // dann scheitert das Schreiben des neuen Stands → alles wird zurückgerollt.
    const kaputt = stand(9300, 3) as GameState & { unfug?: unknown };
    kaputt.unfug = () => 1;
    await expect(st.write('slot1', kaputt, meta(kaputt, 3))).rejects.toMatchObject({ name: 'SpeicherFehler', code: 'schreiben' });

    expect((await st.read('slot1'))?.state).toEqual(b);
    expect((await st.read('slot1'))?.meta.savedAt).toBe(2);
    expect((await st.readBackup('slot1'))?.state).toEqual(a);

    // Metadaten, die sich nicht ablegen lassen: der neue Stand ist schon angefordert und wird ebenfalls zurückgenommen.
    const c = stand(9300, 3);
    const boeseMeta = { ...meta(c, 3), name: (() => 'x') as unknown as string };
    await expect(st.write('slot1', c, boeseMeta)).rejects.toBeInstanceOf(SpeicherFehler);
    expect((await st.read('slot1'))?.state).toEqual(b);
    expect((await st.readBackup('slot1'))?.state).toEqual(a);

    // Danach geht Schreiben wieder ganz normal.
    await st.write('slot1', c, meta(c, 4));
    expect((await st.read('slot1'))?.state).toEqual(c);
    expect((await st.readBackup('slot1'))?.state).toEqual(b);
  });

  it('erkennt einen beschädigten Stand an der Prüfsumme und hebt die gute Sicherung nicht auf', async () => {
    const name = `test-schaden-${Date.now()}`;
    const st = createIdbStore(name);
    const a = stand(0, 1), b = stand(8000, 2);
    await st.write('slot1', a, meta(a));
    await st.write('slot1', b, meta(b));
    st.close();

    const verdorben = structuredClone(b);
    verdorben.cent = 999999;
    await roh(name, 'saves', 'slot1', verdorben);

    await expect(st.read('slot1')).rejects.toMatchObject({ code: 'beschaedigt' });
    expect((await st.readBackup('slot1'))?.state).toEqual(a);

    // Der nächste Schreibvorgang darf den verdorbenen Stand nicht über die gute Sicherung kopieren.
    const c = stand(8000, 3);
    await st.write('slot1', c, meta(c));
    expect((await st.read('slot1'))?.state).toEqual(c);
    expect((await st.readBackup('slot1'))?.state).toEqual(a);
  });

  it('restoreBackup legt die Sicherung über den beschädigten Hauptstand', async () => {
    const name = `test-heben-${Date.now()}`;
    const st = createIdbStore(name);
    const a = stand(0, 1), b = stand(8000, 2);
    expect(await st.restoreBackup('slot1')).toBe(false);
    await st.write('slot1', a, meta(a));
    await st.write('slot1', b, meta(b));
    st.close();
    await roh(name, 'saves', 'slot1', { quatsch: true });
    expect(await st.restoreBackup('slot1')).toBe(true);
    expect((await st.read('slot1'))?.state).toEqual(a);
    expect((await st.readBackup('slot1'))?.state).toEqual(a);
  });

  it('meldet fehlendes IndexedDB klar und auf Deutsch', async () => {
    const ohne = createIdbStore('egal', null);
    for (const p of [ohne.list(), ohne.read('slot1'), ohne.readBackup('slot1'), ohne.write('slot1', stand(0, 1), meta(stand(0, 1))), ohne.remove('slot1')]) {
      await expect(p).rejects.toMatchObject({ name: 'SpeicherFehler', code: 'nicht_verfuegbar' });
    }
    await expect(ohne.list()).rejects.toThrow(/Browser lässt hier kein Speichern zu/);

    // Privater Modus: open() wirft oder meldet einen Fehler.
    const wirft = { open() { throw new DOMException('verboten', 'SecurityError'); } } as unknown as IDBFactory;
    await expect(createIdbStore('egal', wirft).list()).rejects.toMatchObject({ code: 'nicht_verfuegbar' });
    const scheitert = {
      open() {
        const req = { error: new DOMException('nein', 'UnknownError') } as { error: DOMException; onerror?: () => void };
        setTimeout(() => req.onerror?.(), 0);
        return req;
      },
    } as unknown as IDBFactory;
    await expect(createIdbStore('egal', scheitert).read('slot1')).rejects.toMatchObject({ code: 'nicht_verfuegbar' });
  });

  it('öffnet nach verlorener Verbindung neu', async () => {
    const st = frisch();
    const a = stand(5, 1);
    await st.write('slot1', a, meta(a));
    st.close();
    expect((await st.read('slot1'))?.state).toEqual(a);
    const b = stand(6, 2);
    st.close();
    await st.write('slot1', b, meta(b));
    expect((await st.read('slot1'))?.state).toEqual(b);
  });

  it('wiederholt einmal, wenn die Verbindung von außen geschlossen wurde', async () => {
    const fabrik = new IDBFactory();
    let letzte: IDBDatabase | null = null, geoeffnet = 0;
    const spion = {
      open: (n: string, v?: number) => {
        geoeffnet++;
        const r = fabrik.open(n, v);
        r.addEventListener('success', () => { letzte = r.result; });
        return r;
      },
    } as unknown as IDBFactory;
    const st = createIdbStore('abriss', spion);
    const a = stand(5, 1);
    await st.write('slot1', a, meta(a));
    (letzte as IDBDatabase | null)?.close();   // wie iOS nach langer Pause: Verbindung weg, ohne dass der Speicher es weiß
    const b = stand(6, 2);
    await st.write('slot1', b, meta(b));
    expect(geoeffnet).toBe(2);
    expect((await st.read('slot1'))?.state).toEqual(b);
    expect((await st.readBackup('slot1'))?.state).toEqual(a);
  });

  it('persistRequest fragt navigator.storage, falls vorhanden', async () => {
    const st = frisch();
    const alt = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    try {
      Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
      expect(await st.persistRequest()).toBe(false);
      let gefragt = 0;
      Object.defineProperty(globalThis, 'navigator', { value: { storage: { persisted: async () => false, persist: async () => { gefragt++; return true; } } }, configurable: true });
      expect(await st.persistRequest()).toBe(true);
      expect(gefragt).toBe(1);
      Object.defineProperty(globalThis, 'navigator', { value: { storage: { persist: async () => { throw new Error('nein'); } } }, configurable: true });
      expect(await st.persistRequest()).toBe(false);
    } finally {
      if (alt) Object.defineProperty(globalThis, 'navigator', alt); else delete (globalThis as { navigator?: unknown }).navigator;
    }
  });
});

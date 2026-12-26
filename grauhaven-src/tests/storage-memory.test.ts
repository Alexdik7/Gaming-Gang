import { describe, expect, it } from 'vitest';
import type { SaveMeta } from '../src/app/contracts';
import type { GameState } from '../src/domain/types';
import { createMemoryStore } from '../src/storage/memory';
import { atem, neuerZustand } from './session-attrappe';

function meta(s: GameState, savedAt = 1): SaveMeta {
  return { slotId: s.slotId, revision: s.revision, day: 1, minute: 0, cent: s.cent, mission: 'M01', name: '', savedAt, schemaVersion: s.schemaVersion };
}
function stand(cent: number, revision: number): GameState {
  const s = neuerZustand(3);
  s.cent = cent;
  s.revision = revision;
  return s;
}

describe('Speicher-Attrappe', () => {
  it('verhält sich wie der echte Speicher: Klon, Sicherung, Liste, Entfernen', async () => {
    const st = createMemoryStore();
    const a = stand(0, 1), b = stand(8000, 2);
    await st.write('slot1', a, meta(a));
    a.cent = 77;   // nachträgliche Änderung darf nicht durchschlagen
    expect(((await st.read('slot1'))?.state as GameState).cent).toBe(0);
    await st.write('slot1', b, meta(b));
    expect(((await st.read('slot1'))?.state as GameState).cent).toBe(8000);
    expect(((await st.readBackup('slot1'))?.state as GameState).cent).toBe(0);
    expect(st.writes).toBe(2);
    expect((await st.list()).map(m => m.revision)).toEqual([2]);
    const g1 = await st.read('slot1'), g2 = await st.read('slot1');
    expect(g1?.state).not.toBe(g2?.state);
    await st.remove('slot1');
    expect(await st.read('slot1')).toBeNull();
    expect(await st.readBackup('slot1')).toBeNull();
  });

  it('failNext lässt genau n Schreibvorgänge scheitern und ändert dabei nichts', async () => {
    const st = createMemoryStore();
    const a = stand(0, 1), b = stand(8000, 2);
    await st.write('slot1', a, meta(a));
    st.failNext(2);
    await expect(st.write('slot1', b, meta(b))).rejects.toMatchObject({ code: 'schreiben' });
    await expect(st.write('slot1', b, meta(b))).rejects.toThrow(/Speichern hat nicht geklappt/);
    expect(((await st.read('slot1'))?.state as GameState).cent).toBe(0);
    expect(await st.readBackup('slot1')).toBeNull();
    await st.write('slot1', b, meta(b));
    expect(((await st.read('slot1'))?.state as GameState).cent).toBe(8000);
    expect(st.writes).toBe(2);
    expect(st.attempts).toBe(4);
  });

  it('hold lässt Schreibvorgänge hängen, bis sie freigegeben werden', async () => {
    const st = createMemoryStore();
    const a = stand(0, 1), b = stand(8000, 2);
    await st.write('slot1', a, meta(a));
    const los = st.hold();
    let fertig = false;
    const p = st.write('slot1', b, meta(b)).then(() => { fertig = true; });
    await atem(5);
    expect(fertig).toBe(false);
    expect(((await st.read('slot1'))?.state as GameState).cent).toBe(0);
    los();
    await p;
    expect(((await st.read('slot1'))?.state as GameState).cent).toBe(8000);
  });

  it('erkennt Schäden und kann die Sicherung zurückholen', async () => {
    const st = createMemoryStore();
    const a = stand(0, 1), b = stand(8000, 2);
    await st.write('slot1', a, meta(a));
    await st.write('slot1', b, meta(b));
    (st.raw.get('slot1')!.state as GameState).cent = 5;
    await expect(st.read('slot1')).rejects.toMatchObject({ code: 'beschaedigt' });
    // Ein beschädigter Stand ersetzt die gute Sicherung nicht.
    const c = stand(1, 3);
    await st.write('slot1', c, meta(c));
    expect(((await st.readBackup('slot1'))?.state as GameState).cent).toBe(0);
    (st.raw.get('slot1')!.state as GameState).cent = 6;
    expect(await st.restoreBackup('slot1')).toBe(true);
    expect(((await st.read('slot1'))?.state as GameState).cent).toBe(0);
  });

  it('available = false meldet den fehlenden Speicher', async () => {
    const st = createMemoryStore();
    st.available = false;
    await expect(st.list()).rejects.toMatchObject({ name: 'SpeicherFehler', code: 'nicht_verfuegbar' });
    await expect(st.write('slot1', stand(0, 1), meta(stand(0, 1)))).rejects.toMatchObject({ code: 'nicht_verfuegbar' });
  });
});

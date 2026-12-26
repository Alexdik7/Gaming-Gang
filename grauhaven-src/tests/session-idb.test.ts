/**
 * Sitzung über dem echten IndexedDB-Speicher (fake-indexeddb): Neuladen = neue Verbindung zur selben Datenbank.
 * Dazu, sobald vorhanden, dieselben Kernfälle mit der echten Simulation und der echten Welt.
 */
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { SimApi, StoreApi, World } from '../src/app/contracts';
import type { GameEvent, GameState, Vec3 } from '../src/domain/types';
import { createIdbStore } from '../src/storage/idb';
import { createMemoryStore } from '../src/storage/memory';
import { stabilJson } from '../src/storage/pruefsumme';
import { GRUND_SPEICHERN, SLOT_IMPORT, createBoot, saveFehlgeschlagen } from '../src/session/session';
import { atem, createAttrappenSim, createAttrappenWelt } from './session-attrappe';

let nr = 0;
const name = () => `test-sitzung-${++nr}-${Date.now()}`;
const world = createAttrappenWelt();
const starte = (store: StoreApi) => createBoot({ sim: createAttrappenSim(), world, store, zeiten: { buendelMs: 20 } });

describe('Sitzung · echter IndexedDB-Speicher', () => {
  it('ein ganzer Durchlauf übersteht das Schließen: 93 €, Muster weg, keine zweite Zahlung', async () => {
    const db = name();
    const st1 = createIdbStore(db);
    const s = await starte(st1).newGame();
    expect((await s.send({ t: 'OpenEnvelope' })).ok).toBe(true);
    expect((await s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' })).ok).toBe(true);
    await s.send({ t: 'SetCamera', choice: 'schulter' });
    s.setPlayerPose({ x: 12, y: 0, z: 3 }, 0.5);
    s.step(1 / 30, null, 0);
    expect((await s.send({ t: 'DeliverSample', order: 'order:benno-001' })).ok).toBe(true);
    st1.close();

    const st2 = createIdbStore(db);
    const boot = starte(st2);
    expect(await boot.hasSave()).toMatchObject({ slotId: 'slot1', cent: 9300, revision: s.state.revision });
    const neu = await boot.continueGame();
    expect(neu.herkunft).toBe('stand');
    expect(neu.state).toEqual(s.state);
    expect(neu.state.cent).toBe(9300);
    expect(neu.state.player.zone).toBe('hof');
    expect(neu.state.camera).toBe('schulter');
    expect(neu.state.inventory.muster001).toBe(0);
    const r = await neu.send({ t: 'DeliverSample', order: 'order:benno-001' });
    expect(r.repeated).toBe(true);
    expect(neu.state.cent).toBe(9300);
    // Die Sicherung ist der Stand direkt vor der Übergabe.
    const sich = (await st2.readBackup('slot1'))?.state as GameState;
    expect(sich.cent).toBe(8000);
    expect(sich.inventory.muster001).toBe(1);
    st2.close();
  });

  it('Neu laden, während das Schreiben der Übergabe noch aussteht: Stand davor; danach: Stand danach', async () => {
    const db = name();
    const idb = createIdbStore(db);
    // Der Schreibvorgang der Übergabe wird vor der Transaktion angehalten (wie eine träge Platte).
    let riegel: Promise<void> | null = null;
    const traege: StoreApi = { ...idb, write: async (slot, state, meta) => { if (riegel) await riegel; return idb.write(slot, state, meta); } };
    const s = await starte(traege).newGame();
    await s.send({ t: 'OpenEnvelope' });
    await s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' });
    let los!: () => void;
    riegel = new Promise<void>(ok => { los = ok; });
    const ev: GameEvent[] = [];
    s.on(e => ev.push(e));
    const offen = s.send({ t: 'DeliverSample', order: 'order:benno-001' });
    await atem(5);

    const davor = await starte(createIdbStore(db)).continueGame();
    expect(davor.state.cent).toBe(8000);
    expect(davor.state.inventory.muster001).toBe(1);
    expect(davor.state.orders[0].status).toBe('aktiv');
    expect(ev).toEqual([]);                       // noch keine Erfolgsmeldung in der laufenden Sitzung
    expect(s.state.cent).toBe(8000);

    los();
    expect((await offen).ok).toBe(true);
    expect(ev.some(e => e.t === 'delivered')).toBe(true);
    const danach = await starte(createIdbStore(db)).continueGame();
    expect(danach.state.cent).toBe(9300);
    expect(danach.state.inventory.muster001).toBe(0);
    expect(danach.state.receipts.filter(q => q.id === 'rcpt:order:benno-001')).toHaveLength(1);
    expect((await danach.send({ t: 'DeliverSample', order: 'order:benno-001' })).repeated).toBe(true);
    expect(danach.state.cent).toBe(9300);
  });

  it('bricht die Transaktion ab, bleibt der Stand in Sitzung und Datenbank der alte; die Wiederholung bucht einmal', async () => {
    const db = name();
    const idb = createIdbStore(db);
    let stoere = false;
    // Ein Wert, der sich nicht ablegen lässt, bringt die echte Transaktion mitten im Schreiben zum Abbruch.
    const store: StoreApi = {
      ...idb,
      write: (slot, state, meta) => idb.write(slot, stoere ? ({ ...state, unfug: () => 1 } as unknown as GameState) : state, meta),
    };
    const s = await starte(store).newGame();
    await s.send({ t: 'OpenEnvelope' });
    await s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' });
    const vorher = stabilJson(s.state);
    const ev: GameEvent[] = [];
    s.on(e => ev.push(e));

    stoere = true;
    const r = await s.send({ t: 'DeliverSample', order: 'order:benno-001' });
    stoere = false;
    expect(r).toMatchObject({ ok: false, reason: GRUND_SPEICHERN, hint: 'Speichern hat nicht geklappt. Bitte noch einmal versuchen.', events: [] });
    expect(stabilJson(s.state)).toBe(vorher);
    expect(ev).toHaveLength(1);
    expect(saveFehlgeschlagen(ev[0])).toBe(true);
    expect(stabilJson((await idb.read('slot1'))?.state)).toBe(vorher);
    expect(((await idb.readBackup('slot1'))?.state as GameState).inventory.muster001 ?? 0).toBe(0);

    const r2 = await s.send({ t: 'DeliverSample', order: 'order:benno-001' });
    expect(r2.ok).toBe(true);
    expect(s.state.cent).toBe(9300);
    expect(ev.filter(e => e.t === 'money')).toHaveLength(1);
    expect(((await idb.read('slot1'))?.state as GameState).cent).toBe(9300);
    expect(stabilJson((await idb.readBackup('slot1'))?.state)).toBe(vorher);
  });

  it('ohne IndexedDB scheitern alle drei Startwege mit deutschem Text', async () => {
    const boot = starte(createIdbStore(name(), null));
    for (const weg of [() => boot.hasSave(), () => boot.newGame(), () => boot.continueGame()]) {
      const fehler = await weg().then(() => null, e => e as Error & { code?: string });
      expect(fehler?.name).toBe('SpeicherFehler');
      expect(fehler?.code).toBe('nicht_verfuegbar');
      expect(fehler?.message).toMatch(/kein Speichern|privaten Modus/);
    }
  });

  it('Export → Import über die Datenbank: Prüf-Slot verschwindet, Sicherung hält den alten Stand', async () => {
    const quelle = await starte(createIdbStore(name())).newGame();
    await quelle.send({ t: 'OpenEnvelope' });
    const text = quelle.exportJson();

    const db = name();
    const idb = createIdbStore(db);
    const z = await starte(idb).newGame();
    expect(await z.importJson(text)).toEqual({ ok: true });
    expect(z.state.cent).toBe(8000);
    expect((await idb.list()).map(m => m.slotId)).toEqual(['slot1']);
    expect(await idb.read(SLOT_IMPORT)).toBeNull();
    expect(((await idb.readBackup('slot1'))?.state as GameState).cent).toBe(0);
    const neu = await starte(createIdbStore(db)).continueGame();
    expect(neu.state).toEqual(z.state);
    // Ein kaputter Import danach ändert in der Datenbank nichts.
    const vorher = stabilJson(await idb.read('slot1'));
    expect((await z.importJson(text.replace('"cent": 8000', '"cent": 8001'))).ok).toBe(false);
    expect(stabilJson(await idb.read('slot1'))).toBe(vorher);
  });
});

/* ------------------------- echte Simulation und Welt ------------------------- */

// Die Module entstehen parallel. import.meta.glob findet sie, sobald sie da sind, und lädt sie erst im Test;
// fehlen sie, wird der Block sauber übersprungen. Ein Fehler IN den Modulen bleibt dagegen sichtbar.
const mSim = import.meta.glob<{ SIM: SimApi }>('../src/domain/sim.ts');
const mWelt = import.meta.glob<{ createWorld: () => World }>('../src/world/world.ts');
const mLayout = import.meta.glob<{ STAND?: Record<string, string>; NAV_NODES?: ReadonlyArray<{ id: string; pos: Vec3 }> }>('../src/world/layout.ts');
const erstes = <T>(m: Record<string, () => Promise<T>>): (() => Promise<T>) | undefined => Object.values(m)[0];
const ECHT = !!erstes(mSim) && !!erstes(mWelt);

async function echte(): Promise<{ SIM: SimApi; welt: World; stand: (id: string) => Vec3 | null }> {
  const m = await erstes(mSim)!();
  const w = await erstes(mWelt)!();
  const l = (await erstes(mLayout)?.()) ?? {};
  const stand = (id: string) => l.NAV_NODES?.find(n => n.id === l.STAND?.[id])?.pos ?? null;
  return { SIM: m.SIM, welt: w.createWorld(), stand };
}

describe.skipIf(!ECHT)('Sitzung · echte Simulation und Welt', () => {
  it('neues Spiel ist gültig, wird sofort gespeichert und unverändert wieder geladen', async () => {
    const { SIM, welt } = await echte();
    const store = createMemoryStore();
    const boot = createBoot({ sim: SIM, world: welt, store });
    const s = await boot.newGame();
    expect(SIM.validate(structuredClone(s.state)).ok).toBe(true);
    expect(s.state.slotId).toBe('slot1');
    expect((await boot.hasSave())?.cent).toBe(s.state.cent);
    const neu = await boot.continueGame();
    expect(neu.herkunft).toBe('stand');
    expect(neu.state).toEqual(s.state);
  });

  it('FinishScene: Schreibfehler lässt den Schritt stehen, die Wiederholung schließt ihn genau einmal ab', async () => {
    const { SIM, welt } = await echte();
    const store = createMemoryStore();
    const boot = createBoot({ sim: SIM, world: welt, store });
    const s = await boot.newGame();
    expect(s.state.mission.step).toBe('m01.bahn');
    const vorher = stabilJson(s.state);
    const ev: GameEvent[] = [];
    s.on(e => ev.push(e));

    store.failNext(1);
    const r1 = await s.send({ t: 'FinishScene', scene: 's01_bahn' });
    expect(r1).toMatchObject({ ok: false, reason: GRUND_SPEICHERN, events: [] });
    expect(stabilJson(s.state)).toBe(vorher);
    expect(ev.filter(e => e.t !== 'save')).toEqual([]);

    const r2 = await s.send({ t: 'FinishScene', scene: 's01_bahn' });
    expect(r2.ok).toBe(true);
    expect(s.state.mission.step).toBe('m01.haustuer');
    expect(ev.filter(e => e.t === 'step')).toHaveLength(1);
    expect((await store.read('slot1'))?.state).toEqual(s.state);

    const neu = await boot.continueGame();
    expect(neu.state.mission.step).toBe('m01.haustuer');
    const nochmal = await neu.send({ t: 'FinishScene', scene: 's01_bahn' });
    expect(nochmal.ok && !nochmal.repeated).toBe(false);
    expect(neu.state.mission.step).toBe('m01.haustuer');
  });

  it('Umschlag: 80 € erst nach dem Schreiben, nach Fehler und Neuladen genau eine Buchung', async ctx => {
    const { SIM, welt, stand } = await echte();
    const store = createMemoryStore();
    const boot = createBoot({ sim: SIM, world: welt, store });
    const s = await boot.newGame();
    await s.send({ t: 'FinishScene', scene: 's01_bahn' });
    const platz = stand('p:briefkasten');
    if (!platz) return ctx.skip();
    s.setPlayerPose(platz, 0);
    for (let i = 0; i < 5; i++) s.step(1 / 30, null, 0);      // Auslöser über die Zone (Treppenhaus)
    await s.save('probe');
    // Vorprobe an einer Kopie: lässt die Simulation den Umschlag hier noch nicht zu, sagt der Test das offen.
    const probe = SIM.apply(structuredClone(s.state), { t: 'OpenEnvelope', id: 'probe:1' }, welt);
    if (!probe.ok) {
      console.warn('[test] Umschlag am Standplatz nicht möglich:', probe.reason, probe.hint, '· Schritt', s.state.mission.step);
      return ctx.skip();
    }
    const cent0 = s.state.cent;
    const ev: GameEvent[] = [];
    s.on(e => ev.push(e));

    store.failNext(1);
    const r1 = await s.send({ t: 'OpenEnvelope' });
    expect(r1.ok).toBe(false);
    expect(r1.reason).toBe(GRUND_SPEICHERN);
    expect(s.state.cent).toBe(cent0);
    expect(s.state.receipts).toEqual([]);
    expect(ev.filter(e => e.t === 'money')).toEqual([]);

    const r2 = await s.send({ t: 'OpenEnvelope' });
    expect(r2.ok).toBe(true);
    expect(s.state.cent).toBe(cent0 + 8000);
    expect(ev.filter(e => e.t === 'money')).toHaveLength(1);

    const neu = await boot.continueGame();
    expect(neu.state.cent).toBe(cent0 + 8000);
    await neu.send({ t: 'OpenEnvelope' });
    expect(neu.state.cent).toBe(cent0 + 8000);
    expect(neu.state.receipts).toHaveLength(1);

    // Export → Import mit der echten Prüfung ergibt denselben Zustand.
    const ziel = createBoot({ sim: SIM, world: welt, store: createMemoryStore() });
    const z = await ziel.newGame();
    expect(await z.importJson(neu.exportJson())).toEqual({ ok: true });
    expect({ ...z.state, revision: 0 }).toEqual({ ...neu.state, revision: 0 });
  });
});

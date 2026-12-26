/**
 * Laden, Sicherung und Austausch: kaputter Hauptstand, kaputte Sicherung, andere Version,
 * Export → Import und alle Wege, auf denen ein Import scheitern darf, ohne den Stand anzufassen.
 */
import { describe, expect, it } from 'vitest';
import type { GameState } from '../src/domain/types';
import { SCHEMA_VERSION } from '../src/domain/types';
import { createMemoryStore } from '../src/storage/memory';
import type { MemoryStore } from '../src/storage/memory';
import { pruefsumme, stabilJson } from '../src/storage/pruefsumme';
import { SLOT_IMPORT, SpielstandFehler, createBoot, saveFehlgeschlagen } from '../src/session/session';
import { EXPORT_FORMAT, baueExport, pruefeImport } from '../src/session/austausch';
import { createAttrappenSim, createAttrappenWelt } from './session-attrappe';

function aufbau(store: MemoryStore = createMemoryStore()) {
  const sim = createAttrappenSim();
  const world = createAttrappenWelt();
  const uhr = { t: 1_700_000_000_000 };
  const boot = () => createBoot({ sim, world, store, now: () => uhr.t, zeiten: { buendelMs: 20 } });
  return { store, sim, world, uhr, boot };
}
/** Abbild beider Ablagen als Text – zum Vergleich „nichts wurde angefasst“. */
const abbild = (st: MemoryStore) => stabilJson({ raw: [...st.raw.entries()], backups: [...st.backups.entries()] });
const ohneRevision = (s: GameState) => ({ ...s, revision: 0 });

/** Spielt bis kurz vor der Übergabe: 80 € gebucht, Muster im Rucksack. */
async function mitMuster(a: ReturnType<typeof aufbau>) {
  const s = await a.boot().newGame();
  await s.send({ t: 'OpenEnvelope' });
  await s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' });
  return s;
}

describe('Sitzung · Laden', () => {
  it('weiterspielen lädt den letzten bestätigten Stand', async () => {
    const a = aufbau();
    const s = await mitMuster(a);
    const neu = await a.boot().continueGame();
    expect(neu.herkunft).toBe('stand');
    expect(neu.state).toEqual(s.state);
    expect(neu.state).not.toBe(s.state);
    expect((await a.boot().hasSave())?.cent).toBe(8000);
  });

  it('kaputter Hauptstand (Prüfsumme): die Sicherung wird geladen und wieder zum Hauptstand', async () => {
    const a = aufbau();
    await mitMuster(a);
    // Stand im Speicher: 80 € + Muster. Sicherung: 80 € ohne Muster.
    (a.store.raw.get('slot1')!.state as GameState).cent = 123456;
    const neu = await a.boot().continueGame();
    expect(neu.herkunft).toBe('sicherung');
    expect(neu.state.cent).toBe(8000);
    expect(neu.state.inventory.muster001 ?? 0).toBe(0);
    expect(neu.state.receipts.map(r => r.id)).toEqual(['rcpt:m01:umschlag']);
    // Der Hauptstand ist wieder lesbar und gleich der Sicherung.
    expect((await a.store.read('slot1'))?.state).toEqual(neu.state);
    // Danach geht es normal weiter: der nächste Befehl schreibt und die Sicherung bleibt gültig.
    expect((await neu.send({ t: 'PackSample', box: 'original', aroma: 'ohne' })).ok).toBe(true);
    expect((await a.store.read('slot1'))?.state).toEqual(neu.state);
    expect(((await a.store.readBackup('slot1'))?.state as GameState).cent).toBe(8000);
  });

  it('Hauptstand mit stimmiger Prüfsumme, aber ungültigem Inhalt: die Sicherung wird geladen', async () => {
    const a = aufbau();
    await mitMuster(a);
    const e = a.store.raw.get('slot1')!;
    (e.state as GameState).cent = 5;          // passt nicht mehr zu den Buchungen
    e.pruefsumme = pruefsumme(e.state);       // sieht für den Speicher heil aus
    const neu = await a.boot().continueGame();
    expect(neu.herkunft).toBe('sicherung');
    expect(neu.state.cent).toBe(8000);
  });

  it('Hauptstand und Sicherung kaputt: klare Meldung, nichts wird überschrieben', async () => {
    const a = aufbau();
    await mitMuster(a);
    (a.store.raw.get('slot1')!.state as GameState).cent = 1;
    (a.store.backups.get('slot1')!.state as GameState).cent = 2;
    const vorher = abbild(a.store), schreibungen = a.store.attempts;
    const fehler = await a.boot().continueGame().then(() => null, e => e as SpielstandFehler);
    expect(fehler).toBeInstanceOf(SpielstandFehler);
    expect(fehler?.code).toBe('beschaedigt');
    expect(fehler?.message).toMatch(/beschädigt/);
    expect(fehler?.message).toMatch(/nichts überschrieben/);
    expect(abbild(a.store)).toBe(vorher);
    expect(a.store.attempts).toBe(schreibungen);
  });

  it('Stand mit anderer Version: Abbruch mit beiden Nummern, keine Umwandlung, kein Griff zur Sicherung', async () => {
    for (const fremd of [SCHEMA_VERSION + 1, SCHEMA_VERSION - 1]) {
      const a = aufbau();
      await mitMuster(a);
      const e = a.store.raw.get('slot1')!;
      (e.state as GameState).schemaVersion = fremd;
      e.pruefsumme = pruefsumme(e.state);
      const vorher = abbild(a.store);
      const fehler = await a.boot().continueGame().then(() => null, x => x as SpielstandFehler);
      expect(fehler?.code).toBe('version');
      expect(fehler?.message).toContain(`Version ${fremd}`);
      expect(fehler?.message).toContain(`Version ${SCHEMA_VERSION}`);
      expect(abbild(a.store)).toBe(vorher);
    }
  });

  it('fällt der Speicher beim Laden aus, kommt der Speicherfehler durch (kein „beschädigt“)', async () => {
    const a = aufbau();
    await mitMuster(a);
    a.store.available = false;
    await expect(a.boot().continueGame()).rejects.toMatchObject({ name: 'SpeicherFehler', code: 'nicht_verfuegbar' });
    await expect(a.boot().hasSave()).rejects.toMatchObject({ code: 'nicht_verfuegbar' });
  });

  it('eine neue Sitzung schließt die vorige: die alte nimmt nichts mehr an und schreibt nicht', async () => {
    const a = aufbau();
    const b = a.boot();
    const alt = await b.newGame();
    const neu = await b.continueGame();
    const n = a.store.attempts;
    const r = await alt.send({ t: 'OpenEnvelope' });
    expect(r.ok).toBe(false);
    expect(await alt.save('hand')).toBe(false);
    expect(a.store.attempts).toBe(n);
    expect(neu.state.cent).toBe(0);
  });
});

describe('Sitzung · Export und Import', () => {
  it('Export ist hübsch formatiertes JSON mit Format, Version, Zeit, Prüfsumme und Zustand', async () => {
    const a = aufbau();
    const s = await mitMuster(a);
    const text = s.exportJson();
    expect(text).toContain('\n  "format": "krautkiez-grauhaven"');
    const d = JSON.parse(text) as Record<string, unknown>;
    expect(Object.keys(d)).toEqual(['format', 'schemaVersion', 'exportiertAm', 'pruefsumme', 'state']);
    expect(d.format).toBe(EXPORT_FORMAT);
    expect(d.schemaVersion).toBe(SCHEMA_VERSION);
    expect(d.exportiertAm).toBe(new Date(a.uhr.t).toISOString());
    expect(d.pruefsumme).toBe(pruefsumme(s.state));
    expect(d.state).toEqual(s.state);
    // Der Export selbst ändert nichts und schreibt nicht.
    const n = a.store.attempts;
    s.exportJson();
    expect(a.store.attempts).toBe(n);
  });

  it('Export → Import ergibt denselben Zustand; der vorige Stand liegt in der Sicherung', async () => {
    const quelle = aufbau();
    const s = await mitMuster(quelle);
    await s.send({ t: 'SetCamera', choice: 'schulter' });
    const text = s.exportJson();

    const ziel = aufbau();
    const z = await ziel.boot().newGame();
    const ev: string[] = [];
    z.on(e => { if (e.t === 'save') ev.push(e.grund); });
    const vorher = structuredClone(z.state);
    const r = await z.importJson(text);
    expect(r).toEqual({ ok: true });
    expect(ohneRevision(z.state)).toEqual(ohneRevision(s.state));
    expect(z.state.revision).toBeGreaterThan(vorher.revision);
    expect(z.state.slotId).toBe('slot1');
    expect(ev).toEqual(['import']);
    // Im Speicher steht der neue Stand, in der Sicherung der alte; der Prüf-Slot ist wieder leer.
    expect((await ziel.store.read('slot1'))?.state).toEqual(z.state);
    expect(ohneRevision((await ziel.store.readBackup('slot1'))?.state as GameState)).toEqual(ohneRevision(vorher));
    expect(ziel.store.raw.has(SLOT_IMPORT)).toBe(false);
    expect((await ziel.store.list()).map(m => m.slotId)).toEqual(['slot1']);
    // Eine neue Sitzung aus dem Speicher sieht dasselbe, und ein zweiter Export gleicht dem ersten im Zustand.
    const neu = await ziel.boot().continueGame();
    expect(neu.state).toEqual(z.state);
    expect(ohneRevision(JSON.parse(neu.exportJson()).state as GameState)).toEqual(ohneRevision(s.state));
    // Die importierte Übergabe-Sperre gilt weiter: Umschlag kann nicht noch einmal gebucht werden.
    expect((await neu.send({ t: 'OpenEnvelope' })).repeated).toBe(true);
    expect(neu.state.cent).toBe(8000);
  });

  it('ungesicherte Änderungen werden vor dem Ersetzen gesichert', async () => {
    const quelle = aufbau();
    const text = (await mitMuster(quelle)).exportJson();
    const ziel = aufbau();
    const z = await ziel.boot().newGame();
    await z.send({ t: 'SetCamera', choice: 'schulter' });   // leicht: noch nicht im Speicher
    expect((ziel.store.raw.get('slot1')!.state as GameState).camera).toBe('ich');
    expect((await z.importJson(text)).ok).toBe(true);
    expect((ziel.store.backups.get('slot1')!.state as GameState).camera).toBe('schulter');
    expect(z.state.cent).toBe(8000);
  });

  /** Baut eine Exportdatei um; `neuSumme` rechnet die Prüfsumme passend zum veränderten Zustand neu. */
  function verbiege(text: string, fn: (d: { format: unknown; schemaVersion: unknown; pruefsumme: unknown; state: GameState }) => void, neuSumme = false): string {
    const d = JSON.parse(text);
    fn(d);
    if (neuSumme) d.pruefsumme = pruefsumme(d.state);
    return JSON.stringify(d);
  }

  it('fehlerhafte Dateien lassen den Stand unberührt und nennen den Grund', async () => {
    const quelle = aufbau();
    const gut = (await mitMuster(quelle)).exportJson();
    const faelle: Array<[string, string, RegExp]> = [
      ['kaputtes JSON', gut.slice(0, Math.floor(gut.length / 2)), /kein gültiges JSON/],
      ['leerer Text', '', /kein gültiges JSON/],
      ['Liste statt Datei', '[]', /kein Spielstand von Krautkiez/],
      ['Zahl statt Datei', '42', /kein Spielstand von Krautkiez/],
      ['fremdes Format', verbiege(gut, d => { d.format = 'anderes-spiel'; }), /kein Spielstand von Krautkiez/],
      ['Classic-Stand', JSON.stringify({ cash: 120, day: 3, pots: [] }), /kein Spielstand von Krautkiez/],
      ['neuere Version', verbiege(gut, d => { d.schemaVersion = SCHEMA_VERSION + 1; d.state.schemaVersion = SCHEMA_VERSION + 1; }, true), new RegExp(`Version ${SCHEMA_VERSION + 1}.*Version ${SCHEMA_VERSION}.*neueren`)],
      ['ältere Version', verbiege(gut, d => { d.schemaVersion = 0; d.state.schemaVersion = 0; }, true), new RegExp(`Version 0.*Version ${SCHEMA_VERSION}.*älteren.*nicht umgewandelt`)],
      ['Version fehlt', verbiege(gut, d => { delete d.schemaVersion; }), /Versionsnummer/],
      ['Version außen und innen verschieden', verbiege(gut, d => { d.state.schemaVersion = 7; }, true), /Version 1.*Version 7/],
      ['kaputte Prüfsumme (Geld verändert)', verbiege(gut, d => { d.state.cent = 999999; }), /Prüfsumme/],
      ['Prüfsumme fehlt', verbiege(gut, d => { delete d.pruefsumme; }), /Prüfsumme/],
      ['Zustand fehlt', verbiege(gut, d => { (d as { state?: unknown }).state = null; }), /fehlt der Spielstand/],
      ['stimmige Prüfsumme, ungültiger Inhalt', verbiege(gut, d => { d.state.cent = 999999; }, true), /ungültig: Geld passt nicht/],
    ];
    const ziel = aufbau();
    const z = await ziel.boot().newGame();
    await z.send({ t: 'OpenEnvelope' });
    const zustand = stabilJson(z.state), instanz = z.state, speicher = abbild(ziel.store), n = ziel.store.attempts;
    const ev: unknown[] = [];
    z.on(e => ev.push(e));
    for (const [name, text, muster] of faelle) {
      const r = await z.importJson(text);
      expect(r.ok, name).toBe(false);
      if (!r.ok) expect(r.fehler, name).toMatch(muster);
      expect(z.state, name).toBe(instanz);
      expect(stabilJson(z.state), name).toBe(zustand);
      expect(abbild(ziel.store), name).toBe(speicher);
    }
    // Keiner dieser Fälle kommt überhaupt bis zum Speicher.
    expect(ziel.store.attempts).toBe(n);
    expect(ev).toEqual([]);
    // Danach klappt ein heiler Import weiterhin.
    expect(await z.importJson(gut)).toEqual({ ok: true });
    expect(z.state.inventory.muster001).toBe(1);
  });

  it('scheitert das Schreiben im Prüf-Slot, bleibt alles beim Alten', async () => {
    const quelle = aufbau();
    const gut = (await mitMuster(quelle)).exportJson();
    const ziel = aufbau();
    const z = await ziel.boot().newGame();
    const zustand = stabilJson(z.state), speicher = abbild(ziel.store);
    ziel.store.failNext(1);
    const r = await z.importJson(gut);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fehler).toMatch(/unverändert/);
    expect(stabilJson(z.state)).toBe(zustand);
    expect(abbild(ziel.store)).toBe(speicher);
  });

  it('scheitert erst das Ersetzen, bleibt der aktuelle Stand gültig und im Speicher', async () => {
    const quelle = aufbau();
    const gut = (await mitMuster(quelle)).exportJson();
    const ziel = aufbau();
    const z = await ziel.boot().newGame();
    const zustand = stabilJson(z.state);
    const echt = ziel.store.write;
    let geprueft = 0;
    ziel.store.write = (slot, state, meta) => {
      if (slot === SLOT_IMPORT) { geprueft++; return echt(slot, state, meta); }
      return Promise.reject(new Error('Platte voll'));
    };
    const fehler: boolean[] = [];
    z.on(e => { if (e.t === 'save') fehler.push(saveFehlgeschlagen(e)); });
    const r = await z.importJson(gut);
    ziel.store.write = echt;
    expect(geprueft).toBe(1);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fehler).toMatch(/unverändert/);
    expect(fehler).toEqual([true]);
    expect(stabilJson(z.state)).toBe(zustand);
    expect(stabilJson((await ziel.store.read('slot1'))?.state)).toBe(zustand);
    expect(ziel.store.raw.has(SLOT_IMPORT)).toBe(false);
    // Die Sitzung arbeitet danach normal weiter.
    expect((await z.send({ t: 'OpenEnvelope' })).ok).toBe(true);
    expect((await ziel.store.read('slot1'))?.state).toEqual(z.state);
  });

  it('Import läuft in der Warteschlange: ein Befehl davor zählt noch zum alten Stand, einer danach zum neuen', async () => {
    const quelle = aufbau();
    const gut = (await mitMuster(quelle)).exportJson();
    const ziel = aufbau();
    const z = await ziel.boot().newGame();
    const p1 = z.send({ t: 'SetCamera', choice: 'schulter' });
    const p2 = z.importJson(gut);
    const p3 = z.send({ t: 'DeliverSample', order: 'order:benno-001' });
    expect((await p1).ok).toBe(true);
    expect((await p2).ok).toBe(true);
    expect((await p3).ok).toBe(true);
    expect(z.state.cent).toBe(9300);
    expect(z.state.camera).toBe('ich');
    expect((ziel.store.backups.get('slot1')!.state as GameState).cent).toBe(8000);
  });

  it('pruefeImport und baueExport passen zusammen (reine Funktionen)', () => {
    const sim = createAttrappenSim();
    const s = sim.newGame(5, 'slot1');
    const p = pruefeImport(baueExport(s, 0), sim);
    expect(p.ok).toBe(true);
    if (p.ok) {
      expect(p.state).toEqual(s);
      expect(p.pruefsumme).toBe(pruefsumme(s));
    }
  });
});

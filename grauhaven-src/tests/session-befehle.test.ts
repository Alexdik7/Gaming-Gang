import { describe, expect, it } from 'vitest';
import type { GameEvent, GameState } from '../src/domain/types';
import { createMemoryStore } from '../src/storage/memory';
import { GRUND_SPEICHERN, createBoot, saveFehlgeschlagen } from '../src/session/session';
import { atem, createAttrappenSim, createAttrappenWelt } from './session-attrappe';

function aufbau(zeiten: { autoMs?: number; buendelMs?: number; schreibFristMs?: number } = {}) {
  const store = createMemoryStore();
  const sim = createAttrappenSim();
  const world = createAttrappenWelt();
  const uhr = { t: 1_000_000 };
  const boot = () => createBoot({ sim, world, store, now: () => uhr.t, zeiten: { buendelMs: 20, ...zeiten } });
  return { store, sim, world, uhr, boot };
}
const gespeichert = (store: ReturnType<typeof createMemoryStore>) => store.raw.get('slot1')!.state as GameState;

describe('Sitzung · Start', () => {
  it('neues Spiel wird sofort gespeichert, hasSave liefert die Metadaten', async () => {
    const a = aufbau();
    expect(await a.boot().hasSave()).toBeNull();
    const s = await a.boot().newGame();
    expect(s.herkunft).toBe('neu');
    expect(a.store.writes).toBe(1);
    expect(gespeichert(a.store)).toEqual(s.state);
    const m = await a.boot().hasSave();
    expect(m).toMatchObject({ slotId: 'slot1', cent: 0, mission: 'M01', schemaVersion: 1, savedAt: 1_000_000, revision: s.state.revision });
    expect(Number.isInteger(s.state.seed)).toBe(true);
  });

  it('neues Spiel über einem vorhandenen Stand: der alte wandert in die Sicherung', async () => {
    const a = aufbau();
    const b = a.boot();
    const s1 = await b.newGame();
    expect((await s1.send({ t: 'OpenEnvelope' })).ok).toBe(true);
    const revAlt = s1.state.revision;
    const s2 = await b.newGame();
    expect(s2.state.cent).toBe(0);
    expect(s2.state.revision).toBeGreaterThan(revAlt);
    expect((a.store.backups.get('slot1')!.state as GameState).cent).toBe(8000);
    // Die alte Sitzung ist beendet und kann den neuen Stand nicht mehr überschreiben.
    const r = await s1.send({ t: 'PackSample', box: 'original', aroma: 'ohne' });
    expect(r.ok).toBe(false);
    expect(await s1.save('spaet')).toBe(false);
    expect(gespeichert(a.store).cent).toBe(0);
  });

  it('ohne Speicher scheitert der Start mit deutschem Text statt still weiterzuspielen', async () => {
    const a = aufbau();
    a.store.available = false;
    await expect(a.boot().hasSave()).rejects.toMatchObject({ name: 'SpeicherFehler', code: 'nicht_verfuegbar' });
    await expect(a.boot().newGame()).rejects.toThrow(/kein Speichern/);
    await expect(a.boot().continueGame()).rejects.toMatchObject({ code: 'nicht_verfuegbar' });
  });

  it('scheitert das erste Speichern, gibt es keine Sitzung', async () => {
    const a = aufbau();
    a.store.failNext();
    await expect(a.boot().newGame()).rejects.toMatchObject({ name: 'SpeicherFehler', code: 'schreiben' });
    expect(a.store.raw.size).toBe(0);
  });

  it('weiterspielen ohne Stand meldet das klar', async () => {
    const a = aufbau();
    await expect(a.boot().continueGame()).rejects.toMatchObject({ name: 'SpielstandFehler', code: 'kein_stand' });
  });
});

describe('Sitzung · kritische Befehle', () => {
  it('OpenEnvelope: Kopie wird erst nach dem Schreiben gültig, revision + 1, Ereignisse danach', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    const vorher = s.state, rev = s.state.revision;
    const ev: GameEvent[] = [];
    s.on(e => ev.push(e));
    const los = a.store.hold();
    const p = s.send({ t: 'OpenEnvelope' });
    await atem(5);
    // Das Schreiben hängt: nichts gilt, nichts wurde gemeldet.
    expect(s.state).toBe(vorher);
    expect(s.state.cent).toBe(0);
    expect(ev).toEqual([]);
    expect(s.schreibt).toBe(true);
    los();
    const r = await p;
    expect(r.ok).toBe(true);
    expect(s.schreibt).toBe(false);
    expect(s.state).not.toBe(vorher);
    expect(vorher.cent).toBe(0);                 // die alte Instanz wurde nie angefasst
    expect(s.state.cent).toBe(8000);
    expect(s.state.revision).toBe(rev + 1);
    expect(gespeichert(a.store)).toEqual(s.state);
    expect(ev.map(e => e.t)).toEqual(['money', 'item', 'letter', 'step', 'save']);
    expect(ev.some(saveFehlgeschlagen)).toBe(false);
    // Befehls-ID: Welt + fortlaufende Nummer + Zufallsteil
    expect(a.sim.ids[0]).toMatch(/^grauhaven-lokal:1:[0-9a-z]+$/);
  });

  it('fehlgeschlagenes Schreiben bei OpenEnvelope: kein Geld, kein Ereignis, Wiederholung bucht genau einmal', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    const vorher = s.state;
    const ev: GameEvent[] = [];
    s.on(e => ev.push(e));

    a.store.failNext();
    const r1 = await s.send({ t: 'OpenEnvelope' });
    expect(r1).toEqual({ ok: false, reason: GRUND_SPEICHERN, hint: 'Speichern hat nicht geklappt. Bitte noch einmal versuchen.', events: [] });
    expect(r1.reason).toBe('speichern');
    expect(s.state).toBe(vorher);
    expect(s.state.cent).toBe(0);
    expect(s.state.receipts).toEqual([]);
    expect(s.state.inventory.schluessel).toBeUndefined();
    expect(gespeichert(a.store).cent).toBe(0);
    // Einziges Ereignis: die Fehlmeldung des Speicherns – keine Buchung, keine Erfolgsmeldung.
    expect(ev).toEqual([{ t: 'save', grund: 'fehler:befehl' }]);
    expect(saveFehlgeschlagen(ev[0])).toBe(true);

    ev.length = 0;
    const r2 = await s.send({ t: 'OpenEnvelope' });
    expect(r2.ok).toBe(true);
    expect(s.state.cent).toBe(8000);
    expect(s.state.receipts.map(q => q.id)).toEqual(['rcpt:m01:umschlag']);
    expect(ev.filter(e => e.t === 'money')).toHaveLength(1);
    expect(gespeichert(a.store).cent).toBe(8000);

    // Noch einmal senden: schon erledigt, keine zweite Buchung, kein weiteres Schreiben.
    const schreibungen = a.store.writes;
    const r3 = await s.send({ t: 'OpenEnvelope' });
    expect(r3.repeated).toBe(true);
    expect(s.state.cent).toBe(8000);
    expect(s.state.receipts).toHaveLength(1);
    expect(a.store.writes).toBe(schreibungen);
  });

  it('Neu laden während der Übergabe: davor Muster im Rucksack, danach 93 € und keine zweite Zahlung', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    await s.send({ t: 'OpenEnvelope' });
    await s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' });
    expect(s.state.cent).toBe(8000);
    expect(s.state.inventory.muster001).toBe(1);

    // Übergabe gesendet, das Schreiben hängt (Versprechen offen) → die Seite wird neu geladen.
    const los = a.store.hold();
    const offen = s.send({ t: 'DeliverSample', order: 'order:benno-001' });
    await atem(5);
    const neu1 = await createBoot({ sim: createAttrappenSim(), world: a.world, store: a.store }).continueGame();
    expect(neu1.state.cent).toBe(8000);
    expect(neu1.state.inventory.muster001).toBe(1);
    expect(neu1.state.receipts.map(q => q.id)).toEqual(['rcpt:m01:umschlag']);
    expect(neu1.state.orders[0].status).toBe('aktiv');
    expect(neu1.state.mission.step).not.toBe('frei');
    // Auch die laufende Sitzung zeigt noch den Stand davor.
    expect(s.state.cent).toBe(8000);
    expect(s.state.inventory.muster001).toBe(1);

    // Das Schreiben gelingt → neue Sitzung aus dem Speicher: 13 € gebucht, Muster weg.
    los();
    expect((await offen).ok).toBe(true);
    const neu2 = await createBoot({ sim: createAttrappenSim(), world: a.world, store: a.store }).continueGame();
    expect(neu2.herkunft).toBe('stand');
    expect(neu2.state.cent).toBe(9300);
    expect(neu2.state.inventory.muster001).toBe(0);
    expect(neu2.state.orders[0].status).toBe('erledigt');
    expect(neu2.state.receipts.map(q => q.id)).toEqual(['rcpt:m01:umschlag', 'rcpt:order:benno-001']);

    // Erneutes DeliverSample zahlt nicht noch einmal.
    const ev: GameEvent[] = [];
    neu2.on(e => ev.push(e));
    const r = await neu2.send({ t: 'DeliverSample', order: 'order:benno-001' });
    expect(r.repeated).toBe(true);
    expect(neu2.state.cent).toBe(9300);
    expect(neu2.state.receipts).toHaveLength(2);
    expect(ev.filter(e => e.t === 'money')).toEqual([]);
    expect(gespeichert(a.store).cent).toBe(9300);
  });

  it('Übergabe mit Schreibfehler: Muster bleibt im Rucksack, Wiederholung zahlt genau einmal', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    await s.send({ t: 'OpenEnvelope' });
    await s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' });
    a.store.failNext();
    const r1 = await s.send({ t: 'DeliverSample', order: 'order:benno-001' });
    expect(r1.ok).toBe(false);
    expect(s.state.inventory.muster001).toBe(1);
    expect(s.state.cent).toBe(8000);
    const r2 = await s.send({ t: 'DeliverSample', order: 'order:benno-001' });
    expect(r2.ok).toBe(true);
    expect(s.state.inventory.muster001).toBe(0);
    expect(s.state.cent).toBe(9300);
    expect(s.state.today.uebergaben).toBe(1);
  });

  it('Doppeltipp: zwei send ohne await → eine Ausführung, dasselbe Ergebnis', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    const ev: GameEvent[] = [];
    s.on(e => ev.push(e));
    const vor = a.sim.applies;
    const p1 = s.send({ t: 'OpenEnvelope' });
    const p2 = s.send({ t: 'OpenEnvelope' });
    expect(p2).toBe(p1);
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r2).toBe(r1);
    expect(r1.ok).toBe(true);
    expect(a.sim.applies - vor).toBe(1);
    expect(s.state.cent).toBe(8000);
    expect(ev.filter(e => e.t === 'money')).toHaveLength(1);

    // Kauf an der Vertrauenskasse: Doppeltipp kauft EINEN Topf; ein späterer zweiter Tipp kauft den nächsten.
    const k1 = s.send({ t: 'BuyItem', item: 'topf' });
    const k2 = s.send({ t: 'BuyItem', item: 'topf' });
    await Promise.all([k1, k2]);
    expect(s.state.inventory.topf).toBe(1);
    expect(s.state.cent).toBe(7200);
    await s.send({ t: 'BuyItem', item: 'topf' });
    expect(s.state.inventory.topf).toBe(2);
    expect(s.state.cent).toBe(6400);
  });

  it('Doppeltipp, während der erste noch schreibt, liefert das Ergebnis des ersten', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    const los = a.store.hold();
    const p1 = s.send({ t: 'OpenEnvelope' });
    await atem(5);
    const p2 = s.send({ t: 'OpenEnvelope' });
    los();
    expect(await p2).toBe(await p1);
    expect(s.state.cent).toBe(8000);
    expect(s.state.receipts).toHaveLength(1);
  });

  it('parallele Befehle laufen streng nacheinander in Sendereihenfolge', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    const ev: string[] = [];
    s.on(e => { if (e.t !== 'save') ev.push(e.t); });
    const los = a.store.hold();
    const fertig: string[] = [];
    const p = [
      s.send({ t: 'OpenEnvelope' }).then(r => { fertig.push('umschlag'); return r; }),
      s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' }).then(r => { fertig.push('packen'); return r; }),
      s.send({ t: 'DeliverSample', order: 'order:benno-001' }).then(r => { fertig.push('uebergabe'); return r; }),
      s.send({ t: 'BuyItem', item: 'topf' }).then(r => { fertig.push('kauf'); return r; }),
    ];
    await atem(5);
    // Solange der erste schreibt, hat die Simulation den zweiten noch nicht gesehen.
    expect(a.sim.log).toEqual(['OpenEnvelope']);
    los();
    const r = await Promise.all(p);
    expect(r.every(x => x.ok)).toBe(true);
    expect(a.sim.log).toEqual(['OpenEnvelope', 'PackSample', 'DeliverSample', 'BuyItem']);
    expect(fertig).toEqual(['umschlag', 'packen', 'uebergabe', 'kauf']);
    expect(s.state.cent).toBe(8000 + 1300 - 800);
    expect(s.state.receipts.map(q => q.id)).toEqual(['rcpt:m01:umschlag', 'rcpt:order:benno-001', 'rcpt:shop:topf:1']);
    expect(ev.indexOf('delivered')).toBeGreaterThan(ev.indexOf('letter'));
    expect(ev.indexOf('bought')).toBeGreaterThan(ev.indexOf('delivered'));
    // Jeder Befehl hat seine eigene ID bekommen.
    expect(new Set(a.sim.ids).size).toBe(a.sim.ids.length);
    // Revision steigt je bestätigtem Befehl um genau eins.
    expect(gespeichert(a.store).revision).toBe(s.state.revision);
  });

  it('ein Fehler in der Mitte hält die Schlange nicht auf und wirkt nicht auf die Nachfolger', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    await s.send({ t: 'OpenEnvelope' });
    a.store.failNext();
    const [r1, r2] = await Promise.all([
      s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' }),
      s.send({ t: 'DeliverSample', order: 'order:benno-001' }),
    ]);
    // Packen wurde nicht gespeichert → gilt nicht → die Übergabe findet kein Muster.
    expect(r1.ok).toBe(false);
    expect(r2).toMatchObject({ ok: false, reason: 'fehlt' });
    expect(s.state.inventory.muster001).toBeUndefined();
    expect(s.state.cent).toBe(8000);
  });

  it('abgelehnte Befehle ändern nichts und schreiben nicht', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    const vorher = s.state, n = a.store.writes;
    const r = await s.send({ t: 'DeliverSample', order: 'order:benno-001' });
    expect(r).toMatchObject({ ok: false, reason: 'fehlt' });
    expect(s.state).toBe(vorher);
    expect(a.store.writes).toBe(n);
  });

  it('dauert das Schreiben zu lange, gilt der Befehl als gescheitert', async () => {
    const a = aufbau({ schreibFristMs: 15 });
    const s = await a.boot().newGame();
    const los = a.store.hold();
    const r = await s.send({ t: 'OpenEnvelope' });
    expect(r).toMatchObject({ ok: false, reason: 'speichern' });
    expect(s.state.cent).toBe(0);
    los();
    await atem(5);
    // Der verspätete Schreibvorgang kam doch noch an. Eine Wiederholung bucht trotzdem nur einmal.
    const r2 = await s.send({ t: 'OpenEnvelope' });
    expect(r2.ok).toBe(true);
    expect(s.state.cent).toBe(8000);
    expect(gespeichert(a.store).cent).toBe(8000);
    expect(gespeichert(a.store).receipts).toHaveLength(1);
  });

  it('die Simulation ruht, solange ein kritischer Befehl schreibt; eine gemeldete Pose geht nicht verloren', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    const los = a.store.hold();
    const p = s.send({ t: 'OpenEnvelope' });
    await atem(5);
    const total = s.state.clock.total;
    s.step(1 / 30, { x: 1, z: 0, sprint: false }, 0);
    expect(s.state.clock.total).toBe(total);
    expect(s.state.player.pos.x).toBe(0);
    s.setPlayerPose({ x: 3, y: 0, z: 4 }, 1.5);
    los();
    await p;
    expect(s.state.cent).toBe(8000);
    expect(s.state.player.pos).toEqual({ x: 3, y: 0, z: 4 });
    expect(s.state.player.safe).toEqual({ x: 3, y: 0, z: 4 });
    expect(s.state.player.yaw).toBe(1.5);
    s.step(1 / 30, { x: 1, z: 0, sprint: false }, 0);
    expect(s.state.player.pos.x).toBeGreaterThan(3);
  });

  it('ein werfender Zuhörer hält weder Befehl noch andere Zuhörer auf', async () => {
    const a = aufbau();
    const s = await a.boot().newGame();
    const ev: string[] = [];
    const warn = console.error;
    console.error = () => {};
    try {
      s.on(() => { throw new Error('kaputter Zuhörer'); });
      const ab = s.on(e => ev.push(e.t));
      expect((await s.send({ t: 'OpenEnvelope' })).ok).toBe(true);
      expect(ev).toContain('money');
      ab();
      ev.length = 0;
      await s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' });
      expect(ev).toEqual([]);
    } finally {
      console.error = warn;
    }
  });
});

describe('Sitzung · leichte Befehle', () => {
  it('SetCamera/SetSetting/Talk gelten sofort und werden gebündelt verzögert gespeichert', async () => {
    const a = aufbau({ buendelMs: 30 });
    const s = await a.boot().newGame();
    const n = a.store.writes, rev = s.state.revision;
    const ev: GameEvent[] = [];
    s.on(e => ev.push(e));
    expect((await s.send({ t: 'SetCamera', choice: 'schulter' })).ok).toBe(true);
    await s.send({ t: 'SetSetting', key: 'musik', value: 0.2 });
    await s.send({ t: 'SetSetting', key: 'untertitel', value: false });
    await s.send({ t: 'Talk', npc: 'benno' });
    expect(s.state.camera).toBe('schulter');
    expect(s.state.settings.musik).toBe(0.2);
    expect(ev.map(e => e.t)).toEqual(['camera', 'line']);
    expect(a.store.writes).toBe(n);                       // noch nichts geschrieben
    expect(gespeichert(a.store).camera).toBe('ich');
    await atem(60);
    expect(a.store.writes).toBe(n + 1);                   // EIN Schreibvorgang für alle vier
    expect(gespeichert(a.store).camera).toBe('schulter');
    expect(gespeichert(a.store).settings.untertitel).toBe(false);
    expect(s.state.revision).toBe(rev + 1);
    expect(ev[ev.length - 1]).toEqual({ t: 'save', grund: 'einstellung' });
  });

  it('ReadMessage ohne Folgen ist leicht; schließt es einen Schritt ab, wird sofort gespeichert', async () => {
    const a = aufbau({ buendelMs: 10_000 });
    const s = await a.boot().newGame();
    const n = a.store.writes;
    await s.send({ t: 'ReadMessage', msg: 'msg:paula:1' });
    expect(s.state.messages[0].gelesen).toBe(true);
    expect(a.store.writes).toBe(n);

    const b = aufbau({ buendelMs: 10_000 });
    const s2 = await b.boot().newGame();
    s2.state.mission.step = 'm04.paula';
    const m = b.store.writes;
    const r = await s2.send({ t: 'ReadMessage', msg: 'msg:paula:1' });
    expect(r.events).toContainEqual({ t: 'step', step: 'm05.glocke', mission: 'M05' });
    expect(b.store.writes).toBe(m + 1);
    expect(gespeichert(b.store).mission.step).toBe('m05.glocke');
    s.schliessen();
    s2.schliessen();
  });

  it('ein kritischer Befehl nimmt wartende leichte Änderungen mit', async () => {
    const a = aufbau({ buendelMs: 10_000 });
    const s = await a.boot().newGame();
    await s.send({ t: 'SetCamera', choice: 'schulter' });
    await s.send({ t: 'OpenEnvelope' });
    expect(gespeichert(a.store).camera).toBe('schulter');
    expect(gespeichert(a.store).cent).toBe(8000);
    s.schliessen();
  });
});

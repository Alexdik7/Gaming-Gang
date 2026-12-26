/**
 * Laufzeit der Sitzung: Schritte und Ereignisse, Pause-Gründe, automatisches Sichern (Zone, 20 s, Hintergrund,
 * Zusammenfassen) und der Hintergrundwechsel über bindLifecycle.
 */
import { describe, expect, it } from 'vitest';
import type { GameEvent, GameState } from '../src/domain/types';
import { STEP } from '../src/domain/types';
import { createMemoryStore } from '../src/storage/memory';
import { createBoot, saveFehlgeschlagen } from '../src/session/session';
import { GRUND_HINTERGRUND, bindLifecycle } from '../src/session/lebenszyklus';
import { HOF_X, atem, createAttrappenSim, createAttrappenWelt } from './session-attrappe';

async function aufbau(zeiten: { autoMs?: number; buendelMs?: number } = {}) {
  const store = createMemoryStore();
  const sim = createAttrappenSim();
  const world = createAttrappenWelt();
  const uhr = { t: 5_000_000 };
  const s = await createBoot({ sim, world, store, now: () => uhr.t, zeiten: { buendelMs: 20, ...zeiten } }).newGame();
  const gruende: string[] = [];
  s.on(e => { if (e.t === 'save') gruende.push(e.grund); });
  return { store, sim, world, uhr, s, gruende };
}
const imSpeicher = (store: ReturnType<typeof createMemoryStore>) => store.raw.get('slot1')!.state as GameState;
const OST = { x: 1, z: 0, sprint: false };

describe('Sitzung · Schritt und Pause', () => {
  it('step ruft die Simulation auf der einen Instanz und verteilt ihre Ereignisse', async () => {
    const a = await aufbau();
    const instanz = a.s.state;
    const ev: GameEvent[] = [];
    const ab = a.s.on(e => ev.push(e));
    a.s.setPlayerPose({ x: HOF_X - 0.05, y: 0, z: 0 }, 0);
    a.s.step(STEP, OST, 0);
    a.s.step(STEP, OST, 0);
    expect(a.s.state).toBe(instanz);
    expect(a.s.state.player.zone).toBe('hof');
    expect(ev.filter(e => e.t === 'zone')).toEqual([{ t: 'zone', zone: 'hof', from: 'strasse' }]);
    // Abgemeldete Zuhörer bekommen nichts mehr.
    ab();
    a.s.setPlayerPose({ x: 0, y: 0, z: 0 }, 0);
    a.s.step(STEP, null, 0);
    expect(ev.filter(e => e.t === 'zone')).toHaveLength(1);
  });

  it('die Uhr steht, solange mindestens ein Grund aktiv ist', async () => {
    const a = await aufbau();
    expect(a.s.paused).toBe(false);
    a.s.step(1, null, 0);
    const t0 = a.s.state.clock.total;
    expect(t0).toBeGreaterThan(0);

    a.s.pause('dialog', true);
    a.s.pause('handy', true);
    a.s.pause('dialog', true);            // derselbe Grund zählt nur einmal
    expect(a.s.paused).toBe(true);
    a.s.step(1, null, 0);
    expect(a.s.state.clock.total).toBe(t0);

    a.s.pause('dialog', false);
    expect(a.s.paused).toBe(true);        // das Handy ist noch offen
    a.s.step(1, null, 0);
    expect(a.s.state.clock.total).toBe(t0);

    a.s.pause('unbekannt', false);        // einen nie gesetzten Grund lösen ändert nichts
    expect(a.s.paused).toBe(true);
    a.s.pause('handy', false);
    expect(a.s.paused).toBe(false);
    a.s.step(1, null, 0);
    expect(a.s.state.clock.total).toBeGreaterThan(t0);
  });

  it('in der Pause darf man sich bewegen, Befehle laufen weiter', async () => {
    const a = await aufbau();
    a.s.pause('szene', true);
    a.s.step(1, OST, 0);
    expect(a.s.state.player.pos.x).toBeGreaterThan(0);
    expect((await a.s.send({ t: 'OpenEnvelope' })).ok).toBe(true);
    expect(a.s.state.cent).toBe(8000);
  });

  it('setPlayerPose schreibt Position, sichere Position und Blickrichtung in den Zustand', async () => {
    const a = await aufbau();
    const p = { x: 3, y: 1.5, z: -2 };
    a.s.setPlayerPose(p, 1.25);
    expect(a.s.state.player.pos).toEqual(p);
    expect(a.s.state.player.safe).toEqual(p);
    expect(a.s.state.player.pos).not.toBe(p);
    expect(a.s.state.player.yaw).toBe(1.25);
    expect(await a.s.save('hand')).toBe(true);
    expect(imSpeicher(a.store).player.safe).toEqual(p);
  });
});

describe('Sitzung · automatisches Sichern', () => {
  it('bei Bewegung höchstens alle 20 s', async () => {
    const a = await aufbau();
    const n0 = a.store.attempts;
    for (let i = 0; i < 300; i++) { a.uhr.t += 33; a.s.step(STEP, { x: 0, z: 1, sprint: false }, 0); }   // rund 10 s
    await atem(5);
    expect(a.store.attempts).toBe(n0);

    for (let i = 0; i < 400; i++) { a.uhr.t += 33; a.s.step(STEP, { x: 0, z: 1, sprint: false }, 0); }   // über 20 s hinaus
    await atem(5);
    expect(a.store.attempts).toBe(n0 + 1);
    expect(a.gruende).toEqual(['auto']);
    expect(imSpeicher(a.store).player.pos.z).toBeGreaterThan(10);
    expect(imSpeicher(a.store).revision).toBe(a.s.state.revision);

    // Weitere 30 s: genau eine weitere Sicherung, nicht eine je Schritt.
    for (let i = 0; i < 910; i++) { a.uhr.t += 33; a.s.step(STEP, { x: 0, z: 1, sprint: false }, 0); await null; }
    await atem(5);
    expect(a.store.attempts).toBe(n0 + 2);
  });

  it('ohne Änderung (Pause, Stillstand) wird nicht geschrieben', async () => {
    const a = await aufbau();
    a.s.pause('pause', true);
    const n0 = a.store.attempts;
    for (let i = 0; i < 50; i++) { a.uhr.t += 5000; a.s.step(STEP, null, 0); }
    await atem(5);
    expect(a.store.attempts).toBe(n0);
    expect(await a.s.save('hand')).toBe(true);    // nichts zu tun gilt als gelungen
    expect(a.store.attempts).toBe(n0);
    expect(a.gruende).toEqual([]);
  });

  it('nach einem Zonenwechsel sofort', async () => {
    const a = await aufbau();
    const n0 = a.store.attempts;
    a.s.setPlayerPose({ x: HOF_X - 0.05, y: 0, z: 0 }, 0);
    a.s.step(STEP, OST, 0);
    await atem(5);
    expect(a.store.attempts).toBe(n0 + 1);
    expect(a.gruende).toEqual(['zone']);
    expect(imSpeicher(a.store).player.zone).toBe('hof');
  });

  it('scheitert die Sicherung, gibt es ein Fehler-Ereignis und erst nach der Wartezeit einen neuen Versuch', async () => {
    const a = await aufbau();
    const ev: GameEvent[] = [];
    a.s.on(e => { if (e.t === 'save') ev.push(e); });
    a.store.failNext(1);
    a.uhr.t += 20_001;
    a.s.step(STEP, OST, 0);
    await atem(5);
    expect(ev).toHaveLength(1);
    expect(saveFehlgeschlagen(ev[0])).toBe(true);
    const n1 = a.store.attempts, vorher = imSpeicher(a.store).player.pos.x;
    for (let i = 0; i < 30; i++) { a.uhr.t += 33; a.s.step(STEP, OST, 0); }
    await atem(5);
    expect(a.store.attempts).toBe(n1);
    expect(imSpeicher(a.store).player.pos.x).toBe(vorher);
    a.uhr.t += 20_001;
    a.s.step(STEP, OST, 0);
    await atem(5);
    expect(a.store.attempts).toBe(n1 + 1);
    expect(saveFehlgeschlagen(ev[ev.length - 1])).toBe(false);
    expect(imSpeicher(a.store).player.pos.x).toBe(a.s.state.player.pos.x);
  });

  it('save("hintergrund") schreibt sofort; mehrere Wünsche zugleich werden zusammengefasst', async () => {
    const a = await aufbau();
    a.s.step(1, OST, 0);
    const n0 = a.store.attempts;
    const los = a.store.hold();
    const p1 = a.s.save('hintergrund');
    const p2 = a.s.save('hintergrund');
    expect(p2).toBe(p1);                           // derselbe Vorgang, kein zweiter
    await atem(5);
    expect(a.store.attempts).toBe(n0 + 1);         // läuft schon, hängt aber noch

    // Während des laufenden Schreibens: weitere Wünsche reihen sich als EIN Folgevorgang ein.
    const p3 = a.s.save('hintergrund');
    const p4 = a.s.save('auto');
    expect(p4).toBe(p3);
    a.uhr.t += 60_000;
    a.s.step(STEP, null, 0);                        // auch der Zeitgeber stößt keinen dritten an
    await atem(5);
    expect(a.store.attempts).toBe(n0 + 1);

    los();
    expect(await Promise.all([p1, p2, p3, p4])).toEqual([true, true, true, true]);
    // Der Folgevorgang hat genau einmal geschrieben (die Uhr lief weiter), nicht zwei- oder dreimal.
    expect(a.store.attempts).toBe(n0 + 2);
    expect(a.store.writes).toBe(a.store.attempts);
    expect(imSpeicher(a.store).clock.total).toBe(a.s.state.clock.total);
  });

  it('ein Sicherungswunsch während eines schreibenden Befehls führt zu keinem zweiten Schreiben', async () => {
    const a = await aufbau();
    const n0 = a.store.attempts;
    const los = a.store.hold();
    const befehl = a.s.send({ t: 'OpenEnvelope' });
    await atem(5);
    const s1 = a.s.save('hintergrund'), s2 = a.s.save('hintergrund');
    los();
    expect((await befehl).ok).toBe(true);
    expect(await s1).toBe(true);
    expect(await s2).toBe(true);
    expect(a.store.attempts).toBe(n0 + 1);
    expect(imSpeicher(a.store).cent).toBe(8000);
    expect(a.gruende).toEqual(['befehl']);
  });

  it('die Revision steigt mit jedem Schreiben um eins und steht in den Metadaten', async () => {
    const a = await aufbau();
    const r0 = a.s.state.revision;
    await a.s.send({ t: 'OpenEnvelope' });
    expect(a.s.state.revision).toBe(r0 + 1);
    a.s.step(1, OST, 0);
    await a.s.save('hand');
    expect(a.s.state.revision).toBe(r0 + 2);
    a.uhr.t += 777;
    await a.s.send({ t: 'PackSample', box: 'original', aroma: 'ohne' });
    const meta = (await a.store.list())[0];
    expect(meta).toMatchObject({ slotId: 'slot1', revision: r0 + 3, cent: 8000, day: 1, savedAt: a.uhr.t, mission: 'M01' });
  });
});

/** Kleines Ereignisziel als Ersatz für document und window. */
function ziel() {
  const hoerer = new Map<string, Set<() => void>>();
  return {
    visibilityState: 'visible',
    addEventListener(typ: string, fn: () => void) {
      if (!hoerer.has(typ)) hoerer.set(typ, new Set());
      hoerer.get(typ)!.add(fn);
    },
    removeEventListener(typ: string, fn: () => void) { hoerer.get(typ)?.delete(fn); },
    feuere(typ: string) { for (const fn of [...(hoerer.get(typ) ?? [])]) fn(); },
    zahl() { let n = 0; for (const s of hoerer.values()) n += s.size; return n; },
  };
}

describe('Hintergrundwechsel (bindLifecycle)', () => {
  it('ohne DOM passiert nichts und nichts wirft', async () => {
    const a = await aufbau();
    const loese = bindLifecycle(a.s);
    expect(typeof loese).toBe('function');
    loese();
    expect(a.s.paused).toBe(false);
  });

  it('verstecken: pausieren und sofort sichern; pagehide und freeze danach schreiben nicht doppelt', async () => {
    const a = await aufbau();
    const doc = ziel(), win = ziel();
    const ruf: string[] = [];
    const loese = bindLifecycle(a.s, { doc, win, onHide: () => ruf.push('weg'), onShow: () => ruf.push('da') });
    a.s.step(1, OST, 0);
    const n0 = a.store.attempts, uhr = a.s.state.clock.total;

    doc.visibilityState = 'hidden';
    doc.feuere('visibilitychange');
    win.feuere('pagehide');
    doc.feuere('freeze');
    expect(a.s.paused).toBe(true);
    await atem(5);
    expect(a.store.attempts).toBe(n0 + 1);
    expect(a.gruende).toEqual([GRUND_HINTERGRUND]);
    expect(imSpeicher(a.store).player.pos.x).toBe(a.s.state.player.pos.x);
    expect(ruf).toEqual(['weg']);

    // Im Hintergrund läuft nichts nach: die Uhr steht, es wird nichts gebucht und nichts geschrieben.
    for (let i = 0; i < 100; i++) { a.uhr.t += 60_000; a.s.step(STEP, null, 0); }
    await atem(5);
    expect(a.s.state.clock.total).toBe(uhr);
    expect(a.s.state.cent).toBe(0);
    expect(a.store.attempts).toBe(n0 + 1);

    // Zurück im Vordergrund: Pause gelöst, andere Gründe bleiben unberührt.
    a.s.pause('handy', true);
    doc.visibilityState = 'visible';
    doc.feuere('visibilitychange');
    win.feuere('pageshow');
    expect(ruf).toEqual(['weg', 'da']);
    expect(a.s.paused).toBe(true);
    a.s.pause('handy', false);
    expect(a.s.paused).toBe(false);

    // Nach dem Lösen hängt nichts mehr an den Zielen.
    loese();
    expect(doc.zahl() + win.zahl()).toBe(0);
    doc.visibilityState = 'hidden';
    doc.feuere('visibilitychange');
    expect(a.s.paused).toBe(false);
  });

  it('ein Fehler beim Sichern im Hintergrund bleibt ohne unbehandelte Ablehnung', async () => {
    const a = await aufbau();
    const doc = ziel();
    bindLifecycle(a.s, { doc, onHide: () => { throw new Error('Ton klemmt'); } });
    a.s.step(1, OST, 0);
    a.store.failNext(1);
    doc.visibilityState = 'hidden';
    doc.feuere('visibilitychange');
    await atem(5);
    expect(a.s.paused).toBe(true);
    expect(a.gruende).toEqual(['fehler:' + GRUND_HINTERGRUND]);
    // Der nächste Versuch gelingt und enthält den Stand.
    expect(await a.s.save(GRUND_HINTERGRUND)).toBe(true);
    expect(imSpeicher(a.store).player.pos.x).toBe(a.s.state.player.pos.x);
  });
});

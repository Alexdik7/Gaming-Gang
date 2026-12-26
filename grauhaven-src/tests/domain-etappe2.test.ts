/** Etappe 2 Teil 1 (M07 bis M10): Rad, Kiezbahn, Nordmarkt, Fach hinter der Verkleidung, Ankerschlüssel. */
import { describe, expect, it } from 'vitest';
import type { GameEvent, GameState } from '../src/domain/types';
import { STEP } from '../src/domain/types';
import { SIM } from '../src/domain/sim';
import { FLAG, RAD, BAHN_MINUTEN, radModus, radOrt, rang } from '../src/domain/regeln';
import { POINTS } from '../src/world/layout';
import { createWorld } from '../src/world/world';
import { befehl, muss, spieleBis, standplatz, stelle, tiefeKopie, weltDouble } from './hilfen/weltdouble';

type Welt = ReturnType<typeof weltDouble>;
const ticke = (s: GameState, w: Welt, n: number, move: { x: number; z: number; sprint: boolean } | null = null, yaw = 0): GameEvent[] => {
  const ev: GameEvent[] = [];
  for (let i = 0; i < n; i++) ev.push(...SIM.tick(s, w, STEP, move, yaw, false));
  return ev;
};
const nein = (s: GameState, w: Welt, body: Parameters<typeof befehl>[2], grund?: string): void => {
  const vorher = tiefeKopie(s); const r = befehl(s, w, body);
  expect(r.ok, JSON.stringify(body)).toBe(false);
  if (grund) expect(r.reason).toBe(grund);
  expect((r.hint ?? '').length).toBeGreaterThan(8);
  expect(s).toEqual(vorher);
};
/** Schon erledigt: abgelehnt oder als Wiederholung gemeldet – in beiden Fällen ändert sich nichts. */
const ohne = (s: GameState, w: Welt, body: Parameters<typeof befehl>[2]): void => {
  const vorher = tiefeKopie(s); const r = befehl(s, w, body);
  expect(r.ok === false || r.repeated === true, JSON.stringify(body)).toBe(true);
  expect(r.events).toEqual([]);
  expect(s).toEqual(vorher);
};

describe('M07: das Rad', () => {
  it('Mira gibt das Rad heraus: es steht dann vor der Werkstatt', () => {
    const { s, w } = spieleBis('m07.mira');
    expect(s.mission.current).toBe('M07');
    expect(s.messages.map(m => m.id)).toContain('msg:mo:rad');
    expect(radModus(s)).toBe('');
    nein(s, w, { t: 'Bike', tun: 'nehmen' }, 'fehlt');
    nein(s, w, { t: 'MeetMira' }, 'zu_weit');
    stelle(s, w, standplatz('n:mira'));
    const r = muss(s, w, { t: 'MeetMira' });
    expect(r.events.map(e => e.t)).toEqual(expect.arrayContaining(['bike', 'step', 'scene']));
    expect(s.mission.step).toBe('m07.rad');
    expect(radModus(s)).toBe('steht');
    expect(radOrt(s)).toMatchObject({ x: POINTS['p:rad_werkstatt'].x, z: POINTS['p:rad_werkstatt'].z });
    expect(befehl(s, w, { t: 'Bike', tun: 'nehmen' }).ok).toBe(false);   // Szene läuft noch
    muss(s, w, { t: 'FinishScene', scene: 's07_mira' });
    ohne(s, w, { t: 'MeetMira' });                                       // kein zweites Rad
  });

  it('nehmen, aufsteigen, absteigen, abstellen – jede Taste erklärt sich genau einmal', () => {
    const { s, w } = spieleBis('m07.rad');
    stelle(s, w, { x: 20, y: 0, z: -18 });
    nein(s, w, { t: 'Bike', tun: 'nehmen' }, 'zu_weit');
    nein(s, w, { t: 'Bike', tun: 'auf' }, 'fehlt');
    stelle(s, w, standplatz('n:mira'));
    const a = muss(s, w, { t: 'Bike', tun: 'nehmen' });
    expect(radModus(s)).toBe('schiebt');
    expect(a.events.filter(e => e.t === 'hint')).toHaveLength(1);
    const b = muss(s, w, { t: 'Bike', tun: 'auf' });
    expect(radModus(s)).toBe('faehrt');
    expect(b.events.filter(e => e.t === 'hint')).toHaveLength(1);
    expect(befehl(s, w, { t: 'Bike', tun: 'auf' }).repeated).toBe(true);
    const c = muss(s, w, { t: 'Bike', tun: 'ab' });
    expect(radModus(s)).toBe('schiebt');
    expect(c.events.filter(e => e.t === 'hint')).toHaveLength(1);
    muss(s, w, { t: 'Bike', tun: 'auf' }); muss(s, w, { t: 'Bike', tun: 'ab' });
    expect(s.flags[FLAG.erklaertAuf]).toBe(true); expect(s.flags[FLAG.erklaertBremse]).toBe(true); expect(s.flags[FLAG.erklaertAb]).toBe(true);
    const ort = { ...s.player.pos };
    muss(s, w, { t: 'Bike', tun: 'abstellen' });
    expect(radModus(s)).toBe('steht');
    expect(Math.hypot(radOrt(s).x - ort.x, radOrt(s).z - ort.z)).toBeLessThan(1);   // steht neben dir
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });

  it('fährt mit Schwung: schneller als Laufen, rollt aus, bremst', () => {
    const { s, w } = spieleBis('m07.rad');
    stelle(s, w, standplatz('n:mira'));
    muss(s, w, { t: 'Bike', tun: 'nehmen' });
    s.player.pos = { x: 60, y: 0, z: 40 }; s.player.yaw = 0;
    // schieben: langsamer als gehen
    ticke(s, w, 30, { x: 0, z: 1, sprint: false }, 0);
    expect(40 - s.player.pos.z).toBeCloseTo(RAD.schieben, 1);
    muss(s, w, { t: 'Bike', tun: 'auf' });
    const z0 = s.player.pos.z;
    ticke(s, w, 90, { x: 0, z: 1, sprint: false }, 0);
    const tempo = Number(s.flags[FLAG.radTempo]);
    expect(tempo).toBeGreaterThan(5); expect(tempo).toBeLessThanOrEqual(RAD.tempo + 1e-6);
    expect(z0 - s.player.pos.z).toBeGreaterThan(9);                      // 3 s: deutlich weiter als zu Fuß (4,8 m)
    ticke(s, w, 30, null, 0);                                            // loslassen: rollt weiter
    expect(Number(s.flags[FLAG.radTempo])).toBeGreaterThan(3); expect(Number(s.flags[FLAG.radTempo])).toBeLessThan(tempo);
    ticke(s, w, 14, { x: 0, z: -1, sprint: false }, 0);                  // zurückziehen: bremst kräftig (dann erst wird gewendet)
    expect(Number(s.flags[FLAG.radTempo])).toBeLessThan(1);
    expect(s.player.zone).toBeDefined();
  });

  it('das Rad kommt nicht ins Haus', () => {
    const w = createWorld();
    const { s } = spieleBis('m07.rad', {}, w);
    stelle(s, w, standplatz('n:mira'));
    expect(befehl(s, w, { t: 'Bike', tun: 'nehmen' }).ok).toBe(true);
    // vom Innenhof durch die Hintertür in den Laden schieben: bleibt draußen
    stelle(s, w, { x: 4, y: 0, z: -13.6 });
    const ev: GameEvent[] = [];
    for (let i = 0; i < 240; i++) ev.push(...SIM.tick(s, w, STEP, { x: 0, z: -1, sprint: false }, 0, false));
    expect(s.player.pos.z).toBeLessThan(-12);                                // nicht im Laden
    expect(['hof', 'gasse', 'strasse']).toContain(s.player.zone);
    expect(ev.filter(e => e.t === 'hint').length).toBeGreaterThanOrEqual(1);
    expect(ev.filter(e => e.t === 'hint').length).toBeLessThanOrEqual(3);   // erinnert höchstens alle 4 s
  });

  it('an der Haltestelle gehört das Rad dir: Mission erledigt, Mo wartet schon', () => {
    const { s, w } = spieleBis('m07.rad');
    stelle(s, w, standplatz('p:halt'));
    expect(s.mission.step).toBe('m07.rad');           // ohne Rad passiert nichts
    stelle(s, w, standplatz('n:mira'));
    muss(s, w, { t: 'Bike', tun: 'nehmen' }); muss(s, w, { t: 'Bike', tun: 'auf' });
    const ev = stelle(s, w, standplatz('p:halt'));
    expect(s.mission.done).toContain('M07'); expect(s.mission.step).toBe('m08.fahrt');
    expect(s.inventory.rad).toBe(1);
    expect(radModus(s)).toBe('schiebt');              // abgestiegen
    expect(ev.find(e => e.t === 'scene')).toMatchObject({ scene: 's07_mo' });
  });
});

describe('M08: Kiezbahn und Nordmarkt', () => {
  it('die Bahn fährt nur an der Haltestelle und nie dorthin, wo du schon bist', () => {
    const { s, w } = spieleBis('m08.fahrt');
    nein(s, w, { t: 'RideTram', nach: 'kiezstrasse' });
    nein(s, w, { t: 'RideTram', nach: 'suedstrand' as never });
    stelle(s, w, { x: 30, y: 0, z: 4 });
    nein(s, w, { t: 'RideTram', nach: 'nordmarkt' }, 'zu_weit');
  });

  it('14 Minuten Fahrt, das Rad in der Hand kommt mit, das abgestellte bleibt', () => {
    const mit = spieleBis('m08.fahrt');
    const uhr = mit.s.clock.total;
    const r = muss(mit.s, mit.w, { t: 'RideTram', nach: 'nordmarkt' });
    expect(r.events.find(e => e.t === 'tram')).toBeDefined();
    expect(mit.s.clock.total - uhr).toBe(BAHN_MINUTEN);
    expect(mit.s.player.pos.x).toBeGreaterThan(150);
    expect(radModus(mit.s)).toBe('schiebt');
    muss(mit.s, mit.w, { t: 'FinishScene', scene: 's_fahrt' });
    stelle(mit.s, mit.w, mit.s.player.pos);
    expect(mit.s.player.zone).toBe('nordmarkt'); expect(mit.s.mission.step).toBe('m08.else');

    const ohne = spieleBis('m08.fahrt');
    muss(ohne.s, ohne.w, { t: 'Bike', tun: 'abstellen' });
    const steht = { ...radOrt(ohne.s) };
    muss(ohne.s, ohne.w, { t: 'RideTram', nach: 'nordmarkt' });
    expect(radModus(ohne.s)).toBe('steht');
    expect(radOrt(ohne.s)).toEqual(steht);
    muss(ohne.s, ohne.w, { t: 'FinishScene', scene: 's_fahrt' });
    nein(ohne.s, ohne.w, { t: 'Bike', tun: 'nehmen' }, 'zu_weit');
  });

  it('Else gibt den Rahmen, das Aufhängen bringt genau einmal 25 Euro', () => {
    const { s, w } = spieleBis('m08.else');
    nein(s, w, { t: 'HangFrame' });
    stelle(s, w, standplatz('n:else'));
    muss(s, w, { t: 'MeetElse' }); muss(s, w, { t: 'FinishScene', scene: 's08_else' });
    expect(s.inventory.rahmen).toBe(1); expect(s.mission.step).toBe('m08.cafe');
    ohne(s, w, { t: 'MeetElse' });
    nein(s, w, { t: 'HangFrame' }, 'zu_weit');
    stelle(s, w, standplatz('p:fotowand'));
    const cent = s.cent;
    const r = muss(s, w, { t: 'HangFrame' }, 'haengen-1');
    expect(s.cent).toBe(cent + 2500); expect(s.inventory.rahmen).toBeUndefined();
    expect(s.receipts.filter(q => q.id === 'rcpt:m08:rahmen')).toHaveLength(1);
    expect(s.flags[FLAG.rahmen]).toBe(true);
    expect(s.mission.done).toContain('M08'); expect(s.mission.step).toBe('m09.heim');
    expect(r.events.map(e => e.t)).toEqual(expect.arrayContaining(['money', 'missionDone', 'step']));
    expect(befehl(s, w, { t: 'HangFrame' }, 'haengen-1').repeated).toBe(true);   // dieselbe Befehls-ID zählt nicht doppelt
    ohne(s, w, { t: 'HangFrame' });
    expect(s.cent).toBe(cent + 2500);
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
});

describe('M09 und M10: das Fach und der Ankerschlüssel', () => {
  it('erst die lose Latte, dann das Foto; die Wandfarbe gibt es danach beliebig oft', () => {
    const { s, w } = spieleBis('m09.verkleidung');
    nein(s, w, { t: 'TurnPhoto' });
    nein(s, w, { t: 'ChooseFinish', farbe: 'salbei' });
    stelle(s, w, { x: 4, y: 9, z: 0 });
    nein(s, w, { t: 'OpenPanel' }, 'zu_weit');
    stelle(s, w, standplatz('p:verkleidung'));
    expect(muss(s, w, { t: 'OpenPanel' }).events.map(e => e.t)).toContain('panel');
    expect(s.flags[FLAG.fach]).toBe(true); expect(s.mission.step).toBe('m09.foto');
    ohne(s, w, { t: 'OpenPanel' });
    muss(s, w, { t: 'TurnPhoto' });
    expect(s.inventory.gruenderfoto).toBe(1);
    expect(s.mission.done).toContain('M09'); expect(s.mission.step).toBe('m10.benno');
    expect(s.messages.map(m => m.id)).toContain('msg:mo:foto');
    ohne(s, w, { t: 'TurnPhoto' });
    for (const farbe of ['salbei', 'ocker', 'hafenblau', 'kalk'] as const) { muss(s, w, { t: 'ChooseFinish', farbe }); expect(s.flags[FLAG.wand]).toBe(farbe); }
    nein(s, w, { t: 'ChooseFinish', farbe: 'pink' as never });
    const cent = s.cent; muss(s, w, { t: 'ChooseFinish', farbe: 'ocker' }); expect(s.cent).toBe(cent);   // kostet nichts
  });

  it('Benno vergleicht das Foto und gibt den Ankerschlüssel: Rang Hinterhofhändler, Kapitel 2 beginnt', () => {
    const { s, w } = spieleBis('m10.benno');
    expect(rang(s)).toBe(1);
    nein(s, w, { t: 'AcceptAnchorKey' }, 'zu_weit');
    stelle(s, w, standplatz('n:benno'));
    const ziel = SIM.targets(s, w).find(t => t.ziel);
    expect(ziel).toMatchObject({ id: 'ziel:benno', action: { do: 'ui', screen: 'vergleich' } });
    const r = muss(s, w, { t: 'AcceptAnchorKey' });
    expect(r.events.find(e => e.t === 'rank')).toMatchObject({ titel: 'Hinterhofhändler' });
    expect(s.inventory.ankerschluessel).toBe(1); expect(rang(s)).toBe(2);
    expect(s.mission.done).toEqual(['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10']);
    expect(s.mission.step).toBe('m11.mo'); expect(s.mission.current).toBe('M11');
    expect(s.messages.map(m => m.id)).toContain('msg:mo:hof');
    muss(s, w, { t: 'FinishScene', scene: 's10_benno' });
    ohne(s, w, { t: 'AcceptAnchorKey' });
    expect(s.cent).toBe(11800);                       // 80 + 13 + 25
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
    expect(SIM.goal(s)).toMatchObject({ mission: 'M11' });
  });

  it('kompletter Durchlauf in der echten Welt: jeder Zwischenstand ist gültig', () => {
    let n = 0;
    const { s } = spieleBis('frei', { nach: z => { n++; const v = SIM.validate(tiefeKopie(z)); if (!v.ok) throw new Error(`${z.mission.step}: ${JSON.stringify(v)}`); } }, createWorld());
    expect(n).toBeGreaterThan(80);
    expect(s.mission.done).toHaveLength(16);
    expect(s.player.zone).toBe('nordmarkt');
    expect(SIM.goal(s)).toMatchObject({ mission: '' });
  });

  it('ein Spielstand aus Etappe 1 (frei nach M06) macht bei Mira weiter', () => {
    const { s, w } = spieleBis('m07.mira');
    const alt = tiefeKopie(s) as GameState;
    alt.mission.step = 'frei'; alt.mission.current = null;
    alt.messages = alt.messages.filter(m => m.id !== 'msg:mo:rad');
    const v = SIM.validate(alt);
    expect(v.ok).toBe(true);
    const neu = (v as { state: GameState }).state ?? alt;
    expect(neu.mission.step).toBe('m07.mira'); expect(neu.mission.current).toBe('M07');
    stelle(neu, w, neu.player.pos);
    expect(neu.messages.map(m => m.id)).toContain('msg:mo:rad');     // Mos Nachricht kommt nach
  });
});

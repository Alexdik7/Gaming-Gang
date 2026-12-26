/** Logikschritt: Bewegung, Zonen, Auslöser, Uhr, Ladentür, Schlafen und Tagesbericht. */
import { describe, expect, it } from 'vitest';
import type { GameEvent, GameState } from '../src/domain/types';
import { STEP } from '../src/domain/types';
import { SIM } from '../src/domain/sim';
import { tagesPhase } from '../src/domain/regeln';
import { befehl, knoten, muss, spieleBis, standplatz, stelle, tiefeKopie, weltDouble } from './hilfen/weltdouble';

const ticke = (s: GameState, w: ReturnType<typeof weltDouble>, n: number, move: { x: number; z: number; sprint: boolean } | null = null, yaw = 0, paused = false): GameEvent[] => {
  const ev: GameEvent[] = [];
  for (let i = 0; i < n; i++) ev.push(...SIM.tick(s, w, STEP, move, yaw, paused));
  return ev;
};

describe('Bewegung', () => {
  it('geht 1,6 m/s, sprintet 4,2 m/s, Richtung = Eingabe gedreht um die Kamera', () => {
    const { s, w } = spieleBis('m01.haustuer');
    s.player.pos = { x: 0, y: 0, z: 8 };
    ticke(s, w, 30, { x: 0, z: 1, sprint: false }, 0);            // vorwärts, Blick nach Norden
    expect(s.player.pos.x).toBeCloseTo(0, 6); expect(s.player.pos.z).toBeCloseTo(8 - 1.6, 6);
    ticke(s, w, 30, { x: 0, z: 1, sprint: true }, Math.PI / 2);   // vorwärts, Blick nach Osten
    expect(s.player.pos.x).toBeCloseTo(4.2, 6); expect(s.player.pos.z).toBeCloseTo(6.4, 6);
    expect(s.player.yaw).toBeCloseTo(Math.PI / 2, 3);             // Figur hat sich in Laufrichtung gedreht
    ticke(s, w, 30, { x: 1, z: 0, sprint: false }, 0);            // nach rechts bei Blick nach Norden = Osten
    expect(s.player.pos.x).toBeCloseTo(5.8, 6);
    ticke(s, w, 30, { x: 0, z: -1, sprint: false }, 0);           // rückwärts = Süden
    expect(s.player.pos.z).toBeCloseTo(8.0, 6);
    expect(s.player.yaw).toBeCloseTo(Math.PI, 3);
    ticke(s, w, 30, { x: 3, z: 4, sprint: false }, 0);            // überlange Eingabe wird auf 1 begrenzt
    expect(Math.hypot(s.player.pos.x - 5.8, s.player.pos.z - 8)).toBeCloseTo(1.6, 6);
    expect(s.stats.schritte).toBe(Math.floor((1.6 * 4 + 4.2) / 0.75));
  });

  it('dreht weich statt sofort', () => {
    const { s, w } = spieleBis('m01.haustuer');
    ticke(s, w, 1, { x: 1, z: 0, sprint: false }, 0);
    expect(s.player.yaw).toBeGreaterThan(0.2);
    expect(s.player.yaw).toBeLessThan(0.5);
  });

  it('steht während der Bahnfahrt still', () => {
    const { s, w } = spieleBis('m01.bahn');
    const vorher = tiefeKopie(s.player);
    ticke(s, w, 60, { x: 1, z: 1, sprint: true }, 0.3);
    expect(s.player).toEqual(vorher);
    expect(w.bewegungen).toBe(0);
  });

  it('meldet Zonenwechsel und schaltet an der Haustür weiter', () => {
    const { s, w } = spieleBis('m01.haustuer');
    stelle(s, w, { x: 10, y: 0, z: 0.9 });
    const ev = ticke(s, w, 40, { x: 0, z: 1, sprint: false }, 0);   // nach Norden durch die Haustür
    expect(ev).toContainEqual({ t: 'zone', zone: 'treppenhaus', from: 'strasse' });
    expect(ev).toContainEqual({ t: 'step', step: 'm01.brief', mission: 'M01' });
    expect(s.player.zone).toBe('treppenhaus');
    expect(s.flags.vorZone).toBe('strasse');
    expect(ev.filter(e => e.t === 'step')).toHaveLength(1);
  });

  it('merkt den Hofweg: Laden oder Gasse', () => {
    const a = spieleBis('m06.hof');
    stelle(a.s, a.w, knoten('k:laden_n'));
    const ev = stelle(a.s, a.w, knoten('k:hof_tuer'));
    expect(ev).toEqual([{ t: 'zone', zone: 'hof', from: 'laden' }, { t: 'step', step: 'm06.benno', mission: 'M06' }]);
    expect(a.s.mission.hofWeg).toBe('laden');
    const b = spieleBis('m06.hof');
    stelle(b.s, b.w, knoten('k:gasse_m'));
    stelle(b.s, b.w, knoten('k:gasse_n'));
    expect(b.s.mission.hofWeg).toBe('gasse');
    expect(b.s.mission.step).toBe('m06.benno');
  });

  it('merkt die sichere Position nur auf festem Boden und nicht in Türen', () => {
    const { s, w } = spieleBis('m01.brief');
    stelle(s, w, knoten('k:flur0'));
    expect(s.player.safe).toEqual(knoten('k:flur0'));
    stelle(s, w, { x: 10, y: 0, z: 0.2 });          // in der Haustür
    expect(s.player.safe).toEqual(knoten('k:flur0'));
    stelle(s, w, { x: 11.25, y: 0.7, z: -3.8 });    // mitten auf der Treppe
    expect(s.player.safe).toEqual(knoten('k:flur0'));
    stelle(s, w, { x: 10.6, y: 1.5, z: -5.5 });     // Podest
    expect(s.player.safe).toEqual({ x: 10.6, y: 1.5, z: -5.5 });
  });
});

describe('Uhr', () => {
  it('steht bis zum Ende von M03', () => {
    const { s, w } = spieleBis('m03.tuer');
    ticke(s, w, 3000);
    expect(s.clock).toEqual({ day: 1, minute: 17 * 60 + 20, total: 0 });
    expect(s.weather).toBe('regen');
  });

  it('läuft danach mit 48 Spielminuten je echter Minute und steht bei Pause', () => {
    const { s, w } = spieleBis('m04.toepfe');
    expect(s.weather).toBe('klar');
    ticke(s, w, 37);
    expect(s.clock.minute).toBe(1040);
    ticke(s, w, 1);
    expect(s.clock.minute).toBe(1041);
    ticke(s, w, 37);
    expect(s.clock).toEqual({ day: 1, minute: 1042, total: 2 });
    ticke(s, w, 1800 - 75);                          // insgesamt eine echte Minute
    expect(s.clock).toEqual({ day: 1, minute: 1040 + 48, total: 48 });
    ticke(s, w, 900, null, 0, true);                 // Pause
    expect(s.clock.total).toBe(48);
    const sek = s.stats.spielSek;
    ticke(s, w, 30, null, 0, true);
    expect(s.stats.spielSek).toBe(sek);
  });

  it('ein Spieltag hat 54.000 Schritte; Mitternacht wechselt den Tag nicht', () => {
    const { s, w } = spieleBis('m04.toepfe');
    ticke(s, w, 54000);
    expect(s.clock).toEqual({ day: 1, minute: 1040, total: 1440 });
    s.clock.minute = 1439; s.flags.uhrRest = 0;
    ticke(s, w, 38);
    expect(s.clock.minute).toBe(0);
    expect(s.clock.day).toBe(1);
  });

  it('mehrere Schritte in einem Aufruf zählen wie einzelne', () => {
    const a = spieleBis('m04.toepfe'), b = spieleBis('m04.toepfe');
    ticke(a.s, a.w, 300);
    for (let i = 0; i < 100; i++) SIM.tick(b.s, b.w, STEP * 3, null, 0, false);
    expect(b.s.clock).toEqual(a.s.clock);
  });

  it('kennt die Tagesabschnitte', () => {
    expect([tagesPhase(5 * 60), tagesPhase(9 * 60), tagesPhase(17 * 60 + 20), tagesPhase(21 * 60), tagesPhase(3 * 60)]).toEqual(['morgen', 'tag', 'abend', 'nacht', 'nacht']);
  });
});

describe('Eck 24: 6 bis 2 Uhr', () => {
  const um = (s: GameState, h: number, m = 0) => { s.clock.minute = h * 60 + m; };

  it('die Ladentüren sind über Mitternacht offen und von 02:00 bis 06:00 zu', () => {
    const { s, w } = spieleBis('m06.hof');
    const offen = (h: number, m = 0) => { um(s, h, m); return [w.doorOpen('tuer:laden_vorn', s), w.doorOpen('tuer:laden_hinten', s)]; };
    expect(offen(17, 20)).toEqual([true, true]);
    expect(offen(23, 59)).toEqual([true, true]);
    expect(offen(0, 0)).toEqual([true, true]);
    expect(offen(1, 59)).toEqual([true, true]);
    expect(offen(2, 0)).toEqual([false, false]);
    expect(offen(4, 30)).toEqual([false, false]);
    expect(offen(5, 59)).toEqual([false, false]);
    expect(offen(6, 0)).toEqual([true, true]);
    // von innen kommt man immer hinaus; die Haustür ist immer offen
    um(s, 3);
    stelle(s, w, knoten('k:laden_m'));
    expect(s.player.zone).toBe('laden');
    expect(w.doorOpen('tuer:laden_vorn', s)).toBe(true);
    expect(w.doorOpen('tuer:laden_hinten', s)).toBe(true);
    expect(w.doorOpen('tuer:haus', s)).toBe(true);
  });

  it('bei geschlossenem Laden: kein Kauf, Hinweis an der Tür, Weg über die Gasse', () => {
    const { s, w } = spieleBis('m06.hof');
    um(s, 3);
    stelle(s, w, knoten('k:laden_vor'));
    const tuer = SIM.targets(s, w).find(z => z.id === 'ziel:tuer:laden_vorn');
    expect(tuer?.action.do).toBe('hint');
    expect((tuer?.action as { text: string }).text).toMatch(/Seitengasse/);
    expect(SIM.waypoint(s, w)).toMatchObject({ zone: 'hof', text: expect.stringMatching(/Seitengasse/) });
    expect(SIM.goal(s).text).toMatch(/Seitengasse/);
    stelle(s, w, standplatz('p:kasse'));
    const vorher = tiefeKopie(s);
    const r = befehl(s, w, { t: 'BuyItem', item: 'topf' });
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('geschlossen');
    expect(r.hint).toMatch(/6 bis 2 Uhr/);
    expect(s).toEqual(vorher);
    um(s, 6);
    expect(befehl(s, w, { t: 'BuyItem', item: 'topf' }).ok).toBe(true);
    expect(SIM.targets(s, w).some(z => z.id === 'ziel:tuer:laden_vorn')).toBe(false);
  });
});

describe('Schlafen und Tagesbericht', () => {
  it('80 + 13 = 93: der Bericht stimmt mit dem Kontostand überein', () => {
    const { s, w } = spieleBis('m07.mira');
    ticke(s, w, 750);                               // 20 Spielminuten später
    stelle(s, w, standplatz('p:tisch'));
    const fern = befehl(s, w, { t: 'Sleep' });
    expect(fern.reason).toBe('zu_weit');
    stelle(s, w, standplatz('p:bett'));
    const toepfe = tiefeKopie(s.pots);
    const total = s.clock.total, minute = s.clock.minute;
    const r = muss(s, w, { t: 'Sleep' });
    expect(r.events).toEqual([{ t: 'day', day: 2, report: { start: 8000, einnahmen: 1300, ausgaben: 0, uebergaben: 1, ende: 9300 } }]);
    const tag = r.events[0] as Extract<GameEvent, { t: 'day' }>;
    expect(tag.report.start + tag.report.einnahmen - tag.report.ausgaben).toBe(s.cent);
    expect(s.clock.day).toBe(2);
    expect(s.clock.minute).toBe(7 * 60);
    expect(s.clock.total).toBe(total + (1440 - minute) + 420);
    expect(s.weather).toBe('klar');
    expect(s.pots).toEqual(toepfe);
    expect(s.today).toEqual({ start: 9300, einnahmen: 0, ausgaben: 0, uebergaben: 0 });
    expect(s.cent).toBe(9300);
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
    // zweiter Tag ohne Umsatz
    const r2 = muss(s, w, { t: 'Sleep' });
    expect(r2.events).toEqual([{ t: 'day', day: 3, report: { start: 9300, einnahmen: 0, ausgaben: 0, uebergaben: 0, ende: 9300 } }]);
    expect(s.clock.total).toBe(total + (1440 - minute) + 420 + 1440);
  });

  it('mit Topfkauf: 80 + 13 − 8 = 85', () => {
    const { s, w } = spieleBis('m07.mira', { vorkauf: true });
    stelle(s, w, standplatz('p:bett'));
    const r = muss(s, w, { t: 'Sleep' });
    expect(r.events).toEqual([{ t: 'day', day: 2, report: { start: 8000, einnahmen: 1300, ausgaben: 800, uebergaben: 1, ende: 8500 } }]);
  });

  it('nach Mitternacht endet der Tag trotzdem erst am Bett', () => {
    const { s, w } = spieleBis('m05.glocke');
    s.clock.minute = 90;                            // 01:30, noch Tag 1
    stelle(s, w, standplatz('p:bett'));
    const total = s.clock.total;
    muss(s, w, { t: 'Sleep' });
    expect(s.clock).toEqual({ day: 2, minute: 420, total: total + 330 });
    expect(s.mission.step).toBe('m05.glocke');
  });

  it('vor dem Ende von M03 wird nicht geschlafen', () => {
    const { s, w } = spieleBis('m03.fenster');
    stelle(s, w, standplatz('p:bett'));
    const vorher = tiefeKopie(s);
    const r = befehl(s, w, { t: 'Sleep' });
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('falscher_schritt');
    expect(s).toEqual(vorher);
  });
});

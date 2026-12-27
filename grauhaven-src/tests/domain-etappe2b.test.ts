/** Etappe 2 Teil 2: Missionen M11–M16 (Aufträge mit Mo, Werftkai, Speicherbogen, Wette am Südstrand, Marktstand). */
import { describe, expect, it } from 'vitest';
import type { CommandBody, GameState, WorldQuery } from '../src/domain/types';
import { STEP } from '../src/domain/types';
import { SIM } from '../src/domain/sim';
import { FLAG, WETTE } from '../src/domain/regeln';
import { POINTS, haltBei, viertelNr } from '../src/world/layout';
import { AUFGABEN, pruefeAufgabe } from '../src/content/aufgaben';
import { LINIEN, HALTE, linieZwischen, SZENEN_IDS, szenenZeilen } from '../src/content/texte';
import { MISSIONEN, MISSION_FOLGE, SCHRITTE, SCHRITT_FOLGE } from '../src/content/missionen';
import { befehl, knoten, muss, spieleBis, standplatz, stelle, tiefeKopie } from './hilfen/weltdouble';

const nein = (s: GameState, w: WorldQuery, b: CommandBody, grund?: string): string => {
  const vor = JSON.stringify(s); const r = befehl(s, w, b);
  expect(r.ok, `${b.t} sollte abgelehnt werden`).toBe(false);
  if (!r.ok && grund) expect(r.reason).toBe(grund);
  expect(JSON.stringify(s), `${b.t} darf nichts ändern`).toBe(vor);
  return r.ok ? '' : (r.hint ?? '');
};
/** Schon erledigt: abgelehnt oder als Wiederholung gemeldet – in beiden Fällen ändert sich nichts. */
const ohne = (s: GameState, w: WorldQuery, b: CommandBody): void => {
  const vor = JSON.stringify(s); const r = befehl(s, w, b);
  expect(r.ok === false || r.repeated === true, b.t).toBe(true);
  expect(JSON.stringify(s)).toBe(vor);
};

describe('Inhalte von Teil 2', () => {
  it('sechs Missionen mit Titel, Ziel und Kernzeile; Schritte lückenlos', () => {
    expect(MISSION_FOLGE.slice(10, 16)).toEqual(['M11', 'M12', 'M13', 'M14', 'M15', 'M16']);
    for (const m of MISSION_FOLGE.slice(10)) { expect(MISSIONEN[m].titel.length).toBeGreaterThan(3); expect(MISSIONEN[m].dialog.length).toBeGreaterThan(10); }
    for (const st of SCHRITT_FOLGE) expect(SCHRITTE[st].ziel.length, st).toBeGreaterThan(8);
    expect(SCHRITT_FOLGE[SCHRITT_FOLGE.length - 1]).toBe('frei');
  });
  it('Aufgaben: nur die richtige Antwort zählt, falsche bekommen einen Hinweis', () => {
    expect(pruefeAufgabe('m11', ['du', 'mo'])).toBe(''); expect(pruefeAufgabe('m11', ['mo', 'du'])).toBe('');
    expect(pruefeAufgabe('m11', ['du', 'du'])).not.toBe('');
    expect(pruefeAufgabe('m12', ['mo', 'mi', 'fr'])).toBe('');
    expect(pruefeAufgabe('m12', ['di', 'mi', 'fr'])).toMatch(/Dienstag/);
    expect(pruefeAufgabe('m13', ['krautgruen'])).toBe(''); expect(pruefeAufgabe('m13', ['pink'])).not.toBe('');
    expect(pruefeAufgabe('m16', ['007', '001'])).toBe(''); expect(pruefeAufgabe('m16', ['001', '017'])).not.toBe('');
    for (const a of Object.values(AUFGABEN)) { expect(a.titel.length).toBeGreaterThan(3); expect(a.wahl.length).toBeGreaterThanOrEqual(2); }
  });
  it('zwei Linien: jede offene Haltestelle hat Namen, Umsteigen nur am Nordmarkt', () => {
    for (const l of LINIEN) for (const h of l.halte) if (h.offen) expect(HALTE[h.id as keyof typeof HALTE].name).toBe(h.name);
    expect(linieZwischen('kiezstrasse', 'suedstrand')).toBe('Kiezbahn 1');
    expect(linieZwischen('werftkai', 'speicherbogen')).toBe('Hafenbahn 2');
    expect(linieZwischen('kiezstrasse', 'werftkai')).toBeNull();
    expect(linieZwischen('nordmarkt', 'werftkai')).toBe('Hafenbahn 2'); expect(linieZwischen('nordmarkt', 'rummelpier')).toBe('Kiezbahn 1');
    expect(haltBei(POINTS['n:nico_pier'].x)).toBe('rummelpier'); expect(viertelNr(POINTS['n:emre'].x)).toBe(2);
  });
  it('jede neue Szene hat Zeilen; Nicos Ziel-Szene kennt Sieg und Revanche', () => {
    for (const id of SZENEN_IDS.slice(9)) if (id !== 's_fahrt') expect(szenenZeilen(id).length, id).toBeGreaterThan(1);
    const { s } = spieleBis('m15.fahrt');
    const sieg = szenenZeilen('s14_ziel', s).map(z => z.text).join(' ');
    s.flags[FLAG.wette] = 'revanche';
    const rev = szenenZeilen('s14_ziel', s).map(z => z.text).join(' ');
    expect(sieg).not.toBe(rev); expect(rev).toMatch(/Revanche/); expect(sieg).toContain(MISSIONEN.M14.dialog); expect(rev).toContain(MISSIONEN.M14.dialog);
  });
});

describe('M11: zwei Aufträge mit Mo', () => {
  it('Mo ansprechen, verteilen, selbst ausliefern, Quittung bei Benno: 40 €', () => {
    const { s, w } = spieleBis('m11.mo');
    nein(s, w, { t: 'Assign', was: 'm11', wahl: ['du', 'mo'] }, 'falscher_schritt');
    nein(s, w, { t: 'Meet', npc: 'mo' }, 'zu_weit');
    stelle(s, w, standplatz('n:mo_hof'));
    expect(SIM.targets(s, w).find(t => t.ziel)).toMatchObject({ id: 'ziel:mo', action: { do: 'cmd', cmd: { t: 'Meet', npc: 'mo' } } });
    muss(s, w, { t: 'Meet', npc: 'mo' });
    expect(SIM.targets(s, w).find(t => t.ziel)).toMatchObject({ id: 'ziel:mo', action: { do: 'ui', screen: 'zuordnen', arg: 'm11' } });
    expect(nein(s, w, { t: 'Assign', was: 'm11', wahl: ['du', 'du'] }, 'ungueltig').length).toBeGreaterThan(5);
    muss(s, w, { t: 'Assign', was: 'm11', wahl: ['mo', 'du'] });
    expect(s.flags[FLAG.m11Du]).toBe('haus'); expect(w.npcPos('mo', s)).toBeNull();
    expect(SIM.waypoint(s, w)?.zone).toBe('treppenhaus');
    nein(s, w, { t: 'Meet', npc: 'benno' }, 'falscher_schritt');
    nein(s, w, { t: 'Act', was: 'liefern' }, 'zu_weit');
    stelle(s, w, standplatz('p:briefkasten')); muss(s, w, { t: 'Act', was: 'liefern' });
    const cent = s.cent;
    stelle(s, w, standplatz('n:benno')); const r = muss(s, w, { t: 'Meet', npc: 'benno' });
    expect(s.cent).toBe(cent + 4000); expect(s.flags[FLAG.lehrling]).toBe(true);
    expect(r.events.some(e => e.t === 'scene' && e.scene === 's11_mo')).toBe(true);
    expect(s.mission.done).toContain('M11'); expect(s.mission.step).toBe('m12.fahrt');
    muss(s, w, { t: 'FinishScene', scene: 's11_mo' });
    ohne(s, w, { t: 'Meet', npc: 'benno' }); expect(s.cent).toBe(cent + 4000);
  });
  it('die andere Verteilung führt zu Mira', () => {
    const { s, w } = spieleBis('m11.liefern', { m11: ['du', 'mo'] });
    expect(s.flags[FLAG.m11Du]).toBe('mira');
    expect(SIM.targets(s, w).filter(t => t.ziel).map(t => t.id)).toEqual(['ziel:mira']);
  });
});

describe('Bahn: zwei Linien', () => {
  it('neue Strecken sind erst ab M12 offen; ohne gemeinsame Linie muss man umsteigen', () => {
    const fr = spieleBis('m11.mo'); stelle(fr.s, fr.w, standplatz('p:halt'));
    nein(fr.s, fr.w, { t: 'RideTram', nach: 'suedstrand' }, 'falscher_schritt');
    const { s, w } = spieleBis('m12.fahrt'); stelle(s, w, standplatz('p:halt'));
    expect(nein(s, w, { t: 'RideTram', nach: 'werftkai' }, 'ungueltig')).toMatch(/Nordmarkt/);
    expect(SIM.waypoint(s, w)?.text).toMatch(/Kiezbahn 1: Nordmarkt, dort umsteigen/);
    nein(s, w, { t: 'RideTram', nach: 'mond' as never }, 'unbekannt');
    muss(s, w, { t: 'RideTram', nach: 'nordmarkt' }); muss(s, w, { t: 'FinishScene', scene: 's_fahrt' });
    expect(SIM.waypoint(s, w)?.text).toMatch(/Hafenbahn 2: Werftkai$/);
    stelle(s, w, standplatz('p:halt_nord')); muss(s, w, { t: 'RideTram', nach: 'werftkai' });
    expect(s.player.pos).toEqual(POINTS['p:ankunft_werft']);
    muss(s, w, { t: 'FinishScene', scene: 's_fahrt' }); stelle(s, w, s.player.pos);
    expect(s.player.zone).toBe('werftkai'); expect(s.mission.step).toBe('m12.emre');
    expect(SIM.targets(s, w).find(t => t.id === 'ziel:halt')?.label).toBe('Hafenbahn 2');
  });
});

describe('M12 und M13: Emre und Yara', () => {
  it('Emres Karten: Dienstag wird abgelehnt, der richtige Plan schaltet Kontakt und Nachrichten frei', () => {
    const { s, w } = spieleBis('m12.karten');
    expect(s.contacts.map(k => k.id)).toContain('emre');
    expect(nein(s, w, { t: 'Assign', was: 'm12', wahl: ['di', 'mi', 'fr'] }, 'ungueltig')).toMatch(/Dienstag/);
    nein(s, w, { t: 'Assign', was: 'm12', wahl: ['mo', 'mi'] }, 'ungueltig');
    nein(s, w, { t: 'Assign', was: 'm12', wahl: 'mo' as never }, 'ungueltig');
    muss(s, w, { t: 'Assign', was: 'm12', wahl: ['mo', 'mi', 'fr'] });
    expect(s.flags[FLAG.plan]).toBe(true); expect(s.mission.done).toContain('M12');
    expect(s.messages.map(m => m.id)).toEqual(expect.arrayContaining(['msg:emre:plan', 'msg:emre:yara']));
    ohne(s, w, { t: 'Assign', was: 'm12', wahl: ['mo', 'mi', 'fr'] });
  });
  it('Yaras Entwurf: Farbe wählen, in der Kiezstraße ans Schaufenster', () => {
    const { s, w } = spieleBis('m13.farbe');
    nein(s, w, { t: 'Assign', was: 'm13', wahl: ['pink'] }, 'ungueltig');
    muss(s, w, { t: 'Assign', was: 'm13', wahl: ['ziegelrot'] });
    expect(s.inventory.schildentwurf).toBe(1); expect(s.flags[FLAG.schildFarbe]).toBe('ziegelrot');
    nein(s, w, { t: 'Act', was: 'schild' }, 'zu_weit');
    expect(SIM.waypoint(s, w)?.text).toMatch(/Hafenbahn 2: Nordmarkt, dort umsteigen/);
    const fertig = spieleBis('m14.fahrt');
    expect(fertig.s.flags[FLAG.schild]).toBe(true); expect(fertig.s.inventory.schildentwurf ?? 0).toBe(0);
    expect(fertig.s.messages.map(m => m.id)).toEqual(expect.arrayContaining(['msg:yara:schild', 'msg:yara:nico']));
    expect(fertig.s.contacts.map(k => k.id)).toContain('yara');
    ohne(fertig.s, fertig.w, { t: 'Act', was: 'schild' });
  });
});

describe('M14: Nicos Wette', () => {
  const start = () => { const r = spieleBis('m14.wette'); return r; };
  it('wer vor Nico am Tor ist, gewinnt – die Bahn gilt nicht', () => {
    const { s, w } = start();
    expect(s.mission.step).toBe('m14.wette'); expect(s.flags[FLAG.nicoX]).toBe(POINTS['p:wette_start'].x + WETTE.vorsprung);
    stelle(s, w, standplatz('p:halt_strand')); expect(nein(s, w, { t: 'RideTram', nach: 'rummelpier' }, 'falscher_schritt')).toMatch(/gilt nicht/);
    // Nico wartet, bis du im Sattel sitzt
    for (let i = 0; i < 200; i++) SIM.tick(s, w, STEP, null, 0, false);
    expect(s.flags[FLAG.nicoX]).toBe(POINTS['p:wette_start'].x + WETTE.vorsprung); expect(s.flags[FLAG.wetteT]).toBe(0);
    muss(s, w, { t: 'Bike', tun: 'auf' });
    for (let i = 0; i < 200; i++) SIM.tick(s, w, STEP, null, 0, false);
    const nx = s.flags[FLAG.nicoX] as number; expect(nx).toBeGreaterThan(POINTS['p:wette_start'].x + WETTE.vorsprung + 5); expect(nx).toBeLessThan(POINTS['p:wette_ziel'].x);
    const ev = stelle(s, w, knoten('k:su_ziel'));
    expect(s.flags[FLAG.wette]).toBe('sieg'); expect(s.mission.done).toContain('M14'); expect(s.mission.step).toBe('m15.fahrt');
    expect(ev.some(e => e.t === 'scene' && e.scene === 's14_ziel')).toBe(true);
    expect(s.messages.map(m => m.id)).toEqual(expect.arrayContaining(['msg:nico:sieg', 'msg:mo:markt']));
    expect(s.flags[FLAG.rad]).not.toBe('faehrt');
  });
  it('kommt Nico zuerst an, endet die Mission trotzdem – mit Revanche', () => {
    const { s, w } = start();
    const dauer = (POINTS['p:wette_ziel'].x - POINTS['p:wette_start'].x) / WETTE.tempo + 1;
    muss(s, w, { t: 'Bike', tun: 'auf' });
    for (let t = 0; t < dauer; t += STEP) SIM.tick(s, w, STEP, null, 0, false);
    expect(s.flags[FLAG.nicoX]).toBe(POINTS['p:wette_ziel'].x); expect(s.mission.step).toBe('m14.wette');
    stelle(s, w, knoten('k:su_ziel'));
    expect(s.flags[FLAG.wette]).toBe('revanche'); expect(s.mission.done).toContain('M14');
    expect(s.messages.map(m => m.id)).toContain('msg:nico:revanche'); expect(s.flags[FLAG.kurier]).toBe(true);
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
  it('Pause hält die Wette an', () => {
    const { s, w } = start(); muss(s, w, { t: 'Bike', tun: 'auf' }); const vor = s.flags[FLAG.nicoX];
    for (let i = 0; i < 300; i++) SIM.tick(s, w, STEP, null, 0, true);
    expect(s.flags[FLAG.nicoX]).toBe(vor);
  });
});

describe('M15 und M16: der Marktstand', () => {
  it('Probeschicht buchen, Stand besetzen: Rang 3 Kiezkenner', () => {
    const { s, w } = spieleBis('m15.buchen');
    nein(s, w, { t: 'Act', was: 'stand' }, 'falscher_schritt');
    stelle(s, w, standplatz('p:markthalle')); muss(s, w, { t: 'Act', was: 'buchen' });
    expect(s.contacts.map(k => k.id)).toContain('marktmeister'); expect(s.flags[FLAG.stand]).toBe('gebucht');
    expect(w.npcPos('mo', s)).toEqual(POINTS['n:mo_stand']);
    stelle(s, w, standplatz('p:marktstand')); const cent = s.cent;
    const r = muss(s, w, { t: 'Act', was: 'stand' });
    expect(r.events.find(e => e.t === 'rank')).toMatchObject({ rang: 3, titel: 'Kiezkenner' });
    expect(s.cent).toBe(cent); expect(s.flags[FLAG.rang]).toBe(3); expect(s.mission.step).toBe('m16.besucher');
  });
  it('zwei Wünsche hören, passendes Sortiment auslegen: 60 € und Ende von Teil 2', () => {
    const { s, w } = spieleBis('m16.besucher');
    expect(SIM.goal(s).fortschritt).toBe('0/2');
    stelle(s, w, standplatz('n:levin')); muss(s, w, { t: 'Meet', npc: 'levin' });
    expect(SIM.goal(s).fortschritt).toBe('1/2'); expect(s.mission.step).toBe('m16.besucher');
    nein(s, w, { t: 'Meet', npc: 'levin' }, 'schon_erledigt');
    expect(SIM.targets(s, w).filter(t => t.ziel).map(t => t.id)).toEqual(['ziel:else']);
    stelle(s, w, standplatz('n:else')); muss(s, w, { t: 'Meet', npc: 'else' });
    expect(s.mission.step).toBe('m16.sortiment');
    nein(s, w, { t: 'Assign', was: 'm16', wahl: ['001', '007'] }, 'zu_weit');
    stelle(s, w, standplatz('p:marktstand'));
    expect(SIM.targets(s, w).find(t => t.ziel)).toMatchObject({ id: 'ziel:stand', action: { do: 'ui', screen: 'zuordnen', arg: 'm16' } });
    nein(s, w, { t: 'Assign', was: 'm16', wahl: ['010', '017'] }, 'ungueltig');
    const cent = s.cent; muss(s, w, { t: 'Assign', was: 'm16', wahl: ['007', '001'] });
    expect(s.cent).toBe(cent + 6000); expect(s.flags[FLAG.auslage]).toBe('001+007');
    expect(s.mission.step).toBe('m17.umschlag'); expect(s.mission.current).toBe('M17'); expect(s.mission.done).toHaveLength(16);
    expect(s.messages.map(m => m.id)).toContain('msg:yara:auslage');
    ohne(s, w, { t: 'Assign', was: 'm16', wahl: ['001', '007'] });
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
});

describe('alte Spielstände', () => {
  it('ein Stand aus Teil 1 (frei nach M10) macht bei Mo im Hof weiter und bekommt seine Nachricht', () => {
    const { s, w } = spieleBis('m11.mo');
    const alt = tiefeKopie(s) as GameState;
    alt.mission.step = 'frei'; alt.mission.current = null; alt.messages = alt.messages.filter(m => m.id !== 'msg:mo:hof');
    const v = SIM.validate(alt); expect(v.ok).toBe(true);
    const neu = (v as { state: GameState }).state ?? alt;
    expect(neu.mission.step).toBe('m11.mo'); expect(neu.mission.current).toBe('M11');
    stelle(neu, w, neu.player.pos);
    expect(neu.messages.map(m => m.id)).toContain('msg:mo:hof');
  });
});

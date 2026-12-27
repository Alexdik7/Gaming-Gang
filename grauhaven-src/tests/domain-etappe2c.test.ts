/** Etappe 2 Teil 3: Missionen M17–M22 (roter Umschlag, Fotovergleich, Exposé, drei Zusagen, Hauswahl, Ede am Werftkai). */
import { describe, expect, it } from 'vitest';
import type { CommandBody, GameState, HausWahl, WorldQuery } from '../src/domain/types';
import { SIM } from '../src/domain/sim';
import { FLAG } from '../src/domain/regeln';
import { POINTS, haltBei, viertelNr } from '../src/world/layout';
import { AUFGABEN, pruefeAufgabe } from '../src/content/aufgaben';
import { HALTE, LINIEN, linieZwischen, NACHRICHTEN, szenenZeilen } from '../src/content/texte';
import { AUSBLICK, MISSIONEN, MISSION_FOLGE } from '../src/content/missionen';
import { befehl, muss, spieleBis, standplatz, stelle, tiefeKopie } from './hilfen/weltdouble';
import { createWorld } from '../src/world/world';

const nein = (s: GameState, w: WorldQuery, b: CommandBody, grund?: string): string => {
  const vor = JSON.stringify(s); const r = befehl(s, w, b);
  expect(r.ok, `${b.t} sollte abgelehnt werden`).toBe(false);
  if (!r.ok && grund) expect(r.reason).toBe(grund);
  expect(JSON.stringify(s), `${b.t} darf nichts ändern`).toBe(vor);
  return r.ok ? '' : (r.hint ?? '');
};
const HAEUSER: readonly HausWahl[] = ['benno', 'eigen', 'falkenberg', 'genossenschaft'];

describe('Inhalte von Teil 3', () => {
  it('sechs Missionen mit den Kernzeilen aus dem Baubuch, danach der Ausblick auf M23', () => {
    expect(MISSION_FOLGE.slice(16)).toEqual(['M17', 'M18', 'M19', 'M20', 'M21', 'M22']);
    expect(MISSIONEN.M17.dialog).toBe('Die wollten sogar wissen, wie breit meine Tür ist.');
    expect(MISSIONEN.M19.dialog).toMatch(/Mich interessiert der Hof/);
    expect(MISSIONEN.M22.dialog).toMatch(/Du hast seine Augen/);
    expect(AUSBLICK.id).toBe('M23');
  });
  it('Glasviertel: Halt der Hafenbahn 2, eigenes Viertel, von der Kiezbahn 1 nur mit Umsteigen', () => {
    expect(HALTE.glasviertel.name).toBe('Glasviertel');
    expect(LINIEN.find(l => l.halte.some(h => h.id === 'glasviertel' && h.offen))).toBeTruthy();
    expect(linieZwischen('speicherbogen', 'glasviertel')).toBeTruthy(); expect(linieZwischen('nordmarkt', 'glasviertel')).toBeTruthy();
    expect(linieZwischen('kiezstrasse', 'glasviertel')).toBeFalsy();
    expect(viertelNr(POINTS['n:rika'].x)).toBe(5); expect(haltBei(POINTS['p:halt_glas'].x)).toBe('glasviertel');
  });
  it('Aufgaben: Termin, Fotovergleich, Exposé haben genau eine richtige Antwort; die Hauswahl lässt alle vier zu', () => {
    expect(pruefeAufgabe('m17', ['do'])).toBe(''); for (const f of ['mi', 'do17', 'fr']) expect(pruefeAufgabe('m17', [f]).length, f).toBeGreaterThan(10);
    expect(pruefeAufgabe('m18', ['fluegel'])).toBe(''); for (const f of ['turm', 'tor', 'dach']) expect(pruefeAufgabe('m18', [f]).length, f).toBeGreaterThan(10);
    expect(pruefeAufgabe('m19', ['ja', 'nein', 'nein'])).toBe(''); expect(pruefeAufgabe('m19', ['ja', 'ja', 'nein'])).not.toBe(''); expect(pruefeAufgabe('m19', ['nein', 'nein', 'nein'])).not.toBe('');
    for (const h of HAEUSER) expect(pruefeAufgabe('m21', [h]), h).toBe('');
    expect(pruefeAufgabe('m21', ['abriss'])).not.toBe('');
    expect(AUFGABEN.m21.bestaetigen).toBeTruthy(); expect(AUFGABEN.m18.bild).toBe('halle');
  });
});

describe('M17: der rote Umschlag', () => {
  it('nach M16 wartet der Umschlag; Benno steht davor, der Termin muss passen', () => {
    const { s, w } = spieleBis('m17.umschlag');
    expect(s.mission.current).toBe('M17'); expect(s.messages.map(m => m.id)).toContain('msg:benno:umschlag');
    expect(w.npcPos('benno', s)).toEqual(POINTS['n:benno_fenster']);
    expect(nein(s, w, { t: 'Act', was: 'umschlag' }).length).toBeGreaterThan(8);          // noch am Nordmarkt
    expect(nein(s, w, { t: 'RideTram', nach: 'glasviertel' })).toMatch(/Glasviertel|Termin|Bahn/);
    stelle(s, w, standplatz('p:schaufenster'));
    expect(SIM.targets(s, w).find(z => z.ziel)?.action).toMatchObject({ do: 'cmd', cmd: { t: 'Act', was: 'umschlag' } });
    muss(s, w, { t: 'Act', was: 'umschlag' }); expect(s.flags[FLAG.szene]).toBe('s17_benno');
    expect(szenenZeilen('s17_benno', s).some(z => z.text.includes('wie breit meine Tür ist'))).toBe(true);
    muss(s, w, { t: 'FinishScene', scene: 's17_benno' }); expect(s.mission.step).toBe('m17.termin');
    expect(SIM.targets(s, w).find(z => z.ziel)?.action).toEqual({ do: 'ui', screen: 'zuordnen', arg: 'm17' });
    expect(nein(s, w, { t: 'Assign', was: 'm17', wahl: ['mi'] }, 'ungueltig').length).toBeGreaterThan(10);
    muss(s, w, { t: 'Assign', was: 'm17', wahl: ['do'] });
    expect(s.flags[FLAG.akte]).toBe(true); expect(s.flags[FLAG.termin]).toBe('do'); expect(s.mission.done).toContain('M17'); expect(s.mission.step).toBe('m18.fahrt');
    expect(s.messages.map(m => m.id)).toEqual(expect.arrayContaining(['msg:benno:akte', 'msg:else:juna']));
    expect(w.npcPos('benno', s)).toEqual(POINTS['n:benno']);
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
});

describe('M18 und M19: Juna am Fleet, Rika im Glasviertel', () => {
  it('Juna zeigt das zweite Foto; nur der fehlende Seitenflügel zählt', () => {
    const { s, w } = spieleBis('m18.juna');
    expect(s.player.zone).toBe('speicherbogen'); expect(w.npcPos('juna', s)).toEqual(POINTS['n:juna']);
    nein(s, w, { t: 'Assign', was: 'm18', wahl: ['fluegel'] });
    stelle(s, w, standplatz('n:juna')); muss(s, w, { t: 'Meet', npc: 'juna' }); muss(s, w, { t: 'FinishScene', scene: 's18_juna' });
    expect(s.mission.step).toBe('m18.foto');
    expect(nein(s, w, { t: 'Assign', was: 'm18', wahl: ['turm'] }, 'ungueltig').length).toBeGreaterThan(10);
    muss(s, w, { t: 'Assign', was: 'm18', wahl: ['fluegel'] });
    expect(s.flags[FLAG.fotovergleich]).toBe(true); expect(s.contacts.map(c => c.id)).toContain('juna'); expect(s.mission.step).toBe('m19.fahrt');
    expect(SIM.targets(s, w).find(z => z.id === 'ziel:juna')?.action).toEqual({ do: 'cmd', cmd: { t: 'Talk', npc: 'juna' } });
  });
  it('Rika erst ab M19 erreichbar; das Exposé wird gegen die Gebäudeakte geprüft', () => {
    const { s, w } = spieleBis('m19.rika');
    expect(s.player.zone).toBe('glasviertel'); expect(w.npcPos('rika', s)).toEqual(POINTS['n:rika']);
    stelle(s, w, standplatz('n:rika')); muss(s, w, { t: 'Meet', npc: 'rika' });
    expect(szenenZeilen('s19_rika', s).some(z => z.text.includes('Mich interessiert der Hof'))).toBe(true);
    muss(s, w, { t: 'FinishScene', scene: 's19_rika' });
    expect(nein(s, w, { t: 'Assign', was: 'm19', wahl: ['ja', 'ja', 'ja'] }, 'ungueltig').length).toBeGreaterThan(10);
    muss(s, w, { t: 'Assign', was: 'm19', wahl: ['ja', 'nein', 'nein'] });
    expect(s.flags[FLAG.angebote]).toBe(true); expect(s.mission.step).toBe('m20.heim');
    expect(s.messages.map(m => m.id)).toEqual(expect.arrayContaining(['msg:rika:angebote', 'msg:else:hof']));
    expect(s.cent).toBe(21800);       // Teil 3 verschenkt kein Geld
  });
});

describe('M20 und M21: drei Zusagen und die Unterschrift', () => {
  it('Else, Benno und Mo sagen im Hof zu – in beliebiger Reihenfolge, jede Zusage zählt einmal', () => {
    const { s, w } = spieleBis('m20.klingeln');
    expect(viertelNr(s.player.pos.x)).toBe(0);
    expect(w.npcPos('else', s)).toEqual(POINTS['n:else_hof']); expect(w.npcPos('mo', s)).toEqual(POINTS['n:mo_hof']);
    expect(SIM.targets(s, w).filter(z => z.ziel).map(z => z.id).sort()).toEqual(['ziel:benno', 'ziel:else', 'ziel:mo']);
    stelle(s, w, standplatz('n:mo_hof')); muss(s, w, { t: 'Meet', npc: 'mo' });
    expect(SIM.goal(s).fortschritt).toBe('1/3');
    expect(nein(s, w, { t: 'Meet', npc: 'mo' }, 'schon_erledigt')).toMatch(/Mo/);
    stelle(s, w, standplatz('n:else_hof')); const r = muss(s, w, { t: 'Meet', npc: 'else' });
    expect(JSON.stringify(r.events)).toContain('m20.else.kern');
    expect(s.mission.step).toBe('m20.klingeln'); expect(s.flags[FLAG.mieterrat]).toBeUndefined();
    stelle(s, w, standplatz('n:benno')); muss(s, w, { t: 'Meet', npc: 'benno' });
    expect(s.flags[FLAG.zusage]).toBe(7); expect(s.flags[FLAG.mieterrat]).toBe(true); expect(s.mission.done).toContain('M20'); expect(s.mission.step).toBe('m21.versammlung');
  });
  it.each(HAEUSER.map(h => [h] as const))('Hauswahl %s: eigener Zustand, eigene Nachricht, eigene Schlusszeilen, Wohnrecht bleibt', (haus) => {
    const { s, w } = spieleBis('m21.wahl');
    expect(SIM.targets(s, w).find(z => z.ziel)?.action).toEqual({ do: 'ui', screen: 'zuordnen', arg: 'm21' });
    nein(s, w, { t: 'Assign', was: 'm21', wahl: ['abriss'] }, 'ungueltig');
    muss(s, w, { t: 'Assign', was: 'm21', wahl: [haus] });
    expect(s.flags[FLAG.haus]).toBe(haus); expect(s.flags[FLAG.wohnrecht]).toBe(true); expect(s.flags[FLAG.szene]).toBe('s21_wahl');
    expect(s.flags[FLAG.mietkauf]).toBe(haus === 'eigen' ? 0 : undefined);
    const zeilen = szenenZeilen('s21_wahl', s).map(z => z.text); expect(zeilen.length).toBeGreaterThan(1);
    for (const anders of HAEUSER) if (anders !== haus) { const k = tiefeKopie(s) as GameState; k.flags[FLAG.haus] = anders; expect(szenenZeilen('s21_wahl', k).map(z => z.text)).not.toEqual(zeilen); }
    expect(s.messages.map(m => m.id)).toEqual(expect.arrayContaining([`msg:haus:${haus}`, 'msg:emre:ede']));
    expect(NACHRICHTEN[`msg:haus:${haus}`]!.text.length).toBeGreaterThan(20);
    muss(s, w, { t: 'FinishScene', scene: 's21_wahl' }); expect(s.mission.step).toBe('m22.fahrt');
    { const vor = JSON.stringify(s); const r2 = befehl(s, w, { t: 'Assign', was: 'm21', wahl: [haus === 'benno' ? 'eigen' : 'benno'] }); expect(r2.ok === false || r2.repeated === true).toBe(true); expect(JSON.stringify(s)).toBe(vor); }   // die Unterschrift gilt
    stelle(s, w, standplatz('p:schaufenster'));
    const hinweis = SIM.targets(s, w).find(z => z.id === 'ziel:schaufenster')?.action; expect(hinweis).toMatchObject({ do: 'hint' });
    expect(SIM.targets(s, w).some(z => z.id === 'ziel:hoftafel')).toBe(haus === 'genossenschaft');
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
});

describe('M22: Schichtende', () => {
  it('Ede kennt das Gründerfoto: Werftzugang und Rang 4', () => {
    const { s, w } = spieleBis('m22.ede');
    expect(s.player.zone).toBe('werftkai'); expect(w.npcPos('ede', s)).toEqual(POINTS['n:ede']);
    nein(s, w, { t: 'Act', was: 'foto' });
    stelle(s, w, standplatz('n:ede')); muss(s, w, { t: 'Meet', npc: 'ede' }); expect(s.mission.step).toBe('m22.foto');
    const ohneFoto = tiefeKopie(s) as GameState; delete ohneFoto.inventory.gruenderfoto;
    expect(nein(ohneFoto, w, { t: 'Act', was: 'foto' }, 'fehlt')).toMatch(/Gründerfoto/);
    const r = muss(s, w, { t: 'Act', was: 'foto' });
    expect(r.events).toEqual(expect.arrayContaining([expect.objectContaining({ t: 'rank', rang: 4 })]));
    expect(s.flags[FLAG.werft]).toBe(true); expect(s.flags[FLAG.rang]).toBe(4); expect(s.flags[FLAG.szene]).toBe('s22_ede');
    expect(szenenZeilen('s22_ede', s).some(z => z.text.includes('Du hast seine Augen'))).toBe(true);
    muss(s, w, { t: 'FinishScene', scene: 's22_ede' });
    expect(s.mission.step).toBe('frei'); expect(s.mission.current).toBeNull(); expect(s.mission.done).toHaveLength(22);
    expect(s.messages.map(m => m.id)).toContain('msg:ede:werft');
    expect(SIM.validate(tiefeKopie(s)).ok).toBe(true);
  });
  it('kompletter Durchlauf M01–M22 in der echten Welt, für jede Hauswahl', () => {
    for (const haus of HAEUSER) {
      const { s } = spieleBis('frei', { haus }, createWorld());
      expect(s.mission.done).toHaveLength(22); expect(s.flags[FLAG.haus]).toBe(haus); expect(s.cent).toBe(21800);
    }
  });
  it('ein Stand aus Teil 2 (frei nach M16) macht beim roten Umschlag weiter', () => {
    const { s, w } = spieleBis('m17.umschlag');
    const alt = tiefeKopie(s) as GameState;
    alt.mission.step = 'frei'; alt.mission.current = null; alt.messages = alt.messages.filter(m => m.id !== 'msg:benno:umschlag');
    const v = SIM.validate(alt); expect(v.ok).toBe(true);
    const neu = (v as { state: GameState }).state ?? alt;
    expect(neu.mission.step).toBe('m17.umschlag'); expect(neu.mission.current).toBe('M17');
    stelle(neu, w, neu.player.pos);
    expect(neu.messages.map(m => m.id)).toContain('msg:benno:umschlag');
  });
});

/** Rechenwege der Bildschirme (src/ui/screens/logik.ts) – ohne DOM. Geprüft wird echtes Verhalten an Beispiel-Zuständen. */
import { describe, expect, it } from 'vitest';
import type { GameState, PotState } from '../src/domain/types';
import { pruefeLook } from '../src/content/editor';
import {
  bennoAuftrag, bericht, erledigteMissionen, euroText, exportName, fotoZahl, gleichesAussehen, grundText, importVorschau, iosBrowser, nameOk,
  offeneAuftraege, parseBerichtArg, parseSaveMeta, putzeName, standardLook, standZeile, stufeText, tagText, tischLage, topfAktion, topfName,
  topfStatus, topfTitel, uebergabeLage, uhrText, umschlagOffen, wechsleVorlage, wuerfle,
} from '../src/ui/screens/logik';
import { BRIEF, HERKUNFT, VORLAGEN } from '../src/ui/screens/vorgaben';

function topf(id: string, stage: 1 | 2 | 3, zeichen: 1 | 2 | 3, mehr: Partial<PotState> = {}): PotState {
  return { id, flora: '001', stage, zeichen, untersucht: false, fotografiert: false, gepflueckt: false, ...mehr };
}
function zustand(mehr: Partial<GameState> = {}): GameState {
  return {
    schemaVersion: 1, worldId: 'grauhaven-lokal', slotId: 'a', mode: 'einzel', revision: 1, seed: 1,
    clock: { day: 1, minute: 17 * 60 + 20, total: 0 }, weather: 'regen',
    player: { pos: { x: 0, y: 0, z: 0 }, yaw: 0, safe: { x: 0, y: 0, z: 0 }, zone: 'strasse', look: null, origin: null },
    camera: 'ich', cent: 0, inventory: {}, pots: [topf('topf1', 1, 1), topf('topf2', 2, 2), topf('topf3', 3, 3)],
    mission: { current: 'M01', step: 'm01.brief', done: [], hofWeg: null }, flags: {}, contacts: [], messages: [], orders: [], receipts: [],
    seenCommands: [], album: [], phone: { freigeschaltet: false, apps: [] }, today: { start: 0, einnahmen: 0, ausgaben: 0, uebergaben: 0 },
    stats: { schritte: 0, spielSek: 0 }, settings: { musik: 0.8, stimmen: 1, umgebung: 0.8, untertitel: true, wenigerBewegung: false, testmodus: false },
    ...mehr,
  };
}
const AUFTRAG = { id: 'order:benno-001', von: 'benno' as const, item: 'muster001' as const, menge: 1, preisCent: 1300, ort: 'hof' };

describe('Texte', () => {
  it('schreibt Geld in ganzen Euro und mit Cent', () => {
    expect(euroText(9300)).toBe('93 €'); expect(euroText(1250)).toBe('12,50 €'); expect(euroText(-800)).toBe('−8 €'); expect(euroText(123456700)).toBe('1.234.567 €');
  });
  it('schreibt Uhrzeit und Tag', () => { expect(uhrText(1040)).toBe('17:20'); expect(uhrText(1440 + 5)).toBe('00:05'); expect(tagText(3)).toBe('Tag 03'); });
  it('nimmt bei Ablehnung den Hinweis der Simulation, sonst Klartext zum Grund', () => {
    expect(grundText({ hint: ' Geh näher an Benno ran. ', reason: 'zu_weit' })).toBe('Geh näher an Benno ran.');
    expect(grundText({ reason: 'nicht_reif' })).toBe('Noch nicht reif – die Spiralen müssen erst aufgehen.');
    expect(grundText({})).toBe('Das kenne ich nicht.');
  });
});

describe('Editor', () => {
  it('räumt Namen auf und begrenzt sie auf 16 Zeichen', () => {
    expect(putzeName('  Ada   Lovelace \n')).toBe('Ada Lovelace');
    expect(Array.from(putzeName('Abcdefghijklmnopqrstuvw')).length).toBe(16);
    expect(nameOk('   ')).toBe(false); expect(nameOk('Jo')).toBe(true);
  });
  it('liefert für beide Vorlagen ein Aussehen, das die Regeln aus src/content annehmen', () => {
    for (const t of ['A', 'C'] as const) {
      const p = pruefeLook(standardLook(t));
      expect(p.ok, t + ': ' + (p.ok ? '' : p.fehler)).toBe(true);
      expect(VORLAGEN[t].frisuren).toContain(standardLook(t).frisur);
    }
  });
  it('wechselt die Vorlage: Vorschlagsname wechselt mit, eigener Name bleibt', () => {
    const a = standardLook('A');
    const c = wechsleVorlage(a, 'C');
    expect(c.template).toBe('C'); expect(c.name).toBe(VORLAGEN.C.vorschlag); expect(c.frisur).toBe(VORLAGEN.C.standard.frisur);
    const eigen = wechsleVorlage({ ...a, name: 'Sascha' }, 'C');
    expect(eigen.name).toBe('Sascha');
    expect(wechsleVorlage(a, 'A')).toBe(a);
  });
  it('würfelt je Seite nur die Felder dieser Seite und bleibt gültig', () => {
    const folge = [0.99, 0.99, 0.99, 0.99, 0.99];
    let i = 0; const rnd = (): number => folge[i++ % folge.length];
    const a = standardLook('A');
    const haare = wuerfle(a, 1, rnd);
    expect(haare.frisur).toBe(VORLAGEN.A.frisuren[1]); expect(haare.haarfarbe).toBe(5);
    expect({ ...haare, frisur: a.frisur, haarfarbe: a.haarfarbe }).toEqual(a);
    const kleid = wuerfle(a, 3, rnd);
    expect([kleid.jacke, kleid.hose, kleid.schuhe]).toEqual([1, 1, 1]);
    expect(kleid.frisur).toBe(a.frisur);
    for (let s = 0; s < 4; s++) for (let n = 0; n < 40; n++) {
      const l = wuerfle(standardLook(n % 2 ? 'A' : 'C'), s, Math.random);
      const p = pruefeLook(l); expect(p.ok, 'Seite ' + s + ': ' + (p.ok ? '' : p.fehler)).toBe(true);
      if (l.template === 'C') expect(l.bart).toBe('kein');
    }
    expect(gleichesAussehen(a, { ...a })).toBe(true); expect(gleichesAussehen(a, haare)).toBe(false);
  });
  it('hat fünf Herkünfte mit Text und den Brief mit Wilhelms wörtlichen Zeilen', () => {
    expect(HERKUNFT.map(x => x.id)).toEqual(['kiezkind', 'neuanfang', 'familienerbe', 'unternehmer', 'rueckkehrer']);
    for (const x of HERKUNFT) expect(x.text.length).toBeGreaterThan(20);
    const text = BRIEF.map(z => z.text).join(' ');
    expect(text).toContain('Der Schlüssel klemmt. Heb die Tür ein bisschen an.');
    expect(text).toContain('Eine Stadt gehört denen, die sich um sie kümmern.');
  });
});

describe('Brief und Fensterbank', () => {
  it('erkennt den geöffneten Umschlag an Quittung oder Brief im Rucksack', () => {
    expect(umschlagOffen(zustand())).toBe(false);
    expect(umschlagOffen(zustand({ inventory: { brief: 1 } }))).toBe(true);
    expect(umschlagOffen(zustand({ receipts: [{ id: 'rcpt:m01:umschlag', cent: 8000, text: 'Wilhelms Umschlag', day: 1, minute: 1040 }] }))).toBe(true);
  });
  it('führt je Topf durch Untersuchen → Foto und zeigt danach nichts mehr an', () => {
    const s = zustand({ mission: { current: 'M04', step: 'm04.toepfe', done: ['M01', 'M02', 'M03'], hofWeg: null } });
    expect(topfAktion(s, s.pots[0])).toBe('untersuchen');
    expect(topfName(s.pots[0], 0)).toBe('Topf links'); expect(topfStatus(s, s.pots[0])).toBe('Neu');
    s.pots[0].untersucht = true;
    expect(topfAktion(s, s.pots[0])).toBe('foto'); expect(topfName(s.pots[0], 0)).toBe('Topf I'); expect(stufeText(s.pots[0])).toBe('Eingerolltes Blatt · Stufe 1 von 3');
    s.pots[0].fotografiert = true;
    expect(topfAktion(s, s.pots[0])).toBe('keine'); expect(fotoZahl(s)).toBe(1); expect(topfStatus(s, s.pots[0])).toBe('Fotografiert');
  });
  it('lässt in M05 nur am reifen Topf pflücken und nennt sonst den Grund', () => {
    const s = zustand({ mission: { current: 'M05', step: 'm05.glocke', done: ['M01', 'M02', 'M03', 'M04'], hofWeg: null } });
    s.pots.forEach(p => { p.untersucht = true; p.fotografiert = true; });
    expect(s.pots.map(p => topfAktion(s, p))).toEqual(['unreif', 'unreif', 'pfluecken']);
    expect(topfTitel(s, s.pots[2], 2)).toBe('Kiez Kush'); expect(topfStatus(s, s.pots[1])).toBe('Noch nicht reif');
    s.pots[2].gepflueckt = true;
    expect(topfAktion(s, s.pots[2])).toBe('keine'); expect(topfStatus(s, s.pots[2])).toBe('Gepflückt');
  });
});

describe('Tisch und Übergabe', () => {
  it('kennt alle Lagen am Arbeitstisch', () => {
    const vor = ['M01', 'M02', 'M03', 'M04'] as const;
    expect(tischLage(zustand({ mission: { current: 'M05', step: 'm05.glocke', done: [...vor], hofWeg: null } }))).toBe('fehlt');
    expect(tischLage(zustand({ mission: { current: 'M05', step: 'm05.tisch', done: [...vor], hofWeg: null }, inventory: { glocke001: 1 } }))).toBe('glocke');
    expect(tischLage(zustand({ mission: { current: 'M06', step: 'm06.hof', done: [...vor, 'M05'], hofWeg: null }, inventory: { muster001: 1 } }))).toBe('muster');
    expect(tischLage(zustand({ mission: { current: 'M06', step: 'm06.hof', done: [...vor, 'M05'], hofWeg: null }, inventory: {} }))).toBe('ersatz');
    expect(tischLage(zustand({ mission: { current: null, step: 'frei', done: [...vor, 'M05', 'M06'], hofWeg: 'gasse' } }))).toBe('frei');
  });
  it('gibt die Übergabe nur frei, wenn Auftrag aktiv und Muster da ist', () => {
    expect(uebergabeLage(zustand())).toBe('kein_auftrag');
    expect(uebergabeLage(zustand({ orders: [{ ...AUFTRAG, status: 'angeboten' }] }))).toBe('annehmen');
    expect(uebergabeLage(zustand({ orders: [{ ...AUFTRAG, status: 'aktiv' }] }))).toBe('kein_muster');
    const bereit = zustand({ orders: [{ ...AUFTRAG, status: 'aktiv' }], inventory: { muster001: 1 } });
    expect(uebergabeLage(bereit)).toBe('bereit'); expect(bennoAuftrag(bereit)?.preisCent).toBe(1300); expect(offeneAuftraege(bereit).length).toBe(1);
    const fertig = zustand({ orders: [{ ...AUFTRAG, status: 'erledigt' }] });
    expect(uebergabeLage(fertig)).toBe('erledigt'); expect(offeneAuftraege(fertig)).toEqual([]);
  });
});

describe('Tagesbericht', () => {
  const quittungen = [
    { id: 'rcpt:m01:umschlag', cent: 8000, text: 'Wilhelms Umschlag', day: 1, minute: 1045 },
    { id: 'rcpt:order:benno-001', cent: 1300, text: 'Benno · 1 Muster', day: 1, minute: 1300 },
    { id: 'rcpt:shop:topf:1', cent: -800, text: 'Eck 24 · Terrakottatopf', day: 1, minute: 1310 },
  ];
  it('führt Wilhelms Umschlag als Startguthaben und geht auf den Cent auf', () => {
    const s = zustand({ cent: 8500, receipts: quittungen, today: { start: 0, einnahmen: 9300, ausgaben: 800, uebergaben: 1 }, mission: { current: null, step: 'frei', done: ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'], hofWeg: 'laden' } });
    const b = bericht(s, null);
    expect([b.start, b.einnahmen, b.ausgaben, b.ende]).toEqual([8000, 1300, 800, 8500]);
    expect(b.stimmt).toBe(true); expect(b.startText).toBe('Wilhelms Umschlag'); expect(b.einnahmenText).toBe('Benno · 1 Muster'); expect(b.buchungen.length).toBe(3);
    expect(erledigteMissionen(s)).toEqual(['Ankunft', 'Wer bist du?', 'Halbes Brötchen', 'Drei Töpfe', 'Das erste Glöckchen', 'Der kurze Weg']);
  });
  it('merkt, wenn Journal und Kontostand nicht zusammenpassen', () => {
    const s = zustand({ cent: 9999, receipts: quittungen, today: { start: 0, einnahmen: 9300, ausgaben: 800, uebergaben: 1 } });
    expect(bericht(s, null).stimmt).toBe(false);
  });
  it('liest das Tages-Ereignis aus dem Argument und weist Unbrauchbares ab', () => {
    const arg = JSON.stringify({ tag: 2, report: { start: 8500, einnahmen: 0, ausgaben: 0, uebergaben: 0, ende: 8500 }, abschluss: true });
    const a = parseBerichtArg(arg);
    expect(a?.tag).toBe(2);
    const b = bericht(zustand({ cent: 8500, clock: { day: 3, minute: 480, total: 0 } }), a);
    expect(b.tag).toBe(2); expect(b.start).toBe(8500); expect(b.stimmt).toBe(true); expect(b.einnahmenText).toBe('Keine Einnahmen');
    expect(parseBerichtArg('kaputt')).toBeNull(); expect(parseBerichtArg(undefined)).toBeNull();
    expect(parseBerichtArg(JSON.stringify({ tag: 1, report: { start: 1.5, einnahmen: 0, ausgaben: 0, uebergaben: 0, ende: 0 } }))).toBeNull();
  });
});

describe('Spielstand und Start', () => {
  it('benennt die Exportdatei nach dem Tag', () => { expect(exportName(zustand({ clock: { day: 4, minute: 0, total: 0 } }))).toBe('krautkiez-spielstand-tag4.json'); });
  it('liest die Angaben zum Stand fürs Titelbild', () => {
    const m = parseSaveMeta(JSON.stringify({ slotId: 'a', revision: 3, day: 1, minute: 1125, cent: 9300, mission: 'M06', name: 'Lina', savedAt: 1, schemaVersion: 1 }));
    expect(m && standZeile(m)).toBe('Lina · Tag 01 · 18:45 · 93 €');
    expect(parseSaveMeta('{"day":"x"}')).toBeNull(); expect(parseSaveMeta('')).toBeNull();
  });
  it('schaut in einen Import, ohne ihn zu laden', () => {
    expect(importVorschau('   ').ok).toBe(false);
    const kaputt = importVorschau('{ das ist kein json');
    expect(kaputt.ok).toBe(false); expect(kaputt.fehler).toContain('Dein jetziger Stand bleibt unberührt');
    expect(importVorschau('[1,2]').ok).toBe(false);
    const gut = importVorschau(JSON.stringify({ schemaVersion: 1, state: zustand({ cent: 9300 }) }));
    expect(gut.ok).toBe(true);
    expect(gut.zeilen).toEqual([['Zeitpunkt', 'Tag 01 · 17:20'], ['Geld', '93 €'], ['Missionen', '0 erledigt'], ['Version', '1']]);
  });
  it('erkennt iPhone und iPad im Browser, nicht aber die installierte App', () => {
    const iphone = { ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', platform: 'iPhone', touch: 5 };
    expect(iosBrowser({ ...iphone, standalone: false })).toBe(true);
    expect(iosBrowser({ ...iphone, standalone: true })).toBe(false);
    expect(iosBrowser({ ua: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', touch: 5, standalone: false })).toBe(true);
    expect(iosBrowser({ ua: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', touch: 0, standalone: false })).toBe(false);
    expect(iosBrowser({ ua: 'Mozilla/5.0 (Linux; Android 14)', platform: 'Linux armv8l', touch: 5, standalone: false })).toBe(false);
  });
});

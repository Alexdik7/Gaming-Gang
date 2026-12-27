/** Inhalte (Missionen, Texte, Szenen, Editor, Herkunft, Handy) und die Ziele/Wegpunkte der Simulation. */
import { describe, expect, it } from 'vitest';
import MISSIONEN_JSON from '../referenz/Daten/Missionen.json';
import FLORA_JSON from '../referenz/Daten/Flora.json';
import type { OriginId, SceneId, StepId } from '../src/domain/types';
import { SIM } from '../src/domain/sim';
import { MISSIONEN, MISSION_FOLGE, SCHRITTE, SCHRITT_FOLGE } from '../src/content/missionen';
import { FLORA, AROMEN, neueToepfe } from '../src/content/flora';
import { AUFTRAG_BENNO, SHOP, STARTGELD_CENT } from '../src/content/shop';
import { HERKUENFTE, HERKUNFT_FOLGE } from '../src/content/herkunft';
import { FRISUREN, HAARFARBEN, VORLAGEN_FOLGE, frisurenVon, pruefeLook, pruefeName, standardLook, zufallsLook } from '../src/content/editor';
import { BRIEF, NACHRICHTEN, STICHWORTE, SZENEN_IDS, ZEILEN, gespraech, szene, szenenZeilen } from '../src/content/texte';
import { albumApp, auftraegeApp, berichtApp, chatVerlauf, handyApps, kontakteApp, rucksackApp, zieleApp } from '../src/content/handy';
import { knoten, spieleBis, stelle, tiefeKopie } from './hilfen/weltdouble';

describe('Daten aus dem Baubuch', () => {
  it('Missionen M01 bis M06 stimmen wörtlich mit Missionen.json überein', () => {
    const json = MISSIONEN_JSON as Array<{ id: string; titel: string; ziel: string; dialog: string; abschluss: string; voraussetzung: string | null }>;
    for (const id of MISSION_FOLGE) {
      const j = json.find(m => m.id === id);
      expect(j, id).toBeDefined();
      expect({ titel: MISSIONEN[id].titel, ziel: MISSIONEN[id].ziel, dialog: MISSIONEN[id].dialog, abschluss: MISSIONEN[id].abschluss, voraussetzung: MISSIONEN[id].voraussetzung })
        .toEqual({ titel: j!.titel, ziel: j!.ziel, dialog: j!.dialog, abschluss: j!.abschluss, voraussetzung: j!.voraussetzung });
    }
  });

  it('Flora 001, Starttöpfe und Preise passen zu Flora.json und den Startwerten', () => {
    const j = (FLORA_JSON as Array<{ id: string; name: string; stufen: string[]; basisCent: number }>).find(f => f.id === '001')!;
    expect(FLORA['001'].name).toBe(j.name);
    expect([...FLORA['001'].stufen]).toEqual(j.stufen);
    expect(AUFTRAG_BENNO.preisCent).toBe(j.basisCent);
    expect(STARTGELD_CENT).toBe(8000);
    expect(SHOP.topf.cent).toBe(800);
    expect(neueToepfe().map(p => p.stage)).toEqual([1, 2, 3]);
    expect(AROMEN.filter(a => !a.gesperrt).map(a => a.id)).toEqual(['ohne']);
    expect(AROMEN.filter(a => a.gesperrt).every(a => /gesperrt/i.test(a.grund ?? ''))).toBe(true);
  });

  it('jeder Schritt hat Ziel- und Wegtext, der Brief endet mit Wilhelms Zeilen', () => {
    for (const st of SCHRITT_FOLGE) {
      expect(SCHRITTE[st].ziel.length, st).toBeGreaterThan(10);
      expect(SCHRITTE[st].weg.length, st).toBeGreaterThan(5);
    }
    expect(SCHRITTE['m01.haustuer'].weg).toBe('Geh ins Treppenhaus von Nr. 24');
    expect(SCHRITTE['m01.brief'].weg).toBe('Sieh nach dem Briefkasten');
    const wort = BRIEF.absaetze.filter(a => !a.ergaenzt).map(a => a.text);
    expect(wort).toEqual(['Eine Stadt gehört denen, die sich um sie kümmern. Vielleicht war ich ein alter Narr.', 'Der Schlüssel klemmt. Heb die Tür ein bisschen an.']);
    expect(NACHRICHTEN['msg:benno:1']).toMatchObject({ text: 'Bin hinten im Hof. Komm durch!', ergaenzt: true, order: AUFTRAG_BENNO.id });
    expect(NACHRICHTEN['msg:paula:1'].text).toBe(MISSIONEN.M04.dialog);
  });
});

describe('Regie-Listen der vier Szenen', () => {
  it.each(SZENEN_IDS.map(x => [x] as const))('%s: Folge in der Zeit, bekannte Stichworte, vollständige Zeilen', (id: SceneId) => {
    const sz = szene(id, null);
    // die vier Szenen aus Etappe 1 haben Kamera- und Tonstichworte, die Gespräche aus Etappe 2 nur ihre Zeilen
    expect(sz.schritte.length).toBeGreaterThanOrEqual(/^s0[136]_/.test(id) ? 5 : 1);
    let letzte = -1;
    for (const r of sz.schritte) {
      expect(STICHWORTE[id] as readonly string[]).toContain(r.stichwort);
      expect(r.ab).toBeGreaterThanOrEqual(0);
      expect(r.ab + r.sek).toBeLessThanOrEqual(sz.dauer + 1e-9);
      if (r.stichwort === 'zeile') {
        expect(r.sprecher).toBeDefined(); expect((r.text ?? '').length).toBeGreaterThan(5); expect(r.sek).toBeGreaterThan(1);
        expect(r.ab).toBeGreaterThanOrEqual(letzte);   // Zeilen überlappen sich nicht
        letzte = r.ab + r.sek;
      }
    }
    expect(szenenZeilen(id).length).toBeGreaterThanOrEqual(id === 's_fahrt' ? 0 : 1);   // in der Bahn wird nicht gesprochen
  });

  it('enthält die Kernzeilen wörtlich', () => {
    expect(szenenZeilen('s01_bahn').map(z => z.text)).toEqual([ZEILEN['m01.wilhelm.narr'].text]);
    expect(szenenZeilen('s03_kalle').map(z => [z.sprecher, z.text])).toEqual([['du', 'Was guckst du so? Ich hab auch keine Ahnung, wie’s jetzt weitergeht.']]);
    expect(szenenZeilen('s03_mo').map(z => [z.sprecher, z.text, z.teil])).toEqual([
      ['mo', 'Du bist also der neue Millionär?', 'tuer'], ['du', 'Achtzig Euro.', 'tuer'], ['mo', 'Gut, dass ich schon bezahlt hab.', 'tuer'],
      ['mo', 'Du bringst das Brot, ich die Pizza. Wer hat die Möwe eingeladen?', 'kueche'],
    ]);
    expect(szenenZeilen('s06_benno').map(z => z.text)).toEqual(['Dein Opa hat immer aufgerundet. Beim Wechselgeld, meine ich.']);
  });

  it('setzt je Herkunft Mos eigene erste Zeile ein; Kiezkind bekommt Bennos Zusatzzeile', () => {
    const erste = new Set<string>();
    for (const o of HERKUNFT_FOLGE) {
      const { s } = spieleBis('m03.tuer', { origin: o });
      const z = szenenZeilen('s03_mo', s);
      expect(z).toHaveLength(5);
      expect(z[0]).toMatchObject({ sprecher: 'mo', text: HERKUENFTE[o].mo.text, ergaenzt: true, teil: 'tuer' });
      erste.add(z[0].text);
      const sz = szene('s03_mo', s);
      expect(Math.max(...sz.schritte.map(r => r.ab + r.sek))).toBeLessThanOrEqual(sz.dauer);
    }
    expect(erste.size).toBe(5);
    const kiez = spieleBis('m06.benno', { origin: 'kiezkind' }).s;
    expect(szenenZeilen('s06_benno', kiez).map(z => z.text)).toEqual([MISSIONEN.M06.dialog, 'Immer noch die zweite Stufe übersprungen?']);
  });
});

describe('Editor und Herkunft', () => {
  it('bietet 2 Vorlagen, 2 Frisuren je Vorlage, 6 Haarfarben und 5 Herkünfte', () => {
    expect([...VORLAGEN_FOLGE]).toEqual(['A', 'C']);
    for (const t of VORLAGEN_FOLGE) {
      expect(frisurenVon(t)).toHaveLength(2);
      const l = pruefeLook(standardLook(t));
      expect(l.ok).toBe(true);
      expect(FRISUREN[standardLook(t).frisur].vorlage).toBe(t);
    }
    expect(HAARFARBEN).toHaveLength(6);
    expect(HAARFARBEN.every(f => /^#[0-9A-F]{6}$/i.test(f.hex))).toBe(true);
    expect(HERKUNFT_FOLGE).toHaveLength(5);
    for (const o of HERKUNFT_FOLGE as readonly OriginId[]) {
      const h = HERKUENFTE[o];
      expect(h.titel.length).toBeGreaterThan(3);
      expect(h.text).toHaveLength(2);
      expect(h.text.every(z => z.length > 10 && z.length <= 60)).toBe(true);
      expect(h.mo.ergaenzt).toBe(true);
    }
  });

  it('prüft Namen: 1 bis 16 Zeichen, Buchstaben, Leerzeichen, Bindestrich', () => {
    for (const gut of ['A', 'Jo', 'Anna-Lena', 'Örs Öz', 'Maximilian Karla', '  Lina  ']) expect(pruefeName(gut).ok, gut).toBe(true);
    for (const schlecht of ['', '   ', 'Maximilian Karlas', 'R2D2', 'Lina!', '-Lina', 'Lina-', '<b>']) expect(pruefeName(schlecht).ok, schlecht).toBe(false);
    const r = pruefeName('  Jo   Ann ');
    expect(r.ok && r.name).toBe('Jo Ann');
  });

  it('würfelt aus dem Seed immer dasselbe, gültige Aussehen', () => {
    for (let seed = 0; seed < 200; seed++) {
      const a = zufallsLook(seed);
      expect(a).toEqual(zufallsLook(seed));
      expect(pruefeLook(a).ok, `Seed ${seed}`).toBe(true);
      expect(FRISUREN[a.frisur].vorlage).toBe(a.template);
    }
    expect(new Set(Array.from({ length: 40 }, (_, i) => JSON.stringify(zufallsLook(i)))).size).toBeGreaterThan(20);
    expect(zufallsLook(5, 'C').template).toBe('C');
  });
});

describe('Ziele, Wegpunkt und Missionsziel', () => {
  const ERWARTET: Partial<Record<StepId, { ziel: string; label: string; aktion: unknown; zone: string }>> = {
    'm01.haustuer': { ziel: 'ziel:haustuer', label: 'Haustür Nr. 24', aktion: { do: 'hint' }, zone: 'treppenhaus' },
    'm01.brief': { ziel: 'ziel:briefkasten', label: 'Briefkasten öffnen', aktion: { do: 'ui', screen: 'brief' }, zone: 'treppenhaus' },
    'm01.dach': { ziel: 'ziel:dachtuer', label: 'Wohnungstür aufschließen', aktion: { do: 'cmd', cmd: { t: 'OpenAtticDoor' } }, zone: 'treppenhaus' },
    'm02.spiegel': { ziel: 'ziel:spiegel', label: 'In den Spiegel sehen', aktion: { do: 'ui', screen: 'editor' }, zone: 'wohnung' },
    'm03.fenster': { ziel: 'ziel:fenster', label: 'Fenster öffnen', aktion: { do: 'cmd', cmd: { t: 'OpenWindow' } }, zone: 'wohnung' },
    'm03.blick': { ziel: 'ziel:kalle', label: 'Kalles Blick folgen', aktion: { do: 'cmd', cmd: { t: 'FollowGaze' } }, zone: 'wohnung' },
    'm03.tuer': { ziel: 'ziel:dachtuer', label: 'Tür öffnen', aktion: { do: 'cmd', cmd: { t: 'OpenDoorForMo' } }, zone: 'wohnung' },
    'm05.glocke': { ziel: 'ziel:topf3', label: 'Blaue Glocke wählen', aktion: { do: 'ui', screen: 'fensterbank', arg: 'topf3' }, zone: 'wohnung' },
    'm05.tisch': { ziel: 'ziel:tisch', label: 'Schachtel gestalten', aktion: { do: 'ui', screen: 'tisch' }, zone: 'wohnung' },
    'm06.hof': { ziel: 'ziel:benno', label: 'Benno ansprechen', aktion: { do: 'ui', screen: 'uebergabe', arg: AUFTRAG_BENNO.id }, zone: 'hof' },
    'm06.benno': { ziel: 'ziel:benno', label: 'Benno ansprechen', aktion: { do: 'ui', screen: 'uebergabe', arg: AUFTRAG_BENNO.id }, zone: 'hof' },
  };

  it.each(SCHRITT_FOLGE.map(x => [x] as const))('Schritt %s', (step) => {
    const { s, w } = spieleBis(step);
    const vorher = tiefeKopie(s);
    const ziele = SIM.targets(s, w); const weg = SIM.waypoint(s, w); const g = SIM.goal(s);
    expect(s, 'Abfragen dürfen den Zustand nicht ändern').toEqual(vorher);
    expect(new Set(ziele.map(z => z.id)).size).toBe(ziele.length);
    for (const z of ziele) {
      expect(z.label.length).toBeGreaterThan(3);
      expect(z.range).toBeGreaterThan(1);
      expect(Number.isFinite(z.pos.x + z.pos.y + z.pos.z)).toBe(true);
      expect(z.sicht).toBe(z.kind === 'person');
    }
    const aktuell = ziele.filter(z => z.ziel);
    const e = ERWARTET[step];
    if (e) {
      expect(aktuell.map(z => z.id)).toEqual([e.ziel]);
      expect(aktuell[0].label).toBe(e.label);
      expect(aktuell[0].action).toMatchObject(e.aktion as object);
      expect(weg?.zone).toBe(e.zone);
      expect(weg?.text).toBe(SCHRITTE[step].weg);
    }
    if (step === 'm01.bahn') { expect(ziele).toEqual([]); expect(weg).toBeNull(); }
    if (step === 'm04.toepfe') {
      expect(aktuell.map(z => z.id)).toEqual(['ziel:topf1', 'ziel:topf2', 'ziel:topf3']);
      expect(aktuell.every(z => z.action.do === 'ui' && z.action.screen === 'fensterbank')).toBe(true);
      expect(g.fortschritt).toBe('0/3');
    }
    if (step === 'm04.paula' || step === 'm06.auftrag') {
      expect(aktuell).toEqual([]);                    // das Ziel liegt im Handy
      expect(weg?.pos).toEqual(s.player.pos);
      expect(weg?.text).toMatch(/KiezChat|Handy/);
    }
    if (step === 'frei') {
      expect(aktuell).toEqual([]); expect(weg).toBeNull();
      // nach M22 stehst du bei Ede am Werftkai
      expect(ziele.map(z => z.id)).toEqual(expect.arrayContaining(['ziel:benno', 'ziel:bett', 'ziel:kasse', 'ziel:fensterbank', 'ziel:mira', 'ziel:verkleidung', 'ziel:halt', 'ziel:spiegel', 'ziel:tisch', 'ziel:ede', 'ziel:emre']));
      expect(ziele.find(z => z.id === 'ziel:ede')?.action).toEqual({ do: 'cmd', cmd: { t: 'Talk', npc: 'ede' } });
      expect(ziele.find(z => z.id === 'ziel:benno')?.action).toEqual({ do: 'cmd', cmd: { t: 'Talk', npc: 'benno' } });
      expect(ziele.find(z => z.id === 'ziel:bett')?.action).toEqual({ do: 'ui', screen: 'bett' });
      expect(ziele.find(z => z.id === 'ziel:kasse')?.action).toEqual({ do: 'ui', screen: 'shop' });
      expect(ziele.find(z => z.id === 'ziel:werkstatt')).toBeUndefined();   // das Tor ist offen, Mira steht davor
      expect(ziele.find(z => z.id === 'ziel:verkleidung')?.action).toEqual({ do: 'ui', screen: 'bau', arg: 'wand' });
      expect(ziele.find(z => z.id === 'ziel:halt')?.action).toEqual({ do: 'ui', screen: 'bahn' });
      expect(g).toMatchObject({ mission: '', titel: 'Zuhause' });
    } else {
      const m = SCHRITTE[step].mission!;
      expect(g).toMatchObject({ mission: m, titel: MISSIONEN[m].titel, text: SCHRITTE[step].ziel });
    }
  });

  it('Ziele sind in Reichweite vom Standplatz aus wirklich ausführbar', () => {
    const { s, w } = spieleBis('m05.tisch');
    stelle(s, w, knoten('k:tisch'));
    const t = SIM.targets(s, w).find(z => z.id === 'ziel:tisch')!;
    expect(Math.hypot(t.pos.x - s.player.pos.x, t.pos.z - s.player.pos.z)).toBeLessThanOrEqual(t.range);
  });

  it('freies Reden wechselt die Zeilen ab und kennt die Lage', () => {
    expect(gespraech('benno', 'm06.auftrag', 0).text).toMatch(/Handy/);
    expect(gespraech('benno', 'kein_muster', 0).text).toMatch(/Arbeitstisch/);
    expect(new Set([0, 1, 2].map(n => gespraech('mo', 'frei', n).text)).size).toBe(3);
    expect(gespraech('kalle', 'frei', 1).sprecher).toBe('du');
    expect(gespraech('mo', 'frei', 4).ergaenzt).toBe(true);
  });
});

describe('Kiezphone', () => {
  it('schaltet die Apps nach und nach frei', () => {
    const apps = (step: StepId) => handyApps(spieleBis(step).s).map(a => a.id);
    expect(apps('m03.tuer')).toEqual([]);   // Handy bleibt bis zum Ende von M03 in der Tasche
    expect(apps('m04.toepfe')).toEqual(['ziele', 'rucksack', 'kontakte', 'bericht', 'einstellungen']);
    expect(apps('m04.paula')).toEqual(['ziele', 'rucksack', 'kontakte', 'album', 'bericht', 'einstellungen']);
    expect(apps('m06.auftrag')).toEqual(['auftraege', 'ziele', 'rucksack', 'kontakte', 'album', 'bericht', 'einstellungen']);
    expect(apps('frei')).not.toContain('karte');
  });

  it('zeigt Ziele, Kontakte, Verläufe, Album, Auftrag, Rucksack und Bericht aus dem Spielstand', () => {
    const { s } = spieleBis('m06.hof');
    expect(zieleApp(s).map(z => [z.id, z.status])).toEqual([['M01', 'erledigt'], ['M02', 'erledigt'], ['M03', 'erledigt'], ['M04', 'erledigt'], ['M05', 'erledigt'], ['M06', 'aktiv'], ['M07', 'gesperrt']]);
    expect(kontakteApp(s).map(k => [k.id, k.stamm, k.ungelesen])).toEqual([['benno', false, 0], ['mo', false, 1], ['paula', false, 1]]);
    expect(chatVerlauf(s, 'paula').map(m => m.id)).toEqual(['msg:du:1', 'msg:paula:1', 'msg:du:2', 'msg:paula:2']);
    expect(albumApp(s).fotos.map(f => f.titel).sort()).toEqual(['Bodenzeichen I', 'Bodenzeichen II', 'Bodenzeichen III']);
    expect(albumApp(s).lexikon.map(l => [l.id, l.name])).toEqual([['flora:001', 'Kiez Kush']]);
    expect(auftraegeApp(s)).toMatchObject([{ titel: 'Der kurze Weg', preisCent: 1300, taste: 'unterwegs', treffpunkt: 'Innenhof hinter dem Späti' }]);
    expect(rucksackApp(s).map(r => [r.item, r.menge, r.verkaeuflich])).toEqual([['muster001', 1, false], ['schluessel', 1, false], ['brief', 1, false]]);
    expect(berichtApp(s)).toMatchObject({ start: 8000, einnahmen: 0, ausgaben: 0, ende: 8000, tag: 1 });
    const ende = spieleBis('m07.mira').s;
    expect(kontakteApp(ende)[0]).toMatchObject({ id: 'benno', stamm: true });
    expect(zieleApp(ende).filter(z => z.status === 'aktiv').map(z => z.id)).toEqual(['M07']);
    const fertig = spieleBis('frei').s;
    expect(zieleApp(fertig).filter(z => z.status === 'aktiv')).toEqual([]);
    expect(zieleApp(fertig).filter(z => z.status === 'erledigt')).toHaveLength(22);
    expect(rucksackApp(fertig).map(r => r.item)).toEqual(expect.arrayContaining(['rad', 'gruenderfoto', 'ankerschluessel']));
    expect(berichtApp(fertig).ende).toBe(21800);                  // 118 + 40 (Musteraufträge) + 60 (erste Auslage)
    expect(kontakteApp(fertig).map(k => k.id)).toEqual(expect.arrayContaining(['emre', 'yara', 'nico', 'marktmeister', 'juna', 'rika', 'ede']));
    expect(berichtApp(ende)).toMatchObject({ start: 8000, einnahmen: 1300, ende: 9300 });
    expect(berichtApp(ende).buchungen.map(q => q.id)).toEqual(['rcpt:m01:umschlag', 'rcpt:order:benno-001']);
  });
});

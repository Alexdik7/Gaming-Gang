/**
 * Welt · Zonen, Punkte, Standorte der Personen, Material unter den Füßen.
 */
import { describe, expect, it } from 'vitest';
import { createWorld } from '../src/world/world';
import { DOORS, NAV_NODES, POINTS, STAND, ZONES } from '../src/world/layout';
import type { StepId } from '../src/domain/types';
import { zustand } from './world-hilfe';

const w = createWorld();
const ALLE: StepId[] = [
  'm01.bahn', 'm01.haustuer', 'm01.brief', 'm01.dach', 'm02.spiegel', 'm03.fenster', 'm03.blick', 'm03.tuer',
  'm04.toepfe', 'm04.paula', 'm05.glocke', 'm05.tisch', 'm06.auftrag', 'm06.hof', 'm06.benno',
  'm07.mira', 'm07.rad', 'm08.fahrt', 'm08.else', 'm08.cafe', 'm09.heim', 'm09.verkleidung', 'm09.foto', 'm10.benno', 'frei',
];

describe('Zonen', () => {
  it('jeder Punkt des Bauplans liegt in der erwarteten Zone', () => {
    const soll: Record<string, string> = {
      'p:start': 'strasse', 'p:briefkasten': 'treppenhaus', 'p:dachtuer': 'wohnung', 'p:spiegel': 'wohnung',
      'p:fenster': 'wohnung', 'p:topf1': 'wohnung', 'p:topf2': 'wohnung', 'p:topf3': 'wohnung', 'p:broetchen': 'wohnung',
      'p:tisch': 'wohnung', 'p:bett': 'wohnung', 'p:kueche': 'wohnung', 'p:koffer': 'wohnung', 'p:kasse': 'laden',
      'p:werkstatt_tor': 'hof', 'n:benno': 'hof', 'n:mo_tuer': 'treppenhaus', 'n:mo_wohnung': 'wohnung',
      // Kalle sitzt außen am Giebel bzw. auf dem Dach: keine Zone passt genau, die nächstgelegene gilt
      'n:kalle_aussen': 'wohnung', 'n:kalle_sims': 'wohnung', 'n:kalle_fluegel': 'wohnung', 'n:kalle_dach': 'wohnung',
      'n:kalle_laterne': 'strasse',
      // Etappe 2 Teil 1
      'p:rad_werkstatt': 'hof', 'p:halt': 'strasse', 'p:verkleidung': 'wohnung', 'n:mo_halt': 'strasse', 'n:mira': 'hof',
      'p:halt_nord': 'nordmarkt', 'p:ankunft_nord': 'nordmarkt', 'p:fotowand': 'nordmarkt', 'p:cafe_tuer': 'nordmarkt',
      'p:markthalle': 'nordmarkt', 'p:baeckerei': 'nordmarkt', 'n:else': 'nordmarkt',
      // Etappe 2 Teil 2
      'n:mo_hof': 'hof', 'p:schaufenster': 'strasse', 'p:marktstand': 'nordmarkt', 'p:stand_platz': 'nordmarkt', 'n:mo_stand': 'nordmarkt', 'n:levin': 'nordmarkt',
      'p:halt_werft': 'werftkai', 'p:ankunft_werft': 'werftkai', 'p:kantine': 'werftkai', 'p:werkhalle': 'werftkai', 'n:emre': 'werftkai',
      'p:halt_bogen': 'speicherbogen', 'p:ankunft_bogen': 'speicherbogen', 'p:atelier': 'speicherbogen', 'p:galerie': 'speicherbogen', 'n:yara': 'speicherbogen',
      'p:halt_strand': 'suedstrand', 'p:ankunft_strand': 'suedstrand', 'p:halt_pier': 'suedstrand', 'p:ankunft_pier': 'suedstrand', 'p:pier_tor': 'suedstrand',
      'p:wette_start': 'suedstrand', 'p:wette_ziel': 'suedstrand', 'n:nico': 'suedstrand', 'n:nico_pier': 'suedstrand',
      // Etappe 2 Teil 3
      'n:benno_fenster': 'strasse', 'n:else_hof': 'hof', 'p:hof_tafel': 'hof', 'n:juna': 'speicherbogen', 'n:ede': 'werftkai',
      'p:halt_glas': 'glasviertel', 'p:ankunft_glas': 'glasviertel', 'p:buero': 'glasviertel', 'p:dachbar': 'glasviertel', 'n:rika': 'glasviertel',
    };
    expect(Object.keys(soll).sort()).toEqual(Object.keys(POINTS).sort());
    for (const [id, zone] of Object.entries(soll)) expect(w.zoneAt(POINTS[id]), id).toBe(zone);
  });

  it('die Höhe entscheidet: Laden unten, Dachwohnung oben, Treppenhaus auf jeder Etage', () => {
    expect(w.zoneAt({ x: 4, y: 0, z: -5 })).toBe('laden');
    expect(w.zoneAt({ x: 4, y: 9, z: -5 })).toBe('wohnung');
    for (const y of [0, 1.5, 3, 4.5, 6, 7.5, 9]) expect(w.zoneAt({ x: 10, y, z: -4 })).toBe('treppenhaus');
  });

  it('Vorrang an den Grenzen: die erste passende Zone der Liste gewinnt', () => {
    expect(w.zoneAt({ x: 8, y: 9, z: -5 })).toBe('wohnung');        // Türschwelle Wohnung/Treppenhaus
    expect(w.zoneAt({ x: 8.01, y: 9, z: -5 })).toBe('treppenhaus');
    expect(w.zoneAt({ x: 4, y: 0, z: 0 })).toBe('laden');           // Schwelle der Ladentür
    expect(w.zoneAt({ x: 4, y: 0, z: 0.01 })).toBe('strasse');
    expect(w.zoneAt({ x: 4, y: 0, z: -12 })).toBe('laden');         // Hoftür
    expect(w.zoneAt({ x: 4, y: 0, z: -12.01 })).toBe('hof');
    expect(w.zoneAt({ x: 10, y: 0, z: 0 })).toBe('treppenhaus');    // Haustür
    expect(w.zoneAt({ x: -1.5, y: 0, z: -12 })).toBe('hof');        // Ende der Gasse
    expect(w.zoneAt({ x: -1.5, y: 0, z: -11.9 })).toBe('gasse');
    expect(w.zoneAt({ x: -1.5, y: 0, z: 0.1 })).toBe('strasse');
  });

  it('jede Tür trennt genau die Zonen, die der Bauplan nennt', () => {
    for (const d of DOORS) {
      const e = 0.6;
      const a = d.along === 'x' ? { x: d.pos.x, y: d.pos.y, z: d.pos.z + e } : { x: d.pos.x + e, y: d.pos.y, z: d.pos.z };
      const b = d.along === 'x' ? { x: d.pos.x, y: d.pos.y, z: d.pos.z - e } : { x: d.pos.x - e, y: d.pos.y, z: d.pos.z };
      const paar = [w.zoneAt(a), w.zoneAt(b)].sort();
      expect(paar, d.id).toEqual([...d.zones].sort());
    }
  });

  it('jeder Wegknoten und jeder Standplatz liegt in einer bekannten Zone seiner Umgebung', () => {
    const ids = new Set(ZONES.map(z => z.id));
    for (const n of NAV_NODES) expect(ids.has(w.zoneAt(n.pos)), n.id).toBe(true);
    const K = new Map(NAV_NODES.map(n => [n.id, n.pos]));
    for (const [ziel, knoten] of Object.entries(STAND)) {
      expect(K.has(knoten), knoten).toBe(true);
      // Standplatz und Ziel liegen in derselben Zone – außer an der Wohnungstür (Galerie davor)
      if (ziel !== 'p:dachtuer') expect(w.zoneAt(K.get(knoten)!), ziel).toBe(w.zoneAt(POINTS[ziel]));
    }
  });

  it('außerhalb aller Zonen gilt die nächstgelegene (nie leer)', () => {
    expect(w.zoneAt({ x: 100, y: 0, z: 5 })).toBe('strasse');
    expect(w.zoneAt({ x: 4, y: 0, z: -24 })).toBe('hof');           // Werkstatt (Kulisse)
    expect(w.zoneAt({ x: 4, y: 0, z: 40 })).toBe('strasse');
  });
});

describe('Punkte', () => {
  it('pointPos liefert eine Kopie und null für Unbekanntes', () => {
    const p = w.pointPos('p:start')!;
    expect(p).toEqual(POINTS['p:start']);
    p.x = 99;
    expect(w.pointPos('p:start')!.x).toBe(4);
    expect(w.pointPos('p:gibt_es_nicht')).toBeNull();
  });
});

describe('Standorte der Personen', () => {
  it('Benno steht in jedem Schritt im Hof', () => {
    for (const step of ALLE) expect(w.npcPos('benno', zustand({ step })), step).toEqual(POINTS['n:benno']);
  });

  it('Mo: vor dem Klopfen nicht da, während m03.tuer vor der Tür, danach in der Wohnung', () => {
    for (const step of ALLE.slice(0, 7)) expect(w.npcPos('mo', zustand({ step })), step).toBeNull();
    expect(w.npcPos('mo', zustand({ step: 'm03.tuer' }))).toEqual(POINTS['n:mo_tuer']);
    for (const step of ['m04.toepfe', 'm04.paula', 'm05.glocke', 'm05.tisch'] as StepId[]) {
      expect(w.npcPos('mo', zustand({ step })), step).toEqual(POINTS['n:mo_wohnung']);
    }
  });

  it('Mo bleibt, solange M04/M05 laufen – auch am zweiten Tag; danach nur bis zum Schlafen am ersten Tag', () => {
    const tag2 = (step: StepId) => { const s = zustand({ step }); s.clock.day = 2; return s; };
    expect(w.npcPos('mo', tag2('m04.toepfe'))).toEqual(POINTS['n:mo_wohnung']);
    expect(w.npcPos('mo', tag2('m05.tisch'))).toEqual(POINTS['n:mo_wohnung']);
    for (const step of ['m06.auftrag', 'm06.hof', 'm06.benno', 'frei'] as StepId[]) {
      expect(w.npcPos('mo', zustand({ step })), step).toEqual(POINTS['n:mo_wohnung']);   // erster Tag, noch wach
      expect(w.npcPos('mo', tag2(step)), step).toBeNull();                                // nach dem Schlafen
    }
  });

  it('Kalle: außen am Fenster, dann auf dem Fensterflügel, danach auf dem Dach', () => {
    for (const step of ALLE.slice(0, 6)) expect(w.npcPos('kalle', zustand({ step })), step).toEqual(POINTS['n:kalle_aussen']);
    for (const step of ['m03.blick', 'm03.tuer'] as StepId[]) expect(w.npcPos('kalle', zustand({ step })), step).toEqual(POINTS['n:kalle_fluegel']);
    for (const step of ALLE.slice(8)) expect(w.npcPos('kalle', zustand({ step })), step).toEqual(POINTS['n:kalle_dach']);
  });

  it('Paula und Wilhelm stehen nirgends in der Welt', () => {
    for (const step of ALLE) {
      expect(w.npcPos('paula', zustand({ step }))).toBeNull();
      expect(w.npcPos('wilhelm', zustand({ step }))).toBeNull();
    }
  });

  it('npcPos gibt Kopien heraus (der Bauplan bleibt unverändert)', () => {
    const p = w.npcPos('benno', zustand())!;
    p.x = -50;
    expect(w.npcPos('benno', zustand())!.x).toBe(5);
  });

  it('Standplätze der Personen liegen auf dem Boden und in keinem Möbel', () => {
    const s = zustand({ dachOffen: true });
    for (const id of ['n:mo_wohnung', 'n:mo_tuer', 'n:benno']) {
      const p = POINTS[id];
      expect(w.groundAt(p.x, p.z, p.y), id).toBe(p.y);
      // Strecke der Länge null: prüft nur, ob an dieser Stelle eine Figur zwischen Wänden und Möbeln Platz hat
      expect(w.segmentClear(p, p, s), id).toBe(true);
    }
  });
});

describe('Türen', () => {
  it('doorOpen reicht die Türregel durch', () => {
    expect(w.doorOpen('tuer:haus', zustand({ minute: 180 }))).toBe(true);
    expect(w.doorOpen('tuer:laden_vorn', zustand({ minute: 180 }))).toBe(false);
    expect(w.doorOpen('tuer:laden_vorn', zustand({ minute: 180, zone: 'laden' }))).toBe(true);
    expect(w.doorOpen('tuer:laden_hinten', zustand({ minute: 6 * 60 }))).toBe(true);
    expect(w.doorOpen('tuer:laden_hinten', zustand({ minute: 2 * 60 }))).toBe(false);
    expect(w.doorOpen('tuer:dach', zustand())).toBe(false);
    expect(w.doorOpen('tuer:dach', zustand({ dachOffen: true }))).toBe(true);
    expect(w.doorOpen('tuer:dach', zustand({ dachOffen: true, step: 'm03.tuer' }))).toBe(false);
  });
});

describe('Material unter den Füßen', () => {
  it('nennt den Belag der Fläche, auf der die Figur steht', () => {
    expect(w.matAt(POINTS['p:start'])).toBe('gehweg');
    expect(w.matAt({ x: 4, y: 0, z: 9 })).toBe('pflaster');       // Gleisbett
    expect(w.matAt({ x: 4, y: 0, z: 14 })).toBe('gehweg');        // Kai
    expect(w.matAt({ x: 4, y: 0, z: -6 })).toBe('holz');          // Laden
    expect(w.matAt({ x: -1.5, y: 0, z: -6 })).toBe('pflaster');   // Gasse
    expect(w.matAt({ x: 4, y: 0, z: -16 })).toBe('pflaster');     // Hof
    expect(w.matAt({ x: 10, y: 0, z: -1.3 })).toBe('fliese');     // Flur im Erdgeschoss
    expect(w.matAt({ x: 10, y: 3, z: -1.3 })).toBe('holz');       // Flur im 1. Stock
    expect(w.matAt({ x: 11.25, y: 0.8, z: -3.8 })).toBe('holz');  // Treppenlauf
    expect(w.matAt({ x: 4, y: 9, z: -5 })).toBe('holz');          // Dachwohnung
  });

  it('ohne Fläche: Stein als ruhiger Ersatz', () => {
    expect(w.matAt({ x: 4, y: 0, z: -25 })).toBe('stein');
    expect(w.matAt({ x: NaN, y: 0, z: 0 })).toBe('stein');
  });
});

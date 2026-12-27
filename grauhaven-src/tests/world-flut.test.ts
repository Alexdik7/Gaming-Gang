/**
 * Welt · Prüfung des Bauplans: Rasterflut (0,15 m) mit move von p:start aus.
 * Alles Wichtige ist erreichbar, Gesperrtes bleibt gesperrt, niemand bleibt stecken (jede Zelle hat einen Rückweg).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { createWorld } from '../src/world/world';
import { B, NAV_NODES, PLAYER_R, POINTS, STAND, T, viertelNr } from '../src/world/layout';
import type { Vec3 } from '../src/domain/types';
import { flute, zustand, type Flut } from './world-hilfe';

const w = createWorld();
const K = new Map(NAV_NODES.map(n => [n.id, n.pos]));
const k = (id: string): Vec3 => K.get(id)!;
const EPS = 1e-6;

let offen: Flut;     // 17:20, Wohnungstür aufgeschlossen
let nachts: Flut;    // 03:00, Laden zu, Wohnungstür zu
let nord: Flut;      // Nordmarkt: eigenes Viertel, nur mit der Bahn zu erreichen
let fern: Flut[];    // Werftkai, Speicherbogen, Südstrand

beforeAll(() => {
  offen = flute(w, zustand({ dachOffen: true }), POINTS['p:start']);
  nachts = flute(w, zustand({ minute: 180 }), POINTS['p:start']);
  nord = flute(w, zustand({}), POINTS['p:ankunft_nord']);
  fern = ['p:ankunft_werft', 'p:ankunft_bogen', 'p:ankunft_strand', 'p:ankunft_glas'].map(p => flute(w, zustand({}), POINTS[p]));
});

describe('Erreichbar von p:start', () => {
  it('alle Standplätze der Missionen M01–M06', () => {
    for (const ziel of ['p:briefkasten', 'p:dachtuer', 'p:fenster', 'p:tisch', 'p:spiegel', 'p:bett', 'p:kasse', 'n:benno',
      'p:topf1', 'p:topf2', 'p:topf3', 'p:werkstatt_tor', 'n:mo_wohnung']) {
      expect(offen.nah(k(STAND[ziel])), `${ziel} über ${STAND[ziel]}`).not.toBeNull();
    }
  });

  it('jeder Knoten des Wegenetzes', () => {
    for (const n of NAV_NODES) { const v = viertelNr(n.pos.x); expect((v === 0 ? offen : v === 1 ? nord : fern[v - 2]).nah(n.pos), n.id).not.toBeNull(); }
  });

  it('jedes Ziel ist vom erreichbaren Boden aus höchstens 1,2 m entfernt (Reichweite der Aktionen)', () => {
    for (const id of ['p:briefkasten', 'p:dachtuer', 'p:spiegel', 'p:fenster', 'p:topf1', 'p:topf2', 'p:topf3', 'p:tisch',
      'p:bett', 'p:kueche', 'p:koffer', 'p:kasse', 'p:werkstatt_tor', 'n:benno']) {
      const p = POINTS[id];
      const boden = w.zoneAt(p) === 'wohnung' ? 9 : 0;
      let best = Infinity;
      for (const c of offen.zellen) {
        if (Math.abs(c.y - boden) > 0.3) continue;
        const d = Math.hypot(c.x - p.x, c.z - p.z);
        if (d < best) best = d;
      }
      expect(best, id).toBeLessThan(1.2);
    }
  });

  it('alle Bereiche des Blocks: Straße, Laden, Gasse, Hof, Treppenhaus auf allen Ebenen, Dachwohnung', () => {
    const zonen = new Set(offen.zellen.map(c => c.zone));
    expect([...zonen].sort()).toEqual(['gasse', 'hof', 'laden', 'strasse', 'treppenhaus', 'wohnung']);
    for (const y of [0, 1.5, 3, 4.5, 6, 7.5, 9]) {
      expect(offen.hat(c => c.zone === 'treppenhaus' && Math.abs(c.y - y) < 1e-6), `Treppenhaus Y ${y}`).toBe(true);
    }
  });

  it('Benno über den Laden UND über die Gasse', () => {
    // Laden offen: beide Türschwellen werden überschritten
    expect(offen.nah({ x: 4, y: 0, z: 0 }, 0.16), 'Schwelle vorn').not.toBeNull();
    expect(offen.nah({ x: 4, y: 0, z: -12 }, 0.16), 'Schwelle hinten').not.toBeNull();
    expect(offen.nah(k('k:benno'))).not.toBeNull();
    // Laden zu: kein Fuß im Laden, Benno trotzdem erreichbar – das geht nur über die Gasse
    expect(nachts.hat(c => c.zone === 'laden')).toBe(false);
    expect(nachts.nah(k('k:benno')), 'Benno über die Gasse').not.toBeNull();
    expect(nachts.nah(k('k:gasse_m'))).not.toBeNull();
    expect(nachts.hat(c => c.zone === 'hof')).toBe(true);
  });

  it('engste Stelle der Gasse ist breit genug (Tonnen, Getränkekisten)', () => {
    // Die Gasse ist durchgehend passierbar: in jeder Rasterzeile zwischen Straße und Hof liegt mindestens eine Zelle
    for (let z = -11.9; z < -0.3; z += 0.15) {
      const reihe = nachts.zellen.filter(c => c.zone === 'gasse' && Math.abs(c.z - z) < 0.08);
      expect(reihe.length, `Gasse bei Z ${z.toFixed(2)}`).toBeGreaterThanOrEqual(3);   // ≥ 0,3 m Spiel + Figur 0,6 m = ≥ 0,9 m lichte Breite
    }
  });
});

describe('Nicht erreichbar', () => {
  it('die Dachwohnung, solange die Tür verschlossen ist', () => {
    expect(nachts.hat(c => c.zone === 'wohnung')).toBe(false);
    expect(nachts.nah(k('k:galerie')), 'bis vor die Tür kommt man').not.toBeNull();
    expect(offen.hat(c => c.zone === 'wohnung')).toBe(true);
  });

  it('das Innere der Werkstatt (Kette am Tor)', () => {
    const nord = Math.min(...offen.zellen.map(c => c.z));
    expect(nord).toBeGreaterThanOrEqual(B.hof.z0 + T / 2 + PLAYER_R - 0.3 - EPS);   // am Tor: Kette bei −19,9 → Figur bis −19,6
    expect(offen.hat(c => c.z < B.werkstatt.z1 - 0.2)).toBe(false);
    // direkt vor dem Tor steht man aber (Ziel „Hofwerkstatt“)
    expect(offen.nah({ x: 4, y: 0, z: -19.45 }, 0.2)).not.toBeNull();
  });

  it('das Lager hinter der Theke', () => {
    const L = B.lager;
    expect(offen.hat(c => c.y < 1 && c.x > L.x0 && c.x < L.x1 && c.z > L.z0 && c.z < L.z1)).toBe(false);
  });

  it('Dächer und alles oberhalb der Wohnung', () => {
    expect(Math.max(...offen.zellen.map(c => c.y))).toBe(9);
    // auf Wohnungshöhe gibt es nur Wohnung und Treppenhaus
    expect(offen.zellen.filter(c => c.y > 8.9).every(c => c.zone === 'wohnung' || c.zone === 'treppenhaus')).toBe(true);
  });

  it('Flächen hinter den Bauzäunen und der Kaikante', () => {
    const xs = offen.zellen.map(c => c.x); const zs = offen.zellen.map(c => c.z);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(-29.8 + PLAYER_R - EPS);
    expect(Math.max(...xs)).toBeLessThanOrEqual(29.8 - PLAYER_R + EPS);
    expect(Math.max(...zs)).toBeLessThanOrEqual(15.8 - PLAYER_R + EPS);
    // bis an die Zäune heran kommt man (kein unsichtbarer Rand davor)
    expect(Math.min(...xs)).toBeLessThan(-29.3);
    expect(Math.max(...xs)).toBeGreaterThan(29.3);
    expect(Math.max(...zs)).toBeGreaterThan(15.3);
  });

  it('Nachbarhäuser und Rückgebäude', () => {
    // nördlich der Fassadenlinie (Z < 0) gibt es Boden nur in Laden, Treppenhaus, Gasse, Hof und Wohnung
    const hinten = offen.zellen.filter(c => c.z < -0.5);
    expect(hinten.every(c => c.x > -3 && c.x < 12)).toBe(true);
    expect(offen.hat(c => c.y < 1 && c.x > 8.2 && c.z < -8.2 && c.z > -11.8)).toBe(false);   // Rückbau hinter dem Treppenhaus
  });
});

describe('Niemand bleibt stecken', () => {
  it('jede erreichbare Zelle hat einen Rückweg zum Start', () => {
    expect(offen.zellen.length).toBeGreaterThan(40000);
    expect(offen.sackgassen).toEqual([]);
    expect(nachts.sackgassen).toEqual([]);
  });

  it('auch mit Mo in der Wohnung und Benno im Hof (Personen als Hindernis)', () => {
    const s = zustand({ dachOffen: true, step: 'm04.toepfe' });
    const f = flute(w, s, POINTS['p:start']);
    expect(f.sackgassen).toEqual([]);
    for (const ziel of ['p:fenster', 'p:tisch', 'p:spiegel', 'p:bett', 'n:benno', 'n:mo_wohnung']) {
      expect(f.nah(k(STAND[ziel])), ziel).not.toBeNull();
    }
    // um die Personen bleibt Abstand: keine Zelle näher als Personenquader + Radius
    for (const id of ['n:mo_wohnung', 'n:benno']) {
      const p = POINTS[id];
      expect(f.hat(c => Math.abs(c.y - p.y) < 0.3 && Math.max(Math.abs(c.x - p.x), Math.abs(c.z - p.z)) < 0.2 + PLAYER_R - 0.16)).toBe(false);
    }
  });

  it('wer bei Ladenschluss im Laden steht, erreicht von dort Straße und Hof', () => {
    // Die Flut hält die Zone fest (laden): von innen gehen beide Türen auf
    const s = zustand({ minute: 180, zone: 'laden', pos: { x: 4, y: 0, z: -6 } });
    const f = flute(w, s, s.player.pos);
    expect(f.nah(POINTS['p:start'], 0.16)).not.toBeNull();
    expect(f.nah(k('k:benno'))).not.toBeNull();
  });
});

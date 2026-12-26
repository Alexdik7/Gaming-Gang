/**
 * Welt · Sicht und Kamera: Sichtlinie in Augenhöhe, Kamera-Strahl mit Kugelradius.
 */
import { describe, expect, it } from 'vitest';
import { createWorld } from '../src/world/world';
import { NAV_NODES, POINTS } from '../src/world/layout';
import type { Vec3 } from '../src/domain/types';
import { zustand } from './world-hilfe';

const K = new Map(NAV_NODES.map(n => [n.id, n.pos]));
const k = (id: string): Vec3 => ({ ...K.get(id)! });
const NACHTS = 3 * 60;
const R = 0.18;   // Kugelradius der Schulterkamera (E1-KAM-05)

describe('Sichtlinie', () => {
  const w = createWorld();
  const offen = zustand({ dachOffen: true });
  const benno = POINTS['n:benno'];

  it('Hof ↔ Benno ist frei, in beide Richtungen', () => {
    for (const id of ['k:benno', 'k:hof_m', 'k:hof_tuer', 'k:hof_ost', 'k:werkstatt', 'k:gasse_n']) {
      expect(w.lineOfSight(k(id), benno, offen), id).toBe(true);
      expect(w.lineOfSight(benno, k(id), offen), id).toBe(true);
    }
  });

  it('Laden ↔ Benno ist durch die Wand gesperrt', () => {
    // Blick vom Regalgang nach Nordwesten trifft die Nordwand des Ladens östlich der Hoftür
    for (const p of [{ x: 6.5, y: 0, z: -6 }, { x: 6.5, y: 0, z: -2 }, { x: 7, y: 0, z: -9 }]) {
      expect(w.lineOfSight(p, benno, offen), JSON.stringify(p)).toBe(false);
      expect(w.lineOfSight(benno, p, offen), JSON.stringify(p)).toBe(false);
    }
    // von der Straße und aus der Gasse ist Benno ebenfalls nicht zu sehen (Häuser dazwischen)
    expect(w.lineOfSight(POINTS['p:start'], benno, zustand({ minute: NACHTS }))).toBe(false);
    expect(w.lineOfSight(k('k:gasse_m'), benno, offen)).toBe(false);
  });

  it('durch die offene Hoftür sieht man Benno, durch die geschlossene nicht', () => {
    const a = { x: 4.4, y: 0, z: -10.8 };
    expect(w.lineOfSight(a, benno, zustand())).toBe(true);
    expect(w.lineOfSight(a, benno, zustand({ minute: NACHTS }))).toBe(false);
    // von innen gehen die Ladentüren immer auf – dann ist auch der Blick frei
    expect(w.lineOfSight(a, benno, zustand({ minute: NACHTS, zone: 'laden' }))).toBe(true);
  });

  it('ohne Spielstand gilt der zuletzt gesehene (Vertrag: lineOfSight(a, b))', () => {
    const w2 = createWorld();
    const a = { x: 4.4, y: 0, z: -10.8 };
    // noch kein Spielstand bekannt: Ladentüren gelten als zu
    expect(w2.lineOfSight(a, benno)).toBe(false);
    w2.move(POINTS['p:start'], 0, 0, zustand());
    expect(w2.lineOfSight(a, benno)).toBe(true);
    w2.move(POINTS['p:start'], 0, 0, zustand({ minute: NACHTS }));
    expect(w2.lineOfSight(a, benno)).toBe(false);
  });

  it('Wohnungstür: zu sperrt den Blick, offen nicht', () => {
    expect(w.lineOfSight(k('k:wohnung_m'), k('k:galerie'), zustand())).toBe(false);
    expect(w.lineOfSight(k('k:wohnung_m'), k('k:galerie'), offen)).toBe(true);
    // Mo steht vor der Tür (m03.tuer): erst nach dem Öffnen ist er zu sehen
    const klopft = zustand({ dachOffen: true, step: 'm03.tuer' });
    expect(w.lineOfSight(k('k:wohnung_m'), w.npcPos('mo', klopft)!, klopft)).toBe(false);
  });

  it('Decken sind dicht: kein Blick zwischen den Etagen', () => {
    expect(w.lineOfSight(k('k:flur0'), k('k:flur1'), offen)).toBe(false);
    expect(w.lineOfSight(k('k:laden_m'), k('k:wohnung_m'), offen)).toBe(false);
    expect(w.lineOfSight(k('k:flur3'), k('k:galerie'), offen)).toBe(true);
  });

  it('hohe Möbel sperren, niedrige nicht', () => {
    const s = zustand({ zone: 'laden' });
    // über die Theke (0,98 m) hinweg zur Kasse und zum Platz dahinter
    expect(w.lineOfSight(k('k:laden_kasse'), POINTS['p:kasse'], s)).toBe(true);
    expect(w.lineOfSight(k('k:laden_kasse'), { x: 1.5, y: 0, z: -6 }, s)).toBe(true);
    // das Lager (Wand bis 3 m) sperrt
    expect(w.lineOfSight({ x: 4, y: 0, z: -10 }, { x: 1.5, y: 0, z: -6.5 }, s)).toBe(false);
    // Straßenbaum (Stamm 8 m hoch) verdeckt den Punkt genau dahinter
    expect(w.lineOfSight({ x: -9, y: 0, z: 3 }, { x: -9, y: 0, z: 6.2 }, s)).toBe(false);
    expect(w.lineOfSight({ x: -8, y: 0, z: 3 }, { x: -8, y: 0, z: 6.2 }, s)).toBe(true);
  });

  it('alle Ziele der Wohnung sind vom Standplatz aus zu sehen – auch der Spiegel, der selbst ein hohes Möbel ist', () => {
    const paare: Array<[string, string]> = [
      ['k:spiegel', 'p:spiegel'], ['k:fenster', 'p:fenster'], ['k:fenster', 'p:topf1'], ['k:fenster', 'p:topf3'],
      ['k:tisch', 'p:tisch'], ['k:bett', 'p:bett'], ['k:galerie', 'p:dachtuer'], ['k:wohnung_tuer', 'p:dachtuer'],
      ['k:kueche', 'n:mo_wohnung'],
    ];
    for (const [von, ziel] of paare) expect(w.lineOfSight(k(von), POINTS[ziel], zustand()), `${von} → ${ziel}`).toBe(true);
    expect(w.lineOfSight(k('k:flur0'), POINTS['p:briefkasten'], zustand())).toBe(true);
    // aber nicht durch die Wand: Spiegel vom Treppenhaus aus
    expect(w.lineOfSight(k('k:galerie'), POINTS['p:spiegel'], zustand())).toBe(false);
  });

  it('Fußpunkte und Augenpunkte geben dasselbe Ergebnis', () => {
    const fuss = k('k:hof_m');
    const auge = { x: fuss.x, y: fuss.y + 1.5, z: fuss.z };
    const ziel = { x: benno.x, y: benno.y + 1.2, z: benno.z };
    expect(w.lineOfSight(auge, ziel, offen)).toBe(true);
    const innen = { x: 6.5, y: 1.5, z: -6 };
    expect(w.lineOfSight(innen, ziel, offen)).toBe(false);
  });

  it('kaputte Zahlen: keine Sicht statt Absturz', () => {
    expect(w.lineOfSight({ x: NaN, y: 0, z: 0 }, benno, offen)).toBe(false);
    expect(w.lineOfSight(benno, { x: 0, y: Infinity, z: 0 }, offen)).toBe(false);
  });
});

describe('Kamera-Strahl', () => {
  const w = createWorld();
  const s = zustand({ dachOffen: true, zone: 'wohnung' });

  it('frei im Raum: voller Anteil', () => {
    expect(w.castCamera({ x: 4, y: 10.3, z: -5 }, { x: 4.6, y: 10.8, z: -3.9 }, R, s)).toBe(1);
    // im Freien: weit und breit nichts
    expect(w.castCamera({ x: 4, y: 1.3, z: 5 }, { x: 4, y: 2.0, z: 8 }, R, s)).toBe(1);
  });

  it('verkürzt sich an der Wand genau um den Kugelradius', () => {
    // Nordwand der Wohnung: Innenseite bei Z = −6,85
    const a = { x: 4, y: 10.3, z: -5 }; const b = { x: 4, y: 10.3, z: -9 };
    const t = w.castCamera(a, b, R, s);
    expect(t).toBeCloseTo((1.85 - R) / 4, 6);
    const z = a.z + (b.z - a.z) * t;
    expect(z).toBeCloseTo(-6.85 + R, 6);
    // ohne Radius reicht der Strahl bis an die Wand
    expect(w.castCamera(a, b, 0, s)).toBeCloseTo(1.85 / 4, 6);
  });

  it('je näher die Figur an der Wand steht, desto kürzer der Strahl', () => {
    let vorher = 1;
    for (const z of [-4.6, -5.0, -6.0, -6.4]) {
      const t = w.castCamera({ x: 4, y: 10.3, z }, { x: 4, y: 10.8, z: z - 2.6 }, R, s);
      expect(t).toBeLessThan(vorher);
      expect(t).toBeGreaterThanOrEqual(0);
      vorher = t;
    }
  });

  it('schräg in die Ecke: die Kugel bleibt vor beiden Wänden', () => {
    const a = { x: 6.8, y: 10.3, z: -4.2 }; const b = { x: 9.5, y: 10.9, z: -1.8 };
    const t = w.castCamera(a, b, R, s);
    expect(t).toBeGreaterThan(0);
    expect(t).toBeLessThan(1);
    const x = a.x + (b.x - a.x) * t; const z = a.z + (b.z - a.z) * t;
    expect(x).toBeLessThanOrEqual(7.85 - R + 1e-6);
    expect(z).toBeLessThanOrEqual(-3.15 - R + 1e-6);
  });

  it('niedrige Möbel und Zäune lassen die Kamera durch, hohe Regale nicht', () => {
    const sl = zustand({ zone: 'laden' });
    // über die Theke hinweg (cam false)
    expect(w.castCamera({ x: 3.5, y: 1.3, z: -6 }, { x: 1.6, y: 1.7, z: -6 }, R, sl)).toBe(1);
    // Wandregal im Osten (2,4 m hoch): Vorderkante X = 7,5
    const t = w.castCamera({ x: 5, y: 1.3, z: -9 }, { x: 9, y: 1.3, z: -9 }, R, sl);
    expect(t).toBeCloseTo((2.5 - R) / 4, 6);
    // Bauzaun am Blockende und Kette am Werkstatttor sperren die Kamera nicht
    expect(w.castCamera({ x: 29, y: 1.3, z: 3 }, { x: 31.5, y: 1.8, z: 3 }, R, sl)).toBe(1);
    expect(w.castCamera({ x: 4, y: 1.3, z: -19 }, { x: 4, y: 1.8, z: -21.5 }, R, sl)).toBe(1);
  });

  it('geschlossene Tür hält die Kamera auf, offene nicht', () => {
    const a = { x: 8.8, y: 10.3, z: -5 }; const b = { x: 6.5, y: 10.6, z: -5 };
    expect(w.castCamera(a, b, R, zustand())).toBeCloseTo((0.65 - R) / 2.3, 6);
    expect(w.castCamera(a, b, R, zustand({ dachOffen: true }))).toBe(1);
  });

  it('Boden und Decke: die Kamera taucht nicht durch den Fußboden', () => {
    const t = w.castCamera({ x: 4, y: 10.3, z: -5 }, { x: 4, y: 8, z: -5 }, R, s);
    expect(t).toBeCloseTo((1.3 - R) / 2.3, 6);
    // aus dem Laden nach oben: die Dachwohnung liegt bei Y = 9
    const u = w.castCamera({ x: 4, y: 8.0, z: -5 }, { x: 4, y: 10, z: -5 }, R, s);
    expect(u).toBeCloseTo((1.0 - R) / 2, 6);
  });

  it('Start direkt an der Wand: Strahl von der Wand weg bleibt frei, zur Wand hin ist er null', () => {
    const a = { x: 4, y: 10.3, z: -6.75 };   // 10 cm vor der Nordwand, näher als der Kugelradius
    expect(w.castCamera(a, { x: 4, y: 10.6, z: -4.5 }, R, s)).toBe(1);
    expect(w.castCamera(a, { x: 4, y: 10.6, z: -8.5 }, R, s)).toBe(0);
  });

  it('Ergebnis liegt immer in 0 … 1, auch bei kaputten Zahlen', () => {
    expect(w.castCamera({ x: NaN, y: 0, z: 0 }, { x: 1, y: 1, z: 1 }, R, s)).toBe(0);
    expect(w.castCamera({ x: 4, y: 1.3, z: 4 }, { x: 4, y: 1.3, z: 4 }, R, s)).toBe(1);
    let seed = 7;
    const rnd = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 400; i++) {
      const a = { x: rnd() * 40 - 15, y: rnd() * 12, z: rnd() * 30 - 22 };
      const b = { x: a.x + rnd() * 6 - 3, y: a.y + rnd() * 2 - 0.5, z: a.z + rnd() * 6 - 3 };
      const t = w.castCamera(a, b, R, s);
      expect(t >= 0 && t <= 1).toBe(true);
    }
  });

  it('500 Kamera-Strahlen in weniger als 25 ms', () => {
    let best = Infinity;
    for (let lauf = 0; lauf < 3; lauf++) {
      const t0 = performance.now();
      for (let i = 0; i < 500; i++) {
        const wi = i * 0.1;
        w.castCamera({ x: 4, y: 10.3, z: -5 }, { x: 4 + Math.sin(wi) * 2.6, y: 10.9, z: -5 + Math.cos(wi) * 2.6 }, R, s);
      }
      best = Math.min(best, performance.now() - t0);
    }
    expect(best).toBeLessThan(25);
  });
});

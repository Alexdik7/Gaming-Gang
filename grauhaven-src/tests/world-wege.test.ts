/**
 * Welt · Wege: A* über das Wegenetz, Türen, Treppenhaus Schritt für Schritt, beide Hofwege.
 * Gelaufen wird wie im Spiel: je Logikschritt ein move in Richtung des nächsten Wegpunkts von route().
 */
import { describe, expect, it } from 'vitest';
import { createWorld } from '../src/world/world';
import { NAV_EDGES, NAV_NODES, POINTS, STAND, viertelNr } from '../src/world/layout';
import type { Vec3 } from '../src/domain/types';
import { laufe, zustand } from './world-hilfe';

const w = createWorld();
const K = new Map(NAV_NODES.map(n => [n.id, n.pos]));
const k = (id: string): Vec3 => ({ ...K.get(id)! });
const NACHTS = 3 * 60;
const laenge = (von: Vec3, weg: Vec3[]) => {
  let l = 0; let p = von;
  for (const q of weg) { l += Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z); p = q; }
  return l;
};

describe('Wegenetz des Bauplans', () => {
  const s = zustand({ dachOffen: true });

  it('jede Kante ist in beide Richtungen frei begehbar (Türen offen)', () => {
    for (const e of NAV_EDGES) {
      expect(w.segmentClear(k(e.a), k(e.b), s), `${e.a} → ${e.b}`).toBe(true);
      expect(w.segmentClear(k(e.b), k(e.a), s), `${e.b} → ${e.a}`).toBe(true);
    }
  });

  it('jeder Knoten liegt frei auf dem Boden seiner Ebene', () => {
    for (const n of NAV_NODES) {
      expect(w.groundAt(n.pos.x, n.pos.z, n.pos.y), n.id).toBeCloseTo(n.pos.y, 6);
      const p = w.move(n.pos, 0, 0, s);
      expect(Math.hypot(p.x - n.pos.x, p.z - n.pos.z), n.id).toBeLessThan(1e-9);
    }
  });

  it('Türkanten sind bei geschlossener Tür nicht frei', () => {
    const zu = zustand({ minute: NACHTS });
    expect(w.segmentClear(k('k:laden_vor'), k('k:laden_s'), zu)).toBe(false);
    expect(w.segmentClear(k('k:laden_n'), k('k:hof_tuer'), zu)).toBe(false);
    expect(w.segmentClear(k('k:galerie'), k('k:wohnung_tuer'), zu)).toBe(false);
    expect(w.segmentClear(k('k:haus_vor'), k('k:flur0'), zu)).toBe(true);
  });

  it('segmentClear erkennt Absätze und fehlenden Boden', () => {
    // Flur im Erdgeschoss → Flur im ersten Stock: gleicher Grundriss, andere Ebene
    expect(w.segmentClear(k('k:flur0'), k('k:flur1'), s)).toBe(false);
    // Podest → Galerie daneben: 1,5 m Höhenunterschied
    expect(w.segmentClear({ x: 10, y: 1.5, z: -5.5 }, { x: 8.8, y: 0, z: -5.0 }, s)).toBe(false);
    // Hof → Werkstatt: kein Boden hinter der Kette
    expect(w.segmentClear(k('k:werkstatt'), { x: 4, y: 0, z: -22 }, s)).toBe(false);
  });
});

describe('Route · Grundregeln', () => {
  const s = zustand({ dachOffen: true });

  it('freie Strecke wird zur geraden Abkürzung', () => {
    const r = w.route({ x: -10, y: 0, z: 3 }, { x: 15, y: 0, z: 3.5 }, s);
    expect(r).toEqual([{ x: 15, y: 0, z: 3.5 }]);
    expect(w.routeLength({ x: -10, y: 0, z: 3 }, { x: 15, y: 0, z: 3.5 }, s)).toBeCloseTo(Math.hypot(25, 0.5), 6);
  });

  it('jede Teilstrecke einer Route ist frei, die Route endet am Ziel', () => {
    const paare: Array<[Vec3, Vec3]> = [
      [POINTS['p:start'], k('k:benno')], [POINTS['p:start'], k('k:tisch')], [k('k:bett'), k('k:werkstatt')],
      [k('k:laden_kasse'), k('k:fenster')], [k('k:hof_ost'), k('k:west')], [k('k:kai'), k('k:spiegel')],
      [{ x: 25, y: 0, z: 10 }, { x: -2, y: 0, z: -9 }], [{ x: 9, y: 6, z: -4 }, { x: 10.5, y: 1.5, z: -7 }],
    ];
    for (const [a, b] of paare) {
      const r = w.route(a, b, s);
      expect(r, JSON.stringify([a, b])).not.toBeNull();
      let p = a;
      for (const q of r!) {
        expect(w.segmentClear(p, q, s), `${JSON.stringify(p)} → ${JSON.stringify(q)}`).toBe(true);
        p = q;
      }
      expect(Math.hypot(p.x - b.x, p.z - b.z)).toBeLessThan(1e-9);
      expect(p.y).toBeCloseTo(b.y, 6);
      expect(w.routeLength(a, b, s)).toBeCloseTo(laenge(a, r!), 6);
    }
  });

  it('Route ist geglättet: kein Zwischenpunkt lässt sich weglassen', () => {
    const a = POINTS['p:start'];
    const r = w.route(a, k('k:benno'), s)!;
    const punkte = [a, ...r];
    for (let i = 0; i + 2 < punkte.length; i++) {
      expect(w.segmentClear(punkte[i], punkte[i + 2], s), `Punkt ${i + 1} wäre überflüssig`).toBe(false);
    }
    // weniger Punkte als Knoten auf dem Netz (k:start, k:laden_vor, k:laden_s, k:laden_m, k:laden_n, k:hof_tuer, k:benno)
    expect(r.length).toBeLessThanOrEqual(3);
  });

  it('Ziel an einem Möbel: der Weg endet am Standplatz davor', () => {
    for (const [ziel, knoten] of Object.entries(STAND)) {
      const p = POINTS[ziel];
      const r = w.route(POINTS[['p:start', 'p:ankunft_nord', 'p:ankunft_werft', 'p:ankunft_bogen', 'p:ankunft_strand', 'p:ankunft_glas'][viertelNr(p.x)]], k(knoten), s);
      expect(r, ziel).not.toBeNull();
      const ende = r![r!.length - 1];
      expect(Math.hypot(ende.x - p.x, ende.z - p.z), ziel).toBeLessThan(1.9);
    }
  });

  it('kein Weg in die verschlossene Dachwohnung, ungültige Punkte geben null', () => {
    const zu = zustand();
    expect(w.route(POINTS['p:start'], k('k:tisch'), zu)).toBeNull();
    expect(w.route(k('k:tisch'), POINTS['p:start'], zustand({ zone: 'wohnung' }))).toBeNull();
    expect(w.route(POINTS['p:start'], { x: 4, y: 0, z: -25 }, s)).toBeNull();        // Werkstatt: kein Boden
    expect(w.route({ x: NaN, y: 0, z: 0 }, POINTS['p:start'], s)).toBeNull();
    // die Anzeige bekommt trotzdem eine Zahl
    expect(Number.isFinite(w.routeLength(POINTS['p:start'], k('k:tisch'), zu))).toBe(true);
  });
});

describe('Treppenhaus Schritt für Schritt', () => {
  it('hoch: Flur EG → Flur 3 → Galerie → Wohnungstür, nur entlang route()', () => {
    const s = zustand({ dachOffen: true, zone: 'treppenhaus', pos: k('k:flur0') });
    const l = laufe(w, s, k('k:wohnung_tuer'));
    expect(l.angekommen).toBe(true);
    expect(l.zonen).toEqual(['treppenhaus', 'wohnung']);
    // Höhe steigt stetig (Rampe 0,625 je Meter, 8 cm je Schritt) und fällt nie
    let hoch = 0;
    const stufen = new Set<number>();
    for (let i = 1; i < l.spur.length; i++) {
      const dy = l.spur[i].y - l.spur[i - 1].y;
      expect(dy).toBeGreaterThanOrEqual(-1e-9);
      expect(dy).toBeLessThanOrEqual(0.06);
      hoch += dy;
      if (dy === 0) stufen.add(Math.round(l.spur[i].y * 2) / 2);
    }
    expect(hoch).toBeCloseTo(9, 6);
    // alle Flure und Podeste wurden betreten
    expect([...stufen].sort((a, b) => a - b)).toEqual([0, 1.5, 3, 4.5, 6, 7.5, 9]);
    // sechs Läufe à 2,4 m Grundriss + Flure, Podeste, Galerie: klar länger als die Luftlinie, aber kein Umweg
    expect(l.meter).toBeGreaterThan(30);
    expect(l.meter).toBeLessThan(45);
    // der Weg führt über den Flur im 3. Stock und die Galerie
    const nah = (p: Vec3) => l.spur.some(q => Math.abs(q.y - p.y) < 0.05 && Math.hypot(q.x - p.x, q.z - p.z) < 0.6);
    for (const id of ['k:flur1', 'k:flur2', 'k:flur3', 'k:galerie']) expect(nah(k(id)), id).toBe(true);
  });

  it('runter: Wohnungstür → Flur EG → Gehweg', () => {
    const s = zustand({ dachOffen: true, zone: 'wohnung', pos: k('k:wohnung_tuer') });
    const l = laufe(w, s, k('k:haus_vor'));
    expect(l.angekommen).toBe(true);
    expect(l.zonen).toEqual(['wohnung', 'treppenhaus', 'strasse']);
    for (let i = 1; i < l.spur.length; i++) {
      const dy = l.spur[i].y - l.spur[i - 1].y;
      expect(dy).toBeLessThanOrEqual(1e-9);
      expect(dy).toBeGreaterThanOrEqual(-0.06);
    }
    expect(l.ende.y).toBe(0);
  });

  it('Einstieg im Treppenhaus nimmt Knoten der eigenen Ebene, nicht die darüber oder darunter', () => {
    const s = zustand({ dachOffen: true });
    // Flur im 2. Stock → Flur im 1. Stock: Grundriss gleich, Weg führt über beide Läufe (≈ 2 × 2,8 m + Podest)
    const r = w.route(k('k:flur2'), k('k:flur1'), s)!;
    expect(r.length).toBeGreaterThanOrEqual(3);
    expect(r.every(p => p.y <= 6 + 1e-9 && p.y >= 3 - 1e-9)).toBe(true);
    expect(w.routeLength(k('k:flur2'), k('k:flur1'), s)).toBeGreaterThan(8);
    // vom Podest (Y 4,5) zur Galerie im 2. Stock (Y 6), die im Grundriss direkt daneben liegt
    const r2 = w.route({ x: 9.8, y: 4.5, z: -6.5 }, { x: 8.8, y: 6, z: -4.5 }, s)!;
    expect(w.routeLength({ x: 9.8, y: 4.5, z: -6.5 }, { x: 8.8, y: 6, z: -4.5 }, s)).toBeGreaterThan(5);
    expect(r2[r2.length - 1]).toEqual({ x: 8.8, y: 6, z: -4.5 });
  });

  it('ganzer Kernweg M01: Start → Briefkasten → Wohnungstür → Spiegel → Fenster → Tisch → Bett', () => {
    const s = zustand({ dachOffen: true });
    for (const ziel of ['p:briefkasten', 'p:dachtuer', 'p:spiegel', 'p:fenster', 'p:tisch', 'p:bett']) {
      const l = laufe(w, s, k(STAND[ziel]));
      expect(l.angekommen, ziel).toBe(true);
      // am Standplatz ist das Ziel in Reichweite und zu sehen
      const p = POINTS[ziel];
      expect(Math.hypot(l.ende.x - p.x, l.ende.z - p.z), ziel).toBeLessThan(1.9);
      if (ziel !== 'p:dachtuer') expect(w.lineOfSight(l.ende, p), ziel).toBe(true);
    }
  });
});

describe('Beide Hofwege', () => {
  it('Laden offen (17:20): Start → Benno führt durch Eck 24', () => {
    const s = zustand();
    const weg = w.route(POINTS['p:start'], k('k:benno'), s)!;
    expect(weg.some(p => w.zoneAt(p) === 'laden')).toBe(true);
    const l = laufe(w, s, k('k:benno'));
    expect(l.angekommen).toBe(true);
    expect(l.zonen).toEqual(['strasse', 'laden', 'hof']);
    // Übergabe möglich: höchstens 1,6 m und freie Sicht
    const b = w.npcPos('benno', s)!;
    expect(Math.hypot(l.ende.x - b.x, l.ende.z - b.z)).toBeLessThanOrEqual(1.6);
    expect(w.lineOfSight(l.ende, b)).toBe(true);
  });

  it('Laden zu (03:00): Route meidet beide Ladentüren, führt über die Gasse und ist länger', () => {
    const offen = zustand();
    const zu = zustand({ minute: NACHTS });
    expect(w.doorOpen('tuer:laden_vorn', zu)).toBe(false);
    expect(w.doorOpen('tuer:laden_hinten', zu)).toBe(false);
    const weg = w.route(POINTS['p:start'], k('k:benno'), zu)!;
    expect(weg).not.toBeNull();
    expect(weg.some(p => w.zoneAt(p) === 'laden')).toBe(false);
    expect(weg.some(p => w.zoneAt(p) === 'gasse' || p.x < 0)).toBe(true);
    const lOffen = w.routeLength(POINTS['p:start'], k('k:benno'), offen);
    const lZu = w.routeLength(POINTS['p:start'], k('k:benno'), zu);
    expect(lZu).toBeGreaterThan(lOffen + 5);
    const l = laufe(w, zu, k('k:benno'));
    expect(l.angekommen).toBe(true);
    expect(l.zonen).toEqual(['strasse', 'gasse', 'hof']);
    expect(l.spur.every(p => w.zoneAt(p) !== 'laden')).toBe(true);
    expect(l.meter).toBeCloseTo(lZu, 0);
  });

  it('zurück vom Hof zur Haustür: nachts ebenfalls über die Gasse', () => {
    const zu = zustand({ minute: NACHTS, zone: 'hof', pos: k('k:benno') });
    const l = laufe(w, zu, k('k:haus_vor'));
    expect(l.angekommen).toBe(true);
    expect(l.zonen).toEqual(['hof', 'gasse', 'strasse']);
  });

  it('wer bei Ladenschluss im Laden steht, kommt durch beide Türen hinaus', () => {
    for (const [ziel, zonen] of [['k:start', ['laden', 'strasse']], ['k:benno', ['laden', 'hof']]] as const) {
      const s = zustand({ minute: NACHTS, zone: 'laden', pos: k('k:laden_m') });
      const l = laufe(w, s, k(ziel));
      expect(l.angekommen, ziel).toBe(true);
      expect(l.zonen).toEqual(zonen);
      // draußen gilt die Tür wieder als zu
      expect(w.doorOpen('tuer:laden_vorn', s)).toBe(false);
    }
  });

  it('der Gassenweg ist auch tagsüber begehbar (Seitengasse immer offen)', () => {
    const s = zustand({ pos: k('k:gasse_s') });
    const l = laufe(w, s, k('k:gasse_n'));
    expect(l.angekommen).toBe(true);
    expect(l.zonen).toEqual(['strasse', 'gasse', 'hof']);
  });
});

describe('Nischen, Möbel und Personen', () => {
  it('aus Nischen ohne eigenen Knoten führt ein freier Weg hinaus und hinein', () => {
    const s = zustand({ dachOffen: true });
    const nischen: Vec3[] = [
      { x: 8.8, y: 0, z: -4.5 },     // Galerie im Erdgeschoss
      { x: 9.0, y: 6, z: -4.0 },     // Galerie im 2. Stock (hinter der Treppenwange)
      { x: 1.5, y: 0, z: -6.5 },     // hinter der Theke
      { x: 11.4, y: 0, z: -19.2 },   // Hofecke hinter den Kisten
    ];
    for (const n of nischen) {
      for (const [a, b] of [[n, POINTS['p:start']], [POINTS['p:start'], n]] as Array<[Vec3, Vec3]>) {
        const r = w.route(a, b, s);
        expect(r, JSON.stringify([a, b])).not.toBeNull();
        let p = a;
        for (const q of r!) { expect(w.segmentClear(p, q, s), `${JSON.stringify(p)} → ${JSON.stringify(q)}`).toBe(true); p = q; }
        expect(Math.hypot(p.x - b.x, p.z - b.z)).toBeLessThan(1e-9);
      }
      const l = laufe(w, zustand({ dachOffen: true, pos: n, zone: w.zoneAt(n) }), k('k:start'));
      expect(l.angekommen, JSON.stringify(n)).toBe(true);
    }
  });

  it('Ziel in einem Möbel: der Weg endet frei direkt daneben', () => {
    const s = zustand({ dachOffen: true });
    for (const id of ['p:briefkasten', 'p:spiegel', 'p:tisch', 'p:bett', 'p:kueche', 'p:fenster', 'p:topf2']) {
      const p = POINTS[id];
      const r = w.route(POINTS['p:start'], p, s);
      expect(r, id).not.toBeNull();
      const ende = r![r!.length - 1];
      expect(Math.hypot(ende.x - p.x, ende.z - p.z), id).toBeLessThan(1.0);
      const steht = w.move(ende, 0, 0, s);
      expect(Math.hypot(steht.x - ende.x, steht.z - ende.z), id).toBeLessThan(1e-9);
    }
  });

  it('Ziel ist eine Person: der Weg endet neben ihr und führt nicht durch sie hindurch', () => {
    const s = zustand({ step: 'm06.hof' });
    const b = w.npcPos('benno', s)!;
    const l = laufe(w, s, b);
    expect(l.angekommen).toBe(true);
    const d = Math.hypot(l.ende.x - b.x, l.ende.z - b.z);
    expect(d).toBeGreaterThan(0.45);
    expect(d).toBeLessThan(1.0);
    // von Norden kommend (Werkstatttor → Hoftür) liegt Benno fast auf der Luftlinie: der Weg weicht aus
    const von = { x: b.x + 0.05, y: 0, z: b.z - 2.5 }; const nach = { x: b.x, y: 0, z: b.z + 1.8 };
    const r = w.route(von, nach, s)!;
    let p = von;
    for (const q of r) {
      for (let t = 0; t <= 1; t += 0.05) {
        const x = p.x + (q.x - p.x) * t; const z = p.z + (q.z - p.z) * t;
        expect(Math.max(Math.abs(x - b.x), Math.abs(z - b.z))).toBeGreaterThan(0.4);
      }
      p = q;
    }
    const s2 = zustand({ step: 'm06.hof', pos: von, zone: 'hof' });
    expect(laufe(w, s2, nach).angekommen).toBe(true);
  });
});

describe('Wege · Leistung', () => {
  it('eine Route quer durch den Block kostet im Mittel weniger als 3 ms', () => {
    const s = zustand({ dachOffen: true });
    const t = performance.now();
    for (let i = 0; i < 100; i++) w.route(POINTS['p:start'], k('k:tisch'), s);
    expect((performance.now() - t) / 100).toBeLessThan(3);
  });

  it('auch die Umgebungssuche aus einer Nische bleibt unter 8 ms', () => {
    const s = zustand({ dachOffen: true });
    const t = performance.now();
    for (let i = 0; i < 20; i++) w.route({ x: 1.5, y: 0, z: -6.5 }, k('k:benno'), s);
    expect((performance.now() - t) / 20).toBeLessThan(8);
  });

  it('routeLength für die Anzeige: stimmt beim Laufen in jedem Schritt und bemerkt eine zufallende Tür', () => {
    const s = zustand();
    const ziel = k('k:benno');
    const l = laufe(w, s, ziel);
    expect(l.angekommen).toBe(true);
    let vorher = Infinity;
    const t = performance.now();
    for (const p of l.spur) {
      const d = w.routeLength(p, ziel, s);
      // Die Zahl in der Anzeige fällt; beim Wechsel des geglätteten Wegs darf sie um wenige Zentimeter springen
      expect(d).toBeLessThanOrEqual(vorher + 0.15);
      vorher = d;
    }
    expect((performance.now() - t) / l.spur.length).toBeLessThan(0.5);
    expect(vorher).toBeLessThan(0.1);
    // Stichproben gegen eine frisch gerechnete Route
    for (const p of [l.spur[0], l.spur[40], l.spur[Math.floor(l.spur.length / 2)]]) {
      expect(w.routeLength(p, ziel, s)).toBeCloseTo(laenge(p, w.route(p, ziel, s)!), 1);
    }
    // gleicher Ort, aber der Laden schließt: sofort die längere Strecke über die Gasse
    const offen = w.routeLength(POINTS['p:start'], ziel, zustand());
    const zu = w.routeLength(POINTS['p:start'], ziel, zustand({ minute: NACHTS }));
    expect(zu).toBeGreaterThan(offen + 5);
    expect(w.routeLength(POINTS['p:start'], ziel, zustand())).toBeCloseTo(offen, 9);
  });
});

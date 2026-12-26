/**
 * Welt · Bewegung: Kollision, Gleiten, Türen, Bodenhöhe, Treppen, ungültige Ausgangslagen, Leistung.
 */
import { describe, expect, it } from 'vitest';
import { createWorld } from '../src/world/world';
import { BLOCKERS, PLAYER_R, POINTS, STEP_DOWN, STEP_UP, SURFACES } from '../src/world/layout';
import { STEP, type GameState, type Vec3 } from '../src/domain/types';
import { doorOpen } from '../src/domain/tueren';
import { BODY_HI, BODY_LO } from '../src/world/kollision';
import { zustand } from './world-hilfe';

const w = createWorld();
const SPRINT = 4.2 * STEP;   // 0,14 m je Logikschritt

/** Steht die Figur frei (kein Quader im Körperbereich näher als der Radius)? Geschlossene Türen zählen als Wand. */
function frei(p: Vec3, s: GameState): boolean {
  for (const b of BLOCKERS) {
    if (b.kind === 'tuer' && b.door && doorOpen(s, b.door)) continue;
    if (!(p.y + BODY_LO < b.y1 && p.y + BODY_HI > b.y0)) continue;
    const dx = Math.max(b.x0 - p.x, 0, p.x - b.x1);
    const dz = Math.max(b.z0 - p.z, 0, p.z - b.z1);
    if (Math.hypot(dx, dz) < PLAYER_R - 1e-4) return false;
  }
  return true;
}
/** Liegt der Punkt genau auf einer begehbaren Fläche? */
function aufBoden(p: Vec3): boolean {
  const y = w.groundAt(p.x, p.z, p.y);
  return y !== null && Math.abs(y - p.y) < 1e-6;
}
const gueltig = (p: Vec3, s: GameState) => [p.x, p.y, p.z].every(Number.isFinite) && frei(p, s) && aufBoden(p);

/** n Logikschritte in eine Richtung drücken. */
function druecke(p: Vec3, dx: number, dz: number, n: number, s: GameState): Vec3 {
  for (let i = 0; i < n; i++) p = w.move(p, dx, dz, s);
  return p;
}

describe('Bewegung · Wände und Gleiten', () => {
  const s = zustand();

  it('läuft frei über den Gehweg und bleibt auf Bodenhöhe', () => {
    const p = druecke({ ...POINTS['p:start'] }, SPRINT, 0, 30, s);
    expect(p.x).toBeCloseTo(4 + 30 * SPRINT, 6);
    expect(p.z).toBeCloseTo(4, 9);
    expect(p.y).toBe(0);
  });

  it('hält vor der Hauswand genau im Abstand des Radius', () => {
    // Fassade Nachbarhaus C: Wand bei Z = 0 ± 0,15
    const p = druecke({ x: 16, y: 0, z: 2 }, 0, -SPRINT, 60, s);
    expect(p.z).toBeCloseTo(0.15 + PLAYER_R, 5);
    expect(p.x).toBeCloseTo(16, 9);
  });

  it('gleitet bei schrägem Druck an der Wand entlang, ohne Tempo quer zur Wand', () => {
    const a = druecke({ x: 16, y: 0, z: 2 }, 0, -SPRINT, 60, s);
    const d = SPRINT / Math.SQRT2;
    const b = druecke(a, d, -d, 20, s);
    expect(b.z).toBeCloseTo(a.z, 5);
    expect(b.x - a.x).toBeCloseTo(20 * d, 4);
  });

  it('steht in einer Innenecke still (kein Zittern)', () => {
    // Südostecke der Dachwohnung: Ostwand X = 8 − 0,15, Südwand Z = −3 − 0,15
    const so = zustand({ dachOffen: true });
    const d = SPRINT / Math.SQRT2;
    let p = druecke({ x: 7.0, y: 9, z: -4.0 }, d, d, 40, so);
    expect(p.x).toBeCloseTo(7.85 - PLAYER_R, 5);
    expect(p.z).toBeCloseTo(-3.15 - PLAYER_R, 5);
    const ruhe = { ...p };
    for (let i = 0; i < 60; i++) {
      p = w.move(p, d, d, so);
      expect(Math.hypot(p.x - ruhe.x, p.z - ruhe.z)).toBeLessThan(1e-6);
      expect(gueltig(p, so)).toBe(true);
    }
  });

  it('kommt aus der Ecke wieder heraus', () => {
    const so = zustand({ dachOffen: true });
    const d = SPRINT / Math.SQRT2;
    const ecke = druecke({ x: 7.0, y: 9, z: -4.0 }, d, d, 40, so);
    const p = druecke(ecke, -SPRINT, 0, 10, so);
    expect(ecke.x - p.x).toBeCloseTo(10 * SPRINT, 5);
  });

  it('umrundet eine Außenecke weich (Theke im Laden)', () => {
    // Theke Kopf: X 0,9 … 2,9, Z −4,6 … −4,0. Von Süden schräg gegen die Südostecke drücken.
    const sl = zustand({ zone: 'laden' });
    let p: Vec3 = { x: 3.1, y: 0, z: -3.2 };
    let weg = 0;
    for (let i = 0; i < 30; i++) {
      const n = w.move(p, -0.01, -SPRINT, sl);
      expect(gueltig(n, sl)).toBe(true);
      weg += Math.hypot(n.x - p.x, n.z - p.z);
      p = n;
    }
    // Die Figur ist an der Ecke vorbei nach Norden gekommen (an der langen Theke entlang), nicht hängen geblieben
    expect(p.z).toBeLessThan(-6);
    expect(p.x).toBeGreaterThanOrEqual(2.9 + PLAYER_R - 1e-4);
    expect(weg).toBeGreaterThan(2.8);
  });

  it('niedrige Möbel sperren, Stürze über offenen Türen nicht', () => {
    // Bank vor dem Laden (0,5 m hoch) sperrt, weil sie über Fuß + 0,3 reicht
    const b = druecke({ x: 6.3, y: 0, z: 2 }, 0, -SPRINT, 30, s);
    expect(b.z).toBeCloseTo(0.8 + PLAYER_R, 5);
    // Haustür: Sturz beginnt bei 2,2 m – darunter geht es hindurch
    const t = druecke({ x: 10, y: 0, z: 2 }, 0, -SPRINT, 20, s);
    expect(t.z).toBeLessThan(-0.5);
    expect(w.zoneAt(t)).toBe('treppenhaus');
  });
});

describe('Bewegung · kein Tunneln', () => {
  const s = zustand({ dachOffen: true });

  it('Sprint gegen jede Wandseite der Wohnung bleibt innen', () => {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const l = Math.hypot(dx, dz);
      const p = druecke({ x: 4.0, y: 9, z: -5.0 }, (dx / l) * SPRINT, (dz / l) * SPRINT, 120, s);
      expect(gueltig(p, s)).toBe(true);
      // Die offene Wohnungstür (Ostwand) ist der einzige Ausgang
      expect(['wohnung', 'treppenhaus']).toContain(w.zoneAt(p));
      if (w.zoneAt(p) === 'treppenhaus') expect(Math.abs(p.y - 9)).toBeLessThan(1e-6);
    }
  });

  it('ein einzelner Riesenschritt wird unterteilt und endet vor der Wand', () => {
    const zu = zustand();
    // 5 m nach Norden gegen die Fassade (0,3 m dick)
    const a = w.move({ x: 16, y: 0, z: 2 }, 0, -5, zu);
    expect(a.z).toBeCloseTo(0.15 + PLAYER_R, 5);
    // 500 m: wird gekürzt, bleibt gültig und in der Welt
    const b = w.move({ x: 4, y: 0, z: 4 }, 500, -300, zu);
    expect(gueltig(b, zu)).toBe(true);
    expect(b.x).toBeLessThan(30);
  });

  it('die 5 cm dünne Treppenwange hält auch bei Sprint und großen Schritten', () => {
    // Lauf 1 (X 10,65 … 11,85) und Lauf 2 (X 9,45 … 10,6) liegen nebeneinander, getrennt durch die Wange bei X 10,6 … 10,65
    for (const schritt of [SPRINT, 0.5, 2.5]) {
      let p: Vec3 = { x: 11.25, y: w.groundAt(11.25, -4.9, 1.4)!, z: -4.9 };
      for (let i = 0; i < 20; i++) p = w.move(p, -schritt, 0, s);
      expect(p.x).toBeGreaterThanOrEqual(10.65 + PLAYER_R - 1e-4);
      expect(gueltig(p, s)).toBe(true);
    }
  });

  it('Zufallslauf mit Sprint und Sprüngen: immer gültig, nie NaN, nie in einer Wand', () => {
    let seed = 12345;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const starts: Vec3[] = [
      POINTS['p:start'], { x: 4, y: 0, z: -6 }, { x: -1.5, y: 0, z: -6 }, { x: 4, y: 0, z: -15 },
      { x: 10, y: 0, z: -1.3 }, { x: 10, y: 9, z: -1.4 }, { x: 4.4, y: 9, z: -5 }, { x: 10.5, y: 4.5, z: -6.5 },
    ];
    const st = zustand({ dachOffen: true });
    for (const start of starts) {
      let p = { ...start };
      let w0 = rnd() * Math.PI * 2;
      for (let i = 0; i < 1500; i++) {
        if (i % 25 === 0) w0 = rnd() * Math.PI * 2;
        const len = i % 97 === 0 ? 1 + rnd() * 4 : SPRINT;
        const n = w.move(p, Math.sin(w0) * len, -Math.cos(w0) * len, st);
        if (!gueltig(n, st)) throw new Error(`ungültig nach Schritt ${i} von ${JSON.stringify(p)} → ${JSON.stringify(n)}`);
        // Höhe ändert sich je Aufruf nur so weit, wie eine Rampe es hergibt (kein Sprung zwischen Etagen)
        expect(Math.abs(n.y - p.y)).toBeLessThanOrEqual(len * 0.63 + 1e-6);
        st.player.pos = n; st.player.zone = w.zoneAt(n);
        p = n;
      }
    }
  });
});

describe('Bewegung · Türen', () => {
  it('geschlossene Wohnungstür sperrt, offene nicht', () => {
    const zu = zustand();
    const a = druecke({ x: 8.8, y: 9, z: -5 }, -SPRINT, 0, 30, zu);
    expect(a.x).toBeCloseTo(8.15 + PLAYER_R, 5);
    expect(w.zoneAt(a)).toBe('treppenhaus');
    const offen = zustand({ dachOffen: true });
    const b = druecke({ x: 8.8, y: 9, z: -5 }, -SPRINT, 0, 30, offen);
    expect(b.x).toBeLessThan(7.5);
    expect(w.zoneAt(b)).toBe('wohnung');
  });

  it('während Mo klopft (m03.tuer), ist die Wohnungstür von innen zu', () => {
    const s = zustand({ dachOffen: true, step: 'm03.tuer', zone: 'wohnung' });
    const p = druecke({ x: 6.5, y: 9, z: -5 }, SPRINT, 0, 30, s);
    expect(p.x).toBeCloseTo(7.85 - PLAYER_R, 5);
    expect(w.doorOpen('tuer:dach', s)).toBe(false);
  });

  it('Ladentür ist um 03:00 von außen zu und um 17:20 offen', () => {
    const nachts = zustand({ minute: 180 });
    const a = druecke({ x: 4, y: 0, z: 2 }, 0, -SPRINT, 30, nachts);
    expect(a.z).toBeCloseTo(0.15 + PLAYER_R, 5);
    const abends = zustand();
    const b = druecke({ x: 4, y: 0, z: 2 }, 0, -SPRINT, 30, abends);
    expect(b.z).toBeLessThan(-1);
  });

  it('von innen kommt man bei geschlossenem Laden hinaus – und klemmt in der zufallenden Tür nicht fest', () => {
    const s = zustand({ minute: 180, zone: 'laden', pos: { x: 4, y: 0, z: -1.2 } });
    let p = { ...s.player.pos };
    for (let i = 0; i < 40; i++) {
      p = w.move(p, 0, SPRINT, s);
      s.player.pos = p; s.player.zone = w.zoneAt(p);   // wie die Simulation: Zone nach jedem Schritt
      expect(gueltig(p, zustand({ minute: 17 * 60 }))).toBe(true);
    }
    expect(p.z).toBeGreaterThan(1.5);
    expect(s.player.zone).toBe('strasse');
    // Draußen angekommen ist die Tür wirklich zu
    const zurueck = druecke(p, 0, -SPRINT, 40, s);
    expect(zurueck.z).toBeCloseTo(0.15 + PLAYER_R, 5);
  });
});

describe('Bewegung · Bodenhöhe', () => {
  const s = zustand();

  it('Rampe steigt linear: Lauf 1 im Erdgeschoss', () => {
    expect(w.groundAt(11.25, -2.6, 0)).toBeCloseTo(0, 9);
    expect(w.groundAt(11.25, -3.8, 0.7)).toBeCloseTo(0.75, 9);
    expect(w.groundAt(11.25, -5.0, 1.5)).toBeCloseTo(1.5, 9);
  });

  it('bei Flächen übereinander gilt die zur Höhe nächste', () => {
    for (const g of [0, 1, 2, 3]) expect(w.groundAt(10, -1.3, g * 3 + 0.2)).toBe(g * 3);
    expect(w.groundAt(10.5, -6.5, 4.4)).toBe(4.5);
    expect(w.groundAt(10.5, -6.5, 7.9)).toBe(7.5);
  });

  it('außerhalb aller Flächen gibt es keinen Boden', () => {
    expect(w.groundAt(4, -25, 0)).toBeNull();      // Werkstatt
    expect(w.groundAt(40, 4, 0)).toBeNull();       // hinter dem Bauzaun
    expect(w.groundAt(4, 20, 0)).toBeNull();       // Hafenbecken
    expect(w.groundAt(4, -5, 0)).toBe(0);          // Laden
    expect(w.groundAt(4, -5, 4.5)).toBeNull();     // zwischen Laden und Dachwohnung liegt nichts Begehbares
  });

  it('niemand fällt aus der Welt: an der Kante ohne Fläche ist Schluss', () => {
    // Podest im ersten Halbgeschoss (Y 1,5): westlich davon liegt die Galerie 1,5 m tiefer bzw. höher – kein Schritt
    let p: Vec3 = { x: 10.0, y: 1.5, z: -6.5 };
    p = druecke(p, -SPRINT, 0, 40, s);
    expect(p.y).toBe(1.5);
    expect(p.x).toBeGreaterThanOrEqual(9.4 - 1e-6);
    expect(gueltig(p, s)).toBe(true);
  });

  it('Stufenregel im Bauplan: jede Kante zwischen berührenden Flächen ist entweder begehbar oder ein echter Absatz', () => {
    // Zwischen zwei Flächen, die sich im Grundriss berühren, gibt es keinen Höhensprung im Zwischenbereich
    // (höher als STEP_UP, aber niedriger als ein Halbgeschoss) – sonst bliebe die Figur an einer unsichtbaren Kante hängen.
    const yAt = (f: typeof SURFACES[number], z: number) => {
      if (!f.ramp) return f.y;
      const t = Math.min(1, Math.max(0, (z - f.ramp.zA) / (f.ramp.zB - f.ramp.zA)));
      return f.ramp.yA + (f.ramp.yB - f.ramp.yA) * t;
    };
    let geprueft = 0;
    for (const a of SURFACES) for (const b of SURFACES) {
      if (a === b) continue;
      const x0 = Math.max(a.x0, b.x0); const x1 = Math.min(a.x1, b.x1);
      const z0 = Math.max(a.z0, b.z0); const z1 = Math.min(a.z1, b.z1);
      if (x0 > x1 || z0 > z1) continue;
      for (const z of [z0, (z0 + z1) / 2, z1]) {
        const d = Math.abs(yAt(a, z) - yAt(b, z));
        geprueft++;
        expect(d <= 1e-9 || d >= 1.4, `${a.id} / ${b.id} bei z ${z}: Sprung ${d}`).toBe(true);
      }
    }
    expect(geprueft).toBeGreaterThan(50);
    expect(STEP_UP).toBeLessThan(1.4);
    expect(STEP_DOWN).toBeLessThan(1.4);
  });
});

describe('Bewegung · ungültige Ausgangslage', () => {
  const s = zustand({ zone: 'laden' });

  it('aus einem Möbel heraus zur nächsten freien Stelle', () => {
    const p = w.move({ x: 2.5, y: 0, z: -6.0 }, 0, 0, s);   // mitten in der langen Theke
    expect(gueltig(p, s)).toBe(true);
    expect(Math.hypot(p.x - 2.5, p.z + 6)).toBeLessThan(1.0);
  });

  it('aus einer Wand heraus, ohne die Etage zu wechseln', () => {
    const so = zustand({ dachOffen: true });
    const p = w.move({ x: 4, y: 9, z: -7.0 }, 0, 0, so);     // in der Nordwand der Wohnung
    expect(gueltig(p, so)).toBe(true);
    expect(p.y).toBe(9);
    expect(w.zoneAt(p)).toBe('wohnung');
  });

  it('von außerhalb der Welt und mit kaputten Zahlen zurück auf gültigen Boden', () => {
    const fern = w.move({ x: 200, y: 0, z: 200 }, 0.1, 0, s);
    expect(gueltig(fern, s)).toBe(true);
    for (const kaputt of [{ x: NaN, y: 0, z: 0 }, { x: 4, y: Infinity, z: 4 }, { x: 4, y: 0, z: -Infinity }]) {
      expect(gueltig(w.move(kaputt, 0.1, 0.1, s), s)).toBe(true);
    }
    const p = w.move({ x: 4, y: 0, z: 4 }, NaN, Infinity, s);
    expect(p).toEqual({ x: 4, y: 0, z: 4 });
  });

  it('falsche Höhe im Spielstand: die Figur landet auf der nächsten Fläche', () => {
    const p = w.move({ x: 4.4, y: 8.2, z: -5 }, 0, 0, zustand({ dachOffen: true }));
    expect(p.y).toBe(9);
    expect(p.x).toBeCloseTo(4.4, 6);
  });
});

describe('Bewegung · Personen', () => {
  it('Benno steht im Weg: die Figur läuft nicht durch ihn hindurch', () => {
    const s = zustand({ step: 'm06.hof' });
    const b = POINTS['n:benno'];
    const p = druecke({ x: b.x, y: 0, z: b.z + 2 }, 0, -SPRINT, 40, s);
    expect(Math.max(Math.abs(p.x - b.x), Math.abs(p.z - b.z))).toBeGreaterThanOrEqual(0.2 + PLAYER_R - 1e-4);
    // nah genug für die Übergabe (≤ 1,6 m)
    expect(Math.hypot(p.x - b.x, p.z - b.z)).toBeLessThan(1.6);
  });
});

describe('Bewegung · Leistung', () => {
  it('1000 Schritte in weniger als 50 ms', () => {
    const s = zustand({ dachOffen: true });
    let best = Infinity;
    for (let lauf = 0; lauf < 3; lauf++) {
      let p: Vec3 = { x: 4, y: 0, z: -6 };   // im Laden: Wände, Theke, Regale in der Nähe
      const t = performance.now();
      for (let i = 0; i < 1000; i++) p = w.move(p, SPRINT * Math.sin(i * 0.37), SPRINT * Math.cos(i * 0.37), s);
      best = Math.min(best, performance.now() - t);
      expect(gueltig(p, zustand({ zone: 'laden' }))).toBe(true);
    }
    expect(best).toBeLessThan(50);
  });
});

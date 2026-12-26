/** Figuren – reine Logik: Tempo → Clip-Gewichte, Schritt-Takt, Hüllkurven, Blick, Blinzeln, Sprechtakt. */
import { describe, expect, it } from 'vitest';
import {
  BASIS_CLIP, CLIP, GANG, GANG_DAUER, GANG_EIGEN, GESTEN, ankerAus, gangGewichte, glatt, huelle, naehern, normiere, schrittLaenge, taktRate,
  type GangGewichte,
} from '../src/render/figures/anim';
import { BLICK, BLINZEL_DAUER, blickErreichbar, blinzelPause, kieferWert, lidWert, richtungZuWinkel, silbe, teileBlick } from '../src/render/figures/blick';

const g = (): GangGewichte => ({ idle: 0, gehen: 0, trab: 0, sprint: 0 });
const summe = (w: GangGewichte): number => w.idle + w.gehen + w.trab + w.sprint;
const GRAD = Math.PI / 180;

describe('Tempo → Clip', () => {
  it('steht bei Tempo 0 und geht rein bei 1,6 m/s', () => {
    expect(gangGewichte(0, false, g())).toEqual({ idle: 1, gehen: 0, trab: 0, sprint: 0 });
    expect(gangGewichte(GANG.gehen, false, g())).toEqual({ idle: 0, gehen: 1, trab: 0, sprint: 0 });
    expect(gangGewichte(-3, false, g()).idle).toBe(1);
  });
  it('sprintet rein bei 4,2 m/s, ohne Sprint-Taste bleibt es beim Trab', () => {
    expect(gangGewichte(GANG.sprint, true, g()).sprint).toBeCloseTo(1, 6);
    expect(gangGewichte(GANG.sprint, false, g())).toEqual({ idle: 0, gehen: 0, trab: 1, sprint: 0 });
    expect(gangGewichte(GANG.trab, true, g()).trab).toBeCloseTo(1, 6);
  });
  it('Gewichte ergeben immer 1, höchstens zwei Clips mischen, Übergänge ohne Sprung', () => {
    let alt = gangGewichte(0, true, g());
    for (let v = 0; v <= 6; v += 0.02) {
      const w = gangGewichte(v, true, g());
      expect(summe(w)).toBeCloseTo(1, 6);
      expect([w.idle, w.gehen, w.trab, w.sprint].filter(x => x > 1e-6).length).toBeLessThanOrEqual(2);
      for (const k of ['idle', 'gehen', 'trab', 'sprint'] as const) expect(Math.abs(w[k] - alt[k])).toBeLessThan(0.12);
      alt = w;
    }
  });
  it('langsames Anlaufen mischt Stand und Gehen', () => {
    const w = gangGewichte(0.2, false, g());
    expect(w.idle).toBeGreaterThan(0.2); expect(w.gehen).toBeGreaterThan(0.2);
  });
});

describe('Schritt-Takt', () => {
  it('Eigentempo ergibt Eigentakt', () => {
    const e = { gehen: 1.6, trab: 2.9, sprint: 4.2 };
    expect(taktRate(1.6, gangGewichte(1.6, false, g()), e)).toBeCloseTo(1 / GANG_DAUER.gehen, 4);
    expect(taktRate(4.2, gangGewichte(4.2, true, g()), e)).toBeCloseTo(1 / GANG_DAUER.sprint, 4);
    expect(taktRate(GANG_EIGEN.gehen, gangGewichte(GANG_EIGEN.gehen, false, g()))).toBeCloseTo(1 / GANG_DAUER.gehen, 4);
  });
  it('Schrittlänge bleibt im reinen Gehen gleich (kein Rutschen)', () => {
    const eigen = { gehen: 1.3, trab: 2.6, sprint: 4.6 };
    const l1 = schrittLaenge(1.2, taktRate(1.2, gangGewichte(1.2, false, g()), eigen));
    const l2 = schrittLaenge(1.6, taktRate(1.6, gangGewichte(1.6, false, g()), eigen));
    expect(l1).toBeCloseTo(eigen.gehen * GANG_DAUER.gehen, 4);
    expect(l2).toBeCloseTo(l1, 4);
  });
  it('steht → kein Takt; Takt wächst mit dem Tempo; Grenzen halten', () => {
    expect(taktRate(0, gangGewichte(0, false, g()))).toBe(0);
    let alt = 0;
    const e = { gehen: 1.6, trab: 2.9, sprint: 4.2 };
    for (let v = 0.9; v <= 4.2; v += 0.1) { const r = taktRate(v, gangGewichte(v, true, g()), e); expect(r).toBeGreaterThanOrEqual(alt - 1e-9); alt = r; }
    expect(taktRate(20, gangGewichte(20, true, g()), e)).toBeCloseTo(1.6 / GANG_DAUER.sprint, 4);
  });
  it('Treppe: kürzere Schritte, große Figur: längere', () => {
    const w = gangGewichte(1.0, false, g());
    expect(taktRate(0.8, w, undefined, undefined, 1, 1)).toBeGreaterThan(taktRate(0.8, w));
    expect(taktRate(GANG_EIGEN.gehen, gangGewichte(0.83, false, g()), undefined, undefined, 1.08)).toBeLessThan(1 / GANG_DAUER.gehen);
  });
  it('gemessene Clips: bei 1,6 m/s und 4,2 m/s passt die Schrittlänge ohne Grenzwert (kein Rutschen)', () => {
    const a = ankerAus(GANG_EIGEN, { gehen: 0, trab: 0, sprint: 0 });
    expect(a.gehen).toBeLessThan(a.trab); expect(a.trab).toBeLessThan(a.sprint);
    for (const [v, sp] of [[0.6, false], [1.0, false], [1.6, false], [2.9, true], [4.2, true]] as const) {
      const w = gangGewichte(v, sp, g(), a); const b = w.gehen + w.trab + w.sprint;
      const vEigen = (w.gehen * GANG_EIGEN.gehen + w.trab * GANG_EIGEN.trab + w.sprint * GANG_EIGEN.sprint) / b;
      expect(v / vEigen, 'Tempo ' + v).toBeGreaterThan(0.5); expect(v / vEigen, 'Tempo ' + v).toBeLessThan(1.6);
    }
  });
});

describe('Überblenden', () => {
  it('Hüllkurve beginnt und endet bei 0 und hält 1 in der Mitte', () => {
    expect(huelle(0, 1.6, 0.25, 0.25)).toBe(0); expect(huelle(1.6, 1.6, 0.25, 0.25)).toBe(0);
    expect(huelle(0.8, 1.6, 0.25, 0.25)).toBe(1);
    expect(huelle(0.125, 1.6, 0.25, 0.25)).toBeCloseTo(0.5, 6);
    expect(huelle(1.6 - 0.125, 1.6, 0.25, 0.25)).toBeCloseTo(0.5, 6);
  });
  it('alle Gesten blenden in 150–250 ms ein und aus und passen in ihre Dauer', () => {
    for (const [name, d] of Object.entries(GESTEN)) {
      expect(d.ein, name).toBeGreaterThanOrEqual(0.15); expect(d.ein, name).toBeLessThanOrEqual(0.25);
      expect(d.aus, name).toBeGreaterThanOrEqual(0.15); expect(d.aus, name).toBeLessThanOrEqual(0.3);
      expect(d.dauer, name).toBeGreaterThan(d.ein + d.aus);
      if (d.clip) expect(CLIP[d.clip], name).toBeTruthy();
    }
    expect(GESTEN.uebergeben.r!.y).toBe(1.05); expect(GESTEN.uebergeben.l!.y).toBe(1.05);
  });
  it('jede Grundhaltung hat einen Clip; normiere bringt Summe 1', () => {
    for (const p of ['stehen', 'lehnen', 'koffer', 'pizza', 'sitzen', 'schlafen'] as const) expect(CLIP[BASIS_CLIP[p]]).toBeTruthy();
    const w = [0.2, 0.2, 0.1]; normiere(w); expect(w[0] + w[1] + w[2]).toBeCloseTo(1, 9);
    const n = [0, 0, 0]; normiere(n); expect(n).toEqual([1, 0, 0]);
  });
  it('naehern ist unabhängig von der Bildrate; glatt ist begrenzt', () => {
    let a = 0, b = 0;
    for (let i = 0; i < 30; i++) a = naehern(a, 1, 8, 1 / 30);
    for (let i = 0; i < 60; i++) b = naehern(b, 1, 8, 1 / 60);
    expect(a).toBeCloseTo(b, 6); expect(a).toBeCloseTo(1 - Math.exp(-8), 6);
    expect(glatt(-1)).toBe(0); expect(glatt(2)).toBe(1); expect(glatt(0.5)).toBe(0.5);
  });
});

describe('Blick', () => {
  const t = { halsGier: 0, halsNick: 0, kopfGier: 0, kopfNick: 0, augeGier: 0, augeNick: 0 };
  it('Richtung → Winkel', () => {
    const w = { gier: 0, nick: 0 };
    expect(richtungZuWinkel(0, 0, 1, w)).toEqual({ gier: 0, nick: 0 });
    expect(richtungZuWinkel(1, 0, 0, w).gier).toBeCloseTo(Math.PI / 2, 6);
    expect(richtungZuWinkel(0, 1, 1, w).nick).toBeCloseTo(Math.PI / 4, 6);
  });
  it('Hals 40 %, Kopf 60 %, Grenzen ±50°/±25°, Augen ±20°', () => {
    teileBlick(30 * GRAD, 10 * GRAD, 30 * GRAD, 10 * GRAD, t);
    expect(t.halsGier).toBeCloseTo(12 * GRAD, 6); expect(t.kopfGier).toBeCloseTo(18 * GRAD, 6);
    expect(t.halsNick).toBeCloseTo(4 * GRAD, 6); expect(t.augeGier).toBeCloseTo(0, 6);
    teileBlick(90 * GRAD, -60 * GRAD, 90 * GRAD, -60 * GRAD, t);
    expect(t.halsGier + t.kopfGier).toBeCloseTo(BLICK.kopfGier, 6);
    expect(t.halsNick + t.kopfNick).toBeCloseTo(-BLICK.kopfNick, 6);
    expect(t.augeGier).toBeCloseTo(BLICK.auge, 6); expect(t.augeNick).toBeCloseTo(-BLICK.auge, 6);
  });
  it('Augen sind zuerst am Ziel, solange der Kopf nachhinkt', () => {
    teileBlick(15 * GRAD, 0, 0, 0, t);
    expect(t.kopfGier).toBe(0); expect(t.augeGier).toBeCloseTo(15 * GRAD, 6);
  });
  it('Ziel im Rücken wird nicht verfolgt', () => { expect(blickErreichbar(100 * GRAD)).toBe(true); expect(blickErreichbar(-150 * GRAD)).toBe(false); });
});

describe('Mimik', () => {
  it('Blinzeln: Pause 2,5–6 s, Dauer 120 ms, Lid ganz zu', () => {
    expect(blinzelPause(0)).toBe(2.5); expect(blinzelPause(1)).toBe(6); expect(BLINZEL_DAUER).toBeCloseTo(0.12, 9);
    expect(lidWert(0)).toBe(0); expect(lidWert(0.06)).toBe(1); expect(lidWert(0.12)).toBe(0);
    for (let x = 0; x <= 0.12; x += 0.005) { expect(lidWert(x)).toBeGreaterThanOrEqual(0); expect(lidWert(x)).toBeLessThanOrEqual(1); }
  });
  it('Sprechtakt 4–6 Hz, unregelmäßig, mit Pausen', () => {
    const s = { dauer: 0, weite: 0 }; const dauern = new Set<number>();
    for (let i = 0; i < 50; i++) {
      silbe(i / 50, (i * 7 % 50) / 50, 0.5, s);
      expect(1 / s.dauer).toBeGreaterThanOrEqual(4 - 1e-9); expect(1 / s.dauer).toBeLessThanOrEqual(6 + 1e-9);
      expect(s.weite).toBeGreaterThanOrEqual(0.2); expect(s.weite).toBeLessThanOrEqual(0.8);
      dauern.add(Math.round(s.dauer * 1000));
      expect(kieferWert(0, s)).toBe(0); expect(kieferWert(s.dauer / 2, s)).toBeCloseTo(s.weite, 6); expect(kieferWert(s.dauer, s)).toBe(0);
    }
    expect(dauern.size).toBeGreaterThan(10);
    silbe(0.5, 0.5, 0.05, s); expect(s.weite).toBe(0); expect(kieferWert(s.dauer / 2, s)).toBe(0);
  });
});

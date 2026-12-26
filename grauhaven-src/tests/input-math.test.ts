/* Eingabe-Mathematik: Stick (Totzone, Sprint-Schwelle, Normierung), Tipp/Halten, Zonen, Zoom, Tasten (E1-EIN-01…05, 08). */
import { describe, expect, it } from 'vitest';
import {
  EIN, gradJePixel, inStickZone, istHalten, istTipp, normiere, ringMitte, sprintSchritt, stick, kreuzWert, tasteZuAbsicht, tastenRichtung,
  zoomAusRad, zoomAusSpreizen, type StickWert,
} from '../src/input/math';

const sw = (): StickWert => ({ x: 0, z: 0, staerke: 0, ausschlag: 0, kx: 0, ky: 0 });

describe('Stick', () => {
  it('Maße laut Baubuch: Ring 120, Knauf 48, Totzone 10', () => {
    expect(EIN.stick).toBe(120); expect(EIN.knauf).toBe(48); expect(EIN.totzone).toBe(10);
  });
  it('innerhalb der Totzone bewegt sich nichts', () => {
    const o = stick(7, -7, sw());
    expect(o.x).toBe(0); expect(o.z).toBe(0); expect(o.staerke).toBe(0);
    expect(stick(0, 0, sw()).staerke).toBe(0);
    expect(stick(10, 0, sw()).staerke).toBe(0);
  });
  it('gleich hinter der Totzone beginnt die Bewegung bei 0 (kein Sprung)', () => {
    const o = stick(11, 0, sw());
    expect(o.x).toBeGreaterThan(0); expect(o.x).toBeLessThan(0.05);
  });
  it('Finger nach oben = vorwärts (+z), nach rechts = +x', () => {
    const hoch = stick(0, -40, sw());
    expect(hoch.z).toBeGreaterThan(0); expect(hoch.x).toBeCloseTo(0);
    const rechts = stick(40, 0, sw());
    expect(rechts.x).toBeGreaterThan(0); expect(rechts.z).toBeCloseTo(0);
    const runter = stick(0, 40, sw());
    expect(runter.z).toBeLessThan(0);
  });
  it('Stärke wächst linear bis 1 am Ringrand und bleibt dahinter 1', () => {
    expect(stick(0, -35, sw()).staerke).toBeCloseTo(0.5);
    expect(stick(0, -60, sw()).staerke).toBeCloseTo(1);
    const weit = stick(300, -400, sw());
    expect(weit.staerke).toBeCloseTo(1);
    expect(Math.hypot(weit.x, weit.z)).toBeCloseTo(1);
    expect(weit.x).toBeCloseTo(0.6); expect(weit.z).toBeCloseTo(0.8);
  });
  it('die Länge ist in jeder Richtung höchstens 1', () => {
    for (let w = 0; w < 6.3; w += 0.2) for (const r of [5, 20, 59, 60, 61, 500]) {
      const o = stick(Math.cos(w) * r, Math.sin(w) * r, sw());
      expect(Math.hypot(o.x, o.z)).toBeLessThanOrEqual(1 + 1e-9);
    }
  });
  it('der Knauf bleibt auf dem Ring', () => {
    const o = stick(300, 0, sw());
    expect(o.kx).toBeCloseTo(60); expect(o.ky).toBeCloseTo(0);
    const n = stick(20, 30, sw());
    expect(n.kx).toBe(20); expect(n.ky).toBe(30);
  });
  it('Ausschlag ist der rohe Anteil am Radius', () => {
    expect(stick(54, 0, sw()).ausschlag).toBeCloseTo(0.9);
    expect(stick(0, 200, sw()).ausschlag).toBe(1);
  });
});

describe('Sprint', () => {
  it('erst ab 90 % Ausschlag und erst nach 180 ms', () => {
    const st = { seit: -1, an: false };
    expect(sprintSchritt(st, 0.89, 0)).toBe(false);
    expect(sprintSchritt(st, 0.89, 500)).toBe(false);
    expect(sprintSchritt(st, 0.95, 1000)).toBe(false);
    expect(sprintSchritt(st, 0.95, 1179)).toBe(false);
    expect(sprintSchritt(st, 0.95, 1180)).toBe(true);
  });
  it('kurzes Zucken über die Schwelle löst nichts aus', () => {
    const st = { seit: -1, an: false };
    sprintSchritt(st, 1, 0);
    expect(sprintSchritt(st, 0.5, 100)).toBe(false);
    expect(sprintSchritt(st, 1, 150)).toBe(false);
    expect(sprintSchritt(st, 1, 300)).toBe(false);    // Zeit zählt neu ab 150
    expect(sprintSchritt(st, 1, 330)).toBe(true);
  });
  it('bleibt zwischen 80 % und 90 % an und fällt erst unter 80 % ab', () => {
    const st = { seit: -1, an: false };
    sprintSchritt(st, 1, 0); sprintSchritt(st, 1, 200);
    expect(sprintSchritt(st, 0.85, 300)).toBe(true);
    expect(sprintSchritt(st, 0.79, 400)).toBe(false);
    expect(sprintSchritt(st, 0.85, 500)).toBe(false);
  });
});

describe('Tipp und Halten', () => {
  it('Tipp: kürzer als 240 ms und weniger als 9 px', () => {
    expect(istTipp(100, 3)).toBe(true);
    expect(istTipp(239, 8.9)).toBe(true);
    expect(istTipp(240, 0)).toBe(false);
    expect(istTipp(100, 9)).toBe(false);
  });
  it('Halten: ab 450 ms ohne Bewegung', () => {
    expect(istHalten(449, 0)).toBe(false);
    expect(istHalten(450, 0)).toBe(true);
    expect(istHalten(900, 12)).toBe(false);
  });
});

describe('Bildschirm-Zonen', () => {
  it('Hochformat: linke Hälfte unterhalb von 40 % der Höhe', () => {
    expect(inStickZone(100, 600, 390, 844)).toBe(true);
    expect(inStickZone(194, 340, 390, 844)).toBe(true);
    expect(inStickZone(196, 600, 390, 844)).toBe(false);   // rechte Hälfte
    expect(inStickZone(100, 300, 390, 844)).toBe(false);   // zu weit oben
  });
  it('Querformat: linke Hälfte unterhalb von 25 % der Höhe', () => {
    expect(inStickZone(200, 200, 844, 390)).toBe(true);
    expect(inStickZone(200, 80, 844, 390)).toBe(false);
    expect(inStickZone(500, 300, 844, 390)).toBe(false);
  });
  it('die Ringmitte sitzt am Aufsetzpunkt und bleibt nur am äußersten Rand 44 px im Bild', () => {
    expect(ringMitte(120, 390)).toBe(120);
    expect(ringMitte(50, 390)).toBe(50);
    expect(ringMitte(5, 390)).toBe(44);
    expect(ringMitte(840, 844)).toBe(800);
    expect(ringMitte(10, 60)).toBe(30);
  });
});

describe('Blick und Zoom', () => {
  it('0,22° je Pixel auf dem Handy in beiden Formaten', () => {
    expect(gradJePixel(390, 844)).toBeCloseTo(0.22);
    expect(gradJePixel(844, 390)).toBeCloseTo(0.22);
    expect(gradJePixel(0, 0)).toBeCloseTo(0.22);
  });
  it('auf großen Flächen weniger, aber nie unter 60 %', () => {
    const g = gradJePixel(1024, 768);
    expect(g).toBeLessThan(0.22); expect(g).toBeGreaterThan(0.12);
    expect(gradJePixel(3840, 2160)).toBeCloseTo(0.132);
  });
  it('Finger spreizen holt die Kamera heran, zusammenführen schiebt sie weg', () => {
    expect(zoomAusSpreizen(100, 200)).toBeLessThan(0);
    expect(zoomAusSpreizen(200, 100)).toBeGreaterThan(0);
    // 200 px Weg reichen für den ganzen Bereich 1,3 … 3,6 m
    expect(Math.abs(zoomAusSpreizen(0, 200))).toBeCloseTo(2.3);
  });
  it('Mausrad: je Raste 0,25 m, unabhängig von der Größe des Werts', () => {
    expect(zoomAusRad(100)).toBe(0.25);
    expect(zoomAusRad(3)).toBe(0.25);
    expect(zoomAusRad(-120)).toBe(-0.25);
    expect(zoomAusRad(0)).toBe(0);
  });
});

describe('Tasten', () => {
  it('Richtung ist normiert, schräg nicht schneller', () => {
    const o = { x: 0, z: 0 };
    tastenRichtung(true, false, false, false, o); expect(o).toEqual({ x: 0, z: 1 });
    tastenRichtung(true, false, false, true, o); expect(Math.hypot(o.x, o.z)).toBeCloseTo(1);
    tastenRichtung(true, true, false, false, o); expect(o).toEqual({ x: 0, z: 0 });
    tastenRichtung(false, true, true, false, o); expect(o.x).toBeLessThan(0); expect(o.z).toBeLessThan(0);
  });
  it('normiere kürzt nur, was länger als 1 ist', () => {
    const lang = normiere({ x: 3, z: 4, sprint: false });
    expect(lang.x).toBeCloseTo(0.6); expect(lang.z).toBeCloseTo(0.8);
    expect(normiere({ x: 0.3, z: 0.2, sprint: true })).toEqual({ x: 0.3, z: 0.2, sprint: true });
  });
  it('Belegung: WASD/Pfeile, Umschalt, E/Leertaste, V/C, Tab/T, Esc, F1', () => {
    expect(tasteZuAbsicht('KeyW')).toBe('vor'); expect(tasteZuAbsicht('ArrowUp')).toBe('vor');
    expect(tasteZuAbsicht('KeyS')).toBe('zurueck'); expect(tasteZuAbsicht('ArrowDown')).toBe('zurueck');
    expect(tasteZuAbsicht('KeyA')).toBe('links'); expect(tasteZuAbsicht('ArrowLeft')).toBe('links');
    expect(tasteZuAbsicht('KeyD')).toBe('rechts'); expect(tasteZuAbsicht('ArrowRight')).toBe('rechts');
    expect(tasteZuAbsicht('ShiftLeft')).toBe('sprint'); expect(tasteZuAbsicht('ShiftRight')).toBe('sprint');
    expect(tasteZuAbsicht('KeyE')).toBe('action'); expect(tasteZuAbsicht('Space')).toBe('action');
    expect(tasteZuAbsicht('KeyV')).toBe('camera'); expect(tasteZuAbsicht('KeyC')).toBe('camera');
    expect(tasteZuAbsicht('Tab')).toBe('phone'); expect(tasteZuAbsicht('KeyT')).toBe('phone');
    expect(tasteZuAbsicht('Escape')).toBe('back'); expect(tasteZuAbsicht('F1')).toBe('manual');
    expect(tasteZuAbsicht('KeyQ')).toBeNull();
  });
  it('Steuerkreuz rastet auf acht Richtungen ein', () => {
    const o = sw();
    expect(kreuzWert(0, -5, o).staerke).toBe(0);
    kreuzWert(0, -40, o); expect([o.x, o.z]).toEqual([0, 1]);
    kreuzWert(40, 6, o); expect([o.x, o.z]).toEqual([1, 0]);
    kreuzWert(-30, 30, o); expect([o.x, o.z]).toEqual([-1, -1]);
    kreuzWert(4, 50, o); expect([o.x, o.z]).toEqual([0, -1]);
    expect(kreuzWert(0, -74, o).ausschlag).toBe(1);
  });
});

/* Kamera-Mathematik: Dämpfung, Winkel, Grenzen, Überblendung, Maße aus dem Baubuch (E1-KAM-01…03, E1-EIN-02). */
import { describe, expect, it } from 'vitest';
import {
  KAM, GESPRAECH, arbeitLage, begrenzeNeigung, begrenzeZoom, bildAnteil, daempfe, dauerFuer, eindrehen, folgeRate, gespraechLage,
  glatt, hFov, nicken, pitchVon, profil, richtung, sichtfeld, verlauf, wandAnteil, winkelDiff, wrapPi, yawVon, zuNah,
  type Lage, type Profil, type Verlauf,
} from '../src/camera/math';

const RAD = Math.PI / 180;
const lage = (): Lage => ({ pos: { x: 0, y: 0, z: 0 }, look: { x: 0, y: 0, z: 0 }, fov: 0 });

describe('Winkel', () => {
  it('wrapPi bringt jeden Winkel auf (−π, π]', () => {
    expect(wrapPi(0)).toBeCloseTo(0);
    expect(wrapPi(3 * Math.PI)).toBeCloseTo(Math.PI);
    expect(wrapPi(-3 * Math.PI)).toBeCloseTo(Math.PI);
    expect(wrapPi(2 * Math.PI + 0.3)).toBeCloseTo(0.3);
    expect(wrapPi(-0.3 - 4 * Math.PI)).toBeCloseTo(-0.3);
    for (let a = -20; a < 20; a += 0.37) { const w = wrapPi(a); expect(w).toBeGreaterThan(-Math.PI - 1e-9); expect(w).toBeLessThanOrEqual(Math.PI + 1e-9); }
  });
  it('winkelDiff nimmt den kürzesten Weg über die Naht', () => {
    expect(winkelDiff(170 * RAD, -170 * RAD)).toBeCloseTo(20 * RAD);
    expect(winkelDiff(-170 * RAD, 170 * RAD)).toBeCloseTo(-20 * RAD);
    expect(winkelDiff(0.2, 0.5)).toBeCloseTo(0.3);
  });
  it('yaw 0 schaut nach −Z, π/2 nach +X; yawVon und pitchVon kehren richtung um', () => {
    const v = { x: 0, y: 0, z: 0 };
    richtung(0, 0, v); expect(v.x).toBeCloseTo(0); expect(v.z).toBeCloseTo(-1);
    richtung(Math.PI / 2, 0, v); expect(v.x).toBeCloseTo(1); expect(v.z).toBeCloseTo(0);
    richtung(0.7, 0.4, v);
    expect(Math.hypot(v.x, v.y, v.z)).toBeCloseTo(1);
    expect(yawVon(v.x, v.z)).toBeCloseTo(0.7);
    expect(pitchVon(v.x, v.y, v.z)).toBeCloseTo(0.4);
  });
});

describe('Dämpfung', () => {
  it('nähert sich dem Ziel an, ohne je überzuschwingen', () => {
    for (const dt of [1 / 120, 1 / 60, 1 / 30, 0.1]) {
      const st = { x: 0, v: 0 };
      let vorher = 0;
      for (let t = 0; t < 2; t += dt) {
        const x = daempfe(st, 1, 0.25, dt);
        expect(x).toBeGreaterThanOrEqual(vorher - 1e-12);
        expect(x).toBeLessThanOrEqual(1 + 1e-12);
        vorher = x;
      }
      expect(st.x).toBeGreaterThan(0.999);
    }
  });
  it('bleibt auch bei einem Ruckler (dt = 1 s) stabil und unter dem Ziel', () => {
    const st = { x: 5, v: -40 };
    const x = daempfe(st, 0, 0.1, 1);
    expect(Number.isFinite(x)).toBe(true);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThan(5);
  });
  it('Zeit 0 springt sofort, dt 0 ändert nichts', () => {
    const st = { x: 2, v: 3 };
    expect(daempfe(st, 7, 0.5, 0)).toBe(2);
    expect(daempfe(st, 7, 0, 0.016)).toBe(7);
    expect(st.v).toBe(0);
  });
  it('ist bildratenunabhängig (60 und 30 Bilder je Sekunde landen nah beieinander)', () => {
    const a = { x: 0, v: 0 }, b = { x: 0, v: 0 };
    for (let i = 0; i < 12; i++) daempfe(a, 1, 0.3, 1 / 60);
    for (let i = 0; i < 6; i++) daempfe(b, 1, 0.3, 1 / 30);
    expect(Math.abs(a.x - b.x)).toBeLessThan(0.02);
  });
});

describe('Grenzen', () => {
  it('Neigung Schulter −65° bis +55°, Ich −70° bis +70°', () => {
    expect(begrenzeNeigung(-2, 0)).toBeCloseTo(-65 * RAD);
    expect(begrenzeNeigung(2, 0)).toBeCloseTo(55 * RAD);
    expect(begrenzeNeigung(-2, 1)).toBeCloseTo(-70 * RAD);
    expect(begrenzeNeigung(2, 1)).toBeCloseTo(70 * RAD);
    expect(begrenzeNeigung(0.3, 0.5)).toBeCloseTo(0.3);
    // halb überblendet liegen die Grenzen dazwischen
    expect(begrenzeNeigung(2, 0.5)).toBeCloseTo(62.5 * RAD);
  });
  it('Zoom 1,3 bis 3,6 m', () => {
    expect(begrenzeZoom(0)).toBe(1.3);
    expect(begrenzeZoom(9)).toBe(3.6);
    expect(begrenzeZoom(2.6)).toBe(2.6);
  });
  it('Figur wird unter 0,55 m ausgeblendet und erscheint erst ab 0,62 m wieder', () => {
    expect(zuNah(0.54, false)).toBe(true);
    expect(zuNah(0.56, false)).toBe(false);
    expect(zuNah(0.60, true)).toBe(true);
    expect(zuNah(0.63, true)).toBe(false);
  });
  it('Wand: hinein sofort, hinaus in 0,25 s', () => {
    expect(wandAnteil(1, 0.3, 0.016)).toBe(0.3);
    const eins = wandAnteil(0.3, 1, 0.05);
    expect(eins).toBeCloseTo(0.5);
    let w = 0;
    for (let i = 0; i < 16; i++) w = wandAnteil(w, 1, 1 / 60);
    expect(w).toBe(1);
    expect(wandAnteil(0.3, 0.6, 10)).toBe(0.6);
  });
});

describe('Maße der Schulteransicht (Baubuch Kapitel 3)', () => {
  const p: Profil = { hoehe: 0, abstand: 0, fov: 0 };
  it('Gehen 1,70 / 2,60 / 65°', () => {
    profil(2.6, 0, 0, 1.68, p);
    expect(p.hoehe).toBeCloseTo(1.70); expect(p.abstand).toBeCloseTo(2.60); expect(p.fov).toBeCloseTo(65);
  });
  it('Sprint 1,85 / 3,30 / 72°', () => {
    profil(2.6, 1, 0, 1.68, p);
    expect(p.hoehe).toBeCloseTo(1.85); expect(p.abstand).toBeCloseTo(3.30); expect(p.fov).toBeCloseTo(72);
  });
  it('Innenraum 1,60 / 1,65 / 68°, auch wenn gesprintet wird', () => {
    profil(2.6, 1, 1, 1.68, p);
    expect(p.hoehe).toBeCloseTo(1.60); expect(p.abstand).toBeCloseTo(1.65); expect(p.fov).toBeCloseTo(68);
  });
  it('Zoom wirkt außen direkt und innen im gleichen Verhältnis, aber begrenzt', () => {
    profil(1.3, 0, 0, 1.68, p); expect(p.abstand).toBeCloseTo(1.3);
    profil(3.6, 0, 0, 1.68, p); expect(p.abstand).toBeCloseTo(3.6);
    profil(3.6, 0, 1, 1.68, p); expect(p.abstand).toBeLessThanOrEqual(2.3 + 1e-9); expect(p.abstand).toBeGreaterThan(1.65);
    profil(1.3, 0, 1, 1.68, p); expect(p.abstand).toBeGreaterThanOrEqual(1.3 - 1e-9);
  });
  it('größere Figur hebt die Kamera um denselben Betrag', () => {
    profil(2.6, 0, 0, 1.78, p);
    expect(p.hoehe).toBeCloseTo(1.80);
  });
  it('feste Maße: Ich 1,68 / 70°, Gespräch 1,20 / 48°, Arbeit 1,45 / 0,65 / 55°, Schulterversatz 0,38', () => {
    expect(KAM.ich).toEqual({ auge: 1.68, fov: 70 });
    expect(KAM.gespraech).toEqual({ abstand: 1.20, fov: 48 });
    expect(KAM.arbeit).toEqual({ hoehe: 1.45, abstand: 0.65, fov: 55 });
    expect(KAM.schulter).toBe(0.38);
    expect(KAM.wahlSek).toBe(0.45);
  });
});

describe('Sichtfeld und Bildaufbau', () => {
  it('Hochformat behält das senkrechte Sichtfeld, Querformat begrenzt das waagrechte auf 95°', () => {
    expect(sichtfeld(65, 390 / 844)).toBe(65);
    const quer = sichtfeld(65, 844 / 390);
    expect(quer).toBeLessThan(65);
    expect(hFov(quer, 844 / 390) / RAD).toBeCloseTo(95, 4);
    // schmales Querformat: Baubuch-Wert bleibt
    expect(sichtfeld(65, 1.2)).toBe(65);
  });
  it('Hochformat: nach dem Eindrehen steht die Figur bei 36 % der Bildbreite', () => {
    const aspect = 390 / 844;
    const dreh = eindrehen(65, aspect, KAM.schulter, 2.6);
    expect(dreh).toBeGreaterThan(0);
    const links = Math.atan(KAM.schulter / 2.6) - dreh;
    expect(bildAnteil(links, 65, aspect)).toBeCloseTo(KAM.figurBei, 4);
  });
  it('Querformat braucht kein Eindrehen (Figur steht ohnehin weiter innen)', () => {
    const aspect = 844 / 390;
    expect(eindrehen(sichtfeld(65, aspect), aspect, KAM.schulter, 2.6)).toBe(0);
  });
  it('an engen Stellen (Wand zieht heran, Versatz schrumpft mit) dreht die Kamera nicht stärker ein', () => {
    const aspect = 390 / 844;
    const weit = eindrehen(65, aspect, KAM.schulter, 2.6), eng = eindrehen(65, aspect, KAM.schulter * 0.4, 2.6 * 0.4);
    expect(eng).toBeCloseTo(weit);
    expect(eindrehen(65, aspect, 0, 1)).toBe(0);
  });
});

describe('Nachführen und Nicken', () => {
  it('führt erst 1,2 s nach der letzten Blickgeste und nur beim Laufen nach', () => {
    expect(folgeRate(0, 1, 1.6, 1.19)).toBe(0);
    expect(folgeRate(0, 1, 0.1, 5)).toBe(0);
    expect(folgeRate(0, 1, 1.6, 5)).toBeGreaterThan(0);
    expect(folgeRate(0, -1, 1.6, 5)).toBeLessThan(0);
  });
  it('setzt weich ein und bleibt langsam (höchstens 0,8 rad/s)', () => {
    const frueh = folgeRate(0, Math.PI / 2, 1.6, 1.3), spaet = folgeRate(0, Math.PI / 2, 1.6, 3);
    expect(frueh).toBeGreaterThan(0); expect(frueh).toBeLessThan(spaet);
    expect(spaet).toBeLessThanOrEqual(KAM.folgeRate + 1e-9);
  });
  it('dreht nicht, wenn die Figur gerade von der Kamera weg oder auf sie zu läuft', () => {
    expect(folgeRate(0.4, 0.4, 1.6, 5)).toBeCloseTo(0);
    expect(Math.abs(folgeRate(0, Math.PI, 1.6, 5))).toBeLessThan(1e-9);
  });
  it('Kopfnicken: null im Stand, wenige Zentimeter beim Gehen', () => {
    expect(nicken(1, 0)).toBeCloseTo(0);
    let max = 0;
    for (let ph = 0; ph < 7; ph += 0.1) max = Math.max(max, Math.abs(nicken(ph, 1.6)));
    expect(max).toBeGreaterThan(0.015); expect(max).toBeLessThan(0.03);
    let maxS = 0;
    for (let ph = 0; ph < 7; ph += 0.1) maxS = Math.max(maxS, Math.abs(nicken(ph, 4.2)));
    expect(maxS).toBeLessThan(0.04);
  });
});

describe('Überblendung', () => {
  const v: Verlauf = { w: 0, blende: 0 };
  it('glatt: 0 → 1, monoton, Mitte 0,5, Steigung an den Enden nahe 0', () => {
    expect(glatt(0)).toBe(0); expect(glatt(1)).toBe(1); expect(glatt(0.5)).toBeCloseTo(0.5);
    expect(glatt(-3)).toBe(0); expect(glatt(3)).toBe(1);
    let vor = 0;
    for (let t = 0; t <= 1.0001; t += 0.02) { const g = glatt(t); expect(g).toBeGreaterThanOrEqual(vor); vor = g; }
    expect(glatt(0.02)).toBeLessThan(0.001);
    expect(1 - glatt(0.98)).toBeLessThan(0.001);
  });
  it('normale Fahrt: weich, ohne Blende', () => {
    verlauf(0, 0.45, false, v); expect(v.w).toBe(0); expect(v.blende).toBe(0);
    verlauf(0.225, 0.45, false, v); expect(v.w).toBeCloseTo(0.5); expect(v.blende).toBe(0);
    verlauf(0.45, 0.45, false, v); expect(v.w).toBe(1);
    verlauf(2, 0.45, false, v); expect(v.w).toBe(1);
  });
  it('weniger Bewegung: harter Schnitt in der Mitte mit kurzer Blende, Dauer höchstens 120 ms', () => {
    expect(dauerFuer(0.45, true)).toBeCloseTo(0.12);
    expect(dauerFuer(0.05, true)).toBeCloseTo(0.05);
    expect(dauerFuer(0.45, false)).toBeCloseTo(0.45);
    expect(dauerFuer(-1, false)).toBe(0);
    verlauf(0.02, 0.12, true, v); expect(v.w).toBe(0); expect(v.blende).toBeGreaterThan(0);
    verlauf(0.06, 0.12, true, v); expect(v.w).toBe(1); expect(v.blende).toBeCloseTo(1);
    verlauf(0.10, 0.12, true, v); expect(v.w).toBe(1); expect(v.blende).toBeLessThan(0.5);
    verlauf(0.12, 0.12, true, v); expect(v.w).toBe(1); expect(v.blende).toBe(0);
  });
  it('Dauer 0 ist sofort am Ziel', () => {
    verlauf(0, 0, false, v); expect(v.w).toBe(1);
  });
});

describe('Fokus-Lagen', () => {
  it('Gespräch in Ich-Wahl: aus den eigenen Augen auf das Gesicht, 48°', () => {
    const l = gespraechLage({ x: 0, y: 1.6, z: -1.5 }, { x: 0, y: 1.68, z: 0 }, 'ich', lage());
    expect(l.pos).toEqual({ x: 0, y: 1.68, z: 0 });
    expect(l.look).toEqual({ x: 0, y: 1.6, z: -1.5 });
    expect(l.fov).toBe(48);
  });
  it('Gespräch in Schulter-Wahl: Augenhöhe des Gegenübers, hinter der rechten Schulter, beide im Bild', () => {
    const gesicht = { x: 0, y: 1.6, z: -1.5 }, kopf = { x: 0, y: 1.68, z: 0 };
    const l = gespraechLage(gesicht, kopf, 'schulter', lage());
    expect(l.pos.y).toBeCloseTo(1.6);
    expect(l.pos.z).toBeCloseTo(GESPRAECH.hinten);         // hinter der eigenen Figur (Gegenüber steht bei −Z)
    expect(l.pos.x).toBeCloseTo(GESPRAECH.seite);          // rechts, wenn man zum Gegenüber schaut
    expect(Math.hypot(l.pos.x - gesicht.x, l.pos.z - gesicht.z)).toBeGreaterThanOrEqual(KAM.gespraech.abstand);
    // Hochformat 390 × 844: Gesicht frei zwischen Bildmitte und 72 %, eigener Kopf als Vordergrund im linken Viertel
    const blick = yawVon(l.look.x - l.pos.x, l.look.z - l.pos.z);
    const wG = winkelDiff(blick, yawVon(gesicht.x - l.pos.x, gesicht.z - l.pos.z));
    const wK = winkelDiff(blick, yawVon(kopf.x - l.pos.x, kopf.z - l.pos.z));
    const anteilG = bildAnteil(-wG, 48, 390 / 844);
    expect(anteilG).toBeGreaterThanOrEqual(0.5 - 1e-9); expect(anteilG).toBeLessThanOrEqual(GESPRAECH.gesichtBis + 1e-9);
    const rK = Math.asin(GESPRAECH.kopfRadius / Math.hypot(kopf.x - l.pos.x, kopf.z - l.pos.z));
    const kopfRechts = bildAnteil(-(wK + rK), 48, 390 / 844), kopfLinks = bildAnteil(-(wK - rK), 48, 390 / 844);
    expect(kopfRechts).toBeGreaterThan(0.05);              // der eigene Kopf ragt ins Bild …
    expect(kopfRechts).toBeLessThanOrEqual(0.36);          // … bleibt aber am linken Rand
    expect(kopfLinks).toBeLessThan(kopfRechts);
    expect(kopfRechts).toBeLessThan(anteilG - 0.15);       // und verdeckt das Gesicht nicht
  });
  it('Gespräch im Querformat: beide ganz im Bild, Gesicht nicht links der Mitte', () => {
    const gesicht = { x: 0, y: 1.6, z: -1.5 }, kopf = { x: 0, y: 1.68, z: 0 }, aspect = 844 / 390;
    const l = gespraechLage(gesicht, kopf, 'schulter', lage(), aspect);
    const fov = sichtfeld(48, aspect);
    const blick = yawVon(l.look.x - l.pos.x, l.look.z - l.pos.z);
    const wG = winkelDiff(blick, yawVon(gesicht.x - l.pos.x, gesicht.z - l.pos.z));
    const wK = winkelDiff(blick, yawVon(kopf.x - l.pos.x, kopf.z - l.pos.z));
    const anteilG = bildAnteil(-wG, fov, aspect), anteilK = bildAnteil(-wK, fov, aspect);
    expect(anteilG).toBeGreaterThanOrEqual(0.5 - 1e-9); expect(anteilG).toBeLessThanOrEqual(GESPRAECH.gesichtBis + 1e-9);
    expect(anteilK).toBeGreaterThan(0.1); expect(anteilK).toBeLessThan(anteilG - 0.1);
  });
  it('Gespräch aus jeder Richtung und Entfernung: Gesicht bleibt zwischen Mitte und 72 %', () => {
    for (let w = 0; w < 6.3; w += 0.7) for (const d of [0.5, 0.9, 1.4, 2.2, 3.5]) for (const aspect of [390 / 844, 1, 844 / 390]) {
      const kopf = { x: 3, y: 1.68, z: -2 }, gesicht = { x: 3 + Math.sin(w) * d, y: 1.55, z: -2 - Math.cos(w) * d };
      const l = gespraechLage(gesicht, kopf, 'schulter', lage(), aspect);
      const blick = yawVon(l.look.x - l.pos.x, l.look.z - l.pos.z);
      const wG = winkelDiff(blick, yawVon(gesicht.x - l.pos.x, gesicht.z - l.pos.z));
      const a = bildAnteil(-wG, sichtfeld(48, aspect), aspect);
      expect(a).toBeGreaterThanOrEqual(0.5 - 1e-6); expect(a).toBeLessThanOrEqual(GESPRAECH.gesichtBis + 1e-6);
      expect(Math.hypot(l.pos.x - gesicht.x, l.pos.z - gesicht.z)).toBeGreaterThanOrEqual(KAM.gespraech.abstand - 1e-9);
    }
  });
  it('Gespräch sehr nah: Kamera bleibt mindestens 1,20 m vom Gesicht entfernt', () => {
    const gesicht = { x: 2, y: 1.5, z: 3 }, kopf = { x: 2.2, y: 1.68, z: 3 };
    const l = gespraechLage(gesicht, kopf, 'schulter', lage());
    expect(Math.hypot(l.pos.x - gesicht.x, l.pos.z - gesicht.z)).toBeGreaterThanOrEqual(KAM.gespraech.abstand - 1e-9);
    for (const v of [l.pos.x, l.pos.z, l.look.x, l.look.z]) expect(Number.isFinite(v)).toBe(true);
  });
  it('Gespräch am selben Punkt liefert trotzdem endliche Werte', () => {
    const l = gespraechLage({ x: 1, y: 1.6, z: 1 }, { x: 1, y: 1.68, z: 1 }, 'schulter', lage());
    for (const v of [l.pos.x, l.pos.y, l.pos.z, l.look.x, l.look.y, l.look.z]) expect(Number.isFinite(v)).toBe(true);
  });
  it('Arbeit: 1,45 m hoch, 0,65 m vor dem Gegenstand auf der Seite der Figur, 55°', () => {
    const l = arbeitLage({ x: 4, y: 0.9, z: -2 }, { x: 4, y: 0, z: 0 }, lage());
    expect(l.pos.x).toBeCloseTo(4); expect(l.pos.y).toBeCloseTo(1.45); expect(l.pos.z).toBeCloseTo(-2 + 0.65);
    expect(l.look).toEqual({ x: 4, y: 0.9, z: -2 });
    expect(l.fov).toBe(55);
  });
});

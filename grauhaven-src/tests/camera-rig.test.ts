/* Kamera-Gestell mit echter Three-Kamera und einer Welt-Attrappe: Wahl, Fokus, Szenen-Einstellung, Wand, Sichtbarkeit. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createCameraRig, type RigFigur } from '../src/camera/rig';
import { KAM, eindrehen, sichtfeld } from '../src/camera/math';
import type { World } from '../src/app/contracts';
import type { GameState, Vec3 } from '../src/domain/types';

const RAD = Math.PI / 180;

/** Welt-Attrappe: nur die beiden Abfragen, die die Kamera stellt. `frei` = freier Anteil des Kamerastrahls. */
function welt(): { w: World; frei: number; rufe: number } {
  const o = { frei: 1, rufe: 0, w: null as unknown as World };
  o.w = {
    castCamera: (_a: Vec3, _b: Vec3, _r: number) => { o.rufe++; return o.frei; },
    groundAt: () => 0,
  } as unknown as World;
  return o;
}
function zustand(ruhig = false): GameState { return { settings: { wenigerBewegung: ruhig } } as unknown as GameState; }
function figur(o: Partial<RigFigur> = {}): RigFigur {
  return { pos: { x: 0, y: 0, z: 0 }, yaw: 0, speed: 0, sprint: false, innen: false, eye: 1.68, ...o };
}
function gestell(aspect = 390 / 844) {
  const cam = new THREE.PerspectiveCamera(60, aspect, 0.1, 500);
  const w = welt();
  const rig = createCameraRig(cam, w.w);
  return { cam, w, rig };
}
function laufe(rig: ReturnType<typeof createCameraRig>, sek: number, p: RigFigur, s: GameState, dt = 1 / 60): void {
  const n = Math.round(sek / dt);
  for (let i = 0; i < n; i++) rig.update(dt, p, s);
}
const vor = new THREE.Vector3();
function blick(cam: THREE.PerspectiveCamera): THREE.Vector3 { return vor.set(0, 0, -1).applyQuaternion(cam.quaternion); }

describe('Schulteransicht', () => {
  it('steht nach dem ersten Bild exakt nach Baubuch: 2,60 m hinter, 0,38 m rechts, 1,70 m hoch, 65°', () => {
    const { cam, rig } = gestell();
    rig.setYaw(0, 0);
    rig.update(1 / 60, figur(), zustand());
    expect(cam.position.x).toBeCloseTo(0.38, 5);
    expect(cam.position.y).toBeCloseTo(1.70, 5);
    expect(cam.position.z).toBeCloseTo(2.60, 5);
    expect(cam.fov).toBeCloseTo(65, 5);
    expect(rig.firstPerson).toBe(false);
    expect(rig.hideFigure).toBe(false);
    expect(rig.choice).toBe('schulter');
  });
  it('yaw π/2 schaut nach +X; moveYaw ist der Blick des Nutzers ohne das kleine Eindrehen', () => {
    const { cam, rig } = gestell();
    rig.setYaw(Math.PI / 2, 0);
    rig.update(1 / 60, figur(), zustand());
    expect(rig.moveYaw).toBeCloseTo(Math.PI / 2);
    const b = blick(cam);
    expect(b.x).toBeGreaterThan(0.95);
    // Kamera sitzt hinter der Figur (bei −X) und rechts davon (bei +Z)
    expect(cam.position.x).toBeCloseTo(-2.60, 4);
    expect(cam.position.z).toBeCloseTo(0.38, 4);
    // Eindrehen im Hochformat: wenige Grad nach links zur Figur
    const dreh = eindrehen(65, 390 / 844, KAM.schulter, 2.6);
    expect(Math.atan2(b.x, -b.z)).toBeCloseTo(Math.PI / 2 - dreh, 4);
  });
  it('Querformat: senkrechtes Sichtfeld wird verkleinert, kein Eindrehen', () => {
    const { cam, rig } = gestell(844 / 390);
    rig.setYaw(0, 0);
    rig.update(1 / 60, figur(), zustand());
    expect(cam.fov).toBeCloseTo(sichtfeld(65, 844 / 390), 5);
    expect(cam.fov).toBeLessThan(65);
    expect(blick(cam).x).toBeCloseTo(0, 5);
  });
  it('folgt der Figur weich und ohne Nachschwingen', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    p.pos = { x: 1, y: 0, z: 0 };
    let x = cam.position.x;
    rig.update(1 / 60, p, s);
    expect(cam.position.x).toBeGreaterThan(x);
    expect(cam.position.x).toBeLessThan(1.38 - 0.3);          // nicht sofort am Ziel
    for (let i = 0; i < 90; i++) {
      x = cam.position.x;
      rig.update(1 / 60, p, s);
      expect(cam.position.x).toBeGreaterThanOrEqual(x - 1e-9);   // nie zurück
      expect(cam.position.x).toBeLessThanOrEqual(1.38 + 1e-6);   // nie darüber hinaus
    }
    expect(cam.position.x).toBeCloseTo(1.38, 3);
  });
  it('ein weiter Sprung der Figur (Laden, Türwechsel) wird ohne Fahrt übernommen', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    p.pos = { x: 40, y: 3, z: -20 };
    rig.update(1 / 60, p, s);
    expect(cam.position.x).toBeCloseTo(40.38, 4);
    expect(cam.position.y).toBeCloseTo(4.70, 4);
  });
  it('Innenraum: engerer Abstand 1,65 m, Höhe 1,60 m, 68°', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur({ innen: true });
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    expect(cam.position.z).toBeCloseTo(1.65, 4);
    expect(cam.position.y).toBeCloseTo(1.60, 4);
    expect(cam.fov).toBeCloseTo(68, 4);
  });
  it('Sprint zieht weich auf 3,30 m / 72° auf; bei „Weniger Bewegung“ bleibt das Bild ruhig', () => {
    const a = gestell(), p = figur({ sprint: true, speed: 4.2 });
    a.rig.setYaw(0, 0);
    a.rig.update(1 / 60, p, zustand());
    expect(a.cam.fov).toBeLessThan(66);
    for (let i = 0; i < 240; i++) { a.rig.addLook(0.0001, 0); a.rig.update(1 / 60, p, zustand()); }
    expect(a.cam.fov).toBeCloseTo(72, 1);
    expect(a.cam.position.z).toBeCloseTo(3.30, 1);
    const b = gestell();
    b.rig.setYaw(0, 0);
    for (let i = 0; i < 240; i++) { b.rig.addLook(0.0001, 0); b.rig.update(1 / 60, p, zustand(true)); }
    expect(b.cam.fov).toBeCloseTo(65, 3);
  });
});

describe('Blick und Zoom', () => {
  it('addLook: rechts ziehen dreht nach rechts, nach unten ziehen neigt nach unten, Grenzen −65°/+55°', () => {
    const { rig } = gestell();
    rig.setYaw(0, 0);
    rig.update(1 / 60, figur(), zustand());
    rig.addLook(30, 0);
    expect(rig.moveYaw).toBeCloseTo(30 * RAD);
    rig.addLook(0, 10);
    expect(rig.pitch).toBeCloseTo(-10 * RAD);
    rig.addLook(0, 500);
    expect(rig.pitch).toBeCloseTo(-65 * RAD);
    rig.addLook(0, -500);
    expect(rig.pitch).toBeCloseTo(55 * RAD);
  });
  it('Zoom bleibt zwischen 1,3 und 3,6 m und wirkt nur in der Schulteransicht', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0, 0);
    rig.addZoom(-9);
    expect(rig.zoom).toBe(1.3);
    rig.addZoom(9);
    expect(rig.zoom).toBe(3.6);
    rig.update(1 / 60, p, s);
    expect(cam.position.z).toBeCloseTo(3.6, 4);
    rig.setChoice('ich', false);
    rig.addZoom(-1);
    expect(rig.zoom).toBe(3.6);
  });
  it('dreht sich nicht von selbst: im Stand und kurz nach einer Blickgeste bleibt der Blick stehen', () => {
    const { rig } = gestell();
    const s = zustand();
    rig.setYaw(0, 0);
    laufe(rig, 3, figur({ yaw: 1.5, speed: 0 }), s);
    expect(rig.moveYaw).toBe(0);
    rig.addLook(1, 0);
    const y = rig.moveYaw;
    laufe(rig, 1.1, figur({ yaw: 1.5, speed: 1.6 }), s);
    expect(rig.moveYaw).toBe(y);
  });
  it('führt beim Laufen nach 1,2 s langsam hinter die Figur nach', () => {
    const { rig } = gestell();
    const s = zustand(), p = figur({ yaw: Math.PI / 2, speed: 1.6 });
    rig.setYaw(0, 0);
    laufe(rig, 1.2, p, s);
    expect(rig.moveYaw).toBeCloseTo(0, 2);
    laufe(rig, 1.0, p, s);
    const nach1 = rig.moveYaw;
    expect(nach1).toBeGreaterThan(0.05);
    expect(nach1).toBeLessThan(0.9);                         // langsam: unter 0,8 rad je Sekunde
    laufe(rig, 8, p, s);
    expect(rig.moveYaw).toBeGreaterThan(nach1);
    expect(rig.moveYaw).toBeLessThanOrEqual(Math.PI / 2 + 1e-6);   // nicht über die Laufrichtung hinaus
  });
});

describe('Wände und Sichtbarkeit', () => {
  it('Wand zieht die Kamera sofort heran und lässt sie weich wieder hinaus', () => {
    const { cam, w, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    expect(w.rufe).toBeGreaterThan(0);
    w.frei = 0.5;
    rig.update(1 / 60, p, s);
    expect(cam.position.z).toBeCloseTo(1.30, 4);             // sofort
    w.frei = 1;
    rig.update(1 / 60, p, s);
    expect(cam.position.z).toBeLessThan(1.6);                // noch nicht draußen
    let z = cam.position.z;
    for (let i = 0; i < 20; i++) { rig.update(1 / 60, p, s); expect(cam.position.z).toBeGreaterThanOrEqual(z - 1e-9); z = cam.position.z; }
    expect(cam.position.z).toBeCloseTo(2.60, 4);
  });
  it('unter 0,55 m Abstand wird die Figur ausgeblendet und kommt ohne Flackern zurück', () => {
    const { w, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    expect(rig.hideFigure).toBe(false);
    w.frei = 0.1;
    rig.update(1 / 60, p, s);
    expect(rig.abstand).toBeLessThan(0.55);
    expect(rig.hideFigure).toBe(true);
    expect(rig.firstPerson).toBe(false);
    w.frei = 1;
    laufe(rig, 0.5, p, s);
    expect(rig.hideFigure).toBe(false);
  });
});

describe('Wahl der Ansicht', () => {
  it('Ich-Ansicht: Augenhöhe, 70°, Neigung ±70°, firstPerson', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur({ eye: 1.62 });
    rig.setYaw(0, 0);
    rig.setChoice('ich', false);
    rig.update(1 / 60, p, s);
    expect(rig.choice).toBe('ich');
    expect(rig.firstPerson).toBe(true);
    expect(rig.hideFigure).toBe(false);
    expect(cam.position.y).toBeCloseTo(1.62, 4);
    expect(Math.hypot(cam.position.x, cam.position.z)).toBeLessThan(0.1);
    expect(cam.fov).toBeCloseTo(70, 4);
    rig.addLook(0, -500); expect(rig.pitch).toBeCloseTo(70 * RAD);
    rig.addLook(0, 500); expect(rig.pitch).toBeCloseTo(-70 * RAD);
  });
  it('Kopfnicken beim Gehen, aus bei „Weniger Bewegung“', () => {
    const hub = (ruhig: boolean): number => {
      const { cam, rig } = gestell();
      const s = zustand(ruhig), p = figur({ speed: 1.6 });
      rig.setYaw(0, 0); rig.setChoice('ich', false);
      let lo = 9, hi = -9;
      for (let i = 0; i < 180; i++) { rig.update(1 / 60, p, s); if (i > 60) { lo = Math.min(lo, cam.position.y); hi = Math.max(hi, cam.position.y); } }
      return hi - lo;
    };
    expect(hub(false)).toBeGreaterThan(0.02);
    expect(hub(false)).toBeLessThan(0.06);
    expect(hub(true)).toBeLessThan(1e-6);
  });
  it('Umschalten dauert 450 ms, blendet Lage und Sichtfeld weich über, die Blickrichtung bleibt', () => {
    const { cam, rig } = gestell(844 / 390);                 // Querformat: kein Eindrehen → Blick exakt vergleichbar
    const s = zustand(), p = figur();
    rig.setYaw(0.6, -0.1);
    rig.update(1 / 60, p, s);
    const b0 = blick(cam).clone(), fov0 = cam.fov;
    rig.setChoice('ich', true);
    expect(rig.choice).toBe('ich');
    expect(rig.busy).toBe(true);
    let d = Math.hypot(cam.position.x, cam.position.z);
    laufe(rig, 0.225, p, s);
    const mitte = Math.hypot(cam.position.x, cam.position.z);
    expect(mitte).toBeLessThan(d); expect(mitte).toBeGreaterThan(0.3);
    expect(cam.fov).toBeCloseTo(fov0, 5);                   // Querformat: beide Ansichten liegen an der 95°-Grenze
    expect(blick(cam).distanceTo(b0)).toBeLessThan(1e-6);
    expect(rig.busy).toBe(true);
    d = mitte;
    laufe(rig, 0.24, p, s);
    expect(rig.busy).toBe(false);
    expect(rig.firstPerson).toBe(true);
    expect(Math.hypot(cam.position.x, cam.position.z)).toBeLessThan(0.1);
    expect(blick(cam).distanceTo(b0)).toBeLessThan(1e-6);
    expect(rig.moveYaw).toBeCloseTo(0.6);
  });
  it('Hochformat: das Sichtfeld blendet beim Umschalten von 65° nach 70° über, zurück genauso', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    rig.setChoice('ich', true);
    laufe(rig, 0.225, p, s);
    expect(cam.fov).toBeGreaterThan(66); expect(cam.fov).toBeLessThan(69);
    laufe(rig, 0.3, p, s);
    expect(cam.fov).toBeCloseTo(70, 4);
    rig.setChoice('schulter', true);
    laufe(rig, 0.5, p, s);
    expect(rig.busy).toBe(false);
    expect(rig.firstPerson).toBe(false);
    expect(cam.fov).toBeCloseTo(65, 4);
    expect(cam.position.z).toBeCloseTo(2.60, 4);
  });
  it('„Weniger Bewegung“: harter Schnitt mit kurzer Blende, fertig nach höchstens 120 ms', () => {
    const { cam, rig } = gestell();
    const s = zustand(true), p = figur();
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    rig.setChoice('ich', true);
    rig.update(0.03, p, s);
    expect(cam.position.z).toBeCloseTo(2.60, 3);             // noch die alte Lage, keine Fahrt
    expect(rig.blende).toBeGreaterThan(0);
    laufe(rig, 0.1, p, s, 0.01);
    expect(rig.busy).toBe(false);
    expect(rig.blende).toBe(0);
    expect(rig.firstPerson).toBe(true);
  });
});

describe('Fokus', () => {
  const gesicht = { x: 0, y: 1.6, z: -1.4 };
  it('Gespräch (Schulter): seitlich versetzt auf Augenhöhe des Gegenübers, 48°, danach exakt zurück', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0.2, -0.1); rig.addZoom(0.4);
    rig.update(1 / 60, p, s);
    const pos0 = cam.position.clone(), q0 = cam.quaternion.clone(), fov0 = cam.fov;
    rig.focus({ kind: 'gespraech', look: gesicht });
    expect(rig.busy).toBe(true);
    laufe(rig, 0.6, p, s);
    expect(rig.busy).toBe(false);
    expect(cam.position.y).toBeCloseTo(1.6, 4);
    expect(cam.position.x).toBeGreaterThan(0.2);             // rechts neben der eigenen Figur
    expect(cam.position.z).toBeGreaterThan(0.5);             // hinter ihr
    expect(cam.fov).toBeCloseTo(48, 4);
    expect(rig.firstPerson).toBe(false);
    // Blick im Fokus ist gesperrt
    rig.addLook(40, 10);
    expect(rig.moveYaw).toBeCloseTo(0.2);
    rig.focus(null);
    expect(rig.busy).toBe(true);
    laufe(rig, 0.5, p, s);
    expect(rig.busy).toBe(false);
    expect(rig.choice).toBe('schulter');
    expect(cam.position.distanceTo(pos0)).toBeLessThan(1e-5);
    expect(cam.quaternion.angleTo(q0)).toBeLessThan(1e-5);
    expect(cam.fov).toBeCloseTo(fov0, 4);
    expect(rig.zoom).toBeCloseTo(3.0);
  });
  it('Gespräch (Ich): aus den eigenen Augen auf das Gesicht, engeres Sichtfeld; die Wahl bleibt erhalten', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0.9, 0.2); rig.setChoice('ich', false);
    rig.update(1 / 60, p, s);
    const q0 = cam.quaternion.clone();
    rig.focus({ kind: 'gespraech', look: gesicht });
    laufe(rig, 0.6, p, s);
    expect(rig.firstPerson).toBe(true);
    expect(cam.position.y).toBeCloseTo(1.68, 4);
    expect(cam.fov).toBeCloseTo(48, 4);
    const b = blick(cam), soll = new THREE.Vector3(gesicht.x - cam.position.x, gesicht.y - cam.position.y, gesicht.z - cam.position.z).normalize();
    expect(b.distanceTo(soll)).toBeLessThan(1e-4);
    expect(rig.choice).toBe('ich');
    rig.focus(null);
    laufe(rig, 0.5, p, s);
    expect(rig.choice).toBe('ich');
    expect(rig.firstPerson).toBe(true);
    expect(cam.fov).toBeCloseTo(70, 4);
    expect(cam.quaternion.angleTo(q0)).toBeLessThan(1e-5);
  });
  it('die Wahl bleibt bei jeder Art von Fokus erhalten und lässt sich im Fokus ändern', () => {
    const { rig } = gestell();
    const s = zustand(), p = figur();
    rig.update(1 / 60, p, s);
    for (const kind of ['gespraech', 'arbeit', 'spiegel', 'szene'] as const) {
      rig.focus({ kind, pos: { x: 1, y: 1.5, z: 1 }, look: { x: 0, y: 1, z: -1 } });
      laufe(rig, 0.6, p, s);
      expect(rig.choice).toBe('schulter');
      rig.focus(null);
      laufe(rig, 0.5, p, s);
      expect(rig.choice).toBe('schulter');
      expect(rig.fokus).toBeNull();
    }
    rig.focus({ kind: 'arbeit', pos: { x: 1, y: 1.5, z: 1 }, look: { x: 0, y: 1, z: -1 } });
    laufe(rig, 0.6, p, s);
    rig.setChoice('ich', true);
    laufe(rig, 0.6, p, s);
    rig.focus(null);
    laufe(rig, 0.5, p, s);
    expect(rig.choice).toBe('ich');
    expect(rig.firstPerson).toBe(true);
  });
  it('Arbeit mit fester Lage: Kamera steht exakt bei pos und schaut auf look', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.update(1 / 60, p, s);
    const pos = { x: 2, y: 1.45, z: -1 }, look = { x: 2, y: 0.95, z: -1.65 };
    rig.focus({ kind: 'arbeit', pos, look, fov: 50 }, 0.3);
    laufe(rig, 0.2, p, s);
    expect(rig.busy).toBe(true);
    laufe(rig, 0.15, p, s);
    expect(rig.busy).toBe(false);
    expect(cam.position.x).toBeCloseTo(2, 5); expect(cam.position.y).toBeCloseTo(1.45, 5); expect(cam.position.z).toBeCloseTo(-1, 5);
    const soll = new THREE.Vector3(look.x - pos.x, look.y - pos.y, look.z - pos.z).normalize();
    expect(blick(cam).distanceTo(soll)).toBeLessThan(1e-5);
    expect(cam.fov).toBeCloseTo(50, 4);
  });
  it('Arbeit ohne Lage: 1,45 m hoch, 0,65 m vor dem Gegenstand, 55°', () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.update(1 / 60, p, s);
    rig.focus({ kind: 'arbeit', look: { x: 0, y: 0.9, z: -1.2 } });
    laufe(rig, 0.6, p, s);
    expect(cam.position.y).toBeCloseTo(1.45, 4);
    expect(cam.position.z).toBeCloseTo(-1.2 + 0.65, 4);
    expect(cam.fov).toBeCloseTo(55, 4);
  });
  it('„Weniger Bewegung“: Fokus als harter Schnitt, höchstens 120 ms, mit Blende', () => {
    const { cam, rig } = gestell();
    const s = zustand(true), p = figur();
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    rig.focus({ kind: 'arbeit', pos: { x: 5, y: 2, z: 5 }, look: { x: 0, y: 1, z: 0 } }, 0.8);
    rig.update(0.02, p, s);
    rig.update(0.02, p, s);
    expect(cam.position.z).toBeCloseTo(2.60, 3);             // steht noch, fährt nicht
    expect(rig.blende).toBeGreaterThan(0);
    laufe(rig, 0.1, p, s, 0.01);
    expect(rig.busy).toBe(false);
    expect(cam.position.x).toBeCloseTo(5, 5);
    expect(rig.blende).toBe(0);
  });
});

describe('Szenen-Einstellung', () => {
  it('shot fährt weich von der aktuellen Lage zum Ziel und löst das Versprechen bei Ankunft ein', async () => {
    const { cam, rig } = gestell();
    const s = zustand(), p = figur();
    rig.setYaw(0, 0);
    rig.update(1 / 60, p, s);
    let da = false;
    const v = rig.shot({ x: 10, y: 3, z: 2.6 }, { x: 10, y: 1, z: -4 }, 40, 1).then(() => { da = true; });
    expect(rig.busy).toBe(true);
    rig.update(1 / 60, p, s);
    const x1 = cam.position.x;
    rig.update(1 / 60, p, s);
    const schrittStart = cam.position.x - x1;
    laufe(rig, 0.47, p, s);
    const xm = cam.position.x;
    rig.update(1 / 60, p, s);
    const schrittMitte = cam.position.x - xm;
    expect(schrittStart).toBeLessThan(schrittMitte * 0.2);   // weicher Einklang
    await Promise.resolve();
    expect(da).toBe(false);
    expect(rig.busy).toBe(true);
    laufe(rig, 0.55, p, s);
    await v;
    expect(da).toBe(true);
    expect(rig.busy).toBe(false);
    expect(cam.position.x).toBeCloseTo(10, 5); expect(cam.position.y).toBeCloseTo(3, 5);
    expect(cam.fov).toBeCloseTo(40, 4);
    // bleibt stehen, bis focus(null) kommt
    laufe(rig, 0.5, figur({ pos: { x: 1, y: 0, z: 0 } }), s);
    expect(cam.position.x).toBeCloseTo(10, 5);
    rig.focus(null);
    laufe(rig, 0.5, p, s);
    expect(cam.position.x).toBeCloseTo(0.38, 3);
    expect(cam.fov).toBeCloseTo(65, 3);
  });
  it('ein neuer shot löst das Versprechen des alten ein (niemand wartet ewig)', async () => {
    const { rig } = gestell();
    const s = zustand(), p = figur();
    rig.update(1 / 60, p, s);
    let eins = false;
    const a = rig.shot({ x: 3, y: 2, z: 3 }, { x: 0, y: 1, z: 0 }, 50, 2).then(() => { eins = true; });
    laufe(rig, 0.2, p, s);
    const b = rig.shot({ x: -3, y: 2, z: 3 }, { x: 0, y: 1, z: 0 }, 50, 0.2);
    await a;
    expect(eins).toBe(true);
    laufe(rig, 0.3, p, s);
    await b;
    expect(rig.busy).toBe(false);
  });
  it('„Weniger Bewegung“: Schnitt sofort, das Versprechen kommt trotzdem erst nach der vollen Zeit', async () => {
    const { cam, rig } = gestell();
    const s = zustand(true), p = figur();
    rig.update(1 / 60, p, s);
    let da = false;
    const v = rig.shot({ x: 10, y: 3, z: 2 }, { x: 10, y: 1, z: -4 }, 40, 1).then(() => { da = true; });
    laufe(rig, 0.15, p, s, 0.01);
    expect(cam.position.x).toBeCloseTo(10, 5);
    await Promise.resolve();
    expect(da).toBe(false);
    laufe(rig, 0.9, p, s);
    await v;
    expect(da).toBe(true);
  });
});

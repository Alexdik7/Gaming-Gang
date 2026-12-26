/**
 * Block innen · die vier Türen aus DOORS als bewegliche Blätter.
 * Haustür (Holz, ein Flügel), zwei verglaste Doppelflügel am Laden, grün abgeblätterte Wohnungstür unterm Dach.
 * Eine Tür schwingt in 0,4 s auf, wenn sie passierbar ist UND die Figur näher als 2,2 m steht – sonst zu.
 * Geschlossene Ladentüren tragen das Schild „Geschlossen · 06:00–02:00 · Hof über die Gasse“.
 */
import * as THREE from 'three';
import { bake } from '../kit';
import type { FrameCtx } from '../../app/contracts';
import { DOORS, type Door } from '../../world/layout';
import { art, bild, mGlas, q, type Farbe } from './innen-material';

const DAUER = 0.4, NAH = 2.2, WEIT = Math.PI / 2 * 0.96, D = 0.05;

interface Blatt { g: THREE.Group; auf: number }
interface Tuer { d: Door; blaetter: Blatt[]; k: number; gezeigt: number; schild: THREE.Object3D | null }

export interface TuerenApi {
  /** Haustür und Ladentüren (man sieht sie auch von draußen) */
  readonly immer: THREE.Group;
  /** Wohnungstür unterm Dach (nur mit Treppenhaus/Wohnung sichtbar) */
  readonly dach: THREE.Group;
  update(dt: number, f: FrameCtx): void;
  /** Stellung sofort herstellen (nach Laden, für Aufnahmen) */
  setzen(f: FrameCtx): void;
}

/** Kassette (erhabener Rahmen mit Feld) auf beiden Seiten eines Blatts entlang lokal X. */
function kassette(p: THREE.Object3D, rahmen: Farbe, feld: Farbe, x0: number, x1: number, y0: number, y1: number): void {
  const r = 0.035;
  for (const s of [-1, 1]) {
    const z0 = s * D / 2, z1 = s * (D / 2 + 0.012), zf = s * (D / 2 + 0.005);
    q(p, rahmen, x0, x1, y0, y0 + r, z0, z1); q(p, rahmen, x0, x1, y1 - r, y1, z0, z1);
    q(p, rahmen, x0, x0 + Math.sign(x1 - x0) * r, y0 + r, y1 - r, z0, z1); q(p, rahmen, x1 - Math.sign(x1 - x0) * r, x1, y0 + r, y1 - r, z0, z1);
    q(p, feld, x0, x1, y0 + r, y1 - r, z0, zf);
  }
}

/** Verglaster Ladenflügel: Breite w entlang lokal X (s = −1: nach links gebaut), Angel bei X = 0. */
function ladenFluegel(w: number, h: number, s: 1 | -1): THREE.Group {
  const t = new THREE.Group(); const X = (a: number) => s * a; const st = 0.085;
  q(t, 'gruen', X(0), X(st), 0, h, -D / 2, D / 2); q(t, 'gruen', X(w - st), X(w - 0.004), 0, h, -D / 2, D / 2);
  q(t, 'gruen', X(st), X(w - st), 0, 0.62, -D / 2, D / 2); q(t, 'gruen', X(st), X(w - st), h - 0.1, h, -D / 2, D / 2);
  kassette(t, 'gruenHell', 'gruenTief', X(st + 0.04), X(w - st - 0.04), 0.1, 0.56);
  // Sprossen: eine senkrecht, zwei waagerecht
  q(t, 'gruen', X(w / 2 - 0.014), X(w / 2 + 0.014), 0.62, h - 0.1, -0.016, 0.016);
  for (const y of [1.12, 1.62]) q(t, 'gruen', X(st), X(w - st), y - 0.014, y + 0.014, -0.016, 0.016);
  q(t, art.M(mGlas()), X(st), X(w - st), 0.62, h - 0.1, -0.004, 0.004);
  // Stoßgriff aus Messing an der freien Kante, beide Seiten
  for (const z of [-1, 1]) {
    q(t, 'messing', X(w - 0.065), X(w - 0.04), 0.92, 1.3, z * 0.06, z * 0.082);
    q(t, 'messingAlt', X(w - 0.062), X(w - 0.043), 0.95, 0.975, z * D / 2, z * 0.07); q(t, 'messingAlt', X(w - 0.062), X(w - 0.043), 1.245, 1.27, z * D / 2, z * 0.07);
  }
  return bake(t, 'ladenfluegel');
}

/** Haustür: Holz mit sechs Kassetten, Messingknauf, Trittblech. Angel bei X = 0, Breite w entlang +X. */
function hausBlatt(w: number, h: number): THREE.Group {
  const t = new THREE.Group();
  q(t, 'regalDunkel', 0, w - 0.004, 0, h, -D / 2, D / 2);
  const b = (w - 0.3) / 2;
  for (let i = 0; i < 2; i++) {
    const x0 = 0.1 + i * (b + 0.1);
    kassette(t, 'regal', 'handlauf', x0, x0 + b, 0.3, 0.92); kassette(t, 'regal', 'handlauf', x0, x0 + b, 1.02, 1.62); kassette(t, 'regal', 'handlauf', x0, x0 + b, 1.72, h - 0.1);
  }
  for (const z of [-1, 1]) {
    q(t, 'messingAlt', 0.06, w - 0.06, 0.04, 0.22, z * D / 2, z * (D / 2 + 0.006));
    q(t, 'messing', w - 0.115, w - 0.055, 1.0, 1.16, z * D / 2, z * (D / 2 + 0.012));
    q(t, 'messing', w - 0.2, w - 0.07, 1.085, 1.115, z * (D / 2 + 0.035), z * (D / 2 + 0.06)); q(t, 'messingAlt', w - 0.1, w - 0.075, 1.085, 1.115, z * D / 2, z * (D / 2 + 0.04));
  }
  return bake(t, 'haustuer');
}

/** Wohnungstür: grün abgeblättert, Messinggriff. Angel bei Z = 0, Breite w entlang dir·Z, Sichtflächen nach ±X. */
function dachBlatt(w: number, h: number, dir: 1 | -1): THREE.Group {
  const t = new THREE.Group(); const Z = (a: number) => dir * a;
  q(t, 'tuerGruen', -D / 2, D / 2, 0, h, Z(0), Z(w - 0.004));
  for (const s of [-1, 1]) {
    bild(t, { feld: 'tuerAlt' }, s * (D / 2 + 0.002), 0, Z(w / 2), w - 0.004, h, s, 0);
    q(t, 'messingAlt', s * D / 2, s * (D / 2 + 0.01), 0.96, 1.16, Z(w - 0.12), Z(w - 0.065));
    q(t, 'messing', s * (D / 2 + 0.035), s * (D / 2 + 0.06), 1.07, 1.1, Z(w - 0.21), Z(w - 0.075)); q(t, 'messingAlt', s * D / 2, s * (D / 2 + 0.04), 1.07, 1.1, Z(w - 0.105), Z(w - 0.08));
  }
  return bake(t, 'wohnungstuer');
}

export function buildTueren(): TuerenApi {
  const immer = new THREE.Group(); immer.name = 'tueren'; const dach = new THREE.Group(); dach.name = 'tuer.dach';
  const liste: Tuer[] = [];
  const angel = (p: THREE.Group, inhalt: THREE.Group, x: number, y: number, z: number, auf: number): Blatt => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.add(inhalt); p.add(g); return { g, auf };
  };
  for (const d of DOORS) {
    const h = d.width / 2; const t: Tuer = { d, blaetter: [], k: 0, gezeigt: -1, schild: null };
    if (d.id === 'tuer:haus') {
      t.blaetter.push(angel(immer, hausBlatt(d.width, d.height), d.pos.x - h, d.pos.y, d.pos.z, WEIT));
    } else if (d.id === 'tuer:dach') {
      // Angel an der Südseite: das offene Blatt steht dann frei zwischen Kofferplatz und Laufweg, der Spiegel bleibt unverdeckt
      t.blaetter.push(angel(dach, dachBlatt(d.width, d.height, -1), d.pos.x - 0.03, d.pos.y, d.pos.z + h, WEIT * 1.86));   // fast ganz an die Wand: steht der Schulterkamera nicht im Weg
    } else {
      // Ladentüren öffnen nach innen: vorn nach −Z, hinten nach +Z
      const rein = d.id === 'tuer:laden_vorn' ? 1 : -1;
      const l = angel(immer, ladenFluegel(h, d.height, 1), d.pos.x - h, d.pos.y, d.pos.z, rein * WEIT);
      t.blaetter.push(l, angel(immer, ladenFluegel(h, d.height, -1), d.pos.x + h, d.pos.y, d.pos.z, -rein * WEIT));
      // Schild hängt außen am linken Flügel (nur solange die Tür nicht passierbar ist)
      const s = new THREE.Group();
      bild(s, { feld: 'zu' }, h / 2, 1.2, rein * 0.034, 0.5, 0.325, 0, rein);
      q(s, 'papier', h / 2 - 0.25, h / 2 + 0.25, 1.2, 1.525, rein * 0.026, rein * 0.032);
      q(s, 'schwarz', h / 2 - 0.004, h / 2 + 0.004, 1.525, 1.62, rein * 0.026, rein * 0.03);
      const sb = bake(s, 'schild.zu'); l.g.add(sb); t.schild = sb;
    }
    liste.push(t);
  }

  function stelle(t: Tuer, f: FrameCtx): void {
    const e = t.k * t.k * (3 - 2 * t.k);
    if (e !== t.gezeigt) { t.gezeigt = e; for (let i = 0; i < t.blaetter.length; i++) t.blaetter[i].g.rotation.y = t.blaetter[i].auf * e; }
    if (t.schild) t.schild.visible = !f.doorOpen(t.d.id);
  }
  function soll(t: Tuer, f: FrameCtx): number {
    const p = f.playerPos, c = t.d.pos; const dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z;
    return dx * dx + dy * dy + dz * dz < NAH * NAH && f.doorOpen(t.d.id) ? 1 : 0;
  }
  return {
    immer, dach,
    update(dt: number, f: FrameCtx): void {
      const schritt = dt / DAUER;
      for (let i = 0; i < liste.length; i++) {
        const t = liste[i]; const z = soll(t, f);
        if (t.k < z) t.k = Math.min(z, t.k + schritt); else if (t.k > z) t.k = Math.max(z, t.k - schritt);
        stelle(t, f);
      }
    },
    setzen(f: FrameCtx): void { for (const t of liste) { t.k = soll(t, f); stelle(t, f); } },
  };
}

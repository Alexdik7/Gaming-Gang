/**
 * Block innen · Zusammenbau: Laden, Treppenhaus, Dachwohnung, Türen, Fensterflügel, Raumlicht und Sichtbarkeit.
 * Abgrenzung zu „Block außen“ siehe teile.ts. Pro Bild wird nichts neu angelegt.
 */
import * as THREE from 'three';
import type { GameEvent, GameState } from '../../domain/types';
import type { FrameCtx } from '../../app/contracts';
import { DOORS, FLOOR_H, STAIR } from '../../world/layout';
import type { InnenApi } from './teile';
import { mTag } from './innen-material';
import { FINISH } from '../../content/texte';
import { buildLaden } from './laden';
import { buildTreppenhaus, TREPPE_DECKE } from './treppenhaus';
import { buildWohnung } from './wohnung';
import { buildTueren } from './tueren';

const FENSTER_DAUER = 0.6;
/** Tageslicht hinter Milchglas: hell am Tag, tiefblau in der Nacht (f.glow 0…1) */
const TAG = new THREE.Color(0xfff0d5), NACHT = new THREE.Color(0x27384d);
const WARM = 0xffdcb4;
/** Lichtstärken (Candela) der Raumlichter */
const STARK = { laden: 5, treppe: 3.6, wohnung: 3.6 } as const;

export function buildInnen(): InnenApi {
  const root = new THREE.Group(); root.name = 'innen';
  const laden = buildLaden(), treppe = buildTreppenhaus(), wohnung = buildWohnung(), tueren = buildTueren();
  root.add(laden, treppe, wohnung.root, wohnung.fenster, wohnung.fach, tueren.immer, tueren.dach);
  let fachSig = '';

  // Zwei warme Punktlichter ohne Schatten; sie wandern in den Raum der Kamera (feste Anzahl = kein Umschalten der Shader).
  const l1 = new THREE.PointLight(WARM, 0, 16, 1.1), l2 = new THREE.PointLight(WARM, 0, 14, 1.1);
  l1.name = 'innen.licht1'; l2.name = 'innen.licht2'; l1.castShadow = l2.castShadow = false; root.add(l1, l2);
  const haus = DOORS.find(d => d.id === 'tuer:haus')!.pos;
  const yWohn = STAIR.geschosse * FLOOR_H;

  let fensterK = 0, fensterZiel = 0;
  wohnung.setFenster(0);
  const tag = mTag();

  /** Etage (0…3), auf deren Flur die Kamera steht oder zu dem sie gerade hinaufsteigt */
  const etage = (camY: number) => Math.max(0, Math.min(STAIR.geschosse, Math.floor((camY - 0.9) / FLOOR_H)));
  /** Flurlicht einer Etage (über dem Antritt) und Podestlicht darüber */
  function flurLicht(l: THREE.PointLight, e: number, staerke: number): void {
    l.position.set(10.2, Math.min(e * FLOOR_H + 2.0, TREPPE_DECKE - 0.8), -2.0); l.intensity = staerke;
  }
  function podestLicht(l: THREE.PointLight, e: number, staerke: number): void {
    const p = Math.min(e, STAIR.geschosse - 1);
    l.position.set(10.6, p * FLOOR_H + FLOOR_H / 2 + 2.0, -6.2); l.intensity = staerke;
  }

  return {
    root,
    update(dt: number, f: FrameCtx): void {
      const z = f.zone, cy = f.cameraPos.y, p = f.playerPos;
      const dx = p.x - haus.x, dz = p.z - haus.z;
      const nahHaus = dx * dx + dz * dz < 36 && p.y < 2.5;
      const sichtWohnung = z === 'wohnung' || (z === 'treppenhaus' && cy > 7);
      const sichtTreppe = z === 'treppenhaus' || z === 'wohnung' || nahHaus;
      wohnung.root.visible = sichtWohnung; wohnung.fach.visible = sichtWohnung; treppe.visible = sichtTreppe;
      { // Verkleidung und Wandfarbe folgen dem Spielstand
        const fl = f.state.flags; const wand = typeof fl['wand'] === 'string' ? fl['wand'] as string : '';
        const sig = `${fl['fachOffen'] === true ? 1 : 0}${(f.state.inventory.gruenderfoto ?? 0) > 0 ? 1 : 0}${wand}`;
        if (sig !== fachSig) { fachSig = sig; wohnung.setFach(sig[0] === '1', sig[1] === '0'); wohnung.setWand(wand in FINISH ? FINISH[wand as keyof typeof FINISH].hex : ''); }
      } tueren.dach.visible = sichtWohnung || sichtTreppe;

      tueren.update(dt, f);
      if (fensterK !== fensterZiel) {
        const s = dt / FENSTER_DAUER;
        fensterK = fensterK < fensterZiel ? Math.min(fensterZiel, fensterK + s) : Math.max(fensterZiel, fensterK - s);
        wohnung.setFenster(fensterK);
      }
      tag.color.lerpColors(TAG, NACHT, f.glow);

      // Raumlicht: nur der Raum der Kamera, dazu höchstens ein Nachbar
      if (z === 'wohnung') {
        l1.position.set(4, yWohn + 1.75, -5); l1.intensity = STARK.wohnung;
        flurLicht(l2, STAIR.geschosse, STARK.treppe * 0.8);
      } else if (z === 'treppenhaus') {
        const e = etage(cy);
        flurLicht(l1, e, STARK.treppe);
        if (sichtWohnung && f.doorOpen('tuer:dach')) { l2.position.set(4, yWohn + 1.75, -5); l2.intensity = STARK.wohnung; }
        else podestLicht(l2, e, STARK.treppe * 0.8);
      } else if (z === 'laden') {
        l1.position.set(3.8, 1.6, -5.4); l1.intensity = STARK.laden;
        l2.position.set(4.4, 1.6, -9.8); l2.intensity = STARK.laden * 0.5;
      } else {
        // draußen: der Laden leuchtet durch die Schaufenster, abends kräftiger; das Treppenhaus nur nahe der Haustür
        l1.position.set(3.8, 1.6, -4.6); l1.intensity = STARK.laden * (0.4 + 0.6 * f.glow);
        if (nahHaus) flurLicht(l2, 0, STARK.treppe * (0.5 + 0.5 * f.glow)); else l2.intensity = 0;
      }
    },
    on(_e: GameEvent): void { /* Türen und Fenster folgen dem Zustand in update bzw. setWindowOpen */ },
    sync(s: GameState): void {
      const offen = !!s.flags.fensterOffen;
      fensterZiel = fensterK = offen ? 1 : 0; wohnung.setFenster(fensterK);
    },
    setWindowOpen(open: boolean, animate: boolean): void {
      fensterZiel = open ? 1 : 0;
      if (!animate) { fensterK = fensterZiel; wohnung.setFenster(fensterK); }
    },
  };
}

/** Vertrag zwischen Block außen (index.ts) und Block innen (innen.ts). Nur die Projektleitung ändert diese Datei. */
import type * as THREE from 'three';
import type { GameEvent, GameState } from '../../domain/types';
import type { FrameCtx } from '../../app/contracts';

export interface BlockPart {
  readonly root: THREE.Object3D;
  update(dt: number, f: FrameCtx): void;
  on(e: GameEvent): void;
  sync(s: GameState): void;
}
/** src/render/block/innen.ts exportiert: export function buildInnen(): InnenApi */
export interface InnenApi extends BlockPart {
  /** Fensterflügel der Dachwohnung (M03) */
  setWindowOpen(open: boolean, animate: boolean): void;
}
/**
 * Abgrenzung:
 * AUSSEN baut alles, was man von draußen sieht: Straße, Gehweg, Gleise, Kai, Hafen, Bahn, Fassaden aller Häuser mit echten
 * Öffnungen (Schaufenster X 0,4…2,9 und 5,1…7,6 bei Y 0,5…2,5; Ladentüren; Haustür; Westfenster der Dachwohnung Z −6,1…−3,9 bei
 * Y 9,9…11,3; Werkstatttor), Laibungen, Rahmen und Glas der Schaufenster, Dächer, Gasse, Hof, Werkstatt-Front und -Kulisse, Markise, Schilder.
 * INNEN baut alles, was man von drinnen sieht: Böden, Decken und Innenseiten der Wände von Laden, Treppenhaus (alle Etagen) und
 * Dachwohnung (mit denselben Öffnungen), Treppen, Geländer, alle Möbel aus FURNITURE mit Innen-Bezug, die vier Türblätter aus DOORS
 * (öffnen/schließen sichtbar), die beiden Fensterflügel der Dachwohnung, Raumlichter.
 * Wandachsen liegen auf den Maßlinien aus layout.ts (Wandstärke 0,3): Außenflächen 0,15 außerhalb, Innenflächen 0,15 innerhalb.
 */
export const ABGRENZUNG = true;

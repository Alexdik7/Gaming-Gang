/**
 * Häuserblock der Kiezstraße: verbindet den Außenbau (aussen.ts) mit dem Innenausbau (innen.ts) zur BlockApi.
 * Abgrenzung der beiden Teile: siehe teile.ts.
 */
import * as THREE from 'three';
import type { BlockApi, FrameCtx } from '../../app/contracts';
import type { GameEvent, GameState } from '../../domain/types';
import { buildAussen } from './aussen';
import { buildInnen } from './innen';
import { buildNordmarkt } from './nordmarkt';
import { buildViertel } from './viertel';
import { viertelNr } from '../../world/layout';

export function createBlock(): BlockApi {
  const root = new THREE.Group(); root.name = 'block';
  const aussen = buildAussen(); const innen = buildInnen(); const nord = buildNordmarkt(); const vt = buildViertel();
  root.add(aussen.root, innen.root, nord.root, vt.root, vt.ladenschild, vt.hauswahl, aussen.tram.root);
  nord.root.visible = false;
  return {
    root, tram: aussen.tram,
    update(dt: number, f: FrameCtx): void {
      // Es ist immer nur ein Stadtteil im Bild: Dazwischen liegt die Bahnfahrt.
      const v = viertelNr(f.cameraPos.x);
      aussen.root.visible = v === 0; innen.root.visible = v === 0; nord.root.visible = v === 1;
      vt.werftkai.visible = v === 2; vt.speicherbogen.visible = v === 3; vt.suedstrand.visible = v === 4; vt.glasviertel.visible = v === 5; vt.hauswahl.visible = v === 0;
      aussen.update(dt, f); innen.update(dt, f); nord.update(dt, f); vt.update(dt, f);
      if (v !== 0) vt.ladenschild.visible = false;
    },
    on(e: GameEvent): void { aussen.on(e); innen.on(e); },
    setWindowOpen(open: boolean, animate: boolean): void { innen.setWindowOpen(open, animate); },
    sync(s: GameState): void { aussen.sync(s); innen.sync(s); },
  };
}

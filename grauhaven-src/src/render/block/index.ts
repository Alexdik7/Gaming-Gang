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

export function createBlock(): BlockApi {
  const root = new THREE.Group(); root.name = 'block';
  const aussen = buildAussen(); const innen = buildInnen(); const nord = buildNordmarkt();
  root.add(aussen.root, innen.root, nord.root, aussen.tram.root);
  nord.root.visible = false;
  return {
    root, tram: aussen.tram,
    update(dt: number, f: FrameCtx): void {
      // Es ist immer nur ein Stadtteil im Bild: Dazwischen liegt die Bahnfahrt.
      const nm = f.cameraPos.x > 150;
      aussen.root.visible = !nm; innen.root.visible = !nm; nord.root.visible = nm;
      aussen.update(dt, f); innen.update(dt, f); nord.update(dt, f);
    },
    on(e: GameEvent): void { aussen.on(e); innen.on(e); },
    setWindowOpen(open: boolean, animate: boolean): void { innen.setWindowOpen(open, animate); },
    sync(s: GameState): void { aussen.sync(s); innen.sync(s); },
  };
}

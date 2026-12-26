/**
 * Häuserblock der Kiezstraße: verbindet den Außenbau (aussen.ts) mit dem Innenausbau (innen.ts) zur BlockApi.
 * Abgrenzung der beiden Teile: siehe teile.ts.
 */
import * as THREE from 'three';
import type { BlockApi, FrameCtx } from '../../app/contracts';
import type { GameEvent, GameState } from '../../domain/types';
import { buildAussen } from './aussen';
import { buildInnen } from './innen';

export function createBlock(): BlockApi {
  const root = new THREE.Group(); root.name = 'block';
  const aussen = buildAussen(); const innen = buildInnen();
  root.add(aussen.root, innen.root);
  return {
    root, tram: aussen.tram,
    update(dt: number, f: FrameCtx): void { aussen.update(dt, f); innen.update(dt, f); },
    on(e: GameEvent): void { aussen.on(e); innen.on(e); },
    setWindowOpen(open: boolean, animate: boolean): void { innen.setWindowOpen(open, animate); },
    sync(s: GameState): void { aussen.sync(s); innen.sync(s); },
  };
}

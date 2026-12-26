/** Das Rad der spielenden Figur (ab M07): ein bewegliches Modell, das steht, geschoben oder gefahren wird. */
import * as THREE from 'three';
import { bake } from '../kit';
import { am } from './aussen-material';
import { kasten } from './strasse';
import { fahrrad } from './strasse';

export interface RadApi {
  readonly root: THREE.Group;
  /** yaw wie bei Figuren (0 = Norden); neig = Schräglage in Bogenmaß */
  setze(x: number, y: number, z: number, yaw: number, neig: number): void;
}

export function buildRad(): RadApi {
  const roh = new THREE.Group(); fahrrad(roh, 0, 0, 0, 0, 0);
  const m = am();
  // Wilhelms Drahtesel: Gepäckträger, Schutzbleche angedeutet, Klingel am Lenker
  kasten(roh, -0.5, 0.74, 0, 0.36, 0.02, 0.14, m.stahl); kasten(roh, 0.33, 0.985, 0.17, 0.05, 0.05, 0.05, m.messing);
  kasten(roh, -0.52, 0.69, 0, 0.5, 0.012, 0.06, m.rahmenGruen); kasten(roh, 0.52, 0.69, 0, 0.42, 0.012, 0.06, m.rahmenGruen);
  roh.traverse(o => { o.userData.cast = true; });
  const teil = bake(roh, 'rad');
  const root = new THREE.Group(); root.name = 'rad'; root.rotation.order = 'YXZ'; root.add(teil); root.visible = false;
  return {
    root,
    setze(x, y, z, yaw, neig) { root.position.set(x, y, z); root.rotation.set(neig, Math.PI / 2 - yaw, 0); },
  };
}

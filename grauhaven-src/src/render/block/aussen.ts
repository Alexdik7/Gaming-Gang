/**
 * Zusammenbau des Blocks von außen: Straße, Häuser, Gasse, Hof, Werkstatt, Hafen-Kulisse und Bahn.
 * Starre Teile werden je Material zu einem Mesh zusammengefasst; der Dachkörper von Eck 24 liegt in der eigenen
 * Gruppe „dach“ und verschwindet, solange die Kamera in der Dachwohnung steht.
 */
import * as THREE from 'three';
import { bake } from '../kit';
import type { FrameCtx } from '../../app/contracts';
import type { GameEvent, GameState } from '../../domain/types';
import type { BlockPart } from './teile';
import { am, updateMats } from './aussen-material';
import type { BauCtx, Licht } from './fassade';
import { bauStrasse, laubschatten } from './strasse';
import { bauHaeuser } from './haus';
import { bauHof } from './hof';
import { bauHafen } from './hafen';
import { createTram, type Bahn } from './bahn';

export interface AussenApi extends BlockPart { readonly tram: Bahn; readonly dach: THREE.Object3D }

/** Schattenwurf je Material vereinheitlichen (Mehrheit nach Dreiecken), damit bake() je Material nur ein Mesh bildet. */
export function einheitlich(root: THREE.Object3D, nie: ReadonlySet<THREE.Material>): void {
  const wurf = new Map<THREE.Material, number>();
  const tris = (me: THREE.Mesh) => { const g = me.geometry; return (g.index ? g.index.count : g.getAttribute('position').count) / 3; };
  root.traverse(o => { const me = o as THREE.Mesh; if (!me.isMesh || Array.isArray(me.material)) return; wurf.set(me.material, (wurf.get(me.material) ?? 0) + (me.userData.cast === false ? -1 : 1) * tris(me)); });
  root.traverse(o => { const me = o as THREE.Mesh; if (!me.isMesh || Array.isArray(me.material)) return; me.userData.cast = !nie.has(me.material) && (wurf.get(me.material) ?? 0) > 0; me.userData.receive = true; });
}

/** Gestreckte Lichtstreifen auf nassem Boden: ein Mesh, Farbe je Eckpunkt. */
export function lichtstreifen(lichter: readonly Licht[]): THREE.Mesh {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  for (const l of lichter) {
    const b = l.laden ? 1.5 : 0.8, len = l.laden ? 4.2 : 6.0, i = pos.length / 3, z0 = l.z - 0.2, z1 = l.z + len;
    pos.push(l.x - b / 2, 0.028, z0, l.x + b / 2, 0.028, z0, l.x + b / 2, 0.028, z1, l.x - b / 2, 0.028, z1); uv.push(0, 1, 1, 1, 1, 0, 0, 0);
    for (let k = 0; k < 4; k++) if (l.laden) col.push(1, 0.84, 0.58); else col.push(1, 0.62, 0.3);
    idx.push(i, i + 3, i + 2, i, i + 2, i + 1);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  const m = am().streif; m.vertexColors = true;
  const me = new THREE.Mesh(geo, m); me.name = 'lichtstreifen'; me.renderOrder = 3; return me;
}

export function buildAussen(): AussenApi {
  const m = am();
  const root = new THREE.Group(); root.name = 'aussen';
  const ctx: BauCtx = { roh: new THREE.Group(), dach: new THREE.Group(), kette: new THREE.Group(), lichter: [], flecken: [] };
  bauStrasse(ctx); bauHaeuser(ctx); bauHof(ctx);
  const nie = new Set<THREE.Material>([m.gehweg, m.klein, m.kopf, m.asphalt, m.grund, m.rasen, m.werkBoden, m.kegel, m.schein, m.schild, m.schaufenster, m.oberlicht, m.lampe, m.efeu, m.zaun]);
  einheitlich(ctx.roh, nie); einheitlich(ctx.dach, nie);
  root.add(bake(ctx.roh, 'aussen-starr'));
  const dach = bake(ctx.dach, 'dach'); root.add(dach);
  // Kette vor der Werkstatt: hängt, bis Mira nach M06 wieder da ist
  const kette = bake(ctx.kette, 'kette'); root.add(kette);
  root.add(laubschatten(ctx.flecken)); root.add(lichtstreifen(ctx.lichter));
  const hafen = bauHafen(); root.add(hafen.root);
  const tram = createTram();   // hängt im Block selbst (index.ts): die Bahn fährt auch am Nordmarkt
  return {
    root, tram, dach,
    update(dt: number, f: FrameCtx): void {
      updateMats(f);
      dach.visible = f.zone !== 'wohnung';
      kette.visible = !f.state.mission.done.includes('M06');
      hafen.update(f); tram.update(dt, f);
    },
    on(_e: GameEvent): void { /* außen reagiert auf keine Ereignisse; Türen und Fenster gehören zum Innenausbau */ },
    sync(_s: GameState): void { /* kein eigener Zustand: Bahn und Licht folgen Regie und Bild-Kontext */ },
  };
}

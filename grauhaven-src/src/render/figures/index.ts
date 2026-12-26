/**
 * Figuren – Einstieg: lädt die fertigen Modelle aus public/assets/figuren/ (Format: docs/FIGUREN-FORMAT.md),
 * stellt Spielfigur, Mo und Benno her, baut Kalle und liefert Brustbilder.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { FigureApi, FiguresApi, KalleApi } from '../../app/contracts';
import type { Appearance, NpcId } from '../../domain/types';
import { GANG_ANKER, GANG_EIGEN, ankerAus, type GangMass } from './anim';
import { createKalle } from './kalle';
import { Koerper, Mensch, messeEigentempo, type Bestand, type FigurId, type FigurMass, type Vorlage } from './mensch';
import { erzeugePortraits, LEIH, type LeihId } from './portrait';

/** Zusatz für Testseiten: gemessenes Eigentempo der Gang-Clips und Nachladen einzelner Figuren. */
export interface FigurenIntern extends FiguresApi {
  readonly eigen: GangMass;
  /** Messwert ohne Plausibilitätsgrenze (0 = nicht messbar) */
  readonly eigenRoh: GangMass;
  lade(id: FigurId): Promise<void>;
  erzeuge(id: FigurId): FigureApi;
}

const START: FigurId[] = ['ankunft', 'spieler_a', 'spieler_c', 'mo', 'benno'];

export function createFigures(): FigurenIntern {
  const bestand: Bestand = { vorlagen: new Map(), clips: new Map(), eigen: { ...GANG_EIGEN }, anker: { ...GANG_ANKER } };
  const basis = import.meta.env.BASE_URL + 'assets/figuren/';
  const lader = new GLTFLoader();
  const offen = new Map<FigurId, Promise<void>>();
  let bereit: Promise<void> | null = null;
  let saat = 11;
  const roh: GangMass = { gehen: 0, trab: 0, sprint: 0 };

  function lade(id: FigurId): Promise<void> {
    let p = offen.get(id);
    if (!p) {
      p = lader.loadAsync(basis + id + '.glb').then(g => {
        const szene = g.scene.getObjectByName(id) ?? g.scene;
        const ex = szene.userData as Partial<FigurMass>;
        const mass: FigurMass = {
          hoehe: ex.hoehe ?? 1.78, augenHoehe: ex.augenHoehe ?? 1.67, mundHoehe: ex.mundHoehe ?? 1.6,
          beckenFaktor: ex.beckenFaktor ?? 1, aus: Array.isArray(ex.aus) ? ex.aus : [],
        };
        szene.removeFromParent(); szene.position.set(0, 0, 0);
        szene.traverse(o => { const me = o as THREE.Mesh; if (me.isMesh) me.frustumCulled = false; });
        const v: Vorlage = { id, szene, mass };
        bestand.vorlagen.set(id, v);
      });
      offen.set(id, p);
    }
    return p;
  }

  function preload(): Promise<void> {
    if (!bereit) {
      const anim = lader.loadAsync(basis + 'anim.glb').then(g => { for (const c of g.animations) bestand.clips.set(c.name, c); });
      bereit = Promise.all([anim, ...START.map(lade)]).then(() => {
        // Eigentempo der Gang-Clips einmal messen, damit der Schritt-Takt zum Tempo passt
        const probe = new Koerper(bestand.vorlagen.get('spieler_a')!, bestand);
        for (const g of ['gehen', 'trab', 'sprint'] as const) bestand.eigen[g] = messeEigentempo(probe, g);
        for (const g of ['gehen', 'trab', 'sprint'] as const) roh[g] = messeEigentempo(probe, g, true);
        ankerAus(bestand.eigen, bestand.anker);
        probe.dispose();
      });
    }
    return bereit;
  }

  function erzeuge(id: FigurId): FigureApi { return new Mensch(bestand, id, { saat: saat += 17 }); }

  function createPlayer(look: Appearance | null): FigureApi {
    const m = new Mensch(bestand, look ? (look.template === 'C' ? 'spieler_c' : 'spieler_a') : 'ankunft', { saat: saat += 17 });
    m.setLook(look);
    return m;
  }
  function createNpc(id: 'mo' | 'benno' | LeihId): FigureApi {
    if (id === 'mo' || id === 'benno') return erzeuge(id);
    const m = new Mensch(bestand, LEIH[id].look.template === 'C' ? 'spieler_c' : 'spieler_a', { saat: saat += 17 });
    m.setLook(LEIH[id].look); m.faerbe(LEIH[id].farben);
    return m;
  }

  const bilder = erzeugePortraits(bestand, () => preload(), lade);

  return {
    preload, createPlayer, createNpc,
    createKalle(): KalleApi { return createKalle(); },
    portrait(id: NpcId | 'du', px: number, look?: Appearance | null): Promise<string> { return bilder(id, px, look ?? null); },
    get eigen() { return bestand.eigen; },
    get eigenRoh() { return roh; },
    lade, erzeuge,
  };
}

/** Brücke zwischen Regie und Inhalten (src/content): Szenenzeilen, Namen, Missionstitel, offene Szene nach dem Laden. */
import type { GameState, MissionId, NpcId, SceneId } from '../domain/types';
import { szenenZeilen } from '../content/texte';
import { MISSIONEN } from '../content/missionen';
import { SPRECHER } from '../content/kontakte';
import { szeneOffen } from '../domain/regeln';

export interface Zeile { sprecher: NpcId | 'du'; text: string; sek?: number; teil?: string }

export function zeilen(scene: SceneId, s: GameState, teil?: string): Zeile[] {
  return szenenZeilen(scene, s).filter(z => !teil || z.teil === teil);
}
export function missionsTitel(m: MissionId): string {
  const e = (MISSIONEN as unknown as Record<string, { titel: string }> | Array<{ id: string; titel: string }>);
  const t = Array.isArray(e) ? e.find(x => x.id === m)?.titel : e[m]?.titel;
  return t ?? m;
}
export function sprecherName(wer: NpcId | 'du', s: GameState): string { return wer === 'du' ? (s.player.look?.name || SPRECHER.du) : SPRECHER[wer]; }
/** Welche Szene muss nach dem Laden (noch einmal) laufen? */
export function offeneSzene(s: GameState): SceneId | null {
  if (s.mission.step === 'm01.bahn') return 's01_bahn';
  const o = szeneOffen(s); return o ? (o as SceneId) : null;
}

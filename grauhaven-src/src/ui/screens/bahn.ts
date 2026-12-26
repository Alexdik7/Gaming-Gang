/** Haltestelle (ab M08): Fahrplan der Kiezbahn 1. Offene Haltestellen lassen sich antippen, die übrigen folgen später. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import type { StopId } from '../../domain/types';
import { HALTE, LINIE } from '../../content/texte';
import { fokus, hinweis, lies, neben, sende, zeile } from './teile';

const istHalt = (id: string): id is StopId => id === 'kiezstrasse' || id === 'nordmarkt';

export const bahn: ScreenFn = ctx => {
  const melde = hinweis();
  const g = fokus('haltestelle', () => ctx.close());
  const s = lies(ctx);
  const hier: StopId = s && s.player.pos.x > 150 ? 'nordmarkt' : 'kiezstrasse';
  const mitRad = !!s && (s.flags['radModus'] === 'schiebt' || s.flags['radModus'] === 'faehrt');
  g.setKopf('Haltestelle / ' + HALTE[hier].name, 'Kiezbahn 1', mitRad ? 'Wohin? Dein Rad kommt mit.' : 'Wohin? Ein abgestelltes Rad bleibt hier stehen.');
  const liste = h('div', { class: 'gs-stapel gs-linie' });
  let faehrt = false;
  // offene Ziele zuerst (im Querformat ist wenig Platz), dann der eigene Halt, dann die Strecke, die noch gebaut wird
  const rang = (id: string): number => (istHalt(id) ? (id === hier ? 1 : 0) : 2);
  for (const st of [...LINIE].sort((a, b) => rang(a.id) - rang(b.id))) {
    const id = st.id;
    if (istHalt(id) && id === hier) liste.append(zeile({ titel: st.name, unter: 'Hier stehst du', status: 'Hier', symbol: 'bahn', gewaehlt: true }));
    else if (istHalt(id)) liste.append(zeile({
      titel: st.name, unter: HALTE[id].unter, winkel: true, symbol: 'bahn', id: 'halt-' + id,
      tipp: async () => {
        if (faehrt) return; faehrt = true;
        const res = await sende(ctx, { t: 'RideTram', nach: id }, melde);
        if (res && res.ok) ctx.close('fahrt'); else faehrt = false;
      },
    }));
    else liste.append(zeile({ titel: st.name, unter: 'Strecke wird noch gebaut', gesperrt: true, symbol: 'bahn' }));
  }
  g.inhalt.append(liste);
  g.fuss.append(melde.el, neben('Nicht einsteigen', () => ctx.close()));
  return { el: g.el, closable: true, onBack: () => false };
};

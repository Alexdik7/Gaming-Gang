/** Haltestelle (ab M08): Fahrplan beider Linien. Offene Haltestellen lassen sich antippen, die übrigen folgen später. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import type { StopId } from '../../domain/types';
import { HALTE, LINIEN } from '../../content/texte';
import { haltBei } from '../../world/layout';
import { fokus, hinweis, lies, neben, sende, zeile } from './teile';

const istHalt = (id: string): id is StopId => Object.prototype.hasOwnProperty.call(HALTE, id);

export const bahn: ScreenFn = ctx => {
  const melde = hinweis();
  const g = fokus('haltestelle', () => ctx.close());
  const s = lies(ctx);
  const hier: StopId = s ? haltBei(s.player.pos.x) : 'kiezstrasse';
  const mitRad = !!s && (s.flags['radModus'] === 'schiebt' || s.flags['radModus'] === 'faehrt');
  const linien = LINIEN.filter(l => l.halte.some(x => x.id === hier));
  g.setKopf('Haltestelle / ' + HALTE[hier].name, linien.map(l => l.name).join(' · '), mitRad ? 'Wohin? Dein Rad kommt mit.' : 'Wohin? Ein abgestelltes Rad bleibt hier stehen.');
  const liste = h('div', { class: 'gs-stapel gs-linie' });
  let faehrt = false;
  // offene Ziele zuerst (im Querformat ist wenig Platz), am Ende eine Zeile für den eigenen Halt und die Strecke, die noch gebaut wird
  const gezeigt = new Set<string>(); const zu: string[] = [];
  for (const l of linien) for (const st of l.halte) {
    const id = st.id;
    if (id === hier || gezeigt.has(id)) continue;
    gezeigt.add(id);
    if (!istHalt(id) || !st.offen) { zu.push(st.name); continue; }
    liste.append(zeile({
      titel: st.name, unter: (linien.length > 1 ? l.name + ' · ' : '') + HALTE[id].unter, winkel: true, symbol: 'bahn', id: 'halt-' + id,
      tipp: async () => {
        if (faehrt) return; faehrt = true;
        const res = await sende(ctx, { t: 'RideTram', nach: id }, melde);
        if (res && res.ok) ctx.close('fahrt'); else faehrt = false;
      },
    }));
  }
  liste.append(zeile({ titel: HALTE[hier].name, unter: 'Hier stehst du', status: 'Hier', symbol: 'bahn', gewaehlt: true }));
  if (zu.length) liste.append(zeile({ titel: zu.join(', '), unter: 'Strecke wird noch gebaut', gesperrt: true, symbol: 'bahn', mehrzeilig: true }));
  g.inhalt.append(liste);
  g.fuss.append(melde.el, neben('Nicht einsteigen', () => ctx.close()));
  return { el: g.el, closable: true, onBack: () => false };
};

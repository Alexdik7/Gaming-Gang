/**
 * Baumodus in der Dachwohnung (M09): lose Verkleidung wählen, Fach öffnen, Foto umdrehen. Danach gibt es hier das kostenlose
 * Wandfinish – beliebig oft umstellbar.
 */
import { h } from '../dom';
import type { ScreenFn } from './types';
import type { FinishId } from '../../domain/types';
import { FINISH, FOTO } from '../../content/texte';
import { fokus, haupt, hinweis, lies, neben, sende, taste, zeile } from './teile';
import { fotoKarte } from './foto';

const FARBEN = Object.keys(FINISH) as FinishId[];

export const bau: ScreenFn = ctx => {
  ctx.host.focus('verkleidung');
  const melde = hinweis();
  const g = fokus('bau', () => ctx.close());
  const foto = fotoKarte(false);
  let sig = '';
  let gewaehlt = false;

  const zeige = (): void => {
    const s = lies(ctx); if (!s) return;
    const st = s.mission.step, wand = typeof s.flags['wand'] === 'string' ? s.flags['wand'] : '';
    const lage = st === 'm09.verkleidung' ? (gewaehlt ? 'gewaehlt' : 'suche') : st === 'm09.foto' ? 'foto' : s.mission.done.includes('M09') ? 'wand' : 'zu';
    const neu = lage + '|' + wand; if (neu === sig) return; sig = neu;
    g.el.dataset.lage = lage;
    g.inhalt.textContent = ''; g.fuss.textContent = ''; g.fuss.append(melde.el);
    if (lage === 'suche' || lage === 'gewaehlt') {
      g.setKopf('Dachwohnung / Baumodus', 'Nordwand', 'Drei Bretter sitzen fest. Eins klingt hohl.');
      g.inhalt.append(
        zeile({ titel: 'Verkleidung links', unter: 'Fest verschraubt', gesperrt: true, symbol: 'hand' }),
        zeile({ titel: 'Lose Verkleidung', unter: 'Zwei Schrauben fehlen. Dahinter ist Luft.', symbol: 'hand', gewaehlt: lage === 'gewaehlt', winkel: lage !== 'gewaehlt', id: 'lose', tipp: () => { gewaehlt = true; zeige(); } }),
        zeile({ titel: 'Verkleidung rechts', unter: 'Fest verschraubt', gesperrt: true, symbol: 'hand' }),
      );
      if (lage === 'gewaehlt') g.fuss.append(haupt('Fach öffnen', async () => { await sende(ctx, { t: 'OpenPanel' }, melde); zeige(); }));
      g.fuss.append(neben('Später', () => ctx.close()));
    } else if (lage === 'foto') {
      g.setKopf('Dachwohnung / Fach hinter der Verkleidung', 'Ein altes Foto', FOTO.vorn);
      foto.dreh(false); g.inhalt.append(foto.el);
      g.fuss.append(haupt('Foto umdrehen', async () => { foto.dreh(true); await sende(ctx, { t: 'TurnPhoto' }, melde); zeige(); }));
    } else if (lage === 'wand') {
      g.setKopf('Dachwohnung / Baumodus', 'Wandfinish', 'Kostenlos, so oft du willst. Auf der Rückseite des Fotos steht: ' + FOTO.hinten + '.');
      foto.dreh(true);
      const reihe = h('div', { class: 'gs-wandwahl' });
      for (const f of FARBEN) {
        const b = taste('gs-wandf' + (wand === f ? ' an' : ''), [h('span', { class: 'gs-fleck', style: 'background:' + FINISH[f].hex }), h('span', { class: 'gs-tl' }, FINISH[f].name)],
          async () => { await sende(ctx, { t: 'ChooseFinish', farbe: f }, melde); zeige(); });
        b.dataset.id = 'farbe-' + f; if (wand === f) b.setAttribute('aria-pressed', 'true');
        reihe.append(b);
      }
      g.inhalt.append(foto.el, reihe);
      g.fuss.append(haupt('Fertig', () => ctx.close('ok')));
    } else {
      g.setKopf('Dachwohnung / Baumodus', 'Nordwand', 'Hier ist gerade nichts zu tun.');
      g.fuss.append(neben('Zurück', () => ctx.close()));
    }
  };
  zeige();
  return { el: g.el, closable: true, onBack: () => false, refresh: zeige, dispose() { ctx.host.focus(null); } };
};

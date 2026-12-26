/** M10: Benno vergleicht die Rückseite des Fotos mit dem Zeichen am alten Zweitschlüssel und gibt ihn dir. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { FOTO, RAENGE, ZEILEN } from '../../content/texte';
import { fokus, haupt, hinweis, lies, neben, sende, sym } from './teile';
import { fotoKarte } from './foto';

export const vergleich: ScreenFn = ctx => {
  ctx.host.focus('benno');
  const melde = hinweis();
  const g = fokus('vergleich', () => ctx.close());
  const foto = fotoKarte(true);
  const schluessel = h('div', { class: 'gs-anker' }, sym('schluessel', 44), h('span', { class: 'gs-fschrift' }, 'G. A.'), h('span', { class: 'gs-funter' }, 'Zweitschlüssel · Anker am Griff'));
  let sig = '';
  const zeige = (): void => {
    const s = lies(ctx); if (!s) return;
    const lage = s.mission.done.includes('M10') ? 'fertig' : s.mission.step === 'm10.benno' ? 'offen' : 'zu';
    if (lage === sig) return; sig = lage;
    g.el.dataset.lage = lage;
    g.inhalt.textContent = ''; g.fuss.textContent = ''; g.fuss.append(melde.el);
    if (lage === 'zu') { g.setKopf('Eck 24 / Innenhof', 'Benno', 'Benno hat gerade zu tun.'); g.fuss.append(neben('Tschüss', () => ctx.close())); return; }
    g.inhalt.append(h('div', { class: 'gs-vergl' }, foto.el, schluessel));
    if (lage === 'offen') {
      g.setKopf('Eck 24 / Innenhof', 'Benno', 'Er dreht das Foto um, greift hinter die Kasse und legt einen alten Schlüssel daneben. Dieselben Buchstaben: ' + FOTO.hinten.slice(0, 5) + '.');
      g.fuss.append(haupt('Ankerschlüssel nehmen', async () => { const r = await sende(ctx, { t: 'AcceptAnchorKey' }, melde); if (r && r.ok) ctx.close('ok'); }));
      g.fuss.append(neben('Noch nicht', () => ctx.close()));
    } else {
      g.setKopf('Eck 24 / Innenhof', 'Benno', '„' + ZEILEN['m10.benno.kern'].text + '“ Du bist jetzt ' + RAENGE[1] + '.');
      g.fuss.append(haupt('Weiter', () => ctx.close('ok')));
    }
  };
  zeige();
  return { el: g.el, closable: true, onBack: () => false, refresh: zeige, dispose() { ctx.host.focus(null); } };
};

/** Vertrauenskasse im Eck 24: Bennos Zettel, ein Tontopf zum Kaufen (kein Muss), Ausblick ohne Preise. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { euroText } from './logik';
import { fokus, haupt, hinweis, lies, sende, sperre, zeile } from './teile';
import { KASSEN_ZETTEL, TOPF_CENT, TOPF_NAME } from './vorgaben';

export const shop: ScreenFn = ctx => {
  ctx.host.focus('kasse');
  const melde = hinweis();
  let sig = '';
  const g = fokus('shop', () => ctx.close());
  g.setKopf('Eck 24 / Theke', 'Vertrauenskasse', null);
  const liste = h('div', { class: 'gs-stapel' });
  const konto = h('p', { class: 'gs-konto gs-kzeile' });
  const grund = h('p', { class: 'gs-grund aus' });
  const kaufen = haupt('Kaufen', async () => {
    const res = await sende(ctx, { t: 'BuyItem', item: 'topf' }, melde);
    if (!res || !res.ok) return;
    const k = res.events.find(e => e.t === 'bought');
    melde.setze('Gekauft: ' + TOPF_NAME + ' für ' + euroText(k && k.t === 'bought' ? Math.abs(k.cent) : TOPF_CENT) + '. Er liegt im Rucksack.', 'gut');
    ctx.host.sound('kasse');
    zeige();
  });
  g.inhalt.append(h('div', { class: 'gs-zettel' }, h('p', {}, KASSEN_ZETTEL)), liste);
  g.fuss.append(melde.el, konto, grund, kaufen);

  const zeige = (): void => {
    const s = lies(ctx); if (!s) return;
    const hat = s.inventory.topf ?? 0; const reicht = s.cent >= TOPF_CENT;
    const neu = s.cent + '|' + hat;
    if (neu === sig) return; sig = neu;
    liste.textContent = '';
    liste.append(
      zeile({ titel: TOPF_NAME, unter: 'Kannst du später brauchen – kein Muss' + (hat ? ' · im Rucksack: ' + hat : ''), wert: euroText(TOPF_CENT), symbol: 'pflanze', mehrzeilig: true }),
      zeile({ titel: 'Erde und Samen', unter: 'Noch nicht im Regal', gesperrt: true }),
      zeile({ titel: 'Werkzeug', unter: 'Noch nicht im Regal', gesperrt: true }),
    );
    // Zwei Teile, die jeweils zusammenbleiben – so steht nie ein einzelnes Eurozeichen in der nächsten Zeile.
    konto.textContent = '';
    konto.append(h('span', {}, 'Kontostand ' + euroText(s.cent)));
    if (reicht) konto.append(h('span', {}, 'Nach dem Kauf ' + euroText(s.cent - TOPF_CENT)));
    sperre(kaufen, !reicht);
    grund.textContent = reicht ? '' : 'Dir fehlen ' + euroText(TOPF_CENT - s.cent) + ' für den ' + TOPF_NAME + '.';
    grund.classList.toggle('aus', reicht);
  };
  zeige();

  return {
    el: g.el,
    closable: true,
    onBack: () => false,
    refresh: zeige,
    dispose() { ctx.host.focus(null); },
  };
};

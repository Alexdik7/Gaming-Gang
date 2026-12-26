/** Tagesbericht: Start + Einnahmen − Ausgaben = Kontostand, alles aus dem Buchungsjournal in Cent. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { bericht, erledigteMissionen, euroText, parseBerichtArg, tagText } from './logik';
import { blatt, haupt, lies, zaehle, zeile } from './teile';

export const tagesbericht: ScreenFn = (ctx, arg) => {
  const a = parseBerichtArg(arg);
  const abschluss = !!a && a.abschluss;
  let darfZu = !abschluss;
  let stopp: (() => void) | null = null;
  let sig = '';
  const g = blatt('tagesbericht', abschluss ? null : () => ctx.close());

  const zeige = (): void => {
    const s = lies(ctx); if (!s) return;
    const b = bericht(s, a);
    const neu = JSON.stringify([b.tag, b.start, b.einnahmen, b.ausgaben, b.ende, b.buchungen.length, s.mission.done.length]);
    if (neu === sig) return;
    const erst = sig === ''; sig = neu;
    g.setKopf(tagText(b.tag) + ' / Kiezstraße', 'Tagesbericht', abschluss ? 'Der Tag ist vorbei. Dein Stand ist gesichert.' : 'Zwischenstand – der Tag endet erst am Bett.');
    g.inhalt.textContent = '';
    g.inhalt.append(
      zeile({ titel: 'Startguthaben', unter: b.startText, wert: euroText(b.start) }),
      zeile({ titel: 'Einnahmen', unter: b.einnahmenText, wert: (b.einnahmen > 0 ? '+' : '') + euroText(b.einnahmen) }),
      zeile({ titel: 'Ausgaben', unter: b.ausgabenText, wert: b.ausgaben > 0 ? euroText(-b.ausgaben) : euroText(0) }),
    );
    const summe = zeile({ titel: 'Kontostand', unter: b.stimmt ? 'Start plus Einnahmen minus Ausgaben' : 'Abweichung zum Journal – bitte melden', wert: euroText(b.ende) });
    summe.classList.add('gs-summe');
    g.inhalt.append(summe);
    const wert = summe.querySelector<HTMLElement>('.wert');
    stopp?.();
    if (wert && erst) stopp = zaehle(wert, b.start, b.ende, 450, euroText, s.settings.wenigerBewegung);

    g.inhalt.append(h('h2', { class: 'abschnitt gs-abschnitt' }, 'Was heute geschah'));
    const geschehen = b.tag === 1 ? erledigteMissionen(s) : [];
    if (geschehen.length) for (const t of geschehen) g.inhalt.append(zeile({ titel: t, unter: 'Mission', status: 'Erledigt', symbol: 'ok' }));
    for (const r of b.buchungen) g.inhalt.append(zeile({ titel: r.text, unter: 'Buchung', wert: (r.cent > 0 ? '+' : '') + euroText(r.cent), symbol: 'geld' }));
    if (!geschehen.length && !b.buchungen.length) g.inhalt.append(zeile({ titel: 'Ein ruhiger Tag', unter: 'Keine Buchungen, keine erledigten Missionen' }));
  };
  zeige();
  if (abschluss) g.fuss.append(haupt('Am Morgen weiter', () => { darfZu = true; ctx.close('weiter'); }));

  return {
    el: g.el,
    get closable() { return darfZu; },
    onBack: () => !darfZu,
    refresh: zeige,
    dispose() { stopp?.(); },
  };
};

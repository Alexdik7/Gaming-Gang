/**
 * Arbeitstisch (M05): 1 Glocke auflegen · 2 Schachtel wählen · 3 Aroma · 4 Vorschau – und getrennt davon „Verpacken“.
 * Ohne Glocke steht da, was fehlt. Ist das Muster vor M06 verloren, lässt es sich einmal gratis ersetzen.
 */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { tischLage } from './logik';
import { fokus, haupt, hinweis, lies, neben, sende, sym, taste, zeile } from './teile';
import { AROMEN, AROMA_GRUND, FLORA_NAME } from './vorgaben';

const SCHRITTE = ['Glocke', 'Schachtel', 'Aroma', 'Vorschau'];

export const tisch: ScreenFn = ctx => {
  ctx.host.focus('tisch');
  const melde = hinweis();
  /** 0…3 = Schritt der Leiste; nur im Ablauf „glocke“ von Belang */
  let schritt = 0;
  let weit = 0;
  let fertig = false;
  let sig = '';
  const g = fokus('tisch', () => { if (!onBack()) ctx.close(fertig ? 'ok' : undefined); });
  const leiste = h('ol', { class: 'gs-schritte', 'aria-label': 'Schritte am Arbeitstisch' });
  g.kopf.append(leiste);
  g.fuss.append(melde.el);
  const aktion = h('div', { class: 'gs-aktion' });
  g.fuss.append(aktion);

  const gehe = (n: number): void => { schritt = n; weit = Math.max(weit, n); melde.setze(null); sig = ''; zeige(); };
  const onBack = (): boolean => {
    if (!fertig && schritt > 0 && lageJetzt() === 'glocke') { gehe(schritt - 1); return true; }
    return false;
  };
  const lageJetzt = (): ReturnType<typeof tischLage> | 'unbekannt' => { const s = lies(ctx); return s ? tischLage(s) : 'unbekannt'; };

  const zeige = (): void => {
    const s = lies(ctx); if (!s) return;
    const lage = fertig ? 'fertig' : tischLage(s);
    const neu = lage + '|' + schritt + '|' + weit;
    if (neu === sig) return; sig = neu;
    g.el.dataset.lage = lage;
    g.inhalt.textContent = ''; aktion.textContent = '';
    leiste.classList.toggle('aus', lage !== 'glocke');

    if (lage === 'glocke') {
      leiste.textContent = '';
      SCHRITTE.forEach((t, i) => {
        const erreicht = i <= weit;
        const li = taste('gs-schritt taste' + (i === schritt ? ' an' : '') + (i < schritt ? ' durch' : ''), [
          h('span', { class: 'gs-snr' }, i < schritt ? sym('ok', 20) : String(i + 1)), h('span', { class: 'gs-sname' }, t),
        ], () => { if (erreicht && i !== schritt) gehe(i); });
        if (!erreicht) { li.disabled = true; }
        if (i === schritt) li.setAttribute('aria-current', 'step');
        leiste.append(h('li', {}, li));
      });
      if (schritt === 0) {
        g.setKopf('Arbeitstisch / Schritt 1 von 4', 'Glocke auflegen', 'Die blaue Glocke aus dem Rucksack kommt auf die Unterlage.');
        g.inhalt.append(zeile({ titel: 'Blaue Glocke', unter: FLORA_NAME + ' · frisch gepflückt', wert: (s.inventory.glocke001 ?? 0) + ' ×', symbol: 'pflanze' }));
        aktion.append(haupt('Glocke auflegen', () => { ctx.host.sound('pflanze'); gehe(1); }));
      } else if (schritt === 1) {
        g.setKopf('Arbeitstisch / Schritt 2 von 4', 'Schachtel wählen', 'Wilhelm hat einen Stapel alter Schachteln dagelassen.');
        g.inhalt.append(
          zeile({ titel: 'Originalschachtel – gratis', unter: 'Aus Wilhelms altem Vorrat', status: 'Gewählt', gewaehlt: true, symbol: 'paket' }),
          zeile({ titel: 'Eigene Schachtel', unter: 'Kommt später mit deiner Firma', gesperrt: true }),
          zeile({ titel: 'Geschenkschachtel', unter: 'Noch nicht im Regal', gesperrt: true }),
        );
        aktion.append(haupt('Weiter zum Aroma', () => { ctx.host.sound('tipp'); gehe(2); }));
      } else if (schritt === 2) {
        g.setKopf('Arbeitstisch / Schritt 3 von 4', 'Aroma', 'Für Benno bleibt die Glocke, wie sie ist.');
        g.inhalt.append(zeile({ titel: 'Ohne Aroma', unter: 'Für Benno die Originalfarbe lassen', status: 'Gewählt', gewaehlt: true }));
        for (const a of AROMEN) g.inhalt.append(zeile({ titel: a, unter: AROMA_GRUND, gesperrt: true }));
        aktion.append(haupt('Zur Vorschau', () => { ctx.host.sound('tipp'); gehe(3); }));
      } else {
        g.setKopf('Arbeitstisch / Schritt 4 von 4', 'Vorschau', 'So geht das Muster in den Rucksack. Es kostet nichts.');
        g.inhalt.append(
          h('div', { class: 'gs-vorschau' }, h('span', { class: 'gs-vsym' }, sym('paket', 32)),
            h('span', { class: 'gs-vtxt' }, h('strong', {}, 'Muster 001'), h('span', {}, FLORA_NAME + ' · ohne Aroma'))),
          zeile({ titel: 'Schachtel', unter: 'Originalschachtel', status: 'Gratis' }),
          zeile({ titel: 'Aroma', unter: 'Ohne Aroma', status: 'Neutral' }),
        );
        aktion.append(haupt('Verpacken', async () => {
          const res = await sende(ctx, { t: 'PackSample', box: 'original', aroma: 'ohne' }, melde);
          if (!res || !res.ok) return;
          ctx.host.sound('falten'); fertig = true; sig = ''; zeige();
        }));
      }
      g.inhalt.scrollTop = 0;
      return;
    }

    if (lage === 'fertig') {
      g.setKopf('Arbeitstisch / Fertig', 'Muster 001', 'Verpackt. Die Schachtel liegt im Rucksack.');
      g.inhalt.append(zeile({ titel: 'Muster 001', unter: FLORA_NAME + ' · ohne Aroma · Originalschachtel', wert: (s.inventory.muster001 ?? 0) + ' ×', symbol: 'paket' }));
      melde.setze('Das Muster liegt im Rucksack. Der Tisch ist wieder frei.', 'gut');
      aktion.append(haupt('Fertig', () => ctx.close('ok')));
    } else if (lage === 'muster') {
      g.setKopf('Dachwohnung / Arbeitstisch', 'Arbeitstisch', 'Das Muster ist verpackt. Mehr gibt es hier gerade nicht zu tun.');
      g.inhalt.append(zeile({ titel: 'Muster 001', unter: FLORA_NAME + ' · ohne Aroma', wert: (s.inventory.muster001 ?? 0) + ' ×', symbol: 'paket' }));
      aktion.append(neben('Schließen', () => ctx.close()));
    } else if (lage === 'ersatz') {
      g.setKopf('Dachwohnung / Arbeitstisch', 'Muster weg?', 'Im Rucksack liegt kein Muster mehr. Aus Wilhelms Vorrat reicht es für genau einen Ersatz.');
      g.inhalt.append(zeile({ titel: 'Ersatzmuster', unter: FLORA_NAME + ' · ohne Aroma · Originalschachtel', status: 'Gratis', symbol: 'paket' }));
      aktion.append(haupt('Ersatz falten (einmalig gratis)', async () => {
        const res = await sende(ctx, { t: 'ReplaceSample' }, melde);
        if (!res || !res.ok) return;
        ctx.host.sound('falten'); fertig = true; sig = ''; zeige();
      }));
    } else if (lage === 'fehlt') {
      g.setKopf('Dachwohnung / Arbeitstisch', 'Arbeitstisch', 'Unterlage, Falzbein und ein Stapel alter Schachteln. Zum Verpacken fehlt noch etwas.');
      g.inhalt.append(zeile({ titel: 'Blaue Glocke', unter: 'Fehlt · wächst am reifen Topf auf der Fensterbank', status: 'Fehlt', warn: true, symbol: 'pflanze', mehrzeilig: true }));
      aktion.append(neben('Schließen', () => ctx.close()));
    } else {
      g.setKopf('Dachwohnung / Arbeitstisch', 'Arbeitstisch', 'Der Tisch ist frei. Neue Schachteln faltest du, sobald Paulas Vorrat da ist.');
      aktion.append(neben('Schließen', () => ctx.close()));
    }
  };
  zeige();

  return {
    el: g.el,
    closable: true,
    onBack,
    refresh: zeige,
    dispose() { ctx.host.focus(null); },
  };
};

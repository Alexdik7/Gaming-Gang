/** Pause: Weiter, Einstellungen, Speichern (mit ehrlicher Rückmeldung), Zum Titel. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { euroText, fehlerText, tagText, uhrText } from './logik';
import { frage, haupt, hinweis, lies, neben, Unter } from './teile';

export const pause: ScreenFn = ctx => {
  const unter = new Unter();
  const melde = hinweis();
  const stand = h('p', { class: 'unterzeile gs-pstand' });
  const zeige = (): void => { const s = lies(ctx); stand.textContent = s ? tagText(s.clock.day) + ' · ' + uhrText(s.clock.minute) + ' · ' + euroText(s.cent) : ''; };

  const speichere = async (grund: string): Promise<boolean> => {
    melde.setze(null);
    try {
      const ok = await ctx.host.session().save(grund);
      if (ok) { melde.setze('Gespeichert. Dein Stand ist sicher.', 'gut'); ctx.host.sound('bestaetigt'); }
      else { melde.setze('Speichern fehlgeschlagen. Versuch es noch einmal oder exportiere den Stand in den Einstellungen.', 'warn'); ctx.host.sound('fehler'); }
      return ok;
    } catch (e) {
      melde.setze('Speichern fehlgeschlagen: ' + fehlerText(e) + ' Exportiere den Stand in den Einstellungen.', 'warn');
      ctx.host.sound('fehler');
      return false;
    }
  };

  const karte = h('div', { class: 'gs-pkarte ein' },
    h('div', { class: 'oberzeile' }, 'Krautkiez / Grauhaven'),
    h('h1', { class: 'titel gs-titel' }, 'Pause'),
    stand, melde.el,
    haupt('Weiter', () => ctx.close('weiter')),
    neben('Einstellungen', () => { void ctx.open('einstellungen', 'pause'); }, 'einstellungen'),
    neben('Speichern', () => speichere('hand'), 'speichern'),
    neben('Zum Titel', async () => {
      const ja = await frage(el, unter, { titel: 'Zum Titel zurück?', ja: 'Speichern und zum Titel', text: ['Dein Stand wird vorher gespeichert.', 'Du machst später genau hier weiter.'] });
      if (!ja) return;
      if (await speichere('titel')) ctx.close('titel');
    }, 'tuer'));
  const el = h('div', { class: 'gs gs-pause', 'data-screen': 'pause' }, karte);
  zeige();

  return {
    el,
    closable: true,
    onBack: () => unter.zurueck(),
    refresh: zeige,
    dispose() { unter.alleZu(); },
  };
};

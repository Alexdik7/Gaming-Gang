/** Briefkasten (M01): Umschlag herausnehmen → Inhalt ansehen und öffnen → Wilhelms Brief lesen. Später zeigt er nur noch den Brief. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { euroText, umschlagOffen } from './logik';
import { fokus, haupt, hinweis, lies, sende, zeile } from './teile';
import { BRIEF, UMSCHLAG_CENT } from './vorgaben';

type Schritt = 'kasten' | 'umschlag' | 'brief';

export const brief: ScreenFn = ctx => {
  const s0 = lies(ctx);
  const schonOffen = !!s0 && umschlagOffen(s0);
  let schritt: Schritt = schonOffen ? 'brief' : 'kasten';
  /** Gutschrift aus dem Ereignis dieses Öffnens (nur dann wird sie angezeigt) */
  let gutschrift: number | null = null;
  const fokussiert = !schonOffen;
  if (fokussiert) ctx.host.focus('briefkasten');
  const melde = hinweis();

  const zurueck = (): void => { if (!onBack()) ctx.close(schritt === 'brief' ? 'gelesen' : undefined); };
  const g = fokus('brief', zurueck);

  const papier = (): HTMLElement => {
    const blatt = h('div', { class: 'gs-papier', role: 'document', 'aria-label': 'Wilhelms Brief', tabindex: '0' });
    for (const z of BRIEF) blatt.append(h('p', { class: z.art ? 'gs-p-' + z.art : '' }, z.text));
    return h('div', { class: 'gs-papierrahmen' }, blatt);
  };

  const baue = (): void => {
    g.el.dataset.schritt = schritt;
    g.inhalt.textContent = ''; g.fuss.textContent = '';
    g.fuss.append(melde.el);
    if (schritt === 'kasten') {
      g.setKopf('Treppenhaus / Briefkasten', 'Dein Briefkasten', 'Im Schlitz steckt ein dicker Umschlag. Dein Name steht drauf.');
      g.fuss.append(haupt('Umschlag herausnehmen', () => { ctx.host.sound('papier'); schritt = 'umschlag'; melde.setze(null); baue(); }));
    } else if (schritt === 'umschlag') {
      g.setKopf('Briefkasten / Umschlag', 'Wilhelms Umschlag', 'Schweres Papier, mit der Hand beschriftet. Das liegt drin:');
      g.inhalt.append(
        zeile({ titel: 'Brief', unter: 'Von Wilhelm, mit der Hand geschrieben', symbol: 'brief' }),
        zeile({ titel: 'Schlüssel', unter: 'Kiezstraße · Dachgeschoss', symbol: 'schluessel' }),
        zeile({ titel: 'Bargeld', unter: 'Für den Anfang', wert: euroText(UMSCHLAG_CENT), symbol: 'geld' }),
      );
      g.fuss.append(haupt('Umschlag öffnen', async () => {
        const res = await sende(ctx, { t: 'OpenEnvelope' }, melde);
        if (!res || !res.ok) return;
        const geld = res.events.find(e => e.t === 'money');
        gutschrift = geld && geld.t === 'money' && !res.repeated ? geld.delta : null;
        ctx.host.sound('papier');
        schritt = 'brief'; baue();
      }));
    } else {
      g.setKopf('Wilhelms Brief', 'Lies in Ruhe', null);
      if (gutschrift !== null) g.inhalt.append(h('div', { class: 'gs-quittung', role: 'status' },
        h('span', { class: 'gs-plus' }, '+' + euroText(gutschrift)), h('span', {}, 'Schlüssel und Brief liegen im Rucksack.')));
      g.inhalt.append(papier());
      g.fuss.append(haupt('Einstecken', () => ctx.close('gelesen')));
    }
    g.inhalt.scrollTop = 0;
  };
  const onBack = (): boolean => {
    if (schritt === 'umschlag') { schritt = 'kasten'; melde.setze(null); baue(); return true; }
    return false;
  };
  baue();

  return {
    el: g.el,
    closable: true,
    onBack,
    refresh(s) {
      // Wurde der Umschlag von anderer Stelle geöffnet, zeigt der Bildschirm nur noch den Brief.
      if (schritt !== 'brief' && umschlagOffen(s)) { schritt = 'brief'; baue(); }
    },
    dispose() { if (fokussiert) ctx.host.focus(null); },
  };
};

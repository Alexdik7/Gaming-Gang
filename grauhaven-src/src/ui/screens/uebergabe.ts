/** Übergabe an Benno (M06): seine Zeile, die Auftragskarte, eine Taste. Gebucht wird genau einmal – erst nach der Bestätigung der Simulation. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { bennoAuftrag, euroText, uebergabeLage } from './logik';
import { fokus, haupt, hinweis, lies, neben, sende, zaehle, zeile } from './teile';
import { BENNO_ZEILE, BENNO_ZEILE_KIEZKIND, FLORA_NAME } from './vorgaben';

export const uebergabe: ScreenFn = ctx => {
  ctx.host.focus('benno');
  const melde = hinweis();
  /** nach der Buchung: Betrag und Kontostand aus den Ereignissen */
  let quittung: { cent: number; vorher: number; nachher: number } | null = null;
  let stopp: (() => void) | null = null;
  let sig = '';
  const g = fokus('uebergabe', () => ctx.close(quittung ? 'ok' : undefined));

  const zeige = (): void => {
    const s = lies(ctx); if (!s) return;
    const lage = quittung ? 'quittung' : uebergabeLage(s);
    const o = bennoAuftrag(s);
    const neu = lage + '|' + (o ? o.id + o.status + o.preisCent : '') + '|' + (s.player.origin ?? '');
    if (neu === sig) return; sig = neu;
    g.el.dataset.lage = lage;
    g.inhalt.textContent = ''; g.fuss.textContent = ''; g.fuss.append(melde.el);
    const zitat = s.player.origin === 'kiezkind' ? BENNO_ZEILE_KIEZKIND : BENNO_ZEILE;

    if (lage === 'quittung' && quittung) {
      g.setKopf('Eck 24 / Innenhof', 'Benno', 'Übergeben. Das Muster gehört jetzt ihm.');
      const plus = h('span', { class: 'gs-plus' }, '+' + euroText(quittung.cent));
      const zahl = h('span', { class: 'gs-zahl' });
      g.inhalt.append(h('div', { class: 'gs-quittung gs-gross', role: 'status' }, plus, h('span', { class: 'gs-konto' }, 'Kontostand ', zahl)));
      stopp?.(); stopp = zaehle(zahl, quittung.vorher, quittung.nachher, 450, euroText, s.settings.wenigerBewegung);
      g.fuss.append(haupt('Weiter', () => ctx.close('ok')));
      return;
    }
    g.setKopf('Eck 24 / Innenhof', 'Benno', '„' + zitat + '“');
    if (!o || lage === 'kein_auftrag') {
      g.inhalt.append(zeile({ titel: 'Gerade kein Auftrag', unter: 'Benno hat im Moment nichts bestellt.' }));
      g.fuss.append(neben('Tschüss', () => ctx.close()));
      return;
    }
    const karte = zeile({
      titel: o.menge + ' × Muster 001', unter: FLORA_NAME + ' · ohne Aroma', symbol: 'paket',
      wert: lage === 'erledigt' ? undefined : euroText(o.preisCent), status: lage === 'erledigt' ? 'Erledigt' : undefined,
    });
    g.inhalt.append(karte);
    if (lage === 'bereit') {
      g.fuss.append(haupt('Muster übergeben', async () => {
        const vorher = lies(ctx)?.cent ?? 0;
        const res = await sende(ctx, { t: 'DeliverSample', order: o.id }, melde);
        if (!res || !res.ok) return;
        const geld = res.events.find(e => e.t === 'money');
        const lief = res.events.find(e => e.t === 'delivered');
        const nachher = geld && geld.t === 'money' ? geld.total : lies(ctx)?.cent ?? vorher;
        const cent = lief && lief.t === 'delivered' ? lief.cent : geld && geld.t === 'money' ? geld.delta : nachher - vorher;
        quittung = { cent, vorher: res.repeated ? nachher : nachher - cent, nachher };
        ctx.host.sound('geld');
        zeige();
      }));
    } else if (lage === 'annehmen') {
      melde.setze('Nimm erst Bennos Auftrag im Handy an. Dann steht der Preis fest.', 'info');
      g.fuss.append(neben('Handy öffnen', () => { ctx.close(); ctx.openPhone('auftraege'); }, 'telefon'));
    } else if (lage === 'kein_muster') {
      melde.setze('Dir fehlt das Muster. Am Arbeitstisch in der Dachwohnung kannst du Ersatz falten.', 'warn');
      g.fuss.append(neben('Später wiederkommen', () => ctx.close()));
    } else {
      g.fuss.append(neben('Tschüss', () => ctx.close()));
    }
  };
  zeige();

  return {
    el: g.el,
    closable: true,
    onBack: () => false,
    refresh: zeige,
    dispose() { stopp?.(); ctx.host.focus(null); },
  };
};

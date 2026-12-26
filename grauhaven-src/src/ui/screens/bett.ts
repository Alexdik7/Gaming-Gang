/** Bett: „Schlafen bis morgen?“ – Schlafen beendet den Tag und öffnet danach den Tagesbericht. */
import { h } from '../dom';
import type { ScreenFn } from './types';
import { offeneAuftraege, uhrText, type BerichtArg } from './logik';
import { fokus, haupt, hinweis, lies, neben, sende, zeile } from './teile';

export const bett: ScreenFn = ctx => {
  ctx.host.focus('bett');
  const melde = hinweis();
  let fertig = false;
  const g = fokus('bett', () => ctx.close());
  const offen = h('div', { class: 'gs-stapel' });
  const schlafen = haupt('Schlafen', async () => {
    const vor = lies(ctx); if (!vor) return;
    const tag = vor.clock.day;
    const res = await sende(ctx, { t: 'Sleep' }, melde);
    if (!res || !res.ok) return;
    fertig = true;
    const ev = res.events.find(e => e.t === 'day');
    const s = lies(ctx);
    const report = ev && ev.t === 'day' ? ev.report : s ? { ...s.today, ende: s.cent } : null;
    if (report) {
      const arg: BerichtArg = { tag, report, abschluss: true };
      await ctx.open('tagesbericht', JSON.stringify(arg));
    }
    ctx.close('geschlafen');
  });
  g.fuss.append(melde.el, schlafen, neben('Noch nicht', () => ctx.close()));
  g.inhalt.append(offen);

  const zeige = (): void => {
    const s = lies(ctx); if (!s || fertig) return;
    g.setKopf('Dachwohnung / Bett', 'Schlafen bis morgen?', 'Es ist ' + uhrText(s.clock.minute) + ' Uhr. Der Tag endet, dein Stand wird gesichert.');
    const o = offeneAuftraege(s);
    const sig = o.map(x => x.id + x.status).join('|');
    if (offen.dataset.sig === sig) return;
    offen.dataset.sig = sig; offen.textContent = '';
    for (const a of o) {
      offen.append(zeile({
        titel: a.status === 'aktiv' ? 'Ein Auftrag ist noch offen' : 'Ein Auftrag wartet im Handy',
        unter: a.von === 'benno' ? 'Benno wartet im Hof. Der Auftrag läuft dir nicht weg.' : 'Der Auftrag bleibt bis morgen bestehen.',
        status: a.status === 'aktiv' ? 'Aktiv' : 'Offen', symbol: 'auftraege', mehrzeilig: true,
      }));
    }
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

// @ts-check
import { h, icon, pageHead, card, fmtDate, fmtDateTime, badge, empty, ropes, plural } from '../core/ui.js';

const greeting = () => { const hr = new Date().getHours(); return hr < 11 ? 'Guten Morgen, Champ!' : hr < 17 ? 'Ab in den Ring!' : 'Starker Abend!'; };
import { loadAll, memberRows, offerState, getDraft } from '../services/data.js';
import * as db from '../core/db.js';

const eur0 = (/** @type {number} */ n) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
import { planLabel } from '../core/pricing.js';
import { countUp } from '../core/fx.js';

export async function render() {
  const d = await loadAll();
  const rows = memberRows(d);
  const active = rows.filter((r) => ['aktiv', 'auslaufend'].includes(r.state));
  const since = new Date(); since.setDate(since.getDate() - 30);
  const fresh = rows.filter((r) => new Date(r.m.createdAt) >= since);
  const expiring = rows.filter((r) => r.state === 'auslaufend');
  const offers = d.offers.filter((o) => ['entwurf', 'geplant'].includes(offerState(o)));
  const monthly = active.reduce((s, r) => s + (r.c?.price.monthly || 0), 0);

  /** @param {string} label @param {any} value @param {string} href @param {any} ic @param {string} tone @param {string} [sub] @param {boolean} [money] */
  const kpi = (label, value, href, ic, tone, sub, money = false) => h('a', { class: ['kpi', tone], href },
    h('span', { class: 'kpi-ico' }, icon(ic, 22)), typeof value === 'number' ? countUp(h('span', { class: 'kpi-val' }), value, money ? eur0 : undefined) : h('span', { class: 'kpi-val' }, String(value)), h('span', { class: 'kpi-lbl' }, label),
    sub ? h('span', { class: 'kpi-sub' }, sub) : null, h('span', { class: 'kpi-go' }, icon('chevR', 18)));

  const draft = await getDraft().catch(() => null);
  const demo = !!(await db.get('meta', 'demo'));
  const paused = rows.filter((r) => r.state === 'pausiert');
  /** Was heute ansteht – aus den Daten, die die App ohnehin kennt. @type {[string, string, string, any][]} */
  const todo = [];
  if (expiring.length) todo.push([`${plural(expiring.length, 'Vertrag läuft', 'Verträge laufen')} in den nächsten ${d.settings.expiringDays} Tagen aus`, 'Jetzt eine Verlängerung anbieten', '#/angebote/neu?vorlage=verlaengerung', 'clock']);
  if (draft?.personal?.firstName) todo.push([`Angefangene Anmeldung von ${draft.personal.firstName} ${draft.personal.lastName || ''}`.trim(), 'Fortsetzen oder verwerfen', '#/anmeldung', 'userPlus']);
  for (const o of d.offers) {
    if (offerState(o) === 'entwurf') todo.push([`Angebot „${o.name}“ ist noch ein Entwurf`, 'Fertigstellen und versenden', '#/angebote/' + o.id, 'mail']);
    if (offerState(o) === 'geplant') todo.push([`Angebot „${o.name}“ geht am ${fmtDate(o.scheduledAt)} raus`, 'Noch einmal ansehen', '#/angebote/' + o.id, 'calendar']);
  }
  if (paused.length) todo.push([`${plural(paused.length, 'Mitglied pausiert', 'Mitglieder pausieren')}`, 'Kurz nachfragen, wann es weitergeht', '#/mitglieder?f=pausiert', 'users']);
  if (!d.settings.street || !d.settings.phone) todo.push(['Adresse und Telefon deines Gyms fehlen noch', 'Erscheinen später in jeder Angebots-Mail', '#/einstellungen?tab=gym', 'sliders']);
  const todoCard = card('Heute zu tun', todo.length ? h('ul', { class: 'list todo' }, todo.slice(0, 5).map(([t, sub, href, ic]) =>
    h('li', null, h('a', { class: 'list-row', href }, h('span', { class: 'todo-ico' }, icon(ic, 20)), h('span', { class: 'grow' }, h('b', null, t), h('small', null, sub)), icon('chevR', 18)))))
    : h('p', { class: 'muted' }, 'Alles erledigt. Zeit fürs Training!'), h('span', { class: 'kicker' }, 'Deine nächsten Züge'));
  const recent = [...d.contracts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
  const name = (/** @type {string} */ id) => { const m = d.members.find((x) => x.id === id); return m ? `${m.firstName} ${m.lastName}` : '–'; };

  return h('div', { class: 'page' },
    pageHead('Dashboard', `${d.settings.name} · ${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}`,
      h('a', { class: 'btn primary big', href: '#/anmeldung' }, icon('userPlus', 22), 'Neue Anmeldung'), greeting()),
    ropes(),
    h('div', { class: 'kpis' },
      kpi('Aktive Mitglieder', active.length, '#/mitglieder?f=aktiv', 'users', 'blue', `von ${rows.length} insgesamt`),
      kpi('Neu dabei', fresh.length, '#/mitglieder?f=neu', 'userPlus', 'green', 'in den letzten 30 Tagen'),
      kpi('Laufen aus', expiring.length, '#/mitglieder?f=auslaufend', 'clock', 'amber', `in den nächsten ${d.settings.expiringDays} Tagen`),
      kpi('Offene Angebote', offers.length, '#/angebote', 'mail', 'violet', 'Entwurf oder geplant'),
      kpi('Beiträge pro Monat', monthly, '#/mitglieder?f=aktiv', 'trend', 'slate', `aus ${plural(active.length, 'aktivem Vertrag', 'aktiven Verträgen')}`, true)),
    todoCard,
    h('div', { class: 'grid-2' },
      card('Neu im Ring', recent.length ? h('ul', { class: 'list' }, recent.map((c) =>
        h('li', null, h('a', { class: 'list-row', href: '#/formulare/' + c.id },
          h('span', { class: 'avatar' }, name(c.memberId).split(' ').map((x) => x[0]).join('').slice(0, 2)),
          h('span', { class: 'grow' }, h('b', null, name(c.memberId)), h('small', null, `${planLabel(c.membership)} · ${fmtDateTime(c.createdAt)}`)),
          icon('chevR', 18))))) : empty('Noch keine Anmeldungen', 'Starte mit „Neue Anmeldung“.'),
      h('a', { class: 'link', href: '#/formulare' }, 'Alle Formulare')),
      card('Laufen bald aus', expiring.length ? h('ul', { class: 'list' }, expiring.sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0)).slice(0, 6).map((r) =>
        h('li', null, h('a', { class: 'list-row', href: '#/mitglieder/' + r.m.id },
          h('span', { class: 'grow' }, h('b', null, `${r.m.firstName} ${r.m.lastName}`), h('small', null, `${planLabel(r.c.membership)} · endet ${fmtDate(r.c.end)}`)),
          h('span', { class: 'pill amber' }, (r.daysLeft ?? 0) <= 0 ? 'heute' : r.daysLeft === 1 ? 'noch 1 Tag' : `noch ${r.daysLeft} Tage`))))) : empty('Alles im grünen Bereich', 'Keine Mitgliedschaft läuft demnächst aus.'),
      h('a', { class: 'link', href: '#/angebote/neu?vorlage=verlaengerung' }, 'Verlängerung anbieten'))),
    demo ? h('div', { class: 'info' }, icon('info', 22), h('span', null, h('b', null, 'Du siehst Beispieldaten. '), 'Nichts davon ist echt. Für den echten Start: Einstellungen → Sicherheit & Daten → Alle Daten löschen.')) : null);
}

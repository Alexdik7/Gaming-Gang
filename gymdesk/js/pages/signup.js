// @ts-check
/* Neue Anmeldung in 9 Runden – aus Sicht des neuen Mitglieds geschrieben.
   Kundenmodus („iPad übergeben“): Menü ausgeblendet, Willkommensseite, zurück nur mit Team-Passwort.
   Kopfzeile, Fortschritt und Fußleiste bleiben stehen; nur die Karte der Runde wechselt. */
import { h, replace, icon, field, showErrors, fmtEUR, fmtDate, fmtDateTime, toast, modal, debounce, today, daysUntil } from '../core/ui.js';
import { validate, personalSchema, membershipSchema, paymentSchema, fmtIban, cleanIban, ibanValid, ageOf } from '../core/validate.js';
import { calc, endDate, planLabel } from '../core/pricing.js';
import { loadAll, getDraft, saveDraft, dropDraft, completeSignup, applicableConsents } from '../services/data.js';
import { setGuard, setKiosk, go } from '../app.js';
import * as auth from '../core/auth.js';
import { signaturePad } from './signature.js';
import { confetti, roll } from '../core/fx.js';
import { contractView, PAY, INTERVAL_TXT } from './contractview.js';
import { BRAND } from '../core/brand.js';

const STEPS = ['Über dich', 'Deine Mitgliedschaft', 'Extras', 'Zahlung', 'Einverständnis', 'Überblick', 'Unterschrift', 'Abschluss', 'Geschafft'];
const SHORT = ['Über dich', 'Mitgliedschaft', 'Extras', 'Zahlung', 'Einverständnis', 'Überblick', 'Unterschrift', 'Abschluss', 'Fertig'];

/** Freundliche Hinweise, wenn in Runde 1 etwas fehlt. */
const MISSING = /** @type {Record<string,string>} */ ({
  salutation: 'Bitte wähle eine Anrede – „Keine Angabe“ ist auch okay.', firstName: 'Wie heißt du mit Vornamen?', lastName: 'Und dein Nachname?',
  birthDate: 'Wann hast du Geburtstag?', street: 'In welcher Straße wohnst du?', houseNo: 'Die Hausnummer fehlt noch.', zip: 'Die Postleitzahl fehlt noch.',
  city: 'In welchem Ort wohnst du?', phone: 'Unter welcher Nummer erreichen wir dich?', email: 'Deine E-Mail-Adresse fehlt noch.',
});
const READ = /** @type {Record<string,string>} */ ({ agb: 'AGB lesen', hausordnung: 'Hausordnung lesen', datenschutz: 'Datenschutzhinweise lesen', sepa: 'Mandat lesen' });

const blank = () => ({
  personal: { salutation: '', firstName: '', lastName: '', birthDate: '', street: '', houseNo: '', zip: '', city: '', phone: '', email: '', emergencyName: '', emergencyPhone: '' },
  planId: '', start: today(), addonIds: /** @type {string[]} */ ([]), payment: { method: 'sepa', holder: '', iban: '', note: '' },
  consents: /** @type {Record<string, boolean>} */ ({}), signature: /** @type {string|null} */ (null), draftId: /** @type {string|null} */ (null),
});

/** „24.12.1990“ oder ISO → ISO; alles andere bleibt, damit die Prüfung es melden kann. @param {string} v */
const toIso = (v) => {
  const t = v.trim(), m = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : t;
};

export async function render() {
  const d = await loadAll();
  const plans = d.plans.filter((p) => p.active), addons = d.addons.filter((a) => a.active);
  let draft = await getDraft();
  let f = blank(), step = 0, dirty = false, saving = false, done = /** @type {any} */ (null);
  let kiosk = false, welcome = false;
  /** @type {ReturnType<typeof signaturePad>|null} */ let pad = null;

  const root = h('div', { class: 'page signup' });
  const persist = debounce(() => { if (dirty && step < 8) saveDraft({ ...f, step }).catch(() => {}); }, 600);
  setGuard(() => (dirty && step < 8 ? 'Die Anmeldung ist noch nicht fertig. Möchtest du sie wirklich verlassen? Der Entwurf bleibt gespeichert (ohne Unterschrift).' : null));
  const touch = () => { dirty = true; persist(); refreshAside(); };

  const plan = () => plans.find((p) => p.id === f.planId);
  const included = (/** @type {string} */ id) => !!plan()?.includes?.includes(id);
  const chosen = () => addons.filter((a) => f.addonIds.includes(a.id) && !included(a.id));
  const price = () => (plan() ? calc(/** @type {any} */ (plan()), chosen()) : null);
  const snapshot = () => ({ personal: f.personal, membership: plan(), addons: chosen(), start: f.start, end: endDate(f.start, plan()?.termMonths || 1), price: price(), payment: f.payment,
    consents: applicableConsents(d.settings, f).map((/** @type {any} */ c) => ({ ...c, given: !!f.consents[c.key] })) });
  /** „49,90 € pro Monat“ bzw. „299,00 € pro Jahr“ */
  const costText = () => { const p = plan(), pr = price(); return !p || !pr ? '' : p.interval !== 'monatlich' ? `${fmtEUR(pr.intervalAmount)} pro ${INTERVAL_TXT[p.interval]}` : `${fmtEUR(pr.monthly)} pro Monat`; };

  /* ---------- „Deine Auswahl“: Knoten bleiben stehen, Werte rollen ---------- */
  const asPlan = h('p', { class: 'aside-plan' }), asList = h('ul', { class: 'aside-list' }), asPrice = h('b'), asOnce = h('b'), asFirst = h('b'), asIntB = h('b'), asIntL = h('span');
  const asInt = h('div', { class: 'aside-row' }, asIntL, asIntB);
  const asEmpty = h('p', { class: 'muted small' }, 'Noch keine Mitgliedschaft gewählt.');
  const asBody = h('div', { hidden: true }, asPlan, asList, h('div', { class: 'aside-price' }, h('span', null, 'Pro Monat'), asPrice), asInt,
    h('div', { class: 'aside-row' }, h('span', null, 'Einmalig zum Start'), asOnce), h('div', { class: 'aside-row first-pay' }, h('span', null, 'Erste Zahlung'), asFirst));
  const aside = h('aside', { class: 'sum-aside', hidden: true }, h('h3', null, 'Deine Auswahl'), asEmpty, asBody);
  let lastMonthly = 0;
  function refreshAside() {
    const p = plan(), pr = price();
    asEmpty.hidden = !!p; asBody.hidden = !p;
    if (!p || !pr) return;
    asPlan.textContent = planLabel(p);
    const lines = [...chosen().map((a) => [a.id, a.name, fmtEUR(a.price) + (a.billing === 'einmalig' ? ' einmalig' : '')]),
      ...addons.filter((a) => included(a.id)).map((a) => ['inc-' + a.id, a.name, 'inklusive']),
      ...(p.setupFee ? [['fee', 'Anmeldegebühr', fmtEUR(p.setupFee) + ' einmalig']] : [])];
    const have = new Map([...asList.children].map((li) => [/** @type {HTMLElement} */ (li).dataset.k, li]));
    replace(asList, lines.length ? lines.map(([k, n, v]) => {
      const li = have.get(k);
      if (li) { li.classList.remove('new'); return li; }
      return h('li', { class: 'new', dataset: { k } }, n, h('span', null, v));
    }) : h('li', { class: 'none', dataset: { k: 'none' } }, 'Keine Extras gewählt'));
    roll(asPrice, fmtEUR(pr.monthly), pr.monthly >= lastMonthly ? 1 : -1); lastMonthly = pr.monthly;
    asInt.hidden = p.interval === 'monatlich';
    asIntL.textContent = `Zahlung einmal im ${INTERVAL_TXT[p.interval]}`; asIntB.textContent = fmtEUR(pr.intervalAmount);
    roll(asOnce, pr.once ? fmtEUR(pr.once) : 'Keine Gebühr');
    roll(asFirst, fmtEUR((p.interval !== 'monatlich' ? pr.intervalAmount : pr.monthly) + pr.once));
  }

  /* ---------- Feste Teile der Seite ---------- */
  const titleText = h('span', { class: 'brush' }, 'Neue Anmeldung');
  const countEl = h('span', { class: 'step-count' });
  const tools = h('div', { class: 'signup-tools' });
  const kioskBar = h('div', { class: 'kiosk-bar', hidden: true }, h('img', { src: d.settings.logo || BRAND.logoLight, alt: d.settings.name }),
    h('span', null, 'Willkommen bei ', h('b', null, d.settings.name)));
  const top = h('div', { class: 'signup-top' }, h('h1', null, titleText), h('div', { class: 'signup-right' }, countEl, tools));
  const stepperEl = h('ol', { class: 'stepper', 'aria-label': 'Fortschritt' }, SHORT.map((s) => h('li', null, h('i', { class: 'bar' }), h('span', { class: 'st-lbl' }, s))));
  let card = h('div', { class: 'card step-card' });
  const grid = h('div', { class: 'signup-grid' }, card, aside);
  const backBtn = h('button', { class: 'btn big', type: 'button', onclick: back }, icon('chevL', 22), 'Zurück');
  const nextLabel = h('span', null, 'Weiter');
  const nextBtn = h('button', { class: 'btn primary big', type: 'button', onclick: next }, nextLabel, icon('chevR', 22));
  const foot = h('div', { class: 'step-foot' }, backBtn, nextBtn);
  replace(root, kioskBar, top, stepperEl, grid, foot);

  const setNextLabel = () => { nextLabel.textContent = step === 2 && !chosen().length ? 'Ohne Extras weiter' : step === 5 ? 'Weiter zur Unterschrift' : step === 6 ? 'Weiter zum Abschluss' : 'Weiter'; };

  let shown = -1;
  function draw() {
    const first = shown < 0;
    const dir = first || shown === step ? '' : step > shown ? 'from-right' : 'from-left';
    shown = step;
    pad?.destroy(); pad = null;
    const showAside = !welcome && step >= 1 && step <= 4;
    aside.hidden = !showAside;
    if (showAside) refreshAside();
    // Kopf, Fortschritt, Fuß: nur Zustände ändern
    titleText.textContent = step === 8 ? 'Geschafft!' : kiosk ? 'Deine Anmeldung' : 'Neue Anmeldung';
    replace(countEl, step < 8 && !welcome ? [h('b', null, `Runde ${step + 1}`), ' / 9'] : null);
    replace(tools, step < 8 ? (kiosk
      ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => askTeam(() => { setHandover(false); draw(); }) }, icon('lock', 16), 'Team')
      : h('button', { class: 'btn sm hand-btn', type: 'button', onclick: () => setHandover(true) }, icon('users', 18), 'iPad übergeben')) : null);
    kioskBar.hidden = !kiosk || welcome; // auf der Willkommensseite steht das Logo schon groß in der Karte
    stepperEl.hidden = welcome;
    [...stepperEl.children].forEach((li, i) => {
      li.classList.toggle('done', i < step); li.classList.toggle('now', i === step);
      i === step ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current');
    });
    grid.classList.toggle('with-aside', showAside);
    foot.hidden = welcome || step >= 7;
    backBtn.style.visibility = step > 0 ? '' : 'hidden';
    setNextLabel();
    // Karte der Runde tauschen
    const body = h('form', { class: 'step-body', novalidate: true, onsubmit: (/** @type {Event} */ e) => { e.preventDefault(); next(); } }, welcome ? welcomeView() : STEP_VIEWS[step]());
    const fresh = h('div', { class: ['card step-card', dir, welcome && 'welcome-card'] },
      step < 8 && !welcome ? h('span', { class: 'kicker' }, `Runde ${step + 1}`) : null, welcome || step === 8 ? null : h('h2', { class: 'step-title' }, STEPS[step]), body);
    card.replaceWith(fresh); card = fresh;
    if (step === 1) updateEnd();
    if (!first) { const y = root.getBoundingClientRect().top + scrollY - 12; if (scrollY > y) scrollTo(0, y); }
  }

  /** @param {number} s */
  const jump = (s) => { step = s; draw(); };
  function back() { if (step > 0) { step--; draw(); } }
  function next() {
    // Wer unterschrieben hat und direkt „Weiter“ tippt, hat damit bestätigt.
    if (step === 6 && !f.signature && pad && !pad.isEmpty()) { f.signature = pad.toDataURL(); dirty = true; }
    const errs = stepErrors();
    if (Object.keys(errs).length) {
      showErrors(root, errs);
      toast(step === 6 ? 'Hier fehlt noch deine Unterschrift.' : step === 4 ? 'Bitte bestätige noch die markierten Punkte.' : 'Da fehlt noch etwas – schau bitte auf die markierten Felder.', 'err');
      return;
    }
    if (step === 3 && f.payment.method === 'sepa') f.payment.iban = cleanIban(f.payment.iban);
    step++; draw(); persist();
  }
  function stepErrors() {
    if (step === 0) {
      const e = validate(f.personal, personalSchema);
      for (const k of Object.keys(e)) if (!String(/** @type {any} */ (f.personal)[k] || '').trim() && MISSING[k]) e[k] = MISSING[k];
      return e;
    }
    if (step === 1) return validate(f, membershipSchema());
    if (step === 3) return validate(f.payment, paymentSchema);
    if (step === 4) {
      /** @type {Record<string,string>} */ const e = {};
      for (const c of applicableConsents(d.settings, f)) if (c.required && !f.consents[c.key]) e['consent_' + c.key] = 'Diesen Punkt brauchen wir für deinen Vertrag.';
      return e;
    }
    if (step === 6 && !f.signature) return { signature: 'Bitte unterschreibe im Feld und tippe auf „Unterschrift bestätigen“.' };
    return {};
  }

  /* ---------- Kundenmodus ---------- */
  /** @param {boolean} on */
  function setHandover(on) {
    kiosk = on; setKiosk(on);
    if (on) {
      draft = null; // fremde Entwürfe gehen das neue Mitglied nichts an
      welcome = step === 0 && !dirty;
      toast('Kundenmodus an – das Menü ist ausgeblendet.', 'info');
    } else welcome = false;
    draw();
  }
  /** Nur das Team kommt zurück: App-Passwort. @param {() => void} then */
  function askTeam(then) {
    const pw = /** @type {HTMLInputElement} */ (h('input', { type: 'password', autocomplete: 'off', 'aria-label': 'Team-Passwort' }));
    const err = h('p', { class: 'err', role: 'alert' });
    const ok = async () => {
      try { await auth.verify(pw.value); md.close(); then(); }
      catch (x) { err.textContent = /** @type {Error} */ (x).message; pw.value = ''; pw.focus(); }
    };
    const md = modal({ title: 'Nur für unser Team', body: [h('p', { class: 'muted' }, 'Mit dem Passwort der App geht es zurück in die Verwaltung.'),
      h('form', { class: 'field', onsubmit: (/** @type {Event} */ e) => { e.preventDefault(); ok(); } }, h('label', null, 'Passwort'), pw), err],
    actions: [h('button', { class: 'btn', type: 'button', onclick: () => md.close() }, 'Abbrechen'), h('button', { class: 'btn primary', type: 'button', onclick: ok }, 'Zurück zum Team')] });
  }
  const welcomeView = () => h('div', { class: 'welcome' },
    h('img', { class: 'welcome-logo', src: d.settings.logo || BRAND.logoLight, alt: d.settings.name }),
    h('span', { class: 'kicker big' }, 'Schön, dass du da bist!'),
    h('h2', { class: 'step-title' }, 'In 4 Minuten im Team'),
    h('p', null, `Wir fragen nur, was wir für deinen Vertrag bei ${d.settings.name} wirklich brauchen. Am Ende unterschreibst du direkt hier auf dem iPad.`),
    h('ul', { class: 'welcome-points' },
      h('li', null, icon('clock', 22), h('span', null, h('b', null, '9 kurze Runden'), h('small', null, 'Du siehst immer, wo du gerade bist.'))),
      h('li', null, icon('card', 22), h('span', null, h('b', null, 'IBAN bereithalten'), h('small', null, 'Nur, wenn du per Lastschrift zahlen möchtest.'))),
      h('li', null, icon('shield', 22), h('span', null, h('b', null, 'Deine Daten bleiben hier'), h('small', null, 'Verschlüsselt auf diesem Gerät, nicht im Internet.')))),
    h('button', { class: 'btn primary huge go-btn', type: 'button', onclick: () => { welcome = false; draw(); } }, 'Los geht’s', icon('chevR', 24)),
    h('p', { class: 'muted small' }, 'Fragen? Unser Team an der Theke hilft dir gern.'));

  /* ---------- Bausteine ---------- */
  /** @param {string} name @param {string} label @param {Partial<Parameters<typeof field>[0]>} [o] */
  const pf = (name, label, o = {}) => field({ name, label, value: /** @type {any} */ (f.personal)[name], onInput: (v) => { /** @type {any} */ (f.personal)[name] = v; touch(); }, ...o });
  const NAME = { autocapitalize: 'words', autocorrect: 'off', spellcheck: 'false' };

  /** @param {string} name @param {string[][]} opts @param {string} value @param {(v:string)=>void} on @param {string} label */
  function segmented(name, opts, value, on, label) {
    const wrap = h('div', { class: 'field wide', dataset: { field: name } }, h('span', { class: 'lbl' }, label),
      h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label }, opts.map(([v, l]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === value), class: v === value ? 'on' : '',
        onclick: (/** @type {Event} */ e) => {
          wrap.querySelectorAll('.seg button').forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-checked', 'false'); });
          const t = /** @type {HTMLElement} */ (e.currentTarget); t.classList.add('on'); t.setAttribute('aria-checked', 'true');
          wrap.classList.remove('invalid'); const er = wrap.querySelector('.err'); if (er) er.textContent = '';
          on(v);
        } }, l))),
      h('p', { class: 'err', role: 'alert' }));
    return wrap;
  }

  function birthField() {
    const cur = f.personal.birthDate;
    const w = pf('birthDate', 'Geburtsdatum', { required: true, inputmode: 'numeric', placeholder: 'TT.MM.JJJJ', hint: 'Zum Beispiel 24.12.1990', attrs: { maxlength: 10 },
      value: /^\d{4}-\d{2}-\d{2}$/.test(cur) ? fmtDate(cur) : cur, onInput: () => {} });
    const inp = /** @type {HTMLInputElement} */ (w.querySelector('input'));
    inp.addEventListener('input', (e) => {
      let v = inp.value;
      if (/** @type {InputEvent} */ (e).inputType?.startsWith('insert')) { // Punkte beim Tippen ergänzen
        if (/^\d{8}$/.test(v)) v = `${v.slice(0, 2)}.${v.slice(2, 4)}.${v.slice(4)}`;
        else if (/^\d{2}$/.test(v) || /^\d{2}\.\d{2}$/.test(v)) v += '.';
        if (v !== inp.value) inp.value = v;
      }
      f.personal.birthDate = toIso(v); touch();
    });
    return w;
  }

  const recap = () => {
    const p = plan(), pr = price();
    if (!p || !pr) return null;
    return h('div', { class: 'recap' }, h('span', { class: 'kicker' }, 'Das Wichtigste auf einen Blick'), h('b', { class: 'recap-plan' }, planLabel(p)),
      h('span', { class: 'recap-price' }, costText(), pr.once ? h('small', null, ` · einmalig ${fmtEUR(pr.once)} zum Start`) : null),
      h('span', { class: 'recap-when' }, `Start am ${fmtDate(f.start)}`, p.autoRenew ? ' · monatlich kündbar' : ` · läuft bis ${fmtDate(endDate(f.start, p.termMonths))}`));
  };

  /* ---------- Die 9 Runden ---------- */
  const STEP_VIEWS = [
    () => h('div', null,
      draft?.personal && !dirty && !kiosk ? h('div', { class: 'notice' }, icon('info', 22), h('div', { class: 'grow' }, h('b', null, 'Offener Entwurf gefunden'),
        h('small', null, `${draft.personal.firstName || '(ohne Namen)'} ${draft.personal.lastName || ''} · gespeichert ${fmtDateTime(draft.savedAt)}`)),
        h('button', { class: 'btn', type: 'button', onclick: async () => { await dropDraft(); draft = null; draw(); } }, 'Verwerfen'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => { const { step: s, savedAt, id, ...rest } = draft; f = { ...blank(), ...rest, signature: null, draftId: 'signup' }; dirty = true; draft = null; step = Math.min(s || 0, 5); draw(); } }, 'Fortsetzen')) : null,
      h('div', { class: 'form-grid' },
        segmented('salutation', [['Frau', 'Frau'], ['Herr', 'Herr'], ['Divers', 'Divers'], ['Keine Angabe', 'Keine Angabe']], f.personal.salutation, (v) => { f.personal.salutation = v; touch(); }, 'Anrede *'),
        pf('firstName', 'Vorname', { required: true, attrs: NAME }),
        pf('lastName', 'Nachname', { required: true, attrs: NAME }),
        birthField(),
        h('div', { class: 'gap' }),
        pf('street', 'Straße', { required: true, attrs: NAME }),
        pf('houseNo', 'Hausnummer', { required: true }),
        pf('zip', 'PLZ', { required: true, inputmode: 'numeric', attrs: { maxlength: 5 } }),
        pf('city', 'Ort', { required: true, attrs: NAME }),
        pf('phone', 'Telefonnummer', { required: true, type: 'tel', inputmode: 'tel', hint: 'Falls wir dich kurzfristig erreichen müssen – zum Beispiel, wenn ein Training ausfällt.' }),
        pf('email', 'E-Mail-Adresse', { required: true, type: 'email', inputmode: 'email', attrs: { autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' },
          hint: 'Für deine Vertragsunterlagen. Werbung bekommst du nur, wenn du später zustimmst.' }),
        h('h3', { class: 'sub-title wide' }, 'Für den Notfall ', h('small', null, '(freiwillig)')),
        h('p', { class: 'muted small wide tight' }, 'Wen sollen wir anrufen, falls im Training mal etwas passiert?'),
        pf('emergencyName', 'Name', { attrs: NAME }),
        pf('emergencyPhone', 'Telefonnummer', { type: 'tel', inputmode: 'tel' }))),

    () => h('div', null,
      plans.length ? h('div', { class: 'choice-grid plans', dataset: { field: 'planId' }, role: 'radiogroup', 'aria-label': 'Mitgliedschaft' }, plans.map((p) => {
        const perMonth = calc(/** @type {any} */ (p), []).planMonthly;
        const lines = String(p.description || '').split('\n').map((l) => l.trim()).filter(Boolean);
        const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(f.planId === p.id), class: ['choice', f.planId === p.id && 'on', p.featured && 'featured'], onclick: () => {
          f.planId = p.id; f.addonIds = f.addonIds.filter((id) => !included(id)); touch();
          b.parentElement?.querySelectorAll('.choice').forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); });
          b.classList.add('on'); b.setAttribute('aria-checked', 'true'); b.parentElement?.classList.remove('invalid');
          const er = b.parentElement?.querySelector('.err'); if (er) er.textContent = '';
          updateEnd();
        } },
        h('span', { class: 'choice-check' }, icon('check', 18)),
        p.featured ? h('span', { class: 'tagline star' }, 'Beliebt') : h('span', { class: 'tagline' }, p.category || ''),
        h('b', { class: 'choice-name' }, planLabel(p)),
        h('span', { class: 'choice-price' }, fmtEUR(perMonth), h('small', null, ' / Monat')),
        p.interval !== 'monatlich' ? h('span', { class: 'choice-note' }, `einmal im ${INTERVAL_TXT[p.interval]} ${fmtEUR(p.price)}`) : null,
        lines.length ? h('ul', { class: 'choice-list' }, lines.map((l) => h('li', null, icon('check', 16), l))) : null,
        h('span', { class: 'choice-meta' }, p.autoRenew ? `Jeden Monat kündbar (${p.noticeWeeks} Wochen vorher)` : `${p.termMonths} Monate Laufzeit · Kündigung ${p.noticeWeeks} Wochen vorher`,
          h('br'), p.setupFee ? `Anmeldegebühr einmalig ${fmtEUR(p.setupFee)}` : 'Keine Anmeldegebühr'));
        return b;
      }), h('p', { class: 'err wide', role: 'alert' })) : h('p', { class: 'notice' }, 'Es sind noch keine Mitgliedschaften angelegt. Bitte unter Einstellungen → Mitgliedschaften anlegen.'),
      h('div', { class: 'form-grid' }, field({ name: 'start', label: 'Wann möchtest du starten?', type: 'date', required: true, value: f.start, onInput: (v) => { f.start = v; touch(); updateEnd(); } }),
        h('div', { class: 'end-info', id: 'end-info' }))),

    () => h('div', null, h('p', { class: 'lead' }, 'Such dir aus, was zu dir passt – oder lass es einfach weg.'),
      addons.length ? h('div', { class: 'choice-grid', role: 'group', 'aria-label': 'Extras' }, addons.map((a) => {
        if (included(a.id)) return h('div', { class: 'choice small included', 'aria-disabled': 'true' }, h('span', { class: 'tagline star' }, 'Schon dabei'), h('b', { class: 'choice-name' }, a.name),
          h('span', { class: 'choice-desc' }, `In ${plan()?.name} enthalten – kostet dich nichts extra.`));
        const on = f.addonIds.includes(a.id);
        const b = h('button', { type: 'button', role: 'checkbox', 'aria-checked': String(on), class: ['choice small', on && 'on'], onclick: () => {
          const has = f.addonIds.includes(a.id);
          f.addonIds = has ? f.addonIds.filter((x) => x !== a.id) : [...f.addonIds, a.id];
          b.classList.toggle('on', !has); b.setAttribute('aria-checked', String(!has)); touch(); setNextLabel();
        } }, h('span', { class: 'choice-check' }, icon('check', 18)), h('b', { class: 'choice-name' }, a.name),
        h('span', { class: 'choice-price' }, fmtEUR(a.price), h('small', null, a.billing === 'monatlich' ? ' / Monat' : ' einmalig')),
        h('span', { class: 'choice-desc' }, a.description || ''));
        return b;
      })) : h('p', { class: 'muted' }, 'Zurzeit gibt es keine Extras.')),

    () => {
      if (!f.payment.holder && f.personal.firstName) f.payment.holder = `${f.personal.firstName} ${f.personal.lastName}`.trim();
      const sepa = h('div', { class: 'form-grid' });
      const drawSepa = () => {
        sepa.replaceChildren();
        if (f.payment.method === 'sepa') {
          const ok = h('span', { class: 'ok-note' });
          const ibanField = field({ name: 'iban', label: 'IBAN', required: true, value: fmtIban(f.payment.iban), placeholder: 'DE00 0000 0000 0000 0000 00', autocomplete: 'off',
            attrs: { autocapitalize: 'characters', autocorrect: 'off', spellcheck: 'false', maxlength: 42 }, hint: 'Steht auf deiner Bankkarte. Wir speichern sie verschlüsselt und zeigen sie später nur verdeckt an.',
            onInput: (v) => { f.payment.iban = cleanIban(v); touch(); mark(v); } });
          const mark = (/** @type {string} */ v) => { const good = ibanValid(v); ibanField.classList.toggle('valid', good); const t = good ? '✓ Passt – die IBAN ist gültig' : ''; if (ok.textContent !== t) ok.textContent = t; };
          const inp = /** @type {HTMLInputElement} */ (ibanField.querySelector('input'));
          inp.addEventListener('blur', () => { inp.value = fmtIban(inp.value); });
          ibanField.appendChild(ok); mark(f.payment.iban);
          sepa.append(h('p', { class: 'muted wide tight' }, 'Bequem: Dein Beitrag wird automatisch abgebucht – du musst an nichts denken.'),
            field({ name: 'holder', label: 'Kontoinhaber/in', required: true, value: f.payment.holder, attrs: NAME, hint: ageOf(f.personal.birthDate) < 18 ? 'Bei unter 18-Jährigen: Name der Person, der das Konto gehört.' : undefined, onInput: (v) => { f.payment.holder = v; touch(); } }), ibanField);
        } else {
          sepa.append(h('div', { class: 'info wide' }, icon('info', 22), h('span', null, f.payment.method === 'bar' ? 'Du zahlst bar an der Theke. Wir speichern keine Bankdaten von dir.' :
            f.payment.method === 'ueberweisung' ? 'Du überweist deinen Beitrag selbst. Unsere Bankverbindung findest du in deinen Vertragsunterlagen.' : 'Sag uns kurz, wie du zahlen möchtest – unser Team trägt es hier ein.')),
          f.payment.method === 'sonstige' ? field({ name: 'note', label: 'So möchte ich zahlen', value: f.payment.note, wide: true, onInput: (v) => { f.payment.note = v; touch(); } }) : null);
        }
      };
      drawSepa();
      return h('div', null, h('div', { class: 'form-grid' }, segmented('method', Object.entries(PAY), f.payment.method, (v) => { f.payment.method = v; touch(); drawSepa(); }, 'Wie möchtest du zahlen? *')), sepa);
    },

    () => {
      const list = applicableConsents(d.settings, f);
      const left = h('p', { class: 'left-note', 'aria-live': 'polite' });
      const count = () => { const n = list.filter((/** @type {any} */ c) => c.required && !f.consents[c.key]).length; left.textContent = n ? `Noch ${n} ${n === 1 ? 'Pflichtpunkt' : 'Pflichtpunkte'} offen` : '✓ Alle Pflichtpunkte bestätigt'; left.classList.toggle('good', !n); };
      const item = (/** @type {any} */ c) => {
        const text = h('div', { class: 'legal-text', hidden: true }, d.settings.legal[c.text] || 'Der vollständige Text liegt an der Theke aus.');
        const cb = h('input', { type: 'checkbox', checked: !!f.consents[c.key], onchange: (/** @type {Event} */ e) => {
          f.consents[c.key] = /** @type {HTMLInputElement} */ (e.target).checked; touch(); count();
          wrap.classList.toggle('checked', !!f.consents[c.key]); wrap.classList.remove('invalid'); const er = wrap.querySelector('.err'); if (er) er.textContent = '';
        } });
        const wrap = h('div', { class: ['consent', f.consents[c.key] && 'checked'], dataset: { field: 'consent_' + c.key } },
          h('label', { class: 'check-row' }, cb, h('span', null, h('b', null, c.label, c.required ? h('em', { class: 'req' }, ' *') : null))),
          h('button', { type: 'button', class: 'btn ghost sm', 'aria-expanded': 'false', onclick: (/** @type {Event} */ e) => {
            text.hidden = !text.hidden; /** @type {HTMLElement} */ (e.currentTarget).setAttribute('aria-expanded', String(!text.hidden));
          } }, icon('file', 16), READ[c.key] || 'Text lesen'), text, h('p', { class: 'err', role: 'alert' }));
        return wrap;
      };
      const must = list.filter((/** @type {any} */ c) => c.required), may = list.filter((/** @type {any} */ c) => !c.required);
      count();
      return h('div', null, h('p', { class: 'lead' }, 'Kurz und ehrlich: Die Punkte mit * brauchen wir für deinen Vertrag. Alles andere ist freiwillig – du entscheidest.'),
        h('div', { class: 'consents' }, h('h3', { class: 'group-title' }, 'Brauchen wir für deinen Vertrag'), must.map(item), left,
          may.length ? h('h3', { class: 'group-title' }, 'Freiwillig – du entscheidest') : null, may.map(item)));
    },

    () => h('div', null, recap(), h('p', { class: 'lead' }, 'Schau bitte kurz drüber: Stimmt alles? Über „Ändern“ kannst du jede Angabe korrigieren. Danach unterschreibst du direkt hier.'),
      contractView(snapshot(), { onEdit: jump, showIban: true })),

    () => {
      const minor = ageOf(f.personal.birthDate) < 18;
      const status = h('p', { class: 'err', role: 'alert' });
      const confirmBtn = h('button', { type: 'button', class: 'btn primary big', disabled: true, onclick: () => {
        if (!pad || pad.isEmpty()) { status.textContent = 'Das war noch etwas kurz – bitte unterschreibe einmal vollständig.'; return; }
        f.signature = pad.toDataURL(); dirty = true; draw();
        toast('Unterschrift bestätigt.');
      } }, icon('check', 22), 'Unterschrift bestätigen');
      const area = h('div', { class: 'sig-area', dataset: { field: 'signature' } });
      if (f.signature) {
        area.append(h('figure', { class: 'sig-preview big' }, h('img', { src: f.signature, alt: 'Bestätigte Unterschrift' }), h('figcaption', null, icon('check', 18), 'Unterschrift bestätigt')),
          h('div', { class: 'row-btns' }, h('button', { type: 'button', class: 'btn big', onclick: () => { f.signature = null; draw(); } }, icon('pen', 20), 'Neu unterschreiben')));
      } else {
        pad = signaturePad({ onChange: (empty) => { confirmBtn.toggleAttribute('disabled', empty); status.textContent = ''; } });
        area.append(pad.el, h('div', { class: 'row-btns' },
          h('button', { type: 'button', class: 'btn big', onclick: () => pad?.clear() }, icon('pen', 20), 'Nochmal versuchen'), confirmBtn), status);
      }
      const p = plan();
      return h('div', null,
        h('div', { class: 'sig-intro' }, h('p', { class: 'lead' }, 'Fast geschafft! Lies dir den Satz kurz durch und unterschreibe darunter – so wie auf einem Blatt Papier.'),
          h('blockquote', null, `Ich, ${f.personal.firstName} ${f.personal.lastName}, beantrage die Mitgliedschaft „${p ? planLabel(p) : ''}“ ab ${fmtDate(f.start)} zu ${costText()} und bestätige die Richtigkeit meiner Angaben.`),
          h('p', { class: 'muted small' }, `${d.settings.city || 'Ort'}, ${fmtDate(today())}`),
          minor ? h('div', { class: 'info warn' }, icon('alert', 22), h('span', null, 'Du bist noch nicht 18. Deshalb brauchen wir zusätzlich die Unterschrift einer erziehungsberechtigten Person – unser Team hilft euch dabei.')) : null),
        area);
    },

    () => h('div', null, recap(),
      h('figure', { class: 'sig-preview' }, h('img', { src: f.signature || '', alt: 'Deine Unterschrift' }), h('figcaption', null, icon('check', 18), 'Deine Unterschrift')),
      h('details', { class: 'sum-details' }, h('summary', null, 'Alle Angaben noch einmal ansehen'), contractView(snapshot(), { signature: f.signature, onEdit: jump })),
      h('p', { class: 'lead' }, 'Mit dem Tippen auf den Button schließt du deine Mitgliedschaft verbindlich ab.'),
      h('div', { class: 'final-bar' }, h('button', { type: 'button', class: 'btn big', onclick: back }, icon('chevL', 22), 'Zurück'),
        h('button', { type: 'button', class: 'btn success huge', onclick: finish }, icon('check', 24), 'Anmeldung verbindlich abschließen'))),

    () => {
      const c = done.contract, m = done.member, hours = String(d.settings.hours || '').split('\n')[0];
      return h('div', { class: 'success-box' }, h('img', { class: 'success-gloves', src: 'assets/gloves.png', alt: '' }),
        h('span', { class: 'kicker big' }, `Willkommen im Team, ${m.firstName}!`),
        h('h2', null, 'Mitgliedschaft erfolgreich abgeschlossen.'),
        h('p', { class: 'lead' }, daysUntil(c.start) <= 0 ? 'Stark, dass du dabei bist. Du kannst ab sofort bei uns trainieren.' : `Stark, dass du dabei bist. Ab dem ${fmtDate(c.start)} kannst du bei uns trainieren.`),
        h('div', { class: 'ids' }, h('div', null, h('small', null, 'Deine Mitgliedsnummer'), h('b', null, m.memberNo)), h('div', null, h('small', null, 'Deine Vertragsnummer'), h('b', null, c.contractNo))),
        h('div', { class: 'next-steps' }, h('h3', null, 'So geht es jetzt weiter'), h('ol', null,
          h('li', null, 'Gib das iPad zurück an unser Team – wir zeigen dir Ring, Umkleide und Trainingsplan.'),
          h('li', null, c.payment.method === 'sepa' ? 'Dein Beitrag wird automatisch abgebucht. Du musst nichts weiter tun.' : c.payment.method === 'bar' ? 'Deinen ersten Beitrag zahlst du gleich an der Theke.' : 'Wie du deinen Beitrag zahlst, klären wir gleich an der Theke.'),
          h('li', null, 'Deine Vertragsunterlagen bekommst du von uns.', hours ? ` Wir sehen uns beim Training: ${hours}.` : ' Wir sehen uns beim Training!'))),
        kiosk
          ? h('div', { class: 'row-btns center' }, h('button', { type: 'button', class: 'btn primary huge', onclick: () => askTeam(() => { setHandover(false); }) }, icon('users', 24), 'Fertig – iPad zurückgeben'))
          : h('div', { class: 'row-btns center staff-row' },
            h('button', { type: 'button', class: 'btn primary huge', onclick: () => { f = blank(); step = 0; dirty = false; done = null; draft = null; lastMonthly = 0; draw(); } }, icon('userPlus', 24), 'Nächste Anmeldung'),
            h('a', { class: 'btn big', href: '#/mitglieder/' + m.id }, 'Mitglied öffnen'),
            h('a', { class: 'btn big', href: '#/formulare/' + c.id }, 'Formular ansehen')));
    },
  ];

  function updateEnd() {
    const el = root.querySelector('#end-info');
    const p = plan();
    if (!el) return;
    replace(el, p && f.start ? h('div', null, h('small', null, p.autoRenew ? 'Läuft monatlich weiter' : 'Dein Vertrag läuft bis'), h('b', null, p.autoRenew ? 'bis du kündigst' : fmtDate(endDate(f.start, p.termMonths)))) : h('small', { class: 'muted' }, 'Das Vertragsende rechnen wir für dich aus.'));
  }

  async function finish() {
    if (saving) return;
    const all = { ...f, addonIds: chosen().map((a) => a.id), draftId: 'signup' };
    saving = true;
    const btn = root.querySelector('.btn.success');
    btn?.setAttribute('disabled', ''); if (btn) btn.textContent = 'Wird gespeichert …';
    try {
      done = await completeSignup(all, d);
      dirty = false; step = 8; draw(); confetti();
    } catch (e) {
      const errs = /** @type {any} */ (e).errors || {};
      const first = Object.keys(errs)[0] || '';
      toast(/** @type {Error} */ (e).message + (first ? ' ' + errs[first] : ''), 'err');
      if (first) step = first === 'signature' ? 6 : first.startsWith('consent_') ? 4 : ['planId', 'start'].includes(first) ? 1 : ['method', 'holder', 'iban'].includes(first) ? 3 : 0;
      draw(); if (first) showErrors(root, errs);
    } finally { saving = false; }
  }

  draw();
  return root;
}
export { go };

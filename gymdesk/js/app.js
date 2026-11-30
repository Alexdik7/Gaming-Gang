// @ts-check
/* App-Hülle: Zugangsschutz, Navigation, Hash-Router, Verlassen-Schutz. */
import { h, replace, icon, toast, confirmDialog, loading } from './core/ui.js';
import * as db from './core/db.js';
import * as auth from './core/auth.js';
import { getSettings, maintenance } from './services/data.js';
import { BRAND } from './core/brand.js';
import { initFx, slideInk, transition } from './core/fx.js';

/** Gleitende Markierung in Seitenleiste und Tab-Leiste nachführen. */
function moveGlow() {
  for (const [bar, ink] of [['.side nav', '.nav-glow'], ['.tabbar', '.tab-glow']]) {
    const b = /** @type {HTMLElement|null} */ (document.querySelector(bar)), i = /** @type {HTMLElement|null} */ (document.querySelector(ink));
    if (b && i) { if (b.querySelector('.active')) slideInk(b, i, '.active', 'y'); else i.style.opacity = '0'; }
  }
}
addEventListener('resize', moveGlow);

const NAV = /** @type {const} */ ([
  ['dashboard', 'Dashboard', 'grid'], ['anmeldung', 'Neue Anmeldung', 'userPlus'], ['mitglieder', 'Mitglieder', 'users'],
  ['formulare', 'Formulare', 'file'], ['angebote', 'Angebote', 'mail'], ['einstellungen', 'Einstellungen', 'sliders'],
]);

/** @type {Record<string, () => Promise<any>>} */
const PAGES = {
  dashboard: () => import('./pages/dashboard.js'), anmeldung: () => import('./pages/signup.js'),
  mitglieder: () => import('./pages/members.js'), formulare: () => import('./pages/forms.js'),
  angebote: () => import('./pages/offers.js'), einstellungen: () => import('./pages/settings.js'),
};

const root = /** @type {HTMLElement} */ (document.getElementById('app'));
/** @type {HTMLElement|null} */ let main = null;
/** @type {(() => string|null)|null} */ let guard = null;
let current = '';
let ignore = false;
let renderId = 0;

/** Seiten können einen Verlassen-Schutz setzen (gibt Warntext zurück oder null). @param {(() => string|null)|null} fn */
export function setGuard(fn) { guard = fn; }
/** @param {string} hash */
export function go(hash) { location.hash = hash; }

/** Kundenmodus: Das iPad liegt beim neuen Mitglied – Menü weg, kein Weg zu anderen Daten. @param {boolean} on */
export function setKiosk(on) { document.body.classList.toggle('handover', on); if (!on) moveGlow(); }
export const isKiosk = () => document.body.classList.contains('handover');

addEventListener('beforeunload', (e) => { if (guard?.()) { e.preventDefault(); e.returnValue = ''; } });

function parse() {
  const raw = location.hash.replace(/^#\/?/, '') || 'dashboard';
  const [path, qs] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  return { page: parts[0] || 'dashboard', params: parts.slice(1), query: Object.fromEntries(new URLSearchParams(qs || '')) };
}

async function onHash() {
  if (ignore) { ignore = false; return; }
  if (!db.hasKey()) return;
  if (isKiosk() && parse().page !== 'anmeldung') { // im Kundenmodus führt kein Weg aus der Anmeldung
    ignore = true; location.hash = current || '#/anmeldung';
    toast('Bitte gib das iPad kurz an unser Team zurück.', 'info');
    return;
  }
  const msg = guard?.();
  if (msg && location.hash !== current) {
    const leave = await confirmDialog({ title: 'Anmeldung verlassen?', text: msg, ok: 'Verlassen', cancel: 'Weiter ausfüllen', danger: true });
    if (!leave) { ignore = true; location.hash = current; return; }
  }
  guard = null;
  current = location.hash;
  await render();
}

let lastPage = '', lastDepth = 0;

/** @param {boolean} [soft] true = gleiche Seite nach einer Aktion auffrischen: Scrollposition bleibt, nichts baut sich neu auf */
async function render(soft = false) {
  if (!main) shell(await getSettings());
  const r = parse();
  const id = ++renderId;
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', /** @type {HTMLElement} */ (a).dataset.nav === r.page));
  moveGlow();
  const m = /** @type {HTMLElement} */ (main), y = scrollY;
  const spin = soft ? 0 : setTimeout(() => { if (id === renderId) replace(m, loading()); }, 220); // Ladeanzeige nur, wenn es wirklich dauert
  try {
    const mod = await (PAGES[r.page] || PAGES.dashboard)();
    const node = await mod.render({ ...r, refresh: () => render(true) });
    clearTimeout(spin);
    if (id !== renderId) return;
    // Richtung: tiefer (Liste → Detail) schiebt nach links, zurück nach rechts, anderer Bereich blendet über.
    const depth = r.params.length;
    const kind = r.page !== lastPage ? 'fade' : depth > lastDepth ? 'fwd' : depth < lastDepth ? 'back' : '';
    lastPage = r.page; lastDepth = depth;
    const swap = () => {
      m.classList.toggle('soft', soft);
      replace(m, node);
      if (soft) scrollTo(0, y); else { m.focus({ preventScroll: true }); scrollTo(0, 0); }
    };
    if (soft || !kind) swap(); else transition(swap, /** @type {'fade'|'fwd'|'back'} */ (kind));
  } catch (e) {
    clearTimeout(spin);
    console.error('Seitenfehler', /** @type {Error} */ (e).message);
    replace(m, h('div', { class: 'empty' }, h('h3', null, 'Da ist etwas schiefgelaufen.'), h('p', null, 'Bitte Seite neu laden. Deine Daten sind gespeichert.'),
      h('button', { class: 'btn', onclick: () => location.reload() }, 'Neu laden')));
  }
}

/** @param {any} s */
function shell(s) {
  const brand = h('a', { class: 'brand', href: '#/dashboard', 'aria-label': s.name + ' – Dashboard' },
    h('img', { class: 'brand-logo', src: s.logo || BRAND.logoDark, alt: s.name }),
    h('img', { class: 'brand-mini', src: BRAND.gloves, alt: '' }),
    h('span', { class: 'brand-sub' }, 'Mitgliederverwaltung'));
  const links = NAV.map(([k, l, i]) => h('a', { href: '#/' + k, class: 'nav-link', dataset: { nav: k } }, icon(i, 22), h('span', { class: 'lbl' }, l)));
  const side = h('aside', { class: 'side' }, brand, h('nav', { 'aria-label': 'Hauptnavigation' }, h('span', { class: 'nav-glow', 'aria-hidden': 'true' }), links),
    h('div', { class: 'side-foot' },
      h('a', { class: 'nav-link small', href: 'film/' }, icon('film', 20), h('span', { class: 'lbl' }, 'Making-of')),
      h('button', { class: 'nav-link small', onclick: () => auth.lock() }, icon('lock', 20), h('span', { class: 'lbl' }, 'Sperren'))));
  const tabs = h('nav', { class: 'tabbar', 'aria-label': 'Navigation' }, h('span', { class: 'tab-glow', 'aria-hidden': 'true' }),
    NAV.map(([k, l, i]) => h('a', { href: '#/' + k, dataset: { nav: k } }, icon(i, 22), h('span', null, l.replace('Neue ', '').replace('Einstellungen', 'Setup')))));
  main = h('main', { class: 'main', tabindex: '-1' });
  replace(root, h('div', { class: 'shell' }, side, main, tabs));
}

/* ---------- Einrichten & Entsperren ---------- */
/** @param {any} pub */
function brandBox(pub) {
  return h('div', { class: 'auth-brand' }, h('img', { src: pub?.logo || BRAND.logoDark, alt: pub?.name || BRAND.name }),
    h('p', { class: 'auth-kicker' }, 'Mitgliederverwaltung'));
}

function setupScreen() {
  const err = h('p', { class: 'err', role: 'alert' });
  const name = h('input', { id: 'su-name', value: BRAND.name, autocomplete: 'organization' });
  const pw = h('input', { id: 'su-pw', type: 'password', autocomplete: 'new-password' });
  const pw2 = h('input', { id: 'su-pw2', type: 'password', autocomplete: 'new-password' });
  const demo = h('input', { type: 'checkbox', checked: true, id: 'su-demo' });
  const btn = h('button', { class: 'btn primary block', type: 'submit' }, 'Einrichten');
  const form = h('form', { class: 'auth-card', onsubmit: async (/** @type {Event} */ e) => {
    e.preventDefault();
    const p = /** @type {HTMLInputElement} */ (pw).value, p2 = /** @type {HTMLInputElement} */ (pw2).value;
    const prob = auth.passwordProblem(p) || (p !== p2 ? 'Die Passwörter stimmen nicht überein.' : null);
    if (prob) { err.textContent = prob; return; }
    btn.setAttribute('disabled', ''); btn.textContent = 'Wird eingerichtet …';
    try {
      await auth.setup(p);
      const seed = await import('./data/seed.js');
      await seed.seedBase(/** @type {HTMLInputElement} */ (name).value.trim());
      if (/** @type {HTMLInputElement} */ (demo).checked) await seed.seedDemo();
      start();
    } catch (x) { err.textContent = 'Einrichtung fehlgeschlagen: ' + /** @type {Error} */ (x).message; btn.removeAttribute('disabled'); btn.textContent = 'Einrichten'; }
  } },
  brandBox(null),
  h('h2', null, 'Willkommen im Ring!'),
  h('p', { class: 'auth-lead' }, 'Zugang einrichten'),
  h('p', { class: 'muted' }, 'Alle Daten werden verschlüsselt nur auf diesem Gerät gespeichert. Das Passwort schützt den Zugang – es kann nicht wiederhergestellt werden.'),
  h('div', { class: 'field' }, h('label', { for: 'su-name' }, 'Name des Gyms'), name),
  h('div', { class: 'field' }, h('label', { for: 'su-pw' }, 'Passwort'), pw, h('p', { class: 'hint' }, 'Mindestens 8 Zeichen, Buchstaben und Ziffern.')),
  h('div', { class: 'field' }, h('label', { for: 'su-pw2' }, 'Passwort wiederholen'), pw2),
  h('label', { class: 'check-row' }, demo, h('span', null, h('b', null, 'Mit Beispieldaten starten'), h('small', null, '10 Beispiel-Mitglieder, Tarife und Angebote zum Ausprobieren – nichts davon ist echt'))),
  err, btn);
  replace(root, h('div', { class: 'auth' }, form));
  /** @type {HTMLElement} */ (pw).focus();
}

async function lockScreen() {
  main = null; lastPage = '';
  document.body.classList.remove('handover');
  const pub = await db.get('meta', 'public');
  const err = h('p', { class: 'err', role: 'alert' });
  const pw = /** @type {HTMLInputElement} */ (h('input', { id: 'lk-pw', type: 'password', autocomplete: 'current-password' }));
  const btn = h('button', { class: 'btn primary block', type: 'submit' }, icon('lock', 20), 'Entsperren');
  const form = h('form', { class: 'auth-card', onsubmit: async (/** @type {Event} */ e) => {
    e.preventDefault();
    btn.setAttribute('disabled', ''); err.textContent = '';
    try { await auth.unlock(pw.value); start(); }
    catch (x) { err.textContent = /** @type {Error} */ (x).message; pw.value = ''; pw.focus(); btn.removeAttribute('disabled'); }
  } }, brandBox(pub), h('h2', null, hello()), h('div', { class: 'field' }, h('label', { for: 'lk-pw' }, 'Passwort'), pw), err, btn,
  h('p', { class: 'muted small' }, 'Nach Inaktivität sperrt sich die App automatisch.'));
  replace(root, h('div', { class: 'auth' }, form));
  pw.focus();
}

const hello = () => { const hr = new Date().getHours(); return hr < 11 ? 'Guten Morgen, Team!' : hr < 17 ? 'Hallo, Team!' : 'Guten Abend, Team!'; };

async function start() {
  const s = await getSettings();
  auth.startSession(() => { guard = null; lockScreen(); toast('App wurde gesperrt.', 'info'); }, s.autoLockMin);
  try { await maintenance(); } catch (e) { console.warn('Wartung übersprungen'); }
  main = null;
  current = location.hash;
  await render();
}

addEventListener('hashchange', onHash);
initFx();

(async () => {
  if (!window.crypto?.subtle || !window.indexedDB) {
    replace(root, h('div', { class: 'auth' }, h('div', { class: 'auth-card' }, h('h2', null, 'Browser nicht unterstützt'),
      h('p', null, 'Bitte die App über HTTPS in Safari oder Chrome öffnen.'))));
    return;
  }
  await db.open();
  if (await auth.isSetUp()) lockScreen(); else setupScreen();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();

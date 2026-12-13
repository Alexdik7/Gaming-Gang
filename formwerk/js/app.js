// Formwerk – Oberfläche. Seiten werden als HTML-Text gebaut, Klicks laufen über data-a.
import { EXERCISES } from './exercises.js';
import { MUS, EQ, CAT, LVL, EQ_SETS, GOALS, SKILLS, generate, defItem } from './plans.js';
import * as ST from './stats.js';
import { S, load, save, exportCode, importCode, reset } from './store.js';
import { figure, figInit, guess, moveName, moveOf, lowers } from './anim.js';
import { initBody, setSex, bodyState, setPace } from './body.js';
import * as EAT from './eat.js';
import * as ME from './me.js';
import { FIT, rate, adapt, variant, tips, GLOSS, WEEK1, WEEK1_DAYS } from './coach.js';
import { dayKey } from './food.js';

const VERSION = '2.0.0';
const $ = (q) => document.querySelector(q);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const main = $('#main'), sheet = $('#sheet'), tabs = $('#tabs');
let U = { page: 'home', arg: {}, f: { q: '', c: '', m: '', e: '' }, stat: 'load' };
let BY = {};
const all = () => EXERCISES.concat(S.custom);
const reindex = () => { BY = Object.fromEntries(all().map((e) => [e.id, e])); };
const X = (id) => BY[id] || { id, n: 'Gelöschte Übung', m: 'ganz', e: 'none', t: 0, l: 1, c: 'k', p: 'custom', h: '' };

// ---------- Helfer ----------
const pad = (n) => String(n).padStart(2, '0');
const fmt = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
const dur = (s) => s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.round(s % 3600 / 60) + ' min' : Math.max(1, Math.round(s / 60)) + ' min';
const day = (ts) => new Date(ts).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
const isMin = (it) => it.t && X(it.ex).p === 'cardio';
const tgt = (it) => it.t ? (isMin(it) ? Math.round(it.tgt / 60) + ' min' : it.tgt + ' s') : it.tgt + ' Wdh';
const kg = (w) => (Math.round(w * 100) / 100).toString().replace('.', ',');
const line = (it) => `${it.sets} × ${tgt(it)}${it.w ? ' · ' + kg(it.w) + ' kg' : ''}`;
const val = (m) => m.unit === 'kgw' ? kg(m.v) + ' kg' : m.unit === 's' ? fmt(m.v) : m.unit === 'kg' ? kg(Math.round(m.v * 2) / 2) + ' kg' : Math.round(m.v) + ' Wdh';
const plan = (id) => S.plans.find((p) => p.id === id);
const active = () => plan(S.active) || S.plans[0] || null;
// fn = Aktion beim Antippen (z. B. Rückgängig) – dann bleibt die Meldung länger stehen
function toast(t, fn) { const el = $('#toast'); el.textContent = t; el.className = fn ? 'on act' : 'on'; el.onclick = fn ? () => { el.className = ''; el.onclick = null; fn(); } : null; clearTimeout(toast.t); toast.t = setTimeout(() => { el.className = ''; el.onclick = null; }, fn ? 4500 : 2600); }

/** 3D-Figur einer Übung: klein als Standbild, mit cls 'anim' als laufende Bewegung. Solange die Figur lädt, zeigt eine Strichfigur die Bewegung. */
function media(e, cls = '') {
  const st = bodyState();
  return `<div class="media fig ${cls}">${st.failed ? '' : `<canvas class="b3" data-ex="${e.id}" ${cls ? 'data-live' : ''} width="8" height="8"></canvas>`}${st.ready && !st.failed ? '' : figure(e, !!cls)}</div>`;
}
const chip = (t, c = '') => `<span class="chip ${c}">${esc(t)}</span>`;
const tags = (e) => chip(CAT[e.c], 'c-' + e.c) + chip(MUS[e.m]) + chip(EQ[e.e]) + chip(LVL[e.l]) + chip(e.t ? 'auf Zeit' : 'Wiederholungen');

// ---------- Ton ----------
let ac = null;
function beep(freqs, len = 0.13) {
  if (!S.profile.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * (len + 0.05);
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
    });
  } catch (e) { /* kein Ton */ }
}
function say(t) { if (!S.profile.voice || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) { /* keine Sprache */ } }
const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* kein Vibrieren */ } };
let lock = null;
async function wake(on) { try { if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); } else if (!on && lock) { lock.release(); lock = null; } } catch (e) { /* nicht verfügbar */ } }

// ---------- Navigation ----------
const TABS = [['home', 'Heute', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/></svg>'], ['plans', 'Training', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/></svg>'], ['food', 'Essen', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7.5c-2-1.6-6-.8-6 4 0 4 2.6 8 4.6 8 .7 0 1-.4 1.4-.4s.7.4 1.4.4c2 0 4.6-4 4.6-8 0-4.8-4-5.6-6-4z"/><path d="M12 7.5c0-2 1-3.2 2.8-3.7"/></svg>'], ['stats', 'Fortschritt', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>'], ['profile', 'Profil', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.7"/><path d="M4.5 20c1-3.6 4-5.3 7.5-5.3s6.500 1.700 7.500 5.300"/></svg>']];
const easy = () => !!S.profile.easy;
const q = (k) => `<button class="q" data-a="gl" data-k="${k}" aria-label="Erklärung: ${GLOSS[k][0]}">?</button>`;
const glrow = (ks) => `<div class="gls"><small>Was heißt …?</small>${ks.map((k) => `<button class="chip" data-a="gl" data-k="${k}">${GLOSS[k][0].replace(/ \(.*/, '')}</button>`).join('')}</div>`;
const growCard = () => easy() && S.log.length >= (S.profile.easyAsk || 12) ? `<section class="card grow"><small class="vt">${S.log.length} Trainings geschafft 💪</small><h3>Bereit für mehr?</h3><p class="hint l">Du bist kein Anfänger mehr. Schalte Tempo, Supersätze, Zirkel, Erholungswoche und Herausforderungen frei.</p><button class="btn" data-a="easyoff">Alle Funktionen einschalten</button><button class="btn ghost" data-a="easylater">Später</button></section>` : '';
// ---------- Geführte erste Woche ----------
const day0 = () => new Date().setHours(0, 0, 0, 0);
const guide = () => { const g = S.profile.guide; return g && !g.end ? g : null; };
function gmark(k) { const g = guide(); if (g && !g.done[k]) { g.done[k] = 1; save(); } }
function gDone(k, g) {
  const k0 = dayKey(g.t0), tr = S.log.filter((s) => s.date >= g.t0).length, hs = Object.entries(S.health || {}).filter(([d]) => d >= k0).map((x) => x[1]), fs = Object.entries(S.food || {}).filter(([d]) => d >= k0).map((x) => x[1].length);
  return !!({ plan: S.plans.length, nut: EAT.nutSet(), t1: tr >= 1, t2: tr >= 2, t3: tr >= 3, water: hs.some((h) => h.w >= 2000), sleep: hs.some((h) => h.sl > 0), food1: fs.some((n) => n >= 1), food3: fs.some((n) => n >= 3), weight: (S.weights || []).some((w) => w.d >= g.t0) }[k] || g.done[k]);
}
function guideCard() {
  const g = guide(); if (!g) return '';
  const day = Math.floor((day0() - g.t0) / 864e5) + 1, st = WEEK1.map((t) => [...t, gDone(t[1], g)]), n = st.filter((t) => t[4]).length, over = day > 7;
  if (n > (g.n || 0)) { const first = g.n == null; g.n = n; save(); if (!first) setTimeout(() => { toast(n === st.length ? 'Alle Aufgaben der ersten Woche geschafft 🎉' : 'Aufgabe erledigt ✓'); beep([660, 880]); }, 300); }
  const row = (t) => `<button class="gtk ${t[4] ? 'got' : ''}" data-a="gdo" data-k="${t[1]}"><i>${t[4] ? '✓' : ''}</i><span>${t[2]}<small>${t[3]}</small></span><em>›</em></button>`;
  const now = st.filter((t) => t[0] === day), old = st.filter((t) => t[0] < Math.min(day, 8) && !t[4]);
  return `<section class="card gd1"><small class="vt">Deine erste Woche · ${over ? 'geschafft' : `Tag ${day} von 7`}<button class="lnk in" data-a="gend">ausblenden</button></small>
    <h3>${over ? (n === st.length ? 'Alles erledigt 🎉' : 'Die Woche ist um – stark, dass du drangeblieben bist') : WEEK1_DAYS[day]}</h3><div class="pbar2"><i style="width:${Math.round(n / st.length * 100)}%"></i></div><p class="hint l">${n} von ${st.length} Aufgaben erledigt</p>
    ${now.map(row).join('')}${old.length ? `<small class="vt">Noch offen</small>${old.slice(0, over ? 16 : 3).map(row).join('')}` : ''}
    ${over ? `<button class="btn" data-a="gend">Erste Woche abschließen</button>` : ''}</section>`;
}
const ROOT = { gloss: 'profile', me: 'profile', blood: 'profile',  home: 'home', plans: 'plans', plan: 'plans', wizard: 'plans', lib: 'plans', skills: 'plans', stats: 'stats', session: 'stats', profile: 'profile', food: 'food', nutset: 'food', mealplan: 'food', shop: 'food', week: 'stats' };
// Seitenwechsel: zwischen Reitern gleitet die Seite in Richtung des Reiters, sonst blendet sie ein
function slide(c) { main.classList.remove('sw', 'sl', 'sr'); void main.offsetWidth; main.classList.add(c); }
function go(page, arg = {}) { if (page === 'week') gmark('week'); const ix = (p) => TABS.findIndex((t) => t[0] === ROOT[p]), a = ix(U.page), b = ix(page); U.page = page; U.arg = arg; closeSheet(); render(); main.scrollTop = 0; slide(a < 0 || b < 0 || a === b ? 'sw' : b > a ? 'sl' : 'sr'); }
function render() {
  const full = ['workout', 'finish'].includes(U.page);
  tabs.style.display = full ? 'none' : '';
  const root = ROOT[U.page];
  tabs.innerHTML = TABS.map(([p, n, i]) => `<button data-a="tab" data-p="${p}" class="${root === p ? 'on' : ''}"><i>${i}</i>${n}</button>`).join('');
  main.className = 'pg-' + U.page;
  main.innerHTML = PAGES[U.page]();
  wake(full); EAT.animate();
}
const head = (t, back, right = '') => `<header class="hd">${back ? `<button class="ic" data-a="go" data-p="${back}">‹</button>` : ''}<h1>${esc(t)}</h1>${right}</header>`;

const PAGES = {};
// Umschalter im Bereich Training
const tseg = (on) => `<div class="seg">${[['plans', 'Pläne'], ['lib', 'Übungen'], ['skills', 'Skill-Pfade']].map(([p, n]) => `<button ${p === on ? 'class="on"' : `data-a="go" data-p="${p}"`}>${n}</button>`).join('')}</div>`;
const hello = () => `<header class="hd hi"><div><small>${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</small><h1>${S.profile.name ? 'Hallo ' + esc(S.profile.name) : 'Heute'}</h1></div></header>`;

// ---------- Heute ----------
PAGES.home = () => {
  const p = active();
  if (!p) return hello() + guideCard() + `
    <section class="hero"><div class="logo">F</div><h2>Training, Ernährung, Gesundheit.</h2>
    <p>Wähle ein Trainingsziel, bekomme einen passenden Plan und behalte Kalorien, Eiweiß, Wasser und Schlaf im Blick.</p>
    <button class="btn big" data-a="wiz">Trainingsziel wählen</button>
    <button class="btn ghost" data-a="go" data-p="lib">Übungen ansehen</button></section>` + EAT.homeCard(0, 0) + EAT.healthCard();
  const d = p.days[p.next % p.days.length], w0 = ST.weekStart(Date.now()), wk = S.log.filter((s) => s.date >= w0);
  const sum = (f) => wk.reduce((a, s) => a + f(s), 0), td = (new Date().getDay() + 6) % 7, goal = Math.min(7, p.days.length), st = ST.streak(S.log, Date.now()), pc = Math.min(1, wk.length / goal);
  const strip = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((n, i) => `<i class="${wk.some((s) => (new Date(s.date).getDay() + 6) % 7 === i) ? 'on' : ''} ${i === td ? 'td' : ''}">${n}</i>`).join('');
  const week = guideCard() + growCard() + EAT.homeCard(wk.length, goal) + `<section class="card week">
    <div><b>${wk.length >= goal ? 'Wochenziel erreicht 🎉' : `Noch ${goal - wk.length} ${goal - wk.length === 1 ? 'Einheit' : 'Einheiten'} diese Woche`}</b><small>${st > 1 ? `🔥 ${st} Wochen in Folge trainiert` : st === 1 ? 'Serie gestartet – bleib dran' : 'Starte heute deine Serie'}</small><div class="strip">${strip}</div></div></section>`;
  const chl = chals().filter((c) => c.e > Date.now()).map((c, i) => `<section class="card chs" data-a="go" data-p="stats"><small class="vt">Wochen-Herausforderung</small>${chalCard(c, i, 1)}</section>`).join('');
  return hello() + EAT.weekTeaser() + week + chl + (S.cur ? `<button class="banner" data-a="resume">▶ Laufendes Training fortsetzen<small>${esc(S.cur.name)}</small></button>` : '') + `
    <section class="card next">
      <small>${esc(p.name)}</small><h2>${esc(d.name)}</h2>
      <div class="daysel">${p.days.map((x, i) => `<button data-a="pickday" data-i="${i}" class="${i === p.next % p.days.length ? 'on' : ''}">${esc(x.name)}</button>`).join('')}</div>
      <ol class="prev">${d.items.map((it) => `<li data-a="ex" data-id="${it.ex}">${media(X(it.ex))}<span><b>${esc(X(it.ex).n)}</b><small>${line(it)}</small></span></li>`).join('')}</ol>
      ${d.circ ? '<p class="hint circ">🔁 Zirkel – reihum, je ein Satz pro Runde</p>' : ''}
      ${easy() && !deload() ? '' : `<label class="fld chk"><input type="checkbox" ${deload() ? 'checked' : ''} data-c="del"> Erholungswoche ${q('deload')}<small class="dl">${deload() ? 'aktiv bis Sonntag: weniger Sätze, 10 % leichter' : st >= 5 ? `Tipp: nach ${st} Wochen am Stück tut eine leichtere Woche gut` : 'weniger Sätze, 10 % leichter'}</small></label>`}
      <label class="fld chk warm"><input type="checkbox" ${S.profile.warm === 0 ? '' : 'checked'} data-c="pset" data-k="warm"> Mit Aufwärmen starten <small>${warmup(d).map((w) => X(w.ex).n).join(' · ')}</small></label>
      <button class="btn big" data-a="start" ${d.items.length ? '' : 'disabled'}>Training starten</button>
      <button class="btn ghost" data-a="go" data-p="plan" data-id="${p.id}">Plan anpassen</button>
    </section>${EAT.healthCard()}
    <section class="tiles"><div><b>${wk.length}</b>Einheiten</div><div><b>${Math.round(sum((s) => s.dur) / 60)}</b>Minuten</div><div><b>${sum((s) => s.kcal)}</b>kcal</div><div><b>${sum(ST.load)}</b>Belastung</div></section>
    <p class="hint">Diese Woche · Belastung = Anstrengung × Minuten ${q('belastung')}</p>
    ${muscleMap(w0, 'Diese Woche trainiert')}`;
};
/** Muskel-Karte: der 3D-Körper von vorn und hinten, eingefärbt nach den Sätzen je Muskel. */
function muscleMap(since, title, seg = '') {
  const r = ST.muscles(S.log, since, BY), mx = Math.max(0, ...Object.values(r)); if (!mx && !seg) return '';
  U.map = { id: '_map', mv: 'stand', m: 'ganz', map: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, 0.3 + 0.7 * v / mx])) };
  const cv = (turn) => `<div class="media fig mapc"><canvas class="b3" data-ex="_map" data-live data-still="1" data-tall="1" data-turn="${turn}" data-zoom="0.46" width="8" height="8"></canvas></div>`;
  const list = Object.entries(r).sort((a, b) => b[1] - a[1]), none = Object.keys(MUS).filter((k) => k !== 'ganz' && !r[k]).map((k) => MUS[k]);
  return `<section class="card"><h3>${title}</h3>${seg}${mx ? `<div class="mmap">${cv(60)}${cv(240)}<ul>${list.slice(0, 7).map(([k, v]) => `<li><span>${MUS[k]}</span><b>${String(v).replace('.', ',')}</b><i style="width:${v / mx * 100}%"></i></li>`).join('')}</ul></div>
    <p class="hint">Sätze je Muskel (Helfermuskeln anteilig)${none.length ? ' · Noch offen: ' + none.slice(0, 5).join(', ') : ''}</p>` : '<p class="hint">In diesem Zeitraum noch nichts trainiert.</p>'}</section>`;
}

// ---------- Ziel-Auswahl ----------
PAGES.wizard = () => {
  const w = S.wiz, G = GOALS.find((g) => g.id === w.goal), F = G && G.focus.find((f) => f.id === w.focus);
  const crumbs = `<div class="crumbs"><button data-a="wstep" data-s="0" class="${w.step === 0 ? 'on' : ''}">${G ? G.icon + ' ' + G.n : '1 Ziel'}</button><button data-a="wstep" data-s="1" ${G ? '' : 'disabled'} class="${w.step === 1 ? 'on' : ''}">${F ? esc(F.n.replace('Skill: ', '')) : '2 Schwerpunkt'}</button><button data-a="wstep" data-s="2" ${F ? '' : 'disabled'} class="${w.step === 2 ? 'on' : ''}">3 Rahmen</button><button data-a="wstep" data-s="3" ${F ? '' : 'disabled'} class="${w.step === 3 ? 'on' : ''}">4 Plan</button></div>`;
  let b = '';
  if (w.step === 0) b = `<p class="lead">Was willst du erreichen?</p>` + GOALS.map((g) => `<button class="opt ${g.star ? 'star' : ''}" data-a="wgoal" data-id="${g.id}"><i>${g.icon}</i><span><b>${g.n}${g.star ? ' <em>Schwerpunkt</em>' : ''}</b><small>${g.d}</small></span></button>`).join('');
  else if (w.step === 1) b = `<p class="lead">${G.n}: Worauf liegt der Schwerpunkt?</p>` + G.focus.map((f) => `<button class="opt" data-a="wfocus" data-id="${f.id}"><span><b>${f.n}</b><small>${f.d}</small></span></button>`).join('');
  else if (w.step === 2) b = `
    <p class="lead">Dein Stand</p><div class="seg">${[1, 2, 3].map((l) => `<button data-a="wset" data-k="lvl" data-v="${l}" class="${w.lvl === l ? 'on' : ''}">${LVL[l]}</button>`).join('')}</div>
    <button class="lnk fitl" data-a="fit">${S.profile.fit ? 'Einstufung wiederholen' : 'Unsicher? Kurzer Test in 30 Sekunden'}</button>
    <p class="lead">Trainingstage pro Woche</p><div class="seg">${[2, 3, 4, 5, 6].map((l) => `<button data-a="wset" data-k="days" data-v="${l}" class="${w.days === l ? 'on' : ''}">${l}</button>`).join('')}</div>
    <p class="lead">Was hast du zur Verfügung?</p><div class="grid2">${EQ_SETS.map((s) => `<button class="opt sm ${w.set === s.id ? 'on' : ''}" data-a="weq" data-id="${s.id}"><span><b>${s.n}</b><small>${s.d}</small></span></button>`).join('')}</div>
    <div class="chips">${Object.keys(EQ).filter((k) => k !== 'none').map((k) => `<button class="chip ${w.eq.includes(k) ? 'on' : ''}" data-a="wtog" data-id="${k}">${EQ[k]}</button>`).join('')}</div>
    <button class="btn big" data-a="wstep" data-s="3">Plan vorschlagen</button>`;
  else {
    const p = generate({ ...w, done: S.skills }, all()); U.draft = p; const fitN = S.profile.fit ? adapt(p, S.profile.fit, BY) : 0;
    b = `<section class="card"><small>Vorschlag</small><h2>${esc(p.name)}</h2><p class="hint">${p.info}${fitN ? ' · an deine Einstufung angepasst' : ''}</p>
      ${p.days.map((d) => `<h3>${esc(d.name)}</h3><ol class="prev">${d.items.map((it) => `<li data-a="ex" data-id="${it.ex}">${media(X(it.ex))}<span><b>${esc(X(it.ex).n)}</b><small>${line(it)}</small></span></li>`).join('')}</ol>`).join('')}
      </section><button class="btn big" data-a="wtake">Plan übernehmen</button><p class="hint">Danach kannst du jede Übung, Sätze, Wiederholungen, Zeiten und Gewichte frei anpassen.</p>`;
  }
  return head('Neuer Plan', 'plans') + crumbs + b;
};

// ---------- Pläne ----------
PAGES.plans = () => head('Training') + tseg('plans') + (S.plans.length ? S.plans.map((p) => `<button class="opt ${p.id === S.active ? 'on' : ''}" data-a="go" data-p="plan" data-id="${p.id}"><span><b>${esc(p.name)}${p.id === S.active ? ' <em>aktiv</em>' : ''}</b><small>${esc(p.info || '')} · ${p.days.length} ${p.days.length === 1 ? 'Tag' : 'Tage'}</small></span><i>›</i></button>`).join('') : `<p class="empty">Noch kein Plan. Lass dir einen vorschlagen oder bau dir einen eigenen.</p>`) + `
  <button class="btn big" data-a="wiz">＋ Plan vorschlagen lassen</button><button class="btn ghost" data-a="newplan">＋ Leerer Plan</button>
  <section class="card"><h3>Plan von Freunden</h3><p class="hint">Füge einen geteilten Plan-Code ein. Eigene Übungen daraus kommen mit.</p><textarea id="pcode" placeholder="FWP. …"></textarea><button class="btn ghost" data-a="pload">Plan-Code laden</button></section>`;

PAGES.plan = () => {
  const p = plan(U.arg.id); if (!p) return PAGES.plans();
  const di = Math.min(U.arg.day || 0, p.days.length - 1), d = p.days[di];
  const num = (k, i, v, step = 1) => `<input type="number" inputmode="decimal" step="${step}" min="0" value="${v}" data-c="item" data-k="${k}" data-i="${i}">`;
  return head('Plan anpassen', 'plans') + `
    <input class="title" value="${esc(p.name)}" data-c="pname" placeholder="Name des Plans">
    <div class="daysel">${p.days.map((x, i) => `<button data-a="eday" data-i="${i}" class="${i === di ? 'on' : ''}">${esc(x.name)}</button>`).join('')}<button data-a="addday">＋ Tag</button></div>
    ${d ? `<div class="row"><input class="sub" value="${esc(d.name)}" data-c="dname" placeholder="Name des Tages"><button class="ic danger" data-a="delday" title="Tag löschen">🗑</button></div>
    ${glrow(easy() ? ['satz', 'wdh', 'pause', 'steigerung', 'ruhetag'] : ['satz', 'wdh', 'pause', 'tempo', 'supersatz', 'zirkel'])}
    ${easy() && !d.circ ? '' : `<label class="fld chk"><input type="checkbox" ${d.circ ? 'checked' : ''} data-c="dcirc"> Zirkel: Übungen reihum, je ein Satz pro Runde</label>`}
    ${d.items.map((it, i) => { const e = X(it.ex); return `<div class="item">
      <div class="ih" >${media(e)}<b data-a="ex" data-id="${e.id}">${esc(e.n)}</b><button class="ic" data-a="mv" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button class="ic" data-a="mv" data-i="${i}" data-d="1" ${i < d.items.length - 1 ? '' : 'disabled'}>↓</button>${i < d.items.length - 1 && (!easy() || it.ss) ? `<button class="ic ${it.ss ? 'sson' : ''}" data-a="ss" data-i="${i}" title="Supersatz mit der nächsten Übung">⛓</button>` : ''}<button class="ic danger" data-a="rm" data-i="${i}">✕</button></div>${it.ss && i < d.items.length - 1 ? `<p class="ssl">⛓ Supersatz mit ${esc(X(d.items[i + 1].ex).n)} – ohne Pause im Wechsel</p>` : ''}
      <div class="ir"><label>Sätze${num('sets', i, it.sets)}</label>
      <label><button class="mode" data-a="mode" data-i="${i}">${it.t ? (isMin(it) ? 'Minuten' : 'Sekunden') : 'Wdh'} ⇄</button>${num('tgt', i, isMin(it) ? Math.round(it.tgt / 60) : it.tgt)}</label>
      <label>kg${num('w', i, it.w, 0.5)}</label><label>Pause s${num('rest', i, it.rest, 5)}</label></div>${it.t || (easy() && !it.tempo) ? '' : `<label class="tpo">Tempo<select data-c="tempo" data-i="${i}">${Object.entries(TEMPI).map(([v, n]) => `<option value="${v}" ${(it.tempo || '') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`}</div>`; }).join('')}
    <button class="btn ghost" data-a="addex">＋ Übung hinzufügen</button>` : ''}
    <div class="sp"></div>
    ${p.id === S.active ? '' : `<button class="btn" data-a="setactive">Als aktiven Plan setzen</button>`}
    <button class="btn ghost" data-a="pshare">Plan teilen (Code kopieren)</button>
    <button class="btn ghost danger" data-a="delplan">Plan löschen</button>`;
};

// ---------- Übungen ----------
const libList = () => {
  const f = U.f, q = f.q.trim().toLowerCase();
  const l = all().filter((e) => (!f.c || e.c === f.c) && (!f.m || e.m === f.m) && (!f.e || e.e === f.e) && (!q || e.n.toLowerCase().includes(q)));
  return `<p class="hint">${l.length} Übungen</p>` + l.map((e) => `<button class="ex" data-a="ex" data-id="${e.id}">${media(e)}<span><b>${esc(e.n)}</b><small>${MUS[e.m]} · ${EQ[e.e]} · ${LVL[e.l]}</small></span><i>${e.t ? '⏱' : ''}</i></button>`).join('');
};
PAGES.lib = () => {
  const f = U.f, pk = U.arg.pick, sel = (k, o, all) => `<select data-c="filter" data-k="${k}"><option value="">${all}</option>${Object.entries(o).map(([v, n]) => `<option value="${v}" ${f[k] === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  return head(pk ? 'Übung wählen' : 'Übungen', pk ? 'plan' : '', pk ? '' : `<button class="ic" data-a="newex">＋</button>`) + `
    ${pk ? '' : tseg('lib')}
    <input class="search" type="search" placeholder="Suchen …" value="${esc(f.q)}" data-c="q" autocapitalize="off">
    <div class="chips">${[['', 'Alle'], ...Object.entries(CAT)].map(([v, n]) => `<button class="chip ${f.c === v ? 'on' : ''}" data-a="fcat" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="row">${sel('m', MUS, 'Alle Muskeln')}${sel('e', EQ, 'Alle Geräte')}</div>
    <div id="liblist">${libList()}</div>`;
};
PAGES.skills = () => head('Skill-Pfade') + tseg('skills') + `
  <p class="hint">Stufe für Stufe zum Ziel. Hake ab, was du sauber kannst – neue Calisthenics-Pläne setzen dann an der richtigen Stelle an.</p>` +
  Object.entries(SKILLS).map(([k, s]) => { const n = s.chain.filter((id) => S.skills[id]).length; return `<section class="card"><h2>${s.n}</h2><div class="bar"><i style="width:${n / s.chain.length * 100}%"></i></div>
    ${s.chain.map((id, i) => `<div class="step ${S.skills[id] ? 'done' : ''}"><button class="tick" data-a="skill" data-id="${id}">${S.skills[id] ? '✓' : i + 1}</button><span data-a="ex" data-id="${id}"><b>${esc(X(id).n)}</b><small>${LVL[X(id).l]}${X(id).t ? ' · auf Zeit' : ''}</small></span></div>`).join('')}</section>`; }).join('');

// ---------- Fortschritt ----------
function bars(vals, labels) {
  const mx = Math.max(1, ...vals);
  return `<div class="bars">${vals.map((v, i) => `<div><span>${v || ''}</span><i style="height:${Math.round(v / mx * 100)}%"></i><small>${labels[i]}</small></div>`).join('')}</div>`;
}
function chart(pts, label) {
  if (pts.length < 2) return `<p class="hint">Nach der zweiten Einheit siehst du hier deine Kurve.</p>`;
  const W = 320, H = 130, v = pts.map((p) => p.v), lo = Math.min(...v), hi = Math.max(...v), sp = hi - lo || 1;
  const xy = pts.map((p, i) => [12 + i * (W - 24) / (pts.length - 1), H - 18 - (p.v - lo) / sp * (H - 40)]);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}"><polyline points="${xy.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}"/>${xy.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === xy.length - 1 ? 5 : 3}"/>`).join('')}<text x="12" y="${H - 2}">${day(pts[0].d)}</text><text x="${W - 12}" y="${H - 2}" text-anchor="end">${day(pts[pts.length - 1].d)}</text><text x="${W - 12}" y="12" text-anchor="end">${label || 'Bestwert ' + val({ v: hi, unit: pts[0].unit })}</text></svg>`;
}
function calendar() {
  const now = new Date(), m = new Date(now.getFullYear(), now.getMonth() + (U.calM || 0), 1), y = m.getFullYear(), mo = m.getMonth(), n = new Date(y, mo + 1, 0).getDate(), off = (m.getDay() + 6) % 7;
  const by = {}; S.log.forEach((s) => { const d = new Date(s.date); if (d.getFullYear() === y && d.getMonth() === mo) (by[d.getDate()] = by[d.getDate()] || []).push(s); });
  const cells = [...Array(off)].map(() => '<i></i>').concat([...Array(n)].map((_, i) => { const d = i + 1, s = by[d], td = !U.calM && d === now.getDate(); return s ? `<button class="on ${td ? 'td' : ''}" data-a="go" data-p="session" data-id="${s[s.length - 1].id}">${d}</button>` : `<i class="${td ? 'td' : ''}">${d}</i>`; }));
  return `<section class="card"><div class="calh"><button class="ic" data-a="calm" data-d="-1">‹</button><h3>${m.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h3><button class="ic" data-a="calm" data-d="1" ${U.calM ? '' : 'disabled'}>›</button></div>
    <div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((x) => `<small>${x}</small>`).join('')}${cells.join('')}</div><p class="hint">${Object.keys(by).length} Trainingstage in diesem Monat</p></section>`;
}
function badgeGrid() {
  chCheck(); const b = ST.badges(S.log, S.chs).concat(EAT.badges()), got = b.filter((x) => x.got).length;
  return `<section class="card"><h3>Abzeichen · ${got} von ${b.length}</h3><div class="badges">${b.map((x) => `<button class="${x.got ? 'on' : ''}" data-a="badge" data-n="${esc(x.n)}" data-d="${esc(x.d)}"><b>${x.i}</b><small>${esc(x.n)}</small></button>`).join('')}</div></section>`;
}
const ARROW = { 1: ['▲', 'up', 'besser'], 0: ['●', 'eq', 'gleich'], '-1': ['▼', 'dn', 'schwächer'] };
// Wochen-Herausforderung: gleiche Aufgabe für alle, die den Code laden; die Stände der Partner kommen mit ihrem Vergleichs-Code (c.ch)
const CHK = { w: ['Einheiten', 4], m: ['Minuten', 150], k: ['kcal', 1200], s: ['Sätze', 60], x: ['Eine Übung …', 100] };
const chUnit = (c) => c.k === 'x' ? (X(c.x).t ? 's ' : '× ') + X(c.x).n : CHK[c.k][0];
// Übungen zur Auswahl: zuerst die aus Plan und Verlauf, sonst alle (eigene Übungen gehen nicht – der Partner hätte sie nicht)
function chExs() { const p = active(), ids = new Set([...(p ? p.days.flatMap((d) => d.items.map((i) => i.ex)) : []), ...S.log.flatMap((s) => s.items.filter((i) => !i.warm).map((i) => i.ex))]); const l = [...ids].map((id) => BY[id]).filter((e) => e && !e.own); return (l.length ? l : Object.values(BY).filter((e) => !e.own)).sort((a, b) => a.n.localeCompare(b.n, 'de')); }
// geschafft = Ziel erreicht; gewonnen = beendet, Ziel erreicht und vor allen Partnern, deren Stand bekannt ist (zählt je Herausforderung einmal → S.chs)
function chCheck() {
  let ch = 0; const st = S.chs || (S.chs = { d: 0, w: 0 });
  for (const c of S.chals || []) {
    const v = ST.chalVal(S.log, c), ps = (S.partners || []).filter((p) => p.c.ch && p.c.ch[c.id] != null).map((p) => p.c.ch[c.id]);
    if (!c.done && v >= c.g) { c.done = 1; st.d++; ch = 1; }
    if (!c.won && c.done && Date.now() >= c.e && ps.length && ps.every((x) => v > x)) { c.won = 1; st.w++; ch = 1; }
  }
  if (ch) save();
}
const chals = () => { chCheck(); return (S.chals = (S.chals || []).filter((c) => c.e > Date.now() - 7 * 864e5)); };
const chCode = (c) => 'FWC.' + btoa(unescape(encodeURIComponent(JSON.stringify(c))));
async function copy(code, msg, lbl) { try { await navigator.clipboard.writeText(code); toast(msg); } catch (e) { prompt(lbl, code); } }
function chalCard(c, i, small) {
  const v = ST.chalVal(S.log, c), over = Date.now() >= c.e, left = Math.ceil((c.e - Date.now()) / 864e5), u = esc(chUnit(c));
  const rows = [['Du', v, 1], ...(S.partners || []).filter((p) => p.c.ch && p.c.ch[c.id] != null).map((p) => [p.n, p.c.ch[c.id], 0])].sort((a, b) => b[1] - a[1]);
  const bar = ([n, x, me]) => `<div class="cr ${me ? 'me' : ''}"><span>${esc(n)}${x >= c.g ? ' ✓' : ''}</span><div class="cb"><i style="width:${Math.min(100, x / c.g * 100)}%"></i></div><b>${x}</b></div>`;
  return `<div class="ch ${over ? 'over' : ''}"><div class="chh"><b>${c.g} ${u}</b><small>${over ? 'beendet' : left <= 1 ? 'letzter Tag' : 'noch ' + left + ' Tage'}${c.by ? ' · von ' + esc(c.by) : ''}</small>${c.won ? '<em>👑</em>' : c.done ? '<em>✓</em>' : ''}${small ? '' : `<button class="ic" data-a="cshare" data-i="${i}" title="Code teilen">⇪</button><button class="ic danger" data-a="cdel" data-i="${i}">✕</button>`}</div>${(small ? rows.filter((r) => r[2]) : rows).map(bar).join('')}${small ? '' : rows.length < 2 ? '<p class="hint">Schick den Code (⇪) an deine Partner. Ihre Stände erscheinen, sobald du ihren Vergleichs-Code lädst.</p>' : over ? `<p class="hint">🏆 ${esc(rows[0][0])} ${rows[0][2] ? 'hast' : 'hat'} gewonnen</p>` : ''}</div>`;
}
// Trainingspartner: Vergleich per Code (kein Server – jeder schickt seinen Code, z. B. per Chat)
function partners() {
  const me = ST.card(S.log, Date.now(), BY), ps = S.partners || [];
  const row = (n, a, b, f = (x) => x) => { const mx = Math.max(a, b, 1e-9), w = a > b ? 'me' : b > a ? 'pa' : ''; return `<div class="vr ${w}"><b>${f(a)}</b><div class="vb"><i style="width:${a / mx * 100}%"></i></div><span>${n}</span><div class="vb r"><i style="width:${b / mx * 100}%"></i></div><b>${f(b)}</b></div>`; };
  return `<section class="card vs"><h3>Trainingspartner</h3><p class="hint">Vergleicht euch per Code – ganz ohne Anmeldung. Verglichen werden die letzten 4 Wochen und gemeinsame Übungen.</p>
    <label class="fld">Dein Name<input value="${esc(S.profile.name || '')}" placeholder="z. B. Alex" maxlength="16" data-c="myname"></label>
    <button class="btn ghost" data-a="vshare">Meinen Vergleichs-Code kopieren</button>
    ${ps.map((p, i) => { const c = p.c, sh = Object.keys(c.b || {}).filter((id) => me.b[id] && BY[id] && me.b[id][1] === c.b[id][1]).slice(0, 8);
      const R = [['Einheiten', me.w, c.w], ['Minuten', me.m, c.m], ['kcal', me.k, c.k], ['Wochen-Serie', me.s, c.s]], E = sh.map((id) => [esc(X(id).n), me.b[id][0], c.b[id][0], (x) => val({ v: x, unit: c.b[id][1] })]);
      const all = [...R, ...E], won = all.filter((r) => r[1] > r[2]).length, lost = all.filter((r) => r[2] > r[1]).length;
      return `<div class="vp"><div class="vh"><b>Du</b><span>${won} : ${lost}</span><b>${esc(p.n)}</b><button class="ic danger" data-a="vdel" data-i="${i}">✕</button></div><p class="hint">Stand ${day(p.d)} · ${won > lost ? 'Du liegst vorn 💪' : lost > won ? esc(p.n) + ' liegt vorn – dranbleiben!' : 'Gleichstand'}</p>
      ${R.map((r) => row(...r)).join('')}${E.length ? '<small class="vt">Bestwerte in gemeinsamen Übungen</small>' + E.map((r) => row(...r)).join('') : '<p class="hint">Noch keine gemeinsame Übung im Verlauf.</p>'}</div>`; }).join('')}
    <div class="vp"><small class="vt">Wochen-Herausforderung</small>${chals().map((c, i) => chalCard(c, i)).join('')}
    <div class="cn"><select id="chk">${Object.entries(CHK).map(([k, v]) => `<option value="${k}" data-g="${v[1]}">${v[0]}</option>`).join('')}</select><input id="chg" type="number" inputmode="numeric" value="${CHK.w[1]}" min="1"><button class="btn ghost" data-a="cnew">Starten</button><select id="chx" hidden>${chExs().map((e) => `<option value="${e.id}">${esc(e.n)}${e.t ? ' (Sekunden)' : ''}</option>`).join('')}</select></div>
    <p class="hint">Läuft 7 Tage ab heute. Beim Starten wird der Code kopiert – wer ihn lädt, macht mit.</p></div>
    <textarea id="vcode" placeholder="FWV. … oder FWC. … Code vom Partner"></textarea><button class="btn ghost" data-a="vload">Code laden</button></section>`;
}
PAGES.stats = () => {
  if (!S.log.length) return head('Fortschritt') + `<p class="empty">Noch keine Einheit gespeichert. Nach deinem ersten Training findest du hier Verlauf, Kalorien, Belastung und deine Entwicklung je Übung.</p>` + EAT.statsCard() + badgeGrid();
  const now = ST.weekStart(Date.now()), W = 7 * 864e5, wk = [...Array(8)].map((_, i) => now - (7 - i) * W);
  const F = { load: ['Belastung', ST.load], kcal: ['kcal', (s) => s.kcal], min: ['Minuten', (s) => Math.round(s.dur / 60)], vol: ['Gewicht (kg)', ST.volume] };
  const vals = wk.map((w) => S.log.filter((s) => s.date >= w - 36e5 && s.date < w + W - 36e5).reduce((a, s) => a + F[U.stat][1](s), 0));
  const tr = ST.trend(vals.slice(-4)), ids = [...new Set(S.log.flatMap((s) => s.items.filter((i) => !i.warm).map((i) => i.ex)))];
  const rows = ids.map((id) => ({ id, se: ST.series(S.log, id, BY) })).filter((r) => r.se.length).sort((a, b) => b.se[b.se.length - 1].d - a.se[a.se.length - 1].d);
  const tot = (f) => S.log.reduce((a, s) => a + f(s), 0);
  return head('Fortschritt') + `
    <section class="tiles"><div><b>${S.log.length}</b>Einheiten</div><div><b>${Math.round(tot((s) => s.dur) / 3600 * 10) / 10}</b>Stunden</div><div><b>${tot((s) => s.kcal).toLocaleString('de-DE')}</b>kcal</div><div><b>${Math.round(tot(ST.volume) / 100) / 10}</b>Tonnen</div></section>
    <section class="card"><div class="seg sm">${Object.entries(F).map(([k, f]) => `<button data-a="stat" data-k="${k}" class="${U.stat === k ? 'on' : ''}">${f[0]}</button>`).join('')}</div>
    ${bars(vals, wk.map((w) => new Date(w).getDate() + '.' + (new Date(w).getMonth() + 1) + '.'))}
    <p class="hint">Je Woche, letzte 8 Wochen · Tendenz <span class="${ARROW[tr][1]}">${ARROW[tr][0]} ${ARROW[tr][2]}</span></p></section>
    ${muscleMap(Date.now() - (U.mapR || 7) * 864e5, 'Muskel-Karte', `<div class="seg sm">${[[7, '7 Tage'], [28, '4 Wochen'], [90, '3 Monate']].map(([d, n]) => `<button data-a="mapr" data-v="${d}" class="${(U.mapR || 7) === d ? 'on' : ''}">${n}</button>`).join('')}</div>`)}
    <section class="card"><h3>Körpergewicht</h3><div class="row wrow"><input type="number" inputmode="decimal" value="${S.profile.kg}" data-c="kg"><span>kg – heute eintragen</span></div>
    ${(S.weights || []).length > 1 ? chart(S.weights.map((w) => ({ d: w.d, v: w.kg, unit: 'kgw' })), (S.weights[S.weights.length - 1].kg - S.weights[0].kg >= 0 ? '+' : '') + kg(Math.round((S.weights[S.weights.length - 1].kg - S.weights[0].kg) * 10) / 10) + ' kg seit Beginn') : '<p class="hint">Trag dein Gewicht regelmäßig ein – ab dem zweiten Wert siehst du hier den Verlauf.</p>'}</section>
    <h3>Entwicklung je Übung</h3>
    ${rows.map((r) => { const t = ST.trend(r.se.map((x) => x.v)), l = r.se[r.se.length - 1]; return `<button class="ex" data-a="ex" data-id="${r.id}">${media(X(r.id))}<span><b>${esc(X(r.id).n)}</b><small>${val(l)}${l.unit === 'kg' ? ' geschätzte Maximalkraft' : ''} · ${r.se.length}×</small></span><i class="${ARROW[t][1]}">${ARROW[t][0]}</i></button>`; }).join('')}
    ${EAT.statsCard()}${calendar()}${badgeGrid()}${easy() && !chals().length && !(S.partners || []).length ? '' : partners()}
    <h3>Verlauf</h3>
    ${[...S.log].reverse().map((s) => `<button class="opt" data-a="go" data-p="session" data-id="${s.id}"><span><b>${esc(s.name)}</b><small>${day(s.date)} · ${dur(s.dur)} · ${s.kcal} kcal · Anstrengung ${s.rpe}/10</small></span><i>›</i></button>`).join('')}`;
};
PAGES.session = () => {
  const s = S.log.find((x) => x.id === U.arg.id); if (!s) return PAGES.stats();
  return head(s.name, 'stats') + `<p class="hint">${day(s.date)} · ${esc(s.plan || '')}</p>
    <section class="tiles"><div><b>${dur(s.dur).replace(' min', '')}</b>Minuten</div><div><b>${s.kcal}</b>kcal</div><div><b>${s.rpe}/10</b>Anstrengung</div><div><b>${ST.load(s)}</b>Belastung</div></section>
    ${s.items.map((it) => `<div class="item"><div class="ih" data-a="ex" data-id="${it.ex}">${media(X(it.ex))}<b>${esc(X(it.ex).n)}</b></div><div class="done">${it.sets.filter((x) => x.done).map((x) => chip(it.t ? fmt(x.v) : x.v + (x.w ? ' × ' + kg(x.w) + ' kg' : ' Wdh'))).join('') || chip('ausgelassen')}</div></div>`).join('')}
    ${s.note ? `<section class="card"><h3>Notiz</h3><p>${esc(s.note)}</p></section>` : ''}
    <button class="btn ghost danger" data-a="delsession">Einheit löschen</button>`;
};

PAGES.gloss = () => head('Begriffe', 'profile') + `<p class="hint">Tippe einen Begriff an.</p>` + [['Training', ['satz', 'wdh', 'pause', 'steigerung', 'aufwaermen', 'rpe', 'belastung', 'muskelkater', 'ruhetag', 'tempo', 'supersatz', 'zirkel', 'deload']], ['Ernährung', ['kcal', 'bedarf', 'defizit', 'ueberschuss', 'makros', 'eiweiss', 'kh', 'fett', 'handmass']]].map(([n, ks]) => `<section class="card glc"><h3>${n}</h3>${ks.map((k) => `<details><summary>${GLOSS[k][0]}</summary><p>${GLOSS[k][1]}</p></details>`).join('')}</section>`).join('');
// ---------- Profil ----------
PAGES.profile = () => head('Profil') + ME.profileCard() + `
  <section class="card"><button class="btn ghost" data-a="go" data-p="nutset">🍽 Ernährungsziel${EAT.nutSet() ? ' ändern' : ' festlegen'}</button></section>
  <section class="card"><h3>Für Einsteiger</h3><label class="fld chk"><input type="checkbox" ${easy() ? 'checked' : ''} data-c="pset" data-k="easy"> Einsteiger-Modus</label><p class="hint l">Zeigt nur das Nötige. Tempo, Supersätze, Zirkel, Erholungswoche, Trainingspartner und Herausforderungen bleiben ausgeblendet, bis du ihn ausschaltest.</p>
  <button class="btn ghost" data-a="go" data-p="gloss">📖 Begriffe einfach erklärt</button><button class="btn ghost" data-a="gstart">🗓 Geführte erste Woche ${S.profile.guide ? 'neu ' : ''}starten</button></section>
  <section class="card"><h3>Training</h3><label class="fld">Körpergewicht in kg<input type="number" inputmode="decimal" value="${S.profile.kg}" data-c="kg"></label><p class="hint">Wird nur für die Kalorien-Schätzung gebraucht.</p>
  <label class="fld chk"><input type="checkbox" ${S.profile.sound ? 'checked' : ''} data-c="sound"> Signaltöne für Timer und Pausen</label>
  <label class="fld chk"><input type="checkbox" ${S.profile.voice ? 'checked' : ''} data-c="pset" data-k="voice"> Sprachansagen („Weiter mit …“, „Ziel erreicht“)</label>
  <label class="fld chk"><input type="checkbox" ${S.profile.cd === 0 ? '' : 'checked'} data-c="pset" data-k="cd"> 3-Sekunden-Countdown vor Halteübungen</label>
  <label class="fld chk"><input type="checkbox" ${S.profile.prog === 0 ? '' : 'checked'} data-c="pset" data-k="prog"> Automatische Steigerung, wenn alle Sätze geschafft wurden</label>
  <label class="fld">Figur in den Animationen<select data-c="fig"><option value="m" ${S.profile.fig === 'f' ? '' : 'selected'}>Mann</option><option value="f" ${S.profile.fig === 'f' ? 'selected' : ''}>Frau</option></select></label></section>
  <section class="card"><h3>Sicherung</h3><p class="hint">Alles liegt nur auf diesem Gerät. Mit dem Code kannst du deine Daten sichern oder auf ein anderes Gerät bringen.</p>
  <button class="btn" data-a="export">Sicherungs-Code kopieren</button><textarea id="code" placeholder="Code hier einfügen …"></textarea><button class="btn ghost" data-a="import">Code laden</button></section>
  <button class="btn ghost danger" data-a="reset">Alles zurücksetzen</button><p class="hint">Formwerk ${VERSION} · 3D-Figur: Quaternius (CC0) · three.js (MIT) · Barcode: ZXing (Apache 2.0) · Produktdaten: Open Food Facts (ODbL)</p>`;

// ---------- Übungs-Blatt ----------
// Blatt schließen: eine Kopie fährt nach unten weg, das echte Blatt ist sofort leer (Aktionen dürfen direkt weitermachen)
let shY = 0;
function closeSheet() {
  EAT.stopCam();
  if (sheet.className && sheet.firstElementChild) { const g = sheet.cloneNode(true); g.removeAttribute('id'); g.className = 'shgone'; g.querySelectorAll('[id], [data-a]').forEach((e) => { e.removeAttribute('id'); e.removeAttribute('data-a'); }); g.style.setProperty('--y', shY + 'px'); document.body.appendChild(g); setTimeout(() => g.remove(), 250); }
  shY = 0; sheet.className = ''; sheet.innerHTML = '';
}
function openSheet(html) { EAT.stopCam(); const was = sheet.className === 'on'; sheet.innerHTML = `<div class="sh${was ? ' swap' : ''}"><i class="grab"></i><button class="ic close" data-a="close">✕</button>${html}</div>`; sheet.className = 'on'; }
// Blatt mit dem Finger nach unten wegziehen
{ let d = null;
  sheet.addEventListener('touchstart', (ev) => { const sh = sheet.firstElementChild; d = sh && ev.touches.length === 1 && sh.scrollTop <= 0 && !ev.target.closest('input, select, textarea, canvas, #flist') ? { y: ev.touches[0].clientY, x: ev.touches[0].clientX, sh, on: 0, dy: 0 } : null; }, { passive: true });
  sheet.addEventListener('touchmove', (ev) => { if (!d) return; const dy = ev.touches[0].clientY - d.y, dx = ev.touches[0].clientX - d.x; if (!d.on) { if (dy < -6 || Math.abs(dx) > Math.abs(dy) + 6) { d = null; return; } if (dy < 10) return; d.on = 1; } d.dy = Math.max(0, dy); d.sh.style.animation = 'none'; d.sh.style.transition = 'none'; d.sh.style.transform = `translateY(${d.dy}px)`; sheet.style.background = `rgba(0, 0, 0, ${Math.max(0.15, 0.6 - d.dy / 700)})`; }, { passive: true });
  const end = () => { if (!d || !d.on) { d = null; return; } const { sh, dy } = d; d = null; sheet.style.background = ''; if (dy > 110) { shY = dy; return closeSheet(); } sh.style.transition = 'transform .22s cubic-bezier(.2, .9, .3, 1)'; sh.style.transform = ''; };
  sheet.addEventListener('touchend', end, { passive: true }); sheet.addEventListener('touchcancel', end, { passive: true }); }
function tipHtml(e) {
  if (e.own) return '';
  const t = tips(e);
  return `<h3>Darauf achten</h3><ul class="tip">${t.ok.map((x) => `<li>${x}</li>`).join('')}</ul><h3>Häufige Fehler</h3><ul class="tip bad">${t.err.map((x) => `<li>${x}</li>`).join('')}</ul><p class="hint"><b>Atmung:</b> ${t.br}</p>${t.w ? `<p class="hint"><b>Gewicht:</b> ${t.w}</p>` : ''}<p class="hint">Muskelbrennen und Anstrengung sind normal. Bei stechendem Schmerz im Gelenk sofort aufhören.</p>`;
}
function fitSheet() {
  const a = U.fit, full = FIT.every(([k]) => a[k] != null), l = full ? rate(a) : 0;
  openSheet(`<h2>Kurze Einstufung</h2><p class="hint">Schätze ehrlich – es geht nur darum, dass der Plan zu dir passt. Du musst nichts ausprobieren.</p>
    ${FIT.map(([k, n, o]) => `<p class="lead">${n}</p><div class="chips fitq">${o.map((x, i) => `<button class="chip ${a[k] === i ? 'on' : ''}" data-a="fitset" data-k="${k}" data-v="${i}">${x}</button>`).join('')}</div>`).join('')}
    ${full ? `<section class="card fitr"><small>Dein Stand</small><h2>${LVL[l]}</h2><p class="hint">${['', 'Wir starten mit einfachen Varianten und steigern Schritt für Schritt.', 'Die Grundlagen sitzen – der Plan nutzt die normalen Varianten.', 'Du bekommst auch schwere Varianten und Skills.'][l]}</p></section><button class="btn big" data-a="fitok">Übernehmen</button>` : `<p class="hint">Noch ${FIT.filter(([k]) => a[k] == null).length} Antworten offen.</p>`}`);
}
function eqHave() { const p = active(); return new Set(['none', ...((S.wiz && S.wiz.eq) || []), ...(p ? p.days.flatMap((d) => d.items.map((it) => X(it.ex).e)) : [])]); }
function exSheet(id) {
  gmark('tip');
  const e = X(id), se = ST.series(S.log, id, BY), pk = U.page === 'lib' && U.arg.pick;
  openSheet(`${media(e, 'anim')}<h2>${esc(e.n)}</h2><div class="chips">${tags(e)}</div><p>${esc(e.h || '')}</p>${tipHtml(e)}
    ${se.length ? `<h3>Deine Entwicklung</h3>${chart(se)}` : ''}
    ${pk ? `<button class="btn big" data-a="pickex" data-id="${id}">Zum Plan hinzufügen</button>` : ''}
    ${e.own ? `<button class="btn ghost danger" data-a="delex" data-id="${id}">Eigene Übung löschen</button>` : ''}`);
}
function newExSheet() {
  const sel = (id, o) => `<select id="${id}">${Object.entries(o).map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>`;
  openSheet(`<h2>Eigene Übung</h2><label class="fld">Name<input id="nx_n" placeholder="z. B. Sandsack-Kniebeuge"></label>
    <div class="row"><label class="fld">Bereich${sel('nx_c', CAT)}</label><label class="fld">Art${sel('nx_t', { 0: 'Wiederholungen', 1: 'auf Zeit' })}</label></div>
    <div class="row"><label class="fld">Muskel${sel('nx_m', MUS)}</label><label class="fld">Gerät${sel('nx_e', EQ)}</label></div>
    <label class="fld">Stufe${sel('nx_l', { 1: LVL[1], 2: LVL[2], 3: LVL[3] })}</label>
    <label class="fld">Beschreibe die Bewegung<textarea id="nx_h" data-c="nxd" placeholder="z. B. Sandsack vor der Brust halten und tief in die Hocke gehen"></textarea></label>
    <h3>Animation</h3><p class="hint">Aus Name und Beschreibung wird die passendste Bewegung gewählt. Passt sie nicht, tippe einen anderen Vorschlag an.</p>
    <div id="nx_prev"></div>
    <button class="btn big" data-a="saveex">Speichern</button>`);
  U.neu = { id: '_neu', n: '', m: 'chest', p: 'custom', mv: null, pick: 0 }; nxUpdate(true);
}
/** Vorschau der eigenen Übung: Text auswerten, Vorschläge zeigen. */
function nxUpdate(full) {
  const n = U.neu; if (!n || !$('#nx_n')) return;
  n.m = $('#nx_m').value; const g = guess($('#nx_n').value + ' ' + $('#nx_h').value, n);
  if (!n.pick || !g.find((x) => x.k === n.mv)) { n.mv = g[0].k; n.pick = 0; }
  const chips = g.map((x) => `<button class="chip ${x.k === n.mv ? 'on' : ''}" data-a="nxpick" data-k="${x.k}">${moveName(x.k)}</button>`).join('');
  if (full || !$('#nx_chips')) $('#nx_prev').innerHTML = `${media(n, 'anim')}<div class="chips" id="nx_chips">${chips}</div>`; else $('#nx_chips').innerHTML = chips;
}

// ---------- Training ----------
const cur = () => S.cur;
function lastSets(id) { for (let i = S.log.length - 1; i >= 0; i--) { const it = S.log[i].items.find((x) => x.ex === id); if (it && it.sets.some((x) => x.done)) return it.sets.filter((x) => x.done); } return null; }
/** Kurzes Aufwärmen passend zum Tag: Kreislauf + Beweglichkeit für Ober- oder Unterkörper. */
function warmup(d) {
  const leg = d.items.filter((it) => ['quad', 'po', 'beinb', 'waden'].includes(X(it.ex).m)).length, up = d.items.length - leg;
  const l = [['hampelmann', 45], ...(leg > up ? [['weltbeste', 40], ['tiefe_hocke', 30]] : [['armkreisen', 30], ['katze_kuh', 30]]), ...(leg && up && leg <= up ? [['tiefe_hocke', 30]] : [])];
  return l.filter(([id]) => BY[id] && !d.items.some((it) => it.ex === id)).map(([ex, tg]) => ({ ex, t: 1, tgt: tg, rest: 10, w0: 0, up: '', warm: 1, sets: [{ v: tg, w: 0, done: 0 }] }));
}
const deload = () => (S.profile.del || 0) > Date.now();
// Tempo: Ablassen – Halten – Hoch in Sekunden. Der Takt beginnt immer in der Ausgangshaltung der Übung.
const TEMPI = { '': 'frei', '2-0-1': '2-0-1 · zügig', '2-1-1': '2-1-1 · mit Halt', '3-1-1': '3-1-1 · kontrolliert', '4-0-1': '4-0-1 · langsam ablassen', '5-0-1': '5-0-1 · Negativ', '3-3-1': '3-3-1 · lange halten', '3-0-3': '3-0-3 · Zeitlupe' };
function paceAt(it, el) {
  const [ec, pa, co] = it.tempo.split('-').map(Number), low = lowers(moveOf(X(it.ex)));
  const ph = low ? [['Ablassen', ec], ['Halten', pa], ['Hoch', co]] : [['Hoch', co], ['Halten', pa], ['Ablassen', ec]];
  const cyc = ec + pa + co, rep = Math.floor(el / cyc); let x = el - rep * cyc, i = 0;
  while (i < 2 && x >= ph[i][1]) { x -= ph[i][1]; i++; }
  const f = ph[i][1] ? Math.min(1, x / ph[i][1]) : 1, sm = f * f * (3 - 2 * f);
  return { rep, i, name: ph[i][0], f, left: Math.ceil(ph[i][1] - x), t: i === 0 ? sm : i === 1 ? 1 : 1 - sm };
}
setPace((e) => { const c = S.cur; if (!c || !c.pace || U.page !== 'workout') return null; const it = c.items[c.i]; if (!it || it.ex !== e.id || !it.tempo) return null; const el = (Date.now() - c.pace) / 1000; return el < 0 ? 0 : paceAt(it, el).t; });
function startWorkout() {
  const p = active(), di = p.next % p.days.length, d = p.days[di], del = deload();
  S.cur = { plan: p.id, pname: p.name, di, name: d.name, start: Date.now(), i: 0, rest: 0, hold: 0, circ: d.circ ? 1 : 0, del: del ? 1 : 0,
    items: d.items.map((it, ix) => {
      const l = lastSets(it.ex); let w = l && !it.t ? l[l.length - 1].w || it.w : it.w, tg = it.tgt, up = '';
      // Steigerung: letztes Mal alle Sätze mit Ziel geschafft → heute etwas mehr
      if (!del && S.profile.prog !== 0 && l && l.length >= it.sets && !isMin(it) && l.every((x) => x.v >= it.tgt)) {
        if (it.t) { tg += 5; up = '+5 s'; } else if (w > 0 && it.tgt >= 12) { w += 2.5; tg = Math.max(6, it.tgt - 4); up = '+2,5 kg'; } else if (it.tgt < 20) { tg += 1; up = '+1 Wdh'; }
      }
      if (del) w = Math.round(w * 0.9 / 2.5) * 2.5;
      return { ex: it.ex, t: it.t, tgt: tg, rest: it.rest, w0: w, up, tempo: it.t ? '' : it.tempo || '', ss: !d.circ && it.ss && ix < d.items.length - 1 ? 1 : 0, sets: [...Array(del ? Math.max(1, Math.ceil(it.sets * 0.6)) : it.sets)].map(() => ({ v: tg, w, done: 0 })) };
    }) };
  if (S.profile.warm !== 0) S.cur.items.unshift(...warmup(d));
  seek(0); save(); beep([660]); go('workout'); if (S.cur.items[0]) say('Los geht’s. Erste Übung: ' + X(S.cur.items[0].ex).n);
}
const setIdx = (it) => it.skip ? -1 : it.sets.findIndex((x) => !x.done);
function seek(i) { const c = cur(); c.i = i; c.hold = 0; c.pace = 0; const it = c.items[i], k = setIdx(it); c.in = k < 0 ? null : { v: it.sets[k].v, w: it.sets[k].w }; }
function nextOpen(from) { const c = cur(), n = c.items.length; for (let k = 1; k <= n; k++) { const j = (from + k) % n; if (setIdx(c.items[j]) >= 0) return j; } return -1; }
function logSet(v) {
  const c = cur(), it = c.items[c.i], k = setIdx(it); if (k < 0) return;
  Object.assign(it.sets[k], { v, w: it.t ? 0 : c.in.w, done: 1 });
  it.sets.slice(k + 1).forEach((x) => { if (!it.t) x.w = c.in.w; });
  c.hold = 0; c.pace = 0;
  // Supersatz: A → sofort B, nach B Pause und zurück zu A
  const nxt = c.items[c.i + 1], prv = c.items[c.i - 1];
  if (it.ss && nxt && setIdx(nxt) >= 0) { c.rest = 0; seek(c.i + 1); save(); return render(); }
  if (prv && prv.ss && setIdx(prv) >= 0) { c.rest = it.rest ? Date.now() + it.rest * 1000 : 0; c.restAll = it.rest; c.beeped = 0; seek(c.i - 1); save(); return render(); }
  const more = setIdx(it) >= 0 && !(c.circ && !it.warm), nx = more ? c.i : nextOpen(c.i);
  if (nx < 0) { c.rest = 0; save(); return go('finish'); }
  c.rest = it.rest ? Date.now() + it.rest * 1000 : 0; c.restAll = it.rest; c.beeped = 0;
  seek(nx); save(); render();
}
PAGES.workout = () => {
  const c = cur(); if (!c) return PAGES.home();
  const it = c.items[c.i], e = X(it.ex), k = setIdx(it), l = lastSets(it.ex), n = c.items.length, done = it.sets.filter((x) => x.done);
  const stp = (key, v, step, unit) => `<div class="stp"><button data-a="stp" data-k="${key}" data-d="${-step}">−</button><label><input type="number" inputmode="decimal" value="${v}" data-c="win" data-k="${key}"><small>${unit}</small></label><button data-a="stp" data-k="${key}" data-d="${step}">＋</button></div>`;
  let body;
  if (it.skip) body = `<p class="ok skp">Übersprungen</p><button class="btn" data-a="wsk" data-i="${c.i}">Doch machen</button><button class="btn big" data-a="wnext">${nextOpen(c.i) < 0 ? 'Training abschließen' : 'Nächste Übung'}</button>`;
  else if (k < 0) body = `<p class="ok">Alle Sätze erledigt ✓</p><button class="btn big" data-a="wnext">${nextOpen(c.i) < 0 ? 'Training abschließen' : 'Nächste Übung'}</button>`;
  else if (it.t) body = `<div class="clock ${c.hold ? 'run' : ''}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle id="ring" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><b id="hold">${fmt(it.tgt)}</b><small id="holdmsg">Ziel ${tgt(it)}</small></div>
      ${c.hold ? `<button class="btn big stop" data-a="hstop" id="hbtn">Stopp &amp; eintragen</button>` : `<button class="btn big" data-a="hstart">▶ Timer starten</button><button class="btn ghost" data-a="hskip">Ohne Timer abhaken (${tgt(it)})</button>`}`;
  else if (c.pace) body = `<div class="pace"><b id="prep">0</b><small>von ${c.in.v} Wdh · Tempo ${it.tempo}</small><strong id="pph">Bereit machen …</strong><div class="pbar"><i id="pbar"></i></div></div><button class="btn big stop" data-a="pstop" id="pbtn">Abbrechen</button>`;
  else body = `<div class="stps">${stp('v', c.in.v, 1, 'Wiederholungen')}${stp('w', kg(c.in.w).replace(',', '.'), 2.5, ['none', 'bar', 'dip', 'ring'].includes(e.e) ? 'kg Zusatzgewicht' : 'kg')}</div>${it.tempo ? `<button class="btn big" data-a="pstart">▶ Im Takt · ${it.tempo}</button><button class="btn ghost" data-a="setdone">Ohne Takt abhaken ✓</button>` : `<button class="btn big" data-a="setdone">Satz fertig ✓</button>`}`;
  return `<header class="hd w"><button class="ic" data-a="wquit">✕</button><h1>${esc(c.name)}</h1><button class="chip ovb" data-a="wov">◎ Übersicht</button><b id="wclock">${fmt((Date.now() - c.start) / 1000)}</b></header>
    <div class="dots">${c.items.map((x, i) => `<button data-a="wjump" data-i="${i}" class="${i === c.i ? 'on' : ''} ${x.skip ? 'sk' : setIdx(x) < 0 ? 'dd' : ''}">${i + 1}</button>`).join('')}</div>
    <div id="rest" class="rest" style="display:none"><div><small>Pause</small><b id="restt">0:00</b></div><div class="rbar"><i id="restbar"></i></div><button data-a="radd">+15 s</button><button data-a="rskip">Weiter</button></div>
    <section class="wcard">${media(e, 'anim')}
      <small class="cnt">${it.warm ? 'Aufwärmen · ' : c.del ? 'Erholungswoche · ' : c.circ ? 'Zirkel · ' : ''}Übung ${c.i + 1} von ${n}${it.up ? ` <em class="upc">↑ Steigerung ${it.up}</em>` : ''}${it.ss && c.items[c.i + 1] ? ` <em class="upc ssc">⛓ Supersatz mit ${esc(X(c.items[c.i + 1].ex).n)}</em>` : c.i && c.items[c.i - 1].ss ? ` <em class="upc ssc">⛓ Supersatz</em>` : ''}</small><h2 data-a="ex" data-id="${e.id}">${esc(e.n)}</h2><p class="cue">${esc(e.h || '')}</p>
      ${k >= 0 && !it.skip && !c.hold && !c.pace ? `<div class="ease"><button class="chip" data-a="wease" data-d="-1">Zu schwer</button><button class="chip" data-a="wease" data-d="1">Zu leicht</button><button class="chip" data-a="wtip">ⓘ Technik</button></div>` : ''}
      <div class="setline"><b>${k < 0 ? '' : `${c.circ && !it.warm ? 'Runde' : 'Satz'} ${k + 1} von ${it.sets.length}`}</b><span>Ziel ${tgt(it)}${l ? ' · zuletzt ' + (it.t ? fmt(Math.max(...l.map((x) => x.v))) : l.map((x) => x.v).join('/') + (l[0].w ? ' @ ' + kg(l[0].w) + ' kg' : '')) : ''}</span></div>
      ${body}
      <div class="done">${done.map((x, i) => `<button class="chip on" data-a="undo" data-i="${i}">${it.t ? fmt(x.v) : x.v + (x.w ? ' × ' + kg(x.w) : '')} ✓</button>`).join('')}${k >= 0 ? `<button class="chip" data-a="addset">＋ Satz</button>` : ''}</div>
    </section>
    <footer class="wf"><button class="btn ghost" data-a="wprev" ${c.i ? '' : 'disabled'}>‹ Zurück</button><button class="btn ghost" data-a="wend">Beenden</button><button class="btn ghost" data-a="wskip">Überspringen ›</button></footer>`;
};
// ---------- Übersicht über das laufende Training: Übungen im Kreis ----------
const itState = (x, i, c) => x.skip ? 'sk' : setIdx(x) < 0 ? 'dd' : i === c.i ? 'on' : '';
PAGES.wover = () => {
  const c = cur(); if (!c) return PAGES.home();
  const n = c.items.length, dn = c.items.filter((x) => !x.skip && setIdx(x) < 0).length, R = n > 10 ? 43 : 40, sz = n <= 6 ? 26 : n <= 9 ? 21 : n <= 12 ? 17 : 14;
  const sets = (x) => `${x.sets.filter((s) => s.done).length}/${x.sets.length}`;
  return `<header class="hd w"><button class="ic" data-a="wback">‹</button><h1>${esc(c.name)}</h1><b id="wclock">${fmt((Date.now() - c.start) / 1000)}</b></header>
    <div class="ring" style="--sz:${sz}%">${c.items.map((x, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return `<button class="rn ${itState(x, i, c)}" style="left:${50 + Math.cos(a) * R}%;top:${50 + Math.sin(a) * R}%" data-a="wo" data-i="${i}">${media(X(x.ex))}<i>${i + 1}</i><em>${x.skip ? '–' : sets(x)}</em></button>`; }).join('')}
      <button class="rc" data-a="wback"><b>${dn}<small>/${n}</small></b><span>Übungen fertig</span><u>Weiter ▶</u></button></div>
    <p class="hint">Tippe eine Übung an: Bewegung ansehen, Sätze, Wiederholungen, Gewicht und Pause ändern, überspringen oder vorziehen.</p>
    <ol class="olist">${c.items.map((x, i) => `<li class="${itState(x, i, c)}"><div data-a="wo" data-i="${i}"><b>${i + 1}. ${esc(X(x.ex).n)}</b><small>${x.skip ? 'übersprungen' : `${sets(x)} Sätze · ${tgt(x)}${x.w0 ? ' · ' + kg(x.w0) + ' kg' : ''}`}</small></div><button class="ic" data-a="wmv" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button><button class="ic" data-a="wmv" data-i="${i}" data-d="1" ${i < n - 1 ? '' : 'disabled'}>↓</button></li>`).join('')}</ol>
    <footer class="wf"><button class="btn ghost" data-a="wend">Training beenden</button></footer>`;
};
function woSheet(i) {
  const c = cur(), it = c.items[i], e = X(it.ex), open = it.sets.filter((x) => !x.done).length, dn = it.sets.length - open, own = ['none', 'bar', 'dip', 'ring'].includes(e.e);
  const row = (k, label, val, step) => `<div class="mrow"><span>${label}</span><div class="stp sm"><button data-a="wmod" data-i="${i}" data-k="${k}" data-d="${-step}">−</button><label><b>${val}</b></label><button data-a="wmod" data-i="${i}" data-k="${k}" data-d="${step}">＋</button></div></div>`;
  U.wo = i;
  openSheet(`${media(e, 'anim')}<h2>${esc(e.n)}</h2><div class="chips">${tags(e)}</div><p class="cue">${esc(e.h || '')}</p>
    ${row('sets', `Sätze${dn ? ` <small>(${dn} erledigt)</small>` : ''}`, it.sets.length, 1)}
    ${it.t ? row('tgt', 'Dauer je Satz', fmt(it.tgt), isMin(it) ? 60 : 5) : row('tgt', 'Wiederholungen', it.tgt, 1)}
    ${it.t ? '' : row('w', own ? 'Zusatzgewicht' : 'Gewicht', kg(it.w0 || 0) + ' kg', 2.5)}
    ${row('rest', 'Pause danach', fmt(it.rest || 0), 15)}
    <div class="row">${i ? `<button class="btn ghost" data-a="wmv" data-i="${i}" data-d="-1">↑ Früher</button>` : ''}${i < c.items.length - 1 ? `<button class="btn ghost" data-a="wmv" data-i="${i}" data-d="1">↓ Später</button>` : ''}</div>
    <button class="btn ghost" data-a="wsk" data-i="${i}">${it.skip ? 'Doch machen' : 'Heute überspringen'}</button>
    ${it.skip || !open ? '' : `<button class="btn big" data-a="wgo" data-i="${i}">Jetzt diese Übung ▶</button>`}`);
}
const RPE = ['', 'sehr leicht', 'sehr leicht', 'leicht', 'leicht', 'mittel', 'mittel', 'anstrengend', 'hart', 'sehr hart', 'alles gegeben'];
PAGES.finish = () => {
  const c = cur(); if (!c) return PAGES.home();
  c.end = c.end || Date.now(); c.rpe = c.rpe || 6;
  const n = c.items.reduce((a, it) => a + it.sets.filter((x) => x.done).length, 0);
  return head('Geschafft!') + `<div class="confetti">${[...Array(26)].map((_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 9) * 0.12}s;background:${['#ff8a28', '#ffd166', '#3ddc97', '#6cc4ff', '#f3f5f9'][i % 5]};transform:rotate(${i * 47}deg)"></i>`).join('')}</div><section class="hero fin"><div class="logo">✓</div><h2>${esc(c.name)}</h2><p>${dur((c.end - c.start) / 1000)} · ${n} Sätze</p></section>
    <section class="card"><h3>Wie anstrengend war es? ${q('rpe')}</h3><div class="rpe">${[...Array(10)].map((_, i) => `<button data-a="rpe" data-v="${i + 1}" class="${c.rpe === i + 1 ? 'on' : ''}">${i + 1}</button>`).join('')}</div><p class="hint" id="rpet">${c.rpe} – ${RPE[c.rpe]}</p></section>
    <section class="card"><h3>Notiz</h3><textarea data-c="note" placeholder="Wie lief es? Schlaf, Form, Schmerzen, Besonderes …">${esc(c.note || '')}</textarea></section>
    <button class="btn big" data-a="wsave" ${n ? '' : 'disabled'}>Einheit speichern</button><button class="btn ghost" data-a="resume">Zurück ins Training</button><button class="btn ghost danger" data-a="wdrop">Verwerfen</button>`;
};
function saveWorkout() {
  const c = cur(), s = { id: 's' + c.start.toString(36), date: c.start, plan: c.pname, name: c.name, dur: Math.round((c.end - c.start) / 1000), rpe: c.rpe, note: (c.note || '').trim(), items: c.items.map((it) => ({ ex: it.ex, t: it.t, ...(it.warm ? { warm: 1 } : {}), sets: it.sets.map((x) => ({ v: x.v, w: x.w, done: x.done })) })) };
  s.kcal = ST.kcal(s, S.profile.kg, BY);
  const prs = s.items.filter((it) => { if (it.warm) return false; const m = ST.metric(it, BY[it.ex]), old = ST.series(S.log, it.ex, BY); return m && old.length && old[0].unit === m.unit && m.v > Math.max(...old.map((x) => x.v)) * 1.001; }).map((it) => X(it.ex).n);
  chCheck(); const b0 = ST.badges(S.log, S.chs).filter((x) => x.got).map((x) => x.id);
  S.log.push(s); chCheck();
  const nb = ST.badges(S.log, S.chs).filter((x) => x.got && !b0.includes(x.id));
  const p = plan(c.plan);
  if (p) { p.next = (c.di + 1) % p.days.length; const d = p.days[c.di]; if (d && !c.del) c.items.forEach((it) => { const pi = it.warm ? null : d.items.find((x) => x.ex === it.ex), ds = it.sets.filter((x) => x.done); if (pi && !it.t && ds.length) pi.w = ds[ds.length - 1].w; if (pi && it.up && ds.length >= pi.sets && ds.every((x) => x.v >= it.tgt)) pi.tgt = it.tgt; }); }
  S.cur = null; save(); beep([523, 659, 784]);
  go('session', { id: s.id });
  toast(nb.length ? `${nb[0].i} Abzeichen: ${nb[0].n}` : prs.length ? '🏆 Neuer Bestwert: ' + prs.slice(0, 2).join(', ') : `Gespeichert · ${s.kcal} kcal`);
}

// Uhr, Pause und Halte-Timer laufen über Zeitstempel – so stimmen sie auch nach einem App-Wechsel.
function tick() {
  const c = cur(); if (!c || U.page !== 'workout') return;
  const now = Date.now(), cl = $('#wclock'); if (cl) cl.textContent = fmt((now - c.start) / 1000);
  const r = $('#rest');
  if (r) {
    const left = (c.rest - now) / 1000;
    if (c.rest && left > 0) {
      r.style.display = ''; $('#restt').textContent = fmt(Math.ceil(left)); $('#restbar').style.width = Math.max(0, Math.min(100, left / (c.restAll || 1) * 100)) + '%';
      const s = Math.ceil(left); if (s <= 3 && c.beeped !== s) { c.beeped = s; beep([440], 0.07); }
    } else { if (c.rest) { c.rest = 0; beep([880, 880]); buzz([60, 60, 60]); const it = c.items[c.i]; say('Weiter mit ' + X(it.ex).n + (setIdx(it) > 0 ? ', Satz ' + (setIdx(it) + 1) : '')); save(); } r.style.display = 'none'; }
  }
  const pp = $('#pph');
  if (pp && c.pace) {
    const it = c.items[c.i], el = (now - c.pace) / 1000;
    if (el < 0) { const s = Math.ceil(-el); $('#prep').textContent = s; if (c.pb !== -s) { c.pb = -s; beep([440], 0.07); } return; }
    const q = paceAt(it, el), key = q.rep * 3 + q.i;
    if (q.rep >= c.in.v) { c.pace = 0; beep([784, 988]); buzz(40); return logSet(c.in.v); }
    if (c.pb !== key) {
      $('#pbtn').textContent = 'Stopp & eintragen';
      if (q.i === 0 && q.rep > 0) { buzz(15); if (c.in.v - q.rep === 2) say('Noch zwei'); }
      c.pb = key; beep([q.name === 'Hoch' ? 880 : q.name === 'Halten' ? 660 : 520], q.i === 0 ? 0.12 : 0.07);
      pp.className = 'p' + q.name[1];
    }
    $('#prep').textContent = q.rep; pp.textContent = q.name + (q.left > 1 || q.name !== 'Hoch' ? ' · ' + q.left : '');
    $('#pbar').style.width = q.f * 100 + '%';
    return;
  }
  const h = $('#hold');
  if (h && c.hold) {
    const it = c.items[c.i], el = (now - c.hold) / 1000, left = it.tgt - el;
    if (el < 0) { const s = Math.ceil(-el); h.textContent = s; $('#holdmsg').textContent = 'Bereit machen …'; $('#hbtn').textContent = 'Abbrechen'; if (c.hb !== -s) { c.hb = -s; beep([440], 0.07); } return; }
    if (!c.hgo) { c.hgo = 1; beep([880], 0.2); buzz(40); $('#holdmsg').textContent = 'Ziel ' + tgt(it); $('#hbtn').textContent = 'Stopp & eintragen'; }
    if (it.tgt >= 30 && !c.half && left <= it.tgt / 2) { c.half = 1; say('Halbzeit'); }
    h.textContent = left > 0 ? fmt(Math.ceil(left)) : '+' + fmt(-left);
    $('#ring').style.strokeDashoffset = Math.max(0, left / it.tgt * 100);
    const s = Math.ceil(left);
    if (left > 0 && s <= 3 && c.hb !== s) { c.hb = s; beep([440], 0.07); }
    if (left <= 0 && !c.hgoal) { c.hgoal = 1; beep([659, 784, 1047]); buzz([80, 50, 80]); say('Ziel erreicht'); $('#holdmsg').textContent = 'Ziel erreicht! Lang genug.'; h.parentNode.classList.add('goal'); }
  }
}

// ---------- Aktionen ----------
const curDay = () => { const p = plan(U.arg.id); return p.days[Math.min(U.arg.day || 0, p.days.length - 1)]; };
const A = {
  tab: (d) => go(d.p), go: (d) => go(d.p, d.id ? { id: d.id } : U.page === 'lib' && d.p === 'plan' ? U.arg.pick : {}),
  close: closeSheet, ex: (d) => exSheet(d.id),
  gdo: (d) => { const k = d.k, g = guide(); if (k.startsWith('g_')) return A.gl({ k: k.slice(2) });
    if (k === 'plan') return S.plans.length ? go('plans') : A.wiz(); if (k === 'nut') return go('nutset'); if (k === 'food1' || k === 'food3') return go('food'); if (k === 'weight') return go('profile'); if (k === 'week') return go('week');
    if (k === 'tip') { const p = active(); if (!p || !p.days[0].items[0]) return toast('Erst einen Plan erstellen'); exSheet(p.days[0].items[0].ex); return render(); }
    if (k === 'water' || k === 'sleep') { const el = $('.hl'); return el ? el.scrollIntoView({ behavior: 'smooth', block: 'center' }) : toast('Erst einen Plan erstellen – dann unten bei Gesundheit'); }
    if (gDone(k, g)) return toast('Schon erledigt ✓'); const b = $('[data-a=start]'); b ? b.scrollIntoView({ behavior: 'smooth', block: 'center' }) : toast('Erst einen Plan erstellen'); },
  gend: () => { S.profile.guide.end = 1; save(); render(); toast('Erste Woche ausgeblendet – im Profil neu startbar'); },
  gstart: () => { S.profile.guide = { t0: day0(), done: {} }; save(); go('home'); },
  gl: (d) => { gmark('g_' + d.k); openSheet(`<small class="vt">Kurz erklärt</small><h2>${GLOSS[d.k][0]}</h2><p class="glt">${GLOSS[d.k][1]}</p><button class="btn ghost" data-a="go" data-p="gloss">Alle Begriffe</button>`); if (U.page === 'home') render(); },
  easyoff: () => { S.profile.easy = 0; S.profile.easyAsk = 1; save(); render(); toast('Alle Funktionen sind jetzt sichtbar'); },
  easylater: () => { S.profile.easyAsk = S.log.length + 10; save(); render(); },
  fit: () => { U.fit = { ...(S.profile.fit || {}) }; fitSheet(); },
  fitset: (d) => { U.fit[d.k] = +d.v; fitSheet(); },
  fitok: () => { S.profile.fit = U.fit; S.profile.lvl = rate(U.fit); if (S.wiz) S.wiz.lvl = rate(U.fit); save(); closeSheet(); render(); toast('Stand: ' + LVL[rate(U.fit)]); },
  wtip: () => { const e = X(cur().items[cur().i].ex); openSheet(`<h2>${esc(e.n)}</h2><p>${esc(e.h || '')}</p>${tipHtml(e) || '<p class="hint">Für eigene Übungen gibt es keine Hinweise.</p>'}`); },
  wease: (d) => {
    const c = cur(), it = c.items[c.i], dir = +d.d; if (setIdx(it) < 0) return;
    const snap = JSON.stringify(it), open = it.sets.filter((x) => !x.done), pl = plan(c.plan), pit = pl && pl.days[c.di] && pl.days[c.di].items.find((x) => x.ex === it.ex), old = it.ex;
    let msg;
    if (!it.t && c.in.w > 0) {
      let w = Math.max(0, Math.round(c.in.w * (dir < 0 ? 0.9 : 1.05) * 2) / 2); if (w === c.in.w) w = Math.max(0, w + dir * 0.5);
      open.forEach((x) => x.w = w); msg = `Gewicht ${dir < 0 ? 'gesenkt' : 'erhöht'}: ${kg(w)} kg`;
    } else {
      const v = it.warm || it.sets.some((x) => x.done) ? null : variant(it.ex, dir, eqHave(), BY);
      if (v && !c.items.some((x) => x.ex === v)) { it.ex = v; it.up = ''; if (pit) pit.ex = v; msg = `Jetzt: ${X(v).n}`; }
      else {
        const st = it.t ? Math.max(5, Math.round(it.tgt * 0.25 / 5) * 5) : 2, nt = Math.max(it.t ? 10 : 1, it.tgt + dir * st);
        if (nt === it.tgt) return toast('Leichter geht es hier nicht – lieber überspringen');
        it.tgt = nt; open.forEach((x) => x.v = nt); msg = `Ziel ${dir < 0 ? 'gesenkt' : 'erhöht'}: ${tgt(it)}`;
      }
    }
    seek(c.i); save(); render();
    toast(msg + ' · rückgängig', () => { c.items[c.i] = JSON.parse(snap); if (pit) pit.ex = old; seek(c.i); save(); render(); });
  },
  wiz: () => { S.wiz = S.wiz && S.wiz.eq ? { ...S.wiz, step: 0 } : { step: 0, goal: null, focus: null, lvl: S.profile.lvl || 1, days: S.profile.days || 3, set: 'nix', eq: [] }; go('wizard'); },
  wstep: (d) => { S.wiz.step = +d.s; render(); main.scrollTop = 0; },
  wgoal: (d) => { const g = GOALS.find((x) => x.id === d.id); Object.assign(S.wiz, { goal: d.id, focus: g.focus.length === 1 ? g.focus[0].id : null, step: g.focus.length === 1 ? 2 : 1 }); render(); main.scrollTop = 0; },
  wfocus: (d) => { Object.assign(S.wiz, { focus: d.id, step: 2 }); render(); main.scrollTop = 0; },
  wset: (d) => { S.wiz[d.k] = +d.v; render(); },
  weq: (d) => { S.wiz.set = d.id; S.wiz.eq = [...EQ_SETS.find((s) => s.id === d.id).eq]; render(); },
  wtog: (d) => { const q = S.wiz.eq, i = q.indexOf(d.id); i < 0 ? q.push(d.id) : q.splice(i, 1); S.wiz.set = ''; render(); },
  wtake: () => { S.plans.push(U.draft); S.active = U.draft.id; save(); go('home'); toast('Plan übernommen'); },
  newplan: () => { const p = { id: 'p' + Date.now().toString(36), name: 'Mein Plan', info: 'Eigener Plan', next: 0, days: [{ name: 'Tag 1', items: [] }] }; S.plans.push(p); if (!S.active) S.active = p.id; save(); go('plan', { id: p.id }); },
  pickday: (d) => { active().next = +d.i; save(); render(); },
  eday: (d) => { U.arg.day = +d.i; render(); },
  addday: () => { const p = plan(U.arg.id); p.days.push({ name: 'Tag ' + (p.days.length + 1), items: [] }); U.arg.day = p.days.length - 1; save(); render(); },
  delday: () => { const p = plan(U.arg.id); if (p.days.length < 2) return toast('Ein Plan braucht mindestens einen Tag'); if (!confirm('Diesen Tag löschen?')) return; p.days.splice(U.arg.day || 0, 1); p.next = 0; U.arg.day = 0; save(); render(); },
  mv: (d) => { const it = curDay().items, i = +d.i, j = i + +d.d; [it[i], it[j]] = [it[j], it[i]]; save(); render(); },
  rm: (d) => { curDay().items.splice(+d.i, 1); save(); render(); },
  ss: (d) => { const it = curDay().items[+d.i]; it.ss = it.ss ? 0 : 1; save(); render(); },
  mode: (d) => { const it = curDay().items[+d.i]; it.t = it.t ? 0 : 1; it.tgt = it.t ? (isMin(it) ? 600 : 30) : 10; save(); render(); },
  addex: () => go('lib', { pick: { id: U.arg.id, day: U.arg.day || 0 } }),
  pickex: (d) => { const pk = U.arg.pick, p = plan(pk.id); p.days[pk.day].items.push(defItem(X(d.id), p.lvl || 2, 'acc', p.goal || 'muskel')); save(); go('plan', pk); toast('Hinzugefügt'); },
  vshare: async () => {
    const c = ST.card(S.log, Date.now(), BY); c.ch = Object.fromEntries(chals().map((x) => [x.id, ST.chalVal(S.log, x)]));
    const code = 'FWV.' + btoa(unescape(encodeURIComponent(JSON.stringify({ n: (S.profile.name || 'Partner').slice(0, 16), d: Date.now(), c }))));
    try { await navigator.clipboard.writeText(code); toast('Vergleichs-Code kopiert'); } catch (e) { prompt('Vergleichs-Code zum Kopieren:', code); }
  },
  vload: () => {
    try {
      const t = $('#vcode').value.trim();
      if (t.startsWith('FWC.')) {
        const c = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))); if (!CHK[c.k] || !(c.g > 0) || !(c.e > c.a) || (c.k === 'x' && (!BY[c.x] || BY[c.x].own))) throw 0;
        if (c.e < Date.now()) return toast('Diese Herausforderung ist schon vorbei');
        const n = { id: String(c.id).slice(0, 12), k: c.k, g: Math.round(c.g), a: +c.a, e: +c.e, by: String(c.by || '').slice(0, 16) }; if (c.k === 'x') n.x = c.x;
        S.chals = chals().filter((x) => x.id !== n.id).concat(n).slice(-4); save(); toast('Herausforderung angenommen 💪'); return render();
      }
      if (!t.startsWith('FWV.')) throw 0; const d = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))), c = d.c; if (!c || typeof c.w !== 'number' || typeof c.b !== 'object') throw 0;
      const b = {}; for (const [id, v] of Object.entries(c.b).slice(0, 300)) if (Array.isArray(v) && typeof v[0] === 'number') b[id] = [v[0], String(v[1])];
      const ch = {}; for (const [id, v] of Object.entries(c.ch || {}).slice(0, 8)) ch[id] = +v || 0;
      const p = { n: String(d.n || 'Partner').slice(0, 16), d: +d.d || Date.now(), c: { w: +c.w || 0, m: +c.m || 0, k: +c.k || 0, s: +c.s || 0, t: +c.t || 0, b, ch } };
      S.partners = (S.partners || []).filter((x) => x.n !== p.n).concat(p).slice(-5); save(); toast(p.n + ' geladen'); render();
    } catch (e) { toast('Das ist kein gültiger Code'); }
  },
  cnew: () => {
    const k = $('#chk').value, g = Math.round(+$('#chg').value); if (!CHK[k] || !(g > 0)) return toast('Bitte ein Ziel eintragen');
    const a = new Date().setHours(0, 0, 0, 0), c = { id: Date.now().toString(36), k, g, a, e: a + 7 * 864e5, by: (S.profile.name || '').slice(0, 16) };
    if (k === 'x') { c.x = $('#chx').value; if (!BY[c.x]) return toast('Bitte eine Übung wählen'); }
    S.chals = chals().concat(c).slice(-4); save(); render(); copy(chCode(c), 'Gestartet – Code kopiert, jetzt verschicken', 'Herausforderungs-Code:');
  },
  cshare: (d) => copy(chCode(chals()[+d.i]), 'Herausforderungs-Code kopiert', 'Herausforderungs-Code:'),
  cdel: (d) => { chals().splice(+d.i, 1); save(); render(); },
  vdel: (d) => { S.partners.splice(+d.i, 1); save(); render(); },
  pshare: async () => {
    const p = plan(U.arg.id), ids = new Set(p.days.flatMap((d) => d.items.map((i) => i.ex))), code = 'FWP.' + btoa(unescape(encodeURIComponent(JSON.stringify({ p, x: S.custom.filter((e) => ids.has(e.id)) }))));
    try { await navigator.clipboard.writeText(code); toast('Plan-Code kopiert – einfach verschicken'); } catch (e) { prompt('Plan-Code zum Kopieren:', code); }
  },
  pload: () => {
    try {
      const t = $('#pcode').value.trim(); if (!t.startsWith('FWP.')) throw 0; const d = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))); if (!d.p || !Array.isArray(d.p.days)) throw 0;
      (d.x || []).forEach((e) => { if (!BY[e.id]) S.custom.push(e); }); reindex();
      d.p.days.forEach((x) => x.items = x.items.filter((i) => BY[i.ex]));
      const p = { ...d.p, id: 'p' + Date.now().toString(36), next: 0 }; S.plans.push(p); if (!S.active) S.active = p.id; save(); go('plan', { id: p.id }); toast('Plan geladen');
    } catch (e) { toast('Das ist kein gültiger Plan-Code'); }
  },
  setactive: () => { S.active = U.arg.id; save(); render(); toast('Aktiver Plan gewechselt'); },
  delplan: () => { if (!confirm('Diesen Plan wirklich löschen?')) return; S.plans = S.plans.filter((p) => p.id !== U.arg.id); if (S.active === U.arg.id) S.active = S.plans[0] ? S.plans[0].id : null; save(); go('plans'); },
  fcat: (d) => { U.f.c = d.v; render(); },
  skill: (d) => { S.skills[d.id] ? delete S.skills[d.id] : S.skills[d.id] = 1; save(); render(); },
  newex: newExSheet, nxpick: (d) => { U.neu.mv = d.k; U.neu.pick = 1; nxUpdate(); },
  saveex: () => { const n = $('#nx_n').value.trim(); if (!n) return toast('Bitte einen Namen eingeben'); S.custom.push({ id: 'x' + Date.now().toString(36), n, own: 1, p: 'custom', c: $('#nx_c').value, t: +$('#nx_t').value, m: $('#nx_m').value, e: $('#nx_e').value, l: +$('#nx_l').value, h: $('#nx_h').value.trim(), mv: U.neu && U.neu.mv }); reindex(); save(); closeSheet(); render(); toast('Übung gespeichert'); },
  delex: (d) => { if (!confirm('Übung löschen? Sie verschwindet auch aus deinen Plänen.')) return; S.custom = S.custom.filter((e) => e.id !== d.id); S.plans.forEach((p) => p.days.forEach((x) => x.items = x.items.filter((i) => i.ex !== d.id))); reindex(); save(); closeSheet(); render(); },
  stat: (d) => { U.stat = d.k; render(); }, calm: (d) => { const t = main.scrollTop; U.calM = Math.min(0, (U.calM || 0) + +d.d); render(); main.scrollTop = t; }, badge: (d) => toast(d.n + ': ' + d.d), mapr: (d) => { U.mapR = +d.v; render(); },
  delsession: () => { if (!confirm('Diese Einheit löschen?')) return; S.log = S.log.filter((s) => s.id !== U.arg.id); save(); go('stats'); },
  export: async () => { const t = exportCode(); $('#code').value = t; try { await navigator.clipboard.writeText(t); toast('Code kopiert'); } catch (e) { $('#code').select(); toast('Code markiert – jetzt kopieren'); } },
  import: () => { try { importCode($('#code').value.trim()); reindex(); go('home'); toast('Daten geladen'); } catch (e) { toast('Das ist kein gültiger Code'); } },
  reset: () => { if (confirm('Wirklich alle Pläne und den ganzen Verlauf löschen?')) { reset(); reindex(); go('home'); } },
  // Training
  start: startWorkout, resume: () => { S.cur.end = 0; go('workout'); },
  stp: (d) => { const c = cur(); c.in[d.k] = Math.max(0, Math.round((+c.in[d.k] + +d.d) * 100) / 100); save(); render(); },
  setdone: () => { beep([784]); buzz(15); logSet(cur().in.v); },
  pstart: () => { const c = cur(); c.pace = Date.now() + (S.profile.cd === 0 ? 0 : 3000); c.pb = -9; c.rest = 0; say('Tempo ' + c.items[c.i].tempo.split('-').join(' ')); save(); render(); },
  pstop: () => { const c = cur(), it = c.items[c.i], el = (Date.now() - c.pace) / 1000, n = el > 0 ? paceAt(it, el).rep : 0; c.pace = 0; if (n < 1) { save(); return render(); } logSet(n); },
  hstart: () => { const c = cur(); c.hold = Date.now() + (S.profile.cd === 0 ? 0 : 3000); c.hgoal = 0; c.hb = 0; c.hgo = 0; c.half = 0; c.rest = 0; save(); render(); },
  hstop: () => { const c = cur(); if (Date.now() < c.hold) { c.hold = 0; save(); return render(); } logSet(Math.max(1, Math.round((Date.now() - c.hold) / 1000))); },
  hskip: () => logSet(cur().items[cur().i].tgt),
  radd: () => { const c = cur(); c.rest += 15000; c.restAll += 15; save(); }, rskip: () => { cur().rest = 0; save(); tick(); },
  wjump: (d) => { seek(+d.i); save(); render(); },
  wov: () => go('wover'), wback: () => { const c = cur(); if (setIdx(c.items[c.i]) < 0) { const nx = nextOpen(c.i); if (nx >= 0) seek(nx); } go('workout'); },
  wo: (d) => woSheet(+d.i), wgo: (d) => { cur().rest = 0; seek(+d.i); save(); go('workout'); },
  wsk: (d) => { const c = cur(), i = +d.i; c.items[i].skip = c.items[i].skip ? 0 : 1; if (i === c.i) seek(i); save(); const sh = sheet.className; render(); if (sh) woSheet(i); },
  wmv: (d) => { const c = cur(), l = c.items, i = +d.i, j = i + +d.d; if (j < 0 || j >= l.length) return; const me = l[c.i]; [l[i], l[j]] = [l[j], l[i]]; c.i = l.indexOf(me); save(); const sh = sheet.className; render(); if (sh) woSheet(j); },
  wmod: (d) => {
    const c = cur(), i = +d.i, it = c.items[i], dv = +d.d, open = it.sets.filter((x) => !x.done);
    if (d.k === 'sets') { if (dv > 0) it.sets.push({ v: it.tgt, w: it.w0, done: 0 }); else if (open.length && it.sets.length > 1) it.sets.splice(it.sets.lastIndexOf(open[open.length - 1]), 1); }
    if (d.k === 'tgt') { it.tgt = Math.max(it.t ? 5 : 1, it.tgt + dv); open.forEach((x) => x.v = it.tgt); }
    if (d.k === 'w') { it.w0 = Math.max(0, (it.w0 || 0) + dv); open.forEach((x) => x.w = it.w0); }
    if (d.k === 'rest') it.rest = Math.max(0, (it.rest || 0) + dv);
    if (i === c.i && !c.hold) seek(i); save(); render(); woSheet(i);
  },
  wprev: () => { seek(cur().i - 1); save(); render(); },
  wskip: () => { const c = cur(), nx = nextOpen(c.i); if (nx < 0 || nx === c.i) return go('finish'); seek(nx); save(); render(); },
  wnext: () => { const nx = nextOpen(cur().i); if (nx < 0) return go('finish'); seek(nx); save(); render(); },
  undo: (d) => { const c = cur(), it = c.items[c.i]; it.sets.filter((x) => x.done)[+d.i].done = 0; it.sets.sort((a, b) => b.done - a.done); seek(c.i); save(); render(); },
  addset: () => { const c = cur(), it = c.items[c.i]; it.sets.push({ v: it.tgt, w: c.in ? c.in.w : it.w0, done: 0 }); save(); render(); },
  wend: () => go('finish'), wquit: () => go('home'),
  rpe: (d) => { cur().rpe = +d.v; save(); render(); },
  wsave: saveWorkout,
  wdrop: () => { if (confirm('Dieses Training verwerfen?')) { S.cur = null; save(); go('home'); } },
};
const C = {
  pname: (el) => { plan(U.arg.id).name = el.value.trim() || 'Plan'; }, dname: (el) => { curDay().name = el.value.trim() || 'Tag'; },
  myname: (el) => { S.profile.name = el.value.trim().slice(0, 16); return 1; },
  tempo: (el, d) => { const it = curDay().items[+d.i]; if (el.value) it.tempo = el.value; else delete it.tempo; return 1; },
  item: (el, d) => { const it = curDay().items[+d.i]; let v = Math.max(0, parseFloat(el.value.replace(',', '.')) || 0); if (d.k === 'tgt' && isMin(it)) v *= 60; if (d.k === 'sets') v = Math.max(1, Math.min(20, Math.round(v))); it[d.k] = v; },
  filter: (el, d) => { U.f[d.k] = el.value; $('#liblist').innerHTML = libList(); return 1; },
  kg: (el) => { S.profile.kg = Math.max(30, Math.min(250, parseFloat(el.value.replace(',', '.')) || 75)); const w = S.weights = S.weights || [], t = new Date().toDateString(); if (w.length && new Date(w[w.length - 1].d).toDateString() === t) w.pop(); w.push({ d: Date.now(), kg: S.profile.kg }); },
  dcirc: (el) => { curDay().circ = el.checked ? 1 : 0; }, del: (el) => { S.profile.del = el.checked ? ST.weekStart(Date.now()) + 7 * 864e5 : 0; },
  note: (el) => { if (cur()) cur().note = el.value; return 1; }, sound: (el) => { S.profile.sound = el.checked ? 1 : 0; }, fig: (el) => { S.profile.fig = el.value; setSex(el.value); }, pset: (el, d) => { S.profile[d.k] = el.checked ? 1 : 0; if (d.k === 'voice' && el.checked) say('Sprachansagen sind an'); if (d.k === 'easy') { save(); render(); toast(el.checked ? 'Einsteiger-Modus an' : 'Alle Funktionen sichtbar'); } return 1; },
  win: (el, d) => { cur().in[d.k] = Math.max(0, parseFloat(el.value.replace(',', '.')) || 0); return 1; },
};
document.addEventListener('click', (ev) => {
  if (ev.target === sheet) return closeSheet();
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return;
  A[el.dataset.a](el.dataset, el);
});
document.addEventListener('change', (ev) => { const el = ev.target, k = el.dataset.c; if (el.id === 'chk') { $('#chg').value = el.selectedOptions[0].dataset.g; $('#chx').hidden = el.value !== 'x'; return; } if (el.id === 'chx') return; if (el.id === 'nx_m') return nxUpdate(); if (!k || k === 'q' || k === 'nxd') return; const keep = C[k](el, el.dataset); save(); if (!keep && k !== 'pname' && k !== 'dname') render(); });
document.addEventListener('input', (ev) => { if (ev.target.id === 'nx_n' || ev.target.id === 'nx_h') nxUpdate(); if (ev.target.dataset.c === 'q') { U.f.q = ev.target.value; $('#liblist').innerHTML = libList(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else if (['workout', 'wover', 'finish'].includes(U.page)) wake(true); });
window.addEventListener('pagehide', save);

ME.install({ PAGES, A, C, esc, head, go, render, save, toast, openSheet, closeSheet, GOALS, LVL });
EAT.install({ boost: ME.boost, boostNote: ME.boostNote, GLOSS, glrow, easy, PAGES, A, C, esc, head, go, render, save, toast, openSheet, closeSheet, bars, buzz, beep, slide, copy, U: () => U });
load(); reindex();
if (S.profile.easy == null) { S.profile.easy = S.log.length || S.plans.length ? 0 : 1; if (S.profile.easy) S.profile.guide = { t0: day0(), done: {} }; }
if (S.cur) U.page = 'workout';
render(); setInterval(tick, 200); const finder = (id) => id === '_neu' ? U.neu : id === '_map' ? U.map : BY[id];
// Wischen im Training: links = nächste Übung, rechts = vorherige
let sw = null;
main.addEventListener('touchstart', (ev) => { sw = U.page === 'workout' && ev.touches.length === 1 && !ev.target.closest('canvas, input, .stp, .rest') ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY } : null; }, { passive: true });
main.addEventListener('touchend', (ev) => {
  if (!sw || !cur() || cur().hold) return; const t = ev.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y; sw = null;
  if (Math.abs(dx) < 70 || Math.abs(dy) > 45) return; const c = cur(), j = c.i + (dx < 0 ? 1 : -1); if (j < 0 || j >= c.items.length) return;
  seek(j); save(); render(); const w = $('.wcard'); if (w) w.style.animation = `${dx < 0 ? 'fromR' : 'fromL'} .22s ease both`;
}, { passive: true });
figInit(finder); initBody(finder, S.profile.fig || 'm');
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').then((r) => { r.update(); let re = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!re && !S.cur) { re = true; location.reload(); } }); }).catch(() => {});
window.FW = { S: () => S, go, A, X, all, generate, tick, U: () => U };

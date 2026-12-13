// Oberfläche für Ernährung und Gesundheit: Tagebuch, Ziel, Tagesplan, Scanner, Wasser/Schlaf.
// Hängt sich über install(ctx) in PAGES/A/C von app.js ein.
import { S } from './store.js';
import { FOODS, SLOTS, NGOALS, ACTS, needs, sum, val, dayKey, dayPlan, amount, eanOk } from './food.js';
import { lookup, search, startScan } from './scan.js';

let X = null;            // Helfer aus app.js
let L = [];              // aktuell gezeigte Trefferliste
let P = null;            // Lebensmittel-Blatt: { food, m, edit }
let stopFn = null, scanM = 0;
const $ = (q) => document.querySelector(q);
const nf = (x) => Math.round(x).toLocaleString('de-DE');
const n1 = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
const DAY = 864e5;

export const nutSet = () => !!(S.nut && S.nut.goal);
const nut = () => S.nut || (S.nut = { goal: '', sex: S.profile.fig === 'f' ? 'f' : 'm', age: 28, cm: 178, act: 1.45, seed: 0 });
export const target = () => needs(nut(), S.profile.kg);
const diary = (k) => (S.food = S.food || {})[k] || [];
const diaryW = (k) => ((S.food = S.food || {})[k] = S.food[k] || []);
const dayOf = () => X.U().fd || dayKey();
const health = (k = dayKey()) => ((S.health = S.health || {})[k] = S.health[k] || { w: 0, sl: 0 });
const waterGoal = () => Math.round(S.profile.kg * 35 / 250) * 250;
const burned = (k) => S.log.filter((s) => dayKey(s.date) === k).reduce((a, s) => a + (s.kcal || 0), 0);
const dayName = (k) => { const d = new Date(k + 'T12:00'), t = dayKey(); return k === t ? 'Heute' : k === dayKey(Date.now() - DAY) ? 'Gestern' : k === dayKey(Date.now() + DAY) ? 'Morgen' : d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' }); };
const shift = (k, n) => { const d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return dayKey(d.getTime()); };
const ring = (pc, mid, sub, cls = '') => `<div class="rg ${cls}"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27"/><circle class="p" cx="32" cy="32" r="27" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - Math.max(0, Math.min(1, pc)) * 100}"/></svg><b>${mid}</b><small>${sub}</small></div>`;
const mbar = (n, v, g, cls) => `<div class="mb ${cls}"><span>${n}</span><div><i style="width:${Math.min(100, g ? v / g * 100 : 0)}%"></i></div><b>${nf(v)}<small> / ${nf(g)} g</small></b></div>`;
const remember = (f) => { const r = S.recent = (S.recent || []).filter((x) => x.id !== f.id); r.unshift({ id: f.id, n: f.n, k: f.k, p: f.p, c: f.c, f: f.f, por: f.por, u: f.u }); r.length = Math.min(r.length, 30); };

// ---------- Startseite: Tagesübersicht + Gesundheit ----------
export function homeCard(weekDone, weekGoal) {
  const k = dayKey(), e = sum(diary(k)), h = health(k), wg = waterGoal();
  if (!nutSet()) return `<section class="card day"><div class="rgs">${ring(weekGoal ? weekDone / weekGoal : 0, `${weekDone}/${weekGoal || '–'}`, 'Training', 'tr')}${ring(h.w / wg, n1(h.w / 1000), 'Liter', 'wa')}</div>
    <button class="btn ghost" data-a="go" data-p="nutset">🍽 Ernährungsziel festlegen</button></section>`;
  const t = target(), left = t.kcal - e.k;
  return `<section class="card day" data-a="go" data-p="food"><div class="rgs">${ring(e.k / t.kcal, nf(Math.abs(left)), left >= 0 ? 'kcal übrig' : 'kcal drüber', left < 0 ? 'ov' : '')}${ring(e.p / t.p, nf(e.p) + ' g', 'Eiweiß', 'pr')}${ring(weekGoal ? weekDone / weekGoal : 0, `${weekDone}/${weekGoal || '–'}`, 'Training', 'tr')}</div>
    <p class="hint">${NGOALS[S.nut.goal].i} ${NGOALS[S.nut.goal].n} · Ziel ${nf(t.kcal)} kcal · gegessen ${nf(e.k)}${burned(k) ? ` · Training −${nf(burned(k))}` : ''}</p></section>`;
}
export function healthCard() {
  const h = health(), wg = waterGoal(), n = Math.round(wg / 250), got = Math.round(h.w / 250);
  return `<section class="card hl"><h3>Gesundheit heute</h3>
    <div class="wt"><div><b>💧 ${n1(h.w / 1000)} <small>/ ${n1(wg / 1000)} l Wasser</small></b><div class="drops">${[...Array(n)].map((_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('')}</div></div><button class="ic" data-a="water" data-v="-250">−</button><button class="ic add" data-a="water" data-v="250">＋</button></div>
    <div class="hrow"><label>😴 Schlaf letzte Nacht<input type="number" inputmode="decimal" step="0.5" min="0" max="16" value="${h.sl || ''}" placeholder="Std." data-c="sleep"></label><label>⚖️ Gewicht in kg<input type="number" inputmode="decimal" value="${S.profile.kg}" data-c="kg"></label></div></section>`;
}
/** Abschnitt für die Fortschritt-Seite: Kalorien der letzten 7 Tage, Schnitt Wasser/Schlaf. */
export function statsCard() {
  const ks = [...Array(7)].map((_, i) => dayKey(Date.now() - (6 - i) * DAY)), eat = ks.map((k) => Math.round(sum((S.food || {})[k]).k));
  const hs = ks.map((k) => (S.health || {})[k]).filter(Boolean), avg = (f) => { const v = hs.map(f).filter((x) => x > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  if (!eat.some(Boolean) && !hs.length) return '';
  const days = eat.filter(Boolean), t = nutSet() ? target() : null;
  return `<section class="card"><h3>Ernährung &amp; Gesundheit · 7 Tage</h3>${eat.some(Boolean) ? X.bars(eat, ks.map((k) => new Date(k + 'T12:00').toLocaleDateString('de-DE', { weekday: 'short' }))) + `<p class="hint">Gegessen: Ø ${nf(days.reduce((a, b) => a + b, 0) / days.length)} kcal an ${days.length} ${days.length === 1 ? 'Tag' : 'Tagen'}${t ? ` · Ziel ${nf(t.kcal)}` : ''}</p>` : ''}
    <div class="tiles t2"><div><b>${avg((h) => h.w) ? n1(avg((h) => h.w) / 1000) + ' l' : '–'}</b>Wasser Ø</div><div><b>${avg((h) => h.sl) ? n1(avg((h) => h.sl)) + ' h' : '–'}</b>Schlaf Ø</div></div></section>`;
}

// ---------- Blätter ----------
const row = (f, i) => `<button class="ex fr" data-a="fpick" data-i="${i}"><span><b>${X.esc(f.n)}</b><small>${f.k} kcal · ${n1(f.p)} g Eiweiß je 100 g</small></span><i>＋</i></button>`;
function listHtml(q) {
  const own = [...(S.myfood || []), ...(S.recent || [])], seen = new Set(), all = [...own, ...FOODS].filter((f) => !seen.has(f.id) && seen.add(f.id));
  const t = q.trim().toLowerCase(); L = (t ? all.filter((f) => f.n.toLowerCase().includes(t)) : [...own.filter((f, i, a) => a.findIndex((x) => x.id === f.id) === i).slice(0, 8), ...FOODS.slice(0, 12)]).slice(0, 40);
  return (t || !own.length ? '' : '<small class="vt">Zuletzt &amp; eigene</small>') + (L.length ? L.map(row).join('') : '<p class="hint">Nichts gefunden – probier die Online-Suche oder leg es selbst an.</p>');
}
function addSheet(m) {
  scanM = m;
  X.openSheet(`<h2>Hinzufügen</h2><div class="seg sm">${SLOTS.map((s, i) => `<button data-a="fslot" data-m="${i}" class="${i === m ? 'on' : ''}">${s}</button>`).join('')}</div>
    <div class="row"><input id="fq" placeholder="Lebensmittel suchen …" autocomplete="off"><button class="ic cam" data-a="fscan" title="Barcode scannen">📷</button></div>
    <div id="flist">${listHtml('')}</div>
    <button class="btn ghost" data-a="fonline">🌐 Online suchen</button><button class="btn ghost" data-a="fown">＋ Eigenes Lebensmittel anlegen</button>
    <p class="hint">Online-Suche und Barcodes nutzen die freie Datenbank Open Food Facts.</p>`);
}
function foodSheet(food, m, edit = null, g = null) {
  P = { food, m, edit }; g = g || food.por || 100;
  const qs = [...new Set([food.por || 100, 50, 100, 150, 200, 300])].sort((a, b) => a - b);
  X.openSheet(`<h2>${X.esc(food.n)}</h2><p class="hint l">je 100 g: ${food.k} kcal · ${n1(food.p)} g Eiweiß · ${n1(food.c)} g Kohlenhydrate · ${n1(food.f)} g Fett</p>
    <div class="seg sm">${SLOTS.map((s, i) => `<button data-a="fslot2" data-m="${i}" class="${i === m ? 'on' : ''}">${s}</button>`).join('')}</div>
    <label class="fld big">Wie viel hast du gegessen? (Gramm / ml)<input id="fg" type="number" inputmode="decimal" min="1" value="${g}"></label>
    <div class="chips">${qs.map((q) => `<button class="chip" data-a="fq" data-g="${q}">${q} g</button>`).join('')}${food.u ? [1, 2, 3].map((n) => `<button class="chip" data-a="fq" data-g="${n * food.u}">${n} Stück</button>`).join('') : ''}</div>
    <div id="fsum" class="fsum"></div>
    <button class="btn big" data-a="fsave">${edit === null ? 'Eintragen' : 'Speichern'}</button>${edit === null ? '' : '<button class="btn ghost danger" data-a="fdel">Eintrag löschen</button>'}`);
  fsum();
}
function fsum() { const el = $('#fsum'); if (!el || !P) return; const g = Math.max(0, parseFloat(($('#fg').value || '0').replace(',', '.')) || 0), v = val({ ...P.food, g }); el.innerHTML = `<div><b>${nf(v.k)}</b>kcal</div><div><b>${n1(v.p)}</b>g Eiweiß</div><div><b>${n1(v.c)}</b>g KH</div><div><b>${n1(v.f)}</b>g Fett</div>`; }
function ownSheet(code = '', name = '') {
  X.openSheet(`<h2>Eigenes Lebensmittel</h2><p class="hint l">Die Werte stehen auf der Packung unter „Nährwerte je 100 g“.</p>
    <label class="fld">Name<input id="on" value="${X.esc(name)}" maxlength="50" placeholder="z. B. Omas Linsensuppe"></label>
    <div class="hrow"><label>kcal je 100 g<input id="ok" type="number" inputmode="decimal"></label><label>Eiweiß g<input id="op" type="number" inputmode="decimal"></label></div>
    <div class="hrow"><label>Kohlenhydrate g<input id="oc" type="number" inputmode="decimal"></label><label>Fett g<input id="of" type="number" inputmode="decimal"></label></div>
    <input id="ocode" type="hidden" value="${X.esc(code)}"><button class="btn big" data-a="fownsave">Weiter</button>`);
}
export function stopCam() { if (stopFn) { try { stopFn(); } catch (e) { /* schon aus */ } stopFn = null; } }
async function found(code) {
  const st = $('#scst'); if (st) st.textContent = 'Barcode ' + code + ' – suche Produkt …';
  const hit = [...(S.myfood || []), ...(S.recent || [])].find((f) => f.code === code || f.id === 'ean' + code);
  try {
    const f = hit || await lookup(code);
    if (f) { X.buzz && X.buzz(20); return foodSheet(f, scanM); }
    X.toast('Produkt nicht in der Datenbank'); ownSheet(code);
  } catch (e) { X.toast('Keine Verbindung zur Datenbank'); ownSheet(code); }
}
async function scanSheet() {
  X.openSheet(`<h2>Barcode scannen</h2><div class="scan"><video id="scv" playsinline muted></video><div class="frame"><i></i></div></div>
    <p class="hint" id="scst">Kamera startet …</p>
    <div class="row"><input id="fcode" inputmode="numeric" placeholder="oder Nummer unter dem Strichcode eintippen"><button class="btn sm" data-a="fcode">Suchen</button></div>`);
  try { stopFn = await startScan($('#scv'), (code) => { stopFn = null; found(code); }); if (!$('#scv')) return stopCam(); $('#scst').textContent = 'Halte den Strichcode ruhig in den Rahmen.'; }
  catch (e) { const st = $('#scst'); if (st) st.textContent = e && e.name === 'NotAllowedError' ? 'Kein Zugriff auf die Kamera – bitte in den iPhone-Einstellungen erlauben oder die Nummer eintippen.' : 'Kamera nicht verfügbar – tippe die Nummer unter dem Strichcode ein.'; }
}

// ---------- Seiten, Aktionen, Eingaben ----------
export function install(ctx) {
  X = ctx; const { PAGES, A, C, esc, head, go, render, save, toast } = ctx;

  PAGES.food = () => {
    const k = dayOf(), list = diary(k), e = sum(list), set = nutSet(), t = set ? target() : null, left = set ? t.kcal - e.k : 0, b = burned(k);
    const nav = `<div class="dnav"><button class="ic" data-a="fday" data-d="-1">‹</button><b>${dayName(k)}</b><button class="ic" data-a="fday" data-d="1" ${k >= dayKey() ? 'disabled' : ''}>›</button></div>`;
    const top = set ? `<section class="card fsumc"><div class="rgs one">${ring(e.k / t.kcal, nf(Math.abs(left)), left >= 0 ? 'kcal übrig' : 'kcal drüber', 'xl ' + (left < 0 ? 'ov' : ''))}<div class="mbs">${mbar('Eiweiß', e.p, t.p, 'pr')}${mbar('Kohlenhydrate', e.c, t.c, 'kh')}${mbar('Fett', e.f, t.f, 'ft')}</div></div>
        <p class="hint">Ziel ${nf(t.kcal)} kcal · gegessen ${nf(e.k)}${b ? ` · im Training verbrannt ${nf(b)}` : ''}</p></section>`
      : `<section class="card"><h2>Dein Ernährungsziel</h2><p class="hint l">Abnehmen, halten, Lean Bulk oder Bulk – Formwerk rechnet daraus deine Kalorien und Makros aus und schlägt dir passende Tage vor.</p><button class="btn big" data-a="go" data-p="nutset">Ziel festlegen</button>${list.length ? `<p class="hint">Heute bisher ${nf(e.k)} kcal · ${nf(e.p)} g Eiweiß</p>` : ''}</section>`;
    const meals = SLOTS.map((s, m) => { const its = list.map((x, i) => [x, i]).filter(([x]) => (x.m || 0) === m), ms = sum(its.map(([x]) => x));
      return `<section class="card meal"><div class="mh"><b>${s}</b><small>${its.length ? nf(ms.k) + ' kcal' : ''}</small><button class="ic add" data-a="fadd" data-m="${m}">＋</button></div>
        ${its.map(([x, i]) => `<button class="fe" data-a="fedit" data-i="${i}"><span>${esc(x.n)}<small>${x.g} g · ${n1(x.p * x.g / 100)} g Eiweiß</small></span><b>${nf(x.k * x.g / 100)}</b></button>`).join('')}</section>`; }).join('');
    return head('Ernährung', '', `<button class="ic" data-a="go" data-p="nutset">⚙</button>`) + nav + top +
      `<div class="qa"><button data-a="fscanq"><i>📷</i>Scannen</button><button data-a="fadd" data-m="${new Date().getHours() < 10 ? 0 : new Date().getHours() < 15 ? 1 : new Date().getHours() < 21 ? 2 : 3}"><i>🔍</i>Suchen</button><button data-a="go" data-p="mealplan"><i>📋</i>Tagesplan</button></div>` + meals;
  };

  PAGES.nutset = () => {
    const n = nut(), t = target(), g = NGOALS[n.goal], floor = n.goal === 'cut' && t.kcal <= (n.sex === 'f' ? 1200 : 1500);
    const num = (k, v, lab) => `<label>${lab}<input type="number" inputmode="decimal" value="${v}" data-c="nut" data-k="${k}"></label>`;
    return head('Ernährungsziel', 'food') + `
      <div class="ngs">${Object.entries(NGOALS).map(([id, x]) => `<button class="ng ${n.goal === id ? 'on' : ''}" data-a="ngoal" data-id="${id}"><i>${x.i}</i><b>${x.n}</b><small>${x.t}</small></button>`).join('')}</div>
      <section class="card"><h3>Über dich</h3>
        <div class="hrow"><label>Geschlecht<select data-c="nut" data-k="sex"><option value="m" ${n.sex === 'f' ? '' : 'selected'}>Mann</option><option value="f" ${n.sex === 'f' ? 'selected' : ''}>Frau</option></select></label>${num('age', n.age, 'Alter')}</div>
        <div class="hrow">${num('cm', n.cm, 'Größe in cm')}<label>Gewicht in kg<input type="number" inputmode="decimal" value="${S.profile.kg}" data-c="kg"></label></div>
        <label class="fld">Alltag und Sport<select data-c="nut" data-k="act">${ACTS.map(([v, l]) => `<option value="${v}" ${+n.act === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></section>
      ${g ? `<section class="card res"><small class="vt">${g.i} ${g.n} – dein Tagesziel</small><b class="kc">${nf(t.kcal)} <small>kcal</small></b>
        <div class="tiles t3"><div><b>${t.p} g</b>Eiweiß</div><div><b>${t.c} g</b>Kohlenhydrate</div><div><b>${t.f} g</b>Fett</div></div>
        <p class="hint">Grundumsatz ${nf(t.bmr)} · Gesamtumsatz ${nf(t.tdee)} kcal${t.wk ? ` · etwa ${t.wk > 0 ? '+' : '−'}${n1(Math.abs(t.wk))} kg pro Woche` : ''}</p>
        ${floor ? '<p class="hint warn">Untergrenze erreicht – weniger wäre auf Dauer nicht gesund.</p>' : ''}${n.goal === 'bulk' ? '<p class="hint warn">Großer Überschuss: Du wirst schnell schwerer, baust aber auch mehr Fett auf als beim Lean Bulk.</p>' : ''}
        <button class="btn big" data-a="go" data-p="food">Fertig</button><button class="btn ghost" data-a="go" data-p="mealplan">📋 Passenden Tagesplan ansehen</button></section>
        <p class="hint">Alle Zahlen sind Schätzwerte nach der Mifflin-St-Jeor-Formel und ersetzen keine ärztliche Beratung.</p>` : '<p class="hint">Wähle oben dein Ziel – die Zahlen kannst du jederzeit ändern.</p>'}`;
  };

  PAGES.mealplan = () => {
    if (!nutSet()) return head('Tagesplan', 'food') + `<p class="empty">Lege zuerst dein Ernährungsziel fest – daraus entsteht dein Plan.</p><button class="btn big" data-a="go" data-p="nutset">Ziel festlegen</button>`;
    const U = ctx.U(), n = nut(), t = target(), td = (new Date().getDay() + 6) % 7, di = U.mp == null ? td : U.mp, pl = dayPlan(t, n.goal, di + (n.seed || 0) * 7);
    return head('Tagesplan', 'food', `<button class="ic" data-a="mpnew" title="Andere Gerichte">↻</button>`) + `
      <div class="daysel wk">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d, i) => `<button data-a="mpday" data-i="${i}" class="${i === di ? 'on' : ''}">${d}</button>`).join('')}</div>
      <section class="card res"><small class="vt">${NGOALS[n.goal].i} ${NGOALS[n.goal].n} · Ziel ${nf(t.kcal)} kcal</small>
        <div class="tiles"><div><b>${nf(pl.tot.k)}</b>kcal</div><div><b>${nf(pl.tot.p)} g</b>Eiweiß</div><div><b>${nf(pl.tot.c)} g</b>KH</div><div><b>${nf(pl.tot.f)} g</b>Fett</div></div></section>
      ${pl.meals.map((m, s) => { const ms = sum(m.items); return `<section class="card meal"><div class="mh"><b>${SLOTS[s]}</b><small>${nf(ms.k)} kcal · ${nf(ms.p)} g Eiweiß</small><button class="ic add" data-a="mpadd" data-s="${s}" title="Ins Tagebuch">＋</button></div><p class="mn">${esc(m.n)}</p>
        ${m.items.map((it) => `<div class="fe st"><span>${esc(it.n)}<small>${amount(it)}</small></span><b>${nf(it.k * it.g / 100)}</b></div>`).join('')}</section>`; }).join('')}
      <button class="btn big" data-a="mpall">Ganzen Tag ins Tagebuch übernehmen</button><button class="btn ghost" data-a="mpnew">↻ Andere Gerichte vorschlagen</button>
      <p class="hint">Die Portionen sind auf dein Kalorienziel gerechnet. ＋ trägt eine Mahlzeit für heute ein.</p>`;
  };

  const plan = () => { const U = ctx.U(), td = (new Date().getDay() + 6) % 7, n = nut(); return dayPlan(target(), n.goal, (U.mp == null ? td : U.mp) + (n.seed || 0) * 7); };
  const putMeal = (m) => m.items.forEach((it) => diaryW(dayKey()).push({ id: it.id, n: it.n, g: it.g, k: it.k, p: it.p, c: it.c, f: it.f, m: m.slot }));
  Object.assign(A, {
    fday: (d) => { const k = shift(dayOf(), +d.d); if (k > dayKey()) return; ctx.U().fd = k; render(); },
    fadd: (d) => addSheet(+d.m), fslot: (d) => { scanM = +d.m; document.querySelectorAll('[data-a=fslot]').forEach((b) => b.classList.toggle('on', +b.dataset.m === scanM)); },
    fslot2: (d) => { P.m = +d.m; document.querySelectorAll('[data-a=fslot2]').forEach((b) => b.classList.toggle('on', +b.dataset.m === P.m)); },
    fpick: (d) => foodSheet(L[+d.i], scanM),
    fq: (d) => { $('#fg').value = d.g; fsum(); },
    fedit: (d) => { const x = diary(dayOf())[+d.i]; foodSheet(x, x.m || 0, +d.i, x.g); },
    fsave: () => {
      const g = Math.round(parseFloat(($('#fg').value || '0').replace(',', '.')) * 10) / 10; if (!(g > 0)) return toast('Bitte eine Menge eintragen');
      const f = P.food, list = diaryW(dayOf()), en = { id: f.id, n: f.n, g, k: f.k, p: f.p, c: f.c, f: f.f, m: P.m };
      if (P.edit === null) { list.push(en); remember(f); } else list[P.edit] = en;
      save(); toast(`${nf(f.k * g / 100)} kcal eingetragen`); ctx.closeSheet(); if (ctx.U().page !== 'food') go('food'); else render();
    },
    fdel: () => { diary(dayOf()).splice(P.edit, 1); save(); ctx.closeSheet(); render(); },
    fscan: () => scanSheet(), fscanq: () => { const h = new Date().getHours(); scanM = h < 10 ? 0 : h < 15 ? 1 : h < 21 ? 2 : 3; scanSheet(); },
    fcode: () => { const c = ($('#fcode').value || '').replace(/\D/g, ''); if (!eanOk(c)) return toast('Das ist keine gültige Barcode-Nummer'); stopCam(); found(c.length === 12 ? '0' + c : c); },
    fonline: async () => {
      const q = ($('#fq').value || '').trim(), el = $('#flist'); if (q.length < 2) return toast('Erst einen Suchbegriff eintippen');
      el.innerHTML = '<p class="hint">Suche online …</p>';
      try { const r = await search(q); if (!$('#flist')) return; L = r; $('#flist').innerHTML = r.length ? r.map(row).join('') : '<p class="hint">Online nichts gefunden.</p>'; }
      catch (e) { if ($('#flist')) $('#flist').innerHTML = '<p class="hint">Keine Verbindung – später noch einmal versuchen.</p>'; }
    },
    fown: () => ownSheet('', ($('#fq') || {}).value || ''),
    fownsave: () => {
      const v = (id) => Math.max(0, parseFloat(($(id).value || '0').replace(',', '.')) || 0), n = $('#on').value.trim(), code = $('#ocode').value;
      if (!n || !(v('#ok') > 0)) return toast('Name und Kalorien werden gebraucht');
      const f = { id: 'my' + Date.now().toString(36), n: n.slice(0, 50), k: Math.round(v('#ok')), p: v('#op'), c: v('#oc'), f: v('#of'), por: 100 }; if (code) f.code = code;
      (S.myfood = S.myfood || []).unshift(f); S.myfood.length = Math.min(S.myfood.length, 200); save(); foodSheet(f, scanM);
    },
    ngoal: (d) => { nut().goal = d.id; save(); render(); },
    mpday: (d) => { ctx.U().mp = +d.i; render(); }, mpnew: () => { nut().seed = (nut().seed || 0) + 1; save(); render(); },
    mpadd: (d) => { putMeal(plan().meals[+d.s]); save(); toast(SLOTS[+d.s] + ' eingetragen'); },
    mpall: () => { plan().meals.forEach(putMeal); save(); ctx.U().fd = dayKey(); toast('Tag übernommen'); go('food'); },
    water: (d) => { const h = health(); h.w = Math.max(0, Math.min(8000, h.w + +d.v)); save(); render(); },
  });
  Object.assign(C, {
    nut: (el, d) => { const n = nut(), v = parseFloat(String(el.value).replace(',', '.')); n[d.k] = d.k === 'sex' ? el.value : d.k === 'age' ? Math.max(14, Math.min(90, v || 28)) : d.k === 'cm' ? Math.max(130, Math.min(220, v || 178)) : v || 1.45; },
    sleep: (el) => { health().sl = Math.max(0, Math.min(16, parseFloat(String(el.value).replace(',', '.')) || 0)); return 1; },
  });
  document.addEventListener('input', (ev) => { const id = ev.target.id; if (id === 'fg') fsum(); else if (id === 'fq') $('#flist').innerHTML = listHtml(ev.target.value); });
}

// Große Bildschirme rund ums Spiel: Blättervorhang, Sammelalbum, Heldenhalle, Laden und die Truhe nach der Partie.
import { TOWERS, TOWER_IDS, ABIL } from '../data/towers.js';
import { HEROES, HERO_IDS, kurz } from '../data/heroes.js';
import { SELTEN, SELTEN_IDS, karteOf } from '../data/sofort.js';
import { KOST } from '../data/kostueme.js';
import { JOKER } from '../data/joker.js';
import { KLASSEN } from '../data/regeln.js';
import { save } from '../save.js';
import { $, I, FB, SY, SYT, KOPF, Z, LOCK, RUHIG, kick } from './hud.js'; import { plakette } from './erfolge.js';
import { KF } from './fenster.js';
const LOOKS = [1, 5, 10, 15, 20], KOPFZ = (t, r = '', m = '') => `<div class="szk"><button class="rk" data-a="x" aria-label="Zurück">${I.zur}</button><h2>${t}</h2>${m}<div class="wp">${r}</div></div>`;

const LKOPF = `<div class="sz la">${KOPFZ('Laden', `<span class="gp" role="status" aria-label="Goldnüsse">${SY.nuss}<b></b></span>`, '<div class="lta"><button data-a="t0">Affen</button><button data-a="t1">Helden</button><button data-a="t2">Joker</button></div>')}</div>`;
// Blättervorhang: 250 ms zu, dahinter wird gewechselt, 300 ms auf. Es gibt immer nur einen Zeitgeber und ein Ziel: Wer schnell tippt, landet beim letzten.
export class Vorhang {
  constructor(app) { this.app = app; this.e = $('#vorh'); this.stand = ''; this.ziel = null; this.tm = 0; this.nr = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) this.sofort(); }); }
  // fn wechselt die Ansicht. bereit (falls nötig) lädt vorher und meldet false, wenn es nicht klappt: dann bleibt die alte Ansicht
  wechsel(fn, bereit) {
    if (this.app.flott()) { if (!bereit) return fn(); return void bereit().then(ok => ok ? fn() : this.app.hud.toast('Das ließ sich gerade nicht laden')); }
    this.ziel = { fn, bereit }; if (this.stand === 'zu') return; this.stand = 'zu'; const e = this.e; e.classList.add('da'); e.classList.toggle('ruhig', RUHIG.matches); void e.offsetWidth; e.classList.add('zu'); this.nach(RUHIG.matches ? 50 : 250, () => this.mitte()); if (!RUHIG.matches) this.app.snd('blatt');
  }
  nach(ms, f) { clearTimeout(this.tm); this.tm = setTimeout(f, ms); }
  async mitte() {
    clearTimeout(this.tm); const z = this.ziel, nr = ++this.nr; if (!z) return this.auf(); this.ziel = null; let ok = true; if (z.bereit) ok = await Promise.race([z.bereit(), new Promise(r => setTimeout(r, 7000, false))]).catch(() => false);
    if (nr !== this.nr) return; if (this.ziel) return this.mitte(); try { if (ok) z.fn(); else this.app.hud.toast('Das ließ sich gerade nicht laden'); } finally { this.app.frame(0); if (this.ziel) this.mitte(); else this.auf(); }   // die neue Ansicht wollte selbst gleich weiter (Start am Lagerfeuer): noch hinter den Blättern erledigen
  }
  auf() { this.stand = 'auf'; this.e.classList.remove('zu'); this.nach(document.hidden ? 0 : RUHIG.matches ? 50 : 300, () => this.weg()); }
  weg() { clearTimeout(this.tm); this.stand = ''; this.e.classList.remove('da', 'zu'); }
  sofort() { if (this.stand === 'zu') this.mitte(); else if (this.stand === 'auf') this.weg(); }
}

export const menue = {
  // Zurück ins Dorf oder in den Dialog davor
  heim(f) { this.app.vorhang.wechsel(() => { this.q.length = 0; f(); }); },

  // ───── Heldenhalle: links alle Helden als Kacheln (ab der vierten Reihe wird gewischt), der angetippte steht groß auf dem Podest. Gilt für die nächste neue Partie ─────
  heldBox(back, id = this.app.held()) { this.app.vorhang.wechsel(() => this.halle(back, id), () => this.app.view.menue.bereit('halle')); },
  halle(back, id) {
    const a = this.app, P = a.prof, M = a.view.menue; let frag = false, tab = this.htab || 0, kn = '';
    const orte = () => { for (const e of document.querySelectorAll('.hhb button')) { const k = HERO_IDS[e.dataset.a.slice(1)], z = !P.held(k), da = k === a.held(); e.className = (k === id ? 'on ' : '') + (z ? 'zu ' : '') + (da ? 'da' : ''); e.setAttribute('aria-label', HEROES[k].name + (z ? `, noch nicht freigekauft, ${HEROES[k].nuss} Goldnüsse` : da ? ', dein Held' : '')); e.innerHTML = `${KF(k)}${plakette(P, k)}${z ? `${LOCK}<b>${SY.nuss}${Z(HEROES[k].nuss)}</b>` : `<b class="${kurz(k).length > 7 ? 'eng' : ''}">${kurz(k)}</b>`}${da ? `<em>${SY.haken}</em>` : ''}`; } };
    const mal = () => {
      const T = HEROES[id], da = id === a.held(), zu = !P.held(id), fehlt = (T.nuss || 0) - P.nuss; $('.hh .gp b').textContent = Z(P.nuss); $('.ak').innerHTML = `<h3>${T.name}</h3><span>${T.role}${P.wis.has('h60') ? ` · mag ${KLASSEN[T.mag]}` : ''}</span>`; for (const [i, t] of document.querySelectorAll('.ht button').entries()) t.classList.toggle('on', i === tab); $('.hf').classList.toggle('off', tab !== 0); $('.hv').classList.toggle('off', tab !== 1);
      const K = Object.keys(ABIL).filter(k => ABIL[k].type === id), A = ABIL[kn]; $('.hf').innerHTML = `<div>${K.map(k => `<button data-a="kn_${k}" class="${k === kn ? 'on' : ''}"><span class="ab ${k}">${FB(k)}</span><b${ABIL[k].name.length > 12 ? ' class="lg"' : ''}>${ABIL[k].name}</b><i>ab Level ${ABIL[k].lvl}</i></button>`).join('')}</div><p>${A ? A.info : T.info}</p>`;
      const look = M.hf?.look || 0; $('.hv').innerHTML = T.lv.map((s, i) => { const l = LOOKS.indexOf(i + 1); return `<li>${l < 0 ? `<b>${i + 1}</b>${s}` : `<button class="lo ${l === look ? 'on' : ''}" data-a="s${l}"><b>${i + 1}</b><span>${s}</span><em>${l === look ? 'zu sehen' : 'zeigen'}</em></button>`}</li>`; }).join('');
      const b = $('.hok'); b.innerHTML = zu ? fehlt > 0 ? `<span>${SY.schloss}Noch ${Z(fehlt)}</span><small>kostet ${Z(T.nuss)} Goldnüsse</small>` : `<span>${frag ? 'Wirklich?' : 'Freikaufen'}</span><small>für ${Z(T.nuss)} Goldnüsse</small>` : `<span>${da ? 'Dein Held' : 'Mitnehmen'}</span><small>in der Partie ${HEROES[id].cost} Münzen</small>`; b.className = 'kbl hok' + (zu && fehlt > 0 ? ' arm' : '') + (frag ? ' puls' : '') + (da ? ' da' : '');
    };
    const zu = () => this.heim(back), acts = { x: zu, t0: () => { this.htab = tab = 0; mal(); }, t1: () => { this.htab = tab = 1; mal(); $('.hv').scrollTop = 0; }, ok: () => {
      if (P.held(id)) { a.set.held = id; save.keep(); M.jubel(); return zu(); } if (P.nuss < HEROES[id].nuss) { a.snd('no'); return kick($('.hok'), 'shake'); } if (!frag) { frag = true; return mal(); }
      frag = false; P.kauf(id); a.set.held = id; save.keep(); a.keepProf(); a.snd('sieg'); M.jubel(); orte(); mal(); } }; HERO_IDS.forEach((k, i) => { acts['h' + i] = () => { if (k === id) { M.jubel(); return; } id = k; kn = ''; frag = false; M.waehle(k, RUHIG.matches); orte(); mal(); if (tab) $('.hv').scrollTop = 0; }; }); for (const k in ABIL) acts['kn_' + k] = () => { kn = kn === k ? '' : k; mal(); }; LOOKS.forEach((_, l) => { acts['s' + l] = () => { M.stufe(l); const y = $('.hv').scrollTop; mal(); $('.hv').scrollTop = y; }; });
    this.dialog(`<div class="sz hh he">${KOPFZ('Heldenhalle', `<span class="gp" role="status" aria-label="Goldnüsse">${SY.nuss}<b></b></span>`)}<div class="hhb">${HERO_IDS.map((_, i) => `<button data-a="h${i}"></button>`).join('')}</div><div class="szp"><div class="ak"></div><div class="ht"><button data-a="t0">Können</button><button data-a="t1">Level</button></div><div class="hf"></div><ol class="hv"></ol><button class="kbl hok" data-a="ok"></button></div></div>`, acts);
    M.zeig('halle'); this.passe = () => { const p = $('.hh .szp').getBoundingClientRect(), h = $('.hh .szk').getBoundingClientRect(), g = $('.hhb').getBoundingClientRect(); M.lage(a.W, a.H, { l: g.right + 4, r: a.W - p.left + 4, t: h.bottom, b: a.safe.sb }); }; if (M.hf?.look) M.stufe(0); M.waehle(id, true); this.passe(); orte(); mal(); $('.hhb .on').scrollIntoView({ block: 'nearest' });
  },

  // ───── Laden: links dreht sich die Figur im Kostüm, rechts stehen alle Kostüme im Regal. Bezahlt wird nur mit erspielten Goldnüssen ─────
  kostBox(back, id) { this.app.vorhang.wechsel(() => { this.kostRaum(back, JOKER[id] ? undefined : id); if (JOKER[id]) { this.jsel = id; $('.lta [data-a=t2]').click(); } }, () => this.app.view.menue.bereit('laden')); },
  kostRaum(back, id = this.lid || 'nuss') {
    const a = this.app, P = a.prof, M = a.view.menue, ALLE = [...TOWER_IDS, ...HERO_IDS].filter(k => KOST[k]); let frag = false, ohne = false, st = 0; const held = k => !!HEROES[k], nam = k => (HEROES[k] || TOWERS[k]).name, KB = k => { const i = ALLE.indexOf(k); return `background-position:${i % 8 / 7 * 100}% ${(i >> 3) / 3 * 100}%,50% 0`; };
    const SCHAU = k => held(k) ? [[0, 0, 0], [2, 0, 0], [4, 0, 0]] : [[0, 0, 0], [5, 0, 0], [0, 5, 0], [0, 0, 5]], wie = () => held(id) ? 'Level ' + [1, 10, 20][st] : SCHAU(id)[st].join('-');
    const zeig = () => M.zeige(id, SCHAU(id)[st], !ohne);
    const regal = neu => { const L = (held(id) ? HERO_IDS : TOWER_IDS).filter(k => KOST[k]), l = $('.lsc'), y = l.scrollTop; l.innerHTML = L.map(k => { const [n, c] = KOST[k], da = P.kos.has(k), an = P.an.has(k), zu = !da && P.nuss < c; return `<button class="lk${k === id ? ' on' : ''}${da ? ' da' : ''}${an ? ' an' : ''}${zu ? ' zu' : ''}" data-a="k_${k}" aria-label="${n} für ${nam(k)}, ${an ? 'angezogen' : da ? 'gekauft' : c + ' Goldnüsse'}"><i style="${KB(k)}"></i><b${n.length > 11 ? ' class="lg"' : ''}>${n}</b><u>${an ? 'Angezogen' : da ? 'Gekauft' : SY.nuss + Z(c)}</u>${da ? `<em>${SY.haken}</em>` : ''}</button>`; }).join('');
      if (neu) { const b = l.querySelector('.on'); l.scrollTop = Math.max(0, b.offsetTop - b.offsetHeight * .6); } else l.scrollTop = y; for (const [i, b] of document.querySelectorAll('.lta button').entries()) b.classList.toggle('on', i === +held(id)); };
    const mal = () => {
      const [n, c] = KOST[id], da = P.kos.has(id), an = P.an.has(id), fehlt = c - P.nuss, frei = P.held(id); $('.la .gp b').textContent = Z(P.nuss); $('.lna').innerHTML = `<b>${n}</b><small>${nam(id)}</small>`; $('.lst b').textContent = wie(); $('.lst').setAttribute('aria-label', `Zu sehen: ${wie()}. Tippen zeigt den nächsten Ausbau`);
      const b = $('.lok'); b.innerHTML = da ? `<span>${an ? 'Ausziehen' : 'Anziehen'}</span>` : held(id) && !frei ? '<span>Zum Helden</span><small>erst freikaufen</small>' : fehlt > 0 ? `<span>${SY.schloss}Noch ${Z(fehlt)}</span><small>kostet ${Z(c)} Goldnüsse</small>` : `<span>${frag ? 'Wirklich?' : 'Kaufen'}</span><small>für ${Z(c)} Goldnüsse</small>`; b.className = 'kbl lok hok' + (!da && frei && fehlt > 0 ? ' arm' : '') + (frag ? ' puls' : '') + (an ? ' da' : '');
    };
    const nimm = k => { if (k === id) { M.jubel(); return; } const t = held(k) !== held(id); id = this.lid = k; frag = ohne = false; st = 0; zeig(); regal(t); mal(); }, acts = { x: () => this.heim(back || (() => { this.dialog(''); a.titleLook(); })), t0: () => held(id) && nimm(this.lidA || TOWER_IDS[0]), t1: () => { if (!held(id)) { this.lidA = id; nimm(KOST[a.held()] ? a.held() : HERO_IDS[0]); } }, t2: () => { this.jokRaum(LKOPF, { x: acts.x, t0: () => this.kostRaum(back, held(id) ? this.lidA || TOWER_IDS[0] : id), t1: () => this.kostRaum(back, held(id) ? id : KOST[a.held()] ? a.held() : HERO_IDS[0]) }, back); }, st: () => { st = (st + 1) % SCHAU(id).length; zeig(); M.jubel(); mal(); },
      ok: () => {
        if (P.kos.has(id)) { P.kostAn(id); ohne = !P.an.has(id); a.keepProf(); a.snd('grab'); zeig(); M.jubel(); regal(); return mal(); }
        if (!P.held(id)) return this.heldBox(() => this.kostBox(back, id), id); if (P.nuss < KOST[id][1]) { a.snd('no'); return kick($('.lok'), 'shake'); } if (!frag) { frag = true; return mal(); }
        frag = ohne = false; P.kostKauf(id); a.keepProf(); a.snd('sieg'); zeig(); M.jubel(); regal(); mal(); } };
    for (const k of ALLE) acts['k_' + k] = () => nimm(k);
    this.dialog(`<div class="reg"><div class="lsc"></div></div>${LKOPF}<div class="ldr"></div><button class="lst" data-a="st">${SYT}<b></b></button><div class="lli"><div class="lna"></div><button class="kbl lok" data-a="ok"></button></div>`, acts);
    this.ladenLage(M);
    M.zeig('laden'); zeig(); this.passe(); regal(true); mal();
  },

  // Podest, Regal und Knöpfe in Lage bringen, dazu das Drehen mit dem Finger
  ladenLage(M) {
    this.passe = () => { const r = $('.reg').getBoundingClientRect(), h = $('.la .szk').getBoundingClientRect(); M.lage(this.app.W, this.app.H, { l: this.app.safe.sl, r: this.app.W - r.left, t: h.bottom - 4, b: this.app.safe.sb, x: r.left + r.width * .02 }); const o = M.podest, st = $('.lst'), L = $('.lli'), b = Math.min(236, 2 * Math.min(o.x - this.app.safe.sl - 4, r.left + r.width * .025 - o.x)); L.style.left = o.x - b / 2 + 'px'; L.style.width = b + 'px'; $('.ldr').style.cssText = `left:${this.app.safe.sl}px;top:${h.bottom}px;width:${r.left + r.width * .02 - this.app.safe.sl}px;height:${o.y - h.bottom + 14}px`; if (st) st.style.cssText = `left:${r.left + r.width * .02 - 58}px;top:${o.y - 46}px`; };
    const d = $('.ldr'); let x0 = null, weit = 0; d.onpointerdown = e => { x0 = e.clientX; weit = 0; d.setPointerCapture?.(e.pointerId); }; d.onpointermove = e => { if (x0 == null) return; const w = e.clientX - x0; x0 = e.clientX; weit += Math.abs(w); this.app.leer = 0; M.dreh(w); }; d.onpointerup = d.onpointercancel = () => { if (x0 == null) return; x0 = null; M.dreh(0, true); if (weit < 6) M.jubel(); };
    this.passe();
  },

  // ───── Sammelalbum: vier Karten je Seite, umgeblättert wird um den Buchrücken. In der Partie (spiel) zum Aufstellen, so lange steht die Runde still ─────
  sofortBox(spiel, danach) { const a = this.app; if (spiel) { const run = !a.paused; a.paused = true; return this.album(spiel, danach, run); } a.vorhang.wechsel(() => this.album('', danach)); },
  album(spiel, danach, run) {
    const a = this.app, P = a.prof, w = spiel ? a.w : null, NEU = new Set(P.frisch); let f = this.sf || 'alle', sel = null, S = 0, tm = 0;
    const alle = Object.keys(P.sof).map(karteOf).sort((x, y) => SELTEN_IDS.indexOf(x.sel) - SELTEN_IDS.indexOf(y.sel) || TOWER_IDS.indexOf(x.ty) - TOWER_IDS.indexOf(y.ty) || (x.key < y.key ? 1 : -1)), da = k => k === 'alle' ? alle : alle.filter(K => K.sel === k), N = L => L.reduce((s, K) => s + P.sof[K.key], 0), hab = new Set(alle.map(K => K.ty)), fehlt = w ? [] : TOWER_IDS.filter(t => !hab.has(t)).map(ty => ({ key: 'x_' + ty, ty, leer: 1 })); if (!da(f).length) f = 'alle';
    const L = () => f === 'alle' ? [...da(f), ...fehlt] : da(f), seiten = () => Math.max(1, Math.ceil(L().length / 8));
    const zu = () => { const f = () => { clearTimeout(tm); this.q.length = 0; P.frisch.clear(); a.keepProf(); if (run) a.resume(); else this.dialog(''); if (!spiel) a.titleLook(); danach?.(); }; if (spiel) f(); else a.vorhang.wechsel(f); };
    const karte = K => K ? `<button data-a="k_${K.key}" class="${K.key === sel ? 'on' : ''}${w && w.sofWarum(K.key) ? ' nein' : ''}" aria-label="${K.leer ? `${TOWERS[K.ty].name}, noch keine Karte` : `${this.kName(K.key)}, ${SELTEN[K.sel].name}, ${P.sof[K.key]} Stück`}">${K.leer ? `<span class="sk leer">${this.pic(K.ty, [0, 0, 0], 1.25, 1)}<b>?</b></span>` : this.kBild(K.key, P.sof[K.key], NEU.has(K.key))}</button>` : '<div><span class="sk leer nix"></span></div>';
    const blatt = (s, r) => { const l = L().slice(s * 8 + r * 4, s * 8 + r * 4 + 4); return Array.from({ length: 4 }, (_, i) => karte(l[i])).join(''); }, seite = r => $(r ? '.sg .rs' : '.sg .ls');
    const pfeile = () => { const n = seiten(); $('.bk').classList.toggle('weg', S === 0); $('.bv').classList.toggle('weg', S >= n - 1); $('.nr').textContent = n > 1 ? `${S + 1} von ${n}` : ''; }, voll = () => { clearTimeout(tm); tm = 0; $('.sg .bla')?.remove(); seite(0).innerHTML = blatt(S, 0); seite(1).innerHTML = blatt(S, 1); pfeile(); mark(); this.malen(); };
    const mark = () => { for (const b of document.querySelectorAll('.sg button[data-a^="k_"]')) b.classList.toggle('on', b.dataset.a === 'k_' + sel); };
    // Umblättern: das Blatt trägt vorn die alte und hinten die neue Seite, dadurch ist nie etwas spiegelverkehrt
    const dreh = d => {
      if (tm) voll(); const n = S + d; if (n < 0 || n >= seiten()) return; a.snd('blatt'); if (RUHIG.matches) { S = n; voll(); return kick($('.sg'), 'blend'); }
      const ohne = h => h.replace(/ data-a="[^"]*"/g, ''), alt = ohne(seite(d > 0 ? 1 : 0).innerHTML); S = n; const B = document.createElement('div'); B.className = 'bla ' + (d > 0 ? 'vor' : 'zur'); B.innerHTML = `<div class="se ${d > 0 ? 'rs' : 'ls'}">${alt}</div><div class="se ${d > 0 ? 'ls' : 'rs'} hin">${ohne(blatt(S, d > 0 ? 0 : 1))}</div>`; seite(d > 0 ? 1 : 0).innerHTML = blatt(S, d > 0 ? 1 : 0); $('.sg').append(B); pfeile(); mark(); this.malen(); tm = setTimeout(() => { if (B.isConnected) voll(); }, 350);
    };
    const unten = () => {
      mark(); const K = sel?.startsWith('x_') ? null : karteOf(sel || ''), ty = sel?.startsWith('x_') ? sel.slice(2) : '', noch = w ? w.sofMax() - w.sof.length : 0, part = w ? `<small>${noch > 0 ? `In dieser Partie noch ${noch} von ${w.sofMax()}` : `Schon ${w.sofMax()} aufgestellt, mehr gehen in dieser Partie nicht`}</small>` : '';
      if (!K) { $('.zet').innerHTML = ty ? `<span class="sk leer">${this.pic(ty, [0, 0, 0], 1.25, 1)}<b>?</b></span><h3>${TOWERS[ty].name}</h3><p>Noch keine Karte. Jedes neue Level und jeder Sieg bringt eine.</p><strong>Schwere Siege<small>bringen Gold und Kristall</small></strong>` : '<h3>Noch keine Karte da</h3><p>Die erste gibt es mit dem nächsten Level oder deinem nächsten Sieg.</p>' + part; return this.malen(); }
      const why = w?.sofWarum(sel), m = K.tiers.indexOf(Math.max(...K.tiers)), u = TOWERS[K.ty].paths[m].ups[K.tiers[m] - 1]; $('.zet').innerHTML = `${this.kBild(sel, 1)}<h3>${TOWERS[K.ty].name}</h3><p><b>${u.n}</b>: ${u.d}</p>${part}${w ? why ? `<strong class="zu">${why}</strong>` : '<button class="kbl buy" data-a="auf"><span>Aufstellen</span><small>kostet nichts</small></button>' : P.andere(sel) ? `<button class="kbl buy" data-a="tau"><span>Tauschen</span><small>${this.kName(P.andere(sel))}</small></button>` : `<strong>${P.sof[sel]} Stück ${SELTEN[K.sel].name}<small>in der Partie einsetzen</small></strong>`}`; this.malen();
    };
    const reiter = () => { $('.rei').innerHTML = ['alle', ...SELTEN_IDS].map(k => `<button data-a="f_${k}" class="${k === f ? 'on' : ''}" style="--c:${SELTEN[k]?.col || '#7ddc5a'}" ${N(da(k)) ? '' : 'disabled'}><b>${SELTEN[k]?.name || 'Alle'}</b><span>${N(da(k))}</span></button>`).join(''); };
    const neu = () => { const l = L(); sel = l.find(K => !w || !w.sofWarum(K.key))?.key || l[0]?.key; S = 0; reiter(); voll(); unten(); };
    const acts = { x: zu, tau: () => { const k = P.tausch(sel); if (!k) return; a.keepProf(); a.snd('grab'); this.q.length = 0; clearTimeout(tm); this.album('', danach); document.querySelector(`[data-a="k_${k}"]`)?.click(); }, vor: () => dreh(1), zur: () => dreh(-1), auf: () => { const k = sel; zu(); a.arm(karteOf(k).ty, k) && this.toast(`Tippe auf einen freien Platz für ${this.kName(k)}`, 2600); } }; for (const k of ['alle', ...SELTEN_IDS]) acts['f_' + k] = () => { f = this.sf = k; this.q.length = 0; neu(); }; for (const K of [...alle, ...fehlt]) acts['k_' + K.key] = () => { sel = K.key; unten(); };
    this.dialog(`<div class="sz so">${KOPFZ('Sammlung', `<span class="gp" aria-label="Affen mit Karte">${SY.affe}<b>${hab.size}/${TOWER_IDS.length}</b></span>`, '<div class="rei"></div>')}<div class="sg"><div class="se ls"></div><div class="se rs"></div><button class="bk" data-a="zur" aria-label="Zurückblättern">${I.zur}</button><button class="bv" data-a="vor" aria-label="Weiterblättern">${I.zur}</button><small class="nr"></small></div><div class="szp zet"></div></div>`, acts); neu();
    // Wischen blättert auch
    let x0 = null; const g = $('.sg'); g.addEventListener('pointerdown', e => { x0 = e.clientX; }); g.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { dreh(d < 0 ? 1 : -1); this.wisch = performance.now(); } }); g.addEventListener('click', e => { if (performance.now() - (this.wisch || 0) < 250) e.stopPropagation(); }, true);
  },

  // ───── Heldenwechsel aus der Akademie: gleicher Platz, gleiches Level. Einmal je Partie ─────
  wechselBox() {
    const a = this.app, w = a.w, h = w.hero(), run = !a.paused, zu = () => { if (run) a.resume(); else this.dialog(''); }, L = HERO_IDS.filter(k => k !== h.type && a.prof.held(k)), F = { n: zu }; let sel = L.find(k => !w.wechselWarum(k)); a.paused = true;
    const mal = () => { const T = HEROES[sel]; for (const b of document.querySelectorAll('.hwg button')) b.classList.toggle('on', b.dataset.a === 'h_' + sel); $('.hwt').innerHTML = T ? `<b>${T.name}</b> ${T.info}` : 'Kein anderer Held ist frei oder passt auf diesen Platz. In der Heldenhalle kaufst du Helden frei.'; $('.hwo').disabled = !T; };
    for (const k of L) F['h_' + k] = () => { const b = w.wechselWarum(k); if (b) { a.snd('no'); return this.toast(`${HEROES[k].name}: ${b}`, 2200); } sel = k; a.snd('tap'); mal(); }; F.y = () => { const k = sel; if (!k) return; zu(); a.cmd({ a: 'wechsel', type: k }, id => { if (id) a.select(id); }); };
    this.dialog(`<h2>${HEROES[h.type].name} tauschen</h2><div class="hwg">${L.map(k => `<button data-a="h_${k}" class="${w.wechselWarum(k) ? 'nein' : ''}" aria-label="${HEROES[k].name}"><i class="kf" style="${KOPF(k)}"></i><b>${HEROES[k].name}</b></button>`).join('')}</div><p class="hwt"></p><div class="pair"><button class="y rb hwo" data-a="y">Tauschen<small>Level ${h.lvl} bleibt</small></button><button data-a="n">Abbrechen</button></div>`, F); mal();
  },

  // ───── Truhe: gebucht ist längst alles, hier wird es nur gezeigt. Früh antippen springt ans Ende ─────
  belohnBox(won, weiter) {
    const a = this.app, w = a.w, alle = [...a.sofG].sort((x, y) => SELTEN_IDS.indexOf(karteOf(y).sel) - SELTEN_IDS.indexOf(karteOf(x).sel)), L = alle.slice(0, 5), r = alle.length - L.length, n = (w.nus || 0) + (a.lohn || 0), ziel = a.prof.nuss, start = ziel - n, A = []; a.sofG = []; this.need([...L, ...L.map(k => a.prof.andere(k)).filter(Boolean)].map(k => { const K = karteOf(k); return { type: K.ty, tiers: K.tiers, zoom: 1.25 }; }));
    // Qual der Wahl: jede neue Karte hat eine Rückseite, Tippen dreht sie um. Was oben liegt, wird eingesammelt.
    const P = a.prof, Wz = L.map(k => P.andere(k)), wahl = Wz.some(Boolean), kt = i => { const k = L[i], b = Wz[i], n = TOWERS[karteOf(k).ty].name, z = k === a.zurueck && !b; return b ? `<button class="kt wz" data-a="w${i}" aria-label="${this.kName(k)}. Tippen tauscht gegen ${this.kName(b)}">${this.kBild(b)}${this.kBild(k)}<u>${SYT}</u><small>${n}</small></button>` : `<div class="kt">${this.kBild(k)}${z ? '<em>zurück</em>' : ''}<small>${n}</small></div>`; };
    this.dialog(`<div class="sz blo"><div class="szk"><h2>${won ? 'Geschafft!' : 'Gut gekämpft'}</h2><p>${wahl ? 'Tippe auf eine Karte, um sie zu tauschen' : L.length + r > 1 ? `Diese ${L.length + r} Sofort-Affen gehören jetzt dir` : 'Dieser Sofort-Affe gehört jetzt dir'}</p><div class="wp"><span class="gp">${SY.nuss}<b>${Z(start)}</b></span></div></div><div class="bel" style="--n:${L.length}">${L.map((_, i) => kt(i)).join('')}${r > 0 ? `<b>+${r}</b>` : ''}</div><div class="tru"><i class="schein"></i><i class="tz"></i><i class="to"></i></div><button class="kbl" data-a="weiter">Einsammeln</button></div>`, { weiter: () => { if (wahl) { P.fertig(L); a.keepProf(); } weiter(); }, ...Object.fromEntries(L.map((_, i) => ['w' + i, () => {
      const n = P.tausch(L[i]); if (!n) return; Wz[i] = L[i]; L[i] = n; a.keepProf(); ende(); a.snd('grab'); const e = document.querySelector(`.blo [data-a="w${i}"]`), t = document.createElement('div'); t.innerHTML = kt(i); const neu = t.firstElementChild; e.replaceWith(neu); this.malen(); if (!RUHIG.matches) neu.animate([{ transform: 'rotateY(90deg) scale(1.06)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); }])) });
    const ende = () => { for (const x of A) if (x.playState !== 'finished') x.finish(); }, Q = s => document.querySelector('.blo ' + s), zahl = $('.blo .gp b'), T = Q('.tru').getBoundingClientRect(), G = Q('.gp').getBoundingClientRect(), K = [...document.querySelectorAll('.blo .kt')], an = (e, k, o) => { const x = e.animate(k, { fill: 'backwards', ...o }); A.push(x); return x; }; if (RUHIG.matches) { zahl.textContent = Z(ziel); return a.snd('big'); }
    an(Q('.tz'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 160 }); an(Q('.tz'), [{ opacity: 1 }, { opacity: 1 }], { duration: 160 }); an(Q('.to'), [{ opacity: 0 }, { opacity: 0 }], { duration: 160 }); an(Q('.to'), [{ transform: 'scale(1,.9)' }, { transform: 'scale(1,1.08)' }, { transform: 'none' }], { delay: 160, duration: 160, easing: 'ease-out' }); an(Q('.schein'), [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { delay: 160, duration: 160, easing: 'ease-out' });
    K.forEach((e, i) => { const b = e.getBoundingClientRect(), dx = T.left + T.width / 2 - b.left - b.width / 2, dy = T.top + T.height * .4 - b.top - b.height / 2; an(e, [{ transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0 }, { transform: `translate(${dx * .6}px,${dy * .5}px) scale(.65)`, opacity: 1, offset: .35 }, { transform: 'translateY(-7px) scale(1.04)', offset: .85 }, { transform: 'none' }], { delay: 320 + i * 110, duration: 380, easing: 'ease-out' }).onfinish = () => { if (e.isConnected) a.snd(['kristall', 'gold'].includes(karteOf(L[i]).sel) ? 'big' : 'up'); }; });
    const m = Math.min(8, n), s0 = $('.dl'); for (let i = 0; i < m; i++) { const e = document.createElement('i'); e.className = 'sy flug'; e.style.backgroundPosition = '0 0'; e.style.left = T.left + T.width / 2 - 13 + 'px'; e.style.top = T.top + T.height * .35 + 'px'; s0.append(e); const dx = G.left + 14 - T.left - T.width / 2, dy = G.top + 14 - T.top - T.height * .35, q = i % 2 ? 40 : -30; an(e, [{ transform: 'scale(.4)', opacity: 0 }, { transform: `translate(${dx * .35 + q}px,${dy * .7 - 20}px) scale(1.15)`, opacity: 1, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: 1 }], { delay: 320 + i * 30, duration: 380 - i * 4, easing: 'ease-in' }).onfinish = () => { e.remove(); if (zahl.isConnected) { zahl.textContent = Z(Math.round(start + n * (i + 1) / m)); kick(zahl.parentNode, 'hops'); if (i % 3 === 0) a.snd('muenze'); } }; }
    if (!m) zahl.textContent = Z(ziel); an(Q('.kbl'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { delay: 620 + L.length * 60, duration: 150 }); $('.blo').addEventListener('pointerdown', e => { if (!e.target.closest('[data-a]')) ende(); }); if (document.hidden) ende();
  }
};

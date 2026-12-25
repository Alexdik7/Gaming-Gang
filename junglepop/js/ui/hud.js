// Anzeigen, Affenleiste, Ausbau-Fenster und Dialoge. Entscheidet nichts selbst, ruft nur app.*-Befehle auf.
import { BAL, MODES, PATH_COL } from '../config.js';
import { TOWERS, TOWER_IDS, ABIL, abilOf } from '../data/towers.js';
const $ = s => document.querySelector(s), on = (e, v) => e.classList.toggle('off', !v), kick = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
const I = { play: '<svg viewBox="0 0 24 24"><path d="M6.5 3.8v16.4a1.2 1.2 0 0 0 1.8 1l13-8.2a1.2 1.2 0 0 0 0-2l-13-8.2a1.2 1.2 0 0 0-1.8 1z" fill="currentColor"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>',
  ff: n => `<svg viewBox="0 0 ${n * 9 + 3} 14">${Array.from({ length: n }, (_, i) => `<path d="M${2 + i * 9} 1.5v11l8-5.5z" fill="#fff"/>`).join('')}</svg>`,
  klang: '<svg viewBox="0 0 24 24"><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M8 8a5.6 5.6 0 0 0 0 8M16 8a5.6 5.6 0 0 1 0 8M4.5 5a10 10 0 0 0 0 14M19.5 5a10 10 0 0 1 0 14"/></g><circle cx="12" cy="12" r="2.6" fill="#fff"/></svg>', regen: '<svg viewBox="0 0 24 24"><g fill="#fff"><path d="M6.200 12.200c0-3.200 2.600-5.200 5.800-5.200s5.800 2 5.800 5.200c0 .7-.5 1-1.100 1H7.300c-.6 0-1.100-.3-1.100-1z"/><path d="M7.800 14.600h8.400c-.1 3.400-2 5.800-4.200 7.400-2.200-1.600-4.100-4-4.200-7.400z"/></g><path d="M12 7V5M4.500 3v5M19.500 3v5M8 1.500v2.700M16 1.500v2.700" stroke="#fff" stroke-width="2.100" stroke-linecap="round"/></svg>',
  salve: '<svg viewBox="0 0 24 24"><g fill="#fff"><path d="M20.500 3.500c-4.500 0-8 2.200-10.300 6L7 10l-2.500 3.200 4 .3 2 2 .3 4L14 17l.5-3.200c3.800-2.300 6-5.800 6-10.300z"/><path d="M7.200 15.200c-2 .3-3.200 2.300-3.400 5 2.700-.2 4.700-1.400 5-3.400z"/></g><circle cx="15.200" cy="8.800" r="1.900" fill="#d8322c"/></svg>', le: '<svg viewBox="0 0 24 24"><path d="M15.500 5L8.500 12l7 7" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>', ri: '<svg viewBox="0 0 24 24"><path d="M8.500 5l7 7-7 7" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>', winter: '<svg viewBox="0 0 24 24"><g stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/></g></svg>' };

export class Hud {
  constructor(app) {
    this.app = app; this.v = {}; this.pics = new Map(); this.q = []; this.root = $('#app');
    $('#cards').innerHTML = TOWER_IDS.map((id, i) => `<button class="card" data-t="${id}" aria-label="${TOWERS[id].name}, ${TOWERS[id].cost} Münzen" ><i style="background-position:${i * 33.3334}% 0"></i><b>${TOWERS[id].cost}</b></button>`).join(''); this.cards = [...document.querySelectorAll('.card')];
    $('#bGo').onclick = () => app.go(); $('#bPause').onclick = () => app.pause(); $('#bCancel').onclick = () => app.cancelPlace(); $('#bOk').onclick = () => app.confirm();
    $('#panel').addEventListener('click', e => this.panelTap(e));
    // Fähigkeiten: tippen löst aus, 0,3 s halten zeigt nur die Affen dazu
    const A = $('#abil'), end = () => { clearTimeout(this.ht); if (this.hold) app.show(null); }; A.addEventListener('pointerdown', e => { const b = e.target.closest('[data-ab]'); end(); this.hold = false; if (b && !app.paused) this.ht = setTimeout(() => { this.hold = true; app.show(b.dataset.ab); }, 300); });
    addEventListener('pointerup', end); addEventListener('pointercancel', end); A.addEventListener('click', e => { const b = e.target.closest('[data-ab]'); if (this.hold) { this.hold = false; return; } if (b) app.abil(b.dataset.ab); });
    $('#panel').addEventListener('pointerdown', () => this.info(null), true);
  }
  show(v) { on($('#hud'), v); }
  // ───── Anzeigen ─────
  sync() {
    const { app, v } = this, w = app.w; if (!w) return; const set = (k, val, f) => { if (v[k] !== val) { const o = v[k]; v[k] = val; f(o); } };
    set('lives', w.lives, o => { $('#hLives').textContent = w.lives; if (o > w.lives) kick($('.lives'), 'dn'); }); set('coins', w.coins, o => { $('#hCoins').textContent = w.coins; const c = $('.coins'); if (o > w.coins) c.classList.remove('pl'); else if (performance.now() - (this.ct || 0) > 260) { this.ct = performance.now(); kick(c, 'pl'); } this.afford(); });
    const n = Math.min(BAL.rounds, w.round); set('round', n, () => { $('#hRound').textContent = `${n}/${BAL.rounds}`; }); const run = w.phase === 'fight'; set('go', run ? app.speed : 0, () => { for (const b of document.querySelectorAll('.go')) this.goLook(b); });
    const ca = app.auto && app.autoT > 0 ? Math.round(app.autoT / 1.5 * 40) : 0; set('auto', ca, () => { for (const b of document.querySelectorAll('.go i')) b.style.width = ca * 2.5 + '%'; });
    this.abils(w, run);
    if (this.tid) { const t = w.tower(this.tid); if (!t) this.close(); else { const s = this.sigOf(t); if (s !== this.sig) this.panel(); else set('pops', t.pops, () => { const e = $('#pops'); if (e) e.textContent = this.popTxt(t); }); } }
    if (this.q.length && !app.modal) { const k = this.q.shift(), L = [k.o]; const [u] = app.view.pics(L); this.pics.set(k.key, u); for (const im of document.querySelectorAll(`[data-pic="${k.key}"]`)) { const g = new Image(); g.src = u; g.alt = ''; im.replaceWith(g); } }
  }
  popTxt(t) { return `${t.pops.toLocaleString('de-DE')} Schichten`; }
  goLook(b) { const run = this.app.w?.phase === 'fight', s = this.app.speed; b.classList.toggle('run', run); b.classList.toggle('au', !run && this.app.auto); b.setAttribute('aria-label', run ? `Tempo ${s}×, tippen zum Ändern` : 'Runde starten'); b.innerHTML = (run ? `<span>${I.ff(s)}${s}×</span>` : I.play) + '<i></i>'; }
  afford() { const w = this.app.w; for (const c of this.cards) { const p = TOWERS[c.dataset.t].cost, d = p - w.coins, k = d > 0 ? `Noch ${d}` : String(p); if (c.k !== k) { c.k = k; c.lastChild.textContent = k; c.classList.toggle('poor', d > 0); } } }
  auto() { this.v.go = -1; }
  // Knöpfe bleiben dieselben, nur ihr Zustand ändert sich. Sonst ginge ein Tipp verloren, wenn gerade eine Sekunde umspringt.
  abils(w, run) {
    const key = w.abo.join(); if (this.v.abo !== key) { this.v.abo = key; $('#abil').innerHTML = w.abo.map(id => `<button class="ab ${id}" data-ab="${id}">${I[id]}<i></i><b></b><em></em></button>`).join(''); this.ab = w.abo.map(id => ({ id, el: document.querySelector(`[data-ab="${id}"]`), s: '' })); }
    const own = this.tid ? w.tower(this.tid) : null, mine = own ? abilOf(own) : ''; for (const q of this.ab) {
      let n = 0, r = 0, cd = 1e9; for (const t of w.towers) if (t.cd != null && abilOf(t) === q.id) { n++; if (t.cd <= 0) r++; if (t.cd < cd) cd = t.cd; }
      const sec = r ? 0 : Math.ceil(cd / 50), s = [sec, r, n, run, mine === q.id].join(); if (!r) q.el.style.setProperty('--p', Math.min(1, cd / 50 / ABIL[q.id].cd).toFixed(3)); if (s === q.s) continue; q.s = s; const e = q.el, [, I0, B, E] = e.children;
      on(I0, sec); B.textContent = sec || ''; on(E, n > 1 && r); E.textContent = r; if (sec) q.w = 1; else if (q.w) { q.w = 0; kick(e, 'neu'); setTimeout(() => e.classList.remove('neu'), 330); } e.classList.toggle('rdy', !!r && run); e.classList.toggle('idle', !run); e.classList.toggle('mine', mine === q.id); e.setAttribute('aria-label', ABIL[q.id].name + (sec ? `, noch ${sec} Sekunden` : `, ${r} bereit`));
    }
  }
  placing(P) { const k = !!P, h = this.app.set.haken; on($('#bCancel'), k); on($('#bOk'), k && h); $('#bCancel').lastChild.textContent = h ? '' : 'Abbrechen'; on($('#bPause'), !k); on($('.round'), !k); if (P) $('#bOk').classList.toggle('dim', !P.ok); for (const c of this.cards) c.classList.toggle('arm', c.dataset.t === P?.type); }
  shake(type) { const c = this.cards.find(c => c.dataset.t === type); if (c) kick(c, 'shake'); }
  bonus(n) { const b = $('#bonus'), r = $('.coins').getBoundingClientRect(); b.style.setProperty('--bx', r.left + r.width / 2 + 'px'); b.style.setProperty('--by', r.top - 4 + 'px'); b.textContent = '+' + n; kick(b, 'on'); }
  hush() { $('#toast').classList.remove('on'); }
  toast(s, T = 1500) { const b = $('#toast'); b.textContent = s; b.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => b.classList.remove('on'), T); }

  // ───── Ausbau-Fenster ─────
  // Fenster neben der Leiste, gegenüber dem Affen. Beim Wechsel bleibt die Seite, solange der neue Affe frei steht.
  open(id) {
    const a = this.app, t = a.w.tower(id), f = a.safe, was = this.tid ? this.right : null, [x] = a.view.st.toPx(t.x, t.y), pw = Math.min(312, (a.W - f.sl - f.sr - a.barW) * .48) + 4, L = f.sl + pw, R = a.W - f.sr - a.barW - pw, r = was === true && x < R - 30 ? true : was === false && x > L + 30 ? false : t.x < 500;
    this.tid = id; this.sell = this.modes = false; this.info(null); this.right = r; const p = $('#panel'); p.className = r ? 'rt' : 'lf'; if (was !== r) { p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; } this.sig = ''; this.panel();
  }
  close() { if (!this.tid) return; this.tid = 0; this.info(null); $('#panel').className = 'off'; this.app.view.sel = null; }
  sigOf(t) { const w = this.app.w; return [t.id, t.tiers, t.mode, this.sell, this.modes, w.sellValue(t), ...[0, 1, 2].map(p => w.upBlock(t, p) || (w.coins >= w.upCost(t, p) ? 'k' : w.upCost(t, p) - w.coins))].join('|'); }
  pic(type, tiers, zoom) { const key = type + tiers.join('') + (zoom > 1 ? 'z' : ''), u = this.pics.get(key); if (u) return `<img src="${u}" alt="">`; if (!this.q.some(k => k.key === key)) this.q.push({ key, o: { type, tiers, zoom, bg: '#fff1cf' } }); return `<i data-pic="${key}"></i>`; }
  panel() {
    const w = this.app.w, t = w.tower(this.tid), T = TOWERS[t.type], el = $('#panel'); this.sig = this.sigOf(t); const old = el.querySelector('.rows')?.scrollTop || 0;
    const rows = T.paths.map((P, p) => { const n = t.tiers[p], b = w.upBlock(t, p), full = n >= 5, u = P.ups[Math.min(n, 4)], c = w.upCost(t, p), d = c - w.coins, sh = [0, 0, 0]; sh[p] = Math.min(5, full ? 5 : n + 1); const o = !full && n === 4 && b ? w.towers.find(o => o !== t && o.type === t.type && o.tiers[p] === 5) : null;
      return `<div class="row ${b && !full ? 'bl' : ''}" style="--c:${PATH_COL[p]}"><button class="im" data-i="${p}" aria-label="${u.n}: Wirkung zeigen">${this.pic(t.type, sh, 1.25)}<div class="nm"><span>${u.n}</span><div class="pips">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(5 - n)}</div></div></button>${o ? `<button class="own" data-own="${o.id}" aria-label="Stufe 5 hat schon ein anderer: zeigen">${this.pic(o.type, o.tiers, 1.25)}<small>hat schon<br>Stufe 5</small></button>` : b ? `<div class="why">${full ? 'Voll ausgebaut' : b}</div>` : `<button class="buy ${d > 0 ? 'poor' : ''}" data-b="${p}" aria-label="${u.n} für ${c} Münzen kaufen">${d > 0 ? `<small>Noch</small>${d}` : c}</button>`}</div>`; }).join('');
    el.innerHTML = `<div class="ph">${this.pic(t.type, t.tiers, 1)}<div><h2>${T.name}</h2><small id="pops">${this.popTxt(t)}</small></div><button class="x" data-x aria-label="Fenster schließen">${I.x}</button></div>`
      + (this.sell ? `<div class="ask">Für ${w.sellValue(t)} Münzen verkaufen?<div><button class="y" data-sy>Verkaufen</button><button data-sn>Abbrechen</button></div></div>` : `<div class="rows">${rows}</div>`) + `<div class="pf"><div class="tg"><button data-mv="-1" aria-label="Voriges Ziel">${I.le}</button><button class="md" data-m aria-label="Zielwahl"><small>Ziel</small>${MODES.find(m => m[0] === t.mode)[1]}</button><button data-mv="1" aria-label="Nächstes Ziel">${I.ri}</button></div><button class="sell" data-s aria-label="Verkaufen für ${w.sellValue(t)} Münzen"><small>Verkaufen</small>${w.sellValue(t)}</button></div>` + (this.modes ? `<div class="modes">${MODES.map(m => `<button data-mode="${m[0]}" class="${m[0] === t.mode ? 'on' : ''}">${m[1]}</button>`).join('')}</div>` : '');
    const r = el.querySelector('.rows'); if (r) r.scrollTop = old;
  }
  panelTap(e) {
    const b = e.target.closest('button'), d = b?.dataset, a = this.app; if (!b) { if (this.modes) { this.modes = false; } return; }
    if ('x' in d) { a.snd('tap'); a.select(0); } else if (d.mv) { const i = MODES.findIndex(m => m[0] === a.w.tower(this.tid).mode); a.snd('tap'); this.modes = false; a.cmd({ a: 'mode', id: this.tid, mode: MODES[(i + +d.mv + MODES.length) % MODES.length][0] }); } else if (d.own) a.select(+d.own); else if ('m' in d) { a.snd('tap'); this.modes = !this.modes; } else if (d.mode) { a.snd('tap'); a.cmd({ a: 'mode', id: this.tid, mode: d.mode }); this.modes = false; } else if ('s' in d) { a.snd('tap'); this.sell = true; this.modes = false; } else if ('sn' in d) { a.snd('tap'); this.sell = false; } else if ('sy' in d) { const id = this.tid; a.select(0); a.cmd({ a: 'sell', id }); }
    else if (d.b) a.buy(this.tid, +d.b); else if (d.i) { a.snd('tap'); this.info(+d.i, b); }
  }
  // Wirkung einer Stufe als Kärtchen neben dem Fenster
  info(p, b) {
    const el = $('#info'); if (p == null) return on(el, false); const t = this.app.w.tower(this.tid), P = TOWERS[t.type].paths[p], n = Math.min(4, t.tiers[p]), u = P.ups[n]; el.innerHTML = `<small>${P.name} · Stufe ${n + 1}</small><b>${u.n}</b>${u.d}`; on(el, true);
    const R = b.getBoundingClientRect(), Q = $('#panel').getBoundingClientRect(), h = el.offsetHeight; el.style.top = Math.max(8, Math.min(innerHeight - h - 8, R.top + R.height / 2 - h / 2)) + 'px'; el.style.left = (this.right ? Q.left - 208 : Q.right + 8) + 'px'; this.app.tips.done('pfade'); clearTimeout(this.it); this.it = setTimeout(() => on(el, false), 6000);
  }

  // ───── Dialoge ─────
  dialog(html, acts) { const m = $('#modal'); this.app.modal = !!html; if (html) $('#toast').classList.remove('on'); on(m, html); m.innerHTML = html ? `<div class="dl" role="dialog" aria-modal="true">${html}</div>` : ''; m.onclick = e => { const b = e.target.closest('[data-a]'); if (b) { this.app.snd('tap'); acts[b.dataset.a](); } }; }
  pauseBox() { const a = this.app, s = a.set, O = v => v ? 'an' : 'aus', T = k => () => { a.toggle(k); this.pauseBox(); }; this.dialog(`<h2>Pause</h2><div class="col"><button class="y" data-a="go">Weiter</button><button data-a="auto">Autostart: ${O(a.auto)}</button><button data-a="bed">Bedienung</button><button data-a="snd">Ton: ${O(s.snd)}</button><button data-a="mus">Musik: ${O(s.mus)}</button><button data-a="fps">Bildrate: ${O(s.fps)}</button><button data-a="neu">Neu starten</button><button data-a="tit" class="z">Zum Titel</button></div>`, { go: () => a.resume(), auto: () => { a.setAuto(!a.auto); this.pauseBox(); }, bed: () => this.handBox(), snd: T('snd'), mus: T('mus'), fps: T('fps'), neu: () => this.ask('Partie neu starten?', 'Der bisherige Stand geht dabei verloren.', 'Neu starten', () => a.fresh(), () => this.pauseBox()), tit: () => a.toTitle() }); }
  handBox() { const a = this.app, L = [['fein', 'Feinschieben', 'Auf Rot bleibt der Affe liegen. Wische, um ihn langsam zurechtzurücken.'], ['haken', 'Mit Haken bestätigen', 'Ein Affe wird erst gebaut, wenn du auf den grünen Haken tippst.'], ['rast', 'Einrasten', 'Der Affe bleibt am letzten guten Platz stehen, wenn du ins Rote ziehst.']], F = { ok: () => this.pauseBox() }; for (const [k] of L) F[k] = () => { a.toggle(k); this.handBox(); }; this.dialog(`<h2>Bedienung</h2><div class="opt">${L.map(([k, n, d]) => `<button data-a="${k}" class="${a.set[k] ? 'on' : ''}" role="switch" aria-checked="${!!a.set[k]}"><span>${n}<small>${d}</small></span><i></i></button>`).join('')}</div><div class="pair"><button class="y" data-a="ok">Fertig</button></div>`, F); }
  ask(h, p, y, yes, no) { this.dialog(`<h2>${h}</h2><p>${p}</p><div class="pair"><button class="y" data-a="y">${y}</button><button data-a="n">Abbrechen</button></div>`, { y: yes, n: no }); }
  result(won) { const w = this.app.w; this.dialog(`<h2>${won ? 'Lichtung gerettet!' : 'Die Gelees sind durch!'}</h2><div class="res"><div><b>${won ? BAL.rounds : w.round}/${BAL.rounds}</b><small>Runde</small></div><div><b>${w.lives}</b><small>Leben übrig</small></div><div><b>${w.popped.toLocaleString('de-DE')}</b><small>Schichten geplatzt</small></div></div><div class="pair"><button class="y" data-a="y">Nochmal</button><button data-a="n">Zum Titel</button></div>`, { y: () => this.app.fresh(), n: () => this.app.toTitle() }); }
}

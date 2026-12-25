// Anzeigen, Affenleiste, Ausbau-Fenster und Dialoge. Entscheidet nichts selbst, ruft nur app.*-Befehle auf.
import { BAL, MODES, PATH_COL } from '../config.js';
import { TOWERS, TOWER_IDS, ABIL } from '../data/towers.js';
const $ = s => document.querySelector(s), on = (e, v) => e.classList.toggle('off', !v), kick = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
const I = { play: '<svg viewBox="0 0 24 24"><path d="M6.5 3.8v16.4a1.2 1.2 0 0 0 1.8 1l13-8.2a1.2 1.2 0 0 0 0-2l-13-8.2a1.2 1.2 0 0 0-1.8 1z" fill="currentColor"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>',
  ff: n => `<svg viewBox="0 0 ${n * 9 + 3} 14">${Array.from({ length: n }, (_, i) => `<path d="M${2 + i * 9} 1.5v11l8-5.5z" fill="#fff"/>`).join('')}</svg>`,
  klang: '<svg viewBox="0 0 24 24"><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M8 8a5.6 5.6 0 0 0 0 8M16 8a5.6 5.6 0 0 1 0 8M4.5 5a10 10 0 0 0 0 14M19.5 5a10 10 0 0 1 0 14"/></g><circle cx="12" cy="12" r="2.6" fill="#fff"/></svg>', winter: '<svg viewBox="0 0 24 24"><g stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/></g></svg>' };

export class Hud {
  constructor(app) {
    this.app = app; this.v = {}; this.pics = new Map(); this.q = []; this.root = $('#app');
    $('#cards').innerHTML = TOWER_IDS.map((id, i) => `<button class="card" data-t="${id}" aria-label="${TOWERS[id].name}, ${TOWERS[id].cost} Münzen" ><i style="background-position:${i * 33.3334}% 0"></i><b>${TOWERS[id].cost}</b></button>`).join(''); this.cards = [...document.querySelectorAll('.card')];
    $('#bGo').onclick = () => app.go(); $('#bPause').onclick = () => app.pause(); $('#bCancel').onclick = () => app.cancelPlace(); $('#bAuto').onclick = () => app.setAuto(!app.auto);
    $('#panel').addEventListener('click', e => this.panelTap(e)); $('#abil').addEventListener('click', e => { const b = e.target.closest('[data-ab]'); if (b) app.abil(b.dataset.ab); });
    $('#panel').addEventListener('pointerdown', () => this.info(null), true);
  }
  show(v) { on($('#hud'), v); }
  // ───── Anzeigen ─────
  sync() {
    const { app, v } = this, w = app.w; if (!w) return; const set = (k, val, f) => { if (v[k] !== val) { const o = v[k]; v[k] = val; f(o); } };
    set('lives', w.lives, o => { $('#hLives').textContent = w.lives; if (o > w.lives) kick($('.lives'), 'dn'); }); set('coins', w.coins, o => { $('#hCoins').textContent = w.coins; const c = $('.coins'); if (o > w.coins) c.classList.remove('pl'); else if (performance.now() - (this.ct || 0) > 260) { this.ct = performance.now(); kick(c, 'pl'); } this.afford(); });
    const n = Math.min(BAL.rounds, w.round); set('round', n, () => { $('#hRound').textContent = `${n}/${BAL.rounds}`; }); const run = w.phase === 'fight'; set('go', run ? app.speed : 0, () => { for (const b of document.querySelectorAll('.go')) this.goLook(b); });
    const ca = app.auto && app.autoT > 0 ? Math.round(app.autoT / 1.5 * 40) : 0; set('auto', ca, () => { for (const b of document.querySelectorAll('.go i')) b.style.width = ca * 2.5 + '%'; });
    for (const id in ABIL) { const t = w.abilTower(id), cd = t ? Math.ceil((w.cds[id] || 0) / 50) : -1, p = t ? (w.cds[id] || 0) / 50 / ABIL[id].cd : 0; set('ab' + id, cd + (run ? 'r' : ''), () => this.abils()); const el = this['i' + id]; if (el && cd > 0) el.style.setProperty('--p', p.toFixed(3)); }
    if (this.tid) { const t = w.tower(this.tid); if (!t) this.close(); else { const s = this.sigOf(t); if (s !== this.sig) this.panel(); else set('pops', t.pops, () => { const e = $('#pops'); if (e) e.textContent = this.popTxt(t); }); } }
    if (this.q.length && !app.modal) { const k = this.q.shift(), L = [k.o]; const [u] = app.view.pics(L); this.pics.set(k.key, u); for (const im of document.querySelectorAll(`[data-pic="${k.key}"]`)) { const g = new Image(); g.src = u; g.alt = ''; im.replaceWith(g); } }
  }
  popTxt(t) { return `${t.pops.toLocaleString('de-DE')} Schichten`; }
  goLook(b) { const run = this.app.w?.phase === 'fight', s = this.app.speed; b.classList.toggle('run', run); b.setAttribute('aria-label', run ? `Tempo ${s}×, tippen zum Ändern` : 'Runde starten'); b.innerHTML = (run ? `<span>${I.ff(s)}${s}×</span>` : I.play) + '<i></i>'; }
  afford() { const w = this.app.w; for (const c of this.cards) { const p = TOWERS[c.dataset.t].cost, d = p - w.coins, k = d > 0 ? `Noch ${d}` : String(p); if (c.k !== k) { c.k = k; c.lastChild.textContent = k; c.classList.toggle('poor', d > 0); } } }
  auto() { const b = $('#bAuto'); b.classList.toggle('on', this.app.auto); b.setAttribute('aria-pressed', this.app.auto); }
  abils() { const w = this.app.w; let h = ''; for (const id in ABIL) if (w.abilTower(id)) { const cd = Math.ceil((w.cds[id] || 0) / 50); h += `<button class="ab ${id} ${cd || w.phase !== 'fight' ? '' : 'rdy'}" data-ab="${id}" aria-label="${ABIL[id].name}">${I[id]}${cd ? `<i data-i="${id}"></i><b>${cd}</b>` : ''}</button>`; } $('#abil').innerHTML = h; for (const id in ABIL) this['i' + id] = document.querySelector(`[data-i="${id}"]`); }
  placing(type) { on($('#bCancel'), type); on($('#bAuto'), !type); for (const c of this.cards) c.classList.toggle('arm', c.dataset.t === type); }
  shake(type) { const c = this.cards.find(c => c.dataset.t === type); if (c) kick(c, 'shake'); }
  bonus(n) { const b = $('#bonus'); b.textContent = '+' + n; kick(b, 'on'); }
  toast(s, T = 1500) { const b = $('#toast'); b.textContent = s; b.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => b.classList.remove('on'), T); }

  // ───── Ausbau-Fenster ─────
  open(id) { const t = this.app.w.tower(id); this.tid = id; this.sell = this.modes = false; this.info(null); const r = t.x < 500; this.right = r; const p = $('#panel'); p.className = r ? 'rt' : 'lf'; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; on($('#bar'), !r); this.sig = ''; this.panel(); }
  close() { if (!this.tid) return; this.tid = 0; this.info(null); $('#panel').className = 'off'; on($('#bar'), true); this.app.view.sel = null; }
  sigOf(t) { const w = this.app.w; return [t.id, t.tiers, t.mode, this.sell, this.modes, w.sellValue(t), ...[0, 1, 2].map(p => w.upBlock(t, p) || (w.coins >= w.upCost(t, p) ? 'k' : w.upCost(t, p) - w.coins))].join('|'); }
  pic(type, tiers, zoom) { const key = type + tiers.join('') + (zoom > 1 ? 'z' : ''), u = this.pics.get(key); if (u) return `<img src="${u}" alt="">`; if (!this.q.some(k => k.key === key)) this.q.push({ key, o: { type, tiers, zoom, bg: '#fff1cf' } }); return `<i data-pic="${key}"></i>`; }
  panel() {
    const w = this.app.w, t = w.tower(this.tid), T = TOWERS[t.type], el = $('#panel'); this.sig = this.sigOf(t); const old = el.querySelector('.rows')?.scrollTop || 0;
    const rows = T.paths.map((P, p) => { const n = t.tiers[p], b = w.upBlock(t, p), full = n >= 5, u = P.ups[Math.min(n, 4)], c = w.upCost(t, p), d = c - w.coins, sh = [0, 0, 0]; sh[p] = Math.min(5, full ? 5 : n + 1);
      return `<div class="row ${b && !full ? 'bl' : ''}" style="--c:${PATH_COL[p]}"><button class="im" data-i="${p}" aria-label="${u.n}: Wirkung zeigen">${this.pic(t.type, sh, 1.25)}<div class="nm"><span>${u.n}</span><div class="pips">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(5 - n)}</div></div></button>${b ? `<div class="why">${full ? 'Voll ausgebaut' : b}</div>` : `<button class="buy ${d > 0 ? 'poor' : ''}" data-b="${p}" aria-label="${u.n} für ${c} Münzen kaufen">${d > 0 ? `<small>Noch</small>${d}` : c}</button>`}</div>`; }).join('');
    el.innerHTML = `<div class="ph">${this.pic(t.type, t.tiers, 1)}<div><h2>${T.name}</h2><small id="pops">${this.popTxt(t)}</small></div><button class="md" data-m aria-label="Zielwahl"><small>Ziel</small>${MODES.find(m => m[0] === t.mode)[1]}</button><button class="x" data-x aria-label="Fenster schließen">${I.x}</button></div>`
      + (this.sell ? `<div class="ask">Für ${w.sellValue(t)} Münzen verkaufen?<div><button class="y" data-sy>Verkaufen</button><button data-sn>Abbrechen</button></div></div>` : `<div class="rows">${rows}</div>`) + `<div class="pf"><button class="sell" data-s aria-label="Verkaufen für ${w.sellValue(t)} Münzen"><small>Verkaufen</small>${w.sellValue(t)}</button><button class="go" data-go></button></div>` + (this.modes ? `<div class="modes">${MODES.map(m => `<button data-mode="${m[0]}" class="${m[0] === t.mode ? 'on' : ''}">${m[1]}</button>`).join('')}</div>` : '');
    this.goLook(el.querySelector('.go')); this.v.auto = -1; const r = el.querySelector('.rows'); if (r) r.scrollTop = old;
  }
  panelTap(e) {
    const b = e.target.closest('button'), d = b?.dataset, a = this.app; if (!b) { if (this.modes) { this.modes = false; } return; }
    if ('x' in d) { a.snd('tap'); a.select(0); } else if ('m' in d) { a.snd('tap'); this.modes = !this.modes; } else if (d.mode) { a.snd('tap'); a.cmd({ a: 'mode', id: this.tid, mode: d.mode }); this.modes = false; } else if ('s' in d) { a.snd('tap'); this.sell = true; this.modes = false; } else if ('sn' in d) { a.snd('tap'); this.sell = false; } else if ('sy' in d) { const id = this.tid; a.select(0); a.cmd({ a: 'sell', id }); }
    else if ('go' in d) a.go(); else if (d.b) a.buy(this.tid, +d.b); else if (d.i) { a.snd('tap'); this.info(+d.i, b); }
  }
  // Wirkung einer Stufe als Kärtchen neben dem Fenster
  info(p, b) {
    const el = $('#info'); if (p == null) return on(el, false); const t = this.app.w.tower(this.tid), P = TOWERS[t.type].paths[p], n = Math.min(4, t.tiers[p]), u = P.ups[n]; el.innerHTML = `<small>${P.name} · Stufe ${n + 1}</small><b>${u.n}</b>${u.d}`; on(el, true);
    const R = b.getBoundingClientRect(), Q = $('#panel').getBoundingClientRect(), h = el.offsetHeight; el.style.top = Math.max(54, Math.min(innerHeight - h - 8, R.top + R.height / 2 - h / 2)) + 'px'; el.style.left = (this.right ? Q.left - 208 : Q.right + 8) + 'px'; this.app.tips.done('pfade'); clearTimeout(this.it); this.it = setTimeout(() => on(el, false), 6000);
  }

  // ───── Dialoge ─────
  dialog(html, acts) { const m = $('#modal'); this.app.modal = !!html; on(m, html); m.innerHTML = html ? `<div class="dl" role="dialog" aria-modal="true">${html}</div>` : ''; m.onclick = e => { const b = e.target.closest('[data-a]'); if (b) { this.app.snd('tap'); acts[b.dataset.a](); } }; }
  pauseBox() { const a = this.app, s = a.set, O = v => v ? 'an' : 'aus'; this.dialog(`<h2>Pause</h2><div class="col"><button class="y" data-a="go">Weiter</button><button data-a="snd">Ton: ${O(s.snd)}</button><button data-a="mus">Musik: ${O(s.mus)}</button><button data-a="fps">Bildrate: ${O(s.fps)}</button><button data-a="neu">Neu starten</button><button data-a="tit" style="grid-column:1/3;justify-self:center;width:160px">Zum Titel</button></div>`, { go: () => a.resume(), snd: () => { a.toggle('snd'); this.pauseBox(); }, mus: () => { a.toggle('mus'); this.pauseBox(); }, fps: () => { a.toggle('fps'); this.pauseBox(); }, neu: () => this.ask('Partie neu starten?', 'Der bisherige Stand geht dabei verloren.', 'Neu starten', () => a.fresh(), () => this.pauseBox()), tit: () => a.toTitle() }); }
  ask(h, p, y, yes, no) { this.dialog(`<h2>${h}</h2><p>${p}</p><div class="pair"><button class="y" data-a="y">${y}</button><button data-a="n">Abbrechen</button></div>`, { y: yes, n: no }); }
  result(won) { const w = this.app.w; this.dialog(`<h2>${won ? 'Lichtung gerettet!' : 'Die Gelees sind durch!'}</h2><div class="res"><div><b>${won ? BAL.rounds : w.round}/${BAL.rounds}</b><small>Runde</small></div><div><b>${w.lives}</b><small>Leben übrig</small></div><div><b>${w.popped.toLocaleString('de-DE')}</b><small>Schichten geplatzt</small></div></div><div class="pair"><button class="y" data-a="y">Nochmal</button><button data-a="n">Zum Titel</button></div>`, { y: () => this.app.fresh(), n: () => this.app.toTitle() }); }
}

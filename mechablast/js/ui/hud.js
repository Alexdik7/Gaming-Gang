// HUD im Einsatz: Kopfleiste, Roboterleiste mit Drag-and-drop, Upgrade-Fenster, Fähigkeiten, Wellen-Vorschau, Fenster.
// Liest die Simulation nur aus; jede Änderung läuft über die Befehle der Welt (place/upgrade/sell/move/ability …).
import { ROBOTS, ROBOT_IDS, ABILITIES } from '../data/robots.js';
import { ENEMIES } from '../data/enemies.js';
import { waveInfo, waveDef } from '../data/waves.js';
import { MAPS } from '../data/maps.js';
import { BAL, PATH_COL, PATH_KEY, TARGET_MODES } from '../config.js';

const $ = id => document.getElementById(id);
const num = n => Math.round(n).toLocaleString('de-DE');
const WHY = { rand: 'Zu nah am Kartenrand', weg: 'Der Weg muss frei bleiben', sperre: 'Hier ist kein Platz', besetzt: 'Zu nah an einem anderen Roboter' };
const KIND = { bolt: 'Blaster', blast: 'Blaster', plasma: 'Plasma', rocket: 'Raketen', shell: 'Kanone', canister: 'Brandsatz', arc: 'Blitz', rail: 'Railgun', snipe: 'Gewehr' };
const P = { x: 0, y: 0 };

export class Hud {
  constructor(app) {
    this.app = app; this.g = null; this.pl = null; this.sel = 0; this.tap = null; this.noTap = 0; this.sig = ''; this.abSig = ''; this.last = {}; this.hintT = 0;
    const cv = app.stage.canvas;
    $('shop').addEventListener('pointerdown', e => { const c = e.target.closest('.rc'); if (c) this.onCard(e, c); });
    cv.addEventListener('pointerdown', e => this.onField(e));
    addEventListener('pointermove', e => this.onMove(e));
    addEventListener('pointerup', e => this.onUp(e));
    addEventListener('pointercancel', e => { if (this.pl && this.pl.src === 'drag') this.cancel(); this.tap = null; });
    addEventListener('contextmenu', e => { e.preventDefault(); if (this.g && this.pl) { this.cancel(); app.audio.play('back'); } });
    $('bGo').addEventListener('click', () => app.go());
    $('bAuto').addEventListener('click', () => app.setAuto(!this.g.auto));
    $('bPause').addEventListener('click', () => app.pause());
    $('hWave').addEventListener('click', () => this.toggleWaveInfo());
    $('panel').addEventListener('click', e => { const b = e.target.closest('[data-a]'), u = e.target.closest('.up'); if (b) this.panelAct(b.dataset.a, b); else if (u) { this.openUp = this.openUp === +u.dataset.p ? -1 : +u.dataset.p; this.panel(); } });
    $('abil').addEventListener('click', e => { const b = e.target.closest('.ab'); if (b) this.fireAbility(b.dataset.ab); });
    $('modal').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) this.modalAct(b.dataset.a); });
    $('modal').addEventListener('input', e => { if (e.target.dataset.s) { app.save.set[e.target.dataset.s] = +e.target.value; app.applySettings(); } });
    // Vorschau im Upgrade-Fenster drehen
    this.pvBox = document.createElement('div'); this.pvBox.className = 'pvbox'; this.pvBox.appendChild(app.pv.cv);
    let px = null; this.pvBox.addEventListener('pointerdown', e => { px = e.clientX; this.pvBox.setPointerCapture(e.pointerId); });
    this.pvBox.addEventListener('pointermove', e => { if (px !== null) { app.pv.rotate((e.clientX - px) * 0.02); px = e.clientX; } });
    this.pvBox.addEventListener('pointerup', () => px = null); this.pvBox.addEventListener('pointercancel', () => px = null);
  }

  // ───────── Einsatz beginnt / endet ─────────
  open(g) {
    this.g = g; this.pl = null; this.sel = 0; this.sig = ''; this.abSig = ''; this.last = {}; this.ended = false;
    $('hud').classList.remove('hidden'); $('panel').classList.add('hidden'); $('waveinfo').classList.add('hidden'); $('bossbar').classList.add('hidden'); $('hint').classList.add('hidden');
    $('banner').innerHTML = ''; $('floaters').innerHTML = ''; $('abil').innerHTML = ''; this.closeModal();
    const w = g.world;
    $('shop').innerHTML = ROBOT_IDS.map(id => { const r = ROBOTS[id]; return `<button class="rc" data-r="${id}" data-quiet="1" style="--rc:${r.col};background-image:url(${this.app.thumbs.robot[id]})" title="${r.name} – ${r.cls}"><b>${r.name}</b><span>${num(w.cost(id))}</span></button>`; }).join('');
    g.view.onFloat = (x, y, z, t, c) => this.float(x, y, z, t, c); g.view.onBanner = (t, c) => this.banner(t, c);
    this.update(0);
  }
  close() { this.cancel(); this.g = null; $('hud').classList.add('hidden'); this.closeModal(); }
  insets() { // freie Fläche für die Karte
    const top = $('top').offsetHeight, side = $('side');
    return matchMedia('(orientation: portrait)').matches ? { t: top, r: 0, b: side.offsetHeight, l: 0 } : { t: top, r: side.offsetWidth, b: 0, l: 0 };
  }

  // ───────── Platzieren und Versetzen ─────────
  onCard(e, card) {
    const g = this.g, w = g.world, type = card.dataset.r, au = this.app.audio; e.preventDefault(); au.unlock();
    if (w.over) return;
    if (this.pl && this.pl.type === type && !this.pl.move) { this.cancel(); au.play('back'); return; }
    if (w.coins < w.cost(type)) { au.play('deny'); this.hint('Nicht genug Schrott für ' + ROBOTS[type].name); card.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); return; }
    this.cancel(); this.select(0);
    this.pl = { type, src: 'drag', pid: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, touch: e.pointerType !== 'mouse', at: null, card };
    card.classList.add('drag'); au.play('grab'); g.view.map.showMask(w, type);
  }
  inField(x, y) { const I = this.g.stage.insets, s = this.g.stage; return x > I.l && x < s.w - I.r && y > I.t && y < s.h - I.b; }
  ghostAt(cx, cy) {
    const pl = this.pl, g = this.g, w = g.world;
    if (pl.src === 'drag' && pl.touch) cy -= 54; // Finger verdeckt den Roboter sonst
    if (!this.inField(cx, cy) || !g.stage.ground(cx, cy, P)) { if (pl.src === 'drag') { g.view.setGhost(null); pl.at = null; } return; }
    const why = w.whyNot(pl.type, P.x, P.y, pl.move || 0), t = pl.move ? w.tower(pl.move) : null;
    g.view.setGhost(pl.type, P.x, P.y, !why, t ? t.tiers : null, t ? 1 + t.buff.range : 1);
    pl.at = { x: P.x, y: P.y, ok: !why, why };
  }
  onMove(e) {
    const pl = this.pl; if (!pl || !this.g) return;
    if (pl.src === 'drag') {
      if (e.pointerId !== pl.pid) return;
      if (!pl.moved && Math.hypot(e.clientX - pl.sx, e.clientY - pl.sy) > 10) pl.moved = true;
      if (pl.moved) this.ghostAt(e.clientX, e.clientY);
    } else if (pl.down ? e.pointerId === pl.pid : e.pointerType === 'mouse' && e.target === this.app.stage.canvas) this.ghostAt(e.clientX, e.clientY);
  }
  onField(e) {
    if (!this.g || this.g.paused) return; this.app.audio.unlock();
    if (e.button === 2) return;
    const pl = this.pl;
    if (pl && pl.src === 'arm') { pl.down = true; pl.pid = e.pointerId; this.ghostAt(e.clientX, e.clientY); return; }
    this.tap = { x: e.clientX, y: e.clientY, pid: e.pointerId };
  }
  onUp(e) {
    const pl = this.pl, g = this.g; if (!g) return;
    if (pl && pl.src === 'drag' && e.pointerId === pl.pid) {
      if (!pl.moved) { // nur angetippt → Roboter „in der Hand“, nächster Tipp aufs Feld setzt ihn
        pl.src = 'arm'; pl.card.classList.remove('drag'); pl.card.classList.add('arm'); this.hint(`Tippe aufs Feld, um ${ROBOTS[pl.type].name} zu platzieren`, 1e9); return;
      }
      this.drop(); return;
    }
    if (pl && pl.src === 'arm' && pl.down && e.pointerId === pl.pid) { pl.down = false; this.ghostAt(e.clientX, e.clientY); this.drop(); return; }
    const tp = this.tap; this.tap = null;
    if (tp && tp.pid === e.pointerId && performance.now() > this.noTap && Math.hypot(e.clientX - tp.x, e.clientY - tp.y) < 14 && g.stage.ground(e.clientX, e.clientY, P)) {
      const t = g.view.pick(P.x, P.y);
      if (t) { if (t.id !== this.sel) this.app.audio.play('open', { type: t.type }); this.select(t.id); } else { if (this.sel) this.app.audio.play('back'); this.select(0); $('waveinfo').classList.add('hidden'); }
    }
  }
  drop() {
    const pl = this.pl, g = this.g, w = g.world, au = this.app.audio; this.noTap = performance.now() + 250;
    if (!pl.at) { this.cancel(); au.play('back'); return; } // über der Leiste losgelassen = abbrechen
    if (!pl.at.ok) { // ungültig: Vorschau bleibt rot liegen, neu ansetzen möglich
      au.play('deny'); this.hint(WHY[pl.at.why] || 'Hier geht es nicht', 1e9); pl.src = 'arm'; pl.down = false; if (pl.card) { pl.card.classList.remove('drag'); pl.card.classList.add('arm'); } return;
    }
    if (pl.move) { if (w.move(pl.move, pl.at.x, pl.at.y)) this.select(0); }
    else if (!w.place(pl.type, pl.at.x, pl.at.y)) { au.play('deny'); this.hint('Nicht genug Schrott'); }
    this.cancel();
  }
  cancel() {
    const pl = this.pl; if (!pl) return; this.pl = null;
    if (this.g) { this.g.view.setGhost(null); this.g.view.map.hideMask(); }
    if (pl.card) pl.card.classList.remove('drag', 'arm');
    this.hint('');
  }
  arm(type) { // Tastatur: Roboter direkt „in die Hand“ nehmen
    const c = document.querySelector(`.rc[data-r="${type}"]`), w = this.g.world; if (!c || w.over) return;
    if (w.coins < w.cost(type)) { this.app.audio.play('deny'); this.hint('Nicht genug Schrott für ' + ROBOTS[type].name); return; }
    this.cancel(); this.select(0); this.pl = { type, src: 'arm', at: null, card: c }; c.classList.add('arm'); this.g.view.map.showMask(w, type); this.app.audio.play('grab');
    this.hint(`Tippe aufs Feld, um ${ROBOTS[type].name} zu platzieren`, 1e9);
  }
  startMove(id) {
    const g = this.g, t = g.world.tower(id); if (!t || t.move) return;
    this.cancel(); this.pl = { type: t.type, src: 'arm', move: id, at: null }; g.view.map.showMask(g.world, t.type, id);
    $('panel').classList.add('hidden'); this.hint('Tippe auf den neuen Standort', 1e9);
  }

  // ───────── Auswahl + Upgrade-Fenster ─────────
  select(id) {
    const g = this.g; if (!g) return; const t = id ? g.world.tower(id) : null;
    this.sel = t ? t.id : 0; g.view.select(this.sel); this.sig = '';
    const p = $('panel'); p.classList.toggle('hidden', !t);
    if (t) {
      g.stage.project(t.x, 0, t.y, P); const I = g.stage.insets, mid = I.l + (g.stage.w - I.l - I.r) / 2;
      p.classList.toggle('left', P.x >= mid); p.classList.toggle('right', P.x < mid);
      p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
      this.app.pv.setRobot(t.type, t.tiers); this.openUp = -1; this.panel(); if (!this.pl) this.hint('');
    }
  }
  statRows(t) {
    const st = t.stats, w = this.g.world, rows = [];
    for (const k in st.weapons) { const o = st.weapons[k], n = (o.multi > 1 ? o.multi + '×' : '') + (o.salvo > 1 ? o.salvo + '×' : ''); rows.push([KIND[o.kind] || k, `${n}${+(o.dmg * w.dmgMul(t)).toFixed(1)} · ${(w.rateMul(t) / o.cd).toFixed(1)}/s`]); }
    rows.push(['Reichweite', w.range(t) > 50 ? 'ganze Karte' : w.range(t).toFixed(1)]);
    if (st.aura) { const a = st.aura, s = []; if (a.rate) s.push(`+${Math.round(a.rate * 100)} % Tempo`); if (a.dmg) s.push(`+${Math.round(a.dmg * 100)} % Schaden`); if (a.range) s.push(`+${Math.round(a.range * 100)} % Reichw.`); if (s.length) rows.push(['Feld', s.join('<br>')]); }
    if (st.eco) rows.push(['Je Welle', `+${st.eco.wave} Schrott` + (st.eco.lives ? `, +${st.eco.lives} ♥` : '')]);
    if (st.drones) rows.push(['Drohnen', st.drones]);
    if (st.mark) rows.push(['Markierung', `+${Math.round(st.mark * 100)} % Schaden`]);
    if (st.detect) rows.push(['Sensor', 'sieht Getarnte']);
    return rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('') + `<dt>Abschüsse</dt><dd id="pKills">${num(t.kills)}</dd>`;
  }
  panel() {
    const g = this.g, w = g.world, t = w.tower(this.sel); if (!t) { this.select(0); return; }
    const R = ROBOTS[t.type], mode = TARGET_MODES.find(m => m[0] === t.mode) || TARGET_MODES[0];
    const ups = R.paths.map((path, p) => {
      const tier = t.tiers[p], next = path.ups[tier], lv = [0, 1, 2, 3, 4].map(i => `<i class="${i < tier ? 'on' : ''}"></i>`).join('');
      let buy, tx;
      if (!next) { buy = `<div class="buy max">MAX</div>`; tx = `<em>Pfad ${PATH_KEY[p]} · ${path.name}</em><b>${path.ups[4].n}</b><span>Höchste Stufe erreicht.</span>`; }
      else {
        const can = w.canUp(t, p), c = w.upCost(t, p);
        tx = `<em>Pfad ${PATH_KEY[p]} · ${path.name}</em><b>${next.n}</b><span>${can ? next.d : (tier >= BAL.maxTiers[1] ? 'Gesperrt: Nur ein Pfad kann über Stufe 2 hinaus.' : 'Gesperrt: Zwei andere Pfade sind schon ausgebaut.')}</span>`;
        buy = can ? `<button class="buy${w.coins < c ? ' poor' : ''}" data-a="up" data-p="${p}" data-quiet="1" title="${next.n} kaufen">${num(c)}<small>KAUFEN</small></button>` : `<div class="buy lock">GESPERRT</div>`;
      }
      return `<div class="up${this.openUp === p ? ' open' : ''}" data-p="${p}" style="--pc:${PATH_COL[p]}"><div class="lv">${lv}</div><div class="tx">${tx}</div>${buy}</div>`;
    }).join('');
    const abs = t.stats.abilities.map(a => `<button class="ab" data-a="ab" data-ab="${a}" data-quiet="1" style="--ac:${R.col}" title="${ABILITIES[a].name}: ${ABILITIES[a].desc}">${ABILITIES[a].icon}<i></i></button>`).join('');
    const abd = t.stats.abilities.map(a => `<p class="pabd"><b>${ABILITIES[a].icon} ${ABILITIES[a].name}:</b> ${ABILITIES[a].desc}</p>`).join('');
    const el = $('panel');
    el.innerHTML = `<div class="ph"><h3 style="color:${R.col}">${R.name}<small>${R.cls.toUpperCase()} · STUFE ${t.tiers.join('-')}</small></h3><button class="x" data-a="close" title="Schließen">×</button></div>
      <div class="pbody"><div class="pvrow"><dl class="pst">${this.statRows(t)}</dl></div>
      <div class="prow"><button class="btn sm tm" data-a="mode" title="Zielwahl wechseln">Ziel: ${mode[1]}</button>${abs}</div>${abd}${ups}</div>
      <div class="pf"><button class="btn sm" data-a="move"${t.move ? ' disabled' : ''}>Versetzen</button><button class="btn sm warn" data-a="sell" data-quiet="1">Verkaufen +${num(w.sellValue(t))}</button></div>`;
    el.querySelector('.pvrow').prepend(this.pvBox);
    const r = this.pvBox.getBoundingClientRect(); if (r.width > 8) this.app.pv.resize(Math.round(r.width), Math.round(r.height));
  }
  panelSig(t, w) { return t.id + '|' + t.tiers + '|' + t.mode + '|' + (t.move ? 1 : 0) + '|' + [0, 1, 2].map(p => t.tiers[p] < 5 && w.coins >= w.upCost(t, p) ? 1 : 0).join('') + '|' + Math.round(w.range(t) * 10) + '|' + Math.round(w.rateMul(t) * 20) + Math.round(w.dmgMul(t) * 20); }
  panelAct(a, b) {
    const g = this.g, w = g.world, t = w.tower(this.sel), au = this.app.audio; if (!t) return;
    if (a === 'close') this.select(0);
    else if (a === 'mode') { const i = TARGET_MODES.findIndex(m => m[0] === t.mode); w.setMode(t.id, TARGET_MODES[(i + 1) % TARGET_MODES.length][0]); this.sig = ''; }
    else if (a === 'up') this.buy(+b.dataset.p);
    else if (a === 'ab') { if (!w.ability(t.id, b.dataset.ab)) au.play('deny'); }
    else if (a === 'move') this.startMove(t.id);
    else if (a === 'sell') { w.sell(t.id); this.select(0); }
  }
  buy(p) {
    const g = this.g, w = g.world, t = w.tower(this.sel), au = this.app.audio; if (!t || t.tiers[p] >= 5) return;
    if (!w.canUp(t, p)) { au.play('deny'); return; }
    if (!w.upgrade(t.id, p)) { au.play('deny'); this.hint(`Es fehlen ${num(w.upCost(t, p) - w.coins)} Schrott`); return; }
    this.app.pv.setRobot(t.type, t.tiers, true); this.sig = '';
  }

  // ───────── Fähigkeiten ─────────
  fireAbility(a) {
    const w = this.g.world; let done = false;
    for (const t of w.towers) if (t.ab[a] && t.ab[a].cd <= 0 && t.stun <= 0 && !t.move && w.ability(t.id, a)) { done = true; break; }
    if (!done) this.app.audio.play('deny');
  }
  abilities() {
    const w = this.g.world, m = new Map();
    for (const t of w.towers) for (const a of t.stats.abilities) { let o = m.get(a); if (!o) m.set(a, o = { n: 0, rdy: 0, cd: 1e9, act: 0, col: ROBOTS[t.type].col }); const s = t.ab[a]; o.n++; if (s.cd <= 0) o.rdy++; o.cd = Math.min(o.cd, s.cd); o.act = Math.max(o.act, s.act); }
    const sig = [...m].map(([a, o]) => a + o.n).join(), el = $('abil');
    if (sig !== this.abSig) { this.abSig = sig; el.innerHTML = [...m].map(([a, o]) => `<button class="ab" data-ab="${a}" data-quiet="1" style="--ac:${o.col}" title="${ABILITIES[a].name}: ${ABILITIES[a].desc}">${ABILITIES[a].icon}<i></i><u></u></button>`).join(''); }
    let i = 0; for (const [a, o] of m) { const b = el.children[i++], A = ABILITIES[a]; b.classList.toggle('rdy', o.rdy > 0 && w.waveActive); b.classList.toggle('cd', !o.rdy); b.classList.toggle('act', o.act > 0); b.firstElementChild.style.setProperty('--cd', (o.rdy ? 0 : Math.min(100, o.cd / A.cd * 100)) + '%'); const u = b.lastElementChild, tx = o.rdy ? (o.n > 1 ? '×' + o.rdy : '') : Math.ceil(o.cd) + ''; if (u.textContent !== tx) u.textContent = tx; }
    // Knöpfe im Upgrade-Fenster
    const t = this.sel && w.tower(this.sel); if (t) for (const b of document.querySelectorAll('#panel .ab')) { const s = t.ab[b.dataset.ab]; if (!s) continue; b.classList.toggle('cd', s.cd > 0); b.classList.toggle('act', s.act > 0); b.firstElementChild.style.setProperty('--cd', Math.min(100, s.cd / ABILITIES[b.dataset.ab].cd * 100) + '%'); }
  }

  // ───────── Anzeigen ─────────
  set(id, v, pop) { if (this.last[id] === v) return; const el = $(id), old = this.last[id]; this.last[id] = v; el.textContent = typeof v === 'number' ? num(v) : v; if (pop && old !== undefined) { el.classList.remove('pop', 'neg'); void el.offsetWidth; el.classList.add('pop'); if (v < old && id === 'hLives') el.classList.add('neg'); } }
  update(rdt) {
    const g = this.g; if (!g) return; const w = g.world;
    this.set('hLives', Math.max(0, w.lives), true); this.set('hCoins', w.coins, true); this.set('hWaveN', w.wave); this.set('hWaveMax', w.freeplay ? '/∞' : '/' + w.D.waves);
    const prog = w.waveActive && w.waveTotal ? Math.round(w.waveDone / w.waveTotal * 100) : 0; if (prog !== this.last.prog) { this.last.prog = prog; $('hProg').style.width = prog + '%'; }
    // Start-/Tempo-Knopf
    const go = w.waveActive ? 'run' + g.speed : w.wave >= w.maxWave ? 'end' : 'rdy' + w.wave;
    if (go !== this.last.go) {
      this.last.go = go; const b = $('bGo'); b.classList.toggle('ready', !w.waveActive && !w.over); b.classList.toggle('run', w.waveActive && g.speed === 1); b.classList.toggle('fast', w.waveActive && g.speed > 1);
      $('bGoIcon').textContent = w.waveActive ? g.speed + '×' : '▶'; $('bGoTxt').textContent = w.waveActive ? 'TEMPO' : w.wave ? 'WELLE ' + (w.wave + 1) : 'START'; b.title = w.waveActive ? 'Spieltempo wechseln (Leertaste)' : 'Nächste Welle starten (Leertaste)';
    }
    if (this.last.auto !== g.auto) { this.last.auto = g.auto; $('bAuto').classList.toggle('on', g.auto); }
    // Roboterleiste: Bezahlbarkeit
    for (const c of $('shop').children) c.classList.toggle('poor', w.coins < w.cost(c.dataset.r));
    // Boss-Leiste
    const boss = w.enemies.find(e => e.boss && !e.dead), bb = $('bossbar');
    if (!!boss !== !!this.last.boss) { this.last.boss = !!boss; bb.classList.toggle('hidden', !boss); if (boss) $('bossName').textContent = boss.def.name; }
    if (boss) { $('bossHp').style.width = Math.max(0, boss.hp / boss.max * 100) + '%'; $('bossSh').style.width = (boss.shieldMax ? Math.max(0, boss.shield / boss.shieldMax * 100) : boss.inv ? 100 : 0) + '%'; }
    this.abilities();
    // Upgrade-Fenster
    if (this.sel) {
      const t = w.tower(this.sel);
      if (!t) this.select(0);
      else if (!$('panel').classList.contains('hidden')) { const s = this.panelSig(t, w); if (s !== this.sig) { this.sig = s; this.panel(); } const k = $('pKills'), kt = num(t.kills); if (k && k.textContent !== kt) k.textContent = kt; this.app.pv.render(rdt); }
    }
    if (this.hintT && performance.now() > this.hintT) this.hint('');
  }
  events(evs) {
    const g = this.g, w = g.world;
    for (const e of evs) switch (e.t) {
      case 'waveEnd': this.banner(`WELLE ${e.n} GESCHAFFT`, 'good'); this.float(0, 0, 0, '+' + num(e.bonus + e.eco) + ' Schrott', 'coin', $('hCoins')); this.app.audio.play('coin'); if (!$('waveinfo').classList.contains('hidden')) this.waveInfo(); this.advise(e.n + 1); break;
      case 'wave': $('waveinfo').classList.add('hidden'); if (!e.boss) this.banner('WELLE ' + e.n, ''); this.introduce(e.n); break;
      case 'move': case 'arrive': this.sig = ''; break;
      case 'rescue': this.banner('NOTSTROM! KERN LÄUFT WIEDER', 'warn'); this.app.audio.play('repair'); break;
      case 'win': case 'lose': if (!this.ended) { this.ended = true; this.cancel(); this.select(0); setTimeout(() => { if (this.g === g) this.result(e.t === 'win'); }, e.t === 'win' ? 1400 : 1700); } break;
    }
  }
  float(x, y, z, text, cls, at) {
    const f = $('floaters'); if (f.childElementCount > 28) return;
    const d = document.createElement('div'); d.className = 'fl ' + (cls || ''); d.textContent = text;
    if (at) { const r = at.getBoundingClientRect(); d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.bottom + 22 + 'px'; } else { this.g.stage.project(x, y, z, P); d.style.left = P.x + 'px'; d.style.top = P.y + 'px'; }
    f.appendChild(d); setTimeout(() => d.remove(), 1000);
  }
  banner(text, cls) {
    const b = $('banner'); while (b.childElementCount > 1) b.firstElementChild.remove(); for (const c of b.children) c.style.display = 'none';
    const d = document.createElement('div'); d.className = cls || ''; d.textContent = text; b.appendChild(d); setTimeout(() => d.remove(), cls === 'ab' ? 1200 : 2200);
  }
  hint(text, ms = 2200) { const h = $('hint'); h.textContent = text; h.classList.toggle('hidden', !text); this.hintT = text && ms < 1e8 ? performance.now() + ms : 0; }
  // Neue Gegner beim ersten Auftreten kurz erklären
  introduce(n) {
    const seen = this.app.save.d.seen, k = [...new Set(waveDef(n).map(g => g.type))].find(t => !seen[t]);
    if (k) this.hint(`NEU: ${ENEMIES[k].name} – ${ENEMIES[k].info}`, 7000);
  }
  // Zwischen den Wellen: vor Gegnern warnen, gegen die noch das Werkzeug fehlt; sonst Einstiegstipps
  advise(n) {
    const w = this.g.world; if (w.over || n > w.maxWave) return;
    const T = waveDef(n).map(g => ENEMIES[g.type]), first = this.app.save.d.games <= 1;
    if (T.some(e => e.stealth) && !w.towers.some(t => t.stats.detect)) this.hint('Achtung, Getarnte kommen! Nötig: FLITZ Spezial 1, LUCHS Aufklärung 1 oder FUNKE Störfeld 2', 9000);
    else if (T.some(e => e.boss)) this.hint(`Nächste Welle: Boss ${T.find(e => e.boss).name}! Tipp: Roboter antippen, Ziel auf „Stärkster“`, 9000);
    else if (T.some(e => e.armor >= 3) && !w.towers.some(t => Object.values(t.stats.weapons).some(d => d.dmg + d.ap > 4))) this.hint('Panzerlinge kommen! BOLLWERK oder FLITZ Durchschlag hilft', 9000);
    else if (first && n === 2) this.hint('Tippe einen Roboter an, um ihn zu verbessern', 7000);
    else if (first && n === 3) this.hint('Tippe oben auf die Welle: Vorschau der nächsten Gegner', 7000);
  }
  toggleWaveInfo() { const el = $('waveinfo'); if (el.classList.contains('hidden')) { this.waveInfo(); } else el.classList.add('hidden'); }
  waveInfo() {
    const w = this.g.world, el = $('waveinfo'), n = w.wave + 1;
    if (n > w.maxWave) { el.innerHTML = '<h4>LETZTE WELLE LÄUFT</h4>'; el.classList.remove('hidden'); return; }
    const info = waveInfo(n);
    el.innerHTML = `<h4>NÄCHSTE WELLE ${n}</h4>` + Object.keys(info).map(k => `<div class="wi${ENEMIES[k].boss ? ' boss' : ''}" title="${ENEMIES[k].name}: ${ENEMIES[k].info}"><img src="${this.app.thumbs.enemy[k]}" alt=""><span>${info[k]}× ${ENEMIES[k].name}</span></div>`).join('');
    el.classList.remove('hidden');
  }

  // ───────── Fenster ─────────
  modal(html) { const m = $('modal'); m.innerHTML = `<div class="dlg">${html}</div>`; m.classList.remove('hidden'); }
  closeModal() { $('modal').classList.add('hidden'); $('modal').innerHTML = ''; }
  pauseDlg() {
    const g = this.g, w = g.world, s = this.app.save.set;
    this.modal(`<h2>PAUSE</h2><p>${MAPS[w.mapId].name} · ${w.D.name} · Welle ${w.wave}${w.freeplay ? ' (Endlos)' : ' von ' + w.D.waves}</p>
      <button class="btn pri" data-a="resume">Weiter</button><button class="btn" data-a="restart">Neustart</button>
      <div class="set"><label>Effekte <input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-s="sfx"></label><label>Musik <input type="range" min="0" max="1" step="0.05" value="${s.music}" data-s="music"></label></div>
      <button class="btn" data-a="quit">Hauptmenü</button><p>${w.waveActive ? 'Beim Verlassen zählt der Stand vor dieser Welle.' : 'Dein Stand wird beim Verlassen gespeichert.'}</p>`);
  }
  result(win) {
    const g = this.g, w = g.world; this.app.audio.play(win ? 'win' : 'lose'); this.app.audio.music(null); g.paused = true;
    const res = `<div class="res"><div><b>${w.wave}</b><span>Welle</span></div><div><b>${num(w.stats.kills)}</b><span>Zerlegt</span></div><div><b>${w.stats.built}</b><span>Roboter</span></div><div class="shd"><b>◆ ${g.shards || 0}</b><span>Splitter</span></div></div>`;
    if (win) this.modal(`<h2 class="win">SIEG</h2><p>${MAPS[w.mapId].name} auf ${w.D.name} gehalten. Die Schrott-Legion zieht ab.</p>${res}<button class="btn pri" data-a="free">Endlos weiterspielen</button><button class="btn" data-a="restart">Nochmal</button><button class="btn" data-a="quit">Hauptmenü</button>`);
    else this.modal(`<h2 class="lose">KERN GEFALLEN</h2><p>Die Legion ist in Welle ${w.wave} durchgebrochen.</p>${res}<button class="btn pri" data-a="restart">Nochmal versuchen</button><button class="btn" data-a="shop">Werkstatt</button><button class="btn" data-a="quit">Hauptmenü</button>`);
  }
  modalAct(a) {
    const app = this.app;
    if (a === 'shop') { app.quit(); app.menu.go('workshop', true); } else if (a === 'resume') app.resume(); else if (a === 'restart') app.restart(); else if (a === 'quit') app.quit(); else if (a === 'free') app.freeplay(); else if (app.menu) app.menu.modalAct(a);
  }
}

// Hauptmenü: Start, Einsatzwahl (Karte + Modus), Hangar (Roboter mit Ausbaustufen), Codex (Gegner), Einstellungen.
// Der Hintergrund ist die 3D-Hangar-Szene (render/showcase.js); jede Seite fährt die Kamera an eine eigene Stelle.
import { ROBOTS, ROBOT_IDS, ABILITIES, buildStats } from '../data/robots.js';
import { ENEMIES, ENEMY_IDS } from '../data/enemies.js';
import { MAPS, MAP_IDS, MAP_W, MAP_H, buildPath } from '../data/maps.js';
import { PERKS, PERK_IDS, perkCost, perkMax } from '../data/workshop.js';
import { BAL, PATH_COL, PATH_KEY, VERSION } from '../config.js';

const $ = id => document.getElementById(id);
const DIFFS = ['easy', 'normal', 'hard'];
const DTXT = { easy: 'Mehr Kernenergie, günstigere Roboter. 30 Wellen.', normal: 'Der vorgesehene Einsatz. 40 Wellen, zwei Bosse … und mehr.', hard: 'Wenig Kernenergie, zähe Gegner, teure Roboter. 40 Wellen.' };
const validTiers = t => t.filter(v => v > 0).length <= 2 && t.filter(v => v > BAL.maxTiers[1]).length <= 1;

export class Menu {
  constructor(app) {
    this.app = app; this.el = $('menu'); this.scr = ''; this.map = MAP_IDS[0]; this.robot = ROBOT_IDS[0]; this.tiers = {}; for (const id of ROBOT_IDS) this.tiers[id] = [0, 0, 0]; this.enemy = null; this.drag = null;
    this.el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) this.act(b.dataset.a, b.dataset.v, b); });
    this.el.addEventListener('input', e => { const k = e.target.dataset.s; if (k) { app.save.set[k] = +e.target.value; app.applySettings(); app.save.write(); if (k === 'sfx') app.audio.play('click'); } });
    this.el.addEventListener('pointerdown', e => { const z = e.target.closest('.spinzone'); if (z) { this.drag = e.clientX; z.setPointerCapture(e.pointerId); } });
    this.el.addEventListener('pointermove', e => { if (this.drag === null) return; const d = (e.clientX - this.drag) * 0.012; this.drag = e.clientX; if (this.scr === 'hangar') app.menuScene.rotate(this.robot, d); else app.menuScene.rotateEnemy(d); });
    const end = () => this.drag = null; this.el.addEventListener('pointerup', end); this.el.addEventListener('pointercancel', end);
  }
  show() { this.el.classList.remove('hidden'); this.go(this.scr || 'home', true); }
  hide() { this.el.classList.add('hidden'); this.el.innerHTML = ''; }
  go(name, snap) {
    const old = this.el.firstElementChild, build = () => { this.scr = name; this.el.innerHTML = this['s_' + name](); this.cam(snap); this.after(); };
    if (old && !snap) { old.classList.add('out'); setTimeout(build, 170); } else build();
  }
  cam(snap) {
    const st = this.app.stage, ms = this.app.menuScene, port = st.h > st.w, s = this.scr;
    if (s !== 'codex') ms.showEnemy(null);
    if (s === 'hangar') { const x = ms.bots.find(b => b.id === this.robot).x; port ? st.menuCam([x, 3.4, 9.5], [x, -0.3, 0], snap) : st.menuCam([x - 1.5, 2.5, 8.2], [x - 1.5, 1.45, 0], snap); }
    else if (s === 'codex') port ? st.menuCam([9.5, 3.2, 7.5], [9.5, -0.3, -1], snap) : st.menuCam([9.5, 2.3, 6.6], [9.5, 1.25, -1], snap);
    else if (s === 'play' || s === 'workshop') st.menuCam([0, 9, 21], [0, 3, 0], snap);
    else port ? st.menuCam([0, 4.5, 24], [0, -2.2, 0], snap) : st.menuCam([-2.6, 3.1, 13.6], [-2.6, 1.7, 0], snap);
  }
  after() { if (this.scr === 'play') for (const c of this.el.querySelectorAll('canvas[data-m]')) this.thumb(c, c.dataset.m); }
  refresh() { const sc = this.el.querySelector('.scroll'), y = sc ? sc.scrollTop : 0; this.el.innerHTML = this['s_' + this.scr](); this.el.firstElementChild.style.animation = 'none'; this.after(); const s2 = this.el.querySelector('.scroll'); if (s2) s2.scrollTop = y; }

  // ───────── Seiten ─────────
  s_home() {
    const sv = this.app.save, run = sv.d.run;
    return `<div class="scr home"><div class="logo"><span>MECHA</span><b>BLAST</b><small>TOWER DEFENSE</small></div>
      <nav><button class="btn pri" data-a="go" data-v="play">Spielen</button>
      ${run ? `<button class="btn" data-a="resume">Fortsetzen<small>${MAPS[run.map].name} · Welle ${run.wave}</small></button>` : ''}
      <button class="btn" data-a="go" data-v="workshop">Werkstatt<small class="shd">◆ ${sv.d.shards}</small></button><button class="btn" data-a="go" data-v="hangar">Roboter</button><button class="btn" data-a="go" data-v="codex">Codex</button><button class="btn" data-a="go" data-v="settings">Einstellungen</button></nav>
      <div class="foot"><span class="medals">Auszeichnungen <b>${sv.medals()}</b> / ${MAP_IDS.length * 3}</span><span>v${VERSION}</span></div></div>`;
  }
  s_play() {
    const sv = this.app.save, m = sv.d.maps[this.map];
    return `<div class="scr sub"><header><button class="btn sm" data-a="go" data-v="home">◀ Zurück</button><div><h2>Einsatz wählen</h2><p>Karte antippen, dann Modus wählen.</p></div></header>
      <div class="scroll" style="display:flex;flex-direction:column;gap:12px"><div class="maps">${MAP_IDS.map(id => { const M = MAPS[id], s = sv.d.maps[id]; return `<button class="mapc${id === this.map ? ' sel' : ''}" data-a="map" data-v="${id}"><canvas data-m="${id}" width="300" height="180"></canvas><div><h3>${M.name}</h3><p>${M.sub} – ${M.info}</p><span class="md">${DIFFS.map(d => `<i class="dot${s.medal[d] ? ' on' : ''}" style="color:${BAL.diff[d].col}" title="${BAL.diff[d].name}${s.medal[d] ? ' geschafft' : ''}"></i>`).join('')}</span></div></button>`; }).join('')}</div>
      <div class="diffs">${DIFFS.map(d => `<button class="btn${d === 'normal' ? ' pri' : ''}" data-a="start" data-v="${d}"><span>${BAL.diff[d].name}</span><small>${DTXT[d]}${m.best[d] ? ` Rekord: Welle ${m.best[d]}.` : ''}</small></button>`).join('')}</div></div></div>`;
  }
  s_hangar() {
    const id = this.robot, R = ROBOTS[id], t = this.tiers[id], st = buildStats(id, t);
    const paths = R.paths.map((path, p) => {
      const pips = [1, 2, 3, 4, 5].map(k => { const n = t.slice(); n[p] = k; return `<button class="${k <= t[p] ? 'on' : ''}${validTiers(n) ? '' : ' no'}" data-a="tier" data-v="${p}:${k}" data-quiet="1" title="${path.ups[k - 1].n}">${k}</button>`; }).join('');
      const u = t[p] ? path.ups[t[p] - 1] : null;
      return `<div class="card hpath" style="--pc:${PATH_COL[p]}"><h4 style="color:${PATH_COL[p]}"><span>Pfad ${PATH_KEY[p]} · ${path.name}</span><span>${t[p]}/5</span></h4><div class="pips">${pips}</div><p>${u ? `<b>${u.n}:</b> ${u.d}` : `Stufe antippen, um den Ausbau am Modell zu sehen. Erste Stufe: <b>${path.ups[0].n}</b>.`}</p></div>`;
    }).join('');
    return `<div class="scr sub hangar"><header><button class="btn sm" data-a="go" data-v="home">◀ Zurück</button><div class="tabs">${ROBOT_IDS.map(r => `<button class="btn sm${r === id ? ' on' : ''}" data-a="robot" data-v="${r}">${ROBOTS[r].name}</button>`).join('')}</div></header>
      <div class="cols"><div class="hgl scroll"><div class="card info"><em>${R.cls} · ${R.cost} Schrott</em><h3 style="color:${R.col}">${R.name}</h3><p style="margin:4px 0 0;font-size:12px;color:var(--dim)">${R.blurb}</p>
      ${st.abilities.length ? `<p style="margin:6px 0 0;font-size:12px">${st.abilities.map(a => `${ABILITIES[a].icon} <b>${ABILITIES[a].name}</b> – ${ABILITIES[a].desc}`).join('<br>')}</p>` : ''}</div>${paths}
      <button class="btn sm" data-a="tier0">Ausbau zurücksetzen</button></div><div class="spinzone">◀ ziehen zum Drehen ▶</div></div></div>`;
  }
  s_workshop() {
    const d = this.app.save.d, own = d.perks, all = PERK_IDS.reduce((a, k) => a + perkMax(k), 0), n = PERK_IDS.reduce((a, k) => a + (own[k] || 0), 0);
    return `<div class="scr sub"><header><button class="btn sm" data-a="go" data-v="home">◀ Zurück</button><div><h2>Werkstatt</h2><p>Gilt dauerhaft ab dem nächsten Einsatz. ${n} von ${all} gebaut.</p></div><b class="wallet shd">◆ ${d.shards}</b></header>
      <div class="scroll wsl"><p class="wsi">Kernsplitter ◆ gibt es für jede geschaffte Welle, für Bosse und für jede erste Auszeichnung. Schwerer = mehr.</p><div class="wsg">${PERK_IDS.map(id => {
        const P = PERKS[id], k = own[id] || 0, mx = perkMax(id), c = perkCost(id, k), full = k >= mx, ok = !full && d.shards >= c;
        return `<div class="card perk${full ? ' full' : ''}"><i>${P.icon}\uFE0E</i><div><h3>${P.name}</h3><span class="lv">${Array.from({ length: mx }, (_, i) => `<u class="${i < k ? 'on' : ''}"></u>`).join('')}</span><p>${k && !full ? `<s>${P.d(k)}</s> ➜ ` : ''}${P.d(Math.min(mx, k + 1))}</p></div><button class="btn sm${ok ? ' pri' : ''}" data-a="perk" data-v="${id}" data-quiet="1"${full ? ' disabled' : ''}>${full ? 'Max' : '◆ ' + c}</button></div>`; }).join('')}</div></div></div>`;
  }
  s_codex() {
    const seen = this.app.save.d.seen, th = this.app.thumbs.enemy, e = this.enemy && seen[this.enemy] ? ENEMIES[this.enemy] : null, n = ENEMY_IDS.filter(k => seen[k]).length;
    const tr = e ? [e.armor && 'gepanzert', e.stealth && 'getarnt', e.fly && 'fliegt', e.heal && 'repariert', e.jam && 'stört Roboter', e.shield && 'Schild', e.spawn && 'setzt Gegner aus', e.split && 'zerfällt', e.boss && 'mehrere Phasen'].filter(Boolean) : [];
    return `<div class="scr sub codex"><header><button class="btn sm" data-a="go" data-v="home">◀ Zurück</button><div><h2>Codex</h2><p>${n} von ${ENEMY_IDS.length} Einheiten der Schrott-Legion gesichtet.</p></div></header>
      <div class="cols"><div class="cgrid scroll">${ENEMY_IDS.map(k => seen[k] ? `<button class="ccell${k === this.enemy ? ' sel' : ''}" data-a="enemy" data-v="${k}" style="background-image:url(${th[k]})">${ENEMIES[k].name}</button>` : `<button class="ccell lock" data-a="enemy" data-v="${k}" title="Noch nicht gesichtet">?</button>`).join('')}</div>
      <div class="spinzone">${e ? '◀ ziehen zum Drehen ▶' : ''}</div>
      <div class="card cinfo">${e ? `<h3 style="color:${e.boss ? 'var(--bad)' : 'var(--txt)'}">${e.name}</h3><dl><dt>Struktur</dt><dd>${e.hp}</dd><dt>Tempo</dt><dd>${e.speed.toFixed(1)}</dd><dt>Panzerung</dt><dd>${e.armor || 0}</dd><dt>Beute</dt><dd>${e.reward} Schrott</dd><dt>Kernschaden</dt><dd>${e.leak > 999 ? 'vernichtend' : e.leak}</dd>${tr.length ? `<dt>Merkmale</dt><dd>${tr.join(', ')}</dd>` : ''}</dl><p style="margin:0;font-size:12px;color:var(--dim)">${e.info}</p>` : `<h3>${this.enemy ? 'Unbekannt' : 'Gegner wählen'}</h3><p style="margin:6px 0 0;font-size:12px;color:var(--dim)">${this.enemy ? 'Diese Einheit ist dir im Einsatz noch nicht begegnet.' : 'Gesichtete Einheiten erscheinen hier mit Modell und Werten.'}</p>`}</div></div></div>`;
  }
  s_settings() {
    const s = this.app.save.set, seg = (k, opts) => `<span class="seg">${opts.map(o => `<button class="btn sm${s[k] === o[0] ? ' on' : ''}" data-a="set" data-v="${k}:${o[0]}">${o[1]}</button>`).join('')}</span>`;
    return `<div class="scr sub"><header><button class="btn sm" data-a="go" data-v="home">◀ Zurück</button><div><h2>Einstellungen</h2></div></header>
      <div class="card set scroll"><label>Effekte <input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-s="sfx"></label><label>Musik <input type="range" min="0" max="1" step="0.05" value="${s.music}" data-s="music"></label>
      <label>Grafik ${seg('quality', [['auto', 'Auto'], [0, 'Niedrig'], [1, 'Mittel'], [2, 'Hoch']])}</label><label>Partikel ${seg('fx', [[0.5, 'Wenig'], [1, 'Normal'], [1.5, 'Viel']])}</label>
      <label>Spielstand <button class="btn sm warn" data-a="wipe">Löschen …</button></label>
      <p style="margin:0;font-size:11px;color:var(--dim)">Tasten: Leertaste = Welle/Tempo · 1–3 = Roboter wählen · Y/X/C = Pfad A/B/C kaufen · T = Zielwahl · Entf = Verkaufen · P = Pause · Esc = Abbrechen</p></div></div>`;
  }

  // ───────── Aktionen ─────────
  act(a, v, b) {
    const app = this.app, sv = app.save;
    if (a === 'go') this.go(v);
    else if (a === 'resume') app.startGame(null, null, sv.d.run);
    else if (a === 'map') { this.map = v; this.refresh(); }
    else if (a === 'start') {
      const run = sv.d.run;
      if (run && run.wave > 0) { this.pending = v; app.hud.modal(`<h2>Neuer Einsatz?</h2><p>Der gespeicherte Einsatz (${MAPS[run.map].name}, Welle ${run.wave}) wird dabei überschrieben.</p><button class="btn pri" data-a="m_start">Neu starten</button><button class="btn" data-a="m_close">Abbrechen</button>`); }
      else app.startGame(this.map, v);
    }
    else if (a === 'robot') { this.robot = v; this.refresh(); this.cam(); }
    else if (a === 'tier') {
      const [p, k] = v.split(':').map(Number), t = this.tiers[this.robot]; t[p] = t[p] === k ? k - 1 : k;
      app.menuScene.setTiers(this.robot, t); app.audio.play(t[p] >= k ? 'upgrade' : 'back', { tier: k }); this.refresh();
    }
    else if (a === 'tier0') { this.tiers[this.robot] = [0, 0, 0]; app.menuScene.setTiers(this.robot, [0, 0, 0]); this.refresh(); }
    else if (a === 'perk') {
      if (sv.buyPerk(v)) { app.audio.play('upgrade', { tier: sv.d.perks[v] }); this.refresh(); const q = this.el.querySelector(`[data-v="${v}"]`); if (q) q.closest('.perk').classList.add('new'); }
      else { app.audio.play('deny'); b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); }
    }
    else if (a === 'enemy') { this.enemy = v; app.menuScene.showEnemy(sv.d.seen[v] ? v : null); this.refresh(); }
    else if (a === 'set') { const [k, val] = v.split(':'); sv.set[k] = val === 'auto' ? 'auto' : +val; sv.write(); app.applySettings(); this.refresh(); }
    else if (a === 'wipe') app.hud.modal(`<h2>Spielstand löschen?</h2><p>Auszeichnungen, Rekorde, Codex, Werkstatt, Kernsplitter und der laufende Einsatz gehen verloren. Die Einstellungen bleiben.</p><button class="btn warn" data-a="m_wipe">Ja, löschen</button><button class="btn pri" data-a="m_close">Abbrechen</button>`);
  }
  modalAct(a) {
    const app = this.app; app.hud.closeModal();
    if (a === 'm_start') app.startGame(this.map, this.pending);
    else if (a === 'm_wipe') { app.save.reset(); this.enemy = null; this.refresh(); }
  }

  // Kartenbild für die Einsatzwahl (2D, aus denselben Daten wie die 3D-Karte)
  thumb(cv, id) {
    const M = MAPS[id], T = M.theme, g = cv.getContext('2d'), W = cv.width, H = cv.height, sx = W / MAP_W, sy = H / MAP_H, X = x => (x + MAP_W / 2) * sx, Y = y => (y + MAP_H / 2) * sy;
    g.fillStyle = T.ground; g.fillRect(0, 0, W, H);
    g.fillStyle = T.ground2; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % W, (i * 53) % H, 14, 9);
    for (const b of M.blocks) { g.fillStyle = b.kind === 'water' ? '#1d6fb0' : b.kind === 'lava' ? '#e8601a' : '#0e1428'; g.fillRect(X(b.x), Y(b.y), b.w * sx, b.h * sy); }
    for (const r of M.rocks) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(X(r.x), Y(r.y), r.r * sx, 0, 7); g.fill(); }
    const p = buildPath(M.path); g.lineJoin = g.lineCap = 'round';
    const line = (col, wd) => { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); for (let i = 0; i < p.n; i += 3) g.lineTo(X(p.xs[i]), Y(p.ys[i])); g.lineTo(X(p.xs[p.n - 1]), Y(p.ys[p.n - 1])); g.stroke(); };
    line(T.edge, BAL.pathHalf * 2 * sx + 3); line(T.path, BAL.pathHalf * 2 * sx);
  }
}

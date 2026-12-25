// Steuerung: verbindet Simulation (js/sim), Ansicht (js/render), Bedienung (js/ui), Ton und Spielstand.
import * as THREE from 'three';
import { VERSION, HZ, BAL } from './config.js';
import { World } from './sim/world.js';
import { TOWERS, TOWER_IDS, stats } from './data/towers.js';
import { View } from './render/view.js';
import { Hud } from './ui/hud.js';
import { Tips } from './ui/tips.js';
import { Audio } from './audio.js';
import { save } from './save.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), H = 1 / HZ, root = document.documentElement;

class App {
  constructor() { this.set = save.set; this.audio = new Audio(this.set); this.scr = 'title'; this.speed = 1; this.auto = false; this.autoT = 0; this.acc = 0; this.paused = false; this.modal = false; this.w = null; this.place = null; this.drag = null; this.ql = 0; this.F = []; this.late = []; }
  async boot() {
    const safe = Q.get('safe'); if (safe) safe.split(',').forEach((v, i) => root.style.setProperty(['--sl', '--sr', '--sb', '--st'][i], v + 'px'));
    $('#ver').textContent = 'v' + VERSION; let view; try { const tex = await new THREE.TextureLoader().loadAsync('assets/gels.png'); view = this.view = new View($('#gl'), tex); } catch (e) { console.error(e); this.hud = { dialog: Hud.prototype.dialog, app: this }; this.hud.dialog('<h2>Grafik nicht verfügbar</h2><p>Dein Browser stellt gerade keine 3D-Grafik bereit. Lade die Seite neu oder starte das iPhone neu.</p><div class="pair"><button class="y" data-a="y">Neu laden</button></div>', { y: () => location.reload() }); return; }
    this.basePr = view.st.pr; this.hud = new Hud(this); this.tips = new Tips(this); this.layout(); this.bind(); this.titleLook(); $('#fps').classList.toggle('off', !this.set.fps); let last = performance.now(); const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!this.manual) this.frame(dt); }; requestAnimationFrame(loop);
    if ('serviceWorker' in navigator && !Q.has('nosw')) { navigator.serviceWorker.register('sw.js').then(r => { r.update().catch(() => {}); }).catch(() => {}); navigator.serviceWorker.ready.then(() => caches.match('js/main.js')).then(r => { if (r) { this.offline = true; $('#ver').textContent = `v${VERSION} · Offline bereit`; } }).catch(() => {}); const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && this.scr === 'title' && !this.re) { this.re = 1; location.reload(); } }); }
    this.ready = true;
  }
  size() { let w = innerWidth, h = innerHeight; if ((navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) && screen.width) { const l = typeof window.orientation === 'number' ? Math.abs(window.orientation) === 90 : w > h, a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height); [w, h] = l ? [a, b] : [b, a]; } return [w, h]; }
  layout() {
    const [W, Hh] = this.size(); this.W = W; this.H = Hh; root.style.setProperty('--appW', W + 'px'); root.style.setProperty('--appH', Hh + 'px'); const port = Hh > W; $('#app').classList.toggle('port', port); if (port) { this.cancelPlace(); if (this.scr === 'game' && !this.modal) this.pause(); if (this.view.st.W) return; }
    const p = document.createElement('div'); p.style.cssText = 'position:absolute;visibility:hidden;padding:var(--st) var(--sr) var(--sb) var(--sl)'; $('#app').append(p); const c = getComputedStyle(p), [st, sr, sb, sl] = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(c['padding' + k]) || 0); p.remove();
    const cmp = Hh - sb - st < 398 || W - sl - sr < 720; $('#app').classList.toggle('cmp', cmp); this.barW = cmp ? 72 : 86; this.safe = { sl, sr, sb, st }; this.view.fit(W, Hh, { l: sl, r: sr + this.barW, t: st + 48, b: sb }); const L = $('#cards'); L.classList.toggle('scr', L.scrollHeight > L.clientHeight + 2);
  }

  // ───── Bildschirme ─────
  titleLook() { const d = save.get(), b = $('#bPlay'); b.innerHTML = d ? `Fortsetzen<small>Runde ${d.round} von ${BAL.rounds}</small>` : 'Spielen'; $('#bNew').classList.toggle('off', !d); }
  begin(d) { this.w = d ? World.load(d) : new World(); this.auto = !!d?.auto; this.speed = d?.speed || 1; this.acc = this.autoT = 0; this.late.length = 0; this.first = this.w.round === 1; this.hud.close(); this.hud.v = {}; this.cancelPlace(); this.view.reset(this.w); this.hud.dialog(''); this.hud.auto(); this.hud.abils(); this.paused = false; this.audio.pause(false); this.scr = 'game'; $('#title').classList.add('off'); this.hud.show(true); this.layout(); this.view.arrows = this.w.phase === 'build' && this.w.round === 1; if (!d) this.store(); }
  fresh() { this.set.tips.zieh &&= 0; this.begin(null); }
  toTitle() { this.tips.stop(); this.hud.close(); this.cancelPlace(); this.hud.dialog(''); this.hud.show(false); this.scr = 'title'; this.w = null; this.paused = false; this.audio.pause(false); $('#title').classList.remove('off'); this.titleLook(); }
  pause() { if (this.scr !== 'game' || this.w.over() || (this.paused && this.modal)) return; this.cancelPlace(); this.paused = true; this.hud.pauseBox(); this.audio.pause(true); }
  resume() { this.hud.dialog(''); this.paused = false; this.audio.pause(false); this.audio.unlock(); }
  toggle(k) { this.set[k] = !this.set[k]; this.keepSet(); this.audio.vol(); $('#fps').classList.toggle('off', !this.set.fps); }
  keepSet() { save.keep(); }
  store() { const w = this.w; if (w.phase === 'fight') return; if (!save.put({ ...w.save(), auto: this.auto, speed: this.speed }) && !this.warned) { this.warned = 1; this.hud.toast('Speichern gerade nicht möglich', 3000); } }
  snd(n) { this.audio.play(n); }

  // ───── Befehle ─────
  cmd(c) { const r = this.w.do(c); this.flush(); if (r) this.store(); return r; }
  go() { const w = this.w; if (this.paused || w.over()) return; if (w.phase === 'build') { this.store(); if (w.do({ a: 'start' })) { this.acc = this.autoT = 0; this.view.arrows = false; this.flush(); } } else { this.speed = this.speed % 3 + 1; this.snd('tap'); } }
  setAuto(v) { this.auto = v; this.autoT = 0; this.hud.auto(); this.snd('tap'); this.hud.toast(v ? 'Runden starten automatisch' : 'Du startest jede Runde selbst'); this.store(); }
  buy(id, p) { const w = this.w, t = w.tower(id); if (!t || w.upBlock(t, p)) return; const d = w.upCost(t, p) - w.coins; if (d > 0) { this.snd('no'); this.hud.toast(`Es fehlen noch ${d} Münzen`); return; } this.cmd({ a: 'up', id, path: p, tier: t.tiers[p] }); }
  abil(id) { const w = this.w; if (this.paused) return; if ((w.cds[id] || 0) > 0) return this.snd('no'); if (!w.do({ a: 'abil', id })) { this.snd('no'); this.hud.toast('Kein Ziel'); } this.flush(); }
  select(id) { if (id) { this.hud.open(id); this.view.sel = id; this.snd('tap'); } else this.hud.close(); }

  // ───── Platzieren ─────
  arm(type) { const c = TOWERS[type].cost - this.w.coins; if (c > 0) { this.snd('no'); this.hud.shake(type); this.hud.toast(`Es fehlen noch ${c} Münzen`); return false; } this.select(0); this.place = { type }; this.hud.placing(type); this.snd('grab'); return true; }
  cancelPlace() { if (!this.place && !this.drag) return; this.place = null; this.drag = null; this.view.place = null; this.hud.placing(null); }
  ghost(px, py, lift) { const s = this.view.st, top = this.safe.st + 48, off = lift * Math.min(56, Math.max(0, (py - top) * .75)), [x, y] = s.toMap(px, py - off), p = this.w.snap(x, y), P = this.place; P.x = p ? p[0] : x; P.y = p ? p[1] : y; P.ok = !!p && this.w.coins >= TOWERS[P.type].cost; this.view.place = { type: P.type, x: P.x, y: P.y, ok: P.ok, R: this.R(P.type) }; }
  R(ty) { return (this.rs ||= {})[ty] ||= stats(ty, [0, 0, 0]).R; }
  drop() { const P = this.place; if (P?.ok && this.view.place && this.cmd({ a: 'build', type: P.type, x: P.x, y: P.y })) { this.cancelPlace(); this.view.arrows = false; return true; } return false; }

  bind() {
    const gl = $('#gl'), A = this; addEventListener('resize', () => { this.layout(); clearTimeout(this.rz); this.rz = setTimeout(() => this.layout(), 350); }); addEventListener('orientationchange', () => { this.cancelPlace(); setTimeout(() => this.layout(), 120); setTimeout(() => this.layout(), 600); }); visualViewport?.addEventListener('resize', () => this.layout());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.scr === 'game') this.pause(); this.audio.pause(true); } else if (this.scr === 'title') this.audio.pause(false); }); addEventListener('pagehide', () => { if (this.scr === 'game' && !this.w.over()) this.store(); });
    for (const ev of ['pointerdown', 'pointerup', 'touchend']) addEventListener(ev, () => { if (!this.paused) this.audio.unlock(); }, true); for (const ev of ['gesturestart', 'contextmenu', 'dblclick']) addEventListener(ev, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest('.scr, .rows, .dl')) e.preventDefault(); }, { passive: false });
    $('#bPlay').onclick = () => { this.audio.unlock(); this.snd('tap'); this.begin(save.get()); }; $('#bNew').onclick = () => this.hud.ask('Neue Partie?', 'Deine gespeicherte Partie wird ersetzt.', 'Neue Partie', () => this.begin(null), () => this.hud.dialog(''));
    // Karten: tippen = scharf stellen, ziehen = platzieren, senkrecht wischen = blättern (nur wenn nötig)
    $('#cards').addEventListener('pointerdown', e => { const c = e.target.closest('.card'); if (!c || this.paused) return; if (this.drag) return this.cancelPlace(); this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, type: c.dataset.t, card: 1 }; if (e.pointerType !== 'touch') e.preventDefault(); try { c.releasePointerCapture(e.pointerId); } catch { /* nicht gefangen */ } });
    addEventListener('pointermove', e => { const d = this.drag; if (!d || d.id !== e.pointerId) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (d.card && !d.on) { if (Math.hypot(dx, dy) < 8) return; if ($('#cards').classList.contains('scr') && Math.abs(dy) > Math.abs(dx)) { this.drag = null; return; } d.on = 1; if (!this.arm(d.type)) { this.drag = null; return; } } if (d.card || d.pl) { if (!d.on && Math.hypot(dx, dy) > 10) { d.on = 1; d.t0 = 0; } if (d.pl) d.lift = d.on ? Math.min(1, (d.lift || 0) + .12) : 0; this.ghost(e.clientX, e.clientY, d.card ? 1 : d.lift); } else if (Math.hypot(dx, dy) > 12) d.mv = 1; });
    addEventListener('pointerup', e => { const d = this.drag; if (!d || d.id !== e.pointerId) return; this.drag = null; if (d.card) { if (!d.on) { if (this.place?.type === d.type) this.cancelPlace(); else if (this.arm(d.type)) this.hud.toast('Tippe auf einen Platz auf der Wiese'); return; } if (e.clientX > this.W - this.safe.sr - this.barW || !this.drop()) { if (this.view.place && !this.place?.ok) this.snd('no'); this.cancelPlace(); } return; } if (d.pl) { if (!this.drop()) this.snd('no'); return; } if (!d.mv) this.tap(e.clientX, e.clientY); });
    addEventListener('pointercancel', e => { if (this.drag?.id === e.pointerId) { if (this.drag.on || this.drag.pl) this.cancelPlace(); this.drag = null; } });
    gl.addEventListener('pointerdown', e => { if (this.scr !== 'game' || this.paused || this.w.over()) return; if (this.drag) return this.cancelPlace(); this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (this.place) { this.drag.pl = 1; this.ghost(e.clientX, e.clientY, 0); } });
    gl.addEventListener('pointermove', e => { if (this.place && !this.drag && e.pointerType === 'mouse') this.ghost(e.clientX, e.clientY, 0); });
    gl.addEventListener('webglcontextlost', e => { e.preventDefault(); this.paused = true; this.hud.dialog('<h2>Grafik unterbrochen</h2><p>Das iPhone hat die Grafik angehalten. Du machst am Anfang dieser Runde weiter.</p><div class="pair"><button class="y" data-a="y">Weiterspielen</button></div>', { y: () => location.reload() }); });
    addEventListener('keydown', e => { if (this.scr !== 'game' || e.repeat) return; const k = e.key; if (k === 'Escape') { if (this.modal) { if (this.paused) this.resume(); } else if (this.place) this.cancelPlace(); else if (this.hud.tid) this.select(0); else this.pause(); } else if (!this.modal && k === ' ') { e.preventDefault(); this.go(); } else if (!this.modal && TOWER_IDS[k - 1]) this.arm(TOWER_IDS[k - 1]); });
  }
  tap(px, py) { const s = this.view.st; let b = 0, bv = 1e9; for (const t of this.w.towers) { const [fx, fy] = s.toPx(t.x, t.y), h = 46 * s.z; if (Math.abs(px - fx) <= Math.max(23, 27 * s.z) && py <= fy + 14 && py >= fy - Math.max(44, h * 1.15)) { const d = Math.hypot(px - fx, py - fy); if (d < bv) { bv = d; b = t.id; } } } if (b && b !== this.hud.tid) this.select(b); else this.select(0); }

  // ───── Ablauf ─────
  flush() { const w = this.w, E = w.ev; if (!E.length) return; for (let i = 0; i < E.length; i++) { const e = E[i]; this.view.on(e, w); this.sound(e); if (e.k === 'end') { this.hud.bonus(e.bonus); } else if (e.k === 'won' || e.k === 'lost') { this.over = e.k; } else if (e.k === 'leak') this.leaks = (this.leaks || 0) + e.n; } const end = E.some(e => e.k === 'end'), fin = this.over; E.length = 0; this.over = null; if (end || fin) { this.store(); this.autoT = 0; } if (fin) { this.select(0); this.cancelPlace(); this.tips.stop(); this.snd(fin === 'won' ? 'sieg' : 'verloren'); const W = this.w; this.late.push([fin === 'won' ? 1.6 : .9, () => { if (this.w === W && this.scr === 'game') this.hud.result(fin === 'won'); }]); } }
  sound(e) { const a = this.audio, k = e.k; if (k === 'hit') a.pop(e.c1 <= 0); else if (k === 'throw') a.play('wurf'), a.play('nuss'); else if (k === 'wave') a.play(e.hot && !e.t ? 'glut' : 'trommel'); else if (k === 'fire' || k === 'fires') a.play('glut'); else if (k === 'lob') a.play(e.rocket ? 'rakete' : 'wurf'); else if (k === 'boom') a.play(e.F > 80 ? 'gross' : 'boeller'); else if (k === 'ice' || k === 'rays') a.play('eis'); else if (k === 'frost') a.play('frost'); else if (k === 'shard') a.play('splitter'); else if (k === 'up') a.play(e.t.tiers[e.path] >= 5 ? 'big' : 'up'); else if (k === 'build' || k === 'sell' || k === 'start') a.play(k); else if (k === 'end') a.play('ende'); else if (k === 'leak') a.play('leck'); else if (k === 'abil') a.play(e.id); }
  frame(dt) {
    if (this.scr !== 'game') { this.audio.tick(this.scr === 'title', false); return; } const w = this.w, run = !this.paused; let sdt = 0; const t0 = performance.now();
    if (run) {
      if (w.phase === 'fight') { this.acc += dt * this.speed; sdt = dt * this.speed; let n = 0; while (this.acc >= H - 1e-9 && w.phase === 'fight' && n++ < 24) { w.step(); this.acc -= H; if (w.ev.length) this.flush(); } if (w.phase !== 'fight') this.acc = 0; }
      else if (w.phase === 'build' && this.auto && w.round > 1 && !this.hud.tid && !this.place && !this.modal) { this.autoT += dt; if (this.autoT >= 1.5) this.go(); }
      for (let i = this.late.length - 1; i >= 0; i--) if ((this.late[i][0] -= dt) <= 0) this.late.splice(i, 1)[0][1](); this.tips.tick(dt);
    }
    const t1 = performance.now(); if (this.modal && this.paused && this.still) return; this.still = this.modal && this.paused; this.view.frame(w, run ? dt : 0, sdt, w.phase === 'fight' ? Math.min(1, this.acc / H) : 0); this.hud.sync(); this.audio.tick(run, w.phase === 'fight'); if (run) this.quality(dt, t1 - t0);
  }
  // Bildrate messen, bei Bedarf Aufwand senken und später wieder anheben
  quality(dt, sim) {
    const F = this.F, V = this.view; F.push(dt); if (F.length > 240) F.shift(); this.qt = (this.qt || 0) + dt; this.st = Math.max(this.st || 0, sim); this.qn = (this.qn || 0) + 1; if (this.qt < 2) return; const f = this.qn / this.qt; this.qt = this.qn = 0; const L = this.ql; if (f < 35) { this.up = 0; if (L < 4) { this.ql = L < 0 ? 0 : L + 1; this.noHi = this.noHi || L < 0; } } else if (f > 50) { if ((this.up = (this.up || 0) + 1) >= 4 && L > (this.noHi ? 0 : -1) && f > (L ? 50 : 57)) { this.ql = L - 1; this.up = 0; } } else this.up = 0; if (this.ql !== L) this.applyQ();
    if (this.set.fps) { const s = [...F].sort((a, b) => a - b), i = V.st.r.info.render; $('#fps').textContent = `${f.toFixed(0)} Bilder/s · 95 %: ${(s[s.length * .95 | 0] * 1000).toFixed(0)} ms\n${this.w.gels.length} Gelees · ${i.calls} Aufrufe · ${(i.triangles / 1000).toFixed(0)}k\nRechnen ${this.st.toFixed(1)} ms · Stufe ${this.ql} · ${V.st.pr.toFixed(2)}×`; } this.st = 0;
  }
  applyQ() { const V = this.view, q = this.ql; V.st.deco = q < 1; V.maxDrops = q < 2 ? 80 : 32; const pr = q < 0 ? Math.min(2, devicePixelRatio || 1) : q < 3 ? this.basePr : q < 4 ? Math.min(1.25, this.basePr) : 1; if (pr !== V.st.pr) { V.st.pr = pr; this.layout(); } }
}
const app = new App(); window.JPD = { app, save, BAL, World, step(s, dt = 1 / 60) { const S = app.view.st; for (let t = 0; t < s; t += dt) { S.skip = t + dt < s; app.frame(dt); } S.skip = false; } /* Test: Zwischenbilder rechnen, nur das letzte zeichnen */ }; app.boot();

// Start und Spiel-Controller: verbindet Simulation, 3D-Ansicht, Ton, Menü und HUD.
import { waveShards } from './data/workshop.js';
import { waveDef } from './data/waves.js';
import { ENEMIES } from './data/enemies.js';
import { Stage } from './render/stage.js';
import { MenuScene, Preview } from './render/showcase.js';
import { GameView } from './render/view.js';
import { Audio } from './audio/audio.js';
import { loadParts, useEnv } from './render/build.js';
import { World } from './sim/world.js';
import { Save } from './save.js';
import { Hud } from './ui/hud.js';
import { Menu } from './ui/menu.js';
import { BAL, VERSION } from './config.js';
import { ROBOT_IDS } from './data/robots.js';
import { ENEMY_IDS } from './data/enemies.js';

const $ = id => document.getElementById(id);
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
const app = { game: null, thumbs: { robot: {}, enemy: {} } };

async function boot() {
  const step = async (p, t) => { $('bootFill').style.width = p + '%'; $('bootTxt').textContent = t; await nextFrame(); };
  await step(10, 'Hangar wird hochgefahren …');
  app.save = new Save(); app.audio = new Audio(); app.stage = new Stage($('gl'));
  await step(20, 'Bauteile werden geliefert …');
  await loadParts('assets/parts.bin'); const env = useEnv(app.stage.renderer);
  await step(30, 'Roboter werden montiert …');
  app.menuScene = new MenuScene(); app.menuScene.scene.environment = env;
  await step(50, 'Sensorbilder werden erstellt …');
  const snap = new Preview(192);
  for (const id of ROBOT_IDS) app.thumbs.robot[id] = snap.snap('robot', id);
  await step(70, 'Schrott-Legion wird katalogisiert …');
  for (const id of ENEMY_IDS) app.thumbs.enemy[id] = snap.snap('enemy', id);
  snap.clear(); snap.ren.dispose(); snap.ren.forceContextLoss();
  await step(90, 'Systeme bereit.');
  app.pv = new Preview(224);
  app.hud = new Hud(app); app.menu = new Menu(app);
  app.applySettings(); app.menu.show();
  wire();
  last = performance.now(); requestAnimationFrame(frame);
  await step(100, 'Systeme bereit.');
  $('boot').classList.add('out'); setTimeout(() => $('boot').remove(), 600);
}

// ───────── Einsatz ─────────
app.applySettings = () => {
  const s = app.save.set, st = app.stage; app.audio.setVol(s.sfx, s.music);
  st.autoQ = s.quality === 'auto'; if (!st.autoQ && st.quality !== s.quality) { st.quality = s.quality; st.resize(); }
  if (app.game) { app.game.view.fx.level = s.fx; app.game.view.onResize(); }
};
app.startGame = (map, diff, run) => {
  if (app.game) endGame();
  const world = run ? World.fromJSON(run) : new World({ map, diff, seed: Date.now() % 2147483000 + 1, perks: app.save.d.perks });
  app.menu.hide(); app.stage.setMode('game');
  const view = new GameView(app.stage, world, app.audio, { fxLevel: app.save.set.fx });
  const g = app.game = { world, view, stage: app.stage, speed: 1, paused: false, auto: !!app.save.set.auto, acc: 0, autoT: 0 };
  app.hud.open(g); relayout();
  if (!run) { app.save.d.games++; app.save.setRun(world.toJSON()); }
  app.audio.play('wave'); app.audio.music('battle');
  app.hud.banner(world.map.name.toUpperCase(), ''); if (!world.wave) app.hud.hint('Roboter aus der Leiste aufs Feld ziehen, dann START', 6000);
};
// Zwischen den Wellen auch Käufe sichern (nicht nur den Stand vom Wellenende)
const keep = () => { const g = app.game; if (g && !g.world.waveActive && !g.world.over) app.save.setRun(g.world.toJSON()); };
function endGame() { const g = app.game; if (!g) return; app.game = null; app.hud.close(); g.view.dispose(); }
app.quit = () => { keep(); endGame(); app.stage.setMode('menu'); app.menu.scr = 'home'; app.menu.show(); app.audio.music('menu'); };
app.restart = () => { const w = app.game.world; app.startGame(w.mapId, w.diffId); };
app.pause = () => { const g = app.game; if (!g || g.paused || g.world.over) return; g.paused = true; app.hud.cancel(); app.hud.pauseDlg(); };
app.resume = () => { const g = app.game; if (!g) return; g.paused = false; app.hud.closeModal(); };
app.go = () => { const g = app.game; if (!g || g.paused) return; const w = g.world; if (!w.waveActive) { keep(); if (!w.startWave()) app.audio.play('deny'); } else { g.speed = g.speed % 3 + 1; app.audio.play('click'); } };
app.setAuto = b => { app.game.auto = b; app.save.set.auto = b; app.save.write(); app.hud.hint(b ? 'Auto-Start an: Wellen folgen von selbst' : 'Auto-Start aus'); };
app.freeplay = () => { const g = app.game; g.world.continueFree(); g.paused = false; app.hud.ended = false; app.hud.closeModal(); app.audio.music('battle'); app.hud.banner('ENDLOSMODUS', 'warn'); };

function flush(g) {
  const w = g.world; if (!w.ev.length) return; const evs = w.ev; w.ev = [];
  for (const e of evs) {
    if (e.t === 'waveEnd') { app.save.earn(waveShards(w.diffId, waveDef(e.n).some(q => ENEMIES[q.type].boss)), g); app.save.see(w.seen); app.save.record(w.mapId, w.diffId, e.n, false); app.save.setRun(w.toJSON()); g.autoT = 1.6; app.audio.music('battle'); }
    else if (e.t === 'wave') { if (e.boss) app.audio.music('boss'); }
    else if (e.t === 'win') { app.save.record(w.mapId, w.diffId, w.wave, true, g); app.save.setRun(null); }
    else if (e.t === 'lose') { app.save.see(w.seen); app.save.record(w.mapId, w.diffId, Math.max(0, w.wave - 1), false); app.save.setRun(null); }
  }
  g.view.events(evs); app.hud.events(evs);
}

let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const rdt = Math.min(0.1, Math.max(0.001, (now - last) / 1000)); last = now;
  const g = app.game, st = app.stage;
  if (!g) { app.menuScene.update(rdt); st.update(rdt); st.render(app.menuScene.scene, rdt); return; }
  const w = g.world; let dt = 0;
  if (!g.paused) {
    g.acc += rdt * g.speed; let n = 0;
    while (g.acc >= BAL.dt && n < 14) { w.step(BAL.dt); g.acc -= BAL.dt; n++; flush(g); }
    if (n === 14) g.acc = 0;
    dt = n * BAL.dt;
    if (g.auto && !w.waveActive && !w.over && w.wave > 0 && w.wave < w.maxWave) { g.autoT -= rdt; if (g.autoT <= 0) { g.autoT = 1.6; keep(); w.startWave(); } }
  }
  flush(g);
  if (app.game !== g) return;
  st.update(rdt); g.view.update(dt, rdt); g.view.render(rdt); app.hud.update(rdt);
}

function relayout() {
  const st = app.stage; st.resize();
  if (app.game) { st.setInsets(app.hud.insets()); app.game.view.onResize(); app.hud.sig = ''; } else if (app.menu && app.menu.scr) app.menu.cam(true);
}

function wire() {
  let rt = 0; const rl = () => { relayout(); clearTimeout(rt); rt = setTimeout(relayout, 350); }; // iPhone meldet die neue Größe verzögert
  addEventListener('resize', rl); addEventListener('orientationchange', rl); if (window.visualViewport) visualViewport.addEventListener('resize', rl);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { app.pause(); keep(); app.save.write(); } });
  addEventListener('pagehide', () => { keep(); app.save.write(); });
  // Ton: erste Berührung schaltet WebAudio frei; alle Schaltflächen klingen einheitlich
  const unlock = () => { app.audio.unlock(); if (!app.audio.want) app.audio.music(app.game ? 'battle' : 'menu'); };
  addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.dataset.quiet && !b.disabled) app.audio.play(b.dataset.a === 'go' && b.dataset.v === 'home' ? 'back' : 'click'); }, true);
  let hov = null; document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('button'); if (b && b !== hov) app.audio.play('hover'); hov = b; });
  addEventListener('keydown', e => {
    const g = app.game, h = app.hud; if (!g || e.repeat || e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (k === 'escape') { if (h.pl) { h.cancel(); app.audio.play('back'); } else if (h.sel) h.select(0); else if (g.paused && !g.world.over) app.resume(); else app.pause(); }
    else if (k === 'p') g.paused ? (!g.world.over && app.resume()) : app.pause();
    else if (g.paused) return;
    else if (k === ' ') { e.preventDefault(); app.go(); }
    else if ('1234'.includes(k) && ROBOT_IDS[+k - 1]) h.arm(ROBOT_IDS[+k - 1]);
    else if (h.sel && 'yxc'.includes(k)) h.buy('yxc'.indexOf(k));
    else if (h.sel && k === 't') h.panelAct('mode');
    else if (h.sel && (k === 'delete' || k === 'backspace')) h.panelAct('sell');
  });
  if (location.protocol === 'https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Testzugang (Playwright, Konsole)
window.MB = {
  app, VERSION, get game() { return app.game; }, get world() { return app.game && app.game.world; },
  start: (map = 'neon', diff = 'normal') => app.startGame(map, diff),
  step(sec) { const g = app.game; for (let i = 0, n = Math.round(sec / BAL.dt); i < n; i++) { g.world.step(BAL.dt); flush(g); } },
};
const fail = e => { const t = $('bootTxt'); if (t) { t.textContent = 'Fehler beim Start: ' + (e && e.message || e); t.style.color = '#ff5a4e'; } console.error(e); };
boot().catch(fail);

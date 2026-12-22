// Browser-Test (Playwright): node tools/e2e.cjs [Bildordner]
// Vorher: cd mechablast && python3 -m http.server 8060
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '', URL = process.env.MB_URL || 'http://localhost:8060/index.html';
let pass = 0, fail = 0; const errs = [];
const ok = (name, c, extra = '') => { if (c) { pass++; console.log('  ✓ ' + name); } else { fail++; console.log('  ✗ ' + name + ' ' + extra); } };
const shot = async (p, n) => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/${n}.png` }); } };

async function open(b, vp, touch) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: !!touch, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push('PAGE ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await p.goto(URL); await p.waitForFunction(() => window.MB && MB.app.menu && !document.getElementById('boot'), null, { timeout: 30000 });
  return p;
}
const at = (p, x, y) => p.evaluate(([x, y]) => { const o = {}; MB.app.stage.project(x, 0, y, o); return o; }, [x, y]);
const W = (p, f, a) => p.evaluate(f, a);
async function drag(p, sel, x, y) { const c = await p.locator(sel).boundingBox(), t = await at(p, x, y); await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down(); await p.mouse.move(c.x - 30, c.y + 20, { steps: 3 }); await p.mouse.move(t.x, t.y, { steps: 6 }); await p.waitForTimeout(60); await p.mouse.up(); }
// Layout: nichts ragt aus dem Bild, Leisten überlappen nicht, die Karte liegt vollständig im freien Bereich
const layout = p => p.evaluate(() => {
  const r = id => { const e = document.getElementById(id); return e && !e.classList.contains('hidden') ? e.getBoundingClientRect() : null; }, out = [], vw = innerWidth, vh = innerHeight;
  const top = r('top'), side = r('side'), panel = r('panel');
  for (const [n, b] of [['top', top], ['side', side], ['panel', panel], ['abil', r('abil')]]) if (b && (b.left < -1 || b.top < -1 || b.right > vw + 1 || b.bottom > vh + 1)) out.push(n + ' ragt aus dem Bild');
  const hit = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  if (hit(top, side)) out.push('Kopfleiste überlappt Roboterleiste'); if (hit(panel, side)) out.push('Upgrade-Fenster überlappt Roboterleiste'); if (hit(panel, top)) out.push('Upgrade-Fenster überlappt Kopfleiste');
  for (const e of document.querySelectorAll('#hud button, #hud .stat, #modal button, #menu button')) { if (!e.offsetParent) continue; const sc = e.closest('.scroll'); if (sc) { const v = sc.getBoundingClientRect(), q = e.getBoundingClientRect(); if (q.bottom > v.bottom || q.top < v.top) continue; } /* erst nach dem Scrollen sichtbar */ if (e.scrollWidth > e.clientWidth + 2 && !e.classList.contains('rc')) out.push('Text abgeschnitten: ' + (e.id || e.textContent.trim().slice(0, 20))); const b = e.getBoundingClientRect(); if (b.right > vw + 1 || b.bottom > vh + 1 || b.left < -1) out.push('Knopf außerhalb: ' + (e.id || e.textContent.trim().slice(0, 20))); }
  if (MB.game) { const I = MB.app.stage.insets, o = {}; for (const [x, y] of [[-20, -12], [20, -12], [-20, 12], [20, 12]]) { MB.app.stage.project(x, 0, y, o); if (o.x < I.l - 2 || o.x > vw - I.r + 2 || o.y < I.t - 2 || o.y > vh - I.b + 2) out.push(`Kartenecke ${x},${y} verdeckt (${Math.round(o.x)},${Math.round(o.y)})`); } }
  return out;
});

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const PART = process.env.PART || ''; let p; // PART=1 Menü bis Wellen, PART=3 Boss bis Großkampf, PART=2 Bildschirmgrößen (parallel startbar), leer = alles
  if (PART !== '2') {
  if (PART !== '3') {
  p = await open(b, { width: 1366, height: 768 });

  console.log('Hauptmenü');
  ok('Startseite mit Logo und fünf Knöpfen', await p.locator('.home nav .btn').count() === 5 && await p.locator('.home .logo').isVisible());
  await shot(p, '01-menu');
  await p.click('[data-v="hangar"]'); await p.waitForSelector('.hangar');
  await p.click('.hpath:nth-child(2) .pips button:nth-child(3)'); await p.waitForTimeout(100);
  ok('Hangar: Stufe 3 gewählt, Modell umgebaut', await W(p, () => MB.app.menu.tiers.flitz[0] === 3 && MB.app.menuScene.bots[0].model.tiers[0] === 3));
  await p.click('.hpath:nth-child(3) .pips button:nth-child(2)'); await p.waitForTimeout(100);
  ok('Hangar: Mehrpfad-Regel sperrt dritten Pfad', await p.locator('.hpath:nth-child(4) .pips button.no').count() === 5 && await p.locator('.hpath:nth-child(3) .pips button.no').count() === 3);
  await p.waitForTimeout(900); await shot(p, '02-hangar');
  await p.click('.tabs [data-v="bollwerk"]'); await p.waitForTimeout(100); ok('Hangar: Roboter wechseln', await W(p, () => MB.app.menu.robot === 'bollwerk'));
  await p.click('.hangar header [data-v="home"]'); await p.waitForSelector('.home');
  await p.click('[data-v="codex"]'); await p.waitForSelector('.codex'); ok('Codex: 12 Felder, anfangs gesperrt', await p.locator('.ccell').count() === 12 && await p.locator('.ccell.lock').count() === 12);
  await p.click('.ccell >> nth=0'); await p.waitForTimeout(80); ok('Codex: unbekannte Einheit zeigt Hinweis', (await p.locator('.cinfo').textContent()).includes('Unbekannt'));
  await p.click('.codex header [data-v="home"]'); await p.waitForSelector('.home');
  await p.click('[data-v="settings"]'); await p.waitForSelector('.set'); await p.click('[data-v="fx:1.5"]'); await p.waitForTimeout(50);
  ok('Einstellungen werden gespeichert', await W(p, () => JSON.parse(localStorage.getItem('mechablast.save')).set.fx === 1.5)); await p.click('[data-v="fx:1"]');
  await p.click('.sub header [data-v="home"]'); await p.waitForSelector('.home');
  await p.click('[data-v="play"]'); await p.waitForSelector('.maps'); await p.waitForTimeout(250); await shot(p, '03-einsatz');
  ok('Einsatzwahl: 3 Karten, 3 Modi', await p.locator('.mapc').count() === 3 && await p.locator('.diffs .btn').count() === 3);
  await p.click('.mapc[data-v="forge"]'); await p.waitForTimeout(60); ok('Karte wählbar', await p.locator('.mapc.sel[data-v="forge"]').count() === 1);
  ok('Menü-Layout', (await layout(p)).length === 0, JSON.stringify(await layout(p)));
  await p.click('.mapc[data-v="neon"]'); await p.waitForTimeout(60); await p.click('.diffs [data-v="normal"]');
  await p.waitForFunction(() => MB.game); await p.waitForTimeout(400);

  console.log('Platzieren');
  ok('Einsatz gestartet: Neonhafen, 650 Schrott, 100 Kernenergie', await W(p, () => MB.world.mapId === 'neon' && MB.world.coins === 650 && MB.world.lives === 100));
  ok('HUD-Layout (1366×768)', (await layout(p)).length === 0, JSON.stringify(await layout(p)));
  { const c = await p.locator('.rc[data-r="flitz"]').boundingBox(), t = await at(p, -8, -3), bad = await at(p, -12, 0);
    await p.mouse.move(c.x + 40, c.y + 40); await p.mouse.down(); await p.mouse.move(bad.x, bad.y, { steps: 8 }); await p.waitForTimeout(80);
    ok('Ziehen: Vorschau auf dem Weg ist rot', await W(p, () => MB.game.view.ghost && MB.game.view.ghost.ok === false)); await shot(p, '04-ziehen-rot');
    await p.mouse.move(t.x, t.y, { steps: 6 }); await p.waitForTimeout(80);
    ok('Ziehen: Vorschau auf freiem Feld ist grün, Reichweite sichtbar', await W(p, () => MB.game.view.ghost.ok === true && MB.game.view.range.visible)); await shot(p, '05-ziehen-gruen');
    await p.mouse.up(); await p.waitForTimeout(100); }
  ok('Loslassen setzt den Roboter und zieht Schrott ab', await W(p, () => MB.world.towers.length === 1 && MB.world.coins === 430 && !MB.game.view.ghost));
  await drag(p, '.rc[data-r="flitz"]', -2, -1);
  ok('Ungültiger Platz: nichts gebaut, Vorschau bleibt rot liegen, Hinweis', await W(p, () => MB.world.towers.length === 1 && MB.app.hud.pl && MB.app.hud.pl.src === 'arm' && !document.getElementById('hint').classList.contains('hidden')));
  await p.keyboard.press('Escape'); ok('Esc bricht ab', await W(p, () => !MB.app.hud.pl && !MB.game.view.ghost));
  { const c = await p.locator('.rc[data-r="flitz"]').boundingBox(); await p.mouse.move(c.x + 40, c.y + 40); await p.mouse.down(); await p.mouse.move(c.x - 200, c.y + 60, { steps: 4 }); await p.mouse.move(c.x + 40, c.y + 300, { steps: 4 }); await p.mouse.up(); }
  ok('Über der Leiste losgelassen = abgebrochen', await W(p, () => MB.world.towers.length === 1 && !MB.app.hud.pl));
  await p.click('.rc[data-r="flitz"]'); ok('Antippen nimmt den Roboter in die Hand', await W(p, () => MB.app.hud.pl && MB.app.hud.pl.src === 'arm'));
  { const t = await at(p, -5, 0.5); await p.mouse.click(t.x, t.y); await p.waitForTimeout(80); }
  ok('Tipp aufs Feld setzt ihn', await W(p, () => MB.world.towers.length === 2 && MB.world.coins === 210));
  await p.click('.rc[data-r="bollwerk"]'); ok('Zu teuer: Karte gesperrt, nichts in der Hand', await W(p, () => !MB.app.hud.pl && document.querySelector('.rc[data-r="bollwerk"]').classList.contains('poor')));

  console.log('Upgrade-Fenster');
  { const t = await at(p, -8, -3); await p.mouse.click(t.x, t.y); await p.waitForTimeout(350); }
  ok('Roboter antippen öffnet das Fenster', await p.locator('#panel').isVisible() && await W(p, () => MB.app.hud.sel === MB.world.towers[0].id));
  await W(p, () => Promise.all(document.getElementById('panel').getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished))); // erst messen, wenn es steht
  { const l = await layout(p); ok('Fenster-Layout', l.length === 0, JSON.stringify(l)); }
  ok('Fenster zeigt Name, 3 Pfade, Vorschau, Zielwahl, Verkaufen', await W(p, () => { const e = document.getElementById('panel'); return e.querySelectorAll('.up').length === 3 && !!e.querySelector('.pvbox canvas') && !!e.querySelector('[data-a=mode]') && !!e.querySelector('[data-a=sell]') && e.textContent.includes('FLITZ'); }));
  await p.click('#panel .buy[data-p="0"]'); await p.waitForTimeout(100);
  ok('Upgrade gekauft: Stufe 1-0-0, Schrott abgezogen, Modell umgebaut', await W(p, () => { const t = MB.world.towers[0]; return t.tiers.join() === '1,0,0' && MB.world.coins === 80 && MB.game.view.tv.get(t.id).model.tiers[0] === 1; }));
  await p.click('#panel .buy[data-p="0"]'); ok('Zu wenig Schrott: kein Kauf', await W(p, () => MB.world.towers[0].tiers[0] === 1));
  await W(p, () => MB.world.coins = 20000); await p.waitForTimeout(120);
  for (let i = 0; i < 2; i++) { await p.click('#panel .buy[data-p="0"]'); await p.waitForTimeout(60); } for (let i = 0; i < 2; i++) { await p.click('#panel .buy[data-p="1"]'); await p.waitForTimeout(60); }
  await p.waitForTimeout(150);
  ok('Mehrpfad-Regel im Fenster: B und C gesperrt', await W(p, () => MB.world.towers[0].tiers.join() === '3,2,0' && document.querySelectorAll('#panel .buy.lock').length === 2));
  for (let i = 0; i < 2; i++) { await p.click('#panel .buy[data-p="0"]'); await p.waitForTimeout(60); } await p.waitForTimeout(900);
  ok('Stufe 5 erreicht, MAX angezeigt, Fähigkeit erscheint', await W(p, () => MB.world.towers[0].tiers[0] === 5 && !!document.querySelector('#panel .buy.max') && document.querySelectorAll('#abil .ab').length === 1));
  await shot(p, '06-upgrade');
  await p.click('#panel [data-a=mode]'); ok('Zielwahl wechselt', await W(p, () => MB.world.towers[0].mode === 'last'));
  await p.click('#panel [data-a=move]'); { const t = await at(p, -16, 0); await p.mouse.click(t.x, t.y); await p.waitForTimeout(80); }
  ok('Versetzen: Roboter läuft los', await W(p, () => !!MB.world.towers[0].move)); await p.waitForTimeout(2500);
  ok('Versetzen: angekommen', await W(p, () => !MB.world.towers[0].move && Math.abs(MB.world.towers[0].x + 16) < 0.3));
  { const t = await at(p, -5, 0.5); await p.mouse.click(t.x, t.y); await p.waitForTimeout(300); const c = await W(p, () => MB.world.coins); await p.click('#panel [data-a=sell]'); await p.waitForTimeout(80);
    ok('Verkaufen: Roboter weg, Schrott zurück', await W(p, c => MB.world.towers.length === 1 && MB.world.coins === c + 165 && document.getElementById('panel').classList.contains('hidden'), c)); }

  console.log('Wellen, Tempo, Fähigkeiten');
  await p.click('#hWave'); ok('Wellen-Vorschau öffnet', await p.locator('#waveinfo .wi').count() > 0); await shot(p, '07-vorschau');
  await p.click('#bGo'); await p.waitForTimeout(200); ok('START beginnt Welle 1', await W(p, () => MB.world.wave === 1 && MB.world.waveActive));
  await p.click('#bGo'); ok('Tempo 2×', await W(p, () => MB.game.speed === 2)); await p.keyboard.press(' '); ok('Leertaste: Tempo 3×', await W(p, () => MB.game.speed === 3));
  await p.waitForTimeout(1500); await p.click('#abil .ab'); await p.waitForTimeout(100); ok('Fähigkeit ausgelöst, Abklingzeit läuft', await W(p, () => { const t = MB.world.towers[0]; return t.ab.hyperspeed.cd > 0 && t.ab.hyperspeed.act > 0; }));
  await p.waitForTimeout(600); await shot(p, '08-kampf');
  await p.click('#bPause'); ok('Pause öffnet Fenster, Simulation steht', await p.locator('#modal .dlg').isVisible() && await W(p, () => MB.game.paused));
  { const t0 = await W(p, () => MB.world.time); await p.waitForTimeout(300); ok('Zeit steht in der Pause', await W(p, t0 => MB.world.time === t0, t0)); }
  ok('Pause-Layout', (await layout(p)).length === 0, JSON.stringify(await layout(p))); await shot(p, '09-pause');
  await p.click('#modal [data-a=resume]'); ok('Weiter', await W(p, () => !MB.game.paused));
  await p.click('#bAuto'); ok('Auto-Start an', await W(p, () => MB.game.auto));
  await W(p, () => MB.step(60)); await p.waitForTimeout(2500);
  ok('Welle endet, Auto-Start beginnt die nächste, Stand gespeichert', await W(p, () => MB.world.wave >= 2 && JSON.parse(localStorage.getItem('mechablast.save')).run.wave >= 1));
  await p.click('#bAuto');
  ok('Codex kennt gesichtete Gegner', await W(p, () => Object.keys(JSON.parse(localStorage.getItem('mechablast.save')).seen).length >= 1));
  }

  if (PART !== '1') {
  if (PART === '3') { p = await open(b, { width: 1366, height: 768 }); await W(p, () => MB.start('neon', 'normal')); }
  console.log('Werkstatt');
  { const q = await open(b, { width: 844, height: 390 }, 1); await W(q, () => { MB.app.save.d.shards = 100; MB.app.menu.go('home', true); });
    await q.click('[data-v="workshop"]'); await q.waitForSelector('.wsg'); await q.waitForTimeout(400); ok('Werkstatt zeigt alle Verbesserungen', await q.locator('.perk').count() === 9); ok('Werkstatt-Layout', (await layout(q)).length === 0, JSON.stringify(await layout(q)));
    await q.locator('[data-v=rescue]').scrollIntoViewIfNeeded(); await q.waitForTimeout(100); ok('Letzte Verbesserung per Scrollen erreichbar', (await q.locator('[data-v=rescue]').boundingBox()).y < 350); await q.click('[data-a=perk][data-v=coins]'); await q.click('[data-a=perk][data-v=coins]'); ok('Kauf zieht Splitter ab, zu teuer wird abgelehnt', await W(q, () => MB.app.save.d.shards === 60 && MB.app.save.d.perks.coins === 1)); await shot(q, '09-werkstatt');
    await q.setViewportSize({ width: 390, height: 844 }); await q.waitForTimeout(300); ok('Werkstatt im Hochformat: Splitter-Anzeige im Bild', await W(q, () => document.querySelector('.wallet').getBoundingClientRect().right <= innerWidth));
    ok('Verbesserung gilt im nächsten Einsatz', await W(q, () => { MB.start('neon', 'normal'); return MB.world.coins === 710; }));
    await W(q, () => { const w = MB.world; w.startWave(); w.spawners = []; w.enemies = []; MB.step(1); }); ok('Geschaffte Welle bringt Splitter', await W(q, () => MB.app.save.d.shards === 62)); await q.context().close(); }
  console.log('Boss');
  await W(p, () => { const w = MB.world; w.enemies = []; w.spawners = []; MB.step(1); for (const t of w.towers.slice()) w.sell(t.id); w.place('funke', -5, 0.5, { free: true, tiers: [0, 0, 2] }); w.wave = 19; w.startWave(); });
  await p.waitForTimeout(600); await W(p, () => MB.step(6)); await p.waitForTimeout(700);
  ok('Boss-Leiste sichtbar', await p.locator('#bossbar').isVisible() && (await p.locator('#bossName').textContent()) === 'BRECHER'); await shot(p, '10-boss');
  await W(p, () => { const e = MB.world.enemies.find(e => e.boss); MB.world.damage(e, e.hp * 0.4, 99, null); MB.step(2); }); await p.waitForTimeout(500);
  ok('Boss wechselt die Phase', await W(p, () => MB.world.enemies.find(e => e.boss).b.phase >= 2)); await shot(p, '11-boss-phase');

  console.log('Speichern, Niederlage, Sieg');
  await W(p, () => { const w = MB.world; w.enemies = []; w.spawners = []; MB.step(1); });
  const wv = await W(p, () => MB.world.wave), nt = await W(p, () => MB.world.towers.length);
  await p.reload(); await p.waitForFunction(() => window.MB && MB.app.menu && !document.getElementById('boot'), null, { timeout: 30000 });
  ok('Nach Neuladen: FORTSETZEN vorhanden', await p.locator('[data-a=resume]').count() === 1);
  await p.click('[data-a=resume]'); await p.waitForFunction(() => MB.game); await p.waitForTimeout(300);
  ok('Fortsetzen stellt Welle und Roboter wieder her', await W(p, ([wv, nt]) => MB.world.wave === wv && MB.world.towers.length === nt, [wv, nt]));
  await W(p, () => { const w = MB.world; for (const t of w.towers.slice()) w.sell(t.id); w.lives = 1; w.startWave(); MB.step(70); }); await p.waitForTimeout(2300);
  ok('Niederlage: Fenster erscheint', (await p.locator('#modal h2').textContent()) === 'KERN GEFALLEN'); await shot(p, '12-niederlage');
  await p.click('#modal [data-a=restart]'); await p.waitForTimeout(400); ok('Nochmal: frischer Einsatz', await W(p, () => MB.world.wave === 0 && MB.world.towers.length === 0 && !MB.game.paused));
  await p.click('#bPause'); await p.click('#modal [data-a=quit]'); await p.waitForSelector('.home'); ok('Zurück ins Hauptmenü', await W(p, () => !MB.game));
  await p.click('[data-v="play"]'); await p.waitForSelector('.maps'); await p.click('.diffs [data-v="easy"]'); await p.waitForTimeout(150);
  if (await p.locator('#modal [data-a=m_start]').count()) await p.click('#modal [data-a=m_start]');
  await p.waitForFunction(() => MB.game); await p.waitForTimeout(200);
  await W(p, () => { const w = MB.world; w.wave = w.D.waves - 1; w.startWave(); w.spawners = []; w.enemies = []; MB.step(1); }); await p.waitForTimeout(2000);
  ok('Sieg: Fenster, Auszeichnung gespeichert', (await p.locator('#modal h2').textContent()) === 'SIEG' && await W(p, () => JSON.parse(localStorage.getItem('mechablast.save')).maps.neon.medal.easy === 1)); await shot(p, '13-sieg');
  await p.click('#modal [data-a=free]'); await p.waitForTimeout(100); ok('Endlos weiterspielen', await W(p, () => MB.world.freeplay && !MB.world.over && !MB.game.paused));
  await p.click('#bGo'); await p.waitForTimeout(100); ok('Endlos: Welle 31 startet', await W(p, () => MB.world.wave === 31));

  console.log('Leistung (Software-Renderer, nur Richtwert)');
  await W(p, () => { const w = MB.world; w.enemies = []; w.spawners = []; MB.step(1); let n = 0; for (let x = -18; x <= 18 && n < 30; x += 2.4) for (let y = -10; y <= 10 && n < 30; y += 2.4) if (w.place(['flitz', 'bollwerk', 'funke'][n % 3], x, y, { free: true, tiers: [[5, 2, 0], [0, 5, 2], [2, 0, 5]][n % 3] })) n++; w.wave = 38; w.startWave(); MB.step(12); });
  const perf = await W(p, () => new Promise(res => { let n = 0, t0 = performance.now(), worst = 0, last = t0; const f = t => { worst = Math.max(worst, t - last); last = t; if (++n < 90) requestAnimationFrame(f); else res({ ms: (performance.now() - t0) / 90, worst, towers: MB.world.towers.length, enemies: MB.world.enemies.length, shots: MB.world.shots.length }); }; requestAnimationFrame(f); }));
  console.log(`  ${perf.towers} Roboter, ${perf.enemies} Gegner, ${perf.shots} Geschosse: ${perf.ms.toFixed(1)} ms/Bild (längstes ${perf.worst.toFixed(0)} ms)`);
  ok('Großkampf läuft ohne Absturz', perf.towers >= 25); await shot(p, '14-grosskampf');
  const sim = await W(p, () => { const t = performance.now(); MB.step(5); return (performance.now() - t) / 300; }); console.log(`  Simulation + Ereignisse: ${sim.toFixed(2)} ms je Schritt`); ok('Simulationsschritt unter 4 ms', sim < 4);
  await p.context().close();
  }
  }

  const sizes = !PART || PART === '2';
  if (sizes) console.log('Bildschirmgrößen');
  if (sizes) for (const [name, vp, touch] of [['1920x1080', { width: 1920, height: 1080 }], ['1280x720', { width: 1280, height: 720 }], ['iphone-quer', { width: 844, height: 390 }, 1], ['iphone-hoch', { width: 390, height: 844 }, 1], ['klein', { width: 640, height: 360 }]]) {
    p = await open(b, vp, touch); let l = await layout(p); ok(`${name}: Menü`, l.length === 0, JSON.stringify(l)); await shot(p, `20-${name}-menu`);
    await W(p, () => { MB.start('dunes', 'normal'); const w = MB.world; w.coins = 9999; const spot = () => { for (let x = -4; x < 16; x += 0.5) for (let y = -8; y < 8; y += 0.5) if (w.canPlace('flitz', x, y)) return [x, y]; }; let q = spot(); w.place('bollwerk', q[0], q[1], { free: true, tiers: [5, 2, 0] }); q = spot(); w.place('funke', q[0], q[1], { free: true, tiers: [0, 2, 5] }); window.SPOT = spot(); }); await p.waitForTimeout(500);
    l = await layout(p); ok(`${name}: HUD`, l.length === 0, JSON.stringify(l));
    await W(p, () => MB.app.hud.select(MB.world.towers[0].id)); await p.waitForTimeout(1200); await p.waitForFunction(() => !document.getElementById('panel').getAnimations().some(a => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity)); l = await layout(p); ok(`${name}: Upgrade-Fenster`, l.length === 0, JSON.stringify(l)); await shot(p, `21-${name}-hud`);
    if (touch) { // Ziehen mit dem Finger (Zeigerereignisse vom Typ „touch“)
      await W(p, () => MB.app.hud.select(0)); const c = await p.locator('.rc[data-r="flitz"]').boundingBox(), sp = await W(p, () => SPOT), t = await at(p, sp[0], sp[1]);
      await W(p, ([cx, cy, tx, ty]) => { const ev = (n, x, y, el) => el.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, isPrimary: true })); const card = document.querySelector('.rc[data-r="flitz"]'); ev('pointerdown', cx, cy, card); for (let i = 1; i <= 6; i++) ev('pointermove', cx + (tx - cx) * i / 6, cy + (ty + 54 - cy) * i / 6, window); ev('pointerup', tx, ty + 54, window); }, [c.x + 20, c.y + 20, t.x, t.y]);
      await p.waitForTimeout(100); ok(`${name}: Ziehen mit dem Finger setzt den Roboter`, await W(p, () => MB.world.towers.length === 3 && Math.abs(MB.world.towers[2].x - SPOT[0]) < 0.5));
    }
    ok(`${name}: alle Roboter-Karten und fünfstelliger Schrott voll sichtbar`, await W(p, () => { MB.world.coins = 88888; MB.app.hud.update(0); const q = document.getElementById('shop').getBoundingClientRect(), c = [...document.querySelectorAll('.rc')], s = [...document.querySelectorAll('#hud .stat')]; return c.length === 4 && c.every(e => { const r = e.getBoundingClientRect(); return r.right <= q.right + 1 && r.bottom <= q.bottom + 1 && r.height > 40 && r.width > 40; }) && s.every(e => e.scrollWidth <= e.clientWidth + 1); }));
    await p.context().close();
  }
  await b.close();
  const real = errs.filter(e => !/GPU stall|GL Driver/.test(e));
  ok('Keine Konsolenfehler', real.length === 0, '\n' + real.slice(0, 8).join('\n'));
  console.log(`\n${pass} bestanden, ${fail} fehlgeschlagen`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

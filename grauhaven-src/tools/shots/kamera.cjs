/* Sichtprüfung Kamera und Eingabe (dev/kamera.html). Aufruf: node tools/shots/kamera.cjs [Port]
   Spielt echte Finger-Folgen nach (Stick halten + Blick ziehen gleichzeitig, Tipp, Halten, Zoom mit zwei Fingern) und macht
   Aufnahmen Schulter / Ich / Gespräch in 390×844 und 844×390. Ein Browserfenster. Ergebnis: tests/shots/kamera/ + bericht.json. */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const port = process.argv[2] || '5198';
const aus = path.join(__dirname, '..', '..', 'tests', 'shots', 'kamera'); fs.mkdirSync(aus, { recursive: true });
const warte = ms => new Promise(r => setTimeout(r, ms));
const bericht = { pruefungen: [], fehler: [] };
function pruefe(name, ok, wert) { bericht.pruefungen.push({ name, ok: !!ok, wert }); console.log((ok ? 'OK     ' : 'FEHLER ') + name + (wert !== undefined ? '  ' + JSON.stringify(wert) : '')); if (!ok) process.exitCode = 1; }

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function fenster(w, h) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    page.on('pageerror', e => bericht.fehler.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') bericht.fehler.push(m.text()); });
    const cdp = await ctx.newCDPSession(page);
    const finger = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(p => ({ x: p[1], y: p[2], id: p[0], radiusX: 8, radiusY: 8, force: 1 })) });
    const lade = async q => {
      await page.goto(`http://127.0.0.1:${port}/dev/kamera.html?${q}`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForFunction('window.__bereit === true', null, { timeout: 90000 });
      await page.bringToFront(); await warte(250);      // ein später Fokuswechsel des Testbrowsers würde alle Finger loslassen
    };
    const stand = () => page.evaluate('window.__k.stand()');
    const bild = async name => { await page.evaluate('window.__k.step(0.02)'); await page.screenshot({ path: path.join(aus, name + '.png'), timeout: 60000 }); };
    return { ctx, page, finger, lade, stand, bild };
  }

  /* ================= Hochformat 390 × 844 ================= */
  let f = await fenster(390, 844);
  await f.lade('yaw=20');
  const start = await f.stand();
  pruefe('Welt mit Kollision geladen', await f.page.evaluate('window.__k.weltDa'));
  pruefe('Start: Schulter, 65°, Abstand um 2,6 m', start.wahl === 'schulter' && Math.abs(start.fov - 65) < 0.1 && start.abstand > 2.4 && start.abstand < 2.9, { fov: start.fov, abstand: start.abstand });
  await f.bild('hoch-schulter');

  // 1 · Stick halten (Finger 1) und gleichzeitig Blick ziehen (Finger 2)
  await f.finger('touchStart', [[1, 90, 650]]);
  await warte(60);
  await f.finger('touchMove', [[1, 90, 600]]);
  await warte(500);
  const nurStick = await f.stand();
  pruefe('Stick: erscheint am Finger und läuft vorwärts', nurStick.stickAktiv && nurStick.move.z > 0.7 && Math.abs(nurStick.move.x) < 0.05, nurStick.move);
  pruefe('Stick: Figur hat sich bewegt', Math.hypot(nurStick.pos.x - start.pos.x, nurStick.pos.z - start.pos.z) > 0.2, nurStick.pos);
  pruefe('Stick allein dreht den Blick nicht', Math.abs(nurStick.yaw - start.yaw) < 0.5, nurStick.yaw);
  await f.finger('touchStart', [[1, 90, 600], [2, 280, 300]]);
  for (let i = 1; i <= 6; i++) { await f.finger('touchMove', [[1, 90, 600], [2, 280 + i * 15, 300 + i * 5]]); await warte(30); }
  await warte(120);
  const beide = await f.stand();
  pruefe('Blick gleichzeitig: 90 px nach rechts ≈ +19,8°', Math.abs((beide.yaw - nurStick.yaw) - 90 * 0.22) < 1.5, beide.yaw - nurStick.yaw);
  pruefe('Blick gleichzeitig: 30 px nach unten ≈ −6,6°', Math.abs((beide.pitch - nurStick.pitch) + 30 * 0.22) < 1.0, beide.pitch - nurStick.pitch);
  pruefe('Stick läuft währenddessen weiter', beide.stickAktiv && beide.move.z > 0.7, beide.move);
  await f.bild('hoch-stick-und-blick');
  // Sprint: Finger 1 ganz nach oben, 250 ms halten
  await f.finger('touchMove', [[1, 90, 530], [2, 370, 330]]);
  await warte(320);
  const sprint = await f.stand();
  pruefe('Sprint ab vollem Ausschlag nach 180 ms', sprint.move.sprint === true, sprint.move);
  await f.finger('touchMove', [[1, 90, 530]]);          // Finger 2 hoch (CDP: fehlender Punkt = losgelassen)
  await warte(80);
  const ohneBlick = await f.stand();
  pruefe('Blick-Finger los: Stick bleibt', ohneBlick.stickAktiv && ohneBlick.move.z > 0.7, ohneBlick.move);
  await f.finger('touchEnd', []);
  await warte(80);
  const los = await f.stand();
  pruefe('Alle Finger los: Stick weg, Bewegung null', !los.stickAktiv && los.move.x === 0 && los.move.z === 0 && !los.move.sprint, los.move);
  pruefe('Kein Tipp durch Stick oder Blick', los.taps === 0 && los.holds === 0, { taps: los.taps, holds: los.holds });

  // 2 · Tipp
  await f.finger('touchStart', [[3, 250, 220]]); await warte(60); await f.finger('touchEnd', []);
  await warte(60);
  const tipp = await f.stand();
  pruefe('Tipp meldet tap mit Koordinaten', tipp.taps === 1 && tipp.tap && Math.abs(tipp.tap.x - 250) < 2 && Math.abs(tipp.tap.y - 220) < 2, tipp.tap);
  // 3 · Halten
  await f.finger('touchStart', [[4, 300, 420]]); await warte(650);
  const halt = await f.stand();
  await f.finger('touchEnd', []);
  await warte(60);
  const nachHalt = await f.stand();
  pruefe('Halten 450 ms meldet hold', halt.holds === 1 && halt.hold && Math.abs(halt.hold.x - 300) < 2, halt.hold);
  pruefe('Halten löst keinen Tipp aus und dreht nicht', nachHalt.taps === 1 && Math.abs(nachHalt.yaw - tipp.yaw) < 0.01, { taps: nachHalt.taps });
  // 4 · Zoom mit zwei Fingern
  await f.finger('touchStart', [[5, 240, 300]]); await f.finger('touchStart', [[5, 240, 300], [6, 300, 300]]);
  for (let i = 1; i <= 5; i++) { await f.finger('touchMove', [[5, 240 - i * 10, 300], [6, 300 + i * 10, 300]]); await warte(25); }
  await warte(100);
  const zoom = await f.stand();
  await f.finger('touchEnd', []);
  await warte(60);
  const nachZoom = await f.stand();
  pruefe('Spreizen holt die Kamera heran', zoom.zoom < tipp.zoom - 0.8 && zoom.zoom >= 1.3, { vorher: tipp.zoom, nachher: zoom.zoom });
  pruefe('Zoom löst weder Tipp noch Blick aus', nachZoom.taps === 1 && Math.abs(nachZoom.yaw - tipp.yaw) < 0.01, { taps: nachZoom.taps });
  // 5 · Knopf der Oberfläche bedient nicht die Welt (kein Durchtippen)
  await f.page.touchscreen.tap(350, 844 - 16 - 48 - 12 - 24);
  await warte(650);
  const knopf = await f.stand();
  pruefe('Kamera-Knopf schaltet um, ohne Tipp in die Welt', knopf.wahl === 'ich' && knopf.taps === 1, { wahl: knopf.wahl, taps: knopf.taps });
  pruefe('Ich-Ansicht: Kopf aus, 70°, Kamera in Augenhöhe', knopf.ich && Math.abs(knopf.fov - 70) < 0.1 && Math.abs(knopf.kam.y - knopf.pos.y - 1.68) < 0.05, { fov: knopf.fov, y: knopf.kam.y });
  // 6 · Seite verborgen → Stick lässt los
  await f.finger('touchStart', [[7, 90, 650]]); await f.finger('touchMove', [[7, 90, 590]]); await warte(60);
  await f.page.evaluate('window.dispatchEvent(new Event("blur"))');
  const blur = await f.stand();
  pruefe('Fensterwechsel lässt den Stick los', !blur.stickAktiv && blur.move.z === 0, blur.move);
  await f.finger('touchEnd', []);

  // Aufnahmen mit festen Lagen
  await f.lade('wahl=ich&yaw=-35&pitch=-4&pos=4,0,5');
  await f.bild('hoch-ich');
  await f.lade('pos=5.2,0,-14.3&yaw=0');
  await f.page.evaluate('window.__k.fokus("gespraech"); window.__k.step(0.7)');
  const gs = await f.stand();
  pruefe('Gespräch (Schulter): 48°, Kamera auf Augenhöhe des Gegenübers', Math.abs(gs.fov - 48) < 0.1 && Math.abs(gs.kam.y - 1.6) < 0.25 && !gs.busy, { fov: gs.fov, kam: gs.kam });
  await f.bild('hoch-gespraech');
  await f.page.evaluate('window.__k.fokus(); window.__k.step(0.5)');
  const zur = await f.stand();
  pruefe('Zurück aus dem Gespräch: Schulter, 65°', zur.wahl === 'schulter' && Math.abs(zur.fov - 65) < 0.1 && !zur.busy, { fov: zur.fov });
  await f.lade('wahl=ich&pos=5.2,0,-14.3&yaw=0');
  await f.page.evaluate('window.__k.fokus("gespraech"); window.__k.step(0.7)');
  await f.bild('hoch-gespraech-ich');
  // Innenraum: Dachwohnung, Kamera wird enger und von der Wand herangezogen
  await f.lade('pos=1.3,9,-4.2&yaw=-90');
  await f.page.evaluate('window.__k.step(0.6)');
  const innen = await f.stand();
  pruefe('Innenraum: engerer Abstand (höchstens 1,65 m)', innen.innen && innen.abstand < 1.75, { abstand: innen.abstand, innen: innen.innen });
  await f.bild('hoch-innen');
  // Rücken zur Wand: Kamera kommt ganz heran, Figur wird ausgeblendet
  await f.lade('pos=4,9,-3.5&yaw=0');
  await f.page.evaluate('window.__k.step(0.4)');
  const wand = await f.stand();
  pruefe('Rücken an der Wand: Kamera herangezogen', wand.abstand < 1.0, { abstand: wand.abstand, aus: wand.aus });
  await f.bild('hoch-wand');
  await f.ctx.close();

  /* ================= Querformat 844 × 390 ================= */
  f = await fenster(844, 390);
  await f.lade('yaw=20');
  const q = await f.stand();
  pruefe('Querformat: senkrechtes Sichtfeld verkleinert (waagrecht ≤ 95°)', q.fov < 65 && q.fov > 45, q.fov);
  await f.finger('touchStart', [[1, 120, 300]]); await f.finger('touchMove', [[1, 170, 300]]); await warte(250);
  await f.finger('touchStart', [[1, 170, 300], [2, 600, 150]]);
  for (let i = 1; i <= 4; i++) { await f.finger('touchMove', [[1, 170, 300], [2, 600 - i * 20, 150]]); await warte(30); }
  await warte(100);
  const qs = await f.stand();
  pruefe('Querformat: Stick nach rechts + Blick nach links gleichzeitig', qs.stickAktiv && qs.move.x > 0.7 && qs.yaw < q.yaw - 10, { move: qs.move, dyaw: qs.yaw - q.yaw });
  if (!qs.stickAktiv) console.log('Fenster-Ereignisse: ' + JSON.stringify(await f.page.evaluate('[window.__k.fenster, Math.round(performance.now())]')));
  await f.bild('quer-schulter');
  await f.finger('touchEnd', []);
  await f.lade('wahl=ich&yaw=-35&pitch=-4&pos=4,0,5');
  await f.bild('quer-ich');
  await f.lade('pos=5.2,0,-14.3&yaw=0');
  await f.page.evaluate('window.__k.fokus("gespraech"); window.__k.step(0.7)');
  await f.bild('quer-gespraech');
  await f.ctx.close();

  await browser.close();
  bericht.fehler = [...new Set(bericht.fehler)];
  fs.writeFileSync(path.join(aus, 'bericht.json'), JSON.stringify(bericht, null, 1));
  if (bericht.fehler.length) { console.log('MELDUNGEN:\n' + bericht.fehler.join('\n')); process.exitCode = 1; }
  console.log(`${bericht.pruefungen.filter(p => p.ok).length} von ${bericht.pruefungen.length} Prüfungen in Ordnung`);
})().catch(e => { console.error(e); process.exit(1); });

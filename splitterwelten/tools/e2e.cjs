// node splitterwelten/tools/e2e.cjs [Bildordner] – eigener Server; TEIL=a (Spielen), b (Bildgrößen), c (Freies Bauen, Welten, offline), gleichzeitig startbar
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), W = path.join(__dirname, '..'), O = process.argv[2] || '', TEIL = process.env.TEIL || 'abc';
const T = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png', webmanifest: 'application/json' }; let weg = false;
const sv = http.createServer((q, r) => { if (weg) return q.socket.destroy(); let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; fs.readFile(path.join(W, f), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); r.end(d); }); });
let n = 0, schlecht = 0; const ok = (b, t) => { n++; if (!b) { schlecht++; console.log('✗', t); } else console.log('✓', t); };
sv.listen(0, async () => {
  const url = `http://localhost:${sv.address().port}/?test`, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await c.newPage(), cdp = await c.newCDPSession(p);
  p.on('pageerror', e => ok(false, 'Fehler im Spiel: ' + e.stack.slice(0, 300))); p.on('console', m => { if (m.type() === 'error') ok(false, 'Konsole: ' + m.text().slice(0, 300)); });
  const S = (k = 1, dt = .05) => p.evaluate(([k, dt]) => { for (let i = 0; i < k; i++) SPW.schritt(dt); }, [k, dt]), bild = async f => { if (O) await p.screenshot({ path: path.join(O, f + '.png') }); }, mitte = async s => { const r = await p.locator(s).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const F = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 1]) => ({ x, y, id })) });
  const da = async () => { await p.waitForFunction(() => { SPW.schritt(.02); return SPW.an; }, 0, { timeout: 60000, polling: 300 }); };
  await p.goto(url); await p.waitForFunction(() => window.SPW?.welt.fertig > 20, 0, { timeout: 60000 }); await S(2); ok(await p.locator('#start.an').isVisible(), 'Startbild steht');
  if (/[ab]/.test(TEIL)) {
  // Abenteuer über die Oberfläche
  await p.tap('[data-a=los]'); await p.fill('#nName', 'Testwelt'); await p.fill('#nSaat', '4711'); await p.tap('[data-los]'); await da(); await S(25); await bild('1-start'); ok(await p.evaluate(() => SPW.p.boden), 'Figur steht auf dem Boden');
  }
  if (TEIL.includes('a')) {
  const x0 = await p.evaluate(() => [SPW.p.x, SPW.p.z, SPW.p.yaw]), st = await mitte('#stick'); await F('touchStart', [st]); await F('touchMove', [[st[0], st[1] - 50]]); await S(20); await F('touchEnd', []); const x1 = await p.evaluate(() => [SPW.p.x, SPW.p.z]); ok(Math.hypot(x1[0] - x0[0], x1[1] - x0[1]) > 2, 'Laufen mit dem Daumen');
  await F('touchStart', [[500, 200]]); for (let i = 1; i < 6; i++) await F('touchMove', [[500 + i * 20, 200]]); await F('touchEnd', []); await S(1); ok(Math.abs(await p.evaluate(() => SPW.p.yaw) - x0[2]) > .2, 'Umsehen durch Wischen');
  const graben = async (an, n, was) => { const z = () => p.evaluate(() => Object.values(SPW.p.beutel).reduce((a, q) => a + q, 0)), v = await z(); await F('touchStart', [an]); await p.waitForTimeout(380); await S(8); await bild('2-abbau'); ok(await p.evaluate(() => !!SPW.abbau || SPW.fund.length), was + ': Hacke schlägt'); await S(44); await F('touchEnd', []); await S(30); const k = await z(); ok(k >= v + n, was + `: ${k - v} Fundstücke im Beutel`); };
  // Abbauen mit gehaltenem Knopf, blickend nach unten
  await p.evaluate(() => { SPW.p.pitch = -1.2; }); await S(2); await graben(await mitte('#kAb'), 1, 'Knopf');
  // Halten in der Welt
  await p.evaluate(() => { const s = SPW, x = Math.floor(s.p.x), y = Math.floor(s.p.y), z = Math.floor(s.p.z); const l = []; for (let a = -4; a < 5; a++) for (let c = -4; c < 5; c++) { l.push([x + a, y - 1, z + c, s.ID.stein]); for (let h = 0; h < 5; h++) l.push([x + a, y + h, z + c, 0]); } s.welt.setz(l); s.p.x = x + .5; s.p.y = y; s.p.z = z + .5; s.p.yaw = 0; s.p.pitch = -.75; s.p.beutel[s.ID.stein] = 5; s.p.guertel[0] = s.ID.stein; s.hud.waehl(0); }); await S(4);
  const zahl = m => p.evaluate(m => SPW.p.beutel[SPW.ID[m]] || 0, m); await p.touchscreen.tap(422, 210); await S(6); ok(await zahl('stein') === 4, 'Tippen in die Welt setzt einen Block'); await bild('3-gesetzt');
  const ba = await mitte('#kBau'); await p.evaluate(() => { SPW.p.yaw = 1.6; }); await S(2); await F('touchStart', [ba]); await F('touchEnd', []); await S(6); ok(await zahl('stein') === 3, 'Knopf „Bauen“ setzt einen Block');
  await graben([422, 210], 1, 'Finger halten');
  await p.tap('#kForm'); ok(await p.locator('#formen button').count() === 7, 'sieben Bauformen'); await bild('4-formen'); await p.tap('[data-f="3"]'); await S(2); ok(await p.evaluate(() => SPW.hud.form) === 3, 'Treppe gewählt');
  await p.tap('#kBeutel'); await p.waitForTimeout(250); ok(await p.locator('.gitter button').count() >= 1, 'Beutel zeigt Funde'); ok(await p.evaluate(() => SPW.pause), 'Beutel hält das Spiel an'); await p.tap('.x'); 
  await p.tap('#kBlick'); await S(20); await bild('5-schulter'); ok(await p.evaluate(() => SPW.fig.o.visible), 'Schulterblick zeigt die Figur'); await p.tap('#kBlick'); await S(20);
  // Speichern und wiederkommen
  const vor = await p.evaluate(async () => { const s = SPW, x = Math.floor(s.p.x), y = Math.floor(s.p.y), z = Math.floor(s.p.z) - 2; s.welt.setz([[x, y, z, s.pack(s.ID.marmor, 3, 2)]]); await s.sichern(); return { x, y, z, v: s.pack(s.ID.marmor, 3, 2), b: JSON.stringify(s.p.beutel) }; });
  await p.reload(); await p.waitForSelector('[data-a=weiter]'); await p.tap('[data-a=weiter]'); await da(); ok(await p.evaluate(v => SPW.welt.hol(v.x, v.y, v.z) === v.v && JSON.stringify(SPW.p.beutel) === v.b, vor), 'Nach dem Neustart ist alles noch da');
  }
  if (TEIL.includes('b')) {
  // kleine und große Geräte: Knöpfe im Bild, ohne Überlappung, groß genug
  for (const [w, h] of [[568, 320], [667, 375], [844, 390], [932, 430], [1180, 820]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150); await S(1); const f = await p.evaluate(() => { const R = ['#kAb', '#kBau', '#kHoch', '#kRunter', '#stick', '#kForm', '#guertel', '#kBeutel', '#kBlick', '#kPause'].map(s => [s, document.querySelector(s).getBoundingClientRect()]), F = []; for (const [s, r] of R) { if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) F.push(s + ' ragt raus'); } for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i][1], b = R[j][1]; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) { const rund = R[i][0][1] === 'k' && R[j][0][1] === 'k' && i < 4 && j < 4; if (!rund || Math.hypot((a.left + a.right - b.left - b.right) / 2, (a.top + a.bottom - b.top - b.bottom) / 2) < (a.width + b.width) / 2) F.push(R[i][0] + ' auf ' + R[j][0]); } } return F; }); ok(!f.length, `${w}×${h}: Knöpfe frei ${f}`); await bild(`g-${w}`);
    await p.tap('#kPause'); await p.waitForTimeout(200); await p.tap('[data-o]'); await p.waitForTimeout(200); const k = await p.locator('.kasten').boundingBox(); ok(k.y >= 0 && k.y + k.height <= h + 1, `${w}×${h}: Einstellungen passen`); if (w === 568) await bild('6-einst'); await p.tap('.x'); await p.waitForTimeout(100); await p.tap('.kasten > [data-zu].gr'); }
  await p.setViewportSize({ width: 390, height: 844 }); ok(await p.locator('#dreh').isVisible(), 'Hochformat: Hinweis zum Drehen'); await p.setViewportSize({ width: 844, height: 390 });
  }
  if (TEIL.includes('c')) {
  // Freies Bauen + Fliegen
  await p.evaluate(() => SPW.erschaffe('Alt', '5', 'abenteuer')); await p.waitForTimeout(300); await da(); await p.evaluate(() => SPW.beenden());
  await p.evaluate(() => SPW.erschaffe('Bau', '4711', 'frei')); await p.waitForTimeout(300); await da(); await S(10); await p.evaluate(() => { SPW.sprungTipp(); SPW.sprungTipp(); }); ok(await p.evaluate(() => SPW.p.flug), 'Doppeltes Springen fliegt'); await p.tap('#kBeutel'); await p.waitForTimeout(250); ok(await p.locator('.gitter button').count() > 60, 'Alle Baustoffe im Beutel'); await bild('7-beutel'); await p.tap('.x');
  await p.evaluate(() => SPW.beenden()); await p.waitForFunction(() => document.querySelector('#start.an')); await p.tap('[data-a=los]'); await p.waitForTimeout(250); ok(await p.locator('.w').count() === 2, 'Zwei Welten in der Liste'); await p.tap('.w:first-child .rot'); await p.tap('.w:first-child .rot'); await p.waitForTimeout(400); ok(await p.locator('.w').count() === 1, 'Löschen nach Nachfrage');
  // Offline
  await p.evaluate(() => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)); await p.waitForTimeout(1200); await p.reload(); await p.waitForTimeout(800); weg = true; await p.reload(); ok(await p.waitForFunction(() => window.SPW?.welt.fertig > 2, 0, { timeout: 40000 }).then(() => 1, () => 0), 'Läuft offline');
  }
  console.log(`Teil ${TEIL}: ${n - schlecht}/${n} bestanden`); await b.close(); sv.close(); process.exit(schlecht ? 1 : 0);
});

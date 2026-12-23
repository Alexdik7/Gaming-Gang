// Browser-Test v6.0: Nordviertel, Bahn, Café, Großhändler, Club, Bank, Antippen, Karte, Neu anfangen (Server wie e2e.cjs)
const { chromium } = require('playwright');
const path = require('path'), OUT = process.env.OUT || path.join(__dirname, 'shots');
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const ok = (c, m) => { if (!c) throw new Error(m); console.log('✓', m); }, load = () => p.waitForFunction(() => window.KK, null, { polling: 200 });
  const shot = async (n) => { await p.evaluate(() => document.getElementById('toasts').replaceChildren()); await p.waitForTimeout(350); await p.screenshot({ path: path.join(OUT, n + '.png') }); };
  const at = (x, z, h) => p.evaluate(([x, z, h]) => { const s = KK.sim; s.p.x = x; s.p.z = z; if (h) s.s.t = h * 60; KK.view.snap = true; KK.step(0.1); }, [x, z, h]);
  const press = async (n = 1.6) => { await p.waitForTimeout(150); await p.tap('#act'); await p.evaluate((n) => KK.step(n), n); await p.waitForTimeout(150); };
  const get = (f) => p.evaluate(f);
  await p.goto('http://localhost:8056/'); await load(); await p.tap('#start');
  await get(() => { const s = KK.sim; s.cops.forEach((c) => (c.cool = 9999)); s.s.money = 500; s.s.buds.hof = { n: 20, q: 0.8 }; s.s.cust.benno.known = true; });
  // Antippen: durch die Gasse nach Norden laufen
  await at(-24.4, 1.5); await get(() => { const q = KK.view.project(-24.4, 0, -4); document.getElementById('game').dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: q.x, clientY: q.y })); document.getElementById('game').dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: q.x, clientY: q.y })); });
  await p.waitForFunction(() => KK.sim.p.z < -3.5, null, { timeout: 20000, polling: 200 }); ok(true, 'Antippen läuft in die Gasse');
  // Bahn
  await at(-8.4, 2.6, 12); await press(); await p.waitForSelector('.stops'); await p.tap('[data-go="north"]'); await p.waitForFunction(() => KK.sim.p.z < -12, null, { polling: 200 }); ok(true, 'Kiezbahn fährt ins Nordviertel'); await p.waitForTimeout(700); await shot('30-nord');
  await at(-3.4, -19.3); await press(); ok(await get(() => KK.sim.wired > 0), 'Kaffee macht wach'); await shot('31-cafe');
  const m0 = await get(() => KK.sim.s.money); await at(-16, -19.4); await press(); ok(await get(() => KK.sim.s.buds.hof.n < 20) && await get(() => KK.sim.s.money) > m0, 'Ben kauft lose Ware'); await shot('32-markthalle');
  await at(8.5, -18.4, 22); await press(3.6); ok(await get(() => KK.sim.s.danced === KK.sim.s.day && KK.sim.s.cust.benno.rel > 0), 'Tanzen im Club'); await shot('33-club');
  await at(21, -16.3, 14); await press(0.4); ok(await get(() => KK.sim.p.sit), 'Bank: hinsetzen'); await shot('34-nordplatz');
  ok(await get(() => Object.keys(KK.sim.s.vis).length) >= 4, 'Orte werden entdeckt');
  await p.tap('#phoneBtn'); await p.waitForTimeout(300); await p.tap('[data-tab="home"]'); await shot('35-start'); await p.tap('.app[data-tab="map"]'); await shot('36-karte'); await p.tap('[data-pin="park"]'); await p.waitForTimeout(400); ok((await p.textContent('#way')).includes('Stadtpark'), 'Karte führt zum Park');
  await p.tap('#phoneBtn'); await p.waitForTimeout(300); await p.tap('[data-tab="more"]'); await get(() => { KK.sim.s.day = 9; KK.persist(); }); await p.tap('[data-reset]'); await p.tap('[data-reset]'); await p.waitForTimeout(500); await load(); ok(await get(() => KK.sim.s.day) === 1, 'Neu anfangen löscht den Spielstand');
  ok(!errs.length, 'keine Fehler ' + errs.join(' | ')); await b.close();
})().catch((e) => { console.error('FEHLER', e.message); process.exit(1); });

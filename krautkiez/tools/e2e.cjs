// Browser-Test mit Bildern: node krautkiez/tools/e2e.cjs  (Server: cd krautkiez && python3 -m http.server 8056)
const { chromium } = require('playwright');
const path = require('path');
const OUT = process.env.OUT || path.join(__dirname, 'shots');
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +(process.env.DPR || 1), hasTouch: true, isMobile: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8056/'); await p.waitForFunction(() => window.KK);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.KK);
  const shot = async (n) => { await p.waitForTimeout(500); await p.screenshot({ path: path.join(OUT, n + '.png') }); };
  await shot('0-titel');
  await p.tap('#start'); await p.waitForTimeout(600);
  await p.evaluate(() => KK.sim.cops.forEach((c) => (c.cool = 9999))); // Streife erst im Polizei-Teil aktiv
  const ok = (c, m) => { if (!c) throw new Error(m); };
  // pflanzen + gießen über die echten Knöpfe
  const walk = (x, z) => p.evaluate(([x, z]) => { const s = KK.sim; s.p.x = x; s.p.z = z; }, [x, z]);
  const press = async () => { await p.waitForTimeout(150); await p.tap('#act'); await p.evaluate(() => KK.step(1.2)); await p.waitForTimeout(200); };
  for (const x of [-3.1, -1.7, -0.3]) { await walk(x, -4.2); await press(); await press(); }
  let s = await p.evaluate(() => KK.sim.s);
  ok(s.stat.planted === 3 && s.stat.watered === 3, 'pflanzen/gießen: ' + JSON.stringify(s.stat));
  await p.evaluate(() => { for (const q of KK.sim.s.pots) q.water = 1; KK.step(60); KK.sim.s.pots[2].water = 0.1; KK.sim.s.pots[1].g = 1; });
  await walk(-1, -3.2); await shot('1-zimmer');
  // ernten, abpacken, Auftrag
  await p.evaluate(() => { for (const q of KK.sim.s.pots) { q.g = 1; } });
  for (const x of [-3.1, -1.7, -0.3]) { await walk(x, -4.2); await press(); }
  await walk(2.2, -2.6); for (let i = 0; i < 6; i++) await press();
  await p.evaluate(() => KK.step(4));
  s = await p.evaluate(() => KK.sim.s);
  ok(s.stat.packed >= 6 && s.orders.length === 1, 'abpacken/auftrag: ' + JSON.stringify([s.stat, s.orders]));
  await p.tap('#phoneBtn'); await shot('2-handy');
  await p.tap('[data-acc]'); await p.tap('[data-tab="shop"]'); await p.tap('[data-buy="seed_hof"]'); await p.tap('#phClose');
  s = await p.evaluate(() => KK.sim.s);
  ok(s.orders[0].st === 'on' && s.seeds.hof === 1, 'annehmen/kaufen');
  await walk(0, 1.5); await shot('3-strasse');
  const sp = await p.evaluate(() => KK.sim.s.orders[0].spot);
  const SP = [[-9, 1.6], [7.5, 1.4], [15, 2], [-15, 8.8], [3, 9], [-3.5, 2.1], [18, 8.9]][sp];
  await walk(SP[0] + 0.6, SP[1] + 0.7); await p.waitForTimeout(700); await shot('4-uebergabe'); await press();
  s = await p.evaluate(() => KK.sim.s);
  ok(s.stat.deals === 1 && s.money > 50, 'deal: ' + s.money);
  // Mischtisch
  await p.evaluate(() => { const s = KK.sim.s; s.xp = 70; s.money += 200; KK.sim.buy('mixer'); KK.sim.buy('ing_zit'); s.money -= 108; });
  await walk(1.95, -0.8); await press(); await press();
  ok((await p.evaluate(() => KK.sim.s.buds['hof+zit']?.n)) === 2, 'mischen');
  await shot('9-mischen');
  // Nebenzimmer + Team
  await p.evaluate(() => { const S = KK.sim, s = S.s, m = s.money, x = s.xp; s.money = 9999; s.xp = 5000; for (const id of ['pot4', 'pot5', 'pot6', 'room2', 'potx', 'potx', 'potx', 'potx', 'lamp']) S.buy(id); for (const k of ['gardener', 'packer', 'runner']) S.hire(k); s.money = m; s.xp = x; s.seeds.hof = 0; s.pots.forEach((q, i) => Object.assign(q, { strain: i % 3 ? 'hof' : 'purp', g: 0.3 + i * 0.07, water: i === 8 ? 0.1 : 0.8 })); });
  await walk(6.5, -2.4); await p.evaluate(() => KK.step(2.5)); await shot('10-nebenzimmer');
  await p.tap('#phoneBtn'); await p.tap('[data-tab="crew"]'); await shot('11-team'); await p.tap('#phClose');
  await p.evaluate(() => { KK.sim.s.crew = {}; });
  // Pflege + Kontakte
  await p.evaluate(() => { const s = KK.sim.s; s.pots[0].pest = true; s.pots[1].fert = true; s.pots[0].g = s.pots[1].g = 0.6; s.cust.benno.rel = 58; s.cust.mira.known = true; s.cust.mira.rel = 30; });
  await walk(-2.4, -4.0); await shot('14-pflege');
  await p.tap('#phoneBtn'); await p.tap('[data-tab="ppl"]'); await p.tap('[data-gift="benno"]'); await shot('15-kontakte'); await p.tap('#phClose');
  ok((await p.evaluate(() => KK.sim.perk('seedDay'))) === 1, 'Benno ist Freund');
  // Ereignis + Ziele
  await p.evaluate(() => { KK.sim.s.event = 'regen'; }); await walk(-2, 1.6); await p.evaluate(() => KK.step(1)); await shot('16-regen');
  await p.tap('#phoneBtn'); await p.tap('[data-tab="more"]'); await shot('17-ziele'); await p.tap('#phClose');
  await p.evaluate(() => { KK.sim.s.event = null; });
  // Verhandeln + Großauftrag
  await p.evaluate(() => { const S = KK.sim; S.s.orders = []; S.s.t = 22.2 * 60; S.newOrder('benno'); S.newOrder('mira', true); });
  await p.tap('#phoneBtn'); await p.tap('[data-tab="msg"]'); await shot('18-verhandeln');
  await p.tap('[data-hag]'); await p.tap('#phClose');
  await p.evaluate(() => { KK.sim.s.orders = []; KK.sim.s.t = 10.2 * 60; });
  // Hafen
  await p.evaluate(() => { const S = KK.sim; S.s.ups.bike = 1; S.thugs[0].x = 33; S.thugs[0].z = 5; S.thugs[0].dir = -Math.PI / 2; S.thugs[0].wp = 0; S.s.cust.hinnerk.known = true; S.newOrder('hinnerk'); const o = S.s.orders.find((o) => o.who === 'hinnerk'); S.accept(o.id); o.spot = 12; });
  await walk(29.5, 6.2); await p.evaluate(() => KK.step(0.2)); await shot('19-hafen');
  await walk(37, 12); await p.evaluate(() => { KK.sim.rob = null; KK.sim.thugs.forEach((t) => (t.cool = 9999)); KK.step(0.3); }); await shot('20-hafen2');
  await p.evaluate(() => { KK.sim.s.orders = []; KK.sim.rob = null; KK.sim.s.bags.hof.n = 6; }); // die Bande darf im Test zugreifen – Bestand danach wiederherstellen
  // Park
  await p.evaluate(() => { KK.sim.s.cust.lena.known = true; KK.sim.newOrder('lena'); const o = KK.sim.s.orders.find((o) => o.who === 'lena'); KK.sim.accept(o.id); });
  await walk(1, 15.5); await p.evaluate(() => KK.step(1)); await shot('12-park');
  await p.evaluate(() => { KK.sim.s.orders = []; });
  // Polizei: mit Ware vor die Streife
  await p.evaluate(() => { const c = KK.sim.cops[0], q = KK.sim.p; c.cool = 0; c.x = 4; c.z = 1.8; c.dir = Math.PI / 2; c.wp = 1; q.x = 7.5; q.z = 2.2; KK.step(1.5); q.x = c.x + 3.5; });
  await shot('7-polizei');
  ok((await p.evaluate(() => KK.sim.heat)) > 10, 'Verdacht steigt ' + JSON.stringify(await p.evaluate(() => ({ h: KK.sim.heat, bags: KK.sim.s.bags, p: KK.sim.p, c: KK.sim.cops[0], chase: !!KK.sim.chase }))));
  await p.evaluate(() => { const c = KK.sim.cops[0], q = KK.sim.p; KK.sim.alarm(c); q.x = c.x + 4; KK.step(0.3); });
  await shot('8-alarm');
  await p.evaluate(() => { const q = KK.sim.p; q.x = 0; q.z = -3; KK.step(4); });
  ok(!(await p.evaluate(() => KK.sim.chase)), 'Flucht nach Hause');
  await p.evaluate(() => { KK.sim.s.t = 22.5 * 60; }); await walk(-5, 2); await shot('5-nacht');
  // Schlafen -> Tagesbericht
  await p.evaluate(() => { KK.sim.endChase(0); KK.sim.heat = 0; }); await walk(-1.7, -1.1); await press();
  await p.waitForSelector('#repOk'); await shot('13-bericht'); await p.tap('#repOk');
  ok((await p.evaluate(() => KK.sim.s.day)) === 2, 'neuer Tag');
  // Markt
  await p.evaluate(() => { const S = KK.sim; S.s.seen.purp = S.s.seen.gold = 1; S.s.hot = 'purp'; S.s.sold = { hof: 30 }; });
  ok(await p.evaluate(() => KK.sim.demand('purp') === 1.25 && Math.abs(KK.sim.demand('hof') - 0.6) < 1e-9), 'Nachfrage');
  await p.tap('#phoneBtn'); await p.tap('[data-tab="msg"]'); await shot('25-markt'); await p.tap('#phClose');
  // Läden
  await p.evaluate(() => { const S = KK.sim; S.s.money = 40000; S.s.xp = 9000; S.buy('spaeti'); S.buy('imbiss'); S.buy('club'); S.s.t = 12 * 60; KK.sim.cops.forEach((c) => (c.cool = 9999)); });
  ok((await p.evaluate(() => KK.sim.bizIncome)) === 3100, 'Läden gekauft'); await walk(-11, 4.5); await p.evaluate(() => KK.step(0.5)); await shot('23-laeden');
  await p.tap('#phoneBtn'); await p.tap('[data-tab="shop"]'); await p.evaluate(() => document.querySelector('[data-buy="spaeti"]').scrollIntoView({ block: 'center' })); await shot('24-ladenshop'); await p.tap('#phClose');
  await p.evaluate(() => { const S = KK.sim; S.s.q = 17; S.s.stat.earned = 50000; S.s.cust && Object.values(S.s.cust).forEach((c) => (c.known = true)); S.questCheck(); });
  await p.waitForSelector('#report.fin #repOk'); await shot('21-baron'); ok(await p.evaluate(() => KK.sim.s.won > 0), 'Krautbaron');
  await p.tap('#repOk'); await p.tap('#phoneBtn'); await p.tap('[data-tab="more"]'); await p.evaluate(() => document.querySelector('.stats').scrollIntoView()); await shot('22-statistik'); await p.tap('#phClose');
  // Speichern + Laden
  await p.evaluate(() => KK.persist()); await p.reload(); await p.waitForFunction(() => window.KK);
  ok((await p.evaluate(() => KK.sim.s.stat.deals)) === 1, 'Spielstand geladen');
  // Querformat
  await p.setViewportSize({ width: 844, height: 390 }); await p.tap('#start'); await walk(0.5, -3); await shot('6-quer');
  ok(!errs.length, 'Fehler: ' + errs.join(' | '));
  console.log('e2e ok');
  await b.close();
})().catch((e) => { console.error('FEHLER', e.message); process.exit(1); });

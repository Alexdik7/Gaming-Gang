// Browser-Durchlauf von Etappe 2 Teil 1 (M07–M10) gegen den fertigen Build, mit echten Fingertipps.
// Aufruf: node tools/e2e2.cjs [bildordner] [url]   – Server vorher: node tools/server.cjs 8090
// GROESSE=844x390 prüft das Querformat. Etappe 1 wird per GH.bis übersprungen (dafür gibt es tools/e2e.cjs).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'tests', 'shots', 'e2e2'));
const URL = process.argv[3] || 'http://localhost:8090/Gaming-Gang/grauhaven/';
const [W, H] = (process.env.GROESSE || '390x844').split('x').map(Number);
fs.mkdirSync(OUT, { recursive: true });
let ok = 0; const fehler = []; let nr = 0;
const pruefe = (name, bed, info = '') => { if (bed) { ok++; console.log('  ok   ' + name); } else { fehler.push(name + (info ? ' → ' + info : '')); console.log('  FEHL ' + name + (info ? ' → ' + info : '')); } };
const st = page => page.evaluate(() => { const s = GH.state(); return { step: s.mission.step, done: s.mission.done, cent: s.cent, zone: s.player.zone, inv: s.inventory, rad: s.flags.radModus || '', tempo: s.flags.radTempo || 0, x: s.player.pos.x, y: s.player.pos.y, z: s.player.pos.z, wand: s.flags.wand || '', fach: !!s.flags.fachOffen, rang: s.flags.rang || 1, szene: s.flags.szene || '', min: s.clock.total }; });
const bild = async (page, name) => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await page.screenshot({ path: path.join(OUT, String(++nr).padStart(2, '0') + '-' + name + '.png') }); };
const sichtbar = (page, sel) => page.evaluate(q => { const n = document.querySelector(q); if (!n) return null; const r = n.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return null; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && (n === e || n.contains(e)) ? { x: r.left + r.width / 2, y: r.top + r.height / 2, t: (n.textContent || '').trim() } : null; }, sel);
/** tippt das Element (echter Fingertipp); wartet, bis es sichtbar und nicht verdeckt ist */
async function tipp(page, sel, warte = 8000) {
  const t0 = Date.now();
  for (;;) {
    const b = await sichtbar(page, sel);
    if (b) { await page.touchscreen.tap(b.x, b.y); await page.waitForTimeout(300); return b.t; }
    if (Date.now() - t0 > warte) throw new Error('nicht zu sehen: ' + sel);
    await page.waitForTimeout(150);
  }
}
async function taste(page, text, warte = 8000) {
  const t0 = Date.now();
  for (;;) {
    const b = await page.evaluate(tx => { const re = new RegExp(tx, 'i'); for (const n of document.querySelectorAll('#ui button')) { const r = n.getBoundingClientRect(); if (r.width < 8 || n.disabled || !re.test(n.textContent || '')) continue; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (e && (n === e || n.contains(e))) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } return null; }, text);
    if (b) { await page.touchscreen.tap(b.x, b.y); await page.waitForTimeout(300); return true; }
    if (Date.now() - t0 > warte) throw new Error('Taste „' + text + '“ nicht zu sehen. Da: ' + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#ui button')].filter(n => n.getBoundingClientRect().width > 8).map(n => (n.textContent || '').trim().slice(0, 30)))));
    await page.waitForTimeout(150);
  }
}
const aktion = async page => { await page.evaluate(() => GH.step(0.2)); await page.waitForTimeout(350); return tipp(page, '.hud-akt'); };
const gehe = (page, p, sek = 150) => page.evaluate(([q, s]) => GH.walkTo(q, s), [p, sek]);
const szeneDa = page => page.waitForFunction(() => GH.szene(), null, { timeout: 20000 });
const szeneWeg = async page => { await szeneDa(page).catch(() => {}); await page.evaluate(() => GH.skipScene()); await page.waitForFunction(() => !GH.szene() && !GH.state().flags.szene, null, { timeout: 30000 }); await page.waitForTimeout(400); };
const bis = (page, js, ms = 6000) => page.waitForFunction(js, null, { timeout: ms }).then(() => true, () => false);
const fahre = (page, sek, yaw) => page.evaluate(([s, y]) => { GH.app.rig.setYaw(y); GH.step(s, { x: 0, z: 1, sprint: false }, y); }, [sek, yaw]);

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const log = [];
  page.on('console', m => { if (m.type() === 'error') log.push(m.text()); }); page.on('pageerror', e => log.push('SEITE: ' + e.message));
  try {
    await page.goto(URL, { waitUntil: 'load' });
    await page.waitForFunction(() => window.GH && GH.ready && document.querySelector('#ui button'), null, { timeout: 120000 });
    await page.evaluate(() => GH.starte('neu')); await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 });
    await szeneWeg(page);
    await page.evaluate(async () => { await GH.send({ t: 'SetCamera', choice: 'schulter' }); await GH.bis('m07.mira'); });
    let s = await st(page);
    pruefe('nach M06 geht es mit Mira weiter', s.step === 'm07.mira' && s.cent === 9300, JSON.stringify(s));
    // Zurück muss in beiden Lagen antippbar sein (v0.2.0: im Querformat lag das Bedienfeld über der Taste)
    for (const scr of ['shop', 'fensterbank']) {
      await page.evaluate(q => { GH.app.ui.open(q); }, scr); await page.waitForTimeout(700);
      await tipp(page, '.gs-fokus .gs-zur');
      pruefe('Zurück schließt ' + scr, await bis(page, () => !document.querySelector('.gs-fokus'), 3000));
      await page.evaluate(() => GH.app.ui.closeAll());
    }

    if (process.env.AB === 'm09') { await page.evaluate(() => GH.bis('m09.heim')); await page.evaluate(() => GH.send({ t: 'Bike', tun: 'abstellen' })); } else {
    console.log('M07 Platter Hinterreifen');
    pruefe('Weg zur Werkstatt', await gehe(page, 'k:werkstatt'));
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'mira');
    await szeneWeg(page); s = await st(page);
    pruefe('Mira gibt das Rad heraus', s.step === 'm07.rad' && s.rad === 'steht', JSON.stringify(s));
    await bild(page, 'rad-steht');
    const t1 = await aktion(page); await bis(page, "GH.state().flags.radModus === 'schiebt'"); await page.waitForTimeout(400); s = await st(page);
    pruefe('Rad nehmen über die Aktionstaste', s.rad === 'schiebt', t1 + ' ' + s.rad);
    pruefe('Tasten Aufsteigen und Abstellen sind da', !!(await sichtbar(page, '.hud-ex[data-ex="auf"]')) && !!(await sichtbar(page, '.hud-ex[data-ex="abstellen"]')));
    await page.evaluate(() => GH.walkTo('k:hof_m', 30)); await bild(page, 'schieben');
    await tipp(page, '.hud-ex[data-ex="auf"]'); await bis(page, "GH.state().flags.radModus === 'faehrt'"); s = await st(page);
    pruefe('Aufsteigen', s.rad === 'faehrt', s.rad);
    await fahre(page, 1.4, Math.PI * 0.5); await page.waitForTimeout(400); await bild(page, 'fahren-hof');
    pruefe('Absteigen-Taste statt Aufsteigen', !!(await sichtbar(page, '.hud-ex[data-ex="ab"]')) && !(await sichtbar(page, '.hud-ex[data-ex="auf"]')));
    await tipp(page, '.hud-ex[data-ex="ab"]'); await bis(page, "GH.state().flags.radModus === 'schiebt'");
    // mit dem Rad geht es nicht durch den Laden: Die Hintertür bleibt zu, der Weg führt über die Gasse
    await page.evaluate(() => { GH.teleport('k:hof_tuer', Math.PI); GH.step(2.5, { x: 0, z: -1, sprint: false }, 0); }); s = await st(page);
    pruefe('das Rad bleibt draußen', s.zone !== 'laden', s.zone);
    pruefe('schiebend über die Gasse zur Straße', await gehe(page, 'k:gasse_s', 120));
    await page.evaluate(() => GH.walkTo('k:halt', 30)); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'mo-haltestelle');
    await szeneWeg(page); s = await st(page);
    pruefe('M07 erledigt, das Rad gehört dir', s.done.includes('M07') && s.inv.rad === 1 && s.step === 'm08.fahrt', JSON.stringify(s));
    // eine Runde auf der Straße
    await tipp(page, '.hud-ex[data-ex="auf"]'); await bis(page, "GH.state().flags.radModus === 'faehrt'"); await fahre(page, 2.2, Math.PI * 0.5); await page.waitForTimeout(300); await bild(page, 'fahren-strasse'); s = await st(page);
    pruefe('auf der Straße über 4,5 m/s', s.tempo > 4.5, String(s.tempo));
    await page.evaluate(() => GH.step(0.8, { x: 0, z: -1, sprint: false }, Math.PI * 0.5)); s = await st(page);
    pruefe('Nach hinten bremst', s.tempo < 2.5, String(s.tempo));
    await tipp(page, '.hud-ex[data-ex="ab"]'); await bis(page, "GH.state().flags.radModus === 'schiebt'");

    console.log('M08 Zum Nordmarkt');
    pruefe('zur Haltestelle', await gehe(page, 'k:halt', 60));
    await aktion(page); await page.waitForTimeout(500); await bild(page, 'bahn-plan');
    const min0 = (await st(page)).min;
    await tipp(page, '[data-id="halt-nordmarkt"]'); await szeneDa(page); await page.waitForTimeout(3000); await bild(page, 'bahnfahrt');
    await szeneWeg(page); await page.evaluate(() => GH.step(0.2)); s = await st(page);
    pruefe('Ankunft am Nordmarkt, 14 Minuten später, Rad dabei', s.zone === 'nordmarkt' && s.step === 'm08.else' && s.min - min0 >= 14 && s.rad === 'schiebt', JSON.stringify(s));
    await page.waitForTimeout(8500); await bild(page, 'nordmarkt-ankunft');
    await tipp(page, '.hud-ex[data-ex="abstellen"]'); await bis(page, "GH.state().flags.radModus === 'steht'");
    pruefe('Weg über den Platz zur Uhr', await gehe(page, 'k:nm_uhr', 60)); await bild(page, 'nordmarkt-uhr');
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'else');
    await szeneWeg(page); s = await st(page);
    pruefe('Else gibt den Rahmen mit', s.inv.rahmen === 1 && s.step === 'm08.cafe', JSON.stringify(s));
    pruefe('Weg zum Café', await gehe(page, 'k:nm_cafe', 60)); await bild(page, 'cafe');
    await aktion(page); await bis(page, "GH.state().mission.step === 'm09.heim'"); s = await st(page);
    pruefe('Rahmen hängt, 25 Euro, M08 erledigt', s.cent === 11800 && s.done.includes('M08') && !s.inv.rahmen && s.step === 'm09.heim', JSON.stringify(s));
    await page.waitForTimeout(3600); await bild(page, 'fotowand');
    const leer = await page.evaluate(() => GH.send({ t: 'HangFrame' }).then(r => r.ok && !r.repeated));
    pruefe('zweimal aufhängen bringt nichts', !leer && (await st(page)).cent === 11800);

    }
    console.log('M09 Das Fach hinter der Verkleidung');
    pruefe('zurück zum abgestellten Rad', await page.evaluate(() => { const f = GH.state().flags; return GH.walkTo({ x: f.radX, y: 0, z: f.radZ + 0.9 }, 90); }));
    await bild(page, 'rad-wartet');
    await page.evaluate(() => GH.send({ t: 'Bike', tun: 'nehmen' })); await bis(page, "GH.state().flags.radModus === 'schiebt'");
    pruefe('mit dem Rad zur Haltestelle', await gehe(page, 'k:nm_schild', 40));
    await aktion(page); await page.waitForTimeout(500);
    await tipp(page, '[data-id="halt-kiezstrasse"]'); await szeneWeg(page); s = await st(page);
    pruefe('wieder in der Kiezstraße, Rad dabei', s.zone === 'strasse' && s.x < 150 && s.rad === 'schiebt', JSON.stringify(s));
    await tipp(page, '.hud-ex[data-ex="abstellen"]'); await bis(page, "GH.state().flags.radModus === 'steht'"); await page.waitForTimeout(400); await bild(page, 'rad-abgestellt');
    pruefe('zu Fuß hoch in die Dachwohnung', await gehe(page, 'k:verkleidung', 200)); s = await st(page);
    pruefe('Schritt: Verkleidung', s.step === 'm09.verkleidung' && s.zone === 'wohnung', JSON.stringify(s));
    await bild(page, 'verkleidung');
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'bau-suche');
    await tipp(page, '[data-id="lose"]'); await taste(page, 'Fach öffnen'); await bis(page, "GH.state().mission.step === 'm09.foto'"); await page.waitForTimeout(500); s = await st(page);
    pruefe('Fach offen', s.fach && s.step === 'm09.foto', JSON.stringify(s));
    await bild(page, 'bau-foto');
    await taste(page, 'Foto umdrehen'); await bis(page, "GH.state().mission.step === 'm10.benno'"); await page.waitForTimeout(700); s = await st(page);
    pruefe('Gründerfoto im Rucksack, M09 erledigt', s.inv.gruenderfoto === 1 && s.done.includes('M09') && s.step === 'm10.benno', JSON.stringify(s));
    await bild(page, 'bau-rueckseite');
    await tipp(page, '[data-id="farbe-salbei"]'); await bis(page, "GH.state().flags.wand === 'salbei'"); s = await st(page);
    pruefe('Wandfarbe gewählt', s.wand === 'salbei', s.wand);
    await bild(page, 'bau-farbe'); await taste(page, 'Fertig'); await page.waitForTimeout(600); await bild(page, 'wand-salbei');

    console.log('M10 Der Ankerschlüssel');
    pruefe('runter in den Innenhof zu Benno', await gehe(page, 'k:benno', 200));
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'vergleich');
    await taste(page, 'Ankerschlüssel nehmen'); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'benno');
    await szeneWeg(page); await page.waitForTimeout(1200); await bild(page, 'etappe-ende'); s = await st(page);
    pruefe('Ankerschlüssel, Rang 2, alle zehn Missionen, 118 Euro', s.inv.ankerschluessel === 1 && s.rang === 2 && s.done.length === 10 && s.step === 'm11.mo' && s.cent === 11800, JSON.stringify(s));
    await page.waitForTimeout(4500);
    // Speichern und Laden
    await page.evaluate(() => GH.session.save('test')).catch(() => {});
    await page.waitForTimeout(800); await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => window.GH && GH.ready && document.querySelector('#ui button'), null, { timeout: 120000 });
    await page.evaluate(() => GH.starte('weiter')); await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 });
    await page.waitForTimeout(800); s = await st(page);
    pruefe('nach dem Neuladen stimmt der Stand', s.step === 'm11.mo' && s.done.length === 10 && s.cent === 11800 && s.wand === 'salbei' && s.rad === 'steht', JSON.stringify(s));
    await bild(page, 'geladen');
    const info = await page.evaluate(() => GH.info()); console.log('  Bild:', JSON.stringify(info));
  } catch (e) { fehler.push('ABBRUCH: ' + e.message); console.log('  ABBRUCH ' + e.message); await bild(page, 'abbruch').catch(() => {}); }
  pruefe('keine Fehler in der Konsole', log.length === 0, log.slice(0, 4).join(' | '));
  await browser.close();
  console.log(`\n${ok} ok, ${fehler.length} Fehler`); for (const f of fehler) console.log(' - ' + f);
  process.exit(fehler.length ? 1 : 0);
})();

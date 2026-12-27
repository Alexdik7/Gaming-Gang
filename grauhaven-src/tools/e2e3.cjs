// Browser-Durchlauf von Etappe 2 Teil 2 (M11–M16) gegen den fertigen Build, mit echten Fingertipps.
// Aufruf: node tools/e2e3.cjs [bildordner] [url]   – Server vorher: node tools/server.cjs 8090
// GROESSE=844x390 prüft das Querformat, AB=m14.fahrt beginnt später. M01–M10 werden per GH.bis übersprungen.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'tests', 'shots', 'e2e3'));
const URL = process.argv[3] || 'http://localhost:8090/Gaming-Gang/grauhaven/';
const [W, H] = (process.env.GROESSE || '390x844').split('x').map(Number);
fs.mkdirSync(OUT, { recursive: true });
let ok = 0; const fehler = []; let nr = 0;
const pruefe = (name, bed, info = '') => { if (bed) { ok++; console.log('  ok   ' + name); } else { fehler.push(name + (info ? ' → ' + info : '')); console.log('  FEHL ' + name + (info ? ' → ' + info : '')); } };
const st = page => page.evaluate(() => { const s = GH.state(); return { flags: s.flags, kontakte: s.contacts.map(c => c.id), step: s.mission.step, done: s.mission.done, cent: s.cent, zone: s.player.zone, inv: s.inventory, rad: s.flags.radModus || '', tempo: s.flags.radTempo || 0, x: s.player.pos.x, y: s.player.pos.y, z: s.player.pos.z, wand: s.flags.wand || '', fach: !!s.flags.fachOffen, rang: s.flags.rang || 1, szene: s.flags.szene || '', min: s.clock.total }; });
const bild = async (page, name) => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await page.screenshot({ path: path.join(OUT, String(++nr).padStart(2, '0') + '-' + name + '.png') }); };
const sichtbar = (page, sel) => page.evaluate(q => { const n = document.querySelector(q); if (!n) return null; const r = n.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return null; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && (n === e || n.contains(e)) ? { x: r.left + r.width / 2, y: r.top + r.height / 2, t: (n.textContent || '').trim() } : null; }, sel);
/** tippt das Element (echter Fingertipp); wartet, bis es sichtbar und nicht verdeckt ist */
async function tipp(page, sel, warte = 8000) {
  const t0 = Date.now();
  for (;;) {
    await page.evaluate(q => { const n = document.querySelector(q); if (n) n.scrollIntoView({ block: 'nearest' }); }, sel);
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
const SCHRITTE = ['m11.mo', 'm11.plan', 'm11.liefern', 'm11.quittung', 'm12.fahrt', 'm12.emre', 'm12.karten', 'm13.fahrt', 'm13.yara', 'm13.farbe', 'm13.schild', 'm14.fahrt', 'm14.nico', 'm14.wette', 'm15.fahrt', 'm15.buchen', 'm15.stand', 'm16.besucher', 'm16.sortiment', 'frei'];

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const log = [];
  page.on('console', m => { if (m.type() === 'error') log.push(m.text()); }); page.on('pageerror', e => log.push('SEITE: ' + e.message));
  const bahn = async (nach, zone) => {
    await aktion(page); await page.waitForTimeout(500);
    await tipp(page, '[data-id="halt-' + nach + '"]'); await szeneWeg(page); await page.evaluate(() => GH.step(0.2));
    const s = await st(page); pruefe('Bahnfahrt: ' + nach, s.zone === zone, JSON.stringify([s.zone, s.step])); return s;
  };
  const zeile = async () => { await page.waitForTimeout(600); await page.evaluate(() => GH.step(0.1)); };
  try {
    await page.goto(URL, { waitUntil: 'load' });
    await page.waitForFunction(() => window.GH && GH.ready && document.querySelector('#ui button'), null, { timeout: 120000 });
    await page.evaluate(() => GH.starte('neu')); await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 });
    await szeneWeg(page);
    await page.evaluate(async ab => { await GH.send({ t: 'SetCamera', choice: 'schulter' }); await GH.bis(ab); }, process.env.AB || 'm11.mo');
    await page.waitForTimeout(5000);
    let s = await st(page);
    const ab = SCHRITTE.indexOf(s.step); const dran = st0 => SCHRITTE.indexOf(st0) >= ab;
    pruefe('Start im Schritt ' + s.step, ab >= 0, s.step);

    if (dran('m11.mo')) {
    console.log('M11 Zwei Hände mehr');
    pruefe('Weg zu Mo im Hof', await gehe(page, 'k:mo_hof')); await bild(page, 'mo-hof');
    await aktion(page); await bis(page, "GH.state().mission.step === 'm11.plan'"); await zeile();
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'verteilen');
    // Zurück muss den Bildschirm schließen (Nutzer-Meldung v0.2.0), danach noch einmal öffnen
    await tipp(page, '.gs-fokus .gs-zur'); pruefe('Zurück schließt die Aufgabe', await bis(page, () => !document.querySelector('.gs-fokus'), 3000));
    await aktion(page); await page.waitForTimeout(700);
    pruefe('Fertig-Taste ist ohne Auswahl gesperrt', await page.evaluate(() => !!document.querySelector('.gs-zuordnen .gs-haupt.gesperrt')));
    await tipp(page, '[data-id="karte-mira"] .gs-wahlt:nth-child(1)'); await tipp(page, '[data-id="karte-haus"] .gs-wahlt:nth-child(2)'); await bild(page, 'verteilt');
    await tipp(page, '.gs-zuordnen .gs-haupt'); await bis(page, "GH.state().mission.step === 'm11.liefern'"); s = await st(page);
    pruefe('Aufträge verteilt: du gehst zu Mira', s.step === 'm11.liefern' && s.flags.m11Du === 'mira', JSON.stringify([s.step, s.flags.m11Du]));
    await zeile(); pruefe('Weg zu Mira', await gehe(page, 'k:werkstatt'));
    await aktion(page); await bis(page, "GH.state().mission.step === 'm11.quittung'"); await zeile();
    pruefe('Weg zu Benno', await gehe(page, 'k:benno')); await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'benno-quittung');
    await szeneWeg(page); s = await st(page);
    pruefe('M11 erledigt, 40 Euro mehr', s.done.includes('M11') && s.cent === 15800 && s.step === 'm12.fahrt', JSON.stringify([s.step, s.cent]));
    await page.waitForTimeout(3200);
    }
    if (dran('m12.fahrt')) {
    console.log('M12 Kein Lagerplatz');
    pruefe('zur Haltestelle', await gehe(page, 'k:halt', 90));
    await aktion(page); await page.waitForTimeout(600); await bild(page, 'fahrplan-kiez');
    pruefe('Werftkai steht nicht im Fahrplan der Kiezstraße', !(await sichtbar(page, '[data-id="halt-werftkai"]')) && !!(await sichtbar(page, '[data-id="halt-suedstrand"]')));
    await tipp(page, '[data-id="halt-nordmarkt"]'); await szeneWeg(page); await page.evaluate(() => GH.step(0.2));
    pruefe('zur Haltestelle am Nordmarkt', await gehe(page, 'k:nm_schild', 40));
    await aktion(page); await page.waitForTimeout(600); await bild(page, 'fahrplan-nordmarkt');
    await tipp(page, '.gs-fokus .gs-zur'); pruefe('Zurück schließt den Fahrplan', await bis(page, () => !document.querySelector('.gs-fokus'), 3000));
    s = await bahn('werftkai', 'werftkai');
    pruefe('Schritt: Emre finden', s.step === 'm12.emre', s.step);
    await page.waitForTimeout(1500); await bild(page, 'werftkai-ankunft');
    pruefe('Weg zu Emre', await gehe(page, 'k:wk_emre', 60)); await bild(page, 'emre');
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'emre-szene'); await szeneWeg(page);
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'karten');
    // erst falsch (Dienstag), dann richtig
    await tipp(page, '[data-id="karte-schrauben"] .gs-wahlt:nth-child(2)'); await tipp(page, '[data-id="karte-kantine"] .gs-wahlt:nth-child(3)'); await tipp(page, '[data-id="karte-kran"] .gs-wahlt:nth-child(4)');
    await tipp(page, '.gs-zuordnen .gs-haupt'); await page.waitForTimeout(500); s = await st(page);
    pruefe('Dienstag wird abgelehnt, mit Hinweis', s.step === 'm12.karten' && /Dienstag/.test(await page.evaluate(() => document.querySelector('.gs-zuordnen .gs-fuss').textContent)), s.step);
    await bild(page, 'karten-falsch');
    await tipp(page, '[data-id="karte-schrauben"] .gs-wahlt:nth-child(1)'); await tipp(page, '.gs-zuordnen .gs-haupt'); await bis(page, "GH.state().mission.step === 'm13.fahrt'"); s = await st(page);
    pruefe('M12 erledigt, Emre ist Kontakt', s.done.includes('M12') && s.kontakte.includes('emre'), JSON.stringify([s.step, s.kontakte]));
    await page.waitForTimeout(3200);
    }
    if (dran('m13.fahrt')) {
    console.log('M13 Farbe für das Schild');
    pruefe('zur Haltestelle Werftkai', await gehe(page, 'k:wk_schild', 60));
    s = await bahn('speicherbogen', 'speicherbogen'); await page.waitForTimeout(1500); await bild(page, 'speicherbogen-ankunft');
    pruefe('Weg zu Yara', await gehe(page, 'k:sb_yara', 60)); await bild(page, 'yara');
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'yara-szene'); await szeneWeg(page);
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'farbe');
    await tipp(page, '[data-id="wahl-ankergold"]'); await bild(page, 'farbe-gewaehlt');
    await tipp(page, '.gs-zuordnen .gs-haupt'); await bis(page, "GH.state().mission.step === 'm13.schild'"); s = await st(page);
    pruefe('Entwurf im Rucksack', s.inv.schildentwurf === 1 && s.flags.schildFarbe === 'ankergold', JSON.stringify([s.inv, s.flags.schildFarbe]));
    await zeile(); await page.waitForTimeout(3000); await zeile();
    pruefe('zur Haltestelle Speicherbogen', await gehe(page, 'k:sb_schild', 60));
    await bahn('nordmarkt', 'nordmarkt'); pruefe('umsteigen', await gehe(page, 'k:nm_schild', 40)); await bahn('kiezstrasse', 'strasse');
    pruefe('zum Schaufenster', await gehe(page, 'k:schaufenster', 60)); await bild(page, 'schaufenster-vorher');
    await aktion(page); await bis(page, "GH.state().mission.step === 'm14.fahrt'"); s = await st(page);
    pruefe('M13 erledigt, Schild hängt', s.done.includes('M13') && s.flags.schildHaengt === true && !s.inv.schildentwurf, JSON.stringify([s.step, s.inv]));
    await page.evaluate(() => { GH.teleport({ x: 6.3, y: 0, z: 2.6 }, 0); GH.app.rig.setYaw(0); }); await page.waitForTimeout(1500); await bild(page, 'schaufenster-schild');
    await page.waitForTimeout(2500);
    }
    if (dran('m14.fahrt')) {
    console.log('M14 Rennen zum Rummelpier');
    pruefe('zum abgestellten Rad', await page.evaluate(() => { const f = GH.state().flags; return GH.walkTo({ x: f.radX, y: 0, z: f.radZ + 0.9 }, 90); }));
    await page.evaluate(() => GH.send({ t: 'Bike', tun: 'nehmen' })); await bis(page, "GH.state().flags.radModus === 'schiebt'");
    pruefe('mit dem Rad zur Haltestelle', await gehe(page, 'k:halt', 60));
    s = await bahn('suedstrand', 'suedstrand'); pruefe('Rad ist mitgekommen', s.rad === 'schiebt' && s.step === 'm14.nico', JSON.stringify([s.rad, s.step]));
    await page.waitForTimeout(1500); await bild(page, 'suedstrand-ankunft');
    pruefe('Weg zu Nico', await gehe(page, 'k:su_nico', 60)); await bild(page, 'nico');
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'nico-szene'); await szeneWeg(page); s = await st(page);
    pruefe('die Wette läuft', s.step === 'm14.wette', s.step);
    await tipp(page, '.hud-ex[data-ex="auf"]'); await bis(page, "GH.state().flags.radModus === 'faehrt'");
    await page.evaluate(() => { GH.teleport('k:su_start', Math.PI / 2); }); await fahre(page, 6, Math.PI / 2); await page.waitForTimeout(500); await bild(page, 'wette');
    s = await st(page); pruefe('Nico fährt mit', s.flags.nicoX > 1215 && s.x > 1225, JSON.stringify([s.flags.nicoX, s.x]));
    for (let i = 0; i < 12 && (await st(page)).step === 'm14.wette'; i++) await fahre(page, 2, Math.PI / 2);
    await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'nico-ziel'); await szeneWeg(page); s = await st(page);
    pruefe('M14 erledigt, vor Nico am Tor', s.done.includes('M14') && s.flags.wette === 'sieg' && s.kontakte.includes('nico') && s.step === 'm15.fahrt', JSON.stringify([s.step, s.flags.wette, s.kontakte]));
    await page.evaluate(() => { GH.app.rig.setYaw(Math.PI); }); await page.waitForTimeout(3200); await bild(page, 'rummelpier');
    }
    if (dran('m15.fahrt')) {
    console.log('M15 Der freie Stand');
    pruefe('zur Haltestelle Rummelpier', await gehe(page, 'k:su_pier_schild', 60));
    s = await bahn('nordmarkt', 'nordmarkt'); pruefe('Schritt: buchen', s.step === 'm15.buchen', s.step);
    if (s.rad === 'schiebt') { await tipp(page, '.hud-ex[data-ex="abstellen"]'); await bis(page, "GH.state().flags.radModus === 'steht'"); }
    pruefe('Weg zur Markthalle', await gehe(page, 'k:nm_halle', 60)); await aktion(page); await bis(page, "GH.state().mission.step === 'm15.stand'"); s = await st(page);
    pruefe('Probeschicht gebucht', s.step === 'm15.stand' && s.kontakte.includes('marktmeister'), JSON.stringify([s.step, s.kontakte]));
    await zeile(); pruefe('Weg zum Stand', await gehe(page, 'k:nm_stand', 60)); await bild(page, 'stand');
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'mo-stand'); await szeneWeg(page); s = await st(page);
    pruefe('M15 erledigt, Rang 3', s.done.includes('M15') && s.rang === 3 && s.step === 'm16.besucher', JSON.stringify([s.step, s.rang]));
    await page.waitForTimeout(7500);
    }
    if (dran('m16.besucher')) {
    console.log('M16 Erste Auslage');
    pruefe('Weg zu Else', await gehe(page, 'k:nm_uhr', 60)); await aktion(page); await bis(page, "GH.state().flags.wunsch === 1"); await zeile();
    pruefe('Weg zu Levin', await gehe(page, 'k:nm_levin', 60)); await bild(page, 'levin'); await aktion(page); await bis(page, "GH.state().mission.step === 'm16.sortiment'"); s = await st(page);
    pruefe('beide Wünsche gehört', s.step === 'm16.sortiment', JSON.stringify([s.step, s.flags.wunsch]));
    await zeile(); pruefe('zurück zum Stand', await gehe(page, 'k:nm_stand', 60));
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'sortiment');
    await tipp(page, '[data-id="wahl-010"]'); await tipp(page, '[data-id="wahl-001"]'); await tipp(page, '.gs-zuordnen .gs-haupt'); await page.waitForTimeout(500);
    pruefe('falsche Auslage wird abgelehnt', (await st(page)).step === 'm16.sortiment');
    await tipp(page, '[data-id="wahl-007"]'); await bild(page, 'sortiment-gewaehlt');
    await tipp(page, '.gs-zuordnen .gs-haupt'); await bis(page, "GH.state().mission.step === 'm17.umschlag'"); s = await st(page);
    pruefe('M16 erledigt: 16 Missionen, 60 Euro mehr', s.done.length === 16 && s.step === 'm17.umschlag' && s.cent === 21800, JSON.stringify([s.step, s.done.length, s.cent]));
    await page.waitForTimeout(4200); await bild(page, 'teil2-ende'); await page.waitForTimeout(4500);
    await page.evaluate(() => GH.session.save('test')).catch(() => {});
    await page.waitForTimeout(800); await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => window.GH && GH.ready && document.querySelector('#ui button'), null, { timeout: 120000 });
    await page.evaluate(() => GH.starte('weiter')); await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 });
    await page.waitForTimeout(1200); s = await st(page);
    pruefe('nach dem Neuladen stimmt der Stand', s.step === 'm17.umschlag' && s.done.length === 16 && s.cent === 21800 && s.zone === 'nordmarkt' && s.flags.schildHaengt === true, JSON.stringify([s.step, s.done.length, s.cent, s.zone]));
    await bild(page, 'geladen');
    }
    const info = await page.evaluate(() => GH.info()); console.log('  Bild:', JSON.stringify(info));
  } catch (e) { fehler.push('ABBRUCH: ' + e.message); console.log('  ABBRUCH ' + e.message); await bild(page, 'abbruch').catch(() => {}); }
  pruefe('keine Fehler in der Konsole', log.length === 0, log.slice(0, 4).join(' | '));
  await browser.close();
  console.log(`\n${ok} ok, ${fehler.length} Fehler`); for (const f of fehler) console.log(' - ' + f);
  console.log('FERTIG');
  process.exit(fehler.length ? 1 : 0);
})();

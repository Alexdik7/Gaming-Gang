// Browser-Durchlauf von Etappe 2 Teil 3 (M17–M22) gegen den fertigen Build, mit echten Fingertipps.
// Aufruf: node tools/e2e4.cjs [bildordner] [url]   – Server vorher: node tools/server.cjs 8090
// GROESSE=844x390 prüft das Querformat, AB=m20.heim beginnt später, HAUS=benno|eigen|falkenberg|genossenschaft wählt in M21. M01–M16 werden per GH.bis übersprungen.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'tests', 'shots', 'e2e4'));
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
const SCHRITTE = ['m17.umschlag', 'm17.termin', 'm18.fahrt', 'm18.juna', 'm18.foto', 'm19.fahrt', 'm19.rika', 'm19.pruefen', 'm20.heim', 'm20.klingeln', 'm21.versammlung', 'm21.wahl', 'm22.fahrt', 'm22.ede', 'm22.foto', 'frei'];
const HAUS = process.env.HAUS || 'genossenschaft';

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
    await page.evaluate(async ab => { await GH.send({ t: 'SetCamera', choice: 'schulter' }); await GH.bis(ab); }, process.env.AB || 'm17.umschlag');
    await page.waitForTimeout(5000);
    let s = await st(page);
    const ab = SCHRITTE.indexOf(s.step); const dran = st0 => SCHRITTE.indexOf(st0) >= ab;
    pruefe('Start im Schritt ' + s.step, ab >= 0, s.step);
    const fuss = () => page.evaluate(() => (document.querySelector('.gs-zuordnen .gs-fuss') || {}).textContent || '');
    const zurueck = async name => { await tipp(page, '.gs-fokus .gs-zur'); pruefe('Zurück schließt: ' + name, await bis(page, () => !document.querySelector('.gs-fokus'), 3000)); await aktion(page); await page.waitForTimeout(700); };

    if (dran('m17.umschlag')) {
    console.log('M17 Der rote Umschlag');
    pruefe('Nachricht von Benno ist da', await page.evaluate(() => GH.state().messages.some(m => m.id === 'msg:benno:umschlag')));
    pruefe('zur Haltestelle am Nordmarkt', await gehe(page, 'k:nm_schild', 60));
    await aktion(page); await page.waitForTimeout(600);
    pruefe('Glasviertel ist noch nicht wählbar', !(await sichtbar(page, '[data-id="halt-glasviertel"]:not(.gesperrt):not([disabled])')) || (await page.evaluate(async () => !(await GH.send({ t: 'RideTram', nach: 'glasviertel' })).ok)));
    await tipp(page, '[data-id="halt-kiezstrasse"]'); await szeneWeg(page); await page.evaluate(() => GH.step(0.2));
    pruefe('zum Schaufenster', await gehe(page, 'k:schaufenster', 60));
    await page.evaluate(() => { GH.app.rig.setYaw(0); }); await page.waitForTimeout(1200); await bild(page, 'umschlag');
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'benno-umschlag'); await szeneWeg(page); s = await st(page);
    pruefe('Schritt: Termin wählen', s.step === 'm17.termin', s.step);
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'termin'); await zurueck('Termin');
    pruefe('Fertig-Taste ist ohne Auswahl gesperrt', await page.evaluate(() => !!document.querySelector('.gs-zuordnen .gs-haupt.gesperrt')));
    await tipp(page, '[data-id="wahl-mi"]'); await tipp(page, '.gs-zuordnen .gs-haupt'); await page.waitForTimeout(500);
    pruefe('falscher Termin wird abgelehnt, mit Hinweis', (await st(page)).step === 'm17.termin' && (await fuss()).length > 10, await fuss()); await bild(page, 'termin-falsch');
    await tipp(page, '[data-id="wahl-do"]'); await tipp(page, '.gs-zuordnen .gs-haupt'); await bis(page, "GH.state().mission.step === 'm18.fahrt'"); s = await st(page);
    pruefe('M17 erledigt, Gebäudeakte da', s.done.includes('M17') && s.flags.gebaeudeakte === true && s.step === 'm18.fahrt', JSON.stringify([s.step, s.flags.gebaeudeakte]));
    await page.waitForTimeout(3200);
    }
    if (dran('m18.fahrt')) {
    console.log('M18 Das zweite Foto');
    pruefe('zur Haltestelle', await gehe(page, 'k:halt', 90)); await bahn('nordmarkt', 'nordmarkt');
    pruefe('umsteigen', await gehe(page, 'k:nm_schild', 40)); s = await bahn('speicherbogen', 'speicherbogen');
    pruefe('Schritt: Juna finden', s.step === 'm18.juna', s.step);
    pruefe('Weg zu Juna', await gehe(page, 'k:sb_juna', 60)); await page.waitForTimeout(1200); await bild(page, 'juna');
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'juna-szene'); await szeneWeg(page);
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'fotovergleich');
    pruefe('zwei Bilder zum Vergleichen sind zu sehen', await page.evaluate(() => { const b = [...document.querySelectorAll('.gs-hallen svg')]; return b.length === 2 && b.every(n => { const r = n.getBoundingClientRect(); return r.width > 90 && r.height > 50; }); }));
    await zurueck('Fotovergleich');
    await tipp(page, '[data-id="wahl-turm"]'); await tipp(page, '.gs-zuordnen .gs-haupt'); await page.waitForTimeout(500);
    pruefe('falsches Detail wird abgelehnt', (await st(page)).step === 'm18.foto' && (await fuss()).length > 10, await fuss());
    await tipp(page, '[data-id="wahl-fluegel"]'); await bild(page, 'fotovergleich-gewaehlt');
    await tipp(page, '.gs-zuordnen .gs-haupt'); await bis(page, "GH.state().mission.step === 'm19.fahrt'"); s = await st(page);
    pruefe('M18 erledigt, Juna ist Kontakt', s.done.includes('M18') && s.kontakte.includes('juna') && s.flags.fotovergleich === true, JSON.stringify([s.step, s.kontakte]));
    await page.waitForTimeout(3200);
    }
    if (dran('m19.fahrt')) {
    console.log('M19 Was ist ein Haus wert?');
    pruefe('zur Haltestelle Speicherbogen', await gehe(page, 'k:sb_schild', 60));
    s = await bahn('glasviertel', 'glasviertel'); pruefe('Schritt: Rika finden', s.step === 'm19.rika', s.step);
    await page.waitForTimeout(1500); await page.evaluate(() => { GH.app.rig.setYaw(0); }); await page.waitForTimeout(1500); await bild(page, 'glasviertel-ankunft');
    pruefe('Weg zu Rika', await gehe(page, 'k:gv_rika', 60)); await page.waitForTimeout(1200); await bild(page, 'rika');
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'rika-szene'); await szeneWeg(page);
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'expose'); await zurueck('Exposé');
    await tipp(page, '[data-id="karte-preis"] .gs-wahlt:nth-child(1)'); await tipp(page, '[data-id="karte-flaeche"] .gs-wahlt:nth-child(1)'); await tipp(page, '[data-id="karte-wohnrecht"] .gs-wahlt:nth-child(2)');
    await tipp(page, '.gs-zuordnen .gs-haupt'); await page.waitForTimeout(500);
    pruefe('falsche Prüfung wird abgelehnt', (await st(page)).step === 'm19.pruefen' && (await fuss()).length > 10, await fuss()); await bild(page, 'expose-falsch');
    await tipp(page, '[data-id="karte-flaeche"] .gs-wahlt:nth-child(2)'); await tipp(page, '.gs-zuordnen .gs-haupt'); await bis(page, "GH.state().mission.step === 'm20.heim'"); s = await st(page);
    pruefe('M19 erledigt, Rika ist Kontakt, kein Geld verschenkt', s.done.includes('M19') && s.kontakte.includes('rika') && s.cent === 21800, JSON.stringify([s.step, s.kontakte, s.cent]));
    await page.waitForTimeout(3200);
    }
    if (dran('m20.heim')) {
    console.log('M20 Drei Klingeln');
    pruefe('zur Haltestelle Glasviertel', await gehe(page, 'k:gv_schild', 60)); await bahn('nordmarkt', 'nordmarkt');
    pruefe('umsteigen', await gehe(page, 'k:nm_schild', 40)); s = await bahn('kiezstrasse', 'strasse');
    pruefe('Schritt: im Haus fragen', s.step === 'm20.klingeln', s.step);
    pruefe('Weg zu Else im Hof', await gehe(page, 'k:else_hof', 120)); await page.waitForTimeout(1200); await bild(page, 'else-hof');
    await aktion(page); await bis(page, "GH.state().flags.zusagen === 1"); await zeile(); await zeile();
    pruefe('Else sagt zu', (await st(page)).flags.zusagen === 1, JSON.stringify((await st(page)).flags.zusagen));
    pruefe('Weg zu Benno', await gehe(page, 'k:benno', 60)); await aktion(page); await bis(page, "GH.state().flags.zusagen === 3"); await zeile(); await zeile();
    pruefe('Weg zu Mo', await gehe(page, 'k:mo_hof', 60)); await bild(page, 'mo-hof'); await aktion(page); await bis(page, "GH.state().mission.step === 'm21.versammlung'"); s = await st(page);
    pruefe('M20 erledigt: drei Zusagen, Mieterrat', s.done.includes('M20') && s.flags.zusagen === 7 && s.flags.mieterrat === true, JSON.stringify([s.step, s.flags.zusagen]));
    await page.waitForTimeout(3200);
    }
    if (dran('m21.versammlung')) {
    console.log('M21 Wem gehört Eck 24?');
    pruefe('Weg zu Benno', await gehe(page, 'k:benno', 60)); await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'versammlung'); await szeneWeg(page);
    pruefe('Schritt: unterschreiben', (await st(page)).step === 'm21.wahl');
    await aktion(page); await page.waitForTimeout(700); await bild(page, 'hauswahl'); await zurueck('Hauswahl');
    pruefe('vier Wege stehen zur Wahl', await page.evaluate(() => ['benno', 'eigen', 'falkenberg', 'genossenschaft'].every(k => document.querySelector('[data-id="wahl-' + k + '"]'))));
    await tipp(page, '[data-id="wahl-' + HAUS + '"]'); await tipp(page, '.gs-zuordnen .gs-haupt'); await page.waitForTimeout(500);
    pruefe('erst nachfragen, dann gilt es', (await st(page)).step === 'm21.wahl' && /Wirklich|gilt/i.test(await page.evaluate(() => document.querySelector('.gs-zuordnen .gs-haupt').textContent + ' ' + ((document.querySelector('.gs-zuordnen .gs-fuss') || {}).textContent || ''))));
    await bild(page, 'hauswahl-sicher');
    await tipp(page, '.gs-zuordnen .gs-haupt'); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'unterschrift'); await szeneWeg(page); s = await st(page);
    pruefe('M21 erledigt: ' + HAUS + ', Wohnrecht bleibt', s.done.includes('M21') && s.flags.haus === HAUS && s.flags.wohnrecht === true && s.step === 'm22.fahrt', JSON.stringify([s.step, s.flags.haus]));
    await page.waitForTimeout(4200); await bild(page, 'banner-haus'); await page.waitForTimeout(4000);
    await page.evaluate(() => { GH.teleport({ x: 4, y: 0, z: 5.2 }, 0); GH.app.rig.setYaw(0); }); await page.waitForTimeout(1800); await bild(page, 'eck24-' + HAUS);
    }
    if (dran('m22.fahrt')) {
    console.log('M22 Schichtende');
    pruefe('zur Haltestelle', await gehe(page, 'k:halt', 90)); await bahn('nordmarkt', 'nordmarkt');
    pruefe('umsteigen', await gehe(page, 'k:nm_schild', 40)); s = await bahn('werftkai', 'werftkai');
    pruefe('Schritt: Ede finden', s.step === 'm22.ede', s.step);
    pruefe('Weg zu Ede', await gehe(page, 'k:wk_ede', 60)); await page.waitForTimeout(1200); await bild(page, 'ede');
    await aktion(page); await bis(page, "GH.state().mission.step === 'm22.foto'"); await zeile();
    pruefe('Ede ist Kontakt', (await st(page)).kontakte.includes('ede'));
    await aktion(page); await szeneDa(page); await page.waitForTimeout(2600); await bild(page, 'ede-foto'); await szeneWeg(page); s = await st(page);
    pruefe('M22 erledigt: 22 Missionen, Rang 4, Werftzugang', s.done.length === 22 && s.step === 'frei' && s.rang === 4 && s.flags.werftzugang === true && s.cent === 21800, JSON.stringify([s.step, s.done.length, s.rang, s.cent]));
    await page.waitForTimeout(4200); await bild(page, 'rang4'); await page.waitForTimeout(4500);
    await page.evaluate(() => GH.session.save('test')).catch(() => {});
    await page.waitForTimeout(800); await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => window.GH && GH.ready && document.querySelector('#ui button'), null, { timeout: 120000 });
    await page.evaluate(() => GH.starte('weiter')); await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 });
    await page.waitForTimeout(1200); s = await st(page);
    pruefe('nach dem Neuladen stimmt der Stand', s.step === 'frei' && s.done.length === 22 && s.zone === 'werftkai' && s.flags.haus === HAUS, JSON.stringify([s.step, s.done.length, s.zone, s.flags.haus]));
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

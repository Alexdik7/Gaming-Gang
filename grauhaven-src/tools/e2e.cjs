// Browser-Durchlauf von Etappe 1 gegen den fertigen Build (unter dem Pages-Unterpfad).
// Aufruf: node tools/e2e.cjs [bildordner] [url]   – Server vorher: node tools/server.cjs 8090
// Die Zeit wird über window.GH vorgespult (Software-Grafik ist langsam); Bedienung läuft über echte Fingertipps.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'tests', 'shots', 'e2e'));
const URL = process.argv[3] || 'http://localhost:8090/Gaming-Gang/grauhaven/';
const NUR = process.env.TEIL || '';
fs.mkdirSync(OUT, { recursive: true });
let ok = 0; const fehler = []; const mess = [];
const pruefe = (name, bed, info = '') => { if (bed) { ok++; console.log('  ok   ' + name); } else { fehler.push(name + (info ? ' → ' + info : '')); console.log('  FEHL ' + name + (info ? ' → ' + info : '')); } };

async function neu(browser, w = 390, h = 844) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); const log = [];
  page.on('console', m => { if (m.type() === 'error') log.push(m.text()); });
  page.on('pageerror', e => log.push('SEITE: ' + e.message));
  return { ctx, page, log };
}
const st = page => page.evaluate(() => { const s = GH.state(); return { step: s.mission.step, cur: s.mission.current, done: s.mission.done, cent: s.cent, zone: s.player.zone, cam: s.camera, inv: s.inventory, hofWeg: s.mission.hofWeg, tag: s.clock.day, min: s.clock.minute, rc: s.receipts.map(r => r.id), szene: s.flags.szene || '', phone: s.phone, pos: s.player.pos, look: !!s.player.look, wetter: s.weather }; });
const bild = async (page, name) => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await page.screenshot({ path: path.join(OUT, name + '.png') }); };
async function laden(page) {
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => window.GH && GH.ready && document.querySelector('#ui button'), null, { timeout: 120000 });
}
/** tippt die sichtbare Taste, deren Text passt (echter Fingertipp) */
async function tippe(page, text, opt = {}) {
  const t0 = Date.now();
  for (;;) {
    const box = await page.evaluate(tx => {
      const re = new RegExp(tx, 'i');
      for (const b of document.querySelectorAll('#ui button, #ui [role=button]')) {
        const r = b.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
        const cs = getComputedStyle(b); if (cs.visibility === 'hidden' || cs.display === 'none' || b.disabled) continue;
        if (!re.test((b.textContent || '') + ' ' + (b.getAttribute('aria-label') || ''))) continue;
        let e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (!e || !(b === e || b.contains(e))) { b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (!e || !(b === e || b.contains(e))) continue; return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      } return null;
    }, text);
    if (box) { await page.touchscreen.tap(box.x, box.y); await page.waitForTimeout(opt.nach ?? 250); return true; }
    if (Date.now() - t0 > (opt.warte ?? 8000)) {
      const da = await page.evaluate(() => [...document.querySelectorAll('#ui button')].filter(b => b.getBoundingClientRect().width > 8).map(b => (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 40)));
      if (opt.weich) return false;
      throw new Error('Taste „' + text + '“ nicht gefunden. Sichtbar: ' + JSON.stringify(da));
    }
    await page.waitForTimeout(150);
  }
}
const sende = (page, body) => page.evaluate(b => GH.send(b).then(r => ({ ok: r.ok, reason: r.reason, hint: r.hint, repeated: !!r.repeated })), body);
const gehe = (page, p, sek = 120) => page.evaluate(([q, s]) => GH.walkTo(q, s), [p, sek]);
const szeneWeg = async page => { await page.waitForFunction(() => GH.szene(), null, { timeout: 20000 }).catch(() => {}); await page.evaluate(() => GH.skipScene()); await page.waitForFunction(() => !GH.szene() && !GH.state().flags.szene && GH.state().mission.step !== 'm01.bahn', null, { timeout: 30000 }); await page.waitForTimeout(300); };
const aktion = async page => {
  await page.evaluate(() => GH.step(0.2)); await page.waitForTimeout(350);
  const r = await page.evaluate(() => { const n = document.querySelector('.hud-akt'); if (!n) return null; const q = n.getBoundingClientRect(); const z = n.closest('.hud-akt-zeile'); return q.width > 8 && !(z && z.classList.contains('aus')) ? { x: q.left + q.width / 2, y: q.top + q.height / 2, t: (z || n).textContent } : null; });
  if (!r) throw new Error('kein Aktionsknopf sichtbar'); await page.touchscreen.tap(r.x, r.y); await page.waitForTimeout(350); return r.t;
};
const leistung = async (page, ort) => { await page.waitForTimeout(2500); const i = await page.evaluate(() => GH.info()); mess.push({ ort, ...i }); return i; };

async function durchlauf(browser, o) {
  const { ctx, page, log } = await neu(browser, o.w, o.h);
  console.log('\n== Durchlauf ' + o.name + ' ==');
  await laden(page); await bild(page, o.name + '-00-titel');
  await tippe(page, 'Neues Spiel'); await tippe(page, 'Neu beginnen', { weich: true, warte: 1200 });
  await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 });
  await page.waitForTimeout(1500); if (o.bilder) await bild(page, o.name + '-01-bahn');
  await szeneWeg(page);
  let s = await st(page); pruefe('M01: nach der Bahn steuert der Spieler (Schritt m01.haustuer)', s.step === 'm01.haustuer', s.step); pruefe('Konto startet bei 0', s.cent === 0, s.cent);
  if (o.kamera !== s.cam) { await tippe(page, 'Ich|Schulter|Kamera'); await page.waitForTimeout(700); s = await st(page); }
  pruefe('Kamera ' + o.kamera + ' gewählt', s.cam === o.kamera, s.cam);
  if (o.bilder) { await bild(page, o.name + '-02-strasse'); await leistung(page, 'Straße, Regen'); }
  pruefe('Weg ins Treppenhaus', await gehe(page, 'k:flur0')); s = await st(page); pruefe('Schritt m01.brief', s.step === 'm01.brief', s.step);
  if (o.bilder) await bild(page, o.name + '-03-treppenhaus');
  await aktion(page); if (o.bilder) await bild(page, o.name + '-04-briefkasten');
  await tippe(page, 'herausnehmen', { weich: true, warte: 2500 }); await tippe(page, 'Öffnen');
  await page.waitForFunction(() => GH.state().cent === 8000, null, { timeout: 15000 }); if (o.bilder) await bild(page, o.name + '-05-brief');
  pruefe('Umschlag: 80 € gebucht', (await st(page)).cent === 8000);
  let r = await sende(page, { t: 'OpenEnvelope' }); s = await st(page); pruefe('Umschlag zweimal: kein zweites Geld', s.cent === 8000 && s.rc.filter(x => x.includes('umschlag')).length === 1, JSON.stringify(r));
  await tippe(page, 'Einstecken|weglegen|Schließen', { weich: true }); await page.evaluate(() => GH.app.ui.closeAll()); await page.waitForTimeout(400);
  pruefe('Treppe hoch bis zur Wohnungstür', await gehe(page, 'k:galerie', 200)); if (o.bilder) await bild(page, o.name + '-06-galerie');
  await aktion(page); await page.waitForFunction(() => GH.state().mission.step === 'm02.spiegel', null, { timeout: 15000 });
  pruefe('M01 abgeschlossen', (await st(page)).done.includes('M01'));
  await page.waitForTimeout(3200); // Missionsbanner
  pruefe('Weg zum Spiegel', await gehe(page, 'k:spiegel')); if (o.bilder) { await bild(page, o.name + '-07-wohnung'); await leistung(page, 'Wohnung'); }
  await aktion(page); await page.waitForTimeout(900); if (o.bilder) await bild(page, o.name + '-08-editor');
  if (o.vorlage === 'C') { await tippe(page, 'Vorlage C'); await page.waitForTimeout(1200); }
  await tippe(page, 'Schnellstart'); await page.waitForTimeout(400); if (o.bilder) await bild(page, o.name + '-09-herkunft');
  await tippe(page, o.herkunft || 'Kiezkind'); await page.waitForTimeout(300);
  await tippe(page, 'Fertig'); await page.waitForTimeout(400); if (o.bilder) await bild(page, o.name + '-10-zusammenfassung');
  await tippe(page, 'So bleibe ich'); await page.waitForFunction(() => GH.state().mission.step === 'm03.fenster', null, { timeout: 15000 });
  s = await st(page); pruefe('M02: Figur bestätigt', s.look && s.done.includes('M02')); await page.evaluate(() => GH.app.ui.closeAll()); await page.waitForTimeout(3200);
  if (o.bilder) await bild(page, o.name + '-11-figur');
  pruefe('Weg zum Fenster', await gehe(page, 'k:fenster')); await aktion(page);
  await page.waitForTimeout(o.bilder ? 4200 : 300); if (o.bilder) await bild(page, o.name + '-12-kalle');
  await szeneWeg(page); s = await st(page); pruefe('Nach Kalles Szene: Schritt m03.blick', s.step === 'm03.blick', s.step);
  await aktion(page); await page.waitForFunction(() => GH.state().mission.step === 'm03.tuer', null, { timeout: 15000 }); await page.waitForTimeout(2800);
  pruefe('Weg zur Tür', await gehe(page, 'k:wohnung_tuer')); await aktion(page);
  await page.waitForTimeout(o.bilder ? 3500 : 300); if (o.bilder) await bild(page, o.name + '-13-mo');
  await szeneWeg(page); s = await st(page);
  pruefe('M03 abgeschlossen, Handy frei, Uhr läuft', s.done.includes('M03') && s.phone.freigeschaltet && s.step === 'm04.toepfe', JSON.stringify([s.step, s.phone]));
  const m0 = s.min; await page.evaluate(() => GH.step(5)); pruefe('Uhr läuft (48 Spielminuten je Minute)', Math.abs(((await st(page)).min - m0) - 4) <= 1);
  if (o.bilder) await bild(page, o.name + '-14-mo-in-der-wohnung');
  // M04: ein Topf über die Bedienung, die anderen per Befehl
  pruefe('Weg zur Fensterbank', await gehe(page, 'k:fenster')); await aktion(page); await page.waitForTimeout(900); if (o.bilder) await bild(page, o.name + '-15-fensterbank');
  await tippe(page, 'Untersuchen'); await page.waitForTimeout(500);
  await tippe(page, 'fotografieren'); await page.waitForTimeout(900); if (o.bilder) await bild(page, o.name + '-16-sucher');
  await tippe(page, 'Auslösen|Foto|Aufnehmen', { weich: true, warte: 2500 }); await page.waitForTimeout(900);
  await page.evaluate(() => GH.app.ui.closeAll()); await page.waitForTimeout(500);
  for (const pot of ['topf1', 'topf2', 'topf3']) { await sende(page, { t: 'ExaminePot', pot }); await sende(page, { t: 'PhotographPot', pot }); }
  s = await st(page); pruefe('M04: drei Fotos, Paula antwortet', s.step === 'm04.paula', s.step);
  const msg = await page.evaluate(() => GH.state().messages.filter(m => m.kontakt === 'paula' && !m.gelesen && m.von === 'paula').map(m => m.id));
  if (o.bilder) { await page.evaluate(() => GH.app.ui.openPhone('chat')); await page.waitForTimeout(900); await bild(page, o.name + '-17-handy-chat'); await page.evaluate(() => GH.app.ui.closeAll()); await page.evaluate(() => GH.app.ui.openPhone()); await page.waitForTimeout(900); await bild(page, o.name + '-18-handy'); await page.evaluate(() => GH.app.ui.closeAll()); }
  for (const id of msg) await sende(page, { t: 'ReadMessage', msg: id });
  s = await st(page); pruefe('M04 abgeschlossen', s.done.includes('M04') && s.step === 'm05.glocke', s.step);
  r = await sende(page, { t: 'PickBell', pot: 'topf1' }); pruefe('Unreifer Topf: Pflücken abgelehnt', !r.ok, JSON.stringify(r));
  r = await sende(page, { t: 'PickBell', pot: 'topf3' }); pruefe('Reife Glocke gepflückt', r.ok, JSON.stringify(r));
  pruefe('Weg zum Tisch', await gehe(page, 'k:tisch')); await aktion(page); await page.waitForTimeout(900); if (o.bilder) await bild(page, o.name + '-19-tisch');
  await page.evaluate(() => GH.app.ui.closeAll()); r = await sende(page, { t: 'PackSample', box: 'original', aroma: 'ohne' });
  s = await st(page); pruefe('M05: Muster verpackt, kein Geld', r.ok && s.inv.muster001 === 1 && s.cent === 8000 && s.done.includes('M05'), JSON.stringify([r, s.inv, s.cent]));
  const ord = await page.evaluate(() => GH.state().orders.map(o => o.id + ':' + o.status)); pruefe('Benno bietet einen Auftrag an', ord.join() === 'order:benno-001:angeboten', ord.join());
  r = await sende(page, { t: 'DeliverSample', order: 'order:benno-001' }); pruefe('Übergabe ohne Annahme abgelehnt', !r.ok);
  if (o.bilder) { await page.evaluate(() => GH.app.ui.openPhone('auftraege')); await page.waitForTimeout(900); await bild(page, o.name + '-20-auftrag'); await tippe(page, 'Annehmen'); await page.waitForTimeout(600); await page.evaluate(() => GH.app.ui.closeAll()); }
  else await sende(page, { t: 'AcceptOrder', order: 'order:benno-001' });
  s = await st(page); pruefe('Auftrag angenommen', s.step === 'm06.hof', s.step);
  await page.waitForTimeout(3000);
  // Weg in den Hof
  pruefe('Treppe hinunter', await gehe(page, 'k:haus_vor', 200));
  if (o.vorkauf) { pruefe('Weg zur Kasse', await gehe(page, 'k:laden_kasse')); await aktion(page); await page.waitForTimeout(800); if (o.bilder) await bild(page, o.name + '-21-kasse'); await tippe(page, 'Kaufen'); await page.waitForFunction(() => GH.state().cent === 7200, null, { timeout: 15000 }); await page.evaluate(() => GH.app.ui.closeAll()); pruefe('Topf gekauft: 72 €', (await st(page)).cent === 7200); }
  if (o.weg === 'gasse') {
    if (o.vorkauf) await gehe(page, 'k:laden_vor');
    if (o.zu) { await page.evaluate(() => GH.setClock(180)); const z = await page.evaluate(() => { const w = GH.waypoint(); const s = GH.state(); const pts = GH.app.world.route(s.player.pos, w.pos, s); const r = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5); for (let k = 0; k <= n; k++) { const z = GH.app.world.zoneAt({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n, z: a.z + (b.z - a.z) * k / n }); if (r[r.length - 1] !== z) r.push(z); } } return { r, zu: !GH.app.world.doorOpen('tuer:laden_vorn', s) }; }); pruefe('03:00 Uhr: Laden zu, Route führt über die Gasse', z.zu && z.r.includes('gasse') && !z.r.includes('laden'), JSON.stringify(z));
      await page.evaluate(() => { GH.teleport({ x: 4, y: 0, z: 0.9 }, 0); GH.step(3, { x: 0, z: 1, sprint: false }, 0); }); pruefe('Geschlossene Ladentür hält die Figur auf', (await st(page)).zone === 'strasse'); if (o.bilder) await bild(page, o.name + '-21-laden-zu'); }
    pruefe('Weg durch die Gasse', await gehe(page, 'k:gasse_s') && await gehe(page, 'k:gasse_n')); if (o.bilder) await bild(page, o.name + '-22-gasse');
  } else { pruefe('Weg durch den Laden', await gehe(page, 'k:laden_m') && await gehe(page, 'k:hof_tuer')); if (o.bilder) { await page.evaluate(() => GH.teleport('k:laden_m', 0)); await bild(page, o.name + '-22-laden'); await leistung(page, 'Laden'); await gehe(page, 'k:hof_tuer'); } }
  pruefe('Weg zu Benno', await gehe(page, 'k:benno')); s = await st(page);
  pruefe('Im Hof, Weg „' + o.weg + '“ gemerkt', s.zone === 'hof' && s.hofWeg === o.weg && s.step === 'm06.benno', JSON.stringify([s.zone, s.hofWeg, s.step]));
  if (o.bilder) { await bild(page, o.name + '-23-hof'); await leistung(page, 'Innenhof'); }
  const vor = s.cent; await aktion(page); await page.waitForTimeout(1200); if (o.bilder) { await bild(page, o.name + '-24-uebergabe'); await leistung(page, 'Übergabe'); }
  // Doppeltipp auf „Muster übergeben“
  const b = await page.evaluate(() => { for (const x of document.querySelectorAll('#ui button')) if (/übergeben/i.test(x.textContent || '')) { const q = x.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; } return null; });
  if (!b) throw new Error('Taste „Muster übergeben“ fehlt');
  for (let i = 0; i < (o.tipps || 1); i++) { await page.touchscreen.tap(b.x, b.y); await page.waitForTimeout(40); }
  await page.waitForFunction(v => GH.state().cent === v + 1300, vor, { timeout: 15000 }); await page.waitForTimeout(900); if (o.bilder) await bild(page, o.name + '-25-quittung');
  await tippe(page, 'Weiter', { weich: true }); await page.evaluate(() => GH.app.ui.closeAll());
  await page.waitForTimeout(o.bilder ? 1500 : 200); if (o.bilder) await bild(page, o.name + '-26-benno-szene');
  await szeneWeg(page); s = await st(page);
  const soll = o.vorkauf ? 8500 : 9300;
  pruefe(`Abnahme ${o.name}: ${soll / 100} €, Innenhof, Kamera ${o.kamera}, Muster 0, eine Auszahlung, M06 fertig`, s.cent === soll && s.zone === 'hof' && s.cam === o.kamera && !s.inv.muster001 && s.rc.filter(x => x.includes('order:benno-001')).length === 1 && s.done.includes('M06') && s.step === 'm07.mira', JSON.stringify(s));
  r = await sende(page, { t: 'DeliverSample', order: 'order:benno-001' }); pruefe('Übergabe wiederholt: kein zweites Geld', (await st(page)).cent === soll, JSON.stringify(r));
  await page.waitForTimeout(3000); if (o.bilder) await bild(page, o.name + '-27-frei');
  // Schließen und neu starten
  await page.evaluate(() => GH.session.save('test')); await page.waitForTimeout(300);
  await laden(page); if (o.bilder) await bild(page, o.name + '-28-titel-mit-stand');
  await tippe(page, 'Weiterspielen'); await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 }); await page.waitForTimeout(800);
  s = await st(page); pruefe(`Nach Neustart: ${soll / 100} €, im Hof, Kamera ${o.kamera}, M06 fertig`, s.cent === soll && s.zone === 'hof' && s.cam === o.kamera && s.done.includes('M06'), JSON.stringify(s));
  if (o.bilder) await bild(page, o.name + '-29-weiter');
  if (o.schlafen) {
    pruefe('Weg nach Hause zum Bett', await gehe(page, 'k:haus_vor', 200) && await gehe(page, 'k:bett', 300)); await aktion(page); await page.waitForTimeout(700); if (o.bilder) await bild(page, o.name + '-30-bett');
    await tippe(page, 'Schlafen'); await page.waitForFunction(() => GH.state().clock.day === 2, null, { timeout: 15000 }); await page.waitForTimeout(1200); if (o.bilder) await bild(page, o.name + '-31-tagesbericht');
    const txt = await page.evaluate(() => document.querySelector('#ui').innerText); pruefe('Tagesbericht nennt 80, 13 und 93 €', /80/.test(txt) && /13/.test(txt) && /93/.test(txt), txt.slice(0, 200).replace(/\n/g, ' | '));
    await tippe(page, 'weiter'); await page.evaluate(() => GH.app.ui.closeAll()); await page.waitForTimeout(600); s = await st(page); pruefe('Tag 2, Geld bleibt', s.tag === 2 && s.cent === soll); if (o.bilder) { await bild(page, o.name + '-32-tag2'); await leistung(page, 'Wohnung, Tag'); }
  }
  pruefe('Keine Fehler in der Konsole (' + o.name + ')', log.length === 0, log.slice(0, 4).join(' || '));
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const LAEUFE = [
    { name: 'a', kamera: 'ich', weg: 'laden', vorkauf: false, tipps: 3, bilder: true, schlafen: true },
    { name: 'b', kamera: 'schulter', weg: 'gasse', vorkauf: true, tipps: 1, bilder: true, zu: true, vorlage: 'C' },
    { name: 'c', kamera: 'schulter', weg: 'laden', vorkauf: false, tipps: 1, bilder: false, w: 844, h: 390 },
    { name: 'd', kamera: 'ich', weg: 'gasse', vorkauf: false, tipps: 3, bilder: false },
  ].filter(l => !NUR || NUR.includes(l.name));
  try { for (const l of LAEUFE) await durchlauf(browser, l); } catch (e) { fehler.push('ABBRUCH: ' + e.message); console.log('ABBRUCH', e.message); }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'bericht.json'), JSON.stringify({ ok, fehler, leistung: mess }, null, 1));
  console.log(`\n${ok} bestanden, ${fehler.length} fehlgeschlagen`); for (const f of fehler) console.log(' - ' + f);
  for (const m of mess) console.log(`Leistung ${m.ort}: ${m.fps.toFixed(0)} B/s, ${m.frameMs.toFixed(1)} ms (95 %: ${m.p95Ms.toFixed(1)}), ${m.tris} Dreiecke, ${m.calls} Aufrufe`);
  process.exit(fehler.length ? 1 : 0);
})();

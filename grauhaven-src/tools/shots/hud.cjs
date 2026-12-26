/* Aufnahmen und Verhaltensprüfung der Oberfläche Teil 1 (Testseite dev/hud.html).
   Aufruf: node tools/shots/hud.cjs [Satz] [Port]   Satz: alle (Standard) | pruefung | <Namensteil eines Bildes>
   Ein Browserfenster, drei Größen (390×844, 844×390, 320×568). Bilder nach tests/shots/hud/, dazu je Größe ein Bogen. */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const satz = process.argv[2] || 'alle'; const port = process.argv[3] || '5196';
const aus = path.join(__dirname, '..', '..', 'tests', 'shots', 'hud'); fs.mkdirSync(aus, { recursive: true });
const GROESSEN = [['hoch', 390, 844], ['quer', 844, 390], ['klein', 320, 568]];
const url = q => `http://127.0.0.1:${port}/dev/hud.html?${q}`;
const tipp = async (page, sel, text) => {
  const el = text ? page.locator(sel, { hasText: text }).first() : page.locator(sel).first();
  await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.up();
};
/* Bilder: [Name, Abfrage, Schritte nach dem Laden] */
const BILDER = [
  ['01-hud', 'szene=hud&stufe=spaet&schritt=m06.hof&safe=1&perf=1'],
  ['02-hud-ankunft', 'szene=leer&stufe=ankunft&safe=1'],
  ['03-untertitel', 'szene=ut&stufe=spaet&safe=1'],
  ['04-banner', 'szene=banner&stufe=fertig&safe=1'],
  ['05-titel', 'szene=titel&stufe=ankunft&safe=1'],
  ['06-szene', 'szene=kino&stufe=ankunft&safe=1', async p => { await p.mouse.click(60, 200); await p.waitForTimeout(300); }],
  ['07-handy-frueh', 'szene=handy&stufe=frueh&safe=1'],
  ['08-handy-spaet', 'szene=handy&stufe=spaet&safe=1'],
  ['09-kontakte', 'szene=handy&stufe=spaet&safe=1&app=kontakte'],
  ['10-chat-paula', 'szene=handy&stufe=spaet&safe=1&app=kontakte', async p => { await tipp(p, '.handy .zeile', 'Paula'); }],
  ['11-chat-benno', 'szene=handy&stufe=spaet&safe=1&app=kontakte', async p => { await tipp(p, '.handy .zeile', 'Benno'); }],
  ['12-auftrag-offen', 'szene=handy&stufe=spaet&safe=1&app=auftraege'],
  ['13-auftrag-aktiv', 'szene=handy&stufe=spaet&safe=1&app=auftraege', async p => { await tipp(p, '.handy .haupt'); await p.waitForTimeout(400); }],
  ['14-auftrag-erledigt', 'szene=handy&stufe=fertig&safe=1&app=auftraege'],
  ['15-ziele', 'szene=handy&stufe=spaet&safe=1&app=ziele'],
  ['16-ziele-fertig', 'szene=handy&stufe=fertig&safe=1&app=ziele'],
  ['17-album', 'szene=handy&stufe=spaet&safe=1&app=album'],
  ['18-rucksack', 'szene=handy&stufe=spaet&safe=1&app=rucksack'],
  ['19-bericht', 'szene=handy&stufe=fertig&safe=1&app=bericht'],
  ['20-karte', 'szene=handy&stufe=spaet&safe=1&app=karte'],
  ['22-symbole', 'szene=symbole&stufe=frueh'],
  ['21-ziel-hinten', 'szene=ziel-hinten&stufe=spaet&schritt=m06.hof&safe=1'],
];

const ergebnis = []; const pruefe = (name, ok, mehr = '') => { ergebnis.push([name, !!ok, mehr]); console.log((ok ? 'OK    ' : 'FEHLER') + ' ' + name + (mehr ? ' · ' + mehr : '')); };

async function verhalten(page) {
  const lade = async q => { await page.goto(url(q), { waitUntil: 'load' }); await page.waitForFunction('window.__bereit === true'); await page.waitForTimeout(250); };
  await page.setViewportSize({ width: 390, height: 844 });

  /* Stapel: Zurück, modal, closeAll */
  await lade('szene=leer&stufe=spaet');
  pruefe('nichts offen: back() = false, modal = false', await page.evaluate('UI.back() === false && UI.modal === false'));
  await page.evaluate('UI.openPhone()'); await page.waitForTimeout(450);
  pruefe('Handy offen: modal, HUD verdeckt', await page.evaluate('UI.modal === true && document.querySelector(".hud").classList.contains("aus")'));
  await tipp(page, '.h-kachel', 'Aufträge'); await page.waitForTimeout(150);
  pruefe('Kachel öffnet die App', await page.evaluate('document.querySelector(".handy .titel").textContent === "Aufträge"'));
  pruefe('Auftragskarte meldet Bennos Nachricht als gelesen', await page.evaluate('GESENDET.filter(b => b.t === "ReadMessage" && b.msg === "msg:benno:1").length === 1'));
  await page.evaluate('void UI.open("einstellungen")'); await page.waitForTimeout(100);
  pruefe('Einstellungen liegen über dem Handy', await page.evaluate('Number(document.querySelector(".ebene").style.zIndex) > Number(document.querySelector(".handy").style.zIndex)'));
  pruefe('back() schließt nur die oberste Ebene', await page.evaluate('UI.back() === true && !document.querySelector(".ebene") && !document.querySelector(".handy").classList.contains("aus") && UI.modal'));
  pruefe('back(): App → Startbildschirm', await page.evaluate('UI.back() === true && document.querySelector(".handy .titel").textContent === "Kiezphone" && UI.modal'));
  pruefe('back(): Startbildschirm → Handy zu', await page.evaluate('UI.back() === true && UI.modal === false'));
  await page.waitForTimeout(300);
  pruefe('danach back() = false, HUD wieder da', await page.evaluate('UI.back() === false && !document.querySelector(".hud").classList.contains("aus") && document.querySelector(".handy").classList.contains("aus")'));
  await page.evaluate('UI.openPhone("ziele"); void UI.open("pause")'); await page.waitForTimeout(100);
  pruefe('closeAll schließt alles', await page.evaluate('UI.closeAll(), UI.modal === false && !document.querySelector(".ebene")'));
  const erg = await page.evaluate('(async () => { const p = UI.open("pause"); await new Promise(r => setTimeout(r, 50)); UI.back(); return await p; })()');
  pruefe('open() erfüllt sich beim Schließen', erg === undefined);
  pruefe('nicht schließbarer Bildschirm bleibt bei Zurück offen', await page.evaluate('(void UI.open("tagesbericht"), UI.back() === true && UI.modal === true && !!document.querySelector(".ebene"))'));
  await page.evaluate('UI.closeAll()');

  /* Kontakte → Chat sendet ReadMessage genau einmal, Zurück-Taste führt stufenweise heraus */
  await lade('szene=handy&stufe=spaet&app=kontakte');
  await tipp(page, '.handy .zeile', 'Benno'); await page.waitForTimeout(500);
  await page.evaluate('UI.refresh(Z); UI.refresh(Z)');
  pruefe('Chat öffnen sendet ReadMessage genau einmal', await page.evaluate('GESENDET.filter(b => b.t === "ReadMessage").length === 1 && Z.messages.find(m => m.id === "msg:benno:1").gelesen'));
  pruefe('Handy-Punkt verschwindet nach dem Lesen', await page.evaluate('document.querySelector(".hud-punkt").classList.contains("aus")'));
  await tipp(page, '.handy .zurueck'); await page.waitForTimeout(100);
  const t1 = await page.evaluate('document.querySelector(".handy .titel").textContent');
  await tipp(page, '.handy .zurueck'); await page.waitForTimeout(100);
  const t2 = await page.evaluate('document.querySelector(".handy .titel").textContent');
  await tipp(page, '.handy .zurueck'); await page.waitForTimeout(100);
  pruefe('Zurück-Taste: Gespräch → Kontakte → Start → zu', t1 === 'Kontakte' && t2 === 'Kiezphone' && await page.evaluate('UI.modal === false'), `${t1} / ${t2}`);

  /* Annehmen: Doppeltipp sendet einmal, Taste gesperrt, danach „Ziel verfolgen“ und Status Aktiv */
  await lade('szene=handy&stufe=spaet&app=auftraege&warte=300');
  await tipp(page, '.handy .haupt'); await tipp(page, '.handy .haupt');
  pruefe('Taste ist während des Befehls gesperrt', await page.evaluate('document.querySelector(".handy .haupt").hasAttribute("disabled")'));
  await page.waitForTimeout(700);
  pruefe('Doppeltipp sendet AcceptOrder nur einmal', await page.evaluate('GESENDET.filter(b => b.t === "AcceptOrder").length === 1'));
  pruefe('danach Status „Aktiv“ und Taste „Ziel verfolgen“', await page.evaluate('document.querySelector(".handy .h-status").textContent === "Aktiv" && document.querySelector(".handy .haupt").textContent === "Ziel verfolgen"'));
  await tipp(page, '.handy .haupt'); await page.waitForTimeout(100);
  pruefe('„Ziel verfolgen“ schließt das Handy', await page.evaluate('UI.modal === false'));
  await lade('szene=handy&stufe=spaet&app=auftraege&fehler=AcceptOrder');
  await tipp(page, '.handy .haupt'); await page.waitForTimeout(500);
  pruefe('abgelehnter Befehl zeigt den Grund und täuscht keinen Erfolg vor', await page.evaluate('document.querySelector(".toast-text").textContent.startsWith("Das geht erst") && document.querySelector(".handy .h-status").textContent === "Offen" && document.querySelector(".handy .haupt").textContent === "Auftrag annehmen"'));

  /* HUD: nur was es gibt, Geld läuft hoch, Toast-Schlange, Kamera-Wort */
  await lade('szene=leer&stufe=ankunft');
  pruefe('Ankunft: keine Uhr, kein Handy, keine Aktion, kein Rucksack', await page.evaluate('["hud-uhr","hud-tel","hud-akt-zeile","hud-ruck"].every(c => document.querySelector("."+c).classList.contains("aus"))'));
  pruefe('ohne Handy öffnet openPhone nichts', await page.evaluate('(UI.openPhone(), UI.modal === false)'));
  await lade('szene=hud&stufe=spaet&toast=0');
  pruefe('Wegpunkt in ganzen Metern', await page.evaluate('document.querySelector(".hud-weg-m").textContent === "23 m"'));
  pruefe('Kamera zeigt die aktuelle Ansicht', await page.evaluate('document.querySelector(".hud-wort").textContent === "Schulter"'));
  await tipp(page, '.hud-kam'); await page.waitForTimeout(80);
  pruefe('Kamera-Taste schaltet auf „Ich“', await page.evaluate('document.querySelector(".hud-wort").textContent === "Ich" && TON.includes("tipp")'));
  await page.evaluate('Z.cent = 9300; UI.on({ t: "money", delta: 1300, total: 9300, receipt: "rcpt:order:benno-001" }); UI.refresh(Z)');
  await page.waitForTimeout(150);
  const mitte = await page.evaluate('document.querySelector(".hud-geld .hud-zahl").textContent');
  await page.waitForTimeout(450);
  const ende = await page.evaluate('document.querySelector(".hud-geld .hud-zahl").textContent');
  pruefe('Geld läuft in 400 ms von 80 € auf 93 €', mitte !== '80 €' && mitte !== '93 €' && ende === '93 €', `${mitte} → ${ende}`);
  await page.evaluate('UI.hud.toast("Erste Meldung", "gut"); UI.hud.toast("Zweite Meldung", "warn"); UI.hud.toast("Zweite Meldung", "warn")');
  await page.waitForTimeout(120);
  const a1 = await page.evaluate('[...document.querySelectorAll(".toast:not(.weg) .toast-text")].map(e => e.textContent).join("|")');
  await tipp(page, '.toast'); await page.waitForTimeout(350);
  const a2 = await page.evaluate('[...document.querySelectorAll(".toast:not(.weg) .toast-text")].map(e => e.textContent).join("|")');
  pruefe('Toast: Warteschlange, Antippen schließt, keine Doppelten', a1 === 'Erste Meldung' && a2 === 'Zweite Meldung', `${a1} → ${a2}`);
  await page.evaluate('UI.on({ t: "save", grund: "fehler:befehl" }); UI.on({ t: "message", msg: "msg:mo:2", kontakt: "mo" })');
  pruefe('Aktion ohne Ziel unsichtbar', await page.evaluate('(UI.hud.setAction(null), document.querySelector(".hud-akt-zeile").classList.contains("aus"))'));
  const mk = await page.evaluate('[...document.querySelectorAll(".hud-m:not(.aus)")].map(e => e.className).join("|")');
  pruefe('drei Markierungen, eine am Rand, Ziel in Mint', mk.split('|').length === 3 && mk.includes('rand') && mk.includes('ziel'), mk);
  await page.evaluate('UI.hud.setVisible(false)');
  pruefe('verstecktes HUD fängt keine Eingaben', await page.evaluate('getComputedStyle(document.querySelector(".hud-kam")).pointerEvents === "none" || getComputedStyle(document.querySelector(".hud")).visibility === "hidden"'));

  /* Untertitel: Antippen blättert, Schalter aus → nur Name */
  await lade('szene=ut&stufe=spaet');
  pruefe('Untertitel mit Name, Text und Porträt', await page.evaluate('document.querySelector(".ut-name").textContent === "Mo" && document.querySelector(".ut-text").textContent.length > 0 && !document.querySelector(".ut-bild").classList.contains("aus")'));
  await page.waitForTimeout(900);
  await tipp(page, '.ut'); await page.waitForTimeout(100);
  pruefe('Antippen beendet die Zeile', await page.evaluate('document.querySelector(".ut").classList.contains("aus")'));
  await lade('szene=ut&stufe=spaet&ut=0&sek=5');
  pruefe('Untertitel aus: nur der Name', await page.evaluate('document.querySelector(".ut").classList.contains("nurname") && getComputedStyle(document.querySelector(".ut-text")).display === "none"'));

  /* Szene: Überspringen erst nach Antippen, dann 0,6 s halten */
  await lade('szene=kino&stufe=ankunft');
  pruefe('Szene: HUD aus, Taste noch nicht sichtbar', await page.evaluate('document.querySelector(".hud").classList.contains("aus") && document.querySelector(".kino-skip").classList.contains("aus")'));
  await page.mouse.click(80, 300); await page.waitForTimeout(100);
  pruefe('erstes Antippen zeigt „Überspringen“', await page.evaluate('!document.querySelector(".kino-skip").classList.contains("aus")'));
  const b = await page.locator('.kino-skip').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(250); await page.mouse.up();
  pruefe('kurzes Tippen überspringt nicht', await page.evaluate('!window.UEBERSPRUNGEN'));
  await page.mouse.down(); await page.waitForTimeout(800); await page.mouse.up();
  pruefe('0,6 s halten überspringt genau einmal', await page.evaluate('window.UEBERSPRUNGEN === 1 && !document.querySelector(".dlg").classList.contains("kino")'));

  /* Tippziele und abgeschnittene Texte in allen drei Größen */
  for (const [gn, w, hh] of GROESSEN) {
    await page.setViewportSize({ width: w, height: hh });
    for (const q of ['szene=hud&stufe=spaet&schritt=m06.hof&safe=1&toast=0', 'szene=handy&stufe=spaet&safe=1', 'szene=handy&stufe=spaet&safe=1&app=auftraege', 'szene=handy&stufe=spaet&safe=1&app=rucksack']) {
      await lade(q); await page.waitForTimeout(350);
      const r = await page.evaluate(`(() => {
        const klein = [], raus = [], cut = [];
        const sichtbar = e => { const c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && e.getClientRects().length > 0 && !e.closest('.aus'); };
        for (const e of document.querySelectorAll('#ui button')) { if (!sichtbar(e) || getComputedStyle(e).pointerEvents === 'none') continue; const b = e.getBoundingClientRect(); if (b.width < 47.5 || b.height < 47.5) klein.push(e.className + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); }
        for (const e of document.querySelectorAll('.hud-ol, .hud-or, .hud-ur, .hud-akt, .handy-geraet, .hud-weg')) { if (!sichtbar(e)) continue; const b = e.getBoundingClientRect(); if (b.left < -0.5 || b.right > innerWidth + 0.5 || b.top < -0.5 || b.bottom > innerHeight + 0.5) raus.push(e.className); }
        for (const e of document.querySelectorAll('.h-kachel-name, .hud-zahl, .hud-wort, .hud-akt-wort, .hud-weg-text, .h-feld-w:not(.h-kurz), .h-titel, .handy .haupt, .zeile.h-hoch .zu')) { if (sichtbar(e) && e.scrollWidth > e.clientWidth + 1) cut.push(e.className + ':' + e.textContent); }
        const k = document.querySelector('.h-kachel'); if (k) { const kb = k.getBoundingClientRect(); for (const n of document.querySelectorAll('.h-kachel-name')) { const b = n.getBoundingClientRect(), p = n.parentElement.getBoundingClientRect(); if (b.left < p.left || b.right > p.right) cut.push('Kachel:' + n.textContent); } void kb; }
        return { klein, raus, cut };
      })()`);
      pruefe(`${gn}: Tippziele ≥ 48, nichts außerhalb, nichts abgeschnitten (${q.split('&').filter(x => /szene|app/.test(x)).join(' ')})`, !r.klein.length && !r.raus.length && !r.cut.length, JSON.stringify(r));
    }
  }
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const fehler = []; page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  if (satz === 'alle' || satz === 'pruefung') await verhalten(page);
  if (satz !== 'pruefung') {
    const liste = satz === 'alle' ? BILDER : BILDER.filter(b => b[0].includes(satz));
    for (const [gn, w, hh] of GROESSEN) {
      await page.setViewportSize({ width: w, height: hh });
      for (const [name, q, danach] of liste) {
        await page.goto(url(q + '&toast=' + (name === '01-hud' ? '1' : '0')), { waitUntil: 'load' });
        await page.waitForFunction('window.__bereit === true');
        await page.waitForTimeout(650);
        if (danach) { await danach(page); await page.waitForTimeout(500); }
        await page.screenshot({ path: path.join(aus, `${name}-${gn}.png`) });
      }
      /* Bogen: alle Bilder einer Größe verkleinert nebeneinander */
      if (satz === 'alle') {
        const m = gn === 'quer' ? 0.5 : gn === 'klein' ? 0.6 : 0.5; const sp = gn === 'quer' ? 4 : 7;
        const html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${sp},${Math.round(w * m)}px);gap:6px;padding:6px">` +
          liste.map(([name]) => `<img src="data:image/png;base64,${fs.readFileSync(path.join(aus, `${name}-${gn}.png`)).toString('base64')}" style="width:${Math.round(w * m)}px;display:block">`).join('') + '</body>';
        await page.setViewportSize({ width: sp * (Math.round(w * m) + 6) + 6, height: 400 });
        await page.setContent(html); await page.waitForTimeout(200);
        await page.screenshot({ path: path.join(aus, `bogen-${gn}.png`), fullPage: true });
      }
    }
  }
  await browser.close();
  const schlecht = ergebnis.filter(e => !e[1]);
  if (ergebnis.length) console.log(`\nPRÜFUNG: ${ergebnis.length - schlecht.length} von ${ergebnis.length} bestanden`);
  if (fehler.length) console.log('MELDUNGEN:\n' + [...new Set(fehler)].join('\n'));
  if (schlecht.length || fehler.length) process.exitCode = 1;
})();

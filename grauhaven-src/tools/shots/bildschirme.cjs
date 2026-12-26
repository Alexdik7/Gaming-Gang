/* Aufnahmen aller Bildschirme (dev/bildschirme.html) in 390×844 (h), 844×390 (q) und 320×568 (k), dazu der Editor mit Tastatur (390×480).
   Aufruf: node tools/shots/bildschirme.cjs [Filter] [Port]   – Filter = Anfang des Bildnamens oder „alle“. Ein Browserfenster.
   Prüft je Bild: Tippziele ≥ 44 px, nichts ragt aus dem Bild, kein Text abgeschnitten. Ergebnis: tests/shots/bildschirme/bericht.json */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const filter = process.argv[2] || 'alle'; const port = process.argv[3] || '5197';
const aus = path.join(__dirname, '..', '..', 'tests', 'shots', 'bildschirme'); fs.mkdirSync(aus, { recursive: true });
const GROESSE = { h: [390, 844], q: [844, 390], k: [320, 568], t: [390, 480] };
// Schritte: ['t', Text] Taste mit diesem Text tippen · ['c', Selektor] · ['f', Selektor, Text] füllen · ['w', ms] · ['u', Selektor] ganz nach unten rollen · ['fokus', Selektor]
const BILDER = [
  ['start-neu', 's=start', [], 'hqk'],
  ['start-weiter', 's=start&stand=1&update=1', [], 'hqk'],
  ['start-frage', 's=start&stand=1', [['t', 'Neues Spiel']], 'hk'],
  ['start-fehler', 's=start&fehler=1', [['t', 'Neues Spiel'], ['w', 700]], 'h'],
  ['brief-1-kasten', 's=brief&z=m01', [], 'hqk'],
  ['brief-2-umschlag', 's=brief&z=m01', [['t', 'Umschlag herausnehmen']], 'hk'],
  ['brief-3-brief', 's=brief&z=m01', [['t', 'Umschlag herausnehmen'], ['t', 'Umschlag öffnen'], ['w', 500]], 'hqk'],
  ['brief-4-spaeter', 's=brief&z=m02', [], 'h'],
  ['editor-1-identitaet', 's=editor&z=m02', [], 'hqk'],
  ['editor-2-haare', 's=editor&z=m02', [['t', 'Haare']], 'hqk'],
  ['editor-3-details', 's=editor&z=m02', [['t', 'Details']], 'hk'],
  ['editor-4-kleidung', 's=editor&z=m02', [['t', 'Kleidung']], 'hk'],
  ['editor-5-herkunft', 's=editor&z=m02', [['t', 'Herkunft'], ['c', '[data-id="neuanfang"]']], 'hqk'],
  ['editor-6-fertig', 's=editor&z=m02', [['t', 'Herkunft'], ['c', '[data-id="neuanfang"]'], ['t', 'Fertig'], ['w', 450]], 'hqk'],
  ['editor-7-tastatur', 's=editor&z=m02', [['fokus', '#gs-name'], ['w', 300]], 't'],
  ['editor-8-namefehler', 's=editor&z=m02', [['f', '#gs-name', 'R2-D2'], ['w', 100]], 'h'],
  ['editor-9-spaeter', 's=editor&z=m04', [['t', 'Herkunft']], 'h'],
  ['fenster-1-neu', 's=fensterbank&z=m04', [], 'hqk'],
  ['fenster-2-untersucht', 's=fensterbank&z=m04b', [], 'hk'],
  ['fenster-3-sucher', 's=fensterbank&z=m04b', [['t', 'Topf drehen und fotografieren'], ['w', 400]], 'hqk'],
  ['fenster-4-foto', 's=fensterbank&z=m04c', [['t', 'Topf drehen und fotografieren'], ['w', 400], ['c', '.gs-ausloeser'], ['w', 1100]], 'h'],
  ['fenster-5-reif', 's=fensterbank&z=m05', [], 'hq'],
  ['fenster-6-unreif', 's=fensterbank&z=m05', [['c', '[data-pot="topf1"]']], 'hk'],
  ['tisch-1-glocke', 's=tisch&z=m05t', [], 'hqk'],
  ['tisch-2-schachtel', 's=tisch&z=m05t', [['t', 'Glocke auflegen']], 'hk'],
  ['tisch-3-aroma', 's=tisch&z=m05t', [['t', 'Glocke auflegen'], ['t', 'Weiter zum Aroma']], 'hk'],
  ['tisch-4-vorschau', 's=tisch&z=m05t', [['t', 'Glocke auflegen'], ['t', 'Weiter zum Aroma'], ['t', 'Zur Vorschau']], 'hqk'],
  ['tisch-5-fertig', 's=tisch&z=m05t', [['t', 'Glocke auflegen'], ['t', 'Weiter zum Aroma'], ['t', 'Zur Vorschau'], ['t', 'Verpacken'], ['w', 450]], 'h'],
  ['tisch-6-fehlt', 's=tisch&z=m05', [], 'h'],
  ['tisch-7-ersatz', 's=tisch&z=m05x', [], 'hk'],
  ['uebergabe-1-bereit', 's=uebergabe&z=m06k', [], 'hqk'],
  ['uebergabe-2-fehler', 's=uebergabe&z=m06&fehler=1', [['t', 'Muster übergeben'], ['w', 450]], 'h'],
  ['uebergabe-3-quittung', 's=uebergabe&z=m06', [['t', 'Muster übergeben'], ['w', 1100]], 'hqk'],
  ['uebergabe-4-annehmen', 's=uebergabe&z=m06a', [], 'h'],
  ['shop-1', 's=shop&z=m06', [], 'hqk'],
  ['shop-2-gekauft', 's=shop&z=m06', [['t', 'Kaufen'], ['w', 450]], 'h'],
  ['shop-3-arm', 's=shop&z=arm', [], 'h'],
  ['bett-1', 's=bett&z=m06', [], 'hqk'],
  ['bericht-1', 's=bett&z=frei', [['t', 'Schlafen'], ['w', 1100]], 'hqk'],
  ['bericht-2-zwischen', 's=tagesbericht&z=m06', [], 'h'],
  ['einst-1-oben', 's=einstellungen&z=frei&test=1', [], 'hqk'],
  ['einst-2-unten', 's=einstellungen&z=frei&test=1', [['u', '.gs-liste']], 'hk'],
  ['einst-3-export', 's=einstellungen&z=frei', [['u', '.gs-liste'], ['t', 'Exportieren'], ['w', 450]], 'hqk'],
  ['einst-4-import', 's=einstellungen&z=frei', [['u', '.gs-liste'], ['t', 'Importieren'], ['w', 450], ['f', '.gs-bogen textarea', '{ "state": kaputt'], ['w', 100]], 'hk'],
  ['einst-5-titel', 's=einstellungen&leer=1&arg=start', [], 'h'],
  ['pause-1', 's=pause&z=frei', [], 'hqk'],
  ['pause-2-gespeichert', 's=pause&z=frei', [['t', 'Speichern'], ['w', 450]], 'h'],
  ['pause-3-fehler', 's=pause&z=frei&fehler=1', [['t', 'Speichern'], ['w', 450]], 'h'],
  ['pause-4-frage', 's=pause&z=frei', [['t', 'Zum Titel'], ['w', 450]], 'hk'],
];
/* Läuft im Browser: sucht Tippziele unter 44 px, Elemente außerhalb des Bildes und abgeschnittene Texte. */
function pruefe() {
  const W = innerWidth, H = innerHeight, probleme = [];
  const sichtbar = el => { const r = el.getBoundingClientRect(); const st = getComputedStyle(el); return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none'; };
  const oben = document.querySelector('#ui').lastElementChild;
  const imScroll = el => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowY; const ox = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || ox === 'auto') return true; } return false; };
  const name = el => (el.getAttribute('aria-label') || el.textContent || el.className || '').trim().slice(0, 40);
  for (const el of oben.querySelectorAll('button, a, input, textarea, [role=slider]')) {
    if (!sichtbar(el) || el.classList.contains('gs-datei')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) probleme.push('klein ' + Math.round(r.width) + '×' + Math.round(r.height) + ': ' + name(el));
    if (!imScroll(el) && (r.left < -0.5 || r.top < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5)) probleme.push('ragt raus: ' + name(el));
  }
  for (const el of oben.querySelectorAll('.gs-tl, .zt, .zu, .gs-titel, .oberzeile, .gs-vname, .gs-vtext, .gs-tname, .gs-tstat, .gs-sname, .wert, .status, .gs-sunter, .gs-lwert, .gs-plus')) {
    if (!sichtbar(el)) continue;
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') probleme.push('abgeschnitten: ' + name(el));
    const r = el.getBoundingClientRect();
    if (!imScroll(el) && (r.left < -0.5 || r.right > W + 0.5)) probleme.push('Text ragt raus: ' + name(el));
  }
  return probleme;
}
(async () => {
  const liste = filter === 'alle' ? BILDER : BILDER.filter(b => b[0].startsWith(filter));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const fehler = []; page.on('pageerror', e => fehler.push(String(e))); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  const bericht = {}; let zahl = 0;
  for (const [name, q, schritte, formate] of liste) {
    for (const f of formate) {
      const [w, hh] = GROESSE[f];
      await page.setViewportSize({ width: w, height: f === 't' ? 844 : hh });
      await page.goto(`http://127.0.0.1:${port}/dev/bildschirme.html?${q}&probe=0`, { waitUntil: 'load', timeout: 60000 });
      await page.waitForFunction('window.__bereit === true', null, { timeout: 60000 });
      await page.waitForTimeout(280);
      try {
        for (const [art, a, b] of schritte) {
          if (art === 't') await page.locator('#ui button, #ui .zeile').filter({ hasText: a }).last().click({ timeout: 4000 });
          else if (art === 'c') await page.locator(a).last().click({ timeout: 4000 });
          else if (art === 'f') { await page.locator(a).fill(b); }
          else if (art === 'fokus') { await page.locator(a).focus(); await page.setViewportSize({ width: w, height: hh }); }
          else if (art === 'u') await page.locator(a).evaluate(el => { el.scrollTop = el.scrollHeight; });
          else if (art === 'w') await page.waitForTimeout(a);
          await page.waitForTimeout(120);
        }
      } catch (e) { fehler.push(name + '-' + f + ': Schritt fehlgeschlagen – ' + String(e).split('\n')[0]); }
      await page.waitForTimeout(260);
      const datei = name + (f === 'h' || f === 't' ? '' : '-' + f) + '.png';
      await page.screenshot({ path: path.join(aus, datei), timeout: 60000 });
      const p = await page.evaluate(pruefe);
      bericht[datei] = p; zahl++;
      if (p.length) console.log(datei + '\n  ' + [...new Set(p)].join('\n  '));
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(aus, filter === 'alle' ? 'bericht.json' : `bericht-${filter}.json`), JSON.stringify(bericht, null, 1));
  console.log(zahl + ' Bilder nach ' + aus);
  if (fehler.length) { console.log('MELDUNGEN:\n' + [...new Set(fehler)].join('\n')); process.exitCode = 1; }
})();

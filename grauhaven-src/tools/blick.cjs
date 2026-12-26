// Gezielte Aufnahmen: node tools/blick.cjs <ordner> <schritt> [<schritt> …]
// Jeder Schritt ist JavaScript (läuft in der Seite, darf await benutzen); danach entsteht ein Bild NN.png.
// Kurzformen: "neu" = neues Spiel + Ankunft überspringen, "weiter" = Spielstand laden, "warte:1500".
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.resolve(process.argv[2]); const URL = process.env.URL || 'http://localhost:8090/Gaming-Gang/grauhaven/';
const [W, H] = (process.env.GROESSE || '390x844').split('x').map(Number);
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(); page.on('console', m => { if (m.type() === 'error') console.log('KONSOLE', m.text()); }); page.on('pageerror', e => console.log('SEITE', e.message));
  await page.goto(URL); await page.waitForFunction(() => window.GH && GH.ready && document.querySelector('#ui button'), null, { timeout: 120000 });
  let n = 0;
  for (const schritt of process.argv.slice(3)) {
    if (schritt === 'neu!') { await page.evaluate(() => { GH.starte('neu'); }); await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 }); continue; }
    if (schritt === 'neu' || schritt === 'weiter') {
      await page.evaluate(m => GH.starte(m), schritt === 'neu' ? 'neu' : 'weiter');
      await page.waitForFunction(() => { try { return !!GH.state(); } catch { return false; } }, null, { timeout: 60000 });
      if (schritt === 'neu') { await page.waitForFunction(() => GH.szene(), null, { timeout: 20000 }).catch(() => {}); await page.evaluate(() => GH.skipScene()); await page.waitForFunction(() => !GH.szene() && GH.state().mission.step !== 'm01.bahn', null, { timeout: 20000 }); await page.waitForTimeout(300); }
      continue;
    }
    if (schritt.startsWith('warte:')) { await page.waitForTimeout(+schritt.slice(6)); continue; }
    const r = await page.evaluate(code => (new Function('return (async () => { ' + code + ' })()'))(), schritt).catch(e => 'FEHLER ' + e.message);
    if (r !== undefined && r !== null) console.log(String(++n).padStart(2, '0'), typeof r === 'string' ? r : JSON.stringify(r)); else n++;
    await page.waitForTimeout(+(process.env.PAUSE || 900));
    await page.screenshot({ path: path.join(OUT, String(n).padStart(2, '0') + '.png') });
  }
  await browser.close();
})();

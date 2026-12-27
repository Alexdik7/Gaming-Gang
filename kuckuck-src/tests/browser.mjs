// Browser-Tests gegen den gebauten Stand (npm run build zuvor). Aufruf: node tests/browser.mjs [alle|spiele|partien|ablauf]
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { createRequire } from 'node:module'
let pw; try { pw = await import('playwright') } catch { pw = createRequire('/')('playwright') }
const was = process.argv[2] ?? 'alle', typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.json': 'application/json' }
const srv = createServer(async (q, a) => { try { const p = new URL(q.url, 'http://x').pathname, f = await readFile('../kuckuck' + (p === '/' ? '/index.html' : p)); a.writeHead(200, { 'content-type': typ[extname(p)] ?? 'text/html' }); a.end(f) } catch { a.writeHead(404); a.end() } })
await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, br = await (pw.chromium ?? pw.default.chromium).launch()
let fehler = 0; const pruef = (ok, t) => { console.log((ok ? 'ok   ' : 'FEHLT ') + t); if (!ok) fehler++ }
async function seite(o = {}) {
  const c = await br.newContext({ viewport: o.vp ?? { width: 390, height: 844 }, hasTouch: true, serviceWorkers: o.sw ? 'allow' : 'block' }), s = await c.newPage(); s.fehler = []
  s.on('pageerror', e => s.fehler.push(e.message)); s.on('response', r => r.status() >= 400 && s.fehler.push('404 ' + r.url()))
  if (!o.echt) await s.addInitScript(([t, x]) => { window.__tempo = t; window.__samen = x }, [o.tempo ?? 12, o.samen ?? 7]); await s.goto(url); await s.waitForSelector('.wald'); return s
}
// Spielt zufällig, aber nur mit sichtbaren und freigegebenen Bedienelementen.
const bot = ({ plan, n, extras, samen, modus, teams }) => new Promise((ok, nein) => {
  const { partie, R } = window.__partie, r = R.seeded(samen + 99), spur = new Set(); let halt = 0, breit = '', leck = ''
  const s = R.neuerStand({ modus: modus ?? 'frei', stimmung: '18+', extras: { mission: !!extras, ei: !!extras, fluch: !!extras }, kategorien: [], teams: !!teams, namen: Array.from({ length: n }, (_, i) => ({ name: ['Maximiliane', 'Jo', 'Kim', 'Alexandra', 'Noa', 'Sam'][i % 6] + (i > 5 ? i : ''), vogel: [3, 4, 5, 6, 17, 18, 19, 20, 21, 22, 23, 24][i], hut: i % 3 ? 0 : 25 })), plan }, R.seeded(samen))
  void partie(s).catch(nein); const zeit = setTimeout(() => nein('hängt: ' + document.querySelector('.ansicht')?.textContent), 100000)
  const t = setInterval(() => {
    const a = document.querySelector('.ansicht'); if (!a || !document.querySelector('#pause').hidden) return
    const b = document.querySelector('#buehne'); if (b.scrollWidth > b.clientWidth + 1 && !breit) breit = a.className + ': ' + a.textContent.slice(0, 80)
    spur.add(a.querySelector('h2,h1')?.textContent)
    if (a.classList.contains('finale')) { clearInterval(t); clearTimeout(zeit); return ok({ breit, leck, federn: [...a.querySelectorAll('.stand')].map(x => parseInt(x.textContent)), titel: a.querySelector('h1').textContent, spur: spur.size }) }
    const ei = a.querySelector('.ei'); if (ei && a.querySelector('.fuss button').disabled) { if (!halt) { halt = 1; ei.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, bubbles: true })); setTimeout(() => { if (!a.querySelector('.zettel strong')) leck = 'Geheimnis nicht gezeigt'; ei.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); if (a.querySelector('.zettel').textContent) leck = 'Text bleibt nach Loslassen'; halt = 0 }, 800) } return } if (halt) return
    const f = a.querySelector('input[type=text]'); if (f && !f.value) { f.value = 'Antwort ' + samen; f.dispatchEvent(new Event('input')) }
    const k = [...a.querySelectorAll('button:not(:disabled):not(.ei)')].filter(x => !/zurücknehmen|Doch werten|Anderes Spiel|Noch ein/.test(x.textContent)); a.querySelectorAll('input[type=checkbox]').forEach(x => { x.checked = r() < .6 })
    if (k.length) k[Math.floor(r() * k.length)].click(); else a.querySelector('.tippfeld')?.dispatchEvent(new PointerEvent('pointerdown'))
  }, 25)
})
async function schwarm(auftraege, breite) { const q = [...auftraege]; await Promise.all(Array.from({ length: breite }, async () => { for (let a; (a = q.shift());) { const s = await seite(a); try { const e = await s.evaluate(bot, a); pruef(!e.breit && !e.leck && e.federn.length === a.n && e.federn.every(x => x >= 0 && x <= 7) && !s.fehler.length, `${a.name}: ${e.titel} ${e.breit}${e.leck} ${s.fehler}`) } catch (x) { pruef(false, `${a.name}: ${String(x).slice(0, 300)} ${s.fehler}`) } await s.context().close() } })) }

if (['alle', 'spiele'].includes(was)) { const ids = JSON.parse(await readFile('src/spiele.json', 'utf8')); await schwarm(ids.map(g => ({ name: `Spiel ${g.id} ${g.titel}, ${g.min} Personen`, plan: [g.id], n: g.min, samen: g.id, vp: g.id % 2 ? { width: 320, height: 568 } : { width: 430, height: 932 } })), 5) }
if (['alle', 'partien'].includes(was)) await schwarm([[3, 'klein'], [4, 'krieg'], [6, 'krieg'], [6, 'chaos']].map(([n, modus], i) => ({ name: `Partie ${modus} mit ${n}`, n, modus, extras: modus !== 'klein', teams: i === 2, samen: 40 + i, tempo: 25 })).concat([{ name: '12 Personen', n: 12, plan: [2, 3, 1], samen: 5, tempo: 25, extras: true, vp: { width: 320, height: 568 } }]), 5)
if (['alle', 'ablauf'].includes(was)) {
  const s = await seite({ echt: true }), k = t => s.getByRole('button', { name: t, exact: false }).first().click()
  await k('Partie starten'); await s.fill('#name0', 'Mia'); await s.fill('#name1', 'mia'); await k('Weiter'); pruef((await s.textContent('.warnung')).includes('zweimal'), 'gleiche Namen werden abgelehnt')
  await s.fill('#name1', '<b>Tom</b>'); await k('Weiter'); await k('Kleine Runde'); await k('Ins Nest'); await s.waitForSelector('.vorschau'); pruef(await s.locator('.ast b b').count() === 0, 'Namen bleiben reiner Text')
  await s.evaluate(() => { const o = JSON.parse(localStorage['kuckuck.stand'] ?? 'null'); window.__o = o }); await s.reload(); await s.waitForSelector('.wald'); pruef(!await s.getByRole('button', { name: 'Weiterspielen' }).count(), 'ohne fertige Runde kein Speicherstand')
  // Geheimnis bei App-Wechsel und Neuladen
  await s.evaluate(() => localStorage.setItem('kuckuck.stand', JSON.stringify({ v: 1, id: 'a', modus: 'frei', stimmung: 'Familie', extras: {}, kategorien: [], teams: false, runde: 1, plan: [2, 1], gebucht: [], getauscht: false, letztesEi: -9, fluchRunde: 99, benutzt: [], letzterKuckuck: -1, spieler: ['Mia', 'Tom', 'Kim'].map((name, i) => ({ name, vogel: 3 + i, hut: 0, f: 5, schutz: null, einsaetze: 0, funde: 0, tricks: 0 })) }))); await s.reload()
  await k('Weiterspielen'); await k('Weiter'); await k('Los geht'); await k('Ich bin Mia'); const ei = s.locator('.ei'); await s.waitForTimeout(300); const b = await ei.boundingBox(); await s.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await s.mouse.down(); await s.waitForTimeout(900); const w = await s.textContent('.zettel strong'); pruef(!!w, 'Halten zeigt das Geheimnis')
  if (was === 'ablauf') await s.screenshot({ path: process.env.BILDER ? process.env.BILDER + '/geheim.png' : '/dev/null', type: 'png' })
  await s.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }); const html = await s.evaluate(() => document.documentElement.outerHTML + JSON.stringify(localStorage)); pruef(!html.includes(w), 'App-Wechsel beim Halten entfernt das Geheimnis aus DOM und Speicher'); await s.mouse.up()
  pruef(await s.locator('#pause').isVisible(), 'Pause wartet auf bewusstes Fortsetzen'); await s.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }) }); await k('Weiterspielen'); pruef(await s.textContent('.zettel') === '', 'nach Pause weiter verdeckt')
  await s.reload(); await s.waitForSelector('.wald'); pruef(await s.getByRole('button', { name: 'Weiterspielen' }).count() === 1, 'nach Neuladen kann die Partie fortgesetzt werden'); pruef(!s.fehler.length, 'keine Fehler im Ablauf ' + s.fehler); await s.context().close()
  // Pausierte Uhr
  const u = await seite({ tempo: 1 }); await u.evaluate(() => { const { partie, R } = window.__partie; void partie(R.neuerStand({ modus: 'frei', stimmung: 'Familie', extras: {}, kategorien: [], teams: false, namen: [3, 4, 5].map(v => ({ name: 'V' + v, vogel: v, hut: 0 })), plan: [16] }, R.seeded(1))) }); const ku = t => u.getByRole('button', { name: t }).first().click(); await ku('Los geht'); await ku('Los'); await u.waitForTimeout(1200); await ku('Pause'); await u.waitForTimeout(3000); await ku('Weiterspielen'); pruef(+(await u.textContent('.sek')) >= 27, 'Uhr steht während der Pause')
  await ku('Pause'); await ku('Anderes Spiel'); await u.waitForSelector('.vorschau'); pruef(true, 'Spieltausch aus der Pause'); await u.context().close()
  // Offline
  const o = await seite({ echt: true, sw: true }); await o.evaluate(() => navigator.serviceWorker.ready); await o.waitForTimeout(500); await o.context().setOffline(true); srv.closeAllConnections(); await o.reload(); await o.waitForSelector('.wald'); pruef(await o.evaluate(() => [...document.images].every(i => i.complete && i.naturalWidth)), 'Offline-Start mit allen Bildern'); await o.context().close()
}
await br.close(); srv.close(); console.log(fehler ? `${fehler} Fehler` : 'Alles bestanden'); process.exit(fehler ? 1 : 0)

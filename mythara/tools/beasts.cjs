// Kreaturen-Test: node mythara/tools/beasts.cjs  (Server: cd mythara && python3 -m http.server 8056)
// Zeichnet jede Art vorn, hinten und im Angriff zu vielen Zeitpunkten und meldet alles, was den Bildrand berührt oder leer bleibt.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.goto('http://localhost:8056/?dev&map=lindenhain&x=13&y=12&t=11'); await p.waitForTimeout(1500);
  const out = await p.evaluate(async () => { const { Beast } = await import('/js/art/beasts.js'); const D = await import('/js/data/data.js'); const reg = [], old = [], err = []; let n = 0;
    const edges = S => { const B = new Beast(S); B.seed = 0; const hit = new Set(); let px = 0; for (const o of [{}, { back: true }, { act: 1 }]) for (const t of [0.1, 0.45, 0.75, 1.0, 1.45, 1.9, 2.4, 2.8, 3.3, 4.1]) { const d = B.render(t, o).getContext('2d').getImageData(0, 0, 128, 128).data; for (let i = 0; i < 128; i++) { if (d[i * 4 + 3]) hit.add('oben'); if (d[(127 * 128 + i) * 4 + 3]) hit.add('unten'); if (d[(i * 128) * 4 + 3]) hit.add('links'); if (d[(i * 128 + 127) * 4 + 3]) hit.add('rechts'); } for (let i = 3; i < d.length; i += 4) if (d[i]) px++; } return { hit: [...hit], px }; };
    for (const [id, S] of Object.entries(D.SPECIES)) { n++; try { const A = edges({ ...S, aura: null, shards: null }), B = { hit: [] }; if (!A.px) err.push(id + ': leer'); const neu = A.hit.filter(x => !B.hit.includes(x)); if (neu.length) reg.push(`${id} (${S.plan}, ${S.size}, wx ${S.wx}, hy ${S.hy}): ${neu.join('/')}`); else if (A.hit.length) old.push(id + ':' + A.hit.join('/')); } catch (e) { err.push(id + ': ' + e.message); } }
    return { n, reg, old, err }; });
  const all = [...out.reg, ...out.old, ...out.err]; console.log(all.length ? all.join('\n') : `Alles in Ordnung: ${out.n} Arten ohne Anschnitt.`); process.exitCode = all.length ? 1 : 0;
  await b.close();
})();

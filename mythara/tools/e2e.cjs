// Karten-Test im Browser: node mythara/tools/e2e.cjs   (Server: cd mythara && python3 -m http.server 8056)
// Lädt jede Karte, prüft Ausgänge, Türen, Rückwege, NPC-Plätze und meldet Skriptfehler.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }), errs = [];
  p.on('pageerror', e => errs.push('Skriptfehler: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('Konsole: ' + m.text()));
  await p.goto('http://localhost:8056/?dev&map=lindenhain&x=13&y=12&t=11'); await p.waitForTimeout(1500);
  const out = await p.evaluate(async () => {
    const { MAPS } = await import('/js/world/maps.js'), { mkMon } = await import('/js/data/mon.js'), W = MY.world, s = MY.state, bad = []; s.team = [mkMon('glimmko', 20)]; s.flags.starter = true;
    const ch = (M, x, y) => M.rows[y]?.[x], free = (id, x, y) => { const M = MAPS[id]; if (!M) return false; if ('br'.includes(ch(M, x, y))) return true; /* Dornbusch/Felsbrocken: absichtliche Sperre */ W.load(id, x, y, 'down'); return !W.solid(x, y) && !W.npcAt(x, y); };
    let n = 0;
    for (const [id, M] of Object.entries(MAPS)) { n++;
      const w = M.rows[0].length; if (M.rows.some(r => r.length !== w)) bad.push(`${id}: Zeilen ungleich lang`);
      try { W.load(id, 1, 1, 'down'); } catch (e) { bad.push(`${id}: lädt nicht (${e.message})`); continue; }
      for (const e of M.exits || []) { if (!MAPS[e.to]) { bad.push(`${id}: Ausgang nach ${e.to} fehlt`); continue; } if (!free(e.to, e.tx, e.ty)) bad.push(`${id}: Ausgang nach ${e.to} landet auf blockiertem Feld ${e.tx},${e.ty}`); }
      for (const h of M.houses || []) { if (!h.to) continue; if (!MAPS[h.to]) { bad.push(`${id}: Haus-Ziel ${h.to} fehlt`); continue; } if (!free(h.to, h.tx, h.ty)) bad.push(`${id}: Haus ${h.to} startet auf blockiertem Feld`); const B = MAPS[h.to].back; if (!B) bad.push(`${h.to}: kein Rückweg`); else if (!free(B.to, B.x, B.y)) bad.push(`${h.to}: Rückweg landet auf blockiertem Feld ${B.x},${B.y} in ${B.to}`); W.load(id, 1, 1, 'down'); const dx = h.x + h.door, dy = h.y + h.h; if (!'br'.includes(ch(M, dx, dy)) && W.solid(dx, dy)) bad.push(`${id}: Feld vor der Tür von ${h.to} ist blockiert`); }
      W.load(id, 1, 1, 'down'); for (const npc of M.npcs || []) { if (npc.show && !npc.show(s)) continue; const c = ch(M, npc.x, npc.y); if (c === undefined) bad.push(`${id}: ${npc.id} außerhalb der Karte`); else if ('TPXW~'.includes(c)) bad.push(`${id}: ${npc.id} steht auf „${c}“`); }
    }
    W.load('lindenhain', 13, 12, 'down'); return { n, bad };
  });
  const all = [...out.bad, ...errs]; console.log(all.length ? all.join('\n') : `Alles in Ordnung: ${out.n} Karten geprüft.`); await b.close(); process.exit(all.length ? 1 : 0);
})();

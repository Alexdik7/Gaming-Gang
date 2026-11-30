// Vergleich der Kreaturen: Schaden pro ausgegebener Münze. node beastforge/tools/dpscheck.mjs [level=30] [stufe=4]
// Eine Kreatur am besten Platz, voll entwickelt (so weit das Level reicht), ein Pfad bis zur Stufe; 60 s gegen einen
// dichten Strom zäher Gegner. Ausgabe je Kreatur: bester Pfad, Schaden/Münze, relativ zum Median. Unterstützer/Wirtschaft sind naturgemäß niedrig.
import { World } from '../js/sim/world.js';
import { CREATURES } from '../js/data/creatures.js';
import { BAL } from '../js/config.js';
const LVL = +(process.argv[2] || 30), TIER = +(process.argv[3] || 4);
function run(cid, p) {
  const w = new World({ map: 'ahnenhain', diff: 'normal', loadout: [cid], hooks: { level: () => LVL, branch: () => 'spirit' }, seed: 3 });
  w.god = true; w.coins = 1e7;
  const sp = w.suggestSpot(cid, CREATURES[cid].base.range || 3); if (!sp) return null; const t = w.place(cid, ...sp).tower; if (!t) return null;
  while (w.evolve(t.id).ok);
  for (let i = 0; i < TIER; i++) if (!w.upgrade(t.id, p).ok) break;
  w.wave = 20;
  for (let s = 0; s < 60 * 60; s++) {
    if (s % 20 === 0) { const e = w.spawn(['boar', 'wolf', 'slime', 'boar'][(s / 20) % 4], [], 0, 20); if (e) { e.hp = e.maxHp = 1e7; } }
    w.step(BAL.tick); w.events.length = 0;
  }
  return { dmg: t.dmg, spent: t.spent, eff: t.dmg / t.spent };
}
const rows = [];
for (const cid of Object.keys(CREATURES)) { let best = null; for (const p of [0, 1, 2]) { const r = run(cid, p); if (r && (!best || r.eff > best.eff)) best = { ...r, p }; } if (best) rows.push({ cid, ...best }); }
const effs = rows.map(r => r.eff).sort((a, b) => a - b), med = effs[effs.length >> 1];
rows.sort((a, b) => b.eff - a.eff);
for (const r of rows) console.log(r.cid.padEnd(11), 'Pfad', r.p + 1, ' Schaden', String(Math.round(r.dmg)).padStart(8), ' Kosten', String(r.spent).padStart(6), ' je Münze', r.eff.toFixed(1).padStart(6), ' ×' + (r.eff / med).toFixed(2));

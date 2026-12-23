// Wirtschafts-Bot: node krautkiez/tools/balance.mjs [Tage=14] [Seed=1]
// Spielt ohne Laufwege und ohne Polizei/Bande – zeigt also das schnellstmögliche Tempo.
import { Sim } from '../js/sim.js';
import { POT_POS, SINK, TABLE, BED, SPOTS, MIXER, STRAINS, MIX, PEOPLE, QUESTS, BAL } from '../js/data.js';

const DAYS = +process.argv[2] || 14; let seed = +process.argv[3] || 1;
const sim = new Sim(null, () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296));
const s = sim.s;
const run = (sec) => { for (let i = 0; i < sec * 30; i++) { sim.cops.forEach((c) => (c.cool = 99)); sim.thugs.forEach((c) => (c.cool = 99)); sim.tick(1 / 30); } };
const at = (x, z) => { sim.p.x = x; sim.p.z = z; };
const act = () => { if (!sim.action()?.ok) return false; sim.act(); run(1.3); return true; };
const pot = (i) => { const [x, z] = POT_POS[i]; at(x, z + 0.9); if (!sim.free(x, z + 0.9)) at(x - 0.9, z); };
const UPS = ['pot4', 'mixer', 'pot5', 'can2', 'pot6', 'bike', 'lamp', 'room2', 'potx', 'potx', 'potx', 'potx', 'potx', 'potx', 'drip', 'spaeti', 'imbiss', 'club'];
const CREW = ['gardener', 'packer', 'runner'];
console.log('Tag  Kasse  verdient  Rang  Töpfe  Kontakte  Freunde  Ziel');
for (let d = 0; d < DAYS; d++) {
  const day = s.day;
  while (s.day === day && s.t < 23 * 60) {
    for (const id of UPS) if (s.money > 80) sim.buy(id);
    for (const k of CREW) if (s.money > 300) sim.hire(k);
    const best = Object.keys(STRAINS).filter((k) => STRAINS[k].rank <= sim.rank && sim.shop.some((it) => it.strain === k && sim.price(it) * 2 <= s.money)).pop() || 'hof';
    while ((s.seeds[best] || 0) < s.pots.filter((p) => !p.strain).length && sim.buy('seed_' + best));
    if (s.baggies < 30) sim.buy('bags');
    const mx = Object.keys(MIX).filter((k) => MIX[k].rank <= sim.rank).pop();
    if (s.ups.mixer && mx && (s.ing[mx] || 0) < 5 && s.money > 150) sim.buy('ing_' + mx);
    s.sel = best; s.selMix = mx;
    s.pots.forEach((p, i) => {
      pot(i);
      for (let k = 0; k < 4 && (!p.strain || p.pest || p.g >= 1 || p.water < 0.4); k++) {
        if (p.strain && p.g < 1 && !p.pest && s.can <= 0) { at(SINK[0], SINK[1] + 0.9); act(); pot(i); }
        if (!act()) break;
      }
    });
    if (s.ups.mixer) { at(MIXER[0] - 1.25, MIXER[1]); while (act()); }
    at(TABLE[0] - 0.9, TABLE[1]); while (act());
    for (const w of [...sim.walkers]) { if (sim.total(s.bags) < 8) break; at(w.x, w.z + 0.8); if (sim.action()?.do === 'sample') act(); }
    for (const p of PEOPLE) if (s.cust[p.id].known && sim.total(s.bags) > 12) sim.gift(p.id);
    for (const o of [...s.orders]) {
      if (o.st === 'offer' && sim.have(o.strain) >= o.n) sim.accept(o.id);
      if (o.st === 'on' && s.orders.includes(o)) { at(SPOTS[o.spot][0], SPOTS[o.spot][1] + 0.8); if (!sim.free(sim.p.x, sim.p.z)) at(SPOTS[o.spot][0], SPOTS[o.spot][1] - 0.8); act(); }
    }
    at(0, -2.5); run(4);
  }
  if (s.day === day) { at(BED[0] + 1.2, BED[1]); act(); }
  const kn = PEOPLE.filter((p) => s.cust[p.id].known), fr = kn.filter((p) => s.cust[p.id].rel >= BAL.friend).length;
  console.log(String(s.day - 1).padStart(3), String(s.money).padStart(6), String(s.stat.earned).padStart(9), String(sim.rank).padStart(5), String(s.pots.length).padStart(6), String(kn.length).padStart(9), String(fr).padStart(8), ' ', s.q >= QUESTS.length ? 'ALLE' : `${s.q + 1}/${QUESTS.length} ${QUESTS[s.q].text.slice(0, 34)}`);
}

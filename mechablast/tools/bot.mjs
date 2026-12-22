// Einfacher Spiel-Bot für Tests und Balance: baut an guten Plätzen, kauft Upgrades, zündet Fähigkeiten.
import { World } from '../js/sim/world.js';
import { ROBOTS } from '../js/data/robots.js';
import { ENEMIES } from '../js/data/enemies.js';

export function spots(w, range = 6) {
  const out = [];
  for (let x = -18; x <= 18; x += 1) for (let y = -10; y <= 10; y += 1) {
    if (!w.canPlace('flitz', x, y)) continue;
    let c = 0; const p = w.path;
    for (let i = 0; i < p.n; i += 4) if (Math.hypot(p.xs[i] - x, p.ys[i] - y) <= range && Math.abs(p.xs[i]) < 20) c++;
    out.push({ x, y, c });
  }
  return out.sort((a, b) => b.c - a.c);
}

// plan: Liste aus [typ, hauptpfad, nebenpfad]; skill 0…1 = wie viel vom Geld sinnvoll genutzt wird
export function play({ perks = {}, map = 'neon', diff = 'normal', plan, maxWave = 999, skill = 1, log = false } = {}) {
  const w = new World({ perks, map, diff });
  plan = plan || [['flitz', 0, 1], ['flitz', 1, 2], ['bollwerk', 0, 2], ['funke', 0, 2], ['flitz', 2, 0], ['bollwerk', 1, 0], ['bollwerk', 2, 0], ['funke', 1, 2], ['flitz', 0, 1], ['bollwerk', 0, 1], ['funke', 2, 0], ['flitz', 1, 0], ['bollwerk', 1, 2], ['flitz', 0, 2]];
  const mine = []; let pi = 0, guard = 0;
  const act = () => {
    for (let n = 0; n < 40; n++) {
      // günstigstes sinnvolles Upgrade oder nächster Roboter
      let best = null;
      for (const m of mine) {
        const t = w.tower(m.id); if (!t) continue;
        const p = t.tiers[m.main] < 5 && (t.tiers[m.main] < 2 || t.tiers[m.side] >= 2 || t.tiers[m.main] >= 3) ? m.main : (t.tiers[m.side] < 2 ? m.side : m.main);
        if (t.tiers[p] >= 5 || !w.canUp(t, p)) continue;
        const c = w.upCost(t, p); if (!best || c < best.c) best = { c, id: t.id, p };
      }
      const next = plan[pi % plan.length], nc = pi < plan.length ? w.cost(next[0]) * (1 + pi * 0.3) : Infinity;
      if (best && best.c <= nc) { if (w.coins * skill >= best.c) { w.upgrade(best.id, best.p); continue; } if (best.c > 1500 && nc !== Infinity && pi < 9 && w.coins * skill >= w.cost(next[0]) * 2.5) { /* Geld liegt herum: lieber noch einen Roboter */ } else break; }
      if (nc !== Infinity && w.coins * skill >= w.cost(next[0])) {
        const taken = spots(w, ROBOTS[next[0]].base().range);
        const s = next[0] === 'funke' && mine.length ? taken.sort((a, b) => near(w, b) - near(w, a))[0] : taken[0];
        if (!s) break;
        const t = w.place(next[0], s.x, s.y); if (!t) break;
        mine.push({ id: t.id, main: next[1], side: next[2] }); pi++; continue;
      }
      break;
    }
  };
  const near = (w, s) => w.towers.filter(t => Math.hypot(t.x - s.x, t.y - s.y) < 5).length * 10 + s.c * 0.1;
  const res = [];
  while (!w.over && w.wave < maxWave && guard++ < 400) {
    act(); if (!w.startWave()) break;
    let steps = 0;
    while (w.waveActive && !w.over && steps++ < 60 * 600) {
      w.step();
      if (steps % 30 === 0) {
        if (steps % 300 === 0) act();
        if (w.enemies.length > 4 || w.enemies.some(e => e.boss)) for (const t of w.towers) for (const a in t.ab) w.ability(t.id, a);
      }
      w.ev.length = 0;
    }
    if (steps >= 60 * 600) throw new Error('Welle ' + w.wave + ' endet nicht');
    res.push({ w: w.wave, lives: w.lives, coins: w.coins });
    if (log) console.log(`Welle ${String(w.wave).padStart(2)}  Kern ${String(w.lives).padStart(3)}  Schrott ${String(w.coins).padStart(6)}  Roboter ${w.towers.length}`);
    if (w.over && w.won) break;
  }
  return { world: w, won: w.won, wave: w.wave, lives: w.lives, res };
}
void ENEMIES;

// Balance-Übersicht: node mechablast/tools/balance.mjs [karte] [-v]
import { play } from './bot.mjs';
import { MAP_IDS } from '../js/data/maps.js';
const maps = process.argv[2] && process.argv[2] !== '-v' ? [process.argv[2]] : MAP_IDS, v = process.argv.includes('-v');
for (const map of maps) for (const diff of ['easy', 'normal', 'hard']) for (const skill of [1, 0.6]) {
  const r = play({ map, diff, skill, log: v && skill === 1 });
  console.log(`${map.padEnd(6)} ${diff.padEnd(6)} Können ${skill}  ${r.won ? 'SIEG   ' : 'verliert'} Welle ${String(r.wave).padStart(2)}  Kern ${String(r.lives).padStart(3)}   ` + r.res.filter((x, i) => i % 5 === 4).map(x => x.w + ':' + x.lives).join(' '));
}

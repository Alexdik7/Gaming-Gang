// Neue Attacke bei vollem Attacken-Satz: immer fragen, welche alte dafür vergessen werden soll – oder ob verzichtet wird
import { say, ask, choose } from './ui.js';
import { sfx } from '../engine.js';
import { MOVES, TYPES } from '../data/data.js';
const info = id => { const M = MOVES[id]; return `${TYPES[M.t].n}${M.p ? ' · ' + M.p : ' · Status'}`; };
const text = id => { const M = MOVES[id]; return M.p ? `Stärke ${M.p}, Genauigkeit ${M.a}.` : 'Verändert Werte oder Zustand.'; };
export async function learnMove(m, id) {
  const M = MOVES[id]; if (m.moves.includes(id)) return;
  if (m.moves.length < 4) { m.moves.push(id); sfx.get(); return say(`${m.name} lernt ${M.n}!`); }
  for (;;) {
    await say(`${m.name} möchte ${M.n} lernen (${info(id)}). Aber ${m.name} kennt schon vier Attacken.`);
    const c = await choose([...m.moves.map(x => ({ label: MOVES[x].n, right: info(x), desc: `${MOVES[x].n} vergessen und dafür ${M.n} lernen. ${text(x)}` })), { label: `${M.n} nicht lernen`, right: 'NEU: ' + info(id), desc: `Alle vier Attacken behalten. ${M.n}: ${text(id)}` }], { title: 'Welche Attacke vergessen?', w: 230 });
    if (c === 4) { if (await ask(`Soll ${m.name} wirklich auf ${M.n} verzichten?`)) { await say(`${m.name} hat ${M.n} nicht gelernt. (Runa in Lindenhain kann es später nachholen.)`); return; } continue; }
    const old = m.moves[c]; m.moves[c] = id; if (m.ap) delete m.ap[old]; sfx.get(); await say(`${m.name} vergisst ${MOVES[old].n} … und lernt ${M.n}!`); return;
  }
}

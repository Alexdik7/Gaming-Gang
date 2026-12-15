// Feldkräfte: Jede Mythe beherrscht je nach Typ eine Fähigkeit für die Oberwelt (Hüterkompass → Feldkräfte).
import { say, choose, toast } from '../ui/ui.js';
import { sfx, fadeTo, wait } from '../engine.js';
import { SPECIES, TYPES, WILD, ITEMS } from '../data/data.js';
import { bondUp } from '../data/mon.js';
import { WX } from './wx.js';

export const FELD = {
  flora: ['Lockduft', 'lure', 'Lockt sofort eine wilde Mythe aus dem hohen Gras oder Wasser dieser Gegend an.'],
  schatten: ['Schattenschleier', 'veil', 'Hüllt dich 150 Schritte lang ein: Wilde Mythen bemerken dich nicht.'],
  flut: ['Regentanz', 'regen', 'Ruft Regen herbei. Manche Mythen zeigen sich nur bei Regen.'],
  glut: ['Hitzewelle', 'hitze', 'Lässt die Luft flirren. Manche Mythen zeigen sich nur bei Hitze.'],
  sturm: ['Sturmruf', 'sturm', 'Ruft einen Sturm herbei. Manche Mythen zeigen sich nur im Sturm.'],
  licht: ['Klarer Himmel', 'klar', 'Vertreibt Regen, Sturm, Hitze und Nebel.'],
  funke: ['Magnetsinn', 'radar', 'Spürt auf, welche Mythen in dieser Gegend leben – und welche dir noch fehlen.'],
  fels: ['Spürnase', 'sniff', 'Wühlt im Boden nach Fundstücken. Braucht danach 250 Schritte Pause.'],
  normal: ['Aufmuntern', 'cheer', 'Stärkt die Bindung des ganzen Teams. Braucht danach 300 Schritte Pause.'],
};
const COND = c => (!c ? '' : c === 'night' ? 'nachts' : c === 'day' ? 'tags' : c.startsWith('wx:') ? 'bei ' + WX[c.slice(3)].n : c.startsWith('flag:') ? 'nach dem Abspann' : '');
const ready = (s, k, n) => { const left = ((s.cd ||= {})[k] || 0) - (s.steps || 0); if (left > 0) return left; s.cd[k] = (s.steps || 0) + n; return 0; };

export async function feldMenu(G) {
  const s = G.state, L = [];
  for (const m of s.team) { if (m.hp <= 0) continue; const seen = new Set(); for (const t of SPECIES[m.sp].types) { const F = FELD[t]; if (F && !seen.has(F[1])) { seen.add(F[1]); L.push({ m, F, t }); } } }
  if (!L.length) return say('Keine deiner Mythen ist gerade fit genug für eine Feldkraft.');
  const c = await choose([...L.map(({ m, F, t }) => ({ label: `★ ${F[0]}`, right: `${m.name} · ${TYPES[t].n}`, desc: F[2] })), { label: 'Zurück' }], { title: 'Feldkräfte deines Teams', cancel: true, w: 230 });
  if (c === null || c === L.length) return; return useFeld(G, L[c].m, L[c].F);
}
async function useFeld(G, m, F) {
  const s = G.state, W = G.world, M = W.M, k = F[1], out = !M.indoor;
  if (k === 'lure') { const table = W.p.swim ? M.wildWater : M.wild; if (!table) return say(`${m.name} verströmt Lockduft … aber hier lebt nichts, was er anlocken könnte.`); sfx.cry(SPECIES[m.sp].cry); await say(`${m.name} verströmt Lockduft. Im Gras raschelt es!`); s.veil = 0; return G.wild(table); }
  if (k === 'veil') { s.veil = (s.steps || 0) + 150; sfx.whoosh(); await fadeTo(0.35, 0.2, '#2a2048'); await fadeTo(0, 0.4, '#2a2048'); return toast('Schattenschleier: 150 Schritte unbemerkt'); }
  if (k === 'regen' || k === 'hitze' || k === 'sturm') { if (!out) return say('Das Wetter lässt sich nur unter freiem Himmel rufen.'); if (s.wx === k) return say(`Es herrscht bereits ${WX[k].n}.`); sfx.cry(SPECIES[m.sp].cry); await fadeTo(0.4, 0.25, '#ffffff'); s.wx = k; await fadeTo(0, 0.5, '#ffffff'); return say(`${m.name} setzt ${F[0]} ein. ${WX[k].n} zieht auf!`); }
  if (k === 'klar') { if (!out) return say('Hier drinnen gibt es kein Wetter zu vertreiben.'); if (!s.wx) return say('Der Himmel ist bereits klar.'); sfx.heal(); await fadeTo(0.5, 0.25, '#fff8d0'); s.wx = null; await fadeTo(0, 0.5, '#fff8d0'); return say(`${m.name} lässt den Himmel aufklaren.`); }
  if (k === 'radar') { const rows = [...(WILD[M.wild] || []), ...(WILD[M.wildWater] || []).map(e => [...e.slice(0, 4), e[4], 'Wasser'])]; if (!rows.length) return say(`${m.name} lauscht … hier leben keine wilden Mythen.`); const uniq = []; for (const e of rows) if (!uniq.some(u => u[0] === e[0] && u[4] === e[4])) uniq.push(e);
    sfx.ok();
    await choose(uniq.map(e => { const know = s.seen[e[0]] || s.caught[e[0]]; return { label: know ? SPECIES[e[0]].name : '???', right: [s.caught[e[0]] ? '✓ gebunden' : know ? 'gesehen' : 'unbekannt', COND(e[4]), e[5] || '', e[1] <= 4 ? 'selten' : ''].filter(Boolean).join(' · ') }; }), { title: `Magnetsinn – ${M.name}`, cancel: true, w: 240 });
    return;
    }
  if (k === 'sniff') { if (await G.spur?.(m)) return; const left = ready(s, 'sniff', 250); if (left) return say(`${m.name} schnuppert lustlos. (Noch ${left} Schritte Pause.)`); const r = Math.random(), it = r < 0.05 ? 'glanzsiegel' : r < 0.13 ? Object.keys(TYPES)[Math.floor(Math.random() * Object.keys(TYPES).length)] + 'stein' : ['siegelstein', 'heiltrank', 'lockbeere', 'heilkraut', 'heilbeere'][Math.floor(Math.random() * 5)]; sfx.bump(); await wait(0.3); await say(`${m.name} wühlt im Boden … und findet etwas!`); return G.give(it, 1, true); }
  if (k === 'cheer') { const left = ready(s, 'cheer', 300); if (left) return say(`${m.name} braucht noch eine Pause. (Noch ${left} Schritte.)`); s.team.forEach(x => bondUp(x, 3)); sfx.heal(); return say(`${m.name} muntert alle auf. Die Bindung deines ganzen Teams wächst!`); }
}

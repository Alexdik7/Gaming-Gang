// Hegehof in Erlenfurt: Eine Mythe bleibt bei Hegerin Imke und wächst mit, während du unterwegs bist.
import { MAPS } from './maps.js';
import { SPECIES } from '../data/data.js';
import { gainXp, xpFor, monName, restore } from '../data/mon.js';

export const HEGE = { schritte: 180, preis: 40 }; // alle 180 Schritte ein Level, 40 Kr je Level
{ const M = MAPS.erlenfurt, T = (M.things ||= []), N = (M.npcs ||= []), frei = (x, y) => M.rows[y]?.[x] === '.' && !T.some(t => t.x === x && t.y === y) && !N.some(n => n.x === x && n.y === y);
  const p = [[20, 10], [19, 10], [13, 10], [5, 10]].find(([x, y]) => frei(x, y) && M.rows[y - 1]?.[x] === '=');
  if (p) { N.push({ id: 'hg_imke', look: 'ranger', x: p[0], y: p[1], dir: 'up', name: 'Hegerin Imke' }); if (frei(p[0] + 1, p[1])) T.push({ t: 'hay', x: p[0] + 1, y: p[1] }); } }
// Wie viele Level sind seit der Abgabe dazugekommen? Nie über den stärksten Begleiter im Team hinaus.
export function zuwachs(s) { const h = s.hege; if (!h) return 0; const cap = Math.min(100, Math.max(h.m.lvl, ...s.team.map(m => m.lvl)));
  return Math.max(0, Math.min(cap - h.m.lvl, Math.floor(((s.steps || 0) - h.ab) / HEGE.schritte))); }
export async function talk(G, n) { if (n.id !== 'hg_imke') return false;
  const { say, choose, toast } = await import('../ui/ui.js'), { sfx } = await import('../engine.js'), s = G.state, N = { name: n.name }, h = s.hege;
  if (!h) { await say(['Imke: Willkommen auf dem Hegehof! Lass eine Mythe bei mir, und sie wächst mit, während du unterwegs bist.', `Imke: Alle ${HEGE.schritte} Schritte ein Level – aber nie stärker als dein stärkster Begleiter. Beim Abholen kostet jedes Level ${HEGE.preis} Kr.`], N);
    if (s.team.length < 2) { await say('Imke: Du hast nur eine Mythe dabei. Die behältst du lieber bei dir.', N); return true; }
    const i = await choose(s.team.map(m => ({ label: m.nick || monName(m), right: 'Lv ' + m.lvl })), { title: 'Wen abgeben?', cancel: true, w: 170 }); if (i == null) { await say('Imke: Überleg es dir. Der Hof läuft nicht weg.', N); return true; }
    const m = s.team.splice(i, 1)[0]; restore(m); s.hege = { m, ab: s.steps || 0 }; sfx.ok(); G.autosave?.();
    await say(`Imke: ${m.nick || monName(m)} ist bei mir in guten Händen. Komm wieder, wann du magst.`, N); return true; }
  const m = h.m, nm = m.nick || monName(m), z = zuwachs(s), kost = z * HEGE.preis, rest = HEGE.schritte - (((s.steps || 0) - h.ab) % HEGE.schritte);
  await say(z ? `Imke: ${nm} hat sich prächtig gemacht – ${z} Level mehr, jetzt Lv ${m.lvl + z}. Das macht ${kost} Kr.` : `Imke: ${nm} geht es gut. Für ein Level braucht es noch etwa ${rest} Schritte.`, N);
  const c = await choose([{ label: 'Abholen', right: kost ? kost + ' Kr' : 'frei' }, { label: 'Noch hierlassen' }], { cancel: true, w: 170 }); if (c !== 0) return true;
  if (s.money < kost) { sfx.bump(); await say('Imke: Dafür reicht dein Geld nicht. Sie bleibt gern noch.', N); return true; }
  s.money -= kost; let neu = 0;
  if (z) for (const e of gainXp(m, xpFor(m.lvl + z) - m.xp)) if (e.t === 'learn') { if (e.full) { m.moves.shift(); m.moves.push(e.id); } neu++; }
  restore(m); s.hege = null; const voll = s.team.length >= 6; (voll ? (s.box ||= []) : s.team).push(m); sfx.get(); G.autosave?.();
  await say([`Imke: Da ist ${nm} wieder!` + (neu ? ' Unterwegs hat sie neue Attacken gelernt – alte hat sie dafür vergessen.' : ''), ...(voll ? ['Dein Team ist voll – ' + nm + ' wartet im Mythen-Lager.'] : [])], N);
  if (z && SPECIES[m.sp].evo && m.lvl >= SPECIES[m.sp].evo[1]) toast('Entwicklung beim nächsten Level'); return true; }

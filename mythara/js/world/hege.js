// Hegehof in Erlenfurt: Eine Mythe bleibt bei Hegerin Imke und wächst mit, während du unterwegs bist.
import { MAPS } from './maps.js';
import { SPECIES, TYPES, MOVES } from '../data/data.js';
import { gainXp, xpFor, monName, restore, mkMon } from '../data/mon.js';

export const HEGE = { schritte: 180, preis: 40, ei: 400, brut: 300 }; // Ei nach 400 Schritten zu zweit, schlüpft nach 300 Schritten // alle 180 Schritte ein Level, 40 Kr je Level
{ const M = MAPS.erlenfurt, T = (M.things ||= []), N = (M.npcs ||= []), frei = (x, y) => M.rows[y]?.[x] === '.' && !T.some(t => t.x === x && t.y === y) && !N.some(n => n.x === x && n.y === y);
  const p = [[20, 10], [19, 10], [13, 10], [5, 10]].find(([x, y]) => frei(x, y) && M.rows[y - 1]?.[x] === '=');
  if (p) { N.push({ id: 'hg_imke', look: 'ranger', x: p[0], y: p[1], dir: 'up', name: 'Hegerin Imke' }); if (frei(p[0] + 1, p[1])) T.push({ t: 'hay', x: p[0] + 1, y: p[1] }); } }
// Wie viele Level sind seit der Abgabe dazugekommen? Nie über den stärksten Begleiter im Team hinaus.
export function zuwachs(s, h = s.hege) { if (!h) return 0; const cap = Math.min(100, Math.max(h.m.lvl, ...s.team.map(m => m.lvl)));
  return Math.max(0, Math.min(cap - h.m.lvl, Math.floor(((s.steps || 0) - h.ab) / HEGE.schritte))); }
// Grundform einer Art (Anfang der Entwicklungslinie)
let VOR = null;
const vorMap = () => { if (VOR) return VOR; VOR = {}; for (const k in SPECIES) { const S = SPECIES[k]; if (S.evo) VOR[S.evo[0]] ||= k; if (S.branch) for (const it of [undefined, ...Object.keys(TYPES).map(t => t + 'stein')]) { try { const z = S.branch({ sp: k, item: it, lvl: 100, bond: 100 }); if (z && SPECIES[z]) VOR[z] ||= k; } catch { } } } return VOR; };
export function grundform(sp) { const V = vorMap(); for (let n = 0; n < 4 && V[sp]; n++) sp = V[sp]; return sp; }
// Einzelgänger ohne Entwicklungslinie mit sehr hohen Werten (Wächter, Boten) legen keine Eier.
const einzig = sp => sp === 'sturmgroll' || !SPECIES[sp].evo && !vorMap()[sp] && SPECIES[sp].b.reduce((a, b) => a + b, 0) >= 520;
// Zwei Mythen passen zusammen, wenn sie einen Typ teilen oder aus derselben Linie stammen.
export const passt = (a, b) => !einzig(a.sp) && !einzig(b.sp) && (grundform(a.sp) === grundform(b.sp) || SPECIES[a.sp].types.some(t => SPECIES[b.sp].types.includes(t)));
export function eiStand(s) { const a = s.hege, b = s.hege2; if (!a || !b) return null; if (!passt(a.m, b.m)) return { ok: false };
  const rest = HEGE.ei - ((s.steps || 0) - (s.hegePaar ?? (s.steps || 0))); return { ok: true, rest: Math.max(0, rest), da: rest <= 0 }; }
// Erbattacke: die stärkste Attacke der Eltern, die zum Typ des Jungen passt (oder Normal ist) und die es mit Lv 5 noch nicht könnte.
export function erbe(sp, eltern) { const S = SPECIES[sp], hat = new Set(S.learn.filter(([l]) => l <= 5).map(x => x[1]));
  return eltern.flatMap(m => m.moves).filter(id => MOVES[id] && id !== 'ringen' && !hat.has(id) && MOVES[id].p > 0 && (S.types.includes(MOVES[id].t) || MOVES[id].t === 'normal')).sort((a, b) => MOVES[b].p - MOVES[a].p)[0] || null; }
const paarNeu = s => { s.hegePaar = s.hege && s.hege2 ? s.steps || 0 : null; };
// Schritt-Haken: Das getragene Ei schlüpft unterwegs.
export async function step(G, W) { const s = G.state, e = s.ei; if (!e) return; const rest = e.bis - (s.steps || 0);
  const { say, toast } = await import('../ui/ui.js'), { sfx } = await import('../engine.js');
  if (rest === 100) return toast('Das Ei wackelt ein wenig.'); if (rest === 20) return toast('Im Ei knackt es!'); if (rest > 0 || W.M.raetsel) return;
  W.busy = true; const m = mkMon(e.sp, 5); if (e.nat) m.nat = e.nat; if (e.star) m.star = true; m.bond = 30; if (e.erb && MOVES[e.erb] && !m.moves.includes(e.erb)) { if (m.moves.length >= 4) m.moves.shift(); m.moves.push(e.erb); } s.ei = null; s.caught[m.sp] = s.seen[m.sp] = 1;
  const voll = s.team.length >= 6; (voll ? (s.box ||= []) : s.team).push(m); sfx.get();
  await say(['Oh? Das Ei bewegt sich …', `${monName(m)} ist geschlüpft!` + (e.erb && m.moves.includes(e.erb) ? ` Es kennt schon ${MOVES[e.erb].n} – das hat es von den Eltern.` : '') + (voll ? ' Dein Team ist voll – es wartet im Mythen-Lager.' : '')]); G.autosave?.(); W.busy = false; }
export async function talk(G, n) { if (n.id !== 'hg_imke') return false;
  const { say, choose, toast } = await import('../ui/ui.js'), { sfx } = await import('../engine.js'), s = G.state, N = { name: n.name }, nm = m => m.nick || monName(m);
  if (!s.hege && s.hege2) { s.hege = s.hege2; s.hege2 = null; }
  if (!s.hege) await say(['Imke: Willkommen auf dem Hegehof! Lass eine Mythe bei mir, und sie wächst mit, während du unterwegs bist.', `Imke: Alle ${HEGE.schritte} Schritte ein Level – aber nie stärker als dein stärkster Begleiter. Beim Abholen kostet jedes Level ${HEGE.preis} Kr.`, 'Imke: Platz habe ich für zwei. Wenn die sich mögen, findet sich manchmal ein Ei im Heu.'], N);
  else { const E = eiStand(s), z = zuwachs(s, s.hege), rest = HEGE.schritte - (((s.steps || 0) - s.hege.ab) % HEGE.schritte);
    await say(E?.da ? 'Imke: Schau, was heute früh im Heu lag – ein Ei! Willst du es mitnehmen?' : E?.ok ? `Imke: Die zwei verstehen sich prächtig. Schau in etwa ${E.rest} Schritten wieder vorbei.` : E ? 'Imke: Die zwei gehen sich aus dem Weg. Mythen vom selben Typ vertragen sich besser.' : z ? `Imke: ${nm(s.hege.m)} hat sich prächtig gemacht – schon ${z} Level mehr.` : `Imke: ${nm(s.hege.m)} geht es gut. Für ein Level braucht es noch etwa ${rest} Schritte.`, N); }
  for (;;) { const E = eiStand(s), L = [];
    for (const k of ['hege', 'hege2']) if (s[k]) { const z = zuwachs(s, s[k]); L.push({ k, label: nm(s[k].m) + ' abholen', right: (z ? `Lv ${s[k].m.lvl + z} · ${z * HEGE.preis} Kr` : 'Lv ' + s[k].m.lvl) }); }
    if (!s.hege || !s.hege2) L.push({ k: 'ab', label: 'Mythe abgeben' }); if (E?.da) L.push({ k: 'ei', label: 'Ei mitnehmen' }); L.push({ k: 'x', label: 'Tschüss' });
    const c = await choose(L, { title: 'Hegehof', cancel: true, w: 200 }), k = c == null ? 'x' : L[c].k; if (k === 'x') return true;
    if (k === 'ab') { if (s.team.length < 2) { await say('Imke: Du hast nur eine Mythe dabei. Die behältst du lieber bei dir.', N); continue; }
      const i = await choose(s.team.map(m => ({ label: nm(m), right: 'Lv ' + m.lvl })), { title: 'Wen abgeben?', cancel: true, w: 170 }); if (i == null) continue;
      const m = s.team.splice(i, 1)[0]; restore(m); s[s.hege ? 'hege2' : 'hege'] = { m, ab: s.steps || 0 }; paarNeu(s); sfx.ok(); G.autosave?.();
      await say(`Imke: ${nm(m)} ist bei mir in guten Händen.` + (s.hege2 ? (passt(s.hege.m, s.hege2.m) ? ' Oh, die zwei beschnuppern sich schon.' : ' Hm. Die zwei halten Abstand.') : ''), N); continue; }
    if (k === 'ei') { if (s.ei) { await say('Imke: Du trägst schon ein Ei. Eins nach dem anderen!', N); continue; }
      const P = [s.hege.m, s.hege2.m], sp = grundform(P[0].sp); s.ei = { sp, bis: (s.steps || 0) + HEGE.brut, nat: P[Math.random() < 0.5 ? 0 : 1].nat, erb: erbe(sp, P) || undefined, star: Math.random() < 1 / 40 || undefined }; s.hegePaar = s.steps || 0; sfx.get(); G.autosave?.();
      await say([`Du erhältst ein Ei!`, `Imke: Trag es warm bei dir. Nach etwa ${HEGE.brut} Schritten schlüpft es.`], N); continue; }
    const h = s[k], m = h.m, z = zuwachs(s, h), kost = z * HEGE.preis; if (s.money < kost) { sfx.bump(); await say('Imke: Dafür reicht dein Geld nicht. Sie bleibt gern noch.', N); continue; }
    s.money -= kost; let neu = 0; if (z) for (const e of gainXp(m, xpFor(m.lvl + z) - m.xp)) if (e.t === 'learn') { if (e.full) { m.moves.shift(); m.moves.push(e.id); } neu++; }
    restore(m); s[k] = null; if (k === 'hege') { s.hege = s.hege2; s.hege2 = null; } paarNeu(s); const voll = s.team.length >= 6; (voll ? (s.box ||= []) : s.team).push(m); sfx.get(); G.autosave?.();
    await say([`Imke: Da ist ${nm(m)} wieder!` + (neu ? ' Unterwegs hat sie neue Attacken gelernt – alte hat sie dafür vergessen.' : ''), ...(voll ? ['Dein Team ist voll – ' + nm(m) + ' wartet im Mythen-Lager.'] : [])], N);
    if (z && SPECIES[m.sp].evo && m.lvl >= SPECIES[m.sp].evo[1]) toast('Entwicklung beim nächsten Level'); } }

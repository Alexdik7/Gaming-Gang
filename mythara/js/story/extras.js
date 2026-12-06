// Extras: Attacken-Lehrerin (Runa), Aushang mit Aufträgen (in jedem Laden), Sammelbuch-Belohnungen (Maelis), Spielstand-Code
import { say, ask, choose, toast } from '../ui/ui.js';
import { sfx, save } from '../engine.js';
import { SPECIES, MOVES, ITEMS, TYPES } from '../data/data.js';

// ---------------------------------------------------------------- Attacken neu lernen
export async function lehrer(G, N) {
  const s = G.state;
  for (;;) {
    const c = await choose(s.team.map(m => ({ label: `${m.name}  Lv ${m.lvl}`, right: m.moves.length + '/4' })), { title: 'Wer soll sich erinnern? (100 Kr)', cancel: true, w: 190 }); if (c === null) return;
    const m = s.team[c], L = [...new Set(SPECIES[m.sp].learn.filter(([l, id]) => l <= m.lvl && !m.moves.includes(id)).map(([, id]) => id))];
    if (!L.length) { await say(`Runa: ${m.name} hat nichts vergessen. Kluges Tier.`, N); continue; }
    const a = await choose(L.map(id => ({ label: MOVES[id].n, right: TYPES[MOVES[id].t].n + (MOVES[id].p ? ' ' + MOVES[id].p : ''), desc: MOVES[id].p ? `Stärke ${MOVES[id].p}, Genauigkeit ${MOVES[id].a}` : 'Wirkt auf Werte oder Zustand.' })), { title: 'Welche Attacke?', cancel: true, w: 190 }); if (a === null) continue;
    if (s.money < 100) { await say('Runa: Hundert Kronen, Kind. Erinnerung ist Arbeit.', N); return; }
    if (m.moves.length >= 4) { const r = await choose(m.moves.map(id => ({ label: MOVES[id].n, right: TYPES[MOVES[id].t].n + (MOVES[id].p ? ' ' + MOVES[id].p : '') })), { title: 'Welche Attacke vergessen?', cancel: true, w: 190 }); if (r === null) continue; m.moves[r] = L[a]; } else m.moves.push(L[a]);
    s.money -= 100; sfx.get(); toast(`${m.name} erinnert sich an ${MOVES[L[a]].n}`);
  }
}
// ---------------------------------------------------------------- Aushang
const COMMON = ['pelzling', 'flatterik', 'mooskiesel', 'funkmaus', 'nachtkauz', 'gratbock', 'wirbelin', 'quellmolch', 'russling', 'gischtmoewe', 'tangling', 'duenenhupf', 'glutling', 'schilfnatter', 'silberling'];
const BRING = [['heiltrank', 3, 320], ['heilkraut', 2, 240], ['lockbeere', 3, 380], ['kraeutertee', 2, 520]], PRIZE = ['glanzsiegel', 'heilbeere', 'klarbeere', 'aethertrank', 'schlummersiegel', 'echosiegel'];
const pick = a => a[Math.floor(Math.random() * a.length)];
export const tally = s => (s.tally ||= { c: {}, w: 0 });
function newJob(s) {
  const T = tally(s), seen = COMMON.filter(k => s.seen[k]), r = Math.random();
  if (r < 0.4 && seen.length) { const sp = pick(seen), n = 1 + (Math.random() < 0.4 ? 1 : 0); return { t: 'fang', sp, n, b: T.c[sp] || 0, kr: 280 * n + 120, it: pick(PRIZE) }; }
  if (r < 0.75) { const n = 4 + Math.floor(Math.random() * 5); return { t: 'sieg', n, b: T.w, kr: 60 * n, it: pick(PRIZE) }; }
  const [k, n, kr] = pick(BRING); return { t: 'bring', k, n, kr, it: pick(PRIZE) };
}
const jobText = j => (j.t === 'fang' ? `Binde ${j.n}× ${SPECIES[j.sp].name}` : j.t === 'sieg' ? `Besiege ${j.n} wilde Mythen` : `Bring ${j.n}× ${ITEMS[j.k].n}`);
const jobHave = (s, j) => Math.min(j.n, j.t === 'fang' ? (tally(s).c[j.sp] || 0) - j.b : j.t === 'sieg' ? tally(s).w - j.b : s.bag[j.k] || 0);
export async function aushang(G) {
  const s = G.state; s.jobs ||= []; while (s.jobs.length < 3) s.jobs.push(newJob(s));
  for (;;) {
    const c = await choose([...s.jobs.map(j => ({ label: jobText(j), right: `${jobHave(s, j)}/${j.n}`, desc: `Lohn: ${j.kr} Kronen + ${ITEMS[j.it].n}.` + (jobHave(s, j) >= j.n ? '  Erledigt – A drücken zum Abholen!' : j.t === 'bring' ? '  Die Sachen werden beim Abgeben eingesammelt.' : '') })), { label: 'Zurück' }], { title: `Aushang · erledigt: ${s.jobsDone || 0}`, cancel: true, w: 210 });
    if (c === null || c === s.jobs.length) return; const j = s.jobs[c];
    if (jobHave(s, j) < j.n) { sfx.bump(); toast('Dieser Auftrag ist noch nicht erledigt.'); continue; }
    if (j.t === 'bring') s.bag[j.k] -= j.n; s.money += j.kr; s.jobsDone = (s.jobsDone || 0) + 1; await G.give(j.it, 1, true);
    if (s.jobsDone % 5 === 0) { const t = pick(Object.keys(TYPES)); await say(`Am Aushang hängt ein Päckchen mit deinem Namen: „Für treue Dienste.“`); await G.give(t + 'stein', 1, true); }
    s.jobs[c] = newJob(s); G.autosave();
  }
}
// ---------------------------------------------------------------- Sammelbuch-Belohnungen
const DEX = [[10, [['glanzsiegel', 5]], 'Zehn Bünde. Du hast das Gespür.'], [20, [['flinkfeder', 1], ['kraftband', 1]], 'Zwanzig! Das Buch wird schwer.'], [30, [['sternsiegel', 3], ['schutzamulett', 1]], 'Dreißig. So weit bin ich in deinem Alter nicht gekommen.'], [40, [['glueckskralle', 1], ['echosiegel', 5]], 'Vierzig. Die Gilde wird dein Buch abschreiben wollen.'], [50, [['waechtersiegel', 1]], 'Fünfzig. Dafür habe ich etwas sehr Altes aufgehoben.']];
export async function dexReward(G, N) {
  const s = G.state, n = Object.keys(s.caught).length, got = (s.flags.dexR ||= 0), all = Object.keys(SPECIES).length;
  for (const [need, items, text] of DEX) if (n >= need && got < need) { s.flags.dexR = need; await say(`Maelis: ${text} Nimm das – für dein Sammelbuch.`, N); for (const [k, c] of items) await G.give(k, c, true); return true; }
  if (n >= all && !s.flags.dexAll) { s.flags.dexAll = true; await say(['Maelis blättert dein Sammelbuch durch. Seite für Seite. Sie sagt lange nichts.', `Maelis: Alle. Jede einzelne Mythe von Vaelis. ${s.name} – das hat vor dir niemand geschafft.`], N); await G.give('sternsiegel', 5, true); s.money += 10000; toast('10000 Kronen erhalten'); return true; }
  return false;
}
export async function talk(G, n) {
  const s = G.state, N = { name: n.name }; if (!s.flags.starter) return false;
  if (n.id === 'maelis' && s.team.length) return dexReward(G, N);
  if (n.id === 'elder' && s.flags.reiten && await ask('Runa: Mythen vergessen nichts, sie verlegen es nur. Soll ich einer deiner Mythen helfen, sich an eine alte Attacke zu erinnern?', N)) { await lehrer(G, N); return true; }
  return false;
}
// ---------------------------------------------------------------- Spielstand-Code
export const exportCode = s => 'MY1.' + btoa(unescape(encodeURIComponent(JSON.stringify(s))));
export function importCode(code) { try { const t = String(code).trim(); if (!t.startsWith('MY1.')) return false; const s = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))); if (!s || !Array.isArray(s.team) || !s.flags) return false; return save.store(s); } catch { return false; } }

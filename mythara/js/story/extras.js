// Extras: Attacken-Lehrerin (Runa), Aushang mit Aufträgen (in jedem Laden), Sammelbuch-Belohnungen (Maelis), Spielstand-Code
import { say, ask, choose, toast } from '../ui/ui.js';
import { sfx, save } from '../engine.js';
import { liedGanz } from './hallen.js';
import { SPECIES, MOVES, ITEMS, TYPES } from '../data/data.js';
import { maxHp as maxHpOf } from '../data/mon.js';

// ---------------------------------------------------------------- Attacken neu lernen
export async function lehrer(G, N) {
  const s = G.state;
  for (;;) {
    const c = await choose(s.team.map(m => ({ label: `${m.name}  Lv ${m.lvl}`, right: m.moves.length + '/4' })), { title: 'Wer soll sich erinnern? (100 Kr)', cancel: true, w: 190 }); if (c === null) return;
    const m = s.team[c], L = [...new Set(SPECIES[m.sp].learn.filter(([l, id]) => l <= m.lvl && !m.moves.includes(id)).map(([, id]) => id))];
    if (!L.length) { await say(`Runa: ${m.name} hat nichts vergessen. Kluges Tier.`, N); continue; }
    const a = await choose(L.map(id => ({ label: MOVES[id].n, right: TYPES[MOVES[id].t].n + (MOVES[id].p ? ' ' + MOVES[id].p : ''), desc: MOVES[id].p ? `Stärke ${MOVES[id].p}, Genauigkeit ${MOVES[id].a}` : 'Wirkt auf Werte oder Zustand.' })), { title: 'Welche Attacke?', cancel: true, w: 190 });
    if (a === null) continue;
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
  if (n.id === 'maelis' && !s.flags.ordenAlle && [1, 2, 3, 4].every(i => s.flags['orden_' + i])) { s.flags.ordenAlle = true; await liedGanz(G, N); await say(['Maelis legt die vier Orden nebeneinander auf den Tisch und sagt eine Weile nichts.', 'Maelis: Wind, Gezeiten, Schlacke, Nebel. Zu meiner Zeit hat das niemand in einem Sommer geschafft.', 'Maelis: Dafür gibt es keinen fünften Orden. Aber es gibt das hier.'], N); await G.give('waechtersiegel', 1, true); await G.give('glueckskralle', 1, true); s.money += 5000; toast('5000 Kronen erhalten'); return true; }
  if (n.id === 'maelis' && s.team.length) return dexReward(G, N);
  if (n.id === 'elder' && s.flags.reiten && await ask('Runa: Mythen vergessen nichts, sie verlegen es nur. Soll ich einer deiner Mythen helfen, sich an eine alte Attacke zu erinnern?', N)) { await lehrer(G, N); return true; }
  return false;
}
// ---------------------------------------------------------------- Spielstand-Code
export const exportCode = s => 'MY1.' + btoa(unescape(encodeURIComponent(JSON.stringify(s))));
export function importCode(code) { try { const t = String(code).trim(); if (!t.startsWith('MY1.')) return false; const s = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))); if (!s || !Array.isArray(s.team) || !s.flags) return false; return save.store(s); } catch { return false; } }
// ---------------------------------------------------------------- Mit Freunden: Tausch und Kampf per Code (ohne Server)
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))), dec = t => JSON.parse(decodeURIComponent(escape(atob(t))));
const hash = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
const slim = m => ({ sp: m.sp, lvl: m.lvl, xp: m.xp, moves: m.moves, nat: m.nat, ab: m.ab, item: m.item, name: m.name, nick: m.nick, star: m.star, bond: 0 });
const valid = m => m && SPECIES[m.sp] && m.lvl >= 1 && m.lvl <= 100 && Array.isArray(m.moves) && m.moves.length && m.moves.length <= 4 && m.moves.every(id => MOVES[id]) && (!m.item || ITEMS[m.item]?.hold);
async function copy(code, what) { let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch { } if (ok) await say(`${what} wurde in die Zwischenablage kopiert. Schick ihn deinem Freund, zum Beispiel per Nachricht.`); else window.prompt(`${what} – markieren und kopieren:`, code); }
export async function friends(G) {
  const s = G.state; s.codes ||= {};
  for (;;) {
    const c = await choose([{ label: 'Mythe verschicken', desc: 'Eine Mythe verlässt dein Team oder Lager und wird zu einem Code für einen Freund.' }, { label: 'Mythe empfangen', desc: 'Code eines Freundes eingeben und seine Mythe aufnehmen.' }, { label: 'Mein Team als Kampf-Code', desc: 'Dein Freund kann damit gegen dein Team antreten. Du behältst alles.' }, { label: 'Gegen einen Kampf-Code antreten', desc: 'Code eines Freundes eingeben und gegen sein Team kämpfen (einzeln oder im Doppel).' }, { label: 'Zurück' }], { title: 'Mit Freunden', cancel: true, w: 230 });
    if (c === null || c === 4) return;
    if (c === 0) { const all = [...s.team.map(m => [m, 'Team']), ...s.box.map(m => [m, 'Lager'])]; if (all.length < 2) { await say('Deine einzige Mythe gibst du besser nicht her.'); continue; }
      const i = await choose(all.map(([m, w]) => ({ label: `${m.name}  Lv ${m.lvl}`, right: w })), { title: 'Welche Mythe verschicken?', cancel: true, w: 210 }); if (i === null) continue; const [m, w] = all[i];
      if (w === 'Team' && s.team.length < 2) { await say('Mindestens eine Mythe muss im Team bleiben.'); continue; }
      if (!await ask(`${m.name} (Lv ${m.lvl}) wirklich verschicken? Sie verlässt deinen Spielstand – nur der Code bleibt.`)) continue;
      const code = 'MYT.' + enc({ m: slim(m), von: s.name, n: Math.random().toString(36).slice(2, 8) }); if (m.item) { s.bag[m.item] = (s.bag[m.item] || 0) + 1; }
      (w === 'Team' ? s.team : s.box).splice((w === 'Team' ? s.team : s.box).indexOf(m), 1); s.codes[hash(code)] = 1; G.autosave(); sfx.get(); await copy(code, 'Der Tausch-Code'); continue; }
    if (c === 1) { const t = (window.prompt('Tausch-Code einfügen:') || '').trim(); if (!t) continue; let o = null; try { o = t.startsWith('MYT.') ? dec(t.slice(4)) : null; } catch { } if (!o || !valid(o.m)) { sfx.bump(); await say('Dieser Code ist kein gültiger Tausch-Code.'); continue; }
      if (s.codes[hash(t)]) { sfx.bump(); await say('Dieser Code wurde auf diesem Spielstand schon benutzt oder stammt von dir selbst.'); continue; }
      const m = { ...o.m, item: undefined, uid: Math.random().toString(36).slice(2, 9) };
      m.hp = maxHpOf(m);
      s.codes[hash(t)] = 1;
      s.seen[m.sp] = s.caught[m.sp] = 1;
      (s.team.length < 6 ? s.team : s.box).push(m);
      G.autosave();
      sfx.get();
      await say([`${m.name} (Lv ${m.lvl}) von ${String(o.von || 'einem Freund').slice(0, 14)} ist angekommen!`, s.team.includes(m) ? 'Sie ist jetzt in deinem Team.' : 'Dein Team ist voll – sie wartet im Lager.']);
      continue;
      }
    if (c === 2) { const code = 'MYK.' + enc({ t: s.team.map(slim), von: s.name }); await copy(code, 'Dein Kampf-Code'); continue; }
    if (c === 3) { const t = (window.prompt('Kampf-Code einfügen:') || '').trim(); if (!t) continue; let o = null; try { o = t.startsWith('MYK.') ? dec(t.slice(4)) : null; } catch { } if (!o || !Array.isArray(o.t) || !o.t.length || o.t.length > 6 || !o.t.every(valid)) { sfx.bump(); await say('Dieser Code ist kein gültiger Kampf-Code.'); continue; }
      const name = 'Hüter ' + String(o.von || 'Unbekannt').slice(0, 12), dbl = o.t.length > 1 && s.team.filter(m => m.hp > 0).length > 1 && (await choose(['Einzelkampf', 'Doppelkampf'], { title: `Gegen ${name}`, w: 170 })) === 1;
      const foes = o.t.map(x => { const m = { ...x, uid: 'f' + Math.random().toString(36).slice(2, 8) }; m.hp = maxHpOf(m); return m; });
      const win = await G.duelMons(foes, { name, look: 'ranger', reward: 0, lose: 'Guter Kampf! Sag mir, wie es ausgegangen ist.', double: dbl });
      await say(win ? `Du hast das Team von ${name} besiegt!` : 'Diesmal hat es nicht gereicht. Revanche?');
      return;
      }
  }
}

// ---------------------------------------------------------------- Spielhilfe
export const HILFE = [
  'SPIELHILFE 1/8 – Fangen\n\nSchwäche die wilde Mythe, wähle im Beutel ein Siegel und drücke A, wenn der Ring den Kreis trifft. Zustände (Schlaf, Starre, Gift, Brand) und die Lockbeere erhöhen die Chance. Die Prozentzahl links oben zeigt sie an.',
  'SPIELHILFE 2/8 – Typen\n\nIn der Attackenwahl steht, ob eine Attacke sehr wirksam, wenig wirksam oder wirkungslos ist. Funke wirkt nicht auf Fels, Normal nicht auf Schatten.',
  'SPIELHILFE 3/8 – Wesen und Fähigkeit\n\nJede Mythe hat ein Wesen (ein Wert +10 %, einer −10 %) und eine Fähigkeit nach ihrem ersten Typ oder Notkraft. Beides steht im Team-Bildschirm.',
  'SPIELHILFE 4/8 – Bindung und Trageitems\n\nBindung wächst durch Kämpfe. Ab halber Bindung hält eine Mythe manchmal mit 1 KP durch. Trageitems gibst du im Beutel; zweimal A auf derselben Mythe im Team nimmt das Item wieder ab.',
  'SPIELHILFE 5/8 – Entwicklung\n\nFast alle Mythen haben drei Stufen. Manche verzweigen sich: nach Bindung, nach Wesen oder mit einem Typstein in der Hand. Im Sammelbuch zeigt A den Weg jeder gefangenen Mythe.',
  'SPIELHILFE 6/8 – Wetter und Feldkräfte\n\nRegen, Sturm, Hitze und Nebel stärken Typen und lassen besondere Mythen erscheinen. Über SELECT → Feldkräfte rufen deine Mythen Wetter, locken Mythen an oder spüren Fundstücke auf.',
  'SPIELHILFE 7/8 – Arenen und Orden\n\nIn Erlenfurt, Salzwacht, Glutheim und Torfstedt steht je eine Halle. Löse das Rätsel der drei Wächter, dann stellt sich der Hallenmeister. Jeder Orden bringt allen Mythen 5 % mehr Erfahrung.',
  'SPIELHILFE 8/8 – Lager, Freunde, Sicherung\n\nTeam → SELECT öffnet das Lager. Unter Optionen findest du Tausch und Kampf per Code mit Freunden, den Spielstand-Code als Sicherung und das Kampftempo.',
];

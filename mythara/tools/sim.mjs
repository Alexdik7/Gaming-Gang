// Kampf-Simulation mit den echten Kampfregeln (js/battle/rules.js: Schadensformel + Gegner-Entscheidung).
//   node mythara/tools/sim.mjs              → Kurzbericht in der Konsole
//   node mythara/tools/sim.mjs --bericht    → schreibt zusätzlich mythara/docs/BALANCE.md
//   node mythara/tools/sim.mjs --n 300      → mehr Läufe je Kampf (Standard 120)
// Der Rundenablauf hier bildet battle.js nach: Vorrang vor Tempo, Schlaf/Starre, Treffer, Deckung, Kraftsammeln (+ Wetter-Sofortladung),
// Unterbrechen, Zustände, Fähigkeiten, Wetter, Hallenmeister-Reserve. NICHT abgebildet: Items, Auswechseln (nur nach K.o.), AP, Bindung,
// Fangen, Doppelkampf-Regeln (Doppelkämpfe werden als Einzelkampf gerechnet). Der „Spieler“ entscheidet wie ein überlegter Gegner (smart 0,9).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const base = join(dirname(fileURLToPath(import.meta.url)), '..'), root = join(base, 'js');
const { SPECIES, MOVES, TYPES } = await import(join(root, 'data/data.js')); await import(join(root, 'data/moor_data.js')); await import(join(root, 'data/ysmar_data.js')); await import(join(root, 'data/solmere_data.js'));
const { mkMon, maxHp, grown, abilOf, roleOf } = await import(join(root, 'data/mon.js'));
const { STG, damage, pickMove, speedOf, statusImmune } = await import(join(root, 'battle/rules.js'));
const { wxAcc } = await import(join(root, 'world/wx.js'));

// fester Zufall → gleiche Zahlen bei jedem Lauf
let seed = 20261209; Math.random = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : 0; }, N = arg('--n') || 120;

// ---------------------------------------------------------------- ein Kampf
const STAT = { moves: {}, abil: {} };
const side = (team, smart) => ({ team, i: 0, smart, stg: { atk: 0, def: 0, acc: 0 }, grd: 0, grdN: 0, chg: null, brk: 0, get cur() { return this.team[this.i]; } });
function inflict(m, st) { if (m.status || statusImmune(m, st) || abilOf(m) === 'lichthuelle') return; m.status = st; if (st === 'schlaf') m.sleep = 2 + Math.floor(Math.random() * 3); }
function act(B, S, O, id, rec) {
  const me = S.cur, he = O.cur, M = MOVES[id]; if (me.hp <= 0) return;
  const rel = S.chg === id; S.chg = null; if (!M.e?.guard) S.grdN = 0;
  if (S.brk) { S.brk = 0; return; }
  if (me.status === 'schlaf') { if (--me.sleep > 0) return; delete me.status; }
  if (me.status === 'starre' && Math.random() < 0.25) return;
  if (M.charge && !rel && !(M.wx && M.wx === B.wx)) { S.chg = id; return; }
  const cw = M.charge && !rel ? 0.75 : 1, ms = rec && (STAT.moves[id] ||= { n: 0, hit: 0, dmg: 0, ko: 0 }); if (ms) ms.n++;
  if (!M.e?.guard && Math.random() * 100 > M.a * STG(S.stg.acc) * wxAcc(B.wx, M.t)) return;
  const abH = abilOf(he);
  if (M.k !== 'stat' && abH === 'rueckenwind' && Math.random() < 0.12) return;
  if (M.k === 'stat') {
    if (M.e?.guard) { if (Math.random() < 1 / (1 << S.grdN)) { S.grd = 1; S.grdN++; } else S.grdN = 0; return; }
    if (O.grd && !M.e?.self && !M.e?.heal) return;
    if (M.e?.status) return inflict(he, M.e.status);
    if (M.e?.heal) { me.hp = Math.min(maxHp(me), me.hp + Math.floor(maxHp(me) * M.e.heal)); return; }
    const st = (M.e.self ? S : O).stg; st[M.e.stat] = Math.max(-4, Math.min(4, st[M.e.stat] + M.e.by)); return;
  }
  const R = damage({ me, he, M, atk: S.stg.atk, def: O.stg.def, wx: B.wx, mul: cw * (O.grd ? 0.25 : 1) }); if (R.e === 0) return;
  const tough = abH === 'zaeh' && he.hp === maxHp(he) && R.dmg >= he.hp && he.hp > 1, before = he.hp; he.hp = tough ? 1 : Math.max(0, he.hp - R.dmg);
  if (ms) { ms.hit++; ms.dmg += (before - he.hp) / maxHp(he); if (he.hp <= 0) ms.ko++; }
  if (M.brk && O.chg && he.hp > 0) { O.chg = null; O.brk = 1; }
  const touch = { glutpelz: 'brand', sporenhaut: 'gift', statik: 'starre' }[abH]; if (R.phys && touch && me.hp > 0 && !me.status && Math.random() < 0.2) inflict(me, touch);
  if (M.st && he.hp > 0 && !he.status && !O.grd && Math.random() < M.st[1]) inflict(he, M.st[0]);
}
// teamP/teamF: Listen frischer Mythen. o: { wx, epic, smartP, smartF, rec }. Ergebnis: { win, turns, left (KP-Anteil des Siegers) }
function fight(teamP, teamF, o = {}) {
  const P = side(teamP, o.smartP ?? 0.9), F = side(teamF, o.smartF ?? 0.7), B = { wx: o.wx || null }; let turn = 0;
  const pick = (S, O) => S.chg || pickMove({ F: S.cur, P: O.cur, stgF: S.stg, stgP: O.stg, wx: B.wx, turn, pCharging: !!O.chg, grdN: S.grdN, smart: S.smart });
  const next = S => { S.i++; S.stg = { atk: 0, def: 0, acc: 0 }; S.chg = null; S.grdN = 0; if (S === F && o.epic && S.i === S.team.length - 1) S.stg.def = 1; return S.i < S.team.length; };
  for (; turn < 300; turn++) {
    P.grd = F.grd = 0; P.brk = F.brk = 0; const a = pick(P, F), b = pick(F, P), pa = MOVES[a].pri || 0, pb = MOVES[b].pri || 0, first = pa > pb || (pa === pb && speedOf(P.cur) >= speedOf(F.cur));
    for (const s of first ? 'pf' : 'fp') { if (s === 'p') act(B, P, F, a, o.rec); else act(B, F, P, b, o.rec); if (P.cur.hp <= 0 || F.cur.hp <= 0) break; }
    for (const S of [P, F]) { const m = S.cur; if (m.hp > 0 && m.hp < maxHp(m) && abilOf(m) === 'quellkraft') m.hp = Math.min(maxHp(m), m.hp + Math.max(1, Math.floor(maxHp(m) / 16))); if (m.hp > 0 && (m.status === 'brand' || m.status === 'gift')) m.hp = Math.max(0, m.hp - Math.max(1, Math.floor(maxHp(m) / (m.status === 'gift' ? 8 : 12)))); }
    if (F.cur.hp <= 0 && !next(F)) return { win: true, turns: turn + 1, left: P.team.reduce((x, m) => x + Math.max(0, m.hp), 0) / P.team.reduce((x, m) => x + maxHp(m), 0) };
    if (P.cur.hp <= 0 && !next(P)) return { win: false, turns: turn + 1, left: 0 };
  }
  return { win: false, turns: 300, left: 0 };
}

// ---------------------------------------------------------------- 1) Feste Gegner gegen Musterteams
// Musterteams: Starter + früh fangbare Linien. Teamgröße wächst mit dem Spielfortschritt (2 → 6).
const TEAMS = { Glut: ['glimmko', 'flatterik', 'mooskiesel', 'quellmolch', 'funkmaus', 'nachtkauz'], Flora: ['spross', 'funkmaus', 'gratbock', 'nachtkauz', 'quellmolch', 'flatterik'], Flut: ['wellox', 'pelzling', 'wirbelin', 'schilfnatter', 'mooskiesel', 'funkmaus'] };
const fresh = (sp, l) => mkMon(grown(sp, l), l);
const files = []; (function walk(d) { for (const f of readdirSync(d, { withFileTypes: true })) f.isDirectory() ? walk(join(d, f.name)) : f.name.endsWith('.js') && files.push(join(d, f.name)); })(root);
const list = [];
for (const file of files) { const src = readFileSync(file, 'utf8'), short = file.slice(root.length + 1);
  for (const m of src.matchAll(/team: (\[\[[^\]]*\](?:, \[[^\]]*\])*\])/g)) { let team; try { team = JSON.parse(m[1].replace(/'/g, '"')); } catch { continue; } const before = src.slice(Math.max(0, m.index - 420), m.index), nm = [...before.matchAll(/name: '([^']+)'/g)].pop(), wi = before.lastIndexOf("wx: '"), wx = nm && wi > nm.index - 20 ? before.slice(wi + 5, before.indexOf("'", wi + 5)) : null; list.push({ name: nm ? nm[1] : '?', file: short, team, wx, epic: /arena\.js$/.test(short) && /^Hallenmeister/.test(nm?.[1] || ''), dbl: /double: true/.test(src.slice(m.index, m.index + 400).split('\n')[0]) && /double: true/.test(src.slice(m.index - 200, m.index + 300)) }); }
  for (const m of src.matchAll(/\['([^']+)', '[a-z]+', (\[\[[^\]]*\](?:, \[[^\]]*\])*\]), \d+\]/g)) { try { list.push({ name: m[1], file: short, team: JSON.parse(m[2].replace(/'/g, '"')) }); } catch { } }
  for (const m of src.matchAll(/foes: \[((?:mkMon\('[a-z]+', \d+\)(?:, )?)+)\]/g)) list.push({ name: 'Begegnung', file: short, team: [...m[1].matchAll(/mkMon\('([a-z]+)', (\d+)\)/g)].map(x => [x[1], +x[2]]) }); }
const rows = [];
for (const t of list) { if (t.team.some(([sp]) => !SPECIES[sp])) continue; const top = Math.max(...t.team.map(x => x[1])), size = top < 8 ? 2 : top < 12 ? 3 : top < 25 ? 4 : top < 40 ? 5 : 6, r = { ...t, top, w: {}, turns: 0, left: 0 };
  for (const d of [-3, 0, 3]) { let w = 0, n = 0; for (const T of Object.values(TEAMS)) for (let i = 0; i < N / 3; i++) { const res = fight(T.slice(0, size).map(sp => fresh(sp, Math.max(2, top + d))), t.team.map(([sp, l]) => fresh(sp, l)), { wx: t.wx, epic: t.epic, smartF: t.epic ? 0.92 : 0.7, rec: d === 0 }); n++; if (res.win) w++; if (d === 0) { r.turns += res.turns; r.left += res.left; } } r.w[d] = w / n; if (d === 0) { r.turns /= n; r.left /= n; } }
  r.flag = r.w[0] < 0.4 ? 'SCHWER' : r.w[3] < 0.6 ? 'zäh' : r.w[-3] > 0.95 ? 'leicht' : ''; rows.push(r); }
rows.sort((a, b) => a.top - b.top);

// ---------------------------------------------------------------- 2) Turnier: jede Art gegen zufällige Gegner gleicher Stufe
const tour = lvl => { const ids = Object.keys(SPECIES), R = {}; for (const id of ids) R[id] = { w: 0, n: 0 };
  for (const a of ids) for (let i = 0; i < 24; i++) { const b = ids[Math.floor(Math.random() * ids.length)]; if (a === b) continue; const A = mkMon(a, lvl), Bm = mkMon(b, lvl), res = fight([A], [Bm], { smartP: 1, smartF: 1, rec: true }); R[a].n++; R[b].n++; R[res.win ? a : b].w++; for (const [m, won] of [[A, res.win], [Bm, !res.win]]) { const k = abilOf(m), s = (STAT.abil[k] ||= { w: 0, n: 0 }); s.n++; if (won) s.w++; } }
  return Object.entries(R).map(([id, r]) => ({ id, rate: r.w / Math.max(1, r.n), n: r.n })).sort((x, y) => y.rate - x.rate); };
const t20 = tour(20), t50 = tour(50);
const group = (T, key) => { const G = {}; for (const r of T) for (const k of [].concat(key(r.id))) { (G[k] ||= []).push(r.rate); } return Object.entries(G).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length, v.length]).sort((a, b) => b[1] - a[1]); };
const pct = x => (x * 100).toFixed(0).padStart(3) + ' %';
const mv = Object.entries(STAT.moves).filter(([, s]) => s.n >= 40).map(([id, s]) => ({ id, n: s.n, hit: s.hit / s.n, avg: s.hit ? s.dmg / s.hit : 0, ko: s.hit ? s.ko / s.hit : 0 }));
const dmgMoves = mv.filter(m => MOVES[m.id].p).sort((a, b) => b.avg - a.avg), unused = Object.keys(MOVES).filter(id => id !== 'ringen' && !(STAT.moves[id]?.n >= 40));

// ---------------------------------------------------------------- Ausgabe
const out = []; const P = s => out.push(s);
P(`# Mythara – Balance-Bericht (automatisch erzeugt)\n`);
P(`Erzeugt mit \`node mythara/tools/sim.mjs --bericht\` · ${N} Läufe je Kampf und Stufe · fester Zufall.`);
P(`Gerechnet wird mit der echten Schadensformel und Gegner-Entscheidung des Spiels (\`js/battle/rules.js\`). Nicht abgebildet: Items, freiwilliges Auswechseln, AP, Bindung, Doppelkampf-Regeln. Die Zahlen sind deshalb Richtwerte – ein Mensch mit Tränken gewinnt öfter.\n`);
P(`## 1. Feste Gegner gegen drei Musterteams\n`);
P(`Siegquote des Musterteams, wenn es 3 Level unter, gleichauf oder 3 Level über dem stärksten Gegner-Level liegt. „Runden“ und „Rest-KP“ gelten für gleiches Level.\n`);
P('```'); P('Gegner'.padEnd(30) + 'Datei'.padEnd(20) + 'Team  max   −3     ±0     +3   Runden Rest-KP  Auffällig');
for (const r of rows) P(r.name.slice(0, 29).padEnd(30) + r.file.slice(0, 19).padEnd(20) + String(r.team.length).padStart(3) + String(r.top).padStart(6) + '  ' + pct(r.w[-3]) + '  ' + pct(r.w[0]) + '  ' + pct(r.w[3]) + String(r.turns.toFixed(1)).padStart(8) + '  ' + pct(r.left) + '   ' + (r.flag || '') + (r.wx ? ` [${r.wx}]` : ''));
P('```\n');
P(`Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.\n`);
P(`## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)\n`);
for (const [l, T] of [[20, t20], [50, t50]]) { P(`### Level ${l}\n`); P('Stärkste: ' + T.slice(0, 10).map(r => `${SPECIES[r.id].name} ${pct(r.rate).trim()}`).join(', ') + '\n'); P('Schwächste: ' + T.slice(-10).reverse().map(r => `${SPECIES[r.id].name} ${pct(r.rate).trim()}`).join(', ') + '\n'); P('Nach Typ: ' + group(T, id => SPECIES[id].types).map(([k, v, n]) => `${TYPES[k].n} ${pct(v).trim()} (${n})`).join(', ') + '\n'); P('Nach Kampfrolle: ' + group(T, id => roleOf(id)).map(([k, v, n]) => `${k} ${pct(v).trim()} (${n})`).join(', ') + '\n'); }
P(`Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.\n`);
P(`## 3. Fähigkeiten (Siegquote im Turnier)\n`);
P(Object.entries(STAT.abil).map(([k, s]) => [k, s.w / s.n, s.n]).sort((a, b) => b[1] - a[1]).map(([k, v, n]) => `${k} ${pct(v).trim()} (${n} Kämpfe)`).join(', ') + '\n');
P(`## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)\n`);
P('```'); P('Attacke'.padEnd(18) + 'Typ'.padEnd(10) + 'Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil');
for (const m of dmgMoves) P(MOVES[m.id].n.padEnd(18) + TYPES[MOVES[m.id].t].n.padEnd(10) + String(MOVES[m.id].p).padStart(5) + String(m.n).padStart(9) + '   ' + pct(m.hit) + '   ' + pct(m.avg).padStart(8) + ' '.repeat(22) + pct(m.ko)); P('```\n');
P('Statusattacken (Einsätze): ' + mv.filter(m => !MOVES[m.id].p).sort((a, b) => b.n - a.n).map(m => `${MOVES[m.id].n} ${m.n}`).join(', ') + '\n');
P('Kaum oder nie gewählt (unter 40 Einsätze): ' + (unused.map(id => MOVES[id].n).join(', ') || '–') + '\n');
const hard = rows.filter(r => r.flag === 'SCHWER' || r.flag === 'zäh'), easy = rows.filter(r => r.flag === 'leicht');
P(`## 5. Zusammenfassung\n`);
P(`- ${rows.length} feste Gegner gerechnet, davon auffällig schwer: ${hard.length ? hard.map(r => `${r.name} (max ${r.top}, ${pct(r.w[0]).trim()})`).join(', ') : 'keiner'}.`);
P(`- Auffällig leicht: ${easy.length ? easy.map(r => `${r.name} (max ${r.top})`).join(', ') : 'keiner'}.`);
P(`- Längste Kämpfe: ${[...rows].sort((a, b) => b.turns - a.turns).slice(0, 5).map(r => `${r.name} ${r.turns.toFixed(0)} Runden`).join(', ')}.`);
const text = out.join('\n') + '\n';
if (process.argv.includes('--bericht')) { writeFileSync(join(base, 'docs/BALANCE.md'), text); console.log('Geschrieben: mythara/docs/BALANCE.md'); }
console.log(text.split('## 2.')[0]); console.log(text.split('## 5.')[1]);

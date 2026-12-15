// Quizrunde: Reihum sucht jemand ein Thema aus drei Vorschlägen aus, dann beantworten alle gleichzeitig PER Fragen.
// Richtig = 100 Punkte + bis zu 50 für Tempo. Reine Regeln ohne DOM; Fragen in quiz_data.js.
import { TOPICS } from './quiz_data.js';
export const PICK = 20000, SHOW = 3800, PER = 3, BASE = 100, SPEED = 50;
export const options = o => ({ rounds: [3, 5, 7].includes(+(o && o.rounds)) ? +o.rounds : 5, secs: [10, 15, 20].includes(+(o && o.secs)) ? +o.secs : 15 });
const topic = id => TOPICS.find(t => t.id === id);
const free = (st, t) => t.q.map((_, i) => i).filter(i => !(st.used[t.id] || []).includes(i));

function newRound(st, now, rnd) {
  st.chooser = st.k % st.ps.length; st.round = st.k + 1;
  const pool = TOPICS.filter(t => free(st, t).length >= PER && t.id !== st.topic), ids = [];
  while (ids.length < 3 && pool.length) ids.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
  st.topics = ids; st.phase = 'pick'; st.end = now + PICK; st.q = null; st.qi = 0; st.n++;
}
function ask(st, now, rnd) {
  const t = topic(st.topic), f = free(st, t), i = f[Math.floor(rnd() * f.length)], row = t.q[i];
  (st.used[t.id] = st.used[t.id] || []).push(i);
  const a = row.slice(1).map((txt, k) => ({ txt, ok: k === 0 }));
  for (let j = a.length - 1; j > 0; j--) { const r = Math.floor(rnd() * (j + 1));[a[j], a[r]] = [a[r], a[j]]; }
  st.q = { t: row[0], a: a.map(x => x.txt), c: a.findIndex(x => x.ok) };
  st.ans = st.ps.map(() => null); st.gain = st.ps.map(() => 0); st.phase = 'ask'; st.from = now; st.end = now + st.secs * 1000; st.n++;
}
function reveal(st, now) {
  st.ps.forEach((_, i) => { const a = st.ans[i]; if (a && a.a === st.q.c) { st.gain[i] = BASE + Math.round(SPEED * Math.max(0, 1 - a.t / (st.secs * 1000))); st.total[i] += st.gain[i]; st.right[i]++; } });
  st.phase = 'show'; st.end = now + SHOW; st.n++;
}
function begin(st, id, now, rnd) { st.topic = id; st.qi = 0; ask(st, now, rnd); }

export const quiz = {
  id: 'quiz', name: 'Quizrunde', icon: '🧠', min: 2, max: 6, hot: false,
  sub: 'Thema wählen, alle raten', defaults: { rounds: 5, secs: 15 }, options,
  init(ps, o, now, rnd = Math.random) {
    const st = Object.assign({ ps, k: 0, used: {}, topic: '', total: ps.map(() => 0), right: ps.map(() => 0), asked: 0, over: false, n: 0 }, options(o));
    newRound(st, now, rnd); return st;
  },
  // Befehle: pick {id} (nur wer das Thema wählt) · ans {a}
  cmd(st, pi, c, now, rnd = Math.random) {
    if (st.over) return 'vorbei';
    if (c.t === 'pick') { if (st.phase !== 'pick' || pi !== st.chooser || !st.topics.includes(c.id)) return 'geht nicht'; begin(st, c.id, now, rnd); return; }
    if (c.t === 'ans') {
      if (st.phase !== 'ask' || st.ans[pi] || !(c.a >= 0 && c.a < 4)) return 'geht nicht';
      st.ans[pi] = { a: c.a | 0, t: now - st.from }; st.n++;
      if (st.ans.every(a => a)) reveal(st, now);
      return;
    }
    return 'unbekannt';
  },
  tick(st, now, rnd = Math.random) {
    if (st.over || now < st.end) return false;
    if (st.phase === 'pick') begin(st, st.topics[Math.floor(rnd() * st.topics.length)], now, rnd);
    else if (st.phase === 'ask') reveal(st, now);
    else {
      st.asked++;
      if (++st.qi < PER) ask(st, now, rnd);
      else if (++st.k >= st.rounds) { st.over = true; st.phase = 'end'; st.n++; }
      else newRound(st, now, rnd);
    }
    return true;
  },
  view(st, mine, now) {
    const me = mine.length ? mine[0] : -1, show = st.phase === 'show', T = id => { const t = topic(id); return t && { id: t.id, name: t.name, icon: t.icon }; };
    return { ps: st.ps, phase: st.phase, round: st.round, rounds: st.rounds, chooser: st.chooser, topics: st.phase === 'pick' ? st.topics.map(T) : null, topic: T(st.topic), qi: st.qi, per: PER, secs: st.secs,
      q: st.q && { t: st.q.t, a: st.q.a, c: show ? st.q.c : -1 }, done: st.ans ? st.ans.map(a => !!a) : [], picks: show ? st.ans.map(a => a ? a.a : -1) : null, my: me >= 0 && st.ans && st.ans[me] ? st.ans[me].a : -1,
      gain: show ? st.gain : null, total: st.total, right: st.right, left: Math.max(0, st.end - now), turn: st.phase === 'pick' ? st.chooser : undefined, over: st.over, n: st.n };
  },
  ranking(st) { return st.ps.map((p, i) => ({ i, name: p.name, pts: st.total[i], txt: `${st.total[i]} P. · ${st.right[i]} richtig` })).sort((a, b) => b.pts - a.pts); }
};

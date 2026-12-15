// Stadt-Land-Fluss: alle schreiben gleichzeitig, danach wird gemeinsam geprüft. Reine Regeln ohne DOM.
export const POOL = ['Stadt', 'Land', 'Fluss', 'Name', 'Tier', 'Beruf', 'Pflanze', 'Essen', 'Getränk', 'Marke', 'Sportart', 'Film/Serie', 'Promi', 'Hobby', 'Körperteil', 'Ding im Haus', 'Grund zu spät zu kommen', 'Schimpfwort'];
export const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWZ';   // ohne Q, X, Y
export const GRACE = 6000;                          // so lange dürfen die anderen nach „Stopp!“ noch schreiben
const DEF = { cats: POOL.slice(0, 6), rounds: 5, secs: 90 };

export const norm = s => String(s || '').trim().toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '');
const clean = s => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 28);
export const need = n => Math.max(1, Math.ceil((n - 1) / 2));   // so viele Gegenstimmen streichen eine Antwort

export function options(o) {
  o = o || {};
  const cats = (Array.isArray(o.cats) ? o.cats : DEF.cats).filter((c, i, a) => POOL.includes(c) && a.indexOf(c) === i).slice(0, 8);
  return { cats: cats.length >= 3 ? cats : DEF.cats, rounds: [3, 5, 8].includes(+o.rounds) ? +o.rounds : DEF.rounds, secs: [60, 90, 120].includes(+o.secs) ? +o.secs : DEF.secs };
}

function newRound(st, now, rnd) {
  const left = [...LETTERS].filter(l => !st.used.includes(l));
  st.letter = left[Math.floor(rnd() * left.length)]; st.used += st.letter;
  st.round++; st.phase = 'write'; st.end = now + st.secs * 1000 + 3500;   // 3,5 s Vorlauf zum Lesen des Buchstabens
  st.t0 = now + 3500; st.stop = -1;
  st.ans = st.ps.map(() => st.cats.map(() => '')); st.veto = {}; st.ok = st.ps.map(() => 0);
}

// Punkte einer Runde: pts[spieler][kategorie], state: 'leer' | 'falsch' | 'weg' (abgewählt) | 'ok'
export function score(st) {
  const n = st.ps.length, lim = need(n), L = st.letter.toLowerCase();
  const res = st.ps.map(() => st.cats.map(() => ({ p: 0, s: 'leer', v: 0 })));
  st.cats.forEach((c, ci) => {
    const val = [];
    for (let pi = 0; pi < n; pi++) {
      const r = res[pi][ci], a = norm(st.ans[pi][ci]); r.v = (st.veto[pi + ':' + ci] || []).length;
      if (!a) r.s = 'leer'; else if (a[0] !== L) r.s = 'falsch'; else if (r.v >= lim) r.s = 'weg'; else { r.s = 'ok'; val.push([pi, a]); }
    }
    for (const [pi, a] of val) res[pi][ci].p = val.length === 1 && n > 1 ? 20 : val.some(([q, b]) => q !== pi && b === a) ? 5 : 10;
  });
  return res;
}
const sum = res => res.map(r => r.reduce((s, x) => s + x.p, 0));

export const slf = {
  id: 'slf', name: 'Stadt-Land-Fluss', icon: '✍️', min: 2, max: 6, hot: false,
  sub: 'Alle schreiben gleichzeitig', defaults: DEF, options,
  init(ps, o, now, rnd = Math.random) {
    const st = Object.assign({ ps, round: 0, used: '', total: ps.map(() => 0), over: false }, options(o));
    newRound(st, now, rnd); return st;
  },
  // Befehle: ans {a: [..]} · stop · veto {p, c} · ok · next (nur Spieler 0 = Gastgeber)
  cmd(st, pi, c, now, rnd = Math.random) {
    if (st.over) return 'vorbei';
    if (c.t === 'ans') {
      if (st.phase !== 'write' || !Array.isArray(c.a)) return 'zu spät';
      st.ans[pi] = st.cats.map((_, i) => clean(c.a[i])); return;
    }
    if (c.t === 'stop') {
      if (st.phase !== 'write' || now < st.t0) return 'geht nicht';
      if (st.ans[pi].some(a => !a)) return 'noch nicht alles ausgefüllt';
      if (st.stop < 0) { st.stop = pi; st.end = Math.min(st.end, now + GRACE); }
      return;
    }
    if (c.t === 'veto') {
      const p = c.p | 0, ci = c.c | 0;
      if (st.phase !== 'check' || p === pi || !st.ps[p] || !st.cats[ci] || !norm(st.ans[p][ci])) return 'geht nicht';
      const k = p + ':' + ci, v = st.veto[k] || (st.veto[k] = []), at = v.indexOf(pi);
      if (at < 0) v.push(pi); else v.splice(at, 1); return;
    }
    if (c.t === 'ok') { if (st.phase !== 'check') return 'geht nicht'; st.ok[pi] = 1; if (st.ok.every(x => x)) this.advance(st, now, rnd); return; }
    if (c.t === 'next') { if (st.phase !== 'check' || pi !== 0) return 'geht nicht'; this.advance(st, now, rnd); return; }
    return 'unbekannt';
  },
  advance(st, now, rnd) {
    sum(score(st)).forEach((p, i) => { st.total[i] += p; });
    if (st.round >= st.rounds) { st.over = true; st.phase = 'end'; } else newRound(st, now, rnd);
  },
  tick(st, now) { if (st.phase === 'write' && now >= st.end) { st.phase = 'check'; return true; } return false; },
  // Beim Schreiben sieht jeder nur die eigenen Antworten, von den anderen nur die Anzahl ausgefüllter Felder
  view(st, mine, now) {
    const v = { ps: st.ps, cats: st.cats, rounds: st.rounds, secs: st.secs, round: st.round, letter: st.letter, phase: st.phase, total: st.total, over: st.over, stop: st.stop, ok: st.ok, left: Math.max(0, st.end - now), wait: Math.max(0, st.t0 - now), need: need(st.ps.length) };
    if (st.phase === 'write') { v.fill = st.ans.map(a => a.filter(x => x).length); v.my = mine.length ? st.ans[mine[0]] : null; }
    else { v.ans = st.ans; v.veto = st.veto; v.res = score(st); v.pts = sum(v.res); }
    return v;
  },
  ranking(st) { return st.ps.map((p, i) => ({ i, name: p.name, pts: st.total[i] })).sort((a, b) => b.pts - a.pts); }
};

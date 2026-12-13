// Spion: Alle kennen den geheimen Ort – nur der Spion nicht. Reihum stellt ihr euch laut Fragen zum Ort,
// danach wird abgestimmt. Wird der Spion enttarnt, darf er noch den Ort raten. Reine Regeln ohne DOM.
export const PLACES = ['Flughafen', 'Schwimmbad', 'Zirkus', 'Krankenhaus', 'Schule', 'Supermarkt', 'Kino', 'Zoo', 'Bauernhof', 'Bahnhof', 'Strand', 'Skipiste', 'Restaurant', 'Bibliothek', 'Fitnessstudio', 'Friseur',
  'Campingplatz', 'Kreuzfahrtschiff', 'Raumstation', 'Piratenschiff', 'Ritterburg', 'Polizeiwache', 'Feuerwache', 'Zahnarztpraxis', 'Freizeitpark', 'Museum', 'Hochzeit', 'Fußballstadion', 'Tankstelle', 'Bäckerei',
  'Baustelle', 'Weihnachtsmarkt', 'U-Boot', 'Hotel', 'Konzert', 'Casino', 'Autowerkstatt', 'Gefängnis', 'Theater', 'Wüste'];
export const GUESS = 30000, LIST = 16;
export const options = o => ({ mins: [3, 5, 8].includes(+(o && o.mins)) ? +o.mins : 5 });
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
function finish(st, spyWins, why) { st.res = { spyWins, why }; st.over = true; st.phase = 'end'; st.n++; }
function tally(st, now) {
  const cnt = st.ps.map(() => 0); st.votes.forEach(v => { if (v >= 0) cnt[v]++; });
  const top = Math.max(...cnt), who = cnt.map((c, i) => c === top ? i : -1).filter(i => i >= 0);
  st.cnt = cnt;
  if (who.length !== 1) return finish(st, true, 'Die Abstimmung endete unentschieden.');
  st.caught = who[0];
  if (who[0] !== st.spy) return finish(st, true, `Ihr habt ${st.ps[who[0]].name} verdächtigt – zu Unrecht.`);
  st.phase = 'guess'; st.end = now + GUESS; st.n++;
}

export const spion = {
  id: 'spion', name: 'Spion', icon: '🕵️', min: 3, max: 6, hot: false,
  sub: 'Einer kennt den Ort nicht', defaults: { mins: 5 }, options,
  init(ps, o, now, rnd = Math.random) {
    const st = Object.assign({ ps, over: false, n: 0 }, options(o));
    const all = shuffle(PLACES.slice(), rnd); st.list = all.slice(0, LIST).sort((a, b) => a.localeCompare(b, 'de')); st.word = all[Math.floor(rnd() * LIST)];
    st.spy = Math.floor(rnd() * ps.length); st.first = Math.floor(rnd() * ps.length);
    st.phase = 'talk'; st.end = now + st.mins * 60000; st.votes = ps.map(() => -1); st.cnt = null; st.caught = -1; st.res = null;
    return st;
  },
  // Befehle: call (Abstimmung starten) · vote {p} · tally (nur Gastgeber) · guess {w} (nur Spion)
  cmd(st, pi, c, now) {
    if (st.over) return 'vorbei';
    if (c.t === 'call') { if (st.phase !== 'talk') return 'geht nicht'; st.phase = 'vote'; st.by = pi; st.n++; return; }
    if (c.t === 'vote') {
      const p = c.p | 0; if (st.phase !== 'vote' || p === pi || !st.ps[p] || c.p === undefined) return 'geht nicht';
      st.votes[pi] = p; st.n++; if (st.votes.every(v => v >= 0)) tally(st, now); return;
    }
    if (c.t === 'tally') { if (st.phase !== 'vote' || pi !== 0 || !st.votes.some(v => v >= 0)) return 'geht nicht'; tally(st, now); return; }
    if (c.t === 'guess') {
      if (pi !== st.spy || !st.list.includes(c.w) || (st.phase !== 'talk' && st.phase !== 'guess')) return 'geht nicht';
      const ok = c.w === st.word; st.said = c.w;
      finish(st, ok, ok ? `${st.ps[pi].name} hat den Ort erraten: ${st.word}!` : `${st.ps[pi].name} tippte auf „${c.w}“ – falsch.`); return;
    }
    return 'unbekannt';
  },
  tick(st, now) {
    if (st.over || now < st.end) return false;
    if (st.phase === 'talk') { st.phase = 'vote'; st.by = -1; st.n++; return true; }
    if (st.phase === 'guess') { finish(st, false, 'Dem Spion ist die Zeit davongelaufen.'); return true; }
    return false;
  },
  // Wort und Spion bleiben geheim, bis die Partie vorbei ist; Stimmen sieht man erst nach der Auszählung
  view(st, mine, now) {
    const me = mine.length ? mine[0] : -1, end = st.over;
    return { ps: st.ps, mins: st.mins, phase: st.phase, list: st.list, first: st.first, by: st.by, over: st.over, n: st.n, left: Math.max(0, st.end - now), res: st.res, caught: st.caught,
      iSpy: me === st.spy, word: end || (me >= 0 && me !== st.spy) ? st.word : '', spy: end || st.phase === 'guess' ? st.spy : -1,
      voted: st.votes.map(v => v >= 0), myVote: me >= 0 ? st.votes[me] : -1, votes: end || st.phase === 'guess' ? st.votes : null, cnt: end || st.phase === 'guess' ? st.cnt : null };
  },
  note(st) { return st.res.why + ' Der geheime Ort war: ' + st.word + '.'; },
  title(st) { return st.res.spyWins ? `Spion ${st.ps[st.spy].name} gewinnt!` : `Spion ${st.ps[st.spy].name} ist enttarnt!`; },
  ranking(st) {
    return st.ps.map((p, i) => { const spy = i === st.spy, win = spy === st.res.spyWins; return { i, name: p.name, pts: win ? 1 : 0, txt: spy ? '🕵️ Spion' : win ? 'gewinnt' : '' }; }).sort((a, b) => b.pts - a.pts);
  }
};

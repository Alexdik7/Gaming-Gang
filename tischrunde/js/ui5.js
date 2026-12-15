// Oberfläche für die Quizrunde. Hängt sich über install(ctx) in UI ein (ctx kommt aus main.js).
export function install(x) {
  const { UI, fx, av, esc, head, sfx, cmd, myPi, app } = x;
  const $ = s => app.querySelector(s), ABC = ['A', 'B', 'C', 'D'];
  // Zeitbalken ohne eigene Uhr: die CSS-Animation startet dort, wo die Zeit gerade steht – auch nach dem Neuzeichnen
  const bar = (left, total) => `<div class="qbar"><i style="animation-duration:${total}ms;animation-delay:-${Math.max(0, total - left)}ms"></i></div>`;

  UI.quiz = {
    key: () => { const st = x.V.st; return 'quiz:' + st.round + ':' + (st.phase === 'pick' ? 'p' : 'q' + st.qi); },
    render() {
      const V = x.V, U = x.U, st = V.st, pi = myPi(), n = st.ps.length, show = st.phase === 'show';
      U.until = performance.now() + st.left;
      if (U.n !== st.n) {
        const was = U.ph; U.ph = st.phase;
        if (U.n !== undefined) {
          if (st.phase === 'ask' && was !== 'ask') sfx.go();
          else if (show && was !== 'show') {
            const ok = pi >= 0 && st.picks[pi] === st.q.c, g = pi >= 0 ? st.gain[pi] : 0;
            pi < 0 ? sfx.stop() : ok ? sfx.score(g >= 135) : sfx.zero();
            fx.later(() => {
              const c = $('.qa.right'); fx.burst(c, ok ? 26 : 8);
              if (pi >= 0) { fx.banner(ok ? 'Richtig! +' + g : st.picks[pi] < 0 ? 'Zeit um!' : 'Leider falsch', ok ? 'good' : 'bad'); fx.flash(ok ? 'good' : 'bad'); if (!ok) { fx.shake($('.qa.wrong')); fx.buzz(50); } }
            });
          } else if (st.phase === 'pick') sfx.turn(); else sfx.tap();
        }
        U.n = st.n;
      }
      const seats = st.ps.map((p, i) => `<div class="opp ${st.phase === 'pick' && i === st.chooser ? 'cur' : ''} ${show && st.picks[i] === st.q.c ? 'got' : ''}" data-f="seat${i}" data-k="${st.total[i]}" data-u="">${av(p)}<b>${i === pi ? 'Du' : esc(p.name)}</b><span class="cnt">${st.total[i]} P.</span>${st.phase === 'ask' && st.done[i] ? '<em>✓</em>' : ''}</div>`).join('');
      let body, foot;
      if (st.phase === 'pick') {
        const me = pi === st.chooser, ch = st.ps[st.chooser];
        body = `<div class="bub quiet"><small>Runde ${st.round} von ${st.rounds}</small><b>${me ? 'Such dir ein Thema aus!' : esc(ch.name) + ' sucht das Thema aus'}</b></div>
          <section class="qtopics">${st.topics.map(t => `<button class="qt" data-a="pick" data-id="${t.id}" ${me ? '' : 'disabled'}><i>${t.icon}</i><b>${esc(t.name)}</b></button>`).join('')}</section>${bar(st.left, 20000)}`;
        foot = `<p class="hint">${me ? `Danach kommen ${st.per} Fragen für alle.` : `Gleich kommen ${st.per} Fragen – je schneller, desto mehr Punkte.`}</p>`;
      } else {
        const who = k => show ? st.ps.map((p, i) => st.picks[i] === k ? av(p, 'sm') : '').join('') : '';
        const answered = st.my >= 0, wait = st.ps.filter((_, i) => !st.done[i]);
        body = `<div class="qhead"><span>${st.topic.icon} ${esc(st.topic.name)}</span><span>Frage ${st.qi + 1} von ${st.per}</span></div>${show ? '<div class="qbar off"></div>' : bar(st.left, st.secs * 1000)}
          <section class="card qq" data-f="qq"><p>${esc(st.q.t)}</p></section>
          <section class="qas">${st.q.a.map((a, k) => `<button class="qa ${show ? (k === st.q.c ? 'right' : st.my === k ? 'wrong' : 'dim') : answered ? (st.my === k ? 'sel' : 'dim') : ''}" data-f="qa${k}" data-a="ans" data-k="${k}" ${show || answered || pi < 0 ? 'disabled' : ''}><i>${show && k === st.q.c ? '✓' : ABC[k]}</i><b>${esc(a)}</b><span class="who">${who(k)}</span></button>`).join('')}</section>`;
        foot = show ? `<p class="wait"><span class="dots"></span>${st.qi + 1 < st.per ? 'Nächste Frage …' : st.round < st.rounds ? 'Gleich wird ein neues Thema gewählt …' : 'Gleich kommt der Endstand …'}</p>`
          : pi < 0 ? '<p class="hint">Du schaust in dieser Partie zu.</p>' : answered ? `<p class="wait"><span class="dots"></span>${wait.length ? 'Warte auf ' + esc(wait.map(p => p.name).join(', ')) : 'Alle fertig'}</p>` : '<p class="hint">Tippe die richtige Antwort an – Tempo gibt Extrapunkte</p>';
      }
      return head(`<div class="ttl">🧠 Runde ${st.round} von ${st.rounds}</div>`, `<span class="rc">${esc(V.code)}</span>`) + `<section class="opps n${n}">${seats}</section><div class="scroll quiz">${body}</div><footer>${foot}</footer>`;
    },
    acts: {
      pick(d) { sfx.go(); cmd({ t: 'pick', id: d.id }); },
      ans(d) { sfx.hold(); fx.bump($(`[data-f="qa${d.k}"]`)); cmd({ t: 'ans', a: +d.k }); }
    }
  };
  // Die letzten Sekunden ticken hörbar
  setInterval(() => {
    const V = x.V, U = x.U; if (!V || V.gid !== 'quiz' || V.st.over || V.st.phase !== 'ask' || V.st.my >= 0 || U.until === undefined) return;
    const s = Math.ceil((U.until - performance.now()) / 1000);
    if (s <= 3 && s > 0 && U.said !== V.st.n + ':' + s) { U.said = V.st.n + ':' + s; sfx.tick(); }
  }, 200);
}

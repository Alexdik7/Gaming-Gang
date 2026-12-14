// Oberflächen für Montagsmaler und Spion. Hängt sich über install(ctx) in UI ein (ctx kommt aus main.js).
import { MAXPTS } from './games/mm.js';

export const INK = ['#1d2a23', '#d2312a', '#2f6fde', '#2e9e55', '#f2b01e', '#8a5a33', '#fffdf6'];   // letzte Farbe = Radierer
const SIZE = 640, K = SIZE / 1000;

export function install(x) {
  const { UI, fx, av, esc, head, ask, sfx, cmd, myPi, app, render } = x;
  const $ = s => app.querySelector(s);
  const secs = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : String(s); };

  // ---------------------------------------------------------------- Montagsmaler
  function paint(g, s, from = 0) {
    const p = s.p; g.strokeStyle = g.fillStyle = INK[s.c]; g.lineWidth = s.w * K; g.lineCap = g.lineJoin = 'round';
    if (p.length === 2) { g.beginPath(); g.arc(p[0] * K, p[1] * K, s.w * K / 2, 0, 7); g.fill(); return; }
    const a = Math.max(0, from - 2); g.beginPath(); g.moveTo(p[a] * K, p[a + 1] * K);
    for (let i = a + 2; i < p.length; i += 2) g.lineTo(p[i] * K, p[i + 1] * K);
    g.stroke();
  }
  function redraw() { const cv = $('#cv'); if (!cv) return; const g = cv.getContext('2d'); g.clearRect(0, 0, SIZE, SIZE); for (const s of x.U.strokes || []) paint(g, s); }
  function fit() { const cv = $('#cv'), box = cv && cv.parentElement; if (!cv) return; const s = Math.floor(Math.min(box.clientWidth - 28, box.clientHeight - 10)); if (s > 40) cv.style.width = cv.style.height = s + 'px'; }
  const count = st => st.reduce((n, s) => n + s.p.length / 2, 0);
  const drawing = () => { const V = x.V; return V && V.gid === 'mm' && V.st.phase === 'draw' && myPi() === V.st.drawer; };
  function flush() { const U = x.U; if (U.buf && U.buf.length) { cmd({ t: 'ink', k: U.k, c: U.cur ? U.cur.c : U.col, w: U.cur ? U.cur.w : U.wid, p: U.buf }); U.buf = []; U.inkT = Date.now(); } }
  const at = e => { const r = $('#cv').getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 1000), Math.round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * 1000)]; };
  app.addEventListener('pointerdown', e => {
    if (e.target.id !== 'cv' || !drawing()) return;
    const U = x.U; e.preventDefault(); sfx.wake();
    if (count(U.strokes) >= MAXPTS - 2) { const f = $('#mmFull'); if (f) f.classList.add('on'); return; }
    const [px, py] = at(e); U.cur = { c: U.col, w: U.wid, p: [px, py] }; U.strokes.push(U.cur); U.k = U.strokes.length - 1; U.buf = [px, py]; U.left = MAXPTS - count(U.strokes);
    try { e.target.setPointerCapture(e.pointerId); } catch { }
    paint(e.target.getContext('2d'), U.cur);
  });
  app.addEventListener('pointermove', e => {
    const U = x.U, s = U.cur; if (!s || e.target.id !== 'cv') return;
    const [px, py] = at(e), n = s.p.length, dx = px - s.p[n - 2], dy = py - s.p[n - 1];
    if (dx * dx + dy * dy < 30 || U.left <= 0) return;
    s.p.push(px, py); U.buf.push(px, py); U.left--; paint($('#cv').getContext('2d'), s, n);
    if (U.buf.length >= 60) flush();
  });
  const up = () => { const U = x.U; if (U.cur) { flush(); U.cur = null; } };
  app.addEventListener('pointerup', up); app.addEventListener('pointercancel', up);
  setInterval(() => { if (x.U.cur) flush(); }, 80);
  addEventListener('resize', () => { if (x.V && x.V.gid === 'mm') fit(); });

  UI.mm = {
    key: () => 'mm:' + x.V.st.phase + ':' + x.V.st.round + ':' + x.V.st.drawer,
    live: () => true,
    render() {
      const V = x.V, U = x.U, st = V.st, pi = myPi(), dr = st.ps[st.drawer], mine = pi === st.drawer;
      U.strokes = st.strokes; U.col = U.col || 0; U.wid = U.wid || 14; U.cur = null; U.buf = []; U.chatN = -1; U.foot = ''; U.said = 0;
      let body, foot = '<footer id="mmF"></footer>';
      if (st.phase === 'pick') {
        body = `<div class="scroll mx">${mine ? `<section class="card pickC"><h3>Du zeichnest! Such dir ein Wort aus</h3>${st.choices.map((w, i) => `<button class="btn alt" data-a="pick" data-i="${i}">${esc(w)}</button>`).join('')}</section>`
          : `<div class="bub quiet"><small>Runde ${st.round} von ${st.rounds}</small><b>${esc(dr.name)} sucht ein Wort aus …</b></div><div class="bigIc">🎨</div>`}</div>`; foot = '';
      } else {
        const tools = mine && st.phase === 'draw' ? `<div class="tools"><div class="cols">${INK.map((c, i) => `<button class="ink ${i === U.col ? 'on' : ''} ${i === 6 ? 'rub' : ''}" data-a="col" data-c="${i}" style="--k:${c}" aria-label="${i === 6 ? 'Radierer' : 'Farbe'}">${i === 6 ? '⌫' : ''}</button>`).join('')}</div>
          <div class="trow">${[6, 14, 30].map(w => `<button class="wd ${w === U.wid ? 'on' : ''}" data-a="wid" data-w="${w}"><i style="width:${w / 1.4 + 3}px;height:${w / 1.4 + 3}px"></i></button>`).join('')}<button class="tb" data-a="undo">↩ Zurück</button><button class="tb" data-a="clear">Leeren</button></div></div>` : '';
        const show = st.phase === 'show' ? `<section class="card rank shw"><h3>Das Wort war: <b class="wd2">${esc(st.word)}</b></h3>${st.ps.map((p, i) => `<div class="rk">${av(p, 'sm')}<b>${esc(p.name)}${i === st.drawer ? ' ✏️' : ''}</b><i>${st.turnPts[i] ? '+' + st.turnPts[i] : '–'}</i><span>${st.total[i]}</span></div>`).join('')}</section>` : '';
        body = `<div class="wordBar" id="mmW"></div><div class="paper"><canvas id="cv" width="${SIZE}" height="${SIZE}" class="${mine && st.phase === 'draw' ? 'pen' : ''}"></canvas><div class="full" id="mmFull">Das Blatt ist voll – tippe auf „Leeren“.</div></div>${tools}${show}<div class="chat" id="mmC"></div>`;
      }
      setTimeout(() => this.patch(true), 0);
      return head(`<div class="ttl">${av(dr, 'sm')} ${mine ? 'Du zeichnest' : esc(dr.name) + ' zeichnet'} <small class="rc">${st.round}/${st.rounds}</small></div>`, `<span class="timer" id="tm"></span>`) + `<section class="opps n${st.ps.length}" id="mmS"></section>${body}${foot}`;
    },
    patch(first) {
      const V = x.V, U = x.U, st = V && V.st; if (!st || V.gid !== 'mm' || st.over) return;
      const pi = myPi(), mine = pi === st.drawer, got = pi >= 0 && st.got[pi];
      U.until = performance.now() + st.left;
      const S = $('#mmS'); if (S) S.innerHTML = st.ps.map((p, i) => `<div class="opp ${i === st.drawer ? 'cur' : ''} ${st.got[i] ? 'got' : ''}">${av(p)}<b>${i === pi ? 'Du' : esc(p.name)}</b><span class="cnt">${st.total[i]} P.</span>${st.got[i] ? '<em>✓</em>' : i === st.drawer ? '<em>✏️</em>' : ''}</div>`).join('');
      if (st.phase === 'pick') return;
      const W = $('#mmW'); if (W) W.innerHTML = st.phase === 'show' ? '' : mine ? `Zeichne: <b>${esc(st.word)}</b>` : got ? `Richtig: <b>${esc(st.word)}</b>` : `<span class="msk">${esc(st.mask).split('').join(' ')}</span><small>${st.len} Buchstaben</small>`;
      // Zeichnung: Rater übernehmen immer den Stand vom Gastgeber; der Zeichner nur, wenn sein eigener Stand abweicht und er gerade nicht malt
      if (!mine || first || (!U.cur && st.strokes.length !== U.strokes.length && Date.now() - (U.inkT || 0) > 1200)) { U.strokes = st.strokes; redraw(); }
      const C = $('#mmC'), last = st.chat[st.chat.length - 1], sig = st.n + ':' + st.chat.length;
      if (C && U.chatN !== sig) {
        if (U.chatN !== -1 && last) { last.ok ? sfx.score(last.p === pi) : sfx.tap(); const se = last.ok && $('#mmS') && $('#mmS').children[last.p]; if (se) { fx.burst(se, last.p === pi ? 28 : 10); fx.float(se, '✓ erraten', 'good'); if (last.p === pi) { fx.flash('good'); fx.buzz(30); } } }
        U.chatN = sig; C.innerHTML = st.chat.slice(-4).map(m => m.ok ? `<p class="ok">✓ ${esc(st.ps[m.p].name)} hat es erraten!</p>` : `<p><b>${esc(st.ps[m.p].name)}:</b> ${esc(m.t)}</p>`).join('');
      }
      const pk = st.phase + ':' + st.round + ':' + st.drawer;
      if (U.mph !== pk) {   // Phasenwechsel ankündigen
        if (U.mph !== undefined) { if (st.phase === 'draw') fx.banner(mine ? 'Los, zeichne!' : 'Ratet mit!', 'hot'); else if (st.phase === 'show') { fx.banner(st.word, 'good'); fx.burst($('.paper'), 24); } }
        U.mph = pk;
      }
      const F = $('#mmF'), mode = st.phase === 'show' ? 'show' : mine ? 'draw' : pi < 0 ? 'watch' : got ? 'got' : 'guess';
      if (F && U.foot !== mode) {
        U.foot = mode;
        F.innerHTML = mode === 'guess' ? `<div class="joinrow"><input id="gi" data-enter="guess" maxlength="30" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" placeholder="Was ist das?"><button class="btn" data-a="guess">Raten</button></div>`
          : mode === 'got' ? `<p class="wait">🎉 Richtig! +${got} Punkte – warte auf die anderen</p>` : mode === 'show' ? '<p class="wait"><span class="dots"></span>Gleich geht es weiter …</p>' : mode === 'draw' ? '<p class="hint">Keine Buchstaben oder Zahlen malen 😉</p>' : '<p class="hint">Du schaust in dieser Partie zu.</p>';
      }
      fit();   // erst jetzt: Chat und Fußzeile haben ihre Höhe
    },
    // Neue Punkte vom Gastgeber (nur für Rater)
    x(d) {
      const U = x.U; if (!U.strokes || myPi() === x.V.st.drawer) return;
      if (d.k === U.strokes.length) U.strokes.push({ c: d.c, w: d.w, p: [] }); else if (d.k !== U.strokes.length - 1) return;
      const s = U.strokes[d.k], n = s.p.length; s.p.push(...d.p);
      const cv = $('#cv'); if (cv) paint(cv.getContext('2d'), s, n);
    },
    acts: {
      pick(d) { sfx.go(); cmd({ t: 'pick', i: +d.i }); },
      col(d) { x.U.col = +d.c; sfx.tap(); app.querySelectorAll('.ink').forEach(b => b.classList.toggle('on', b.dataset.c === d.c)); if (+d.c === 6 && x.U.wid < 30) UI.mm.acts.wid({ w: '30' }); },
      wid(d) { x.U.wid = +d.w; app.querySelectorAll('.wd').forEach(b => b.classList.toggle('on', b.dataset.w === String(d.w))); },
      undo() { const U = x.U; if (!U.strokes.length) return; flush(); U.cur = null; U.strokes.pop(); redraw(); cmd({ t: 'undo' }); $('#mmFull').classList.remove('on'); },
      clear() { const U = x.U; flush(); U.cur = null; U.strokes = []; redraw(); cmd({ t: 'clear' }); $('#mmFull').classList.remove('on'); },
      guess() { const i = $('#gi'); if (!i || !i.value.trim()) return; cmd({ t: 'guess', g: i.value }); i.value = ''; i.focus(); }
    }
  };

  // ---------------------------------------------------------------- Spion
  UI.spion = {
    key: () => 'spion:' + x.V.st.phase,
    render() {
      const V = x.V, U = x.U, st = V.st, pi = myPi(), n = st.ps.length;
      U.until = performance.now() + st.left;
      if (U.n !== st.n) { if (U.n !== undefined) { const nv = st.phase === 'vote' && U.ph !== 'vote', ng = st.phase === 'guess' && U.ph !== 'guess'; (nv ? sfx.stop : sfx.tap)(); if (nv) { fx.banner('Abstimmung!', 'hot'); fx.buzz(60); } if (ng) { fx.banner('Enttarnt!', 'bad'); fx.flash('bad'); } } U.n = st.n; U.ph = st.phase; }
      let body, foot = '';
      const places = can => `<div class="places">${st.list.map(w => `<button class="chip pc" ${can ? `data-a="spyGuess" data-w="${esc(w)}"` : 'disabled'}>${esc(w)}</button>`).join('')}</div>`;
      if (st.phase === 'talk') {
        const role = pi < 0 ? '<p class="hint">Du schaust in dieser Partie zu.</p>' : `<button class="role ${U.show ? 'open' : ''} ${st.iSpy ? 'spy' : ''}" data-a="peek">${U.show ? (st.iSpy ? '<small>Deine Rolle</small><b>🕵️ Du bist der Spion!</b><em>Finde den Ort heraus, ohne aufzufallen.</em>' : `<small>Der geheime Ort</small><b>${esc(st.word)}</b><em>Verrate ihn nicht – aber zeig, dass du ihn kennst.</em>`) : '<small>Deine Karte</small><b>👆 Antippen zum Ansehen</b><em>Handy verdeckt halten!</em>'}</button>`;
        body = `${role}<p class="hint"><b>${esc(st.ps[st.first].name)}</b> beginnt und stellt jemandem laut eine Frage zum Ort. Wer geantwortet hat, fragt als Nächstes.</p>
          <section class="card"><h3>Mögliche Orte ${st.iSpy && U.show ? '<small>antippen = raten (nur ein Versuch!)</small>' : ''}</h3>${places(st.iSpy && U.show)}</section>`;
        foot = pi < 0 ? '' : '<button class="btn big" data-a="call">Abstimmung starten</button>';
      } else if (st.phase === 'vote') {
        const nV = st.voted.filter(v => v).length;
        body = `<div class="bub quiet"><small>${st.by >= 0 ? esc(st.ps[st.by].name) + ' ruft zur Abstimmung' : 'Die Zeit ist um'}</small><b>Wer ist der Spion?</b></div>
          <section class="votes">${st.ps.map((p, i) => `<button class="vote ${st.myVote === i ? 'on' : ''}" data-a="vote" data-p="${i}" ${i === pi || pi < 0 ? 'disabled' : ''}>${av(p)}<b>${i === pi ? 'Du' : esc(p.name)}</b><small>${st.voted[i] ? '✓ hat gewählt' : 'überlegt …'}</small></button>`).join('')}</section>`;
        foot = `<p class="wait"><span class="dots"></span>${nV} von ${n} haben gewählt</p>${V.host && nV && nV < n ? '<button class="btn ghost" data-a="tally">Jetzt auszählen</button>' : ''}`;
      } else {
        const spy = st.ps[st.spy];
        body = `<div class="bub rev"><small>Enttarnt!</small><b>${st.iSpy ? 'Du wurdest erwischt.' : esc(spy.name) + ' ist der Spion.'}</b><em>${st.iSpy ? 'Letzte Chance: Welcher Ort ist es?' : esc(spy.name) + ' darf noch einmal den Ort raten …'}</em></div>
          <section class="card"><h3>Mögliche Orte</h3>${places(st.iSpy)}</section>`;
      }
      return head(`<div class="ttl">🕵️ ${st.phase === 'talk' ? 'Fragerunde' : st.phase === 'vote' ? 'Abstimmung' : 'Letzte Chance'}</div>`, st.phase === 'vote' ? `<span class="rc">${esc(V.code)}</span>` : `<span class="timer wide" id="tm">${secs(st.left)}</span>`) + `<div class="scroll">${body}</div><footer>${foot}</footer>`;
    },
    acts: {
      peek() { x.U.show = !x.U.show; sfx.card(); render(); },
      async call() { if (await ask('Abstimmung starten?', 'Die Fragerunde endet dann für alle.', 'Abstimmen')) cmd({ t: 'call' }); },
      vote(d) { sfx.tap(); cmd({ t: 'vote', p: +d.p }); },
      tally() { cmd({ t: 'tally' }); },
      async spyGuess(d) { if (x.V.st.phase === 'guess' || await ask(`„${esc(d.w)}“ raten?`, 'Stimmt es, gewinnst du sofort. Liegst du falsch, hast du verloren.', 'Raten')) cmd({ t: 'guess', w: d.w }); }
    }
  };

  // Gemeinsame Uhr für beide Spiele
  setInterval(() => {
    const V = x.V, U = x.U, tm = $('#tm'); if (!V || !tm || U.until === undefined || (V.gid !== 'mm' && V.gid !== 'spion') || V.st.over) return;
    const ms = U.until - performance.now(), s = Math.max(0, Math.ceil(ms / 1000)), hot = V.gid === 'mm' ? V.st.phase !== 'show' && s <= 10 : s <= 15;
    if (V.gid === 'mm' && V.st.phase === 'show') { tm.textContent = ''; return; }
    tm.textContent = secs(ms); tm.classList.toggle('hot', hot);
    if (hot && s <= 5 && s > 0 && U.said !== s) { U.said = s; sfx.tick(); }
  }, 250);
}

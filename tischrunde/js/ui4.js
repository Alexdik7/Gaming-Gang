// Oberflächen für Schwimmen und Ludo. Hängt sich über install(ctx) in UI ein (ctx kommt aus main.js).
import { SUITS, RANKS, suit, rank } from './games/mau.js';
import { valTxt, handVal, LIVES } from './games/schwimmen.js';

export function install(x) {
  const { UI, fx, rattle, av, esc, head, ask, sfx, cmd, myPi, dieHtml, app, render } = x;
  const $ = s => app.querySelector(s);
  const card = (c, cls = '', attr = '') => `<${attr ? 'button' : 'span'} class="cd ${suit(c) > 1 ? 'red' : ''} ${cls}" ${attr}><b>${RANKS[rank(c)]}<i>${SUITS[suit(c)]}</i></b><u>${SUITS[suit(c)]}</u></${attr ? 'button' : 'span'}>`;

  // ---------------------------------------------------------------- Schwimmen
  const lifeHtml = l => l < 0 ? '<span class="cnt">raus</span>' : l === 0 ? '<span class="cnt mau">🏊 schwimmt</span>' : `<span class="hearts">${Array.from({ length: LIVES }, (_, k) => `<i class="${k < l ? 'on' : ''}">♥</i>`).join('')}</span>`;
  UI.schwimmen = {
    key: () => 'schwimmen',
    render() {
      const V = x.V, U = x.U, st = V.st, pi = myPi(), my = pi === st.turn && st.phase === 'play', cur = st.ps[st.turn], show = st.phase === 'show';
      const fresh = U.n !== st.n;
      if (fresh) { if (U.n !== undefined) { show ? (st.res.losers.includes(pi) ? sfx.zero() : sfx.stop()) : st.knock >= 0 && U.kn !== st.knock ? sfx.mau() : sfx.card(); if (my) setTimeout(sfx.turn, 250);
        const kn = st.knock >= 0 && U.kn !== st.knock, by = st.by;
        fx.later(() => {
          if (kn) { const s = $(`[data-f="seat${st.knock}"]`); fx.float(s, '👊 Klopf!', 'hot'); fx.shake($('.tbl')); fx.buzz(40); }
          if (show) { if (st.res.losers.includes(pi)) { fx.flash('bad'); fx.buzz(60); } else if (pi >= 0 && st.res.losers.length) fx.flash('good'); }
          else if (!kn && by >= 0 && by !== pi && /schiebt/.test(st.msg)) fx.float($(`[data-f="seat${by}"]`), 'schiebt', 'soft');
        });
      } U.deal = U.rd !== st.round; U.rd = st.round; U.n = st.n; U.kn = st.knock; U.selH = U.selM = null; }
      const hand = st.hand || [];
      if (!my) U.selH = U.selM = null;
      const seats = st.ps.map((p, i) => `<div class="opp ${i === st.turn && !show ? 'cur' : ''} ${st.lives[i] < 0 ? 'dead' : ''} ${show && st.res.losers.includes(i) ? 'hit' : ''}" data-f="seat${i}" data-k="${st.lives[i]}" data-u="♥">${av(p)}<b>${i === pi ? 'Du' : esc(p.name)}</b>${lifeHtml(st.lives[i])}${st.knock === i ? '<em>👊</em>' : ''}</div>`).join('');
      let foot;
      if (pi < 0 || st.lives[pi] < 0) foot = `<p class="hint">${pi < 0 ? 'Du schaust in dieser Partie zu.' : 'Du bist raus – schau zu, wer übrig bleibt.'}</p>`;
      else if (show) foot = '<p class="wait"><span class="dots"></span>Gleich geht es weiter …</p>';
      else if (!my) foot = `<p class="hint">${esc(cur.name)} ist dran${st.knock >= 0 ? ' – letzte Runde!' : ''}</p>`;
      else foot = `<button class="btn big" data-a="swap" ${U.selH != null && U.selM != null ? '' : 'disabled'}>${U.selH != null && U.selM != null ? 'Diese beiden tauschen' : 'Je eine Karte oben und unten antippen'}</button>
        <div class="mrow three"><button class="btn alt" data-a="all">Alle 3</button><button class="btn alt" data-a="pass">Schieben</button><button class="btn warn" data-a="knock" ${st.knock >= 0 ? 'disabled' : ''}>Klopfen</button></div>`;
      const res = show ? `<div class="over"><section class="card rank"><h3>${esc(st.res.why)}</h3>${st.ps.map((p, i) => st.res.hands[i] ? `<div class="rk ${st.res.losers.includes(i) ? 'lose' : ''}">${av(p, 'sm')}<b>${esc(p.name)}</b><span class="minis">${st.res.hands[i].map(c => card(c, 'mini')).join('')}</span><span>${valTxt(st.res.vals[i])}</span></div>` : '').join('')}
        <p class="hint">${st.res.losers.length ? esc(st.res.losers.map(i => st.ps[i].name).join(' und ')) + (st.res.losers.length > 1 ? ' verlieren' : ' verliert') + ' ein Leben.' : 'Gleichstand – niemand verliert ein Leben.'}</p></section></div>` : '';
      return head(`<div class="ttl ${my ? 'me' : ''}">${av(cur, 'sm')} ${my ? 'Du bist dran!' : esc(cur.name) + ' ist dran'}</div>`, `<span class="rc">Runde ${st.round}</span>`) + `
        <section class="opps n${st.ps.length}">${seats}</section>
        <section class="tbl col"><small class="lbl">Mitte</small><div class="mid3">${st.mid.map((c, i) => card(c, U.selM === c ? 'sel ' : '', `data-a="selM" data-c="${c}" data-f="c${c}" ${st.by >= 0 && !U.deal ? `data-from="seat${st.by}"` : ''} style="--i:${i}" ${my ? '' : 'disabled'}`)).join('')}</div></section>
        <p class="say ${fresh ? 'new' : ''}">${esc(st.msg)}</p>
        <section class="tbl col mine"><div class="mid3">${hand.map((c, i) => card(c, U.selH === c ? 'sel' : '', `data-a="selH" data-c="${c}" data-f="c${c}" style="--i:${i}" ${my ? '' : 'disabled'}`)).join('')}</div><small class="lbl">${hand.length ? `Deine Hand: <b>${valTxt(st.val)}</b> Punkte` : ''}</small></section>
        <footer>${foot}</footer>${res}`;
    },
    acts: {
      selH(d) { x.U.selH = x.U.selH === +d.c ? null : +d.c; sfx.tap(); render(); },
      selM(d) { x.U.selM = x.U.selM === +d.c ? null : +d.c; sfx.tap(); render(); },
      swap() { const U = x.U; if (U.selH != null && U.selM != null) cmd({ t: 'swap', h: U.selH, m: U.selM }); },
      all() { cmd({ t: 'all' }); },
      pass() { cmd({ t: 'pass' }); },
      async knock() { if (await ask('Klopfen?', `Du behältst deine Hand (${valTxt(x.V.st.val)} Punkte). Alle anderen sind noch einmal dran, dann wird aufgedeckt.`, 'Klopfen')) cmd({ t: 'knock' }); }
    }
  };

  // ---------------------------------------------------------------- Ludo
  const C = 200, R = 150;
  // Kreuz-Brett (bis 4 Spieler): 40 Felder auf einem 11×11-Raster, im Uhrzeigersinn ab dem Startfeld links oben
  const CROSS = [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [5, 0], [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4], [10, 5],
    [10, 6], [9, 6], [8, 6], [7, 6], [6, 6], [6, 7], [6, 8], [6, 9], [6, 10], [5, 10], [4, 10], [4, 9], [4, 8], [4, 7], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 5]];
  const rot = ([cx, cy], n) => { for (let i = 0; i < n; i++)[cx, cy] = [10 - cy, cx]; return [cx, cy]; }, cell = ([cx, cy]) => [30 + cx * 34, 30 + cy * 34];
  const isCross = st => st.S === 4 && st.L === 40;
  const geo = st => {
    if (isCross(st)) {
      const seat = pi => st.start[pi] / 10;
      return {
        r: 13.6, ps: 1.3, field: a => cell(CROSS[a]),
        home: (pi, j) => cell(rot([1 + j, 5], seat(pi))),
        base: (pi, k) => cell(rot([[0, 0], [1, 0], [0, 1], [1, 1]][k], seat(pi))),
        plate: pi => cell(rot([.5, .5], seat(pi))),
        of(pi, k, p) { return p < 0 ? this.base(pi, k) : p < st.L ? this.field((st.start[pi] + p) % st.L) : this.home(pi, p - st.L); }
      };
    }
    const ang = a => -Math.PI / 2 + 2 * Math.PI * a / st.L, pt = (a, r) => [C + r * Math.cos(a), C + r * Math.sin(a)];
    return {
      r: st.L > 44 ? 8.6 : 9.6, ps: 1,
      field: a => pt(ang(a), R),
      home: (pi, j) => pt(ang((st.start[pi] + st.L - 1) % st.L), R - 21 - j * 19.5),
      base: (pi, k) => { const a = ang(st.start[pi]), [bx, by] = pt(a, R + 31), o = (k - (st.P - 1) / 2) * 17.5; return [bx - Math.sin(a) * o, by + Math.cos(a) * o]; },
      of(pi, k, p) { return p < 0 ? this.base(pi, k) : p < st.L ? this.field((st.start[pi] + p) % st.L) : this.home(pi, p - st.L); }
    };
  };
  const f1 = v => v.toFixed(1);
  // Brett-Koordinate → Bildschirmpunkt (für Funken an der Stelle, an der geschlagen wurde)
  const G2 = (el, q, i, k) => { const svg = el.ownerSVGElement, r = svg.getBoundingClientRect(), [ax, ay] = geo(x.V.st).of(i, k, q); return { x: r.left + ax / 400 * r.width, y: r.top + ay / 400 * r.height }; };
  UI.ludo = {
    key: () => 'ludo',
    live: () => true,
    render() {
      const st = x.V.st, G = geo(st), U = x.U; U.n = undefined; U.pp = null;
      const kr = isCross(st), sr = f1(8.4 * G.ps); let s = '';
      if (kr) { s += '<rect class="bplate" x="6" y="6" width="388" height="388" rx="30"/>'; st.ps.forEach((p, i) => { const [qx, qy] = G.plate(i); s += `<rect class="bq c${p.col}" x="${f1(qx - 40)}" y="${f1(qy - 40)}" width="80" height="80" rx="20"/>`; }); s += '<path class="bmid" d="M200 180 L220 200 L200 220 L180 200 Z"/>'; }
      for (let a = 0; a < st.L; a++) { const [px, py] = G.field(a), own = st.start.indexOf(a); s += `<circle class="fd ${own >= 0 ? 'st c' + st.ps[own].col : ''}" cx="${f1(px)}" cy="${f1(py)}" r="${G.r}"/>`; }
      st.ps.forEach((p, i) => {
        for (let j = 0; j < st.P; j++) { const [hx, hy] = G.home(i, j), [bx, by] = G.base(i, j); s += `<circle class="hm c${p.col}" cx="${f1(hx)}" cy="${f1(hy)}" r="${sr}"/><circle class="bs c${p.col}" cx="${f1(bx)}" cy="${f1(by)}" r="${sr}"/>`; }
      });
      st.ps.forEach((p, i) => { for (let k = 0; k < st.P; k++) s += `<g class="lp c${p.col}" id="pc${i}_${k}" data-a="mv" data-k="${k}" data-p="${i}"><circle class="ht" r="21"/><g transform="scale(${G.ps})"><circle class="ring" r="12"/><circle class="bd" r="8.4"/><circle class="gl" cx="-2.4" cy="-2.6" r="2.2"/></g></g>`; });
      setTimeout(() => this.patch(), 0);
      return head(`<div class="ttl" id="ldT"></div>`, `<span class="rc">${esc(x.V.code)}</span>`) + `<section class="opps n${st.ps.length}" id="ldS"></section>
        <div class="board ${kr ? 'kreuz' : ''}"><svg viewBox="0 0 400 400">${s}</svg>${kr ? '' : '<div class="lcenter" id="ldC"></div>'}</div>${kr ? '<div class="lcenter out" id="ldC"></div>' : ''}<p class="say" id="ldM"></p><footer id="ldF"></footer>`;
    },
    patch() {
      const V = x.V, U = x.U, st = V && V.st; if (!st || V.gid !== 'ludo' || st.over) return;
      const G = geo(st), my = V.mine.includes(st.turn), cur = st.ps[st.turn], fresh = U.n !== st.n, rolled = U.rc !== undefined && U.rc !== (st.rc || 0), wait = rolled && !fx.off ? 680 : 0; U.rc = st.rc || 0;
      if (fresh) { if (U.n !== undefined) { const snd = { hit: sfx.stop, home: () => sfx.score(true), out: sfx.go, move: sfx.card }[st.ev]; if (rolled) sfx.roll(); if (snd) setTimeout(snd, wait); else if (!rolled) sfx.tap(); } U.n = st.n; }
      const P0 = U.pp, tf = (i, k, q, s = 1, up = 0) => { const [ax, ay] = G.of(i, k, q); return `translate(${f1(ax)}px,${f1(ay - up)}px) scale(${s})`; };
      U.pp = st.pos.map(a => a.slice());
      let walk = 320; if (P0) st.pos.forEach((a, i) => a.forEach((q, k) => { const q0 = P0[i] ? P0[i][k] : q; if (q0 >= 0 && q > q0) walk = Math.max(walk, 125 * (q - q0)); }));
      st.ps.forEach((p, i) => st.pos[i].forEach((q, k) => {
        const el = $(`#pc${i}_${k}`); if (!el) return; const [px, py] = G.of(i, k, q), q0 = P0 && P0[i] ? P0[i][k] : q;
        if (q0 !== q && !fx.off && el.animate) {
          if (q0 >= 0 && q > q0 && q - q0 <= 6) {            // Feld für Feld hüpfen
            const kf = [];
            for (let s = q0; s <= q; s++) { kf.push({ transform: tf(i, k, s) }); if (s < q) { const [ax, ay] = G.of(i, k, s), [bx, by] = G.of(i, k, s + 1); kf.push({ transform: `translate(${f1((ax + bx) / 2)}px,${f1((ay + by) / 2 - 10)}px) scale(1.3)` }); } }
            const a = el.animate(kf, { duration: 125 * (q - q0), delay: wait, fill: 'backwards', easing: 'linear' }), home = q >= st.L;
            a.onfinish = () => { fx.bump(el.querySelector('.bd')); if (home) { fx.burst(el, 22); fx.float(el, 'Im Ziel!', 'good'); fx.buzz(30); } };
          } else if (q < 0) {                                  // geschlagen: nach dem Treffer im Bogen zurück ins Haus
            const a = el.animate([{ transform: tf(i, k, q0) }, { transform: tf(i, k, q0, 1.7, 26), offset: .3 }, { transform: tf(i, k, q, 1) }], { duration: 560, delay: wait + walk - 40, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' });
            setTimeout(() => { if (!el.isConnected) return; const b = app.querySelector('.board'); fx.burst({ ...G2(el, q0, i, k), w: 0, h: 0 }, 16, ['#fff', '#ff7a59', '#ffb020']); fx.shake(b); fx.buzz(50); }, wait + walk - 40);
            void a;
          } else if (q0 < 0) el.animate([{ transform: tf(i, k, q0) }, { transform: tf(i, k, q, 1.5, 22), offset: .55 }, { transform: tf(i, k, q) }], { duration: 380, delay: wait, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.4,1)' });
        }
        el.style.transform = `translate(${f1(px)}px,${f1(py)}px)`;
        el.classList.toggle('can', my && st.phase === 'move' && i === st.turn && st.moves.includes(k));
        el.classList.toggle('done', q >= st.L);
      }));
      const T = $('#ldT'); if (T) { T.className = 'ttl ' + (my ? 'me' : ''); T.innerHTML = av(cur, 'sm') + ' ' + (my ? (V.mine.length > 1 ? esc(cur.name) + ' ist dran' : 'Du bist dran!') : esc(cur.name) + ' ist dran'); }
      const S = $('#ldS'); if (S) S.innerHTML = st.ps.map((p, i) => `<div class="opp ${i === st.turn ? 'cur' : ''}">${av(p)}<b>${V.mine.includes(i) && V.mine.length === 1 ? 'Du' : esc(p.name)}</b><span class="cnt">${st.pos[i].filter(q => q >= st.L).length}/${st.P} im Ziel</span></div>`).join('');
      const Cn = $('#ldC'), sig = st.n + ':' + st.phase + ':' + my;
      if (Cn && U.cSig !== sig) { U.cSig = sig; Cn.innerHTML = (st.die ? dieHtml(st.die, 0, 0, rolled, 0) : dieHtml(0, 0, 0, 0, 0)) + (my && st.phase === 'roll' ? '<button class="btn" data-a="roll">Würfeln</button>' : ''); x.tumbleAll(); if (rolled && st.die === 6) setTimeout(() => { const d = $('#ldC .die'); if (d) { fx.burst(d, 14); fx.float(d, 'Sechs!', 'hot'); } }, 620); }
      const M = $('#ldM'); if (M && M.textContent !== st.msg) { M.textContent = st.msg; M.classList.remove('new'); void M.offsetWidth; M.classList.add('new'); }
      const F = $('#ldF'), hint = my ? (st.phase === 'move' ? 'Tippe eine deiner leuchtenden Figuren an' : 'Du bist dran – würfle!') : esc(cur.name) + ' ist dran';
      if (F && U.hint !== hint) { U.hint = hint; F.innerHTML = `<p class="hint">${hint}</p>`; }
    },
    acts: {
      roll() { rattle(); cmd({ t: 'roll' }); },
      mv(d) { const st = x.V.st; if (st.phase === 'move' && +d.p === st.turn && x.V.mine.includes(st.turn) && st.moves.includes(+d.k)) cmd({ t: 'move', k: +d.k }); }
    }
  };
}

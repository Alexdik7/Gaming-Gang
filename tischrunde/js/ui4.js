// Oberflächen für Schwimmen und Ludo. Hängt sich über install(ctx) in UI ein (ctx kommt aus main.js).
import { SUITS, RANKS, suit, rank } from './games/mau.js';
import { valTxt, handVal, LIVES } from './games/schwimmen.js';

export function install(x) {
  const { UI, av, esc, head, ask, sfx, cmd, myPi, dieHtml, app, render } = x;
  const $ = s => app.querySelector(s);
  const card = (c, cls = '', attr = '') => `<${attr ? 'button' : 'span'} class="cd ${suit(c) > 1 ? 'red' : ''} ${cls}" ${attr}><b>${RANKS[rank(c)]}<i>${SUITS[suit(c)]}</i></b><u>${SUITS[suit(c)]}</u></${attr ? 'button' : 'span'}>`;

  // ---------------------------------------------------------------- Schwimmen
  const lifeHtml = l => l < 0 ? '<span class="cnt">raus</span>' : l === 0 ? '<span class="cnt mau">🏊 schwimmt</span>' : `<span class="hearts">${Array.from({ length: LIVES }, (_, k) => `<i class="${k < l ? 'on' : ''}">♥</i>`).join('')}</span>`;
  UI.schwimmen = {
    key: () => 'schwimmen',
    render() {
      const V = x.V, U = x.U, st = V.st, pi = myPi(), my = pi === st.turn && st.phase === 'play', cur = st.ps[st.turn], show = st.phase === 'show';
      const fresh = U.n !== st.n;
      if (fresh) { if (U.n !== undefined) { show ? (st.res.losers.includes(pi) ? sfx.zero() : sfx.stop()) : st.knock >= 0 && U.kn !== st.knock ? sfx.mau() : sfx.card(); if (my) setTimeout(sfx.turn, 250); } U.n = st.n; U.kn = st.knock; U.selH = U.selM = null; }
      const hand = st.hand || [];
      if (!my) U.selH = U.selM = null;
      const seats = st.ps.map((p, i) => `<div class="opp ${i === st.turn && !show ? 'cur' : ''} ${st.lives[i] < 0 ? 'dead' : ''} ${show && st.res.losers.includes(i) ? 'hit' : ''}">${av(p)}<b>${i === pi ? 'Du' : esc(p.name)}</b>${lifeHtml(st.lives[i])}${st.knock === i ? '<em>👊</em>' : ''}</div>`).join('');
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
        <section class="tbl col"><small class="lbl">Mitte</small><div class="mid3">${st.mid.map((c, i) => card(c, (U.selM === c ? 'sel ' : '') + (fresh ? 'deal' : ''), `data-a="selM" data-c="${c}" style="--i:${i}" ${my ? '' : 'disabled'}`)).join('')}</div></section>
        <p class="say ${fresh ? 'new' : ''}">${esc(st.msg)}</p>
        <section class="tbl col mine"><div class="mid3">${hand.map((c, i) => card(c, U.selH === c ? 'sel' : '', `data-a="selH" data-c="${c}" style="--i:${i}" ${my ? '' : 'disabled'}`)).join('')}</div><small class="lbl">${hand.length ? `Deine Hand: <b>${valTxt(st.val)}</b> Punkte` : ''}</small></section>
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
  const geo = st => {
    const ang = a => -Math.PI / 2 + 2 * Math.PI * a / st.L, pt = (a, r) => [C + r * Math.cos(a), C + r * Math.sin(a)];
    return {
      field: a => pt(ang(a), R),
      home: (pi, j) => pt(ang((st.start[pi] + st.L - 1) % st.L), R - 21 - j * 19.5),
      base: (pi, k) => { const a = ang(st.start[pi]), [bx, by] = pt(a, R + 31), o = (k - (st.P - 1) / 2) * 17.5; return [bx - Math.sin(a) * o, by + Math.cos(a) * o]; },
      of(pi, k, p) { return p < 0 ? this.base(pi, k) : p < st.L ? this.field((st.start[pi] + p) % st.L) : this.home(pi, p - st.L); }
    };
  };
  const f1 = v => v.toFixed(1);
  UI.ludo = {
    key: () => 'ludo',
    live: () => true,
    render() {
      const st = x.V.st, G = geo(st), U = x.U; U.n = undefined;
      let s = '';
      for (let a = 0; a < st.L; a++) { const [fx, fy] = G.field(a), own = st.start.indexOf(a); s += `<circle class="fd ${own >= 0 ? 'st c' + st.ps[own].col : ''}" cx="${f1(fx)}" cy="${f1(fy)}" r="${st.L > 44 ? 8.6 : 9.6}"/>`; }
      st.ps.forEach((p, i) => {
        for (let j = 0; j < st.P; j++) { const [hx, hy] = G.home(i, j), [bx, by] = G.base(i, j); s += `<circle class="hm c${p.col}" cx="${f1(hx)}" cy="${f1(hy)}" r="8.4"/><circle class="bs c${p.col}" cx="${f1(bx)}" cy="${f1(by)}" r="8.4"/>`; }
      });
      st.ps.forEach((p, i) => { for (let k = 0; k < st.P; k++) s += `<g class="lp c${p.col}" id="pc${i}_${k}" data-a="mv" data-k="${k}" data-p="${i}"><circle class="ht" r="21"/><circle class="ring" r="12"/><circle class="bd" r="8.4"/><circle class="gl" cx="-2.4" cy="-2.6" r="2.2"/></g>`; });
      setTimeout(() => this.patch(), 0);
      return head(`<div class="ttl" id="ldT"></div>`, `<span class="rc">${esc(x.V.code)}</span>`) + `<section class="opps n${st.ps.length}" id="ldS"></section>
        <div class="board"><svg viewBox="0 0 400 400">${s}</svg><div class="lcenter" id="ldC"></div></div><p class="say" id="ldM"></p><footer id="ldF"></footer>`;
    },
    patch() {
      const V = x.V, U = x.U, st = V && V.st; if (!st || V.gid !== 'ludo' || st.over) return;
      const G = geo(st), my = V.mine.includes(st.turn), cur = st.ps[st.turn], fresh = U.n !== st.n;
      if (fresh) { if (U.n !== undefined) ({ hit: sfx.stop, home: () => sfx.score(true), out: sfx.go, move: sfx.card, roll: sfx.roll }[st.ev] || sfx.tap)(); U.n = st.n; }
      st.ps.forEach((p, i) => st.pos[i].forEach((q, k) => {
        const el = $(`#pc${i}_${k}`); if (!el) return; const [px, py] = G.of(i, k, q);
        el.style.transform = `translate(${f1(px)}px,${f1(py)}px)`;
        el.classList.toggle('can', my && st.phase === 'move' && i === st.turn && st.moves.includes(k));
        el.classList.toggle('done', q >= st.L);
      }));
      const T = $('#ldT'); if (T) { T.className = 'ttl ' + (my ? 'me' : ''); T.innerHTML = av(cur, 'sm') + ' ' + (my ? (V.mine.length > 1 ? esc(cur.name) + ' ist dran' : 'Du bist dran!') : esc(cur.name) + ' ist dran'); }
      const S = $('#ldS'); if (S) S.innerHTML = st.ps.map((p, i) => `<div class="opp ${i === st.turn ? 'cur' : ''}">${av(p)}<b>${V.mine.includes(i) && V.mine.length === 1 ? 'Du' : esc(p.name)}</b><span class="cnt">${st.pos[i].filter(q => q >= st.L).length}/${st.P} im Ziel</span></div>`).join('');
      const Cn = $('#ldC'), sig = st.n + ':' + st.phase + ':' + my;
      if (Cn && U.cSig !== sig) { U.cSig = sig; Cn.innerHTML = (st.die ? dieHtml(st.die, 0, 0, fresh && st.ev === 'roll', 0) : dieHtml(0, 0, 0, 0, 0)) + (my && st.phase === 'roll' ? '<button class="btn" data-a="roll">Würfeln</button>' : ''); }
      const M = $('#ldM'); if (M && M.textContent !== st.msg) { M.textContent = st.msg; M.classList.remove('new'); void M.offsetWidth; M.classList.add('new'); }
      const F = $('#ldF'), hint = my ? (st.phase === 'move' ? 'Tippe eine deiner leuchtenden Figuren an' : 'Du bist dran – würfle in der Mitte') : esc(cur.name) + ' ist dran';
      if (F && U.hint !== hint) { U.hint = hint; F.innerHTML = `<p class="hint">${hint}</p>`; }
    },
    acts: {
      roll() { cmd({ t: 'roll' }); },
      mv(d) { const st = x.V.st; if (st.phase === 'move' && +d.p === st.turn && x.V.mine.includes(st.turn) && st.moves.includes(+d.k)) cmd({ t: 'move', k: +d.k }); }
    }
  };
}

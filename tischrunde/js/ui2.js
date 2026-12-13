// Oberflächen für Mau-Mau und Mäxchen. Hängt sich über install(ctx) in UI ein (ctx kommt aus main.js).
import { SUITS, RANKS, suit, rank, canPlay } from './games/mau.js';
import { ORDER, rk, val, fmt } from './games/max.js';

export function install(x) {
  const { UI, fx, rattle, av, esc, head, modal, sfx, cmd, myPi, dieHtml } = x;
  const $ = s => document.querySelector('#app ' + s), BK = '<span class="bk"></span>';
  const card = (c, cls = '', attr = '') => `<${attr ? 'button' : 'span'} class="cd ${suit(c) > 1 ? 'red' : ''} ${cls}" ${attr}><b>${RANKS[rank(c)]}<i>${SUITS[suit(c)]}</i></b><u>${SUITS[suit(c)]}</u></${attr ? 'button' : 'span'}>`;

  // ---------------------------------------------------------------- Mau-Mau
  UI.mau = {
    key: () => 'mau',
    render() {
      const V = x.V, U = x.U, st = V.st, pi = myPi(), my = pi === st.turn && st.phase === 'play', cur = st.ps[st.turn];
      const fresh = U.n !== st.n;
      if (fresh) {
        if (U.n !== undefined) ({ play: sfx.card, mau: sfx.mau, draw: sfx.draw, pass: sfx.draw, end: sfx.score, deal: sfx.go }[st.ev] || sfx.tap)(true);
        if (U.n !== undefined && my && st.ev !== 'end') setTimeout(sfx.turn, 250);
        const by = st.by, was = U.cnt, first = U.n === undefined;
        if (st.ev === 'deal' || U.topC === undefined) { U.prev = undefined; U.topC = st.top; }
        else if (U.topC !== st.top) { U.prev = U.topC; U.topC = st.top; }
        if (!first && by >= 0) fx.later(() => {
          const seat = $(`[data-f="seat${by}"]`), got = was ? st.counts[by] - was[by] : 0;
          if ((st.ev === 'draw' || st.ev === 'pass') && by !== pi && got > 0) fx.toss($('.pile'), seat, BK, got);
          if (st.ev === 'mau') { fx.float(seat, 'Mau!', 'hot'); fx.burst(seat, 10); }
          if (st.ev === 'end') { fx.burst($('.disc'), 30); fx.buzz(40); }
          if (st.ev === 'play' && [0, 1, 4].includes(rank(st.top))) fx.bump($('.disc'), true);
          if (st.ev === 'draw' && got > 1 && by === pi) fx.flash('bad');
        });
        U.cnt = st.counts.slice(); U.n = st.n;
      }
      const opp = st.ps.map((p, i) => `<div class="opp ${i === st.turn && st.phase === 'play' ? 'cur' : ''}" data-f="seat${i}" data-k="${st.counts[i]}">${av(p)}<b>${i === pi ? 'Du' : esc(p.name)}</b><span class="cnt ${st.counts[i] === 1 ? 'mau' : ''}">${st.counts[i] === 1 ? 'Mau!' : st.counts[i] + ' Karten'}</span>${st.rounds > 1 ? `<small>${st.total[i]}</small>` : ''}</div>`).join('');
      const hand = st.hand || [], w = Math.min(innerWidth, 560) - 28, stepPx = hand.length > 1 ? Math.max(24, Math.min(70, (w - 66) / (hand.length - 1))) : 70;
      const cards = hand.map((c, i) => card(c, (my && canPlay(st, c) ? 'ok' : my ? 'no' : '') + (fresh && st.ev === 'deal' ? ' deal' : ''), `data-a="play" data-c="${c}" data-f="c${c}" data-from="pile" style="--i:${i}" ${my && canPlay(st, c) ? '' : 'disabled'}`)).join('');
      let foot;
      if (pi < 0) foot = '<p class="hint">Du schaust in dieser Partie zu.</p>';
      else if (!my) foot = `<p class="hint">${esc(cur.name)} ist dran</p>`;
      else if (st.drew) foot = '<button class="btn big alt" data-a="pass">Passen</button>';
      else if (st.pend) foot = `<button class="btn big warn" data-a="draw">${st.pend} Karten ziehen</button><p class="hint">… oder mit einer eigenen 7 weiterreichen</p>`;
      else foot = `<p class="hint">${hand.some(c => canPlay(st, c)) ? 'Tippe eine helle Karte an – oder zieh vom Stapel' : 'Nichts passt – zieh eine Karte vom Stapel'}</p>`;
      const pause = st.phase === 'pause' ? `<div class="over"><section class="card rank"><h3>Runde ${st.round} von ${st.rounds}: ${esc(st.ps[st.res.win].name)} ist fertig!</h3>${st.ps.map((p, i) => `<div class="rk ${i === st.res.win ? 'first' : ''}">${av(p, 'sm')}<b>${esc(p.name)}</b><i>${st.res.pts[i] ? '−' + st.res.pts[i] : '±0'}</i><span>${st.total[i]}</span></div>`).join('')}<p class="hint"><span class="dots"></span>Die nächste Runde startet gleich …</p></section></div>` : '';
      return head(`<div class="ttl ${my ? 'me' : ''}">${av(cur, 'sm')} ${my ? 'Du bist dran!' : esc(cur.name) + ' ist dran'}</div>`, `<span class="rc">${st.rounds > 1 ? 'Runde ' + st.round + '/' + st.rounds : esc(V.code)}</span>`) + `
        <section class="opps n${st.ps.length}">${opp}</section>
        <section class="tbl"><button class="pile ${my && !st.drew ? 'can' : ''}" data-f="pile" data-a="draw" ${my && !st.drew ? '' : 'disabled'}><span class="bk"></span><span class="bk"></span><span class="bk"></span><small>${st.pileN}</small>${st.pend ? `<em>+${st.pend}</em>` : ''}</button>
          <div class="disc">${U.prev !== undefined ? card(U.prev, 'below') : ''}${card(st.top, '', '').replace('<span ', `<span data-f="c${st.top}" data-from="seat${st.by}" `)}${rank(st.top) === 4 ? `<span class="wish ${st.suit > 1 ? 'red' : ''}">${SUITS[st.suit]}</span>` : ''}</div></section>
        <p class="say ${fresh ? 'new' : ''}">${esc(st.msg)}</p>
        <div class="handW"><div class="hand" style="--st:${stepPx}px">${cards}</div></div><footer>${foot}</footer>${pause}`;
    },
    acts: {
      draw() { cmd({ t: 'draw' }); },
      pass() { cmd({ t: 'pass' }); },
      async play(d) {
        const c = +d.c, st = x.V.st; let wish;
        if (rank(c) === 4 && st.hand.length > 1) {
          const r = await modal(`<h3>Welche Farbe wünschst du dir?</h3><div class="wishRow">${SUITS.map((s, i) => `<button class="wb ${i > 1 ? 'red' : ''}" data-m="${i}">${s}<small>${st.hand.filter(h => h !== c && suit(h) === i).length} auf der Hand</small></button>`).join('')}</div><button class="btn ghost" data-m="">Abbrechen</button>`);
          if (r === '') return; wish = +r;
        }
        cmd({ t: 'play', c, wish });
      }
    }
  };

  // ---------------------------------------------------------------- Mäxchen
  UI.max = {
    key: () => 'max',
    render() {
      const V = x.V, U = x.U, st = V.st, pi = myPi(), my = pi === st.turn, cur = st.ps[st.turn], rev = st.rev;
      const fresh = U.n !== st.n;
      if (fresh) {
        if (U.n !== undefined) { if (st.phase === 'say') sfx.roll(); else if (st.phase === 'reveal') (rev.loser === pi ? sfx.zero : sfx.stop)(); else if (st.phase === 'judge') sfx.card(); else sfx.tap(); if (st.phase === 'reveal') fx.later(() => { if (rev.loser === pi) { fx.flash('bad'); fx.buzz(60); } fx.shake($('.cupW')); }); if (st.said === 21 && st.phase === 'judge') fx.later(() => { fx.burst($('.bub'), 18); fx.banner('Mäxchen!', 'hot'); }); if (my && st.phase !== 'reveal') setTimeout(sfx.turn, 300); }
        U.n = st.n;
      }
      const seats = st.ps.map((p, i) => `<div class="opp ${i === st.turn && st.phase !== 'reveal' ? 'cur' : ''} ${st.lives[i] ? '' : 'dead'} ${rev && rev.loser === i ? 'hit' : ''}" data-f="seat${i}" data-k="${st.lives[i]}" data-u="♥">${av(p)}<b>${i === pi ? 'Du' : esc(p.name)}</b><span class="hearts">${Array.from({ length: st.max }, (_, k) => `<i class="${k < st.lives[i] ? 'on' : ''}">♥</i>`).join('')}</span></div>`).join('');
      const shown = rev ? rev.dice : st.dice, open = !!shown;
      const cup = `<div class="cupW ${open ? 'open' : ''} ${fresh && st.phase === 'say' ? 'shake' : fresh && open ? 'lift' : ''}"><div class="cup"><span></span></div><div class="under">${open ? shown.map((v, i) => dieHtml(v, i, 0, fresh, 0)).join('') : ''}</div></div>`;
      let bubble = '', foot = '';
      if (rev) bubble = `<div class="bub rev ${rev.loser === pi ? 'bad' : ''}">${rev.dice ? `<small>${esc(st.ps[rev.from].name)} sagte ${fmt(rev.said)}</small>` : ''}<b>${esc(rev.msg)}</b>${rev.gone ? `<em>${esc(st.ps[rev.loser].name)} ist raus!</em>` : ''}</div>`;
      else if (st.said) bubble = `<div class="bub ${fresh && st.phase === 'judge' ? 'new' : ''}">${av(st.ps[st.from], 'sm')}<small>${esc(st.ps[st.from].name)} sagt</small><b class="${st.said === 21 ? 'mx' : ''}">${fmt(st.said)}${st.said === 21 ? '!' : ''}</b></div>`;
      else bubble = `<div class="bub quiet"><small>Runde ${st.round}</small><b>Neuer Becher</b></div>`;
      if (pi < 0 || !st.lives[pi]) foot = `<p class="hint">${pi < 0 ? 'Du schaust in dieser Partie zu.' : 'Du bist raus – schau zu, wer übrig bleibt.'}</p>`;
      else if (st.phase === 'reveal') foot = '<p class="wait"><span class="dots"></span>Gleich geht es weiter …</p>';
      else if (!my) foot = `<p class="hint">${st.phase === 'judge' ? esc(cur.name) + ' überlegt: glauben oder aufdecken?' : esc(cur.name) + (st.phase === 'roll' ? ' würfelt gleich' : ' schaut unter den Becher …')}</p>`;
      else if (st.phase === 'roll') foot = `<button class="btn big" data-a="roll">Würfeln</button><p class="hint">${st.said ? 'Du musst mehr als ' + fmt(st.said) + ' ansagen – ehrlich oder gelogen' : 'Du fängst an. Nur du siehst das Ergebnis.'}</p>`;
      else if (st.phase === 'judge') foot = `<div class="mrow"><button class="btn alt" data-a="believe">${st.said === 21 ? 'Glauben (−1 ♥)' : 'Glauben'}</button><button class="btn warn" data-a="doubt">Aufdecken!</button></div><p class="hint">${st.said === 21 ? 'Aufdecken kostet 2 Leben, wenn es stimmt – oder ' + esc(st.ps[st.from].name) + ' verliert 2' : 'Glauben = du würfelst und musst höher ansagen'}</p>`;
      else {
        const real = val(st.dice[0], st.dice[1]), opts = ORDER.filter(v => !st.said || rk(v) > rk(st.said));
        foot = `<p class="hint">Du hast <b>${fmt(real)}</b>. Was sagst du an?${st.said ? ' Es muss mehr als ' + fmt(st.said) + ' sein.' : ''}</p><div class="vals">${opts.map(v => `<button class="vb ${v === real ? 'real' : ''} ${v % 11 === 0 ? 'pa' : ''} ${v === 21 ? 'mx' : ''}" data-a="say" data-v="${v}">${v === 21 ? 'Mäx' : v % 11 === 0 ? v : v}</button>`).join('')}</div>`;
      }
      return head(`<div class="ttl ${my && st.phase !== 'reveal' ? 'me' : ''}">${st.phase === 'reveal' ? 'Aufgedeckt!' : av(cur, 'sm') + ' ' + (my ? 'Du bist dran!' : esc(cur.name) + ' ist dran')}</div>`, `<span class="rc">${esc(V.code)}</span>`) + `
        <section class="opps n${st.ps.length}">${seats}</section><div class="scroll mx">${bubble}${cup}
        <p class="hint order">Rangfolge: 31 · 32 · 41 … 65 · Pasch 11 … 66 · Mäxchen (21)</p></div><footer>${foot}</footer>`;
    },
    acts: {
      roll() { rattle(); cmd({ t: 'roll' }); },
      say(d) { cmd({ t: 'say', v: +d.v }); },
      believe() { cmd({ t: 'believe' }); },
      doubt() { cmd({ t: 'doubt' }); }
    }
  };
}

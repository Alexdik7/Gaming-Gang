// Tischrunde – Oberfläche: Start, Lobby, Spiele. Der Zustand kommt immer als „Ansicht“ V vom Raum (room.js).
// Knöpfe tragen data-a="<aktion>" und landen in A; jede Spiel-Oberfläche steht in UI[<spiel-id>].
import { makeTransport, makeCode, cleanCode, explain } from './net.js';
import { Host, Client, savedRoom, MAXP } from './room.js';
import { GAMES, SOON } from './games/index.js';
import { ROWS, UPPER, points, totals, BONUS_AT } from './games/wuerfel.js';
import { POOL } from './games/slf.js';
import { sfx } from './sfx.js';
import { fx } from './fx.js';
import { install } from './ui2.js';
import { install as install3 } from './ui3.js';
import { install as install4 } from './ui4.js';
import { install as install5 } from './ui5.js';

export const VERSION = '0.6.0';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const Q = new URLSearchParams(location.search);
const LS = { get(k, d) { try { const v = localStorage.getItem('tischrunde.' + k); return v == null ? d : v; } catch { return d; } }, set(k, v) { try { localStorage.setItem('tischrunde.' + k, v); } catch { } } };
const me = { dev: Q.get('as') || LS.get('dev', ''), name: Q.get('as') ? '' : LS.get('name', '') };
if (!me.dev) { me.dev = 'd' + Math.random().toString(36).slice(2, 12); LS.set('dev', me.dev); }
sfx.on = LS.get('sfx', '1') === '1';

const FACE = ['🦊', '🐻', '🐸', '🦉', '🐙', '🦄'];
const av = (p, cls = '') => `<span class="av c${p.col} ${cls}">${FACE[p.col % 6]}</span>`;
let sess = null, V = null, U = {}, lastKey = '', busy = '';
const app = $('#app');

// ---------------------------------------------------------------- Helfer: Meldungen, Fenster
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; $('#toasts').appendChild(d); setTimeout(() => d.classList.add('out'), 2600); setTimeout(() => d.remove(), 3000); }
function modal(html) {
  return new Promise(res => {
    const m = $('#modal'); m.innerHTML = `<div class="sheet">${html}</div>`; m.className = 'open';
    const inp = m.querySelector('input'); if (inp) setTimeout(() => inp.focus(), 50);
    m.onclick = e => {
      const b = e.target.closest('[data-m]'); if (!b && e.target !== m) return;
      const v = b ? b.dataset.m : ''; m.className = ''; m.onclick = null; if (inp) inp.blur();
      res(v === 'ok' && inp ? (inp.value.trim() || '') : v);
    };
  });
}
const ask = (title, text, yes, no = 'Abbrechen') => modal(`<h3>${title}</h3>${text ? `<p>${text}</p>` : ''}<div class="mrow"><button class="btn ghost" data-m="">${no}</button><button class="btn" data-m="ok">${yes}</button></div>`);
function net(t) { const n = $('#net'); n.textContent = t || ''; n.className = t ? 'show' : ''; }
let lock = null;
async function awake() { try { if (navigator.wakeLock && !document.hidden && sess) lock = await navigator.wakeLock.request('screen'); } catch { } }
document.addEventListener('visibilitychange', awake);

// ---------------------------------------------------------------- Raum betreten und verlassen
function wire(s) {
  sess = s; U = {}; LS.set('last', s.isHost ? '' : s.view ? s.view.code : s.code);
  s.on = v => { V = v; render(); };
  s.onStatus = net;
  s.onX = d => { const ui = V && V.gid && UI[V.gid]; if (ui && ui.x) ui.x(d); };
  s.onEnd = why => { leave(true); toast(why); };
  awake();
}
function leave(silent) { if (sess) { if (!silent || sess.isHost) sess.close(); else { sess.closed = true; clearInterval(sess.timer); sess.tr.close(); } } sess = null; V = null; U = {}; net(''); if (lock) { try { lock.release(); } catch { } lock = null; } render(); }
function needName() {
  const i = $('#nm'); if (i) { me.name = i.value.trim().slice(0, 12); LS.set('name', me.name); }
  if (me.name) return true;
  toast('Bitte zuerst deinen Namen eintragen'); if (i) i.focus(); return false;
}
async function create(saved) {
  if (!needName()) return;
  busy = 'Raum wird eröffnet …'; render();
  let err;
  for (let i = 0; i < 3; i++) {
    const tr = makeTransport(), code = saved ? saved.code : makeCode();
    try { await tr.host(code); busy = ''; const h = new Host(tr, code, me, saved); wire(h); h.push(); return; }
    catch (e) { err = e; tr.close(); if (saved || !/unavailable-id/.test(e && e.type || '')) break; }
  }
  busy = ''; render(); toast(explain(err));
}
async function join(raw) {
  const code = cleanCode(raw);
  if (!code) { toast('Der Raumcode hat 4 Ziffern'); return; }
  if (!needName()) return;
  busy = 'Verbinde mit Raum ' + code + ' …'; render();
  const tr = makeTransport();
  try { await tr.join(code); busy = ''; wire(new Client(tr, code, me)); render(); }
  catch (e) { tr.close(); busy = ''; render(); toast(explain(e)); }
}

// ---------------------------------------------------------------- Bildschirme
const head = (mid, right = '') => `<header class="top"><button class="ic" data-a="exit" aria-label="Schließen">✕</button><div class="mid">${mid}</div><div class="rt">${right}</div></header>`;

function home() {
  const saved = savedRoom(me.dev), last = Q.get('r') || LS.get('last', '');
  return `<div class="home">
    <div class="logo"><div class="dice3"><i>🎲</i><i>🃏</i><i>✍️</i></div><h1>Tisch<span>runde</span></h1><p>Spieleabend auf euren Handys · 2–6 Spieler</p></div>
    <label class="fld"><span>Dein Name</span><input id="nm" maxlength="12" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="z. B. Alex" value="${esc(me.name)}"></label>
    <button class="btn big" data-a="create">Raum eröffnen</button>
    ${saved ? `<button class="btn ghost" data-a="resume">Raum ${esc(saved.code)} fortsetzen</button>` : ''}
    <div class="or"><span>oder beitreten</span></div>
    <div class="joinrow"><input id="cd" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="Code" value="${esc(cleanCode(last) || '')}"><button class="btn alt" data-a="join">Beitreten</button></div>
    <p class="hint">Einer eröffnet den Raum, alle anderen tippen den 4-stelligen Code ein. Alle Handys brauchen Internet.</p>
    <div class="foot"><button class="lnk" data-a="sound">${sfx.on ? '🔊 Ton an' : '🔇 Ton aus'}</button><span>v${VERSION}</span></div>
  </div>${busy ? `<div class="busy"><div class="spin"></div><p>${esc(busy)}</p></div>` : ''}`;
}

const partN = (g, ps) => ps.filter(p => p.on && (g.hot || p.id === p.dev)).length;
function lobby() {
  const g = GAMES[V.sel], n = partN(g, V.players), hostDev = V.players[0] && V.players[0].dev;
  const ps = V.players.map(p => `<div class="pl ${p.on ? '' : 'off'}" data-f="pl${esc(p.id)}">${av(p)}<b>${esc(p.name)}</b><small>${p.dev === hostDev && p.id === p.dev ? 'Gastgeber' : p.id !== p.dev ? 'am selben Handy' : p.on ? (p.dev === V.dev ? 'du' : 'dabei') : 'getrennt'}</small>${V.host && p.id !== V.dev ? `<button class="x" data-a="kick" data-id="${esc(p.id)}" aria-label="Entfernen">✕</button>` : ''}</div>`).join('');
  const tiles = Object.values(GAMES).map(x => `<button class="tile ${x.id === V.sel ? 'sel' : ''}" data-f="t${x.id}" data-k="${x.id === V.sel ? 1 : 0}" data-a="sel" data-g="${x.id}" ${V.host ? '' : 'disabled'}><i>${x.icon}</i><b>${x.name}</b><small>${x.sub}</small><em>${x.min === x.max ? x.min : x.min + '–' + x.max} Spieler</em></button>`).join('')
    + SOON.map(([i, t]) => `<div class="tile soon"><i>${i}</i><b>${t}</b><small>kommt bald</small></div>`).join('');
  let opt = '';
  if (V.sel === 'slf') {
    const o = GAMES.slf.options(V.opts.slf), dis = V.host ? '' : 'disabled';
    opt = `<section class="card opts"><h3>Kategorien <small>${o.cats.length} gewählt (3–8)</small></h3><div class="chips">${POOL.map(c => `<button class="chip ${o.cats.includes(c) ? 'on' : ''}" data-a="cat" data-c="${esc(c)}" ${dis}>${esc(c)}</button>`).join('')}</div>
      <h3>Runden</h3><div class="seg">${[3, 5, 8].map(r => `<button class="${o.rounds === r ? 'on' : ''}" data-a="oset" data-k="rounds" data-v="${r}" ${dis}>${r}</button>`).join('')}</div>
      <h3>Zeit pro Runde</h3><div class="seg">${[60, 90, 120].map(r => `<button class="${o.secs === r ? 'on' : ''}" data-a="oset" data-k="secs" data-v="${r}" ${dis}>${r} s</button>`).join('')}</div></section>`;
  } else if (V.sel === 'mau') {
    const o = GAMES.mau.options(V.opts.mau), dis = V.host ? '' : 'disabled';
    opt = `<section class="card opts"><h3>Runden</h3><div class="seg">${[1, 3, 5].map(r => `<button class="${o.rounds === r ? 'on' : ''}" data-a="oset" data-k="rounds" data-v="${r}" ${dis}>${r}</button>`).join('')}</div>
      <p class="hint" style="margin-top:12px">Gleiche Farbe oder gleicher Wert passt. <b>7</b>: der Nächste zieht 2 (mit eigener 7 weiterreichen). <b>8</b>: der Nächste setzt aus. <b>Bube</b>: passt immer, du wünschst dir eine Farbe. Restkarten zählen als Minuspunkte.</p></section>`;
  } else if (V.sel === 'max') {
    const o = GAMES.max.options(V.opts.max), dis = V.host ? '' : 'disabled';
    opt = `<section class="card opts"><h3>Leben</h3><div class="seg">${[3, 5].map(r => `<button class="${o.lives === r ? 'on' : ''}" data-a="oset" data-k="lives" data-v="${r}" ${dis}>${r} ♥</button>`).join('')}</div>
      <p class="hint" style="margin-top:12px">Verdeckt würfeln, eine Zahl ansagen (die höhere Augenzahl zuerst) und weitergeben. Der Nächste glaubt und muss höher ansagen – oder deckt auf. Wer falsch liegt, verliert ein Leben. Am besten zu dritt oder mehr.</p></section>`;
  } else if (V.sel === 'mm') {
    const o = GAMES.mm.options(V.opts.mm), dis = V.host ? '' : 'disabled';
    opt = `<section class="card opts"><h3>Runden <small>jeder zeichnet einmal pro Runde</small></h3><div class="seg">${[1, 2, 3].map(r => `<button class="${o.rounds === r ? 'on' : ''}" data-a="oset" data-k="rounds" data-v="${r}" ${dis}>${r}</button>`).join('')}</div>
      <h3>Zeit zum Zeichnen</h3><div class="seg">${[60, 80, 100].map(r => `<button class="${o.secs === r ? 'on' : ''}" data-a="oset" data-k="secs" data-v="${r}" ${dis}>${r} s</button>`).join('')}</div>
      <p class="hint" style="margin-top:12px">Wer zeichnet, sucht sich eins von drei Wörtern aus und malt mit dem Finger. Alle anderen tippen ihre Vermutung ein – je schneller, desto mehr Punkte. Zur Halbzeit gibt es den ersten Buchstaben.</p></section>`;
  } else if (V.sel === 'spion') {
    const o = GAMES.spion.options(V.opts.spion), dis = V.host ? '' : 'disabled';
    opt = `<section class="card opts"><h3>Fragerunde</h3><div class="seg">${[3, 5, 8].map(r => `<button class="${o.mins === r ? 'on' : ''}" data-a="oset" data-k="mins" data-v="${r}" ${dis}>${r} Min.</button>`).join('')}</div>
      <p class="hint" style="margin-top:12px">Alle sehen denselben geheimen Ort – nur der Spion nicht. Stellt euch reihum laut Fragen zum Ort („Was hast du dort an?“). Danach stimmt ihr ab, wer der Spion ist. Der Spion gewinnt, wenn er unerkannt bleibt oder den Ort errät.</p></section>`;
  } else if (V.sel === 'schwimmen') {
    opt = `<section class="card opts"><p class="hint">Jeder hat 3 Karten, 3 liegen offen in der Mitte. Wer dran ist, tauscht eine oder alle drei Karten, schiebt oder klopft. Es zählen nur Karten <b>einer Farbe</b> (Ass 11, Bilder 10); drei gleiche sind 30½, drei Asse „Feuer“. Nach dem Klopfen sind alle noch einmal dran – wer am wenigsten hat, verliert eins von 3 Leben. Bei 31 wird sofort aufgedeckt. Ohne Leben „schwimmt“ man noch eine Runde.</p></section>`;
  } else if (V.sel === 'ludo') {
    const o = GAMES.ludo.options(V.opts.ludo), dis = V.host ? '' : 'disabled';
    opt = `<section class="card opts"><h3>Figuren pro Spieler <small>weniger = kürzere Partie</small></h3><div class="seg">${[2, 3, 4].map(r => `<button class="${o.pieces === r ? 'on' : ''}" data-a="oset" data-k="pieces" data-v="${r}" ${dis}>${r}</button>`).join('')}</div>
      <p class="hint" style="margin-top:12px">Mit einer Sechs kommt eine Figur aus dem Haus und du würfelst nochmal. Landest du auf einem Gegner, muss er zurück ins Haus. Wer zuerst alle Figuren einmal um die Runde ins Ziel bringt, gewinnt. Geht auch mit mehreren Spielern an einem Handy.</p></section>`;
  } else if (V.sel === 'quiz') {
    const o = GAMES.quiz.options(V.opts.quiz), dis = V.host ? '' : 'disabled';
    opt = `<section class="card opts"><h3>Runden <small>je Runde ein Thema mit 3 Fragen</small></h3><div class="seg">${[3, 5, 7].map(r => `<button class="${o.rounds === r ? 'on' : ''}" data-a="oset" data-k="rounds" data-v="${r}" ${dis}>${r}</button>`).join('')}</div>
      <h3>Zeit pro Frage</h3><div class="seg">${[10, 15, 20].map(r => `<button class="${o.secs === r ? 'on' : ''}" data-a="oset" data-k="secs" data-v="${r}" ${dis}>${r} s</button>`).join('')}</div>
      <p class="hint" style="margin-top:12px">Reihum sucht jemand eins von drei Themen aus. Dann beantworten alle gleichzeitig drei Fragen – richtig gibt 100 Punkte, wer schnell ist, bekommt bis zu 50 dazu.</p></section>`;
  } else if (V.sel === 'wuerfel') opt = `<section class="card opts"><p class="hint">Reihum würfeln: bis zu 3 Würfe, Würfel antippen zum Behalten, dann ein Feld eintragen. Geht auch mit mehreren Spielern an einem Handy.</p></section>`;
  const ok = n >= g.min && n <= g.max;
  return head(`<button class="code" data-a="share"><small>Raumcode</small><b>${esc(V.code)}</b></button>`, `<button class="ic" data-a="share" aria-label="Einladen">⤴</button>`) + `<div class="scroll">
    <h2>Am Tisch <small>${V.players.length}/${MAXP}</small></h2><section class="pls">${ps}${V.host && V.players.length < MAXP ? `<button class="pl add" data-a="local"><span class="av">＋</span><b>Mitspieler</b><small>an diesem Handy</small></button>` : ''}</section>
    <h2>Spiel</h2><section class="tiles">${tiles}</section>${opt}</div>
    <footer>${V.host ? `<button class="btn big" data-a="start" ${ok ? '' : 'disabled'}>${ok ? g.name + ' starten' : n < g.min ? `Noch ${g.min - n} Spieler nötig` : 'Zu viele Spieler'}</button>${!g.hot && V.players.some(p => p.id !== p.dev) ? '<p class="hint">Mitspieler am selben Handy setzen bei diesem Spiel aus.</p>' : ''}` : `<p class="wait"><span class="dots"></span> Der Gastgeber wählt das Spiel: <b>${g.name}</b></p>`}</footer>`;
}

function endScreen() {
  const G = GAMES[V.gid], rk = G.ranking(V.st), top = rk[0].pts, wins = rk.filter(r => r.pts === top);
  return head(`<div class="ttl">${GAMES[V.gid].name}</div>`) + `<div class="scroll end"><div class="confetti">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 6) * .25}s;--c:var(--p${i % 6})"></i>`).join('')}</div>
    <div class="crown">🏆</div><h1 class="win">${G.title ? esc(G.title(V.st)) : wins.map(r => esc(r.name)).join(' & ') + (wins.length > 1 ? ' gewinnen!' : ' gewinnt!')}</h1>${G.note ? `<p class="hint note">${esc(G.note(V.st))}</p>` : ''}
    <section class="card rank">${rk.map((r, i) => `<div class="rk ${r.pts === top ? 'first' : ''}"><em>${r.pts === top ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1 + '.'}</em>${av(V.st.ps[r.i])}<b>${esc(r.name)}</b><span>${r.txt || r.pts}</span></div>`).join('')}</section></div>
    <footer>${V.host ? `<div class="mrow"><button class="btn ghost" data-a="tolobby">Anderes Spiel</button><button class="btn" data-a="again">Nochmal</button></div>` : `<p class="wait"><span class="dots"></span> Der Gastgeber entscheidet, wie es weitergeht</p>`}</footer>`;
}

const UI = {};
// ---------------------------------------------------------------- Würfelpoker
const PIPS = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
const dieHtml = (v, i, held, roll, can) => `<button class="die ${v ? '' : 'blank'} ${held ? 'held' : ''} ${roll ? 'roll' : ''}" style="--i:${i}" data-v="${v}" data-a="hold" data-i="${i}" ${can ? '' : 'disabled'}>${v ? [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<i class="${PIPS[v].includes(n) ? 'on' : ''}"></i>`).join('') : '<b>?</b>'}${held ? '<u>behalten</u>' : ''}</button>`;
UI.wuerfel = {
  key: () => 'wuerfel',
  render() {
    const st = V.st, cur = st.ps[st.turn], my = V.mine.includes(st.turn), rolled = st.n !== U.n;
    if (rolled) { if (U.n !== undefined && st.rolls) sfx.roll(); U.n = st.n; }
    if (U.turn !== st.turn) { if (U.turn !== undefined && my) sfx.turn(); U.turn = st.turn; U.pick = null; }
    if (!st.rolls) U.pick = null;
    if (st.last && U.lastK !== st.last.pi + st.last.k) { if (U.lastK !== undefined) { st.last.v ? sfx.score(st.last.v >= 25) : sfx.zero(); const big = st.last.v >= 25; fx.later(() => { const c = app.querySelector('td.new'); if (!c) return; if (big) { fx.burst(c, 26); fx.buzz(30); } else if (!st.last.v) fx.shake(c); }); } U.lastK = st.last.pi + st.last.k; }
    const dice = st.dice.map((v, i) => dieHtml(v, i, st.hold[i], rolled && st.rolls && !st.hold[i], my && st.rolls > 0 && st.rolls < 3)).join('');
    const cell = (r, i) => {
      const v = st.sheet[i][r.k];
      if (v !== undefined) return `<td class="f ${st.last && st.last.pi === i && st.last.k === r.k ? 'new' : ''} ${i === st.turn ? 'cur' : ''}">${v}</td>`;
      if (i === st.turn && my && st.rolls) { const p = points(r.k, st.dice); return `<td class="o cur ${U.pick === r.k ? 'pick' : ''} ${p ? '' : 'nil'}" data-a="pick" data-k="${r.k}">${p}</td>`; }
      return `<td class="${i === st.turn ? 'cur' : ''}"></td>`;
    };
    const T = st.sheet.map(totals);
    const rows = ROWS.map((r, ri) => `<tr><th>${r.n}</th>${st.ps.map((_, i) => cell(r, i)).join('')}</tr>` + (ri === UPPER - 1 ? `<tr class="sum"><th>Bonus <small>ab ${BONUS_AT}</small></th>${T.map((t, i) => `<td class="${i === st.turn ? 'cur' : ''}">${t.bonus ? '+' + t.bonus : `<small>${t.up}/${BONUS_AT}</small>`}</td>`).join('')}</tr>` : '')).join('');
    const pk = U.pick && ROWS.find(r => r.k === U.pick);
    return head(`<div class="ttl ${my ? 'me' : ''}">${av(cur, 'sm')} ${my ? (V.mine.length > 1 ? esc(cur.name) + ' ist dran' : 'Du bist dran!') : esc(cur.name) + ' ist dran'}</div>`, `<span class="rc">${esc(V.code)}</span>`) + `
    <section class="felt"><div class="dice">${dice}</div>
      <button class="btn roll" data-a="roll" ${my && st.rolls < 3 ? '' : 'disabled'}>${!my ? 'Warten …' : st.rolls >= 3 ? 'Feld wählen' : st.rolls ? 'Nochmal würfeln' : 'Würfeln'}<span class="pips3">${[0, 1, 2].map(i => `<i class="${i < 3 - st.rolls ? 'on' : ''}"></i>`).join('')}</span></button></section>
    <div class="scroll tight"><table class="sheetT n${st.ps.length}"><thead><tr><th></th>${st.ps.map((p, i) => `<th class="${i === st.turn ? 'cur' : ''}">${av(p, 'sm')}<span>${esc(p.name)}</span></th>`).join('')}</tr></thead><tbody>${rows}
      <tr class="tot"><th>Gesamt</th>${T.map((t, i) => `<td class="${i === st.turn ? 'cur' : ''}" data-f="tot${i}" data-k="${t.all}" data-u="">${t.all}</td>`).join('')}</tr></tbody></table></div>
    <footer>${pk ? `<button class="btn big" data-a="score">${pk.n} eintragen · ${points(pk.k, st.dice)} Punkte</button>` : `<p class="hint">${my ? (st.rolls ? (st.rolls < 3 ? 'Würfel antippen = behalten · helles Feld antippen = eintragen' : 'Tippe ein helles Feld an, um es einzutragen') : 'Du bist an der Reihe – würfle!') : 'Schau zu, was ' + esc(cur.name) + ' macht'}</p>`}</footer>`;
  },
  acts: {
    roll() { rattle(); cmd({ t: 'roll' }); },
    hold(d) { sfx.hold(); cmd({ t: 'hold', i: +d.i }); },
    pick(d) { sfx.tap(); U.pick = U.pick === d.k ? null : d.k; render(); },
    score() { if (U.pick) cmd({ t: 'score', k: U.pick }); }
  }
};

// ---------------------------------------------------------------- Stadt-Land-Fluss
const myPi = () => V.mine.length ? V.mine[0] : -1;
UI.slf = {
  live: () => V.st.phase === 'write',
  key: () => 'slf:' + V.st.phase + ':' + V.st.round + (V.st.phase === 'write' ? '' : ':' + Math.random()),
  render() {
    const st = V.st, pi = myPi();
    if (st.phase === 'write') {
      U.ans = (st.my || st.cats.map(() => '')).slice(); U.said = 0; U.stopSeen = -1;
      const h = head(`<div class="ttl">Runde ${st.round} von ${st.rounds}</div>`, `<span class="timer" id="tm"></span>`) + `<div class="scroll">
        <div class="letterBox"><small>Buchstabe</small><div class="letter" id="lt">?</div></div><div class="prog" id="pg"></div><div class="stopMsg" id="sm"></div>
        ${pi < 0 ? '<p class="hint">Du schaust in dieser Partie zu.</p>' : st.cats.map((c, i) => `<label class="fld row"><span>${esc(c)}</span><input data-c="${i}" maxlength="28" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="${i < st.cats.length - 1 ? 'next' : 'done'}" value="${esc(U.ans[i])}" disabled></label>`).join('')}</div>
        <footer>${pi < 0 ? '' : '<button class="btn big stopB" data-a="stop" id="sb" disabled>Stopp!</button>'}</footer>`;
      setTimeout(() => this.patch(), 0); return h;
    }
    if (U.phase !== 'check') { U.phase = 'check'; sfx.stop(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
    const order = st.ps.map((p, i) => i).sort((a, b) => st.total[b] + st.pts[b] - st.total[a] - st.pts[a]);
    const cards = st.cats.map((c, ci) => `<section class="card chk"><h3>${esc(c)}</h3>${st.ps.map((p, i) => {
      const r = st.res[i][ci], a = st.ans[i][ci], mineV = pi >= 0 && (st.veto[i + ':' + ci] || []).includes(pi), can = pi >= 0 && i !== pi && r.s !== 'leer';
      return `<button class="ar s-${r.s} ${mineV ? 'voted' : ''}" ${can ? `data-a="veto" data-p="${i}" data-c="${ci}"` : 'disabled'}>${av(p, 'sm')}<span class="an">${a ? esc(a) : '—'}</span>${r.v ? `<em class="vt">👎 ${r.v}/${st.need}</em>` : ''}<b class="pt p${r.p}">${r.s === 'falsch' ? 'falscher Buchstabe' : r.p ? '+' + r.p : '0'}</b></button>`;
    }).join('')}</section>`).join('');
    const nOk = st.ok.filter(x => x).length;
    return head(`<div class="ttl">Runde ${st.round} · Buchstabe <b class="lb">${st.letter}</b></div>`) + `<div class="scroll">
      <p class="hint">Gilt eine Antwort nicht? Antippen = Gegenstimme. Ab ${st.need} ${st.need === 1 ? 'Stimme' : 'Stimmen'} ist sie gestrichen.<br>Allein in der Kategorie 20 · einzigartig 10 · doppelt 5</p>${cards}
      <section class="card rank"><h3>Zwischenstand</h3>${order.map(i => `<div class="rk">${av(st.ps[i], 'sm')}<b>${esc(st.ps[i].name)}</b><i>+${st.pts[i]}</i><span>${st.total[i] + st.pts[i]}</span>${st.ok[i] ? '<u>✓</u>' : ''}</div>`).join('')}</section></div>
      <footer>${V.host ? `<button class="btn big" data-a="next">${st.round < st.rounds ? 'Nächste Runde' : 'Zum Endstand'} <small>${nOk}/${st.ps.length} fertig</small></button>` : pi >= 0 && !st.ok[pi] ? `<button class="btn big" data-a="ok">Passt so ✓</button>` : `<p class="wait"><span class="dots"></span> Warte auf die anderen (${nOk}/${st.ps.length})</p>`}</footer>`;
  },
  // Schreibphase: nur einzelne Teile auffrischen, damit Tastatur und Eingaben erhalten bleiben
  patch() {
    const st = V && V.st; if (!st || V.gid !== 'slf' || st.phase !== 'write') return;
    const now = performance.now(); U.until = now + st.left; U.from = now + st.wait; U.phase = 'write';
    const was = U.fill; U.fill = st.fill.slice();
    const pg = $('#pg'); if (pg) pg.innerHTML = st.ps.map((p, i) => `<span class="pp ${st.fill[i] === st.cats.length ? 'full' : ''}">${av(p, 'sm')}<i>${st.fill[i]}/${st.cats.length}</i></span>`).join('');
    if (pg && was) st.fill.forEach((f, i) => { if (f > was[i]) { fx.bump(pg.children[i], f === st.cats.length); if (f === st.cats.length && was[i] < f) fx.burst(pg.children[i], 8); } });
    const sm = $('#sm'); if (sm && st.stop >= 0) { sm.textContent = (st.stop === myPi() ? 'Du hast' : st.ps[st.stop].name + ' hat') + ' Stopp gerufen – letzte Sekunden!'; sm.classList.add('on'); if (U.stopSeen !== st.stop) { U.stopSeen = st.stop; sfx.stop(); fx.banner('STOPP!', 'hot'); fx.flash('bad'); fx.buzz(80); } }
    this.clock();
  },
  clock() {
    const st = V && V.st; if (!st || V.gid !== 'slf' || st.phase !== 'write' || U.until === undefined) return;
    const now = performance.now(), open = now >= U.from, left = Math.max(0, Math.ceil((U.until - now) / 1000)), tm = $('#tm'), lt = $('#lt'), sb = $('#sb');
    if (lt && !open) { const c = Math.ceil((U.from - now) / 1000); if (lt.textContent !== String(c)) { lt.textContent = c; lt.className = 'letter cnt'; sfx.tick(); } }
    if (lt && open && U.spun !== st.round && !fx.off && now - U.from < 1500 && lt.textContent !== st.letter) {   // Buchstabe läuft wie am Glücksrad ein
      U.spun = st.round; lt.className = 'letter spin'; let k = 0;
      const sp = () => { const lt = $('#lt'); if (!lt || V.gid !== 'slf') { U.spinEnd = st.round; return; } if (++k < 9) { lt.className = 'letter spin'; lt.textContent = 'ABDEFGHKLMNPRSTW'[Math.floor(Math.random() * 16)]; sfx.tick(); setTimeout(sp, 45 + k * 9); } else { U.spinEnd = st.round; this.clock(); } };
      sp(); return;
    }
    if (U.spun === st.round && U.spinEnd !== st.round) return;
    if (lt && open && lt.textContent !== st.letter) { lt.textContent = st.letter; lt.className = 'letter pop'; sfx.go(); fx.burst(lt, 16); document.querySelectorAll('.fld.row input').forEach(i => { i.disabled = false; }); const f = $('.fld.row input'); if (f && !Q.get('as')) f.focus(); }
    if (tm) { tm.textContent = open ? left : ''; tm.classList.toggle('hot', open && left <= 10); if (open && left <= 5 && left > 0 && U.said !== left) { U.said = left; sfx.tick(); } }
    if (sb) sb.disabled = !open || U.ans.some(a => !a.trim()) || st.stop >= 0;
  },
  input(el) {
    U.ans[+el.dataset.c] = el.value; clearTimeout(U.deb); el.closest('.fld').classList.toggle('has', !!el.value.trim());
    U.deb = setTimeout(() => cmd({ t: 'ans', a: U.ans }), 180); this.clock();
  },
  acts: {
    stop() { clearTimeout(U.deb); cmd({ t: 'ans', a: U.ans }); cmd({ t: 'stop' }); },
    veto(d) { sfx.tap(); cmd({ t: 'veto', p: +d.p, c: +d.c }); },
    ok() { sfx.tap(); cmd({ t: 'ok' }); },
    next() { sfx.tap(); cmd({ t: 'next' }); }
  }
};
setInterval(() => UI.slf.clock(), 200);

install({ UI, fx, rattle, av, esc, head, modal, sfx, cmd: (c, pi) => cmd(c, pi), myPi, dieHtml, get V() { return V; }, get U() { return U; } });
install3({ UI, fx, av, esc, head, ask, sfx, cmd: (c, pi) => cmd(c, pi), myPi, app, render: () => render(), get V() { return V; }, get U() { return U; } });
install5({ UI, fx, av, esc, head, sfx, cmd: (c, pi) => cmd(c, pi), myPi, app, get V() { return V; }, get U() { return U; } });
install4({ UI, fx, rattle, tumbleAll, turnFx, av, esc, head, ask, sfx, cmd: (c, pi) => cmd(c, pi), myPi, dieHtml, app, render: () => render(), get V() { return V; }, get U() { return U; } });

// ---------------------------------------------------------------- Zeichnen
const cmd = (c, pi) => sess && sess.act({ t: 'cmd', pi: pi !== undefined ? pi : GAMES[V.gid].hot ? V.st.turn : myPi(), c });
function render() {
  let key, html, ui = null;
  if (!sess) { key = 'home' + busy; html = home; }
  else if (!V) { key = 'wait'; html = () => `<div class="busy"><div class="spin"></div><p>Warte auf den Gastgeber …</p></div>`; }
  else if (!V.gid) { key = 'lobby'; html = lobby; }
  else if (V.st.over) { key = 'end' + V.gid; html = endScreen; if (lastKey !== key) sfx.win(); }
  else { ui = UI[V.gid]; key = ui.key(); html = () => ui.render(); }
  if (key === lastKey && ui && ui.patch && ui.live && ui.live()) { ui.patch(); turnFx(); return; }
  if (key === 'home' && lastKey === 'home' && document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const sc = app.querySelector('.scroll'), top = sc && key.split(':')[0] === lastKey.split(':')[0] ? sc.scrollTop : 0;
  const fresh = key.split(':').slice(0, 3).join(':') !== lastKey.split(':').slice(0, 3).join(':');
  const old = fresh ? null : fx.snap(app);
  lastKey = key; app.innerHTML = html(); app.classList.remove('in');
  if (fresh) { void app.offsetWidth; app.classList.add('in'); }
  const s2 = app.querySelector('.scroll'); if (s2 && top) s2.scrollTop = top;
  fx.play(app, old); tumbleAll(); fx.run(); turnFx();
}
// sofortige Rückmeldung auf „Würfeln“: die Würfel (oder der Becher) klappern, bis das Ergebnis da ist
function rattle() { app.querySelectorAll('.die:not(.held),.cup').forEach(d => d.classList.add('shk')); fx.buzz(25); }
// Würfel, die gerade gefallen sind, flackern kurz durch die Augenzahlen
function tumbleAll() { app.querySelectorAll('.die.roll[data-v]').forEach((d, i) => { fx.tumble(d, PIPS, +d.dataset.v, i * 45); d.classList.add('rolled'); }); }
// „Du bist dran“: der Bildschirm leuchtet kurz auf, Android vibriert
let wasTurn = false;
function turnFx() {
  const st = V && V.gid && V.st, tn = !!(st && !st.over && typeof st.turn === 'number' && V.mine.includes(st.turn) && !['show', 'pause', 'reveal'].includes(st.phase));
  if (tn && !wasTurn) { fx.flash('turn'); fx.buzz(18); fx.bump(app.querySelector('.ttl'), true); }
  wasTurn = tn;
}

// ---------------------------------------------------------------- Aktionen
const A = {
  create() { create(null); },
  resume() { create(savedRoom(me.dev)); },
  join() { join($('#cd').value); },
  sound() { sfx.on = !sfx.on; LS.set('sfx', sfx.on ? '1' : '0'); sfx.tap(); lastKey = ''; render(); },
  async exit() {
    if (sess && sess.isHost && V && V.gid && !V.st.over) {
      const r = await modal(`<h3>Spiel beenden?</h3><p>Der Spielstand dieser Partie geht verloren.</p><div class="mcol"><button class="btn" data-m="lobby">Zurück zur Spielauswahl</button><button class="btn warn" data-m="close">Raum schließen</button><button class="btn ghost" data-m="">Weiterspielen</button></div>`);
      if (r === 'lobby') sess.act({ t: 'quit' }); else if (r === 'close') leave();
    } else if (await ask(sess && sess.isHost ? 'Raum schließen?' : 'Raum verlassen?', sess && sess.isHost ? 'Alle Mitspieler werden getrennt.' : '', sess && sess.isHost ? 'Schließen' : 'Verlassen')) leave();
  },
  async share() {
    const url = location.origin + location.pathname + '?r=' + V.code, text = `Komm in die Tischrunde! Raumcode ${V.code}`;
    try { if (navigator.share) { await navigator.share({ title: 'Tischrunde', text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); toast('Einladung kopiert'); } catch { toast('Raumcode: ' + V.code); }
  },
  sel(d) { sfx.tap(); sess.act({ t: 'sel', g: d.g }); },
  cat(d) { const o = GAMES.slf.options(V.opts.slf), at = o.cats.indexOf(d.c); if (at < 0) { if (o.cats.length >= 8) return toast('Höchstens 8 Kategorien'); o.cats.push(d.c); } else { if (o.cats.length <= 3) return toast('Mindestens 3 Kategorien'); o.cats.splice(at, 1); } o.cats.sort((a, b) => POOL.indexOf(a) - POOL.indexOf(b)); sfx.tap(); sess.act({ t: 'opt', g: 'slf', o }); },
  oset(d) { const g = V.sel, o = GAMES[g].options(V.opts[g]); o[d.k] = +d.v; sfx.tap(); sess.act({ t: 'opt', g, o }); },
  async local() { const n = await modal(`<h3>Mitspieler an diesem Handy</h3><p>Für Spiele, bei denen das Handy herumgereicht wird.</p><input maxlength="12" autocapitalize="words" autocomplete="off" placeholder="Name"><div class="mrow"><button class="btn ghost" data-m="">Abbrechen</button><button class="btn" data-m="ok">Hinzufügen</button></div>`); if (n) sess.act({ t: 'local', name: n }); },
  kick(d) { sess.act({ t: 'kick', id: d.id }); },
  start() { sfx.go(); sess.act({ t: 'start' }); },
  tolobby() { sess.act({ t: 'quit' }); },
  again() { sess.act({ t: 'quit' }); sess.act({ t: 'start' }); }
};
// jede Berührung eines Knopfs zeigt sofort einen Ring unter dem Finger
app.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a],[data-m]'); if (b && !b.disabled) fx.ring(e.clientX, e.clientY); }, { passive: true });
app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  sfx.wake();
  const ga = V && V.gid && UI[V.gid].acts[b.dataset.a];
  (ga || A[b.dataset.a] || (() => { }))(b.dataset);
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'nm') { me.name = t.value.trim().slice(0, 12); LS.set('name', me.name); }
  else if (t.id === 'cd') { t.value = t.value.replace(/\D/g, '').slice(0, 4); }
  else if (t.dataset.c !== undefined && V && V.gid === 'slf') UI.slf.input(t);
});
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  if (e.target.dataset.enter) { e.preventDefault(); const ga = V && V.gid && UI[V.gid].acts[e.target.dataset.enter]; if (ga) ga({}); return; }
  if (e.target.id === 'cd') { e.target.blur(); A.join(); return; }
  const all = [...app.querySelectorAll('input:not([disabled])')], i = all.indexOf(e.target);
  if (i >= 0 && i < all.length - 1) all[i + 1].focus(); else e.target.blur();
});

// iPhone-Tastatur: die App schrumpft auf den sichtbaren Bereich, damit Eingabefeld und Knöpfe über der Tastatur bleiben
const vv = window.visualViewport;
if (vv) { const fitV = () => { const r = document.documentElement.style; r.setProperty('--vh', vv.height + 'px'); r.setProperty('--vt', vv.offsetTop + 'px'); }; vv.addEventListener('resize', fitV); vv.addEventListener('scroll', fitV); fitV(); }

render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
window.TR = { fx, get sess() { return sess; }, get V() { return V; }, get U() { return U; }, me, render, GAMES, VERSION };

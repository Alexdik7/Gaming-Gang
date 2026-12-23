// Krautkiez – Start, Eingabe, HUD, Handy. Die Regeln stehen in sim.js.
import { Sim, person, prod, fmtTime } from './sim.js';
import { View } from './view.js';
import { shopPic } from './shopart.js';
import { thumb, tick as thumbTick, warm } from './thumbs.js';
import { loadPeople } from './people.js';
import { Music } from './music.js';
import { NORTH, ALLEYS, STOPS, PLACES, TRAITS, SCOUT, TURFS, GEAR, GANG, HIDEOUTS, SPECS, TEAM, PLAZA, WOODS, BEACH, FERTS, ISLE, FAIR } from './data.js';
import { BAL, MIX, CREW, EVENTS, QUESTS, STRAINS, RANKS, SHOP, PEOPLE, SPOTS, ROOM, ROOM2, STREET, PARK, POND, HARBOR, PAL, GARDEN } from './data.js';

const $ = (id) => document.getElementById(id);
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const KEY = 'kk.save';
const VERSION = '6.0.0';
$('ver').textContent = 'v' + VERSION;
let bagOpen = false, bagStill = 0;

let save = null;
try { save = JSON.parse(localStorage.getItem(KEY)); } catch {}
let sim = new Sim(save);
try { await loadPeople(); } catch {}   // ohne Modell zeichnet view.js einfache Figuren
const view = new View($('game'), sim);
let brA = null, brB = null, brT = 'mix';
let running = false, phoneOpen = false, tab = 'home', music = null, modal = false;
let musicOn = localStorage.getItem('kk.music') !== '0';

// ---------- Ton ----------
let ac = null;
function beep(f, d = 0.08, type = 'triangle', vol = 0.12, slide = 0) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  f *= 0.97 + Math.random() * 0.06;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
}
const siren = () => [0, 1, 2, 3].forEach((i) => setTimeout(() => beep(i % 2 ? 620 : 820, 0.2, 'square', 0.06), i * 210));
const SFX = {
  done: () => beep(520, 0.07), plant: () => beep(300, 0.12, 'sine', 0.15, 1.6), water: () => beep(900, 0.18, 'sine', 0.08, 0.5),
  cash: () => { beep(880, 0.08, 'square', 0.07); setTimeout(() => beep(1320, 0.14, 'square', 0.07), 80); },
  msg: () => { beep(700, 0.06, 'sine'); setTimeout(() => beep(940, 0.09, 'sine'), 90); },
  no: () => beep(180, 0.12, 'sawtooth', 0.06), rank: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle', 0.12), i * 110)),
};

// Klangkulisse: Vögel, Grillen, Möwen, Schritte, Regen- und Hafenrauschen
let noiseG = null; const ambT = { bird: 2, cricket: 1, step: 0, gull: 4 };
function ambience(dt) {
  if (!ac) return;
  if (!noiseG) {
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = b; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100;
    noiseG = ac.createGain(); noiseG.gain.value = 0; src.connect(f).connect(noiseG).connect(ac.destination); src.start();
  }
  const s = sim.s, p = sim.p, h = s.t / 60, day = h > 6 && h < 20.5, rain = s.event === 'regen', out = sim.outside, harb = p.x > 21;
  const tgt = (rain ? (out ? 0.05 : 0.02) : 0) + (harb ? 0.014 + Math.sin(performance.now() / 1400) * 0.008 : 0);
  noiseG.gain.setTargetAtTime(running && !document.hidden ? tgt : 0, ac.currentTime, 0.4);
  if (view.amb.honk) { view.amb.honk = false; if (running && out && !harb) { beep(420, 0.16, 'square', 0.03); setTimeout(() => beep(420, 0.22, 'square', 0.03), 210); } }
  if (!running || phoneOpen || modal) return;
  if (day && !rain && (ambT.bird -= dt) < 0) { ambT.bird = 2.5 + Math.random() * 6; const f = 2300 + Math.random() * 1400, v = out ? 0.022 : 0.008, n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) setTimeout(() => beep(f * (1 + i * 0.06), 0.07, 'sine', v, 1.25), i * 110); }
  if (!day && (ambT.cricket -= dt) < 0) { ambT.cricket = 0.9 + Math.random() * 1.6; for (let i = 0; i < 4; i++) setTimeout(() => beep(4300, 0.03, 'sine', out ? 0.012 : 0.004), i * 55); }
  if (harb && day && (ambT.gull -= dt) < 0) { ambT.gull = 5 + Math.random() * 8; beep(1500, 0.28, 'sawtooth', 0.012, 0.62); setTimeout(() => beep(1400, 0.3, 'sawtooth', 0.01, 0.6), 330); }
  if (p.moving && !(s.ups.bike && out) && (ambT.step -= dt) < 0) { ambT.step = 0.3; beep(out ? 110 : 190, 0.035, 'triangle', 0.03, 0.6); }
}

// ---------- Eingabe ----------
const inp = { x: 0, z: 0, id: null, ox: 0, oy: 0, hold: false };
const keys = new Set();
const stick = $('stick'), canvas = $('game');
canvas.addEventListener('pointerdown', (e) => {
  if (inp.id !== null) return;
  inp.t0 = performance.now(); inp.far = 0;
  inp.id = e.pointerId; inp.ox = e.clientX; inp.oy = e.clientY;
  canvas.setPointerCapture(e.pointerId);
  stick.style.display = 'block'; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px';
  stick.firstElementChild.style.transform = '';
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== inp.id) return;
  let dx = e.clientX - inp.ox, dy = e.clientY - inp.oy;
  const l = Math.hypot(dx, dy), m = 46;
  inp.far = Math.max(inp.far, l); if (inp.far < 9) return;   // noch ein Tippen
  if (l > m) { dx *= m / l; dy *= m / l; }
  inp.x = dx / m; inp.z = dy / m;
  stick.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
});
const up = (e) => { if (e.pointerId === inp.id) { inp.id = null; inp.x = inp.z = 0; stick.style.display = 'none'; } };
canvas.addEventListener('pointerup', (e) => { if (e.pointerId === inp.id && inp.far < 9 && performance.now() - inp.t0 < 300) tapWalk(e.clientX, e.clientY); });
// v6.0: Antippen = hinlaufen (mit Wegsuche); ein angetippter Gegenstand oder wartender Kunde wird bei Ankunft gleich benutzt
let walkTo = null; const AUTO = new Set(['plant', 'water', 'harvest', 'pack', 'mix', 'fill', 'deal', 'pest', 'sit', 'punch']);
function tapWalk(px, py) {
  if (!running || phoneOpen || modal || sim.busy) return;
  const [x, z] = view.ground(px, py), p = sim.p, solid = !sim.clear(x, z, x, z), who = sim.s.orders.some((o) => o.st === 'on' && Math.hypot(SPOTS[o.spot][0] - x, SPOTS[o.spot][1] - z) < 1.3), path = sim.clear(p.x, p.z, x, z) ? [[x, z]] : sim.route(p.x, p.z, x, z);
  if (!path) return; if (!solid && path.length) path.push([x, z]);
  walkTo = { path, use: solid || who, best: 1e9, stuck: 0 }; if (!path.length) return arrive(); view.tapMark(path[path.length - 1]); beep(720, 0.03, 'sine', 0.05);
}
function arrive() { const u = walkTo?.use; walkTo = null; view.tapMark(null); if (u) { const a = sim.action(); if (a?.ok && AUTO.has(a.do)) sim.act(); } }
function autoWalk(dt) {
  const p = sim.p, w = walkTo.path[0]; if (!w) { arrive(); return [0, 0]; }
  const dx = w[0] - p.x, dz = w[1] - p.z, d = Math.hypot(dx, dz);
  if (d < 0.16) { walkTo.path.shift(); walkTo.best = 1e9; walkTo.stuck = 0; return autoWalk(dt); }
  if (d < walkTo.best - 0.01) { walkTo.best = d; walkTo.stuck = 0; } else if ((walkTo.stuck += dt) > 0.5) { arrive(); return [0, 0]; }
  const last = walkTo.path.length === 1 ? Math.min(1, Math.max(0.35, d * 1.6)) : 1; return [dx / d * last, dz / d * last];
}
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
addEventListener('keydown', (e) => { keys.add(e.code); if ((e.code === 'Space' || e.code === 'KeyE') && running && !phoneOpen && !modal && !e.repeat) sim.act(); });
addEventListener('keyup', (e) => keys.delete(e.code));
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest('.phBody, .rep')) e.preventDefault(); }, { passive: false });

const act = $('act');
act.addEventListener('pointerdown', (e) => { e.preventDefault(); inp.hold = true; sim.act(); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) act.addEventListener(ev, () => (inp.hold = false));

// ---------- Anzeigen ----------
function toast(html, big) {
  const d = document.createElement('div'); d.className = 'toast' + (big ? ' big' : ''); d.innerHTML = html;
  const box = $('toasts'); box.appendChild(d);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => d.remove(), 3600);
}
function floater(x, y, z, text, cls = '') {
  const p = view.project(x, y, z), d = document.createElement('div');
  d.className = 'fl ' + cls; d.textContent = text; d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
  $('float').appendChild(d); setTimeout(() => d.remove(), 1250);
}
const stars = (q) => '★'.repeat(Math.max(1, Math.round(q * 5))).padEnd(5, '☆');

function events() {
  for (const e of sim.ev.splice(0)) {
    const p = sim.p;
    view.on(e);
    if (e.t === 'ride') rideMenu(e.from);
    else if (e.t === 'arrive') { const q = STOPS.find((x) => x.id === e.id); toast(`${q.icon} <b>${q.name}</b>`); persist(); }
    else if (e.t === 'coffee') { SFX.done(); toast('☕ Wach! Du bist eine Weile <b>schneller unterwegs</b>.'); floater(p.x, 2.4, p.z, 'Mmh!', 'g'); }
    else if (e.t === 'whole') { SFX.cash(); floater(p.x, 2.6, p.z, `+${e.pay} €`, 'g'); toast(`Ben nimmt ${e.n} g ${e.name} für <b>${e.pay} €</b>`); }
    else if (e.t === 'dance') { SFX.rank(); toast(e.who.length ? `🪩 Starke Nacht! ${e.who.map((w) => person(w).name).join(', ')} ${e.who.length > 1 ? 'mögen' : 'mag'} dich mehr (+${BAL.club.rel} ♥)` : '🪩 Starke Nacht!', true); }
    else if (e.t === 'place') { SFX.rank(); toast(`${e.q.icon} Neuer Ort entdeckt: <b>${e.q.name}</b><br>+${e.q.pay} € · ${e.n} von ${PLACES.length} Orten`, true); }
    else if (e.t === 'start') beep(380, 0.04, 'sine', 0.05);
    else if (e.t === 'done') (SFX[e.do] || SFX.done)();
    else if (e.t === 'no') { toast(e.text); SFX.no(); }
    else if (e.t === 'msg') { SFX.msg(); if (!phoneOpen) toast(`<b>${person(e.who).name}:</b> ${e.text}`); }
    else if (e.t === 'help') setTimeout(() => toast('🌱 Oma Else hat dir <b>3 Samen und Tütchen</b> vor die Tür gelegt. Kopf hoch!', true), 900);
    else if (e.t === 'wage') toast(`Lohn gezahlt: <b>−${e.wage} €</b>`);
    else if (e.t === 'crew') { SFX.rank(); toast(`${CREW[e.k].name} ist jetzt <b>${TEAM[e.k][e.lvl].title}</b>: ${TEAM[e.k][e.lvl].text}`, true); }
    else if (e.t === 'breed') { SFX.rank(); toast(`Neue Sorte: <b>${STRAINS[e.k].name}</b> – nur bei dir zu haben!`, true); }
    else if (e.t === 'hire') toast(`<b>${CREW[e.k].name}</b> ist jetzt im Team!`, true);
    else if (e.t === 'cash') { SFX.cash(); if (!e.runner) { const k = sim.streak(e.amt); if (k.bonus) { toast(`🔥 Serie ×${k.n}: <b>+${k.bonus} €</b> Bonus`); setTimeout(() => floater(e.x, 3.5, e.z, `Serie ×${k.n}`, 'g'), 700); } } if (!e.runner) setTimeout(() => floater(e.x, 2.9, e.z, e.fav ? '„Genau meine Mischung!“' : e.q > 0.85 ? '„Top Qualität!“' : e.q > 0.55 ? '„Passt, danke.“' : '„Naja … geht so.“', 's'), 350); if (e.runner) toast(`${e.runner === 'pal' ? PAL.name : CREW.runner.name} hat an ${person(e.who).name} geliefert: <b>+${e.amt} €</b>`); floater(e.x, 2.2, e.z, '+' + e.amt + ' €' + (e.fav ? ' ♥' : ''), 'g'); $('hMoney').classList.remove('pop'); void $('hMoney').offsetWidth; $('hMoney').classList.add('pop'); }
    else if (e.t === 'harvest') floater(p.x, 2.2, p.z, `+${e.n} g ${stars(e.q)}`);
    else if (e.t === 'pal' && e.txt) toast(e.txt);
    else if (e.t === 'gang') { const T = TURFS.find((t) => t.id === (e.raid || e.win || e.hit || e.lost || e.claim || e.guard || e.arm || e.punch || e.fight || e.go || e.back || e.spec));
      if (e.raid) { SFX.alarm ? SFX.alarm() : beep(220, 0.3, 'square'); toast(e.boss ? `💀 <b>${GANG.boss.name} kommt nach ${T.name}!</b> Stärke ${e.pw} – lauf hin und schlag zu.` : `⚠️ <b>Angriff auf ${T.icon} ${T.name}!</b> Stärke ${e.pw} – in ${GANG.warn} s sind sie da. Handy → Team`, true); }
      else if (e.win && e.boss) { SFX.rank(); setTimeout(() => SFX.rank(), 350); toast(`👑 <b>${GANG.boss.name} ist besiegt!</b> Die Stadt gehört dir · +${e.loot} €<br>Reviere bringen ab jetzt 50 % mehr.`, true); }
      else if (e.win) { SFX.rank(); toast(`🛡️ <b>${T.name} verteidigt!</b> ${e.def} gegen ${e.pw} · +${e.loot} € Beute${e.up?.length ? `<br>⭐ ${e.up.join(', ')} steig${e.up.length > 1 ? 'en' : 't'} auf` : ''}`, true); }
      else if (e.hit) toast(`💥 <b>${T.name}:</b> ${e.def} gegen ${e.pw} – ${e.who ? e.who + ' fällt aus' : 'eure Sani flickt alle zusammen'}, ${e.take} € weg.`, true);
      else if (e.lost) toast(`🏳️ <b>${T.name} verloren!</b> Niemand hat es verteidigt.`, true);
      else if (e.punch) beep(140, 0.09, 'square');
      else if (e.spec) { SFX.cash(); toast(`${SPECS[e.k].icon} <b>${SPECS[e.k].name}</b> arbeitet jetzt in ${T.name}: ${SPECS[e.k].desc}`); }
      else if (e.go) toast(`⚔️ Die Crew von ${T.name} zieht los: <b>${e.name}</b>`, true);
      else if (e.back) { SFX.rank(); toast(`💰 <b>${e.name} geplündert!</b> +${e.loot} € Beute${e.up?.length ? `<br>⭐ ${e.up.join(', ')} steig${e.up.length > 1 ? 'en' : 't'} auf` : ''}`, true); }
      else if (e.fight) toast(`👊 <b>Sie sind da!</b> ${sim.turfHere(e.fight) ? 'Hau drauf – jeder Treffer zählt +1.' : `Lauf zu ${T.icon} ${T.name} und hilf mit.`}`, true);
      else if (e.claim) { SFX.rank(); toast(`${T.icon} <b>${T.name} gehört jetzt dir.</b> Stell Aufpasser hin, bevor die Bande kommt.`, true); }
      else { SFX.cash(); if (e.guard) toast(`🧍 <b>${e.who}</b> passt jetzt auf ${T.icon} ${T.name} auf.`); } }
    else if (e.t === 'scout') { if (e.warn) { beep(660, 0.07, 'sine'); setTimeout(() => beep(660, 0.07, 'sine'), 130); } else SFX.rank(); toast(e.warn ? `👀 <b>${SCOUT.name}</b>: „Streife in der Nähe!“` : e.ask ? `<b>${SCOUT.name}</b> will für dich Schmiere stehen – schau im Handy unter Team` : e.join ? `<b>${SCOUT.name}</b> passt jetzt auf. Der Verdacht steigt langsamer.` : `${SCOUT.name} ist jetzt <b>${SCOUT.lv[e.lvl].title}</b>: ${SCOUT.lv[e.lvl].text}`, true); }
    else if (e.t === 'pal') { SFX.rank(); toast(e.ask ? `<b>${PAL.name}</b> will für dich laufen – schau im Handy unter Team` : e.join ? `<b>${PAL.name}</b> läuft jetzt für dich. Kein Lohn – nur Vertrauen.` : `${PAL.name} ist jetzt <b>${PAL.lv[e.lvl].title}</b>: ${PAL.lv[e.lvl].text}`, true); }
    else if (e.t === 'booth') { if (e.start) booth(); }
    else if (e.t === 'contact') toast(`Neuer Kontakt: <b>${person(e.who).name}</b>`, true);
    else if (e.t === 'rank') { SFX.rank(); toast(`Rang ${e.rank}: <b>${e.name}</b>` + (e.news.length ? `<br>Neu im Shop: ${e.news.join(', ')}` : ''), true); }
    else if (e.t === 'day') { modal = true; persist(); document.body.classList.add('sleep'); beep(330, 0.5, 'sine', 0.06, 0.5); setTimeout(() => { report(e); document.body.classList.remove('sleep'); }, 700); }
    else if (e.t === 'warn') toast('👁 Die Streife beobachtet dich – raus aus dem Sichtkegel!');
    else if (e.t === 'alarm') { toast('🚨 <b>Polizei!</b> Lauf nach Hause oder häng sie ab!', true); siren(); }
    else if (e.t === 'bust') { toast(`Erwischt! ${e.lost ? e.lost + ' Tütchen weg, ' : ''}<b>${e.fine} € Strafe</b>`, true); SFX.no(); }
    else if (e.t === 'escape') { toast('Entkommen! Die Streife hat dich verloren.', true); SFX.done(); }
    else if (e.t === 'pest') { toast('🐛 Schädlinge an einer Pflanze – schnell entfernen!'); SFX.no(); }
    else if (e.t === 'friend') { SFX.rank(); toast(`<b>${person(e.who).name}</b> ist jetzt ein Freund:<br>${person(e.who).perkText}`, true); }
    else if (e.t === 'gift') { SFX.done(); toast(`${person(e.who).name} freut sich über ${prod(e.k).name} ♥`); }
    else if (e.t === 'quest') { SFX.rank(); toast(`Ziel geschafft: <b>${e.text}</b><br>Belohnung: ${rwText(e.rw)}` + (e.last ? '<br>👑 Du bist der Krautbaron!' : ''), true); if (e.last) { persist(); setTimeout(finale, 900); } }
    else if (e.t === 'haggle') { if (e.ok) { SFX.cash(); toast(`${person(e.who).name} zahlt <b>${e.pay} €</b>. Gut verhandelt!`); } else SFX.no(); }
    else if (e.t === 'thug') { toast('⚓ <b>Die Hafenbande!</b> Raus aus dem Hafen, sonst ist die Ware weg!', true); siren(); }
    else if (e.t === 'rob') { toast(`Ausgeraubt: <b>${e.lost} Tütchen</b> weg, Einfluss sinkt.`, true); SFX.no(); }
    else if (e.t === 'thugLost') toast('Die Bande hat aufgegeben.');
    else if (e.t === 'turf') { SFX.rank(); toast('⚓ <b>Der Hafen gehört dir!</b> Die Bande ist weg, Hafenkunden zahlen 15 % mehr.', true); }
    else if (e.t === 'ripe') beep(1040, 0.1, 'sine', 0.06);
    if (phoneOpen) renderPhone();
  }
}

let invKey = '';
const ICON = { booth: '🎯', plant: '🌱', water: '💧', harvest: '✂️', pack: '📦', mix: '🧪', fill: '🚰', ride: '🚋', coffee: '☕', whole: '⚖️', dance: '🪩', sit: '🪑', deal: '🤝', sample: '🎁', sleep: '😴', pest: '🐛', fert: '🧴', punch: '👊' };
let shownM = null, lastM = null, actLabel = '';
// Minikarte: Kiez von oben, eigener Punkt, wartende Kunden, Streife und Bande
let guideNow = null;
const mini = $('mini'), mc = mini.getContext('2d'); let miniN = 0;
mini.addEventListener('click', () => { mini.classList.toggle('big'); beep(600, 0.04); });
function drawMini() { drawMap(mc, mini.width, mini.height, 1); }
function drawMap(mc, W, H, u) {
  const s = sim.s, k = W / 123, X = (x) => (x + 75) * k, Z = (z) => (z + 24) * (H / 77);
  const R = (c, x0, z0, x1, z1) => { mc.fillStyle = c; mc.fillRect(X(x0), Z(z0), (x1 - x0) * k, Z(z1) - Z(z0)); };
  const dot = (x, z, c, r = 5, ring = '#14181c') => { mc.beginPath(); mc.arc(X(x), Z(z), r * u, 0, 7); mc.fillStyle = c; mc.fill(); mc.lineWidth = 2; mc.strokeStyle = ring; mc.stroke(); };
  R('#6fa85c', -75, -24, 48, 53);
  R('#77787c', -75, -13.6, 48, -10.4); R('#cfc8b8', -27, -10.4, 23, -8.5); R('#cfc8b8', -27, -16.4, 23, -13.6); R('#8f6f5a', -75, -6, 26, 0); for (const [x, h] of ALLEYS) R('#cfc8b8', x - h, -8.5, x + h, 0.2);
  R('#8f6f5a', -27, -24, 23, -16.4); R('#d8b878', NORTH.hall[0], -22.6, NORTH.hall[1], -16.4); R('#8fb8a8', NORTH.cafe[0], -22.6, NORTH.cafe[1], -16.4); R('#6a4a8a', NORTH.club[0], -22.6, NORTH.club[1], -16.4); R('#d8cfbb', NORTH.plaza[0], -24, NORTH.plaza[1], -16.4); R('#2f7fb8', -75, BEACH.z1 + 1, 48, 53); R('#e8d6a0', BEACH.x0, BEACH.z0, BEACH.x1, BEACH.z1 + 1); R('#b08a5a', BEACH.prom[0], BEACH.prom[1], BEACH.prom[2], BEACH.prom[3]); R('#e8d6a0', BEACH.prom[0], BEACH.prom[3], BEACH.x0, BEACH.z1 + 1); R('#9a7648', BEACH.pier[0], BEACH.pier[1], BEACH.pier[2], BEACH.pier[3]); R('#e8d6a0', ISLE.x0 - 0.8, ISLE.z0, ISLE.x1 + 0.8, ISLE.z1 + 0.8); R('#2f7fb8', 22, 21, 48, BEACH.z1 + 1); R('#2f7fb8', 47, -6.5, 48, 21); R('#9a7648', FAIR.x0, 20, FAIR.x1, FAIR.z1); R('#d9c9a0', -1.3, 19, 1.3, BEACH.z0); R('#a59f93', -75, -6.5, 47, 0); R('#b9b4a8', -75, 0, 26, STREET.z1); R('#4a4d55', -75, STREET.roadZ0, 26, STREET.roadZ1);
  R('#d8cfbb', PLAZA.x0, STREET.z1, PLAZA.x1, PLAZA.z1); R('#4f8a48', WOODS.x0, STREET.z1, WOODS.x1, WOODS.z1);
  for (const c of [PLAZA.fountain, WOODS.lake]) { mc.beginPath(); mc.ellipse(X(c[0]), Z(c[1]), c[2] * k, c[2] * (H / 77), 0, 0, 7); mc.fillStyle = '#4f9fd8'; mc.fill(); }
  R('#8fca72', PARK.x0, PARK.z0, PARK.x1, PARK.z1); R('#d9c9a0', -1.3, STREET.z1, 1.3, 19); R('#d9c9a0', -14, 12.2, 14, 13.4); R('#d9c9a0', -14, 19.6, 14, 20.9);
  R(s.ups.garden ? '#9a7f55' : '#7fb568', GARDEN.x0, GARDEN.z0, GARDEN.x1, GARDEN.z1);
  mc.beginPath(); mc.arc(X(POND[0]), Z(POND[1]), POND[2] * k, 0, 7); mc.fillStyle = '#4f9fd8'; mc.fill();
  R('#2f7fb8', HARBOR.x0 - 1, HARBOR.z1 + 0.8, 48, 53); R('#8d9299', HARBOR.x0, -0.2, HARBOR.x1 + 0.8, HARBOR.z1 + 0.8); R('#2f7fb8', HARBOR.x1 + 0.8, -24, 48, 53);
  R('#f2d9a0', ROOM.x0, ROOM.z0, s.ups.room2 ? ROOM2.x1 : ROOM.x1, ROOM.z1); mc.strokeStyle = '#14181c'; mc.lineWidth = 2; mc.strokeRect(X(ROOM.x0), Z(ROOM.z0), ((s.ups.room2 ? ROOM2.x1 : ROOM.x1) - ROOM.x0) * k, Z(ROOM.z1) - Z(ROOM.z0));
  for (const it of SHOP) if (it.kind === 'biz' && s.ups[it.id]) dot(it.x, -1, hex(it.col), 4);
  for (const t of sim.thugs) if (t.on) dot(t.x, t.z, '#c23bd0', 4);
  for (const T of TURFS) if (sim.owns(T.id)) { const r = s.gang.raid?.id === T.id; dot(T.at[0], T.at[1], r && Math.floor(performance.now() / 300) % 2 ? '#ff3b30' : '#2f9e5b', r ? 6 : 4); }
  for (const c of sim.cops) dot(c.x, c.z, c.mode === 'chase' ? '#ff3b30' : '#3b6ae0', 4);
  const pulse = 1 + Math.sin(performance.now() / 180) * 0.25;
  for (const o of s.orders) if (o.st === 'on') dot(SPOTS[o.spot][0], SPOTS[o.spot][1], '#39c16c', 5 * pulse, '#fff');
  if (s.pal) { dot(sim.cw.pal.x, sim.cw.pal.z, '#14181c', 5.5); dot(sim.cw.pal.x, sim.cw.pal.z, '#f2c14e', 4); }
  if (guideNow) { mc.beginPath(); mc.arc(X(guideNow.x), Z(guideNow.z), 8 * u * pulse, 0, 7); mc.lineWidth = 3 * u; mc.strokeStyle = '#ffd23f'; mc.stroke(); }
  if (u > 1.2) { mc.textAlign = 'center'; mc.textBaseline = 'middle'; mc.font = `${15 * u}px system-ui`; for (const q of PLACES) { const b = q.box, seen = s.vis?.[q.id]; mc.globalAlpha = seen ? 1 : 0.55; mc.fillText(seen ? q.icon : '❔', X((b[0] + b[2]) / 2), Z((b[1] + b[3]) / 2)); } mc.globalAlpha = 1; for (const q of STOPS) dot(q.at[0], q.at[1], '#1f7a45', 3.6, '#f2c14e'); }
  dot(sim.p.x, sim.p.z, '#fff', 5.5);
}
// Kiezbahn: Haltestelle wählen
function rideMenu(from) {
  modal = true; const s = sim.s, sh = (on) => { $('report').hidden = !on; modal = on; last = performance.now(); };
  $('repBody').innerHTML = `<h2>🚋 Kiezbahn</h2><p class="sub">Fahrt ${BAL.ride.fee} € · dauert ${BAL.ride.min} Minuten</p><div class="stops">${STOPS.map((q) => `<button data-go="${q.id}" ${q.id === from || s.money < BAL.ride.fee ? 'disabled' : ''}><i>${q.icon}</i>${q.name}<small>${q.id === from ? 'Du bist hier' : ''}</small></button>`).join('')}</div><button class="btn no" id="repOk">Hier bleiben</button>`;
  sh(true); $('repOk').addEventListener('click', () => sh(false));
  $('repBody').querySelector('.stops').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b || b.disabled) return; $('report').hidden = true; const f = $('fade').firstElementChild, old = f.textContent; f.textContent = '🚋 …'; document.body.classList.add('sleep'); beep(520, 0.25, 'sine', 0.08); setTimeout(() => beep(660, 0.35, 'sine', 0.08), 200);
    setTimeout(() => { if (!sim.travel(b.dataset.go)) toast('Gerade fährt keine Bahn für dich.'); view.snap = true; sh(false); events(); document.body.classList.remove('sleep'); setTimeout(() => (f.textContent = old), 600); }, 650); });
}
let pin = null;
let isNight = null;
function hud() {
  const s = sim.s;
  if (miniN++ % 5 === 0) drawMini();
  const hm = $('hMoney');
  if (shownM === null) shownM = s.money;
  if (lastM !== s.money) { if (lastM !== null) { hm.classList.remove('pop', 'neg'); void hm.offsetWidth; hm.classList.add('pop'); if (s.money < lastM) hm.classList.add('neg'); } lastM = s.money; }
  if (shownM !== s.money) { const d = s.money - shownM; shownM = Math.abs(d) <= 1 ? s.money : Math.round(shownM + Math.sign(d) * Math.max(1, Math.abs(d) * 0.16)); }
  hm.textContent = shownM.toLocaleString('de-DE') + ' €';
  $('hTime').textContent = `Tag ${s.day} · ${fmtTime(s.t)}`;
  { const hh = (s.t / 60) % 24, n = hh < 6 || hh >= 21; if (n !== isNight) { if (isNight !== null) toast(n ? '🌙 Es wird Nacht – die Laternen gehen an' : '☀️ Guten Morgen, Kiez!'); document.body.classList.toggle('night', isNight = n); } }
  const r = sim.rank, a = RANKS[r - 1].xp, b = RANKS[r]?.xp;
  $('hRank').textContent = 'Rang ' + r;
  $('hXp').style.width = (b ? (s.xp - a) / (b - a) * 100 : 100) + '%';
  $('goal').textContent = sim.goal();
  { if (pin && Math.hypot(pin.x - sim.p.x, pin.z - sim.p.z) < 3) pin = null; const gd = running ? pin || sim.guide() : null, w = $('way'); view.guide = gd; guideNow = gd;
    if (gd) { const m = Math.round(Math.hypot(gd.x - sim.p.x, gd.z - sim.p.z)); w.style.display = ''; const tx = `🧭 ${gd.text}${m > 2 ? ' · ' + m + ' m' : ''}`; if (w.textContent !== tx) w.textContent = tx; } else w.style.display = 'none'; }
  const badge = $('badge'), n = s.orders.filter((o) => o.st === 'offer').length;
  badge.textContent = n || ''; badge.classList.toggle('on', n > 0);
  const ev = $('hEvent'), E = EVENTS[s.event];
  ev.style.display = E ? 'block' : 'none'; if (E) ev.textContent = E.icon + ' ' + E.name;
  const tf = $('hTurf'), inH = sim.p.x > 21;
  tf.style.display = inH || sim.rob ? 'block' : 'none'; if (inH) tf.textContent = s.turf >= 100 ? '⚓ Dein Hafen' : `⚓ Einfluss ${s.turf} %`;
  document.body.classList.toggle('rob', !!sim.rob);
  const heat = $('hHeat');
  heat.style.display = sim.heat > 1 || sim.chase ? 'flex' : 'none';
  heat.classList.toggle('chase', !!sim.chase);
  $('hHeatB').style.width = sim.heat + '%';
  document.body.classList.toggle('chase', !!sim.chase);
  // Inventar
  const chips = [];
  for (const k in STRAINS) if (s.seeds[k] > 0) chips.push(`<button class="chip${sim.seedSel() === k ? ' sel' : ''}" data-seed="${k}">${pic('seed', STRAINS[k].bud)}${STRAINS[k].name}-Samen ${s.seeds[k]}</button>`);
  chips.push(`<div class="chip${s.can ? '' : ' zero'}">💧 ${s.can}/${sim.canMax}</div>`);
  for (const k in s.buds) if (s.buds[k].n > 0) chips.push(`<div class="chip">${pic('bud', STRAINS[prod(k).strain].bud, prod(k).mix && MIX[prod(k).mix].col)}${s.buds[k].n} g ${prod(k).mix ? prod(k).name : 'lose'}</div>`);
  for (const k in MIX) if (s.ing[k] > 0) chips.push(`<button class="chip${sim.mixSel() === k ? ' sel' : ''}" data-mix="${k}">${pic('aroma', MIX[k].col)}${MIX[k].name} ${s.ing[k]}</button>`);
  const offer = s.bags[s.offer]?.n > 0 ? s.offer : Object.keys(s.bags).find((k) => s.bags[k].n > 0);
  for (const k in s.bags) if (s.bags[k].n > 0) chips.push(`<button class="chip${offer === k ? ' sel' : ''}" data-offer="${k}">${pic('bag', STRAINS[prod(k).strain].bud, prod(k).mix && MIX[prod(k).mix].col)}${offer === k ? '🎁 ' : ''}${s.bags[k].n}× ${prod(k).name}</button>`);
  chips.push(`<div class="chip${s.baggies ? '' : ' zero'}">Tütchen ${s.baggies}</div>`);
  for (const k in FERTS) if (s[k] > 0) chips.push(`<button class="chip${sim.fertSel() === k ? ' sel' : ''}" data-fert="${k}">🧴 ${FERTS[k].name.replace('dünger', '').replace('Bio-', '')} ${s[k]}</button>`);
  // Rucksack: zugeklappt nur eine kurze Übersicht; klappt nach 2 s Laufen von selbst wieder zu
  if (!sim.p.moving) bagStill = performance.now(); else if (bagOpen && performance.now() - bagStill > 2000) bagOpen = false;
  const nB = sim.total(s.bags), nL = sim.total(s.buds);
  const head = `<button class="chip bagBtn${bagOpen ? ' sel' : ''}" data-bag="1">🎒 ${bagOpen ? 'Rucksack ▴' : `${nB ? nB + ' Tüten · ' : ''}${nL ? nL + ' g · ' : ''}💧${s.can} ▾`}</button>`;
  const html = head + (bagOpen ? chips.join('') : '');
  if (html !== invKey) { invKey = html; $('inv').innerHTML = html; }
  // Aktionsknopf
  const A = sim.action();
  act.classList.toggle('none', !A);
  if (A) { if (A.label !== actLabel) { actLabel = A.label; act.textContent = (ICON[A.do] ? ICON[A.do] + ' ' : '') + A.label; act.classList.remove('swap'); void act.offsetWidth; act.classList.add('swap'); } act.disabled = !A.ok; }
  const why = $('why'); why.textContent = A && !A.ok ? A.why : ''; why.classList.toggle('on', !!(A && !A.ok && A.why));
  // Namensschild über Mo
  const pt = $('palTag');
  if (sim.s.pal && !phoneOpen) {
    const m = sim.cw.pal, q = view.project(m.x, 1.75, m.z), W = innerWidth, H = innerHeight, off = q.x < 40 || q.x > W - 40 || q.y < 70 || q.y > H - 90;
    pt.style.display = 'block'; pt.className = off ? 'off' : '';
    pt.style.left = Math.max(46, Math.min(W - 46, q.x)) + 'px'; pt.style.top = Math.max(96, Math.min(H - 150, q.y)) + 'px';
    const tx = `${off ? (q.x < 40 ? '◀ ' : q.x > W - 40 ? '' : q.y < 70 ? '▲ ' : '▼ ') : ''}${PAL.name}${m.o ? ' 📦' : m.w ? ' 🎁' : ''}${off && q.x > W - 40 ? ' ▶' : ''}`;
    if (pt.textContent !== tx) pt.textContent = tx;
  } else pt.style.display = 'none';
  // Fortschritt
  const pr = $('prog');
  if (sim.busy) {
    const p = view.project(sim.p.x, -0.45, sim.p.z);
    pr.style.display = 'block'; pr.style.left = p.x + 'px'; pr.style.top = p.y + 'px';
    pr.firstElementChild.style.width = Math.min(100, sim.busy.t / sim.busy.dur * 100) + '%';
  } else pr.style.display = 'none';
  // Pfeile zu wartenden Kunden
  const ar = $('arrows'), on = s.orders.filter((o) => o.st === 'on');
  while (ar.children.length < on.length) { const d = document.createElement('div'); d.className = 'arrow'; d.innerHTML = '<span></span><small></small>'; ar.appendChild(d); }
  while (ar.children.length > on.length) ar.lastChild.remove();
  const lb = $('left').getBoundingClientRect();
  on.forEach((o, i) => {
    const d = ar.children[i], [x, z] = SPOTS[o.spot], p = view.project(x, 2.2, z), m = 34;
    const inside = p.x > m && p.x < innerWidth - m && p.y > 110 && p.y < innerHeight - 120;
    d.style.display = inside ? 'none' : 'block';
    if (inside) return;
    const cx = Math.max(34, Math.min(innerWidth - 34, p.x)), top = cx < lb.right + 30 ? lb.bottom + 30 : 150, cy = Math.max(Math.min(top, innerHeight - 200), Math.min(innerHeight - 150, p.y));
    d.lastElementChild.className = cx < 90 ? 'l' : cx > innerWidth - 90 ? 'r' : '';
    d.style.left = cx + 'px'; d.style.top = cy + 'px';
    const left = Math.max(0, Math.ceil(o.until - sim.abs));
    d.classList.toggle('late', left < 45);
    d.firstElementChild.textContent = '➤'; d.firstElementChild.style.cssText = `display:inline-block;transform:rotate(${Math.atan2(p.y - cy, p.x - cx)}rad)`;
    d.lastElementChild.textContent = `${person(o.who).name} · ${left} min`;
  });
}
$('inv').addEventListener('pointerdown', (e) => { if (e.target.closest('[data-bag]')) { bagOpen = !bagOpen; bagStill = performance.now(); beep(bagOpen ? 620 : 480, 0.04); return; } const o = e.target.closest('[data-offer]'); if (o) { sim.s.offer = o.dataset.offer; beep(700, 0.05); toast(`Probe und Angebot: <b>${prod(o.dataset.offer).name}</b>`); } const f = e.target.closest('[data-fert]'); if (f) { sim.s.fsel = f.dataset.fert; beep(560, 0.05); } const b = e.target.closest('[data-seed]'); if (b) { sim.s.sel = b.dataset.seed; beep(600, 0.05); } const m = e.target.closest('[data-mix]'); if (m) { sim.s.selMix = m.dataset.mix; beep(640, 0.05); } });

const rwText = (r) => [r.money && r.money + ' €', r.seeds && r.seeds + ' Samen', r.baggies && r.baggies + ' Tütchen', r.fert && r.fert + '× Dünger', r.ing && r.ing + '× Zitrone'].filter(Boolean).join(', ');
const statRows = () => { const s = sim.s, st = s.stat, row = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`;
  return row('Tage im Kiez', s.won || s.day) + row('Verdient', st.earned.toLocaleString('de-DE') + ' €') + row('Bester Tag', (st.best || 0).toLocaleString('de-DE') + ' €') + row('Deals', st.deals) + row('Geerntet', st.harvested) + row('Gemischt', st.mixed)
    + row('Kontakte', PEOPLE.filter((p) => s.cust[p.id].known).length + '/' + PEOPLE.length) + row('Freunde', PEOPLE.filter((p) => s.cust[p.id].rel >= BAL.friend).length) + row('Läden', SHOP.filter((i) => i.kind === 'biz' && s.ups[i.id]).length + '/3') + row('Festnahmen', st.busts) + row('Hafen-Einfluss', Math.round(s.turf) + ' %'); };
function finale() {
  if (modal) { setTimeout(finale, 600); return; }
  modal = true; if (phoneOpen) $('phClose').click();
  $('repBody').innerHTML = `<div class="crown">👑</div><h2>Krautbaron!</h2><p class="fin">Vom Balkon mit drei Töpfen bis ganz nach oben: Der Kiez gehört dir. Benno erzählt es jedem, der es hören will.</p>${statRows()}<button class="btn" id="repOk">Weiterspielen</button>`;
  $('report').hidden = false; $('report').classList.add('fin');
  $('repOk').addEventListener('click', () => { $('report').hidden = true; $('report').classList.remove('fin'); modal = false; last = performance.now(); });
}
// Was das Team heute ohne dich geschafft hat
function teamRows(t, n) {
  if (!t) return '';
  if (n) { t = { ...t }; for (const k in n) t[k] -= n[k]; }   // Tageszeilen ohne die Nachtarbeit
  const r = [], row = (a, b) => r.push(`<div class="row" style="font-size:14px;gap:10px"><span style="white-space:nowrap">${a}</span><b style="text-align:right">${b}</b></div>`);
  if (t.plant || t.reap || t.care) row(`🌱 ${CREW.gardener.name}`, [t.plant && `${t.plant}× gepflanzt`, t.reap && `${t.reap}× geerntet`, t.care && `${t.care}× gepflegt`].filter(Boolean).join(' · '));
  if (t.mix) row(`🧪 ${CREW.mixer.name}`, `${t.mix} g veredelt`);
  if (t.pack) row(`📦 ${CREW.packer.name}`, `${t.pack} Tütchen gepackt`);
  if (t.run) row(`🏃 ${CREW.runner.name}`, `${t.run} Lieferungen · +${t.runE} €`);
  if (t.mo || t.moC) row(`🤝 ${PAL.name}`, [t.mo && `${t.mo} Lieferungen · +${t.moE} €`, t.moC && `${t.moC} neue Kontakte`].filter(Boolean).join(' · '));
  if (n) row('🌙 Nachtschicht', [n.reap && `${n.reap}× geerntet`, n.plant && `${n.plant}× gepflanzt`, n.care && `${n.care}× gepflegt`, n.mix && `${n.mix} g veredelt`, n.pack && `${n.pack} Tütchen`].filter(Boolean).join(' · '));
  if (t.buy) row('🛒 Einkäufe des Teams', `−${t.buy} €`);
  return r.length ? `<div class="evt" style="text-align:left"><b>Dein Team heute</b></div>${r.join('')}` : '';
}
// ---------- Wurfbude (Rummelpier) ----------
let mg = null;
function booth() {
  const G = BAL.fairGame; modal = true; mg = { pos: 0, dir: 1, n: 0, hits: 0, t: 0 };
  $('repBody').innerHTML = `<h2>🎟️ Dosenwerfen</h2><div class="evt">Tippe, wenn der Ball über dem <b>grünen Feld</b> ist. ${G.throws} Würfe – jeder wird schneller.</div>
    <div id="mgBar"><i style="width:${G.zone * 100}%"></i><b id="mgDot"></b></div>
    <div id="mgCans">${'<span>🥫</span>'.repeat(G.throws)}</div><div class="evt" id="mgMsg">${G.throws} Treffer = ${G.win[G.throws]} €</div>
    <button class="btn" id="mgGo">🎯 Werfen!</button>`;
  $('report').hidden = false;
  $('mgGo').addEventListener('pointerdown', (e) => { e.preventDefault(); boothThrow(); });
}
function boothTick(dt) {
  if (!mg) return; mg.t += dt; if (mg.done) return;
  const G = BAL.fairGame; mg.pos += mg.dir * dt * (G.speed + mg.n * G.faster);
  if (mg.pos > 1) { mg.pos = 2 - mg.pos; mg.dir = -1; } else if (mg.pos < 0) { mg.pos = -mg.pos; mg.dir = 1; }
  $('mgDot').style.left = mg.pos * 100 + '%';
}
function boothThrow() {
  if (!mg) return;
  if (mg.done) { if (mg.t < 0.5) return; $('report').hidden = true; modal = false; mg = null; last = performance.now(); return; }
  const G = BAL.fairGame, hit = Math.abs(mg.pos - 0.5) <= G.zone / 2, c = $('mgCans').children[mg.n];
  mg.n++; c.textContent = hit ? '💥' : '🥫'; c.className = hit ? 'hit' : 'miss';
  if (hit) { mg.hits++; beep(520 + mg.hits * 120, 0.12, 'square', 0.05); } else beep(150, 0.15, 'sawtooth', 0.04);
  if (mg.n < G.throws) return;
  mg.done = true; mg.t = 0; const win = sim.boothEnd(mg.hits); events(); persist(); if (win) SFX.cash();
  $('mgMsg').innerHTML = mg.hits >= G.throws ? `🏆 <b>Alle abgeräumt! +${win} €</b>` : win ? `${mg.hits} Treffer – <b>+${win} €</b>` : 'Nichts getroffen. Der Budenmann grinst.';
  const left = sim.boothLeft; $('mgGo').textContent = left > 0 ? `Weiter (heute noch ${left}×)` : 'Weiter (für heute Schluss)';
}
// kleine Produktbilder für die Inventar-Leiste: Blüte, Tütchen, Aroma-Fläschchen, Samen
// Bild aus thumbs.js; solange es noch nicht fertig ist, steht der Ersatz da und wird später an Ort und Stelle getauscht
const TH = (key, alt) => { const u = thumb(key); return u ? `<img class="th" src="${u}" alt="" draggable="false">` : `<span data-th="${key}">${alt}</span>`; };
function thumbs() { if (!thumbTick(phoneOpen ? 10 : 4)) return; for (const q of document.querySelectorAll('[data-th]')) { const u = thumb(q.dataset.th); if (u) q.outerHTML = `<img class="th" src="${u}" alt="" draggable="false">`; } }
const AVC = { mo: PAL, juna: SCOUT };
const av = (id) => { const w = AVC[id] || CREW[id] || person(id); return `<div class="av" style="background:radial-gradient(circle at 50% 30%, #fff8, #0000 70%), ${hex(w.look?.top ?? w.col)}">${TH('p:' + id, '')}</div>`; };
function pic(kind, col, col2) {
  const sk = Object.keys(STRAINS).find((k) => STRAINS[k].bud === col), mk = Object.keys(MIX).find((k) => MIX[k].col === (kind === 'aroma' ? col : col2)), key = kind === 'aroma' ? mk && 'ing:' + mk : sk && kind + ':' + sk + (mk ? ':' + mk : '');
  return key ? TH(key, picS(kind, col, col2)) : picS(kind, col, col2);
}
function picS(kind, col, col2) {
  const c = hex(col), a = col2 != null && col2 !== false ? hex(col2) : null, I = '#14181c';
  const nug = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-7C3-7 5-5 5-3 7-2 7 2 5 3 5 6 2 7 0 7-2 7-5 6-5 3-7 2-7-2-5-3-5-5-3-7 0-7Z" fill="${c}" stroke="${I}" stroke-width="${1.4 / k}"/><path d="M-2-3q1 1 0 2M2-1q1 1 0 2M-1 2q1 1 0 2" stroke="#e0762a" stroke-width="${0.9 / k}" fill="none" stroke-linecap="round"/><circle cx="-2.5" cy="0" r=".7" fill="#fff" opacity=".7"/><circle cx="2" cy="-3.5" r=".6" fill="#fff" opacity=".7"/></g>`;
  let b;
  if (kind === 'bud') b = nug(9, 9, 1.05) + (a ? `<circle cx="14" cy="4" r="3" fill="${a}" stroke="${I}" stroke-width="1.2"/>` : '');
  else if (kind === 'bag') b = `<rect x="3" y="3" width="12" height="13" rx="2" fill="#ffffffcc" stroke="${I}" stroke-width="1.4"/><rect x="3" y="3" width="12" height="3.2" rx="1.2" fill="${a || '#9fb4c4'}" stroke="${I}" stroke-width="1.2"/>` + nug(9, 11.2, 0.55);
  else if (kind === 'aroma') b = `<rect x="7" y="1.5" width="4" height="3" rx=".8" fill="#6b4a2a" stroke="${I}" stroke-width="1.1"/><path d="M6 5h6l2 3v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 4 15V8Z" fill="${c}" stroke="${I}" stroke-width="1.4"/><rect x="6" y="9.5" width="6" height="3.5" rx=".6" fill="#fff" opacity=".75"/>`;
  else b = `<ellipse cx="9" cy="9" rx="4" ry="5.6" transform="rotate(28 9 9)" fill="#8a6a3a" stroke="${I}" stroke-width="1.4"/><path d="M7 5.5q3 3.5 4 7" stroke="#5a4020" stroke-width="1" fill="none"/><circle cx="13.5" cy="4.5" r="2.6" fill="${c}" stroke="${I}" stroke-width="1.1"/>`;
  return `<svg class="pic" viewBox="0 0 18 18" width="18" height="18">${b}</svg>`;
}
function report(e) {
  modal = true;
  const net = e.earn - e.spent;
  $('repBody').innerHTML = `<h2>Tag ${e.day - 1} geschafft</h2>
    <div class="row"><span>Einnahmen</span><b class="pos">+${e.earn} €</b></div>
    ${e.biz ? `<div class="row"><span>davon aus Läden</span><b class="pos">+${e.biz} €</b></div>` : ''}
    ${e.turfInc ? `<div class="row"><span>davon aus Revieren</span><b class="pos">+${e.turfInc} €${e.guardWage ? ` · Lohn −${e.guardWage} €` : ''}</b></div>` : ''}
    <div class="row"><span>Ausgaben</span><b class="neg">−${e.spent} €</b></div>
    <div class="row sum"><span>Tagesergebnis</span><b class="${net < 0 ? 'neg' : 'pos'}">${net < 0 ? '−' : '+'}${Math.abs(net)} €</b></div>
    <div class="row"><span>Deals</span><b>${e.deals}</b></div>
    <div class="row"><span>Kontakte</span><b>${e.contacts}/${PEOPLE.length}</b></div>
    ${teamRows(e.team, e.night)}
    <div class="row"><span>Kasse</span><b>${e.money} €</b></div>
    ${e.event ? `<div class="evt">${EVENTS[e.event].icon} Heute: <b>${EVENTS[e.event].name}</b><br><small>${EVENTS[e.event].text}</small></div>` : ''}
    ${e.hot ? `<div class="evt">🔥 Heute gefragt: <b>${STRAINS[e.hot].name}</b><br><small>Anfragen dafür zahlen 25 % mehr</small></div>` : ''}
    <button class="btn" id="repOk">Guten Morgen, Tag ${e.day}!</button>`;
  $('report').hidden = false;
  $('repOk').addEventListener('click', () => { $('report').hidden = true; modal = false; last = performance.now(); });
}

// ---------- Handy ----------
const TABS = [['home', '🏠', 'Start'], ['msg', '💬', 'Aufträge'], ['shop', '🛒', 'Shop'], ['crew', '🤝', 'Team'], ['ppl', '👥', 'Kontakte'], ['more', '🎯', 'Ziele']];
function renderPhone() {
  const s = sim.s, body = $('phBody');
  const bdg = { msg: s.orders.filter((o) => o.st === 'offer').length, crew: !s.pal && s.stat.deals >= PAL.after ? 1 : 0 };
  $('tabs').innerHTML = TABS.map(([k, ic, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}"><i>${ic}</i>${n}${bdg[k] ? `<em class="bdg">${bdg[k]}</em>` : ''}</button>`).join('');
  $('phClock').textContent = fmtTime(s.t);
  $('phOv').innerHTML = `<span>💶 <b>${s.money} €</b></span><span>📦 <b>${sim.total(s.bags)}</b> abgepackt</span><span>🌿 <b>${sim.total(s.buds)}</b> lose</span><span>🛍 <b>${s.baggies}</b> Tütchen</span><span>🌱 <b>${Object.values(s.seeds).reduce((a, b) => a + b, 0)}</b> Samen</span>`;
  $('phTitle').textContent = { home: 'Kiezphone', msg: 'Aufträge', shop: 'Kiezmarkt', crew: 'Team', ppl: 'Kontakte', more: 'Ziele', map: 'Karte' }[tab]; $('phone').dataset.app = tab;
  let h = '';
  if (tab === 'home') {
    const q = QUESTS[s.q], [v, mx] = q ? q.get(sim) : [1, 1], on = s.orders.filter((o) => o.st === 'on'), hh = (s.t / 60) % 24, E = EVENTS[s.event], N = PLACES.filter((p) => s.vis?.[p.id]).length;
    h += `<div class="wall"><div class="clock">${fmtTime(s.t)}<small>Tag ${s.day} · ${hh < 5 ? 'Tief in der Nacht' : hh < 11 ? 'Guten Morgen' : hh < 17 ? 'Schönen Tag' : hh < 22 ? 'Guten Abend' : 'Gute Nacht'}</small></div>
    <div class="wgs"><button class="wg" data-tab="more"><b>🎯 Nächstes Ziel</b>${q ? q.text : 'Alles geschafft – du bist der Krautbaron!'}<span class="bar"><i style="width:${Math.min(100, v / mx * 100)}%"></i></span></button>
    <button class="wg" data-tab="msg"><b>💬 ${on.length ? on.length + (on.length > 1 ? ' warten' : ' wartet') + ' auf dich' : 'Aufträge'}</b>${on.length ? on.slice(0, 3).map((o) => person(o.who).name).join(', ') : bdg.msg ? bdg.msg + ' neue Anfragen' : 'Gerade ist es ruhig.'}</button>
    <button class="wg wide" data-tab="shop"><b>💶 ${s.money.toLocaleString('de-DE')} €</b>📦 ${sim.total(s.bags)} abgepackt · 🌿 ${sim.total(s.buds)} g lose · 🛍 ${s.baggies} Tütchen</button>
    ${E ? `<button class="wg wide" data-tab="more"><b>${E.icon} ${E.name}</b>${E.text}</button>` : ''}</div>
    <div class="apps">${[['msg', '💬', 'Aufträge', '#3fc46a,#1f8a4c', bdg.msg], ['shop', '🛒', 'Kiezmarkt', '#ffb23f,#e8741c'], ['map', '🗺️', 'Karte', '#5ac0f0,#2a78c8', '', N + '/' + PLACES.length], ['crew', '🤝', 'Team', '#a06af0,#6a35c0', bdg.crew], ['ppl', '👥', 'Kontakte', '#ff7a9a,#d03a68'], ['more', '🎯', 'Ziele', '#f4604a,#b82a2a']].map(([k, ic, n, c, b, x]) => `<button class="app" data-tab="${k}"><i style="background:linear-gradient(160deg,${c})">${ic}</i>${n}${b ? `<em class="bdg">${b}</em>` : ''}${x ? `<small>${x}</small>` : ''}</button>`).join('')}</div></div>`;
  } else if (tab === 'map') {
    h += `<canvas id="bigmap" width="780" height="488"></canvas><div class="h">Orte – ${PLACES.filter((p) => s.vis?.[p.id]).length} von ${PLACES.length} entdeckt</div>`;
    for (const q of PLACES) { const seen = s.vis?.[q.id], x = (q.box[0] + q.box[2]) / 2, z = (q.box[1] + q.box[3]) / 2, on = pin?.id === q.id; h += `<div class="card${seen ? ' on' : ''}"><div class="pl">${seen ? q.icon : '❔'}</div><div class="g">${q.name}<small>${seen ? 'Entdeckt an Tag ' + seen : `Noch nicht besucht · +${q.pay} €`} · ${Math.round(Math.hypot(x - sim.p.x, z - sim.p.z))} m</small></div><button class="btn ${on ? '' : 'hag'}" data-pin="${q.id}">${on ? 'Läuft ✓' : 'Hinführen'}</button></div>`; }
    h += `<div class="card"><div class="g">🚋 Kiezbahn<small>Grüne Punkte sind Haltestellen: ${STOPS.map((q) => q.name).join(', ')}. Stell dich ans Schild, die Fahrt kostet ${BAL.ride.fee} €.</small></div></div>`;
  } else if (tab === 'msg') {
    s.unread = 0;
    const stock = Object.keys(s.bags).filter((k) => s.bags[k].n > 0).map((k) => `${s.bags[k].n}× ${prod(k).name}`).join(', ') || 'nichts';
    h += `<div class="h">Abgepackt dabei: ${stock}</div>`;
    const mk = Object.keys(STRAINS).filter((k) => s.seen[k]);
    if (mk.length > 1) h += `<div class="mkt">${mk.map((k) => { const d = Math.round(sim.demand(k) * 100); return `<span class="${d > 100 ? 'up' : d < 100 ? 'dn' : ''}">${s.hot === k ? '🔥 ' : ''}${STRAINS[k].name} ${d} %</span>`; }).join('')}</div>`;
    const offers = s.orders.filter((o) => o.st === 'offer'), going = s.orders.filter((o) => o.st !== 'offer');
    for (const o of [...going, ...offers]) {
      if (o === going[0]) h += `<div class="h">Angenommen – draußen übergeben (${going.length})</div>`;
      if (o === offers[0]) h += `<div class="h">Neue Anfragen (${offers.length})</div>`;
      const p = person(o.who), left = Math.max(0, Math.ceil(o.until - sim.abs)), have = sim.have(o.strain);
      h += `<div class="card ${o.st}">${av(o.who)}<div class="g">${p.name}: ${o.n}× ${STRAINS[o.strain].name} für <b>${o.pay} €</b>${o.big ? ' 📦' : o.night ? ' 🌙' : ''}<small>${o.st === 'offer' ? `Angebot noch ${left} min · du hast ${have}` : `Wartet draußen · noch ${left} min`}</small></div>` +
        (o.st === 'offer' ? `<div class="col"><button class="btn" data-acc="${o.id}">Annehmen</button>${o.hag ? '<small>✔ verhandelt</small>' : `<button class="btn hag" data-hag="${o.id}">Feilschen +20 %<small>Chance ${Math.round(sim.haggleP(o) * 100)} %</small></button>`}</div><button class="btn no" data-dec="${o.id}">✕</button>` : '') + '</div>';
    }
    if (!s.orders.length) h += `<div class="card"><div class="g">Gerade keine Anfragen.<small>Kunden schreiben zwischen 9 und 24 Uhr, sobald du Ware abgepackt hast.</small></div></div>`;
    h += '<div class="h">Nachrichten</div>';
    for (const m of s.msgs.slice(0, 6)) h += `<div class="msg">${av(m.who)}<b>${person(m.who).name} · Tag ${m.day}, ${fmtTime(m.t)}</b>${m.text}</div>`;
  } else if (tab === 'shop') {
    h += `<div class="h">Guthaben: ${s.money} €</div>`;
    const CATS = ['Samen', 'Dünger und Verbrauch', 'Zutaten zum Mischen', 'Ausbauten', 'Läden – Geld, das für dich arbeitet'], catOf = (it) => it.kind === 'seed' ? 0 : it.kind === 'item' ? 1 : it.kind === 'ing' ? 2 : it.kind === 'biz' ? 4 : 3; let lastCat = -1;
    for (const it of sim.shop.map((it, i) => [catOf(it), i, it]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2])) {
      if (!(it.kind === 'ing' && !s.ups.mixer) && catOf(it) !== lastCat) { lastCat = catOf(it); h += `<div class="h">${CATS[lastCat]}</div>`; }
      const st = it.kind === 'seed' ? STRAINS[it.strain] : null, mx = it.kind === 'ing' ? MIX[it.mix] : null, why = sim.canBuy(it);
      if (mx && !s.ups.mixer) continue;
      const name = st ? st.name + '-Samen' : mx ? mx.name + '-Aroma' : it.name;
      const have = st ? s.seeds[it.strain] || 0 : mx ? s.ing[it.mix] || 0 : it.give ? s[Object.keys(it.give)[0]] || 0 : 0;
      const facts = st ? [`⏱ ${Math.round(st.grow / 60 * 10) / 10} Std.`, `⚖ ~${st.yield} g`, `💶 ${st.price} €/Tüte`] : mx ? [`+${Math.round((mx.mul - 1) * 100)} % Preis`, `${it.n} Portionen`] : it.income ? [`+${it.income} € jeden Morgen`] : null;
      const owned = why === 'Gekauft';
      h += `<div class="card sp${owned ? ' own' : ''}"><div class="pimg">${TH(st ? 'seed:' + it.strain : mx ? 'ing:' + it.mix : 'item:' + it.id, shopPic(it))}${have ? `<b>${have}</b>` : ''}${owned ? '<b class="okb">✓</b>' : ''}</div><div class="g">${name}${facts ? `<div class="facts">${facts.map((f) => `<i>${f}</i>`).join('')}</div>` : `<small>${it.desc}</small>`}</div><button class="btn tag${why && why !== 'Zu teuer' ? ' lock' : ''}" data-buy="${it.id}" ${why ? 'disabled' : ''}>${owned ? 'Gekauft' : why && why !== 'Zu teuer' ? '🔒 ' + why : sim.price(it) + ' €'}</button></div>`;
    }
  } else if (tab === 'crew') {
    const wage = Object.keys(s.crew).reduce((n, k) => n + CREW[k].wage, 0);
    if (sim.rank >= GANG.rank || Object.keys(s.gang.own).length) {
      h += '<div class="h">Reviere – dein Gebiet, deine Leute</div>';
      if (s.gang.beat) h += `<div class="card on"><div class="g">👑 Die Stadt gehört dir<small>${GANG.boss.name} ist besiegt: Reviere bringen 50 % mehr, Angriffe kommen nur noch halb so oft.</small></div></div>`;
      else if ((s.gang.hq || 0) >= HIDEOUTS.length && !s.gang.raid) h += `<div class="card"><div class="g">💀 Endkampf: ${GANG.boss.name}<small>Alle Verstecke sind leer. Lock den Boss in dein stärkstes Viertel (Stärke <b>${GANG.boss.pw}</b>) – geh selbst hin (+${GANG.here}) und schlag zu (bis +${GANG.boss.hits}).</small></div></div>`;
      const r = s.gang.raid;
      if (r) { const T = TURFS.find((t) => t.id === r.id), def = sim.defense(r.id), ok = def >= r.pw;
        h += `<div class="card" style="border-color:#d0432f;background:#ffe9e4"><div class="g">${r.boss ? '💀 ' + GANG.boss.name + ' kommt nach' : '⚠️ Angriff auf'} ${T.icon} ${T.name} in ${Math.ceil(r.t)} s<small>Angreifer <b>${r.pw}</b> · deine Verteidigung <b style="color:${ok ? '#2f9e5b' : '#d0432f'}">${def}</b>${sim.turfHere(r.id) ? ' (du bist dabei)' : ` · +${GANG.here}, wenn du selbst hingehst`} · jeder eigene Treffer +1<br>${ok ? 'Das reicht – deine Leute halten das Viertel.' : 'Zu schwach! Aufpasser anheuern, bewaffnen oder selbst hin.'}</small></div></div>`; }
      { const H = sim.hideout, k = s.gang.strike, n = Math.min(s.gang.hq || 0, HIDEOUTS.length);
        if (k) h += `<div class="card on"><div class="g">⚔️ Crew unterwegs: ${k.name}<small>${TURFS.find((t) => t.id === k.id).name} ist in ${Math.ceil(k.t)} s zurück · Beute ${k.loot} €</small></div></div>`;
        else if (Object.keys(s.gang.own).length) h += `<div class="card"><div class="g">${H.icon} Gegenangriff: ${H.name}<small>Stärke <b>${H.pw}</b> nötig · Beute <b>${H.loot} €</b>${H.again ? ' (schon geplündert)' : ''} · Versteck ${Math.min(n + 1, HIDEOUTS.length)}/${HIDEOUTS.length}<br>Einmal am Tag, die Crew ist ${GANG.strikeT} s weg. Danach hält die Bande länger still.</small></div></div>`; }
      for (const T of TURFS) { const o = sim.owns(T.id);
        if (o) { const G = GEAR[o.gear], N = GEAR[o.gear + 1], gc = sim.guardCost(T.id);
          h += `<div class="card on" style="flex-wrap:wrap"><div class="g" style="flex-basis:100%">${T.icon} ${T.name} · Stärke ${sim.turfPower(T.id)}<small>${sim.members(T.id).map((m) => `<b>${m.n}</b> ${'★'.repeat(sim.mLv(m))}`).join(' · ') || '0 Aufpasser'}<br>${G.name} · bringt ${T.inc} € am Tag, Kunden hier zahlen 10 % mehr${o.g ? ` · Lohn ${o.g * GANG.wage} €/Tag` : '<br><b style="color:#d0432f">Unbewacht – beim ersten Angriff weg!</b>'}</small></div>` +
            `<button class="btn hag" data-guard="${T.id}" ${o.g >= GANG.maxGuards || s.money < gc ? 'disabled' : ''}>${o.g >= GANG.maxGuards ? 'Voll besetzt' : `Aufpasser +1<small>${gc} €</small>`}</button>` +
            `<button class="btn hag" data-arm="${T.id}" ${!N || s.money < N.cost ? 'disabled' : ''}>${N ? `${N.name}<small>${N.cost} € · Stärke ×${N.pw}</small>` : 'Beste Ausrüstung'}</button>` +
            `<div style="flex-basis:100%;display:flex;gap:6px;flex-wrap:wrap">${Object.entries(SPECS).map(([k, S]) => `<button class="btn hag" style="flex:1;min-width:0;padding:6px 4px;${o.spec === k ? 'outline:3px solid #2f9e5b' : 'opacity:.85'}" data-spec="${T.id}:${k}" ${o.spec === k || s.money < GANG.specCost ? 'disabled' : ''}>${S.icon} ${S.name}<small>${S.desc}<br>${o.spec === k ? '✓ aktiv' : GANG.specCost + ' €'}</small></button>`).join('')}</div>` +
            (o.g ? `<button class="btn hag" data-strike="${T.id}" ${sim.strikeWhy(T.id) ? 'disabled' : ''}>⚔️ Gegenangriff<small>${sim.strikeWhy(T.id) || sim.hideout.name + ' · +' + sim.hideout.loot + ' €'}</small></button>` : '') +
            (o.g && (s.gang.hq || 0) >= HIDEOUTS.length && !s.gang.beat ? `<button class="btn hag" data-boss="${T.id}" ${sim.bossWhy(T.id) ? 'disabled' : ''}>💀 ${GANG.boss.name} herlocken<small>${sim.bossWhy(T.id) || 'Stärke ' + GANG.boss.pw + ' · Endkampf'}</small></button>` : '') + '</div>'; }
        else { const why = sim.turfWhy(T.id);
          h += `<div class="card"><div class="g">${T.icon} ${T.name}<small>+${T.inc} € am Tag · Kunden dort zahlen 10 % mehr${why && why !== 'Zu teuer' ? `<br>${why}` : ''}</small></div><button class="btn" data-claim="${T.id}" ${why ? 'disabled' : ''}>Übernehmen<small>${T.cost} €</small></button></div>`; } }
    }
    h += '<div class="h">Späherin – steht für dich Schmiere</div>';
    if (!s.scout) h += sim.rank >= SCOUT.rank
      ? `<div class="card on">${av('juna')}<div class="g">${SCOUT.name} · will aufpassen<small>„Ich seh die Streife, bevor sie dich sieht. Ich will nur dazugehören.“<br>${SCOUT.lv[0].text}. Kein Lohn.</small></div><button class="btn" data-scout="1">Aufnehmen</button></div>`
      : `<div class="card"><div class="av" style="background:#cfc8b6;text-align:center;line-height:34px;font-weight:900">?</div><div class="g">Jemand hat ein Auge auf die Streife …<small>Kommt ab Rang ${SCOUT.rank + 1}.</small></div></div>`;
    else { const lv = sim.scoutLv, L = SCOUT.lv[lv], N = SCOUT.lv[lv + 1];
      h += `<div class="card on">${av('juna')}<div class="g">${SCOUT.name} · ${L.title} <span class="stars">${'★'.repeat(lv + 1)}${'☆'.repeat(3 - lv)}</span><small>${L.text}.<br>${N ? `Nächste Stufe: ${N.text} (${s.scout.xp}/${N.xp})` : 'Höchste Stufe erreicht.'}<br>Steht vor deiner Haustür und warnt dich, wenn eine Streife nah kommt. Lernt mit jedem Tag ohne Festnahme und jeder Flucht.</small></div></div>`; }
    h += '<div class="h">Lehrling – verdient sich dein Vertrauen</div>';
    if (!s.pal) h += s.stat.deals >= PAL.after
      ? `<div class="card on">${av('mo')}<div class="g">${PAL.name} · will mitmachen<small>„Ich hab gesehen, wie du das machst. Ich will kein Geld – ich will lernen.“<br>Fängt klein an: ${PAL.lv[0].text}.</small></div><button class="btn" data-pal="join">Aufnehmen</button></div>`
      : `<div class="card"><div class="av" style="background:#cfc8b6;text-align:center;line-height:34px;font-weight:900">?</div><div class="g">Jemand beobachtet dich …<small>Noch ${PAL.after - s.stat.deals} Übergaben, dann traut er sich, dich anzusprechen.</small></div></div>`;
    else {
      const lv = sim.palLv, L = PAL.lv[lv], N = PAL.lv[lv + 1], pc = N ? Math.round((s.pal.xp - L.xp) / (N.xp - L.xp) * 100) : 100;
      h += `<div class="card on">${av('mo')}<div class="g">${PAL.name} · ${L.title} <span class="stars">${'★'.repeat(lv + 1)}${'☆'.repeat(4 - lv)}</span><small><b>Gerade: ${sim.cw.pal.st || 'wartet vor deiner Tür'}</b><br>Stufe ${lv + 1}: ${L.text}<br>Heute ${s.pal.n} Touren · ohne Grenze · kein Lohn</small><div class="trust"><b style="width:${pc}%"></b></div><small>${N ? `Vertrauen ${s.pal.xp}/${N.xp} → ${N.title}: ${N.text}` : 'Volles Vertrauen – ihr seid Partner.'}</small></div>` +
        `<button class="btn hag" data-pal="tip" ${s.pal.tip === s.day || s.money < PAL.tip ? 'disabled' : ''}>${s.pal.tip === s.day ? 'Morgen wieder' : `Essen ausgeben<small>${PAL.tip} € · +2 Vertrauen</small>`}</button></div>` +
        `<div class="card" style="flex-wrap:wrap"><div class="g" style="flex-basis:100%">Aufgaben für ${PAL.name}<small>Anfragen nimmt er nur an, wenn genug abgepackt ist. Wen er dreimal beliefert hat, wird sein Stammkunde und bestellt von selbst (bisher ${Object.values(s.cust).filter((c) => c.mo >= BAL.palRegular).length}). Proben nimmt er von der Sorte mit 🎁. Du findest ihn am gelben Schild „${PAL.name}“ und am gelben Punkt auf der Karte.</small></div><button class="btn ${s.pal.auto !== false ? '' : 'hag'}" data-pal="auto">Anfragen: ${s.pal.auto !== false ? 'AN' : 'AUS'}</button><button class="btn ${s.pal.samp !== false ? '' : 'hag'}" data-pal="samp">Proben: ${s.pal.samp !== false ? 'AN' : 'AUS'}</button></div>`;
    }
    h += `<div class="h">Dein Team${wage ? ` · Lohn pro Tag: ${wage} € (morgens)` : ' · arbeitet gratis'}</div>`;
    const lvInfo = (k) => { const lv = sim.crewLv(k), L = TEAM[k][lv], N = TEAM[k][lv + 1], x = s.cxp[k] || 0; return `Jetzt: ${L.text}<div class="trust"><b style="width:${N ? Math.round((x - L.xp) / (N.xp - L.xp) * 100) : 100}%"></b></div>${N ? `Erfahrung ${x}/${N.xp} → ${N.title}: ${N.text}` : 'Höchste Stufe erreicht.'}`; };
    if (s.crew.gardener) {
      const ks = Object.keys(STRAINS).filter((k) => STRAINS[k].rank <= sim.rank), lv = sim.crewLv('gardener');
      h += `<div class="h">Deine Anweisungen</div><div class="card" style="flex-wrap:wrap"><div class="g" style="flex-basis:100%">Anbauplan<small>${lv >= 2 ? `${CREW.gardener.name} pflanzt diese Sorte in jeden freien Topf und jedes Beet und kauft die Samen von deinem Geld.` : `Ab Stufe 3 pflanzt ${CREW.gardener.name} selbst nach. Du kannst die Sorte schon festlegen.`}</small></div>${ks.map((k) => `<button class="btn ${s.plan === k ? '' : 'hag'}" data-plan="${k}">${STRAINS[k].name}</button>`).join('')}<button class="btn ${s.plan === 'auto' ? '' : 'hag'}" data-plan="auto">🧠 Schlau${s.plan === 'auto' && sim.planNow() ? ': ' + STRAINS[sim.planNow()].name : ''}</button><button class="btn ${s.plan ? 'hag' : 'no'}" data-plan="">Aus</button></div>`;
      if (sim.breedSlots || s.breeds.length) {
        const seen = Object.keys(STRAINS).filter((k) => s.seen[k]);
        if (!seen.includes(brA)) brA = seen[0]; if (!seen.includes(brB) || brB === brA) brB = seen.find((k) => k !== brA);
        const why = sim.canBreed(brA, brB), left = sim.breedSlots - s.breeds.length;
        h += `<div class="card on" style="flex-wrap:wrap"><div class="g" style="flex-basis:100%">🧬 Eigene Kreuzung<small>${CREW.gardener.name} kreuzt zwei Sorten zu einer neuen, die es nur bei dir gibt: wächst schneller, bringt mehr und ist bei allen Kunden gefragt. Je mehr du verkaufst, desto mehr zahlen sie (bis +50 %).${s.breeds.map((b) => `<br>${(TRAITS[b.trait] || TRAITS.mix).icon} <b>${b.name}</b> · ${(TRAITS[b.trait] || TRAITS.mix).name} · wächst ${b.grow} s · Ertrag ${b.yield} · ${b.price} €/Tütchen · Nachfrage ${Math.round(sim.demand(b.k) * 100)} % <button class="btn hag" style="padding:1px 8px;font-size:11px" data-rename="${b.k}">Umbenennen</button>`).join('')}</small></div>` +
          (left > 0 ? (seen.length < 2 ? '<small>Ernte erst zwei verschiedene Sorten.</small>' : `<small style="flex-basis:100%">Mutter:</small>${seen.map((k) => `<button class="btn ${brA === k ? '' : 'hag'}" data-bra="${k}">${STRAINS[k].name}</button>`).join('')}<small style="flex-basis:100%">Vater:</small>${seen.filter((k) => k !== brA).map((k) => `<button class="btn ${brB === k ? '' : 'hag'}" data-brb="${k}">${STRAINS[k].name}</button>`).join('')}<small style="flex-basis:100%">Zuchtziel: ${TRAITS[brT].text}</small>${Object.keys(TRAITS).map((k) => `<button class="btn ${brT === k ? '' : 'hag'}" data-brt="${k}">${TRAITS[k].icon} ${TRAITS[k].name}</button>`).join('')}<button class="btn" style="flex-basis:100%" data-breed="1" ${why ? 'disabled' : ''}>${why && why !== 'Zu teuer' ? why : `„${STRAINS[brA].w[0] + STRAINS[brB].w[1]}“ züchten · ${BAL.breedCost} €`}</button>`) : `<small>${sim.breedSlots < 2 ? 'Eine zweite Kreuzung gibt es auf Stufe 5.' : 'Beide Kreuzungen sind vergeben.'}</small>`) + '</div>';
      }
    }
    for (const k in CREW) {
      const c = CREW[k], why = sim.canHire(k), on = !!s.crew[k];
      h += `<div class="card${on ? ' on' : ''}">${av(k)}<div class="g">${c.name} · ${TEAM[k] && on ? TEAM[k][sim.crewLv(k)].title : c.job}${TEAM[k] && on ? ` <span class="stars">${'★'.repeat(sim.crewLv(k) + 1)}${'☆'.repeat(4 - sim.crewLv(k))}</span>` : ''}<small>${TEAM[k] && on ? lvInfo(k) : c.desc + (TEAM[k] ? '<br>Steigt durch Arbeit auf – bis ' + TEAM[k][4].title + ': ' + TEAM[k][4].text : '')}<br>${c.wage ? `${c.hire} € Ablöse · ${c.wage} €/Tag` : 'Arbeitet gratis für dich – Bonus nur, wenn du magst.'}</small></div>` +
        (on && k === 'mixer' ? `<button class="btn hag" data-mixall="1">${s.mixAll ? '✅ Veredelt alles' : 'Nur Kundenwünsche'}<small>${s.mixAll ? 'Rest bekommt das beste Aroma' : 'antippen: alles veredeln'}</small></button>` :
        on && !c.wage ? `<button class="btn hag" data-ctip="${k}" ${s.tipDay[k] === s.day || s.money < BAL.crewTip ? 'disabled' : ''}>${s.tipDay[k] === s.day ? 'Morgen wieder' : `Bonus zahlen<small>${BAL.crewTip} € · +${BAL.crewTipXp} Erfahrung</small>`}</button>` : on ? `<button class="btn no" data-fire="${k}">Entlassen</button>` : `<button class="btn" data-hire="${k}" ${why ? 'disabled' : ''}>${why && why !== 'Zu teuer' ? why : c.wage ? 'Einstellen' : 'Ins Team holen'}</button>`) + '</div>';
    }
    h += `<div class="card"><div class="g help">Tipp<small>Kannst du morgens den Lohn nicht zahlen, kündigt der Läufer. Er liefert nur Aufträge aus, die du angenommen hast – wird er von der Streife gesehen, ist die Ware weg.</small></div></div>`;
  } else if (tab === 'ppl') {
    const known = PEOPLE.filter((p) => s.cust[p.id].known);
    for (const p of known) {
      const c = s.cust[p.id];
      const fr = c.rel >= BAL.friend, bagsN = sim.total(s.bags);
      h += `<div class="card${fr ? ' on' : ''}">${av(p.id)}<div class="g">${p.name} · ${fr ? 'Freund ♥' : c.rel >= 35 ? 'Stammkunde' : 'Kunde'}<small>Mag ${STRAINS[p.like].name}${p.mix ? ', am liebsten ' + MIX[p.mix].name : ''} · ${c.deals} Deals · Beziehung ${c.rel}/100<br>${fr ? '✔' : '🔒 ab ' + BAL.friend + ':'} ${p.perkText}</small><div class="rel"><b style="width:${c.rel}%"></b></div></div><button class="btn" data-gift="${p.id}" ${c.gift === s.day || !bagsN ? 'disabled' : ''}>${c.gift === s.day ? '✔' : '🎁'}</button></div>`;
    }
    h += `<div class="card"><div class="g">Noch ${PEOPLE.length - known.length} Unbekannte im Kiez<small>🎁 = ein Tütchen schenken (1× pro Tag): stärkt die Beziehung. Ab 60 wird der Kunde zum Freund und bringt einen dauerhaften Vorteil.<br>Passanten mit „?“ eine Probe anbieten – oder gute Kunden empfehlen dich weiter (Beziehung 35).</small></div></div>`;
  } else {
    const E = EVENTS[s.event];
    if (E) h += `<div class="card offer"><div class="g">${E.icon} Heute: ${E.name}<small>${E.text}</small></div></div>`;
    h += '<div class="h">Ziele</div>';
    QUESTS.forEach((q, i) => {
      if (i > s.q + 2) return;
      const done = i < s.q, [v, max] = q.get(sim);
      h += `<div class="card${done ? ' on' : i === s.q ? ' offer' : ''}"><div class="g">${done ? '✔ ' : ''}${q.text}<small>${done ? 'Erledigt' : `${Math.min(v, max)}/${max} · Belohnung: ${rwText(q.rw)}`}</small></div></div>`;
    });
    h += `<div class="h">Mehr</div><div class="card"><div class="g help">Rang ${sim.rank}: ${RANKS[sim.rank - 1].name}<small>Tag ${s.day}</small></div></div>
    <div class="card"><div class="g help">Statistik<div class="stats">${statRows()}</div>${s.won ? '<button class="btn" data-fin>👑 Abspann ansehen</button>' : ''}</div></div>
    <div class="card"><div class="g help">So geht's<small>1. Samen in den Topf, gießen (Balken unter dem Topf).<br>2. Trockene Erde senkt die Qualität – Sterne bringen mehr Geld.<br>3. Reife Pflanze ernten, am Tisch abpacken.<br>4. Aufträge annehmen und rechtzeitig übergeben.<br>5. Auf den Boden oder einen Gegenstand tippen: hinlaufen.<br>5b. Nordviertel: durch die Gassen links und rechts neben den Häusern. Markthalle, Café, Club (ab 20 Uhr) und Kiezbahn.<br>6. Ab 20 Uhr schlafen: Pflanzen wachsen über Nacht.<br>6. Mischtisch (ab Rang 2): lose Ware + Zutat = Mischung mit höherem Preis. Jeder Kunde hat eine Lieblingsmischung (Kontakte) – die bringt extra Geld und Beziehung.<br>7. Team (ab Rang 3): Die Botanikerin gießt, erntet und pflanzt, der Abpacker packt, der Läufer liefert. Nebenzimmer (Rang 4) bringt Platz für 12 Töpfe.<br>8. Pflege: Dünger (+25 % Ertrag) im Shop; Schädlinge 🐛 sofort entfernen, sonst sinkt die Qualität.<br>8b. Park (durch das Tor in der Hecke): dort warten neue Kunden – und die Streife kommt nicht hin.<br>8c. Hafen (ganz im Osten, am besten mit Fahrrad): reiche Kunden, aber die Hafenbande (violetter Kegel) raubt dich aus, wenn sie dich mit Ware sieht. Jeder Deal dort bringt Einfluss – bei 100 % gehört der Hafen dir.<br>9. Verhandeln: „+20 %“ bei einer Anfrage – klappt eher bei guter Beziehung, sonst springt der Kunde ab. Ab 22 Uhr gibt es Nachtzuschlag 🌙, ab Rang 3 Großaufträge 📦 mit einem Tag Zeit.<br>9b. Markt: Im Handy unter „Aufträge“ steht die Nachfrage je Sorte. 🔥 = Sorte des Tages (+25 %). Verkaufst du am selben Tag sehr viel von einer Sorte, sinkt ihr Preis – also abwechseln.<br>10. Polizei: Bei einer Festnahme sind höchstens 10 Tütchen weg – der Rest liegt zuhause.<br> Der gelbe Kegel ist ihr Blick. Mit Ware darin steigt der Verdacht 👁, ein Deal im Kegel löst sofort Alarm aus. Zuhause bist du sicher.<br>11. Serie 🔥: Mehrere eigene Übergaben kurz hintereinander bringen Bonus – je weitere +5 %, höchstens +25 %.</small></div></div>
    <div class="card"><div class="g">Musik<small>Leise Hintergrundmusik</small></div><button class="btn no" data-music="1">${musicOn ? 'An' : 'Aus'}</button></div>
    <div class="card"><div class="g">Spielstand<small>Speichert automatisch · v${VERSION}</small></div><button class="btn no" data-reset="1">Neu anfangen</button></div>`;
  }
  body.innerHTML = h;
  const bm = $('bigmap'); if (bm) drawMap(bm.getContext('2d'), bm.width, bm.height, 2);
}
function fresh() { const b = $('phBody'); b.classList.remove('fresh'); void b.offsetWidth; b.classList.add('fresh'); b.scrollTop = 0; }
function openPhone(on) {
  phoneOpen = on; const ph = $('phone');
  if (on) { ph.classList.remove('out'); ph.hidden = false; fresh(); }
  else { ph.classList.add('out'); beep(520, 0.04); setTimeout(() => { if (!phoneOpen) ph.hidden = true; }, 170); }
  inp.id = null; inp.x = inp.z = 0; stick.style.display = 'none';
  if (on) { tab = sim.s.orders.some((o) => o.st === 'offer') ? 'msg' : 'home'; walkTo = null; view.tapMark(null); renderPhone(); beep(660, 0.05); }
}
$('phoneBtn').addEventListener('click', () => openPhone(true));
$('phClose').addEventListener('click', () => openPhone(false));
$('phone').addEventListener('click', (e) => {
  if (e.target === $('phone')) return openPhone(false);
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset;
  if (d.tab) { if (tab !== d.tab) { tab = d.tab; fresh(); beep(600, 0.04); } }
  else if (d.pin) { const q = PLACES.find((x) => x.id === d.pin); if (pin?.id === q.id) pin = null; else { const b = q.box, c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; pin = { id: q.id, x: c[0], z: c[1], text: q.name }; openPhone(false); toast(`${q.icon} Folge den Pfeilen: <b>${q.name}</b>`); return; } }
  else if (d.acc) { if (sim.accept(+d.acc)) beep(760, 0.1); }
  else if (d.dec) sim.decline(+d.dec);
  else if (d.hag) { sim.haggle(+d.hag); events(); }
  else if (d.buy) { if (sim.buy(d.buy)) SFX.cash(); }
  else if (d.music) { musicOn = !musicOn; localStorage.setItem('kk.music', musicOn ? '1' : '0'); if (music) music.on = musicOn; }
  else if ('fin' in d) { finale(); return; }
  else if (d.gift) { if (!sim.gift(d.gift)) return; events(); }
  else if (d.plan !== undefined) sim.s.plan = d.plan || null;
  else if (d.ctip) { if (!sim.crewTip(d.ctip)) return; SFX.cash(); events(); }
  else if (d.bra) brA = d.bra;
  else if (d.brb) brB = d.brb;
  else if (d.brt) brT = d.brt;
  else if (d.breed) { if (!sim.breed(brA, brB, brT)) return; events(); }
  else if (d.rename) { let n = null; try { n = prompt('Name deiner Sorte (höchstens 16 Zeichen):', STRAINS[d.rename].name); } catch {} if (!n || !sim.renameBreed(d.rename, n)) return; }
  else if (d.mixall) { sim.s.mixAll = sim.s.mixAll ? 0 : 1; persist(); renderPhone(); } else if (d.hire) { if (sim.hire(d.hire)) SFX.rank(); }
  else if (d.pal === 'auto' || d.pal === 'samp') { sim.s.pal[d.pal] = sim.s.pal[d.pal] === false; }
  else if (d.claim) { if (!sim.claim(d.claim)) return; events(); }
  else if (d.guard) { if (!sim.hireGuard(d.guard)) return; events(); }
  else if (d.spec) { const [id, k] = d.spec.split(':'); if (!sim.setSpec(id, k)) return; events(); }
  else if (d.boss) { if (!sim.callBoss(d.boss)) return; events(); }
  else if (d.strike) { if (!sim.strike(d.strike)) return; events(); }
  else if (d.arm) { if (!sim.armTurf(d.arm)) return; events(); }
  else if (d.scout) { if (!sim.scoutJoin()) return; events(); }
  else if (d.pal) { if (!(d.pal === 'join' ? sim.palJoin() : sim.palTip())) return; events(); }
  else if (d.fire) { if (t.dataset.sure) sim.fire(d.fire); else { t.dataset.sure = 1; t.textContent = 'Sicher?'; return; } }
  else if (d.reset) {
    if (t.dataset.sure) { wiped = true; localStorage.removeItem(KEY); location.reload(); return; }
    t.dataset.sure = 1; t.textContent = 'Wirklich?'; return;
  } else return;
  renderPhone();
});

// ---------- Schleife ----------
let wiped = false;
function persist() { if (wiped) return; try { localStorage.setItem(KEY, JSON.stringify(sim.s)); } catch {} }
let last = performance.now(), acc = 0, saveT = 0, holdT = 0, slow = 0;
const STEP = 1 / 60;
const keyless = () => inp.id === null && !keys.size;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  // Auto-Qualität: 3 s lang unter ~40 Bilder/s → eine Stufe runter
  if (running && !document.hidden) { slow = dt > 0.025 ? slow + dt : Math.max(0, slow - dt * 2); if (slow > 3) { slow = 0; view.lower(); } }
  if (music) music.tick(sim.chase ? 'chase' : sim.s.t >= 20.5 * 60 || sim.s.t < 6 * 60 ? 'night' : 'day');
  boothTick(dt);
  if (running && !phoneOpen && !modal) {
    let ix = inp.x, iz = inp.z;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
    if (walkTo && (ix || iz || sim.busy)) { walkTo = null; view.tapMark(null); }
    sim.visit(); acc += dt;
    while (acc >= STEP) { if (walkTo) [ix, iz] = autoWalk(STEP); else if (keyless(ix, iz)) ix = iz = 0; sim.move(ix, iz, STEP); sim.tick(STEP); acc -= STEP; }
    if (inp.hold && !sim.busy && (holdT += dt) > 0.12) { holdT = 0; const a = sim.action(); if (a?.ok) sim.act(); }
    if ((saveT += dt) > 10) { saveT = 0; persist(); }
    events();
  }
  if (!running || phoneOpen) thumbs();
  ambience(dt);
  view.demo = !running;
  view.update(running && !phoneOpen && !modal ? dt : 0, dt);
  hud();
}
requestAnimationFrame(frame);
addEventListener('resize', () => view.resize());
// iPhone-Web-App meldet die Bildgröße manchmal verspätet: mehrfach nachmessen
const relayout = () => [80, 350, 1000].forEach((ms) => setTimeout(() => view.resize(), ms));
addEventListener('pageshow', relayout); document.addEventListener('visibilitychange', () => { if (!document.hidden) relayout(); });
addEventListener('orientationchange', () => setTimeout(() => view.resize(), 300));
document.addEventListener('visibilitychange', () => { if (document.hidden) { persist(); ac?.suspend(); } else ac?.resume(); last = performance.now(); });
addEventListener('pagehide', persist);

function start() {
  if (running) return;
  running = true;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); music = new Music(ac); music.on = musicOn; } catch {}
  $('splash').classList.add('off'); document.body.classList.add('run');
  last = performance.now();
}
$('start').addEventListener('click', start); warm();
if (save) $('start').innerHTML = `Weiterspielen<small>Tag ${sim.s.day} · ${sim.s.money.toLocaleString('de-DE')} €</small>`;

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').then((reg) => {
    reg.update();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update(); });
  }).catch(() => {});
  let re = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!re && !running) { re = true; location.reload(); } });
}

// Testzugang
window.KK = {
  get sim() { return sim; }, view, start, openPhone, persist, get mg() { return mg; }, boothThrow,
  step(sec, ix = 0, iz = 0) { for (let i = 0; i < sec * 60; i++) { sim.move(ix, iz, STEP); sim.tick(STEP); } events(); },
  reset() { sim = new Sim(null); view.sim = sim; },
};

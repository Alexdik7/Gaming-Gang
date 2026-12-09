// Doppelkampf 2 gegen 2 (eigene, schlanke Szene): beide eigenen Mythen wählen Attacke und Ziel, Reihenfolge nach Tempo.
// Besonderheit „Nachsetzen“: Greifen beide eigenen Mythen in einer Runde dasselbe Ziel an, trifft der zweite Angriff 20 % stärker.
import { E, input, pressed, push, pop, sfx, tween, wait, fadeTo, easeOut } from '../engine.js';
import { Beast } from '../art/beasts.js';
import { SPECIES, MOVES, TYPES, STATUS, COMBO, eff } from '../data/data.js';
import { stat, maxHp, gainXp, ap, useAp, specOf, monName, abilOf, holdOf, bondUp } from '../data/mon.js';
import { panel, label, font, wrap, COL, choose } from '../ui/ui.js';
import { Vfx } from './vfx.js';
import { drawBg, bgTheme } from './bg.js';
import { WX, wxOf, wxMul, wxAcc, drawWx } from '../world/wx.js';
import { music } from '../audio/music.js';
import { learnMove } from '../ui/learn.js';
import { transition, drawShapeOf, evolveTeam } from './battle.js';
import { moveFx } from './moves_fx.js';

const STG = n => (n >= 0 ? (2 + n) / 2 : 2 / (2 - n));
const slot = m => ({ m, b: new Beast(specOf(m)), a: { in: 0, act: 0, hurt: 0, faint: 0, x: 0 }, stg: { atk: 0, def: 0, acc: 0 }, hp: m.hp, grd: 0, grdN: 0, chg: null, brk: 0 });

class Duo {
  constructor(G, o, res) {
    this.G = G; this.o = o; this.res = res; this.modal = true; this.s = G.state; this.vfx = new Vfx(); this.theme = bgTheme(G); this.wx = o.wx !== undefined ? o.wx : wxOf(G); this.text = ''; this.n = 0; this.mode = 'wait'; this.dmg = null; this.cur = -1; this.in = { dark: 0 }; this.shapes = []; this.flash = 0; this.parts = [];
    // Partnerkampf: eigene Spitzen-Mythe + die Mythe eines Verbündeten (der selbst entscheidet)
    if (o.partner) { this.P = [slot(this.s.team.find(m => m.hp > 0)), Object.assign(slot(o.partner.mons[0]), { ai: true })]; this.pq = o.partner.mons.slice(1); } else this.P = this.s.team.filter(m => m.hp > 0).slice(0, 2).map(slot);
    this.F = o.foes.slice(0, 2).map(slot); this.fq = o.foes.slice(2); this.claimed = new Set();
    this.run();
  }
  pos(side, i) { const h = E.LH - 150, W = E.LW; return side === 'f' ? { x: W * (i ? 0.80 : 0.56), y: h * (i ? 0.58 : 0.48) } : { x: W * (i ? 0.47 : 0.20), y: h * (i ? 0.97 : 0.88) }; }
  where(sl) { const i = this.P.indexOf(sl); return i >= 0 ? this.pos('p', i) : this.pos('f', this.F.indexOf(sl)); }
  msg(t, hold = 0.5) { this.text = t; this.n = 0; this.mode = 'msg'; this.hold = hold; return new Promise(r => (this.msgRes = r)); }
  bench() { const act = this.P.filter(s => !s.gone).map(s => s.m); return this.s.team.filter(m => m.hp > 0 && !act.includes(m) && !this.claimed.has(m)); }
  alive(side) { const L = side === 'p' ? this.P : this.F; return L.map((s, i) => i).filter(i => !L[i].gone && L[i].m.hp > 0); }
  update(dt) {
    this.vfx.update(dt);
    if (this.mode === 'msg') { const fast = this.s.flags.fast; this.n += dt * (fast ? 200 : 70); if (this.n >= this.text.length) { this.hold -= dt; if (pressed('a') || pressed('b') || input.tap || this.hold < (fast ? -0.2 : -0.9)) { this.mode = 'wait'; const r = this.msgRes; this.msgRes = null; r(); } } else if (pressed('a') || input.tap) this.n = 999; }
  }
  async run() {
    const o = this.o, s = this.s; music.push('battle'); fadeTo(0, 0.35); for (const sl of this.F) s.seen[sl.m.sp] = 1;
    await this.msg(o.partner ? `${o.trainer.name} stellen sich dir und ${o.partner.name} in den Weg!` : `${o.trainer.name} fordert dich zum Doppelkampf!`, 0.6);
    for (const sl of [...this.F, ...this.P]) { sfx.whoosh(); tween(0.35, k => (sl.a.in = k), easeOut); await wait(0.2); }
    sfx.cry(SPECIES[this.F[0].m.sp].cry); await wait(0.3); if (this.wx) await this.msg(WX[this.wx].msg);
    let result = null;
    while (!result) {
      const acts = []; this.claimed.clear(); for (const sl of [...this.P, ...this.F]) { sl.grd = 0; sl.brk = 0; }
      for (let i = 0; i < this.P.length; i++) { const sl = this.P[i]; if (sl.gone || sl.m.hp <= 0) continue; if (sl.chg) { acts.push({ t: 'move', side: 'p', sl, id: sl.chg, ti: sl.chgT }); continue; } if (sl.ai) { acts.push(this.ai(i, 'p')); continue; } this.cur = i; acts.push(await this.pick(i)); }
      this.cur = -1; for (const j of this.alive('f')) acts.push(this.ai(j));
      const spd = a => (a.t === 'switch' ? 1e6 : stat(a.sl.m, 5) * (a.sl.m.status === 'starre' ? 0.5 : 1) * (holdOf(a.sl.m).k === 'flink' ? 1.15 : 1) + Math.random());
      acts.forEach(a => (a.v = spd(a) + (a.t === 'move' ? (MOVES[a.id].pri || 0) * 1e5 : 0))); acts.sort((a, b) => b.v - a.v); this.hitOn = new Map();
      for (const a of acts) { if (result) break; if (a.t === 'switch') await this.swap(a.i, a.to); else await this.attack(a); result = await this.faints(); }
      if (!result) { await this.tick(); result = await this.faints(); }
    }
    if (result === 'win') { s.money += o.trainer.reward || 0; await this.msg(`${o.trainer.name}: ${o.trainer.lose || '…'}`, 0.8); if (o.trainer.reward) await this.msg(`Du erhältst ${o.trainer.reward} Kronen.`, 0.6); } else await this.msg('Dein ganzes Team ist erschöpft …', 0.8);
    await fadeTo(1, 0.35); music.pop(); pop(this); await evolveTeam(this.G); if (result === 'lose') await this.G.onLose(); await fadeTo(0, 0.35); this.res(result);
  }
  async pick(i) {
    const sl = this.P[i], m = sl.m;
    for (;;) {
      this.text = `Was soll ${m.name} tun?`; this.n = 999; const bench = this.bench(), tg = this.alive('f');
      if (!m.moves.some(id => ap(m, id) > 0)) return { t: 'move', side: 'p', sl, id: 'ringen', ti: tg[0] };
      const items = m.moves.map(id => { const M = MOVES[id]; return { label: M.n + (M.charge ? ' (lädt)' : M.pri ? ' (Vorrang)' : ''), right: `${TYPES[M.t].n}${M.p ? ' ' + M.p : ''} · ${ap(m, id)}`, off: ap(m, id) <= 0 }; }); if (bench.length) items.push({ label: 'Wechseln' });
      const c = await choose(items, { title: `${m.name} – Attacke wählen`, w: 210 });
      if (c === m.moves.length) { const b = await choose(bench.map(x => ({ label: `${x.name}  Lv ${x.lvl}`, right: `${Math.ceil(x.hp)}/${maxHp(x)}` })), { title: 'Wen einwechseln?', cancel: true, w: 200 }); if (b === null) continue; this.claimed.add(bench[b]); return { t: 'switch', sl, i, to: bench[b] }; }
      const id = m.moves[c], M = MOVES[id]; let ti = tg[0];
      if (!(M.k === 'stat' && (M.e?.self || M.e?.heal)) && tg.length > 1) { const t = await choose(tg.map(j => { const f = this.F[j].m, e = M.p ? eff(M.t, SPECIES[f.sp].types) : 1; return { label: `${f.name}  Lv ${f.lvl}`, right: e === 0 ? 'keine Wirkung' : e > 1 ? 'sehr wirksam' : e < 1 ? 'wenig wirksam' : '' }; }), { title: `${M.n} auf …`, cancel: true, w: 210 }); if (t === null) continue; ti = tg[t]; }
      return { t: 'move', side: 'p', sl, id, ti };
    }
  }
  ai(j, side = 'f') {
    const mine = side === 'f' ? this.F : this.P, other = side === 'f' ? this.P : this.F, sl = mine[j], m = sl.m, tg = this.alive(side === 'f' ? 'p' : 'f'); let best = null, bs = -1; if (sl.chg) return { t: 'move', side, sl, id: sl.chg, ti: sl.chgT };
    const danger = other.some(x => !x.gone && x.m.hp > 0 && x.chg), fk = m.hp / maxHp(m), nd = M => (M.e?.guard ? (sl.grdN ? 1 : danger ? 150 : 8) : M.e?.heal ? (fk < 0.4 ? 120 : 0) : 30);
    for (const id of m.moves) for (const ti of tg) { const M = MOVES[id], he = other[ti].m, sc = (M.p ? M.p * (M.charge && M.wx !== this.wx ? 0.55 : 1) * eff(M.t, SPECIES[he.sp].types) * (SPECIES[m.sp].types.includes(M.t) ? 1.5 : 1) : M.e?.status && he.status ? 0 : nd(M)) * (0.7 + Math.random() * 0.6); if (sc > bs) { bs = sc; best = { id, ti }; } }
    return { t: 'move', side, sl, id: best ? best.id : 'ringen', ti: best ? best.ti : tg[0] };
  }
  shape(o, dur) { const sh = { k: 0, seed: Math.random() * 99, ...o }; this.shapes.push(sh); return tween(dur, k => (sh.k = k)).then(() => (this.shapes = this.shapes.filter(x => x !== sh))); }
  // Dieselben Attacken-Abläufe wie im Einzelkampf: ein Adapter gibt moveFx die Plätze von Angreifer und Ziel
  async anim(id, side, sl, ts) { const o2 = side === 'p' ? 'f' : 'p', fp = this.where(sl), tp = this.where(ts), self = this; sl.a.to = tp; const B = { a: { [side]: sl.a, [o2]: ts.a }, pos: s => (s === side ? fp : tp), vfx: this.vfx, shape: (q, d) => this.shape(q, d), get flash() { return self.flash; }, set flash(v) { self.flash = v; } }; const r = await moveFx(B, id, side, o2); sl.a.dash = 0; sl.a.jump = 0; sl.a.act = 0; return r; }
  async lunge(sl, k = 1) { await tween(0.26, t => (sl.a.act = Math.sin(t * Math.PI) * k)); sl.a.act = 0; }
  async hpTo(sl) { const a = sl.hp, b = sl.m.hp; await tween(0.4, k => (sl.hp = a + (b - a) * k)); sl.hp = b; }
  async swap(i, to) { const old = this.P[i]; if (old.gone || to.hp <= 0) return; await this.msg(`${old.m.name}, zurück!`, 0.2); await tween(0.25, k => (old.a.in = 1 - k)); const sl = slot(to); this.P[i] = sl; sfx.whoosh(); await tween(0.35, k => (sl.a.in = k), easeOut); sfx.cry(SPECIES[to.sp].cry); await this.msg(`Los, ${to.name}!`, 0.3); }
  async attack(a) {
    const sl = a.sl, me = sl.m, side = a.side, mine = side === 'p' ? this.P : this.F, T = side === 'p' ? this.F : this.P; if (me.hp <= 0 || sl.gone || !mine.includes(sl)) return;
    let ti = a.ti; if (!T[ti] || T[ti].gone || T[ti].m.hp <= 0) ti = T.findIndex(s => !s.gone && s.m.hp > 0); if (ti < 0) return; const ts = T[ti], he = ts.m, M = MOVES[a.id], p = this.where(ts);
    if (me.status === 'schlaf') { if (--me.sleep > 0) return this.msg(`${me.name} schläft tief und fest.`, 0.35); delete me.status; await this.msg(`${me.name} wacht auf!`, 0.3); }
    if (me.status === 'starre' && Math.random() < 0.25) return this.msg(`${me.name} ist starr und kann sich nicht rühren!`, 0.4);
    const rel = sl.chg === a.id; sl.chg = null; if (!M.e?.guard) sl.grdN = 0; if (sl.brk) { sl.brk = 0; return this.msg(`${me.name} wurde aus dem Takt gebracht und muss sich neu sammeln!`, 0.4); }
    if (side === 'p' && a.id !== 'ringen' && !rel) useAp(me, a.id);
    if (M.charge && !rel && !(M.wx && M.wx === this.wx)) { sl.chg = a.id; sl.chgT = ti; const q = this.where(sl), col = TYPES[M.t].c; sfx.whoosh(); this.vfx.ring(q.x, q.y - 36, col, 40, 0.5, 0.9, 3); this.vfx.sparks(q.x, q.y - 36, 12, [col, '#ffffff'], 110); await this.lunge(sl, 0.3); return this.msg(`${me.name} sammelt Kraft für ${M.n}!`, 0.4); }
    const cw = M.charge && !rel ? 0.75 : 1; if (cw < 1) await this.msg(`${WX[this.wx].n} lädt ${M.n} sofort auf!`, 0.25);
    await this.msg(`${me.name} setzt ${M.n} ein!`, 0.15);
    if (!M.e?.guard && Math.random() * 100 > M.a * STG(sl.stg.acc) * wxAcc(this.wx, M.t)) { await this.lunge(sl, 0.5); return this.msg('Daneben!', 0.4); }
    const abM = abilOf(me), abH = abilOf(he);
    if (M.k === 'stat') {
      if (await this.anim(a.id, side, sl, ts) === false) await this.lunge(sl, 0.5);
      if (M.e?.guard) { if (Math.random() < 1 / (1 << sl.grdN)) { sl.grd = 1; sl.grdN++; const q = this.where(sl); this.vfx.ring(q.x, q.y - 36, '#ffe9a8', 36, 0.4, 0.9, 3); return this.msg(`${me.name} geht in Deckung!`, 0.35); } sl.grdN = 0; return this.msg(`${me.name} findet keine Deckung mehr!`, 0.4); }
      if (ts.grd && !M.e?.self && !M.e?.heal) return this.msg(`${he.name} ist in Deckung – es zeigt keine Wirkung.`, 0.4);
      if (M.e?.status) return this.inflict(ts, M.e.status, true);
      if (M.e?.heal) { me.hp = Math.min(maxHp(me), me.hp + Math.floor(maxHp(me) * M.e.heal)); sfx.heal(); await this.hpTo(sl); return this.msg(`${me.name} erholt sich.`, 0.4); }
      const tgS = M.e.self ? sl : ts; tgS.stg[M.e.stat] = Math.max(-4, Math.min(4, tgS.stg[M.e.stat] + M.e.by));
      return this.msg(`${{ atk: 'Angriff', def: 'Verteidigung', acc: 'Genauigkeit' }[M.e.stat]} von ${tgS.m.name} ${M.e.by > 0 ? 'steigt' : 'sinkt'}!`, 0.4);
    }
    if (abH === 'rueckenwind' && Math.random() < 0.12) { await this.lunge(sl, 0.5); return this.msg(`${he.name} weicht mit Rückenwind aus!`, 0.4); }
    const phys = M.k === 'phys', at = stat(me, phys ? 1 : 3) * (phys ? STG(sl.stg.atk) * (me.status === 'brand' ? 0.7 : 1) : 1), df = stat(he, phys ? 2 : 4) * (phys ? STG(ts.stg.def) : 1);
    const e = eff(M.t, SPECIES[he.sp].types), stab = SPECIES[me.sp].types.includes(M.t) ? 1.5 : 1, hA = holdOf(me), crit = abH !== 'steinhaut' && Math.random() < (abM === 'nachtjaeger' ? 1 / 7 : 1 / 14) * (hA.k === 'kralle' ? 2 : 1);
    const prev = this.hitOn.get(ts), ally = prev && prev.sl !== sl && mine.includes(prev.sl), cb = ally ? COMBO[prev.t + '>' + M.t] : null, follow = cb ? 1.3 : ally && side === 'p' ? 1.2 : 1;
    const mul = (hA.k === 'kraft' ? 1.1 : hA.k === 'type' && hA.type === M.t ? 1.2 : 1) * (holdOf(he).k === 'schutz' ? 0.9 : 1) * wxMul(this.wx, M.t) * (abM === 'notkraft' && stab > 1 && me.hp < maxHp(me) / 3 ? 1.4 : 1) * (phys && abH === 'steinhaut' ? 0.9 : 1) * follow * cw * (ts.grd ? 0.25 : 1);
    const dmg = Math.max(1, Math.floor((((2 * me.lvl / 5 + 2) * M.p * at / df) / 50 + 2) * 1.25 * stab * e * mul * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.15)));
    const tough = abH === 'zaeh' && he.hp === maxHp(he) && dmg >= he.hp && he.hp > 1, bd = he.bond || 0, loyal = !tough && side === 'f' && dmg >= he.hp && he.hp > 1 && bd >= 50 && Math.random() < (bd >= 80 ? 0.18 : 0.1);
    if (e === 0) { await this.lunge(sl, 0.5); sfx.bump(); return this.msg(`Es hat keine Wirkung auf ${he.name}!`, 0.4); }
    this.hitOn.set(ts, { sl, t: M.t });
    if (await this.anim(a.id, side, sl, ts) === false) { await this.lunge(sl, 1); const col = TYPES[M.t].c; this.vfx.burst(p.x, p.y - 36, 20, [col, '#ffffff'], 120, 5); this.vfx.ring(p.x, p.y - 36, col, 34, 0.35, 0.8, 3); this.vfx.sparks(p.x, p.y - 36, 10, [col, '#ffffff'], 150); }
    he.hp = tough || loyal ? 1 : Math.max(0, he.hp - dmg); const big = e > 1 || crit; (big ? sfx.strong : sfx.hit)(); E.shake = big ? 0.8 : 0.4; const d = (this.dmg = { x: p.x, y: p.y - 70, n: dmg, k: 0, big }); tween(0.9, k => (d.k = k)).then(() => { if (this.dmg === d) this.dmg = null; });
    const H = ts.a; tween(0.45, k => { H.hurt = (1 - k) * (Math.floor(k * 8) % 2 ? 0.2 : 0.9); H.x = Math.sin(k * 30) * 4 * (1 - k); }).then(() => { H.hurt = 0; H.x = 0; });
    await this.hpTo(ts);
    if (ts.grd) await this.msg(`${he.name} fängt den Angriff in der Deckung ab!`, 0.3); if (M.brk && ts.chg && he.hp > 0) { ts.chg = null; ts.brk = 1; await this.msg(`${he.name} verliert die gesammelte Kraft!`, 0.35); }
    if (cb) await this.msg(`Duo-Kombo „${cb}“! Der Angriff trifft deutlich härter.`, 0.4); else if (follow > 1) await this.msg('Nachsetzen! Der zweite Angriff trifft härter.', 0.3); if (crit) await this.msg('Volltreffer!', 0.3); if (e > 1) await this.msg('Das ist sehr wirksam!', 0.35); else if (e < 1) await this.msg('Das ist wenig wirksam …', 0.35);
    if (tough) await this.msg(`${he.name} hält dank Zähigkeit durch!`, 0.4); if (loyal) await this.msg(`${he.name} hält durch, um dich nicht zu enttäuschen!`, 0.4);
    if (he.hp > 0 && he.hp < maxHp(he) / 2 && holdOf(he).k === 'beere') { delete he.item; he.hp = Math.min(maxHp(he), he.hp + Math.floor(maxHp(he) / 4)); sfx.heal(); await this.hpTo(ts); await this.msg(`${he.name} frisst die Heilbeere.`, 0.35); }
    const touch = { glutpelz: 'brand', sporenhaut: 'gift', statik: 'starre' }[abH]; if (phys && touch && me.hp > 0 && !me.status && Math.random() < 0.2) await this.inflict(sl, touch);
    if (M.st && he.hp > 0 && !he.status && !ts.grd && Math.random() < M.st[1]) await this.inflict(ts, M.st[0]);
  }
  async inflict(sl, st, say) {
    const m = sl.m, types = SPECIES[m.sp].types, immune = (st === 'brand' && types.includes('glut')) || (st === 'starre' && types.includes('funke')) || (st === 'gift' && types.includes('flora')) || abilOf(m) === 'lichthuelle';
    if (m.status || immune) { if (say) await this.msg(immune ? `${m.name} ist dagegen gefeit.` : 'Es zeigt keine Wirkung.', 0.35); return; }
    if (holdOf(m).k === 'klar') { delete m.item; return this.msg(`${m.name} frisst die Klarbeere und bleibt gesund.`, 0.4); }
    m.status = st; if (st === 'schlaf') m.sleep = 2 + Math.floor(Math.random() * 3); const p = this.where(sl); sfx.bump(); this.vfx.burst(p.x, p.y - 36, 14, [STATUS[st].c, '#ffffff'], 90, 5);
    await this.msg({ brand: `${m.name} fängt Feuer!`, gift: `${m.name} wurde vergiftet!`, starre: `${m.name} erstarrt!`, schlaf: `${m.name} schläft ein!` }[st], 0.4);
  }
  async tick() {
    for (const sl of [...this.P, ...this.F]) { const m = sl.m; if (sl.gone || m.hp <= 0) continue;
      if (m.hp < maxHp(m) && abilOf(m) === 'quellkraft') { m.hp = Math.min(maxHp(m), m.hp + Math.max(1, Math.floor(maxHp(m) / 16))); await this.hpTo(sl); }
      if (m.status === 'brand' || m.status === 'gift') { m.hp = Math.max(0, m.hp - Math.max(1, Math.floor(maxHp(m) / (m.status === 'gift' ? 8 : 12)))); const p = this.where(sl); this.vfx.burst(p.x, p.y - 36, 8, [STATUS[m.status].c, '#ffffff'], 60, 4); sfx.hit(); await this.hpTo(sl); await this.msg(`${m.name} leidet unter ${m.status === 'gift' ? 'dem Gift' : 'dem Brand'}.`, 0.25); } }
  }
  async faints() {
    const s = this.s;
    for (let j = 0; j < this.F.length; j++) { const sl = this.F[j]; if (sl.gone || sl.m.hp > 0) continue; sfx.cry(SPECIES[sl.m.sp].cry * 0.6); await tween(0.45, k => (sl.a.faint = k)); sl.gone = true; await this.msg(`${sl.m.name} ist besiegt!`, 0.3);
      const xp = Math.floor(SPECIES[sl.m.sp].b.reduce((a, b) => a + b, 0) / 6 * sl.m.lvl / 4 * 1.5 * 1.35 * (1 + 0.05 * Object.keys(s.flags).filter(k => k.startsWith('orden_')).length)), who = this.P.filter(p => !p.gone && !p.ai && p.m.hp > 0).map(p => p.m), give = async (m, amt) => { for (const e of gainXp(m, amt)) { if (e.t === 'lvl') { sfx.get(); await this.msg(`${m.name} erreicht Level ${e.lvl}!`, 0.4); } if (e.t === 'learn') { if (e.full) await learnMove(m, e.id); else await this.msg(`${m.name} lernt ${MOVES[e.id].n}!`, 0.4); } if (e.t === 'evo') m.evoTo = e.to; } };
      for (const m of who) { const amt = Math.max(1, Math.floor(xp / who.length)); await this.msg(`${m.name} erhält ${amt} Erfahrung.`, 0.25); await give(m, amt); bondUp(m, 3); }
      if (s.bag.epteiler && !s.flags.epOff) for (const m of s.team.filter(m => m.hp > 0 && !who.includes(m) && m.lvl < 100)) await give(m, Math.max(1, Math.floor(xp * 0.5)));
      for (const p of this.P) if (!p.gone) p.hp = p.m.hp;
      if (this.fq.length) { const n = slot(this.fq.shift()); this.F[j] = n; s.seen[n.m.sp] = 1; sfx.whoosh(); await tween(0.35, k => (n.a.in = k), easeOut); sfx.cry(SPECIES[n.m.sp].cry); await this.msg(`${this.o.trainer.name} schickt ${n.m.name}.`, 0.3); } }
    for (let i = 0; i < this.P.length; i++) { const sl = this.P[i]; if (sl.gone || sl.m.hp > 0) continue; sfx.cry(SPECIES[sl.m.sp].cry * 0.6); await tween(0.45, k => (sl.a.faint = k)); sl.gone = true; await this.msg(`${sl.m.name} kann nicht mehr kämpfen!`, 0.4); this.claimed.clear();
      if (sl.ai) { if (this.pq?.length) { const n = Object.assign(slot(this.pq.shift()), { ai: true }); this.P[i] = n; sfx.whoosh(); await tween(0.35, k => (n.a.in = k), easeOut); await this.msg(`${this.o.partner.name} schickt ${n.m.name}.`, 0.3); } continue; }
      const bench = this.bench(); if (bench.length) { const b = bench.length === 1 ? 0 : await choose(bench.map(x => ({ label: `${x.name}  Lv ${x.lvl}`, right: `${Math.ceil(x.hp)}/${maxHp(x)}` })), { title: 'Wer springt ein?', w: 200 }); const n = slot(bench[b]); this.P[i] = n; sfx.whoosh(); await tween(0.35, k => (n.a.in = k), easeOut); sfx.cry(SPECIES[n.m.sp].cry); await this.msg(`Los, ${n.m.name}!`, 0.3); } }
    if (!this.alive('f').length && !this.fq.length) return 'win'; if (!this.alive('p').length || (this.o.partner && !this.P.some(p => !p.ai && !p.gone && p.m.hp > 0))) return 'lose'; return null;
  }
  drawWorld(c) {
    const W = E.LW, H = E.LH - 150; drawBg(c, this, W, H);
    const L = [...this.F.map((sl, i) => [sl, 'f', i]), ...this.P.map((sl, i) => [sl, 'p', i])].sort((a, b) => this.pos(a[1], a[2]).y - this.pos(b[1], b[2]).y);
    for (const [sl, side, i] of L) { const A = sl.a; if (A.in <= 0 || A.faint >= 1) continue; const p = this.pos(side, i), dir = side === 'p' ? 1 : -1, img = sl.b.render(E.t + i * 0.37, { back: side === 'p', act: A.act, hurt: A.hurt });
      c.globalAlpha = Math.min(1, A.in * 1.5) * (1 - A.faint); const dsh = A.dash || 0, to = A.to || p; c.drawImage(img, Math.round(p.x - 56 + A.x + dir * A.act * 16 + (1 - A.in) * dir * -90 + dsh * (to.x - p.x) * 0.72), Math.round(p.y - 98 + A.faint * 40 - dir * A.act * 6 + dsh * (to.y - p.y) * 0.72 - (A.jump || 0)), 112, 112); c.globalAlpha = 1; }
  }
  plate(c, sl, x, y, w, on) {
    const m = sl.m, mx = maxHp(m), k = Math.max(0, Math.min(1, sl.hp / mx)); panel(c, x, y, w, 23, { r: 6, line: on ? 'rgba(242,193,78,.95)' : 'rgba(255,255,255,.2)' }); c.globalAlpha = sl.gone ? 0.45 : 1;
    label(c, monName(m), x + 6, y + 3.5, 7.5, m.star ? COL.gold : COL.ink, 'left', 800); label(c, 'Lv ' + m.lvl, x + w - 6, y + 4, 6.5, COL.gold, 'right', 700);
    if (m.status && m.hp > 0) { const S = STATUS[m.status]; c.fillStyle = S.c; c.beginPath(); c.roundRect(x + w - 44, y + 3.5, 15, 7.5, 3.5); c.fill(); label(c, S.k, x + w - 36.5, y + 4.8, 4.8, '#10141f', 'center', 800); }
    c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.roundRect(x + 6, y + 14.5, w - 12, 5, 2.5); c.fill(); if (k > 0) { c.fillStyle = k > 0.5 ? '#4ad87a' : k > 0.2 ? '#f2b632' : '#f05a5a'; c.beginPath(); c.roundRect(x + 7, y + 15.5, Math.max(2, (w - 14) * k), 3, 1.5); c.fill(); } c.globalAlpha = 1;
  }
  drawUI(c) {
    const W = E.LW, H = E.LH, h = H - 150; if (this.wx) drawWx(c, this.wx, W, h, E.t, 0.8);
    for (const sh of this.shapes) drawShapeOf(this, c, sh); this.vfx.draw(c); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (this.flash > 0) { c.fillStyle = `rgba(255,255,255,${this.flash})`; c.fillRect(0, 0, W, H); }
    this.F.forEach((sl, i) => this.plate(c, sl, 6, 8 + E.top + i * 26, 104, false)); this.P.forEach((sl, i) => this.plate(c, sl, W - 110, h - 58 + i * 26 - 46, 104, i === this.cur));
    if (this.cur >= 0 && this.P[this.cur]) { const p = this.pos('p', this.cur), y = p.y - 104 + Math.sin(E.t * 6) * 3; c.fillStyle = COL.gold; c.beginPath(); c.moveTo(p.x - 6, y); c.lineTo(p.x + 6, y); c.lineTo(p.x, y + 8); c.fill(); }
    if (this.dmg) { const d = this.dmg; c.globalAlpha = 1 - d.k * d.k; label(c, '-' + d.n, d.x, d.y - d.k * 22, d.big ? 15 : 12, d.big ? COL.gold : '#ffffff', 'center', 800); c.globalAlpha = 1; }
    panel(c, 8, h + 6, W - 16, 46, { r: 8, line: 'rgba(242,193,78,.8)' }); c.font = font(9, 600); wrap(c, this.text.slice(0, Math.floor(this.n)), W - 40).slice(0, 3).forEach((l, i) => label(c, l, 18, h + 12 + i * 12, 9, COL.ink, 'left', 600));
    label(c, 'DOPPELKAMPF', W / 2, h + 60, 7, COL.teal, 'center', 800); label(c, 'Beide Mythen auf dasselbe Ziel = Nachsetzen (+20 %)', W / 2, h + 72, 6.5, COL.dim, 'center', 500);
  }
}
export const duo = async (G, o) => { await transition('trainer'); return new Promise(res => push(new Duo(G, o, res))); };

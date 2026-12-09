// Kampf: lebende Kreaturen, Effekt-Partikel je Typ, große Tipp-Kacheln. Ablauf als async-Kette.
import { E, input, pressed, push, pop, tween, wait, easeOut, back, sfx, rnd, fadeTo } from '../engine.js';
import { Beast } from '../art/beasts.js';
import { actor } from '../art/actors.js';
import { drawIcon, ballColor } from '../art/icons.js';
import { moveFx, drawExtra } from './moves_fx.js';
import { Vfx, RAMP } from './vfx.js';
import { drawBg, bgTheme } from './bg.js';
import { SPECIES, MOVES, TYPES, ITEMS, STATUS, ABIL, STATN, eff } from '../data/data.js';
import { FELD } from '../world/feld.js';
import { moveNote, stat, maxHp, gainXp, mkMon, ap, apMax, useAp, catchRate, specOf, monName, catchP, abilOf, holdOf, bondUp } from '../data/mon.js';
import { WX, wxOf, wxMul, wxAcc, drawWx } from '../world/wx.js';
import { nameEntry } from '../intro.js';
import { panel, label, font, wrap, COL, choose, say, ask, selFrame, pointer } from '../ui/ui.js';
import { music } from '../audio/music.js';
import { learnMove } from '../ui/learn.js';

const STG = n => (n >= 0 ? (2 + n) / 2 : 2 / (2 - n));
const FXC = { hit: ['#ffffff', '#ffe9a8'], slash: ['#ffffff', '#cfe8ff'], leaf: ['#63bd68', '#b8f08a', '#f2e060'], fire: ['#ffd040', '#f07a2a', '#e8401a'], water: ['#9ad4ff', '#3a9cf0', '#e8f8ff'], wind: ['#e0f8ff', '#8ad8e8', '#ffffff'], rock: ['#b09060', '#8a6a48', '#d8c098'], spark: ['#fff8a0', '#f2d040', '#ffffff'], dark: ['#8060b8', '#3a2a58', '#c8a8ff'], light: ['#fff8d0', '#ffe890', '#ffffff'], roar: ['#ffffff'], buff: ['#ffb24a', '#ffe9a8'], heal: ['#7dffb0', '#e8fff0'] };

class Battle {
  constructor(G, o, res) {
    this.G = G; this.o = o; this.res = res; this.modal = true; this.s = G.state; this.foes = o.foes; this.fi = 0; this.pi = this.s.team.findIndex(m => m.hp > 0);
    this.parts = []; this.text = ''; this.n = 0; this.mode = 'wait'; this.items = []; this.sel = 0; this.stg = { p: { atk: 0, def: 0, acc: 0 }, f: { atk: 0, def: 0, acc: 0 } };
    // Taktik: Deckung (grd, Folge-Zähler grdN), Kraftsammeln (chg = Attacke), aus dem Takt gebracht (brk)
    this.grd = { p: 0, f: 0 }; this.grdN = { p: 0, f: 0 }; this.chg = { p: null, f: null }; this.brk = {};
    this.a = { p: { in: 0, act: 0, hurt: 0, faint: 0, x: 0 }, f: { in: 0, act: 0, hurt: 0, faint: 0, x: 0 } }; this.flash = 0; this.orb = null; this.shapes = []; this.vfx = new Vfx(); this.theme = bgTheme(G); this.wx = o.wx !== undefined ? o.wx : wxOf(G); this.in = { bars: 1, dark: 0, tr: 0, pl: 0, vs: 0 }; this.used = new Set([this.pi]);
    this.setBeasts(); this.hp = { p: this.P.hp, f: this.F.hp }; this.xpK = this.xpFrac();
    this.run();
  }
  get P() { return this.s.team[this.pi]; } get F() { return this.foes[this.fi]; }
  setBeasts() { this.bP = new Beast(specOf(this.P)); this.bF = new Beast(specOf(this.F)); }
  xpFrac() { const m = this.P, a = m.lvl ** 3, b = (m.lvl + 1) ** 3; return Math.max(0, Math.min(1, (m.xp - a) / (b - a))); }
  pos(side) { const h = E.LH - 150; return side === 'f' ? { x: E.LW * 0.70, y: h * 0.50 } : { x: E.LW * 0.30, y: h * 0.90 }; }
  // ---------------------------------------------------------------- Ablauf
  async run() {
    const o = this.o, s = this.s, I = this.in, F = this.F, cryF = () => sfx.cry(SPECIES[F.sp].cry); music.push(o.boss || o.epic ? 'boss' : 'battle'); s.seen[F.sp] = 1;
    fadeTo(0, 0.35); tween(0.9, k => (I.bars = 1 - k * 0.55));
    if (o.trainer) {
      // Trainer: beide Figuren laufen ein, VS-Einblendung, Wurf des Siegelsteins
      tween(0.55, k => (I.pl = k), easeOut); await tween(0.55, k => (I.tr = k), easeOut); sfx.strong(); E.shake = 0.5; await tween(0.28, k => (I.vs = k), back); await this.msg(`${o.trainer.name} fordert dich heraus!`, 0.6); await tween(0.2, k => (I.vs = 1 - k)); I.vs = 0;
      await this.throwIn('f'); tween(0.35, k => (I.tr = 1 + k)); cryF(); await this.msg(`${o.trainer.name} schickt ${F.name}.`, 0.4);
    } else if (o.boss) {
      I.dark = 1; await tween(0.9, k => (this.a.f.in = k), easeOut); for (let i = 0; i < 3; i++) { this.flash = 0.8; sfx.strong(); E.shake = 0.7; await tween(0.22, k => (this.flash = 0.8 * (1 - k))); await wait(0.12); }
      cryF(); E.shake = 1.2; tween(0.4, k => (I.dark = 1 - k)); await this.hop('f'); await this.msg(`${o.boss} bäumt sich auf!`, 0.5); tween(0.4, k => (I.pl = k), easeOut);
    } else {
      // Wild: Schatten im Gras, dann zeigt sich die Mythe
      I.dark = 1; for (let i = 0; i < 16; i++) { const p = this.pos('f'); this.parts.push({ x: p.x + rnd(-30, 30), y: p.y - rnd(0, 12), vx: rnd(-40, 40), vy: -rnd(30, 90), g: 200, l: rnd(0.4, 0.8), ml: 0.8, c: i % 2 ? '#63bd68' : '#9fe07a', s: 3 }); }
      sfx.whoosh(); await tween(0.6, k => (this.a.f.in = k), easeOut); await wait(0.15); cryF(); tween(0.3, k => (I.dark = 1 - k)); await this.hop('f'); tween(0.4, k => (I.pl = k), easeOut); await this.msg(`Eine wilde Mythe erscheint: ${F.name}!`, 0.5); if (F.star) { const p = this.pos('f'); sfx.get(); this.flash = 0.4; tween(0.4, k => (this.flash = 0.4 * (1 - k))); this.vfx.sparks(p.x, p.y - 40, 40, ['#ffffff', '#fff8a0', '#ffd23a'], 220); this.vfx.ring(p.x, p.y - 40, '#fff8a0', 60, 0.6, 0.9, 3); await this.msg(`Sie schimmert in einer anderen Farbe – eine Sternform!`, 0.6); }
    }
    this.text = `Los, ${this.P.name}!`; this.n = 99; await this.throwIn('p'); tween(0.35, k => (I.pl = 1 + k)); sfx.cry(SPECIES[this.P.sp].cry); tween(0.4, k => (I.bars = 0.45 * (1 - k))); await this.msg(`Los, ${this.P.name}!`, 0.4); if (this.wx) await this.msg(WX[this.wx].msg, 0.5);
    let result = null; this.turn = 0;
    while (!result) {
      this.grd.p = this.grd.f = 0; this.brk = {};
      const act = this.chg.p && this.P.hp > 0 ? { t: 'move', id: this.chg.p } : await this.choose(); if (act.t === 'flee') { sfx.whoosh(); await this.msg('Du ziehst dich zurück.'); result = 'flee'; break; }
      const foeMove = this.chg.f || this.aiMove(); const turnNow = this.turn, pr = id => MOVES[id].pri || 0;
      const spd = m => stat(m, 5) * (m.status === 'starre' ? 0.5 : 1) * (holdOf(m).k === 'flink' ? 1.15 : 1), first = act.t !== 'move' || pr(act.id) > pr(foeMove) || (pr(act.id) === pr(foeMove) && spd(this.P) >= spd(this.F));
      const order = first ? ['p', 'f'] : ['f', 'p'];
      for (const side of order) {
        if (result) break;
        if (side === 'p') { if (act.t === 'move') await this.attack('p', act.id); else if (act.t === 'item') { const r = await this.useItem(act.k); if (r === 'caught') result = 'win'; } else if (act.t === 'switch') await this.swap(act.i); }
        else if (this.F.hp > 0) { if (this.bait > 0 && Math.random() < 0.45) { await tween(0.3, k => (this.a.f.act = Math.sin(k * Math.PI) * 0.4)); this.a.f.act = 0; await this.msg(`${this.F.name} knabbert genüsslich an der Lockbeere.`, 0.4); } else await this.attack('f', foeMove); }
        if (!result) { const r = await this.checkFaint(); if (r === 'next') break; result = r; }
      }
      if (!result) { await this.statusTick(); const r = await this.checkFaint(); if (r && r !== 'next') result = r; }
      this.turn = turnNow + 1; if (this.bait > 0 && --this.bait === 0 && !result) await this.msg(`${this.F.name} hat die Lockbeere aufgefressen.`, 0.3);
    }
    if (result === 'win' && o.trainer) { s.money += o.trainer.reward || 0; await this.msg(`${o.trainer.name}: ${o.trainer.lose || '…'}`); if (o.trainer.reward) await this.msg(`Du erhältst ${o.trainer.reward} Kronen.`); }
    if (result === 'lose') await this.msg('Dein ganzes Team ist erschöpft …');
    await fadeTo(1, 0.35); music.pop(); pop(this); await this.evolve(); if (result === 'lose') await this.G.onLose(); await fadeTo(0, 0.35); this.res(result);
  }
  async hop(side) { const A = this.a[side]; await tween(0.32, k => (A.act = Math.sin(k * Math.PI) * 0.5)); A.act = 0; }
  // Siegelstein fliegt im Bogen von der Figur zum Platz, Lichtblitz, Kreatur springt heraus
  async throwIn(side) {
    const p = this.pos(side), dir = side === 'p' ? -1 : 1, a = { x: p.x + dir * 34, y: p.y - 60 }, b = { x: p.x, y: p.y - 30 }; this.orb = { x: a.x, y: a.y, r: 0 }; sfx.whoosh();
    await tween(0.38, k => { this.orb.x = a.x + (b.x - a.x) * k; this.orb.y = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 34; this.orb.r = k * 9; });
    this.orb = null; this.flash = 0.5; tween(0.25, k => (this.flash = 0.5 * (1 - k))); sfx.get(); this.burst(b, ['#58d8e8', '#ffffff', '#f2c14e'], 22, 110); this.shapes.push({ kind: 'ring', x: b.x, y: b.y, k: 0, c: '#9fe8f4' }); const sh = this.shapes[this.shapes.length - 1]; tween(0.4, k => (sh.k = k)).then(() => (this.shapes = this.shapes.filter(x => x !== sh)));
    await tween(0.4, k => (this.a[side].in = k), back);
  }
  // Zielen: der äußere Ring zieht sich zusammen – drücken, wenn er den inneren trifft. 0 daneben, 1 ok, 2 gut, 3 perfekt
  // Wurf-Timing wie in Sternflut: Ring 44 → 6 um die Kreatur, Ziel-Radius 12. Trefferzonen: <2,2 PERFEKT ×2,4 · <5 Super ×1,7 · <9 Gut ×1,3 · sonst Daneben ×1. Nach drei Umläufen fliegt der Wurf von selbst (Daneben).
  // Zweite Chance: 0,75 s Zeit, A zu drücken
  grabQ() { this.grab = { t: 0, dur: 0.75 }; this.mode = 'grab'; return new Promise(r => (this.grabRes = r)); }
  ballCond(I) { const F = this.F, S = SPECIES[F.sp], W = this.G.world, t = this.turn || 0;
    switch (I.cond) { case 'nacht': return W?.night?.() || W?.M?.indoor ? 3.5 : 1; case 'flut': return S.types.includes('flut') || this.theme === 'see' ? 3.5 : 1; case 'tempo': return t === 0 ? 4 : 0.6; case 'echo': return Math.min(4, 1 + t * 0.6); case 'splitter': return F.hp <= maxHp(F) * 0.25 ? 5 : 0.4; case 'schlummer': return F.status ? 4 : 0.8; case 'typ': return S.types.some(t => I.typ.includes(t)) ? 3.5 : 1; case 'schwer': { const b = S.b.reduce((a, x) => a + x, 0); return b >= 460 ? 3.5 : b >= 400 ? 2.2 : b >= 340 ? 1.2 : 0.6; } case 'kette': { const ch = this.s.chain; return ch && ch.sp === F.sp ? Math.min(4, 1 + ch.n * 0.5) : 1; } case 'stern': return F.star ? 8 : 0.5; } return 1; }
  aimThrow(col) { this.text = 'Im richtigen Moment A drücken oder tippen!'; this.n = 99; const cr = SPECIES[this.F.sp].cr ?? catchRate(SPECIES[this.F.sp]); this.aim = { t: 0, col, spd: 0.98 + (255 - cr) / 255 * 0.55, feint: cr <= 90 || this.F.star, target: 12, q: null }; this.mode = 'aim'; return new Promise(r => (this.aimRes = r)); }
  aimR() { const a = this.aim, k = (a.t * a.spd + (a.feint ? Math.sin(a.t * 3.3) * 0.11 : 0) + 4) % 1; return 44 - k * 38; }
  aimHit(miss) { const A = this.aim, d = miss ? 99 : Math.abs(this.aimR() - A.target), g = d < 2.2 ? 3 : d < 5 ? 2 : d < 9 ? 1 : 0, G2 = [['Daneben…', 1, '#a0a0a0'], ['Gut!', 1.3, '#7ad05a'], ['Super!', 1.7, '#3aa8ff'], ['PERFEKT!', 2.4, '#ffd23a']][g]; A.q = g; A.rr = this.aimR(); A.k = 0; A.pop = G2; (g === 3 ? sfx.get : g ? sfx.ok : sfx.bump)(); const t = this.pos('f'); if (g === 3) { this.flash = 0.25; tween(0.3, k => (this.flash = 0.25 * (1 - k))); for (let i = 0; i < 22; i++) { const an = i / 22 * 6.28; this.vfx.add({ kind: 'spark', x: t.x, y: t.y - 38, vx: Math.cos(an) * 110, vy: Math.sin(an) * 80, l: 0.5, s0: 2, ramp: i % 2 ? ['#ffd23a'] : ['#ffffff'] }); } } tween(0.55, k => (A.k = k)).then(() => { this.mode = 'wait'; const r = this.aimRes; this.aim = null; r({ grade: g, mult: G2[1] }); }); }
  evolve() { return evolveTeam(this.G); }
  // Gegner-Verhalten: Wilde handeln meist aus dem Bauch, Trainer und Hallenmeister wägen ab – K.o. suchen, Zustände nur wenn sinnvoll, heilen bei wenig KP, Deckung gegen gesammelte Kraft.
  aiMove() {
    const F = this.F, P = this.P, tp = SPECIES[P.sp].types, smart = this.o.boss || this.o.epic ? 0.92 : this.o.trainer ? 0.7 : 0.3;
    if (Math.random() > smart) { const ok = F.moves.filter(id => !MOVES[id].p || eff(MOVES[id].t, tp) > 0), L = ok.length ? ok : F.moves; return L[Math.floor(Math.random() * L.length)]; }
    const est = M => { const ph = M.k === 'phys'; return (((2 * F.lvl / 5 + 2) * M.p * stat(F, ph ? 1 : 3) * (ph ? STG(this.stg.f.atk) : 1) / (stat(P, ph ? 2 : 4) * (ph ? STG(this.stg.p.def) : 1))) / 50 + 2) * 1.25 * (SPECIES[F.sp].types.includes(M.t) ? 1.5 : 1) * eff(M.t, tp) * wxMul(this.wx, M.t); };
    const imm = st => (st === 'brand' && tp.includes('glut')) || (st === 'starre' && tp.includes('funke')) || (st === 'gift' && tp.includes('flora')), fk = F.hp / maxHp(F);
    let best = F.moves[0], bs = -1e9;
    for (const id of F.moves) { const M = MOVES[id], e = M.e || {}; let sc;
      if (M.p) { const now = !M.charge || M.wx === this.wx, d = est(M) * (M.charge ? (now ? 0.75 : 0.5) : 1) * Math.min(100, M.a) / 100; sc = Math.min(d, P.hp) / maxHp(P) * 100 + (d >= P.hp && now ? 60 + (M.pri ? 20 : 0) : 0) + (M.brk && this.chg.p ? 50 : 0); }
      else if (e.guard) sc = this.grdN.f ? 2 : this.chg.p ? 120 : 9;
      else if (e.status) sc = P.status || imm(e.status) ? 0 : fk > 0.5 ? 48 : 22;
      else if (e.heal) sc = fk < 0.4 ? 90 : fk < 0.6 ? 35 : 0;
      else { const st = this.stg[e.self ? 'f' : 'p'][e.stat]; sc = Math.abs(st) >= 2 ? 0 : this.turn < 2 && fk > 0.6 ? 34 : 14; }
      sc *= rnd(0.85, 1.15); if (sc > bs) { bs = sc; best = id; } }
    return best;
  }
  async attack(side, id) {
    const me = side === 'p' ? this.P : this.F, he = side === 'p' ? this.F : this.P, o = side === 'p' ? 'f' : 'p', M = MOVES[id], A = this.a[side];
    if (me.hp <= 0) return;
    const rel = this.chg[side] === id; this.chg[side] = null; if (!M.e?.guard) this.grdN[side] = 0;
    if (this.brk[side]) { this.brk[side] = 0; return this.msg(`${me.name} wurde aus dem Takt gebracht und muss sich neu sammeln!`, 0.45); }
    if (me.status === 'schlaf') { if (--me.sleep > 0) { for (let i = 0; i < 3; i++) this.vfx.add({ kind: 'smoke', add: false, x: this.pos(side).x + 10 + i * 6, y: this.pos(side).y - 70 - i * 8, vx: 6, vy: -14, l: 0.9, s0: 3 + i, s1: 5 + i, a: 0.7, ramp: ['#d8e8ff'] }); return this.msg(`${me.name} schläft tief und fest.`, 0.45); } delete me.status; await this.msg(`${me.name} wacht auf!`, 0.35); }
    if (me.status === 'starre' && Math.random() < 0.25) { tween(0.3, k => (A.x = Math.sin(k * 40) * 2)).then(() => (A.x = 0)); this.vfx.sparks(this.pos(side).x, this.pos(side).y - 36, 8, ['#fff8a0', '#f2d040'], 90); return this.msg(`${me.name} ist starr und kann sich nicht rühren!`, 0.45); }
    if (side === 'p' && id !== 'ringen' && !rel) useAp(me, id);
    if (M.charge && !rel && !(M.wx && M.wx === this.wx)) { this.chg[side] = id; const p = this.pos(side), col = TYPES[M.t].c; sfx.whoosh(); this.vfx.ring(p.x, p.y - 36, col, 44, 0.5, 0.9, 3); this.vfx.sparks(p.x, p.y - 36, 14, [col, '#ffffff'], 110); await tween(0.4, k => (A.act = Math.sin(k * Math.PI) * 0.3)); A.act = 0; return this.msg(`${me.name} sammelt Kraft für ${M.n}!`, 0.45); }
    const cw = M.charge && !rel ? 0.75 : 1; if (cw < 1) await this.msg(`${WX[this.wx].n} lädt ${M.n} sofort auf!`, 0.3);
    await this.msg(`${side === 'f' && !this.o.trainer && !this.o.boss ? 'Wildes ' : ''}${me.name} setzt ${M.n} ein!`, 0.25);
    if (!M.e?.guard && Math.random() * 100 > M.a * STG(this.stg[side].acc) * wxAcc(this.wx, M.t)) { await this.lunge(side, 0.5); return this.msg('Daneben!', 0.5); }
    const abM = abilOf(me), abH = abilOf(he);
    if (M.k !== 'stat' && abH === 'rueckenwind' && Math.random() < 0.12) { await this.lunge(side, 0.5); return this.msg(`${he.name} weicht mit Rückenwind aus!`, 0.5); }
    if (M.k === 'stat') {
      if (await moveFx(this, id, side, o) === false) { await tween(0.3, k => (A.act = Math.sin(k * Math.PI) * 0.6)); A.act = 0; await this.fx(M.fx, M.e?.self || M.e?.heal ? side : o, side); }
      if (M.e?.guard) { if (Math.random() < 1 / (1 << this.grdN[side])) { this.grd[side] = 1; this.grdN[side]++; const p = this.pos(side); this.vfx.ring(p.x, p.y - 36, '#ffe9a8', 40, 0.4, 0.9, 3); return this.msg(`${me.name} geht in Deckung!`, 0.4); } this.grdN[side] = 0; return this.msg(`${me.name} findet keine Deckung mehr!`, 0.45); }
      if (this.grd[o] && !M.e?.self && !M.e?.heal) return this.msg(`${he.name} ist in Deckung – es zeigt keine Wirkung.`, 0.45);
      if (M.e?.status) return this.inflict(he, o, M.e.status, true);
      if (M.e?.heal) { me.hp = Math.min(maxHp(me), me.hp + Math.floor(maxHp(me) * M.e.heal)); sfx.heal(); await this.hpTo(side); return this.msg(`${me.name} erholt sich.`, 0.5); }
      const tg = M.e.self ? side : o, st = this.stg[tg]; st[M.e.stat] = Math.max(-4, Math.min(4, st[M.e.stat] + M.e.by));
      return this.msg(`${{ atk: 'Angriff', def: 'Verteidigung', acc: 'Genauigkeit' }[M.e.stat]} von ${(M.e.self ? me : he).name} ${M.e.by > 0 ? 'steigt' : 'sinkt'}!`, 0.5);
    }
    const phys = M.k === 'phys', at = stat(me, phys ? 1 : 3) * (phys ? STG(this.stg[side].atk) * (me.status === 'brand' ? 0.7 : 1) : 1), df = stat(he, phys ? 2 : 4) * (phys ? STG(this.stg[o].def) : 1);
    const e = eff(M.t, SPECIES[he.sp].types), stab = SPECIES[me.sp].types.includes(M.t) ? 1.5 : 1, crit = abH !== 'steinhaut' && Math.random() < (abM === 'nachtjaeger' ? 1 / 7 : 1 / 14) * (holdOf(me).k === 'kralle' ? 2 : 1), hA = holdOf(me), hold = (hA.k === 'kraft' ? 1.1 : hA.k === 'type' && hA.type === M.t ? 1.2 : 1) * (holdOf(he).k === 'schutz' ? 0.9 : 1) * wxMul(this.wx, M.t), nk = abM === 'notkraft' && stab > 1 && me.hp < maxHp(me) / 3 ? 1.4 : 1;
    const dmg = Math.max(1, Math.floor((((2 * me.lvl / 5 + 2) * M.p * at / df) / 50 + 2) * 1.25 * stab * e * nk * hold * cw * (this.grd[o] ? 0.25 : 1) * (phys && abH === 'steinhaut' ? 0.9 : 1) * (crit ? 1.5 : 1) * rnd(0.85, 1))), tough = abH === 'zaeh' && he.hp === maxHp(he) && dmg >= he.hp && he.hp > 1, bd = he.bond || 0, loyal = !tough && o === 'p' && dmg >= he.hp && he.hp > 1 && bd >= 50 && Math.random() < (bd >= 80 ? 0.18 : 0.1);
    if (e === 0) { await this.lunge(side, 0.5); sfx.bump(); return this.msg(`Es hat keine Wirkung auf ${he.name}!`, 0.5); }
    if (await moveFx(this, id, side, o) === false) await this.lunge(side, 1, () => this.fx(M.fx, o, side));
    he.hp = tough || loyal ? 1 : Math.max(0, he.hp - dmg); const big = e > 1 || crit; (big ? sfx.strong : sfx.hit)(); E.shake = big ? 0.8 : 0.4; this.pop = { side: o, n: dmg, k: 0, big }; tween(0.9, k => (this.pop.k = k)).then(() => (this.pop = null));
    const H = this.a[o]; tween(0.45, k => { H.hurt = (1 - k) * (Math.floor(k * 8) % 2 ? 0.2 : 0.9); H.x = Math.sin(k * 30) * 4 * (1 - k); }).then(() => { H.hurt = 0; H.x = 0; });
    await this.hpTo(o);
    if (this.grd[o]) await this.msg(`${he.name} fängt den Angriff in der Deckung ab!`, 0.35); if (M.brk && this.chg[o] && he.hp > 0) { this.chg[o] = null; this.brk[o] = 1; await this.msg(`${he.name} verliert die gesammelte Kraft!`, 0.4); }
    if (crit) await this.msg('Volltreffer!', 0.4); if (e > 1) await this.msg('Das ist sehr wirksam!', 0.45); else if (e < 1) await this.msg('Das ist wenig wirksam …', 0.45);
    if (nk > 1) await this.msg(`Notkraft verleiht ${me.name} Stärke!`, 0.35); if (tough) await this.msg(`${he.name} hält dank Zähigkeit durch!`, 0.45); if (loyal) await this.msg(`${he.name} hält durch, um dich nicht zu enttäuschen!`, 0.5);
    if (he.hp > 0 && he.hp < maxHp(he) / 2 && holdOf(he).k === 'beere') { delete he.item; he.hp = Math.min(maxHp(he), he.hp + Math.floor(maxHp(he) / 4)); sfx.heal(); await this.hpTo(o); await this.msg(`${he.name} frisst die Heilbeere.`, 0.4); }
    const touch = { glutpelz: 'brand', sporenhaut: 'gift', statik: 'starre' }[abH]; if (phys && touch && me.hp > 0 && !me.status && Math.random() < 0.2) { await this.msg(`${ABIL[abH].n} von ${he.name}!`, 0.3); await this.inflict(me, side, touch); }
    if (M.st && he.hp > 0 && !he.status && !this.grd[o] && Math.random() < M.st[1]) await this.inflict(he, o, M.st[0]);
  }
  // Zustand zufügen. Glut-Mythen brennen nicht, Funke-Mythen erstarren nicht, Flora-Mythen sind gegen Gift gefeit.
  async inflict(m, side, st, say) {
    const types = SPECIES[m.sp].types, immune = (st === 'brand' && types.includes('glut')) || (st === 'starre' && types.includes('funke')) || (st === 'gift' && types.includes('flora'));
    if (!immune && abilOf(m) === 'lichthuelle') { if (say) await this.msg(`Die Lichthülle schützt ${m.name}.`, 0.4); return; }
    if (m.status || immune) { if (say) await this.msg(immune ? `${m.name} ist dagegen gefeit.` : 'Es zeigt keine Wirkung.', 0.4); return; }
    if (holdOf(m).k === 'klar') { delete m.item; return this.msg(`${m.name} frisst die Klarbeere und bleibt gesund.`, 0.45); }
    m.status = st; if (st === 'schlaf') m.sleep = 2 + Math.floor(Math.random() * 3); const p = this.pos(side); sfx.bump(); this.vfx.burst(p.x, p.y - 36, 16, [STATUS[st].c, '#ffffff'], 90, 5); this.vfx.ring(p.x, p.y - 36, STATUS[st].c, 30, 0.4, 0.9, 2);
    await this.msg({ brand: `${m.name} fängt Feuer! Brand zehrt jede Runde an den KP.`, gift: `${m.name} wurde vergiftet!`, starre: `${m.name} erstarrt! Es wird langsamer und setzt manchmal aus.`, schlaf: `${m.name} schläft ein!` }[st], 0.45);
  }
  // Rundenende: Brand und Gift zehren
  async statusTick() {
    for (const side of ['p', 'f']) { const m = side === 'p' ? this.P : this.F; if (side === 'p' && m.hp > 0 && m.status && (m.bond || 0) >= 80 && Math.random() < 0.15) { delete m.status; delete m.sleep; await this.msg(`${m.name} schüttelt den Zustand ab – dir zuliebe!`, 0.45); }
      if (m.hp > 0 && m.hp < maxHp(m) && abilOf(m) === 'quellkraft') { m.hp = Math.min(maxHp(m), m.hp + Math.max(1, Math.floor(maxHp(m) / 16))); await this.hpTo(side); }
      if (m.hp <= 0 || (m.status !== 'brand' && m.status !== 'gift')) continue; const d = Math.max(1, Math.floor(maxHp(m) / (m.status === 'gift' ? 8 : 12))), p = this.pos(side); m.hp = Math.max(0, m.hp - d); if (m.status === 'brand') { this.vfx.fire(p.x, p.y - 20, 8, { w: 14, size: 0.9 }); } else this.vfx.burst(p.x, p.y - 36, 10, ['#b45ce0', '#e0b0ff'], 60, 5); sfx.hit(); const H = this.a[side]; tween(0.3, k => (H.hurt = (1 - k) * 0.7)).then(() => (H.hurt = 0)); await this.hpTo(side); await this.msg(`${m.name} leidet unter ${STATUS[m.status].n === 'Gift' ? 'dem Gift' : 'dem Brand'}.`, 0.35); }
  }
  async lunge(side, amt, mid) { const A = this.a[side]; sfx.whoosh(); await tween(0.16, k => (A.act = k * amt), easeOut); const p = mid?.(); await tween(0.2, k => (A.act = (1 - k) * amt)); A.act = 0; await p; }
  hpTo(side) { const m = side === 'p' ? this.P : this.F, from = this.hp[side]; return tween(Math.min(0.8, 0.25 + Math.abs(from - m.hp) * 0.02), k => (this.hp[side] = from + (m.hp - from) * k)); }
  async checkFaint() {
    const s = this.s;
    if (this.F.hp <= 0) {
      sfx.cry(SPECIES[this.F.sp].cry * 0.6); await tween(0.5, k => (this.a.f.faint = k)); await this.msg(`${this.F.name} ist besiegt!`, 0.4); if (!this.o.trainer && !this.o.boss) (this.s.tally ||= { c: {}, w: 0 }).w++;
      const xp = Math.floor(SPECIES[this.F.sp].b.reduce((a, b) => a + b, 0) / 6 * this.F.lvl / 4 * (this.o.trainer ? 1.5 : 1) * 1.35 * (1 + 0.05 * Object.keys(s.flags).filter(k => k.startsWith('orden_')).length)), who = [...this.used].map(i => s.team[i]).filter(m => m && m.hp > 0);
      for (const m of who) { const amt = Math.max(1, Math.floor(xp / who.length)); await this.msg(`${m.name} erhält ${amt} Erfahrung.`, 0.3); const ev = gainXp(m, amt); bondUp(m, (this.o.trainer || this.o.boss ? 3 : 2) + ev.filter(e => e.t === 'lvl').length); if (m === this.P) await tween(0.5, k => (this.xpK = this.xpK + (this.xpFrac() - this.xpK) * k));
        for (const e of ev) { if (e.t === 'lvl') { sfx.get(); if (m === this.P) { this.hp.p = m.hp; this.xpK = this.xpFrac(); } await this.msg(`${m.name} erreicht Level ${e.lvl}!`); } if (e.t === 'learn') { if (e.full) await learnMove(m, e.id); else await this.msg(`${m.name} lernt ${MOVES[e.id].n}!`); } if (e.t === 'evo') m.evoTo = e.to; } }
      // EP-Teiler (wie in Sternflut): alle anderen kampffähigen Teammitglieder bekommen die Hälfte
      if (s.bag.epteiler && !s.flags.epOff) { const rest = s.team.filter(m => m.hp > 0 && !who.includes(m) && m.lvl < 100); if (rest.length) await this.msg('Dank EP-Teiler erhält auch der Rest des Teams EP!', 0.3); for (const m of rest) for (const e of gainXp(m, Math.max(1, Math.floor(xp * 0.5)))) { if (e.t === 'lvl') { sfx.get(); await this.msg(`${m.name} erreicht Level ${e.lvl}!`); } if (e.t === 'learn') { if (e.full) await learnMove(m, e.id); else await this.msg(`${m.name} lernt ${MOVES[e.id].n}!`); } if (e.t === 'evo') m.evoTo = e.to; } }
      if (this.fi + 1 < this.foes.length) { this.fi++; this.bF = new Beast(specOf(this.F)); this.hp.f = this.F.hp; this.a.f = { in: 0, act: 0, hurt: 0, faint: 0, x: 0 }; this.stg.f = { atk: 0, def: 0, acc: 0 }; this.chg.f = null; this.grdN.f = 0; if (this.o.epic && this.fi === this.foes.length - 1) { this.stg.f.def = 1; await this.msg(`${this.o.trainer.name} setzt alles auf die letzte Mythe – sie kämpft mit erhöhter Verteidigung!`, 0.5); } await this.msg(`${this.o.trainer.name} will als Nächstes ${this.F.name} einsetzen.`, 0.4);
        if (s.team.some((m, i) => m.hp > 0 && i !== this.pi)) { const i = await this.teamPick({ title: `${this.F.name} kommt – wechseln?`, cancel: 'B: mit ' + this.P.name + ' weiterkämpfen' }); if (i !== null && i !== this.pi) await this.swap(i); }
        await this.throwIn('f'); sfx.cry(SPECIES[this.F.sp].cry); await this.msg(`${this.o.trainer.name} schickt ${this.F.name}.`, 0.3); return 'next'; }
      return 'win';
    }
    if (this.P.hp <= 0) {
      await tween(0.5, k => (this.a.p.faint = k)); await this.msg(`${this.P.name} kann nicht mehr …`, 0.4);
      const alive = s.team.map((m, i) => [m, i]).filter(([m]) => m.hp > 0); if (!alive.length) return 'lose';
      const c = await this.teamPick({ title: 'Wer kämpft weiter?' }); await this.bring(c); return 'next';
    }
    return null;
  }
  async bring(i) { this.chg.p = null; this.grdN.p = 0; this.pi = i; this.used.add(i); this.bP = new Beast(specOf(this.P)); this.hp.p = this.P.hp; this.xpK = this.xpFrac(); this.a.p = { in: 0, act: 0, hurt: 0, faint: 0, x: 0 }; this.stg.p = { atk: 0, def: 0, acc: 0 }; sfx.cry(SPECIES[this.P.sp].cry); await tween(0.4, k => (this.a.p.in = k), back); await this.msg(`Los, ${this.P.name}!`, 0.4); }
  async swap(i) { await this.msg(`${this.P.name}, komm zurück!`, 0.3); await tween(0.25, k => (this.a.p.in = 1 - k)); await this.bring(i); }
  async useItem(k) {
    const I = ITEMS[k], s = this.s; s.bag[k]--;
    if (I.cure) { if (!this.P.status) { s.bag[k]++; return this.msg(`${this.P.name} hat keinen Zustand, der kuriert werden müsste.`, 0.4); } delete this.P.status; delete this.P.sleep; sfx.heal(); this.vfx.burst(this.pos('p').x, this.pos('p').y - 36, 14, ['#7dffb0', '#ffffff'], 80, 5); return this.msg(`${this.P.name} ist wieder gesund.`, 0.4); }
    if (I.bait) { const a0 = this.pos('p'), b0 = this.pos('f'); this.orb = { x: a0.x, y: a0.y - 40, r: 0, c: '#f06a9a' }; sfx.whoosh(); await tween(0.45, k2 => { this.orb.x = a0.x + (b0.x - a0.x - 26) * k2; this.orb.y = a0.y - 40 + (b0.y - 6 - (a0.y - 40)) * k2 - Math.sin(k2 * Math.PI) * 40; this.orb.r = k2 * 8; }); this.orb = null; this.bait = 3; sfx.cry(SPECIES[this.F.sp].cry * 1.2); await this.hop('f'); for (let i = 0; i < 6; i++) this.vfx.add({ x: b0.x + rnd(-20, 20), y: b0.y - 60 - rnd(0, 20), vy: -30, l: 0.9, s0: 5, s1: 1, ramp: ['#ff9ac0', '#f06a9a'] }); return this.msg(`${this.F.name} schnuppert an der Lockbeere und ist abgelenkt!`, 0.5); }
    if (I.apfill) { this.P.ap = {}; sfx.heal(); this.shape({ kind: 'arrow', x: this.pos('p').x, y: this.pos('p').y - 36, up: true, c: '#b07ae8' }, 0.55); await wait(0.4); return this.msg(`Die AP von ${this.P.name} sind wieder voll.`, 0.4); }
    if (I.heal) { this.P.hp = Math.min(maxHp(this.P), this.P.hp + I.heal); sfx.heal(); this.burst(this.pos('p'), FXC.heal, 16); await this.hpTo('p'); return this.msg(`${this.P.name} wurde geheilt.`, 0.4); }
    // Fangen wie in Sternflut: Zielen → Bonus = Kugel × Bedingung × Wurfgüte → Fangformel mit bis zu vier Wackel-Prüfungen; kritischer Fang = eine einzige Prüfung
    const col = ballColor(k), F = this.F, S = SPECIES[F.sp], b = this.pos('f'), a = this.pos('p');
    const q = await this.aimThrow(col), before = !!s.caught[F.sp], crit = q.grade === 3 ? Math.random() < (before ? 0.6 : 0.4) : q.grade === 2 && Math.random() < 0.12;
    this.streak = q.grade >= 2 ? (this.streak || 0) + 1 : 0; const serie = Math.min(1.6, 1 + 0.15 * Math.max(0, this.streak - 1));
    if (this.streak >= 2) { this.note = { t: `Serie ×${this.streak}`, k: 0 }; tween(1.1, k2 => this.note && (this.note.k = k2)).then(() => (this.note = null)); }
    const bonus = I.ball * this.ballCond(I) * q.mult * (this.bait > 0 ? 1.5 : 1) * serie;
    await this.msg(`Du wirfst ein${/stein$/.test(I.n) ? 'en' : ''} ${I.n}!`, 0.3);
    const P = catchP(F, bonus), shakeP = Math.pow(P, 0.25); let shakes = 0, ok;
    if (crit) { ok = Math.random() < Math.min(1, shakeP * 1.15); shakes = ok ? 1 : 0; } else { while (shakes < 4 && Math.random() < shakeP) shakes++; ok = shakes >= 4; }
    if (crit) { this.flash = 0.3; tween(0.3, k2 => (this.flash = 0.3 * (1 - k2))); sfx.get(); await this.msg('Kritischer Fang!', 0.5); }
    this.orb = { x: a.x, y: a.y - 40, r: 0, k: 1, c: col, crit }; sfx.whoosh();
    await tween(0.55, k2 => { this.orb.x = a.x + (b.x - a.x) * k2; this.orb.y = a.y - 40 + (b.y - 50 - (a.y - 40)) * k2 - Math.sin(k2 * Math.PI) * 50; this.orb.r = k2 * 10; });
    this.vfx.sparks(b.x, b.y - 50, 24, ['#ffffff', '#bff8ff'], 150); this.flash = 0.4; tween(0.3, k2 => (this.flash = 0.4 * (1 - k2))); await tween(0.3, k2 => (this.a.f.in = 1 - k2)); await tween(0.3, k2 => { this.orb.y = b.y - 50 + k2 * 42; this.orb.r = 0; }, easeOut);
    for (let i = 0; i < Math.min(3, shakes); i++) { await wait(0.4); sfx.blip(); await tween(0.4, k2 => (this.orb.r = Math.sin(k2 * Math.PI * 2) * 0.5)); }
    await wait(0.35);
    if (!ok && shakes === 3 && !crit) { this.text = 'Der Bund reißt – NACHFASSEN! Schnell A drücken!'; this.n = 99; sfx.bump(); const got = await this.grabQ(); if (got && Math.random() < 0.6) { ok = true; sfx.ok(); this.vfx.ring(this.orb.x, this.orb.y, '#58d8e8', 28, 0.4, 0.8, 3); await this.msg('Du hältst den Bund fest!', 0.4); } else if (got) await this.msg('Du greifst zu – aber es entgleitet dir …', 0.3); }
    if (!ok) { const o2 = this.orb; this.orb = null; sfx.bump(); this.vfx.sparks(o2.x, o2.y, 30, ['#ffffff', '#bff8ff'], 170); await tween(0.25, k2 => (this.a.f.in = k2)); sfx.cry(S.cry); return this.msg(['Oh nein! Es hat sich befreit!', 'Fast! Es ist wieder frei!', 'Argh! Beinahe!'][Math.min(2, shakes)], 0.5); }
    sfx.get(); for (let i = 0; i < 3; i++) this.vfx.add({ kind: 'spark', x: this.orb.x + (i - 1) * 10, y: this.orb.y, vx: (i - 1) * 30, vy: -80, g: 60, l: 0.8, s0: 2.4, ramp: ['#fff6a8'] }); this.vfx.ring(this.orb.x, this.orb.y, '#fff6a8', 30, 0.5, 0.8, 2); await wait(0.7);
    if (I.cond === 'freund') { F.hp = maxHp(F); F.bond = 60; }
    await this.msg(`Super! ${F.name} wurde gebunden!`); this.orb = null;
    if (!before) { const rew = 60 + F.lvl * 12; s.money += rew; sfx.get(); await this.msg(`Neu im Sammelbuch: ${F.name}! Die Gilde zahlt dir ${rew} Kronen Finderlohn.`); }
    if (F.star) { (s.stars ||= {})[F.sp] = 1; await this.msg('Eine Sternform! Davon gibt es nur ganz wenige.'); }
    if (await ask(`Möchtest du ${F.name} einen Namen geben?`)) { const nm = await nameEntry(F.name, `Name für ${SPECIES[F.sp].name}`); if (nm && nm !== F.name) { F.name = nm; F.nick = true; } }
    s.caught[F.sp] = 1; { const T = (s.tally ||= { c: {}, w: 0 }); T.c[F.sp] = (T.c[F.sp] || 0) + 1; } if (s.team.length < 6) s.team.push(F); else { s.box.push(F); await this.msg(`Dein Team ist voll. ${F.name} wartet im Lager (Team → Lager).`); }
    return 'caught';
  }
  // ---------------------------------------------------------------- Eingabe-Schritte
  msg(t, hold = 0) { this.text = t; this.n = 0; this.mode = 'msg'; this.hold = hold; return new Promise(r => (this.msgRes = r)); }
  pick(items, cancel, sel = 0) { this.items = items; this.sel = sel; this.mode = 'menu'; this.cancel = cancel; return new Promise(r => (this.pickRes = r)); }
  // Typvergleich: wie gut passt m gegen den Gegner? off = bester eigener Angriff, def = bester gegnerischer Typ gegen mich
  match(m, foe = this.F) { const ft = SPECIES[foe.sp].types, mt = SPECIES[m.sp].types, off = Math.max(0, ...m.moves.filter(id => MOVES[id].p && ap(m, id) > 0).map(id => eff(MOVES[id].t, ft))), def = Math.max(...ft.map(t => eff(t, mt))); return { off, def, score: (off > 1) - (off < 1) + (def < 1) - (def > 1) }; }
  async choose() {
    const s = this.s, wild = !(this.o.trainer || this.o.boss);
    for (;;) {
      this.text = `Was soll ${this.P.name} tun?`; this.n = 99;
      const nb = Object.keys(s.bag).filter(k => s.bag[k] > 0 && (ITEMS[k].heal || ITEMS[k].apfill || ITEMS[k].cure || ((ITEMS[k].ball || ITEMS[k].bait) && wild))), others = s.team.filter((m, i) => m.hp > 0 && i !== this.pi).length;
      const c = await this.pick([{ kind: 'root', ic: 'fight', l: 'KAMPF', sub: 'Attacke wählen', c: '#f06a6a' }, { kind: 'root', ic: 'bag', l: 'BEUTEL', sub: nb.length ? nb.reduce((a, k) => a + s.bag[k], 0) + ' Teile' : 'leer', c: '#f2c14e' }, { kind: 'root', ic: 'team', l: 'MYTHEN', sub: others ? others + ' bereit' : 'allein', c: '#6ad88a' }, { kind: 'root', ic: 'run', l: 'FLUCHT', sub: wild ? 'Zurückziehen' : 'nicht möglich', c: '#58d8e8', off: !wild }], false, this.rootSel || 0);
      this.rootSel = c;
      if (c === 0) {
        const ms = this.P.moves; if (!ms.some(id => ap(this.P, id) > 0)) { await this.msg(`${this.P.name} hat keine AP mehr und ringt verzweifelt!`, 0.5); return { t: 'move', id: 'ringen' }; }
        const m = await this.pick(ms.map(id => { const M = MOVES[id], left = ap(this.P, id); return { kind: 'move', id, l: M.n, c: TYPES[M.t].c, type: TYPES[M.t].n, ap: left, apMax: apMax(id), e: M.p ? eff(M.t, SPECIES[this.F.sp].types) : null, off: left <= 0 }; }), true, Math.min(this.moveSel || 0, ms.length - 1));
        if (m !== null) { this.moveSel = m; return { t: 'move', id: ms[m] }; }
      }
      if (c === 1) { if (!nb.length) { await this.msg('Nichts Passendes im Beutel.', 0.5); continue; } const i = await this.listPick({ title: 'Beutel', kind: 'bag', rows: nb.map(k => ({ k })), cancel: 'B: zurück' }); if (i !== null) return { t: 'item', k: nb[i] }; }
      if (c === 2) { if (!others) { await this.msg('Niemand sonst kann kämpfen.', 0.5); continue; } const i = await this.teamPick({ title: 'Wechseln zu …', cancel: 'B: zurück' }); if (i !== null) return { t: 'switch', i }; }
      if (c === 3) return { t: 'flee' };
    }
  }
  // Team-Auswahl mit Typvergleich gegen den Gegner; gibt den Team-Index zurück (oder null)
  async teamPick(o) { const L = this.s.team.map((m, i) => ({ m, i, off: m.hp <= 0 || (i === this.pi && this.P.hp > 0), cur: i === this.pi && this.P.hp > 0 })); const r = await this.listPick({ ...o, kind: 'team', rows: L, sel: Math.max(0, L.findIndex(x => !x.off)) }); return r === null ? null : L[r].i; }
  listPick(o) { this.list = { sel: 0, ...o, k: 0 }; tween(0.18, k => this.list && (this.list.k = k), easeOut); this.mode = 'list'; return new Promise(r => (this.pickRes = r)); }
  listGeo() { const L = this.list, rh = L.kind === 'team' ? 43 : 30, y0 = E.top + (L.kind === 'team' ? 62 : 36); return { rh, y0, rows: L.rows.map((_, i) => ({ x: 8, y: y0 + i * (rh + 3), w: E.LW - 16, h: rh })) }; }
  tiles() {
    const W = E.LW, y0 = E.LH - 84;
    if (this.items[0]?.kind === 'root') { const w = (W - 20) / 3; return [{ x: 6, y: y0, w: W - 12, h: 38 }, ...[0, 1, 2].map(i => ({ x: 6 + i * (w + 4), y: y0 + 42, w, h: 38 }))]; }
    const w = (W - 16) / 2; return this.items.map((it, i) => ({ x: 6 + (i % 2) * (w + 4), y: y0 + Math.floor(i / 2) * 42, w, h: 38 }));
  }
  // Steuerkreuz: nächste Kachel in der gedrückten Richtung
  nav(R, sel, dx, dy) { const a = R[sel]; let best = sel, bd = 1e9; R.forEach((r, i) => { if (i === sel) return; const ex = r.x + r.w / 2 - (a.x + Math.min(a.w, r.w) / 2), ey = r.y + r.h / 2 - (a.y + a.h / 2); if (dx * ex + dy * ey <= 2) return; const d = Math.abs(ex) * (dx ? 1 : 2.5) + Math.abs(ey) * (dy ? 1 : 2.5); if (d < bd) { bd = d; best = i; } }); return best; }
  update(dt) {
    for (const q of this.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; q.l -= dt; } this.parts = this.parts.filter(q => q.l > 0); this.vfx.update(dt);
    if (E.scenes[E.scenes.length - 1] !== this) return;
    if (this.mode === 'msg') { const fast = this.s.flags.fast; this.n += dt * (fast ? 200 : 60); const done = this.n >= this.text.length; if (done) this.hold -= dt; if (done && (pressed('a') || pressed('b') || input.tap || (fast && this.hold < -0.3) || (this.hold0 !== undefined && this.hold < -0.9))) { this.mode = 'wait'; const r = this.msgRes; this.msgRes = null; r(); } else if (!done && (pressed('a') || input.tap)) this.n = this.text.length; if (done && this.hold > -9 && this.hold < -1.1) { this.mode = 'wait'; const r = this.msgRes; this.msgRes = null; r?.(); } }
    else if (this.mode === 'menu') {
      const R = this.tiles(); for (const [k, dx, dy] of [['right', 1, 0], ['left', -1, 0], ['down', 0, 1], ['up', 0, -1]]) if (pressed(k)) { const n = this.nav(R, this.sel, dx, dy); if (n !== this.sel) { this.sel = n; sfx.blip(); } }
      let go = pressed('a'); if (input.tap) { const i = R.findIndex(r => input.tap.x > r.x && input.tap.x < r.x + r.w && input.tap.y > r.y && input.tap.y < r.y + r.h); if (i >= 0) { this.sel = i; go = true; } else if (this.cancel && input.tap.y < E.LH - 150) return this.endPick(null); }
      if (go) { if (this.items[this.sel].off) sfx.bump(); else { sfx.ok(); this.endPick(this.sel); } } else if (pressed('b') && this.cancel) this.endPick(null);
    }
    else if (this.mode === 'aim') {
      const A = this.aim; if (A.q === null) { A.t += dt; if (A.t > 0.15 && (pressed('a') || input.tap)) this.aimHit(false); else if (A.t * A.spd > 3) this.aimHit(true); }
    }
    else if (this.mode === 'grab') { const g = this.grab; g.t += dt; const hit = g.t > 0.08 && (pressed('a') || input.tap); if (hit || g.t >= g.dur) { this.mode = 'wait'; this.grab = null; const r = this.grabRes; r(hit); } }
    else if (this.mode === 'list') {
      const L = this.list, n = L.rows.length, g = this.listGeo(), done = v => { this.list = null; this.endPick(v); };
      if (pressed('down')) { L.sel = (L.sel + 1) % n; sfx.blip(); } if (pressed('up')) { L.sel = (L.sel + n - 1) % n; sfx.blip(); }
      let go = pressed('a'); if (input.tap) { const i = g.rows.findIndex(r => input.tap.y > r.y && input.tap.y < r.y + r.h); if (i >= 0) { if (i === L.sel) go = true; else { L.sel = i; sfx.blip(); } } else if (L.cancel && input.tap.y > g.y0 + n * (g.rh + 3) + 6) return done(null); }
      if (go) { if (L.rows[L.sel].off) sfx.bump(); else { sfx.ok(); done(L.sel); } } else if (pressed('b') && L.cancel) done(null);
    }
  }
  endPick(v) { if (v === null) sfx.back(); this.mode = 'wait'; const r = this.pickRes; this.pickRes = null; r(v); }
  // ---------------------------------------------------------------- Effekte
  burst(p, cols, n, sp = 90) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(sp * 0.3, sp); this.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 120, l: rnd(0.3, 0.7), ml: 0.7, c: cols[i % cols.length], s: rnd(2, 4) }); } }
  shape(o, dur) { const sh = { k: 0, seed: Math.random() * 99, ...o }; this.shapes.push(sh); return tween(dur, k => (sh.k = k)).then(() => (this.shapes = this.shapes.filter(x => x !== sh))); }
  async fx(kind, target, from) {
    const C = FXC[kind] || FXC.hit, t = this.pos(target), f = this.pos(from), T = { x: t.x, y: t.y - 36 }, Fp = { x: f.x, y: f.y - 36 }, self = target === from;
    if (kind === 'roar') { for (let i = 0; i < 3; i++) setTimeout(() => this.shape({ kind: 'ring', x: Fp.x, y: Fp.y + 20, c: '#ffffff', big: 1 }, 0.4), i * 110); sfx.cry(200); E.shake = 0.3; await wait(0.45); this.shape({ kind: 'arrow', x: T.x, y: T.y, up: false, c: '#6a9cf0' }, 0.5); return wait(0.35); }
    if (kind === 'buff' || kind === 'heal') { this.shape({ kind: 'arrow', x: T.x, y: T.y, up: true, c: C[0] }, 0.55); for (let i = 0; i < 20; i++) this.parts.push({ x: T.x + rnd(-26, 26), y: T.y + rnd(10, 36), vx: 0, vy: -rnd(30, 80), l: 0.7, ml: 0.7, c: C[i % C.length], s: 2 }); return wait(0.4); }
    if (kind === 'dark' && self) { this.shape({ kind: 'dark', x: T.x, y: T.y }, 0.6); return wait(0.4); }
    if (kind === 'hit') { this.shape({ kind: 'star', x: T.x, y: T.y, c: '#ffffff' }, 0.28); this.burst(T, C, 14, 80); return wait(0.1); }
    if (kind === 'slash') { this.shape({ kind: 'claw', x: T.x, y: T.y, c: '#ffffff' }, 0.3); this.burst(T, C, 12, 70); return wait(0.12); }
    if (kind === 'spark') { sfx.slash(); this.shape({ kind: 'bolt', x: T.x, y: T.y }, 0.42); this.flash = 0.45; tween(0.3, k => (this.flash = 0.45 * (1 - k))); await wait(0.16); this.burst(T, C, 24, 130); return wait(0.1); }
    if (kind === 'rock') { this.shape({ kind: 'rocks', x: T.x, y: T.y }, 0.42); await wait(0.36); E.shake = 0.7; this.burst({ x: T.x, y: T.y + 24 }, C, 22, 100); return; }
    if (kind === 'light') { sfx.heal(); this.shape({ kind: 'beam', x: T.x, y: T.y, fx: Fp.x, fy: Fp.y }, 0.45); await wait(0.22); this.shape({ kind: 'ring', x: T.x, y: T.y + 10, c: '#fff8d0', big: 1 }, 0.35); this.burst(T, C, 18, 90); return wait(0.1); }
    if (kind === 'dark') { this.shape({ kind: 'dark', x: T.x, y: T.y }, 0.55); await wait(0.2); this.shape({ kind: 'claw', x: T.x, y: T.y, c: '#c8a8ff' }, 0.3); this.burst(T, C, 16, 80); return wait(0.12); }
    if (kind === 'wind') { sfx.whoosh(); this.shape({ kind: 'gust', x: T.x, y: T.y, d: target === 'f' ? 1 : -1 }, 0.5); for (let i = 0; i < 16; i++) this.parts.push({ x: Fp.x + rnd(-10, 10), y: Fp.y + rnd(-20, 20), vx: (T.x - Fp.x) * 3.2 + rnd(-20, 20), vy: (T.y - Fp.y) * 3.2 + rnd(-30, 30), l: 0.32, ml: 0.6, c: C[i % C.length], s: 2 }); await wait(0.3); return; }
    // Geschoss-Strom vom Angreifer zum Ziel, dann Einschlag mit eigener Form je Element
    for (let i = 0; i < 16; i++) { const d = i * 0.02, dur = 0.26; setTimeout(() => this.parts.push({ x: Fp.x + rnd(-6, 6), y: Fp.y + rnd(-6, 6), vx: (T.x - Fp.x) / dur + rnd(-20, 20), vy: (T.y - Fp.y) / dur + rnd(-20, 20), l: dur, ml: dur * 3, c: C[i % C.length], s: 3 }), d * 1000); }
    await wait(0.28); this.shape({ kind: kind === 'fire' ? 'flame' : kind === 'water' ? 'splash' : 'leaves', x: T.x, y: T.y }, 0.5); this.burst(T, C, 20, 110); this.flash = 0.2; tween(0.2, k => (this.flash = 0.2 * (1 - k))); await wait(0.18);
  }
  drawShape(c, s) {
    const k = s.k, x = s.x, y = s.y, fade = 1 - k; c.save(); c.lineCap = 'round'; if (s.flip) { c.translate(x * 2, 0); c.scale(-1, 1); }
    if (drawExtra(this, c, s)) { c.restore(); return; }
    if (s.kind === 'ring') { c.strokeStyle = s.c; c.globalAlpha = fade; c.lineWidth = 3 * fade + 1; c.beginPath(); c.ellipse(x, y, (s.big ? 46 : 34) * k + 4, ((s.big ? 46 : 34) * k + 4) * 0.45, 0, 0, 7); c.stroke(); }
    else if (s.kind === 'star') { c.fillStyle = s.c; c.globalAlpha = fade; c.translate(x, y); c.rotate(k); c.beginPath(); for (let i = 0; i < 16; i++) { const r = (i % 2 ? 8 : 26) * (0.4 + k), a = i / 16 * 6.283; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }
    else if (s.kind === 'claw') { c.strokeStyle = s.c; for (let i = 0; i < 3; i++) { const kk = Math.min(1, k * 1.6), x0 = x - 24 + i * 12, y0 = y - 26 + i * 2; c.globalAlpha = fade; c.lineWidth = 4 * fade + 1; c.beginPath(); c.moveTo(x0 + 26, y0); c.quadraticCurveTo(x0 + 10, y0 + 20 * kk, x0 + 26 - 34 * kk, y0 + 46 * kk); c.stroke(); } }
    else if (s.kind === 'bolt') { if (Math.floor(k * 14) % 2 === 0) for (const [w, col] of [[5, 'rgba(242,210,74,.9)'], [2, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); let px = x + Math.sin(s.seed) * 30; c.moveTo(px, 0); const n = 7; for (let i = 1; i <= n; i++) { const ty = (y + 20) * i / n; px = i === n ? x : x + Math.sin(s.seed * (i + 1) + Math.floor(k * 14)) * 16; c.lineTo(px, ty); } c.stroke(); } }
    else if (s.kind === 'rocks') { for (let i = 0; i < 4; i++) { const kk = Math.min(1, k * 1.15 + i * 0.04), rx = x - 26 + i * 17, ry = y - 110 + (130 + (i % 2) * 8) * kk * kk; c.fillStyle = '#6a5438'; c.beginPath(); c.moveTo(rx - 8, ry); c.lineTo(rx - 3, ry - 9); c.lineTo(rx + 6, ry - 7); c.lineTo(rx + 9, ry + 2); c.lineTo(rx + 2, ry + 8); c.lineTo(rx - 6, ry + 6); c.fill(); c.fillStyle = '#b09060'; c.beginPath(); c.moveTo(rx - 5, ry - 1); c.lineTo(rx - 2, ry - 7); c.lineTo(rx + 4, ry - 5); c.lineTo(rx + 1, ry); c.fill(); } }
    else if (s.kind === 'beam') { const w = Math.sin(k * Math.PI) * 14; c.globalAlpha = 0.85; for (const [ww, col] of [[w, 'rgba(255,232,144,.7)'], [w * 0.45, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = ww + 0.5; c.beginPath(); c.moveTo(s.fx, s.fy); c.lineTo(x, y); c.stroke(); } }
    else if (s.kind === 'dark') { c.fillStyle = `rgba(20,10,40,${Math.sin(k * Math.PI) * 0.55})`; c.fillRect(0, 0, E.LW, E.LH); c.globalAlpha = Math.sin(k * Math.PI); c.fillStyle = '#8060b8'; for (let i = 0; i < 6; i++) { const a = i + k * 3 + s.seed; c.beginPath(); c.arc(x + Math.cos(a) * 30 * (1 - k), y + Math.sin(a) * 22 * (1 - k), 4, 0, 7); c.fill(); } }
    else if (s.kind === 'gust') { c.strokeStyle = '#e0f8ff'; for (let i = 0; i < 4; i++) { const kk = (k * 1.4 + i * 0.13) % 1, gx = x + s.d * (-50 + kk * 100); c.globalAlpha = Math.sin(kk * Math.PI) * 0.9; c.lineWidth = 3; c.beginPath(); c.arc(gx, y - 18 + i * 13, 16, s.d > 0 ? -1.1 : Math.PI - 1.1, s.d > 0 ? 1.1 : Math.PI + 1.1); c.stroke(); } }
    else if (s.kind === 'flame') { for (let i = 0; i < 6; i++) { const fx = x - 25 + i * 10, h = (26 + (i * 37 % 3) * 12) * (s.big ? 1.7 : 1) * Math.sin(k * Math.PI), wob = Math.sin(E.t * 22 + i) * 3; for (const [sc, col] of [[1, '#e8401a'], [0.68, '#f09a2a'], [0.36, '#ffe060']]) { c.fillStyle = col; c.beginPath(); c.moveTo(fx - 7 * sc, y + 30); c.quadraticCurveTo(fx - 9 * sc, y + 30 - h * sc * 0.5, fx + wob, y + 30 - h * sc); c.quadraticCurveTo(fx + 9 * sc, y + 30 - h * sc * 0.5, fx + 7 * sc, y + 30); c.fill(); } } }
    else if (s.kind === 'splash') { const h = Math.sin(k * Math.PI); c.fillStyle = 'rgba(58,156,240,.85)'; c.beginPath(); c.moveTo(x - 38, y + 32); c.quadraticCurveTo(x - 20, y + 32 - 70 * h, x, y + 32 - 20 * h); c.quadraticCurveTo(x + 20, y + 32 - 70 * h, x + 38, y + 32); c.fill(); c.fillStyle = 'rgba(232,248,255,.9)'; c.beginPath(); c.moveTo(x - 22, y + 32); c.quadraticCurveTo(x - 12, y + 32 - 40 * h, x, y + 32 - 10 * h); c.quadraticCurveTo(x + 12, y + 32 - 40 * h, x + 22, y + 32); c.fill(); c.strokeStyle = '#9ad4ff'; c.globalAlpha = fade; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 32, 44 * k + 6, (44 * k + 6) * 0.3, 0, 0, 7); c.stroke(); }
    else if (s.kind === 'leaves') { for (let i = 0; i < 9; i++) { const a = i * 0.7 + k * 9, r = 34 * (1 - k) + 5, lx = x + Math.cos(a) * r, ly = y + Math.sin(a) * r * 0.7; c.save(); c.translate(lx, ly); c.rotate(a * 2); c.fillStyle = i % 3 ? '#63bd68' : '#b8f08a'; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(0, -5, 6, 0); c.quadraticCurveTo(0, 5, -6, 0); c.fill(); c.restore(); } }
    else if (s.kind === 'arrow') { c.fillStyle = s.c; for (let i = 0; i < 3; i++) { const ax = x - 18 + i * 18, off = ((k * 1.5 + i * 0.2) % 1) * 30, ay = s.up ? y + 26 - off : y - 20 + off, d = s.up ? -1 : 1; c.globalAlpha = Math.sin(Math.min(1, k * 1.2) * Math.PI); c.beginPath(); c.moveTo(ax, ay + d * 9); c.lineTo(ax - 7, ay); c.lineTo(ax - 3, ay); c.lineTo(ax - 3, ay - d * 9); c.lineTo(ax + 3, ay - d * 9); c.lineTo(ax + 3, ay); c.lineTo(ax + 7, ay); c.fill(); } }
    c.restore();
  }
  // ---------------------------------------------------------------- Zeichnen
  drawWorld(c) {
    const W = E.LW, H = E.LH - 150; drawBg(c, this, W, H);
    for (const side of ['f', 'p']) {
      const A = this.a[side], p = this.pos(side), b = side === 'f' ? this.bF : this.bP; if (A.in <= 0 || A.faint >= 1) continue;
      const dir = side === 'p' ? 1 : -1, img = b.render(E.t, { back: side === 'p', act: A.act, hurt: A.hurt, dark: side === 'f' ? this.in.dark : 0 });
      const op = this.pos(side === 'p' ? 'f' : 'p'), dsh = A.dash || 0, x = Math.round(p.x - 64 + A.x + dir * A.act * 16 + (1 - A.in) * dir * -90 + dsh * (op.x - p.x) * 0.72), y = Math.round(p.y - 110 + A.faint * 40 - dir * A.act * 6 + dsh * (op.y - p.y) * 0.72 - (A.jump || 0));
      c.globalAlpha = Math.min(1, A.in * 1.5) * (1 - A.faint); c.drawImage(img, x, y); c.globalAlpha = 1;
    }
    for (const q of this.parts) { c.globalAlpha = Math.min(1, q.l / q.ml * 2.5); c.fillStyle = q.c; c.fillRect(Math.round(q.x), Math.round(q.y), q.s | 0, q.s | 0); } c.globalAlpha = 1;
    // Figuren im Intro: Gegner-Trainer rechts, eigene Figur links (Rückansicht)
    { const I = this.in, pf = this.pos('f'), pp = this.pos('p'), tl = this.o.trainer?.look;
      if (tl && I.tr > 0 && I.tr < 2) { const k = I.tr <= 1 ? I.tr : 2 - I.tr, a = actor(tl, 'left', 'idle', 0); c.globalAlpha = Math.min(1, k * 1.6); c.drawImage(a, Math.round(pf.x - 36 + (I.tr <= 1 ? (1 - k) * 80 : (1 - k) * 80 + 30)), Math.round(pf.y - 92), 72, 96); c.globalAlpha = 1; }
      if (I.pl > 0 && I.pl < 2) { const k = I.pl <= 1 ? I.pl : 2 - I.pl, a = actor(this.s.look, 'up', I.pl > 1 ? 'walk' : 'idle', Math.floor(E.t * 8) % 4); c.globalAlpha = Math.min(1, k * 1.6); c.drawImage(a, Math.round(pp.x - 36 - (1 - k) * 90 - (I.pl > 1 ? 20 : 0)), Math.round(pp.y - 90), 72, 96); c.globalAlpha = 1; } }
    if (this.slash) { const s = this.slash; c.strokeStyle = s.c; c.lineWidth = 3 * (1 - s.k) + 1; for (let i = 0; i < s.n; i++) { c.beginPath(); c.moveTo(s.x - 22 + i * 9, s.y - 20 + i * 3); c.lineTo(s.x - 22 + i * 9 + 40 * s.k, s.y - 20 + i * 3 + 40 * s.k); c.stroke(); } }
    if (this.aim) { const A = this.aim, p = this.pos('f'), x = p.x, y = p.y - 38, r = A.q === null ? this.aimR() : A.rr, d = Math.abs(r - A.target); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, A.target, 0, 7); c.stroke(); c.lineWidth = 1; c.strokeStyle = 'rgba(255,210,58,.5)'; c.beginPath(); c.arc(x, y, A.target + 2.2, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, Math.max(1, A.target - 2.2), 0, 7); c.stroke(); c.globalAlpha = A.q === null ? 1 : 1 - A.k; c.lineWidth = 3; c.strokeStyle = d < 2.2 ? '#ffd23a' : d < 5 ? '#3aa8ff' : d < 9 ? '#7ad05a' : A.col; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.lineWidth = 1; c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, y, r + 2, 0, 7); c.stroke(); c.globalAlpha = 1; }
    if (this.orb) { const o = this.orb; c.save(); c.translate(Math.round(o.x), Math.round(o.y)); c.rotate(o.r); c.fillStyle = '#1a1626'; c.beginPath(); c.moveTo(0, -8); c.lineTo(7, 0); c.lineTo(0, 8); c.lineTo(-7, 0); c.fill(); c.fillStyle = o.c || '#58d8e8'; c.beginPath(); c.moveTo(0, -6); c.lineTo(5, 0); c.lineTo(0, 6); c.lineTo(-5, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 0); c.lineTo(-5, 0); c.fill(); c.fillStyle = '#e8fcff'; c.fillRect(-2, -3, 2, 3); c.restore(); }
    if (this.flash > 0) { c.fillStyle = `rgba(255,255,255,${this.flash})`; c.fillRect(0, 0, W, E.LH); }
    const I = this.in; if (I.bars > 0) { c.fillStyle = '#05060c'; c.fillRect(0, 0, W, Math.round(34 * I.bars)); c.fillRect(0, Math.round(H - 20 * I.bars), W, Math.round(26 * I.bars)); }
  }
  pill(c, x, y, t, w = 0, right = false) { c.font = font(5.6, 800); w = Math.max(w || 27, c.measureText(TYPES[t].n.toUpperCase()).width + 9); if (right) x -= w; c.fillStyle = TYPES[t].c; c.beginPath(); c.roundRect(x, y, w, 8.5, 4.2); c.fill(); c.fillStyle = '#10141f'; c.font = font(5.6, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(TYPES[t].n.toUpperCase(), x + w / 2, y + 4.6); return w; }
  bar(c, x, y, w, h, k) { c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); if (k > 0) { const g = c.createLinearGradient(x, 0, x + w, 0), col = k > 0.5 ? ['#3fcf74', '#a4f5b4'] : k > 0.2 ? ['#f2b632', '#f8dc7a'] : ['#f05a5a', '#f8a0a0']; g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.roundRect(x + 1, y + 1, Math.max(h - 2, (w - 2) * k), h - 2, (h - 2) / 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 3, y + 1.5, Math.max(0, (w - 2) * k - 5), 1); } }
  plate(c, x, y, m, hp, own) {
    const w = 136, h = own ? 46 : 36, mx = maxHp(m), k = Math.max(0, hp / mx), S = SPECIES[m.sp], st = this.stg[own ? 'p' : 'f'];
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(x + 1, y + 2.5, w, h, 9); c.fill();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2a335e'); g.addColorStop(1, '#141a36'); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill(); c.strokeStyle = own ? 'rgba(242,193,78,.9)' : 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = TYPES[S.types[0]].c; c.beginPath(); c.roundRect(x + 3, y + 5, 3, h - 10, 1.5); c.fill();
    label(c, monName(m), x + 11, y + 4.5, 10, m.star ? COL.gold : COL.ink, 'left', 800); if (m.status) { const S2 = STATUS[m.status]; c.fillStyle = S2.c; c.beginPath(); c.roundRect(x + w - 50, y + 5.5, 17, 8.5, 4); c.fill(); c.fillStyle = '#10141f'; c.font = font(5.6, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S2.k, x + w - 41.5, y + 10); } label(c, 'Lv ' + m.lvl, x + w - 9, y + 5.5, 8, COL.gold, 'right', 800);
    if (!own && this.s.caught[m.sp] && !this.o.trainer) { c.fillStyle = COL.teal; c.beginPath(); c.moveTo(x + w - 34, y + 6); c.lineTo(x + w - 31, y + 10); c.lineTo(x + w - 34, y + 14); c.lineTo(x + w - 37, y + 10); c.fill(); }
    { let px = x + 11; for (const t of S.types) px += this.pill(c, px, y + 17.5, t) + 3; } let sx2 = x + w - 9;
    for (const [key, n] of [['atk', 'ANG'], ['def', 'VER'], ['acc', 'GEN']]) if (st[key]) { const txt = n + (st[key] > 0 ? '▲' : '▼').repeat(Math.min(2, Math.abs(st[key]))); c.font = font(5.6, 800); const tw = c.measureText(txt).width + 8; c.fillStyle = 'rgba(12,16,32,.85)'; c.beginPath(); c.roundRect(sx2 - tw, y + h + 2, tw, 9, 4.5); c.fill(); label(c, txt, sx2 - 4, y + h + 3.6, 5.6, st[key] > 0 ? COL.green : COL.red, 'right', 800); sx2 -= tw + 3; }
    label(c, 'KP', x + 11, y + 28.5, 6, COL.gold, 'left', 800); this.bar(c, x + 24, y + 28.5, w - 33, 6.5, k);
    if (own) { label(c, `${Math.max(0, Math.ceil(hp))} / ${mx}`, x + w - 9, y + 36.3, 7, COL.ink, 'right', 700); label(c, 'EP', x + 11, y + 37.2, 5.2, COL.teal, 'left', 800); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x + 24, y + 39.5, w - 78, 2); c.fillStyle = COL.teal; c.fillRect(x + 24, y + 39.5, (w - 78) * this.xpK, 2); }
  }
  icon(c, ic, x, y, col) {
    c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.4; c.lineCap = 'round'; c.lineJoin = 'round';
    if (ic === 'fight') { c.beginPath(); c.moveTo(-7, 7); c.lineTo(6, -6); c.moveTo(7, 7); c.lineTo(-6, -6); c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-8, 3); c.lineTo(-3, 8); c.moveTo(8, 3); c.lineTo(3, 8); c.stroke(); }
    else if (ic === 'bag') { c.beginPath(); c.roundRect(-7, -3, 14, 11, 3); c.fill(); c.lineWidth = 1.8; c.beginPath(); c.arc(0, -3, 4, Math.PI, 0); c.stroke(); }
    else if (ic === 'team') { c.beginPath(); c.arc(0, 3, 4.6, 0, 7); c.fill(); for (const [dx, dy] of [[-6, -2], [-2.2, -6], [2.2, -6], [6, -2]]) { c.beginPath(); c.arc(dx, dy, 2, 0, 7); c.fill(); } }
    else { c.beginPath(); c.moveTo(-7, 0); c.lineTo(6, 0); c.moveTo(1, -5); c.lineTo(6, 0); c.lineTo(1, 5); c.stroke(); }
    c.restore();
  }
  drawTile(c, r, it, on) {
    const pulse = on ? 0.5 + Math.sin(E.t * 6) * 0.5 : 0; c.globalAlpha = it.off ? 0.42 : 1;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(r.x + 1, r.y + 2.5, r.w, r.h, 9); c.fill();
    const g = c.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, on ? '#3a4680' : '#262e58'); g.addColorStop(1, on ? '#232c5c' : '#141a36'); c.fillStyle = g; c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 9); c.fill();
    c.save(); c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 9); c.clip(); const tg = c.createLinearGradient(r.x, 0, r.x + r.w, 0); tg.addColorStop(0, it.c + (on ? '70' : '48')); tg.addColorStop(0.7, it.c + '00'); c.fillStyle = tg; c.fillRect(r.x, r.y, r.w, r.h); c.fillStyle = it.c; c.fillRect(r.x, r.y, 4, r.h); c.restore();
    c.strokeStyle = on ? `rgba(255,255,255,${0.75 + pulse * 0.25})` : it.c + '99'; c.lineWidth = on ? 1.6 : 1; c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, 9); c.stroke(); c.lineWidth = 1;
    if (it.kind === 'root') { const big = r.w > 140; this.icon(c, it.ic, r.x + (big ? 24 : 15), r.y + r.h / 2, '#fff'); label(c, it.l, r.x + (big ? 42 : 27), r.y + (big ? 7 : 8), big ? 13 : 8.5, COL.ink, 'left', 900); label(c, it.sub, r.x + (big ? 42 : 27), r.y + (big ? 23 : 20.5), big ? 7 : 6, 'rgba(255,255,255,.7)', 'left', 600); if (big) { c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); const ax = r.x + r.w - 16 + pulse * 2, ay = r.y + r.h / 2; c.moveTo(ax, ay - 5); c.lineTo(ax + 6, ay); c.lineTo(ax, ay + 5); c.fill(); } }
    else { label(c, it.l, r.x + 10, r.y + 5, 10, COL.ink, 'left', 800); const low = it.ap / it.apMax; label(c, `AP ${it.ap}/${it.apMax}`, r.x + r.w - 7, r.y + 6.5, 6.6, it.ap <= 0 ? COL.red : low <= 0.25 ? COL.gold : 'rgba(255,255,255,.8)', 'right', 800);
      c.fillStyle = it.c; c.beginPath(); c.roundRect(r.x + 10, r.y + 22.5, 30, 9, 4.5); c.fill(); c.fillStyle = '#10141f'; c.font = font(5.8, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it.type.toUpperCase(), r.x + 25, r.y + 27.3);
      const [txt, col] = it.e === null ? ['Status', COL.dim] : it.e === 0 ? ['✕ Keine Wirkung', '#9aa0b8'] : it.e > 1 ? ['▲ Sehr wirksam', COL.green] : it.e < 1 ? ['▼ Wenig wirksam', COL.red] : ['● Normal', 'rgba(255,255,255,.75)']; label(c, txt, r.x + r.w - 7, r.y + 23.5, 6.4, col, 'right', 800); }
    c.globalAlpha = 1;
  }
  drawList(c) {
    const L = this.list, W = E.LW, g = this.listGeo(), s = this.s; c.globalAlpha = L.k; c.fillStyle = 'rgba(8,10,24,.9)'; c.fillRect(0, 0, W, E.LH);
    label(c, L.title, 12, 8 + E.top, 12, COL.gold, 'left', 800);
    if (L.kind === 'team') { const F = this.F, y = E.top + 28; panel(c, 8, y, W - 16, 28, { r: 7, line: 'rgba(240,106,106,.7)' }); c.imageSmoothingEnabled = false; c.drawImage(thumb(F.sp), 10, y - 2, 32, 32); c.imageSmoothingEnabled = true; label(c, 'GEGNER', 46, y + 4, 5.4, COL.red, 'left', 800); label(c, `${F.name}  Lv ${F.lvl}`, 46, y + 11.5, 9, COL.ink, 'left', 800); { let px = W - 16; for (const t of SPECIES[F.sp].types) px -= this.pill(c, px, y + 10, t, 0, true) + 3; } }
    g.rows.forEach((r, i) => { const row = L.rows[i], on = i === L.sel; c.globalAlpha = L.k * (row.off && !row.cur ? 0.45 : 1); panel(c, r.x, r.y + (1 - L.k) * (4 + i * 3), r.w, r.h, { r: 8, line: 'rgba(255,255,255,.16)', top: on ? 'rgba(90,104,170,.98)' : 'rgba(30,36,64,.95)', bot: on ? 'rgba(46,56,110,.98)' : undefined }); if (on) { selFrame(c, r.x, r.y + (1 - L.k) * (4 + i * 3), r.w, r.h, 8); pointer(c, r.x - 7, r.y + r.h / 2, '#ffd65a'); }
      if (L.kind === 'team') { const m = row.m, mx = maxHp(m), M = this.match(m); c.imageSmoothingEnabled = false; c.drawImage(thumb(m.sp), r.x + 1, r.y - 1, 44, 44); c.imageSmoothingEnabled = true;
        label(c, m.name, r.x + 48, r.y + 4, 9.5, COL.ink, 'left', 800); label(c, 'Lv ' + m.lvl, r.x + 48 + c.measureText(m.name).width + 5, r.y + 5.5, 7, COL.gold, 'left', 700); { let px = r.x + 48; for (const t of SPECIES[m.sp].types) px += this.pill(c, px, r.y + 17, t) + 3; }
        this.bar(c, r.x + 48, r.y + 30, 62, 6, Math.max(0, m.hp / mx)); label(c, `${Math.max(0, Math.ceil(m.hp))}/${mx}`, r.x + 114, r.y + 29.2, 6.6, COL.dim, 'left', 700);
        if (m.hp <= 0) label(c, 'ERSCHÖPFT', r.x + r.w - 8, r.y + 16, 7, COL.red, 'right', 800);
        else { const [bt, bc] = M.score > 0 ? ['IM VORTEIL', COL.green] : M.score < 0 ? ['IM NACHTEIL', COL.red] : ['AUSGEGLICHEN', COL.dim]; c.font = font(6.2, 800); const bw = c.measureText(bt).width + 10; c.fillStyle = bc; c.globalAlpha *= 0.22; c.beginPath(); c.roundRect(r.x + r.w - bw - 6, r.y + 4, bw, 10, 5); c.fill(); c.globalAlpha = L.k; label(c, bt, r.x + r.w - 11, r.y + 6, 6.2, bc, 'right', 800);
          label(c, `Angriff ${M.off > 1 ? '▲' : M.off < 1 ? '▼' : '●'}`, r.x + r.w - 8, r.y + 18.5, 6.4, M.off > 1 ? COL.green : M.off < 1 ? COL.red : COL.dim, 'right', 700); label(c, `Abwehr ${M.def < 1 ? '▲' : M.def > 1 ? '▼' : '●'}`, r.x + r.w - 8, r.y + 28.5, 6.4, M.def < 1 ? COL.green : M.def > 1 ? COL.red : COL.dim, 'right', 700); if (row.cur) label(c, 'IM KAMPF', r.x + 114, r.y + 6, 5.6, COL.teal, 'left', 800); } }
      else { const I = ITEMS[row.k]; drawIcon(c, row.k, r.x + 5, r.y + 4, 22); if (I.ball) { const cm = this.ballCond(I), pc = catchP(this.F, I.ball * cm * 1.3 * (this.bait > 0 ? 1.5 : 1)), col = pc > 0.6 ? COL.green : pc > 0.3 ? COL.gold : COL.red; label(c, '≈ ' + Math.round(pc * 100) + ' %', r.x + r.w - 34, r.y + 4.5, 8, col, 'right', 800); if (cm !== 1) label(c, '×' + String(cm).replace('.', ','), r.x + r.w - 34, r.y + 17, 6.4, cm > 1 ? COL.teal : COL.red, 'right', 800); } label(c, I.n, r.x + 30, r.y + 4.5, 9.5, COL.ink, 'left', 800); { c.font = font(6.4, 500); let d = I.d; while (d.length > 8 && c.measureText(d + '…').width > r.w - (I.ball ? 108 : 62)) d = d.slice(0, -2); label(c, d === I.d ? d : d.trim() + '…', r.x + 30, r.y + 17.5, 6.4, COL.dim, 'left', 500); } label(c, '×' + s.bag[row.k], r.x + r.w - 9, r.y + 9, 9, COL.gold, 'right', 800); } });
    c.globalAlpha = L.k; const yb = g.y0 + L.rows.length * (g.rh + 3) + 6; if (L.kind === 'team') label(c, '▲ stark gegen den Gegner · ▼ schwach', W / 2, yb, 6.2, COL.dim, 'center', 500); label(c, (L.cancel ? L.cancel + ' · ' : '') + 'A / erneut tippen: wählen', W / 2, yb + (L.kind === 'team' ? 10 : 0), 6.2, COL.dim, 'center', 500); c.globalAlpha = 1;
  }
  drawUI(c) {
    const W = E.LW, H = E.LH; if (this.wx) { drawWx(c, this.wx, W, H - 150, E.t, 0.8); const X = WX[this.wx]; c.fillStyle = 'rgba(12,16,32,.7)'; c.beginPath(); c.roundRect(W - 46, 8 + E.top, 38, 12, 6); c.fill(); label(c, X.n, W - 27, 10.5 + E.top, 6.5, X.c, 'center', 800); }
    for (const sh of this.shapes) this.drawShape(c, sh); this.vfx.draw(c); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (this.in.vs > 0) { const k = this.in.vs, y = (H - 150) * 0.42; c.globalAlpha = Math.min(1, k); c.fillStyle = 'rgba(5,6,12,.75)'; c.fillRect(0, y - 20, W, 40); c.fillStyle = COL.gold; c.fillRect(0, y - 20, W * k, 1.5); c.fillRect(W * (1 - k), y + 18.5, W * k, 1.5); c.save(); c.translate(W / 2, y); c.scale(2 - k, 2 - k); c.rotate(-0.08); label(c, 'VS', 0, -15, 26, COL.gold, 'center', 900); c.restore(); label(c, this.o.trainer.name, W - 10, y + 6, 8, COL.ink, 'right', 700); label(c, this.s.name, 10, y - 14, 8, COL.ink, 'left', 700); c.globalAlpha = 1; }
    if (this.a.f.in > 0.5) this.plate(c, 8, 8 + E.top, this.F, this.hp.f, false); if (this.a.p.in > 0.5) this.plate(c, W - 144, H - 150 - 54, this.P, this.hp.p, true);
    if (this.pop) { const p = this.pos(this.pop.side), k = this.pop.k; c.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4; label(c, '-' + this.pop.n, p.x, p.y - 70 - k * 26, this.pop.big ? 17 : 13, this.pop.big ? COL.gold : COL.ink, 'center', 800); c.globalAlpha = 1; }
    for (const sd of ['p', 'f']) { const t = this.chg[sd] ? 'SAMMELT KRAFT' : this.grd[sd] ? 'DECKUNG' : null; if (t && this.a[sd].in > 0.5 && (sd === 'p' ? this.P : this.F).hp > 0) { const p = this.pos(sd); label(c, t, p.x, p.y - (sd === 'p' ? 114 : 100) + Math.sin(E.t * 5) * 1.5, 7, this.chg[sd] ? COL.gold : COL.teal, 'center', 800); } }
    // Unterer Bereich: Textfeld (bei der Attackenwahl: Angaben zur Attacke) + Kacheln
    const py = H - 144; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(7, py + 2.5, W - 12, 54, 9); c.fill(); const pg = c.createLinearGradient(0, py, 0, py + 54); pg.addColorStop(0, '#222a52'); pg.addColorStop(1, '#10152c'); c.fillStyle = pg; c.beginPath(); c.roundRect(6, py, W - 12, 54, 9); c.fill(); c.strokeStyle = 'rgba(242,193,78,.75)'; c.stroke();
    const it = this.mode === 'menu' ? this.items[this.sel] : null;
    if (it?.kind === 'move') { const M = MOVES[it.id]; label(c, M.n, 16, py + 7, 10.5, COL.ink, 'left', 800); this.pill(c, 16, py + 23, M.t, 32); label(c, M.k === 'stat' ? 'Statusattacke' : (M.k === 'phys' ? 'Körperlich' : 'Speziell') + `  ·  Stärke ${M.p}  ·  Treffer ${M.a}%` + (M.charge ? '  ·  lädt auf' + (M.wx ? ` (${WX[M.wx].n}: sofort)` : '') : M.pri ? '  ·  Vorrang' : ''), 53, py + 23.5, 6.8, COL.dim, 'left', 600);
      const info = M.k === 'stat' && moveNote(M) ? moveNote(M) : M.k === 'stat' ? (M.e?.heal ? 'Heilt einen Teil der eigenen KP.' : `${M.e.by > 0 ? 'Erhöht' : 'Senkt'} ${{ atk: 'den Angriff', def: 'die Verteidigung', acc: 'die Genauigkeit' }[M.e.stat]} ${M.e.self ? 'der eigenen Mythe' : 'des Gegners'}.`) : it.e === 0 ? `Keine Wirkung auf ${this.F.name} – richtet keinen Schaden an!` : it.e > 1 ? `Sehr wirksam gegen ${this.F.name}!` : it.e < 1 ? `Wenig wirksam gegen ${this.F.name}.` : `Wirkt normal gegen ${this.F.name}.`; label(c, info, 16, py + 37, 7.6, it.e > 1 ? COL.green : it.e < 1 && it.e !== null ? COL.red : COL.ink, 'left', 700); label(c, `AP ${it.ap}/${it.apMax}`, W - 16, py + 8.5, 8, it.ap <= 0 ? COL.red : COL.gold, 'right', 800); }
    else { c.font = font(9.5, 500); wrap(c, this.text.slice(0, Math.floor(this.n)), W - 34).slice(0, 3).forEach((l, i) => label(c, l, 16, py + 9 + i * 13, 9.5, COL.ink, 'left', 500)); }
    if (this.mode === 'msg' && this.n >= this.text.length) { c.fillStyle = COL.gold; const by = H - 100 + Math.sin(E.t * 6) * 1.5; c.beginPath(); c.moveTo(W - 24, by); c.lineTo(W - 16, by); c.lineTo(W - 20, by + 4.5); c.fill(); }
    if (this.mode === 'menu') { this.tiles().forEach((r, i) => this.drawTile(c, r, this.items[i], i === this.sel)); if (this.cancel) label(c, 'B: zurück', W - 10, py - 11, 6.2, 'rgba(255,255,255,.75)', 'right', 700); }
    if (this.aim && this.aim.q !== null) { const A = this.aim, p = this.pos('f'), k = Math.min(1, A.k * 6); c.globalAlpha = Math.min(1, (1.1 - A.k) * 4); label(c, A.pop[0], p.x, p.y - 70 - A.k * 12, 9 + k * 6, A.pop[2], 'center', 900); c.globalAlpha = 1; }
    if (!this.o.trainer && !this.o.boss && this.a.f.in > 0.5 && this.mode !== 'wait') { const pc = catchP(this.F, 1.3 * (this.bait > 0 ? 1.5 : 1)), x = 8, y = 8 + E.top + 38, col = pc > 0.6 ? COL.green : pc > 0.3 ? COL.gold : COL.red; c.fillStyle = 'rgba(12,16,32,.85)'; c.beginPath(); c.roundRect(x, y, 64, 11, 5.5); c.fill(); drawIcon(c, 'siegelstein', x + 2, y + 0.5, 10); c.fillStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.roundRect(x + 14, y + 3.5, 30, 4, 2); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x + 14, y + 3.5, Math.max(2, 30 * pc), 4, 2); c.fill(); label(c, Math.round(pc * 100) + '%', x + 61, y + 2.4, 6, col, 'right', 800); if (this.bait > 0) { drawIcon(c, 'lockbeere', x + 67, y, 11); label(c, '×' + this.bait, x + 79, y + 2.4, 6, '#ff9ac0', 'left', 800); } }
    if (this.grab) { const g = this.grab, o = this.orb, k = 1 - g.t / g.dur; if (o) { c.fillStyle = 'rgba(12,16,32,.85)'; c.beginPath(); c.roundRect(o.x - 32, o.y + 14, 64, 8, 4); c.fill(); c.fillStyle = k > 0.4 ? COL.teal : COL.red; c.beginPath(); c.roundRect(o.x - 31, o.y + 15, 62 * k, 6, 3); c.fill(); label(c, 'A!', o.x, o.y - 30 - Math.sin(E.t * 30) * 2, 16, COL.gold, 'center', 900); } }
    if (this.note) { const p = this.pos('f'), k = this.note.k; c.globalAlpha = 1 - Math.max(0, k - 0.7) / 0.3; label(c, this.note.t, p.x, p.y - 112 - k * 8, 10, COL.teal, 'center', 900); c.globalAlpha = 1; }
    if (this.list) this.drawList(c);
  }
}
const THUMB = new Map();
const thumb = id => { if (!THUMB.has(id)) { const b = new Beast(SPECIES[id]); b.seed = 0.4; const cv = document.createElement('canvas'); cv.width = cv.height = 128; cv.getContext('2d').drawImage(b.render(0.5), 0, 0); THUMB.set(id, cv); } return THUMB.get(id); };
// Entwicklung: Lichtsäule, die Gestalt wechselt immer schneller zwischen alt und neu, dann Aufblitzen und Funkenregen
class Evo {
  constructor(from, to) { this.modal = true; this.bA = new Beast(SPECIES[from]); this.bB = new Beast(SPECIES[to]); this.k = 0; this.white = 0; this.show = 0; this.flash = 0; this.vfx = new Vfx(); this.t = 0; this.done = false; }
  update(dt) { this.t += dt; this.vfx.update(dt); if (pressed('b')) this.skip = true; if (!this.done) { const cx = E.LW / 2, cy = E.LH * 0.42; if (Math.random() < 0.5 + this.k) { const a = Math.random() * 6.28, r = 60 + Math.random() * 30; this.vfx.add({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.7, vx: -Math.cos(a) * r * 1.6, vy: -Math.sin(a) * r * 1.1, l: 0.6, s0: 3, s1: 1, ramp: Math.random() < 0.5 && this.col ? [this.col, '#ffffff'] : RAMP.light }); } } }
  drawWorld(c) {
    const W = E.LW, H = E.LH, cx = W / 2, cy = H * 0.42, g = c.createRadialGradient(cx, cy, 6, cx, cy, H * 0.7); g.addColorStop(0, '#2a3a78'); g.addColorStop(0.5, '#141a3a'); g.addColorStop(1, '#05060c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.translate(cx, cy); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = `rgba(255,240,180,${0.05 + this.k * 0.12})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(-8 - this.k * 10, -H); c.lineTo(8 + this.k * 10, -H); c.fill(); } c.restore(); c.save(); c.translate(cx, cy); c.rotate(this.t * 0.3); c.restore();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(cx, cy + 50, 56, 12, 0, 0, 7); c.fill();
    const b = this.show ? this.bB : this.bA, img = b.render(E.t, { hurt: this.white }); c.drawImage(img, Math.round(cx - 64), Math.round(cy - 74 + Math.sin(this.t * 3) * 2));
    if (this.flash > 0) { c.fillStyle = `rgba(255,255,255,${this.flash})`; c.fillRect(0, 0, W, H); }
  }
  drawUI(c) { this.vfx.draw(c); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
}
// Alle fälligen Entwicklungen des Teams abspielen: alte Form zeigen, Verwandlung in der Typfarbe, neue Form enthüllen, Veränderungen erklären. B überspringt die Verwandlung.
export async function evolveTeam(G) {
  const s = G.state;
  for (const m of s.team) if (m.evoTo && m.hp > 0 && SPECIES[m.evoTo]) { const from = m.sp, to = m.evoTo, A = SPECIES[from], B = SPECIES[to], before = [0, 1, 2, 3, 4, 5].map(i => stat(m, i)), abA = abilOf(m); delete m.evoTo;
    await evoScene(G, m, from, to); m.sp = to; if (!m.nick) m.name = B.name; m.hp = Math.min(maxHp(m), m.hp + 20); s.seen[to] = s.caught[to] = 1;
    const after = [0, 1, 2, 3, 4, 5].map(i => stat(m, i)), up = after.map((v, i) => `${STATN[i]} +${v - before[i]}`), lines = [`${up.slice(0, 3).join('  ·  ')}\n${up.slice(3).join('  ·  ')}`];
    const extra = []; if (A.types.join() !== B.types.join()) extra.push(`Typ: ${A.types.map(t => TYPES[t].n).join('/')} → ${B.types.map(t => TYPES[t].n).join('/')}`); if (abilOf(m) !== abA) extra.push(`Neue Fähigkeit: ${ABIL[abilOf(m)].n}`);
    const nf = B.types.filter(t => !A.types.includes(t) && FELD[t]).map(t => FELD[t][0]); if (nf.length) extra.push(`Neue Feldkraft: ${nf.join(', ')}`); const nx = B.learn.filter(([l]) => l > m.lvl).sort((a, b) => a[0] - b[0])[0]; if (nx) extra.push(`Lernt auf Level ${nx[0]}: ${MOVES[nx[1]].n}`); else if (!B.evo) extra.push('Das ist die Endform dieser Linie.');
    if (extra.length) lines.push(extra.join('\n')); await say(lines); await fadeTo(1, 0.2); }
}
async function evoScene(G, m, from, to) {
  const S = new Evo(from, to), cx = () => E.LW / 2, cy = () => E.LH * 0.42, col = TYPES[SPECIES[to].types[0]].c, col2 = TYPES[SPECIES[to].types[SPECIES[to].types.length - 1]].c; S.col = col; push(S); music.push('indoor'); await fadeTo(0, 0.4);
  await say(`Nanu? ${m.name} verändert sich …  (B überspringt die Verwandlung)`); sfx.heal();
  await tween(0.9, k => { S.white = k; S.k = k * 0.4; });
  for (let i = 0, d = 0.34; i < 13 && !S.skip; i++, d *= 0.82) { S.show = i % 2; sfx.blip(); S.k = 0.4 + i / 13 * 0.6; if (i % 3 === 0) S.vfx.ring(cx(), cy(), i % 2 ? col : col2, 40 + i * 5, 0.45, 0.6, 2); await wait(Math.max(0.05, d)); }
  S.show = 1; S.done = true; sfx.get(); sfx.strong(); E.shake = 0.6; S.flash = 1; S.vfx.ring(cx(), cy(), '#fff8d0', 110, 0.7, 0.8, 5); S.vfx.ring(cx(), cy(), '#ffffff', 70, 0.5, 0.8, 3); S.vfx.sparks(cx(), cy(), 46, RAMP.light, 260); S.vfx.ring(cx(), cy(), col, 130, 0.8, 0.8, 6); S.vfx.burst(cx(), cy(), 30, [col, col2, '#ffffff'], 200, 6); for (let i = 0; i < 40; i++) S.vfx.add({ x: cx() + (Math.random() - 0.5) * 150, y: cy() - 90 - Math.random() * 60, vx: 0, vy: 40 + Math.random() * 60, l: 1.4 + Math.random(), s0: 3, s1: 0, ramp: RAMP.light });
  tween(0.6, k => (S.flash = 1 - k)); await tween(0.7, k => { S.white = 1 - k; S.k = 1 - k; }); sfx.cry(SPECIES[to].cry);
  await say(`${m.name} hat sich zu ${SPECIES[to].name} entwickelt!`); await fadeTo(1, 0.3); music.pop(); pop(S);
}
// Übergang aus der Oberwelt: zweimal Aufblitzen, dann schließt sich das Bild (wild: Streifen, Trainer: Keile, Boss: Blende)
class Trans {
  constructor(kind) { this.kind = kind; this.modal = true; this.fl = 0; this.k = 0; }
  update() { }
  drawUI(c) {
    const W = E.LW, H = E.LH, k = this.k; if (this.fl > 0) { c.fillStyle = `rgba(255,255,255,${this.fl})`; c.fillRect(0, 0, W, H); } if (k <= 0) return; c.fillStyle = '#05060c';
    if (this.kind === 'wild') { const n = 9, h = Math.ceil(H / n); for (let i = 0; i < n; i++) { const w = W * Math.min(1, k * 1.25 - (i % 3) * 0.08); if (w > 0) c.fillRect(i % 2 ? W - w : 0, i * h, w, h + 1); } }
    else if (this.kind === 'trainer') { c.save(); c.translate(W / 2, H / 2); c.rotate(k * 1.6); const R = Math.hypot(W, H); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, i * 1.047, i * 1.047 + 1.047 * Math.min(1, k * 1.05)); c.fill(); } c.restore(); c.strokeStyle = COL.gold; c.lineWidth = 2; c.globalAlpha = 1 - k; c.beginPath(); c.arc(W / 2, H / 2, 20 + k * 80, 0, 7); c.stroke(); c.globalAlpha = 1; }
    else { const R = Math.hypot(W, H) / 2 * (1 - k); c.beginPath(); c.rect(0, 0, W, H); c.arc(W / 2, H / 2, Math.max(0, R), 0, 7, true); c.fill('evenodd'); }
  }
}
export async function transition(kind) {
  const T = new Trans(kind); push(T); sfx.enc(); for (let i = 0; i < 2; i++) { await tween(0.09, k => (T.fl = k * 0.8)); await tween(0.11, k => (T.fl = 0.8 * (1 - k))); }
  if (kind === 'boss') E.shake = 1; await tween(kind === 'wild' ? 0.5 : 0.65, k => (T.k = k)); E.fade = 1; E.fadeCol = '#05060c'; pop(T);
}
export const drawShapeOf = (B, c, sh) => Battle.prototype.drawShape.call(B, c, sh);
export const battle = async (G, o) => { await transition(o.boss ? 'boss' : o.trainer ? 'trainer' : 'wild'); return new Promise(res => push(new Battle(G, o, res))); };

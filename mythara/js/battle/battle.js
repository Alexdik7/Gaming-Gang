// Kampf: lebende Kreaturen, Effekt-Partikel je Typ, große Tipp-Kacheln. Ablauf als async-Kette.
import { E, input, pressed, push, pop, tween, wait, easeOut, back, sfx, rnd, fadeTo } from '../engine.js';
import { Beast } from '../art/beasts.js';
import { SPECIES, MOVES, TYPES, ITEMS, eff } from '../data/data.js';
import { stat, maxHp, gainXp, mkMon } from '../data/mon.js';
import { panel, label, font, wrap, COL, choose, say } from '../ui/ui.js';
import { music } from '../audio/music.js';

const STG = n => (n >= 0 ? (2 + n) / 2 : 2 / (2 - n));
const FXC = { hit: ['#ffffff', '#ffe9a8'], slash: ['#ffffff', '#cfe8ff'], leaf: ['#63bd68', '#b8f08a', '#f2e060'], fire: ['#ffd040', '#f07a2a', '#e8401a'], water: ['#9ad4ff', '#3a9cf0', '#e8f8ff'], wind: ['#e0f8ff', '#8ad8e8', '#ffffff'], rock: ['#b09060', '#8a6a48', '#d8c098'], spark: ['#fff8a0', '#f2d040', '#ffffff'], dark: ['#8060b8', '#3a2a58', '#c8a8ff'], light: ['#fff8d0', '#ffe890', '#ffffff'], roar: ['#ffffff'], buff: ['#ffb24a', '#ffe9a8'], heal: ['#7dffb0', '#e8fff0'] };

class Battle {
  constructor(G, o, res) {
    this.G = G; this.o = o; this.res = res; this.modal = true; this.s = G.state; this.foes = o.foes; this.fi = 0; this.pi = this.s.team.findIndex(m => m.hp > 0);
    this.parts = []; this.text = ''; this.n = 0; this.mode = 'wait'; this.items = []; this.sel = 0; this.stg = { p: { atk: 0, def: 0, acc: 0 }, f: { atk: 0, def: 0, acc: 0 } };
    this.a = { p: { in: 0, act: 0, hurt: 0, faint: 0, x: 0 }, f: { in: 0, act: 0, hurt: 0, faint: 0, x: 0 } }; this.flash = 0; this.orb = null; this.used = new Set([this.pi]);
    this.setBeasts(); this.hp = { p: this.P.hp, f: this.F.hp }; this.xpK = this.xpFrac();
    this.run();
  }
  get P() { return this.s.team[this.pi]; } get F() { return this.foes[this.fi]; }
  setBeasts() { this.bP = new Beast(SPECIES[this.P.sp]); this.bF = new Beast(SPECIES[this.F.sp]); }
  xpFrac() { const m = this.P, a = m.lvl ** 3, b = (m.lvl + 1) ** 3; return Math.max(0, Math.min(1, (m.xp - a) / (b - a))); }
  pos(side) { const h = E.LH - 150; return side === 'f' ? { x: E.LW * 0.70, y: h * 0.50 } : { x: E.LW * 0.30, y: h * 0.90 }; }
  // ---------------------------------------------------------------- Ablauf
  async run() {
    const o = this.o, s = this.s; sfx.enc(); music.push(o.boss ? 'boss' : 'battle'); this.flash = 1; await tween(0.5, k => (this.flash = 1 - k));
    tween(0.5, k => (this.a.f.in = k), easeOut); await wait(0.3);
    if (o.boss) { sfx.cry(SPECIES[this.F.sp].cry); E.shake = 1; s.seen[this.F.sp] = 1; await this.msg(`${o.boss} bäumt sich auf!`); }
    else if (!o.trainer) { sfx.cry(SPECIES[this.F.sp].cry); s.seen[this.F.sp] = 1; await this.msg(`Eine wilde Mythe erscheint: ${this.F.name}!`); }
    else { await this.msg(`${o.trainer.name} fordert dich heraus!`); sfx.cry(SPECIES[this.F.sp].cry); await this.msg(`${o.trainer.name} schickt ${this.F.name}.`); }
    await tween(0.4, k => (this.a.p.in = k), back); sfx.cry(SPECIES[this.P.sp].cry); await this.msg(`Los, ${this.P.name}!`, 0.5);
    let result = null;
    while (!result) {
      const act = await this.choose(); if (act.t === 'flee') { sfx.whoosh(); await this.msg('Du ziehst dich zurück.'); result = 'flee'; break; }
      const foeMove = this.aiMove();
      const first = act.t !== 'move' || stat(this.P, 5) >= stat(this.F, 5);
      const order = first ? ['p', 'f'] : ['f', 'p'];
      for (const side of order) {
        if (result) break;
        if (side === 'p') { if (act.t === 'move') await this.attack('p', act.id); else if (act.t === 'item') { const r = await this.useItem(act.k); if (r === 'caught') result = 'win'; } else if (act.t === 'switch') await this.swap(act.i); }
        else if (this.F.hp > 0) await this.attack('f', foeMove);
        if (!result) { const r = await this.checkFaint(); if (r === 'next') break; result = r; }
      }
    }
    if (result === 'win' && o.trainer) { s.money += o.trainer.reward || 0; await this.msg(`${o.trainer.name}: ${o.trainer.lose || '…'}`); if (o.trainer.reward) await this.msg(`Du erhältst ${o.trainer.reward} Kronen.`); }
    if (result === 'lose') await this.msg('Dein ganzes Team ist erschöpft …');
    await fadeTo(1, 0.35); music.pop(); pop(this); await this.evolve(); if (result === 'lose') await this.G.onLose(); await fadeTo(0, 0.35); this.res(result);
  }
  async evolve() { for (const m of this.s.team) if (m.evoTo && m.hp > 0) { const to = SPECIES[m.evoTo], old = m.name; m.sp = m.evoTo; m.name = to.name; delete m.evoTo; m.hp = Math.min(maxHp(m), m.hp + 20); await fadeTo(0, 0.3); sfx.get(); await say([`Nanu? ${old} verändert sich …`, `${old} hat sich zu ${to.name} entwickelt!`]); await fadeTo(1, 0.2); } }
  aiMove() { const F = this.F, P = this.P; let best = F.moves[0], bs = -1; for (const id of F.moves) { const M = MOVES[id], sc = (M.p ? M.p * eff(M.t, SPECIES[P.sp].types) * (SPECIES[F.sp].types.includes(M.t) ? 1.5 : 1) : 18) * rnd(0.7, 1.3); if (sc > bs) { bs = sc; best = id; } } return best; }
  async attack(side, id) {
    const me = side === 'p' ? this.P : this.F, he = side === 'p' ? this.F : this.P, o = side === 'p' ? 'f' : 'p', M = MOVES[id], A = this.a[side];
    if (me.hp <= 0) return; await this.msg(`${side === 'f' && !this.o.trainer && !this.o.boss ? 'Wildes ' : ''}${me.name} setzt ${M.n} ein!`, 0.25);
    if (Math.random() * 100 > M.a * STG(this.stg[side].acc)) { await this.lunge(side, 0.5); return this.msg('Daneben!', 0.5); }
    if (M.k === 'stat') {
      await tween(0.3, k => (A.act = Math.sin(k * Math.PI) * 0.6)); A.act = 0; await this.fx(M.fx, M.e?.self || M.e?.heal ? side : o, side);
      if (M.e?.heal) { me.hp = Math.min(maxHp(me), me.hp + Math.floor(maxHp(me) * M.e.heal)); sfx.heal(); await this.hpTo(side); return this.msg(`${me.name} erholt sich.`, 0.5); }
      const tg = M.e.self ? side : o, st = this.stg[tg]; st[M.e.stat] = Math.max(-4, Math.min(4, st[M.e.stat] + M.e.by));
      return this.msg(`${{ atk: 'Angriff', def: 'Verteidigung', acc: 'Genauigkeit' }[M.e.stat]} von ${(M.e.self ? me : he).name} ${M.e.by > 0 ? 'steigt' : 'sinkt'}!`, 0.5);
    }
    const phys = M.k === 'phys', at = stat(me, phys ? 1 : 3) * (phys ? STG(this.stg[side].atk) : 1), df = stat(he, phys ? 2 : 4) * (phys ? STG(this.stg[o].def) : 1);
    const e = eff(M.t, SPECIES[he.sp].types), stab = SPECIES[me.sp].types.includes(M.t) ? 1.5 : 1, crit = Math.random() < 1 / 14;
    const dmg = Math.max(1, Math.floor((((2 * me.lvl / 5 + 2) * M.p * at / df) / 50 + 2) * 1.5 * stab * e * (crit ? 1.5 : 1) * rnd(0.85, 1)));
    await this.lunge(side, 1, () => this.fx(M.fx, o, side));
    he.hp = Math.max(0, he.hp - dmg); const big = e > 1 || crit; (big ? sfx.strong : sfx.hit)(); E.shake = big ? 0.8 : 0.4; this.pop = { side: o, n: dmg, k: 0, big }; tween(0.9, k => (this.pop.k = k)).then(() => (this.pop = null));
    const H = this.a[o]; tween(0.45, k => { H.hurt = (1 - k) * (Math.floor(k * 8) % 2 ? 0.2 : 0.9); H.x = Math.sin(k * 30) * 4 * (1 - k); }).then(() => { H.hurt = 0; H.x = 0; });
    await this.hpTo(o);
    if (crit) await this.msg('Volltreffer!', 0.4); if (e > 1) await this.msg('Das ist sehr wirksam!', 0.45); else if (e < 1) await this.msg('Das ist wenig wirksam …', 0.45);
  }
  async lunge(side, amt, mid) { const A = this.a[side]; sfx.whoosh(); await tween(0.16, k => (A.act = k * amt), easeOut); const p = mid?.(); await tween(0.2, k => (A.act = (1 - k) * amt)); A.act = 0; await p; }
  hpTo(side) { const m = side === 'p' ? this.P : this.F, from = this.hp[side]; return tween(Math.min(0.8, 0.25 + Math.abs(from - m.hp) * 0.02), k => (this.hp[side] = from + (m.hp - from) * k)); }
  async checkFaint() {
    const s = this.s;
    if (this.F.hp <= 0) {
      sfx.cry(SPECIES[this.F.sp].cry * 0.6); await tween(0.5, k => (this.a.f.faint = k)); await this.msg(`${this.F.name} ist besiegt!`, 0.4);
      const xp = Math.floor(SPECIES[this.F.sp].b.reduce((a, b) => a + b, 0) / 6 * this.F.lvl / 4 * (this.o.trainer ? 1.5 : 1)), who = [...this.used].map(i => s.team[i]).filter(m => m && m.hp > 0);
      for (const m of who) { const amt = Math.max(1, Math.floor(xp / who.length)); await this.msg(`${m.name} erhält ${amt} Erfahrung.`, 0.3); const ev = gainXp(m, amt); if (m === this.P) await tween(0.5, k => (this.xpK = this.xpK + (this.xpFrac() - this.xpK) * k));
        for (const e of ev) { if (e.t === 'lvl') { sfx.get(); if (m === this.P) { this.hp.p = m.hp; this.xpK = this.xpFrac(); } await this.msg(`${m.name} erreicht Level ${e.lvl}!`); } if (e.t === 'learn') await this.msg(`${m.name} lernt ${MOVES[e.id].n}!`); if (e.t === 'evo') m.evoTo = e.to; } }
      if (this.fi + 1 < this.foes.length) { this.fi++; this.bF = new Beast(SPECIES[this.F.sp]); this.hp.f = this.F.hp; this.a.f = { in: 0, act: 0, hurt: 0, faint: 0, x: 0 }; this.stg.f = { atk: 0, def: 0, acc: 0 }; await this.msg(`${this.o.trainer.name} schickt ${this.F.name}.`, 0.3); sfx.cry(SPECIES[this.F.sp].cry); await tween(0.4, k => (this.a.f.in = k), easeOut); return 'next'; }
      return 'win';
    }
    if (this.P.hp <= 0) {
      await tween(0.5, k => (this.a.p.faint = k)); await this.msg(`${this.P.name} kann nicht mehr …`, 0.4);
      const alive = s.team.map((m, i) => [m, i]).filter(([m]) => m.hp > 0); if (!alive.length) return 'lose';
      const c = await choose(alive.map(([m]) => ({ label: `${m.name}  Lv ${m.lvl}`, right: `${Math.ceil(m.hp)}/${maxHp(m)}` })), { title: 'Wer kämpft weiter?', w: 190 }); await this.bring(alive[c][1]); return 'next';
    }
    return null;
  }
  async bring(i) { this.pi = i; this.used.add(i); this.bP = new Beast(SPECIES[this.P.sp]); this.hp.p = this.P.hp; this.xpK = this.xpFrac(); this.a.p = { in: 0, act: 0, hurt: 0, faint: 0, x: 0 }; this.stg.p = { atk: 0, def: 0, acc: 0 }; sfx.cry(SPECIES[this.P.sp].cry); await tween(0.4, k => (this.a.p.in = k), back); await this.msg(`Los, ${this.P.name}!`, 0.4); }
  async swap(i) { await this.msg(`${this.P.name}, komm zurück!`, 0.3); await tween(0.25, k => (this.a.p.in = 1 - k)); await this.bring(i); }
  async useItem(k) {
    const I = ITEMS[k], s = this.s; s.bag[k]--;
    if (I.heal) { this.P.hp = Math.min(maxHp(this.P), this.P.hp + I.heal); sfx.heal(); this.burst(this.pos('p'), FXC.heal, 16); await this.hpTo('p'); return this.msg(`${this.P.name} wurde geheilt.`, 0.4); }
    // Siegelstein: Bogenwurf, Aufleuchten, dreimal Zittern
    this.text = `Du wirfst einen ${I.n}!`; this.n = 99;
    const a = this.pos('p'), b = this.pos('f'); this.orb = { x: a.x, y: a.y - 40, r: 0, k: 1 }; sfx.whoosh();
    await tween(0.5, k => { this.orb.x = a.x + (b.x - a.x) * k; this.orb.y = a.y - 40 + (b.y - 50 - (a.y - 40)) * k - Math.sin(k * Math.PI) * 50; this.orb.r = k * 10; });
    this.flash = 0.6; tween(0.3, k => (this.flash = 0.6 * (1 - k))); this.burst({ x: b.x, y: b.y - 50 }, ['#58d8e8', '#ffffff'], 20); await tween(0.25, k => (this.a.f.in = 1 - k)); await tween(0.3, k => (this.orb.y = b.y - 50 + k * 42), easeOut);
    const F = this.F, chance = Math.min(0.95, (1 - F.hp / maxHp(F) * 0.75) * (SPECIES[F.sp].rate || 0.6)); let ok = true;
    for (let i = 0; i < 3; i++) { await wait(0.35); sfx.blip(); await tween(0.3, k => (this.orb.r = Math.sin(k * Math.PI * 2) * 0.4)); if (Math.random() > Math.cbrt(chance)) { ok = false; break; } }
    if (!ok) { this.orb = null; sfx.bump(); this.burst({ x: b.x, y: b.y - 20 }, ['#58d8e8', '#ffffff'], 16); await tween(0.25, k => (this.a.f.in = k)); return this.msg('Der Bund zerbricht! Fast …', 0.5); }
    sfx.get(); this.burst({ x: b.x, y: b.y - 10 }, ['#f2c14e', '#ffffff', '#58d8e8'], 30); await this.msg(`Der Bund ist geschlossen: ${F.name} begleitet dich!`); this.orb = null;
    s.caught[F.sp] = 1; if (s.team.length < 6) s.team.push(F); else { s.box.push(F); await this.msg(`${F.name} wartet im Hüterhaus auf dich.`); }
    return 'caught';
  }
  // ---------------------------------------------------------------- Eingabe-Schritte
  msg(t, hold = 0) { this.text = t; this.n = 0; this.mode = 'msg'; this.hold = hold; return new Promise(r => (this.msgRes = r)); }
  pick(items, cancel) { this.items = items; this.sel = 0; this.mode = 'menu'; this.cancel = cancel; return new Promise(r => (this.pickRes = r)); }
  async choose() {
    const s = this.s;
    for (;;) {
      this.text = `Was soll ${this.P.name} tun?`; this.n = 99;
      const c = await this.pick([{ l: 'Kampf', c: '#f06a6a' }, { l: 'Beutel', c: '#f2c14e' }, { l: 'Team', c: '#6ad88a' }, { l: this.o.trainer || this.o.boss ? '—' : 'Flucht', c: '#58d8e8', off: !!(this.o.trainer || this.o.boss) }]);
      if (c === 0) { const ms = this.P.moves, m = await this.pick(ms.map(id => { const M = MOVES[id], e = M.p ? eff(M.t, SPECIES[this.F.sp].types) : 1; return { l: M.n, c: TYPES[M.t].c, sub: `${TYPES[M.t].n}${M.p ? ' · ' + M.p : ''}`, mark: e > 1 ? '▲' : e < 1 ? '▼' : '' }; }), true); if (m !== null) return { t: 'move', id: ms[m] }; }
      if (c === 1) { const ks = Object.keys(s.bag).filter(k => s.bag[k] > 0 && (ITEMS[k].heal || (ITEMS[k].ball && !this.o.trainer && !this.o.boss))); if (!ks.length) { await this.msg('Nichts Passendes im Beutel.', 0.5); continue; } const i = await choose(ks.map(k => ({ label: ITEMS[k].n, right: '×' + s.bag[k], desc: ITEMS[k].d })), { title: 'Beutel', cancel: true, w: 180 }); if (i !== null) return { t: 'item', k: ks[i] }; }
      if (c === 2) { const L = s.team.map((m, i) => [m, i]).filter(([m, i]) => m.hp > 0 && i !== this.pi); if (!L.length) { await this.msg('Niemand sonst kann kämpfen.', 0.5); continue; } const i = await choose(L.map(([m]) => ({ label: `${m.name}  Lv ${m.lvl}`, right: `${Math.ceil(m.hp)}/${maxHp(m)}` })), { title: 'Wechseln zu …', cancel: true, w: 190 }); if (i !== null) return { t: 'switch', i: L[i][1] }; }
      if (c === 3) return { t: 'flee' };
    }
  }
  tiles() { const w = (E.LW - 18) / 2, y0 = E.LH - 84; return this.items.map((it, i) => ({ x: 6 + (i % 2) * (w + 6), y: y0 + Math.floor(i / 2) * 39, w, h: 34 })); }
  update(dt) {
    for (const q of this.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt; q.l -= dt; } this.parts = this.parts.filter(q => q.l > 0);
    if (E.scenes[E.scenes.length - 1] !== this) return;
    if (this.mode === 'msg') { this.n += dt * 60; const done = this.n >= this.text.length; if (done) this.hold -= dt; if (done && (pressed('a') || pressed('b') || input.tap || (this.hold0 !== undefined && this.hold < -0.9))) { this.mode = 'wait'; const r = this.msgRes; this.msgRes = null; r(); } else if (!done && (pressed('a') || input.tap)) this.n = this.text.length; if (done && this.hold > -9 && this.hold < -1.1) { this.mode = 'wait'; const r = this.msgRes; this.msgRes = null; r?.(); } }
    else if (this.mode === 'menu') {
      const n = this.items.length; if (pressed('right') || pressed('left')) { this.sel ^= 1; if (this.sel >= n) this.sel = n - 1; sfx.blip(); } if (pressed('down') || pressed('up')) { const k = this.sel ^ 2; if (k < n) this.sel = k; sfx.blip(); }
      let go = pressed('a'); if (input.tap) { const i = this.tiles().findIndex(r => input.tap.x > r.x && input.tap.x < r.x + r.w && input.tap.y > r.y && input.tap.y < r.y + r.h); if (i >= 0) { this.sel = i; go = true; } else if (this.cancel) return this.endPick(null); }
      if (go) { if (this.items[this.sel].off) sfx.bump(); else { sfx.ok(); this.endPick(this.sel); } } else if (pressed('b') && this.cancel) this.endPick(null);
    }
  }
  endPick(v) { if (v === null) sfx.back(); this.mode = 'wait'; const r = this.pickRes; this.pickRes = null; r(v); }
  // ---------------------------------------------------------------- Effekte
  burst(p, cols, n, sp = 90) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(sp * 0.3, sp); this.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 120, l: rnd(0.3, 0.7), ml: 0.7, c: cols[i % cols.length], s: rnd(2, 4) }); } }
  async fx(kind, target, from) {
    const C = FXC[kind] || FXC.hit, t = this.pos(target), f = this.pos(from), T = { x: t.x, y: t.y - 36 }, Fp = { x: f.x, y: f.y - 36 };
    if (kind === 'roar' || kind === 'buff' || kind === 'heal') { for (let i = 0; i < 18; i++) this.parts.push({ x: T.x + rnd(-24, 24), y: T.y + rnd(10, 34), vx: 0, vy: -rnd(30, 70), l: 0.6, ml: 0.6, c: C[i % C.length], s: 2 }); return wait(0.3); }
    if (kind === 'hit' || kind === 'slash' || target === from) { this.slash = { x: T.x, y: T.y, k: 0, c: C[0], n: kind === 'slash' ? 3 : 1 }; tween(0.25, k => (this.slash.k = k)).then(() => (this.slash = null)); this.burst(T, C, 12, 70); return wait(0.12); }
    // Geschoss-Strom vom Angreifer zum Ziel, dann Einschlag
    for (let i = 0; i < 14; i++) { const d = i * 0.022, dur = 0.26; setTimeout(() => this.parts.push({ x: Fp.x + rnd(-6, 6), y: Fp.y + rnd(-6, 6), vx: (T.x - Fp.x) / dur + rnd(-20, 20), vy: (T.y - Fp.y) / dur + rnd(-20, 20), l: dur, ml: dur * 3, c: C[i % C.length], s: kind === 'rock' ? 5 : 3 }), d * 1000); }
    await wait(0.3); this.burst(T, C, 22, 110); this.flash = 0.25; tween(0.2, k => (this.flash = 0.25 * (1 - k)));
  }
  // ---------------------------------------------------------------- Zeichnen
  drawWorld(c) {
    const W = E.LW, H = E.LH - 150, t = this.G.state.time, night = t >= 20 || t < 5.5, dusk = t >= 17.5 && t < 20;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, night ? '#141a3a' : dusk ? '#f09a6a' : '#7cc4f0'); g.addColorStop(0.62, night ? '#2a3a6a' : dusk ? '#f8d8a0' : '#d8f0f8'); c.fillStyle = g; c.fillRect(0, 0, W, H + 150);
    if (night) for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + Math.sin(E.t * 2 + i) * 0.3})`; c.fillRect((i * 67) % W, (i * 41) % (H * 0.5), 1, 1); }
    c.fillStyle = night ? '#1f3a4a' : '#6aa87a'; for (let x = 0; x < W; x++) { const y = H * 0.44 + Math.sin(x / 31) * 8 + Math.sin(x / 13 + 2) * 4; c.fillRect(x, y, 1, H); }
    c.fillStyle = night ? '#1a3a2e' : '#48a85c'; c.fillRect(0, H * 0.56, W, H + 150); c.fillStyle = night ? '#16332a' : '#3a9455'; for (let i = 0; i < 60; i++) c.fillRect((i * 53) % W, H * 0.58 + (i * 29) % (H * 0.5), 2, 1);
    for (const side of ['f', 'p']) { const p = this.pos(side); c.fillStyle = night ? '#24503a' : '#63bd68'; c.beginPath(); c.ellipse(p.x, p.y, side === 'f' ? 46 : 58, side === 'f' ? 11 : 14, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(0,30,20,.25)'; c.beginPath(); c.ellipse(p.x, p.y + 1, side === 'f' ? 28 : 34, 5, 0, 0, 7); c.fill(); }
    for (const side of ['f', 'p']) {
      const A = this.a[side], p = this.pos(side), b = side === 'f' ? this.bF : this.bP; if (A.in <= 0 || A.faint >= 1) continue;
      const dir = side === 'p' ? 1 : -1, img = b.render(E.t, { back: side === 'p', act: A.act, hurt: A.hurt });
      const x = Math.round(p.x - 64 + A.x + dir * A.act * 16 + (1 - A.in) * dir * -90), y = Math.round(p.y - 110 + A.faint * 40 - dir * A.act * 6);
      c.globalAlpha = Math.min(1, A.in * 1.5) * (1 - A.faint); c.drawImage(img, x, y); c.globalAlpha = 1;
    }
    for (const q of this.parts) { c.globalAlpha = Math.min(1, q.l / q.ml * 2.5); c.fillStyle = q.c; c.fillRect(Math.round(q.x), Math.round(q.y), q.s | 0, q.s | 0); } c.globalAlpha = 1;
    if (this.slash) { const s = this.slash; c.strokeStyle = s.c; c.lineWidth = 3 * (1 - s.k) + 1; for (let i = 0; i < s.n; i++) { c.beginPath(); c.moveTo(s.x - 22 + i * 9, s.y - 20 + i * 3); c.lineTo(s.x - 22 + i * 9 + 40 * s.k, s.y - 20 + i * 3 + 40 * s.k); c.stroke(); } }
    if (this.orb) { const o = this.orb; c.save(); c.translate(Math.round(o.x), Math.round(o.y)); c.rotate(o.r); c.fillStyle = '#1a1626'; c.beginPath(); c.moveTo(0, -8); c.lineTo(7, 0); c.lineTo(0, 8); c.lineTo(-7, 0); c.fill(); c.fillStyle = '#58d8e8'; c.beginPath(); c.moveTo(0, -6); c.lineTo(5, 0); c.lineTo(0, 6); c.lineTo(-5, 0); c.fill(); c.fillStyle = '#e8fcff'; c.fillRect(-2, -3, 2, 3); c.restore(); }
    if (this.flash > 0) { c.fillStyle = `rgba(255,255,255,${this.flash})`; c.fillRect(0, 0, W, E.LH); }
  }
  plate(c, x, y, m, hp, own) {
    const w = 124, h = own ? 38 : 30, mx = maxHp(m), k = Math.max(0, hp / mx); panel(c, x, y, w, h, { r: 6 });
    label(c, m.name, x + 9, y + 5, 9.5, COL.ink, 'left', 700); label(c, 'Lv ' + m.lvl, x + w - 9, y + 6, 8, COL.gold, 'right', 700);
    SPECIES[m.sp].types.forEach((t, i) => { c.fillStyle = TYPES[t].c; c.beginPath(); c.arc(x + 12 + i * 8, y + 22.5, 2.6, 0, 7); c.fill(); });
    const bx = x + 28, bw = w - 38; c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.roundRect(bx, y + 19, bw, 7, 3.5); c.fill();
    if (k > 0) { const g = c.createLinearGradient(bx, 0, bx + bw, 0), col = k > 0.5 ? ['#4ad87a', '#9af0a8'] : k > 0.2 ? ['#f2b632', '#f8dc7a'] : ['#f05a5a', '#f8a0a0']; g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.roundRect(bx + 1, y + 20, Math.max(3, (bw - 2) * k), 5, 2.5); c.fill(); }
    if (own) { label(c, `${Math.max(0, Math.ceil(hp))} / ${mx}`, x + w - 9, y + 27.5, 7.5, COL.dim, 'right'); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x + 9, y + h - 4, w - 18, 1.5); c.fillStyle = COL.teal; c.fillRect(x + 9, y + h - 4, (w - 18) * this.xpK, 1.5); }
  }
  drawUI(c) {
    const W = E.LW, H = E.LH;
    if (this.a.f.in > 0.5) this.plate(c, 8, 8 + E.top, this.F, this.hp.f, false); if (this.a.p.in > 0.5) this.plate(c, W - 132, H - 150 - 62, this.P, this.hp.p, true);
    if (this.pop) { const p = this.pos(this.pop.side), k = this.pop.k; c.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4; label(c, '-' + this.pop.n, p.x, p.y - 70 - k * 26, this.pop.big ? 17 : 13, this.pop.big ? COL.gold : COL.ink, 'center', 800); c.globalAlpha = 1; }
    panel(c, 6, H - 144, W - 12, 54, { r: 6 }); c.font = font(9.5, 500); wrap(c, this.text.slice(0, Math.floor(this.n)), W - 34).slice(0, 3).forEach((l, i) => label(c, l, 16, H - 135 + i * 13, 9.5, COL.ink, 'left', 500));
    if (this.mode === 'msg' && this.n >= this.text.length) { c.fillStyle = COL.gold; const by = H - 100 + Math.sin(E.t * 6) * 1.5; c.beginPath(); c.moveTo(W - 24, by); c.lineTo(W - 16, by); c.lineTo(W - 20, by + 4.5); c.fill(); }
    if (this.mode === 'menu') this.tiles().forEach((r, i) => { const it = this.items[i], on = i === this.sel; c.globalAlpha = it.off ? 0.4 : 1; panel(c, r.x, r.y, r.w, r.h, { r: 7, line: on ? 'rgba(255,255,255,.95)' : it.c + 'aa', top: on ? 'rgba(52,62,104,.98)' : 'rgba(30,36,64,.95)' }); c.fillStyle = it.c; c.beginPath(); c.roundRect(r.x + 4, r.y + 5, 3, r.h - 10, 1.5); c.fill(); label(c, it.l, r.x + 13, r.y + (it.sub ? 6 : 11), 10.5, COL.ink, 'left', 700); if (it.sub) label(c, it.sub, r.x + 13, r.y + 20, 7.5, COL.dim, 'left', 500); if (it.mark) label(c, it.mark, r.x + r.w - 10, r.y + 10, 10, it.mark === '▲' ? COL.green : COL.red, 'right', 800); c.globalAlpha = 1; });
  }
}
export const battle = (G, o) => new Promise(res => push(new Battle(G, o, res)));

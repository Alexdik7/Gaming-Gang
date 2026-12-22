// Simulation ohne DOM und ohne three.js: fester Zeitschritt, alles Sichtbare läuft über Ereignisse (world.ev).
import { BAL } from '../config.js';
import { ROBOTS, ABILITIES, buildStats, canTier, upCost, baseCost } from '../data/robots.js';
import { ENEMIES } from '../data/enemies.js';
import { waveDef } from '../data/waves.js';
import { perkFx } from '../data/workshop.js';
import { MAPS, buildPath, MAP_W, MAP_H } from '../data/maps.js';

const P = { x: 0, y: 0, a: 0 };

export class World {
  constructor({ map = 'neon', diff = 'normal', seed = 12345, perks = {} } = {}) {
    this.perks = { ...perks }; const px = this.px = perkFx(perks); // Werkstatt-Stand gilt für den ganzen Einsatz
    this.mapId = map; this.map = MAPS[map]; this.path = buildPath(this.map.path);
    this.diffId = diff; this.D = BAL.diff[diff];
    this.coins = Math.round(BAL.startCoins * this.D.coins) + px.coins; this.lives = this.maxLives = Math.round(this.D.lives * (1 + px.lives)); this.rescued = false;
    this.wave = 0; this.waveActive = false; this.freeplay = false; this.over = false; this.won = false;
    this.spawners = []; this.enemies = []; this.towers = []; this.shots = []; this.fields = []; this.pending = [];
    this.ev = []; this.time = 0; this.tick = 0; this.nextId = 1; this.seed = seed;
    this.stats = { kills: 0, leaks: 0, earned: 0, built: 0 };
    this.seen = {}; // Gegnertypen, die in dieser Runde aufgetaucht sind (für den Codex)
  }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  emit(e) { this.ev.push(e); }
  get maxWave() { return this.freeplay ? Infinity : this.D.waves; }

  // ───────── Befehle des Spielers ─────────
  whyNot(type, x, y, ignoreId = 0) {
    const r = BAL.towerR;
    if (Math.abs(x) > MAP_W / 2 - 1 || Math.abs(y) > MAP_H / 2 - 1) return 'rand';
    if (this.path.dist(x, y) < BAL.pathHalf + r * 0.85) return 'weg';
    for (const b of this.map.blocks) {
      const dx = Math.max(b.x - x, 0, x - (b.x + b.w)), dy = Math.max(b.y - y, 0, y - (b.y + b.h));
      if (dx * dx + dy * dy < (r * 0.8) ** 2) return 'sperre';
    }
    for (const k of this.map.rocks) if (Math.hypot(k.x - x, k.y - y) < k.r + r * 0.7) return 'sperre';
    for (const t of this.towers) {
      if (t.id === ignoreId) continue;
      const tx = t.move ? t.move.tx : t.x, ty = t.move ? t.move.ty : t.y;
      if (Math.hypot(tx - x, ty - y) < r * 2) return 'besetzt';
    }
    return '';
  }
  canPlace(type, x, y, ignoreId) { return !this.whyNot(type, x, y, ignoreId); }
  cost(type) { return baseCost(type, this.D.cost); }
  upCost(t, p) { return upCost(t.type, p, t.tiers[p], this.D.cost); }
  canUp(t, p) { return canTier(t.tiers, p, BAL.maxTiers); }
  tower(id) { return this.towers.find(t => t.id === id); }

  place(type, x, y, { free = false, tiers = null } = {}) {
    if (this.over || !ROBOTS[type]) return null;
    const c = this.cost(type);
    if (!free && this.coins < c) return null;
    if (!this.canPlace(type, x, y)) return null;
    if (!free) this.coins -= c;
    const t = { id: this.nextId++, type, x, y, tiers: tiers ? tiers.slice() : [0, 0, 0], mode: 'first', aim: -Math.PI / 2, w: {}, ab: {}, stun: 0, down: 0.9,
      buff: { rate: 0, dmg: 0, range: 0, shield: 0 }, overT: 0, move: null, spent: free ? 0 : c, kills: 0, dmg: 0, born: this.time, droneT: 0, droneI: 0 };
    this.refresh(t, true);
    this.towers.push(t); this.stats.built++; this.auraDirty = true;
    this.emit({ t: 'place', id: t.id, type, x, y });
    return t;
  }
  refresh(t, fresh) { // Werte nach Kauf neu berechnen, Laufzeit-Zustände behalten
    t.stats = buildStats(t.type, t.tiers);
    for (const k in t.stats.weapons) if (!t.w[k]) t.w[k] = { t: 0.4, wind: -1, tgt: null, barrel: 0, q: 0, qT: 0, shots: 0 };
    for (const a of t.stats.abilities) if (!t.ab[a]) t.ab[a] = { cd: fresh ? 0 : ABILITIES[a].cd * BAL.abilityStart, act: 0 };
  }
  upgrade(id, p) {
    const t = this.tower(id);
    if (!t || this.over || !this.canUp(t, p)) return false;
    const c = this.upCost(t, p);
    if (this.coins < c) return false;
    this.coins -= c; t.spent += c; t.tiers[p]++;
    this.refresh(t); this.auraDirty = true;
    this.emit({ t: 'upgrade', id, p, tier: t.tiers[p] });
    return true;
  }
  sellValue(t) { return Math.floor(t.spent * (BAL.sellBack + this.px.sell)); }
  sell(id) {
    const t = this.tower(id); if (!t) return false;
    const v = this.sellValue(t); this.coins += v;
    this.towers = this.towers.filter(o => o !== t); this.auraDirty = true;
    this.emit({ t: 'sell', id, x: t.x, y: t.y, v });
    return true;
  }
  move(id, x, y) {
    const t = this.tower(id); if (!t || t.move || this.over) return false;
    if (!this.canPlace(t.type, x, y, id)) return false;
    const d = Math.hypot(x - t.x, y - t.y);
    t.move = { fx: t.x, fy: t.y, tx: x, ty: y, t: 0, dur: Math.max(0.35, d / BAL.moveSpeed) };
    t.aim = Math.atan2(y - t.y, x - t.x);
    for (const k in t.w) { t.w[k].wind = -1; t.w[k].q = 0; }
    this.emit({ t: 'move', id, x, y, dur: t.move.dur });
    return true;
  }
  setMode(id, mode) { const t = this.tower(id); if (t) t.mode = mode; }
  ability(id, a) {
    const t = this.tower(id), s = t && t.ab[a];
    if (!s || s.cd > 0 || t.stun > 0 || t.move || this.over) return false;
    const A = ABILITIES[a]; s.cd = A.cd * (1 - this.px.cool); s.act = A.dur;
    this.emit({ t: 'ability', id, a, x: t.x, y: t.y, r: this.range(t) });
    const st = t.stats, at = this.time;
    switch (a) {
      case 'overload': for (const o of this.towers) if (Math.hypot(o.x - t.x, o.y - t.y) <= this.range(t)) o.overT = A.dur; break;
      case 'plasmaburst': this.pending.push({ at: at + 0.55, k: 'burst', id }); break;
      case 'barrage': { const n = 14 * (st.barrageMul || 1); for (let i = 0; i < n; i++) this.pending.push({ at: at + 0.3 + i * (2.0 / n), k: 'sky', id }); break; }
      case 'titan': this.pending.push({ at: at + 0.7, k: 'titan', id }); break;
      case 'shockwave': this.pending.push({ at: at + 0.4, k: 'shock', id }); break;
      case 'orbital': case 'hunt': this.pending.push({ at: at + (a === 'hunt' ? 0.4 : 0.8), k: a, id }); break;
      case 'emp': this.pending.push({ at: at + 0.35, k: 'emp', id }); break;
      case 'repair': this.pending.push({ at: at + 0.5, k: 'repair', id }); break;
    }
    return true;
  }
  startWave() {
    if (this.waveActive || this.over || this.wave >= this.maxWave) return false;
    this.wave++; this.waveActive = true;
    const def = waveDef(this.wave);
    this.spawners = def.map(g => ({ type: g.type, left: g.n, gap: g.gap, t: g.delay }));
    this.waveTotal = def.reduce((a, g) => a + g.n, 0); this.waveDone = 0;
    const boss = def.find(g => ENEMIES[g.type].boss);
    this.emit({ t: 'wave', n: this.wave, boss: boss ? boss.type : null });
    return true;
  }
  continueFree() { if (this.won) { this.over = false; this.freeplay = true; this.emit({ t: 'free' }); } }

  // ───────── abgeleitete Werte ─────────
  range(t) { return t.stats.range * (1 + t.buff.range + this.px.range); }
  rateMul(t) {
    let m = 1 + t.buff.rate;
    if (t.overT > 0) m *= 2;
    if (t.ab.hyperspeed && t.ab.hyperspeed.act > 0) m *= 3;
    if (t.ab.overdrive && t.ab.overdrive.act > 0) m *= 2.5;
    return m;
  }
  dmgMul(t) { return (1 + t.buff.dmg) * (1 + this.px.dmg) * (t.ab.phase && t.ab.phase.act > 0 ? 2.5 : 1); }
  visible(e, t) { return !e.stealth || e.revealed || (t && t.stats.detect); }

  // ───────── Gegner ─────────
  spawn(type, d = 0, extra = false) {
    const def = ENEMIES[type], w = Math.max(1, this.wave);
    const mul = def.boss ? this.D.hp * (w > 40 ? BAL.hpScale(w) / BAL.hpScale(40) : 1) : BAL.hpScale(w) * this.D.hp;
    const hp = Math.round(def.hp * mul);
    const e = { id: this.nextId++, type, def, hp, max: hp, shield: 0, shieldMax: 0, shieldT: 0, armor: def.armor || 0, shred: 0, d, x: 0, y: 0, a: 0,
      slow: 0, stun: 0, burn: 0, burnT: 0, burnBy: 0, fly: !!def.fly, stealth: !!def.stealth, revealed: false, boss: def.boss || null, inv: false,
      speed: def.speed * BAL.speedScale(w), spMul: 1, hitT: 0, t: 0, dead: false, extra, mark: 0, markT: 0 };
    if (def.shield) e.shield = e.shieldMax = Math.round(def.shield * mul);
    if (def.jam) e.jamT = 2 + this.rnd() * 2;
    if (def.spawn) e.spawnT = def.spawn.every;
    if (def.boss) e.b = { phase: 1, t1: def.boss === 'breaker' ? 9 : 6, t2: 0, cyc: 0 };
    this.path.posAt(d, P); e.x = P.x; e.y = P.y; e.a = P.a;
    this.enemies.push(e); this.seen[type] = 1;
    return e;
  }
  damage(e, dmg, ap, owner, o) {
    if (e.dead) return 0;
    if (e.inv) { e.hitT = 0.1; this.emit({ t: 'block', x: e.x, y: e.y }); return 0; }
    if (e.boss) dmg *= (o && o.bossMul || 1) * (1 + this.px.boss);
    if (e.markT > 0) dmg *= 1 + e.mark;
    let d = o && o.pure ? dmg : Math.max(dmg * BAL.minDmg, dmg - Math.max(0, e.armor - e.shred - ap));
    if (e.shield > 0) {
      const a = Math.min(e.shield, d); e.shield -= a; d -= a; e.shieldT = 4;
      if (e.shield <= 0) this.emit({ t: 'shieldBreak', x: e.x, y: e.y, id: e.id });
    }
    e.hp -= d; e.hitT = 0.12;
    const t = owner && this.tower(owner); if (t) t.dmg += d;
    if (o) {
      if (o.burn) { e.burn = Math.max(e.burn, o.burn); e.burnT = 3; e.burnBy = owner; }
      if (o.mark) { e.mark = e.markT > 0 ? Math.max(e.mark, o.mark) : o.mark; e.markT = Math.max(e.markT, 4); }
      if (o.stun) e.stun = Math.max(e.stun, e.boss ? o.stun * 0.25 : o.stun);
    }
    if (e.hp <= 0) this.kill(e, t);
    return d;
  }
  kill(e, t) {
    e.dead = true; this.stats.kills++; if (t) t.kills++;
    let mul = this.D.coins * (1 + this.px.loot), bounty = 0;
    for (const s of this.towers) if (s.stats.eco && s.stats.eco.bounty > bounty && Math.hypot(s.x - e.x, s.y - e.y) <= this.range(s)) bounty = s.stats.eco.bounty; // bester Sammler zählt
    mul *= 1 + bounty;
    const rw = e.extra ? 0 : Math.round(e.def.reward * mul);
    this.coins += rw; this.stats.earned += rw;
    this.emit({ t: 'kill', type: e.type, x: e.x, y: e.y, a: e.a, fly: e.fly, boss: e.boss, rw, r: e.def.r });
    if (e.def.split) for (let i = 0; i < e.def.split[1]; i++) this.spawn(e.def.split[0], Math.max(0, e.d - i * 0.55), true);
  }
  stunTower(t, dur) {
    if (t.ab.phase && t.ab.phase.act > 0) { this.emit({ t: 'resist', id: t.id }); return; }
    const eff = dur * (1 - Math.max(t.stats.resist, t.buff.shield));
    if (eff < 0.05) { this.emit({ t: 'resist', id: t.id }); return; }
    t.stun = Math.max(t.stun, eff);
    for (const k in t.w) { t.w[k].wind = -1; t.w[k].q = 0; }
    this.emit({ t: 'stun', id: t.id, dur: eff });
  }
  bossTick(e, dt) {
    const b = e.b, f = e.hp / e.max;
    if (e.boss === 'breaker') {
      if (b.phase === 1 && f < 0.66) {
        b.phase = 2; e.shield = e.shieldMax = Math.round(e.max * 0.14); e.noRegen = true; b.t1 = 3;
        this.spawners.push({ type: 'runner', left: 12, gap: 0.5, t: 0.5, extra: true }, { type: 'armor', left: 5, gap: 1.2, t: 2, extra: true });
        this.emit({ t: 'bossPhase', id: e.id, phase: 2, x: e.x, y: e.y, name: e.def.name });
      } else if (b.phase === 2 && f < 0.33) {
        b.phase = 3; e.spMul = 1.45; b.t1 = Math.min(b.t1, 2);
        this.emit({ t: 'bossPhase', id: e.id, phase: 3, x: e.x, y: e.y, name: e.def.name });
      }
      if (b.phase >= 2 && e.stun <= 0) {
        b.t1 -= dt;
        if (b.t1 <= 0) {
          b.t1 = b.phase === 3 ? 8 : 11; const r = b.phase === 3 ? 5 : 4.2;
          this.emit({ t: 'tele', k: 'stomp', x: e.x, y: e.y, r, dur: 1.6, follow: e.id });
          this.pending.push({ at: this.time + 1.6, k: 'stomp', eid: e.id, r });
        }
      }
    } else if (e.boss === 'leviathan') {
      if (b.phase === 1 && f < 0.7) { b.phase = 2; b.t2 = 1; this.emit({ t: 'bossPhase', id: e.id, phase: 2, x: e.x, y: e.y, name: e.def.name }); }
      else if (b.phase === 2 && f < 0.35) { b.phase = 3; b.cyc = 0; this.emit({ t: 'bossPhase', id: e.id, phase: 3, x: e.x, y: e.y, name: e.def.name }); }
      b.t1 -= dt;
      if (b.t1 <= 0) {
        b.t1 = b.phase === 3 ? 5 : 8;
        let best = null;
        for (const t of this.towers) if (t.stun <= 0 && !t.move && Math.hypot(t.x - e.x, t.y - e.y) < 15 && (!best || t.spent > best.spent)) best = t;
        if (best) {
          this.emit({ t: 'tele', k: 'lock', x: best.x, y: best.y, r: 1.4, dur: 2, from: e.id, tid: best.id });
          this.pending.push({ at: this.time + 2, k: 'lock', tid: best.id, eid: e.id });
        }
      }
      if (b.phase >= 2) {
        b.t2 -= dt;
        if (b.t2 <= 0) { b.t2 = 5; for (let i = 0; i < 3; i++) this.spawn('glider', Math.max(0, e.d - 0.8 + i * 0.8), true); this.emit({ t: 'bossSpawn', x: e.x, y: e.y }); }
      }
      if (b.phase === 3) {
        b.cyc += dt; const inv = b.cyc % 8.5 < 3.5;
        if (inv !== e.inv) { e.inv = inv; this.emit({ t: 'bossShield', id: e.id, on: inv, x: e.x, y: e.y }); }
      }
    }
  }

  // ───────── Zielwahl und Feuer ─────────
  pick(t, def, mode, skip) {
    const R = this.range(t), R2 = R * R; let best = null, bs = -1e18;
    for (const e of this.enemies) {
      if (e.dead || (e.fly ? !def.air : !def.ground) || (skip && skip.includes(e))) continue;
      if (e.stealth && !e.revealed && !t.stats.detect) continue;
      const dx = e.x - t.x, dy = e.y - t.y, q = dx * dx + dy * dy;
      if (q > (R + e.def.r) * (R + e.def.r) && q > R2) continue;
      const s = mode === 'first' ? e.d : mode === 'last' ? -e.d : mode === 'strong' ? e.hp + e.shield + e.d * 0.001 : mode === 'rand' ? this.rnd() : -q;
      if (s > bs) { bs = s; best = e; }
    }
    return best;
  }
  fire(t, name, def, tgt, fromDrone = -1, mul = 1) {
    const w = t.w[name], dm = this.dmgMul(t) * mul * (fromDrone >= 0 ? t.stats.droneMul : 1), dmg = def.dmg * dm;
    const barrel = fromDrone >= 0 ? 0 : w.barrel++ % (def.barrels || 1);
    t.aim = Math.atan2(tgt.y - t.y, tgt.x - t.x);
    const o = { burn: def.burn, stun: def.stun, bossMul: def.bossMul, mark: t.stats.mark };
    if (def.kind === 'snipe') { // trifft sofort; Querschläger springen mit je 15 % weniger Schaden weiter
      const crit = def.crit > 0 && ++w.shots % def.crit === 0, pts = [[tgt.x, tgt.y, tgt.fly]], hit = [tgt]; let cur = tgt, d = dmg * (crit ? 4 : 1);
      this.damage(tgt, d, def.ap, t.id, o);
      for (let i = 1; i < def.chain; i++) {
        let nb = null, bq = 25;
        for (const e of this.enemies) { if (e.dead || hit.includes(e) || !this.visible(e, t)) continue; const q = (e.x - cur.x) ** 2 + (e.y - cur.y) ** 2; if (q < bq) { bq = q; nb = e; } }
        if (!nb) break;
        d *= 0.85; hit.push(nb); pts.push([nb.x, nb.y, nb.fly]); this.damage(nb, d, def.ap, t.id, o); cur = nb;
      }
      this.emit({ t: 'fire', id: t.id, w: name, barrel, kind: 'snipe', pts, crit });
      return;
    }
    if (def.kind === 'arc') {
      const pts = [[tgt.x, tgt.y, tgt.fly]], hit = [tgt]; let cur = tgt;
      this.damage(tgt, dmg, def.ap, t.id, o);
      for (let i = 1; i < (def.chain || 1); i++) {
        let nb = null, bq = 12.25;
        for (const e of this.enemies) { if (e.dead || hit.includes(e) || !this.visible(e, t)) continue; const q = (e.x - cur.x) ** 2 + (e.y - cur.y) ** 2; if (q < bq) { bq = q; nb = e; } }
        if (!nb) break;
        hit.push(nb); pts.push([nb.x, nb.y, nb.fly]); this.damage(nb, dmg, def.ap, t.id, o); cur = nb;
      }
      this.emit({ t: 'fire', id: t.id, w: name, barrel, kind: 'arc', pts });
      return;
    }
    if (def.kind === 'rail') { this.line(t, tgt.x, tgt.y, this.range(t) + 3, 0.75, dmg, def.ap, o, 'rail', name, barrel); return; }
    const targets = [tgt];
    for (let i = 1; i < def.multi; i++) { const e = this.pick(t, def, t.mode, targets); if (e) targets.push(e); }
    for (const e of targets) {
      const s = { id: this.nextId++, kind: def.kind, x: t.x, y: t.y, sx: t.x, sy: t.y, tgt: def.kind === 'canister' ? null : e, tx: e.x, ty: e.y, tfly: e.fly, speed: def.speed, dmg, ap: def.ap,
        splash: def.splash, o, cluster: def.cluster, owner: t.id, age: 0, ground: def.ground, air: def.air, fire: def.kind === 'canister' ? t.stats.fire : null, drone: fromDrone, dead: false };
      if (def.kind === 'canister') { // etwas vorhalten
        const lead = Math.hypot(e.x - t.x, e.y - t.y) / def.speed; this.path.posAt(Math.min(this.path.len, e.d + e.speed * (1 - e.slow) * lead * 0.9), P); s.tx = P.x; s.ty = P.y;
        s.dist = Math.hypot(s.tx - t.x, s.ty - t.y);
      }
      this.shots.push(s);
      this.emit({ t: 'fire', id: t.id, w: name, barrel, kind: def.kind, sid: s.id, drone: fromDrone });
    }
  }
  line(t, tx, ty, len, wid, dmg, ap, o, kind, name, barrel) { // durchschlagender Strahl
    const a = Math.atan2(ty - t.y, tx - t.x), cx = Math.cos(a), cy = Math.sin(a);
    for (const e of this.enemies.slice()) {
      if (e.dead) continue;
      const dx = e.x - t.x, dy = e.y - t.y, along = dx * cx + dy * cy;
      if (along < 0 || along > len) continue;
      if (Math.abs(dx * cy - dy * cx) <= wid + e.def.r) this.damage(e, dmg, ap, t.id, o);
    }
    t.aim = a;
    this.emit({ t: 'fire', id: t.id, w: name, barrel, kind, x2: t.x + cx * len, y2: t.y + cy * len });
  }
  blast(x, y, r, dmg, ap, owner, o, groundOnly) {
    for (const e of this.enemies.slice()) {
      if (e.dead || (groundOnly && e.fly)) continue;
      if (Math.hypot(e.x - x, e.y - y) <= r + e.def.r) this.damage(e, dmg, ap, owner, o);
    }
  }
  impact(s) {
    s.dead = true;
    if (s.splash > 0) this.blast(s.tx, s.ty, s.splash, s.dmg, s.ap, s.owner, s.o, !s.air);
    else if (s.tgt && !s.tgt.dead) this.damage(s.tgt, s.dmg, s.ap, s.owner, s.o);
    this.emit({ t: 'hit', kind: s.kind, x: s.tx, y: s.ty, r: s.splash, fly: s.tfly, sid: s.id });
    if (s.cluster) for (let i = 0; i < s.cluster; i++) {
      const a = this.rnd() * 6.283, d = 0.9 + this.rnd() * 1.1;
      this.pending.push({ at: this.time + 0.12 + i * 0.07, k: 'mini', x: s.tx + Math.cos(a) * d, y: s.ty + Math.sin(a) * d, dmg: s.dmg * 0.5, ap: s.ap, owner: s.owner, o: s.o });
    }
    if (s.fire) { this.fields.push({ x: s.tx, y: s.ty, r: s.fire.r, t: s.fire.dur, dps: s.fire.dps, owner: s.owner, tk: 0, id: this.nextId++ }); this.emit({ t: 'field', x: s.tx, y: s.ty, r: s.fire.r, dur: s.fire.dur, id: this.nextId - 1 }); }
  }
  resolve(p) {
    const t = p.id && this.tower(p.id);
    switch (p.k) {
      case 'mini': this.blast(p.x, p.y, 1.1, p.dmg, p.ap, p.owner, p.o); this.emit({ t: 'hit', kind: 'mini', x: p.x, y: p.y, r: 1.1 }); break;
      case 'sky': {
        const live = this.enemies.filter(e => !e.dead); if (!live.length || !t) break;
        const e = live[Math.floor(this.rnd() * live.length)];
        this.emit({ t: 'skyfall', x: e.x, y: e.y, dur: 0.45, id: p.id });
        this.pending.push({ at: this.time + 0.45, k: 'skyhit', x: e.x, y: e.y, id: p.id });
        break;
      }
      case 'skyhit': this.blast(p.x, p.y, 2.2, 45 * (t ? this.dmgMul(t) : 1), 4, p.id, { burn: t ? t.stats.weapons.rocket.burn : 0 }); this.emit({ t: 'hit', kind: 'rocket', x: p.x, y: p.y, r: 2.2 }); break;
      case 'burst': {
        if (!t) break;
        const e = this.pick(t, { air: true, ground: true }, 'strong'); const a = e ? Math.atan2(e.y - t.y, e.x - t.x) : t.aim;
        this.line(t, t.x + Math.cos(a), t.y + Math.sin(a), 46, 1.3, 650 * this.dmgMul(t), 99, { bossMul: 1 }, 'beam', 'blaster', 0);
        break;
      }
      case 'orbital': {
        if (!t) break; let best = null;
        for (const e of this.enemies) if (!e.dead && this.visible(e, t) && (!best || e.hp + e.shield > best.hp + best.shield)) best = e;
        if (!best) break;
        this.emit({ t: 'orbital', x: best.x, y: best.y, r: 3 });
        this.blast(best.x, best.y, 3, 1500 * this.dmgMul(t), 99, t.id, { mark: t.stats.mark });
        if (!best.dead) this.damage(best, 2500 * this.dmgMul(t), 99, t.id, { bossMul: 1.5 });
        break;
      }
      case 'hunt': {
        if (!t) break;
        for (const e of this.enemies) if (!e.dead) { e.mark = Math.max(e.markT > 0 ? e.mark : 0, t.stats.mark); e.markT = 10; }
        this.emit({ t: 'hunt', x: t.x, y: t.y });
        break;
      }
      case 'titan': {
        if (!t) break; let best = null;
        for (const e of this.enemies) if (!e.dead && this.visible(e, t) && (!best || e.hp + e.shield > best.hp + best.shield)) best = e;
        if (!best) break;
        t.aim = Math.atan2(best.y - t.y, best.x - t.x);
        this.emit({ t: 'fire', id: t.id, w: 'cannon', barrel: 0, kind: 'titan', x2: best.x, y2: best.y });
        this.damage(best, 4000 * this.dmgMul(t), 99, t.id, { bossMul: 1.5 });
        this.emit({ t: 'hit', kind: 'titan', x: best.x, y: best.y, r: 2.5 });
        break;
      }
      case 'shock': {
        if (!t) break; const R = this.range(t), m = t.stats.shockMul || 1;
        for (const e of this.enemies.slice()) {
          if (e.dead || e.fly || Math.hypot(e.x - t.x, e.y - t.y) > R + e.def.r) continue;
          if (e.boss) this.damage(e, 400 * m, 99, t.id); else { e.d = Math.max(0, e.d - 5 * m); e.stun = Math.max(e.stun, 1.5); this.damage(e, 20 * m, 99, t.id); }
        }
        this.emit({ t: 'shock', x: t.x, y: t.y, r: R });
        break;
      }
      case 'emp': {
        if (!t) break; const R = this.range(t);
        for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - t.x, e.y - t.y) <= R + e.def.r) { e.stun = Math.max(e.stun, e.boss ? 1 : 3); if (e.shield > 0 && !e.boss) { e.shield = 0; e.shieldT = 6; } }
        this.emit({ t: 'emp', x: t.x, y: t.y, r: R });
        break;
      }
      case 'repair': {
        const n = Math.round(15 * ((t && t.stats.repairMul) || 1));
        this.lives = Math.min(this.maxLives, this.lives + n);
        for (const o of this.towers) o.stun = 0;
        this.emit({ t: 'repair', x: t ? t.x : 0, y: t ? t.y : 0, n });
        break;
      }
      case 'jam': { const tw = this.tower(p.tid); if (tw) this.stunTower(tw, p.dur); break; }
      case 'lock': { const tw = this.tower(p.tid), e = this.enemies.find(o => o.id === p.eid); if (tw && e && !e.dead) { this.stunTower(tw, 6); this.emit({ t: 'lockhit', x: tw.x, y: tw.y, from: e.id }); } break; }
      case 'stomp': {
        const e = this.enemies.find(o => o.id === p.eid); if (!e || e.dead) break;
        for (const tw of this.towers) if (Math.hypot(tw.x - e.x, tw.y - e.y) <= p.r) this.stunTower(tw, 3);
        this.emit({ t: 'stomp', x: e.x, y: e.y, r: p.r });
        break;
      }
    }
  }

  // ───────── ein Zeitschritt ─────────
  step(dt = BAL.dt) {
    if (this.over) return;
    this.time += dt; this.tick++;
    // Nachschub
    for (const g of this.spawners) { g.t -= dt; while (g.t <= 0 && g.left > 0) { this.spawn(g.type, 0, g.extra); g.left--; g.t += g.gap; } }
    if (this.spawners.length) this.spawners = this.spawners.filter(g => g.left > 0);

    // Felder der Unterstützer (alle 6 Schritte neu)
    if (this.tick % 6 === 0 || this.auraDirty) {
      this.auraDirty = false;
      for (const t of this.towers) { const b = t.buff; b.rate = b.dmg = b.range = b.shield = 0; }
      for (const s of this.towers) {
        const a = s.stats.aura; if (!a || s.stun > 0 || s.move) continue;
        const R = s.stats.range * (1 + (a.range || 0));
        for (const t of this.towers) if (Math.hypot(t.x - s.x, t.y - s.y) <= R) { const b = t.buff; b.rate = Math.max(b.rate, a.rate); b.dmg = Math.max(b.dmg, a.dmg); b.range = Math.max(b.range, a.range); if (t !== s) b.shield = Math.max(b.shield, a.shield); }
      }
      for (const e of this.enemies) { e.slow = 0; e.shred = 0; e.revealed = false; }
      for (const s of this.towers) {
        const f = s.stats.field; if (!f || s.stun > 0 || s.move) continue;
        const R = this.range(s);
        for (const e of this.enemies) if (Math.hypot(e.x - s.x, e.y - s.y) <= R + e.def.r) { e.slow = Math.max(e.slow, e.boss ? f.slow * 0.5 : f.slow); e.shred = Math.max(e.shred, f.shred); if (f.reveal) e.revealed = true; }
      }
    }

    // Gegner
    const L = this.path.len;
    for (let i = 0, n = this.enemies.length; i < n; i++) {
      const e = this.enemies[i]; if (e.dead) continue;
      e.t += dt; if (e.hitT > 0) e.hitT -= dt; if (e.markT > 0) e.markT -= dt;
      if (e.burnT > 0) { e.burnT -= dt; this.damage(e, e.burn * dt, 99, e.burnBy, { pure: true }); e.hitT = 0; if (e.dead) continue; if (e.burnT <= 0) e.burn = 0; }
      if (e.shieldMax && !e.noRegen && e.shield < e.shieldMax) { e.shieldT -= dt; if (e.shieldT <= 0) e.shield = Math.min(e.shieldMax, e.shield + e.shieldMax * 0.2 * dt); }
      if (e.boss) this.bossTick(e, dt);
      if (e.stun > 0) { e.stun -= dt; }
      else {
        if (e.def.heal && this.tick % 15 === 0) for (const o of this.enemies) if (o !== e && !o.dead && o.hp < o.max && Math.hypot(o.x - e.x, o.y - e.y) <= e.def.healR) { o.hp = Math.min(o.max, o.hp + e.def.heal * 0.25 * (1 + this.wave * 0.06)); o.healT = 0.4; }
        if (e.def.jam) {
          e.jamT -= dt;
          if (e.jamT <= 0) {
            const J = e.def.jam; let best = null, bq = J.r * J.r;
            for (const t of this.towers) { if (t.stun > 0 || t.move) continue; const q = (t.x - e.x) ** 2 + (t.y - e.y) ** 2; if (q < bq) { bq = q; best = t; } }
            if (best) { e.jamT = J.every; this.emit({ t: 'tele', k: 'jam', x: best.x, y: best.y, r: 1.3, dur: J.tele, from: e.id, tid: best.id }); this.pending.push({ at: this.time + J.tele, k: 'jam', tid: best.id, dur: J.dur }); }
            else e.jamT = 0.5;
          }
        }
        if (e.def.spawn) { e.spawnT -= dt; if (e.spawnT <= 0) { e.spawnT = e.def.spawn.every; this.spawn(e.def.spawn.type, e.d + 0.4, true); } }
        e.d += e.speed * e.spMul * (1 - e.slow) * dt;
      }
      if (e.d >= L) {
        e.dead = true; e.leaked = true; this.stats.leaks++;
        this.lives = Math.max(0, this.lives - e.def.leak);
        this.emit({ t: 'leak', type: e.type, n: e.def.leak, x: e.x, y: e.y });
        if (this.lives <= 0 && this.px.rescue && !this.rescued && e.def.leak < 999) { this.rescued = true; this.lives = 25; for (const o of this.towers) o.stun = 0; this.emit({ t: 'rescue', x: e.x, y: e.y }); }
        if (this.lives <= 0) { this.over = true; this.won = false; this.emit({ t: 'lose', wave: this.wave }); return; }
        continue;
      }
      this.path.posAt(e.d, P); e.x = P.x; e.y = P.y; e.a = P.a;
    }

    // Roboter
    for (const t of this.towers) {
      for (const a in t.ab) { const s = t.ab[a]; if (s.cd > 0) s.cd -= dt; if (s.act > 0) s.act -= dt; }
      if (t.overT > 0) t.overT -= dt;
      if (t.move) {
        const m = t.move; m.t += dt; const k = Math.min(1, m.t / m.dur);
        t.x = m.fx + (m.tx - m.fx) * k; t.y = m.fy + (m.ty - m.fy) * k;
        if (k >= 1) { t.move = null; t.down = BAL.moveDown; this.auraDirty = true; this.emit({ t: 'arrive', id: t.id }); }
        continue;
      }
      if (t.down > 0) { t.down -= dt; continue; }
      if (t.stun > 0) { t.stun -= dt; if (t.stun <= 0) this.emit({ t: 'wake', id: t.id }); continue; }
      const rm = this.rateMul(t);
      for (const name in t.stats.weapons) {
        // Takt: w.t zählt die Nachladezeit herunter; das Ausholen (windup) liegt am Ende IN dieser Zeit, damit die angezeigte Schussfolge stimmt.
        const def = t.stats.weapons[name], w = t.w[name], lead = Math.min(def.windup, def.cd * 0.6);
        w.t -= dt * rm;
        if (w.q > 0) { // laufende Salve
          w.qT -= dt;
          if (w.qT <= 0) { const e = this.pick(t, def, w.q % 2 ? t.mode : 'rand'); if (e) this.fire(t, name, def, e); w.q--; w.qT = 0.13; }
          continue;
        }
        if (w.wind >= 0) {
          w.wind -= dt;
          if (w.tgt && !w.tgt.dead) t.aim = Math.atan2(w.tgt.y - t.y, w.tgt.x - t.x);
          if (w.wind <= 0) {
            w.wind = -1;
            const e = w.tgt && !w.tgt.dead ? w.tgt : this.pick(t, def, t.mode);
            // Sehr schnelle Folgen (unter BAL.minGap) werden zu weniger, dafür entsprechend stärkeren Schüssen gebündelt
            if (e) { const k = Math.max(1, BAL.minGap * rm / def.cd); this.fire(t, name, def, e, -1, k); w.t = Math.max(w.t, -def.cd * k) + def.cd * k; if (def.salvo > 1) { w.q = def.salvo - 1; w.qT = 0.13; } }
            else w.t = lead;
          }
          continue;
        }
        if (w.t <= lead) {
          const e = this.pick(t, def, t.mode);
          if (e) { w.tgt = e; w.wind = Math.max(0, w.t) / rm; t.aim = Math.atan2(e.y - t.y, e.x - t.x); this.emit({ t: 'windup', id: t.id, w: name, dur: w.wind }); }
          else w.t = lead + 0.08;
        }
      }
      if (t.stats.drones) { // Minidrohnen schießen reihum
        t.droneT -= dt * rm;
        if (t.droneT <= 0) {
          const def = t.stats.weapons.blaster, e = this.pick(t, def, t.mode);
          if (e) { const i = t.droneI++ % t.stats.drones; const aim = t.aim; this.fire(t, 'blaster', def, e, i); t.aim = aim; t.droneT = 0.9 / t.stats.drones; } else t.droneT = 0.1;
        }
      }
    }

    // Geschosse
    for (const s of this.shots) {
      if (s.dead) continue; s.age += dt;
      if (s.tgt) { if (s.tgt.dead) { if (!s.splash) { s.dead = true; this.emit({ t: 'fizz', sid: s.id, x: s.x, y: s.y }); continue; } s.tgt = null; } else { s.tx = s.tgt.x; s.ty = s.tgt.y; } }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), st = s.speed * dt * (s.kind === 'rocket' ? Math.min(1, 0.35 + s.age * 2.2) : 1);
      if (d <= st + 0.05) { s.x = s.tx; s.y = s.ty; this.impact(s); } else { s.x += dx / d * st; s.y += dy / d * st; }
    }
    // Brandflächen
    for (const f of this.fields) {
      f.t -= dt; f.tk -= dt;
      if (f.tk <= 0) { f.tk = 0.25; for (const e of this.enemies.slice()) if (!e.dead && !e.fly && Math.hypot(e.x - f.x, e.y - f.y) <= f.r + e.def.r) { this.damage(e, f.dps * 0.25, 99, f.owner, { pure: true }); if (!e.dead) { e.burn = Math.max(e.burn, f.dps * 0.3); e.burnT = Math.max(e.burnT, 1); e.burnBy = f.owner; } } }
    }
    // Zeitgesteuertes
    if (this.pending.length) {
      const due = this.pending.filter(p => p.at <= this.time);
      if (due.length) { this.pending = this.pending.filter(p => p.at > this.time); for (const p of due) this.resolve(p); }
    }
    // aufräumen
    if (this.tick % 4 === 0) {
      let done = 0; for (const e of this.enemies) if (e.dead && !e.extra) done++;
      this.waveDone = (this.waveDone || 0) + done;
      this.enemies = this.enemies.filter(e => !e.dead);
      this.shots = this.shots.filter(s => !s.dead);
      this.fields = this.fields.filter(f => f.t > 0);
    }
    // Wellenende
    if (this.waveActive && !this.spawners.length && !this.enemies.some(e => !e.dead)) this.endWave();
  }
  endWave() {
    this.waveActive = false; this.enemies = []; this.pending = this.pending.filter(p => p.k === 'repair');
    let bonus = Math.round(BAL.waveBonus(this.wave) * this.D.coins), eco = 0, heal = 0;
    for (const t of this.towers) if (t.stats.eco) { eco += t.stats.eco.wave; heal += t.stats.eco.lives; }
    this.coins += bonus + eco; this.stats.earned += bonus + eco;
    if (heal) this.lives = Math.min(this.maxLives, this.lives + heal);
    this.emit({ t: 'waveEnd', n: this.wave, bonus, eco, heal });
    if (!this.freeplay && this.wave >= this.D.waves) { this.over = true; this.won = true; this.emit({ t: 'win', wave: this.wave }); }
  }

  // ───────── Speichern (nur zwischen den Wellen sinnvoll) ─────────
  toJSON() {
    return { v: 1, map: this.mapId, diff: this.diffId, coins: this.coins, lives: this.lives, wave: this.wave, free: this.freeplay, seed: this.seed, stats: this.stats, perks: this.perks, rescued: this.rescued,
      towers: this.towers.map(t => ({ type: t.type, x: +t.x.toFixed(2), y: +t.y.toFixed(2), tiers: t.tiers, mode: t.mode, spent: t.spent, kills: t.kills, dmg: Math.round(t.dmg) })) };
  }
  static fromJSON(j) {
    const w = new World({ map: j.map, diff: j.diff, seed: j.seed, perks: j.perks });
    w.coins = j.coins; w.lives = j.lives; w.wave = j.wave; w.freeplay = !!j.free; w.rescued = !!j.rescued; Object.assign(w.stats, j.stats);
    for (const s of j.towers) {
      const t = w.place(s.type, s.x, s.y, { free: true, tiers: s.tiers });
      if (t) { t.mode = s.mode; t.spent = s.spent; t.kills = s.kills || 0; t.dmg = s.dmg || 0; t.down = 0; for (const a in t.ab) t.ab[a].cd = 0; }
    }
    w.ev = []; w.stats.built = j.stats.built;
    return w;
  }
}

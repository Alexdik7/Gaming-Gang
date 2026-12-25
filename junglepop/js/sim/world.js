// Spielsimulation ohne Bild, Ton und Uhr. Ein Schritt = 20 ms. Alles, was man sieht oder hört, entsteht aus w.ev.
import { BAL, GELS, tk, tkMs, HZ } from '../config.js';
import { PATH, MAP } from '../data/map.js';
import { ROUNDS, GROUP_PAUSE } from '../data/rounds.js';
import { TOWERS, ABIL, abilOf, stats, blockReason } from '../data/towers.js';

const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
const byProg = (a, b) => b.s - a.s || a.id - b.id;

export class World {
  constructor(o = {}) {
    Object.assign(this, { tick: 0, coins: BAL.coins, lives: BAL.lives, round: 1, phase: 'build', nextId: 1, seq: 0, popped: 0, rndPops: 0, abo: [], towers: [], gels: [], pend: [], rolls: [], zones: [], storm: null, spawns: [], si: 0, ev: [], log: null, fly: BAL.fly, rounds: ROUNDS });
    Object.assign(this, o);
  }
  emit(k, o) { o.k = k; this.ev.push(o); }

  // ───────── Befehle ─────────
  do(c) { if (this.log) this.log.push({ at: this.tick, p: c.p || 1, n: this.log.length, ...c }); return this['c_' + c.a](c); }
  // Warum geht der Platz nicht? '' = frei
  why(x, y) {
    if (x < BAL.towerR || y < BAL.towerR || x > MAP.w - BAL.towerR || y > MAP.h - BAL.towerR) return 'Zu nah am Rand'; if (PATH.dist(x, y) < BAL.pathGap - 1e-6) return 'Zu nah am Weg';
    for (const t of this.towers) if (d2(t.x, t.y, x, y) < BAL.towerGap * BAL.towerGap - 1e-6) return 'Zu nah an einem Affen';
    return '';
  }
  canPlace(x, y) { return !this.why(x, y); }
  snap(x, y) { if (this.canPlace(x, y)) return [x, y]; for (let r = 2; r <= BAL.snap; r += 2) for (let k = 0; k < 24; k++) { const a = k / 24 * 6.28318, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (this.canPlace(X, Y)) return [X, Y]; } return null; }
  over() { return this.phase === 'won' || this.phase === 'lost'; }
  tower(id) { return this.towers.find(t => t.id === id); }
  c_build({ type, x, y }) {
    const c = TOWERS[type]?.cost; if (!c || this.over() || this.coins < c || !this.canPlace(x, y)) return 0;
    this.coins -= c; const t = { id: this.nextId++, type, x, y, tiers: [0, 0, 0], mode: 'first', paid: c, pops: 0, cool: 0, cnt: 0, beat: 0, dir: 0 }; t.st = stats(type, t.tiers);
    this.towers.push(t); this.emit('build', { t }); return t.id;
  }
  upBlock(t, p) { const r = blockReason(t.tiers, p); if (r) return r; if (t.tiers[p] === 4 && this.towers.some(o => o !== t && o.type === t.type && o.tiers[p] === 5)) return 'Stufe 5 steht schon'; return ''; }
  upCost(t, p) { return TOWERS[t.type].paths[p].ups[t.tiers[p]]?.c ?? 0; }
  c_up({ id, path, tier }) {
    const t = this.tower(id); if (!t || this.over() || this.upBlock(t, path) || (tier != null && t.tiers[path] !== tier)) return false;
    const c = this.upCost(t, path); if (this.coins < c) return false;
    this.coins -= c; t.paid += c; t.tiers[path]++; const I = t.st.I; t.st = stats(t.type, t.tiers); t.cool = Math.round(t.cool / I * t.st.I); if (t.cd == null && abilOf(t)) { t.cd = tk(ABIL[abilOf(t)].cd / 3); this.aboFix(); }
    this.emit('up', { t, path }); return true;
  }
  sellValue(t) { return Math.floor(t.paid * BAL.sellBack + 1e-9); }
  c_sell({ id }) {
    const t = this.tower(id); if (!t || this.over()) return false; this.coins += this.sellValue(t);
    this.towers.splice(this.towers.indexOf(t), 1); const f = o => o.t !== t; for (const p of this.pend) if (p.t === t) this.unreserve(p); this.pend = this.pend.filter(f); this.rolls = this.rolls.filter(f); this.zones = this.zones.filter(f); if (this.storm?.t === t) this.storm = null; this.aboFix();
    this.emit('sell', { t }); return true;
  }
  c_mode({ id, mode }) { const t = this.tower(id); if (!t) return false; t.mode = mode; return true; }
  c_start() {
    if (this.phase !== 'build' || this.round > BAL.rounds) return false;
    let ms = 0; const L = this.spawns = [];
    this.rounds[this.round - 1].forEach(([c, n, gap], gi) => { if (gi) ms += GROUP_PAUSE; for (let i = 0; i < n; i++) { if (i) ms += gap; L.push({ at: this.tick + 1 + tkMs(ms), c }); } });
    this.si = 0; this.rndPops = 0; this.phase = 'fight'; for (const t of this.towers) { t.cool = 0; } this.emit('start', { n: this.round }); return true;
  }
  // Fähigkeiten: Reihenfolge = Reihenfolge des Freischaltens und bleibt fest. t.cd zählt im Kampf herunter; je weiter unter 0, desto länger bereit.
  aboFix() { const has = new Set(this.towers.map(abilOf)); this.abo = this.abo.filter(k => has.has(k)); for (const k of has) if (k && !this.abo.includes(k)) this.abo.push(k); }
  owners(id) { return this.towers.filter(t => abilOf(t) === id); }
  next(id) { let b = null; for (const t of this.towers) if (abilOf(t) === id && (!b || t.cd < b.cd)) b = t; return b; }
  c_abil({ id }) {
    if (!ABIL[id] || this.phase !== 'fight' || !this.gels.length) return false; let t = null; for (const o of this.owners(id)) if (o.cd <= 0 && (!t || o.cd < t.cd) && (id !== 'klang' || this.gels.some(g => d2(g.x, g.y, o.x, o.y) <= o.st.R ** 2))) t = o; if (!t) return false;
    const L = t.tiers[ABIL[id].path], P = ABIL[id].lv[L]; t.cd = tk(ABIL[id].cd); this.emit('abil', { id, t, L });
    if (id === 'klang') for (let i = 0; i < P.n; i++) this.later(i * tk(.5), { t, f: 'surge', x: t.x, y: t.y, R: t.st.R, P });
    else if (id === 'winter') { const S = this.storm; if (S) { S.left += P.n; S.until += tk(P.n); S.f = Math.max(S.f, P.f); } else this.storm = { t, left: P.n, next: this.tick, until: this.tick + tk(P.n), f: P.f }; }
    else { const vol = { used: new Set(), side: new Map() }, st = { D: P.D, first: 0, sec: P.sec, pre: P.pre, F: P.F, Z: P.Z, size: 0, rocket: L }; for (let i = 0; i < P.n; i++) this.later(tk(.12) + tk(i * P.gap), { t, f: id, st, i, vol }); }
    return true;
  }

  // ───────── Hilfen ─────────
  later(dt, o) { o.at = this.tick + dt; o.n = this.seq++; if (dt <= 0 && o.now) this.exec(o); else this.pend.push(o); return o; }
  unreserve(p) { if (p.res && p.g) p.g.res -= p.res; }
  inRange(x, y, R) { const r = R * R, o = []; for (const g of this.gels) if (!g.dead && d2(g.x, g.y, x, y) <= r) o.push(g); return o; }
  target(t, R, skip, m = t.mode) {
    let b = null, bv = 0, spare = null, sv = 0; const r = R * R;
    for (const g of this.gels) {
      if (g.dead) continue; const d = d2(g.x, g.y, t.x, t.y); if (d > r) continue;
      const v = m === 'first' ? g.s : m === 'last' ? -g.s : m === 'close' ? -d : g.c;
      const better = (o, ov) => !o || v > ov || (v === ov && (g.s > o.s || (g.s === o.s && g.id < o.id)));
      if (g.res >= g.c || (skip && skip.has(g))) { if (better(spare, sv)) { spare = g; sv = v; } } else if (better(b, bv)) { b = g; bv = v; }
    }
    return b || spare;
  }
  area(x, y, F, Z, main, skip) { const L = this.inRange(x, y, F).filter(g => g !== main && !(skip && skip.has(g))).sort(byProg); if (main && !main.dead && d2(main.x, main.y, x, y) <= (F + 2) ** 2) L.unshift(main); L.length = Math.min(L.length, Z); return L; }
  lead(g, dt) { if (dt <= 0) return g.s; const free = Math.max(0, dt - Math.max(0, g.stopT - this.tick)); return Math.min(PATH.len, g.s + GELS[g.c].v / HZ * free * (1 - this.slowOf(g))); }

  // Schaden: entfernt bis zu D Schichten, zahlt aus, verbraucht Risse.
  hit(g, D, t, o = {}) {
    if (g.dead || D <= 0) return 0; let bonus = 0, sp = null; const m = g.mark;
    if (m && o.direct !== false && m.t !== t && m.until > this.tick) { bonus = m.add; sp = m; if (--m.n <= 0) g.mark = null; }
    const c0 = g.c, n = Math.min(c0, D), b = Math.min(c0 - n, bonus); g.c -= n + b; if (t) t.pops += n; if (b) m.t.pops += b;
    this.pay(n + b); if (g.c <= 0) g.dead = true;
    this.emit('hit', { g, c0, c1: g.c, x: g.x, y: g.y, by: o.by });
    if (sp?.sp) { const S = sp.sp; this.emit('shard', { x: g.x, y: g.y, F: S.F }); for (const q of this.area(g.x, g.y, S.F, S.Z, null, new Set([g]))) this.hit(q, S.D, sp.t, { direct: false, by: 'eis' }); }
    return n + b;
  }
  pay(n) { if (!n) return; const e = BAL.payEvery(this.round), a = Math.floor(this.rndPops / e); this.rndPops += n; this.popped += n; this.coins += Math.floor(this.rndPops / e) - a; }
  stop(g, dt) { if (g.dead || this.tick < g.stopT || this.tick < g.guardT) return; g.stopT = this.tick + Math.min(dt, tk(BAL.stopMax)); g.guardT = g.stopT + tk(BAL.stopGuard); }
  slow(g, s) { if (g.dead) return; const L = g.slow; for (const o of L) if (o.f === s.f) { o.until = Math.max(o.until, this.tick + s.t); return; } L.push({ f: s.f, until: this.tick + s.t }); }
  slowOf(g) { let f = 0; for (const o of g.slow) if (o.until > this.tick && o.f > f) f = o.f; for (const z of this.zones) if (z.f > f && d2(z.x, z.y, g.x, g.y) <= z.F * z.F) f = z.f; if (this.storm && f < this.storm.f) f = this.storm.f; return f; }
  mark(g, M, t) { if (g.dead) return; const o = g.mark, u = this.tick + M.t; if (o && o.until > this.tick && (o.add > M.add || (o.add === M.add && o.max > M.n))) return; g.mark = { n: o && o.until > this.tick && o.add === M.add && o.max === M.n ? Math.max(o.n, M.n) : M.n, max: M.n, add: M.add, until: u, sp: M.sp, t }; }
  push(g, d) { if (!g.dead) { g.s = Math.max(0, g.s - d); PATH.at(g.s, g); } }

  // ───────── Angriffe ─────────
  attack(t) {
    const st = t.st, g0 = this.target(t, st.R); if (!g0) return false;
    t.cool = st.I; if (st.kind === 'fire') { this.fire(t, st, g0); return true; }
    const vol = { used: new Set(), side: new Map() }; st.shots.forEach((dt, i) => { if (!dt) this.shot(t, st, i, vol); else this.later(dt, { t, f: 'shot', st, i, vol }); }); return true;
  }
  shot(t, st, i, vol) {
    let g = null; if (st.kind !== 'drum') {
      if (st.rocket >= 5 && i === 1 && vol.strong && !vol.strong.dead) g = vol.strong; else g = this.target(t, st.R, st.rocket >= 4 && i ? vol.used : null);
      if (!g) return; if (st.rocket >= 5 && !i) { for (const q of this.inRange(t.x, t.y, st.R)) if (q !== g && (!vol.strong || q.c > vol.strong.c)) vol.strong = q; } vol.used.add(g);
      t.dir = Math.atan2(g.y - t.y, g.x - t.x);
    }
    const d = g ? Math.hypot(g.x - t.x, g.y - t.y) : 0, F = this.fly;
    if (st.kind === 'nut' || st.kind === 'roll') {
      t.cnt++; const add = st.crit && t.cnt % st.crit.every === 0 ? st.crit.add : 0, dt = F ? Math.max(2, Math.ceil(d / BAL.nutSpeed * HZ)) : 0, res = st.kind === 'nut' ? Math.min(g.c, st.D + st.first + add) : 0; g.res += res;
      this.emit('throw', { t, g, dt, crit: !!add, big: st.big || 0 }); this.later(dt, { now: 1, t, f: st.kind === 'nut' ? 'nut' : 'roll', st, g, add, res });
    } else if (st.kind === 'drum') this.drum(t, st);
    else if (st.kind === 'bomb') {
      const dt = !F ? 0 : st.rocket ? Math.max(4, Math.ceil(d / BAL.rocket * HZ)) : tk(BAL.lob), s = this.lead(g, dt), p = PATH.at(s, {});
      this.emit('lob', { t, x: p.x, y: p.y, dt, rocket: st.rocket || 0, size: st.size }); this.later(dt, { now: 1, t, f: 'boom', st, g, s, x: p.x, y: p.y, vol: { side: new Map() } });
    } else if (st.kind === 'ice') {
      const dt = F ? tk(BAL.ice) : 0, s = this.lead(g, dt), p = PATH.at(s, {}); this.emit('ice', { t, x: p.x, y: p.y, dt }); this.later(dt, { now: 1, t, f: 'ice', st, g, x: p.x, y: p.y });
    } else if (st.kind === 'ray') this.ray(t, st);
  }
  exec(p) {
    const { t, st, g } = p;
    if (p.f === 'shot') this.shot(t, st, p.i, p.vol);
    else if (p.f === 'nut') {
      this.unreserve(p); let m = g; if (g.dead) { m = null; let b = 60 * 60; for (const q of this.gels) { const d = d2(q.x, q.y, g.x, g.y); if (!q.dead && d < b) { b = d; m = q; } } if (!m) return; }
      const x = m.x, y = m.y, done = new Set([m]); this.hit(m, st.D + st.first + p.add, t, { by: 'nuss' });
      if (p.add && st.crit.near) for (const q of this.area(x, y, st.crit.near.F, st.crit.near.n, null, done)) { done.add(q); this.hit(q, st.crit.near.D, t, { by: 'nuss' }); }
      if (st.chain) { let cx = x, cy = y; for (let i = 0; i < st.chain.n; i++) { let b = null; for (const q of this.gels) if (!q.dead && !done.has(q) && d2(q.x, q.y, cx, cy) <= st.chain.d ** 2 && (!b || q.c > b.c || (q.c === b.c && (q.s > b.s || (q.s === b.s && q.id < b.id))))) b = q; if (!b) break; done.add(b); this.emit('jump', { x: cx, y: cy, x2: b.x, y2: b.y, i }); cx = b.x; cy = b.y; this.hit(b, st.chain.D, t, { by: 'nuss' }); } }
      if (st.sec) for (const q of this.area(x, y, st.sec.F, st.sec.n, null, done)) this.hit(q, st.sec.D, t, { by: 'nuss' });
    } else if (p.f === 'roll') {
      const s = g.s, r = { t, D: st.D, Z: st.Z, add: p.add, s, end: Math.max(0, s - st.len), hit: new Set(), big: st.big, id: this.seq++ };
      if (!g.dead) this.rollHit(r, g);
      if (this.fly) { this.rolls.push(r); this.emit('roll', { r }); } else for (const q of this.gels.filter(q => q.s <= s && q.s >= r.end).sort(byProg)) if (r.hit.size < r.Z) this.rollHit(r, q);
    } else if (p.f === 'glut') { this.emit('wave', { x: p.x, y: p.y, R: p.R, hot: true }); for (const q of this.area(p.x, p.y, p.R, p.Z)) this.hit(q, p.D, t, { by: 'hitze' }); }
    else if (p.f === 'fire') { this.emit('fire', { c: p.c, r: p.r, i: p.i }); const done = new Set(); for (const [x, y] of p.c) for (const q of this.area(x, y, p.r, p.Z, null, done)) { done.add(q); this.hit(q, p.D, t, { by: 'hitze' }); if (p.slow) this.slow(q, p.slow); } }
    else if (p.f === 'surge') { this.emit('wave', { x: p.x, y: p.y, R: p.R, storm: true }); for (const q of this.area(p.x, p.y, p.R, p.P.Z)) { this.hit(q, p.P.D, t, { by: 'trommel' }); this.push(q, p.P.push); } }
    else if (p.f === 'regen') { const m = this.target(t, 2000); if (m) { const dt = this.fly ? tk(.3) : 0, res = Math.min(m.c, st.D); m.res += res; this.emit('rain', { t, g: m, dt, i: p.i }); this.later(dt, { now: 1, t, f: 'nut', st, g: m, add: 0, res }); } }
    else if (p.f === 'salve') { let m = this.target(t, 2000, p.vol.used, 'strong'); if (m) { if (p.vol.used.has(m)) p.vol.used.clear(); p.vol.used.add(m); const dt = this.fly ? Math.max(6, Math.min(tk(.7), Math.ceil(Math.hypot(m.x - t.x, m.y - t.y) / BAL.rocket * HZ))) : 0, s = this.lead(m, dt), q = PATH.at(s, {}); this.emit('lob', { t, x: q.x, y: q.y, dt, rocket: st.rocket, up: 1 }); this.later(dt, { now: 1, t, f: 'boom', st, g: m, s, x: q.x, y: q.y, vol: p.vol }); } }
    else if (p.f === 'boom') {
      if (st.pre && !g.dead) this.hit(g, st.pre, t, { by: 'boeller' });
      this.emit('boom', { x: p.x, y: p.y, F: st.F, size: st.size, rocket: st.rocket || 0 }); for (const q of this.area(p.x, p.y, st.F, st.Z, g)) this.hit(q, st.D, t, { by: 'boeller' });
      if (st.side) this.later(tk(.18), { t, f: 'side', st, s: p.s, vol: p.vol });
    } else if (p.f === 'side') {
      const S = st.side; for (const o of S.off) { const s = p.s + o; if (s < 0 || s > PATH.len) continue; const q0 = PATH.at(s, {}); this.emit('boom', { x: q0.x, y: q0.y, F: S.F, small: true });
        for (const q of this.area(q0.x, q0.y, S.F, S.Z, null, { has: q => (p.vol.side.get(q) || 0) >= 2 })) { p.vol.side.set(q, (p.vol.side.get(q) || 0) + 1); this.hit(q, S.D, t, { by: 'boeller' }); } }
    } else if (p.f === 'ice') { this.emit('frost', { x: p.x, y: p.y, F: st.F }); for (const q of this.area(p.x, p.y, st.F, st.Z, g)) this.freeze(q, st, t); if (st.zone) { const z = { t, x: p.x, y: p.y, F: st.zone.F, f: st.zone.f, until: this.tick + st.zone.t, dur: st.zone.t }; this.zones.push(z); this.emit('zone', { z }); } }
  }
  freeze(q, st, t) { this.hit(q, st.D, t, { by: 'eis' }); if (q.dead) return; this.stop(q, st.stop); if (st.mark) this.mark(q, st.mark, t); }
  rollHit(r, q) { if (r.hit.has(q)) return; const first = !r.hit.size; r.hit.add(q); this.hit(q, r.D + (first ? r.add : 0), r.t, { by: 'nuss' }); }
  drum(t, st) {
    t.beat++; const main = this.target(t, st.R), L = main ? this.area(t.x, t.y, st.R, st.Z, main) : [], push = st.push && t.beat % st.push.every === 0;
    this.emit('wave', { t, x: t.x, y: t.y, R: st.R, hot: st.dmg === 'hitze', push });
    for (const q of L) { this.hit(q, st.D, t, { by: 'trommel' }); if (st.slow) this.slow(q, st.slow); if (push) this.push(q, st.push.d); }
    if (st.glut && t.beat % st.glut.every === 0) for (const dt of st.glut.at) this.later(dt, { t, f: 'glut', x: t.x, y: t.y, R: st.R, D: st.glut.D, Z: st.glut.Z });
  }
  fire(t, st, g) { const f = st.field, c = [[t.x, t.y], [g.x, g.y]]; t.dir = Math.atan2(g.y - t.y, g.x - t.x); this.emit('fires', { t, c, r: f.r, dur: f.gap * f.n }); for (let i = 0; i < f.n; i++) { const o = { t, f: 'fire', c, r: f.r, D: f.D, Z: f.Z, i, slow: st.slow }; if (!i) this.exec(o); else this.later(i * f.gap, o); } }
  ray(t, st) {
    const g = this.target(t, st.R); if (!g) return; const a0 = t.dir = Math.atan2(g.y - t.y, g.x - t.x), got = new Map(), L = this.inRange(t.x, t.y, st.R + 4);
    for (const da of st.ray.ang) {
      const a = a0 + da * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), hits = [];
      for (const q of L) { if (q.dead || (got.get(q) || 0) >= 2) continue; const dx = q.x - t.x, dy = q.y - t.y, al = dx * ux + dy * uy; if (al >= 0 && al <= st.R && Math.abs(dx * uy - dy * ux) <= st.ray.w) hits.push([al, q]); }
      hits.sort((p, q) => p[0] - q[0] || p[1].id - q[1].id); for (const [, q] of hits.slice(0, st.Z)) { got.set(q, (got.get(q) || 0) + 1); this.freeze(q, st, t); }
    }
    this.emit('rays', { t, a: a0, ang: st.ray.ang, R: st.R });
  }

  // ───────── Zeitschritt ─────────
  step() {
    if (this.phase !== 'fight') return; const T = ++this.tick;
    for (const t of this.towers) if (t.cd != null) t.cd--;
    while (this.si < this.spawns.length && this.spawns[this.si].at <= T) { const g = { id: this.nextId++, c: this.spawns[this.si++].c, s: 0, x: 0, y: 0, stopT: 0, guardT: 0, slow: [], mark: null, res: 0, dead: false }; PATH.at(0, g); this.gels.push(g); this.emit('spawn', { g }); }
    if (this.zones.length) this.zones = this.zones.filter(z => z.until > T); if (this.storm && this.storm.until <= T) this.storm = null;
    if (this.pend.length) { const due = this.pend.filter(p => p.at <= T); if (due.length) { this.pend = this.pend.filter(p => p.at > T); due.sort((a, b) => a.at - b.at || a.n - b.n); for (const p of due) this.exec(p); } }
    const S = this.storm; if (S && S.left && T >= S.next) { S.left--; S.next = T + HZ; for (const g of this.gels.slice()) this.hit(g, 1, S.t, { direct: false, by: 'eis' }); }
    for (const r of this.rolls) { const a = r.s; r.s = Math.max(r.end, r.s - BAL.rollSpeed / HZ); for (const q of this.gels) if (!q.dead && q.s <= a + 14 && q.s >= r.s - 14 && r.hit.size < r.Z) this.rollHit(r, q); if (r.s <= r.end || r.hit.size >= r.Z) r.done = true; }
    if (this.rolls.length) this.rolls = this.rolls.filter(r => !r.done);
    this.sweep();
    for (const t of this.towers) { if (t.cool > 0) t.cool--; if (t.cool <= 0 && this.gels.length) { this.attack(t); this.sweep(); } }
    let lost = 0; for (const g of this.gels) { g.moving = T >= g.stopT; if (g.moving) { if (g.slow.length) g.slow = g.slow.filter(o => o.until > T); g.sl = this.slowOf(g); g.s += GELS[g.c].v / HZ * (1 - g.sl); if (g.s >= PATH.len) { g.dead = g.leak = true; lost += g.c; } PATH.at(g.s, g); } if (g.mark && g.mark.until <= T) g.mark = null; }
    if (lost) { this.lives = Math.max(0, this.lives - lost); this.emit('leak', { n: lost }); this.sweep(); }
    if (this.lives <= 0) { this.phase = 'lost'; this.clear(); this.emit('lost', {}); }
    else if (this.si >= this.spawns.length && !this.gels.length) this.endRound();
  }
  sweep() { for (const g of this.gels) if (g.dead) { this.gels = this.gels.filter(g => !g.dead); return; } }
  clear() { this.pend = []; this.rolls = []; this.zones = []; this.storm = null; this.gels = []; }
  endRound() {
    const b = BAL.bonus(this.round); this.coins += b; this.rndPops = 0; this.clear(); this.emit('end', { n: this.round, bonus: b });
    if (this.round >= BAL.rounds) { this.phase = 'won'; this.emit('won', {}); } else { this.round++; this.phase = 'build'; }
  }

  // ───────── Spielstand (nur zwischen den Runden) ─────────
  save() { return { v: 1, tick: this.tick, coins: this.coins, lives: this.lives, round: this.round, phase: this.phase, nextId: this.nextId, popped: this.popped, abo: [...this.abo], towers: this.towers.map(t => ({ id: t.id, type: t.type, x: t.x, y: t.y, tiers: [...t.tiers], mode: t.mode, paid: t.paid, pops: t.pops, cnt: t.cnt, beat: t.beat, dir: t.dir, ...(t.cd == null ? {} : { cd: t.cd }) })) }; }
  static load(d) { const w = new World({ tick: d.tick, coins: d.coins, lives: d.lives, round: d.round, phase: d.phase, nextId: d.nextId, popped: d.popped, abo: [...(d.abo || [])] }); w.towers = d.towers.map(t => ({ ...t, tiers: [...t.tiers], cool: 0, st: stats(t.type, t.tiers) })); for (const t of w.towers) { const k = abilOf(t); if (k && t.cd == null) t.cd = d.cds?.[k] || 0; } /* Stände aus 0.1.0 hatten eine Wartezeit je Fähigkeit */ w.aboFix(); return w; }
}

// Krautkiez – Simulation ohne DOM. Alles Spielgeschehen läuft über tick/move/act/Befehle.
import { FERTS } from './data.js';
import { ALLEYS, NORTH, NORTH_SPOT, NBLOCKS, NCIRC, CAFE, WHOLE, DANCE, STOPS, BENCHES, PLACES, TEAM, PLAZA, WOODS, WCIRC, WBLOCKS, WEST_SPOT, BEACH, BCIRC, BBLOCKS, BEACH_SPOT, ISLE, ICIRC, ISLE_SPOT, FAIR, FCIRC, FBLOCKS, FAIR_SPOT } from './data.js';
import { TRAITS, SCOUT, TURFS, GEAR, GANG, HIDEOUTS, SPECS, BAL, MIX, MIXER, CREW, ROOM2, STRAINS, RANKS, SHOP, PEOPLE, ROOM, STREET, PARK, PARK_SPOT, CIRCLES, POT_POS, SINK, TABLE, BED, SPOTS, BLOCKS, COP_ROUTE, COP_WEST, HARBOR, HBLOCKS, HARBOR_SPOT, THUG_ROUTE, EVENTS, EVENT_NONE_W, QUESTS, PAL, GARDEN, PLOTS, potPos } from './data.js';

const R = 0.3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const P = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
export const person = (id) => P[id];
// Produkt-Schlüssel: 'hof' oder 'hof+zit' (Sorte + Mischung)
export const prod = (key) => {
  const [k, m] = key.split('+'), st = STRAINS[k], mx = MIX[m];
  return { strain: k, mix: m || null, name: mx ? st.name + ' ' + mx.name : st.name, col: mx ? mx.col : st.bud, mul: mx ? mx.mul : 1 };
};
export const fmtTime = (t) => {
  const m = Math.floor(t) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};

function fresh() {
  const cust = {};
  for (const p of PEOPLE) cust[p.id] = { known: !!p.start, rel: p.start ? 10 : 0, tried: 0, deals: 0 };
  return {
    v: 1, money: BAL.startMoney, day: 1, t: BAL.dayStart + 60, xp: 0,
    seeds: { hof: 3 }, buds: {}, bags: {}, baggies: 10, can: BAL.canMax, sel: 'hof',
    pots: [0, 1, 2].map(() => ({ strain: null, g: 0, water: 0, care: 1 })),
    ups: {}, cust, orders: [], msgs: [], unread: 0, oid: 1,
    stat: { planted: 0, watered: 0, harvested: 0, packed: 0, deals: 0, earned: 0 },
    px: 0, pz: -2.6,
  };
}

export class Sim {
  constructor(save, rng = Math.random) {
    this.rng = rng;
    this.s = save && save.v === 1 ? save : fresh();
    const s = this.s;
    for (const p of PEOPLE) s.cust[p.id] ||= { known: false, rel: 0, tried: 0, deals: 0 };
    this.p = { x: s.px, z: s.pz, dir: 0, moving: false };
    this.busy = null;
    this.ev = [];
    this.orderT = 6;
    this.walkers = [];
    this.syncWalkers();
    s.turbo ||= 0; s.bio ||= 0; s.wunder ||= 0; s.offer ||= null; s.tipDay ||= {};
    s.crew ||= {}; s.cxp ||= {}; s.breeds ||= []; s.gang ||= { own: {} }; s.gang.own ||= {}; s.hype ||= {}; s.plan ||= null; for (const k in STRAINS) if (STRAINS[k].own) delete STRAINS[k]; for (const b of s.breeds) STRAINS[b.k] = b; this.cw = { gardener: { x: 0.5, z: -3.2, t: 0, tg: -1 }, packer: { x: TABLE[0] - 1.0, z: TABLE[1] - 0.55, t: 0 }, mixer: { x: MIXER[0], z: MIXER[1] - 0.95, t: 0, dir: 0 }, runner: { x: 1.6, z: 1.0, o: null, moving: false }, pal: { x: 2.6, z: 1.3, o: null, w: null, t: 0, st: '', moving: false } };
    s.turf ||= 0; this.thugs = [0, 1].map((i) => ({ i, x: THUG_ROUTE[i * 2][0], z: THUG_ROUTE[i * 2][1], wp: (i * 2 + 1) % 4, dir: 0, cool: 0, lost: 0, on: true })); this.rob = null;
    s.today ||= { earn: 0, spent: 0, deals: 0 }; s.fert ||= 0; s.q ||= 0; s.event ||= null; this.questT = 0;
    s.sold ||= {}; s.beds ||= []; this.initBeds(); s.stat.busts ||= 0; s.stat.mixed ||= 0; s.ing ||= {}; s.seen ||= {};
    for (const k in s.bags) s.seen[k.split('+')[0]] = 1;
    this.heat = 0; this.chase = null; this.cops = [this.newCop(0)];
    this.unstick();
    if (!s.msgs.length) this.msg('benno', 'Hey! Wenn du was Grünes hast, schreib ich dir. Zieh erst mal was hoch.');
  }

  // ---------- Hilfen ----------
  get rank() { let r = 0; for (let i = 0; i < RANKS.length; i++) if (this.s.xp >= RANKS[i].xp) r = i; return r + 1; }
  // im Haus (Wohnung/Nebenzimmer) · draußen = Straße, Parks, Nordstraße, aber nicht in Läden
  get atHome() { const p = this.p; return p.z < 0.3 && p.z > -6.2 && !ALLEYS.some((a) => Math.abs(p.x - a[0]) < a[1]); }
  get outside() { const p = this.p; return !this.atHome && !(p.z < NORTH.front && p.x < NORTH.plaza[0]); }
  get abs() { return this.s.day * 1440 + this.s.t; }
  have(strain) { let n = 0; for (const k in this.s.bags) if (k.split('+')[0] === strain) n += this.s.bags[k].n; return n; }
  mixSel() {
    const s = this.s;
    if (s.ing[s.selMix] > 0) return s.selMix;
    for (const k in MIX) if (s.ing[k] > 0) return (s.selMix = k);
    return null;
  }
  plainBud() { return Object.keys(this.s.buds).find((k) => !k.includes('+') && this.s.buds[k].n > 0); }
  get td() { return this.s.today; }
  // Tagesprotokoll des Teams: tm('pack'), tm('moE', 40) …
  tm(k, n = 1) { const t = (this.td.team ||= {}); t[k] = (t[k] || 0) + n; }
  // Faktor des heutigen Tagesereignisses (Standard 1, bei Zählern 0)
  evf(k, d = 1) { return EVENTS[this.s.event]?.[k] ?? d; }
  // Nachfrage je Sorte: Sorte des Tages zahlt mehr, wer den Markt flutet, drückt den Preis.
  demand(k) { const M = BAL.market, s = this.s; if (STRAINS[k]?.own) return (s.hot === k ? M.hot : 1) * (1 + Math.min(BAL.hypeMax, s.hype[k] || 0)); return (s.hot === k ? M.hot : 1) * Math.max(M.min, 1 - M.per * Math.max(0, (s.sold[k] || 0) - M.free)); }
  rollHot() { const s = this.s, ks = Object.keys(STRAINS).filter((k) => s.seen[k]); s.sold = {}; s.hot = ks.length > 1 ? ks[Math.floor(this.rng() * ks.length)] : null; }
  rollEvent() {
    const s = this.s;
    if (s.day < 3) return (s.event = null);
    const ks = Object.keys(EVENTS); let r = this.rng() * (EVENT_NONE_W + ks.reduce((n, k) => n + EVENTS[k].w, 0)) - EVENT_NONE_W;
    s.event = null;
    if (r >= 0) for (const k of ks) { if ((r -= EVENTS[k].w) < 0) { s.event = k; break; } }
    return s.event;
  }
  quest() { const q = QUESTS[this.s.q]; if (!q) return null; const [v, max] = q.get(this); return { q, v: Math.min(v, max), max, i: this.s.q }; }
  questCheck() {
    const s = this.s;
    for (let Q; (Q = this.quest()) && Q.v >= Q.max;) {
      const rw = Q.q.rw; s.q++;
      if (rw.money) s.money += rw.money;
      if (rw.seeds) s.seeds.hof = (s.seeds.hof || 0) + rw.seeds;
      if (rw.baggies) s.baggies += rw.baggies;
      if (rw.fert) s.fert += rw.fert;
      if (rw.ing) s.ing.zit = (s.ing.zit || 0) + rw.ing;
      this.xp(25);
      if (s.q >= QUESTS.length) s.won ||= s.day;
      this.emit('quest', { text: Q.q.text, rw, last: s.q >= QUESTS.length });
    }
  }
  // Summe der Freundschafts-Vorteile (Kunden ab Beziehung BAL.friend)
  perk(k) { let n = 0; for (const p of PEOPLE) { const c = this.s.cust[p.id]; if (c.known && c.rel >= BAL.friend && p.perk?.[k]) n += p.perk[k]; } return n; }
  addRel(id, d) {
    const c = this.s.cust[id], r0 = c.rel;
    c.rel = clamp(c.rel + d, 0, 100);
    if (r0 < BAL.friend && c.rel >= BAL.friend) { this.msg(id, 'Auf dich ist Verlass. Ab jetzt: ' + P[id].perkText + '.'); this.emit('friend', { who: id }); this.xp(20); }
  }
  gift(id) {
    const s = this.s, c = s.cust[id], p = P[id];
    if (!c?.known || c.gift === s.day) return false;
    const keys = Object.keys(s.bags).filter((k) => s.bags[k].n > 0);
    if (!keys.length) return false;
    const sc = (k) => (prod(k).strain === p.like ? 2 : 0) + (p.mix && prod(k).mix === p.mix ? 2 : 0) - prod(k).mul * 0.1;
    keys.sort((a, b) => sc(b) - sc(a));
    const k = keys[0];
    s.bags[k].n--; c.gift = s.day;
    this.addRel(id, BAL.gift + (prod(k).strain === p.like ? 2 : 0) + (p.mix && prod(k).mix === p.mix ? 3 : 0));
    this.emit('gift', { who: id, k });
    return true;
  }
  get canMax() { return this.s.ups.can2 ? 14 : BAL.canMax; }
  total(o) { let n = 0; for (const k in o) n += o[k].n ?? o[k]; return n; }
  emit(t, d) { this.ev.push({ t, ...d }); }
  msg(who, text) {
    const s = this.s;
    s.msgs.unshift({ who, text, day: s.day, t: s.t });
    if (s.msgs.length > 30) s.msgs.length = 30;
    s.unread++;
    this.emit('msg', { who, text });
  }
  addStock(o, strain, n, q) {
    const c = (o[strain] ||= { n: 0, q: 0 });
    c.q = (c.q * c.n + q * n) / (c.n + n); c.n += n;
  }
  newWalker(id) {
    const far = this.rng() < 0.5, park = P[id].park, hb = P[id].harbor;
    if (P[id].north) return { id, a: -25.5, b: 21.5, x: -24 + this.rng() * 44, z: far ? -13.9 - this.rng() * 0.6 : -9.6 - this.rng() * 0.5, v: (this.rng() < 0.5 ? -1 : 1) * (1.0 + this.rng() * 0.5), stop: 0 };
    if (P[id].fair) return { id, a: FAIR.x0 + 0.8, b: FAIR.x1 - 0.8, x: FAIR.x0 + 1 + this.rng() * (FAIR.x1 - FAIR.x0 - 2), z: 24.4 + this.rng() * 1.2, v: (this.rng() < 0.5 ? -1 : 1) * (0.8 + this.rng() * 0.5), stop: 0 };
    if (P[id].isle) return { id, a: ISLE.x0 + 0.6, b: ISLE.x1 - 0.6, x: ISLE.x0 + 1 + this.rng() * (ISLE.x1 - ISLE.x0 - 2), z: 47.3 + this.rng() * 1.2, v: (this.rng() < 0.5 ? -1 : 1) * (0.8 + this.rng() * 0.5), stop: 0 };
    if (P[id].beach) { const pr = this.rng() < 0.3, a = pr ? -45 : -19, b = pr ? -21 : 20; return { id, a, b, x: a + 1 + this.rng() * (b - a - 2), z: pr ? 30 + this.rng() * 2 : far ? 34.2 + this.rng() * 1.2 : 26.6 + this.rng() * 0.8, v: (this.rng() < 0.5 ? -1 : 1) * (1.0 + this.rng() * 0.6), stop: 0 }; }
    if (P[id].west) { const a = far ? -70 : -45, b = far ? -47 : -26.5; return { id, a, b, x: a + 1 + this.rng() * (b - a - 2), z: far ? 11.1 + this.rng() * 0.5 : (this.rng() < 0.5 ? 1.2 + this.rng() * 1.4 : 10.9 + this.rng() * 0.4), v: (this.rng() < 0.5 ? -1 : 1) * (1.1 + this.rng() * 0.7), stop: 0 }; }
    const a = hb ? (far ? 29 : 24) : park ? -14.5 : -21, b = hb ? 44 : park ? 14.5 : 21;
    return { id, a, b, x: a + 1 + this.rng() * (b - a - 2), z: hb ? (far ? 19 + this.rng() * 0.6 : 1.6 + this.rng() * 1) : park ? (far ? 19.8 + this.rng() * 1 : 12.4 + this.rng() * 0.5) : far ? 8.4 + this.rng() * 1.2 : 1.2 + this.rng() * 1.4, v: (this.rng() < 0.5 ? -1 : 1) * (1.1 + this.rng() * 0.6), stop: 0 };
  }

  // ---------- Polizei ----------
  newCop(i, west) {
    const st = west ? 2 : [0, 2, 1][i], R = west ? COP_WEST : COP_ROUTE;
    return { i, west, R, x: R[st][0], z: R[st][1], wp: (st + 1) % 4, dir: Math.PI / 2, mode: 'patrol', cool: 0, lost: 0, sees: false };
  }
  seenBy() { return this.cops.find((c) => c.sees); }
  alarm(c) {
    if (this.chase) return;
    this.chase = c; c.mode = 'chase'; c.lost = 0; this.heat = 100; this.homeT = 0;
    this.emit('alarm', {});
  }
  endChase(cool) {
    const c = this.chase;
    if (!c) return;
    c.mode = 'patrol'; c.cool = cool; this.chase = null;
  }
  bust() {
    const s = this.s, C = BAL.cop, lost = Math.min(C.carry, this.total(s.bags));
    const fine = Math.min(s.money, Math.round(Math.max(C.minFine, s.money * C.fine) * (this.perk('fine') ? 0.5 : 1) * (1 - (this.scoutL.fine || 0))));
    let take = C.carry; // man trägt höchstens so viel bei sich – der Rest liegt sicher zuhause
    for (const k of Object.keys(s.bags).sort((a, b) => prod(a).mul - prod(b).mul)) { const n = Math.min(take, s.bags[k].n); s.bags[k].n -= n; take -= n; }
    s.money -= fine; s.stat.busts++; this.td.bust = 1; this.td.spent += fine;
    this.busy = null; this.heat = 0; this.endChase(C.cool);
    this.emit('bust', { fine, lost });
  }
  police(dt) {
    const s = this.s, C = BAL.cop, p = this.p, out = !this.atHome;
    const want = 1 + (this.rank >= C.second ? 1 : 0) + this.evf('cops', 0);
    const east = this.cops.filter((c) => !c.west);
    if (east.length < want) this.cops.push(this.newCop(east.length));
    else if (east.length > want && east.at(-1) !== this.chase) this.cops.splice(this.cops.indexOf(east.at(-1)), 1);
    if (this.rank >= C.west && !this.cops.some((c) => c.west)) this.cops.push(this.newCop(1, true));
    for (const c of this.cops) {
      let tx, tz, sp = C.speed * this.evf('copSpeed');
      if (c.mode === 'chase') { tx = out ? p.x : 0; tz = out ? p.z : 1.2; sp = C.chase; }
      else { tx = c.R[c.wp][0]; tz = c.R[c.wp][1]; }
      const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
      if (d > 0.25) {   // läuft um Häuser, Bäume und Wasser herum
        const d0 = c.dir; this.go(c, tx, tz, sp, dt);
        let da = c.dir - d0; c.dir = d0; da = Math.atan2(Math.sin(da), Math.cos(da));
        c.dir += da * Math.min(1, dt * (c.mode === 'chase' ? 10 : 3));
        c.moving = true;
      } else { c.moving = false; if (c.mode === 'patrol') c.wp = (c.wp + (c.i ? 3 : 1)) % 4; }
      c.cool -= dt;
      const px = p.x - c.x, pz = p.z - c.z, pd = Math.hypot(px, pz);
      c.sees = out && this.copSees(c, p.x, p.z);
      c.pd = pd;
    }
    if (this.chase) {
      const c = this.chase;
      if (out && c.pd < C.catch) return this.bust();
      if (!out) this.homeT += dt; else this.homeT = 0;
      c.lost = c.pd > C.lose ? c.lost + dt : 0;
      if (this.homeT > C.homeT || c.lost > C.loseT) { this.endChase(12); this.heat = 35; this.emit('escape', {}); this.xp(4); this.scoutXp(1); }
      return;
    }
    const goods = this.total(s.bags), h0 = this.heat;
    this.scoutT = (this.scoutT || 0) - dt;   // Juna ruft, wenn eine Streife nah kommt und dich noch nicht sieht
    if (s.scout && out && goods > 0 && this.scoutT <= 0 && !this.seenBy() && this.cops.some((c) => c.pd < SCOUT.warnR)) { this.scoutT = SCOUT.warnEvery; this.emit('scout', { warn: 1 }); }
    if (goods > 0 && this.seenBy()) this.heat += (C.rise + C.perBag * Math.min(goods, 10)) * (1 - (this.scoutL.slow || 0)) * dt;
    else this.heat -= C.decay * (1 + this.perk('heat')) * (this.p.sit ? BAL.sit : 1) * dt;
    this.heat = clamp(this.heat, 0, 100);
    if (h0 < 30 && this.heat >= 30) this.emit('warn', {});
    if (this.heat >= 100) this.alarm(this.seenBy() || this.cops[0]);
  }

  // ---------- Hafenbande ----------
  thugTick(dt) {
    const s = this.s, T = BAL.thug, p = this.p, inH = p.x > HARBOR.x0 + 0.5, goods = this.total(s.bags) > 0;
    const want = s.turf >= 100 ? 0 : s.turf >= 50 ? 1 : 2;
    for (const t of this.thugs) {
      t.on = t.i < want; if (!t.on) { if (this.rob === t) this.rob = null; continue; }
      const ch = this.rob === t;
      const tx = ch ? p.x : THUG_ROUTE[t.wp][0], tz = ch ? p.z : THUG_ROUTE[t.wp][1];
      if (this.go(t, Math.max(tx, HARBOR.x0 + 0.5), tz, ch ? T.chase : T.speed, dt) && !ch) t.wp = (t.wp + (t.i ? 3 : 1)) % 4;
      t.cool -= dt;
      t.sees = inH && this.copSees(t, p.x, p.z);
      if (t.sees && goods && !this.rob) { this.rob = t; t.lost = 0; this.emit('thug', {}); }
      if (ch) {
        const d = Math.hypot(p.x - t.x, p.z - t.z);
        t.lost = !inH || d > T.lose ? t.lost + dt : 0;
        if (inH && d < T.catch) {
          let take = BAL.cop.carry, lost = 0;
          for (const k of Object.keys(s.bags).sort((a, b) => prod(b).mul - prod(a).mul)) { const n = Math.min(take, s.bags[k].n); s.bags[k].n -= n; take -= n; lost += n; }
          s.turf = clamp(s.turf + BAL.turf.rob, 0, 100); this.busy = null; this.rob = null; t.cool = T.cool;
          this.emit('rob', { lost });
        } else if (t.lost > T.loseT || !goods) { this.rob = null; t.cool = 8; this.emit('thugLost', {}); }
      }
    }
  }

  // ---------- Bewegung ----------
  free(x, z) {
    const s = this.s;
    // Nordviertel: Gassen zwischen den Häusern, Straße mit Bahn, offene Läden, Nordplatz
    if (z < STREET.z0 + R + 0.1 && z > NORTH.z1 - 0.1) for (const a of ALLEYS) if (Math.abs(x - a[0]) <= a[1] - R) return true;
    if (z <= NORTH.z1) {
      const N = NORTH, f = N.front;
      if (x < N.x0 || x > N.x1 || z < N.z0 + R) return false;
      if (z < f + R) {
        const rm = [N.hall, N.cafe, N.club].find((q) => x > q[0] - R && x < q[1] + R);
        if (rm) { if (z > f - 0.5 - R ? Math.abs(x - (rm[0] + rm[1]) / 2) > N.door - R : x < rm[0] + R + 0.1 || x > rm[1] - R - 0.1) return false; }
        else if (x < N.plaza[0]) return false;
      }
      for (const c of NCIRC) { const dx = x - c[0], dz = z - c[1], q = c[2] + R; if (dx * dx + dz * dz < q * q) return false; }
      for (const b of NBLOCKS) if (x > b[0] - R && x < b[2] + R && z > b[1] - R && z < b[3] + R) return false;
      return true;
    }
    const inRoom = x >= ROOM.x0 + R && x <= ROOM.x1 - R && z >= ROOM.z0 + R && z <= ROOM.z1 - R;
    const inDoor = Math.abs(x) <= ROOM.door - R && z >= ROOM.z1 - R - 0.2 && z <= STREET.z0 + R + 0.1;
    const inStreet = x >= STREET.x0 && x <= STREET.x1 && z >= STREET.z0 + R && z <= STREET.z1;
    const r2 = s.ups.room2;
    const inRoom2 = r2 && x >= ROOM2.x0 + R && x <= ROOM2.x1 - R && z >= ROOM.z0 + R && z <= ROOM.z1 - R;
    const inDoor2 = r2 && x >= ROOM.x1 - R - 0.1 && x <= ROOM2.x0 + R + 0.1 && z >= ROOM2.dz0 && z <= ROOM2.dz1;
    const inPark = x >= PARK.x0 && x <= PARK.x1 && z >= PARK.z0 && z <= PARK.z1;
    const inGate = Math.abs(x) <= PARK.gate - R && z >= STREET.z1 - 0.1 && z <= PARK.z0 + 0.1;
    const G = GARDEN, gd = s.ups.garden;
    const inGarden = gd && x >= G.x0 && x <= G.x1 && z >= G.z0 && z <= G.z1, inGGate = gd && Math.abs(x - G.gx) <= G.gate - R && z >= STREET.z1 - 0.1 && z <= G.z0 + 0.1;
    const inHarbor = x >= HARBOR.x0 && x <= HARBOR.x1 && z >= HARBOR.z0 + R && z <= HARBOR.z1;
    if (z > HARBOR.z1 && x >= FAIR.x0 + R && x <= FAIR.x1 - R && z <= FAIR.z1 - R) {   // Rummelpier
      if (z < FAIR.z0 + R) return Math.abs(x - FAIR.gx) <= FAIR.gate - R;
      for (const c of FCIRC) { const dx = x - c[0], dz = z - c[1], r = c[2] + R; if (dx * dx + dz * dz < r * r) return false; }
      for (const b of FBLOCKS) if (x > b[0] - R && x < b[2] + R && z > b[1] - R && z < b[3] + R) return false;
      return true;
    }
    if (z > PARK.z1 - 0.1) {
      const B = BEACH, pr = B.prom, pi = B.pier;
      const ok = (Math.abs(x) <= B.gate - R && z <= B.z0 + 0.1) || (x >= B.x0 && x <= B.x1 && z >= B.z0 && z <= B.z1) || (x >= pr[0] && x <= pr[2] && z >= pr[1] && z <= pr[3]) || (x >= pi[0] + R && x <= pi[2] - R && z >= pi[1] - 0.1 && z <= pi[3] - R);
      const I = ISLE;
      if (x >= I.x0 && x <= I.x1 && z >= I.z0 && z <= I.z1) {
        for (const c of ICIRC) { const dx = x - c[0], dz = z - c[1], r = c[2] + R; if (dx * dx + dz * dz < r * r) return false; }
        return !(x > I.bar[0] - R && x < I.bar[2] + R && z > I.bar[1] - R && z < I.bar[3] + R);
      }
      if (ok) {
        for (const c of BCIRC) { const dx = x - c[0], dz = z - c[1], r = c[2] + R; if (dx * dx + dz * dz < r * r) return false; }
        for (const b of BBLOCKS) if (x > b[0] - R && x < b[2] + R && z > b[1] - R && z < b[3] + R) return false;
        return true;
      }
    }
    const inWest = x < PLAZA.x1 && z > STREET.z1 - 0.1 && (x >= PLAZA.x0 ? z <= PLAZA.z1 : x >= WOODS.x0 && z <= WOODS.z1);
    if (inWest) {
      for (const c of WCIRC) { const dx = x - c[0], dz = z - c[1], r = c[2] + R; if (dx * dx + dz * dz < r * r) return false; }
      for (const b of WBLOCKS) if (x > b[0] - R && x < b[2] + R && z > b[1] - R && z < b[3] + R) return false;
      return true;
    }
    if (!inRoom && !inDoor && !inStreet && !inRoom2 && !inDoor2 && !inPark && !inGate && !inHarbor && !inGarden && !inGGate) return false;
    if (inGarden) {
      if (x > G.shed[0] - R && x < G.shed[2] + R && z > G.shed[1] - R) return false;
      if (Math.hypot(x - G.barrel[0], z - G.barrel[1]) < 0.4 + R) return false;
      for (const q of PLOTS) if (Math.hypot(x - q[0], z - q[1]) < 0.78) return false;
    }
    if (x > HARBOR.x0 - 1) for (const b of HBLOCKS) if (x > b[0] - R && x < b[2] + R && z > b[1] - R && z < b[3] + R) return false;
    if (z > PARK.z0 - 1) for (const c of CIRCLES) { const dx = x - c[0], dz = z - c[1], r = c[2] + R; if (dx * dx + dz * dz < r * r) return false; }
    if (s.ups.mixer && x > 2.2 && x < 4 && z > -1.45 && z < 0.1) return false;
    for (const b of BLOCKS) if (x > b[0] - R && x < b[2] + R && z > b[1] - R && z < b[3] + R) return false;
    for (let i = 0; i < s.pots.length; i++) {
      const dx = x - POT_POS[i][0], dz = z - POT_POS[i][1];
      if (dx * dx + dz * dz < 0.72 * 0.72) return false;
    }
    return true;
  }
  // steht die Figur in etwas Neuem (gekaufter Topf, Mischtisch, geänderte Karte), rückt sie an die nächste freie Stelle
  unstick() {
    const p = this.p; if (this.free(p.x, p.z)) return false;
    for (let r = 0.15; r < 30; r += 0.15) for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (this.free(x, z)) { p.x = x; p.z = z; return true; } }
    p.x = 0; p.z = -2.6; return true;
  }
  move(ix, iz, dt) {
    const p = this.p, l = Math.hypot(ix, iz);
    p.moving = false;
    if (this.busy || l < 0.08) return;
    if (p.sit) { p.sit = false; this.unstick(); }
    const k = Math.min(1, l) / l * BAL.speed * (1 + this.perk('speed') + (this.wired > 0 ? BAL.coffee.k : 0)) * (this.s.ups.bike && this.outside ? BAL.bike : 1) * dt;
    const nx = p.x + ix * k, nz = p.z + iz * k;
    if (this.free(nx, p.z)) p.x = nx;
    if (this.free(p.x, nz)) p.z = nz;
    p.dir = Math.atan2(ix, iz); p.moving = true;
  }

  // ---------- Ziele & Aktionen ----------
  target() {
    const p = this.p, s = this.s;
    let best = null, bd = Infinity;
    const tryT = (x, z, o, reach = BAL.reach) => {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < reach && d < bd) { bd = d; best = { ...o, x, z }; }
    };
    s.pots.forEach((_, i) => tryT(POT_POS[i][0], POT_POS[i][1], { kind: 'pot', i }));
    tryT(SINK[0], SINK[1] + 0.9, { kind: 'sink' });
    if (s.ups.garden) { s.beds.forEach((_, k) => tryT(PLOTS[k][0], PLOTS[k][1], { kind: 'pot', i: 100 + k })); tryT(GARDEN.barrel[0], GARDEN.barrel[1] - 0.8, { kind: 'sink' }); }
    tryT(TABLE[0] - 0.9, TABLE[1], { kind: 'table' });
    tryT(BED[0] + 1.2, BED[1], { kind: 'bed' });
    if (s.ups.mixer) tryT(MIXER[0] - 1.25, MIXER[1], { kind: 'mixer' });
    tryT(FAIR.booth[0], FAIR.booth[1], { kind: 'booth' }); tryT(CAFE[0], CAFE[1], { kind: 'cafe' }); tryT(WHOLE[0], WHOLE[1], { kind: 'whole' }); tryT(DANCE[0], DANCE[1], { kind: 'club' }, 2);
    for (const q of STOPS) tryT(q.at[0], q.at[1], { kind: 'stop', id: q.id });
    for (const o of s.orders) if (o.st === 'on') tryT(SPOTS[o.spot][0], SPOTS[o.spot][1], { kind: 'deal', o }, 1.7);
    for (const w of this.walkers) if (!s.cust[w.id].known) tryT(w.x, w.z, { kind: 'walker', w }, 2.3);
    { const r = s.gang.raid; if (r && r.t <= GANG.fightT && this.owns(r.id)) { const T = TURFS.find((t) => t.id === r.id); bd = Infinity; best = null; tryT(T.at[0], T.at[1] + 1.6, { kind: 'raid' }, 3.2); if (best) return best; } }
    if (!best) BENCHES.forEach((b, i) => tryT(b[0], b[1], { kind: 'bench', i }, 1.1));   // Sitzen nur, wenn sonst nichts anliegt
    return best;
  }
  seedSel() {
    const s = this.s;
    if (s.seeds[s.sel] > 0) return s.sel;
    for (const k in STRAINS) if (s.seeds[k] > 0) return (s.sel = k);
    return null;
  }
  action() {
    const t = this.target(), s = this.s;
    if (!t) return null;
    const a = { t, ok: true, label: '', why: '' };
    const no = (label, why) => { a.ok = false; a.label = label; a.why = why; return a; };
    if (t.kind === 'pot') {
      const pot = this.pot(t.i);
      if (!pot.strain) {
        const k = this.seedSel();
        if (!k) return no('Pflanzen', 'Keine Samen – kauf welche im Handy');
        a.label = STRAINS[k].name + ' pflanzen'; a.do = 'plant';
      } else if (pot.g >= 1) { a.label = 'Ernten'; a.do = 'harvest'; }
      else if (pot.pest) { a.label = 'Schädlinge entfernen'; a.do = 'pest'; }
      else if (pot.water < 0.75) {
        if (s.can <= 0) return no('Gießen', 'Kanne leer – an der Spüle füllen');
        a.label = 'Gießen'; a.do = 'water';
      } else if (this.fertSel() && !pot.fert) { a.label = FERTS[this.fertSel()].name + ' geben'; a.do = 'fert'; }
      else return no('Wächst … ' + Math.floor(pot.g * 100) + ' %', '');
    } else if (t.kind === 'sink') {
      if (s.can >= this.canMax) return no('Kanne ist voll', '');
      a.label = 'Kanne füllen'; a.do = 'fill';
    } else if (t.kind === 'table') {
      if (!this.total(s.buds)) return no('Abpacken', 'Erst ernten');
      if (s.baggies <= 0) return no('Abpacken', 'Keine Tütchen – Handy-Shop');
      a.label = 'Abpacken'; a.do = 'pack';
    } else if (t.kind === 'mixer') {
      if (!this.plainBud()) return no('Mischen', 'Du brauchst lose, ungemischte Ware');
      const m = this.mixSel();
      if (!m) return no('Mischen', 'Keine Zutaten – kauf welche im Handy');
      a.label = MIX[m].name + ' mischen'; a.do = 'mix';
    } else if (t.kind === 'booth') {
      const G = BAL.fairGame;
      if (this.boothLeft <= 0) return no('Dosenwerfen', 'Für heute ist Schluss – morgen wieder');
      if (s.money < G.fee) return no('Dosenwerfen', `Kostet ${G.fee} €`);
      a.label = `Dosenwerfen · ${G.fee}\u00a0€`; a.do = 'booth';
    } else if (t.kind === 'stop') {
      if (this.chase || this.rob) return no('Einsteigen', 'Erst die Verfolger abhängen');
      if (s.money < BAL.ride.fee) return no('Einsteigen', `Eine Fahrt kostet ${BAL.ride.fee} €`);
      a.label = `Kiezbahn · ${BAL.ride.fee}\u00a0€`; a.do = 'ride';
    } else if (t.kind === 'cafe') {
      const C = BAL.coffee; if (this.wired > C.min * 0.6) return no('Kaffee', 'Du bist noch hellwach');
      if (s.money < C.fee) return no('Kaffee', `Kostet ${C.fee} €`);
      a.label = `Kaffee trinken · ${C.fee}\u00a0€`; a.do = 'coffee';
    } else if (t.kind === 'whole') {
      const w = this.wholeDeal(); if (this.wholeLeft <= 0) return no('Lose Ware verkaufen', 'Ben hat für heute genug');
      if (!w) return no('Lose Ware verkaufen', 'Ben kauft nur lose Ware, nichts Abgepacktes');
      a.label = `${w.n} g ${w.name} verkaufen · ${w.pay}\u00a0€`; a.do = 'whole';
    } else if (t.kind === 'club') {
      const C = BAL.club; if (s.t < C.open) return no('Tanzen', 'Der Club öffnet um 20 Uhr');
      if (s.danced === s.day) return no('Tanzen', 'Für heute hast du genug getanzt');
      if (s.money < C.fee) return no('Tanzen', `Eintritt ${C.fee} €`);
      a.label = `Tanzen · Eintritt ${C.fee}\u00a0€`; a.do = 'dance';
    } else if (t.kind === 'bench') {
      if (this.p.sit) return no('Du ruhst dich aus', ''); a.label = 'Hinsetzen'; a.do = 'sit';
    } else if (t.kind === 'bed') {
      if (s.t < BAL.sleepFrom) return no('Schlafen', 'Erst ab 20 Uhr');
      a.label = 'Schlafen'; a.do = 'sleep';
    } else if (t.kind === 'deal') {
      const o = t.o, have = this.have(o.strain);
      a.label = `Übergeben (${o.n}× ${STRAINS[o.strain].name})`;
      if (have < o.n) return no(a.label, `Du hast nur ${have} abgepackt`);
      a.do = 'deal';
    } else if (t.kind === 'raid') {
      const r = s.gang.raid;
      const mh = r.boss ? GANG.boss.hits : GANG.maxHits;
      if ((r.hits || 0) >= mh) return no(r.boss ? GANG.boss.name + ' wankt!' : 'Angreifer wanken!', '');
      a.label = `Zuschlagen (${r.hits || 0}/${mh})`; a.do = 'punch';
    } else if (t.kind === 'walker') {
      const c = s.cust[t.w.id];
      if (c.tried === s.day) return no('Probe anbieten', 'Heute kein Interesse mehr');
      if (!this.total(s.bags)) return no('Probe anbieten', 'Du brauchst ein Tütchen');
      a.label = 'Probe anbieten'; a.do = 'sample';
    }
    return a;
  }
  act() {
    if (this.busy) return false;
    const a = this.action();
    if (!a) return false;
    if (!a.ok) { if (a.why) this.emit('no', { text: a.why }); return false; }
    if (a.do === 'sit') { const b = BENCHES[a.t.i]; Object.assign(this.p, { x: b[0], z: b[1], dir: b[2], sit: true, moving: false }); this.emit('start', { do: 'sit' }); return true; }
    if (a.t.kind === 'walker') a.t.w.stop = 3;
    this.p.dir = Math.atan2(a.t.x - this.p.x, a.t.z - this.p.z);
    this.busy = { do: a.do, t: 0, dur: BAL.dur[a.do], tg: a.t };
    this.emit('start', { do: a.do });
    return true;
  }
  finish(b) {
    const s = this.s, tg = b.tg;
    if (b.do === 'plant') {
      const k = this.seedSel(), pot = this.pot(tg.i);
      if (!k || pot.strain) return;
      s.seeds[k]--; Object.assign(pot, { strain: k, g: 0, water: 0, care: 1, fert: false, pest: false }); s.stat.planted++;
    } else if (b.do === 'pest') { this.pot(tg.i).pest = false;
    } else if (b.do === 'fert') { const pot = this.pot(tg.i), f = this.fertSel(); if (f && pot.strain && !pot.fert) { s[f]--; pot.fert = f; }
    } else if (b.do === 'water') {
      const pot = this.pot(tg.i);
      if (s.can <= 0 || !pot.strain) return;
      s.can--; pot.water = Math.min(1, pot.water + BAL.waterPer); s.stat.watered++;
    } else if (b.do === 'harvest') {
      this.reap(tg.i);
    } else if (b.do === 'mix') {
      const k = this.plainBud(), m = this.mixSel();
      if (!k || !m) return;
      s.buds[k].n--; s.ing[m]--; this.addStock(s.buds, k + '+' + m, 1, s.buds[k].q); s.stat.mixed++;
    } else if (b.do === 'fill') s.can = this.canMax;
    else if (b.do === 'pack') {
      const k = Object.keys(s.buds).find((k) => s.buds[k].n > 0);
      if (!k || s.baggies <= 0) return;
      s.buds[k].n--; s.baggies--; this.addStock(s.bags, k, 1, s.buds[k].q); s.stat.packed++;
    } else if (b.do === 'deal') { if (!s.orders.includes(tg.o)) return this.emit('no', { text: P[tg.o.who].name + ' wurde gerade schon beliefert.' }); this.deal(tg.o); }
    else if (b.do === 'sample') { if (s.cust[tg.w.id].known) return; this.sample(tg.w); }
    else if (b.do === 'punch') { const r = s.gang.raid; if (r) { r.hits = Math.min(r.boss ? GANG.boss.hits : GANG.maxHits, (r.hits || 0) + 1); this.emit('gang', { punch: r.id, x: tg.x, z: tg.z }); } }
    else if (b.do === 'booth') this.boothStart();
    else if (b.do === 'ride') this.emit('ride', { from: tg.id });
    else if (b.do === 'coffee') { const C = BAL.coffee; if (s.money < C.fee) return; s.money -= C.fee; this.td.spent += C.fee; s.wired = this.abs + C.min; this.emit('coffee', {}); }
    else if (b.do === 'whole') { const w = this.wholeDeal(); if (!w) return; s.buds[w.k].n -= w.n; s.money += w.pay; s.stat.earned += w.pay; this.td.earn += w.pay; if (s.whole?.day !== s.day) s.whole = { day: s.day, n: 0 }; s.whole.n += w.n; this.emit('whole', w); }
    else if (b.do === 'dance') { const C = BAL.club; if (s.money < C.fee || s.danced === s.day) return; s.money -= C.fee; this.td.spent += C.fee; s.danced = s.day;
      const who = PEOPLE.filter((p) => s.cust[p.id].known).sort((a, b) => s.cust[a.id].rel - s.cust[b.id].rel).slice(0, C.n).map((p) => p.id); for (const id of who) this.addRel(id, C.rel); this.emit('dance', { who }); }
    else if (b.do === 'sleep') this.sleep();
    this.emit('done', { do: b.do });
  }
  // Kaffee: so viele Spielminuten wirkt er noch
  get wired() { return Math.max(0, (this.s.wired || 0) - this.abs); }
  // Großhändler: kauft lose Ware ohne Kunden, dafür billiger und nur eine Tagesmenge
  get wholeLeft() { const w = this.s.whole; return BAL.whole.cap - (w && w.day === this.s.day ? w.n : 0); }
  wholeDeal() { const s = this.s, k = Object.keys(s.buds).filter((k) => s.buds[k].n > 0).sort((a, b) => s.buds[b].n - s.buds[a].n)[0]; if (!k) return null;
    const n = Math.min(BAL.whole.per, s.buds[k].n, this.wholeLeft), q = prod(k); if (n <= 0) return null;
    return { k, n, name: q.name, pay: Math.max(1, Math.round(n * STRAINS[q.strain].price * (q.mix ? MIX[q.mix].mul : 1) * BAL.whole.k * (0.7 + 0.3 * s.buds[k].q))) }; }
  // Kiezbahn: zahlt, spult die Fahrzeit vor und setzt die Figur an die Haltestelle
  travel(id) { const s = this.s, q = STOPS.find((x) => x.id === id); if (!q || this.chase || this.rob || this.busy || s.money < BAL.ride.fee) return false;
    s.money -= BAL.ride.fee; this.td.spent += BAL.ride.fee; s.t = Math.min(BAL.dayEnd - 1, s.t + BAL.ride.min); this.grow(BAL.ride.min / BAL.minPerSec); Object.assign(this.p, { x: q.at[0], z: q.at[1] + 0.3, dir: 0, moving: false, sit: false }); this.heat = 0; this.unstick(); this.emit('arrive', { id }); return true; }
  // Orte entdecken (ruft main.js auf): beim ersten Besuch gibt es Finderlohn
  visit() { const s = this.s, p = this.p, v = (s.vis ||= {}); for (const q of PLACES) { const b = q.box; if (!v[q.id] && p.x > b[0] && p.x < b[2] && p.z > b[1] && p.z < b[3]) { v[q.id] = s.day; s.money += q.pay; s.stat.earned += q.pay; this.td.earn += q.pay; this.xp(2); this.emit('place', { q, n: Object.keys(v).length }); } } }
  // Wurfbude auf dem Rummelpier: Einsatz zahlen, das Werfen selbst läuft in main.js, boothEnd zahlt aus
  get boothLeft() { const f = this.s.fair; return BAL.fairGame.plays - (f && f.day === this.s.day ? f.n : 0); }
  boothStart() {
    const s = this.s, G = BAL.fairGame;
    if (this.booth || this.boothLeft <= 0 || s.money < G.fee) return false;
    s.money -= G.fee; this.td.spent += G.fee;
    const f = s.fair && s.fair.day === s.day ? s.fair : { day: s.day, n: 0, best: (s.fair && s.fair.best) || 0 };
    f.n++; s.fair = f; this.booth = 1; this.emit('booth', { start: 1 }); return true;
  }
  boothEnd(hits) {
    if (!this.booth) return 0;
    const s = this.s, G = BAL.fairGame; this.booth = 0;
    hits = Math.max(0, Math.min(G.throws, hits | 0)); const win = G.win[hits];
    if (win) { s.money += win; this.td.earn += win; }
    if (hits >= G.throws) { s.fair.best = (s.fair.best || 0) + 1; this.xp(G.xp); }
    this.emit('booth', { hits, win }); return win;
  }
  xp(n) {
    const r0 = this.rank;
    this.s.xp += n;
    if (this.rank > r0) {
      const news = SHOP.filter((i) => (i.rank ?? STRAINS[i.strain]?.rank ?? MIX[i.mix]?.rank) === this.rank).map((i) => i.name || (i.mix ? MIX[i.mix].name + '-Zutat' : STRAINS[i.strain].name + '-Samen'));
      this.emit('rank', { rank: this.rank, name: RANKS[this.rank - 1].name, news });
    }
  }
  deal(o, runner) {
    const s = this.s, c = s.cust[o.who], fav = P[o.who].mix;
    if (!s.orders.includes(o) || this.have(o.strain) < o.n) return;
    // beste Mischungen zuerst abgeben (Lieblingsmischung ganz vorn)
    const score = (k) => prod(k).mul + (prod(k).mix === fav ? 1 : 0);
    const keys = Object.keys(s.bags).filter((k) => k.split('+')[0] === o.strain && s.bags[k].n > 0).sort((x, y) => score(y) - score(x));
    let left = o.n, q = 0, mul = 0, favN = 0;
    for (const k of keys) {
      const n = Math.min(left, s.bags[k].n);
      s.bags[k].n -= n; left -= n; q += s.bags[k].q * n; mul += prod(k).mul * n;
      if (fav && prod(k).mix === fav) favN += n;
    }
    const b = { q: q / o.n }, favF = favN / o.n;
    const pay = Math.round(o.pay * (0.8 + 0.4 * b.q) * (mul / o.n) * (1 + 0.15 * favF) * (runner === 'pal' ? 1 + PAL.lv[this.palLv].bonus : runner ? 1 - CREW.runner.cut : 1) * (1 + this.perk('tip')) * (s.ups.scale ? 1.06 : 1) * (P[o.who].harbor && s.turf >= 100 ? BAL.turf.pay : 1) * (this.owns(this.turfOf(o.who)) ? GANG.pay : 1));

    if (P[o.who].harbor && s.turf < 100) { s.turf = Math.min(100, s.turf + BAL.turf.deal); if (s.turf >= 100) { this.emit('turf', {}); this.msg('hinnerk', 'Die Bande hat sich verzogen. Der Hafen hört jetzt auf dich – und zahlt besser.'); } }
    s.sold[o.strain] = (s.sold[o.strain] || 0) + o.n; if (STRAINS[o.strain].own) s.hype[o.strain] = (s.hype[o.strain] || 0) + o.n * BAL.hypePer;
    s.money += pay; s.stat.earned += pay; s.stat.deals++; c.deals++; this.td.earn += pay; this.td.deals++;
    if (runner) { const w = runner === 'pal' ? 'mo' : 'run'; this.tm(w); this.tm(w + 'E', pay); }
    this.addRel(o.who, BAL.relDeal + Math.round(BAL.relQual * b.q) + Math.round(4 * favF));
    s.orders.splice(s.orders.indexOf(o), 1);
    this.emit('cash', { amt: pay, who: o.who, x: SPOTS[o.spot][0], z: SPOTS[o.spot][1], q: b.q, fav: favF > 0, runner: runner === 'pal' ? 'pal' : !!runner });
    this.xp(o.n * 4 + STRAINS[o.strain].rank * 2);
    if (!runner && this.seenBy()) this.alarm(this.seenBy());
    if (c.rel >= 35) for (const p of PEOPLE) if (p.via === o.who && !s.cust[p.id].known) this.meet(p.id);
  }
  meet(id) {
    const c = this.s.cust[id];
    c.known = true; c.rel = Math.max(c.rel, 8);
    this.syncWalkers();
    this.msg(id, P[id].say);
    this.emit('contact', { who: id });
    this.xp(15);
  }
  // Auf der Straße laufen nur Unbekannte: ohne Empfehler sofort, mit Empfehler sobald der bekannt ist
  reap(i, quiet) {
    const s = this.s, pot = this.pot(i), st = STRAINS[pot?.strain];
    if (!st || pot.g < 1) return 0;
    const T = s.crew.gardener ? TEAM.gardener[this.crewLv('gardener')].yield || 1 : 1;
    const F = FERTS[pot.fert === true ? 'fert' : pot.fert] || {};
    const q = clamp(Math.max(pot.care, F.q || 0) + (s.ups.dryer ? 0.1 : 0), 0.1, 1), n = Math.max(2, Math.round(st.yield * (0.55 + 0.45 * q) * (F.yield || 1) * (i >= 100 ? BAL.out.yield : 1) * T));
    this.addStock(s.buds, pot.strain, n, q); s.seen[pot.strain] = 1;
    this.emit('harvest', { strain: pot.strain, n, q, quiet: !!quiet, i });
    Object.assign(pot, { strain: null, g: 0, water: 0, care: 1, fert: false, pest: false });
    s.stat.harvested++; this.xp(3);
    return n;
  }
  fertSel() { const s = this.s; return s[s.fsel] > 0 && FERTS[s.fsel] ? s.fsel : Object.keys(FERTS).find((k) => s[k] > 0) || null; }
  stock(k) { const s = this.s; let n = this.have(k); for (const b in s.buds) if (b.split('+')[0] === k) n += s.buds[b].n; for (const p of [...s.pots, ...s.beds]) if (p.strain === k) n += STRAINS[k].yield; return n; }
  // Anbauplan: feste Sorte oder 'auto' = das, was deine Kundschaft gerade am meisten braucht
  planNow() {
    const s = this.s;
    if (s.plan !== 'auto') return STRAINS[s.plan] ? s.plan : null;
    const need = {}, add = (k, n) => { need[k] = (need[k] || 0) + n; };
    for (const p of PEOPLE) if (s.cust[p.id].known) add(STRAINS[p.like].rank <= this.rank ? p.like : 'hof', (p.size[0] + p.size[1]) / 2);
    for (const o of s.orders) add(o.strain, o.n * 2);
    const tot = Object.values(need).reduce((a, b) => a + b, 0); for (const b of s.breeds) add(b.k, tot * 0.6);
    let best = null, bv = -1;
    for (const k in STRAINS) { if (STRAINS[k].rank > this.rank) continue; const v = ((need[k] || 0) + 0.5) / (this.stock(k) + 3); if (v > bv) { bv = v; best = k; } }
    return best;
  }
  crewTip(k) {
    const s = this.s;
    if (!s.crew[k] || !TEAM[k] || s.tipDay[k] === s.day || s.money < BAL.crewTip) return false;
    s.money -= BAL.crewTip; this.td.spent += BAL.crewTip; s.tipDay[k] = s.day; this.crewXp(k, BAL.crewTipXp);
    return true;
  }
  // Team-Stufen
  crewLv(k) { const x = this.s.cxp[k] || 0; let i = 0; TEAM[k].forEach((l, n) => { if (x >= l.xp) i = n; }); return i; }
  crewXp(k, n = 1) { const a = this.crewLv(k); this.s.cxp[k] = (this.s.cxp[k] || 0) + n; if (this.crewLv(k) > a) this.emit('crew', { k, lvl: this.crewLv(k) }); }
  // Kreuzungen der Botanikerin
  get breedSlots() { return this.s.crew.gardener ? TEAM.gardener[this.crewLv('gardener')].breeds || 0 : 0; }
  canBreed(a, b) {
    const s = this.s;
    if (s.breeds.length >= this.breedSlots) return this.breedSlots ? 'Alle Kreuzungen vergeben' : 'Botanikerin braucht Stufe 4';
    if (!STRAINS[a] || !STRAINS[b] || a === b) return 'Zwei verschiedene Sorten wählen';
    if (!s.seen[a] || !s.seen[b]) return 'Beide Sorten erst einmal ernten';
    if (s.breeds.some((x) => x.par[0] === a && x.par[1] === b)) return 'Gibt es schon';
    if (s.money < BAL.breedCost) return 'Zu teuer';
    return '';
  }
  breed(a, b, trait) {
    const s = this.s, T = TRAITS[trait] || TRAITS.mix;
    if (this.canBreed(a, b)) return false;
    const A = STRAINS[a], B = STRAINS[b], mixc = (x, y, t) => { let o = 0; for (const sh of [16, 8, 0]) o |= Math.round(((x >> sh) & 255) * (1 - t) + ((y >> sh) & 255) * t) << sh; return o; };
    const k = 'x' + (s.breeds.length + 1), w = [A.w[0], B.w[1]];
    const d = { k, own: 1, par: [a, b], w, name: w[0] + w[1], seed: Math.round((A.seed + B.seed) / 2), trait: TRAITS[trait] ? trait : 'mix', grow: Math.round((A.grow + B.grow) / 2 * T.g), yield: Math.max(A.yield, B.yield) + T.y, price: Math.round(Math.max(A.price, B.price) * T.p), rank: 1, col: mixc(A.col, B.col, 0.5), bud: mixc(A.bud, B.bud, 0.35) };
    s.money -= BAL.breedCost; this.td.spent += BAL.breedCost;
    s.breeds.push(d); STRAINS[k] = d; s.seeds[k] = (s.seeds[k] || 0) + BAL.breedSeeds;
    this.emit('breed', { k });
    return true;
  }
  renameBreed(k, name) { const b = this.s.breeds.find((x) => x.k === k); name = String(name || '').trim().slice(0, 16); if (!b || !name) return false; b.name = name; return true; }
  get shop() { return [...SHOP, ...this.s.breeds.map((b) => ({ id: 'seed_' + b.k, kind: 'seed', strain: b.k, n: 1 }))]; }
  syncWalkers() {
    const s = this.s;
    this.walkers = this.walkers.filter((w) => !s.cust[w.id].known);
    for (const p of PEOPLE) if (!p.start && !s.cust[p.id].known && (!p.via || s.cust[p.via].known) && !this.walkers.some((w) => w.id === p.id)) this.walkers.push(this.newWalker(p.id));
  }
  sample(w, pal) {
    const s = this.s, c = s.cust[w.id];
    const k = s.bags[s.offer]?.n > 0 ? s.offer : Object.keys(s.bags).find((k) => s.bags[k].n > 0);
    if (!k) return false;
    const q = s.bags[k].q;
    s.bags[k].n--; c.tried = s.day;
    if (!pal && this.seenBy()) this.alarm(this.seenBy());
    const bonus = (P[w.id].like === prod(k).strain ? 0.25 : 0) + (P[w.id].mix && P[w.id].mix === prod(k).mix ? 0.2 : 0) + (pal ? PAL.lv[this.palLv].samp : 0);
    if (this.rng() < BAL.sampleBase + 0.3 * q + bonus) { this.meet(w.id); return true; }
    if (pal) this.emit('pal', { txt: `${PAL.name}: ${P[w.id].name} wollte heute nicht.` });
    else this.emit('no', { text: P[w.id].name + ': „Hm, nicht so meins. Vielleicht morgen.“' });
    return false;
  }
  sleep() {
    const s = this.s;
    if (s.gang.strike) this.gangTick(s.gang.strike.t + 1);   // die Crew bringt ihre Beute auch über Nacht heim
    for (const o of s.orders) if (o.st === 'on' && !o.big) this.miss(o, true);
    s.orders = s.orders.filter((o) => o.big && o.st === 'on');
    for (let i = 0; i < BAL.nightGrow; i++) this.grow(1, true);
    if (s.crew.gardener || s.crew.packer || s.crew.mixer) {   // Nachtschicht: Botanikerin, Mischerin und Abpacker arbeiten weiter, geliefert wird nachts nicht
      const t0 = { ...(this.td.team || {}) }, n = this.ev.length;
      this.night = true;
      for (let i = 0; i < BAL.nightShift * 10; i++) this.crewTick(0.1);
      this.night = false; this.ev.length = n;
      const t1 = this.td.team || {}, nt = {};
      for (const k of ['plant', 'reap', 'care', 'mix', 'pack']) if ((t1[k] || 0) > (t0[k] || 0)) nt[k] = t1[k] - (t0[k] || 0);
      if (Object.keys(nt).length) this.td.night = nt;
    }
    if (!this.td.bust) this.scoutXp(1);   // ein Tag ohne Festnahme
    const sd = this.perk('seedDay'), bd = this.perk('bagsDay');
    if (sd) s.seeds.hof = (s.seeds.hof || 0) + sd;
    if (bd) s.baggies += bd;
    s.day++; s.t = BAL.dayStart;
    if (s.pal) { s.pal.n = 0; if (PAL.lv[this.palLv].scout) { const u = PEOPLE.find((q) => !s.cust[q.id].known); if (u) this.meet(u.id); } }
    const jobs = Object.keys(s.crew), wage = jobs.reduce((n, k) => n + CREW[k].wage, 0);
    if (wage > s.money) { for (const k of jobs) if (CREW[k].wage) delete s.crew[k]; this.emit('no', { text: 'Du konntest den Lohn nicht zahlen – der Läufer hat gekündigt.' }); }
    else if (wage) { s.money -= wage; this.td.spent += wage; this.emit('wage', { wage }); }
    this.p.x = BED[0] + 1.3; this.p.z = BED[1];
    this.heat = 0; this.endChase(0);
    const biz = this.bizIncome; s.money += biz; s.stat.earned += biz; this.td.earn += biz;
    const turfInc = this.turfIncome, gw = Math.min(s.money + turfInc, this.guardWage); s.money += turfInc - gw; s.stat.earned += turfInc; this.td.earn += turfInc; this.td.spent += gw; s.gang.raid = null; s.gang.strike = null; this.raidT = 0;
    s.stat.best = Math.max(s.stat.best || 0, this.td.earn); this.rob = null;
    this.rollEvent(); this.rollHot();
    // Starthilfe: ohne Geld, Samen, Pflanzen und Ware käme man nie wieder auf die Beine
    if (s.money < 16 && !this.total(s.bags) && !this.total(s.buds) && !Object.values(s.seeds).some((n) => n > 0) && !s.pots.some((p) => p.strain) && !Object.values(s.beds || {}).some((p) => p?.strain)) { s.seeds.hof = 3; s.baggies = Math.max(s.baggies, 8); this.emit('help', {}); }
    this.emit('day', { day: s.day, biz, turfInc, guardWage: gw, hot: s.hot, event: s.event, ...this.td, money: s.money, contacts: PEOPLE.filter((p) => s.cust[p.id].known).length });
    s.today = { earn: 0, spent: 0, deals: 0 };
  }
  miss(o, quiet) {
    const c = this.s.cust[o.who];
    c.rel = clamp(c.rel + (o.big ? BAL.big.relMiss : BAL.relMiss), 0, 100);
    if (!quiet) this.s.orders.splice(this.s.orders.indexOf(o), 1);
    this.msg(o.who, 'Wo warst du? Ich hab ewig gewartet …');
  }

  // ---------- Team ----------
  // ---------- Lehrling ----------
  get palLv() { const x = this.s.pal?.xp || 0; let i = 0; PAL.lv.forEach((l, k) => { if (x >= l.xp) i = k; }); return i; }
  // ---------- Reviere ----------
  turfOf(who) { const q = PEOPLE.find((p) => p.id === who) || {}; return q.north ? 'north' : q.fair ? 'fair' : q.isle ? 'isle' : q.beach ? 'beach' : q.west ? 'west' : q.harbor ? 'harbor' : q.park ? 'park' : 'street'; }
  owns(id) { return this.s.gang.own[id]; }
  guardCost(id) { return GANG.guard * ((this.owns(id)?.g || 0) + 1); }
  turfWhy(id) { const s = this.s, T = TURFS.find((t) => t.id === id); if (this.owns(id)) return 'Gehört dir schon'; if (this.rank < GANG.rank) return `Ab Rang ${GANG.rank}`; if (id === 'harbor' && s.turf < 100) return 'Erst die Hafenbande vertreiben'; if (s.money < T.cost) return 'Zu teuer'; return ''; }
  claim(id) { const s = this.s, T = TURFS.find((t) => t.id === id); if (!T || this.turfWhy(id)) return false; s.money -= T.cost; this.td.spent += T.cost; s.gang.own[id] = { g: 0, gear: 0 }; this.emit('gang', { claim: id }); return true; }
  hireGuard(id) { const s = this.s, o = this.owns(id), c = this.guardCost(id); if (!o || o.g >= GANG.maxGuards || s.money < c) return false; s.money -= c; this.td.spent += c; o.g++; this.emit('gang', { guard: id, who: this.members(id).at(-1).n }); return true; }
  armTurf(id) { const s = this.s, o = this.owns(id), G = o && GEAR[o.gear + 1]; if (!G || s.money < G.cost) return false; s.money -= G.cost; this.td.spent += G.cost; o.gear++; this.emit('gang', { arm: id }); return true; }
  turfHere(id) { const T = TURFS.find((t) => t.id === id); return Math.hypot(this.p.x - T.at[0], this.p.z - T.at[1]) < GANG.hereR; }
  // Aufpasser mit Namen und Erfahrung: `o.m` wird an die Anzahl `o.g` angeglichen (bei Verlust geht der Unerfahrenste)
  members(id) { const o = this.owns(id), g = this.s.gang; if (!o) return []; o.m ||= [];
    while (o.m.length < o.g) { g.n = (g.n || 0) + 1; o.m.push({ n: GANG.names[(g.n - 1) % GANG.names.length], xp: 0 }); }
    while (o.m.length > o.g) o.m.splice(o.m.reduce((b, m, i) => (m.xp < o.m[b].xp ? i : b), 0), 1);
    return o.m; }
  mLv(m) { return Math.min(GANG.maxLv, 1 + Math.floor(m.xp / GANG.lvXp)); }
  turfPower(id) { const o = this.owns(id); return o ? this.members(id).reduce((n, m) => n + GEAR[o.gear].pw + this.mLv(m) - 1, 0) + (o.g ? SPECS[o.spec]?.pw || 0 : 0) : 0; }
  setSpec(id, k) { const s = this.s, o = this.owns(id); if (!o || !SPECS[k] || o.spec === k || s.money < GANG.specCost) return false; s.money -= GANG.specCost; this.td.spent += GANG.specCost; o.spec = k; this.emit('gang', { spec: id, k }); return true; }
  // Gegenangriff: die Crew eines Viertels zieht los (einmal am Tag), ist `GANG.strikeT` s weg und bringt Beute mit
  get hideout() { const n = this.s.gang.hq || 0, H = HIDEOUTS[Math.min(n, HIDEOUTS.length - 1)]; return { ...H, loot: Math.round(H.loot * (n >= HIDEOUTS.length ? GANG.again : 1)), again: n >= HIDEOUTS.length }; }
  strikeWhy(id) { const g = this.s.gang, o = this.owns(id); if (!o || !o.g) return 'Keine Aufpasser'; if (g.strike) return 'Crew ist schon unterwegs'; if (g.raid) return 'Erst den Angriff abwehren'; if (g.strikeDay === this.s.day) return 'Heute schon zugeschlagen'; if (this.turfPower(id) < this.hideout.pw) return `Zu schwach (${this.turfPower(id)}/${this.hideout.pw})`; return ''; }
  strike(id) { const g = this.s.gang; if (this.strikeWhy(id)) return false; const H = this.hideout; g.strike = { id, t: GANG.strikeT, loot: H.loot, name: H.name }; g.strikeDay = this.s.day; this.emit('gang', { go: id, name: H.name }); return true; }
  defense(id) { const o = this.owns(id); return o ? this.turfPower(id) + (this.turfHere(id) ? GANG.here : 0) + (this.s.gang.raid?.id === id ? this.s.gang.raid.hits || 0 : 0) : 0; }
  get turfIncome() { return Math.round(TURFS.reduce((n, t) => n + (this.owns(t.id) ? t.inc * (SPECS[this.owns(t.id).spec]?.inc || 1) : 0), 0) * (this.s.gang.beat ? GANG.boss.inc : 1)); }
  // Endkampf: sind alle Verstecke geplündert, kann man den Boss in ein eigenes Viertel locken
  bossWhy(id) { const g = this.s.gang, o = this.owns(id); if (g.beat) return 'Schon besiegt'; if ((g.hq || 0) < HIDEOUTS.length) return 'Erst alle Verstecke plündern'; if (!o || !o.g) return 'Keine Aufpasser'; if (g.raid || g.strike) return 'Gerade nicht'; if (g.bossDay === this.s.day) return 'Morgen wieder'; return ''; }
  callBoss(id) { const g = this.s.gang, B = GANG.boss; if (this.bossWhy(id)) return false; g.bossDay = this.s.day; g.raid = { id, t: B.warn, pw: B.pw, boss: 1 }; this.emit('gang', { raid: id, pw: B.pw, boss: 1 }); return true; }
  get guardWage() { return Object.values(this.s.gang.own).reduce((n, o) => n + o.g * GANG.wage, 0); }
  gangTick(dt) {
    const s = this.s, g = s.gang, ids = Object.keys(g.own);
    if (g.strike) { const k = g.strike; k.t -= dt;
      if (k.t <= 0) { g.strike = null; s.money += k.loot; s.stat.earned += k.loot; this.td.earn += k.loot; g.hq = (g.hq || 0) + 1; this.xp(12); this.raidT = -GANG.calm;
        const up = []; for (const m of this.members(k.id)) { const l = this.mLv(m); m.xp++; if (this.mLv(m) > l) up.push(m.n); }
        this.emit('gang', { back: k.id, loot: k.loot, name: k.name, up }); }
      return; }
    if (g.raid) {
      const r = g.raid; r.t -= dt;
      if (!r.fight && r.t <= GANG.fightT) { r.fight = 1; this.emit('gang', { fight: r.id }); }
      if (r.t <= 0) {
        const o = this.owns(r.id), def = this.defense(r.id), T = TURFS.find((t) => t.id === r.id); g.raid = null;
        if (!o) return;
        if (def >= r.pw) { const loot = r.boss ? GANG.boss.loot : r.pw * GANG.loot; if (r.boss) g.beat = 1; s.money += loot; s.stat.earned += loot; this.td.earn += loot; g.wins = (g.wins || 0) + 1; this.xp(8); const up = []; for (const m of this.members(r.id)) { const l = this.mLv(m); m.xp++; if (this.mLv(m) > l) up.push(m.n); } this.emit('gang', { win: r.id, loot, def, pw: r.pw, up, boss: r.boss }); }
        else if (o.g > 0) { const ms = this.members(r.id), saved = SPECS[o.spec]?.save, who = saved ? '' : ms.reduce((b, m) => (m.xp < b.xp ? m : b), ms[0]).n; if (!saved) o.g--; this.members(r.id); const take = Math.min(s.money, T.inc * 2); s.money -= take; this.td.spent += take; this.emit('gang', { hit: r.id, take, def, pw: r.pw, who }); }
        else { delete g.own[r.id]; this.emit('gang', { lost: r.id, def, pw: r.pw }); }
      }
      return;
    }
    if (!ids.length) return;
    if ((this.raidT = (this.raidT || 0) + dt) < GANG.every * (g.beat ? GANG.boss.slow : 1)) return;
    this.raidT = 0;
    if (this.rng() > GANG.raidP) return;
    const id = ids[Math.floor(this.rng() * ids.length)];
    g.raid = { id, t: GANG.warn, pw: Math.round(1 + ids.length * 0.8 + (g.wins || 0) * 0.7 + this.rng() * 3) };
    this.emit('gang', { raid: id, pw: g.raid.pw });
  }
  // ---------- Späherin ----------
  get scoutLv() { const x = this.s.scout?.xp ?? -1; let i = -1; SCOUT.lv.forEach((l, k) => { if (x >= l.xp) i = k; }); return i; }
  get scoutL() { return SCOUT.lv[this.scoutLv] || {}; }
  scoutJoin() { const s = this.s; if (s.scout || this.rank < SCOUT.rank) return false; s.scout = { xp: 0 }; this.emit('scout', { join: 1 }); return true; }
  scoutXp(n) { const s = this.s; if (!s.scout) return; const a = this.scoutLv; s.scout.xp += n; if (this.scoutLv > a) this.emit('scout', { lvl: this.scoutLv }); }
  palJoin() {
    const s = this.s;
    if (s.pal || s.stat.deals < PAL.after) return false;
    s.pal = { xp: 0, n: 0, tip: 0 }; this.emit('pal', { join: 1 });
    return true;
  }
  palXp(n) { const a = this.palLv; this.s.pal.xp += n; if (this.palLv > a) this.emit('pal', { lvl: this.palLv }); }
  palTip() {
    const s = this.s;
    if (!s.pal || s.pal.tip === s.day || s.money < PAL.tip) return false;
    s.money -= PAL.tip; this.td.spent += PAL.tip; s.pal.tip = s.day; this.palXp(2);
    return true;
  }
  // Wegweiser: der nächste sinnvolle Handgriff mit Ort
  guide() {
    const s = this.s, p = this.p, d = (q) => Math.hypot(q[0] - p.x, q[1] - p.z);
    const near = (l) => l.sort((a, b) => d(a) - d(b))[0];
    const G = (q, text) => ({ x: q[0], z: q[1], text });
    const on = s.orders.filter((o) => o.st === 'on' && this.have(o.strain) >= o.n && o !== this.cw.runner.o && o !== this.cw.pal.o);
    if (on.length) { const o = on.sort((a, b) => d(SPOTS[a.spot]) - d(SPOTS[b.spot]))[0]; return G(SPOTS[o.spot], P[o.who].name + ' wartet'); }
    const pots = [...s.pots.map((q, i) => ({ q, at: POT_POS[i] })), ...s.beds.map((q, k) => ({ q, at: PLOTS[k] }))];
    let l = pots.filter((o) => o.q.strain && o.q.g >= 1); if (l.length) return G(near(l.map((o) => o.at)), 'Ernten');
    if (this.total(s.buds) && s.baggies > 0) return G([TABLE[0] - 0.9, TABLE[1]], 'Abpacken');
    l = pots.filter((o) => o.q.strain && o.q.pest); if (l.length) return G(near(l.map((o) => o.at)), 'Schädlinge');
    l = pots.filter((o) => o.q.strain && o.q.g < 1 && o.q.water < 0.4);
    if (l.length) return s.can > 0 ? G(near(l.map((o) => o.at)), 'Gießen') : G(near([[SINK[0], SINK[1] + 0.9], ...(s.ups.garden ? [[GARDEN.barrel[0], GARDEN.barrel[1] - 0.8]] : [])]), 'Kanne füllen');
    l = pots.filter((o) => !o.q.strain); if (l.length && Object.values(s.seeds).some((n) => n > 0)) return G(near(l.map((o) => o.at)), 'Pflanzen');
    if (s.t >= 22.5 * 60) return G([BED[0] + 1.2, BED[1]], 'Schlafen');
    if (this.total(s.bags) && !s.orders.length) { const w = this.walkers.filter((w) => !s.cust[w.id].known && s.cust[w.id].tried !== s.day); if (w.length) return G(near(w.map((w) => [w.x, w.z])), 'Probe anbieten'); }
    return null;
  }
  pot(i) { return i >= 100 ? this.s.beds[i - 100] : this.s.pots[i]; }
  initBeds() { const s = this.s; if (s.ups.garden) while (s.beds.length < PLOTS.length) s.beds.push({ strain: null, g: 0, water: 0, care: 1 }); }
  canHire(k) {
    const c = CREW[k], s = this.s;
    if (s.crew[k]) return 'Im Team';
    if (this.rank < c.rank) return 'Ab Rang ' + c.rank;
    if (c.need && !s.ups[c.need]) return 'Erst Mischtisch kaufen';
    if (s.money < c.hire) return 'Zu teuer';
    return '';
  }
  // Mischerin: was als Nächstes gemischt wird → [Sorte, Aroma] oder null
  mixJob() {
    const s = this.s, can = (m) => MIX[m] && MIX[m].rank <= this.rank && (s.ing[m] > 0 || s.money >= MIX[m].pack + BAL.mixerKeep);
    const loose = (k) => s.buds[k] && s.buds[k].n > 0, stock = (k) => ((s.buds[k] && s.buds[k].n) || 0) + ((s.bags[k] && s.bags[k].n) || 0);
    for (const o of s.orders) { const m = P[o.who] && P[o.who].mix; if (m && can(m) && loose(o.strain) && stock(o.strain + '+' + m) < o.n) return [o.strain, m]; }
    for (const p of PEOPLE) if (p.mix && s.cust[p.id].known && can(p.mix) && loose(p.like) && stock(p.like + '+' + p.mix) < BAL.mixerStock) return [p.like, p.mix];
    if (s.mixAll) { const k = Object.keys(s.buds).find((x) => !x.includes('+') && loose(x)), m = Object.keys(MIX).filter(can).sort((a, b) => MIX[b].mul - MIX[a].mul)[0]; if (k && m) return [k, m]; }
    return null;
  }
  hire(k) {
    if (!CREW[k] || this.canHire(k)) return false;
    this.s.money -= CREW[k].hire; this.td.spent += CREW[k].hire; this.s.crew[k] = 1;
    this.emit('hire', { k });
    return true;
  }
  fire(k) { if (!this.s.crew[k]) return false; delete this.s.crew[k]; return true; }
  copSees(c, x, z) {
    const C = BAL.cop, dx = x - c.x, dz = z - c.z;
    let a = Math.atan2(dx, dz) - c.dir; a = Math.atan2(Math.sin(a), Math.cos(a));
    return c.cool <= 0 && Math.hypot(dx, dz) < C.range && Math.abs(a) < C.half;
  }
  walkTo(m, x, z, sp, dt) {
    const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz);
    m.moving = d > 0.12;
    if (!m.moving) return true;
    const k = Math.min(d, sp * dt) / d;
    m.x += dx * k; m.z += dz * k; m.dir = Math.atan2(dx, dz);
    return false;
  }
  // ---------- Wegfindung fürs Team: Raster aus free(), A*, danach begradigt ----------
  navGrid() {
    const s = this.s, key = `${s.pots.length}|${!!s.ups.room2}|${!!s.ups.garden}|${!!s.ups.mixer}`;
    if (this.nav?.key === key) return this.nav;
    const C = 0.3, X0 = -76, Z0 = -23, W = 417, H = 254, ok = new Uint8Array(W * H), m = 0.12;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = X0 + (i + 0.5) * C, z = Z0 + (j + 0.5) * C;
      ok[j * W + i] = this.free(x, z) && this.free(x - m, z) && this.free(x + m, z) && this.free(x, z - m) && this.free(x, z + m) ? 1 : 0;
    }
    return (this.nav = { key, C, X0, Z0, W, H, ok, g: new Float64Array(W * H), par: new Int32Array(W * H), st: new Uint32Array(W * H), n: 0 });
  }
  navCell(x, z) {
    const N = this.navGrid(), ci = clamp(Math.floor((x - N.X0) / N.C), 0, N.W - 1), cj = clamp(Math.floor((z - N.Z0) / N.C), 0, N.H - 1);
    if (N.ok[cj * N.W + ci]) return cj * N.W + ci;
    for (let r = 1; r < 9; r++) { let best = -1, bd = 1e9; for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { if (i < 0 || j < 0 || i >= N.W || j >= N.H || !N.ok[j * N.W + i]) continue; const d = Math.hypot(N.X0 + (i + 0.5) * N.C - x, N.Z0 + (j + 0.5) * N.C - z); if (d < bd) { bd = d; best = j * N.W + i; } } if (best >= 0) return best; }
    return -1;
  }
  clear(x0, z0, x1, z1) {
    const N = this.navGrid(), d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / 0.14));
    for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n, i = Math.floor((x - N.X0) / N.C), j = Math.floor((z - N.Z0) / N.C); if (i < 0 || j < 0 || i >= N.W || j >= N.H || !N.ok[j * N.W + i]) return false; }
    return true;
  }
  route(x0, z0, x1, z1) {
    const N = this.navGrid(), a = this.navCell(x0, z0), b = this.navCell(x1, z1), { W, H, ok, g, par, st } = N;
    if (a < 0 || b < 0) return null;
    if (a === b) return [];
    const id = ++N.n, bi = b % W, bj = (b - bi) / W, hf = [], hi = [];
    const h = (c) => { const dx = Math.abs(c % W - bi), dz = Math.abs(Math.floor(c / W) - bj); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    const push = (fv, c) => { let k = hf.length; hf.push(fv); hi.push(c); while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= fv) break; hf[k] = hf[p]; hi[k] = hi[p]; k = p; } hf[k] = fv; hi[k] = c; };
    const pop = () => { const top = hi[0], fv = hf.pop(), c = hi.pop(), n = hf.length; if (n) { let k = 0; for (;;) { let q = 2 * k + 1; if (q >= n) break; if (q + 1 < n && hf[q + 1] < hf[q]) q++; if (hf[q] >= fv) break; hf[k] = hf[q]; hi[k] = hi[q]; k = q; } hf[k] = fv; hi[k] = c; } return top; };
    st[a] = id; g[a] = 0; par[a] = -1; push(h(a), a);
    let found = false, guard = 0;
    while (hf.length && guard++ < 600000) {
      const c = pop(); if (c === b) { found = true; break; }
      const ci = c % W, cj = (c - ci) / W, gc = g[c];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= W || j >= H) continue;
        const q = j * W + i; if (!ok[q] || (di && dj && (!ok[cj * W + i] || !ok[j * W + ci]))) continue;
        const ng = gc + (di && dj ? 1.414 : 1); if (st[q] === id && g[q] <= ng) continue;
        st[q] = id; g[q] = ng; par[q] = c; push(ng + h(q), q);
      }
    }
    if (!found) return null;
    const pts = []; for (let c = b; c !== a; c = par[c]) pts.push([N.X0 + (c % W + 0.5) * N.C, N.Z0 + (Math.floor(c / W) + 0.5) * N.C]); pts.reverse();
    // begradigen: immer den fernsten Punkt mit freier Sicht nehmen
    const out = []; let ax = x0, az = z0, k = 0; if (!this.clear(ax, az, pts[0][0], pts[0][1])) { ax = pts[0][0]; az = pts[0][1]; out.push(pts[0]); }
    while (k < pts.length - 1) { let far = k + 1; for (let q = Math.min(pts.length - 1, k + 60); q > k + 1; q--) if (this.clear(ax, az, pts[q][0], pts[q][1])) { far = q; break; } out.push(pts[far]); ax = pts[far][0]; az = pts[far][1]; k = far; }
    if (!out.length) out.push(pts[pts.length - 1]);
    return out;
  }
  // läuft um Hindernisse herum zum Ziel; true = angekommen
  go(m, x, z, sp, dt) {
    if (Math.hypot(x - m.x, z - m.z) < 0.13) { m.path = null; m.moving = false; return true; }
    m.pcd = (m.pcd || 0) - dt;
    if (!m.path || (Math.hypot(x - m.px, z - m.pz) > 0.7 && m.pcd <= 0)) {
      m.path = this.clear(m.x, m.z, x, z) ? [] : this.route(m.x, m.z, x, z) || []; m.px = x; m.pz = z; m.pcd = 0.5;
    }
    let left = sp * dt;
    while (m.path.length && left > 0) {
      const w = m.path[0], d = Math.hypot(w[0] - m.x, w[1] - m.z);
      if (d <= left + 0.05) { if (d > 0.001) m.dir = Math.atan2(w[0] - m.x, w[1] - m.z); m.x = w[0]; m.z = w[1]; left -= d; m.path.shift(); }
      else { m.x += (w[0] - m.x) / d * left; m.z += (w[1] - m.z) / d * left; m.dir = Math.atan2(w[0] - m.x, w[1] - m.z); left = 0; }
    }
    if (left <= 0) { m.moving = true; return false; }
    const done = this.walkTo(m, x, z, left / dt, dt); if (done) m.path = null;
    return done;
  }
  crewTick(dt) {
    const s = this.s, cw = this.cw;
    if (s.crew.gardener) {
      const g = cw.gardener, lv = this.crewLv('gardener'), sp = lv >= 1 ? 3.4 : 2.4, plan = this.planNow();
      const jobOf = (p) => !p ? null : p.strain && p.g >= 1 ? (lv >= 1 ? 'harvest' : null) : p.strain ? (p.pest ? 'pest' : p.water < 0.5 ? 'water' : lv >= 1 && !p.fert && p.g < 0.6 && this.fertSel() ? 'fert' : null)
        : lv >= 2 && plan && (s.seeds[plan] > 0 || s.money >= STRAINS[plan].seed) ? 'plant' : null;
      if (lv >= 2 && !this.fertSel() && s.money >= 150 && this.rank >= 2) { s.money -= 15; this.td.spent += 15; this.tm('buy', 15); s.fert = (s.fert || 0) + 5; }
      if (g.tg < 0 || jobOf(this.pot(g.tg)) !== g.job) {
        g.tg = -1; g.job = null; let best = 99; const out = g.z > 6;
        // erst alles dort erledigen, wo sie gerade ist – dann wechselt sie zwischen Haus und Garten
        const see = (p, i) => { const j = jobOf(p); if (!j) return; const v = (j === 'harvest' ? -3 : j === 'pest' ? -2 : j === 'plant' ? -1 : j === 'fert' ? 0.6 : p.water) + ((i >= 100) !== out ? 10 : 0); if (v < best) { best = v; g.tg = i; g.job = j; } };
        s.pots.forEach(see); s.beds.forEach((p, k) => see(p, 100 + k));
      }
      if (g.tg < 0) { g.moving = false; g.t = 0; }
      else {
        const bed = g.tg >= 100, at = potPos(g.tg), there = this.go(g, at[0], at[1] + (bed ? -0.95 : 0.85), sp * (g.z > 0.3 || bed ? 1.5 : 1), dt);
        if (there) {
          g.dir = bed ? 0 : Math.PI;
          if ((g.t += dt) > { water: 0.7, pest: 1.6, harvest: 1.2, plant: 1, fert: 0.8 }[g.job] / (lv >= 1 ? 2 : 1)) {
            g.t = 0; const q = this.pot(g.tg);
            if (g.job === 'pest') q.pest = false;
            else if (g.job === 'water') q.water = Math.min(1, q.water + BAL.waterPer);
            else if (g.job === 'harvest') this.reap(g.tg, true);
            else if (g.job === 'fert') { const f = this.fertSel(); if (f && !q.fert) { s[f]--; q.fert = f; } }
            else if (g.job === 'plant') {
              if (!(s.seeds[plan] > 0)) { s.money -= STRAINS[plan].seed; this.td.spent += STRAINS[plan].seed; this.tm('buy', STRAINS[plan].seed); s.seeds[plan] = (s.seeds[plan] || 0) + 1; }
              s.seeds[plan]--; Object.assign(q, { strain: plan, g: 0, water: 0, care: 1, fert: false, pest: false }); s.stat.planted++;
            }
            this.tm(g.job === 'harvest' ? 'reap' : g.job === 'plant' ? 'plant' : 'care'); g.tg = -1; g.job = null; this.crewXp('gardener');
          }
        }
      }
    }
    const mj = s.crew.mixer && s.ups.mixer ? this.mixJob() : null;
    if (s.crew.mixer) {
      const k = cw.mixer; k.busy = !!mj;
      if (mj && (k.t += dt) > BAL.mixerEvery) {
        const [key, m] = mj; k.t = 0;
        if (!(s.ing[m] > 0)) { s.money -= MIX[m].pack; this.td.spent += MIX[m].pack; this.tm('buy', MIX[m].pack); s.ing[m] = 5; }
        s.buds[key].n--; s.ing[m]--; this.addStock(s.buds, key + '+' + m, 1, s.buds[key].q); s.stat.mixed++; this.tm('mix');
      }
    }
    if (s.crew.packer) {
      const k = cw.packer, keys = Object.keys(s.buds).sort((a, b) => b.length - a.length).filter((x) => s.buds[x].n > 0 && !(mj && x === mj[0]));
      // packt zuerst, was für offene Bestellungen fehlt
      const want = s.orders.find((o) => this.have(o.strain) < s.orders.filter((x) => x.strain === o.strain).reduce((n, x) => n + x.n, 0) && keys.some((x) => x.split('+')[0] === o.strain));
      const key = want ? keys.find((x) => x.split('+')[0] === want.strain) : keys[0];
      const L = TEAM.packer[this.crewLv('packer')];
      if (key && s.baggies <= 0 && s.money >= 6) { s.money -= 6; this.td.spent += 6; this.tm('buy', 6); s.baggies += 10; }
      k.busy = !!key && s.baggies > 0; k.belt = !!L.belt;
      if (k.busy && (k.t += dt) > L.every) { k.t = 0; s.buds[key].n--; s.baggies--; this.addStock(s.bags, key, 1, Math.min(1, s.buds[key].q + (L.q || 0))); s.stat.packed++; k.n = (k.n || 0) + 1; this.tm('pack'); this.crewXp('packer'); }
    }
    if (s.crew.runner && !this.night) {
      const r = cw.runner;
      if (r.o && (!s.orders.includes(r.o) || this.have(r.o.strain) < r.o.n)) r.o = null;
      if (!r.o) r.o = s.orders.find((o) => o.st === 'on' && o !== cw.pal.o && this.have(o.strain) >= o.n) || null;
      if (!r.o) this.go(r, 1.6, 1.0, 3, dt);
      else if (this.go(r, SPOTS[r.o.spot][0] + 0.7, SPOTS[r.o.spot][1] + 0.3, 3, dt)) {
        const o = r.o; r.o = null;
        if (this.cops.some((c) => this.copSees(c, r.x, r.z))) {
          let left = o.n;
          for (const k in s.bags) if (k.split('+')[0] === o.strain) { const n = Math.min(left, s.bags[k].n); s.bags[k].n -= n; left -= n; }
          s.orders.splice(s.orders.indexOf(o), 1); r.x = 1.6; r.z = 1.0;
          this.emit('no', { text: `Nico wurde kontrolliert – ${o.n} Tütchen weg.` });
        } else this.deal(o, true);
      }
    }
    if (s.pal && !this.night) {
      const r = cw.pal, L = PAL.lv[this.palLv];
      if (r.o && (!s.orders.includes(r.o) || this.have(r.o.strain) < r.o.n)) r.o = null;
      const pl = s.pal, open = (st) => s.orders.filter((o) => o.st === 'on' && o.strain === st).reduce((n, o) => n + o.n, 0);
      if (!r.o) {
        r.o = s.orders.find((o) => o.st === 'on' && o !== cw.runner.o && this.have(o.strain) >= o.n) || null;
        // nimmt neue Anfragen selbst an, wenn die Ware dafür reicht
        if (!r.o && pl.auto !== false) { const f = s.orders.find((o) => o.st === 'offer' && this.have(o.strain) - open(o.strain) >= o.n); if (f && this.accept(f.id)) r.o = f; }
      }
      // Stammkunden melden sich von selbst bei Mo, solange Ware da ist
      if (!r.o && pl.auto !== false && s.t >= BAL.orderHours[0] && s.t < BAL.orderHours[1] && (r.abo = (r.abo || 0) + dt) > BAL.palAbo) {
        r.abo = 0; const regs = PEOPLE.filter((p) => (s.cust[p.id].mo || 0) >= BAL.palRegular && !s.orders.some((o) => o.who === p.id));
        if (regs.length && this.total(s.bags) >= 3) this.newOrder(regs[Math.floor(this.rng() * regs.length)].id);
      }
      if (r.o) r.w = null;
      else if (pl.samp !== false) {
        const res = s.orders.reduce((n, o) => n + (o.st === 'on' ? o.n : 0), 0);
        if (r.w && (!this.walkers.includes(r.w) || s.cust[r.w.id].tried === s.day)) r.w = null;
        r.cd = Math.max(0, (r.cd || 0) - dt);
        if (this.total(s.bags) - res < 1 || r.cd > 0) r.w = null;
        else if (!r.w) { let bd = 1e9; for (const w of this.walkers) if (s.cust[w.id].tried !== s.day) { const d = Math.hypot(w.x - r.x, w.z - r.z); if (d < bd) { bd = d; r.w = w; } } r.t = 0; }
      } else r.w = null;
      r.st = r.o ? `bringt ${r.o.n}× zu ${P[r.o.who].name}` : r.w ? `bietet ${P[r.w.id].name} eine Probe an` : 'wartet vor deiner Tür';
      if (r.w) {
        const w = r.w, d = Math.hypot(w.x - r.x, w.z - r.z);
        if (d < 1.1) {
          r.moving = false; r.dir = Math.atan2(w.x - r.x, w.z - r.z); w.stop = Math.max(w.stop > 0 ? w.stop : 0, 0.5);
          if ((r.t += dt) > 1.4) {
            r.w = null; r.t = 0; r.cd = BAL.palSampleEvery;
            if (this.cops.some((c) => this.copSees(c, r.x, r.z)) && this.rng() >= L.dodge) { s.cust[w.id].tried = s.day; this.emit('pal', { txt: `${PAL.name} musste abbrechen – Streife in der Nähe.` }); }
            else if (this.sample(w, true)) { this.palXp(1); this.tm('moC'); }
          }
        } else { if (d < 2.6) w.stop = Math.max(w.stop > 0 ? w.stop : 0, 0.5); this.go(r, w.x + (r.x < w.x ? -0.8 : 0.8), w.z + 0.2, L.speed, dt); }
      } else if (!r.o) this.go(r, 2.6, 1.3, L.speed, dt);
      else if (this.go(r, SPOTS[r.o.spot][0] - 0.7, SPOTS[r.o.spot][1] + 0.35, L.speed, dt)) {
        const o = r.o; r.o = null; s.pal.n++;
        if (this.cops.some((c) => this.copSees(c, r.x, r.z)) && this.rng() >= L.dodge) {
          let left = o.n;
          for (const k in s.bags) if (k.split('+')[0] === o.strain) { const n = Math.min(left, s.bags[k].n); s.bags[k].n -= n; left -= n; }
          s.orders.splice(s.orders.indexOf(o), 1); r.x = 2.6; r.z = 1.3;
          this.emit('no', { text: `${PAL.name} wurde kontrolliert – ${o.n} Tütchen weg.` });
        } else { const c = s.cust[o.who]; this.deal(o, 'pal'); this.palXp(1); c.mo = (c.mo || 0) + 1; if (c.mo === BAL.palRegular) this.emit('pal', { txt: `${P[o.who].name} ist jetzt Stammkunde bei ${PAL.name} – bestellt öfter.` }); }
      }
    }
  }

  // ---------- Handy-Befehle ----------
  accept(id) {
    const s = this.s, o = s.orders.find((o) => o.id === id && o.st === 'offer');
    if (!o) return false;
    const used = s.orders.filter((x) => x.st === 'on').map((x) => x.spot);
    let freeSpots = SPOTS.map((_, i) => i).filter((i) => !used.includes(i));
    const zone = (i) => (i >= NORTH_SPOT ? 7 : i >= FAIR_SPOT ? 6 : i >= ISLE_SPOT ? 5 : i >= BEACH_SPOT ? 4 : i >= WEST_SPOT ? 3 : i >= HARBOR_SPOT ? 2 : i >= PARK_SPOT ? 1 : 0), mine = P[o.who].north ? 7 : P[o.who].fair ? 6 : P[o.who].isle ? 5 : P[o.who].beach ? 4 : P[o.who].west ? 3 : P[o.who].harbor ? 2 : P[o.who].park ? 1 : 0;
    const pk = freeSpots.filter((i) => zone(i) === mine);
    if (pk.length) freeSpots = pk;
    o.spot = freeSpots[Math.floor(this.rng() * freeSpots.length)];
    o.st = 'on'; o.until = this.abs + (o.big ? BAL.big.time : BAL.deadline);
    this.emit('accept', { who: o.who });
    return true;
  }
  haggleP(o) { return Math.min(0.92, 0.3 + this.s.cust[o.who].rel / 140); }
  haggle(id) {
    const s = this.s, o = s.orders.find((o) => o.id === id && o.st === 'offer' && !o.hag);
    if (!o) return null;
    if (this.rng() < this.haggleP(o)) { o.hag = 1; o.pay = Math.round(o.pay * BAL.haggle); this.emit('haggle', { ok: true, who: o.who, pay: o.pay }); return true; }
    s.orders.splice(s.orders.indexOf(o), 1); this.addRel(o.who, -3);
    this.msg(o.who, 'So viel? Nee, dann lass mal.'); this.emit('haggle', { ok: false, who: o.who });
    return false;
  }
  decline(id) {
    const s = this.s, i = s.orders.findIndex((o) => o.id === id && o.st === 'offer');
    if (i < 0) return false;
    s.orders.splice(i, 1); return true;
  }
  price(it) { return Math.max(1, Math.round(this.price0(it) * (1 - Math.min(0.3, this.perk('discount')) - this.evf('discount', 0)))); }
  price0(it) { return it.kind === 'pot' ? 300 + 120 * (this.s.pots.length - 6) : it.kind === 'seed' ? STRAINS[it.strain].seed : it.kind === 'ing' ? MIX[it.mix].pack : it.price; }
  get bizIncome() { return SHOP.reduce((n, it) => n + (it.kind === 'biz' && this.s.ups[it.id] ? it.income : 0), 0); }
  // v5.1 Serie: mehrere eigene Übergaben kurz hintereinander geben einen Bonus (die Oberfläche meldet jede eigene Übergabe)
  streak(pay) {
    const s = this.s, now = s.day * 1440 + (s.t % 1440), k = this.stk ||= { n: 0, t: -1e9 }, B = BAL.streak;
    k.n = now >= k.t && now - k.t <= B.win ? k.n + 1 : 1; k.t = now;
    const bonus = Math.round(pay * Math.min(B.max, (k.n - 1) * B.per));
    if (bonus > 0) { s.money += bonus; s.stat.earned += bonus; this.td.earn += bonus; }
    return { n: k.n, bonus };
  }
  canBuy(it) {
    const s = this.s, rk = it.kind === 'seed' ? STRAINS[it.strain].rank : it.kind === 'ing' ? MIX[it.mix].rank : it.rank;
    if (it.kind === 'ing' && !s.ups.mixer) return 'Erst Mischtisch';
    if (this.rank < rk) return 'Ab Rang ' + rk;
    if ((it.kind === 'up' || it.kind === 'biz') && s.ups[it.id]) return 'Gekauft';
    if (it.kind === 'pot' && s.pots.length >= POT_POS.length) return 'Voll';
    if (it.need && !s.ups[it.need]) return 'Erst ' + SHOP.find((x) => x.id === it.need).name;
    if (s.money < this.price(it)) return 'Zu teuer';
    return '';
  }
  buy(id) {
    const s = this.s, it = this.shop.find((x) => x.id === id);
    if (!it || this.canBuy(it)) return false;
    s.money -= this.price(it); this.td.spent += this.price(it);
    if (it.kind === 'seed') s.seeds[it.strain] = (s.seeds[it.strain] || 0) + it.n;
    if (it.kind === 'pot') s.pots.push({ strain: null, g: 0, water: 0, care: 1 });
    if (it.kind === 'ing') s.ing[it.mix] = (s.ing[it.mix] || 0) + it.n;
    if (it.give) for (const k in it.give) s[k] += it.give[k];
    if (it.kind === 'biz') s.ups[it.id] = 1;
    if (it.kind === 'up') {
      s.ups[it.id] = 1;
      while (it.pots && s.pots.length < it.pots) s.pots.push({ strain: null, g: 0, water: 0, care: 1 });
      if (it.id === 'can2') s.can = this.canMax;
      this.initBeds();
    }
    this.unstick();
    this.emit('buy', { id });
    return true;
  }

  // ---------- Zeit ----------
  grow(dt, night) {
    const s = this.s, sp = (s.ups.lamp ? 1.3 : 1) * (1 + this.perk('grow')), dr = BAL.drain * (s.ups.drip ? 0.5 : 1) * this.evf('drain');
    const O = BAL.out, rain = s.event === 'regen', spO = (night || s.t < 6 * 60 || s.t > 21 * 60 ? O.night : O.day) * (1 + this.perk('grow'));
    const all = s.beds.length ? [...s.pots, ...s.beds] : s.pots;
    for (let j = 0; j < all.length; j++) {
      const pot = all[j], out = j >= s.pots.length;
      if (out && rain) pot.water = 1;
      if (!pot.strain) continue;
      if (pot.g < 1) {
        const F = FERTS[pot.fert === true ? 'fert' : pot.fert] || {};
        if (pot.water > 0) pot.g = Math.min(1, pot.g + dt * (out ? spO : sp) * (F.grow || 1) / STRAINS[pot.strain].grow);
        if (pot.water < BAL.dryAt) pot.care = Math.max(0, pot.care - dt * 0.004);
        if (pot.pest) pot.care = Math.max(0, pot.care - dt * BAL.pestDmg);
        else if (!night && !F.nopest && s.stat.harvested > 1 && pot.g > 0.15 && this.rng() < dt / BAL.pestEvery * (out ? O.pest : 1) * (s.ups.net ? 0.5 : 1)) { pot.pest = true; this.emit('pest', {}); }
        if (pot.g >= 1) this.emit('ripe', {});
      }
      pot.water = Math.max(0, pot.water - (out ? (rain ? 0 : BAL.drain * O.drain * this.evf('drain')) : dr) * dt);
    }
  }
  newOrder(force, big) {
    const s = this.s;
    if (!big && s.orders.filter((o) => !o.big).length >= 3 + this.perk('slots')) return;
    const open = s.orders.map((o) => o.who);
    const pool = PEOPLE.filter((p) => s.cust[p.id].known && !open.includes(p.id));
    if (!pool.length) return;
    const p = force ? P[force] : pool[Math.floor(this.rng() * pool.length)];
    if (open.includes(p.id)) return;
    let like = STRAINS[p.like].rank <= this.rank && s.seen[p.like] ? p.like : 'hof';
    { const own = s.breeds.filter((b) => s.seen[b.k]); if (own.length && this.rng() < BAL.ownOrder) like = own[Math.floor(this.rng() * own.length)].k; }
    const c = s.cust[p.id], [a, b] = p.size;
    const B = BAL.big, night = s.t >= BAL.nightFrom;
    const n = big ? B.n[0] + Math.floor(this.rng() * (B.n[1] - B.n[0] + 1)) : Math.min(a + Math.floor(this.rng() * (b - a + 1) * (0.5 + c.rel / 100)), b);
    const pay = Math.round(n * STRAINS[like].price * p.pay * (1 + c.rel / 250) * this.evf('pay') * this.demand(like) * (big ? B.pay : night ? BAL.nightPay : 1));
    s.orders.push({ id: s.oid++, who: p.id, strain: like, n, pay, st: 'offer', until: this.abs + (big ? 240 : 90), spot: 0, big: !!big, night: night && !big });
    this.msg(p.id, big ? `Großauftrag: Ich brauche ${n}× ${STRAINS[like].name} für eine Feier. ${pay} € – du hast einen ganzen Tag Zeit.`
      : `Hast du ${n}× ${STRAINS[like].name} für mich? Ich zahl ${pay} €${night ? ' – Nachtzuschlag inklusive' : ''}.`);
  }
  tick(dt) {
    const s = this.s;
    if (this.busy) {
      this.busy.t += dt;
      if (this.busy.t >= this.busy.dur) { const b = this.busy; this.busy = null; this.finish(b); }
    }
    s.t += dt * BAL.minPerSec;
    this.police(dt);
    this.crewTick(dt);
    this.thugTick(dt);
    this.gangTick(dt);
    if ((this.questT += dt) > 0.5) { this.questT = 0; if (s.stat.deals) this.questCheck(); if (!s.pal && !s.palAsk && s.stat.deals >= PAL.after) { s.palAsk = 1; this.emit('pal', { ask: 1 }); } if (!s.scout && !s.scoutAsk && this.rank >= SCOUT.rank) { s.scoutAsk = 1; this.emit('scout', { ask: 1 }); } }
    this.grow(dt);
    const carry = this.total(s.bags) > 0;
    for (const w of this.walkers) {
      // Neugierig: Unbekannte bleiben stehen, wenn du mit Ware in der Nähe bist
      if (carry && !this.chase && !s.cust[w.id].known && s.cust[w.id].tried !== s.day && Math.hypot(this.p.x - w.x, this.p.z - w.z) < 2.8) w.stop = Math.max(w.stop > 0 ? w.stop : 0, 0.6);
      if (w.stop > 0) { w.stop -= dt; continue; }
      w.x += w.v * dt;
      if (w.x > w.b && w.v > 0 || w.x < w.a && w.v < 0) w.v = -w.v;
    }
    // Anfragen
    const inHours = s.t >= BAL.orderHours[0] && s.t < BAL.orderHours[1];
    if (s.stat.packed > 0 && inHours) {
      if (s.stat.deals === 0 && !s.orders.length) this.newOrder('benno');
      if ((s.bigDay || 0) < s.day && s.t > 10 * 60 && this.rank >= BAL.big.rank) {
        s.bigDay = s.day;
        const best = PEOPLE.filter((p) => s.cust[p.id].known && !s.orders.some((o) => o.who === p.id)).sort((a, b) => s.cust[b.id].rel - s.cust[a.id].rel)[0];
        if (best && this.rng() < BAL.big.chance) this.newOrder(best.id, true);
      }
      this.orderT -= dt;
      if (this.orderT <= 0) {
        this.orderT = (BAL.orderEvery[0] + this.rng() * (BAL.orderEvery[1] - BAL.orderEvery[0])) * this.evf('order');
        this.newOrder();
      }
    }
    for (let i = s.orders.length - 1; i >= 0; i--) {
      const o = s.orders[i];
      if (this.abs < o.until) continue;
      if (o.st === 'on') this.miss(o); else s.orders.splice(i, 1);
    }
    if (s.t >= BAL.dayEnd && !this.busy) { this.emit('no', { text: 'Du bist zu müde und schläfst ein …' }); this.sleep(); }
    s.px = this.p.x; s.pz = this.p.z;
  }

  goal() {
    const s = this.s, st = s.stat;
    if (this.chase) return 'Polizei! Lauf nach Hause oder häng sie ab';
    if (this.rob) return 'Die Hafenbande will deine Ware – raus aus dem Hafen!';
    if (!st.planted) return 'Geh zu einem Topf und pflanze einen Samen';
    if (!st.watered) return 'Gieße die Pflanze';
    if (!st.harvested) return s.pots.some((p) => p.g >= 1) ? 'Ernte die reife Pflanze' : 'Halte die Erde feucht, bis die Pflanze reif ist';
    if (!st.packed) return 'Pack die Ernte am Tisch rechts in Tütchen';
    if (!st.deals) {
      const o = s.orders[0];
      if (!o) return 'Warte auf eine Nachricht (Kunden schreiben 9–24 Uhr)';
      return o.st === 'offer' ? 'Öffne das Handy und nimm Bennos Anfrage an' : 'Bring die Ware zu Benno – folge dem Pfeil';
    }
    const Q = this.quest();
    if (Q) return `${Q.q.text} (${Q.v}/${Q.max})`;
    const nx = RANKS[this.rank];
    return nx ? `Nächster Rang: ${nx.name} (${s.xp}/${nx.xp})` : 'Der Kiez gehört dir!';
  }
}

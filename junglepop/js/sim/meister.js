// Regeln für das Wissen aus dem Meisterkurs der Akademie. Wird in world.js in die Klasse World gemischt, Werte je Affe stehen in js/data/wissen.js.
// w.mal = was es nur einmal oder abgezählt je Partie gibt (wird gespeichert): dM Geschenk vergeben, tag Runde des letzten Tagesangebots, titan, hand, hz Honig, bf Beifang, dazu die Knöpfe aus TRUMPF
// w.rs = Beginn der Runde, w.wachT Morgenwache bis, w.licht Rampenlicht bis, w.lx angebrochene Münze, w.trotz schon ausgelöst
// g.wt = wird wieder getarnt ab Schritt, g.nass = nass bis
import { GELS, tk } from '../config.js';
import { TOWERS, TECHNIK, slotOf } from '../data/towers.js';
import { HEROES, needXp } from '../data/heroes.js';
import { DSCHUNGEL } from '../data/wissen.js';
import { TRUMPF } from '../data/meister.js';
import { klasseOf } from '../data/regeln.js';
import { layers } from '../data/gels.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), DICHT = 100, ALLEIN = 120, KIEL = 6;
// Zusammenhängende Gewässer einer Karte: gleiche Nummer = dasselbe Wasser, 0 = Land. Raster aus Feldern zu 16 Punkten, einmal je Karte gerechnet.
const SEEN = new Map(), Z = 16, gewaesser = M => {
  let G = SEEN.get(M.id); if (G) return G; const w = Math.ceil(M.w / Z), h = Math.ceil(M.h / Z), N = new Uint8Array(w * h), see = i => M.see((i % w + .5) * Z, ((i / w | 0) + .5) * Z) < 0; let n = 0;
  for (let i = 0; i < N.length; i++) { if (N[i] || !see(i)) continue; const L = [i]; N[i] = ++n; while (L.length) { const k = L.pop(), x = k % w; for (const [d, ok] of [[-1, x > 0], [1, x < w - 1], [-w, k >= w], [w, k < w * (h - 1)]]) if (ok && !N[k + d] && see(k + d)) { N[k + d] = n; L.push(k + d); } } }
  G = (x, y) => N[Math.min(h - 1, Math.max(0, y / Z | 0)) * w + Math.min(w - 1, Math.max(0, x / Z | 0))]; SEEN.set(M.id, G); return G;
};

export const meister = {
  // ───── Preise ─────
  // Bauen und Ausbauen: Lieblingsteam. Nur Bauen (c0 fehlt): Offene Türen, Großer Freund
  gunst(type, c0, h) { let k = 1; if (TOWERS[type] && this.hat('h60') && h.some(o => HEROES[o.type].mag === klasseOf(type))) k = .97; if (c0 === undefined) { if (type === 'dorf' && this.hat('f50')) k *= .9; if (type === 'titan' && this.hat('m53') && !this.mal.titan && !this.towers.some(t => t.type === 'titan')) k *= .9; } return k; },
  // Ausbau auf Stufe n: Lehrlingslohn, Sternkarte, Große Pflanzung und Tagesangebot
  stufenpreis(t, n) { const y = t.type; return (n === 3 && (y === 'nuss' || y === 'zwille') && this.hat('d42') ? .85 : 1) * (n === 4 && y === 'stern' && this.hat('m41') ? .92 : 1) * (n === 3 && y === 'obst' && this.hat('f43') ? .9 : 1) * (this.hat('v61') && this.mal.tag !== this.round ? .95 : 1); },
  gratis(t, n) { return n === 3 && DSCHUNGEL.has(t.type) && !this.mal.dM && this.hat('dM'); },
  levelpreis(t) { return (this.hat('h51') && t.lvl < 10 ? .85 : 1) * (this.hat('h53') && t.lvl >= 14 ? .75 : 1); },
  raeumPreis(h) { return this.hat('v60') ? Math.round(this.price(h.c) * .75 / 5) * 5 : this.price(h.c); },
  seicht() { return this.hat('t62') ? KIEL : 0; },   // Flacher Kiel: so nah dürfen Boote ans Ufer, 0 = wie immer
  // ───── Stärkere Fähigkeiten ───── P = Werte aus ABIL
  kraft(id, P) {
    if (!P || !this.wis) return P; const H = k => this.hat(k), m = (o) => ({ ...P, ...o });
    if (id === 'regen' || id === 'hagel') return H('d43') ? m({ n: Math.round(P.n * 1.2) }) : P; if (id === 'salve') return H('d53') ? m({ n: P.n + 4 }) : P; if (id === 'post') return H('t42') ? m({ m: Math.round(P.m * 1.2) }) : P;
    if (id === 'trommelf') return H('t43') ? m({ n: P.n + Math.round(1 / P.gap) }) : P; if (id === 'teppich') return H('t50') ? m({ F: Math.round(P.F * 1.15) }) : P; if (id === 'welle') return H('t53') ? m({ push: Math.round(P.push * 1.15) }) : P;
    if (id === 'frosch') return H('m63') ? m({ n: P.n + 3 }) : P; if (id === 'ruf') return H('f53') ? m({ t: P.t + 2 }) : P; if (id === 'dampf') return H('f63') ? m({ t: P.t + 3 }) : P; return P;
  },
  // ───── Werte, die vom Platz abhängen ───── gehört zu zugabe() in akademie.js. Liefert, um wie viel der Affe schneller ist
  zugabe2(t, st) {
    let e = 0; const nah = (o, r) => d2(o.x, o.y, t.x, t.y) <= r * r; if (t.hero && t.lvl >= 20 && this.hat('h43')) { st.R += 25; if (st.L) st.L += 40; if (st.Rn) st.Rn += 25; }
    if (this.hat('d50') && this.towers.some(o => o !== t && o.type === 'trommel' && nah(o, DICHT))) { e += .04; t.bund ||= 4; }
    if (t.type === 'schatten' && this.hat('m50') && !this.towers.some(o => o !== t && nah(o, ALLEIN))) { e += .1; t.bund ||= 5; }
    if (!t.hero && this.hat('t61') && this.nass(t)) { const G = gewaesser(this.map), n = G(t.x, t.y); if (n && this.towers.some(o => o !== t && !o.hero && this.nass(o) && G(o.x, o.y) === n)) { e += .06; t.bund ||= 3; } }
    return e;
  },
  morgens() { return this.wachT > 0; },

  // ───── Runde ─────
  mStart() {
    this.rs = this.tick; this.trotz = this.licht = this.lx = this.tz = 0; for (const t of this.towers) { t.dk = t.sn = t.nl = 0; if (t.st.frueh) this.emit('blitzst', { t, dur: t.st.frueh }); }
    if (this.hat('f52') && this.towers.some(t => t.type === 'dorf')) { this.wachT = this.tick + tk(10); this.alle(); for (const t of this.towers) if (t.type === 'dorf') this.emit('wache', { t }); }
  },
  mStep(T) {
    if (this.wachT && T > this.wachT) { this.wachT = 0; this.alle(); }
    // Sommergewitter: Schaden wächst mit den Runden, damit der Blitz auch spät noch zählt
    if (this.hat('m60') && (T - this.rs) % tk(20) === 0 && T > this.rs) { const t = this.towers.find(o => o.type === 'schamane'), g = t && this.staerkster(); if (g) { this.emit('gewitter', { t, x: g.x, y: g.y }); this.hit(g, 10 + this.round, t, { by: 'blitz', dt: 0, bx: 4, direct: false }); this.sweep(); } }
  },
  mClear() { this.licht = this.trotz = 0; if (this.wachT) { this.wachT = 0; this.alle(); } },
  // Nach der Runde (this.round ist noch die geschaffte): Erntedank und Meilenstein
  mEnde(HE) {
    if (this.round % 10) return; if (this.hat('fM')) { let m = 0; this.jeder(() => { const z = Math.round(Math.min(500, Math.floor(this.coins * .05)) * this.gf); this.coins += z; m += z; }); if (m) this.emit('dank', { m, t: this.towers.find(t => t.type === 'dorf') }); }
    for (const h of HE) if (h.lvl < 20 && this.hat('h52')) this.gain(h, Math.ceil((needXp(h.lvl + 1) - needXp(h.lvl)) / 2));
  },
  // Verlust am Ausgang: ab 10 Leben sind die Fähigkeiten des Helden bereit
  trotzen() { if (this.trotz || this.rl < 10 || !this.hat('h41')) return; const HE = this.helden(); if (!HE.length) return; this.trotz = 1; for (const h of HE) { let n = 0; for (const k of ['cd', 'cd2']) if (h[k] > 0) { h[k] = 0; n++; } if (n) this.emit('trotz', { t: h }); } },
  // Rettende Hand: ein Gelee, das 5 Leben oder das letzte kosten würde, beginnt noch einmal von vorn. Liefert true, wenn es gerettet ist
  hand(g) {
    if (this.mal.hand || !this.hat('h63')) return false; const h = this.helden()[0]; if (!h || layers(g.c, g.fo, g.hp) < Math.min(5, this.lives)) return false;
    this.mal.hand = 1; g.s = this.P.von(g.s); g.rk = 0; this.emit('hand', { g, x: g.x, y: g.y, t: h }); this.P.at(g.s, g); return true;
  },

  // ───── Treffer ─────
  // Schaden, den Nachtjagd und Leitungswasser dazugeben
  zuschlag(g, t, by) { let n = 0; if (g.cam && t?.st?.nacht) n++; if (by === 'blitz' && g.nass > this.tick) { n++; if (!(g.lt > this.tick)) { g.lt = this.tick + 10; this.emit('leitet', { x: g.x, y: g.y, g }); } } return n; },
  // Entlarvt: alle sehen das Gelee eine Zeit lang. Im Nebel gilt es, bis das nächste Stück Dunst kommt.
  entlarven(g, dt) { if (!g.cam || g.dead) return; g.cam = false; if (!g.nb) g.wt = this.tick + dt; this.emit('entlarvt', { g, x: g.x, y: g.y, dur: dt }); },
  // Klebrige Münzen: jedes vierte Gelee, das mit Honig platzt
  klebt(g) { if (!(g.hon > this.tick) || !this.hat('d62')) return; if ((this.mal.hz = (this.mal.hz || 0) + 1) % 4 === 0) { this.geld(1); this.emit('klein', { x: g.x, y: g.y, n: 1 }); } },
  beifang(g) { if (!this.hat('t60')) return; if ((this.mal.bf = (this.mal.bf || 0) + 1) % 10 === 0) { this.geld(2); this.emit('klein', { x: g.x, y: g.y, n: 2 }); } },
  // Tauwetter: jedes zehnte angefrorene Gelee verliert beim Auftauen eine Schicht
  taut(g, st, t) { if (st.tau && (this.tz = (this.tz || 0) + 1) % st.tau === 0) this.later(Math.max(1, g.stopT - this.tick), { t, f: 'taut', g }); },
  // Trophäenwand
  trophaee(g, t) { if (!t?.hero || !this.hat('h61')) return; this.geld(5); this.emit('klein', { x: g.x, y: g.y, n: 3 }); },
  // Rampenlicht: 15 % mehr von dem, was die Schichten bringen
  gage(m) { if (!(this.licht > this.tick) || !m) return; this.lx += m * .15; const z = Math.floor(this.lx); this.lx -= z; this.nehme(z); },
  // Nach einer Heldenfähigkeit
  buehne(id, t) {
    if (!t.hero) return; if (this.hat('h62')) { this.licht = this.tick + tk(6); this.emit('licht', { t, dur: tk(6) }); }
    if (slotOf(id) === 'cd2' && this.hat('h42')) { const u = this.tick + tk(3), L = this.towers.filter(o => o !== t); for (const o of this.towers) o.vor = Math.max(o.vor || 0, u); this.emit('vorbild', { t, L }); }
  },
  mExec(p) {
    const { t, g } = p; if (p.f !== 'taut') return false; if (g.dead || g.leak || g.tief) return true; this.emit('taut', { x: g.x, y: g.y, g }); this.hit(g, 1, t, { by: 'eis', dt: 0, direct: false, dot: 1 }); return true;
  },

  // ───── Knöpfe, einmal je Partie ─────
  // Welche Knöpfe gibt es gerade? Notgroschen fehlt bei „Volle Kasse“, der Heldenwechsel ohne Helden
  truempfe() { return !this.wis || this.over() ? [] : Object.keys(TRUMPF).filter(k => this.hat(k) && !this.mal[k] && (k !== 'v63' || this.gf > 0) && (k !== 'hM' || this.hero())); },
  // '' = geht, sonst der Grund
  tBlock(id) {
    const K = TRUMPF[id]; if (!K || !this.truempfe().includes(id)) return 'zu'; if (K.pause && this.phase !== 'build') return 'Nur in der Pause'; if (K.kampf && this.phase !== 'fight') return 'Erst in der Runde'; if (K.kampf && !this.gels.length) return 'Kein Gelee da';
    if (id === 'vM' && !this.gels.some(g => !GELS[g.c].big)) return 'Nur große Brocken da'; if (id === 'tM' && !this.technik().length) return 'Gerade lädt keine'; return '';
  },
  technik() { return this.towers.filter(t => TECHNIK.has(t.type) && (t.cd > 0 || t.cd2 > 0)); },
  c_trumpf({ id }) {
    if (id === 'hM' || this.tBlock(id)) return false; this.mal[id] = 1; const T = this.tick;
    if (id === 'tM') { const L = this.technik(); for (const t of L) for (const k of ['cd', 'cd2']) if (t[k] > 0) t[k] = 0; this.emit('schalter', { L }); }
    else if (id === 'mM') { const u = T + tk(4); for (const g of this.gels) { if (g.zug) continue; g.stopT = Math.max(g.stopT, u); g.guardT = Math.max(g.guardT, u + tk(.6)); } this.emit('still', { dur: tk(4) }); }
    else if (id === 'v63') { const m = this.geld(500); this.emit('groschen', { m }); }
    else if (id === 'vM') { const D = { pops: 0 }, L = this.gels.filter(g => !g.dead && !GELS[g.c].big); this.emit('rettet', { n: L.length }); for (const g of L) { this.emit('hit', { g, c0: Math.min(6, g.c), c1: 0, x: g.x, y: g.y, by: 'knall', n: 1 }); this.schluck(g, D); } this.sweep(); }
    return true;
  },
  // Heldenwechsel: derselbe Platz, dasselbe Level. '' = geht
  wechselWarum(type) { const h = this.hero(), b = this.tBlock('hM'); if (b) return b; if (!HEROES[type]) return 'zu'; if (h.type === type) return 'Steht schon da'; return this.why(h.x, h.y, type, h) ? 'Passt nicht auf diesen Platz' : ''; },
  c_wechsel({ type }) {
    if (this.wechselWarum(type)) return 0; const a = this.hero(), t = { id: this.nextId++, type, x: a.x, y: a.y, tiers: [...a.tiers], mode: 'first', paid: a.paid, pops: a.pops, cool: 0, cnt: 0, beat: 0, dir: a.dir, hero: true, lvl: a.lvl, xp: a.xp, ...(a.ding ? { ding: a.ding } : {}), ...(a.eins ? { eins: a.eins } : {}), ...this.besitz(a.wer) };
    this.mal.hM = 1; this.remove(a); this.held = type; this.setze(t); this.vorgabe(t); this.towers.push(t); this.alle(); this.unlock(t); this.emit('wechsel', { t, alt: a }); this.buende(); return t.id;
  },
};

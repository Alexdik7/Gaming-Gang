// Spielsimulation ohne Bild, Ton und Uhr. Ein Schritt = 20 ms. Alles, was man sieht oder hört, entsteht aus w.ev.
import { BAL, GELS, DIFF, tk, tkMs, HZ, raum } from '../config.js';
import { mapOf, feld, vor, BAHN, LAND, SEE } from '../data/map.js';
import { ROUNDS, GROUP_PAUSE } from '../data/rounds.js';
import { startGeld, X_SOF } from '../data/expedition.js';
import { freiRunde, zaeh, eile, eng, inhalt, KANDIS } from '../data/frei.js';
import { TOWERS, TECHNIK, HELFER, ABIL, abilsOf, slotOf, stats, blockReason, totalCost } from '../data/towers.js';
import { FORMS, formOf, look, points, gradOf, opferWert, HALT, PTS } from '../data/endformen.js';
import { HEROES, needXp, roundXp, stage } from '../data/heroes.js';
import { wirke, billig, warte } from '../data/wissen.js';
import { S, E, I, H, M, hpOf, layers } from '../data/gels.js';
import { mehrZiel } from '../data/helfer.js';
import { NEUE } from '../data/neu.js';
import { helfer } from './helfer.js';
import { laden } from './laden.js';
import { wald, ARTEN as WART } from './wald.js';
import { helden, HART } from './helden.js';
import { helden3, NEU } from './helden3.js';
import { helden4 } from './helden4.js';
import { neu, XART } from './neu.js';
import { NEUE2 } from '../data/neu2.js';
import { neu2, YART } from './neu2.js';
import { akademie, BEDENK } from './akademie.js';
import { meister } from './meister.js';
import { formen, FART } from './formen.js';
import { koop, EIGEN } from './koop.js';
import { joker } from './joker.js';
import { WALD } from '../data/wald.js';
import { REGELN, klasseOf, KLASSEN } from '../data/regeln.js';
import { SOFORT_MAX, karteOf } from '../data/sofort.js';

const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
const byProg = (a, b) => vor(b) - vor(a) || a.id - b.id;

const ang = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), OFFEN = { see: true }, wohin = type => (TOWERS[type] || HEROES[type])?.wo || '';
const KREIS = new Set([...HELFER, 'brauer', 'ranke', 'koloss', 'taucher']);   // wirken auf andere Affen: nach jeder Änderung alle neu rechnen
// Mehrere Drachenflieger auf einen Fingertipp: Sie schweben nebeneinander statt ineinander
const NEBEN = [[0, 0], [-62, 10], [62, 10], [-32, -46], [32, -46], [0, 54]];
export class World {
  constructor(o = {}) {
    Object.assign(this, { tick: 0, coins: BAL.coins, diff: 'leicht', round: 1, phase: 'build', nextId: 1, seq: 0, popped: 0, rndPops: 0, abo: [], towers: [], gels: [], tief: [], born: [], snp: [], hell: 0, wir: 0, pend: [], rolls: [], zones: [], korb: [], dorn: [], gesch: [], dneu: 1, pfu: [], kug: [], faust: [], hreg: null, wurz: null, keim: [], lich: [], starr: 0, finst: 0, polar: null, lbest: null, nacht: null, fro: 0, rl: 0, rett: 0, storm: null, sab: null, spawns: [], si: 0, ev: [], log: null, prof: null, ep: {}, held: 'kiko', wis: null, spe: 0, schild: 0, ideeT: 0, basT: 0, tanzT: 0, amu: 0, ang: 0, fly: BAL.fly, rounds: ROUNDS, regel: '', kl: '', sof: [], jok: [], jl: [], jwT: 0, jr: null, jt: { pops: 0 }, nus: 0, mal: {}, umz: 0, fruh: 0, x: null, rs: 0, tz: 0, wachT: 0, licht: 0, lx: 0, trotz: 0, fs: 0 });
    Object.assign(this, o); const Q = REGELN[this.regel]; if (!Q) this.regel = ''; else if (!this.x) this.diff = Q.diff; const X = this.x; if (X && o.round == null) this.round = X.ab; const q = this.regel, D = DIFF[this.diff];
    this.map = mapOf(o.map?.id || o.map, q === 'rueck'); this.P = this.map.path; this.weg = new Set(o.weg); this.max = X ? X.ab + X.n - 1 : D.rounds; this.vf0 = D.v * (this.map.tempo || 1); this.vf = this.vf0 * eile(this.round); this.wis = o.wis && q !== 'pur' ? new Set(o.wis) : null; this.gf = Q?.geld ?? 1; if (Q?.rounds && !o.rounds) this.rounds = Q.rounds;
    if (o.coins == null) { if (X) this.coins = Math.round(startGeld(X.ab, this.rounds, X.k) * (1 + .2 * (X.f.kasse || 0)) / 5) * 5; if (q === 'fest') { this.coins = Q.coins; this.round = Q.ab; } else { if (this.hat('v00')) this.coins += 50; if (this.hat('v20')) this.coins += 100; this.coins = Math.round(this.coins * (this.gf || 1)); } } this.lives ??= q === 'pur' ? 1 : D.lives + (this.hat('v10') ? 10 : 0) + (this.hat('v30') ? 15 : 0); this.mauern(); if (o.ko) this.koopen(o.ko);
  }
  get erste() { return this.x?.ab || REGELN[this.regel]?.ab || 1; }   // mit dieser Runde beginnt die Partie
  hat(k) { return !!this.wis?.has(k); }   // Wissen gelernt?
  // Wissen des Spielers gilt sofort, auch in einer offenen Partie
  lerne(L) { if (this.regel === 'pur') return; this.wis = new Set(L); this.alle(); }
  // ───────── Karte: Mauern und Hindernisse ─────────
  steht(h) { return !this.weg.has(h.id); }
  mauern() { const M = this.map, L = [...(M.mauer || []), ...(M.hind || []).filter(h => h.mauer && this.steht(h))]; this.sicht = L.length ? feld(L, 1) : null; this.schwaden(); }
  // Nebel: dst merkt je Wegstelle, ob sie im Dunst liegt. Ohne Nebel auf der Karte bleibt es null und kostet nichts.
  schwaden() { const M = this.map, zu = new Set((M.hind || []).filter(h => h.nebel && !this.steht(h)).map(h => h.nebel)), L = (M.nebel || []).filter(n => !zu.has(n.id)); if (!M.nebel) { this.dst = null; return; } const F = feld(L), S = this.dst = new Uint8Array(BAHN * this.P.n / 4), q = {}; for (let i = 0; i < S.length; i++) { const s = i * 4; if (s < this.P.von(s) || s > this.P.bis(s)) continue; this.P.at(s, q); S[i] = F(q.x, q.y) < 0 ? 1 : 0; } }
  // Im Nebel gilt jedes Gelee als getarnt, danach wieder wie vorher. Wer es im Nebel enttarnt, sieht es bis zum nächsten.
  dunstig(g) { const i = this.dst[g.s / 4 | 0]; if (i && !g.neb) { g.neb = 1; if (!g.cam) g.cam = g.nb = true; } else if (!i && g.neb) { g.neb = 0; if (g.nb) g.cam = g.nb = false; } }
  // Freie Bahn zwischen zwei Punkten? Mörser und Flieger kommen immer hinüber.
  freieBahn(ax, ay, bx, by) { const F = this.sicht; if (!F) return true; const l = Math.hypot(bx - ax, by - ay); for (let d = 0; d < l;) { const f = F(ax + (bx - ax) * d / l, ay + (by - ay) * d / l); if (f < 0) return false; d += Math.max(3, f); } return true; }
  blick(t) { if (!this.sicht || t.st.frei || t.st.kind === 'mortar' || t.st.kind === 'plane') { t.sm = null; return; } if (t.sm?.n === this.weg.size) return; const S = t.sm = new Uint8Array(BAHN * this.P.n / 4), q = {}; S.n = this.weg.size; for (let i = 0; i < S.length; i++) { const s = i * 4; if (s > this.P.bis(s)) continue; this.P.at(s, q); S[i] = this.freieBahn(t.x, t.y, q.x, q.y) ? 1 : 0; } }
  sieht(t, g) { return !t?.sm || !!t.sm[g.s / 4 | 0]; }
  // Hindernis gegen Münzen wegräumen
  hindernis(x, y) { return (this.map.hind || []).find(h => this.steht(h) && h.f(x, y) < 14); }
  c_raeumen({ id }) { const h = (this.map.hind || []).find(h => h.id === id && this.steht(h)), c = h && this.raeumPreis(h); if (!h || this.over() || this.coins < c) return false; this.coins -= c; this.weg.add(id); this.mauern(); this.alle(); for (const t of this.towers) t.sl = null; this.emit('raeumt', { h, c }); return true; }
  // Preisfaktor: Schwierigkeit und das Werkzeug aus der Expedition
  get teuer() { return DIFF[this.diff].cost * (this.x?.f.werk ? 1 - .06 * this.x.f.werk : 1); }
  price(c) { const f = this.teuer; return f === 1 ? c : Math.round(c * f / 5) * 5; }
  // Preis eines Affen bzw. Ausbaus: Gewürzroute und Koralle machen alles auf dem Wasser billiger, Professor Zwirbel die Technik an der Stelle x, y
  cost(type, c0, x, y) { const c = c0 === undefined ? (TOWERS[type] || HEROES[type])?.cost : c0, HE = this.helden(), r = (TOWERS[type]?.wo && this.towers.some(t => t.st.rabatt)) || (TECHNIK.has(type) && HE.some(h => h.st.werk?.rab && (h.st.werk.alle || (x != null && d2(h.x, h.y, x, y) <= h.st.R ** 2)))); const k = billig(this.wis, type, !!HEROES[type]) * (c0 === undefined && type === 'nuss' && !this.mal.nuss && this.hat('d20') ? .5 : 1) * this.gunst(type, c0, HE), g = r ? c * .9 : c; if (c0 === undefined && HELFER.has(type) && this.hat('fk') && !this.towers.some(t => HELFER.has(t.type))) return Math.round(c * .75 * k * this.teuer / 5) * 5; return k === 1 ? this.price(g) : Math.round(g * k * this.teuer / 5) * 5; }
  hero() { return this.towers.find(t => t.hero && (!this.ko || t.wer === this.am())); }   // der eigene Held
  nass(t) { return !!this.map.nass && !!(TOWERS[t.type] || FORMS[t.type])?.wo && this.map.see(t.x, t.y) < 0; }
  // Werte eines Affen mit allem, was der Held und die Blitzidee dazugeben. t.eil = schneller, t.mehr = zusätzliche Schichten
  setze(t) {
    const st = wirke(this.wis, t.type, stats(t.type, t.tiers, t.end ? t.grad : t.lvl), t.hero), HE = this.helden(t); let eil = this.zugabe(t, st, HE), mehr = 0;
    for (const h of HE) {
      const K = h.st; if (h === t || !K) continue; const nah = d2(h.x, h.y, t.x, t.y) <= K.R ** 2, F = K.flotte, W = K.werk; if (K.aura && nah) eil += K.aura; if (nah && this.hat('h12')) eil += .03; if (W && TECHNIK.has(this.art(t)) && (nah || W.alle)) { eil += W.eil; mehr += W.mehr; }
      if (nah && K.tagM && this.tagt(h)) mehr += K.tagM; if (nah && K.nachtS && this.nachtet(h) || nah && K.schein) for (const o of [st, st.speer, st.kan]) if (o) o.see = true;
      if (K.glut && nah && (t.type === 'stern' || st.dmg === 'hitze' || st.dt & H)) mehr += K.glut;
      if (F && this.nass(t)) { eil += F.eil; st.R += F.R; if (F.see) for (const o of [st, st.speer, st.kan]) if (o) o.see = true; if (F.Z) { if (st.kind === 'boot' || st.kind === 'tauch') mehrZiel(st, F.Z); for (const [o, k] of [[st.haken, 'n'], [st.speer, 'Z'], [st.netz, 'Z']]) if (o) o[k] += F.Z; } }
    }
    const [he, hm] = this.segen(t, st), [xe, xm] = this.xKreis(t, st); eil += he + xe; mehr += hm + xm; if (t.type === 'obst' && this.towers.some(o => o.type === 'obst' && o.tiers[2] >= 5)) { const m = v => Math.round(v * 1.25); if (st.korb) st.korb = { ...st.korb, m: m(st.korb.m) }; if (st.bank) st.bank = { ...st.bank, ein: m(st.bank.ein) }; st.geld = m(st.geld); }
    const [we, wm, wZ] = this.schluckt(t); eil += we; mehr += wm; if (wZ) mehrZiel(st, wZ); const [te, tm] = this.trage(t, st); eil += te; mehr += tm; t.takt = 0; for (const h of HE) { const E = h === t ? st : h.st; if (E?.takt && d2(h.x, h.y, t.x, t.y) <= E.R ** 2) t.takt = E.takt; }
    if (t.idee > this.tick) { if (st.R < 1000) st.R = Math.round(st.R * 1.2); for (const o of [st, st.speer, st.kan]) if (o) o.see = true; } const XF = this.x?.f; if (XF) { eil += .07 * (XF.schuh || 0); if (XF.rohr && st.R < 1000) st.R = Math.round(st.R * (1 + .08 * XF.rohr)); } t.eil = eil; t.mehr = mehr; t.st = st; this.blick(t); if (st.bl) this.beet(t);
  }
  // Reihenfolge: Held, Älteste, Bastler, dann alle anderen. So rechnet jeder mit den fertigen Werten derer, die ihn stärken.
  alle() { const F = t => t.hero ? 0 : t.type === 'dorf' ? 1 : t.type === 'bastler' || t.type === 'koloss' ? 2 : KREIS.has(t.type) ? 3 : 4, L = [...this.towers].sort((a, b) => F(a) - F(b)); for (const t of L) if (F(t) % 3 === 0) this.setze(t); /* der Held zuerst, nach ihm richten sich andere (beim Laden hat noch niemand Werte). Alchemist und Rankenflüsterer stärken sich gegenseitig, darum zweimal */ for (const t of L) this.setze(t); }
  art(t) { return t.end ? FORMS[t.type].from : t.type; }   // Grundart, auch bei Endformen
  offen(t) { return !!t && (t.idee > this.tick || !!t.alles); }   // trifft gerade jede Hülle
  emit(k, o) { o.k = k; this.ev.push(o); }

  // ───────── Befehle ─────────
  do(c) { if (this.log) this.log.push({ at: this.tick, p: c.p || 1, n: this.log.length, ...c }); if (!this.ko) return this['c_' + c.a](c); this.wer = c.p; try { const t = EIGEN.has(c.a) && this.tower(c.id); return t && !this.mein(t) ? false : this['c_' + c.a](c); } finally { this.wer = -1; } }
  // Warum geht der Platz nicht? '' = frei. Jede Art hat ihren Grund: Land (ohne Angabe), 'see' nur Wasser, 'ufer' beides.
  why(x, y, type, ohne) {
    const M = this.map, R = raum(type), wo = wohin(type); if (x < R || y < Math.max(R, 32) || x > M.w - R || y > M.h - R) return 'Zu nah am Rand'; if (M.bild && M.fels && M.stein(x, y) < 0) return M.stein.wer(x, y).n || M.sagt?.fels || 'Hier ist Fels'; if (this.P.dist(x, y) < (M.gap ? BAL.wegSchmal : BAL.weg) + raum(type) - 1e-6) return 'Zu nah am Weg';
    if (M.fels && M.stein(x, y) < R * .6) return M.stein.wer(x, y).n || M.sagt?.fels || 'Hier ist Fels'; if (M.mauer && M.wand(x, y) < R * .6) return M.sagt?.mauer || 'Hier steht eine Mauer'; if (M.lava || M.abgrund) { const l = M.glut(x, y); if (l < LAND) return (M.sagt?.lava || ['Hier fließt Lava', 'Zu nah an der Lava'])[l < 0 ? 0 : 1]; } if (M.hind) for (const h of M.hind) if (this.steht(h) && h.f(x, y) < R * .6) return h.n + ' im Weg'; const n = M.nass ? M.see(x, y) : 1e3; if (wo === 'see' ? n > -(this.seicht() || SEE) : !wo && n < LAND) return wo ? 'Nur auf Wasser' : n < 0 ? 'Hier ist Wasser' : 'Zu nah am Wasser';
    for (const t of this.towers) if (t !== ohne && (d2(t.x, t.y, x, y) < (raum(t.type) + raum(type)) ** 2 - 1e-6 || (t.st.kind === 'seil' && d2(t.ax, t.ay, x, y) < (raum(t.type) + raum(type)) ** 2 - 1e-6))) return 'Zu nah an einem Affen';
    return '';
  }
  // Erlaubt die Sonderregel diesen Affen?
  // x = Expedition: nur wer zur Mannschaft gehört
  darf(type) { if (this.x && !HEROES[type] && !this.x.team.includes(type)) return false; return HEROES[type] ? this.regel !== 'pur' : !this.kl || klasseOf(type) === this.kl; }
  canPlace(x, y, type, ohne) { return !this.why(x, y, type, ohne); }
  snap(x, y, type, ohne) { if (this.canPlace(x, y, type, ohne)) return [x, y]; for (let r = 2; r <= BAL.snap; r += 2) for (let k = 0; k < 24; k++) { const a = k / 24 * 6.28318, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (this.canPlace(X, Y, type, ohne)) return [X, Y]; } return null; }
  over() { return this.phase === 'won' || this.phase === 'lost'; }
  tower(id) { return this.towers.find(t => t.id === id); }
  c_build({ type, x, y }) {
    const he = HEROES[type], c = this.cost(type, undefined, x, y); if (!c || this.over() || this.coins < c || (he && this.hero()) || !this.darf(type) || !this.canPlace(x, y, type)) return 0; if (!he && this.regel === 'klasse') this.kl ||= klasseOf(type);
    this.coins -= c; const t = { id: this.nextId++, type, x, y, tiers: [0, 0, 0], mode: 'first', paid: c, pops: 0, cool: 0, cnt: 0, beat: 0, dir: 0, bed: this.tick + BEDENK, ...this.besitz() }; if ((type === 'nuss' || type === 'titan') && !this.mal[type]) this.mal[type] = t.erst = 1; if (he) { Object.assign(t, { hero: true, lvl: 1, xp: 0 }); this.held = type; } this.setze(t);
    if (t.st.kind === 'jet' || t.st.kind === 'drachen') t.mode = 'finger'; this.vorgabe(t); this.towers.push(t); if (he || KREIS.has(type) || this.gemein()) this.alle(); this.emit('build', { t }); this.buende(); if (he && (this.hat('h50') || this.hat('h00'))) this.gain(t, needXp(this.hat('h50') ? 3 : 2)); if (he && this.x?.f.helm) this.gain(t, needXp(Math.min(20, t.lvl + 3 * this.x.f.helm)) - t.xp); if (he) this.erinnern(t); return t.id;
  }
  // Sofort-Affe: steht fertig ausgebaut da, kostet nichts und bringt beim Verkaufen nichts. w.sof merkt sich die Karten dieser Partie.
  sofMax() { return this.regel === 'pur' ? 0 : this.x ? X_SOF : SOFORT_MAX + (this.hat('v40') ? 1 : 0); }
  sofWarum(key) {
    const K = karteOf(key); if (!K) return 'Unbekannte Karte'; if (!this.sofMax()) return 'Bei „Ein Leben“ nicht erlaubt'; if (this.sof.length >= this.sofMax()) return `Schon ${this.sofMax()} in dieser ${this.x ? 'Etappe' : 'Partie'}`; if (!this.darf(K.ty)) return this.x ? 'Nicht in deiner Mannschaft' : `Nur Klasse ${KLASSEN[this.kl]}`; if (wohin(K.ty) === 'see' && !this.map.nass) return 'Braucht Wasser';
    const p = K.tiers.indexOf(5); return p >= 0 && this.towers.some(o => o.type === K.ty && o.tiers[p] === 5 && (!this.ko || o.wer === this.am())) ? 'Stufe 5 steht schon' : '';
  }
  c_sofort({ key, x, y }) {
    if (this.over() || this.sofWarum(key)) return 0; const { ty: type, tiers } = karteOf(key); if (!this.canPlace(x, y, type)) return 0; if (this.regel === 'klasse') this.kl ||= klasseOf(type);
    const t = { id: this.nextId++, type, x, y, tiers: [...tiers], mode: 'first', paid: 0, pops: 0, cool: 0, cnt: 0, beat: 0, dir: 0, sof: 1, ...this.besitz() }; this.sof.push(key); this.setze(t); if (t.st.kind === 'jet' || t.st.kind === 'drachen') t.mode = 'finger'; this.vorgabe(t); this.towers.push(t); if (KREIS.has(type) || this.gemein()) this.alle(); this.unlock(t); this.emit('build', { t, sof: 1 }); this.buende(); return t.id;
  }
  upBlock(t, p) { if (t.hero) return 'Held'; if (t.end) return 'Endform'; const r = blockReason(t.tiers, p); if (r) return r; if (t.tiers[p] === 4 && this.towers.some(o => o !== t && o.type === t.type && o.tiers[p] === 5 && o.wer === t.wer)) return 'Stufe 5 steht schon'; if (this.zu(t, p)) return 'gesperrt'; return ''; }
  // Ohne Profil (Tests, Bots) ist alles offen, sonst nur, was mit Erfahrung freigeschaltet ist
  // Lässt sich an diesem Affen gerade etwas freischalten?
  frei(t) { return !!this.prof && !t.hero && !t.end && !this.over() && [0, 1, 2].some(p => this.prof.kann(t.type, p) && t.tiers[p] === this.prof.stufe(t.type, p) && this.upBlock(t, p) === 'gesperrt'); }
  zu(t, p) { return !!this.prof && !(this.wer >= 0) && t.tiers[p] >= this.prof.stufe(t.type, p); }
  upCost(t, p) { const n = t.tiers[p] + 1; if (this.gratis(t, n)) return 0; const c = this.cost(t.type, TOWERS[t.type].paths[p].ups[n - 1]?.c ?? 0, t.x, t.y), f = (1 - this.nachlass(t, n)) * this.stufenpreis(t, n); return this.angebot(f === 1 ? c : Math.round(c * f / 5) * 5); }
  // Held: ein Level kostet so viele Münzen, wie Erfahrung bis dahin fehlt
  lvCost(t) { return t.lvl >= 20 ? 0 : Math.max(5, Math.round(this.price(needXp(t.lvl + 1) - t.xp) * (this.hat('hk') ? .9 : 1) * this.levelpreis(t) / 5) * 5); }
  c_level({ id }) { const t = this.tower(id); if (!t?.hero || this.over() || t.lvl >= 20) return false; const c = this.lvCost(t); if (this.coins < c) return false; this.coins -= c; t.paid += c; this.gain(t, needXp(t.lvl + 1) - t.xp); return true; }
  gain(t, n) { t.xp += n; const a = t.lvl; while (t.lvl < 20 && t.xp >= needXp(t.lvl + 1)) { t.lvl++; const I = t.st.I; this.setze(t); t.cool = Math.round(t.cool / I * t.st.I); } if (t.lvl === a) return; this.alle(); t.tiers = [stage(t.lvl), 0, 0]; this.unlock(t); if (t.cd > 0 && this.hat('h40')) t.cd = 0; this.emit('level', { t, from: a, look: stage(t.lvl) !== stage(a) }); this.vorbild(t); }
  unlock(t) { for (const k of abilsOf(t)) if (t[slotOf(k)] == null) t[slotOf(k)] = t.hero && this.hat('h20') ? 0 : tk(ABIL[k].cd / 3); this.aboFix(); }
  full(t, k) { return tk(ABIL[k].cd * ((t.hero && t.lvl >= 20) || t.grad >= 61 ? .75 : 1) * (t.lvl >= ABIL[k].kurz ? .7 : 1) * warte(this.wis, t, k)); }
  c_up({ id, path, tier }) {
    const t = this.tower(id); if (!t || this.over() || this.upBlock(t, path) || (tier != null && t.tiers[path] !== tier)) return false;
    const c = this.upCost(t, path); if (this.coins < c) return false;
    const gratis = this.gratis(t, t.tiers[path] + 1); this.coins -= c; t.paid += c; if (gratis) this.mal.dM = 1; else { if (this.ang) this.ang--; if (this.hat('v61')) this.mal.tag = this.round; } t.tiers[path]++; const I = t.st.I; this.setze(t); if (KREIS.has(t.type)) this.alle(); t.cool = Math.round(t.cool / I * t.st.I); this.unlock(t);
    this.emit('up', { t, path, n: t.tiers[path] }); if (gratis) this.emit('geschenkt', { t }); return true;
  }
  // Zielpunkt des Mörsers, Richtung des Strahls oder Mitte der Flugbahn. Ohne Zutun: naheliegende Vorgabe.
  vorgabe(t) {
    const k = t.st.kind; if (k === 'plane') { if (t.ax == null) this.setAim(t, t.x, t.y); t.fx = t.x; t.fy = t.y; t.fa = -Math.PI / 2; t.fh = 0; } if (k === 'drachen') { if (t.ax == null) this.setAim(t, t.x, t.y); t.fx ??= t.ax; t.fy ??= t.ay; return; } if (t.ax != null || (k !== 'mortar' && k !== 'jet' && k !== 'seil')) return; if (k === 'seil') { [t.ax, t.ay] = this.popPlatz(t); return; } let b = 0, bv = -1; const q = {};
    if (k === 'mortar') { for (const s of this.P.schritte(30, 30, 6)) { this.P.at(s, q); const d = -d2(q.x, q.y, t.x, t.y); if (bv === -1 || d > bv) { bv = d; b = s; } } this.P.at(b, q); return this.setAim(t, q.x, q.y); }
    for (let i = 0; i < 90; i++) { const a = i / 90 * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a); let v = 0, far = 0; for (const s of this.P.schritte(0, 0, 12)) { this.P.at(s, q); const dx = q.x - t.x, dy = q.y - t.y, al = dx * ux + dy * uy; if (al > 0 && al < t.st.R && Math.abs(dx * uy - dy * ux) < 14) { v++; far = Math.max(far, al); } } if (v > bv) { bv = v; b = [a, far]; } } this.setAim(t, t.x + Math.cos(b[0]) * b[1], t.y + Math.sin(b[0]) * b[1]); t.dir = b[0];
  }
  setAim(t, x, y) { const F = t.st.flug, mx = F?.rx || 0, my = F?.ry || 0; t.ax = clamp(x, mx, this.map.w - mx); t.ay = clamp(y, my + (F?.oben || 0), this.map.h - my); if (t.st.kind === 'drachen' && this.phase !== 'fight') { t.fx = t.ax; t.fy = t.ay; } }
  c_aim({ id, x, y }) { const t = this.tower(id); if (!t?.st.aim || this.over()) return false; if (t.st.kind === 'seil') return this.c_pop({ id, x, y }); this.setAim(t, x, y); return true; }
  // Alle Wasserwerfer, die dem Finger folgen
  jets() { return this.towers.filter(t => (t.st.kind === 'jet' || t.st.kind === 'drachen') && t.mode === 'finger' && this.mein(t)); }
  c_finger({ x, y }) { const L = this.jets(); let n = 0; for (const t of L) { const [dx, dy] = t.st.kind === 'drachen' ? NEBEN[n++ % 6] : [0, 0]; this.setAim(t, x + dx, y + dy); } return L.length > 0; }
  sellValue(t) { if (this.bedenk(t)) return t.paid; const p = t.hero && this.hat('hK') ? this.heldGrund(t) : t.paid, f = this.hat('v62') ? .8 : this.hat('v01') ? .75 : BAL.sellBack; return Math.floor(p * Math.min(.95, (this.kreis(t)[0]?.verk ? Math.max(f, .9) : f) + (this.mambo()?.lvl >= 8 ? .05 : 0) + (t.type === 'obst' && this.hat('f42') ? .1 : 0)) + 1e-9); }
  c_sell({ id }) {
    const t = this.tower(id); if (!t || this.over() || this.regel === 'pur') return false; this.coins += this.sellValue(t); if (!this.bedenk(t)) this.merken(t); else if (t.erst) delete this.mal[t.type]; this.remove(t); this.buende();
    this.emit('sell', { t }); return true;
  }
  remove(t) { this.towers.splice(this.towers.indexOf(t), 1); this.hWeg(t); this.wWeg(t); this.xWeg(t); this.fWeg(t); const f = o => o.t !== t && o.t?.chef !== t; for (const p of this.pend) if (p.t === t) this.unreserve(p); this.pend = this.pend.filter(f); this.rolls = this.rolls.filter(f); this.zones = this.zones.filter(f); if (this.storm?.t === t) this.storm = null; if (this.sab?.t === t) this.sab = null; if (t.hero || KREIS.has(t.type) || this.gemein()) this.alle(); this.aboFix(); }

  // ───────── Endformen ─────────
  // Was fehlt zum Verschmelzen? own = die drei Affen je Pfad (oder undefined), why = Grund oder ''
  fusion(t) {
    const k = formOf(t.type); if (!k) return null; const F = FORMS[k], own = [0, 1, 2].map(p => this.towers.find(o => o.type === t.type && o.tiers[p] === 5 && o.wer === t.wer)), miss = own.flatMap((o, p) => o ? [] : [p]);
    return { k, F, own, miss, cost: this.hat('m02') && F.from === 'stern' ? Math.round(this.price(F.cost) * .9 / 5) * 5 : this.price(F.cost), why: this.towers.some(o => o.type === k) ? `${F.name} steht schon` : miss.length ? 'fehlt' : '' };
  }
  opferbar(own = []) { return this.towers.filter(o => !o.hero && !o.end && !own.includes(o) && this.mein(o)); }
  // Grundwert: So viel kosten die drei Affen samt Verschmelzen. Wer sie mit Rabatt bekam, startet nicht im Minus (rab), sonst verpuffte der erste gekaufte Grad
  grundwert(k) { const F = FORMS[k]; return [0, 1, 2].reduce((a, p) => a + totalCost(F.from, [0, 1, 2].map(q => q === p ? 5 : 0)), F.cost); }
  fehlbetrag(k, paid) { return Math.max(0, this.grundwert(k) - paid / DIFF[this.diff].cost); }
  points(t) { const F = FORMS[t.type]; const p = points(t.pops, t.paid / DIFF[this.diff].cost - this.grundwert(t.type) + (t.rab || 0), t.opf); p.faden = this.hat('m42') && F.from === 'stern' ? 5 : 0; return p; }
  // Vorschau: welcher Grad kommt mit diesen Opfern heraus?
  preview(t, with_ = []) { const f = t.end ? { own: [t], cost: 0, k: t.type } : this.fusion(t), L = [...f.own, ...with_], q = { type: f.k, pops: 0, paid: f.cost, opf: t.opf || 0, rab: t.end ? t.rab || 0 : this.fehlbetrag(f.k, f.own.reduce((s, o) => s + o.paid, f.cost)) }; for (const o of L) { q.pops += o.pops; q.paid += o.paid; } for (const o of with_) q.opf += opferWert(o.tiers); const p = this.points(q); return { ...q, p, grad: gradOf(p) }; }
  victims(ids, own) { const ok = this.opferbar(own), L = [...new Set(ids || [])].map(i => ok.find(o => o.id === i)); return L.includes(undefined) ? null : L; }
  c_fuse({ id, with: ids }) {
    const t = this.tower(id), f = t && !this.over() && this.fusion(t); if (!f || f.why || this.coins < f.cost) return 0; const L = this.victims(ids, f.own); if (!L) return 0;
    const q = this.preview(t, L), n = { id: this.nextId++, type: f.k, end: true, x: t.x, y: t.y, tiers: [look(q.grad), 0, 0], mode: t.mode, paid: q.paid, pops: q.pops, opf: q.opf, rab: q.rab, grad: q.grad, dust: 50, hal: 'auto', los: false, cool: 0, cnt: 0, beat: 0, dir: t.dir, mt: tk(1), ...(t.ax == null ? {} : { ax: t.ax, ay: t.ay }), ...this.besitz(t.wer) }; this.setze(n);
    this.coins -= f.cost; for (const o of [...f.own, ...L]) this.remove(o); this.vorgabe(n); this.towers.push(n); if (KREIS.has(n.type)) this.alle(); this.unlock(n); this.emit('fuse', { t: n, own: f.own, opfer: L }); return n.id;
  }
  // Münzen nachlegen: n Grade auf einmal
  gradCost(t, n = 1) { const p = this.points(t), z = Math.min(100, t.grad + n), need = z - 1 - p.faden - p.pops - p.coins - p.opfer; if (t.grad >= 100 || p.coins + need > PTS.coins.max + 1e-6) return 0; return Math.max(5, Math.ceil(need / PTS.coins.max * PTS.coins.per * DIFF[this.diff].cost / 5 + .01) * 5); }
  c_grad({ id, n = 1 }) { const t = this.tower(id); if (!t?.end || this.over()) return false; const c = this.gradCost(t, n); if (!c || this.coins < c) return false; this.coins -= c; t.paid += c; this.regrade(t); return true; }
  c_opfer({ id, with: ids }) { const t = this.tower(id); if (!t?.end || this.over() || !ids?.length) return false; const L = this.victims(ids, [t]); if (!L) return false; for (const o of L) { t.pops += o.pops; t.paid += o.paid; t.opf += opferWert(o.tiers); this.remove(o); } this.emit('opfer', { t, opfer: L }); this.regrade(t); return true; }
  c_halt({ id, hal }) { const t = this.tower(id); if (!t?.end || !HALT.some(h => h[0] === hal)) return false; t.hal = hal; return true; }
  regrade(t) { const g = gradOf(this.points(t)); if (g <= t.grad) return; const a = t.grad, l = look(g) !== look(a); t.grad = g; t.tiers = [look(g), 0, 0]; this.setze(t); if (KREIS.has(t.type)) this.alle(); this.emit('grad', { t, from: a, look: l }); }
  // Himmelsweber: erntet mit einem Strahl Sternenstaub oder entfesselt ihn als Sternenwurf. Leer geht er von selbst wieder ernten.
  sky(t) {
    const K = t.st, robe = t.robe > this.tick, on = HALT.find(h => h[0] === t.hal)[2]; let g = this.target(t, K.R); if (!g) return false;
    if (t.dust < K.cost) t.los = false; else if (!t.los && t.dust >= on && (t.hal !== 'auto' || this.gels.length > 4 || this.gels.some(q => q.c > 9))) t.los = true; if (t.hal === 'ernten') t.los = false;
    t.dir = Math.atan2(g.y - t.y, g.x - t.x);
    if (!t.los && !robe) {
      const B = K.beam, L = this.inRange(t.x, t.y, K.R, K), d = Math.hypot(g.x - t.x, g.y - t.y) || 1, ux = (g.x - t.x) / d, uy = (g.y - t.y) / d, hits = []; for (const q of L) { const dx = q.x - t.x, dy = q.y - t.y, al = dx * ux + dy * uy; if (q !== g && al >= 0 && al <= d + 16 && Math.abs(dx * uy - dy * ux) <= B.w) hits.push(q); } hits.sort(byProg); hits.unshift(g); hits.length = Math.min(hits.length, B.Z);
      this.emit('beam', { t, g, x: g.x, y: g.y }); let n = 0; for (const q of hits) n += this.hit(q, B.D, t, { by: 'himmel' }); t.dust = Math.min(100, t.dust + Math.min(B.cap, B.min + n * B.gain)); t.cool = K.I; return true;
    }
    if (!robe) t.dust = Math.max(0, t.dust - K.cost); const f = robe ? 1 : 0, S = K.wurf[f], used = new Set(); t.cool = K.wI; t.cnt++;
    for (let i = 0; i < K.stars; i++) { g = this.target(t, K.R, used); if (!g) break; if (used.has(g)) used.clear(); used.add(g); const dt = this.fly ? Math.max(4, Math.ceil(Math.hypot(g.x - t.x, g.y - t.y) / BAL.nutSpeed * HZ)) + i : 0, res = Math.min(this.left(g), S.D); g.res += res; this.emit('throw', { t, g, dt, i, robe: f }); this.later(dt, { now: 1, t, f: 'nut', st: S, g, add: 0, res }); }
    if (t.cnt % K.every === 0) this.fall(t, K.nova[f], new Set(), 'nova'); return true;
  }
  // Etwas stürzt auf die dichteste Stelle: Nova, Rochen oder ein Stern des Sternensturzes
  fall(t, st, used, art, i = 0) { const m = this.dense(used, st.F); if (!m) return; used.add(m); const dt = this.fly ? tk(art === 'rochen' ? .5 : .42) : 0, s = this.lead(m, dt), q = this.P.at(s, {}); this.emit(art === 'rochen' ? 'swoop' : 'lob', { t, x: q.x, y: q.y, dt, art, i, sky: art === 'sturz' }); this.later(dt, { now: 1, t, f: 'boom', st, g: m, s, x: q.x, y: q.y, vol: { side: new Map() } }); }
  // Was in Runde r kommt. fs = freies Spiel nach dem Sieg (Zeitpunkt des Sieges, zugleich Saat für die Runden ab 141)
  runde(r) { return this.rounds[r - 1] || freiRunde(r, this.fs); }
  // Nach dem Sieg weiterspielen, bis die Leben weg sind. Der Sieg selbst ist längst verbucht
  c_weiter() { if (this.phase !== 'won' || this.x) return false; this.fs = this.tick; this.naechste(); this.emit('weiter', { wer: this.wer }); return true; }
  naechste() { this.round++; this.phase = 'build'; if (this.map.weiche) this.emit('weiche', { n: this.gleis() }); this.ablauf(); if (this.hat('m21')) this.alle(); }
  c_mode({ id, mode }) { const t = this.tower(id); if (!t) return false; t.mode = mode; return true; }
  c_start() {
    if (this.phase !== 'build' || (this.round > this.max && !this.fs)) return false; this.vf = this.vf0 * eile(this.round);
    let ms = 0; const L = this.spawns = [];
    this.runde(this.round).forEach(([c, n, gap, x = ''], gi) => { if (gi) ms += GROUP_PAUSE; for (let i = 0; i < n; i++) { if (i) ms += gap; L.push({ at: this.tick + 1 + tkMs(ms), c, x }); } });
    this.si = 0; this.rndPops = 0; this.schild = this.hat('v12') ? 3 : 0; this.phase = 'fight'; for (const t of this.towers) { t.cool = 0; if (t.st.kind === 'plane') this.vorgabe(t); } this.hStart(); this.wStart(); this.aStart(); this.mStart(); this.jStart(); this.emit('start', { n: this.round }); return true;
  }
  // Fähigkeiten: Reihenfolge = Reihenfolge des Freischaltens und bleibt fest. t.cd zählt im Kampf herunter; je weiter unter 0, desto länger bereit.
  aboFix() { const has = new Set(this.towers.flatMap(abilsOf)); this.abo = this.abo.filter(k => has.has(k)); for (const k of has) if (k && !this.abo.includes(k)) this.abo.push(k); }
  owners(id) { const k = slotOf(id); return this.towers.filter(t => t.type === ABIL[id].type && t[k] != null && abilsOf(t).includes(id) && this.mein(t)); }
  next(id) { const k = slotOf(id); let b = null; for (const t of this.owners(id)) if (!b || t[k] < b[k]) b = t; return b; }
  c_abil({ id }) {
    if (!ABIL[id] || this.phase !== 'fight' || !this.gels.length) return false; const k = slotOf(id); let t = null; for (const o of this.owners(id)) if (o[k] <= 0 && (!t || o[k] < t[k]) && !(o.dust < ABIL[id].min) && (id !== 'angebot' || this.ang < (o.lvl >= 14 ? 2 : 1)) && (id !== 'klang' || this.gels.some(g => d2(g.x, g.y, o.x, o.y) <= o.st.R ** 2)) && this.gGeht(id, o)) t = o; if (!t) return false;
    const L = t.end ? t.grad : t.hero ? t.lvl : t.tiers[ABIL[id].path], P = this.kraft(id, ABIL[id].lv?.[L]); t[k] = this.full(t, id); this.emit('abil', { id, t, L }); this.buehne(id, t);
    if (t.end && t.type !== 'himmel') return this.fAbil(id, t); if (NEUE2.has(t.type)) return this.yAbil(id, t, P); if (HELFER.has(t.type)) return this.hAbil(id, t, P); if (WALD.has(t.type)) return this.wAbil(id, t, P); if (NEUE.has(t.type)) return this.xAbil(id, t, P); if (t.type === 'mambo' || t.type === 'echo') return this.lAbil(id, t, L); if (NEU.has(t.type)) return this.nAbil(id, t, L); if (HART.has(t.st.kind)) return this.gAbil(id, t, L);
    if (id === 'gewand') { t.robe = this.tick + tk(10); t.cool = Math.min(t.cool, 1); return true; }
    if (id === 'sturz') { const K = t.st, q = t.dust / 100, st = { dt: 0, see: true, bx: 4, pre: 0, D: Math.round(K.sturz.D * (t.robe > this.tick ? 2 : 1)), F: K.sturz.F, Z: K.sturz.Z, art: 'sturz' }, used = new Set(), n = Math.round(4 + K.sterne * 2 * q); t.dust = 0; t.los = false; for (let i = 0; i < n; i++) this.later(tk(.2) + tk(i * .09), { t, f: 'sturz', st, i, used }); return true; }
    if (id === 'feuer') { t.rage = this.tick + tk(L >= 14 ? 9 : 6); t.cool = Math.min(t.cool, 1); return true; }
    if (id === 'riese') { this.vonHinten({ t, D: L >= 17 ? 24 : 12, bx: 8, v: 620, big: 9 }); return true; }
    if (id === 'chili') { const vol = { used: new Set() }, D = L >= 20 ? 8 : L >= 13 ? 4 : L >= 7 ? 3 : 2, st = { D, first: 0, pre: 0, F: 54, Z: 10, dt: H, bx: 2, see: true, art: 'chili', burn: { F: 42, D: L >= 11 ? 2 : 1, n: 4, gap: tk(.5), Z: 12 } }, n = L >= 14 ? 22 : 12; for (let i = 0; i < n; i++) this.later(tk(.12) + tk(i * .11), { t, f: 'schauer', st, i, vol }); return true; }
    if (id === 'drache') { this.vonHinten({ t, D: L >= 17 ? 40 : 14, bx: 10, v: 400, big: 11, drache: 1 }); return true; }
    if (id === 'mann') { const u = this.tick + tk(L >= 14 ? 15 : 10); for (const o of this.towers) { o.mf = this.nass(o) ? .6 : .2; o.mann = u; } return true; }
    if (id === 'woge') { this.later(tk(.1), { t, f: 'welle', P: { D: L >= 17 ? 14 : 5, bx: L >= 17 ? 6 : 4, push: 420, gross: 1 } }); return true; }
    if (id === 'idee') { const u = this.tick + tk(L >= 14 ? 12 : 8); for (const o of this.towers) if (d2(o.x, o.y, t.x, t.y) <= t.st.R ** 2) o.idee = u; this.ideeT = u; this.alle(); return true; }
    if (id === 'wunder') { const z = (Math.imul(this.tick + 77, 2654435761) ^ Math.imul(this.popped + t.cnt, 40503)) >>> 7, art = ['geld', 'leben', 'blitz'][z % 3], v = L >= 17, m = art === 'geld' ? (v ? 800 : 350) : art === 'leben' ? (v ? 25 : 10) : 0; this.emit('wunder', { t, art, m }); if (art === 'geld') { this.verdient(t, m); } else if (art === 'leben') this.heil(m); else this.later(tk(.35), { t, f: 'blitzwelle', D: v ? 30 : 12 }); return true; }
    if (id === 'sabo') { this.sab = { t, until: Math.max(this.sab?.until || 0, this.tick) + tk(P.t), f: P.f }; if (P.big) for (const g of this.gels.slice()) { if (GELS[g.c].big) this.hit(g, Math.ceil(g.hp * P.big), t, { by: 'schatten' }); else if (g.fo && g.c > 9 && !g.dead) { g.hp = Math.ceil(g.hp / 2); } g.fo = false; } this.sweep(); return true; }
    if (id === 'post') { const L = this.towers.flatMap(o => abilsOf(o).filter(k => k !== 'post' && o[slotOf(k)] > 0).map(k => [o, slotOf(k), k])).sort((a, b) => b[0][b[1]] - a[0][a[1]]).slice(0, P.n); for (const [o, s] of L) o[s] = 0; this.geld(P.m); this.emit('post', { t, m: P.m, ids: L.map(q => q[2]) }); return true; }
    if (id === 'welle') { for (let i = 0; i < P.n; i++) this.later(tk(.1) + tk(i * 1.3), { t, f: 'welle', P }); return true; }
    if (id === 'teppich') { t.tep = { s: -1, i: 0, two: !!P.two, n: P.n / (P.two ? 2 : 1), st: { D: P.D, F: P.F, Z: P.Z, bx: P.bx, dt: E, pre: 0, see: true, mel: 1 } }; return true; }
    if (id === 'trommelf') { const st = { D: P.D, F: P.F, Z: P.Z, bx: 3, dt: E, pre: 0, see: true, size: 3 }, used = new Set(); const g0 = [...this.gels].sort(byProg)[0], w0 = g0 ? this.P.von(g0.s) : 0, len = this.P.bis(w0); let a = len, z = w0; for (const g of this.gels) if (this.P.von(g.s) === w0) { a = Math.min(a, g.s); z = Math.max(z, g.s); } z = Math.min(len, z + 90); for (let i = 0; i < P.n; i++) this.later(tk(.1) + tk(i * P.gap), { t, f: 'trommelf', st, used, i, s: L >= 5 ? null : z - (z - a) * i / (P.n - 1) }); return true; }
    if (id === 'enter') { const L = this.gels.filter(g => !g.dead && !g.zug).sort((a, b) => b.c - a.c || b.hp - a.hp || byProg(a, b)).slice(0, P.n); this.emit('enter', { t, gs: L, dur: tk(P.t) }); for (const g of L) this.later(this.fly ? tk(.3) : 0, { now: 1, t, f: 'enter', g, P }); return true; }
    if (id === 'fang') { let m = null; for (const g of this.gels) if (!g.dead && !g.zug && g.c <= P.max && (!m || g.c > m.c || (g.c === m.c && vor(g) > vor(m)))) m = g; if (!m) { t[k] = 0; return false; } if (P.D) this.hit(m, P.D, t, { by: 'angler' }); this.sweep(); if (!m.dead) this.zieh(m, 0, Math.max(700, vor(m) / 1.1), 1); this.emit('fang', { t, g: m }); return true; }
    if (id === 'klang') for (let i = 0; i < P.n; i++) this.later(i * tk(.5), { t, f: 'surge', x: t.x, y: t.y, R: t.st.R, P });
    else if (id === 'winter') { const S = this.storm; if (S) { S.left += P.n; S.until += tk(P.n); S.f = Math.max(S.f, P.f); } else this.storm = { t, left: P.n, next: this.tick, until: this.tick + tk(P.n), f: P.f }; }
    else { const vol = { used: new Set(), side: new Map() }, st = { D: P.D, first: 0, sec: P.sec, pre: P.pre, F: P.F, Z: P.Z, size: 0, rocket: id === 'salve' ? L : 0, dt: id === 'schauer' ? H : id === 'salve' ? S | E : 0, bx: id === 'regen' ? 1 : id === 'schauer' ? 2 : 4, see: true, burn: id === 'schauer' ? { F: 46, D: 1, n: 3, gap: tk(.5), Z: 10 } : null }; for (let i = 0; i < P.n; i++) this.later(tk(.12) + tk(i * P.gap), { t, f: id, st, i, vol }); }
    return true;
  }

  // ───────── Hilfen ─────────
  later(dt, o) { o.at = this.tick + dt; o.n = this.seq++; if (dt <= 0 && o.now) this.exec(o); else this.pend.push(o); return o; }
  unreserve(p) { if (p.res && p.g) p.g.res -= p.res; }
  // Prallt Schadensart b (Bits) an diesem Gelee ab?  st = Werte des Affen; Getarnte trifft nur, wer sie sieht.
  imm(g, b) { if (g.frosch > this.tick) return false; const i = g.c > 6 ? GELS[g.c].im : 0; return !!(i && b && (i & b) === b); }
  left(g) { return g.c <= 6 ? g.c : g.hp; }
  inRange(x, y, R, st, t) { const r = R * R, o = [], all = !st || st.see; for (const g of this.gels) if (!g.dead && (all || !g.cam) && d2(g.x, g.y, x, y) <= r && (!t || this.sieht(t, g))) o.push(g); return o; }
  target(t, R, skip, m = t.mode, st = t.st) {
    let b = null, bv = 0, spare = null, sv = 0; const r = R * R;
    for (const g of this.gels) {
      if (g.dead || (g.cam && !st.see)) continue; const d = d2(g.x, g.y, t.x, t.y); if (d > r || !this.sieht(t, g)) continue;
      const v = m === 'first' ? vor(g) : m === 'last' ? -vor(g) : m === 'close' ? -d : g.c;
      const better = (o, ov) => !o || v > ov || (v === ov && (vor(g) > vor(o) || (vor(g) === vor(o) && g.id < o.id)));
      if (g.res >= (g.c <= 6 ? g.c : g.hp) || (skip && skip.has(g)) || (st.dt && !this.offen(t) && this.imm(g, st.dt))) { if (better(spare, sv)) { spare = g; sv = v; } } else if (better(b, bv)) { b = g; bv = v; }
    }
    return b || spare;
  }
  area(x, y, F, Z, main, skip, st, t) { const L = this.inRange(x, y, F, st, t).filter(g => g !== main && !(skip && skip.has(g))).sort(byProg); if (main && !main.dead && d2(main.x, main.y, x, y) <= (F + 2) ** 2) L.unshift(main); L.length = Math.min(L.length, Z); return L; }
  lead(g, dt) { if (dt <= 0 || g.zug) return g.s; const free = Math.max(0, dt - Math.max(0, g.stopT - this.tick)); return Math.min(this.P.bis(g.s), g.s + GELS[g.c].v * this.vf / HZ * free * (1 - this.slowOf(g))); }

  // Schaden: entfernt bis zu D Schichten bzw. zehrt an der Hülle, zahlt aus, verbraucht Risse. o.dt Schadensart, o.bx Faktor gegen Brocken.
  hit(g, D, t, o = {}) {
    if (g.dead || g.tief || D <= 0) return 0; if (t?.mehr && !o.dot && o.direct !== false) D += t.mehr; if (o.dt && !this.offen(t) && this.imm(g, o.dt)) { if (g.pg !== this.tick) { g.pg = this.tick; this.emit('ping', { g, x: g.x, y: g.y }); } return 0; }
    if (g.weak > this.tick && GELS[g.c].big) D = Math.ceil(D * 1.25); if (g.stk && t && o.direct !== false && !o.dot) D += this.gesucht(g, t); if (o.direct !== false && !o.dot && this.wis) D += this.zuschlag(g, t, o.by); if (g.bern > this.tick || g.angst > this.tick) D *= 2;
    let bonus = 0, sp = null; const m = g.mark, G = GELS[g.c], c0 = g.c; g.grT = this.tick + tk(BAL.grow); if (G.big) D = D * (o.bx || 1) * (t?.brock || 1) + (o.plus || 0) + (t?.st?.grob && !o.dot && o.direct !== false ? t.st.grob : 0);
    if (m && o.direct !== false && m.t !== t && m.until > this.tick) { bonus = m.add; sp = m; if (--m.n <= 0) g.mark = null; }
    let n, b = 0;
    if (c0 <= 6) { n = Math.min(c0, D); b = Math.min(c0 - n, bonus); g.c -= n + b; this.pay(Math.max(0, Math.min(c0, g.low) - g.c)); g.low = Math.min(g.low, g.c); if (g.c <= 0) g.dead = true; }
    else { n = Math.min(g.hp, D); b = Math.min(g.hp - n, bonus); g.hp -= n + b; }
    if (t) (t.chef || t).pops += n; if (b) (m.t.chef || m.t).pops += b;
    this.emit('hit', { g, c0, c1: g.c, x: g.x, y: g.y, by: o.by, n: n + b });
    if (o.by !== 'geist') for (const q of this.towers) if (q.st.ghost && d2(g.x, g.y, q.x, q.y) <= q.st.R * q.st.R) q.soul = (q.soul || 0) + n + b;
    if (g.dead) this.zaehl(g); if (g.dead && g.gold) this.zahlt(g, c0); if (g.dead && g.stk) this.kopfgeld(g, c0); if (c0 > 6 && g.hp <= 0) this.burst(g, D - n, t, o);
    if (sp?.sp) { const S = sp.sp; this.emit('shard', { x: g.x, y: g.y, F: S.F }); for (const q of this.area(g.x, g.y, S.F, S.Z, null, new Set([g]), t?.st)) this.hit(q, S.D, sp.t, { direct: false, by: 'eis', dt: I }); }
    return n + b;
  }
  // Hülle platzt: der erste Inhalt bleibt dasselbe Objekt, die anderen rutschen dahinter heraus. Restschaden trifft den ersten.
  burst(g, rest, t, o) {
    const c = g.c, K = inhalt(c, this.round), big = GELS[c].big; if (g.arm) { g.arm = 0; g.stopT = Math.min(g.stopT, this.tick); } this.pay(big ? 12 * big * big : c >= 10 ? 3 : 1); if (big && g.gold) this.zahlt(g, c); if (big && g.stk) this.kopfgeld(g, c); if (big) this.trophaee(g, t); this.emit('burst', { g, c, x: g.x, y: g.y });
    K.forEach((k, i) => { const q = i ? { ...g, id: this.nextId++, slow: g.slow.slice(), mark: null, res: 0, dead: false, zug: null, brT: 0, szT: 0, fest: 0, gold: null, stk: null, _a: null } : g; q.c = q.low = q.top = k; q.hp = q.hp0 = this.hp(k, g.fo); if (i) { q.s = Math.max(this.P.von(g.s), g.s - i * (big ? 26 : 13)); this.P.at(q.s, q); this.born.push(q); } });
    if (rest > 0 && !big) this.hit(g, rest, t, { ...o, direct: false });
  }
  // Alle Münzen außer dem Verkaufserlös laufen hier durch: „Halbes Geld“ und „Volle Kasse“
  geld(m) { m = Math.round(m * this.gf); this.nehme(m); return m; }
  heil(n) { if (this.regel !== 'pur') this.lives += n; }
  hp(c, f) { const h = hpOf(c, f) * (this.regel === 'zaeh' && GELS[c].big ? 2 : 1); return !h || !eng(this.round) ? h : c === 11 ? h * KANDIS : GELS[c].big ? Math.round(h * zaeh(this.round)) : h; }
  // Schichten, die noch in einem Gelee stecken
  summe(c, f, h = this.hp(c, f)) { return c <= 6 ? c : h + inhalt(c, this.round).reduce((s, k) => s + this.summe(k, f), 0); }
  drin(g) { return eng(this.round) ? this.summe(g.c, g.fo, g.hp) : layers(g.c, g.fo, g.hp); }
  pay(n) { if (!n) return; const e = BAL.payEvery(this.round) / (this.gf || 1e-9), a = Math.floor(this.rndPops / e); this.rndPops += n; this.popped += n; const m = Math.floor(this.rndPops / e) - a; this.nehme(m); this.gage(m); }
  stop(g, dt, max = tk(BAL.stopMax)) { if (g.dead || g.tief || GELS[g.c].big || this.tick < g.stopT || this.tick < g.guardT) return; g.stopT = this.tick + Math.min(dt, max); g.guardT = g.stopT + tk(BAL.stopGuard); }
  slow(g, s) { if (g.dead || g.tief) return; const L = g.slow; for (const o of L) if (o.f === s.f) { o.until = Math.max(o.until, this.tick + s.t); return; } L.push({ f: s.f, until: this.tick + s.t }); }
  slowOf(g) { let f = 0; for (const o of g.slow) if (o.until > this.tick && o.f > f) f = o.f; for (const z of this.zones) if (z.f > f && d2(z.x, z.y, g.x, g.y) <= z.F * z.F) f = z.f; if (this.storm && f < this.storm.f) f = this.storm.f; if (f && GELS[g.c].big) f *= BAL.bigSlow; if (this.sab && f < this.sab.f) f = this.sab.f; if (this.hreg) { const h = GELS[g.c].big ? this.hreg.fb : this.hreg.f; if (f < h) f = h; } if (g.fes > this.tick && f < g.ff) f = g.ff; return f; }
  mark(g, M, t) { if (g.dead || g.tief) return; const o = g.mark, u = this.tick + M.t; if (o && o.until > this.tick && (o.add > M.add || (o.add === M.add && o.max > M.n))) return; g.mark = { n: o && o.until > this.tick && o.add === M.add && o.max === M.n ? Math.max(o.n, M.n) : M.n, max: M.n, add: M.add, until: u, sp: M.sp, t }; }
  // Zuckerguss und Nachwachsen abziehen
  peel(g) { if (g.dead || g.tief) return; if (g.fo && g.c > 9) g.hp = Math.max(1, Math.ceil(g.hp / 2)); g.fo = g.re = false; }
  push(g, d, all) { if (!g.dead && !g.tief && !g.zug && this.lose(g) && (all || !GELS[g.c].big)) { const v = this.P.von(g.s); g.rk = (g.rk || 0) + Math.min(d, g.s - v); g.s = Math.max(v, g.s - d); this.P.at(g.s, g); } }

  // ───────── Angriffe ─────────
  attack(t) {
    const st = t.st; if (FART.has(st.kind)) return this.fAngriff(t, st); if (st.kind === 'sky') { if (!this.sky(t)) return false; const f = this.eile(t); if (f && !(t.cool <= 5)) t.cool = Math.round(t.cool / (1 + f)); return true; }
    if (st.kind === 'mortar') return this.moerser(t, st); if (st.bl || st.sw) return false; if (st.kind === 'plane') return this.flieger(t, st); if (st.kind === 'jet') return this.strahl(t, st); if (st.kind === 'boot') return this.boot(t, st); if (st.kind === 'angel') return this.angel(t, st); if (WART.has(st.kind)) return this.wAngriff(t, st); if (XART.has(st.kind)) return this.xAngriff(t, st); if (YART.has(st.kind)) return this.yAngriff(t, st); if (HART.has(st.kind)) return this.gAngriff(t, st);
    const g0 = this.target(t, st.R); if (!g0) return false; this.pause(t, st.I); if (st.kind === 'fire') { this.fire(t, st, g0); return true; } if (st.kind === 'echo') { this.klangwelle(t, st); return true; }
    const vol = { used: new Set(), side: new Map() }; st.shots.forEach((dt, i) => { if (!dt) this.shot(t, st, i, vol); else this.later(dt, { t, f: 'shot', st, i, vol }); }); return true;
  }
  eile(t) { return (t.eil || 0) + (this.jwT > this.tick ? .5 : 0) + (t.mann > this.tick ? t.mf : 0) + (t.vor > this.tick ? .15 : 0) + (t.tf > this.tick ? t.tfK : 0) + (t.st.wut ? this.wut(t) : 0) + (t.st.frueh && this.phase === 'fight' && this.tick <= this.rs + t.st.frueh ? 1 : 0); }
  // Wartezeit bis zum nächsten Angriff, mit Schnellfeuer und dem Ansporn des Helden
  pause(t, I) { t.cool = t.rage > this.tick ? Math.max(3, Math.round(I / (t.st.rag || 4))) : I; const f = this.eile(t); if (f) t.cool = Math.max(1, Math.round(t.cool / (1 + f))); }
  // Mörser: wartet, bis beim Einschlag etwas im Kreis ist, und schießt dann auf seinen Zielpunkt
  moerser(t, st) {
    const dt = this.fly ? tk(BAL.wurf) : 0, F = st.F * .8, q = {}; if (!this.gels.some(g => !g.dead && (!g.cam || st.see || st.reveal) && d2(g.x, g.y, t.ax, t.ay) <= (st.F + 130) ** 2 && (this.P.at(this.lead(g, dt), q), d2(q.x, q.y, t.ax, t.ay) <= F * F))) return false;
    this.pause(t, st.I); t.nl = 0; st.shots.forEach((d, i) => { if (!d) this.nuss(t, st, i); else this.later(d, { t, f: 'nuss', st, i }); }); return true;
  }
  nuss(t, st, i) { const n = t.cnt++, a = n * 2.4, r = st.streu * (n * 7 % 5) / 4, x = t.ax + Math.cos(a) * r, y = t.ay + Math.sin(a) * r, dt = this.fly ? tk(BAL.wurf) : 0; this.emit('lob', { t, x, y, dt, mrs: 1, size: st.size, i }); this.later(dt, { now: 1, t, f: 'boom', st, g: null, s: 0, x, y, vol: { side: new Map() } }); }
  // Doppeldecker: fliegt seine Bahn, dem stärksten Gelee nach oder den Bombenteppich
  flug(t, T) {
    if (t.flz) return void this.fFlug(t, T); const K = t.st.flug, C = t.tep; let x, y, v = K.v * 1.35 / HZ; t.fh = Math.min(1, t.fh + 1.6 / HZ);
    if (C && C.s >= 0) { C.s = Math.max(0, C.s - this.P.len / HZ / 3.6); const w0 = C.w || 0; const q = this.P.at(w0 + C.s, {}); t.fx = q.x; t.fy = q.y; while (C.i < C.n && C.s <= this.P.len * (1 - (C.i + .5) / C.n)) { const s = this.P.len * (1 - (C.i + .5) / C.n), p = this.P.at(w0 + s, {}), z = this.P.at(w0 + Math.max(0, s - 6), {}), l = Math.hypot(p.x - z.x, p.y - z.y) || 1, nx = (p.y - z.y) / l, ny = (z.x - p.x) / l; C.i++; for (const o of C.two ? [-36, 36] : [0]) this.abwurf(t, C.st, p.x + nx * o, p.y + ny * o); } if (C.s <= 0) t.tep = null; return; }
    if (C) { if (C.w == null) { const n = this.P.ab.map(a => this.gels.filter(g => this.P.von(g.s) === a).length); C.w = n.indexOf(Math.max(...n)) * BAHN; } const q = this.P.at(C.w + this.P.len, {}); x = q.x; y = q.y; v = 1500 / HZ; if (d2(x, y, t.fx, t.fy) <= v * v) C.s = this.P.len; }
    else {
      t.fa += K.v / (K.jagd ? 60 : (K.rx + K.ry) / 2) / HZ; let g = K.jagd && t.jg && !t.jg.dead && T % 25 ? t.jg : null; if (K.jagd && !g) g = t.jg = this.target(t, 3000, null, 'strong');
      if (g) { x = g.x + Math.cos(t.fa) * 52; y = g.y + Math.sin(t.fa) * 34; v *= 1.5; } else { x = t.ax + Math.cos(t.fa) * K.rx; y = t.ay + Math.sin(t.fa) * K.ry; }
    }
    const d = Math.hypot(x - t.fx, y - t.fy), f = d > v ? v / d : 1; t.fx += (x - t.fx) * f; t.fy += (y - t.fy) * f;
    const B = t.st.bomb; if (B && !C) { t.bt = (t.bt ?? 0) - 1; if (t.bt <= 0 && this.gels.some(g => !g.dead && (B.see || !g.cam) && d2(g.x, g.y, t.fx, t.fy) <= B.near * B.near)) { t.bt = B.every; for (let i = 0; i < B.n; i++) if (!i) this.exec({ t, f: 'frucht', st: B }); else this.later(i * tk(.14), { t, f: 'frucht', st: B }); } }
  }
  abwurf(t, st, x, y) { const dt = this.fly ? tk(.34) : 0; this.emit('lob', { t, x, y, dt, fall: 1, mel: st.mel || 0 }); this.later(dt, { now: 1, t, f: 'boom', st, g: null, s: 0, x, y, vol: { side: new Map() } }); }
  // Nüsse rundum. Jede trifft das erste Gelee auf ihrer Bahn, mit Zielsuche ein eigenes Gelee in Reichweite.
  flieger(t, st) {
    const L = this.inRange(t.fx, t.fy, st.R, st); if (!L.length) return false; this.pause(t, st.I); const Z = [], got = new Map(), max = g => GELS[g.c].big ? 3 : 1, V = 900, frei = L.filter(g => !(st.dt && this.imm(g, st.dt)) && g.res < this.left(g));
    const auf = (g, d, i) => { got.set(g, (got.get(g) || 0) + 1); const dt = this.fly ? Math.max(2, Math.ceil(d / V * HZ)) : 0, res = Math.min(this.left(g), st.D); g.res += res; Z.push({ g, dt, i }); this.later(dt, { now: 1, t, f: 'nut', st, g, add: 0, res }); };
    const such = (n, i0) => { const M = frei.length ? frei : L; M.sort(t.mode === 'last' ? (a, b) => -byProg(a, b) : t.mode === 'strong' || st.flug.jagd ? (a, b) => b.c - a.c || byProg(a, b) : t.mode === 'close' ? (a, b) => d2(a.x, a.y, t.fx, t.fy) - d2(b.x, b.y, t.fx, t.fy) : byProg); for (let i = 0, k = 0; i < n && k < n * 3; k++) { const g = M[k % M.length]; if ((got.get(g) || 0) >= (st.flug.jagd > 1 ? 9 : max(g))) { if (k >= M.length) break; continue; } auf(g, Math.hypot(g.x - t.fx, g.y - t.fy), i0 + i++); } };
    if (st.ziel) such(st.n, 0); else {
      const a0 = t.cnt * .37; for (let i = 0; i < st.n; i++) { if (st.spuer && (t.sn = (t.sn || 0) + 1) % st.spuer === 0) { such(1, i); continue; } const a = a0 + i / st.n * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a); let b = null, bd = 1e9; for (const g of L) { if ((got.get(g) || 0) >= max(g)) continue; const dx = g.x - t.fx, dy = g.y - t.fy, al = dx * ux + dy * uy, w = st.w + (GELS[g.c].big || 0) * 14; if (al >= -10 && al < bd && Math.abs(dx * uy - dy * ux) <= w) { bd = al; b = g; } } if (b) auf(b, Math.max(0, bd), i); else Z.push({ a, dt: Math.ceil(st.R / V * HZ), i }); }
    }
    if (st.wing) such(st.wing, 100); t.cnt++; this.emit('ring', { t, x: t.fx, y: t.fy, R: st.R, Z }); return true;
  }
  // Wasserstrahl: dreht sich zum Zielpunkt und trifft auf seiner Linie
  dreh(t) { const d = ang(Math.atan2(t.ay - t.y, t.ax - t.x) - t.dir), m = t.st.turn / HZ; t.dir = ang(t.dir + clamp(d, -m, m)); const K = t.st.rk; if (!K) return; t.rt = (t.rt ?? 0) - 1; if (t.rt > 0 || !this.gels.length) return; const used = new Set(); for (let i = 0; i < K.n; i++) { const g = this.target(t, Math.max(430, t.st.R), used, 'first', K); if (!g) break; if (used.has(g)) used.clear(); used.add(g); t.rt = K.every; const d = Math.hypot(g.x - t.x, g.y - t.y), dt = this.fly ? Math.max(6, Math.ceil(d / 700 * HZ)) + i : 0, s = this.lead(g, dt), q = this.P.at(s, {}); this.emit('lob', { t, x: q.x, y: q.y, dt, flasche: 1, i }); this.later(dt, { now: 1, t, f: 'boom', st: K, g, s, x: q.x, y: q.y, vol: { side: new Map() } }); } }
  strahl(t, st) {
    this.pause(t, st.I); const got = new Map(), L = this.inRange(t.x, t.y, st.R, st), len = [], P = st.push;
    for (const da of st.ang) for (const o of st.off) {
      const a = t.dir + da * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), hits = []; for (const g of L) { if (g.dead || (got.get(g) || 0) >= (GELS[g.c].big ? 3 : 2)) continue; const dx = g.x - t.x - uy * o, dy = g.y - t.y + ux * o, al = dx * ux + dy * uy; if (al >= 0 && al <= st.R && Math.abs(dx * uy - dy * ux) <= st.w + (GELS[g.c].big || 0) * 12) hits.push([al, g]); }
      hits.sort((p, q) => p[0] - q[0] || p[1].id - q[1].id); const H = hits.slice(0, st.Z); len.push(H.length >= st.Z ? H[H.length - 1][0] : st.R);
      H.forEach(([, g], i) => { got.set(g, (got.get(g) || 0) + 1); const no = this.imm(g, st.dt), x = g.x, y = g.y; this.hit(g, st.D, t, { by: 'wasser', dt: st.dt, bx: st.bx }); if (st.nass) g.nass = this.tick + st.nass; if (no) return; if (st.slow) this.slow(g, st.slow); if (P && g.c <= P.max) this.push(g, P.d); if (st.sec && !i) for (const q of this.area(x, y, st.sec.F, st.sec.n, null, new Set([g]), st)) { this.hit(q, st.sec.D, t, { by: 'wasser', dt: st.dt }); if (st.slow && !this.imm(q, st.dt)) this.slow(q, st.slow); } });
    }
    this.emit('jet', { t, len }); return true;
  }
  // Kapitän: jede Salve verteilt sich auf die Gelees in Reichweite, links wie rechts. Dazu Früchte und jede zweite Salve die Kanonen.
  boot(t, st) {
    const L = this.inRange(t.x, t.y, st.R, st); if (!L.length) return false; const g0 = this.target(t, st.R), sort = t.mode === 'last' ? (a, b) => -byProg(a, b) : t.mode === 'strong' ? (a, b) => b.c - a.c || byProg(a, b) : t.mode === 'close' ? (a, b) => d2(a.x, a.y, t.x, t.y) - d2(b.x, b.y, t.x, t.y) : byProg; L.sort(sort); this.pause(t, st.I); t.cnt++;
    if (g0) { const a = Math.atan2(g0.y - t.y, g0.x - t.x) + Math.PI / 2, d = ang(a - t.dir); t.dir = ang(Math.abs(d) > Math.PI / 2 ? a + Math.PI : a); }   // Breitseite zum Ziel, auf dem kürzesten Weg
    const Z = [], salve = (n, D, dt, i0, dot) => { const M = L.filter(g => !(dt && !this.offen(t) && this.imm(g, dt)) && g.res < this.left(g)), F = M.length ? M : L; for (let i = 0, k = 0; i < n && k < n * 4; k++) { const g = F[k % F.length]; if (k >= F.length && g.res >= this.left(g)) { if (k >= F.length * 2) break; continue; } const f = this.fly ? Math.max(2, Math.ceil(Math.hypot(g.x - t.x, g.y - t.y) / 1000 * HZ)) + (i >> 2) : 0, res = Math.min(this.left(g), D); g.res += res; Z.push({ g, dt: f, i: i0 + i++ }); this.later(f, { now: 1, t, f: 'nut', st: { dt, D, first: 0, bx: 1, see: st.see, dot }, g, add: 0, res }); } };
    salve(st.n, st.D, st.dt, 0); if (st.neben) salve(st.neben.n, st.neben.D, 0, 100); if (st.traube && t.cnt % 2) salve(st.traube.n, st.traube.D, st.traube.dt, 200, st.traube.dot); this.emit('salve', { t, Z });
    const K = st.kan; if (K && t.cnt % K.every === 0) { const used = new Set(); for (let i = 0; i < K.n; i++) { const g = this.target(t, st.R, used, t.mode === 'first' && i % 2 ? 'strong' : t.mode, K); if (!g) break; if (used.has(g)) used.clear(); used.add(g); const dt = this.fly ? tk(.34) + i * 2 : 0, s = this.lead(g, dt), q = this.P.at(s, {}); this.emit('lob', { t, x: q.x, y: q.y, dt, bord: K.bord, i }); this.later(dt, { now: 1, t, f: 'boom', st: K, g, s, x: q.x, y: q.y, vol: { side: new Map() } }); } }
    return true;
  }
  // Angler: Schnur, Speer und Netz, je nachdem, was er hat
  angel(t, st) {
    const g0 = this.target(t, st.R); if (!g0) return false; this.pause(t, st.I); t.cnt++; t.dir = Math.atan2(g0.y - t.y, g0.x - t.x); const H = st.haken, F = this.fly;
    if (H) { const used = new Set(), gs = []; for (let i = 0; i < H.n; i++) { let g = null, bv = -1; if (H.zug) { for (const q of this.gels) if (!q.dead && !used.has(q) && (st.see || !q.cam) && this.ziehbar(q) && d2(q.x, q.y, t.x, t.y) <= st.R * st.R && vor(q) > bv && this.sieht(t, q)) { bv = vor(q); g = q; } } g ||= this.target(t, st.R, used); if (!g || used.has(g)) break; used.add(g); gs.push(g); }
      const dt = F ? tk(.2) : 0; this.emit('angel', { t, gs, dt, zug: H.zug ? H.zug.bis || 'd' : '' }); for (const g of gs) this.later(dt, { now: 1, t, f: 'haken', st, g }); }
    if (st.speer) { const K = st.speer, g = this.target(t, st.R, null, t.mode, K); if (g) { const dt = F ? Math.max(3, Math.ceil(Math.hypot(g.x - t.x, g.y - t.y) / 1100 * HZ)) : 0; this.emit('speer', { t, g, dt, x: g.x, y: g.y, R: st.R }); this.later(dt, { now: 1, t, f: 'speer', st, g }); } }
    if (st.netz && (!H || t.cnt % 2 || !H.zug)) { const K = st.netz, L = this.inRange(t.x, t.y, st.R, st, t).filter(g => !GELS[g.c].big && this.tick >= g.guardT); let m = null, bv = 0; for (const g of L) { let v = 0; for (const q of L) if (d2(q.x, q.y, g.x, g.y) <= K.F * K.F) v++; if (v > bv || (v === bv && m && g.s > m.s)) { bv = v; m = g; } } m ||= g0; const dt = F ? tk(.3) : 0, s = this.lead(m, dt), q = this.P.at(s, {}); this.emit('netz', { t, x: q.x, y: q.y, dt, F: K.F }); this.later(dt, { now: 1, t, f: 'netz', K, x: q.x, y: q.y }); }
    return true;
  }
  // Jedes Gelee lässt sich zusammen höchstens anderthalb Weglängen zurückbringen, danach steht es fest. Sonst könnte eine Runde ewig dauern.
  lose(g) { return !(g.rk > this.P.len * 1.5); }
  ziehbar(g) { return this.lose(g) && !GELS[g.c].big && !g.zug && !(g.zugT > this.tick); }
  // Zurückziehen: das Gelee rutscht den Weg entlang bis zur Stelle s. luft = es fliegt im Bogen.
  zieh(g, s, v, luft) { if (g.dead || g.tief) return; s = Math.max(this.P.von(g.s), s); g.rk = (g.rk || 0) + Math.max(0, g.s - s); g.zug = { to: s, v, von: g.s, luft }; g.stopT = Math.min(g.stopT, this.tick); }
  fangen(t, K, x, y, L, dur = K.t) { let n = 0; for (const g of L) { if (GELS[g.c].big || g.zug) continue; const frei = this.tick >= g.guardT || g.stopT <= this.tick; this.hit(g, K.D, t, { by: 'angler', dt: K.dt }); if (g.dead || !frei) continue; this.stop(g, dur, dur); if (g.stopT > this.tick) { g.netz = g.stopT; n++; if (K.zap) for (let i = 1; i <= Math.round(dur / HZ * 2); i++) this.later(i * tk(.5), { t, f: 'zap', g, D: K.zap / 2 }); } } return n; }
  // Spinnerin der See: drei Netze liegen auf dem Weg in Reichweite. Jedes Gelee hängt je Netz einmal fest.
  netze(t) {
    const K = t.st.netz; if (!t.ntz) { const q = {}, S = []; for (const s of this.P.schritte(20, 20, 8)) { this.P.at(s, q); if (d2(q.x, q.y, t.x, t.y) <= t.st.R ** 2 && this.sieht(t, { s })) S.push(s); } const n = Math.min(K.liegt, S.length); t.ntz = Array.from({ length: n }, (_, i) => { const s = S[Math.floor(S.length * (n - i - .35) / n)], p = this.P.at(s, {}); return { s, x: p.x, y: p.y, id: t.id * 10 + i }; }); }
    for (const N of t.ntz) { const L = this.gels.filter(g => !g.dead && !g.zug && g.c < 12 && Math.abs(this.P.kan(g.s) - this.P.kan(N.s)) < 9 && !(g.nz === N.id)); if (!L.length) continue; for (const g of L) g.nz = N.id; if (this.fangen(t, K, N.x, N.y, L)) this.emit('fangt', { x: N.x, y: N.y, n: L.length }); }
  }
  shot(t, st, i, vol) {
    let g = null; if (st.kind !== 'drum') {
      if (st.rocket >= 5 && i === 1 && vol.strong && !vol.strong.dead) g = vol.strong; else g = this.target(t, st.R, i && (st.rocket >= 4 || st.spread) ? vol.used : null);
      if (!g) return; if (st.rocket >= 5 && !i) { for (const q of this.inRange(t.x, t.y, st.R, st, t)) if (q !== g && (!vol.strong || q.c > vol.strong.c)) vol.strong = q; } vol.used.add(g);
      t.dir = Math.atan2(g.y - t.y, g.x - t.x);
    }
    const d = g ? Math.hypot(g.x - t.x, g.y - t.y) : 0, F = this.fly;
    if (st.kind === 'nut' || st.kind === 'roll') {
      t.cnt++; const teil = st.staub && (t.stc = (t.stc || 0) + 1) % st.staub === 0 ? 1 : 0; if (st.komet && t.cnt % st.komet.every === 0) { const K = st.komet, dt = F ? tk(.34) : 0, s = this.lead(g, dt), p = this.P.at(s, {}); this.emit('lob', { t, x: p.x, y: p.y, dt, komet: K.size }); this.later(dt, { now: 1, t, f: 'boom', st: K, g, s, x: p.x, y: p.y, teil, vol: { side: new Map() } }); return; }
      if (st.smoke && t.cnt % st.smoke.every === 0) { const dt = F ? tk(.26) : 0, s = this.lead(g, dt), p = this.P.at(s, {}); this.emit('lob', { t, x: p.x, y: p.y, dt, smoke: 1 }); this.later(dt, { now: 1, t, f: 'smoke', st, x: p.x, y: p.y }); }
      if (st.stick && t.cnt % st.stick.every === 0) { const m = this.target(t, st.R, null, 'strong'), dt = F ? tk(.2) : 0; this.emit('stick', { t, g: m, dt, big: st.stick.D }); this.later(dt + tk(.8), { t, f: 'stick', st, g: m }); }
      const puls = t.pul ? st.D * (st.puls - 1) : 0, add = (st.crit && t.cnt % st.crit.every === 0 ? st.crit.add : 0) + (st.mitte && t.cnt % st.mitte === 0 ? st.D : 0) + puls; if (puls) t.pul = 0; const dt = F ? Math.max(2, Math.ceil(d / (st.vel || BAL.nutSpeed) * HZ)) : 0, res = st.kind === 'nut' ? Math.min(this.left(g), st.D + st.first + add) : 0; g.res += res;
      this.emit('throw', { t, g, dt, crit: !!add, big: st.big || 0 }); this.later(dt, { now: 1, t, f: st.kind === 'nut' ? 'nut' : 'roll', st, g, add, res, teil, weit: st.weit && t.cnt % st.weit === 0 ? 1 : 0 });
    } else if (st.kind === 'drum') this.drum(t, st);
    else if (st.kind === 'bomb') {
      const dt = !F ? 0 : st.rocket ? Math.max(4, Math.ceil(d / BAL.rocket * HZ)) : tk(st.steig || BAL.lob), s = this.lead(g, dt), p = this.P.at(s, {});
      this.emit('lob', { t, x: p.x, y: p.y, dt, rocket: st.rocket || 0, size: st.size }); const zwei = st.zwei && (t.dk = (t.dk || 0) + 1) % st.zwei === 0 ? 1 : 0; this.later(dt, { now: 1, t, f: 'boom', st, g, s, x: p.x, y: p.y, zwei, vol: { side: new Map() } });
    } else if (st.kind === 'ice') {
      const dt = F ? tk(BAL.ice) : 0, s = this.lead(g, dt), p = this.P.at(s, {}); this.emit('ice', { t, x: p.x, y: p.y, dt }); this.later(dt, { now: 1, t, f: 'ice', st, g, x: p.x, y: p.y });
    } else if (st.kind === 'ray') this.ray(t, st);
  }
  exec(p) {
    const { t, st, g } = p;
    if (p.f === 'shot') this.shot(t, st, p.i, p.vol); else if (p.f === 'tanz') this.tanz(p); else if (this.wExec(p) || this.gExec(p) || this.nExec(p) || this.aExec(p) || this.mExec(p) || this.xExec(p) || this.yExec(p) || this.fExec(p)) return;
    else if (p.f === 'nut') {
      this.unreserve(p); let m = g; if (g.dead || g.tief) { m = null; let b = 60 * 60; for (const q of this.gels) { const d = d2(q.x, q.y, g.x, g.y); if (!q.dead && (st.see || !q.cam) && d < b) { b = d; m = q; } } if (!m) return; }
      const x = m.x, y = m.y, done = new Set([m]), O = { by: t.type, dt: st.dt, bx: st.bx }; if (st.open) m.cam = m.wt = false; const ge = st.entl && m.cam; if (st.weak && GELS[m.c].big) m.weak = this.tick + st.weak; this.hit(m, st.D + st.first + p.add, t, O); if (ge) this.entlarven(m, st.entl); if (st.halt) this.stop(m, st.halt); if (st.stoss) this.push(m, st.stoss); if (st.slow && !this.imm(m, st.dt)) this.slow(m, st.slow); if (st.dot && !m.dead) { m.glut = this.tick + st.dot.gap * st.dot.n; for (let i = 1; i <= st.dot.n; i++) this.later(i * st.dot.gap, { t, f: 'dot', g: m, D: st.dot.D }); }
      if (st.pop) { this.emit('boom', { x, y, F: st.pop.F, small: true, by: t.type }); for (const q of this.area(x, y, st.pop.F, st.pop.Z, null, done, st)) { done.add(q); this.hit(q, st.pop.D, t, { by: 'knall', dt: st.pop.dt, bx: st.bx }); } }
      if (p.add && st.crit?.near) for (const q of this.area(x, y, st.crit.near.F, st.crit.near.n, null, done, st)) { done.add(q); this.hit(q, st.crit.near.D, t, O); }
      if (st.chain) { let cx = x, cy = y; for (let i = 0; i < st.chain.n; i++) { let b = null; for (const q of this.gels) if (!q.dead && (st.see || !q.cam) && !done.has(q) && d2(q.x, q.y, cx, cy) <= st.chain.d ** 2 && (!b || q.c > b.c || (q.c === b.c && (q.s > b.s || (q.s === b.s && q.id < b.id))))) b = q; if (!b) break; done.add(b); this.emit('jump', { x: cx, y: cy, x2: b.x, y2: b.y, i }); cx = b.x; cy = b.y; this.hit(b, st.chain.D, t, O); } }
      if (st.sec) for (const q of this.area(x, y, st.sec.F, st.sec.n, null, done, st)) { if (st.open) q.cam = q.wt = false; this.hit(q, st.sec.D, t, O); if (st.slow && !this.imm(q, st.dt)) this.slow(q, st.slow); if (st.brand) this.brand(t, st.brand, q); }
      if (st.brand) this.brand(t, st.brand, m); if (st.frost) this.kalt(t, st, x, y); if (st.traum) this.traeumen(t, st, x, y); if (st.herd && t.cnt % st.herd.every === 0) this.herd(t, st.herd, x, y); if (p.teil || p.weit || st.msk) this.nachher(p, m, x, y);
    } else if (p.f === 'roll') {
      const s = g.s, r = { t, D: st.D, dt: st.dt, bx: st.bx, Z: st.Z, add: p.add, s, end: Math.max(this.P.von(s), s - st.len), hit: new Set(), big: st.big, id: this.seq++ };
      if (!g.dead) this.rollHit(r, g);
      if (this.fly) { this.rolls.push(r); this.emit('roll', { r }); } else for (const q of this.gels.filter(q => { const z = this.P.auf(q.s, s); return z <= s && z >= r.end; }).sort(byProg)) if (r.hit.size < r.Z) this.rollHit(r, q);
    } else if (p.f === 'glut') { this.emit('wave', { x: p.x, y: p.y, R: p.R, hot: true }); for (const q of this.area(p.x, p.y, p.R, p.Z, null, null, t.st)) this.hit(q, p.D, t, { by: 'hitze', dt: H, dot: 1 }); }
    else if (p.f === 'fire') { this.emit('fire', { c: p.c, r: p.r, i: p.i }); const done = new Set(); for (const [x, y] of p.c) for (const q of this.area(x, y, p.r, p.Z, null, done, t.st)) { done.add(q); this.hit(q, p.D, t, { by: 'hitze', dt: H, dot: 1 }); if (p.slow) this.slow(q, p.slow); } }
    else if (p.f === 'surge') { this.emit('wave', { x: p.x, y: p.y, R: p.R, storm: true }); for (const q of this.area(p.x, p.y, p.R, p.P.Z)) { this.hit(q, p.P.D, t, { by: 'trommel', dt: M, bx: 3 }); this.push(q, p.P.push); } }
    else if (p.f === 'regen') { const L = st.quer ? this.gels.filter(g => !g.dead && g.res < this.left(g)) : [], m = L.length ? L[p.i * .618034 % 1 * L.length | 0] : this.target(t, 2000, null, t.mode, st); if (m) { const dt = this.fly ? tk(.3) : 0, res = Math.min(this.left(m), st.D); m.res += res; this.emit('rain', { t, g: m, dt, i: p.i }); this.later(dt, { now: 1, t, f: 'nut', st, g: m, add: 0, res }); } }
    else if (p.f === 'salve') { let m = this.target(t, 2000, p.vol.used, 'strong', st); if (m) { if (p.vol.used.has(m)) p.vol.used.clear(); p.vol.used.add(m); const dt = this.fly ? Math.max(6, Math.min(tk(.7), Math.ceil(Math.hypot(m.x - t.x, m.y - t.y) / BAL.rocket * HZ))) : 0, s = this.lead(m, dt), q = this.P.at(s, {}); this.emit('lob', { t, x: q.x, y: q.y, dt, rocket: st.rocket, up: 1 }); this.later(dt, { now: 1, t, f: 'boom', st, g: m, s, x: q.x, y: q.y, vol: p.vol }); } }
    else if (p.f === 'schauer') { const m = this.dense(p.vol.used, st.F); if (m) { p.vol.used.add(m); const dt = this.fly ? tk(.42) : 0, s = this.lead(m, dt), q = this.P.at(s, {}); this.emit('lob', { t, x: q.x, y: q.y, dt, ...(st.art === 'chili' ? { chili: 1, i: p.i } : { komet: 4 }), sky: 1 }); this.later(dt, { now: 1, t, f: 'boom', st, g: m, s, x: q.x, y: q.y, vol: p.vol }); } }
    else if (p.f === 'blitzwelle') { this.emit('blitzwelle', { t, x: t.x, y: t.y }); for (const q of this.gels.slice()) this.hit(q, p.D, t, { by: 'blitz', dt: 0, bx: 8 }); this.sweep(); }
    else if (p.f === 'sturz') this.fall(t, st, p.used, 'sturz', p.i);
    else if (p.f === 'smoke') { const K = st.smoke; this.emit('smoke', { x: p.x, y: p.y, F: K.F }); for (const q of this.area(p.x, p.y, K.F, K.Z)) { q.cam = q.wt = false; this.push(q, K.d); } }
    else if (p.f === 'stick') { const K = st.stick, x = g.x, y = g.y; this.emit('boom', { x, y, F: K.F, stick: K.D }); if (!g.dead && !g.leak) this.hit(g, K.D, t, { by: 'knall', bx: K.bx }); for (const q of this.area(x, y, K.F, K.Z, null, new Set([g]))) this.hit(q, K.sD, t, { by: 'knall', dt: S | E, bx: K.bx }); }
    else if (p.f === 'burn') this.brenn(t, p.B, p.x, p.y);
    else if (p.f === 'nuss') this.nuss(t, st, p.i);
    else if (p.f === 'haken') { if (g.dead || g.leak || g.tief) return; const H = st.haken, Q = H.zug, x = g.x, y = g.y, z = Q && this.ziehbar(g) && !this.imm(g, st.dt); this.beifang(g); this.hit(g, H.D, t, { by: 'angler', dt: st.dt }); if (!z || g.dead) return; g.zugT = this.tick + Q.pause; const b = Q.bis === 'start' ? 0 : Q.bis === 'bogen' ? Math.max(0, ...this.P.bogen.filter(s => s < g.s - 60 && this.P.von(s) === this.P.von(g.s))) : g.s - Q.d; this.zieh(g, b, Q.bis ? 900 : 520); this.emit('zieht', { t, g, x, y }); }
    else if (p.f === 'speer') { const K = st.speer, m = g.dead ? null : g, x = m ? m.x : p.g.x, y = m ? m.y : p.g.y, d = Math.hypot(x - t.x, y - t.y) || 1, ux = (x - t.x) / d, uy = (y - t.y) / d, hits = []; for (const q of this.inRange(t.x, t.y, st.R + 20, st, t)) { const dx = q.x - t.x, dy = q.y - t.y, al = dx * ux + dy * uy; if (q !== m && al > 0 && Math.abs(dx * uy - dy * ux) <= K.w + (GELS[q.c].big || 0) * 14) hits.push([al, q]); } hits.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id); const L = hits.map(h => h[1]); if (m) L.unshift(m); for (const q of L.slice(0, K.Z)) { if (K.halt && GELS[q.c].big && !(q.hkT > this.tick)) { q.hkT = this.tick + K.halt * 3; q.stopT = Math.max(q.stopT, this.tick + K.halt); } this.hit(q, K.D, t, { by: 'angler', dt: K.dt, bx: K.bx }); } }
    else if (p.f === 'netz') { const K = p.K, L = this.area(p.x, p.y, K.F, 99, null, null, t.st).filter(q => !GELS[q.c].big).slice(0, K.Z); const n = this.fangen(t, K, p.x, p.y, L); this.emit('fangt', { x: p.x, y: p.y, F: K.F, n, wurf: 1, dur: K.t, zap: K.zap }); }
    else if (p.f === 'zap') { if (!g.dead && !g.leak && g.netz > this.tick - 5) this.hit(g, p.D, t, { by: 'aal', dt: 0, dot: 1 }); }
    else if (p.f === 'dot') { if (!g.dead && !g.leak) this.hit(g, p.D, t, { by: 'hitze', dt: H, dot: 1 }); }
    else if (p.f === 'brand') { if (g.dead || g.leak || g.tief || !(g.brT >= this.tick)) return; this.hit(g, p.B.D, t, { by: 'hitze', dt: H, dot: 1 }); if (!g.dead && g.brT >= this.tick + p.B.gap) this.later(p.B.gap, { t, f: 'brand', B: p.B, g }); }
    else if (p.f === 'beben') { this.emit('beben', { t, x: p.x, y: p.y, F: st.F }); for (const q of this.area(p.x, p.y, st.F, st.Z, null, null, st.reveal ? OFFEN : st)) this.hit(q, st.D, t, { by: t.type, dt: 0, bx: st.bx }); }
    else if (p.f === 'enter') { if (g.dead || g.leak || g.tief) return; g.stopT = Math.max(g.stopT, this.tick + tk(p.P.t)); g.guardT = g.stopT + tk(BAL.stopGuard); this.hit(g, p.P.D, t, { by: 'kapitaen' }); }
    else if (p.f === 'trommelf') { let q; if (p.s == null) { const m = this.dense(p.used, st.F); if (!m) return; p.used.add(m); q = this.P.at(this.lead(m, this.fly ? tk(BAL.wurf) : 0), {}); } else q = this.P.at(p.s, {}); const dt = this.fly ? tk(BAL.wurf) : 0; this.emit('lob', { t, x: q.x, y: q.y, dt, mrs: 1, size: 3, i: p.i, sky: 1 }); this.later(dt, { now: 1, t, f: 'boom', st, g: null, s: 0, x: q.x, y: q.y, vol: { side: new Map() } }); }
    else if (p.f === 'frucht') { let x = t.fx, y = t.fy; if (st.ziel) { let b = null, bd = 110 * 110; for (const q of this.gels) { const d = d2(q.x, q.y, x, y); if (!q.dead && (st.see || !q.cam) && d < bd) { bd = d; b = q; } } if (b) ({ x, y } = this.P.at(this.lead(b, this.fly ? tk(.34) : 0), {})); } this.abwurf(t, st, x, y); }
    else if (p.f === 'welle') { this.vonHinten({ t, D: p.P.D, bx: p.P.bx, v: 520, big: 10, flut: p.P }); }
    else if (p.f === 'boom') {
      const by = t.type === 'stern' ? 'hitze' : t.type, ey = st.see || st.reveal ? OFFEN : t.st; if (st.pre && !g.dead) this.hit(g, st.pre, t, { by, bx: st.bx });
      if (st.burn) { this.emit('burn', { t, x: p.x, y: p.y, F: st.burn.F, dur: st.burn.gap * st.burn.n }); for (let i = 1; i <= st.burn.n; i++) this.later(i * st.burn.gap, { t, f: 'burn', B: st.burn, x: p.x, y: p.y }); }
      for (let i = 1; i <= (st.beben?.n || 0); i++) this.later(i * st.beben.gap, { t, f: 'beben', st, x: p.x, y: p.y });
      this.emit('boom', { x: p.x, y: p.y, F: st.F, size: st.size, rocket: st.rocket || 0, komet: t.type === 'stern' ? 1 : 0, art: st.art, by: t.type, mel: st.mel || 0 });
      const Lb = this.area(p.x, p.y, st.F, st.Z, g, null, ey); if (st.flink && Lb.length >= st.flink && !t.nl && t.cool > 2) { t.nl = 1; t.cool = Math.ceil(t.cool / 2); this.emit('nachlad', { t }); }
      for (const q of Lb) { if (st.reveal) q.cam = q.wt = false; if (st.peel) this.peel(q); const no = this.imm(q, st.dt); this.hit(q, st.D, t, { by, dt: st.dt, bx: st.bx }); if (no) continue; if (st.stop) this.stop(q, st.stop, st.stop); if (st.dot && !q.dead) { q.glut = this.tick + st.dot.gap * st.dot.n; for (let i = 1; i <= st.dot.n; i++) this.later(i * st.dot.gap, { t, f: 'dot', g: q, D: st.dot.D }); } }
      if (p.zwei) this.later(tk(.24), { t, f: 'boom', st: { ...st, pre: 0, side: null, saft: null }, g: null, s: p.s, x: p.x, y: p.y, vol: { side: new Map() } }); if (st.saft) this.saft(t, st.saft, p.x, p.y, st.F); if (p.teil) this.teilen(t, p.x, p.y); if (st.side) this.later(tk(.18), { t, f: 'side', st, s: p.s, vol: p.vol });
    } else if (p.f === 'side') {
      const S = st.side; for (const o of S.off) { const s = p.s + o; if (s < this.P.von(p.s) || s > this.P.bis(p.s)) continue; const q0 = this.P.at(s, {}); this.emit('boom', { x: q0.x, y: q0.y, F: S.F, small: true });
        for (const q of this.area(q0.x, q0.y, S.F, S.Z, null, { has: q => (p.vol.side.get(q) || 0) >= 2 }, st)) { p.vol.side.set(q, (p.vol.side.get(q) || 0) + 1); this.hit(q, S.D, t, { by: 'boeller', dt: st.dt }); } }
    } else if (p.f === 'ice') { this.emit('frost', { x: p.x, y: p.y, F: st.F }); for (const q of this.area(p.x, p.y, st.F, st.Z, g, null, st)) this.freeze(q, st, t); if (st.zone) { const z = { t, x: p.x, y: p.y, F: st.zone.F, f: st.zone.f, until: this.tick + st.zone.t, dur: st.zone.t }; this.zones.push(z); this.emit('zone', { z }); } }
  }
  freeze(q, st, t) { const no = this.imm(q, st.dt); this.hit(q, st.D, t, { by: 'eis', dt: st.dt, bx: st.gross == null ? 1 : st.bx }); if (q.dead || no) return; if (st.gross && GELS[q.c].big && !(q.hkT > this.tick)) { q.hkT = this.tick + st.gross * 4; q.stopT = Math.max(q.stopT, this.tick + st.gross); } const s0 = q.stopT; this.stop(q, st.stop); if (q.stopT !== s0) this.taut(q, st, t); if (st.mark) this.mark(q, st.mark, t); }
  brenn(t, B, x, y) { for (const q of this.area(x, y, B.F, B.Z, null, null, B.open ? OFFEN : t.st)) { if (B.open) q.cam = q.wt = false; if (B.peel) this.peel(q); this.hit(q, B.D, t, { by: 'hitze', dt: H, bx: B.bx, dot: 1 }); } }
  herd(t, B, x, y) { this.emit('burn', { t, x, y, F: B.F, dur: B.gap * B.n }); for (let i = 1; i <= B.n; i++) this.later(i * B.gap, { t, f: 'burn', B, x, y }); }
  // Brand: ein Gelee brennt höchstens einmal, neue Treffer verlängern nur
  brand(t, B, g) { if (g.dead || g.leak || g.tief) return; const neu = !(g.brT > this.tick); g.brT = g.glut = Math.max(g.brT || 0, this.tick + B.t); if (neu) this.later(B.gap, { t, f: 'brand', B, g }); }
  // Rollt vom Ausgang bis zum Eingang, auf jedem Weg
  vonHinten(o) { const hit = new Set(); for (const a of this.P.ab) { const r = { dt: 0, Z: 999, add: 0, ...o, s: this.P.bis(a), end: a, hit: this.P.gem ? hit : new Set(), id: this.seq++ }; this.rolls.push(r); this.emit('roll', { r }); } }
  rollHit(r, q) { if (r.hit.has(q)) return; const first = !r.hit.size; r.hit.add(q); this.hit(q, r.D + (first ? r.add : 0), r.t, { by: r.kugel ? 'blitz' : r.geist ? 'geist' : r.flut || r.perle ? 'wasser' : r.drache ? 'hitze' : r.walze ? 'walze' : 'nuss', dt: r.dt, bx: r.bx }); if (r.drache) this.brand(r.t, r.t.st.brand, q); if (r.schub) this.push(q, r.schub); if (r.flut) this.push(q, r.flut.push * (GELS[q.c].big ? .3 : 1), r.flut.big); const W = r.t?.st?.delle; if (W && GELS[q.c].big && !q.dead) q.weak = Math.max(q.weak || 0, this.tick + W); }
  drum(t, st) {
    t.beat++; const hall = st.hall && t.beat % st.hall === 0 ? 1 : 0, main = this.target(t, st.R), L = main ? this.area(t.x, t.y, st.R, hall ? 999 : st.Z, main, null, st, t) : [], push = st.push && t.beat % st.push.every === 0;
    this.emit('wave', { t, x: t.x, y: t.y, R: st.R, hot: st.dmg === 'hitze', push, hall });
    for (const q of L) { const no = this.imm(q, st.dt); this.hit(q, st.D, t, { by: 'trommel', dt: st.dt }); if (no) continue; if (st.slow) this.slow(q, st.slow); if (push) this.push(q, st.push.d); }
    if (st.glut && t.beat % st.glut.every === 0) for (const dt of st.glut.at) this.later(dt, { t, f: 'glut', x: t.x, y: t.y, R: st.R, D: st.glut.D, Z: st.glut.Z });
  }
  fire(t, st, g) { const f = st.hall && ++t.beat % st.hall === 0 ? { ...st.field, Z: 999 } : st.field, c = [[t.x, t.y], [g.x, g.y]]; t.dir = Math.atan2(g.y - t.y, g.x - t.x); this.emit('fires', { t, c, r: f.r, dur: f.gap * f.n }); for (let i = 0; i < f.n; i++) { const o = { t, f: 'fire', c, r: f.r, D: f.D, Z: f.Z, i, slow: st.slow }; if (!i) this.exec(o); else this.later(i * f.gap, o); } }
  ray(t, st) {
    const g = this.target(t, st.R); if (!g) return; const a0 = t.dir = Math.atan2(g.y - t.y, g.x - t.x), got = new Map(), L = this.inRange(t.x, t.y, st.R + 4, st, t);
    for (const da of st.ray.ang) {
      const a = a0 + da * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), hits = [];
      for (const q of L) { if (q.dead || (got.get(q) || 0) >= 2) continue; const dx = q.x - t.x, dy = q.y - t.y, al = dx * ux + dy * uy; if (al >= 0 && al <= st.R && Math.abs(dx * uy - dy * ux) <= st.ray.w) hits.push([al, q]); }
      hits.sort((p, q) => p[0] - q[0] || p[1].id - q[1].id); for (const [, q] of hits.slice(0, st.Z)) { got.set(q, (got.get(q) || 0) + 1); this.freeze(q, st, t); }
    }
    this.emit('rays', { t, a: a0, ang: st.ray.ang, R: st.R });
  }

  // Auf welchem Weg läuft das i-te Gelee dieser Runde? Mit Weiche alle auf demselben, sonst abwechselnd
  // Sonderregel der Karte: So viel schneller läuft dieses Gelee gerade (Eis, Eilgang am Förderband)
  flott(g) { const M = this.map; return M.eis ? this.P.glatt(g.s) ? BAL.eis : 1 : M.takt && this.eilt() ? BAL.eil : 1; }
  eilt(T = this.tick) { const [a, b] = this.map.takt; return this.phase === 'fight' && T % tk(a) >= tk(a - b); }
  gleis(i = 0) { return (this.map.weiche ? this.round + 1 : i + this.round) % this.P.n; }

  // ───────── Zeitschritt ─────────
  step() {
    if (this.phase !== 'fight') return; const T = ++this.tick, B = this.map.takt; if (B && T % tk(B[0]) === tk(B[0] - B[1])) this.emit('eil', {});
    for (const t of this.towers) { const z = t.takt && T % t.takt === 0 ? 2 : 1; if (t.cd != null) t.cd -= z; if (t.cd2 != null) t.cd2 -= z; const k = t.st.kind; if (k === 'plane') this.flug(t, T); else if (k === 'jet') this.dreh(t); else if (t.st.netz?.liegt) this.netze(t); else if (t.st.sea && T % t.st.sea.gap === 0) this.brenn(t, t.st.sea, t.ax, t.ay); if (t.st.ghost && t.soul >= t.st.ghost.per && !(t.gT > T)) this.ghost(t, T); if (t.end) { if (T % 25 === 0) this.regrade(t); if (t.st.roch && --t.mt <= 0 && this.gels.length) { const K = t.st, f = t.robe > T ? 1 : 0, used = new Set(); t.mt = K.rI; for (let i = 0; i <= K.young; i++) this.fall(t, K.roch[i ? 1 : 0][f], used, 'rochen', i); } } }
    if (this.ideeT && T > this.ideeT) { this.ideeT = 0; this.alle(); } if (this.basT && T > this.basT) { this.basT = 0; this.alle(); }
    while (this.si < this.spawns.length && this.spawns[this.si].at <= T) { const { c, x } = this.spawns[this.si++], f = x.includes('f'), s0 = this.P.ab[this.gleis(this.si)], g = { id: this.nextId++, c, s: s0, x: 0, y: 0, stopT: 0, guardT: 0, slow: [], mark: null, res: 0, dead: false, low: c, top: c, grT: 0, hp: this.hp(c, f), hp0: this.hp(c, f), fo: f, re: x.includes('r'), cam: x.includes('c') || !!GELS[c].cam }; this.P.at(s0, g); if (this.map.rohr && this.P.unter(s0)) { g.tief = 1; this.tief.push(g); } else this.gels.push(g); this.emit('spawn', { g }); }
    if (this.zones.length) this.zones = this.zones.filter(z => z.until > T); if (this.storm && this.storm.until <= T) this.storm = null; if (this.sab && this.sab.until <= T) this.sab = null;
    if (this.pend.length) { const due = this.pend.filter(p => p.at <= T); if (due.length) { this.pend = this.pend.filter(p => p.at > T); due.sort((a, b) => a.at - b.at || a.n - b.n); for (const p of due) this.exec(p); } }
    const W = this.storm; if (W && W.left && T >= W.next) { W.left--; W.next = T + HZ; for (const g of this.gels.slice()) this.hit(g, 1, W.t, { direct: false, by: 'eis', dt: I }); }
    for (const r of this.rolls) { const a = r.s; r.s = Math.max(r.end, r.s - (r.v || BAL.rollSpeed) / HZ); for (const q of this.gels) { const z = q.dead ? -1e6 : this.P.auf(q.s, a); if (z <= a + 14 && z >= r.s - 14 && r.hit.size < r.Z) this.rollHit(r, q); } if (r.s <= r.end || r.hit.size >= r.Z) r.done = true; }
    if (this.rolls.length) this.rolls = this.rolls.filter(r => !r.done);
    this.sweep(); this.hStep(T); this.wStep(T); this.gStep(T); this.nStep(T); this.mStep(T); this.xStep(T); this.yStep(T); this.fStep(T); this.jStep(T);
    for (const t of this.towers) { if (t.cool > 0) t.cool--; if (t.cool <= 0 && this.gels.length && !t.st.ruhig) { this.attack(t); this.sweep(); } }
    let lost = 0; for (const g of this.gels) lost += this.lauf(g, T); if (this.map.loch || this.map.rohr) lost += this.graben(T);
    if (lost && this.schild) { const n = Math.min(lost, this.schild); this.schild -= n; lost -= n; this.emit('schild', { n }); this.sweep(); } if (lost && this.rett) { lost = this.retten(lost); this.sweep(); } if (lost && this.amu) { lost = this.schuetzt(lost); this.sweep(); }
    if (lost) { this.rl += lost; this.lives = Math.max(0, this.lives - lost); this.emit('leak', { n: lost }); this.luft(); this.trotzen(); this.sweep(); }
    if (this.lives <= 0) { this.phase = 'lost'; this.clear(); this.emit('lost', {}); }
    else if (this.si >= this.spawns.length && !this.gels.length && !this.tief.length) this.endRound();
  }
  // Ein Gelee einen Zeitschritt weiter. Antwort: verlorene Leben
  lauf(g, T) { let lost = 0; if (g.wt && T >= g.wt) { g.wt = 0; g.cam = true; g.nb = false; } if (this.dst) this.dunstig(g); if (g.zug) { const Z = g.zug; g.moving = false; g.s = Math.max(Z.to, g.s - Z.v / HZ); this.P.at(g.s, g); if (g.s <= Z.to) { g.zug = null; if (Z.luft) this.emit('platsch', { x: g.x, y: g.y }); } return 0; } g.moving = T >= g.stopT; if (g.moving) { if (g.slow.length) g.slow = g.slow.filter(o => o.until > T); g.sl = this.slowOf(g); if (g.re && g.c < g.top && T >= g.grT) { g.c++; g.grT = T + tk(BAL.grow); this.emit('grow', { g }); } g.s += GELS[g.c].v * this.vf / HZ * (1 - g.sl) * (g.tief ? BAL.unten : 1) * this.flott(g); if (g.s >= this.P.bis(g.s) && !this.heim(g) && !this.hand(g)) { g.dead = g.leak = true; lost = this.kostet(g); } this.P.at(g.s, g); } if (g.mark && g.mark.until <= T) g.mark = null; return lost; }
  // Tunnel: Wer unter der Erde ist, steht in tief statt in gels. Damit sieht und trifft ihn von selbst niemand. Unten geht es schneller.
  graben(T) { let lost = 0; const L = this.gels.filter(g => !g.dead && this.P.unter(g.s)); for (const g of this.tief) { lost += this.lauf(g, T); if (g.dead) continue; if (!this.P.unter(g.s)) { g.tief = 0; this.emit('taucht', { g, x: g.x, y: g.y, auf: 1 }); } } const R = this.tief.filter(g => !g.tief && !g.dead); if (R.length || lost || this.tief.some(g => g.dead)) { this.tief = this.tief.filter(g => g.tief && !g.dead); this.gels.push(...R); } if (L.length) { const S = new Set(L); this.gels = this.gels.filter(g => !S.has(g)); for (const g of L) { g.tief = 1; this.tief.push(g); this.emit('taucht', { g, x: g.x, y: g.y }); } } return lost; }
  sweep() { if (this.born.length) { this.gels.push(...this.born); this.born.length = 0; } for (const g of this.gels) if (g.dead) { this.gels = this.gels.filter(g => !g.dead); return; } }
  clear() { this.jEnde(); this.hEnde(); this.wEnde(); this.gEnde(); this.nEnde(); this.mClear(); this.xEnde(); this.yEnde(); this.fEnde(); this.pend = []; this.rolls = []; this.zones = []; this.storm = this.sab = null; this.gels = []; this.tief = []; this.born = []; if (this.ideeT) { for (const t of this.towers) t.idee = 0; this.ideeT = 0; this.alle(); } this.tanzT = 0; if (this.basT) { for (const t of this.towers) t.bas = null; this.basT = 0; this.alle(); } for (const t of this.towers) { t.rage = t.robe = t.soul = t.gT = t.mann = 0; t.tep = t.jg = t.ntz = null; t.bt = t.rt = 0; if (t.end) { t.mt = tk(1); t.los = false; } } }
  // Mondgeist: läuft vom Ausgang seines Kreises den Weg zurück bis zum Anfang
  ghost(t, T) { const K = t.st.ghost; t.soul = Math.min(t.soul - K.per, K.per * 6); t.gT = T + tk(.3); if (!t.far) { for (const s of this.P.schritte(0, 0, 8).sort((a, b) => b % BAHN - a % BAHN)) { const q = this.P.at(s, {}); if (d2(q.x, q.y, t.x, t.y) <= t.st.R ** 2) { t.far = s; break; } } } if (!t.far) return; const r = { t, D: K.D, bx: K.bx, dt: 0, Z: K.Z, add: 0, s: t.far, end: this.P.von(t.far), v: 190, hit: new Set(), geist: 1, big: K.big ? 8 : 7, id: this.seq++ }; this.rolls.push(r); this.emit('roll', { r }); }
  // Dichteste Stelle für den Kometenschauer
  dense(used, F) { let b = null, bv = -1; const L = this.gels, st = Math.max(1, L.length / 40 | 0); for (let i = 0; i < L.length; i += st) { const g = L[i]; if (g.dead || used.has(g)) continue; let v = Math.min(20, this.left(g)) * .3; for (const q of L) if (d2(q.x, q.y, g.x, g.y) <= F * F) v += used.has(q) ? .2 : 1; if (v > bv) { bv = v; b = g; } } if (!b && used.size) { used.clear(); return L.find(g => !g.dead) || null; } return b; }
  // Handelsboote zahlen am Ende der Runde. Mit einem Hafenkönig bringen alle anderen die Hälfte mehr.
  handel() { this.bank(); const K = this.towers.find(t => t.st.doppelt); for (const t of this.towers) if (t.st.geld) { const m = this.verdient(t, t.st.geld * (K && K !== t && this.art(t) === this.art(K) ? 1.5 : 1)); this.emit('handel', { t, m }); } }
  endRound() {
    const b = BAL.bonus(this.round) + (this.hat('v02') ? 10 : 0), HE = this.helden(), vor = this.ko?.kassen[this.ich]; let zins = 0; if (this.hat('v22')) this.jeder(() => { const z = Math.round(Math.min(50, Math.floor(this.coins * .01)) * this.gf); this.coins += z; zins += z; }); this.geld(b); for (const h of HE) this.gain(h, Math.round(roundXp(this.round) / HE.length * (this.hat('h01') ? 1.1 : 1) * (this.hat('h30') && !this.rl ? 1.15 : 1))); if (this.hat('v11') && this.round % 5 === 0) this.heil(2); this.rndPops = 0; this.uebung(); this.clear(); this.handel(); this.mEnde(HE); if (this.prof) { const L = this.prof.runde(this); for (const k in L) this.ep[k] = (this.ep[k] || 0) + L[k]; const z = this.prof.zuletzt; this.spe += z.sp; this.nus += z.nuss; this.emit('ep', { L, stieg: z.stieg, nuss: z.nuss, sof: z.sof }); } this.emit('end', { n: this.round, bonus: this.ko ? this.ko.kassen[this.ich] - vor : Math.round(b * this.gf) + zins });
    if (this.round >= this.max && !this.fs) { this.phase = 'won'; this.emit('won', {}); } else this.naechste();
  }

  // ───────── Spielstand (nur zwischen den Runden) ─────────
  save() { return { v: 1, map: this.map.id, diff: this.diff, held: this.held, ...(this.regel ? { regel: this.regel, kl: this.kl } : {}), ...(this.x ? { x: structuredClone(this.x) } : {}), ...(this.weg.size ? { weg: [...this.weg] } : {}), ...(this.wis?.size ? { wis: [...this.wis] } : {}), ...(this.spe ? { spe: this.spe } : {}), ...(this.nus ? { nus: this.nus } : {}), ...(!this.ko && this.sof.length ? { sof: [...this.sof] } : {}), ...(!this.ko && this.jok.length ? { jok: [...this.jok] } : {}), ...(Object.keys(this.mal).length ? { mal: { ...this.mal } } : {}), tick: this.tick, coins: this.coins, lives: this.lives, round: this.round, phase: this.phase, ...(this.fs ? { fs: this.fs } : {}), nextId: this.nextId, popped: this.popped, ep: { ...this.ep }, abo: [...this.abo], ...this.hSave(), ...this.lSave(), ...this.jSave(), ...(this.ko ? { ko: { n: this.ko.n, held: [...this.ko.held], da: [...this.ko.da], kassen: [...this.ko.kassen], sof: this.ko.sof.map(L => [...L]), jok: this.ko.jok.map(L => [...L]), topf: this.ko.topf }, coins: 0, held: this.ko.held[0], sof: [] } : {}), towers: this.towers.map(t => ({ id: t.id, type: t.type, x: t.x, y: t.y, tiers: [...t.tiers], mode: t.mode, paid: t.paid, pops: t.pops, cnt: t.cnt, beat: t.beat, dir: t.dir, ...(t.ax == null ? {} : { ax: t.ax, ay: t.ay }), ...(t.sof ? { sof: 1 } : {}), ...(this.ko ? { wer: t.wer } : {}), ...(t.bed > this.tick ? { bed: t.bed, ...(t.erst ? { erst: 1 } : {}) } : {}), ...(t.rd ? { rd: t.rd } : {}), ...(t.vor > this.tick ? { vor: t.vor } : {}), ...(t.eins ? { eins: t.eins } : {}), ...(t.kasse ? { kasse: t.kasse } : {}), ...(t.ding ? { ding: { ...t.ding } } : {}), ...(t.verk ? { verk: Object.fromEntries(Object.entries(t.verk).map(([k, L]) => [k, [...L]])) } : {}), ...(t.bn ? { bn: t.bn } : {}), ...(t.sturm ? { sturm: t.sturm } : {}), ...(t.cd == null ? {} : { cd: t.cd }), ...(t.hero ? { hero: true, lvl: t.lvl, xp: t.xp, ...(t.cd2 == null ? {} : { cd2: t.cd2 }) } : {}), ...(t.end ? { end: true, grad: t.grad, dust: t.dust, hal: t.hal, opf: t.opf, cd2: t.cd2, ...(t.rab ? { rab: t.rab } : {}) } : {}) })) }; }
  static load(d) { const w = new World({ map: d.map, diff: DIFF[d.diff] ? d.diff : 'leicht', held: HEROES[d.held] ? d.held : 'kiko', regel: d.regel || '', kl: d.kl || '', x: d.x ? structuredClone(d.x) : null, weg: d.weg, wis: d.wis, amu: d.amu || 0, ang: d.ang || 0, spe: d.spe || 0, nus: d.nus || 0, sof: [...(d.sof || [])], jok: [...(d.jok || [])], mal: { ...(d.mal || (d.towers.some(t => t.type === 'nuss') ? { nuss: 1 } : {})) }, tick: d.tick, coins: d.coins, lives: d.lives, round: d.round, phase: d.phase, fs: d.fs || 0, nextId: d.nextId, popped: d.popped, ep: { ...d.ep }, abo: [...(d.abo || [])], ...(d.ko ? { ko: d.ko } : {}) }); w.towers = d.towers.map(t => ({ ...t, tiers: [...t.tiers], cool: 0, ...(t.end ? { mt: 50, los: false, rab: t.rab || w.fehlbetrag(t.type, t.paid) } : {}) })); w.alle(); w.buende(1); w.hLoad(d); w.jLoad(d); for (const t of w.towers) w.vorgabe(t); for (const t of w.towers) for (const k of abilsOf(t)) if (t[slotOf(k)] == null) t[slotOf(k)] = d.cds?.[k] || 0; /* Stände aus 0.1.0 hatten eine Wartezeit je Fähigkeit */ w.aboFix(); return w; }
}
Object.assign(World.prototype, helfer, laden, wald, helden, helden3, helden4, neu, neu2, akademie, meister, formen, koop, joker);

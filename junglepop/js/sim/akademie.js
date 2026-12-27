// Regeln für das Wissen aus dem Aufbaukurs der Akademie. Wird in world.js in die Klasse World gemischt.
// w.mal = was es nur einmal oder abgezählt je Partie gibt: nuss (erster Nusswerfer gebaut), luft, held (verkaufter Held), kz (Körbe), gz (Gelees)
// t.bund = 1 Rudelruf, 2 Zauberkreis, aus dem Meisterkurs 3 Flottille, 4 Tanzfieber, 5 Einzelgänger. t.rd = geschaffte Runden (Eingespielt), t.vor = angefeuert bis Schritt (Ansporn)
import { BAL, GELS, HZ, tk } from '../config.js';
import { TECHNIK, HELFER, stats } from '../data/towers.js';
import { HEROES } from '../data/heroes.js';
import { DSCHUNGEL } from '../data/wissen.js';
import { layers } from '../data/gels.js';
import { eng, kern, zaeh } from '../data/frei.js';
import { WALD } from '../data/wald.js';
const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by), MAGIE = new Set(['stern', 'schatten', ...[...WALD].filter(k => !DSCHUNGEL.has(k))]);
export const NAH = 130, BEDENK = tk(10);   // so nah stehen Freunde beieinander, so lange gilt die Bedenkzeit
const auge = st => { for (const o of [st, ...Object.values(st), ...Object.values(st.bau?.G || {})]) if (o && typeof o === 'object' && !Array.isArray(o)) o.see = true; };

export const akademie = {
  // ───── Werte, die vom Platz oder der Runde abhängen ───── Ändert st und liefert, um wie viel der Affe schneller ist
  zugabe(t, st, HE) {
    t.bund = 0; if (!this.wis) return 0; const ty = t.type, nah = (o, r) => d2(o.x, o.y, t.x, t.y) <= r * r, frei = !t.hero && !t.end; let e = 0;
    if (st.R < 1000 && this.hat('h21') && HE.some(h => h !== t && h.st && nah(h, h.st.R))) st.R = Math.round(st.R * 1.05);
    if (t.hero && t.lvl >= 3 && this.hat('h32')) auge(st);
    if (frei && t.rd && this.hat('tK')) e += t.rd * .01;
    if (ty === 'stern' && this.round % 5 === 0 && this.hat('m21')) e += .15;
    if (frei && DSCHUNGEL.has(ty) && this.hat('dK')) { let n = 0; for (const o of this.towers) if (o !== t && DSCHUNGEL.has(o.type) && nah(o, NAH)) n++; if (n >= 2) { e += .05; t.bund = 1; } }
    if (frei && MAGIE.has(ty) && this.hat('mK')) { const S = new Set([ty]); for (const o of this.towers) if (o !== t && MAGIE.has(o.type) && nah(o, NAH)) S.add(o.type); if (S.size > 2) { auge(st); t.bund = 2; } }
    if (this.hat('f32')) { let n = 0; for (const o of this.towers) if (o !== t && o.type === 'dorf' && o.st && nah(o, o.st.R)) n++; if (n > 1) e += .03; }
    return e + this.zugabe2(t, st);
  },
  // Muss nach dem Bauen oder Verkaufen jeder neu gerechnet werden?
  gemein() { return ['dK', 'mK', 'd50', 'm50', 't61'].some(k => this.hat(k)); },
  // Neue Bünde melden, damit man sieht, dass sich drei gefunden haben
  buende(still) { for (const t of this.towers) { if (t.bund && t.bund !== t.b0 && !still) this.emit('bund', { t, art: t.bund }); t.b0 = t.bund; } },

  // ───── Runde ─────
  aStart() {
    for (const t of this.towers) { t.mk = t.stc = 0; t.pul = t.st.puls ? 1 : 0; } this.fruh = this.hat('f20') ? 1 : 0; if (this.round % 5 === 0 && this.hat('m21')) for (const t of this.towers) if (t.type === 'stern') this.emit('mond', { t });
    if (this.hat('fK')) for (const a of this.P.aus) { const s = this.P.bis(a) - 46, q = this.P.at(s, {}); this.haufen({ id: 0, type: 'falle', x: q.x, y: q.y, tiers: [0, 0, 0], st: stats('falle', [0, 0, 0]), pops: 0 }, s, 5, { saat: 1, reihe: 1, D: 1 }); this.emit('reihe', { x: q.x, y: q.y }); }
  },
  // Verlust am Ausgang: Weiches Moos und Zweite Luft
  kostet(g) { const n = eng(this.round) ? Math.ceil(kern(g.c, g.fo, GELS[g.c].big ? g.hp / zaeh(this.round) : g.hp)) : layers(g.c, g.fo, g.hp); return GELS[g.c].big && this.hat('v32') ? Math.ceil(n * .9) : n; },
  luft() { if (this.lives >= 10 || this.mal.luft || !this.hat('v31')) return; this.mal.luft = 1; this.heil(25); this.emit('luft', {}); },
  // Kleingeld: ein Gelee ist ganz weg
  zaehl(g) { this.klebt(g); if (!this.hat('v21')) return; if ((this.mal.gz = (this.mal.gz || 0) + 1) % 50 === 0) { this.geld(5); this.emit('klein', { x: g.x, y: g.y }); } },
  // Vitamine: jeder zehnte Korb
  vitamin(q) { if (!this.hat('f22') || (this.mal.kz = (this.mal.kz || 0) + 1) % 10) return; this.heil(1); this.emit('vitamin', { x: q.x, y: q.y }); },

  // ───── Treffer ─────
  naechstes(x, y, r, skip, st) { let b = null, bd = r * r; for (const q of this.gels) { if (q.dead || q.leak || skip.has(q) || (q.cam && !st.see)) continue; const d = d2(q.x, q.y, x, y); if (d < bd) { bd = d; b = q; } } return b; },
  weiter(t, st, x, y, g, D, art) { const dt = this.fly ? Math.max(3, Math.ceil(Math.hypot(g.x - x, g.y - y) / 900 * HZ)) : 0; this.emit('weiter', { t, x, y, g, dt, art }); this.later(dt, { now: 1, t, f: 'weiter', st, g, D }); },
  // Sternenstaub: drei kleine Sterne fliegen zu den nächsten Gelees
  teilen(t, x, y, skip) { const S = new Set(skip ? [skip] : []), D = Math.max(1, Math.round(t.st.D / 2)); for (let i = 0; i < 3; i++) { const q = this.naechstes(x, y, 120, S, t.st); if (!q) return; S.add(q); this.weiter(t, t.st, x, y, q, D, 'stern'); } },
  // Nach dem Treffer eines Wurfs: p.weit = Pfeil fliegt weiter, p.teil = Stern zerfällt, st.msk = Maske ab
  nachher(p, m, x, y) {
    const { t, st } = p; if (p.weit) { const q = this.naechstes(x, y, 150, new Set([m]), st); if (q) this.weiter(t, st, x, y, q, st.D, 'pfeil'); } if (p.teil) this.teilen(t, x, y, m);
    if (st.msk && (t.mk = (t.mk || 0) + 1) % st.msk === 0) { let q = !m.dead && m.cam ? m : null, bd = 90 * 90; if (!q) for (const g of this.gels) { const d = d2(g.x, g.y, x, y); if (!g.dead && g.cam && d < bd) { bd = d; q = g; } } if (q) { q.cam = q.wt = false; this.emit('maske', { g: q, x: q.x, y: q.y }); } }
  },
  aExec(p) { if (p.f !== 'weiter') return false; const { t, st, g } = p; if (!g.dead && !g.leak) this.hit(g, p.D, t, { by: t.type, dt: st.dt, bx: st.bx }); return true; },
  // Saftspur: eine Pfütze je Stelle, neue Böller verlängern sie
  saft(t, K, x, y, F) { const u = this.tick + K.t, o = this.zones.find(z => z.saft && z.t === t && d2(z.x, z.y, x, y) < 30 * 30); if (o) { o.until = u; o.dur = K.t; o.x = x; o.y = y; } const z = o || { t, x, y, F: Math.max(30, Math.round(F * .8)), f: K.f, until: u, dur: K.t, saft: 1 }; if (!o) this.zones.push(z); this.emit('saft', { z }); },

  // ───── Bauen, zurückgeben ─────
  bedenk(t) { return t.bed > this.tick && !t.sof && this.hat('vK'); },
  // Zeit in der Pause: nur die Bedenkzeit läuft weiter, n in Schritten
  c_ruhe({ n }) { if (this.phase !== 'build' || !(n > 0)) return false; for (const t of this.towers) if (t.bed > this.tick) t.bed = Math.max(this.tick, t.bed - n); return true; },
  merken(t) { if (t.hero && this.hat('hK')) this.mal['held' + (t.wer || '')] = { ty: t.type, xp: t.xp, cd: t.cd, cd2: t.cd2 }; },
  // Zurückgekehrter Held: Level wie vorher, seine Fähigkeiten laden dort weiter, wo sie waren
  erinnern(t) { const k0 = 'held' + (t.wer || ''), G = this.mal[k0]; if (G?.ty !== t.type || !this.hat('hK')) return; delete this.mal[k0]; if (G.xp > t.xp) this.gain(t, G.xp - t.xp); for (const k of ['cd', 'cd2']) if (t[k] != null && G[k] > t[k]) t[k] = G[k]; },
  // Eingespielt: jede geschaffte Runde zählt für jeden Technik-Affen. Bei 5 und 10 Runden sieht man es
  uebung() { if (!this.hat('tK')) return; for (const t of this.towers) if (!t.end && TECHNIK.has(t.type) && (t.rd || 0) < 10) { t.rd = (t.rd || 0) + 1; this.setze(t); if (t.rd % 5 === 0) this.emit('geuebt', { t, n: t.rd }); } },
  // Ansporn: Aufstieg des Helden feuert die Affen in seinem Kreis an
  vorbild(h) { if (!this.hat('h31')) return; const L = this.towers.filter(o => o !== h && d2(o.x, o.y, h.x, h.y) <= h.st.R ** 2); for (const o of L) o.vor = this.tick + tk(5); if (L.length) this.emit('vorbild', { t: h, L }); },
  heldGrund(t) { return Math.min(t.paid, this.price(HEROES[t.type].cost)); },
};

// Mythara – reine Kampfregeln ohne Bildschirm: Schadensformel und Gegner-Entscheidung.
// Einzelkampf (battle.js), Doppelkampf (duo.js) und die Balance-Simulation (tools/sim.mjs) rechnen alle mit genau diesen Funktionen.
import { SPECIES, MOVES, eff } from '../data/data.js';
import { stat, maxHp, abilOf, holdOf } from '../data/mon.js';
import { wxMul } from '../world/wx.js';

export const STG = n => (n >= 0 ? (2 + n) / 2 : 2 / (2 - n));
// Tempo für die Zugreihenfolge (Starre halbiert, Flinkfeder +15 %)
export const speedOf = m => stat(m, 5) * (m.status === 'starre' ? 0.5 : 1) * (holdOf(m).k === 'flink' ? 1.15 : 1);
// Kann die Art diesen Zustand überhaupt bekommen? (Typ-Schutz; Lichthülle wird beim Zufügen geprüft)
export const statusImmune = (m, st) => { const t = SPECIES[m.sp].types; return (st === 'brand' && t.includes('glut')) || (st === 'starre' && t.includes('funke')) || (st === 'gift' && t.includes('flora')); };

// Schaden eines Treffers. atk/def = Stufen von Angreifer-Angriff und Verteidiger-Verteidigung (nur körperlich), mul = Zusatzfaktoren (Deckung, Sofortladung, Kombo).
export function damage({ me, he, M, atk = 0, def = 0, wx = null, mul = 1 }) {
  const phys = M.k === 'phys', abM = abilOf(me), abH = abilOf(he), hA = holdOf(me);
  const at = stat(me, phys ? 1 : 3) * (phys ? STG(atk) * (me.status === 'brand' ? 0.7 : 1) : 1), df = stat(he, phys ? 2 : 4) * (phys ? STG(def) : 1);
  const e = eff(M.t, SPECIES[he.sp].types), stab = SPECIES[me.sp].types.includes(M.t) ? 1.5 : 1;
  const crit = abH !== 'steinhaut' && Math.random() < (abM === 'nachtjaeger' ? 1 / 7 : 1 / 14) * (hA.k === 'kralle' ? 2 : 1);
  const hold = (hA.k === 'kraft' ? 1.1 : hA.k === 'type' && hA.type === M.t ? 1.2 : 1) * (holdOf(he).k === 'schutz' ? 0.9 : 1) * wxMul(wx, M.t);
  const nk = abM === 'notkraft' && stab > 1 && me.hp < maxHp(me) / 3 ? 1.4 : 1;
  const dmg = Math.max(1, Math.floor((((2 * me.lvl / 5 + 2) * M.p * at / df) / 50 + 2) * 1.25 * stab * e * nk * hold * mul * (phys && abH === 'steinhaut' ? 0.9 : 1) * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.15)));
  return { dmg, e, crit, nk, phys, stab };
}

// Gegner-Entscheidung im Einzelkampf. smart = Anteil überlegter Züge (Wilde 0,3 · Trainer 0,7 · Hallenmeister/Bosse 0,92).
// F wählt gegen P; stgF/stgP = Stufen, turn = Rundenzahl, pCharging = sammelt P gerade Kraft?, grdN = eigene Deckungen in Folge.
export function pickMove({ F, P, stgF, stgP, wx = null, turn = 0, pCharging = false, grdN = 0, smart = 0.7 }) {
  const tp = SPECIES[P.sp].types;
  if (Math.random() > smart) { const ok = F.moves.filter(id => !MOVES[id].p || eff(MOVES[id].t, tp) > 0), L = ok.length ? ok : F.moves; return L[Math.floor(Math.random() * L.length)]; }
  const est = M => { const ph = M.k === 'phys'; return (((2 * F.lvl / 5 + 2) * M.p * stat(F, ph ? 1 : 3) * (ph ? STG(stgF.atk) : 1) / (stat(P, ph ? 2 : 4) * (ph ? STG(stgP.def) : 1))) / 50 + 2) * 1.25 * (SPECIES[F.sp].types.includes(M.t) ? 1.5 : 1) * eff(M.t, tp) * wxMul(wx, M.t); };
  const fk = F.hp / maxHp(F); let best = F.moves[0], bs = -1e9;
  for (const id of F.moves) { const M = MOVES[id], e = M.e || {}; let sc;
    if (M.p) { const now = !M.charge || M.wx === wx, d = est(M) * (M.charge ? (now ? 0.75 : 0.5) : 1) * Math.min(100, M.a) / 100; sc = Math.min(d, P.hp) / maxHp(P) * 100 + (d >= P.hp && now ? 60 + (M.pri ? 20 : 0) : 0) + (M.brk && pCharging ? 50 : 0); }
    else if (e.guard) sc = grdN ? 2 : pCharging ? 120 : 9;
    else if (e.status) sc = P.status || statusImmune(P, e.status) ? 0 : fk > 0.5 ? 48 : 22;
    else if (e.heal) sc = fk < 0.4 ? 90 : fk < 0.6 ? 35 : 0;
    else { const st = (e.self ? stgF : stgP)[e.stat]; sc = Math.abs(st) >= 2 ? 0 : turn < 2 && fk > 0.6 ? 34 : 14; }
    sc *= 0.85 + Math.random() * 0.3; if (sc > bs) { bs = sc; best = id; } }
  return best;
}

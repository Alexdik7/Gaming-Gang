// Kreatur-Werte: Level, Erfahrung, Attacken
import { SPECIES, MOVES } from './data.js';
// AP = wie oft eine Attacke noch eingesetzt werden kann (füllt sich bei jeder Rast)
export const apMax = id => { const M = MOVES[id]; return M.ap || (M.k === 'stat' ? 20 : M.p >= 70 ? 10 : M.p >= 55 ? 15 : 25); };
export const ap = (m, id) => (m.ap ||= {})[id] ?? apMax(id);
export const useAp = (m, id) => { (m.ap ||= {})[id] = Math.max(0, ap(m, id) - 1); };
// Fangrate (0–255) wie in Sternflut: häufige, schwache Arten leicht, starke und entwickelte schwer. Eigener Wert je Art über `cr`.
export const catchRate = S => { const t = S.b.reduce((a, b) => a + b, 0); return t < 290 ? 220 : t < 340 ? 180 : t < 400 ? 130 : t < 460 ? 90 : t < 520 ? 60 : 45; };
// Gegner-Teams: ab Entwicklungslevel + 1 tritt die entwickelte Form an
export const grown = (sp, lvl) => { let e; while ((e = SPECIES[sp].evo) && lvl > e[1]) sp = e[0]; return sp; };
export const restore = m => { m.hp = maxHp(m); m.ap = {}; };
export const stat = (m, i) => (i === 0 ? Math.floor(SPECIES[m.sp].b[0] * 2 * m.lvl / 100) + m.lvl + 10 : Math.floor(SPECIES[m.sp].b[i] * 2 * m.lvl / 100) + 5);
export const maxHp = m => stat(m, 0);
export const xpFor = l => l * l * l;
export function mkMon(sp, lvl) { const S = SPECIES[sp], moves = S.learn.filter(([l]) => l <= lvl).slice(-4).map(([, id]) => id), m = { sp, name: S.name, lvl, xp: xpFor(lvl), moves, uid: Math.random().toString(36).slice(2, 9) }; m.hp = maxHp(m); return m; }
// Erfahrung geben → Liste von Ereignissen (Level, neue Attacke, Entwicklung)
export function gainXp(m, amt) {
  const ev = []; m.xp += amt;
  while (m.lvl < 100 && m.xp >= xpFor(m.lvl + 1)) { const before = maxHp(m); m.lvl++; m.hp += maxHp(m) - before; ev.push({ t: 'lvl', lvl: m.lvl });
    for (const [l, id] of SPECIES[m.sp].learn) if (l === m.lvl && !m.moves.includes(id)) { if (m.moves.length < 4) m.moves.push(id); else m.moves[0] = id, m.moves.push(m.moves.shift()); ev.push({ t: 'learn', id }); }
    const e = SPECIES[m.sp].evo; if (e && m.lvl >= e[1]) ev.push({ t: 'evo', to: e[0] }); }
  return ev;
}

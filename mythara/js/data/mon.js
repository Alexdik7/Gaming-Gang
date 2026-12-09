// Kreatur-Werte: Level, Erfahrung, Attacken
import { SPECIES, MOVES, NATURES, TYPE_ABIL, ABIL, STATN, ITEMS } from './data.js';
// Trageitem (Wirkung) und Bindung (0–100)
export const holdOf = m => (m.item && ITEMS[m.item]?.hold) || {};
export const bondUp = (m, n) => { m.bond = Math.min(100, (m.bond || 0) + n); };
export const hearts = m => { const n = Math.floor((m.bond || 0) / 20); return '♥'.repeat(n) + '♡'.repeat(5 - n); };
// Wesen und Fähigkeit (alte Spielstände ohne Eintrag: ausgeglichen + Typ-Fähigkeit)
export const natOf = m => NATURES[m.nat] || NATURES.ruhig;
export const natText = m => { const N = natOf(m); return N[1] ? `${N[0]} (+${STATN[N[1]]}, −${STATN[N[2]]})` : N[0]; };
export const abilOf = m => (m.ab === 1 ? 'notkraft' : TYPE_ABIL[SPECIES[m.sp].types[0]] || 'zaeh');
export const abilName = m => ABIL[abilOf(m)].n;
// AP = wie oft eine Attacke noch eingesetzt werden kann (füllt sich bei jeder Rast)
export const apMax = id => { const M = MOVES[id]; return M.ap || (M.k === 'stat' ? 20 : M.p >= 70 ? 10 : M.p >= 55 ? 15 : 25); };
export const ap = (m, id) => (m.ap ||= {})[id] ?? apMax(id);
export const useAp = (m, id) => { (m.ap ||= {})[id] = Math.max(0, ap(m, id) - 1); };
// Fangrate (0–255) wie in Sternflut: häufige, schwache Arten leicht, starke und entwickelte schwer. Eigener Wert je Art über `cr`.
export const catchRate = S => { const t = S.b.reduce((a, b) => a + b, 0); return t < 290 ? 220 : t < 340 ? 180 : t < 400 ? 130 : t < 460 ? 90 : t < 520 ? 60 : 45; };
// Sternform: seltene Farbvariante. specOf(m) liefert das Aussehen (für Beast), auch für normale Mythen.
const hueShift = (hex, deg, light = 0) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } h = (h + deg + 360) % 360; const L = Math.max(0.05, Math.min(0.95, l + light)), c = (1 - Math.abs(2 * L - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = L - c / 2, [R, G, B] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6]; return '#' + [R, G, B].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join(''); };
const STAR = new Map();
export function specOf(m) { const S = SPECIES[m.sp]; if (!m.star) return S; if (!STAR.has(m.sp)) STAR.set(m.sp, { ...S, main: hueShift(S.main, 150, 0.04), accent: hueShift(S.accent, 150), belly: hueShift(S.belly || '#ffffff', 40, 0.02), glow: '#fff8a0', aura: '#fff8a0' }); return STAR.get(m.sp); }
export const monName = m => m.name + (m.star ? ' ★' : '');
// Fangchance (0..1) für einen normalen Wurf: P = ((3·max − 2·KP) · Rate · Bonus) / (3·max) / 255
export const catchP = (m, bonus = 1) => { const S = SPECIES[m.sp], max = maxHp(m), stB = m.status === 'schlaf' ? 2 : m.status ? 1.5 : 1; return Math.min(1, ((3 * max - 2 * m.hp) * (S.cr ?? catchRate(S)) * bonus * stB) / (3 * max) / 255); };
// Gegner-Teams: ab Entwicklungslevel + 1 tritt die entwickelte Form an
export const grown = (sp, lvl) => { let e; while ((e = SPECIES[sp].evo) && lvl > e[1]) sp = e[0]; return sp; };
export const restore = m => { m.hp = maxHp(m); m.ap = {}; delete m.status; delete m.sleep; };
export const stat = (m, i) => { if (i === 0) return Math.floor(SPECIES[m.sp].b[0] * 2 * m.lvl / 100) + m.lvl + 10; const N = natOf(m); return Math.floor((Math.floor(SPECIES[m.sp].b[i] * 2 * m.lvl / 100) + 5) * (N[1] === i ? 1.1 : N[2] === i ? 0.9 : 1)); };
export const maxHp = m => stat(m, 0);
export const xpFor = l => l * l * l;
export function mkMon(sp, lvl) { const S = SPECIES[sp], moves = S.learn.filter(([l]) => l <= lvl).slice(-4).map(([, id]) => id), m = { sp, name: S.name, lvl, xp: xpFor(lvl), moves, uid: Math.random().toString(36).slice(2, 9), nat: Object.keys(NATURES)[Math.floor(Math.random() * 11)], ab: Math.random() < 0.3 ? 1 : 0 }; m.hp = maxHp(m); return m; }
// Erfahrung geben → Liste von Ereignissen (Level, neue Attacke, Entwicklung)
export function gainXp(m, amt) {
  const ev = []; m.xp += amt;
  while (m.lvl < 100 && m.xp >= xpFor(m.lvl + 1)) { const before = maxHp(m); m.lvl++; m.hp += maxHp(m) - before; ev.push({ t: 'lvl', lvl: m.lvl });
    for (const [l, id] of SPECIES[m.sp].learn) if (l === m.lvl && !m.moves.includes(id)) { const full = m.moves.length >= 4; if (!full) m.moves.push(id); ev.push({ t: 'learn', id, full }); }
    const e = SPECIES[m.sp].evo; if (e && m.lvl >= e[1]) ev.push({ t: 'evo', to: SPECIES[m.sp].branch?.(m) || e[0] }); }
  return ev;
}

// Kampfrolle einer Art (aus Grundwerten und Lernliste) – nur zur Orientierung im Team und im Sammelbuch
export const roleOf = m => { const S = SPECIES[m.sp || m], b = S.b, off = Math.max(b[1], b[3]), def = (b[2] + b[4]) / 2, st = S.learn.filter(x => MOVES[x[1]].k === 'stat').length;
  if (S.learn.some(x => MOVES[x[1]].e?.heal) && def >= off * 0.9) return 'Unterstützer';
  if (st >= 3) return 'Taktiker';
  if (b[2] + b[4] > (b[1] + b[3]) * 1.08 || b[0] > off * 1.3) return 'Verteidiger';
  if (b[5] >= off * 1.12 && b[5] > def * 1.15) return 'Sturmläufer';
  if (off > def * 1.2) return 'Angreifer';
  return 'Allrounder'; };
const WXN = { regen: 'Regen', hitze: 'Hitze', sturm: 'Sturm', nebel: 'Nebel' }, STN = { brand: 'Brand', gift: 'Gift', starre: 'Starre', schlaf: 'Schlaf' };
// Kurzer Hinweis zu besonderen Attacken (Deckung, Aufladen, Vorrang, Zustand); sonst null
export const moveNote = M => (M.e?.guard ? 'Vorrang: fängt fast allen Schaden ab, selten zweimal.' : M.charge ? 'Sammelt erst eine Runde Kraft.' + (M.wx ? ` Bei ${WXN[M.wx]} sofort, dafür schwächer.` : '') : M.pri ? 'Schlägt zuerst zu' + (M.brk ? ' und unterbricht das Kraftsammeln.' : '.') : M.e?.status ? `Versucht, den Gegner in ${STN[M.e.status]} zu versetzen.` : null);

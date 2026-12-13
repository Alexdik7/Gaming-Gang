// Würfelpoker: 5 Würfel, bis zu 3 Würfe, 13 Felder. Reine Regeln ohne DOM – der Gastgeber würfelt.
export const ROWS = [
  { k: 'n1', n: 'Einser', h: 'Summe aller Einsen' }, { k: 'n2', n: 'Zweier', h: 'Summe aller Zweien' }, { k: 'n3', n: 'Dreier', h: 'Summe aller Dreien' },
  { k: 'n4', n: 'Vierer', h: 'Summe aller Vieren' }, { k: 'n5', n: 'Fünfer', h: 'Summe aller Fünfen' }, { k: 'n6', n: 'Sechser', h: 'Summe aller Sechsen' },
  { k: 'd3', n: 'Dreierpasch', h: '3 gleiche – alle Augen zählen' }, { k: 'd4', n: 'Viererpasch', h: '4 gleiche – alle Augen zählen' },
  { k: 'fh', n: 'Volles Haus', h: '3 gleiche + 2 gleiche – 25' }, { k: 'ks', n: 'Kleine Straße', h: '4 in Folge – 30' },
  { k: 'gs', n: 'Große Straße', h: '5 in Folge – 40' }, { k: 'f5', n: 'Fünfling', h: '5 gleiche – 50' }, { k: 'ch', n: 'Chance', h: 'alle Augen zählen' }
];
export const UPPER = 6, BONUS_AT = 63, BONUS = 35;

export function points(k, d) {
  const c = [0, 0, 0, 0, 0, 0, 0]; let sum = 0;
  for (const v of d) { c[v]++; sum += v; }
  const max = Math.max(...c), has = v => c[v] > 0;
  const run = n => { let r = 0; for (let v = 1; v <= 6; v++) { r = has(v) ? r + 1 : 0; if (r >= n) return true; } return false; };
  switch (k) {
    case 'n1': case 'n2': case 'n3': case 'n4': case 'n5': case 'n6': { const v = +k[1]; return c[v] * v; }
    case 'd3': return max >= 3 ? sum : 0;
    case 'd4': return max >= 4 ? sum : 0;
    case 'fh': return (c.includes(3) && c.includes(2)) ? 25 : 0;
    case 'ks': return run(4) ? 30 : 0;
    case 'gs': return run(5) ? 40 : 0;
    case 'f5': return max === 5 ? 50 : 0;
    case 'ch': return sum;
  }
  return 0;
}
export function totals(sheet) {
  let up = 0, low = 0;
  ROWS.forEach((r, i) => { const v = sheet[r.k] || 0; if (i < UPPER) up += v; else low += v; });
  const bonus = up >= BONUS_AT ? BONUS : 0;
  return { up, bonus, low, all: up + bonus + low };
}
const die = rnd => 1 + Math.floor(rnd() * 6);

export const wuerfel = {
  id: 'wuerfel', name: 'Würfelpoker', icon: '🎲', min: 1, max: 6, hot: true,
  sub: '5 Würfel, 3 Würfe, 13 Felder', defaults: {},
  init(ps) {
    return { ps, turn: 0, dice: [0, 0, 0, 0, 0], hold: [0, 0, 0, 0, 0], rolls: 0, n: 0, sheet: ps.map(() => ({})), over: false, last: null };
  },
  // Befehle: roll · hold {i} · score {k}. Rückgabe: Fehlertext oder nichts.
  cmd(st, pi, c, now, rnd = Math.random) {
    if (st.over) return 'vorbei';
    if (pi !== st.turn) return 'nicht dran';
    if (c.t === 'roll') {
      if (st.rolls >= 3) return 'keine Würfe mehr';
      for (let i = 0; i < 5; i++) if (!st.rolls || !st.hold[i]) st.dice[i] = die(rnd);
      if (!st.rolls) st.hold = [0, 0, 0, 0, 0];
      st.rolls++; st.n++; return;
    }
    if (c.t === 'hold') {
      const i = c.i | 0; if (!st.rolls || st.rolls >= 3 || i < 0 || i > 4) return 'geht nicht';
      st.hold[i] = st.hold[i] ? 0 : 1; return;
    }
    if (c.t === 'score') {
      const row = ROWS.find(r => r.k === c.k); if (!row || !st.rolls) return 'geht nicht';
      const sh = st.sheet[pi]; if (sh[row.k] !== undefined) return 'schon belegt';
      sh[row.k] = points(row.k, st.dice);
      st.last = { pi, k: row.k, v: sh[row.k] };
      st.rolls = 0; st.hold = [0, 0, 0, 0, 0]; st.dice = [0, 0, 0, 0, 0];
      if (st.sheet.every(s => ROWS.every(r => s[r.k] !== undefined))) { st.over = true; return; }
      do st.turn = (st.turn + 1) % st.ps.length; while (ROWS.every(r => st.sheet[st.turn][r.k] !== undefined));
      return;
    }
    return 'unbekannt';
  },
  view(st) { return st; },
  ranking(st) { return st.ps.map((p, i) => ({ i, name: p.name, pts: totals(st.sheet[i]).all })).sort((a, b) => b.pts - a.pts); }
};

// Rückkämpfe: besiegte Trainer an den Wegen (mit Sichtlinie) fordern nach einiger Zeit erneut heraus – freiwillig, per Ansprechen.
export const RUECK = { nach: 1500 };
// nur im Freien: Wachen und Schüler in Gebäuden gehören zur Geschichte
export const bereit = (s, n, M) => !!(!M?.indoor && n.trainer && n.sight && s.flags['t:' + n.id] && !n.trainer.skip?.(s) && (s.steps || 0) >= (s.rueck?.[n.id] || 0) + RUECK.nach);
// Team für den Rückkampf: mindestens knapp unter dem eigenen Team (auch im leichten Modus)
export function team(s, t) {
  const L = s.team.map(m => m.lvl).sort((a, b) => b - a).slice(0, 3), ziel = Math.round(L.reduce((a, b) => a + b, 0) / (L.length || 1)) - 3;
  const d = Math.max(0, Math.min(100, ziel) - Math.max(...t.team.map(x => x[1])));
  return t.team.map(x => [x[0], Math.min(100, x[1] + d), ...x.slice(2)]);
}
